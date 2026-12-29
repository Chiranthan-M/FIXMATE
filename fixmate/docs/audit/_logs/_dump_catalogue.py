"""Read-only catalogue dump for the FixMate Phase 1 audit.

Run with:
    python backend/manage.py shell -c "exec(open('docs/audit/_logs/_dump_catalogue.py').read())"
"""

import json
from api.models import (
    Device, DeviceCategory, Manufacturer, DeviceComponent, DeviceImage,
    RepairGuide, RepairTool, RepairPart, SafetyInstruction, DiagnosticTest,
    DeviceProblem, RepairCase, DiagnosisCase, UserRepair, Bookmark, DeviceAsset,
)


def img_row(i):
    return {
        'type': i.image_type,
        'component': i.component_key,
        'url': i.url,
        'source': i.source,
        'license': i.license,
        'attribution': i.attribution,
        'verified': i.is_verified,
    }


devices = []
for d in (Device.objects
          .select_related('manufacturer', 'category')
          .prefetch_related('components', 'images', 'repair_guides', 'problems', 'parts')
          .all()):
    comps = list(d.components.all())
    guides = list(d.repair_guides.all())
    devices.append({
        'id': d.id,
        'manufacturer': d.manufacturer.name,
        'category': d.category.id,
        'model_name': d.model_name,
        'model_number': d.model_number,
        'release_year': d.release_year,
        'repairability': d.repairability_score,
        'verification_status': d.verification_status,
        'asset_status_3d': d.asset_status_3d,
        'has_internal_teardown_3d': d.has_internal_teardown_3d,
        'has_real_images': d.has_real_images,
        'has_repair_guides': d.has_repair_guides,
        'kinematic_profile': d.kinematic_profile_id,
        'components': [{
            'key': c.component_key,
            'name': c.name,
            'subsystem': c.subsystem,
            'serviceable': c.is_serviceable,
            'difficulty': c.replacement_difficulty,
            'symptoms': c.common_failure_symptoms or [],
            'warnings': c.safety_warnings or [],
            'anchor': c.anchor_3d or {},
            'accuracy': c.accuracy_level,
        } for c in comps],
        'images': [img_row(i) for i in d.images.all()],
        'guides': [{
            'id': g.id,
            'title': g.title,
            'difficulty': g.difficulty,
            'steps': g.steps.count(),
            'target': g.target_component_key,
        } for g in guides],
        'problems': d.problems.count(),
        'parts': d.parts.count(),
    })

payload = {
    'counts': {m.__name__: m.objects.count() for m in [
        DeviceCategory, Manufacturer, Device, DeviceComponent, DeviceImage,
        RepairGuide, RepairTool, RepairPart, SafetyInstruction,
        DiagnosticTest, DeviceProblem, RepairCase, DiagnosisCase,
        UserRepair, Bookmark, DeviceAsset,
    ]},
    'categories': [{'id': c.id, 'name': c.name, 'order': c.order,
                    'devices': c.devices.count()} for c in DeviceCategory.objects.all()],
    'manufacturers': [{'id': m.id, 'name': m.name, 'devices': m.devices.count()}
                      for m in Manufacturer.objects.all()],
    'devices': devices,
}

with open('docs/audit/_logs/catalogue.json', 'w', encoding='utf-8') as fh:
    json.dump(payload, fh, indent=1, ensure_ascii=False)

print('COUNTS', json.dumps(payload['counts']))
print('DEVICES', len(devices))

# --- anomaly checks -------------------------------------------------------
no_profile = [d['id'] for d in devices if not d['kinematic_profile']]
no_comps = [d['id'] for d in devices if not d['components']]
no_guides = [d['id'] for d in devices if not d['guides']]
no_images = [d['id'] for d in devices if not d['images']]
guide_bad_target = []
for d in devices:
    keys = {c['key'] for c in d['components']}
    for g in d['guides']:
        if g['target'] and g['target'] not in keys:
            guide_bad_target.append((d['id'], g['id'], g['target']))

print('NO_KINEMATIC_PROFILE', len(no_profile), no_profile[:25])
print('NO_COMPONENTS', len(no_comps), no_comps[:25])
print('NO_GUIDES', len(no_guides), no_guides[:25])
print('NO_IMAGES', len(no_images), no_images[:25])
print('GUIDE_TARGET_NOT_IN_COMPONENTS', len(guide_bad_target), guide_bad_target[:20])

# image licence tally
tally = {}
for d in devices:
    for i in d['images']:
        key = (i['license'] or '(blank)')[:70]
        tally[key] = tally.get(key, 0) + 1
for k, v in sorted(tally.items(), key=lambda kv: -kv[1]):
    print('LICENSE', v, '|', k)
