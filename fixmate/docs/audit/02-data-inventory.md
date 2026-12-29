# 02 — Data Layer & Catalogue Inventory

**Live database:** `fixmate/backend/db.sqlite3` (SQLite, 4 migrations applied).
**Raw dumps:** `_logs/catalogue.json`, `_logs/content.json`.
**Per-device matrix:** [`device-matrix.csv`](device-matrix.csv).

---

## 1. Row counts (measured)

| Model | Rows | Read by the redesign? |
|---|---|---|
| `DeviceCategory` | **10** | Category explorer |
| `Manufacturer` | **28** | Filters |
| `Device` | **42** | Hero selection, catalogue, teardown eligibility |
| `DeviceComponent` | **214** | Component panels |
| `DeviceImage` | **158** | Teardown/hero photography |
| `RepairGuide` | **30** | Repair showcase |
| `RepairStep` | **122** | Guide showcase |
| `RepairTool` | **10** | Tool lists |
| `RepairPart` | **0** | Parts section — **empty** |
| `SafetyInstruction` | **5** | Safety warnings |
| `DiagnosticTest` | **10** | Diagnosis |
| `DeviceProblem` | **4** | Symptom lists |
| `DiagnosisCase` | **6** | Demo cases |
| `RepairCase` | **0** | Workbench |
| `UserRepair` | **0** | Progress |
| `Bookmark` | **0** | Bookmarks |
| `DeviceAsset` | **0** | 3D asset registry — **empty** |

`DeviceAsset` being empty confirms every 3D presentation is **procedural geometry**, not a downloadable GLB/glTF asset. The redesign must not claim file-based 3D assets that do not exist.

## 2. Categories (order preserved)

| # | id | Devices |
|---|---|---|
| 1 | smartphones | 16 |
| 2 | tablets | 3 |
| 3 | laptops | 6 |
| 4 | desktops | 1 |
| 5 | gaming | 5 |
| 6 | wearables | 3 |
| 7 | audio | 4 |
| 8 | cameras | 3 |
| 9 | electronics | **0** |
| 10 | appliances | 1 |

`electronics` is an empty category. A category strip that promises "Electronics & Peripherals" has no live devices behind it; it must either be hidden or shown as empty by design.

## 3. Coverage

| Capability | Devices | Notes |
|---|---|---|
| In catalogue | 42 | |
| Has `DeviceComponent` rows | 30 | 12 have none, including S24 Ultra, Pixel 9 Pro, iPad Pro M4, MacBook Air M3, Steam Deck? (Steam Deck has components; see CSV) |
| Has `RepairGuide` | 30 | exactly one guide each |
| Has any `DeviceImage` | 21 | 21 devices have **no photography at all** |
| Has a verified TypeScript kinematic profile | 15 | `ALL_DEVICE_PROFILES` |
| Has a DB `kinematic_profile` FK | **1** | only `apple-iphone-16-pro` → `iphone-16-pro-provisional` |

**The FK is not the 3D lookup path.** `App.tsx` resolves IDs through the hardcoded `DEVICE_PROFILE_MAP`, and `getDeviceProfile()` falls back to a synthesised universal profile for anything unmapped. There are therefore three different notions of "this device has a model", and only one of them is stored in the database.

### 3.1 The 3D availability flags are false for most of the catalogue

| Flag reality | Count |
|---|---|
| Devices with **no** TypeScript kinematic profile | **27** |
| … of those, `has_internal_teardown_3d = True` | **27 of 27** |
| … of those, `asset_status_3d = VERIFIED_EXACT` | **17** |
| `asset_status_3d` across all 42: `VERIFIED_EXACT` / `VERIFIED_APPROXIMATION` | 23 / 19 |

So 17 of the 23 "verified exact" records describe devices for which no model exists. Any UI that trusts `has_internal_teardown_3d` or `asset_status_3d` will claim a verified 3D model that cannot be rendered without fabricating one. Teardown eligibility must be derived from the profile registry (as in `device-matrix.csv`), not from these flags.

## 4. Image rows

| Image type | Rows |
|---|---|
| hero | 36 |
| battery | 16 |
| camera_module | 16 |
| front / rear / side / display / motherboard / internal_teardown | 15 each |

- 135 of 158 URLs are local (`/devices/...`) and **all 135 exist on disk**.
- 23 are remote `https://images.unsplash.com/...` — see `06-asset-licensing.md`.
- Several devices share the standard nine-file set (`hero,f rant,rear,side,display,battery,motherboard,camera,teardown`) — e.g. Galaxy M31s and iPhone 16 Pro.

## 5. Referential anomalies

| Anomaly | Count | Detail |
|---|---|---|
| Guide-level `target_component_key` not present on device | **0** | good |
| Step-level target not present on device | **1 guide / 2 keys** | `iphone-16-pro-battery-replacement` steps reference `battery-connector` and `p2-screws`, absent from `DeviceComponent` for that device |
| Steps with `teardown_progress_sync > 0` | **121 / 122** | sync data is effectively complete |
| Guides with no tools | **27 / 30** | |
| Guides with no parts | **30 / 30** | `RepairPart` table is empty |
| Guides with no safety instructions | **27 / 30** | |
| Guides with no steps | 0 | |
| Guide difficulties used | **Beginner, Moderate only** | `Difficult` / `Master Technician` never used |

## 6. Device-component keys

214 component rows across 30 devices. Component keys are referenced by:
- guide steps (`target_component_key`),
- deep links (`/devices/:id/components/:componentId`),
- the 3D isolation path.

No duplicate `(device, component_key)` pairs exist (`unique_together` enforces it). The matrix records component counts and serviceable counts per device.

## 7. Consequences for the redesign

1. Any landing feature that says "every device, fully documented" is false today: 21 devices have no image, 12 have no components, 12 have no guide.
2. The teardown cannot be universal yet. Only 15 devices have a profile at all, and only **3** satisfy profile + separable components + photography + guide (see matrix).
3. Parts compatibility (brief §7E) has no database backing. `PartsAndToolsCatalogue.tsx` is a hardcoded list of 6 parts with prices and Unsplash photos. Presenting it as verified compatibility would be a false claim.
4. Devices without components/photography must be shown with an explicit availability state, not by synthesising data.
