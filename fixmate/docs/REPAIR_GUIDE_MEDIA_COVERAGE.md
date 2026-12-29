# Repair Guide Media Coverage

**Audited:** 2026-12-01  
**Scope:** every guide shown by the repair hub: 34 published database guides plus the 12 master-database model profiles (43 unique devices).

## What changed

- Repair-guide galleries and component thumbnails now reject files that are byte-identical to photos used by an unrelated model. The exclusion comes from a generated manifest, `frontend/src/data/crossModelStockPhotos.ts`, produced by `npm run images:stock`; it currently covers 17 device folders and 92 shared files. Regenerate it whenever photography is added or removed.
- Whole-device hero/front/rear/side photographs are no longer offered as a component's reference image. When no model-specific component photo exists, the UI shows its explicit “reference imagery unavailable” state instead of borrowing another model's photo.
- Existing model-specific photography is still used. The iPhone 16 Pro guide continues to use its battery, logic-board, camera and display photos from the model's 78 unique non-hero images.

## Coverage result

| Coverage | Guides | Devices |
|---|---:|---|
| Model-specific component photography | 1 | iPhone 16 Pro |
| Model-specific device angles only (no component photos) | 9 | Galaxy S24 Ultra, PlayStation 5 Slim, Steam Deck OLED, iPad Pro 13-inch (M4), MacBook Air 13-inch (M3), Pixel 9 Pro, OnePlus 12, Apple Watch Ultra 2, Dyson V15 Detect |
| Single hero photo only | 33 | see below |

> The nine “device angles only” devices have a real front/rear/side photo of the correct model, but no model-specific component photography. They are not counted as covered.

## Guides that still show only the single hero photo

- Swift Go 14
- iMac 24-inch (M3)
- Vision Pro
- ROG Ally (Z1 Extreme)
- ROG Phone 8 Pro
- QuietComfort Ultra Headphones
- Canon EOS R6 Mark II
- XPS 15 (9530)
- DJI Air 3S
- DJI Mini 4 Pro
- Pixel Watch 2
- Spectre x360 14
- ThinkPad X1 Carbon Gen 12
- Meta Quest 3
- Surface Pro 10
- Xbox Series X
- Motorola Edge 50 Ultra
- Nikon Z8
- Nintendo Switch OLED
- Nokia G22 QuickFix
- Nothing Phone (2)
- OPPO Find X7 Ultra
- POCO F6 Pro
- Realme GT 5 Pro
- Redmi Note 13 Pro+
- Galaxy Buds 2 Pro
- Galaxy M31s
- Galaxy Tab S9 Ultra
- Galaxy Watch 6 Classic (47mm)
- Sony Xperia 1 VI
- Vivo X100 Pro
- Xiaomi 14 Ultra
- Framework Laptop 16

## Devices that cannot be covered without new assets

**42 of the 43 guide devices** lack model-specific component photography. Every device above, plus the nine “device angles only” devices, needs new model-specific component assets. Only the iPhone 16 Pro is covered today.

The iPhone 15 folder contains 23 unique model-specific photos, but the current catalogue publishes no iPhone 15 repair guide, so it is not counted as guide coverage.

No cross-model or stock component photo was added to fill a gap.
