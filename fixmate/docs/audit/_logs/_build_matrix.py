"""Builds docs/audit/device-matrix.csv from catalogue.json + profiles.json."""

import csv
import json

cat = json.load(open('docs/audit/_logs/catalogue.json', encoding='utf-8'))
pro = json.load(open('docs/audit/_logs/profiles.json', encoding='utf-8'))

# map device id -> profile entry (exact id or stripped alias)
def profile_for(dev_id):
    if dev_id in pro:
        return pro[dev_id]
    return None

TYPE_ORDER = ['hero', 'front', 'rear', 'side', 'internal_teardown',
              'teardown', 'battery', 'motherboard', 'display', 'camera_module',
              'camera', 'charging_board', 'speaker', 'xray']

rows = []
for d in cat['devices']:
    p = profile_for(d['id'])
    img_types = {}
    for i in d['images']:
        img_types[i['type']] = img_types.get(i['type'], 0) + 1
    separable = p['separable'] if p else 0
    has_profile = bool(p)
    has_assets = bool(d['has_internal_teardown_3d'])
    photos = len(d['images'])
    guides = len(d['guides'])

    reasons = []
    if not has_profile:
        reasons.append('no verified kinematic profile')
    if has_profile and separable < 3:
        reasons.append('fewer than 3 separable components')
    if photos == 0:
        reasons.append('no licensed device photograph')
    if guides == 0:
        reasons.append('no repair guide')
    eligible = not reasons

    if not has_profile and photos:
        tier = 'PHOTO_ONLY'
    elif eligible:
        tier = 'TEARDOWN_ELIGIBLE'
    elif has_profile:
        tier = 'PROFILE_PARTIAL'
    else:
        tier = 'CATALOGUE_ONLY'

    rows.append({
        'device_id': d['id'],
        'brand': d['manufacturer'],
        'model': d['model_name'],
        'model_number': d['model_number'],
        'category': d['category'],
        'year': d['release_year'],
        'db_kinematic_fk': d['kinematic_profile'] or '',
        'ts_profile': 'yes' if has_profile else 'no',
        'profile_components': p['components'] if p else 0,
        'profile_separable': separable,
        'db_components': len(d['components']),
        'db_serviceable': sum(1 for c in d['components'] if c['serviceable']),
        'guides': guides,
        'guide_steps': sum(g['steps'] for g in d['guides']),
        'images': photos,
        **{f'img_{t}': img_types.get(t, 0) for t in TYPE_ORDER},
        'asset_status_3d': d['asset_status_3d'],
        'has_internal_teardown_3d': has_assets,
        'eligible': 'YES' if eligible else 'NO',
        'tier': tier,
        'blocking_reason': '; '.join(reasons),
    })

fields = list(rows[0].keys())
with open('docs/audit/device-matrix.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, fieldnames=fields)
    w.writeheader()
    w.writerows(rows)

from collections import Counter
print('ROWS', len(rows))
print('TIERS', Counter(r['tier'] for r in rows))
print('ELIGIBLE', ', '.join(r['device_id'] for r in rows if r['eligible'] == 'YES'))
print('PROFILE_PARTIAL', ', '.join(r['device_id'] for r in rows if r['tier'] == 'PROFILE_PARTIAL'))
print('PHOTO_ONLY', ', '.join(r['device_id'] for r in rows if r['tier'] == 'PHOTO_ONLY'))
print('CATALOGUE_ONLY', len([r for r in rows if r['tier'] == 'CATALOGUE_ONLY']))
print('DB_FK_SET', [(r['device_id'], r['db_kinematic_fk']) for r in rows if r['db_kinematic_fk']])

# remote images
remotes = [(d['id'], i['type'], i['url'], i['license']) for d in cat['devices'] for i in d['images'] if i['url'].startswith('http')]
print('REMOTE_IMAGES', len(remotes))
for r in remotes[:30]:
    print('REMOTE', r[0], r[1], r[2][:70], '|', r[3][:40])
