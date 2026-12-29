"""Read-only content inventory dump for the FixMate Phase 1 audit.

Run with:
    python backend/manage.py shell -c "exec(open('docs/audit/_logs/_dump_content.py').read())"
"""

import json
from api.models import (
    RepairGuide, RepairStep, RepairTool, RepairPart, SafetyInstruction,
    DiagnosticTest, DeviceProblem, DeviceComponent,
)

guides = []
for g in RepairGuide.objects.prefetch_related('steps', 'tools_required', 'parts_required', 'safety_instructions').all():
    steps = list(g.steps.all())
    comp_keys = set(
        DeviceComponent.objects.filter(device=g.device).values_list('component_key', flat=True)
    )
    guides.append({
        'id': g.id,
        'device': g.device_id,
        'title': g.title,
        'difficulty': g.difficulty,
        'minutes': g.estimated_time_minutes,
        'target_component': g.target_component_key,
        'published': g.published,
        'steps': [{
            'n': s.step_number,
            'title': s.title,
            'target': s.target_component_key,
            'sync': s.teardown_progress_sync,
            'camera': bool(s.camera_focus_anchor),
            'warning': bool(s.warning_text),
            'image': bool(s.image_url),
        } for s in steps],
        'tools': [t.name for t in g.tools_required.all()],
        'parts': [p.name for p in g.parts_required.all()],
        'safety': [s.title for s in g.safety_instructions.all()],
        'target_exists': (not g.target_component_key) or (g.target_component_key in comp_keys),
        'bad_step_targets': sorted({s.target_component_key for s in steps
                                    if s.target_component_key and s.target_component_key not in comp_keys}),
    })

payload = {
    'guides': guides,
    'step_total': RepairStep.objects.count(),
    'step_with_sync': RepairStep.objects.filter(teardown_progress_sync__gt=0).count(),
    'tools': [{'id': t.id, 'name': t.name, 'category': t.category} for t in RepairTool.objects.all()],
    'parts_total': RepairPart.objects.count(),
    'safety': [{'id': s.id, 'severity': s.severity, 'title': s.title,
                'ppe': s.required_ppe} for s in SafetyInstruction.objects.all()],
    'diagnostic_tests': [{'id': t.id, 'subsystem': t.subsystem, 'name': t.name,
                          'pro_only': t.is_technician_only,
                          'categories': t.applicable_categories} for t in DiagnosticTest.objects.all()],
    'problems': [{'device': p.device_id, 'title': p.title,
                  'severity': p.severity} for p in DeviceProblem.objects.all()],
}

with open('docs/audit/_logs/content.json', 'w', encoding='utf-8') as fh:
    json.dump(payload, fh, indent=1, ensure_ascii=False)

print('GUIDES', len(guides), 'STEPS', payload['step_total'], 'SYNC_STEPS', payload['step_with_sync'])
print('BAD_TARGETS', [(g['id'], g['target']) for g in guides if not g['target_exists']])
print('BAD_STEP_TARGETS', [(g['id'], g['bad_step_targets']) for g in guides if g['bad_step_targets']])
print('NO_STEPS', [g['id'] for g in guides if not g['steps']])
print('NO_TOOLS', [g['id'] for g in guides if not g['tools']])
print('NO_SAFETY', [g['id'] for g in guides if not g['safety']])
print('NO_PARTS', [g['id'] for g in guides if not g['parts']])
print('DIFFICULTIES', sorted({g['difficulty'] for g in guides}))
