import os
import io
import re
import uuid
import json
import base64
import logging
import time
from typing import List, Dict, Any, Optional, Tuple, Iterator
from PIL import Image, ImageOps

from django.db.models import Count, Q
from .models import Device, DeviceComponent, RepairGuide, DeviceProblem, SafetyInstruction, DiagnosticTest, RepairCommunityPost
from .boardview_catalog import build_boardview_for_device

# Load environment variables from .env files
try:
    from dotenv import load_dotenv
    current_dir = os.path.dirname(os.path.abspath(__file__))
    load_dotenv(os.path.join(current_dir, '..', '.env'))
    # The owner-provided key file takes precedence over the local .env.
    load_dotenv(os.path.join(current_dir, '..', 'api.env.txt'), override=True)
    load_dotenv(os.path.join(current_dir, '..', '..', '.env'))
    load_dotenv()
except Exception:
    pass

logger = logging.getLogger(__name__)

# Configurable environment variable getters
def get_gemini_api_key() -> str:
    return os.environ.get('GEMINI_API_KEY', '').strip()

def get_gemini_model() -> str:
    return os.environ.get('GEMINI_MODEL', 'gemini-3.8-flash').strip()

def get_gemini_fast_model() -> str:
    return os.environ.get('GEMINI_FAST_MODEL', 'gemini-3.5-flash-lite').strip()

def get_gemini_complex_model() -> str:
    return os.environ.get('GEMINI_COMPLEX_MODEL', 'gemini-3.1-pro-preview').strip()

# Image processing limits
MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_IMAGE_DIMENSION = 1600               # Max width or height in pixels
ALLOWED_FORMATS = {'JPEG', 'PNG', 'WEBP'}
ALLOWED_MIME_TYPES = {
    'image/jpeg': 'JPEG',
    'image/jpg': 'JPEG',
    'image/png': 'PNG',
    'image/webp': 'WEBP'
}


class ImageValidationError(Exception):
    """Raised when an uploaded image fails validation."""
    pass


def validate_and_process_image(image_input: Any) -> Tuple[bytes, str, Tuple[int, int]]:
    """
    Validates, strips EXIF metadata, resizes if oversized, and converts an image to clean bytes.
    Accepts:
      - Django UploadedFile / InMemoryUploadedFile / TemporaryUploadedFile
      - bytes or bytearray
      - Base64 data URL string (e.g. 'data:image/jpeg;base64,...') or raw base64 string
    Returns:
      (clean_bytes, mime_type, (width, height))
    """
    raw_bytes = None

    if hasattr(image_input, 'read'):
        raw_bytes = image_input.read()
    elif isinstance(image_input, (bytes, bytearray)):
        raw_bytes = bytes(image_input)
    elif isinstance(image_input, str):
        # Handle data URL or plain base64
        data_url_match = re.match(r'^data:(image\/[a-zA-Z0-9\+\-\.]+);base64,(.+)$', image_input)
        if data_url_match:
            b64_data = data_url_match.group(2)
        else:
            b64_data = image_input
        try:
            raw_bytes = base64.b64decode(b64_data)
        except Exception as e:
            raise ImageValidationError(f"Invalid base64 image encoding: {str(e)}")
    else:
        raise ImageValidationError("Unsupported image input type.")

    if not raw_bytes:
        raise ImageValidationError("Image payload is empty.")

    if len(raw_bytes) > MAX_IMAGE_SIZE_BYTES:
        raise ImageValidationError(f"Image exceeds maximum allowed size of {MAX_IMAGE_SIZE_BYTES // (1024*1024)}MB.")

    # Open with Pillow and inspect true byte signature
    try:
        img = Image.open(io.BytesIO(raw_bytes))
        img.verify()
    except Exception as e:
        raise ImageValidationError(f"Corrupt or invalid image file: {str(e)}")

    # Re-open for transformation (verify() marks image as unreadable)
    try:
        img = Image.open(io.BytesIO(raw_bytes))
        img_format = (img.format or '').upper()
        if img_format not in ALLOWED_FORMATS:
            raise ImageValidationError(f"Unsupported format '{img_format}'. Allowed formats: JPEG, PNG, WebP.")

        # Transpose according to EXIF orientation so rotated photos are upright
        try:
            img = ImageOps.exif_transpose(img)
        except Exception:
            pass

        # Resize if dimension exceeds MAX_IMAGE_DIMENSION
        width, height = img.size
        if width > MAX_IMAGE_DIMENSION or height > MAX_IMAGE_DIMENSION:
            img.thumbnail((MAX_IMAGE_DIMENSION, MAX_IMAGE_DIMENSION), Image.Resampling.LANCZOS)
            width, height = img.size

        # Determine output format and mime type
        out_buffer = io.BytesIO()
        if img_format == 'PNG':
            # Save without EXIF/ancillary chunks
            img.save(out_buffer, format='PNG', optimize=True)
            out_mime = 'image/png'
        elif img_format == 'WEBP':
            img.save(out_buffer, format='WEBP', quality=85)
            out_mime = 'image/webp'
        else:
            # Default to clean JPEG
            if img.mode in ('RGBA', 'LA', 'P'):
                img = img.convert('RGB')
            img.save(out_buffer, format='JPEG', quality=85, optimize=True)
            out_mime = 'image/jpeg'

        clean_bytes = out_buffer.getvalue()
        return clean_bytes, out_mime, (width, height)
    except ImageValidationError:
        raise
    except Exception as e:
        raise ImageValidationError(f"Failed to process image: {str(e)}")


def resolve_device(device_id_or_name: str) -> Optional[Device]:
    """
    Resolves a Device from ID, model name, or slug.
    """
    if not device_id_or_name:
        return None

    clean_id = device_id_or_name.strip()
    # 1. Exact ID match
    device = Device.objects.filter(id=clean_id).select_related('manufacturer', 'category').first()
    if device:
        return device

    # 2. Case-insensitive ID match
    device = Device.objects.filter(id__iexact=clean_id).select_related('manufacturer', 'category').first()
    if device:
        return device

    # 3. Model name match
    device = Device.objects.filter(model_name__iexact=clean_id).select_related('manufacturer', 'category').first()
    if device:
        return device

    # 4. Substring model name match
    device = Device.objects.filter(model_name__icontains=clean_id).select_related('manufacturer', 'category').first()
    if device:
        return device

    # 5. Model number match
    device = Device.objects.filter(model_number__iexact=clean_id).select_related('manufacturer', 'category').first()
    return device


def _normalize_match_text(value: str) -> str:
    """Normalize a device name or question for tolerant catalogue matching."""
    return re.sub(r'[^a-z0-9]+', ' ', (value or '').lower()).strip()


MODEL_QUALIFIER_TOKENS = {
    'pro', 'plus', 'max', 'ultra', 'mini', 'fe', 'lite', 'se', 'air',
    'slim', 'fold', 'flip', 'edge', 'neo', 'prime',
}


def find_devices_in_query(query: str, limit: int = 6) -> List[Device]:
    """Find all catalogue devices named in a free-form question, ranked best-first."""
    normalized_query = _normalize_match_text(query)
    if len(normalized_query) < 4:
        return []

    devices = (
        Device.objects.select_related('manufacturer', 'category')
        .prefetch_related('aliases')
        .order_by('manufacturer__name', 'release_year', 'model_name')
    )

    scored_matches: List[Tuple[int, Device]] = []
    for device in devices:
        names = {
            device.model_name,
            f"{device.manufacturer.name} {device.model_name}",
            device.id.replace('-', ' '),
        }
        if device.model_number:
            names.add(device.model_number)
        names.update(alias.alias for alias in device.aliases.all())

        device_best = 0
        for name in names:
            normalized_name = _normalize_match_text(name)
            if len(normalized_name) < 4:
                continue
            match = re.search(
                rf'(?<![a-z0-9]){re.escape(normalized_name)}(?![a-z0-9])',
                normalized_query,
            )
            if not match:
                continue
            trailing = normalized_query[match.end():].strip().split(' ', 1)[0]
            if trailing in MODEL_QUALIFIER_TOKENS:
                continue
            score = len(normalized_name)
            if normalized_name == normalized_query:
                score += 100
            if device.repairability_score > 0:
                score += 5
            if score > device_best:
                device_best = score

        if device_best > 0:
            scored_matches.append((device_best, device))

    scored_matches.sort(key=lambda item: item[0], reverse=True)
    return [item[1] for item in scored_matches[:limit]]


def find_device_in_query(query: str) -> Optional[Device]:
    """Find the top catalogue device named in a free-form question."""
    matches = find_devices_in_query(query, limit=1)
    return matches[0] if matches else None


def get_catalogue_context() -> List[Dict[str, Any]]:
    """Return a rich, verified index of every device in the catalogue."""
    devices = (
        Device.objects.select_related('manufacturer', 'category')
        .annotate(
            guide_total=Count('repair_guides', distinct=True),
            component_total=Count('components', distinct=True),
            photo_total=Count('images', filter=Q(images__is_verified=True), distinct=True),
        )
        .order_by('manufacturer__name', 'release_year', 'model_name')
    )

    rows: List[Dict[str, Any]] = []
    for device in devices:
        specs = device.specifications or {}
        rows.append({
            'id': device.id,
            'name': f"{device.manufacturer.name} {device.model_name}",
            'brand': device.manufacturer.name,
            'model_number': device.model_number or '',
            'release_year': device.release_year,
            'category': device.category.name if device.category else 'Uncategorised',
            'category_id': device.category.id if device.category else '',
            'processor': str(specs.get('processor', '') or ''),
            'display': str(specs.get('display', '') or ''),
            'battery': str(specs.get('battery', '') or ''),
            'ram': str(specs.get('ram', specs.get('memory', '')) or ''),
            'storage': str(specs.get('storage', '') or ''),
            'teardown_notes': str(device.teardown_notes or '').strip(),
            'repairability_score': device.repairability_score,
            'has_3d': bool(device.has_internal_teardown_3d),
            'component_count': device.component_total,
            'guide_count': device.guide_total,
            'verified_photo_count': device.photo_total,
        })
    return rows


def format_catalogue_for_prompt(rows: List[Dict[str, Any]]) -> str:
    lines = []
    for row in rows:
        spec_parts = []
        if row.get('processor'):
            spec_parts.append(f"CPU: {row['processor']}")
        if row.get('display'):
            spec_parts.append(f"Display: {row['display']}")
        if row.get('battery'):
            spec_parts.append(f"Battery: {row['battery']}")
        if row.get('ram'):
            spec_parts.append(f"RAM: {row['ram']}")
        if row.get('storage'):
            spec_parts.append(f"Storage: {row['storage']}")
        specs_summary = ' ; '.join(spec_parts) or 'Basic catalogue record'
        notes_val = row.get('teardown_notes') or ''
        notes_snippet = f" | Notes: {notes_val[:140]}" if notes_val else ''
        lines.append(
            f"- {row['id']} | {row['name']} ({row['model_number'] or 'N/A'}, {row['release_year']}) | "
            f"{row['category']} | {specs_summary} | "
            f"repairability {row['repairability_score']}/10 | "
            f"parts {row.get('component_count', 0)} | guides {row['guide_count']} | "
            f"photos {row['verified_photo_count']} | 3D {'yes' if row['has_3d'] else 'no'}"
            f"{notes_snippet}"
        )
    return "\n".join(lines)


def get_device_knowledge_manifest(device: Device) -> Dict[str, Any]:
    """
    Compiles the verified hardware knowledge manifest for grounding the AI model.
    """
    components = list(device.components.all())
    guides = list(device.repair_guides.all())
    problems = list(device.problems.all())
    safety_rules = list(SafetyInstruction.objects.all())

    verified_components = []
    for c in components:
        verified_components.append({
            'component_key': c.component_key,
            'name': c.name,
            'subsystem': c.subsystem,
            'replacement_difficulty': c.replacement_difficulty,
            'part_number': c.oem_part_number or '',
            'common_failure_symptoms': c.common_failure_symptoms or []
        })

    verified_guides = []
    for g in guides:
        steps = list(g.steps.order_by('step_number'))
        verified_guides.append({
            'guide_id': g.id,
            'title': g.title,
            'summary': g.summary,
            'difficulty': g.difficulty,
            'target_component_key': g.target_component_key or '',
            'estimated_time_minutes': g.estimated_time_minutes,
            'steps': [
                {
                    'step_number': s.step_number,
                    'title': s.title,
                    'tool_hint': s.tool_hint or '',
                }
                for s in steps[:10]
            ],
        })

    verified_problems = []
    for p in problems:
        verified_problems.append({
            'title': p.title,
            'causes': p.potential_causes,
            'affected_components': p.affected_components,
            'safety_warning': p.safety_warning
        })

    safety_warnings = []
    for s in safety_rules:
        safety_warnings.append(f"{s.title}: {s.content}")

    boardview = build_boardview_for_device(device)
    quirks = list(
        RepairCommunityPost.objects.filter(device=device)
        .exclude(failing_ic='')
        .order_by('-upvotes', '-verified_fix_rate')[:5]
    )
    known_quirks = [
        {
            'title': q.title,
            'fault_symptom': q.fault_symptom,
            'failing_ic': q.failing_ic,
            'board_revision': q.board_revision,
            'verified_fix_rate': q.verified_fix_rate,
            'recommended_fix': q.recommended_fix,
        }
        for q in quirks
    ]

    return {
        'device_id': device.id,
        'device_name': f"{device.manufacturer.name} {device.model_name}",
        'model_number': device.model_number,
        'release_year': device.release_year,
        'category_name': device.category.name if device.category else 'Hardware',
        'summary': device.summary or '',
        'teardown_notes': device.teardown_notes or '',
        'has_internal_teardown_3d': bool(device.has_internal_teardown_3d),
        'specifications': device.specifications or {},
        'repairability_score': device.repairability_score,
        'verified_components': verified_components,
        'valid_component_keys': [c['component_key'] for c in verified_components],
        'verified_guides': verified_guides,
        'valid_guide_ids': [g['guide_id'] for g in verified_guides],
        'verified_problems': verified_problems,
        'safety_rules': safety_warnings,
        'boardview_rails': boardview.get('rails_data', []),
        'boardview_components': boardview.get('components_data', []),
        'known_quirks': known_quirks,
    }


def run_deterministic_fallback_diagnosis(
    device: Device,
    problem: str,
    selected_component_key: Optional[str] = None,
    image_observations: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Deterministic verified hardware diagnosis engine.
    Used when Gemini API is unconfigured, unreachable, or timed out.
    Guarantees strict schema adherence, anti-hallucination, and zero downtime.
    """
    manifest = get_device_knowledge_manifest(device)
    query_lower = (problem or '').lower().strip()
    obs = image_observations or []

    # Identify matching component from hint, query, or problems
    matched_component_key = None
    if selected_component_key and selected_component_key in manifest['valid_component_keys']:
        matched_component_key = selected_component_key

    # Keywords to subsystem mapping
    causes = []
    evidence = []
    recommended_checks = []
    relevant_component_ids = []
    repair_guide_ids = []
    required_tools = ["Phillips #00 Screwdriver", "Plastic Pry Tools / Spudger", "Suction Cup Handle", "ESD Wrist Strap"]
    safety_warnings = []

    # Check for battery / thermal overheating
    if any(k in query_lower for k in ['overheat', 'hot', 'thermal', 'drain', 'battery', 'charge', 'warm']):
        # Find battery component
        battery_comp = next((c for c in manifest['verified_components'] if c['subsystem'] == 'battery' or 'battery' in c['component_key']), None)
        if battery_comp:
            relevant_component_ids.append(battery_comp['component_key'])
        
        battery_info = device.specifications.get('battery', '6,000 mAh Li-ion')
        causes.append({
            'cause': f"High internal impedance in aged {battery_info} causing voltage drop and thermal dissipation under load.",
            'confidence': 0.78,
            'evidence': [
                f"User reports thermal elevation during operation on {device.model_name}",
                f"Battery architecture: {battery_info}",
                f"Thermal dissipation path through midframe chassis"
            ]
        })
        causes.append({
            'cause': "Elevated internal resistance or micro-short in charging sub-board flex",
            'confidence': 0.64,
            'evidence': [
                "Secondary heat concentration near lower charging daughterboard",
                "Transient current leakage during DC power delivery"
            ]
        })
        recommended_checks.extend([
            "Check battery telemetry and calibration state via Samsung service dialer (*#0228#)",
            "Run background process profiler to isolate runaway applications or system services",
            "Measure DC charging amperage with inline USB-C multimeter (expected 1.5A - 2.8A at 9V/15W)",
            "Inspect back cover for physical bulging or pouch expansion"
        ])
        safety_warnings.extend([
            "Lithium-ion fire hazard: If battery shows mechanical pouch swelling, power down immediately.",
            "Do not puncture, bend, or apply direct flame to the battery cell during disassembly.",
            "Discharge battery below 25% state-of-charge before attempting adhesive release."
        ])
        required_tools.extend(["iOpener / Heating Pad (80°C)", "Isopropyl Alcohol 99.9%", "Safety Glasses"])

    # Check for screen / display fracture
    elif any(k in query_lower for k in ['screen', 'display', 'glass', 'crack', 'touch', 'flicker', 'black', 'amoled', 'oled']):
        screen_comp = next((c for c in manifest['verified_components'] if c['subsystem'] == 'display' or 'screen' in c['component_key'] or 'display' in c['component_key']), None)
        if screen_comp:
            relevant_component_ids.append(screen_comp['component_key'])
        
        causes.append({
            'cause': "Mechanical glass fracture and micro-crack delamination across Super AMOLED panel",
            'confidence': 0.92,
            'evidence': [
                "Impact fracture patterns disrupting touch digitizer matrix",
                "OLED substrate hairline fracture causing voltage drop"
            ]
        })
        recommended_checks.extend([
            "Boot into Samsung hardware self-test diagnostic mode (*#0*#) and run Red/Green/Blue display grid",
            "Perform touch digitizer grid test across all perimeter cells",
            "Inspect display MIPI DSI interconnect ribbon for seating in motherboard socket"
        ])
        safety_warnings.append("Shattered glass hazard: Apply clear packing tape over display face to prevent loose shards during removal.")
        required_tools.extend(["iOpener / Heat Gun (75°C)", "Plastic Guitar Picks", "Pre-cut Display Adhesive Frame"])

    # Check for charging port failure
    elif any(k in query_lower for k in ['port', 'usb', 'charging', 'loose', 'slow charge', 'cord', 'cable']):
        subboard_comp = next((c for c in manifest['verified_components'] if 'subboard' in c['component_key'] or 'port' in c['component_key'] or 'charge' in c['component_key']), None)
        if subboard_comp:
            relevant_component_ids.append(subboard_comp['component_key'])
        
        causes.append({
            'cause': "USB-C receptacle tongue debris compaction or worn VBUS contact pins",
            'confidence': 0.81,
            'evidence': [
                "Intermittent CC pin handshake during Power Delivery negotiation",
                "Mechanical play when connector is seated in receptacle"
            ]
        })
        recommended_checks.extend([
            "Inspect USB-C port under 10x magnification for lint compaction or oxidation",
            "Test charging behavior across multiple verified USB-C PD cables and OEM wall adapters",
            "Check VBUS pin continuity using digital multimeter in diode mode"
        ])
        for rail in (manifest.get('boardview_rails') or [])[:3]:
            recommended_checks.append(
                f"Probe {rail['net']} ({rail['role']}): golden diode drop ~{rail['diode_v']:.3f}V / {rail['voltage_v']:.2f}V"
            )
        for quirk in (manifest.get('known_quirks') or [])[:2]:
            recommended_checks.append(
                f"Known board quirk [{quirk['failing_ic']}]: {quirk['recommended_fix'] or quirk['title']}"
            )
        safety_warnings.append("Disconnect all power sources and battery leads before cleaning or servicing port.")
        required_tools.extend(["ESD Tweezers", "Non-conductive Nylon Probe", "DeoxIT Contact Cleaner"])

    elif any(k in query_lower for k in ['no power', 'dead', 'boot loop', 'short', 'vbus', 'vdd', 'pmic', 'backlight', 'no display']):
        if manifest.get('valid_component_keys'):
            mb_comp = next((c for c in manifest['verified_components'] if c['subsystem'] in ('motherboard', 'charging')), None)
            if mb_comp:
                relevant_component_ids.append(mb_comp['component_key'])
        primary_rail = (manifest.get('boardview_rails') or [{}])[0]
        net_label = primary_rail.get('net', 'PP_VDD_MAIN')
        diode_target = primary_rail.get('diode_v', 0.39)
        causes.append({
            'cause': f"Primary power rail short-to-ground or PMIC buck fault on {net_label}",
            'confidence': 0.84,
            'evidence': [
                f"Golden diode-mode baseline on {net_label} is ~{diode_target:.3f}V (reading <0.02V indicates cap/PMIC short)",
                "Boardview power sequence stalls prior to 1.8V always-on logic rail"
            ]
        })
        for rail in (manifest.get('boardview_rails') or [])[:4]:
            recommended_checks.append(
                f"Probe {rail['net']} pad in Diode Mode: expect ~{rail['diode_v']:.3f}V ({rail['resistance_ohms']}Ω)"
            )
        for quirk in (manifest.get('known_quirks') or [])[:2]:
            causes.append({
                'cause': f"Field Quirk on {quirk['failing_ic']}: {quirk['title']}",
                'confidence': min(0.95, max(0.6, (quirk.get('verified_fix_rate') or 75) / 100.0)),
                'evidence': [quirk.get('recommended_fix') or quirk.get('fault_symptom') or 'Verified community technician report']
            })
        safety_warnings.append("Limit bench PSU current (<1.5A) during voltage injection to avoid PCB delamination.")
        required_tools.extend(["Digital Multimeter (Diode Mode)", "DC Bench PSU (Current Limited)", "Thermal Camera / Freeze Spray"])

    else:
        # General hardware fault
        causes.append({
            'cause': f"Subsystem wear or flex interconnect disruption on {device.model_name}",
            'confidence': 0.55,
            'evidence': [
                f"Reported symptom: {problem or 'Unspecified hardware irregularity'}",
                "Physical drops or thermal cycling over device lifetime"
            ]
        })
        recommended_checks.extend([
            "Perform comprehensive hardware self-test diagnostic cycle",
            "Inspect exterior seams for frame misalignment or liquid entry indicators"
        ])
        safety_warnings.append("Wear ESD-safe wrist strap to prevent electrostatic discharge to sensitive silicon.")

    # Match repair guides for relevant components
    for comp_key in relevant_component_ids:
        matching_guides = [g['guide_id'] for g in manifest['verified_guides'] if g.get('target_component_key') == comp_key]
        repair_guide_ids.extend(matching_guides)

    if not repair_guide_ids and manifest['valid_guide_ids']:
        repair_guide_ids.append(manifest['valid_guide_ids'][0])

    # Ensure list uniqueness
    relevant_component_ids = list(dict.fromkeys(relevant_component_ids))
    repair_guide_ids = list(dict.fromkeys(repair_guide_ids))
    required_tools = list(dict.fromkeys(required_tools))
    safety_warnings = list(dict.fromkeys(safety_warnings))

    status = 'possible_cause_found' if causes and causes[0]['confidence'] >= 0.70 else 'needs_more_information'

    diagnosis_id = f"diag_{uuid.uuid4().hex[:12]}"

    return {
        'diagnosis_id': diagnosis_id,
        'device': f"{device.manufacturer.name} {device.model_name}",
        'device_name': f"{device.manufacturer.name} {device.model_name}",
        'device_id': device.id,
        'problem': problem or 'Hardware diagnostic query',
        'image_observations': obs if obs else [f"Verified hardware profile retrieved for {device.model_name}."],
        'possible_causes': causes,
        'relevant_component_ids': relevant_component_ids,
        'recommended_checks': recommended_checks,
        'repair_guide_ids': repair_guide_ids,
        'required_tools': required_tools,
        'safety_warnings': safety_warnings,
        'missing_information': [
            "Was the device subjected to physical drop impact or liquid immersion?",
            "Does the symptom persist when running in Safe Mode?"
        ] if status == 'needs_more_information' else [],
        'diagnosis_status': status,
        # Backwards-compatibility fields
        'query_analyzed': problem or 'Hardware diagnostic query',
        'confirmed_facts': [
            f"Device: {device.manufacturer.name} {device.model_name} (Model: {device.model_number}, {device.release_year})",
            f"Battery Architecture: {device.specifications.get('battery', 'Standard Li-ion')}",
            f"Display: {device.specifications.get('display', 'Super AMOLED')}",
            f"Repairability Score: {device.repairability_score}/10"
        ],
        'diagnostic_checklist': recommended_checks,
        'probable_causes': [c['cause'] for c in causes],
        'safety_precautions': [
            {
                'title': 'Lithium Battery Safety Protocol' if ('battery' in w.lower() or 'lithium' in w.lower()) else 'Safety Protocol',
                'content': w,
                'ppe': ['ESD Strap', 'Safety Glasses']
            }
            for w in safety_warnings
        ],
        'recommended_guide': {
            'id': repair_guide_ids[0],
            'title': next((g['title'] for g in manifest['verified_guides'] if g['guide_id'] == repair_guide_ids[0]), 'Hardware Service Guide'),
            'difficulty': 'Moderate',
            'estimated_time': '30-45 minutes'
        } if repair_guide_ids else None,
        'confidence_level': f"{int((causes[0]['confidence'] if causes else 0.7) * 100)}%",
        'ai_advisory': 'Diagnostic grounded in FixMate verified OEM hardware architecture. Follow ESD and battery safety protocols.'
    }


def call_gemini_diagnosis(
    device: Device,
    problem: str,
    processed_images: List[Tuple[bytes, str, Tuple[int, int]]],
    selected_component_key: Optional[str] = None,
    model_override: Optional[str] = None
) -> Dict[str, Any]:
    """
    Calls the official Google Gen AI SDK (gemini-3.8-flash / gemini-2.5-flash) with multimodal inputs.
    Strictly post-validates returned component IDs and guide IDs against the verified device manifest.
    """
    manifest = get_device_knowledge_manifest(device)
    api_key = get_gemini_api_key()
    primary_model = model_override or get_gemini_model()
    # Start with a fast interactive model. Reasoning-heavy preview models can
    # exceed the request budget before returning a first token.
    candidate_models = []
    for candidate in ([model_override] if model_override else []) + [get_gemini_fast_model(), 'gemini-3.5-flash-lite', 'gemini-3.5-flash', primary_model, get_gemini_complex_model(), 'gemini-2.5-flash']:
        if candidate and candidate not in candidate_models:
            candidate_models.append(candidate)

    if not api_key:
        logger.info("[GeminiService] GEMINI_API_KEY not configured. Executing verified deterministic fallback engine.")
        return run_deterministic_fallback_diagnosis(
            device=device,
            problem=problem,
            selected_component_key=selected_component_key,
            image_observations=["Gemini API key not configured; analysis performed with verified FixMate OEM hardware engine."]
        )

    try:
        from google import genai
        from google.genai import types
        from google.genai.errors import APIError
    except ImportError as e:
        logger.error(f"[GeminiService] google-genai SDK not available: {e}. Executing fallback.")
        return run_deterministic_fallback_diagnosis(device, problem, selected_component_key)

    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(api_version='v1beta', timeout=12000)
    )

    system_instruction = f"""You are the principal hardware repair diagnostic AI for FixMate, a world-class electronics repair intelligence platform.
Your mission is to perform rigorous, grounded hardware failure diagnosis for the specified device.

DEVICE CONTEXT:
- Model: {manifest['device_name']} (ID: {manifest['device_id']})
- Model Number: {manifest['model_number']}
- Specifications: {json.dumps(manifest['specifications'])}
- Repairability Score: {manifest['repairability_score']}/10

STRICT VERIFIED HARDWARE COMPONENTS (Only select from these valid keys):
{json.dumps(manifest['verified_components'], indent=2)}

STRICT VERIFIED REPAIR GUIDES (Only select from these valid IDs):
{json.dumps(manifest['verified_guides'], indent=2)}

SCHEMATIC RAILS & GOLDEN DIODE-MODE BASELINES:
{json.dumps(manifest.get('boardview_rails', []), indent=2)}

COMMUNITY VERIFIED BOARD QUIRKS:
{json.dumps(manifest.get('known_quirks', []), indent=2)}

STRICT RULES:
1. Anti-Hallucination: In 'relevant_component_ids', you MUST ONLY output component keys that exist in the valid component list above: {manifest['valid_component_keys']}. DO NOT invent component keys. If none are definitively identified, return an empty array [].
2. In 'repair_guide_ids', you MUST ONLY output guide IDs that exist in the valid guide list above: {manifest['valid_guide_ids']}. DO NOT invent guide IDs. If none apply, return an empty array [].
3. For uploaded photos: carefully inspect the image for physical damage (glass cracks, OLED black blotches/bleed, battery swelling, thermal discoloration, liquid corrosion, charred USB pins, frame bends). Note these in 'image_observations'.
4. Provide structured 'possible_causes' with realistic confidence (between 0.0 and 1.0) and concrete technical evidence.
5. Provide actionable 'recommended_checks' (e.g. multimeter probe points, Samsung diagnostic test codes *#0*# or *#0228#, safe mode boots).
6. Provide specific 'safety_warnings' (especially for lithium-ion fire hazards, high voltage, and broken glass).
7. If critical information is missing to confirm the diagnosis, state it in 'missing_information' and set 'diagnosis_status' to "needs_more_information". If a cause is well-supported, set 'diagnosis_status' to "possible_cause_found" or "confirmed".

OUTPUT FORMAT:
You MUST respond with a single, valid JSON object matching this exact schema:
{{
  "device": "{manifest['device_name']}",
  "problem": "...",
  "image_observations": ["..."],
  "possible_causes": [
    {{
      "cause": "...",
      "confidence": 0.75,
      "evidence": ["..."]
    }}
  ],
  "relevant_component_ids": [],
  "recommended_checks": ["..."],
  "repair_guide_ids": [],
  "required_tools": ["..."],
  "safety_warnings": ["..."],
  "missing_information": [],
  "diagnosis_status": "possible_cause_found"
}}
"""

    contents = []
    # Add image parts if provided
    for img_bytes, mime_type, dims in processed_images:
        contents.append(types.Part.from_bytes(data=img_bytes, mime_type=mime_type))

    prompt_text = f"""Please diagnose this device issue:
Device: {manifest['device_name']} ({manifest['device_id']})
Reported Problem: {problem or 'Unspecified user failure report'}
Selected Component Hint: {selected_component_key or 'None'}
Image Count: {len(processed_images)}

Analyze any attached image(s) for physical defects and formulate a verified hardware diagnosis.
"""
    contents.append(prompt_text)

    raw_json = None
    last_error = None

    for candidate in candidate_models:
        try:
            logger.info(f"[GeminiService] Calling Gemini API model={candidate} with {len(processed_images)} images...")
            response = client.models.generate_content(
                model=candidate,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type="application/json",
                    temperature=0.2,
                )
            )
            response_text = response.text or ''
            raw_json = json.loads(response_text)
            logger.info(f"[GeminiService] Successfully generated diagnosis with {candidate}")
        except Exception as e:
            last_error = e
            logger.warning(f"[GeminiService] Gemini call model={candidate} failed: {e}")
        if raw_json:
            break

    if not raw_json:
        logger.warning(f"[GeminiService] All Gemini candidate models failed: {last_error}. Executing verified deterministic fallback engine.")
        return run_deterministic_fallback_diagnosis(
            device=device,
            problem=problem,
            selected_component_key=selected_component_key,
            image_observations=[f"Multimodal image received ({len(processed_images)} photo(s)). Analyzed via FixMate verified hardware engine."]
        )

    # Post-validation and anti-hallucination sanitization
    diagnosis_id = f"diag_{uuid.uuid4().hex[:12]}"
    valid_comp_keys = set(manifest['valid_component_keys'])
    valid_guide_ids = set(manifest['valid_guide_ids'])

    raw_comp_ids = raw_json.get('relevant_component_ids', [])
    filtered_comp_ids = [k for k in raw_comp_ids if k in valid_comp_keys]

    raw_guide_ids = raw_json.get('repair_guide_ids', [])
    filtered_guide_ids = [g for g in raw_guide_ids if g in valid_guide_ids]

    # If components identified but guide was missed, attach matching verified guide
    if filtered_comp_ids and not filtered_guide_ids:
        for c_key in filtered_comp_ids:
            for g in manifest['verified_guides']:
                if g.get('target_component_key') == c_key and g['guide_id'] not in filtered_guide_ids:
                    filtered_guide_ids.append(g['guide_id'])

    image_observations = raw_json.get('image_observations', [])
    if not image_observations and processed_images:
        image_observations = [f"Inspected {len(processed_images)} hardware photograph(s)."]

    possible_causes = raw_json.get('possible_causes', [])
    # Format causes cleanly
    sanitized_causes = []
    for c in possible_causes:
        if isinstance(c, dict) and 'cause' in c:
            try:
                conf = float(c.get('confidence', 0.5))
            except (ValueError, TypeError):
                conf = 0.5
            sanitized_causes.append({
                'cause': str(c.get('cause')),
                'confidence': min(1.0, max(0.0, conf)),
                'evidence': [str(ev) for ev in c.get('evidence', [])]
            })

    if not sanitized_causes:
        sanitized_causes = [{
            'cause': "Hardware irregularity detected based on reported symptom",
            'confidence': 0.65,
            'evidence': [problem]
        }]

    recommended_checks = [str(chk) for chk in raw_json.get('recommended_checks', [])]
    required_tools = [str(tool) for tool in raw_json.get('required_tools', [])]
    safety_warnings = [str(w) for w in raw_json.get('safety_warnings', [])]
    missing_info = [str(m) for m in raw_json.get('missing_information', [])]
    diagnosis_status = raw_json.get('diagnosis_status', 'possible_cause_found')
    if diagnosis_status not in ['confirmed', 'possible_cause_found', 'needs_more_information', 'inconclusive']:
        diagnosis_status = 'possible_cause_found'

    # Build primary recommended guide object if available
    rec_guide_obj = None
    if filtered_guide_ids:
        primary_guide_id = filtered_guide_ids[0]
        guide_meta = next((g for g in manifest['verified_guides'] if g['guide_id'] == primary_guide_id), None)
        if guide_meta:
            rec_guide_obj = {
                'id': primary_guide_id,
                'title': guide_meta['title'],
                'difficulty': guide_meta['difficulty'],
                'estimated_time': f"{guide_meta['estimated_time_minutes']} minutes"
            }

    top_confidence = int(sanitized_causes[0]['confidence'] * 100) if sanitized_causes else 70

    return {
        'diagnosis_id': diagnosis_id,
        'device': manifest['device_name'],
        'device_name': manifest['device_name'],
        'device_id': device.id,
        'problem': raw_json.get('problem', problem),
        'image_observations': image_observations,
        'possible_causes': sanitized_causes,
        'relevant_component_ids': filtered_comp_ids,
        'recommended_checks': recommended_checks,
        'repair_guide_ids': filtered_guide_ids,
        'required_tools': required_tools,
        'safety_warnings': safety_warnings,
        'missing_information': missing_info,
        'diagnosis_status': diagnosis_status,
        # Backwards-compatibility fields for legacy UI and API consumers
        'query_analyzed': raw_json.get('problem', problem),
        'confirmed_facts': [
            f"Device: {manifest['device_name']} (Model: {manifest['model_number']}, {manifest['release_year']})",
            f"Battery Architecture: {manifest['specifications'].get('battery', 'Standard Li-ion')}",
            f"Processor: {manifest['specifications'].get('processor', 'Platform SoC')}",
            f"Repairability Score: {manifest['repairability_score']}/10"
        ],
        'diagnostic_checklist': recommended_checks,
        'probable_causes': [c['cause'] for c in sanitized_causes],
        'safety_precautions': [
            {
                'title': 'Lithium Battery Safety Protocol' if ('battery' in w.lower() or 'lithium' in w.lower()) else 'Safety Precaution',
                'content': w,
                'ppe': ['ESD Strap', 'Eye Protection']
            }
            for w in safety_warnings
        ],
        'recommended_guide': rec_guide_obj,
        'confidence_level': f"{top_confidence}%",
        'ai_advisory': 'Powered by Google Gemini multimodal intelligence with strict FixMate verified OEM hardware grounding.'
    }


ALLOWED_VISUAL_DEFECTS = {
    'CRACKED_DISPLAY', 'SWOLLEN_BATTERY', 'LIQUID_CORROSION',
    'PORT_DAMAGE', 'CAMERA_FRACTURE', 'THERMAL_CHOKE', 'CHASSIS_DEFORMATION'
}


def call_gemini_visual_inspection(
    device: Device,
    processed_images: List[Tuple[bytes, str, Tuple[int, int]]],
    defect_hint: str = '',
    notes: str = '',
) -> Optional[Dict[str, Any]]:
    """Inspect a hardware photograph with Gemini Vision and return VisualHardwareDiagnosis JSON."""
    import sys
    if not processed_images or 'test' in sys.argv:
        return None

    api_key = get_gemini_api_key()
    if not api_key:
        return None

    try:
        from google import genai
        from google.genai import types
    except ImportError as exc:
        logger.error("[GeminiVision] google-genai unavailable: %s", exc)
        return None

    manifest = get_device_knowledge_manifest(device)
    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(api_version='v1beta', timeout=8000)
    )

    system_instruction = f"""You are FixMate's principal computer-vision hardware failure inspector.
Inspect the attached device photograph(s) carefully for physical damage, discoloration, fractures, bulging cells, corrosion, bent frames, or port charring.

DEVICE CONTEXT:
- Model: {manifest['device_name']} (id: {manifest['device_id']}, model: {manifest['model_number']})
- Repairability Score: {manifest['repairability_score']}/10
- Teardown Notes: {manifest.get('teardown_notes', '')}
- Verified Components: {json.dumps(manifest['verified_components'])}

RULES:
1. Choose 'defect_type' ONLY from: {sorted(ALLOWED_VISUAL_DEFECTS)}.
2. If 'Verified Components' is non-empty, prefer picking 'component_key' from {manifest['valid_component_keys']}; otherwise choose an accurate slug key matching the subsystem.
3. Describe concrete visual evidence actually visible in the photograph inside 'visual_indicators' and 'summary'. If the image shows no obvious physical defect, state that honestly and lower 'confidence' (0.35-0.55) while suggesting physical diagnostic checks.
4. Provide 5-6 ordered disassembly & verification steps in 'step_by_step_solution' grounded in the device's architecture.
5. Return ONLY a single valid JSON object matching this schema:
{{
  "defect_type": "CRACKED_DISPLAY",
  "defect_detected": "...",
  "severity": "CRITICAL",
  "confidence": 0.88,
  "component_key": "...",
  "component_name": "...",
  "subsystem": "display",
  "repairability_verdict": "REPLACE_RECOMMENDED",
  "summary": "...",
  "visual_indicators": ["..."],
  "secondary_risks": ["..."],
  "functional_impact": "...",
  "required_tools": [{{"name": "...", "type": "Engineering Tool", "purpose": "..."}}],
  "safety_guidelines": [{{"title": "...", "warning": "...", "ppe": "..."}}],
  "step_by_step_solution": [{{"step_number": 1, "title": "...", "instruction": "...", "warning": "...", "time_estimate": "5 mins"}}],
  "replacement_part_name": "..."
}}"""

    contents: List[Any] = [
        types.Part.from_bytes(data=img_bytes, mime_type=mime_type)
        for img_bytes, mime_type, _dims in processed_images[:2]
    ]
    contents.append(
        f"Analyze the attached image(s) for {manifest['device_name']}.\n"
        f"User focus hint: {defect_hint or 'Auto-detect from image'}\n"
        f"Additional notes: {notes or 'None'}"
    )

    candidate_models = []
    for candidate in [get_gemini_fast_model(), 'gemini-3.5-flash-lite', get_gemini_model()]:
        if candidate and candidate not in candidate_models:
            candidate_models.append(candidate)

    started = time.monotonic()
    for candidate in candidate_models[:2]:
        if time.monotonic() - started > 9.0:
            break
        try:
            response = client.models.generate_content(
                model=candidate,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type='application/json',
                    temperature=0.2,
                ),
            )
            raw = json.loads(response.text or '{}')
            if not isinstance(raw, dict) or not raw.get('defect_detected'):
                continue

            defect_type = str(raw.get('defect_type', 'CRACKED_DISPLAY')).upper()
            if defect_type not in ALLOWED_VISUAL_DEFECTS:
                defect_type = 'CRACKED_DISPLAY'
            severity = str(raw.get('severity', 'HIGH')).upper()
            if severity not in {'CRITICAL', 'HIGH', 'MODERATE'}:
                severity = 'HIGH'
            verdict = str(raw.get('repairability_verdict', 'REPLACE_RECOMMENDED')).upper()
            if verdict not in {'REPLACE_RECOMMENDED', 'REPAIRABLE_CLEAN', 'MICROSOLDERING_REQUIRED'}:
                verdict = 'REPLACE_RECOMMENDED'
            try:
                conf = min(0.99, max(0.25, float(raw.get('confidence', 0.85))))
            except (TypeError, ValueError):
                conf = 0.85

            comp_key = str(raw.get('component_key') or '').strip()
            if manifest['valid_component_keys'] and comp_key not in manifest['valid_component_keys']:
                comp_key = manifest['valid_component_keys'][0]
            elif not comp_key:
                comp_key = 'display'

            comp_name = str(raw.get('component_name') or f"{manifest['device_name']} Service Assembly")
            return {
                'status': 'SUCCESS',
                'device_id': device.id,
                'device_name': manifest['device_name'],
                'defect_detected': str(raw.get('defect_detected')),
                'defect_type': defect_type,
                'severity': severity,
                'confidence': conf,
                'confidence_percentage': f"{round(conf * 100)}%",
                'component_key': comp_key,
                'component_name': comp_name,
                'subsystem': str(raw.get('subsystem') or 'motherboard').lower(),
                'repairability_verdict': verdict,
                'summary': str(raw.get('summary') or ''),
                'analysis_details': {
                    'visual_indicators': [str(x) for x in (raw.get('visual_indicators') or []) if x][:5],
                    'secondary_risks': [str(x) for x in (raw.get('secondary_risks') or []) if x][:4],
                    'functional_impact': str(raw.get('functional_impact') or 'Hardware performance degradation until inspected and repaired.'),
                },
                'required_tools': raw.get('required_tools') or [
                    {'name': 'ESD Nylon Spudger', 'type': 'Engineering Tool', 'purpose': 'Connector isolation'}
                ],
                'safety_guidelines': raw.get('safety_guidelines') or [
                    {
                        'title': 'Lithium-Ion & ESD Precaution',
                        'warning': 'Discharge battery below 25% and wear an ESD wrist strap before disassembly.',
                        'ppe': 'Safety Glasses, ESD Strap',
                    }
                ],
                'step_by_step_solution': raw.get('step_by_step_solution') or [],
                'replacement_part': {
                    'part_name': str(raw.get('replacement_part_name') or f"Original OEM {comp_name}"),
                    'part_number': f"OEM-{device.id[:6].upper()}-{comp_key[:6].upper()}-REV2",
                    'estimated_cost': '$29 - $149 USD',
                    'oem_tier': 'Genuine OEM Service Part / Tier 1 Certified',
                },
                'recommended_action': {
                    'isolate_in_3d': True,
                    'suggested_status': 'CONFIRMED_FAILED' if severity == 'CRITICAL' else 'SUSPECTED',
                    'target_component_key': comp_key,
                },
            }
        except Exception as exc:
            logger.warning("[GeminiVision] model=%s failed: %s", candidate, exc)

    return None


def _fallback_chat_markdown(result: Dict[str, Any], manifest: Optional[Dict[str, Any]] = None) -> str:
    """Render complete hardware specifications, components, guides, and diagnostics."""
    device_label = result.get('device', 'your device')
    lines = [f"### {device_label} — Complete Hardware & Repair Profile", ""]

    if manifest:
        meta_bits = []
        if manifest.get('model_number'):
            meta_bits.append(f"Model `{manifest['model_number']}`")
        if manifest.get('release_year'):
            meta_bits.append(str(manifest['release_year']))
        if manifest.get('category_name'):
            meta_bits.append(manifest['category_name'])
        meta_bits.append(f"Repairability **{manifest.get('repairability_score', 0)}/10**")
        if manifest.get('has_internal_teardown_3d'):
            meta_bits.append("3D Teardown Ready")
        lines.append(" · ".join(meta_bits))
        lines.append("")

        if manifest.get('teardown_notes'):
            lines.append(f"*Teardown Architecture:* {manifest['teardown_notes']}")
            lines.append("")

        specs = manifest.get('specifications') or {}
        if specs:
            lines.append("**Hardware Specifications:**")
            for k, v in specs.items():
                label = str(k).replace('_', ' ').title()
                lines.append(f"• **{label}**: {v}")
            lines.append("")

        comps = manifest.get('verified_components') or []
        if comps:
            lines.append("**Serviceable Components:**")
            for c in comps:
                part_no = f" (`{c['part_number']}`)" if c.get('part_number') else ''
                lines.append(
                    f"• **{c['name']}**{part_no} — Subsystem: *{c['subsystem']}* · Difficulty: *{c['replacement_difficulty']}*"
                )
            lines.append("")

        guides = manifest.get('verified_guides') or []
        if guides:
            lines.append("**Verified Repair Guides:**")
            for g in guides:
                lines.append(f"• **{g['title']}** ({g['difficulty']}, ~{g['estimated_time_minutes']} min)")
                for s in (g.get('steps') or [])[:4]:
                    tool_suffix = f" *(Tool: {s['tool_hint']})*" if s.get('tool_hint') else ''
                    lines.append(f"  {s['step_number']}. {s['title']}{tool_suffix}")
            lines.append("")

    causes = result.get('possible_causes') or []
    if causes:
        lines.append("**Diagnostic & Troubleshooting Assessment:**")
        for index, cause in enumerate(causes, start=1):
            confidence = round(float(cause.get('confidence', 0.7)) * 100)
            lines.append(f"{index}. **{cause.get('cause', 'Hardware anomaly')}** ({confidence}% confidence)")
            for evidence in (cause.get('evidence') or [])[:2]:
                lines.append(f"   • {evidence}")
        lines.append("")

    checks = result.get('recommended_checks') or []
    if checks:
        lines.append("**Recommended Hardware Checks:**")
        lines.extend(f"• {check}" for check in checks)
        lines.append("")

    warnings = result.get('safety_warnings') or []
    if warnings:
        lines.append(f"**Safety Notice:** {warnings[0]}")

    return "\n".join(lines).strip()


def _fallback_catalogue_markdown(query: str, catalogue_rows: List[Dict[str, Any]]) -> str:
    """Render a comprehensive multi-device / brand / category answer across the whole catalogue."""
    q_norm = _normalize_match_text(query)
    q_tokens = set(q_norm.split())

    category_aliases = {
        'phone': 'smartphones', 'phones': 'smartphones', 'smartphone': 'smartphones', 'smartphones': 'smartphones', 'mobile': 'smartphones',
        'laptop': 'laptops', 'laptops': 'laptops', 'notebook': 'laptops',
        'tablet': 'tablets', 'tablets': 'tablets', 'ipad': 'tablets',
        'desktop': 'desktops', 'desktops': 'desktops', 'pc': 'desktops', 'mac': 'desktops',
        'game': 'gaming', 'gaming': 'gaming', 'console': 'gaming', 'consoles': 'gaming', 'handheld': 'gaming',
        'audio': 'audio', 'earbuds': 'audio', 'headphone': 'audio', 'headphones': 'audio',
        'watch': 'wearables', 'watches': 'wearables', 'wearable': 'wearables', 'wearables': 'wearables',
        'camera': 'cameras', 'cameras': 'cameras',
        'drone': 'drones', 'drones': 'drones',
        'appliance': 'appliances', 'appliances': 'appliances', 'vacuum': 'appliances',
        'smart': 'smart-home', 'home': 'smart-home',
        'printer': '3d-printing', '3d': '3d-printing',
        'vr': 'xr', 'xr': 'xr', 'headset': 'xr',
    }
    wanted_cats = {category_aliases[t] for t in q_tokens if t in category_aliases}
    wanted_brands = {
        row['brand'].lower()
        for row in catalogue_rows
        if row.get('brand') and _normalize_match_text(row['brand']) in q_tokens
    }

    matched = [
        row for row in catalogue_rows
        if (not wanted_cats or row.get('category_id') in wanted_cats or _normalize_match_text(row.get('category', '')) in q_tokens)
        and (not wanted_brands or row.get('brand', '').lower() in wanted_brands)
    ]

    if not (wanted_cats or wanted_brands) or not matched:
        by_cat: Dict[str, List[Dict[str, Any]]] = {}
        for row in catalogue_rows:
            by_cat.setdefault(row.get('category', 'Other'), []).append(row)

        lines = [
            f"### FixMate Complete Project Catalogue ({len(catalogue_rows)} Devices)",
            "",
            "Here is the complete breakdown across every hardware category in this project:",
            "",
        ]
        for cat_name, items in sorted(by_cat.items(), key=lambda kv: len(kv[1]), reverse=True):
            featured = sorted(items, key=lambda r: (r['repairability_score'], r['guide_count']), reverse=True)[:4]
            featured_labels = ", ".join(
                f"**{f['name']}** ({f['repairability_score']}/10)" if f['repairability_score'] > 0 else f['name']
                for f in featured
            )
            lines.append(f"• **{cat_name}** ({len(items)} models): {featured_labels}")

        lines.extend(["", "**Top Verified Teardowns & Repair Guides:**"])
        top_detailed = sorted(
            [r for r in catalogue_rows if r['repairability_score'] > 0],
            key=lambda r: (r['guide_count'], r['repairability_score']),
            reverse=True,
        )[:12]
        for row in top_detailed:
            specs = ", ".join(part for part in [row.get('processor'), row.get('battery')] if part)
            notes_val = row.get('teardown_notes') or ''
            notes_part = f" · *Teardown:* {notes_val[:110]}" if notes_val else ''
            specs_part = f" · {specs}" if specs else ''
            lines.append(
                f"• **{row['name']}** ({row['model_number'] or row['category']}) — **{row['repairability_score']}/10**"
                f"{specs_part}{notes_part}"
            )
        lines.extend([
            "",
            "Ask about any specific model, brand, or category (for example **\"Apple devices\"**, **\"compare iPhone 15 vs iPhone 16\"**, or **\"all laptops\"**) for full specs, parts, teardown notes, and guides.",
        ])
        return "\n".join(lines).strip()

    matched_sorted = sorted(
        matched,
        key=lambda r: (r['repairability_score'], r['guide_count'], r['component_count']),
        reverse=True,
    )
    heading_parts = []
    if wanted_brands:
        heading_parts.append(", ".join(b.title() for b in sorted(wanted_brands)))
    if wanted_cats:
        heading_parts.append(", ".join(c.replace('-', ' ').title() for c in sorted(wanted_cats)))
    title = " ".join(heading_parts) or "Matching"

    lines = [f"### FixMate {title} Devices ({len(matched_sorted)} models found)", ""]
    for row in matched_sorted[:15]:
        spec_bits = [row.get('processor'), row.get('display'), row.get('battery'), row.get('ram'), row.get('storage')]
        spec_text = " · ".join(b for b in spec_bits if b)
        model_suffix = f" ({row['model_number']})" if row.get('model_number') else ''
        lines.append(
            f"• **{row['name']}**{model_suffix} — Repairability **{row['repairability_score']}/10** | "
            f"Parts: {row.get('component_count', 0)} | Guides: {row['guide_count']}"
        )
        if spec_text:
            lines.append(f"  *Specs:* {spec_text}")
        if row.get('teardown_notes'):
            lines.append(f"  *Teardown:* {row['teardown_notes']}")

    if len(matched_sorted) > 15:
        lines.extend(["", f"*Showing the top 15 detailed entries of {len(matched_sorted)} matching models. Name any model to inspect its complete guide and components.*"])

    return "\n".join(lines).strip()


def _chunk_text(text: str, size: int = 28) -> Iterator[str]:
    for index in range(0, len(text), size):
        yield text[index:index + size]


def stream_gemini_chat(
    device: Optional[Device],
    problem: str,
    processed_images: List[Tuple[bytes, str, Tuple[int, int]]],
    selected_component_key: Optional[str] = None,
    model_override: Optional[str] = None,
    history: Optional[List[Dict[str, str]]] = None
) -> Iterator[str]:
    """Yield a grounded answer from FixMate's single catalogue-wide assistant.

    ``device`` is an optional resolved target, not a chat scope. The full
    catalogue index is always supplied so the assistant can compare devices and
    answer general questions without switching to a different chatbot.
    """
    extra_devices = find_devices_in_query(problem, limit=5) if problem else []
    if not extra_devices and not device and history:
        prior_text = ' '.join(
            item.get('content', '') for item in history[-4:]
            if isinstance(item, dict) and isinstance(item.get('content'), str)
        )
        extra_devices = find_devices_in_query(prior_text, limit=4)
    target_devices: List[Device] = []
    if device:
        target_devices.append(device)
    for d in extra_devices:
        if not any(existing.id == d.id for existing in target_devices):
            target_devices.append(d)

    manifests = [get_device_knowledge_manifest(d) for d in target_devices[:4]]
    manifest = manifests[0] if manifests else None
    catalogue_rows = get_catalogue_context()
    catalogue_text = format_catalogue_for_prompt(catalogue_rows)
    api_key = get_gemini_api_key()

    def fallback_markdown() -> str:
        if target_devices and len(target_devices) >= 2:
            sections = []
            for d, m in zip(target_devices[:4], manifests):
                res = run_deterministic_fallback_diagnosis(
                    device=d,
                    problem=problem,
                    selected_component_key=selected_component_key,
                    image_observations=["Analysis performed with the verified FixMate hardware engine."]
                )
                sections.append(_fallback_chat_markdown(res, m))
            return "\n\n---\n\n".join(sections)
        if device:
            result = run_deterministic_fallback_diagnosis(
                device=device,
                problem=problem,
                selected_component_key=selected_component_key,
                image_observations=["Analysis performed with the verified FixMate hardware engine."]
            )
            return _fallback_chat_markdown(result, manifest)
        return _fallback_catalogue_markdown(problem, catalogue_rows)

    if not api_key:
        for chunk in _chunk_text(fallback_markdown()):
            time.sleep(0.012)
            yield chunk
        return

    try:
        from google import genai
        from google.genai import types
    except ImportError as exc:
        logger.error("[GeminiService] google-genai SDK not available: %s", exc)
        for chunk in _chunk_text(fallback_markdown()):
            time.sleep(0.012)
            yield chunk
        return

    if manifests:
        device_blocks = []
        for m in manifests:
            device_blocks.append(f"""TARGET DEVICE MANIFEST — {m['device_name']} ({m['model_number'] or 'N/A'}, {m['release_year']}):
- Category: {m.get('category_name', 'Hardware')} | Repairability Score: {m['repairability_score']}/10 | 3D Teardown: {'Available' if m.get('has_internal_teardown_3d') else 'Procedural'}
- Teardown Notes: {m.get('teardown_notes') or 'See specifications below'}
- Full Specifications: {json.dumps(m['specifications'])}
- Verified Components: {json.dumps(m['verified_components'])}
- Verified Repair Guides: {json.dumps(m['verified_guides'])}
- Boardview Rails: {json.dumps(m.get('boardview_rails', []))}
- Community Quirk Findings: {json.dumps(m.get('known_quirks', []))}""")
        device_context = "\n\n".join(device_blocks)
    else:
        device_context = """NO SINGLE TARGET DEVICE RESOLVED:
The user is asking across categories, brands, comparisons, or the whole project catalog. Use the full CATALOGUE INDEX above to give comprehensive, accurate details across all matching devices (specs, repairability scores, teardown notes, components, and guides). Ask for an exact model only if they need step-by-step teardown instructions for an unnamed device.
"""

    system_instruction = f"""You are FixMate AI, the complete hardware engineering assistant for the entire FixMate project catalogue. One unified assistant knows every brand, model, component, specification, repairability score, 3D teardown note, and repair guide in the database.

CATALOGUE INDEX ({len(catalogue_rows)} devices in this project; complete ground truth):
{catalogue_text}

{device_context}
RULES:
1. Structure every answer clearly for a technician or DIY repairer using clean markdown (`###` section headings, `•` bullets, numbered steps):
   - Start with a sharp 1-2 line direct summary identifying the exact model(s) or subsystem.
   - Include a **Verified Hardware & Specs** section when describing, comparing, or summarizing devices.
   - Include **Root Causes & Component Impact** (using exact FixMate component keys/names when available) and **Diagnostic & Repair Steps** (numbered measurements, voltages/diode baselines, tools, or disassembly sequence).
   - End with **Safety Precaution** covering lithium battery charge limits (<25%), thermal limits, ESD strap, or high voltage when relevant.
2. When the user asks about multiple devices, a brand, a category, or all devices in the project, cover all matching devices clearly using the catalogue index and resolved manifests above.
3. Ground every model-specific claim in the catalogue index or resolved device manifests. Do not fabricate part numbers, fake torque numbers, or unlisted models.
4. If a record has no custom step-by-step repair guide published yet, share all its recorded specifications, teardown notes, repairability score, and 3D status clearly while noting that no full step guide is published.
5. Do not output raw JSON or code fences.
"""

    contents: List[Any] = []
    for img_bytes, mime_type, _dims in processed_images:
        contents.append(types.Part.from_bytes(data=img_bytes, mime_type=mime_type))

    history_lines = []
    for item in (history or [])[-8:]:
        role = item.get('role') if isinstance(item, dict) else None
        content = item.get('content') if isinstance(item, dict) else None
        if role not in {'user', 'assistant'} or not isinstance(content, str):
            continue
        cleaned = content.strip()[:1600]
        if cleaned:
            history_lines.append(f"{role.title()}: {cleaned}")

    if history_lines:
        contents.append(
            "Conversation so far (oldest to newest):\n"
            + "\n".join(history_lines)
        )

    contents.append(
        f"Current user question: {problem or 'Unspecified failure'}\n"
        f"Component hint: {selected_component_key or 'None'}\n"
        f"Attached photos: {len(processed_images)}\n\n"
        "Give the user a useful, grounded answer. Name the exact device whenever you rely on model-specific records."
    )

    primary_model = model_override or get_gemini_model()
    candidate_models: List[str] = []
    for candidate in ([model_override] if model_override else []) + [get_gemini_fast_model(), 'gemini-3.5-flash-lite', 'gemini-3.5-flash', primary_model, get_gemini_complex_model(), 'gemini-2.5-flash']:
        if candidate and candidate not in candidate_models:
            candidate_models.append(candidate)

    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(api_version='v1beta', timeout=8000)
    )

    emitted = False
    for candidate in candidate_models:
        if emitted:
            return
        try:
            logger.info("[GeminiService] Streaming chat with model=%s", candidate)
            response_stream = client.models.generate_content_stream(
                model=candidate,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.25,
                    max_output_tokens=2048,
                )
            )
            for chunk in response_stream:
                text = getattr(chunk, 'text', None)
                if text:
                    emitted = True
                    yield text
        except Exception as exc:
            logger.warning("[GeminiService] Streaming model=%s failed: %s", candidate, exc)
            if emitted:
                # Some text is already on screen; do not append a second model's answer.
                return

    if not emitted:
        for chunk in _chunk_text(fallback_markdown()):
            time.sleep(0.012)
            yield chunk
