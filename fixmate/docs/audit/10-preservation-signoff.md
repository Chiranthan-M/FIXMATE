# 10 — Preservation Sign-off

Every item is marked **PASS**, **PARTIAL** or **NOT VERIFIED** with the evidence that supports it. Nothing here is inferred from the redesign brief; it reflects the repository as audited on 2026-11-14.

**Overall gate: NOT PASSED.** Both structural blockers are now resolved (baseline `a7ebe5f`, hermetic 22-test API suite). Remaining: four runtime-unverified items, six partial items, and ten decisions awaiting owner approval.

---

## Application shell and navigation

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| P-01 | Nine `ActiveAppView` states reachable | **PASS (static)** | `DashboardHeader.tsx` union + `App.tsx` switch |
| P-02 | Documented routes resolve; reload/back/forward | **PASS (static)** | `routing.ts` parse + `popstate` handler; runtime not exercised |
| P-03 | Admin and Workbench modals open | **PASS (static)** | `?admin`, `?workbench`, `/admin`, `/workbench` |
| P-04 | `run.bat` / `stop.bat` start/stop 3000+8000 | **NOT VERIFIED** | services were not started during audit |
| P-05 | Deep links to component/guide/diagnose routes | **PASS (static)** | component/guide/device regexes |
| P-06 | Landing reachable at `/` without auth | **PASS (static)** | `view: 'landing'`; permissions `AllowAny` |

## Catalogue and data

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| P-07 | 10 categories, ordering unchanged | **PASS** | `catalogue.json`: 10 rows, orders 1–10 |
| P-08 | Manufacturer set unchanged | **PASS** | 28 rows |
| P-09 | No device deleted; all IDs resolve | **PASS (snapshot)** | 42 IDs captured in `device-matrix.csv` |
| P-10 | No device renamed/re-SKU'd for the landing page | **PASS** | snapshot only; no edits made |
| P-11 | `component_key` values unchanged | **PASS (snapshot)** | 214 rows recorded |
| P-12 | `DeviceImage` provenance fields preserved | **PARTIAL** | fields exist, but 23 rows carry false licence/source values |
| P-13 | `/api/search/?q=` behaviour unchanged | **PASS** | `test_universal_search_api` passes |
| P-14 | Migrations additive; no destructive edit | **PASS** | 4 migrations applied, none altered |

## 3D and device models

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| P-15 | 15 profiles resolve via `DEVICE_PROFILE_MAP` | **PASS** | 15 IDs mapped; 28 registry keys incl. aliases |
| P-16 | `getDeviceProfile` / `evaluateFrame` contract | **PASS** | 10/10 model tests |
| P-17 | Component IDs and mesh keys unchanged | **PARTIAL** | profile keys captured; mesh-key cross-check not performed |
| P-18 | 3D studio presets/isolation/2D fallback | **NOT VERIFIED** | code present; no runtime |
| P-19 | No second renderer introduced | **PASS (baseline)** | one `WebGLRenderer`; two mount sites (`Viewport3D`, `DiagnosticWorkspace`) |
| P-20 | Guide→scene sync unchanged | **PARTIAL** | 121/122 steps carry sync; runtime not exercised |

## AI

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| P-21 | `/api/ai/diagnose/` contract unchanged | **PASS** | exercised via test client; response assertions pass |
| P-22 | `/api/ai/visual-inspect/` unchanged | **PASS** | `test_ai_visual_hardware_inspection` passes |
| P-23 | `/api/ai/device-assistant/` available | **PASS (static)** | route + handler present |
| P-24 | Key server-side only | **PASS** | no `GEMINI_API_KEY` in `frontend/src`; dotenv reads backend env |
| P-25 | Image limits/format rules unchanged | **PASS** | 10 MB / 1600 px / JPEG-PNG-WebP constants |
| P-26 | Diagnosis UI end-to-end | **NOT VERIFIED** | provider 503; fallback path not exercised in browser |

## Repair content

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| P-27 | Guides/steps/tools/safety preserved | **PASS** | 30 guides, 122 steps, 10 tools, 5 safety rows |
| P-28 | Parts & tools catalogue compatibility | **PARTIAL** | `RepairPart` = 0; UI is a hardcoded 6-part list |
| P-29 | Progress/bookmarks/history endpoints | **PARTIAL** | repair-case lifecycle exercised by test; progress/bookmarks untested |

## Users and access

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| P-30 | Existing authentication identified and functional | **PARTIAL** | Django auth + `DevAuthBackend` configured; no product login route; untested |
| P-31 | No user data deleted/migrated destructively | **PASS** | audit was read-only |

## Build and performance

| ID | Item | Verdict | Evidence |
|---|---|---|---|
| P-32 | Model + Django tests pass | **PASS** | model 10/10; Django 22/22 in 1.39 s (hermetic) |
| P-33 | `npm run build` clean | **PASS** | exit 0, 14.9 s |
| P-34 | Landing payload baseline recorded | **PASS** | 2,097.25 kB JS / 530.38 kB gzip; 64.17 kB CSS |
| P-35 | Only the selected device model loads | **NOT VERIFIED** | landing mounts `Viewport3D` for M31s; no runtime measurement |

---

## Tally

| Verdict | Count |
|---|---|
| PASS | 25 |
| PARTIAL | 6 |
| NOT VERIFIED | 4 |
| FAIL | 0 |

Remaining NOT VERIFIED: P-04 (services not started), P-18 (3D UI), P-26 (diagnosis UI), P-35 (model load isolation).

## Phase 1 exit criteria

| Criterion | Status |
|---|---|
| All 35 items evidenced or exception approved | **No** — 4 unverified, 6 partial |
| Every device classified teardown-eligible | **Yes** — 42 rows, 3 eligible |
| Every public image has a verdict | **Yes** — 23 REPLACE, 135 REVIEW, 1 EXCLUDE, 0 USE |
| Live DB, migration head and counts recorded | **Yes** |
| `npm test`, Django tests, build recorded | **Yes** — 10/10, 22/22, build pass |
| Decisions D-1…D-10 answered | **Proposed**, awaiting owner |
| Baseline commit or tag exists | **Yes** — `a7ebe5f` |

## Required before Phase 2 starts

1. ~~**D-10:** baseline snapshot~~ — **done** (`a7ebe5f` + external DB copy).
2. ~~**Django tests:** hermetic provider isolation~~ — **done** (22/22 in 1.39 s).
3. **D-1…D-9:** owner approval, especially the hero rule and chat backend.
4. **Image policy:** accept D-8 (no stock, explicit unavailable states) before any landing hero work.
5. **Runtime baseline:** with authorisation, start the app once and capture the nine views so P-04, P-18, P-26, P-35 can be closed.
