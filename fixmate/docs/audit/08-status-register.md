# 08 — Status Register

Classification: **WORKING** · **PARTIAL** · **DEMO-ONLY** · **BROKEN** · **MISSING**.
"Working" here means verified by a command or by reading the implementation, not by clicking through the UI.

---

## 1. WORKING

| Feature | Evidence |
|---|---|
| Kinematic model suite | `npm test` → 10/10, exit 0 |
| TypeScript build | `tsc && vite build` → exit 0 |
| Migrations | 4 applied |
| Catalogue API data | 42 devices, 28 manufacturers, 10 categories present |
| Search parser/endpoint | `/api/search/` view exists and is indexed; runtime not exercised |
| Route parsing + history sync | `routing.ts` parses 15 URL shapes; `App.tsx` handles `popstate` |
| Three.js studio scene | `FixMateStudioScene`, 8 camera presets, single renderer class |
| 2D fallback | `Viewport2DFallback.tsx` exists |
| Guide→3D sync data | 121/122 steps carry `teardown_progress_sync` |
| Image validation | Pillow verify, 10 MB / 1600 px, EXIF strip, 3 formats |
| Gemini diagnosis + deterministic fallback | provider path plus fallback implemented |
| API key isolation | no `GEMINI_API_KEY` reference in `frontend/src` |

## 2. PARTIAL

| Feature | Gap |
|---|---|
| Device catalogue | 42 devices, but 12 have no components, 12 no guide, 21 no image |
| Photography | 135 local files exist; provenance unverified; 23 are stock |
| Repair guides | 30 guides/122 steps, but 27 lack tools, 30 lack parts, 27 lack safety |
| Tools | 10 rows, used by 3 guides |
| Diagnostic tests | 10 rows; device coverage not audited |
| AI diagnosis | provider returned 503 during audit; fallback is the only verified path today |
| AI chat UI | header/threads/messages/attach exist, but content is seeded |
| 3D workspace | works in code; no runtime verification this audit |
| Authentication | Django auth + `DevAuthBackend` configured; no product login route; REST allows any |
| Django API tests | suite does not complete (live provider dependency) |

## 3. DEMO-ONLY (must not be presented as real)

| Item | Location | Why |
|---|---|---|
| Chat history + opening conversation | `AIAssistantView.tsx` (3 threads, 2 messages) | fabricated user history |
| Workbench repair cases | `UserRepairHistoryModal.tsx:59` "Seed default workbench mock cases" | mock cases shown as the user's |
| Parts catalogue (6 parts, prices, OEM numbers, "certified" badges, Unsplash photos) | `PartsAndToolsCatalogue.tsx` | hardcoded, not from DB; `RepairPart` = 0 |
| Draftly teardown stages ("P2 fasteners", "MagSafe coil", "Titanium chassis", mm figures) | `draftlyScrubber.ts` | iPhone copy applied to every device |
| Visual inspection confidences (89 %, 94 %, …) | `views.py:745-864` | keyword lookup, not image analysis |
| Device hero photos (Unsplash) | `DEVICE_HERO_PHOTOS`, `deviceMedia.ts` | stock images captioned as specific hardware |
| Universal 3D model for unknown IDs | `getDeviceProfile()` → `createUniversalProfile()` | presents a synthesised device as the real one |
| 3D availability flags | `Device.has_internal_teardown_3d` / `asset_status_3d` | 27 devices with no profile are flagged as having internal 3D; 17 are marked `VERIFIED_EXACT` |
| 23 `DeviceImage` rows | `extended_seed_data.py` / DB | stock URLs labelled as manufacturer/regulatory assets |

## 4. BROKEN

| Item | Evidence | Impact |
|---|---|---|
| Step targets missing from component table | `iphone-16-pro-battery-replacement` → `battery-connector`, `p2-screws` | component panel cannot resolve those steps |
| Two palette definitions disagree | `tokens/colors.ts` vs `tailwind.config.js` | colours drift between TS and CSS |
| Django API test suite | hangs >9 min on live Gemini 503 | no regression gate |
| No 404 route | unknown path silently renders landing + M31s | misleading navigation |
| Duplicate M31s defaults | routing + landing + chat | every entry point favours one device |

## 5. MISSING

| Item | Needed by |
|---|---|
| Scroll-driven teardown wiring | brief §4; GSAP installed but unused |
| Horizontal right-to-left presentation | brief §4 (existing separation is Z-dominant) |
| ScrollTrigger cleanup/reduced-motion path | brief §4, §13 |
| Streaming AI responses | brief §10 (no SSE anywhere) |
| Multi-turn conversation context | brief §9/§10 (assistant endpoint is stateless) |
| Real conversational backend | chat currently reuses a diagnosis formatter |
| Robot face + expression state machine | brief §9.1–9.3 (only a Lucide `<Bot>` icon exists) |
| Chat persistence | brief §9 (history control) |
| Request timeout / cancellation | brief §10 |
| Client-side image compression | brief §10 |
| `DeviceAsset` records | 3D asset registry empty |
| Device-specific parts data | parts section |
| Verified photography for 21 devices | catalogue/hero |
| Landing sections for audiences/FAQ/etc. | brief §7 (not present today) |

## 6. Honest capability statement

FixMate today is a **working 3D teardown studio and catalogue** with a **thin, partly demo repair layer** and an **AI diagnosis endpoint whose conversational and visual claims are ahead of its implementation**.

The redesign may present the studio, the catalogue and the 30 real guides. It may not present the seeded chat history, the stock "device photos", the parts prices or the visual-inspection confidences as verified facts.
