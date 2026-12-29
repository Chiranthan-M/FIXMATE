# FixMate Catalogue Documentation Coverage

**Generated:** 2026-12-03
**Source:** frontend/src/data/catalogDeviceData.json — every catalogue record, resolved through the generated DeviceRepairProfile engine.
**Regenerate:** `npm run docs:coverage` from `frontend/`.

## 1. Snapshot

| Metric | Value |
|---|---:|
| Catalogue devices | 313 |
| Categories | 13 |
| Manufacturers / brands | 87 |
| Documented devices | 56 |
| Devices with authored catalogue guides | 33 |
| Devices with component-specific photography | 13 |
| Guides exposed by the engine | 639 |
| Published (authored) guides | 34 |
| Draft (generated, unverified) guides | 342 |
| Undocumented / unavailable guides | 263 |
| Guides with component-specific photography | 37 |

## 2. Documentation lifecycle

| Status | Devices | Share |
|---|---:|---:|
| Not documented | 257 | 82% |
| Content discovery | 0 | 0% |
| Draft | 23 | 7% |
| Under review | 0 | 0% |
| Verified | 0 | 0% |
| Published | 33 | 11% |

Device status is the strongest status among its guides. Authored catalogue guides are published; procedures generated from teardown notes stay draft until an editor verifies them; records with no published teardown stay not documented.

## 3. Coverage by category

| Category | Devices | Documented | With component photos | Published guides | Draft guides | Undocumented guides |
|---|---:|---:|---:|---:|---:|---:|
| smartphones | 281 | 24 | 5 | 13 | 154 | 263 |
| laptops | 6 | 6 | 1 | 4 | 38 | 0 |
| gaming | 5 | 5 | 2 | 4 | 28 | 0 |
| audio | 4 | 4 | 2 | 2 | 22 | 0 |
| wearables | 3 | 3 | 1 | 2 | 19 | 0 |
| cameras | 3 | 3 | 1 | 2 | 19 | 0 |
| tablets | 3 | 3 | 1 | 2 | 19 | 0 |
| drones | 2 | 2 | 0 | 2 | 8 | 0 |
| xr | 2 | 2 | 0 | 2 | 12 | 0 |
| appliances | 1 | 1 | 0 | 0 | 5 | 0 |
| smart-home | 1 | 1 | 0 | 0 | 6 | 0 |
| 3d-printing | 1 | 1 | 0 | 0 | 6 | 0 |
| desktops | 1 | 1 | 0 | 1 | 6 | 0 |

## 4. Coverage by manufacturer

| Manufacturer | Devices | Documented | With component photos | Published guides | Draft guides |
|---|---:|---:|---:|---:|---:|
| Apple | 29 | 15 | 6 | 4 | 108 |
| Samsung | 22 | 5 | 1 | 3 | 28 |
| Google | 20 | 2 | 1 | 1 | 13 |
| Vivo | 16 | 1 | 0 | 1 | 6 |
| Sony | 14 | 3 | 2 | 1 | 18 |
| Nokia | 13 | 1 | 0 | 1 | 6 |
| OPPO | 13 | 1 | 0 | 1 | 6 |
| Motorola | 12 | 1 | 0 | 1 | 6 |
| OnePlus | 12 | 1 | 1 | 0 | 7 |
| ASUS | 12 | 1 | 0 | 1 | 6 |
| Huawei | 11 | 0 | 0 | 0 | 0 |
| Xiaomi | 11 | 1 | 0 | 1 | 6 |
| Realme | 11 | 1 | 0 | 1 | 6 |
| Redmi | 11 | 1 | 0 | 1 | 6 |
| iQOO | 10 | 0 | 0 | 0 | 0 |
| Honor | 10 | 0 | 0 | 0 | 0 |
| POCO | 10 | 1 | 0 | 1 | 6 |
| Nothing | 5 | 1 | 0 | 1 | 6 |
| DJI | 2 | 2 | 0 | 2 | 8 |
| Microsoft | 2 | 2 | 0 | 2 | 12 |
| Alcatel | 1 | 0 | 0 | 0 | 0 |
| Meizu | 1 | 0 | 0 | 0 | 0 |
| TCL | 1 | 0 | 0 | 0 | 0 |
| Black Shark | 1 | 0 | 0 | 0 | 0 |
| REDMAGIC | 1 | 0 | 0 | 0 | 0 |

The remaining 62 manufacturers are included in the engine and admin dashboard; this table lists the largest 25 by catalogue size.

## 5. Repair categories

| Repair category | Guides | Published | With component photos | Missing component photos |
|---|---:|---:|---:|---:|
| Mainboard & logic | 313 | 0 | 7 | 306 |
| Display & screen | 61 | 2 | 12 | 49 |
| Charging & ports | 57 | 0 | 3 | 54 |
| Battery & power | 54 | 32 | 3 | 51 |
| Audio & speakers | 52 | 0 | 1 | 51 |
| Frame & enclosure | 51 | 0 | 9 | 42 |
| Camera & optics | 50 | 0 | 2 | 48 |
| Sensors & biometrics | 1 | 0 | 0 | 1 |

Repair categories are derived from the guides that actually exist for each device. A category is not listed for a device unless its profile contains a matching guide.

## 6. Photography coverage

- Devices with at least one model-specific catalogue photograph: **56 / 313** (18%).
- Devices with no photography on record: **257**. Their guides show the unavailable-reference state; no cross-model or generated image is substituted.
- Guides with component-specific photography: **37 / 639** (6%).
- Step-specific photographs and annotations are not present in the current media library; the engine marks them unavailable per step instead of presenting reference photos as step captures.

## 7. Devices without an authored guide

280 of 313 devices have no authored catalogue guide. They remain discoverable with generated draft procedures or a documentation-unavailable state.

| Device | Brand | Category | Status | Guides | Photos |
|---|---|---|---|---:|---:|
| 1S (alcatel-1s) | Alcatel | smartphones | Not documented | 1 | 0 |
| Echo Dot (5th Gen) (amazon-echo-dot-5) | Amazon | smart-home | Draft | 6 | 6 |
| AirPods Pro (2nd Gen, USB-C) (apple-airpods-pro-2-usbc) | Apple | audio | Draft | 5 | 15 |
| Apple Watch Ultra 2 (apple-watch-ultra-2) | Apple | wearables | Draft | 7 | 21 |
| iPad Pro 13-inch (M4) (apple-ipad-pro-13-m4) | Apple | tablets | Draft | 7 | 21 |
| iPhone (1st generation) (apple-iphone-original) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 11 (apple-iphone-11) | Apple | smartphones | Draft | 7 | 7 |
| iPhone 12 (apple-iphone-12) | Apple | smartphones | Draft | 7 | 7 |
| iPhone 13 (apple-iphone-13) | Apple | smartphones | Draft | 7 | 7 |
| iPhone 14 (apple-iphone-14) | Apple | smartphones | Draft | 7 | 7 |
| iPhone 15 (apple-iphone-15) | Apple | smartphones | Draft | 7 | 70 |
| iPhone 16 (apple-iphone-16) | Apple | smartphones | Draft | 7 | 7 |
| iPhone 17 (apple-iphone-17) | Apple | smartphones | Draft | 7 | 7 |
| iPhone 18 Pro (apple-iphone-18-pro) | Apple | smartphones | Draft | 7 | 7 |
| iPhone 3G (apple-iphone-3g) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 3GS (apple-iphone-3gs) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 4 (apple-iphone-4) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 4s (apple-iphone-4s) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 5 (apple-iphone-5) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 5s (apple-iphone-5s) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 6 (apple-iphone-6) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 6s (apple-iphone-6s) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 7 (apple-iphone-7) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone 8 (apple-iphone-8) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone X (apple-iphone-x) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone XR (apple-iphone-xr) | Apple | smartphones | Not documented | 1 | 0 |
| iPhone XS (apple-iphone-xs) | Apple | smartphones | Not documented | 1 | 0 |
| MacBook Air 13-inch (M3) (apple-macbook-air-13-m3) | Apple | laptops | Draft | 7 | 21 |
| P535 (asus-p535) | ASUS | smartphones | Not documented | 1 | 0 |
| PadFone (asus-padfone) | ASUS | smartphones | Not documented | 1 | 0 |
| Zenfone 10 (asus-zenfone-10) | ASUS | smartphones | Not documented | 1 | 0 |
| Zenfone 11 Ultra (asus-zenfone-11-ultra) | ASUS | smartphones | Not documented | 1 | 0 |
| ZenFone 2 (asus-zenfone-2) | ASUS | smartphones | Not documented | 1 | 0 |
| ZenFone 3 (asus-zenfone-3) | ASUS | smartphones | Not documented | 1 | 0 |
| ZenFone 4 (asus-zenfone-4) | ASUS | smartphones | Not documented | 1 | 0 |
| ZenFone 5 (asus-zenfone-5) | ASUS | smartphones | Not documented | 1 | 0 |
| ZenFone 6 (asus-zenfone-6) | ASUS | smartphones | Not documented | 1 | 0 |
| ZenFone 8 (asus-zenfone-8) | ASUS | smartphones | Not documented | 1 | 0 |
| Zenfone 9 (asus-zenfone-9) | ASUS | smartphones | Not documented | 1 | 0 |
| X1 Carbon (bambu-lab-x1-carbon) | Bambu Lab | 3d-printing | Draft | 6 | 6 |

The first 40 are listed; all 280 rows are available in the admin coverage table with category, manufacturer, status and model filters.

## 8. Devices with guides but no component photography

| Device | Brand | Guides | Status |
|---|---|---:|---|
| Swift Go 14 (acer-swift-go-14) | Acer | 7 | Published |
| 1S (alcatel-1s) | Alcatel | 1 | Not documented |
| Echo Dot (5th Gen) (amazon-echo-dot-5) | Amazon | 6 | Draft |
| iMac 24-inch (M3) (apple-imac-24-m3) | Apple | 7 | Published |
| iPhone (1st generation) (apple-iphone-original) | Apple | 1 | Not documented |
| iPhone 11 (apple-iphone-11) | Apple | 7 | Draft |
| iPhone 12 (apple-iphone-12) | Apple | 7 | Draft |
| iPhone 13 (apple-iphone-13) | Apple | 7 | Draft |
| iPhone 14 (apple-iphone-14) | Apple | 7 | Draft |
| iPhone 16 (apple-iphone-16) | Apple | 7 | Draft |
| iPhone 17 (apple-iphone-17) | Apple | 7 | Draft |
| iPhone 18 Pro (apple-iphone-18-pro) | Apple | 7 | Draft |
| iPhone 3G (apple-iphone-3g) | Apple | 1 | Not documented |
| iPhone 3GS (apple-iphone-3gs) | Apple | 1 | Not documented |
| iPhone 4 (apple-iphone-4) | Apple | 1 | Not documented |
| iPhone 4s (apple-iphone-4s) | Apple | 1 | Not documented |
| iPhone 5 (apple-iphone-5) | Apple | 1 | Not documented |
| iPhone 5s (apple-iphone-5s) | Apple | 1 | Not documented |
| iPhone 6 (apple-iphone-6) | Apple | 1 | Not documented |
| iPhone 6s (apple-iphone-6s) | Apple | 1 | Not documented |
| iPhone 7 (apple-iphone-7) | Apple | 1 | Not documented |
| iPhone 8 (apple-iphone-8) | Apple | 1 | Not documented |
| iPhone X (apple-iphone-x) | Apple | 1 | Not documented |
| iPhone XR (apple-iphone-xr) | Apple | 1 | Not documented |
| iPhone XS (apple-iphone-xs) | Apple | 1 | Not documented |
| Vision Pro (apple-vision-pro) | Apple | 7 | Published |
| P535 (asus-p535) | ASUS | 1 | Not documented |
| PadFone (asus-padfone) | ASUS | 1 | Not documented |
| ROG Ally (Z1 Extreme) (asus-rog-ally-z1-extreme) | ASUS | 7 | Published |
| Zenfone 10 (asus-zenfone-10) | ASUS | 1 | Not documented |
| Zenfone 11 Ultra (asus-zenfone-11-ultra) | ASUS | 1 | Not documented |
| ZenFone 2 (asus-zenfone-2) | ASUS | 1 | Not documented |
| ZenFone 3 (asus-zenfone-3) | ASUS | 1 | Not documented |
| ZenFone 4 (asus-zenfone-4) | ASUS | 1 | Not documented |
| ZenFone 5 (asus-zenfone-5) | ASUS | 1 | Not documented |
| ZenFone 6 (asus-zenfone-6) | ASUS | 1 | Not documented |
| ZenFone 8 (asus-zenfone-8) | ASUS | 1 | Not documented |
| Zenfone 9 (asus-zenfone-9) | ASUS | 1 | Not documented |
| Phone 8 Pro (asus-rog-phone-8-pro) | ASUS ROG | 7 | Published |
| X1 Carbon (bambu-lab-x1-carbon) | Bambu Lab | 6 | Draft |

The first 40 are listed; the full set is filterable in the admin coverage table.

## 9. Existing systems inspected

- **Catalogue:** 313 records in `frontend/src/data/catalogDeviceData.json`, 13 categories, 87 brands, with model numbers, specs, teardown notes, components and inline guides. This remains the single source of device records; no catalogue was duplicated.
- **Guide data today:** 34 records carry inline step guides and component rows. The remaining records are resolved through `buildCatalogRepairProfile` / `getMasterRepairProfile`, which generate model-specific service profiles, guides, fasteners, safety notes and calibration traps.
- **Backend schema:** Django models already include `DeviceCategory`, `Manufacturer`, `Device`, `DeviceVariant`, `DeviceAlias`, `DeviceImage`, `DeviceAsset`, `DeviceComponent`, `RepairGuide`, `RepairStep`, `RepairTool`, `RepairPart`, `SafetyInstruction`, `RepairProgress`, `AssetSource`, `AssetLicense` and `AssetVerification`. There is no step-image annotation table and no documentation-status column yet.
- **Guide APIs:** `/api/repair-guides/` (summary + detail), `/api/devices/:id/repair_guides/`, `/api/progress/` and admin endpoints for creating guides and toggling publish. Guides relate to devices by foreign key; components, tools and safety records are separate tables.
- **Images:** model-specific files live under `frontend/public/devices/<deviceId>/` with a generated manifest. Licence, attribution and verification metadata live in the backend `DeviceImage` records; the frontend manifest does not carry those fields, so the documentation engine marks catalogue photos as reference imagery with licence unconfirmed rather than claiming verification.
- **External sources:** no iFixit API client or other repair-content integration exists in the repository. No external guide was imported, scraped or auto-published in this change.

## 10. Gaps and next actions

1. Add a documentation-status field (or review workflow table) and step-image/annotation tables to the backend before enabling editorial promotion from draft to verified.
2. Add model-specific step photography and licence records for the 300 guide devices without component photography; do not fill gaps with cross-model images.
3. Add iFixit or licensed-provider integration only with an explicit API agreement, attribution fields and a review queue. Nothing is imported automatically today.
4. Add per-step image annotation and prerequisite repairs once step-level assets exist.
