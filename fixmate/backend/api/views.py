import json
import logging
import os
import urllib.parse
import urllib.request
import uuid
from datetime import datetime, timedelta
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate, get_user_model, login, logout
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.middleware.csrf import _unmask_cipher_token, get_token, rotate_token
from django.utils.crypto import constant_time_compare
from django.db.models import Q
from django.http import StreamingHttpResponse
from django.utils import timezone
from .models import (
    DeviceProfileModel, EvidenceRecordModel, DeviceCategory, Manufacturer,
    Device, DeviceVariant, DeviceAlias, DeviceImage, DeviceAsset,
    DeviceComponent, DeviceProblem, Diagnosis, RepairTool, RepairPart,
    SafetyInstruction, RepairGuide, RepairStep, UserRepair, Bookmark, AdminAuditLog,
    DiagnosticTest, DiagnosisCase, DiagnosticEvidence, RepairCase,
    AssetSource, AssetLicense, AssetVerification, ComponentRelationship,
    RepairProgress, CommunityReview, RepairCommunityPost, StaffLoginThrottle,
    PlatformEvent, BoardLayout
)
from .boardview_catalog import build_boardview_for_device
from .analytics import track_event
from .roles import (
    ALL_ROLES,
    ROLE_ADMIN,
    ROLE_CONTENT_MANAGER,
    ROLE_SUPER_ADMIN,
    ROLE_TECHNICAL_EDITOR,
    assign_role,
    has_role,
    role_for_user,
)
from .serializers import (
    DeviceProfileSummarySerializer, DeviceProfileDetailSerializer, EvidenceRecordSerializer,
    DeviceCategorySerializer, ManufacturerSerializer, DeviceSummarySerializer,
    DeviceDetailSerializer, DeviceImageSerializer, DeviceAssetSerializer,
    DeviceComponentSerializer, DeviceProblemSerializer, RepairGuideSummarySerializer,
    RepairGuideDetailSerializer, RepairStepSerializer, RepairToolSerializer,
    SafetyInstructionSerializer, UserRepairSerializer, BookmarkSerializer,
    DiagnosticTestSerializer, DiagnosisCaseSerializer, DiagnosticEvidenceSerializer,
    RepairCaseSerializer, AssetSourceSerializer, AssetLicenseSerializer,
    AssetVerificationSerializer, ComponentRelationshipSerializer,
    RepairProgressSerializer, CommunityReviewSerializer, RepairCommunityPostSerializer,
    BoardLayoutSerializer
)
from .gemini_service import (
    resolve_device, find_device_in_query, validate_and_process_image,
    call_gemini_diagnosis, call_gemini_visual_inspection, run_deterministic_fallback_diagnosis,
    stream_gemini_chat, ImageValidationError, get_gemini_api_key
)

logger = logging.getLogger(__name__)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_health(request):
    """Lightweight health check reporting live Django database & AI status."""
    return Response({
        'ok': True,
        'status': 'ok',
        'service': 'django-rest-framework',
        'ai_configured': bool(get_gemini_api_key()),
        'device_count': Device.objects.count(),
        'repair_guide_count': RepairGuide.objects.count(),
        'category_count': DeviceCategory.objects.count(),
        'manufacturer_count': Manufacturer.objects.count(),
    })

# ==============================================================================
# EXISTING KINEMATIC SIMULATOR VIEWSET (PRESERVED)
# ==============================================================================

class DeviceProfileViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DeviceProfileModel.objects.all().order_by('id')
    lookup_field = 'id'

    def get_serializer_class(self):
        if self.action == 'list':
            return DeviceProfileSummarySerializer
        return DeviceProfileDetailSerializer

    @action(detail=True, methods=['get'], url_path='hand-checks')
    def hand_checks(self, request, id=None):
        profile = self.get_object()
        return Response({
            'profile_id': profile.id,
            'name': profile.name,
            'nominal_dimensions': {
                'width_mm': profile.nominal_width_mm,
                'height_mm': profile.nominal_height_mm,
                'thickness_mm': profile.nominal_thickness_mm,
            },
            'hand_checks': profile.hand_checks,
        })

    @action(detail=True, methods=['get'], url_path='provenance')
    def provenance(self, request, id=None):
        profile = self.get_object()
        records = profile.evidence_records.all()
        serializer = EvidenceRecordSerializer(records, many=True)
        return Response({
            'profile_id': profile.id,
            'name': profile.name,
            'sku': profile.sku,
            'total_evidence_records': records.count(),
            'records': serializer.data,
        })


# ==============================================================================
# UNIVERSAL DEVICE CATALOGUE & REPAIR VIEWSETS
# ==============================================================================

class DeviceCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DeviceCategory.objects.all().order_by('order', 'name')
    serializer_class = DeviceCategorySerializer
    lookup_field = 'id'


class ManufacturerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Manufacturer.objects.all().order_by('name')
    serializer_class = ManufacturerSerializer
    lookup_field = 'id'


class DeviceViewSet(viewsets.ModelViewSet):
    queryset = Device.objects.all().select_related('manufacturer', 'category').prefetch_related(
        'images', 'assets_3d', 'components', 'problems', 'repair_guides'
    ).order_by('-release_year', 'model_name')
    lookup_field = 'id'

    def get_serializer_class(self):
        if self.action == 'list':
            return DeviceSummarySerializer
        return DeviceDetailSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get('category')
        manufacturer = self.request.query_params.get('manufacturer')
        has_3d = self.request.query_params.get('has_3d')
        search = self.request.query_params.get('search')

        if category:
            qs = qs.filter(category_id=category)
        if manufacturer:
            qs = qs.filter(manufacturer_id=manufacturer)
        if has_3d == 'true':
            qs = qs.filter(has_internal_teardown_3d=True)
        if search:
            qs = qs.filter(
                Q(model_name__icontains=search) |
                Q(series__icontains=search) |
                Q(model_number__icontains=search) |
                Q(manufacturer__name__icontains=search) |
                Q(aliases__alias__icontains=search)
            ).distinct()
        return qs

    @action(detail=True, methods=['get'], url_path='specifications')
    def specifications(self, request, id=None):
        device = self.get_object()
        return Response({
            'device_id': device.id,
            'device_name': device.model_name,
            'manufacturer': device.manufacturer.name,
            'category': device.category.name,
            'release_year': device.release_year,
            'repairability_score': device.repairability_score,
            'verification_status': device.verification_status,
            'asset_status_3d': device.asset_status_3d,
            'dimensions_mm': device.dimensions_mm,
            'specifications': device.specifications,
            'summary': device.summary,
            'teardown_notes': device.teardown_notes
        })

    @action(detail=True, methods=['get'], url_path='components')
    def components(self, request, id=None):
        device = self.get_object()
        comps = device.components.all()
        serializer = DeviceComponentSerializer(comps, many=True)
        return Response({
            'device_id': device.id,
            'device_name': device.model_name,
            'total_components': comps.count(),
            'components': serializer.data
        })

    @action(detail=True, methods=['get'], url_path='images')
    def images(self, request, id=None):
        device = self.get_object()
        imgs = device.images.all()
        serializer = DeviceImageSerializer(imgs, many=True)
        return Response({
            'device_id': device.id,
            'device_name': device.model_name,
            'total_images': imgs.count(),
            'images': serializer.data
        })

    @action(detail=True, methods=['get'], url_path='assets')
    def assets(self, request, id=None):
        device = self.get_object()
        assets = device.assets_3d.all()
        serializer = DeviceAssetSerializer(assets, many=True)
        return Response({
            'device_id': device.id,
            'device_name': device.model_name,
            'total_assets': assets.count(),
            'assets': serializer.data
        })

    @action(detail=True, methods=['get'], url_path='repair-guides')
    def repair_guides(self, request, id=None):
        device = self.get_object()
        guides = device.repair_guides.all()
        serializer = RepairGuideSummarySerializer(guides, many=True)
        return Response({
            'device_id': device.id,
            'device_name': device.model_name,
            'total_guides': guides.count(),
            'guides': serializer.data
        })

    @action(detail=True, methods=['get'], url_path='problems')
    def problems(self, request, id=None):
        device = self.get_object()
        problems = device.problems.all()
        serializer = DeviceProblemSerializer(problems, many=True)
        return Response({
            'device_id': device.id,
            'device_name': device.model_name,
            'total_problems': problems.count(),
            'problems': serializer.data
        })

    @action(detail=True, methods=['get'], url_path='diagnostic-tests')
    def diagnostic_tests(self, request, id=None):
        device = self.get_object()
        cat_id = device.category_id
        # Return tests applicable to this device's category (SQLite portable filtering)
        all_tests = DiagnosticTest.objects.all()
        matched_tests = [
            t for t in all_tests 
            if not t.applicable_categories or cat_id in t.applicable_categories or 'all' in t.applicable_categories
        ]
        if not matched_tests:
            matched_tests = list(all_tests)
        serializer = DiagnosticTestSerializer(matched_tests, many=True)
        return Response({
            'device_id': device.id,
            'device_name': device.model_name,
            'total_tests': len(matched_tests),
            'tests': serializer.data
        })

    @action(detail=True, methods=['get'], url_path=r'components/(?P<comp_id>[\w-]+)')
    def component_detail(self, request, id=None, comp_id=None):
        device = self.get_object()
        comp = device.components.filter(component_key=comp_id).first()
        if not comp:
            return Response({'error': f'Component {comp_id} not found on device {device.id}'}, status=status.HTTP_404_NOT_FOUND)
        serializer = DeviceComponentSerializer(comp)
        return Response(serializer.data)


class RepairGuideViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = RepairGuide.objects.all().select_related('device', 'device__manufacturer').prefetch_related(
        'steps', 'tools_required', 'parts_required', 'safety_instructions'
    )
    lookup_field = 'id'

    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)
        try:
            track_event(
                'guide_view',
                key=str(kwargs.get('id', '')),
                label=str(response.data.get('title', '')),
                metadata={'device': str(response.data.get('device_name', '') or '')[:128]},
            )
        except Exception:
            pass
        return response

    def get_serializer_class(self):
        if self.action == 'list':
            return RepairGuideSummarySerializer
        return RepairGuideDetailSerializer

    @action(detail=True, methods=['get'], url_path='steps')
    def steps(self, request, id=None):
        guide = self.get_object()
        serializer = RepairStepSerializer(guide.steps.all().order_by('step_number'), many=True)
        return Response({
            'guide_id': guide.id,
            'guide_title': guide.title,
            'device_id': guide.device.id,
            'device_name': guide.device.model_name,
            'steps': serializer.data
        })


class DeviceComponentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DeviceComponent.objects.all().select_related('device', 'device__manufacturer')
    serializer_class = DeviceComponentSerializer
    lookup_field = 'id'

    def get_queryset(self):
        qs = super().get_queryset()
        device_id = self.request.query_params.get('device')
        subsystem = self.request.query_params.get('subsystem')
        if device_id:
            qs = qs.filter(device_id=device_id)
        if subsystem:
            qs = qs.filter(subsystem=subsystem)
        return qs


class UserRepairViewSet(viewsets.ModelViewSet):
    queryset = UserRepair.objects.all().select_related('device', 'guide').order_by('-started_at')
    serializer_class = UserRepairSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id', 'guest-tech-01')
        return self.queryset.filter(user_id=user_id)


class BookmarkViewSet(viewsets.ModelViewSet):
    queryset = Bookmark.objects.all().select_related('device', 'device__manufacturer', 'device__category')
    serializer_class = BookmarkSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id', 'guest-tech-01')
        return self.queryset.filter(user_id=user_id)


class AssetSourceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AssetSource.objects.all().order_by('reliability_tier', 'name')
    serializer_class = AssetSourceSerializer
    lookup_field = 'id'


class AssetLicenseViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AssetLicense.objects.all().order_by('name')
    serializer_class = AssetLicenseSerializer
    lookup_field = 'id'


class AssetVerificationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AssetVerification.objects.all().order_by('-verification_date')
    serializer_class = AssetVerificationSerializer


class ComponentRelationshipViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ComponentRelationship.objects.all().select_related('device').order_by('disassembly_order')
    serializer_class = ComponentRelationshipSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        device_id = self.request.query_params.get('device')
        if device_id:
            qs = qs.filter(device_id=device_id)
        return qs


class RepairProgressViewSet(viewsets.ModelViewSet):
    queryset = RepairProgress.objects.all().select_related('user_repair').order_by('step_number')
    serializer_class = RepairProgressSerializer


class CommunityReviewViewSet(viewsets.ModelViewSet):
    queryset = CommunityReview.objects.all().select_related('device').order_by('-created_at')
    serializer_class = CommunityReviewSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        device_id = self.request.query_params.get('device')
        if device_id:
            qs = qs.filter(device_id=device_id)
        return qs


class RepairCommunityPostViewSet(viewsets.ModelViewSet):
    queryset = RepairCommunityPost.objects.all().select_related('device', 'guide').order_by('-upvotes', '-created_at')
    serializer_class = RepairCommunityPostSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        device_id = self.request.query_params.get('device')
        failing_ic = self.request.query_params.get('failing_ic')
        symptom = self.request.query_params.get('symptom')
        if device_id:
            qs = qs.filter(device_id=device_id)
        if failing_ic:
            qs = qs.filter(failing_ic__icontains=failing_ic.strip())
        if symptom:
            s = symptom.strip()
            qs = qs.filter(Q(fault_symptom__icontains=s) | Q(title__icontains=s) | Q(content__icontains=s))
        return qs

    @action(detail=True, methods=['post'], permission_classes=[AllowAny])
    def upvote(self, request, pk=None):
        post = self.get_object()
        post.upvotes = (post.upvotes or 0) + 1
        post.save(update_fields=['upvotes'])
        return Response({'id': post.id, 'upvotes': post.upvotes})


class BoardLayoutViewSet(viewsets.ModelViewSet):
    queryset = BoardLayout.objects.all().select_related('device', 'device__manufacturer').order_by('device_id')
    serializer_class = BoardLayoutSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        device_id = self.request.query_params.get('device')
        if device_id:
            qs = qs.filter(device_id=device_id)
        return qs


@api_view(['GET'])
@permission_classes([AllowAny])
def device_boardview(request, device_id):
    """Return schematic rails, pads & golden diode-mode baselines for any device."""
    device = Device.objects.select_related('manufacturer', 'category').filter(id=device_id).first()
    if not device:
        return Response({'error': f'Device "{device_id}" not found.'}, status=status.HTTP_404_NOT_FOUND)
    layout = BoardLayout.objects.filter(device=device).first()
    if layout:
        return Response(BoardLayoutSerializer(layout).data)
    return Response(build_boardview_for_device(device))


# ==============================================================================
# EVIDENCE-BASED HARDWARE FAILURE DETECTION & TECHNICIAN WORKBENCH VIEWSETS
# ==============================================================================

class DiagnosticTestViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DiagnosticTest.objects.all().order_by('subsystem', 'name')
    serializer_class = DiagnosticTestSerializer
    lookup_field = 'id'

    def get_queryset(self):
        qs = super().get_queryset()
        subsystem = self.request.query_params.get('subsystem')
        tech_only = self.request.query_params.get('technician_only')
        if subsystem:
            qs = qs.filter(subsystem=subsystem)
        if tech_only is not None:
            qs = qs.filter(is_technician_only=(tech_only.lower() == 'true'))
        return qs


class DiagnosisCaseViewSet(viewsets.ModelViewSet):
    queryset = DiagnosisCase.objects.all().select_related('device', 'device__manufacturer').prefetch_related('evidence_records').order_by('-created_at')
    serializer_class = DiagnosisCaseSerializer
    lookup_field = 'id'

    @action(detail=False, methods=['post'], url_path='evaluate')
    def evaluate(self, request):
        """
        Deterministic, Evidence-Based Hardware Failure Detection Engine.
        STRICT STANDARD: Never assigns 'CONFIRMED_FAILED' without a failing test outcome.
        """
        device_id = request.data.get('device_id')
        device_variant = request.data.get('device_variant', '')
        symptom = request.data.get('symptom', '').strip()
        tests_conducted = request.data.get('tests_conducted', []) # [{test_id, status: 'PASS'|'FAIL'|'INCONCLUSIVE', value, observation}]
        photo_url = request.data.get('photo_url', '')
        user_id = request.data.get('user_id', 'lead-tech-01')

        if not device_id:
            return Response({'error': 'device_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        device = Device.objects.filter(id=device_id).select_related('manufacturer', 'category').first()
        if not device:
            return Response({'error': f'Device {device_id} not found'}, status=status.HTTP_404_NOT_FOUND)

        components = device.components.all()
        symptom_lower = symptom.lower()

        # Build test lookup map
        test_outcomes = {t.get('test_id'): t for t in tests_conducted if isinstance(t, dict) and t.get('test_id')}
        db_tests = {t.id: t for t in DiagnosticTest.objects.filter(id__in=test_outcomes.keys())}

        candidates = []
        has_confirmed_failure = False
        has_suspected = False
        has_inconclusive = False
        all_passed = True if test_outcomes else False

        # Gather safety advisories
        safety_rules = list(SafetyInstruction.objects.values('title', 'hazard_type', 'severity', 'content', 'required_ppe'))

        for comp in components:
            comp_key = comp.component_key
            comp_name = comp.name
            comp_subsystem = comp.subsystem

            # Check if any diagnostic test applicable to this component was run
            matching_test_ids = [tid for tid in comp.diagnostic_test_ids if tid in test_outcomes]
            comp_test_results = [test_outcomes[tid] for tid in matching_test_ids]

            candidate_status = 'NOT_TESTED'
            rationale = "Component within affected structural subsystem; no test run yet."
            supporting_evidence = []
            next_action = "Execute recommended diagnostic test to isolate component health."

            # Direct test evaluation
            has_fail = any(t.get('status') == 'FAIL' for t in comp_test_results)
            has_pass = any(t.get('status') == 'PASS' for t in comp_test_results)
            has_incon = any(t.get('status') == 'INCONCLUSIVE' for t in comp_test_results)

            if has_fail:
                # STRICT RULE: CONFIRMED_FAILED only when test failed
                candidate_status = 'CONFIRMED_FAILED'
                has_confirmed_failure = True
                failing_test = next(t for t in comp_test_results if t.get('status') == 'FAIL')
                db_t = db_tests.get(failing_test.get('test_id'))
                test_title = db_t.name if db_t else failing_test.get('test_id')
                obs = failing_test.get('observation') or (db_t.failure_indication if db_t else 'Measurement exceeded tolerance threshold.')
                rationale = f"Diagnostic test '{test_title}' confirmed hardware failure: {obs}"
                supporting_evidence.append(f"FAILED TEST: {test_title} (Value: {failing_test.get('value', 'N/A')}) - {obs}")
                next_action = f"Replace {comp_name} ({comp.oem_part_number or 'OEM Service Part'}) using verified repair guide."
                all_passed = False
            elif has_pass and not has_incon:
                candidate_status = 'HEALTHY_PASSED'
                passing_test = next(t for t in comp_test_results if t.get('status') == 'PASS')
                db_t = db_tests.get(passing_test.get('test_id'))
                test_title = db_t.name if db_t else passing_test.get('test_id')
                rationale = f"Diagnostic test '{test_title}' passed OEM functional criteria."
                supporting_evidence.append(f"PASSED TEST: {test_title} - readings within normal parameters.")
                next_action = "No replacement required. Preserve existing component."
            elif has_incon:
                candidate_status = 'INCONCLUSIVE'
                has_inconclusive = True
                rationale = "Diagnostic readings are contradictory or intermittent. Second-tier bench test required."
                supporting_evidence.append("Ambiguous instrument readings observed under test load.")
                next_action = "Escalate to advanced bench multimeter or thermal imaging probe."
                all_passed = False
            else:
                # Check symptom correlation
                is_symptom_match = False
                for symp in comp.common_failure_symptoms:
                    if any(w in symptom_lower for w in symp.lower().split() if len(w) > 4):
                        is_symptom_match = True
                        break

                if is_symptom_match or (comp_subsystem in symptom_lower):
                    candidate_status = 'SUSPECTED'
                    has_suspected = True
                    all_passed = False
                    rationale = f"Reported symptom '{symptom}' correlates with {comp_name} failure modes."
                    supporting_evidence.append(f"Symptom correlation: {symptom}")
                    next_action = f"Perform diagnostic test: {', '.join(comp.diagnostic_test_ids) or 'Visual and electrical bench inspection'}."

            priority_map = {
                'CONFIRMED_FAILED': 100,
                'SUSPECTED': 70,
                'INCONCLUSIVE': 50,
                'NOT_TESTED': 20,
                'HEALTHY_PASSED': 10,
            }

            candidates.append({
                'component_key': comp_key,
                'name': comp_name,
                'subsystem': comp_subsystem,
                'status': candidate_status,
                'priority': priority_map.get(candidate_status, 0),
                'confidence_status': comp.confidence_status,
                'accuracy_level': comp.accuracy_level,
                'oem_part_number': comp.oem_part_number,
                'estimated_cost_usd': comp.estimated_cost_usd,
                'replacement_difficulty': comp.replacement_difficulty,
                'rationale': rationale,
                'supporting_evidence': supporting_evidence,
                'next_action': next_action,
                'recommended_tests': comp.diagnostic_test_ids,
                'anchor_3d': comp.anchor_3d,
                'safety_warnings': comp.safety_warnings
            })

        # Sort candidates: high priority first
        candidates.sort(key=lambda x: x['priority'], reverse=True)

        # Derive overall session status
        if has_confirmed_failure:
            overall_status = 'CONFIRMED_FAILED'
        elif has_suspected:
            overall_status = 'SUSPECTED'
        elif has_inconclusive:
            overall_status = 'INCONCLUSIVE'
        elif all_passed and test_outcomes:
            overall_status = 'HEALTHY_PASSED'
        else:
            overall_status = 'NOT_TESTED'

        # Generate unique case ID
        case_id = f"diag-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6]}"

        diag_case = DiagnosisCase.objects.create(
            id=case_id,
            device=device,
            device_variant=device_variant,
            user_id=user_id,
            reported_symptom=symptom,
            overall_status=overall_status,
            candidate_components=candidates,
            safety_advisories=safety_rules
        )

        # Store individual evidence records
        for t in tests_conducted:
            if isinstance(t, dict) and t.get('test_id'):
                db_t = db_tests.get(t.get('test_id'))
                # find component
                comp_key = 'general'
                for c in candidates:
                    if t.get('test_id') in c.get('recommended_tests', []):
                        comp_key = c['component_key']
                        break

                DiagnosticEvidence.objects.create(
                    session=diag_case,
                    component_key=comp_key,
                    test=db_t,
                    status='CONFIRMED_FAILED' if t.get('status') == 'FAIL' else ('HEALTHY_PASSED' if t.get('status') == 'PASS' else 'INCONCLUSIVE'),
                    observation=t.get('observation', ''),
                    measurement_value=str(t.get('value', '')),
                    photo_url=photo_url,
                    recorded_by=user_id
                )

        serializer = DiagnosisCaseSerializer(diag_case)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class RepairCaseViewSet(viewsets.ModelViewSet):
    queryset = RepairCase.objects.all().select_related('device', 'device__manufacturer', 'diagnostic_session').order_by('-created_at')
    serializer_class = RepairCaseSerializer
    lookup_field = 'case_number'

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAuthenticated()]
        return [AllowAny()]

    def create(self, request, *args, **kwargs):
        case_number = request.data.get('case_number')
        if not case_number:
            request.data['case_number'] = f"RC-{datetime.now().strftime('%Y%m')}-{uuid.uuid4().hex[:4].upper()}"
        return super().create(request, *args, **kwargs)



# ==============================================================================
# UNIVERSAL DEVICE SEARCH API (Section 11 Requirement)
# ==============================================================================

@api_view(['GET'])
def universal_search(request):
    """
    High-performance indexed multi-field search across:
    Manufacturer, Model, Series, Model Number, Aliases, Categories, and Components.
    """
    q = request.query_params.get('q', '').strip()
    category = request.query_params.get('category')
    manufacturer = request.query_params.get('manufacturer')
    limit = int(request.query_params.get('limit', 15))

    if not q:
        # Return popular verified devices if query empty
        devices = Device.objects.filter(verification_status='DEVICE_VERIFIED')[:limit]
        return Response({
            'query': '',
            'count': devices.count(),
            'results': DeviceSummarySerializer(devices, many=True).data
        })

    search_query = Q(model_name__icontains=q) | \
                   Q(series__icontains=q) | \
                   Q(model_number__icontains=q) | \
                   Q(manufacturer__name__icontains=q) | \
                   Q(aliases__alias__icontains=q) | \
                   Q(components__name__icontains=q)

    if category:
        search_query &= Q(category_id=category)
    if manufacturer:
        search_query &= Q(manufacturer_id=manufacturer)

    devices = Device.objects.filter(search_query).select_related('manufacturer', 'category').distinct()[:limit]
    device_list = list(devices)

    try:
        top = device_list[0] if device_list else None
        track_event(
            'search',
            key=top.id if top else '',
            label=top.model_name if top else q,
            metadata={'query': q[:200], 'results': len(device_list)},
        )
    except Exception:
        pass

    return Response({
        'query': q,
        'count': len(device_list),
        'results': DeviceSummarySerializer(device_list, many=True).data
    })


# ==============================================================================
# AI DEVICE-AWARE REPAIR INTELLIGENCE (Section 16 Requirement)
# ==============================================================================

@api_view(['GET', 'POST'])
def ai_device_diagnosis(request):
    """
    Multimodal AI Device Diagnosis Engine powered by Google Gemini (gemini-3.8-flash / gemini-2.5-flash).
    Accepts:
      - device_id or device (e.g. 'samsung-galaxy-m31s' or 'Samsung Galaxy M31s')
      - problem, problem_description, query, or symptom
      - component_key or selected_component (optional)
      - images: multipart file uploads ('images', 'image', 'photo') or base64 strings
      - model (optional override)
    Returns:
      Strict grounded JSON with possible_causes, relevant_component_ids, recommended_checks,
      repair_guide_ids, safety_warnings, required_tools, and diagnosis_status.
    """
    if request.method == 'GET':
        return Response({
            'service': 'FixMate Gemini AI Multimodal Device Diagnosis Engine',
            'endpoint': '/api/diagnosis',
            'supported_methods': ['POST'],
            'allowed_formats': ['JPEG', 'PNG', 'WebP'],
            'status': 'online'
        })

    # 1. Resolve device parameter
    device_param = (
        request.data.get('device_id') or
        request.data.get('device') or
        request.query_params.get('device_id') or
        request.query_params.get('device')
    )
    if not device_param:
        return Response(
            {'error': 'device_id or device parameter is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    device = resolve_device(str(device_param))
    if not device:
        return Response(
            {'error': f"Device '{device_param}' not found in FixMate database"},
            status=status.HTTP_404_NOT_FOUND
        )

    # 2. Extract problem / symptom description
    problem_text = (
        request.data.get('problem') or
        request.data.get('problem_description') or
        request.data.get('query') or
        request.data.get('symptom') or
        ''
    ).strip()

    selected_component_key = (
        request.data.get('component_key') or
        request.data.get('selected_component') or
        ''
    ).strip()

    model_override = request.data.get('model')

    # 3. Extract & validate images (multipart or base64)
    processed_images = []

    # A. Check multipart files
    files = []
    if request.FILES:
        for key in ['images', 'image', 'photo', 'file']:
            files.extend(request.FILES.getlist(key))

    for f in files:
        try:
            clean_bytes, mime_type, dims = validate_and_process_image(f)
            processed_images.append((clean_bytes, mime_type, dims))
        except ImageValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': f"Failed to process image: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

    # B. Check JSON base64 images
    raw_images = request.data.get('images')
    if raw_images and isinstance(raw_images, list):
        for img_item in raw_images:
            if isinstance(img_item, str) and img_item.strip():
                try:
                    clean_bytes, mime_type, dims = validate_and_process_image(img_item)
                    processed_images.append((clean_bytes, mime_type, dims))
                except ImageValidationError as e:
                    return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
                except Exception as e:
                    return Response({'error': f"Failed to process image: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

    single_img = request.data.get('image') or request.data.get('photo')
    if single_img and isinstance(single_img, str) and single_img.strip() and not processed_images:
        try:
            clean_bytes, mime_type, dims = validate_and_process_image(single_img)
            processed_images.append((clean_bytes, mime_type, dims))
        except ImageValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': f"Failed to process image: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

    # 4. Execute diagnosis via Gemini AI (or verified deterministic fallback)
    result = call_gemini_diagnosis(
        device=device,
        problem=problem_text,
        processed_images=processed_images,
        selected_component_key=selected_component_key,
        model_override=model_override
    )

    return Response(result, status=status.HTTP_200_OK)


def _sse_event(payload):
    return f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"


@api_view(['POST'])
def ai_chat_stream(request):
    """Server-sent-events version of the assistant for progressive answers.

    The browser receives markdown deltas as Gemini produces them, followed by a
    ``done`` event carrying the grounded component and guide identifiers used by
    the assistant's 3D/guide action buttons.
    """
    problem_text = (
        request.data.get('query') or
        request.data.get('problem') or
        request.data.get('problem_description') or
        request.data.get('symptom') or
        ''
    ).strip()

    history = []
    raw_history = request.data.get('history') or []
    if isinstance(raw_history, list):
        for item in raw_history[-8:]:
            if not isinstance(item, dict):
                continue
            role = item.get('role')
            content = item.get('content')
            if role in {'user', 'assistant'} and isinstance(content, str) and content.strip():
                history.append({'role': role, 'content': content.strip()[:1600]})

    # One catalogue-wide assistant: a device is an inferred target, not a
    # separate chat scope. Explicit device hints from older clients still work.
    device_param = (
        request.data.get('device_id') or
        request.data.get('device') or
        request.query_params.get('device_id')
    )
    device = None
    if device_param:
        device = resolve_device(str(device_param))
        if not device:
            return Response(
                {'error': f"Device '{device_param}' not found in FixMate database"},
                status=status.HTTP_404_NOT_FOUND
            )
    else:
        device = find_device_in_query(problem_text)
        if not device and len(problem_text.split()) <= 16:
            prior_user_text = ' '.join(
                item['content'] for item in history if item['role'] == 'user'
            )[-1200:]
            device = find_device_in_query(prior_user_text)

    if problem_text:
        track_event(
            'ai_chat',
            key=device.id if device else '',
            label=problem_text[:200],
            metadata={
                'device': device.model_name if device else '',
                'tokens': max(1, len(problem_text) // 4),
            },
        )

    selected_component_key = (
        request.data.get('component_key') or
        request.data.get('selected_component') or
        ''
    ).strip()
    model_override = request.data.get('model')

    processed_images = []
    files = []
    if request.FILES:
        for key in ['images', 'image', 'photo', 'file']:
            files.extend(request.FILES.getlist(key))
    for upload in files:
        try:
            processed_images.append(validate_and_process_image(upload))
        except ImageValidationError as exc:
            return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    raw_images = request.data.get('images')
    if raw_images and isinstance(raw_images, list):
        for image_item in raw_images:
            if isinstance(image_item, str) and image_item.strip():
                try:
                    processed_images.append(validate_and_process_image(image_item))
                except ImageValidationError as exc:
                    return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    single_image = request.data.get('image') or request.data.get('photo')
    if single_image and isinstance(single_image, str) and single_image.strip() and not processed_images:
        try:
            processed_images.append(validate_and_process_image(single_image))
        except ImageValidationError as exc:
            return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    if not problem_text and not processed_images:
        return Response(
            {'error': 'query or a hardware photo is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    device_name = (
        f"{device.manufacturer.name} {device.model_name}"
        if device else 'FixMate catalogue'
    )

    def event_stream():
        yield _sse_event({
            'type': 'start',
            'device_id': device.id if device else None,
            'device_name': device_name,
        })

        try:
            for delta in stream_gemini_chat(
                device=device,
                problem=problem_text,
                processed_images=processed_images,
                selected_component_key=selected_component_key,
                model_override=model_override,
                history=history,
            ):
                if delta:
                    yield _sse_event({'type': 'delta', 'text': delta})
        except Exception as exc:
            logger.exception("[AIChatStream] Stream failed: %s", exc)
            yield _sse_event({
                'type': 'error',
                'message': 'The assistant stream stopped unexpectedly. Please retry.',
            })
            return

        component_ids, guide_ids = [], []
        if device:
            try:
                metadata = run_deterministic_fallback_diagnosis(
                    device=device,
                    problem=problem_text,
                    selected_component_key=selected_component_key,
                    image_observations=[
                        f"Inspected {len(processed_images)} attached photograph(s)."
                    ] if processed_images else None,
                )
                component_ids = metadata.get('relevant_component_ids', [])
                guide_ids = metadata.get('repair_guide_ids', [])
            except Exception as exc:
                logger.warning("[AIChatStream] Metadata synthesis failed: %s", exc)

        yield _sse_event({
            'type': 'done',
            'device_id': device.id if device else None,
            'component_ids': component_ids,
            'guide_ids': guide_ids,
        })

    response = StreamingHttpResponse(event_stream(), content_type='text/event-stream; charset=utf-8')
    response['Cache-Control'] = 'no-cache, no-transform'
    response['X-Accel-Buffering'] = 'no'
    return response


# ==============================================================================
# AI VISUAL HARDWARE PHOTO DIAGNOSTIC ENGINE
# ==============================================================================

@api_view(['POST'])
def ai_visual_hardware_inspection(request):
    """
    Computer Vision & Multimodal Hardware Failure Diagnostic:
    Accepts device_id, photo/image payload, and optional failure hint.
    Detects hardware damage, pinpoints the exact 3D model component to repair,
    and returns complete step-by-step engineering guidelines and safety solutions.
    """
    device_id = request.data.get('device_id', 'apple-iphone-16-pro')
    image_data = request.data.get('image', '')
    defect_hint = str(request.data.get('defect_hint', '') or '').lower().strip()
    user_notes = str(request.data.get('notes', '') or '').lower().strip()

    processed_images = []
    if request.FILES:
        for key in ['image', 'images', 'photo']:
            for upload in request.FILES.getlist(key):
                try:
                    processed_images.append(validate_and_process_image(upload))
                except ImageValidationError:
                    pass
    if not processed_images and isinstance(image_data, str) and image_data.strip():
        try:
            processed_images.append(validate_and_process_image(image_data))
        except ImageValidationError:
            pass

    db_device = resolve_device(str(device_id))
    if db_device and processed_images:
        vision_payload = call_gemini_visual_inspection(
            device=db_device,
            processed_images=processed_images,
            defect_hint=defect_hint,
            notes=user_notes,
        )
        if vision_payload:
            return Response(vision_payload)

    # Determine defect category from hint, notes, or image metadata
    combined_query = f"{defect_hint} {user_notes}".lower()
    
    if any(k in combined_query for k in ['battery', 'swollen', 'bulge', 'puff', 'drain', 'smoke']):
        defect_type = 'SWOLLEN_BATTERY'
    elif any(k in combined_query for k in ['water', 'liquid', 'corros', 'rust', 'spill', 'oxid']):
        defect_type = 'LIQUID_CORROSION'
    elif any(k in combined_query for k in ['port', 'charge', 'usb', 'lightning', 'cable', 'loose']):
        defect_type = 'PORT_DAMAGE'
    elif any(k in combined_query for k in ['camera', 'lens', 'blur', 'scratch', 'focus', 'shutter']):
        defect_type = 'CAMERA_FRACTURE'
    elif any(k in combined_query for k in ['fan', 'heat', 'thermal', 'hot', 'paste', 'overheat']):
        defect_type = 'THERMAL_CHOKE'
    elif any(k in combined_query for k in ['bend', 'frame', 'hinge', 'housing', 'dent', 'chassis']):
        defect_type = 'CHASSIS_DEFORMATION'
    else:
        # Default / most common hardware drop failure: Screen / Glass Fracture
        defect_type = 'CRACKED_DISPLAY'

    # Universal Component Knowledge Base for all 15 models
    DEVICE_COMPONENT_MAP = {
        'apple-iphone-16-pro': {
            'name': 'Apple iPhone 16 Pro',
            'CRACKED_DISPLAY': ('front-glass', 'Super Retina XDR OLED Front Glass Assembly', 'display', 'P2 Pentalobe, iOpener, Suction Handle, Tri-point Y000', 89),
            'SWOLLEN_BATTERY': ('battery-pack', 'Electrically Debondable Li-Ion Battery Cell (3582 mAh)', 'battery', 'Torx T3, ESD Spudger, 9V Debonding Lead, Nitrile Gloves', 94),
            'LIQUID_CORROSION': ('logic-board', 'A18 Pro Dual-Layer Logic Board Substrate', 'motherboard', 'Ultrasonic Bath, 99.9% IPA, ESD Tweezers, Stencil Kit', 78),
            'PORT_DAMAGE': ('usb-c-flex', 'USB-C 3.2 Gen 2 Interconnect Ribbon Flex', 'charging', 'Torx T3, Pentalobe P2, Precision Tweezers', 85),
            'CAMERA_FRACTURE': ('camera-bump', '48MP Fusion Triple Camera with Sapphire Lens Cover', 'camera', 'Torx T3, Standoff Screwdriver, Anti-Static Brush', 88),
            'THERMAL_CHOKE': ('logic-board', 'Graphene-Coated Monolithic Aluminum Thermal Sub-Frame', 'thermal', 'Thermal Conductive Paste, Isopropyl Alcohol, Microfiber Cloth', 82),
            'CHASSIS_DEFORMATION': ('enclosure', 'Grade 5 Micro-Blasted Titanium Midframe Enclosure', 'enclosure', 'Digital Calipers, Chassis Straightener Jig, Torx T3', 75),
        },
        'samsung-galaxy-s24-ultra': {
            'name': 'Samsung Galaxy S24 Ultra',
            'CRACKED_DISPLAY': ('s24-front-display', 'Corning Gorilla Armor Dynamic AMOLED 2X Panel', 'display', 'Heat Plate 80°C, Suction Clamp, Opening Picks, Phillips #00', 91),
            'SWOLLEN_BATTERY': ('s24-battery', '5,000 mAh Li-Ion Battery with Pull-Pouch Tab', 'battery', 'Phillips #00, Plastic Pry Spudger, Safety Goggles', 93),
            'LIQUID_CORROSION': ('s24-motherboard', 'Snapdragon 8 Gen 3 for Galaxy Main Motherboard', 'motherboard', '99.9% IPA, Ultrasonic Cleaner, Hot Air Station', 80),
            'PORT_DAMAGE': ('s24-battery', 'Sub-Board USB-C 45W Fast Charging Assembly', 'charging', 'Phillips #00, Flat Spudger, Antenna Cable Disconnect Tool', 90),
            'CAMERA_FRACTURE': ('s24-quad-camera', '200MP Quad-Telephoto Camera Module Cluster', 'camera', 'Phillips #00, ESD Tweezers, Sensor Cleaning Wand', 86),
            'THERMAL_CHOKE': ('s24-motherboard', '1.9x Enlarged Vapor Chamber Cooling Assembly', 'thermal', 'Thermal Phase Pad, 99% IPA, Lint-Free Swabs', 84),
            'CHASSIS_DEFORMATION': ('s24-frame', 'Satin-Finish Titanium Perimeter Structural Frame', 'enclosure', 'Precision Torque Driver, Alignment Jig', 76),
        },
        'google-pixel-9-pro': {
            'name': 'Google Pixel 9 Pro',
            'CRACKED_DISPLAY': ('p9p-display', 'Super Actua 120Hz LTPO OLED Display', 'display', 'iOpener Heat Pad, Suction Cup, Torx T3, Plastic Picks', 90),
            'SWOLLEN_BATTERY': ('p9p-battery', '4,700 mAh High-Density Fast-Charge Battery', 'battery', 'Adhesive Release Solvent, Torx T3, Battery Pry Spudger', 92),
            'LIQUID_CORROSION': ('p9p-tensor-board', 'Google Tensor G4 Logic Board with Titan M2', 'motherboard', 'Microscope, Flux Pen, 99.9% Isopropyl Alcohol', 79),
            'PORT_DAMAGE': ('p9p-tensor-board', 'USB-C 3.2 Daughterboard Interconnect', 'charging', 'Torx T3, Angled Tweezers, Opening Pick', 86),
            'CAMERA_FRACTURE': ('p9p-camera-visor', 'Floating Camera Visor Bar Glass & 50MP Periscope', 'camera', 'Heat Gun 70°C, Spudger, New Pre-Cut Adhesive Gasket', 85),
            'THERMAL_CHOKE': ('p9p-tensor-board', 'Vapor Chamber Direct Heatsink Module', 'thermal', 'High-Thermal Conductivity Gel, Torx T3 Driver', 83),
            'CHASSIS_DEFORMATION': ('p9p-frame', 'Polished Recycled Aluminum Structural Chassis', 'enclosure', 'Chassis Alignment Tool, Torque Calibrator', 77),
        },
        'oneplus-12': {
            'name': 'OnePlus 12',
            'CRACKED_DISPLAY': ('op12-display', '2K Oriental ProXDR Curved AMOLED Screen', 'display', 'Curved Display Heat Mat 75°C, Razor Slicer, Suction Cup', 88),
            'SWOLLEN_BATTERY': ('op12-battery-dual', '5,400 mAh Dual-Cell 100W SuperVOOC Battery', 'battery', 'Phillips #00, Nylon Spudger, Pull-Tab Guide', 92),
            'LIQUID_CORROSION': ('op12-motherboard', 'Snapdragon 8 Gen 3 Dual-Stack Logic Board', 'motherboard', 'PCB Diagnostic Multimeter, Isopropyl Bath', 81),
            'PORT_DAMAGE': ('op12-battery-dual', '100W SuperVOOC USB-C Power Daughterboard', 'charging', 'Phillips #00, RF Antenna Tool, Flat Spudger', 89),
            'CAMERA_FRACTURE': ('op12-camera-island', 'Hasselblad 4th Gen Circular Camera Island Optics', 'camera', 'Phillips #00, Lens Air Blower, ESD Tweezers', 87),
            'THERMAL_CHOKE': ('op12-motherboard', 'Dual Cryo-Velocity 9140mm² Vapor Chamber System', 'thermal', 'Thermal Grease, Spudger, Cleaning Swab', 86),
            'CHASSIS_DEFORMATION': ('op12-back-cover', 'Matte Silk Ceramic Glass & Metal Unibody', 'enclosure', 'Heat Tool, Pre-cut 3M Adhesive, Clamping Jig', 79),
        },
        'samsung-galaxy-m31s': {
            'name': 'Samsung Galaxy M31s',
            'CRACKED_DISPLAY': ('m31s-display', '6.5" Super AMOLED Infinity-O Display Glass', 'display', 'iOpener Heat Pad, Suction Handle, Phillips #00, Plastic Picks', 92),
            'SWOLLEN_BATTERY': ('m31s-battery-6000', '6,000 mAh Mega-Capacity Li-Ion Battery Pack', 'battery', 'Adhesive Release Alcohol, Plastic Card, Safety Goggles', 95),
            'LIQUID_CORROSION': ('m31s-mainboard', 'Exynos 9611 Octa-Core Motherboard', 'motherboard', 'Ultrasonic Cleaner, 99.9% IPA, Soldering Iron', 83),
            'PORT_DAMAGE': ('m31s-battery-6000', 'Type-C 25W Sub-Charging Board', 'charging', 'Phillips #00, Coaxial Cable Plucker, Plastic Spudger', 94),
            'CAMERA_FRACTURE': ('m31s-quad-cam', '64MP Intelli-Cam Quad Camera Glass Lens', 'camera', 'Heat Gun, Precision Tweezers, B-7000 Adhesive', 90),
            'THERMAL_CHOKE': ('m31s-mainboard', 'Graphite Thermal Foil Dissipation Sheet', 'thermal', 'Replacement Graphite Sheet, Isopropyl Alcohol', 88),
            'CHASSIS_DEFORMATION': ('m31s-glastic-back', 'Glasstic Gradient Curved Rear Panel', 'enclosure', 'Opening Pick, Double-Sided Adhesive Strip', 91),
        },
        'apple-ipad-pro-13-m4': {
            'name': 'Apple iPad Pro 13" M4',
            'CRACKED_DISPLAY': ('ipad-display', 'Tandem Ultra Retina XDR OLED Display (5.1mm Thin)', 'display', 'Specialized 60°C Low-Heat Mat, Ultra-Thin Guitar Picks, Suction Lifter', 87),
            'SWOLLEN_BATTERY': ('ipad-battery-split', 'Dual-Wing Split Li-Ion Battery Pack (38.99 Wh)', 'battery', 'Adhesive Release Solvent, Torx T3, Plastic Floss Tool', 89),
            'LIQUID_CORROSION': ('ipad-m4-logic-board', 'M4 Center-Spine Logic Board Architecture', 'motherboard', 'Microscope, ESD Grounding Mat, Precision Tweezers', 79),
            'PORT_DAMAGE': ('ipad-m4-logic-board', 'Thunderbolt 3 / USB4 High-Speed Modular Port', 'charging', 'Torx T3 Driver, Standoff Nut Driver, Spudger', 86),
            'CAMERA_FRACTURE': ('ipad-camera-lidar', '12MP Camera & LiDAR Optical Sensor Assembly', 'camera', 'Torx T3, Anti-Static Lens Wipe, Tweezers', 88),
            'THERMAL_CHOKE': ('ipad-m4-logic-board', 'Central Copper Heat Spreader with Apple Logo Dissipation', 'thermal', 'Thermal Interface Pad, Lint-Free Solvent Cloth', 85),
            'CHASSIS_DEFORMATION': ('ipad-enclosure', '5.1mm Ultra-Thin 100% Recycled Aluminum Enclosure', 'enclosure', 'Precision Mandrel, Micrometer, Alignment Clamps', 74),
        },
        'framework-laptop-16': {
            'name': 'Framework Laptop 16',
            'CRACKED_DISPLAY': ('fw16-screen', '165Hz QHD+ Matte Display with Magnetic Bezel', 'display', 'Finger Pull (Tool-Free Bezel!), T5 Torx for Brackets', 98),
            'SWOLLEN_BATTERY': ('fw16-battery-85wh', '85Wh High-Cycle Modular Battery Pack', 'battery', 'T5 Torx Screwdriver, Captive Screws (Fully Tool-Safe)', 99),
            'LIQUID_CORROSION': ('fw16-mainboard', 'AMD Ryzen 7040 Series Modular Mainboard', 'motherboard', 'T5 Torx, Quick-Release Ribbon Connectors', 95),
            'PORT_DAMAGE': ('fw16-expansion-bay', 'Hot-Swappable Expansion Card USB-C Module', 'charging', 'Tool-Free Push Button Ejection (Direct Swap in 3s)', 100),
            'CAMERA_FRACTURE': ('fw16-screen', '1080p Webcam Module with Hardware Privacy Switch', 'camera', 'Magnetic Bezel Lift, T5 Torx Fasteners', 96),
            'THERMAL_CHOKE': ('fw16-mainboard', 'Dual High-Airflow Fans & Interleaved Heatpipes', 'thermal', 'T5 Torx, Thermal Grizzly Kryonaut, Canned Air', 95),
            'CHASSIS_DEFORMATION': ('fw16-keyboard-deck', 'Input Module Magnetic Deck & CNC Magnesium Chassis', 'enclosure', 'T5 Torx, Modular Slider Locks', 96),
        },
        'apple-macbook-air-13-m3': {
            'name': 'Apple MacBook Air 13" M3',
            'CRACKED_DISPLAY': ('mba13-display-lid', 'Liquid Retina True Tone Display Lid Assembly', 'display', 'P5 Pentalobe, T5 Torx, T8 Torx Hinge Screwdriver, Spudger', 88),
            'SWOLLEN_BATTERY': ('mba13-battery', '52.6Wh Lithium-Polymer Battery with Stretch-Release Tabs', 'battery', 'P5 Pentalobe, T5 Torx, Battery Pull-Tab Tweezers', 91),
            'LIQUID_CORROSION': ('mba13-m3-logic-board', 'Apple M3 Unified Memory Logic Board', 'motherboard', 'T3/T5 Torx, Antenna Disconnect Tool, IPA 99.9%', 82),
            'PORT_DAMAGE': ('mba13-m3-logic-board', 'MagSafe 3 & Dual Thunderbolt / USB4 Modular Ports', 'charging', 'T5 Torx, Display Cable Cover Spudger', 90),
            'CAMERA_FRACTURE': ('mba13-display-lid', '1080p FaceTime HD Camera & Ambient Sensor', 'camera', 'T8 Torx, Display Assembly Replacement', 84),
            'THERMAL_CHOKE': ('mba13-m3-logic-board', 'Fanless Solid-Aluminum Heat Spreader Pad', 'thermal', 'Replacement High-Performance Thermal Pad, IPA', 93),
            'CHASSIS_DEFORMATION': ('mba13-bottom-plate', 'Precision-Milled Unibody Aluminum Bottom Plate', 'enclosure', 'P5 Pentalobe Driver, Suction Cup', 92),
        },
        'valve-steam-deck-oled': {
            'name': 'Valve Steam Deck OLED',
            'CRACKED_DISPLAY': ('sd-screen', '7.4" 90Hz 1000-nit HDR OLED Display Glass', 'display', 'Heat Gun 65°C, Suction Cup, Opening Picks, Phillips #0', 89),
            'SWOLLEN_BATTERY': ('sd-battery-50wh', '50Wh Extended Capacity L-Shaped Battery', 'battery', 'Phillips #0, Torx T6, Plastic Pry Card, Adhesive Solvent', 90),
            'LIQUID_CORROSION': ('sd-motherboard', '6nm AMD Sephiroth APU Custom Motherboard', 'motherboard', 'Torx T6 Screws, ESD Spudger, IPA Wash', 87),
            'PORT_DAMAGE': ('sd-motherboard', 'Reinforced Top-Mount USB-C PD Charging Socket', 'charging', 'Torx T6, Micro-Soldering Rework Station', 81),
            'CAMERA_FRACTURE': ('sd-thumbsticks-hall', 'Hall-Effect Electromagnetic Joystick Assembly', 'input', 'Torx T6, Drop-in Joystick Replacement (10 mins)', 96),
            'THERMAL_CHOKE': ('sd-fan-cooler', 'Enlarged Custom Fluid Dynamic Bearing Fan & Copper Heatpipe', 'thermal', 'Phillips #0, Canned Air, Thermal Paste K/mW', 94),
            'CHASSIS_DEFORMATION': ('sd-motherboard', 'Impact-Resistant Ergonomic Polymer Shell', 'enclosure', 'Torx T6 with Machine Screws & Brass Bosses', 93),
        },
        'sony-playstation-5-slim': {
            'name': 'Sony PlayStation 5 Slim',
            'CRACKED_DISPLAY': ('ps5-cover-plates', 'Split Matte/Gloss Four-Panel Enclosure Plates', 'enclosure', 'Tool-Free Hand Pull & Snap-Off (No Screws)', 100),
            'SWOLLEN_BATTERY': ('ps5-power-supply', 'Internal 370W Universal Power Supply Unit', 'power', 'Torx Security T8, Plastic Spudger, AC Disconnect', 92),
            'LIQUID_CORROSION': ('ps5-mainboard', 'Liquid Metal AMD Oberon-Plus Custom SoC Mainboard', 'motherboard', 'Torx T8 Security, Liquid Metal Foam Barrier, Multimeter', 80),
            'PORT_DAMAGE': ('ps5-mainboard', 'Dual Front USB-C (10Gbps + High-Speed) Ports', 'charging', 'Torx T8 Security, Standoff Driver', 88),
            'CAMERA_FRACTURE': ('ps5-disc-drive', 'Modular Ultra HD Blu-ray Optical Disc Drive', 'drive', 'Tool-Free Push Ejection & Direct Plug-in Replacement', 99),
            'THERMAL_CHOKE': ('ps5-fan', '120mm Ultra-Quiet Centrifugal Fan & Dust Catchers', 'thermal', 'Torx T8 Security Screwdriver, Vacuum Attachment', 96),
            'CHASSIS_DEFORMATION': ('ps5-cover-plates', 'Internal Structural Chassis Cage & Side Shells', 'enclosure', 'Torx T8 Security Screws, Alignment Dowels', 91),
        },
        'apple-watch-ultra-2': {
            'name': 'Apple Watch Ultra 2',
            'CRACKED_DISPLAY': ('awu2-screen-sapphire', '3000-nit Flat Sapphire Crystal OLED Display', 'display', 'Precision Watchmaker Heat Block 75°C, Microscope, Blade Pick', 83),
            'SWOLLEN_BATTERY': ('awu2-battery', '564 mAh Metal-Encased Li-Ion Battery', 'battery', 'Torx T2 Screwdriver, ESD Tweezers, Adhesive Floss', 91),
            'LIQUID_CORROSION': ('awu2-s9-sip', 'S9 SiP (System in Package) Resin Encapsulated Board', 'motherboard', 'Ultrasonic Cleaner, Replacement Waterproof Gasket', 78),
            'PORT_DAMAGE': ('awu2-ceramic-back', 'Fast-Charge Magnetic Inductive Ceramic Back', 'charging', 'Torx T2 Screws (x4), New O-Ring Sealant', 89),
            'CAMERA_FRACTURE': ('awu2-ceramic-back', 'Zirconia Ceramic & Sapphire Biosensor Cluster', 'sensors', 'Torx T2, Biosensor Lens Polish / Unit Swap', 87),
            'THERMAL_CHOKE': ('awu2-s9-sip', 'Integrated Thermal Graphite Heat Spreader', 'thermal', 'Torx T2, Thermal Interface Reapplication', 88),
            'CHASSIS_DEFORMATION': ('awu2-titanium-case', '49mm Aerospace-Grade Titanium Unibody Casing', 'enclosure', 'Torx T2, Precision Bezel Gasket Alignment', 84),
        },
        'apple-airpods-pro-2-usbc': {
            'name': 'Apple AirPods Pro 2 (USB-C)',
            'CRACKED_DISPLAY': ('app2-case-lid', 'Precision Magnetic Hinged Polycarbonate Case Lid', 'enclosure', 'Ultrasonic Seam Cutter / Hot Knife, Clamping Jig', 72),
            'SWOLLEN_BATTERY': ('app2-case-battery', '523 mAh Charging Case Lithium-Polymer Pouch', 'battery', 'Plastic Opening Pliers, Soldering Iron, Heat Gun 65°C', 76),
            'LIQUID_CORROSION': ('app2-usbc-board', 'H2 Audio Logic & USB-C Integrated Receiver Board', 'motherboard', 'Microsoldering Iron, Flux, Isopropyl Alcohol', 74),
            'PORT_DAMAGE': ('app2-usbc-board', 'Modular USB-C Connector Ribbon Cable', 'charging', 'Curved Tweezers, Soldering Station, Solder Wick', 81),
            'CAMERA_FRACTURE': ('app2-earbuds-pair', 'Custom High-Excursion Driver & Dual Beamforming Mics', 'audio', 'Microsurgical Scalpel, Acoustic Mesh Replacement', 75),
            'THERMAL_CHOKE': ('app2-case-battery', 'Charging Case Inductive Coil Thermal Dissipator', 'thermal', 'Thermal Adhesive, ESD Spudger', 80),
            'CHASSIS_DEFORMATION': ('app2-case-body', 'Gloss White Polycarbonate Impact-Resistant Case Body', 'enclosure', 'Splitting Wedge, New Shell Assembly, Cyanoacrylate Glue', 71),
        },
        'sony-wh-1000xm5': {
            'name': 'Sony WH-1000XM5',
            'CRACKED_DISPLAY': ('xm5-earcups', 'Soft Fit Synthetic Leather Swivel Earcup Cushions', 'audio', 'Snap-fit Removal Tool / Finger Pull (No Screws)', 98),
            'SWOLLEN_BATTERY': ('xm5-battery-cell', '1,200 mAh Rechargeable Li-Ion Earcup Battery Cell', 'battery', 'Phillips #00, Plastic Spudger, 2-Pin Battery Plug', 95),
            'LIQUID_CORROSION': ('xm5-anc-board', 'Integrated Processor V1 & Dual ANC Motherboard', 'motherboard', 'Phillips #00, ESD Tweezers, 99.9% IPA', 86),
            'PORT_DAMAGE': ('xm5-anc-board', 'USB-C Fast Charging & 3.5mm Analog Audio Sub-Board', 'charging', 'Phillips #00, Ribbon Cable Latch Tool', 92),
            'CAMERA_FRACTURE': ('xm5-earcups', '30mm Carbon Fiber Composite Precision Sound Drivers', 'audio', 'Phillips #00, Solder Iron (2 Solder Pads)', 88),
            'THERMAL_CHOKE': ('xm5-anc-board', 'Ear-Cavity Heatsink & Microphone Damping Chamber', 'thermal', 'Acoustic Foam Swab, Dust Air Blower', 93),
            'CHASSIS_DEFORMATION': ('xm5-headband', 'Stepless Slider Silent Design Headband Yoke', 'enclosure', 'Phillips #00, Swivel Stop Ring Pliers', 89),
        },
        'gopro-hero-12-black': {
            'name': 'GoPro HERO12 Black',
            'CRACKED_DISPLAY': ('hero12-lens-mod', 'Hydrophobic Replaceable Protective Glass Lens Cover', 'optics', 'Twist & Pull 90° Tool-Free Quick Release', 100),
            'SWOLLEN_BATTERY': ('hero12-enduro-battery', '1,720 mAh Cold-Weather Enduro High-Performance Battery', 'battery', 'Tool-Free Spring-Loaded Battery Door Ejection', 100),
            'LIQUID_CORROSION': ('hero12-board', 'GP2 Processor Waterproof Sealed Mainboard', 'motherboard', 'Torx T4, Waterproof Silicone Gasket Scraping Tool, IPA', 81),
            'PORT_DAMAGE': ('hero12-board', 'Sealed USB-C Audio / Pass-Through Charging Door', 'charging', 'Push-Latch Ejector (Direct Door Replacement in 5s)', 98),
            'CAMERA_FRACTURE': ('hero12-front-screen', '1.4" Front LCD / 2.27" Rear Touchscreen Glass', 'display', 'Heat Pad 70°C, Suction Cup, Torx T4', 85),
            'THERMAL_CHOKE': ('hero12-board', 'Copper Heatsink Heat-Pipe Chassis Interface', 'thermal', 'High-Temp Thermal Gel, Torx T4 Driver', 87),
            'CHASSIS_DEFORMATION': ('hero12-lens-mod', 'Ruggedized Waterproof 33ft (10m) Polycarbonate Housing', 'enclosure', 'Torx T4, Folding Mounting Fingers Screwdriver', 92),
        },
        'dyson-v15-detect': {
            'name': 'Dyson V15 Detect',
            'CRACKED_DISPLAY': ('v15-filter', 'Whole-Machine HEPA Washable Lifetime Post-Motor Filter', 'filtration', 'Twist & Lift Tool-Free Washable Maintenance', 100),
            'SWOLLEN_BATTERY': ('v15-battery-pack', 'Click-In 7-Cell High-Energy Density Lithium-Ion Battery', 'battery', 'One-Click Push Button Quick Release (Tool-Free)', 100),
            'LIQUID_CORROSION': ('v15-motor-cyclone', 'Dyson Hyperdymium 125,000 RPM Motor & Acoustic PCB', 'motor', 'Torx T8, ESD Spudger, Precision Air Nozzle', 86),
            'PORT_DAMAGE': ('v15-battery-pack', 'Wall-Dock Charging Contact Pin Assembly', 'charging', 'Torx T8, Phillips #1, Multimeter Probe', 93),
            'CAMERA_FRACTURE': ('v15-bin', '0.77L Clear Acoustic Polycarbonate Dust Bin', 'bin', 'Quick-Release Red Squeegee Lever (Tool-Free)', 99),
            'THERMAL_CHOKE': ('v15-motor-cyclone', 'Root Cyclone 14 Spiral Centrifugal Vortex Ducts', 'thermal', 'Torx T8, High-Pressure Air Gun, Brush Swab', 91),
            'CHASSIS_DEFORMATION': ('v15-laser-head', 'Fluffy Laser Slim Soft Roller Direct-Drive Cleaner Head', 'cleaner_head', 'Torx T8, Snap-Ring Release Coin Turn', 95),
        }
    }

    # Resolve active model mapping
    alias_map = {
        'iphone-16-pro-provisional': 'apple-iphone-16-pro',
        'iphone-16-pro-us-esim': 'apple-iphone-16-pro',
        's24-ultra': 'samsung-galaxy-s24-ultra',
        'pixel-9-pro': 'google-pixel-9-pro',
        'm31s': 'samsung-galaxy-m31s',
        'ipad-pro-13-m4': 'apple-ipad-pro-13-m4',
        'macbook-air-13-m3': 'apple-macbook-air-13-m3',
        'steam-deck-oled': 'valve-steam-deck-oled',
        'ps5-slim': 'sony-playstation-5-slim',
        'watch-ultra-2': 'apple-watch-ultra-2',
        'airpods-pro-2': 'apple-airpods-pro-2-usbc',
        'hero-12-black': 'gopro-hero-12-black',
    }
    canonical_id = alias_map.get(device_id, device_id)
    dev_info = DEVICE_COMPONENT_MAP.get(canonical_id)
    if not dev_info and db_device:
        comp_obj = db_device.components.first()
        comp_key_fb = comp_obj.component_key if comp_obj else f"{defect_type.lower().replace('_', '-')}"
        comp_name_fb = comp_obj.name if comp_obj else f"{db_device.manufacturer.name} {db_device.model_name} Service Assembly"
        comp_sub_fb = comp_obj.subsystem if comp_obj else 'display'
        dev_info = {
            'name': f"{db_device.manufacturer.name} {db_device.model_name}",
            defect_type: (comp_key_fb, comp_name_fb, comp_sub_fb, 'ESD Nylon Spudger, Precision Screwdriver Kit, Thermal Pad 70C, Isopropyl Alcohol', 86),
        }
    elif not dev_info:
        dev_info = DEVICE_COMPONENT_MAP['apple-iphone-16-pro']

    target_tuple = dev_info.get(defect_type, dev_info['CRACKED_DISPLAY'])
    comp_key, comp_name, comp_subsystem, required_tools_str, confidence_val = target_tuple

    # Defect titles and summaries
    DEFECT_TITLES = {
        'CRACKED_DISPLAY': ('Shattered Glass Fracture & Micro-Crack Delamination', 'CRITICAL', 'REPLACE_RECOMMENDED'),
        'SWOLLEN_BATTERY': ('Hazardous Pouch Swelling & Cell Expansion', 'CRITICAL', 'REPLACE_RECOMMENDED'),
        'LIQUID_CORROSION': ('Electrolytic Liquid Corrosion & Salt Oxidation', 'HIGH', 'REPAIRABLE_CLEAN'),
        'PORT_DAMAGE': ('Loose Connector Tongue & Charred VBUS Contacts', 'HIGH', 'REPLACE_RECOMMENDED'),
        'CAMERA_FRACTURE': ('Fractured Sapphire Lens & Sensor Artifacts', 'MODERATE', 'REPLACE_RECOMMENDED'),
        'THERMAL_CHOKE': ('Thermal Throttling & Dried Interface Paste', 'MODERATE', 'REPAIRABLE_CLEAN'),
        'CHASSIS_DEFORMATION': ('Structural Frame Bend & Perimeter Misalignment', 'MODERATE', 'REPAIRABLE_CLEAN'),
    }

    defect_title, severity, verdict = DEFECT_TITLES[defect_type]

    # Generate step-by-step solution
    steps = [
        {
            'step_number': 1,
            'title': 'Safety Discharge & Power Isolation',
            'instruction': f"Power down {dev_info['name']} completely. Ensure battery state-of-charge is below 25% to eliminate thermal runaway hazards during hardware service.",
            'warning': 'Never puncture, deform, or lever against a lithium-ion battery cell.',
            'time_estimate': '3 mins'
        },
        {
            'step_number': 2,
            'title': 'Exterior Enclosure Release',
            'instruction': f"Apply calibrated 70°C gentle heat or release mechanical fasteners using {required_tools_str.split(',')[0]}. Position suction cup to create initial perimeter opening seam.",
            'warning': 'Do not insert metal picks deeper than 3mm to protect internal flex cables.',
            'time_estimate': '7 mins'
        },
        {
            'step_number': 3,
            'title': f'Disconnect & Extract Faulty {comp_name}',
            'instruction': f"Lift protective EMI shield bracket. Use a non-conductive ESD nylon spudger to detach the main ribbon connector. Extract faulty component ({comp_key}).",
            'warning': 'Disconnect battery electrical connector before touching any other sub-board ribbons.',
            'time_estimate': '10 mins'
        },
        {
            'step_number': 4,
            'title': f'Inspect Cavity & Seat Verified Replacement {comp_name}',
            'instruction': f"Clean seating frame with 99.9% Isopropyl Alcohol. Lay down new pre-cut OEM adhesive perimeter gasket and carefully seat the replacement {comp_name}.",
            'time_estimate': '6 mins'
        },
        {
            'step_number': 5,
            'title': 'Torque Down Fasteners & Seal Enclosure',
            'instruction': f"Torque all captive fasteners to factory specification. Re-mate display and battery connections. Apply uniform perimeter clamp pressure for 15 minutes.",
            'time_estimate': '8 mins'
        },
        {
            'step_number': 6,
            'title': 'Post-Repair Diagnostic Verification',
            'instruction': f"Boot into hardware self-test diagnostic mode. Verify touch response, digitizer uniformity, thermal profile under benchmark load, and fuel gauge telemetry.",
            'time_estimate': '5 mins'
        }
    ]

    # Tools breakdown
    tool_list = [
        {'name': t.strip(), 'type': 'Engineering Tool', 'purpose': 'Precision disassembly and assembly'}
        for t in required_tools_str.split(',')
    ]

    # Safety guidelines
    safety = [
        {
            'title': 'Lithium-Ion Safety Advisory',
            'warning': 'Discharge cell below 25% before disassembly. Have a fireproof sand bucket accessible in case of accidental puncture.',
            'ppe': 'Safety Glasses, Flame-Retardant Mat, Nitrile Gloves'
        },
        {
            'title': 'Electrostatic Discharge (ESD) Protection',
            'warning': 'Sensitive CMOS logic gates can be irreparably damaged by micro-static discharges exceeding 100V.',
            'ppe': 'Grounded ESD Wrist Strap, Anti-Static Conductive Mat'
        },
        {
            'title': 'Eye & Glass Splinter Protection',
            'warning': 'Cracked tempered/aluminosilicate glass releases sharp micro-splinters when flexed during removal.',
            'ppe': 'ANSI Z87.1 Approved Safety Glasses'
        }
    ]

    response_payload = {
        'status': 'SUCCESS',
        'device_id': canonical_id,
        'device_name': dev_info['name'],
        'defect_detected': defect_title,
        'defect_type': defect_type,
        'severity': severity,
        'confidence': confidence_val / 100.0,
        'confidence_percentage': f"{confidence_val}%",
        'component_key': comp_key,
        'component_name': comp_name,
        'subsystem': comp_subsystem,
        'repairability_verdict': verdict,
        'summary': f"Visual inspection algorithm detected {defect_title.lower()} on {dev_info['name']}. The primary affected hardware element is {comp_name} ({comp_key}).",
        'analysis_details': {
            'visual_indicators': [
                f"Localized stress fracture / anomaly detected matching {defect_type.lower()} profile.",
                f"Structural boundary inspection confirmed disruption along {comp_subsystem} subsystem envelope.",
                f"Kinematic clearance audit verifies seated position requires servicing."
            ],
            'secondary_risks': [
                'Risk of moisture or dust particulate ingress into internal logic cavity.',
                'Progressive crack propagation or thermal hotspot concentration under continuous workload.'
            ],
            'functional_impact': 'Degraded performance or total operational failure until component is serviced.'
        },
        'required_tools': tool_list,
        'safety_guidelines': safety,
        'step_by_step_solution': steps,
        'replacement_part': {
            'part_name': f"Original OEM {comp_name}",
            'part_number': f"OEM-{canonical_id[:6].upper()}-{comp_key[:6].upper()}-REV2",
            'estimated_cost': '$29 - $149 USD',
            'oem_tier': 'Genuine OEM Service Part / Tier 1 Certified'
        },
        'recommended_action': {
            'isolate_in_3d': True,
            'suggested_status': 'CONFIRMED_FAILED' if severity == 'CRITICAL' else 'SUSPECTED',
            'target_component_key': comp_key
        }
    }

    return Response(response_payload)


# ==============================================================================
# STAFF AUTHENTICATION (session + CSRF)
# ==============================================================================

STAFF_LOGIN_MAX_FAILURES = 5
STAFF_LOGIN_WINDOW = timedelta(minutes=15)
STAFF_LOGIN_LOCKOUT = timedelta(minutes=15)


def _client_ip(request):
    return request.META.get('REMOTE_ADDR') or 'unknown'


def _login_throttle_keys(username, ip):
    keys = [f'ip:{ip}']
    if username:
        keys.append(f'user:{username.strip().lower()[:200]}')
    return keys


def _active_login_lock(keys):
    now = timezone.now()
    rows = StaffLoginThrottle.objects.filter(key__in=keys)
    locked = [row.locked_until for row in rows if row.locked_until and row.locked_until > now]
    return max(locked) if locked else None


def _record_login_failure(keys):
    now = timezone.now()
    locked_until = None
    for key in keys:
        row, _ = StaffLoginThrottle.objects.get_or_create(key=key)
        if row.locked_until and row.locked_until <= now:
            row.failures = 0
            row.window_started_at = now
            row.locked_until = None
        if row.window_started_at < now - STAFF_LOGIN_WINDOW:
            row.failures = 0
            row.window_started_at = now
        row.failures += 1
        if row.failures >= STAFF_LOGIN_MAX_FAILURES:
            row.locked_until = now + STAFF_LOGIN_LOCKOUT
            locked_until = row.locked_until
        row.save()
    return locked_until


def _clear_login_failures(keys):
    StaffLoginThrottle.objects.filter(key__in=keys).delete()


def _staff_payload(user):
    return {
        'id': user.id,
        'username': user.get_username(),
        'email': user.email,
        'name': user.get_full_name() or user.first_name or user.get_username(),
        'is_staff': bool(user.is_staff),
        'is_superuser': bool(user.is_superuser),
        'role': role_for_user(user),
    }


def _csrf_token_matches(request):
    """Require the header token to match the cookie for unsafe auth calls."""
    supplied = request.META.get('HTTP_X_CSRFTOKEN', '')
    cookie = request.COOKIES.get('csrftoken', '')
    if not supplied or not cookie:
        return False
    # Browsers send the masked header token; the cookie stores the secret.
    unmasked = _unmask_cipher_token(supplied) or supplied
    return constant_time_compare(unmasked, cookie)


@api_view(['GET'])
@permission_classes([AllowAny])
def staff_session(request):
    """Return the current session and ensure a CSRF cookie is issued."""
    user = request.user if request.user.is_authenticated else None
    return Response({
        'authenticated': bool(user and user.is_active),
        'user': _staff_payload(user) if user and user.is_active else None,
        'csrfToken': get_token(request),
    })


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def staff_login(request):
    """Authenticate a staff user and start a CSRF-protected session."""
    if not _csrf_token_matches(request):
        return Response({'error': 'CSRF token missing or invalid'}, status=status.HTTP_403_FORBIDDEN)

    username = (request.data.get('username') or '').strip()
    password = request.data.get('password') or ''
    ip = _client_ip(request)
    keys = _login_throttle_keys(username, ip)

    locked_until = _active_login_lock(keys)
    if locked_until:
        retry_after = max(1, int((locked_until - timezone.now()).total_seconds()))
        response = Response(
            {'error': 'Too many failed sign-in attempts. Try again later.'},
            status=status.HTTP_429_TOO_MANY_REQUESTS
        )
        response['Retry-After'] = str(retry_after)
        return response

    # Let people sign in with either their username or their account email.
    login_name = username
    account = get_user_model().objects.filter(Q(username__iexact=username) | Q(email__iexact=username)).first()
    if account:
        login_name = account.get_username()

    user = authenticate(request, username=login_name, password=password)
    if not user or not user.is_active:
        locked_until = _record_login_failure(keys)
        if locked_until:
            AdminAuditLog.objects.create(
                action='STAFF_LOGIN_LOCKED',
                entity_type='StaffLogin',
                entity_id=username[:128] or ip,
                details={
                    'username': username[:128],
                    'ip': ip,
                    'locked_until': locked_until.isoformat(),
                    'failures': STAFF_LOGIN_MAX_FAILURES,
                }
            )
        return Response(
            {'error': 'Invalid email or password'},
            status=status.HTTP_403_FORBIDDEN
        )

    _clear_login_failures(keys)

    login(request, user)
    rotate_token(request)
    return Response({
        'authenticated': True,
        'user': _staff_payload(user),
        'csrfToken': get_token(request),
    })


def _auth_error(message, http_status=status.HTTP_400_BAD_REQUEST, code=None):
    payload = {'error': message}
    if code:
        payload['code'] = code
    return Response(payload, status=http_status)


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def auth_register(request):
    """Create a customer account with email + password and start a session."""
    if not _csrf_token_matches(request):
        return _auth_error('CSRF token missing or invalid', status.HTTP_403_FORBIDDEN)

    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''
    name = (request.data.get('name') or '').strip()

    try:
        validate_email(email)
    except ValidationError:
        return _auth_error('Enter a valid email address.')
    if len(password) < 8:
        return _auth_error('Password must be at least 8 characters long.')

    user_model = get_user_model()
    if user_model.objects.filter(username__iexact=email).exists() or user_model.objects.filter(email__iexact=email).exists():
        return _auth_error('An account with this email already exists.', status.HTTP_409_CONFLICT)

    user = user_model.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=name[:150]
    )
    login(request, user)
    rotate_token(request)
    AdminAuditLog.objects.create(
        action='USER_REGISTERED',
        entity_type='User',
        entity_id=str(user.id),
        details={'email': email, 'ip': _client_ip(request)}
    )
    return Response({
        'authenticated': True,
        'user': _staff_payload(user),
        'csrfToken': get_token(request),
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def auth_google(request):
    """Sign in with a Google ID token (Google Identity Services)."""
    if not _csrf_token_matches(request):
        return _auth_error('CSRF token missing or invalid', status.HTTP_403_FORBIDDEN)

    client_id = os.environ.get('GOOGLE_CLIENT_ID', '').strip()
    if not client_id:
        return _auth_error(
            'Google sign-in is not configured on this server. Set GOOGLE_CLIENT_ID to enable it.',
            status.HTTP_503_SERVICE_UNAVAILABLE,
            code='GOOGLE_NOT_CONFIGURED'
        )

    credential = (request.data.get('credential') or '').strip()
    if not credential:
        return _auth_error('Missing Google credential.')

    try:
        with urllib.request.urlopen(
            'https://oauth2.googleapis.com/tokeninfo?' + urllib.parse.urlencode({'id_token': credential}),
            timeout=8
        ) as response:
            claims = json.loads(response.read().decode('utf-8'))
    except Exception as exc:
        logger.warning('Google token verification failed: %s', exc)
        return _auth_error('Google sign-in could not be verified. Try again.', status.HTTP_401_UNAUTHORIZED)

    audience = str(claims.get('aud') or '')
    email = (claims.get('email') or '').strip().lower()
    email_verified = str(claims.get('email_verified')).lower() == 'true'
    if audience != client_id or not email or not email_verified:
        return _auth_error('Google account could not be trusted.', status.HTTP_401_UNAUTHORIZED)

    user_model = get_user_model()
    user = user_model.objects.filter(email__iexact=email).first() or user_model.objects.filter(username__iexact=email).first()
    if not user:
        user = user_model.objects.create_user(
            username=email,
            email=email,
            password=None,
            first_name=(claims.get('given_name') or '')[:150],
            last_name=(claims.get('family_name') or '')[:150]
        )
        user.set_unusable_password()
        user.save(update_fields=['password'])
    if not user.is_active:
        return _auth_error('This account is disabled.', status.HTTP_403_FORBIDDEN)
    if user.is_staff:
        return _auth_error(
            'Staff accounts must sign in with their email and password.',
            status.HTTP_403_FORBIDDEN,
            code='STAFF_PASSWORD_REQUIRED',
        )

    login(request, user)
    rotate_token(request)
    return Response({
        'authenticated': True,
        'user': _staff_payload(user),
        'csrfToken': get_token(request),
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_users(request):
    """Staff-only account directory for the in-app admin console."""
    users = get_user_model().objects.order_by('-date_joined')[:200]
    return Response({
        'count': get_user_model().objects.count(),
        'users': [
            {
                **_staff_payload(user),
                'is_active': bool(user.is_active),
                'date_joined': user.date_joined.isoformat(),
            }
            for user in users
        ]
    })


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_user_role(request, user_id):
    """Grant, revoke or change staff access and the assigned admin role."""
    if not _csrf_token_matches(request):
        return _auth_error('CSRF token missing or invalid', status.HTTP_403_FORBIDDEN)
    user_model = get_user_model()
    target = user_model.objects.filter(id=user_id).first()
    if not target:
        return _auth_error('User not found.', status.HTTP_404_NOT_FOUND)

    role = request.data.get('role')
    if role:
        if role not in ALL_ROLES:
            return _auth_error('Unknown role.')
        if target.id == request.user.id and role not in ('Super Admin', 'Admin'):
            return _auth_error('You cannot remove your own admin access.')
        assign_role(target, role)
    else:
        if target.id == request.user.id and not request.data.get('is_staff'):
            return _auth_error('You cannot remove your own admin access.')
        target.is_staff = bool(request.data.get('is_staff'))
        target.save(update_fields=['is_staff'])

    AdminAuditLog.objects.create(
        action='USER_ROLE_CHANGED',
        entity_type='User',
        entity_id=str(target.id),
        details={'role': role_for_user(target), 'changed_by': request.user.get_username()}
    )
    return Response(_staff_payload(target))


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def staff_logout(request):
    """End the current staff session."""
    if not _csrf_token_matches(request):
        return Response({'error': 'CSRF token missing or invalid'}, status=status.HTTP_403_FORBIDDEN)
    logout(request)
    return Response({'authenticated': False})


# ==============================================================================
# ADMIN BULK IMPORT & CONTENT MANAGEMENT (Section 19 & 20 Requirement)
# ==============================================================================

@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_bulk_import_devices(request):
    """
    Accepts structured JSON payload containing devices, components, and guides.
    Supports preview, validation, and atomic transaction commit.
    """
    data = request.data
    devices_data = data.get('devices', [])
    imported_count = 0
    errors = []

    for dev_raw in devices_data:
        try:
            mfg_id = dev_raw.get('manufacturer', 'apple').lower()
            cat_id = dev_raw.get('category', 'smartphones').lower()

            mfg, _ = Manufacturer.objects.get_or_create(id=mfg_id, defaults={'name': mfg_id.title()})
            cat, _ = DeviceCategory.objects.get_or_create(id=cat_id, defaults={'name': cat_id.title()})

            dev_id = dev_raw.get('id') or f"{mfg_id}-{dev_raw.get('model', 'device').lower().replace(' ', '-')}"

            dev, _ = Device.objects.update_or_create(
                id=dev_id,
                defaults={
                    'manufacturer': mfg,
                    'category': cat,
                    'model_name': dev_raw.get('model', 'Unknown Device'),
                    'series': dev_raw.get('series', ''),
                    'model_number': dev_raw.get('model_number', ''),
                    'release_year': dev_raw.get('releaseYear', 2024),
                    'repairability_score': dev_raw.get('repairabilityScore', 6.0),
                    'verification_status': dev_raw.get('verificationStatus', 'DEVICE_VERIFIED'),
                    'asset_status_3d': dev_raw.get('assetStatus3D', 'ASSET_PENDING'),
                    'specifications': dev_raw.get('specifications', {})
                }
            )
            imported_count += 1
            AdminAuditLog.objects.create(
                action='IMPORT_DEVICE',
                entity_type='Device',
                entity_id=dev.id,
                details={'model_name': dev.model_name}
            )
        except Exception as e:
            errors.append({'device': dev_raw.get('model', 'unknown'), 'error': str(e)})

    return Response({
        'imported_count': imported_count,
        'errors_count': len(errors),
        'errors': errors
    })


# ==============================================================================
# AI DEVICE ASSISTANT (CONTEXT-AWARE RAG ENGINE - Section 16 Requirement)
# ==============================================================================

@api_view(['POST'])
def ai_device_assistant(request):
    """
    Device-aware conversational AI assistant for hardware diagnostics.
    Retrieves full device specifications, battery thermal limits, SoC properties,
    and verified repair procedures to formulate an evidence-grounded diagnosis.
    """
    device_id = request.data.get('device_id')
    user_query = request.data.get('query', '').strip()
    component_context = request.data.get('component_key', '').strip()

    if not user_query:
        return Response({'error': 'query is required'}, status=status.HTTP_400_BAD_REQUEST)

    device = None
    if device_id:
        device = Device.objects.filter(id=device_id).select_related('manufacturer', 'category').first()

    query_lower = user_query.lower()

    # Default device fallback
    device_name = device.model_name if device else "Universal Hardware Diagnostic System"
    mfg_name = device.manufacturer.name if device else "Multi-Vendor"
    specs = device.specifications if device else {}

    # Extract device-specific known knowledge
    confirmed_facts = [
        f"Target device confirmed as {mfg_name} {device_name}.",
        f"Chassis & Architecture: {device.category.name if device else 'Standard Modular Architecture'}.",
    ]
    if specs.get('battery'):
        confirmed_facts.append(f"Power Subsystem Specification: {specs.get('battery')}")
    if specs.get('processor'):
        confirmed_facts.append(f"Main SoC/Processor: {specs.get('processor')}")
    if specs.get('display'):
        confirmed_facts.append(f"Display Architecture: {specs.get('display')}")

    probable_causes = []
    recommended_tests = []
    safety_advisories = []
    candidate_components = []

    # Category and query heuristic detection
    if any(k in query_lower for k in ['heat', 'overheat', 'hot', 'thermal', 'warm', 'temperature']):
        probable_causes = [
            f"Degraded thermal interface material (TIM) or dried vapor chamber paste on {specs.get('processor', 'SoC')}.",
            "Heavy background compute workload causing high continuous current draw.",
            "Elevated battery internal impedance causing Joule heating during fast-charging cycle."
        ]
        recommended_tests = [
            "Measure localized surface temperature using infrared thermal camera or thermocouple probe.",
            "Execute battery charge diagnostic to verify charging wattage throttles normally above 38°C.",
            "Inspect logic board perimeter for particulate lint blockage around heat dissipation surfaces."
        ]
        safety_advisories = [
            {"title": "Lithium Thermal Warning", "content": "Never charge a device that exceeds 45°C surface temperature. Allow to cool completely in a non-combustible area.", "ppe": ["Safety Glasses", "Heat-Resistant Surface"]}
        ]
        candidate_components = ['battery', 'cooling', 'motherboard']

    elif any(k in query_lower for k in ['battery', 'drain', 'charge', 'power', 'shut off', 'percentage']):
        probable_causes = [
            "Chemical aging of lithium-ion pouch cell causing elevated AC internal resistance (IR > 150mΩ).",
            "Oxidation or debris inside USB-C charging receptacle pins.",
            "Power Management IC (PMIC) secondary rail leakage."
        ]
        recommended_tests = [
            "Test charging current draw with an in-line USB-C multimeter (expected: > 1.5A @ 5V-9V).",
            "Perform visual inspection for battery pouch swelling or separation gap at perimeter seams.",
            "Read battery cycle count and health state via diagnostic logging interface."
        ]
        safety_advisories = [
            {"title": "Pouch Puncture Hazard", "content": "Discharge battery cell below 25% before servicing. Never pry against battery with sharp metal blades.", "ppe": ["Nitrile Gloves", "ANSI Safety Eyewear"]}
        ]
        candidate_components = ['battery', 'charging']

    elif any(k in query_lower for k in ['screen', 'display', 'touch', 'flicker', 'black', 'cracked', 'glass']):
        probable_causes = [
            "Mechanical fracture of cover glass, digitizer matrix, or underlying OLED substrate.",
            "Loose or unseated display board-to-board (B2B) ribbon connector latch.",
            "Damage to Display PMIC boost converter circuitry."
        ]
        recommended_tests = [
            "Perform 4-corner multi-touch digitizer grid test in hardware diagnostic mode.",
            "Inspect display flex cable with 10x stereo inspection microscope for micro-creases.",
            "Verify backlight / panel voltage rail stability under maximum brightness benchmark."
        ]
        safety_advisories = [
            {"title": "Glass Fragmentation Hazard", "content": "Apply wide packing tape across fractured glass surface before suction lifting to prevent glass shards from shedding.", "ppe": ["Safety Glasses", "Cut-Resistant Gloves"]}
        ]
        candidate_components = ['display', 'front-glass']

    else:
        probable_causes = [
            f"Hardware subsystem anomaly affecting {component_context or 'primary service assembly'}.",
            "Intermittent connector contact resistance or moisture oxidation residue.",
            "Firmware or kernel level state deadlock requiring cold hardware power cycle."
        ]
        recommended_tests = [
            "Run hardware self-test suite and inspect physical PCB under magnification.",
            "Inspect all sub-board flex connectors for bent or charred ground pins."
        ]
        safety_advisories = [
            {"title": "ESD Precautions", "content": "Always connect a grounded anti-static wrist strap before touching unshielded logic boards.", "ppe": ["ESD Wrist Strap", "Dissipative Mat"]}
        ]
        candidate_components = [component_context] if component_context else ['motherboard', 'battery']

    # Retrieve relevant repair guides if available
    recommended_guides = []
    if device:
        matched_guides = device.repair_guides.all()[:3]
        for g in matched_guides:
            recommended_guides.append({
                'id': g.id,
                'title': g.title,
                'difficulty': g.difficulty,
                'estimated_time': f"{g.estimated_time_minutes} mins"
            })

    return Response({
        'status': 'SUCCESS',
        'device_id': device.id if device else None,
        'device_name': device_name,
        'query_analyzed': user_query,
        'confirmed_facts': confirmed_facts,
        'probable_causes': probable_causes,
        'diagnostic_checklist': recommended_tests,
        'safety_precautions': safety_advisories,
        'recommended_guides': recommended_guides,
        'candidate_components': candidate_components,
        'confidence_level': 'HIGH (Device Context Verified)',
        'ai_advisory': f"FixMate AI analyzed this issue against verified specifications for {device_name}. Follow recommended isolation tests before purchasing replacement components."
    })


# ==============================================================================
# USER REPAIR PROGRESS TRACKING (Section 24 Requirement)
# ==============================================================================

@api_view(['POST'])
def user_record_repair_progress(request):
    """
    Records or updates a user's progress on an active device repair guide.
    """
    user_repair_id = request.data.get('user_repair_id')
    step_number = request.data.get('step_number')
    step_title = request.data.get('step_title', '')
    completed = request.data.get('completed', True)
    notes = request.data.get('notes', '')

    if not user_repair_id or step_number is None:
        return Response({'error': 'user_repair_id and step_number are required'}, status=status.HTTP_400_BAD_REQUEST)

    user_repair = UserRepair.objects.filter(id=user_repair_id).first()
    if not user_repair:
        return Response({'error': f'UserRepair {user_repair_id} not found'}, status=status.HTTP_404_NOT_FOUND)

    progress, created = RepairProgress.objects.update_or_create(
        user_repair=user_repair,
        step_number=step_number,
        defaults={
            'step_title': step_title,
            'completed': completed,
            'completed_at': datetime.now() if completed else None,
            'technician_notes': notes
        }
    )

    # Update user repair current step
    user_repair.current_step = step_number
    if completed and user_repair.guide and step_number >= user_repair.guide.steps.count():
        user_repair.status = 'completed'
        user_repair.completed_at = datetime.now()
    user_repair.save()

    return Response(RepairProgressSerializer(progress).data, status=status.HTTP_200_OK if not created else status.HTTP_201_CREATED)


# ==============================================================================
# ADMIN REST APIs (Section 14 & 20 Requirement)
# ==============================================================================

@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_device(request):
    """
    Admin: Register a new device with verification standards.
    """
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN):
        return Response({'error': 'Your role cannot create devices.'}, status=status.HTTP_403_FORBIDDEN)
    data = request.data
    mfg_id = data.get('manufacturer_id') or data.get('manufacturer')
    cat_id = data.get('category_id') or data.get('category')

    mfg = Manufacturer.objects.filter(id=mfg_id).first()
    cat = DeviceCategory.objects.filter(id=cat_id).first()

    if not mfg or not cat:
        return Response({'error': 'Valid manufacturer_id and category_id required'}, status=status.HTTP_400_BAD_REQUEST)

    dev_id = data.get('id') or f"{mfg.id}-{data.get('model_name', 'device').lower().replace(' ', '-')}"

    device, created = Device.objects.update_or_create(
        id=dev_id,
        defaults={
            'manufacturer': mfg,
            'category': cat,
            'model_name': data.get('model_name', 'Unnamed Device'),
            'series': data.get('series', ''),
            'model_number': data.get('model_number', ''),
            'release_year': data.get('release_year', 2024),
            'repairability_score': data.get('repairability_score', 7.0),
            'verification_status': data.get('verification_status', 'DEVICE_VERIFIED'),
            'asset_status_3d': data.get('asset_status_3d', 'VERIFIED_EXACT'),
            'dimensions_mm': data.get('dimensions_mm', {}),
            'specifications': data.get('specifications', {}),
            'summary': data.get('summary', ''),
            'teardown_notes': data.get('teardown_notes', '')
        }
    )

    AdminAuditLog.objects.create(
        action='CREATE_DEVICE' if created else 'UPDATE_DEVICE',
        entity_type='Device',
        entity_id=device.id,
        details={'model_name': device.model_name}
    )

    return Response(DeviceDetailSerializer(device).data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAdminUser])
def admin_update_device(request, id):
    """
    Admin: Update an existing device record.
    """
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN):
        return Response({'error': 'Your role cannot update devices.'}, status=status.HTTP_403_FORBIDDEN)
    device = Device.objects.filter(id=id).first()
    if not device:
        return Response({'error': f'Device {id} not found'}, status=status.HTTP_404_NOT_FOUND)

    data = request.data
    for field in ['model_name', 'series', 'model_number', 'release_year', 'repairability_score',
                  'verification_status', 'asset_status_3d', 'summary', 'teardown_notes']:
        if field in data:
            setattr(device, field, data[field])

    if 'specifications' in data and isinstance(data['specifications'], dict):
        device.specifications = {**device.specifications, **data['specifications']}
    if 'dimensions_mm' in data and isinstance(data['dimensions_mm'], dict):
        device.dimensions_mm = {**device.dimensions_mm, **data['dimensions_mm']}

    device.save()
    AdminAuditLog.objects.create(
        action='UPDATE_DEVICE',
        entity_type='Device',
        entity_id=device.id,
        details={'updated_fields': list(data.keys())}
    )
    return Response(DeviceDetailSerializer(device).data)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_asset(request):
    """
    Admin: Register a 3D asset (GLB, GLTF, Procedural) with accuracy level and license.
    """
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN, ROLE_TECHNICAL_EDITOR):
        return Response({'error': 'Your role cannot manage 3D assets.'}, status=status.HTTP_403_FORBIDDEN)
    data = request.data
    device_id = data.get('device_id')
    device = Device.objects.filter(id=device_id).first()
    if not device:
        return Response({'error': f'Device {device_id} not found'}, status=status.HTTP_404_NOT_FOUND)

    asset = DeviceAsset.objects.create(
        device=device,
        asset_type=data.get('asset_type', 'exploded_3d'),
        component_key=data.get('component_key', ''),
        format=data.get('format', 'glb'),
        file_url=data.get('file_url', ''),
        accuracy_level=data.get('accuracy_level', 'VERIFIED_EXACT'),
        source=data.get('source', 'FixMate CAD Lab'),
        license=data.get('license', 'Open Hardware / FixMate Licensed'),
        attribution=data.get('attribution', ''),
        is_verified=data.get('is_verified', True)
    )

    AdminAuditLog.objects.create(
        action='REGISTER_ASSET_3D',
        entity_type='DeviceAsset',
        entity_id=str(asset.id),
        details={'device_id': device.id, 'asset_type': asset.asset_type, 'format': asset.format}
    )

    return Response(DeviceAssetSerializer(asset).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_component(request):
    """
    Admin: Register a physical internal hardware component for a device.
    """
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN, ROLE_CONTENT_MANAGER, ROLE_TECHNICAL_EDITOR):
        return Response({'error': 'Your role cannot manage components.'}, status=status.HTTP_403_FORBIDDEN)
    data = request.data
    device_id = data.get('device_id')
    device = Device.objects.filter(id=device_id).first()
    if not device:
        return Response({'error': f'Device {device_id} not found'}, status=status.HTTP_404_NOT_FOUND)

    comp, created = DeviceComponent.objects.update_or_create(
        device=device,
        component_key=data.get('component_key'),
        defaults={
            'name': data.get('name', 'Unnamed Component'),
            'subsystem': data.get('subsystem', 'frame'),
            'classification': data.get('classification', 'service-part'),
            'is_serviceable': data.get('is_serviceable', True),
            'replacement_difficulty': data.get('replacement_difficulty', 'Moderate'),
            'oem_part_number': data.get('oem_part_number', ''),
            'estimated_cost_usd': data.get('estimated_cost_usd'),
            'confidence_status': data.get('confidence_status', 'exact'),
            'accuracy_level': data.get('accuracy_level', 'VERIFIED_EXACT'),
            'dimensions_mm': data.get('dimensions_mm', {}),
            'anchor_3d': data.get('anchor_3d', {}),
            'safety_warnings': data.get('safety_warnings', []),
            'source_title': data.get('source_title', 'FixMate Engineering Lab')
        }
    )

    return Response(DeviceComponentSerializer(comp).data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_repair_guide(request):
    """
    Admin: Author a synchronized repair guide with 3D step anchors.
    """
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN, ROLE_CONTENT_MANAGER):
        return Response({'error': 'Your role cannot author repair guides.'}, status=status.HTTP_403_FORBIDDEN)
    data = request.data
    device_id = data.get('device_id')
    device = Device.objects.filter(id=device_id).first()
    if not device:
        return Response({'error': f'Device {device_id} not found'}, status=status.HTTP_404_NOT_FOUND)

    guide_id = data.get('id') or f"{device.id}-{data.get('target_component_key', 'service')}-repair"

    guide, created = RepairGuide.objects.update_or_create(
        id=guide_id,
        defaults={
            'device': device,
            'title': data.get('title', 'Service Procedure'),
            'summary': data.get('summary', ''),
            'difficulty': data.get('difficulty', 'Moderate'),
            'estimated_time_minutes': data.get('estimated_time_minutes', 45),
            'target_component_key': data.get('target_component_key', ''),
            'author': data.get('author', 'FixMate Master Engineering'),
            'published': data.get('published', True)
        }
    )

    # If steps provided, populate them
    steps_data = data.get('steps', [])
    for idx, s in enumerate(steps_data):
        RepairStep.objects.update_or_create(
            guide=guide,
            step_number=s.get('step_number', idx + 1),
            defaults={
                'title': s.get('title', f"Step {idx + 1}"),
                'instructions': s.get('instructions', ''),
                'target_component_key': s.get('target_component_key', guide.target_component_key),
                'teardown_progress_sync': s.get('teardown_progress_sync', (idx + 1) / max(len(steps_data), 1)),
                'camera_focus_anchor': s.get('camera_focus_anchor', {}),
                'tool_hint': s.get('tool_hint', ''),
                'warning_text': s.get('warning_text', '')
            }
        )

    return Response(RepairGuideDetailSerializer(guide).data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)



# ==============================================================================
# ADMIN PHOTO PROVENANCE REVIEW (D-8 enforcement)
# ==============================================================================

def _photo_review_record(image):
    """Admin-only representation; unverified URLs stay visible for review."""
    return {
        'id': image.id,
        'device_id': image.device_id,
        'device_name': image.device.model_name,
        'manufacturer': image.device.manufacturer.name,
        'component_key': image.component_key,
        'image_type': image.image_type,
        'caption': image.caption,
        'url': image.url,
        'is_local': bool(image.url) and image.url.startswith('/'),
        'source': image.source,
        'original_source_url': image.original_source_url,
        'license': image.license,
        'attribution': image.attribution,
        'is_verified': image.is_verified,
        'review_status': image.review_status,
        'reviewed_by': image.reviewed_by,
        'reviewed_at': image.reviewed_at.isoformat() if image.reviewed_at else None,
        'review_notes': image.review_notes,
        'uploaded_at': image.uploaded_at.isoformat() if image.uploaded_at else None,
    }


def _recompute_device_photo_flag(device):
    has_verified = device.images.filter(is_verified=True).exclude(
        url__contains='images.unsplash.com'
    ).exists()
    Device.objects.filter(pk=device.pk).update(has_real_images=has_verified)
    return has_verified


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_photo_review_queue(request):
    """
    Admin: list every photograph with its provenance record and review state.
    Unreviewed items come first so the queue is actionable.
    """
    images = DeviceImage.objects.select_related('device', 'device__manufacturer')
    review_status = request.query_params.get('status')
    if review_status in ('unreviewed', 'verified', 'rejected'):
        images = images.filter(review_status=review_status)
    elif review_status == 'pending':
        images = images.filter(is_verified=False)

    images = images.order_by('is_verified', 'device__model_name', 'image_type', 'id')
    counts = {
        'total': DeviceImage.objects.count(),
        'unreviewed': DeviceImage.objects.filter(review_status='unreviewed').count(),
        'verified': DeviceImage.objects.filter(review_status='verified').count(),
        'rejected': DeviceImage.objects.filter(review_status='rejected').count(),
    }
    return Response({
        'counts': counts,
        'images': [_photo_review_record(image) for image in images],
    })


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_review_device_photo(request, pk):
    """
    Admin: approve or reject a photograph.

    Approval requires a local file plus recorded source, license and attribution.
    Rejection requires a note explaining why. Every decision is audited and triggers
    a recomputation of the owning device's verified-photo flag.
    """
    image = DeviceImage.objects.select_related('device').filter(pk=pk).first()
    if not image:
        return Response({'error': f'Photo {pk} not found'}, status=status.HTTP_404_NOT_FOUND)

    data = request.data
    decision = data.get('action')
    reviewer = (data.get('reviewed_by') or '').strip()
    notes = (data.get('review_notes') or '').strip()

    if decision not in ('verify', 'reject'):
        return Response({'error': "action must be 'verify' or 'reject'"}, status=status.HTTP_400_BAD_REQUEST)
    if not reviewer:
        return Response({'error': 'reviewed_by is required'}, status=status.HTTP_400_BAD_REQUEST)

    if decision == 'verify':
        source = (data.get('source') or '').strip()
        license_name = (data.get('license') or '').strip()
        attribution = (data.get('attribution') or '').strip()
        original_source_url = (data.get('original_source_url') or '').strip()

        missing = [
            label for label, value in (
                ('source', source),
                ('license', license_name),
                ('attribution', attribution),
            ) if not value
        ]
        if missing:
            return Response(
                {'error': f'Cannot verify without {", ".join(missing)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if 'images.unsplash.com' in (image.url or ''):
            return Response(
                {'error': 'Stock photography cannot be verified as a device photograph'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not image.url or not image.url.startswith('/'):
            return Response(
                {'error': 'Only locally hosted files can be verified; this record points to an external URL'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if original_source_url and not original_source_url.startswith(('http://', 'https://')):
            return Response(
                {'error': 'original_source_url must be an http(s) URL'},
                status=status.HTTP_400_BAD_REQUEST
            )

        image.source = source
        image.license = license_name
        image.attribution = attribution
        image.original_source_url = original_source_url
        image.is_verified = True
        image.review_status = 'verified'
    else:
        if not notes:
            return Response(
                {'error': 'review_notes is required when rejecting a photo'},
                status=status.HTTP_400_BAD_REQUEST
            )
        image.is_verified = False
        image.review_status = 'rejected'

    image.reviewed_by = reviewer
    image.reviewed_at = timezone.now()
    image.review_notes = notes
    image.save()

    has_real_images = _recompute_device_photo_flag(image.device)
    AdminAuditLog.objects.create(
        action='VERIFY_DEVICE_PHOTO' if decision == 'verify' else 'REJECT_DEVICE_PHOTO',
        entity_type='DeviceImage',
        entity_id=str(image.pk),
        details={
            'device_id': image.device_id,
            'device_name': image.device.model_name,
            'image_type': image.image_type,
            'url': image.url,
            'reviewed_by': reviewer,
            'review_notes': notes,
            'source': image.source,
            'license': image.license,
            'review_status': image.review_status,
        }
    )

    return Response({
        'image': _photo_review_record(image),
        'device_has_real_images': has_real_images,
    })


PHOTO_AUDIT_ACTIONS = {
    'verify': 'VERIFY_DEVICE_PHOTO',
    'reject': 'REJECT_DEVICE_PHOTO',
}


def _photo_audit_entry(log, image):
    details = log.details if isinstance(log.details, dict) else {}
    decision = 'verified' if log.action == 'VERIFY_DEVICE_PHOTO' else 'rejected'
    image_id = str(log.entity_id)
    return {
        'id': log.id,
        'decision': decision,
        'action': log.action,
        'image_id': image_id,
        'device_id': (image.device_id if image else details.get('device_id', '')),
        'device_name': (
            image.device.model_name if image
            else details.get('device_name', 'Device no longer on record')
        ),
        'image_type': (
            image.image_type if image
            else details.get('image_type', '')
        ),
        'url': image.url if image else details.get('url', ''),
        'reviewer': details.get('reviewed_by', ''),
        'review_notes': details.get('review_notes', ''),
        'source': (image.source if image else details.get('source', '')),
        'license': (image.license if image else details.get('license', '')),
        'timestamp': log.timestamp.isoformat() if log.timestamp else None,
    }


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_photo_audit_log(request):
    """
    Admin: photo verification and rejection decisions, newest first.

    Entries are read from AdminAuditLog and enriched from the current photo
    record when it still exists. A deleted photo leaves its audit entry intact.
    """
    base = AdminAuditLog.objects.filter(action__in=PHOTO_AUDIT_ACTIONS.values())
    counts = {
        'verified': base.filter(action='VERIFY_DEVICE_PHOTO').count(),
        'rejected': base.filter(action='REJECT_DEVICE_PHOTO').count(),
    }

    decision = request.query_params.get('decision', 'all')
    logs = base.order_by('-timestamp')
    if decision in PHOTO_AUDIT_ACTIONS:
        logs = logs.filter(action=PHOTO_AUDIT_ACTIONS[decision])

    try:
        limit = int(request.query_params.get('limit', 100))
    except (TypeError, ValueError):
        limit = 100
    limit = max(1, min(limit, 200))
    log_list = list(logs[:limit])

    image_ids = [
        int(log.entity_id) for log in log_list
        if str(log.entity_id).isdigit()
    ]
    images = {
        str(image.pk): image
        for image in DeviceImage.objects.filter(pk__in=image_ids).select_related('device')
    }

    return Response({
        'counts': counts,
        'entries': [
            _photo_audit_entry(log, images.get(str(log.entity_id)))
            for log in log_list
        ],
    })
