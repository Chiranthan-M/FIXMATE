"""Admin console APIs.

Every endpoint here requires an authenticated staff account. The overview
aggregates the live catalogue and platform activity; the resource directory
returns compact rows for the sidebar pages so the console never loads giant
nested serializers.
"""

import os
import re
import time
import uuid
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.contrib.sessions.models import Session
from django.db import connection
from django.db.models import Count, Q
from django.utils import timezone
from django.utils.text import slugify
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

from .models import (
    AdminAuditLog,
    AssetSource,
    CommunityReview,
    Device,
    DeviceAsset,
    DeviceCategory,
    DeviceComponent,
    DeviceImage,
    DeviceProblem,
    DiagnosticTest,
    Manufacturer,
    PlatformEvent,
    RepairCase,
    RepairCommunityPost,
    RepairGuide,
    RepairPart,
    RepairStep,
    RepairTool,
    SafetyInstruction,
)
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

SUBSYSTEM_LABELS = {
    'display': 'Display & Digitizer',
    'battery': 'Battery & Power',
    'camera': 'Camera System',
    'motherboard': 'Motherboard',
    'charging': 'Charging & Flex',
    'speaker': 'Speakers & Haptics',
    'sensors': 'Sensors',
    'cooling': 'Cooling & Thermals',
    'frame': 'Frame & Housing',
    'storage': 'Storage & Expansion',
}

SYMPTOM_LABELS = {
    'battery_power': 'Battery & Power',
    'display_touch': 'Display & Touch',
    'thermal': 'Overheating',
    'charging': 'Charging',
    'camera': 'Camera',
    'audio': 'Audio',
    'connectivity': 'Connectivity',
    'boot': 'Boot Failure',
    'water_damage': 'Liquid Damage',
}


def _humanize(value: str) -> str:
    return (value or '').replace('_', ' ').replace('-', ' ').strip().title()


def _active_user_count() -> int:
    """Distinct signed-in users with an unexpired server session."""
    active = set()
    try:
        for session in Session.objects.filter(expire_date__gt=timezone.now())[:1000]:
            data = session.get_decoded()
            user_id = data.get('_auth_user_id')
            if user_id:
                active.add(user_id)
        return get_user_model().objects.filter(pk__in=active, is_active=True).count()
    except Exception:
        return 0


def _month_windows(months: int = 6):
    now = timezone.localtime(timezone.now())
    cursor = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    starts = []
    for _ in range(months):
        starts.append(cursor)
        previous = cursor - timedelta(days=1)
        cursor = previous.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    starts.reverse()
    windows = []
    for index, start in enumerate(starts):
        end = starts[index + 1] if index + 1 < len(starts) else now + timedelta(seconds=1)
        windows.append((start, end))
    return windows


def _bar_rows(queryset, field: str, limit: int = 6):
    return [
        {'label': row[field] or 'Unknown', 'value': row['count']}
        for row in queryset.order_by().values(field).annotate(count=Count('id')).order_by('-count', field)[:limit]
    ]


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_overview(request):
    now = timezone.now()
    user_model = get_user_model()

    total_users = user_model.objects.count()
    active_users = _active_user_count()
    total_devices = Device.objects.count()
    total_guides = RepairGuide.objects.count()
    published_guides = RepairGuide.objects.filter(published=True).count()
    total_components = DeviceComponent.objects.count()
    ai_interactions = PlatformEvent.objects.filter(kind='ai_chat').count()
    pending_guides = RepairGuide.objects.filter(published=False).count()
    pending_photos = DeviceImage.objects.exclude(review_status='verified').count()
    pending_submissions = pending_guides + pending_photos

    month_rows = []
    for start, end in _month_windows(6):
        month_rows.append({
            'label': start.strftime('%b %y'),
            'value': user_model.objects.filter(date_joined__gte=start, date_joined__lt=end).count(),
        })

    searched = [
        {'label': row['label'], 'value': row['count']}
        for row in PlatformEvent.objects.filter(kind='search')
        .exclude(label='')
        .values('label')
        .annotate(count=Count('id'))
        .order_by('-count', 'label')[:6]
    ]

    viewed = [
        {'label': row['label'], 'value': row['count']}
        for row in PlatformEvent.objects.filter(kind='guide_view')
        .exclude(label='')
        .values('label')
        .annotate(count=Count('id'))
        .order_by('-count', 'label')[:6]
    ]

    problem_rows = _bar_rows(DeviceProblem.objects.all(), 'symptom_category')
    if not problem_rows:
        problem_rows = _bar_rows(RepairCase.objects.all(), 'target_component_key')
    for row in problem_rows:
        row['label'] = SYMPTOM_LABELS.get(row['label'].lower(), _humanize(row['label']))

    component_rows = _bar_rows(DeviceComponent.objects.all(), 'subsystem', 8)
    for row in component_rows:
        row['label'] = SUBSYSTEM_LABELS.get(row['label'].lower(), _humanize(row['label']))

    ai_usage = []
    today = timezone.localtime(now).replace(hour=0, minute=0, second=0, microsecond=0)
    for offset in range(6, -1, -1):
        start = today - timedelta(days=offset)
        end = start + timedelta(days=1)
        ai_usage.append({
            'label': start.strftime('%b %d'),
            'value': PlatformEvent.objects.filter(
                kind='ai_chat', created_at__gte=start, created_at__lt=end
            ).count(),
        })

    db_start = time.perf_counter()
    db_ok = True
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
    except Exception:
        db_ok = False
    db_latency = round((time.perf_counter() - db_start) * 1000, 1)

    ai_configured = bool(
        os.environ.get('GEMINI_API_KEY')
        or os.environ.get('GOOGLE_API_KEY')
        or os.environ.get('OPENAI_API_KEY')
    )
    checks = [
        {'name': 'API', 'status': 'operational', 'detail': 'Django REST application responding'},
        {
            'name': 'Database',
            'status': 'operational' if db_ok else 'down',
            'detail': f'SQLite query {db_latency} ms' if db_ok else 'Database query failed',
        },
        {'name': 'Server', 'status': 'operational', 'detail': 'Session + static server online'},
        {
            'name': 'AI Service',
            'status': 'operational' if ai_configured else 'not_configured',
            'detail': 'Gemini key configured' if ai_configured else 'GEMINI_API_KEY not set; offline synthesis only',
        },
    ]
    overall = 'degraded' if not db_ok else 'operational'

    recent_activity = [
        {
            'id': log.id,
            'action': _humanize(log.action),
            'entity_type': log.entity_type,
            'entity_id': log.entity_id,
            'actor': (log.details or {}).get('changed_by') or (log.details or {}).get('reviewed_by') or 'system',
            'timestamp': log.timestamp.isoformat(),
        }
        for log in AdminAuditLog.objects.all()[:8]
    ]

    return Response({
        'generated_at': now.isoformat(),
        'metrics': {
            'total_users': total_users,
            'active_users': active_users,
            'total_devices': total_devices,
            'repair_guides': total_guides,
            'published_guides': published_guides,
            'total_components': total_components,
            'ai_interactions': ai_interactions,
            'pending_submissions': pending_submissions,
            'system_health': {'status': overall, 'checks': checks},
        },
        'charts': {
            'user_growth': month_rows,
            'searched_devices': searched,
            'repair_problems': problem_rows,
            'viewed_guides': viewed,
            'ai_usage': ai_usage,
            'component_categories': component_rows,
        },
        'pending': {'guides': pending_guides, 'photos': pending_photos},
        'ai': {
            'configured': ai_configured,
            'model': os.environ.get('GEMINI_MODEL') or os.environ.get('GEMINI_MODEL_NAME') or 'gemini-2.5-flash',
            'interactions_last_7d': sum(item['value'] for item in ai_usage),
        },
        'recent_activity': recent_activity,
    })


def _rows_devices(limit, q):
    qs = Device.objects.select_related('manufacturer', 'category')
    if q:
        qs = qs.filter(
            Q(model_name__icontains=q) | Q(manufacturer__name__icontains=q) | Q(model_number__icontains=q)
        )
    return qs.order_by('manufacturer__name', 'model_name')[:limit]


def _mapped_resource(resource, limit, q):
    if resource == 'devices':
        qs = _rows_devices(limit, q)
        return [{
            'id': d.id, 'name': d.model_name, 'brand': d.manufacturer.name,
            'category': d.category.name, 'year': d.release_year,
            'verification': d.verification_status, 'asset': d.asset_status_3d,
            'guides': d.repair_guides.count(), 'components': d.components.count(),
        } for d in qs]

    if resource == 'manufacturers':
        qs = Manufacturer.objects.annotate(device_count=Count('devices'))
        if q:
            qs = qs.filter(name__icontains=q)
        return [{
            'id': m.id, 'name': m.name, 'country': m.country,
            'website': m.website, 'devices': m.device_count,
        } for m in qs.order_by('name')[:limit]]

    if resource == 'categories':
        qs = DeviceCategory.objects.annotate(device_count=Count('devices'))
        if q:
            qs = qs.filter(name__icontains=q)
        return [{
            'id': c.id, 'name': c.name, 'description': c.description,
            'order': c.order, 'devices': c.device_count,
        } for c in qs.order_by('order', 'name')[:limit]]

    if resource == 'assets':
        qs = DeviceAsset.objects.select_related('device')
        if q:
            qs = qs.filter(Q(device__model_name__icontains=q) | Q(asset_type__icontains=q))
        return [{
            'id': a.id, 'device': a.device.model_name, 'type': a.asset_type,
            'format': a.format, 'accuracy': a.accuracy_level,
            'verified': a.is_verified, 'url': a.file_url,
        } for a in qs.order_by('-created_at')[:limit]]

    if resource == 'guides':
        qs = RepairGuide.objects.select_related('device')
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(device__model_name__icontains=q))
        return [{
            'id': g.id, 'title': g.title, 'device': g.device.model_name, 'device_id': g.device_id,
            'summary': g.summary, 'component_key': g.target_component_key,
            'difficulty': g.difficulty, 'minutes': g.estimated_time_minutes,
            'published': g.published, 'steps': g.steps.count(),
            'author': g.author, 'updated': g.updated_at.isoformat(),
        } for g in qs.order_by('-updated_at')[:limit]]

    if resource == 'components':
        qs = DeviceComponent.objects.select_related('device')
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(device__model_name__icontains=q) | Q(oem_part_number__icontains=q))
        return [{
            'id': c.id, 'device_id': c.device_id, 'device': c.device.model_name,
            'name': c.name, 'key': c.component_key, 'subsystem': c.subsystem,
            'classification': c.classification, 'serviceable': c.is_serviceable,
            'oem': c.oem_part_number, 'cost': c.estimated_cost_usd,
            'difficulty': c.replacement_difficulty, 'confidence': c.confidence_status,
            'accuracy': c.accuracy_level, 'source': c.source_title,
            'safety_warnings': c.safety_warnings or [],
        } for c in qs.order_by('device__model_name', 'subsystem')[:limit]]

    if resource == 'tools':
        qs = RepairTool.objects.all()
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(category__icontains=q))
        return [{
            'id': t.id, 'name': t.name, 'category': t.category,
            'description': t.description, 'image_url': t.image_url,
            'guides': t.repairguide_set.count(),
        } for t in qs.order_by('category', 'name')[:limit]]

    if resource == 'problems':
        qs = DeviceProblem.objects.select_related('device')
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(device__model_name__icontains=q))
        return [{
            'id': p.id, 'device_id': p.device_id, 'device': p.device.model_name,
            'title': p.title, 'category': p.symptom_category, 'severity': p.severity,
            'description': p.description, 'causes': p.potential_causes or [],
            'affected_components': p.affected_components or [],
            'safety_warning': p.safety_warning,
        } for p in qs.order_by('device__model_name', 'title')[:limit]]

    if resource == 'diagnostics':
        qs = DiagnosticTest.objects.all()
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(subsystem__icontains=q))
        return [{
            'id': t.id, 'name': t.name, 'subsystem': t.subsystem,
            'technician_only': t.is_technician_only,
            'applicable': t.applicable_categories or [],
            'tools_required': t.tools_required or [],
            'procedure': t.procedure, 'expected_result': t.expected_result,
            'failure_indication': t.failure_indication,
            'safety_requirements': t.safety_requirements,
            'verification_source': t.verification_source,
        } for t in qs.order_by('subsystem', 'name')[:limit]]

    if resource == 'steps':
        qs = RepairStep.objects.select_related('guide')
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(guide__title__icontains=q))
        return [{
            'id': s.id, 'guide_id': s.guide_id, 'guide': s.guide.title,
            'step': s.step_number, 'title': s.title, 'instructions': s.instructions,
            'component_key': s.target_component_key, 'tool': s.tool_hint,
            'warning': s.warning_text, 'image_url': s.image_url,
            'progress_sync': s.teardown_progress_sync,
        } for s in qs.order_by('guide__title', 'step_number')[:limit]]

    if resource == 'safety':
        qs = SafetyInstruction.objects.all()
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(hazard_type__icontains=q))
        return [{
            'id': s.id, 'title': s.title, 'severity': s.severity,
            'hazard': s.hazard_type, 'content': s.content,
            'ppe': s.required_ppe or [],
        } for s in qs.order_by('severity', 'title')[:limit]]

    if resource == 'parts':
        qs = RepairPart.objects.select_related('device')
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(oem_number__icontains=q) | Q(device__model_name__icontains=q))
        return [{
            'id': p.id, 'name': p.name, 'device_id': p.device_id,
            'device': p.device.model_name, 'component': p.component_key,
            'oem': p.oem_number, 'cost': p.estimated_cost_usd,
            'oem_part': p.is_oem, 'description': p.description,
        } for p in qs.order_by('device__model_name', 'name')[:limit]]

    if resource == 'suppliers':
        qs = AssetSource.objects.all()
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(organization__icontains=q))
        return [{
            'id': s.id, 'name': s.name, 'organization': s.organization,
            'website': s.website_url, 'tier': s.reliability_tier, 'active': s.is_active,
        } for s in qs.order_by('name')[:limit]]

    if resource == 'photos':
        qs = DeviceImage.objects.select_related('device')
        if q:
            qs = qs.filter(Q(device__model_name__icontains=q) | Q(source__icontains=q))
        return [{
            'id': p.id, 'device': p.device.model_name, 'type': p.image_type,
            'source': p.source, 'verified': p.is_verified, 'status': p.review_status,
        } for p in qs.order_by('-uploaded_at')[:limit]]

    if resource == 'reviews':
        qs = CommunityReview.objects.select_related('device')
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(device__model_name__icontains=q))
        return [{
            'id': r.id, 'device': r.device.model_name, 'title': r.title,
            'rating': r.rating, 'author': r.user_name, 'created': r.created_at.isoformat(),
        } for r in qs.order_by('-created_at')[:limit]]

    if resource == 'posts':
        qs = RepairCommunityPost.objects.select_related('device')
        if q:
            qs = qs.filter(Q(title__icontains=q) | Q(device__model_name__icontains=q))
        return [{
            'id': p.id, 'device': p.device.model_name, 'title': p.title,
            'author': p.author_name, 'upvotes': p.upvotes, 'resolved': p.resolved,
            'created': p.created_at.isoformat(),
        } for p in qs.order_by('-created_at')[:limit]]

    if resource == 'activity':
        qs = AdminAuditLog.objects.all()
        if q:
            qs = qs.filter(Q(action__icontains=q) | Q(entity_type__icontains=q))
        return [{
            'id': log.id, 'action': log.action, 'entity': log.entity_type,
            'entity_id': log.entity_id,
            'actor': (log.details or {}).get('changed_by') or (log.details or {}).get('reviewed_by') or 'system',
            'timestamp': log.timestamp.isoformat(),
        } for log in qs[:limit]]

    if resource == 'ai_conversations':
        qs = PlatformEvent.objects.filter(kind='ai_chat')
        if q:
            qs = qs.filter(Q(label__icontains=q) | Q(key__icontains=q))
        return [{
            'id': e.id, 'prompt': e.label, 'device': (e.metadata or {}).get('device', ''),
            'tokens': (e.metadata or {}).get('tokens', 0), 'timestamp': e.created_at.isoformat(),
        } for e in qs[:limit]]

    if resource == 'searches':
        qs = PlatformEvent.objects.filter(kind='search')
        if q:
            qs = qs.filter(Q(label__icontains=q) | Q(key__icontains=q))
        return [{
            'id': e.id, 'query': (e.metadata or {}).get('query', ''), 'result': e.label,
            'timestamp': e.created_at.isoformat(),
        } for e in qs[:limit]]

    return []


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_resources(request):
    resource = (request.query_params.get('resource') or 'devices').strip()
    query = (request.query_params.get('q') or '').strip()
    try:
        limit = max(1, min(int(request.query_params.get('limit', 250)), 500))
    except (TypeError, ValueError):
        limit = 250

    rows = _mapped_resource(resource, limit, query)
    return Response({'resource': resource, 'count': len(rows), 'rows': rows})


def _admin_list(value):
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    return [item.strip() for item in re.split(r'[,\n]', str(value or '')) if item.strip()]


def _admin_bool(value, default=False):
    if isinstance(value, bool):
        return value
    if value is None:
        return default
    return str(value).strip().lower() in ('true', '1', 'yes', 'on')


def _admin_float(value, default=None):
    if value in (None, ''):
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _admin_entity_id(data, prefix):
    explicit = str(data.get('id') or '').strip()
    if explicit:
        return explicit
    base = slugify(str(data.get('name') or data.get('title') or ''))[:80]
    return f'{prefix}-{base}' if base else None


def _audit_phase2(request, action, entity_type, entity_id, label):
    AdminAuditLog.objects.create(
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id),
        details={'label': label, 'changed_by': request.user.get_username()},
    )


PHASE2_WRITE_ROLES = (
    ROLE_SUPER_ADMIN,
    ROLE_ADMIN,
    ROLE_CONTENT_MANAGER,
    ROLE_TECHNICAL_EDITOR,
)
PHASE2_RESOURCES = {'component', 'tool', 'problem', 'diagnostic', 'step', 'safety', 'part'}


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_resource_create(request):
    resource = (request.data.get('resource') or '').strip()
    data = request.data

    if resource in ('manufacturer', 'category'):
        if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN):
            return Response({'error': 'Your role cannot modify catalogue taxonomies.'}, status=status.HTTP_403_FORBIDDEN)
    elif resource in PHASE2_RESOURCES:
        if not has_role(request.user, *PHASE2_WRITE_ROLES):
            return Response({'error': 'Your role cannot modify repair content.'}, status=status.HTTP_403_FORBIDDEN)
    else:
        return Response({'error': f'Unsupported resource {resource}'}, status=status.HTTP_400_BAD_REQUEST)

    if resource == 'manufacturer':
        name = (data.get('name') or '').strip()
        if not name:
            return Response({'error': 'Manufacturer name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        manufacturer, created = Manufacturer.objects.update_or_create(
            id=data.get('id') or name.lower().replace(' ', '-'),
            defaults={
                'name': name,
                'country': data.get('country', ''),
                'website': data.get('website', ''),
            },
        )
        AdminAuditLog.objects.create(
            action='CREATE_MANUFACTURER' if created else 'UPDATE_MANUFACTURER',
            entity_type='Manufacturer', entity_id=manufacturer.id,
            details={'name': manufacturer.name, 'changed_by': request.user.get_username()},
        )
        return Response({'id': manufacturer.id, 'name': manufacturer.name})

    if resource == 'category':
        name = (data.get('name') or '').strip()
        if not name:
            return Response({'error': 'Category name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        category, created = DeviceCategory.objects.update_or_create(
            id=data.get('id') or name.lower().replace(' ', '-'),
            defaults={
                'name': name,
                'description': data.get('description', ''),
                'order': data.get('order', 99),
            },
        )
        AdminAuditLog.objects.create(
            action='CREATE_CATEGORY' if created else 'UPDATE_CATEGORY',
            entity_type='DeviceCategory', entity_id=category.id,
            details={'name': category.name, 'changed_by': request.user.get_username()},
        )
        return Response({'id': category.id, 'name': category.name})

    if resource == 'tool':
        name = (data.get('name') or '').strip()
        if not name:
            return Response({'error': 'Tool name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        tool_id = _admin_entity_id(data, 'tool')
        if not tool_id:
            return Response({'error': 'Tool ID or name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        if not data.get('id') and RepairTool.objects.filter(pk=tool_id).exists():
            tool_id = f'{tool_id}-{uuid.uuid4().hex[:4]}'
        tool, created = RepairTool.objects.update_or_create(
            id=tool_id,
            defaults={
                'name': name,
                'category': (data.get('category') or 'general').strip(),
                'description': data.get('description', ''),
                'image_url': data.get('image_url', ''),
            },
        )
        _audit_phase2(request, 'CREATE_TOOL' if created else 'UPDATE_TOOL', 'RepairTool', tool.id, tool.name)
        return Response({'id': tool.id, 'name': tool.name, 'created': created})

    if resource == 'component':
        device = Device.objects.filter(id=data.get('device_id')).first()
        if not device:
            return Response({'error': 'Select a valid device.'}, status=status.HTTP_400_BAD_REQUEST)
        component_key = (data.get('component_key') or '').strip()
        name = (data.get('name') or '').strip()
        if not component_key or not name:
            return Response({'error': 'Component key and name are required.'}, status=status.HTTP_400_BAD_REQUEST)
        component = DeviceComponent.objects.filter(id=data.get('id')).first() if data.get('id') else None
        if component is None:
            component = DeviceComponent.objects.filter(device=device, component_key=component_key).first()
        duplicate = DeviceComponent.objects.filter(device=device, component_key=component_key)
        if component:
            duplicate = duplicate.exclude(pk=component.pk)
        if duplicate.exists():
            return Response({'error': 'That component key already exists for this device.'}, status=status.HTTP_400_BAD_REQUEST)
        created = component is None
        if component is None:
            component = DeviceComponent()
        component.device = device
        component.component_key = component_key
        component.name = name
        component.subsystem = data.get('subsystem') or 'frame'
        component.classification = data.get('classification') or 'service-part'
        component.is_serviceable = _admin_bool(data.get('is_serviceable'), True)
        component.replacement_difficulty = data.get('replacement_difficulty') or 'Moderate'
        component.oem_part_number = data.get('oem_part_number', '')
        component.estimated_cost_usd = _admin_float(data.get('estimated_cost_usd'))
        component.confidence_status = data.get('confidence_status') or 'exact'
        component.accuracy_level = data.get('accuracy_level') or 'VERIFIED_EXACT'
        component.source_title = data.get('source_title', '')
        component.safety_warnings = _admin_list(data.get('safety_warnings'))
        component.save()
        _audit_phase2(request, 'CREATE_COMPONENT' if created else 'UPDATE_COMPONENT', 'DeviceComponent', component.id, f'{device.model_name}: {component.name}')
        return Response({'id': component.id, 'created': created})

    if resource == 'problem':
        device = Device.objects.filter(id=data.get('device_id')).first()
        if not device:
            return Response({'error': 'Select a valid device.'}, status=status.HTTP_400_BAD_REQUEST)
        title = (data.get('title') or '').strip()
        if not title:
            return Response({'error': 'Problem title is required.'}, status=status.HTTP_400_BAD_REQUEST)
        problem = DeviceProblem.objects.filter(id=data.get('id')).first() if data.get('id') else None
        created = problem is None
        if problem is None:
            problem = DeviceProblem()
        problem.device = device
        problem.title = title
        problem.symptom_category = data.get('symptom_category') or 'battery_power'
        problem.severity = data.get('severity') or 'medium'
        problem.description = data.get('description', '')
        problem.potential_causes = _admin_list(data.get('potential_causes'))
        problem.affected_components = _admin_list(data.get('affected_components'))
        problem.safety_warning = data.get('safety_warning', '')
        problem.save()
        _audit_phase2(request, 'CREATE_PROBLEM' if created else 'UPDATE_PROBLEM', 'DeviceProblem', problem.id, f'{device.model_name}: {problem.title}')
        return Response({'id': problem.id, 'created': created})

    if resource == 'diagnostic':
        name = (data.get('name') or '').strip()
        if not name:
            return Response({'error': 'Diagnostic test name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        test_id = _admin_entity_id(data, 'diag')
        if not test_id:
            return Response({'error': 'Diagnostic ID or name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        if not data.get('id') and DiagnosticTest.objects.filter(pk=test_id).exists():
            test_id = f'{test_id}-{uuid.uuid4().hex[:4]}'
        test, created = DiagnosticTest.objects.update_or_create(
            id=test_id,
            defaults={
                'subsystem': data.get('subsystem') or 'frame',
                'name': name,
                'applicable_categories': _admin_list(data.get('applicable_categories')),
                'tools_required': _admin_list(data.get('tools_required')),
                'procedure': data.get('procedure', ''),
                'expected_result': data.get('expected_result', ''),
                'failure_indication': data.get('failure_indication', ''),
                'safety_requirements': data.get('safety_requirements', ''),
                'is_technician_only': _admin_bool(data.get('is_technician_only')),
                'verification_source': data.get('verification_source') or 'FixMate Engineering Diagnostic Protocols',
            },
        )
        _audit_phase2(request, 'CREATE_DIAGNOSTIC' if created else 'UPDATE_DIAGNOSTIC', 'DiagnosticTest', test.id, test.name)
        return Response({'id': test.id, 'created': created})

    if resource == 'step':
        guide = RepairGuide.objects.filter(id=data.get('guide_id')).first()
        if not guide:
            return Response({'error': 'Select a valid repair guide.'}, status=status.HTTP_400_BAD_REQUEST)
        title = (data.get('title') or '').strip()
        if not title:
            return Response({'error': 'Step title is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            step_number = int(data.get('step_number') or 0)
        except (TypeError, ValueError):
            step_number = 0
        if step_number < 1:
            return Response({'error': 'Step number must be 1 or higher.'}, status=status.HTTP_400_BAD_REQUEST)
        step = RepairStep.objects.filter(id=data.get('id')).first() if data.get('id') else None
        duplicate = RepairStep.objects.filter(guide=guide, step_number=step_number)
        if step:
            duplicate = duplicate.exclude(pk=step.pk)
        if duplicate.exists():
            return Response({'error': f'Step {step_number} already exists in this guide. Edit that step instead.'}, status=status.HTTP_400_BAD_REQUEST)
        created = step is None
        if step is None:
            step = RepairStep()
        step.guide = guide
        step.step_number = step_number
        step.title = title
        step.instructions = data.get('instructions', '')
        step.target_component_key = data.get('target_component_key', '')
        step.tool_hint = data.get('tool_hint', '')
        step.warning_text = data.get('warning_text', '')
        step.image_url = data.get('image_url', '')
        step.teardown_progress_sync = max(0.0, min(1.0, _admin_float(data.get('teardown_progress_sync'), 0.0) or 0.0))
        step.save()
        _audit_phase2(request, 'CREATE_STEP' if created else 'UPDATE_STEP', 'RepairStep', step.id, f'{guide.title} · {step.title}')
        return Response({'id': step.id, 'created': created})

    if resource == 'safety':
        title = (data.get('title') or '').strip()
        if not title:
            return Response({'error': 'Safety instruction title is required.'}, status=status.HTTP_400_BAD_REQUEST)
        safety_id = _admin_entity_id(data, 'safety')
        if not safety_id:
            return Response({'error': 'Safety ID or title is required.'}, status=status.HTTP_400_BAD_REQUEST)
        if not data.get('id') and SafetyInstruction.objects.filter(pk=safety_id).exists():
            safety_id = f'{safety_id}-{uuid.uuid4().hex[:4]}'
        safety, created = SafetyInstruction.objects.update_or_create(
            id=safety_id,
            defaults={
                'hazard_type': data.get('hazard_type') or 'other',
                'severity': data.get('severity') or 'warning',
                'title': title,
                'content': data.get('content', ''),
                'required_ppe': _admin_list(data.get('required_ppe')),
            },
        )
        _audit_phase2(request, 'CREATE_SAFETY' if created else 'UPDATE_SAFETY', 'SafetyInstruction', safety.id, safety.title)
        return Response({'id': safety.id, 'created': created})

    if resource == 'part':
        device = Device.objects.filter(id=data.get('device_id')).first()
        if not device:
            return Response({'error': 'Select a valid device.'}, status=status.HTTP_400_BAD_REQUEST)
        name = (data.get('name') or '').strip()
        if not name:
            return Response({'error': 'Part name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        part_id = _admin_entity_id(data, 'part')
        if not part_id:
            return Response({'error': 'Part ID or name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        if not data.get('id') and RepairPart.objects.filter(pk=part_id).exists():
            part_id = f'{part_id}-{uuid.uuid4().hex[:4]}'
        part, created = RepairPart.objects.update_or_create(
            id=part_id,
            defaults={
                'name': name,
                'device': device,
                'component_key': data.get('component_key', ''),
                'oem_number': data.get('oem_number', ''),
                'estimated_cost_usd': _admin_float(data.get('estimated_cost_usd'), 0.0) or 0.0,
                'is_oem': _admin_bool(data.get('is_oem'), True),
                'description': data.get('description', ''),
            },
        )
        _audit_phase2(request, 'CREATE_PART' if created else 'UPDATE_PART', 'RepairPart', part.id, part.name)
        return Response({'id': part.id, 'created': created})

    return Response({'error': f'Unsupported resource {resource}'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_toggle_guide_publish(request, guide_id):
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN, ROLE_CONTENT_MANAGER):
        return Response({'error': 'Your role cannot publish repair guides.'}, status=status.HTTP_403_FORBIDDEN)
    guide = RepairGuide.objects.filter(id=guide_id).first()
    if not guide:
        return Response({'error': 'Guide not found.'}, status=status.HTTP_404_NOT_FOUND)
    guide.published = not guide.published
    guide.save(update_fields=['published', 'updated_at'])
    AdminAuditLog.objects.create(
        action='PUBLISH_GUIDE' if guide.published else 'UNPUBLISH_GUIDE',
        entity_type='RepairGuide', entity_id=guide.id,
        details={'title': guide.title, 'changed_by': request.user.get_username()},
    )
    return Response({'id': guide.id, 'published': guide.published})


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_device(request, device_id):
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN):
        return Response({'error': 'Your role cannot delete devices.'}, status=status.HTTP_403_FORBIDDEN)
    device = Device.objects.filter(id=device_id).first()
    if not device:
        return Response({'error': 'Device not found.'}, status=status.HTTP_404_NOT_FOUND)
    label = device.model_name
    device.delete()
    AdminAuditLog.objects.create(
        action='DELETE_DEVICE', entity_type='Device', entity_id=device_id,
        details={'model_name': label, 'changed_by': request.user.get_username()},
    )
    return Response({'deleted': device_id})


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_user_status(request, user_id):
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN):
        return Response({'error': 'Your role cannot manage user accounts.'}, status=status.HTTP_403_FORBIDDEN)
    target = get_user_model().objects.filter(id=user_id).first()
    if not target:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
    if target.id == request.user.id:
        return Response({'error': 'You cannot deactivate your own account.'}, status=status.HTTP_400_BAD_REQUEST)
    if target.is_superuser and role_for_user(request.user) != ROLE_SUPER_ADMIN:
        return Response({'error': 'Only a Super Admin can modify a Super Admin account.'}, status=status.HTTP_403_FORBIDDEN)

    target.is_active = bool(request.data.get('is_active'))
    target.save(update_fields=['is_active'])
    AdminAuditLog.objects.create(
        action='USER_ACTIVATED' if target.is_active else 'USER_SUSPENDED',
        entity_type='User', entity_id=str(target.id),
        details={'username': target.get_username(), 'changed_by': request.user.get_username()},
    )
    return Response({'id': target.id, 'is_active': target.is_active})


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_update_role(request, user_id):
    if not has_role(request.user, ROLE_SUPER_ADMIN, ROLE_ADMIN):
        return Response({'error': 'Your role cannot change account roles.'}, status=status.HTTP_403_FORBIDDEN)
    target = get_user_model().objects.filter(id=user_id).first()
    if not target:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

    role = request.data.get('role')
    if role not in ALL_ROLES:
        return Response({'error': 'Unknown role.'}, status=status.HTTP_400_BAD_REQUEST)
    if target.id == request.user.id and role not in ('Super Admin', 'Admin'):
        return Response({'error': 'You cannot remove your own admin access.'}, status=status.HTTP_400_BAD_REQUEST)
    if target.is_superuser and role_for_user(request.user) != ROLE_SUPER_ADMIN:
        return Response({'error': 'Only a Super Admin can modify a Super Admin account.'}, status=status.HTTP_403_FORBIDDEN)
    if role == ROLE_SUPER_ADMIN and role_for_user(request.user) != ROLE_SUPER_ADMIN:
        return Response({'error': 'Only a Super Admin can grant Super Admin access.'}, status=status.HTTP_403_FORBIDDEN)

    assign_role(target, role)
    AdminAuditLog.objects.create(
        action='USER_ROLE_CHANGED', entity_type='User', entity_id=str(target.id),
        details={'role': role, 'changed_by': request.user.get_username()},
    )
    return Response({'id': target.id, 'role': role, 'is_staff': target.is_staff, 'is_superuser': target.is_superuser})
