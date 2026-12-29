# 06 — Asset & Licensing Inventory

**Scope:** every image row in `DeviceImage`, every local file under `frontend/public/devices/`, and the two frontend image systems (`deviceMedia.ts`, `DEVICE_HERO_PHOTOS`).
**Policy of record:** `ASSET_LICENSE_POLICY.md`.

---

## 1. Headline result

Of 158 `DeviceImage` rows:

| Category | Rows | Verdict |
|---|---|---|
| Local file exists on disk | **135** | **REVIEW** — provenance unverified per file |
| Remote `images.unsplash.com` URL | **23** | **REPLACE** — stock photography, mislabelled provenance |
| Verified, correctly attributed device photography | **0** | **none established by this audit** |

The 135 local files all resolve (no broken paths), but their filenames and the DB `source`/`license` values are not sufficient evidence that each depicts the stated device and component. They need per-file review before public presentation.

## 2. The 23 remote rows — confirmed stock

Every remote row is an Unsplash URL, yet the `license`/`source` fields claim manufacturer or regulatory provenance. Examples (verbatim from the database):

| Device | Type | Licence recorded | Reality |
|---|---|---|---|
| `samsung-galaxy-m31s` | hero | "Manufacturer Documentation / Fair Use" | Unsplash stock |
| `apple-iphone-16-pro` | battery | **"Public Regulatory Record"** | Unsplash stock |
| `framework-laptop-16` | hero | "CC BY 4.0 Open Source Hardware" | Unsplash stock |
| `nokia-g22` | hero | "Open Repair Documentation License / CC-BY-SA 4.0" | Unsplash stock |
| `gopro-hero-12-black` | hero | "GoPro Press Asset" | Unsplash stock |
| `canon-eos-r6-mark-ii` | hero | "Editorial Product License" | Unsplash stock |
| `sony-playstation-5-slim` | hero | "Sony Press Asset" | Unsplash stock |
| `dyson-v15-detect` | hero | "Dyson Media Asset" | Unsplash stock |

This is a **false provenance** problem, not merely a licensing one: a stock photo is labelled as a manufacturer press asset or a regulatory filing.

Unsplash's own licence permits broad use, but it does not permit describing the image as a manufacturer asset, and it cannot make a stock photo depict a specific device.

## 3. Cross-device reuse

The same stock URL is used for unrelated devices, which directly violates the brief's "do not use a Galaxy S24 battery image for a Galaxy M31s" rule:

| Shared Unsplash photo | Devices |
|---|---|
| `photo-1580910051074…` | Samsung Galaxy M31s, Nokia G22 |
| `photo-1598327105666…` | Google Pixel 9 Pro, Xiaomi 14 Ultra |
| `photo-1606813907291…` | Valve Steam Deck OLED, ASUS ROG Ally |
| `photo-1588872657578…` | Framework Laptop 16, Dell XPS 15 9530 |
| `photo-1526170375885…` | GoPro HERO12, Canon EOS R6 II |
| `photo-1511707171634…` | OnePlus 12, Nothing Phone 2 |

## 4. Second image system in the frontend

Two additional manifests bypass the database entirely:

1. **`services/deviceMedia.ts`** — 15 devices, 134 unique local URLs (all exist on disk) **plus 135 Unsplash fallback URLs**. Fallbacks are used on image load error, so a missing local file silently becomes generic stock.
2. **`DEVICE_HERO_PHOTOS`** in `Viewport3D.tsx` — all 15 devices mapped to Unsplash hero URLs with captions asserting specific hardware ("Titanium Gray Flagship (Corning Gorilla Armor & Quad Camera)", "6,000 mAh Mega-Cell", etc.).

`ASSET_LICENSE_POLICY.md` explicitly forbids unlicensed hotlinks; both manifests hotlink Unsplash.

## 5. iFixit

- One file exists: `frontend/public/devices/apple-iphone-16-pro/ifixit_exploded_internal_layout.png`.
- It is **not referenced** by any source file, DB row or manifest (verified by search) — it is inert at runtime, but it is still in the public asset tree and would be served if requested.
- iFixit licensing (CC BY-NC-SA 3.0) **prohibits commercial use**; attribution does not cure that ([iFixit Content Licensing](https://www.ifixit.com/Info/Licensing)).
- iFixit appears in text only: a landing footer credit ("Inspired by iFixit knowledge architecture"), a Nokia G22 seed source string, and an `AssetSource` row for "iFixit Open Repair Data".

**Recommendation:** do not present the iFixit-named file publicly; keep the textual "inspired by" credit only if the owner wants it.

## 6. Local file naming risks

The iPhone 16 Pro folder contains files whose names indicate they are **renders, vectors or diagrams**, not photographs:

- `desert_titanium_exterior_render.png`
- `desert_titanium_vector_blueprint.svg`
- `external`/`exact_*` images, `user_exact_*` crops

Presenting a render as a photograph would violate the brief even though the file is project-owned. Any image used in the photographic slots needs a type flag (PHOTO / RENDER / DIAGRAM) before display.

## 7. Per-device coverage

From the matrix (local images only, DB rows):

- Galaxy M31s: 9 files (`hero, front, rear, side, display, battery, motherboard, camera, teardown`).
- iPhone 16 Pro: ~70 assets, heavily skewed to the iPhone.
- 21 devices have **zero** images.
- `camera_module` and `internal_teardown` rows exist for 15–16 devices; other component slots are sparser.

## 8. Verdicts and required actions

| Action | Count | Meaning |
|---|---|---|
| REPLACE | 23 DB rows + 135 client fallbacks + 15 hero URLs | Confirmed stock; remove from device presentation |
| REVIEW | 135 local DB rows | Verify device identity, component identity, source, licence, attribution, and photo-vs-render |
| EXCLUDE | 1 (`ifixit_exploded_internal_layout.png`) | Non-commercial licence |
| USE | 0 | Nothing is cleared for a "verified photograph" badge today |

## 9. Compliance rule for the redesign

Until a row is reviewed, the UI must show the **"photograph unavailable / unverified"** state defined in D-8. A designed empty state is compliant; a stock photo labelled as a manufacturer asset is not.
