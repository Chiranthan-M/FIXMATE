# FixMate Redesign — Phase 1 Audit Plan & Preservation Checklist

**Document status:** Draft for review — no code has been changed.
**Scope:** Phase 1 (PROJECT AUDIT) of the premium redesign brief.
**Repository:** `fixmate/` (React 19 + Vite frontend, Django REST backend, `@fixmate/model` kinematics).
**Rule of this phase:** read, record, and sign off. No edits, no new dependencies, no migrations.

---

## 1. Purpose

The redesign brief forbids replacing the application, backend, database, catalogue, device models or AI systems. That is only enforceable if there is a recorded baseline of what exists *before* work starts. This document defines:

1. What the audit must inspect, file by file.
2. What evidence it must produce.
3. The preservation checklist that must be signed before Phase 2 begins.
4. The open decisions that must be settled before design tokens or landing-page work starts.

Phase 1 produces documents only. Its output is a set of audit files under `docs/audit/` plus a signed checklist.

---

## 2. Pre-audit findings already verified

These were established by reading the repository while drafting this plan. They are **not** the audit sign-off; they are the starting hypotheses the audit must confirm or correct.

| # | Finding | Evidence |
|---|---|---|
| 1 | Frontend is React 19.0 + TypeScript 5.7 + Vite 6 + Tailwind 3.4, with `three@0.170`, `gsap@3.15.1`, `motion@14.13`, `lucide-react@0.469`. | `frontend/package.json` |
| 2 | Backend is Django + DRF over SQLite, proxied by a zero-dependency `server.js` on port 3000; Vite dev serves 5173; Django serves 8000. | `package.json`, `ARCHITECTURE.md`, `README.md` |
| 3 | **GSAP is installed but currently unused** — zero references to `gsap` or `ScrollTrigger` anywhere in `frontend/src`. The scroll teardown is greenfield wiring, not a modification of an existing scroll system. | `code_search` over `frontend/src` |
| 4 | There is **no streaming AI endpoint** — no `StreamingHttpResponse`, `EventSource` or `text/event-stream` in the backend. AI responses are single POST responses. | `code_search` over `backend/api` |
| 5 | The hero is currently **hardcoded to one device**: `LandingPage.tsx` calls `getDeviceProfile('samsung-galaxy-m31s')` and renders it via `Viewport3D`. This is the exact single-device framing the brief prohibits. | `frontend/src/components/LandingPage.tsx` — `heroProfile` memo |
| 6 | A separate AI chat view already exists (`AIAssistantView.tsx`, 484 lines) with device picker, image attach, threads and messages — but threads and the opening conversation are **hardcoded demo content**, and it calls the *diagnosis* endpoint rather than a conversational one. | `frontend/src/components/AIAssistantView.tsx` |
| 7 | No robot face exists. The only robot motif is a Lucide `<Bot>` icon inside `UserDashboard.tsx` ("Robot Mascot Illustration"). | `frontend/src/components/UserDashboard.tsx:431` |
| 8 | **React Three Fiber and drei are not installed**, and the renderer is imperative (`renderer/scene.ts`, `phoneMeshes.ts`, `proceduralHardwareModel.ts`). Adding R3F would mean a second rendering paradigm alongside the existing one. | `frontend/package.json`, `frontend/src/renderer/` |
| 9 | Device data exists in **three layers**: TypeScript kinematic profiles (`packages/model`, 15 IDs in `DEVICE_PROFILE_MAP`), Django catalogue seeded via `management/commands/seed_catalog.py` + `seed_data.py` + `extended_seed_data.py`, and a legacy root `devices.js` catalogue. | `App.tsx:29-45`, `backend/api/`, `devices.js` |
| 10 | Provenance fields already exist on `DeviceImage` (`source`, `original_source_url`, `license`, `attribution`, `is_verified`) and `DeviceAsset` (`accuracy_level`, `source`, `license`). The teardown's image-provenance requirement can reuse this schema rather than adding one. | `backend/api/models.py` |
| 11 | Existing device photography is uneven: `frontend/public/devices/<device>/` holds 211 files total, with roughly 70 for iPhone 16 Pro and ~9 (`front.jpg`, `rear.jpg`, `side.jpg`, `hero.jpg`, `battery.jpg`, `camera.jpg`, `display.jpg`, `motherboard.jpg`, `teardown.jpg`) for several others. Coverage must be measured per device, not assumed. | `glob` over `frontend/public/devices` |
| 12 | Two SQLite files exist (`fixmate/db.sqlite3`, `fixmate/backend/db.sqlite3`). Which one the running app uses is **unknown** and must be resolved from settings before anything touches data. | directory listing |
| 13 | Prior audits already exist and should be extended, not duplicated: `docs/NEXT_PHASE_AUDIT.md`, `docs/KNOWN_LIMITATIONS.md`, `ASSET_LICENSE_POLICY.md`. | docs tree |
| 14 | Landing page already has nine `<section>` blocks and a working `Viewport3D` hero; the redesign is a re-composition of an existing 1,236-line component, not a blank page. | `LandingPage.tsx` |
| 15 | The iPhone 16 Pro asset folder contains a file named `ifixit_exploded_internal_layout.png` and other files labelled `render`. Licensing and authenticity of every catalogued image must be audited before any of it is promoted to the landing page. | `frontend/public/devices/apple-iphone-16-pro/` |

---

## 3. Audit workstreams

Ten workstreams, each with a question, the files to inspect, and the evidence artefact it must produce. Artefacts go in `docs/audit/` and are committed alongside the code later.

### A. Runtime & build baseline

**Question:** What exactly runs today, with which versions, and is it green?

Inspect: `package.json`, `frontend/package.json`, `backend/manage.py`, `backend/fixmate_core/settings.py`, `run.bat`/`start.bat`/`stop.bat`/`dev.bat`, `server.js`.

Commands (read-only):

```bash
cd fixmate
node --version && python --version
npm test
python backend/manage.py test api
npm run build
python backend/manage.py showmigrations api
git status && git log --oneline -5
```

Record: Node/Python versions, test pass counts, build warnings, migration head, git branch and cleanliness, startup port map.

Deliverable: `docs/audit/00-stack-baseline.md` including the exact commands and their output.

> If the working tree is dirty or untracked at audit time, recommend a baseline commit/tag *before* Phase 2 so any regression is diffable. Do not commit without the owner's go-ahead.

### B. Route, view and navigation map

**Question:** Which routes and views exist, which are reachable, and which deep links survive a reload?

Inspect: `frontend/src/utils/routing.ts`, `App.tsx`, `DashboardHeader.tsx` (`ActiveAppView` union), `ARCHITECTURE.md` §5.

Exercised routes to confirm: `/`, `/devices`, `/catalog`, `/search?q=`, `/devices/:deviceId`, `/devices/:deviceId/3d`, `/devices/:deviceId/components/:componentId`, `/devices/:deviceId/repair/:guideId`, `/devices/:deviceId/diagnose`, `/admin`, `/workbench`.

Views in the union: `landing`, `dashboard`, `3d-studio`, `device-catalog`, `repair-hub`, `parts-tools`, `diagnostics`, `ai-assistant`, `diagnosis`.

Record per route: renders / blank / throws; back-forward behaviour; whether the URL is rebuilt correctly after in-app navigation.

Deliverable: `docs/audit/01-route-map.md` — a table of route → view → status → notes.

### C. Data layer and schema inventory

**Question:** Which database is live, what is in it, and which relations do the redesign's read paths depend on?

Inspect: `backend/fixmate_core/settings.py` (`DATABASES`), `backend/api/models.py` (693 lines), `backend/api/migrations/`, `seed_catalog.py`, `seed_data.py`, `extended_seed_data.py`.

Record counts (adapt the shell one-liner to the confirmed settings module):

```bash
python backend/manage.py shell -c "from api.models import *; print('devices', Device.objects.count()); print('components', DeviceComponent.objects.count()); print('images', DeviceImage.objects.count()); print('guides', RepairGuide.objects.count()); print('tests', DiagnosticTest.objects.count())"
```

Deliverable: `docs/audit/02-data-inventory.md` — live DB path, table inventory, row counts, migration head, and the list of models the landing/teardown/chat work may read.

### D. Device catalogue matrix (governs hero + teardown eligibility)

**Question:** For every device in the catalogue, what can honestly be shown?

Produce one row per device with:

| Column | Source |
|---|---|
| Catalogue ID, brand, model, model number, category | `Device` |
| Kinematic profile present? | `kinematic_profile` FK / `DEVICE_PROFILE_MAP` |
| `asset_status_3d` | `Device` |
| `has_internal_teardown_3d`, `has_real_images`, `has_repair_guides` | `Device` |
| Separable components count + component keys | `DeviceComponent` (+ profile `components[]` for geometry) |
| Images by type (hero/front/rear/side/teardown/battery/motherboard/display/camera) | `DeviceImage` + files on disk |
| Guides count, first guide difficulty | `RepairGuide` |
| **Teardown-eligible (Y/N) and why** | derived |

**Eligibility rule proposed for review:** a device may drive the scroll teardown only if it has (a) a kinematic profile with ≥3 separable components carrying `stepRange`/`explodedPos`, and (b) at least one licensed hero image. Everything else appears in the catalogue with its photographs and an explicit availability status — never with a stand-in model.

Deliverable: `docs/audit/device-matrix.csv` + summary in `docs/audit/02-data-inventory.md`.

### E. 3D system map

**Question:** How does the existing scene work, and what is the least invasive way to drive it from scroll?

Inspect: `packages/model/src/*` (`DeviceProfile`, `evaluateFrame`, `stepRange`, DAG ordering), `frontend/src/renderer/scene.ts`, `phoneMeshes.ts`, `proceduralHardwareModel.ts`, `frontend/src/components/Viewport3D.tsx`, `ExplodedView.tsx`, `CameraControls.tsx`.

Record: who owns the WebGL canvas and its lifecycle; how `progress01` maps to component displacement; whether components separate along Z today; camera preset list; how component selection/highlight is expressed; whether the scene can be driven by an external scrubber without React re-render per frame.

Deliverable: `docs/audit/03-3d-system-map.md`, including two feasibility spikes:

- **S-1 Right-to-left composition.** Existing `explodedPos` values are predominantly +Z. Determine whether horizontal right-to-left separation should be achieved by a presentation-layer transform (group X offset per active index, profiles untouched) or by new per-profile positions (profiles edited → higher risk). Recommendation to test: presentation-layer transform, so `/3d` and repair-guide sync stay byte-identical.
- **S-2 Camera choreography.** Whether teardown camera moves can reuse existing presets with interpolation, or need a dedicated path.

### F. AI inventory

**Question:** What AI exists, what provider/model, what is stateless, and what can be added without a second backend?

Inspect: `backend/api/gemini_service.py` (664 lines), `backend/api/views.py` (`ai_device_diagnosis`, `ai_visual_hardware_inspection`, `ai_device_assistant`), `backend/api/urls.py`, `frontend/src/services/api.ts`, `AIDiagnosisModal.tsx`, `AIDiagnosisView.tsx`, `AIAssistantView.tsx`, `backend/.env.example`.

Record: env var names (`GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_COMPLEX_MODEL`), model IDs in use, image validation limits (10 MB, 1600 px, JPEG/PNG/WebP), timeout/retry behaviour, whether `ai_device_assistant` accepts conversation history or is single-shot, and where the API key is read (must stay server-side only).

Deliverable: `docs/audit/04-ai-inventory.md` with an endpoint → payload → behaviour table and an explicit list of what the chat redesign can reuse vs. must add.

### G. Repair content, parts and tools inventory

**Question:** Which devices have real guides, and what do guides need from the 3D layer?

Inspect: `backend/api/models.py` (`RepairGuide`, `RepairStep`, `RepairTool`, `RepairPart`, `SafetyInstruction`, `DeviceProblem`), `REPAIR_CONTENT_GUIDE.md`, `PartsAndToolsCatalogue.tsx`, `RepairGuideViewer.tsx`.

Record per device: guide count, step counts, `target_component_key` / `teardown_progress_sync` coverage, tool/part links, safety instruction coverage. Flag guides whose target components do not exist on the device.

Deliverable: `docs/audit/05-content-inventory.md`.

### H. Asset and licensing inventory

**Question:** Which images are genuine, correctly attributed, and legally usable?

Inspect: every `DeviceImage` row against the file on disk; `ASSET_LICENSE_POLICY.md` permitted-source list; `assets/reference/*/source-manifest.json`.

Rules to apply:

- iFixit content is CC BY-NC-SA 3.0 — **non-commercial**. It cannot be republished in a commercial product, and attribution does not cure that. Any catalogued image sourced from iFixit must be re-sourced or removed from public presentation.
- Manufacturer press material must be checked per manufacturer's terms.
- Renders, vector blueprints and synthesised images must not be presented as photographs.
- Every displayed image needs device-ID and component-ID correspondence. No cross-device substitution.

Deliverable: `docs/audit/06-asset-licensing.md` — one row per presented image: device, component, file, source, licence, attribution, verified Y/N, and a verdict (USE / REPLACE / EXCLUDE). Plus a list of component slots with **no** licensed image (these become the explicit "photograph unavailable" states).

### I. Design system and styling inventory

**Question:** What tokens exist, and how far does the current visual language reach?

Inspect: `frontend/tailwind.config.js`, `frontend/src/index.css`, `frontend/src/design-system/tokens/{colors,materials,index}.ts`, plus class-usage survey of `studio-*` tokens across `frontend/src`.

Record: current palette and typography, the `studio-*` token names in use, hard-coded colours that bypass tokens, and every component that would be touched by a palette change. This determines whether the new palette is a token remap or a wider sweep.

Deliverable: `docs/audit/07-design-system.md`.

### J. Status register: working / partial / mock / broken

**Question:** What can the redesign safely build on?

Classify every significant feature as **WORKING**, **PARTIAL**, **DEMO-ONLY**, **BROKEN** or **MISSING**, with a reproduction note. Pre-seed from `docs/KNOWN_LIMITATIONS.md` and `docs/NEXT_PHASE_AUDIT.md`, then verify each claim rather than trusting the documents.

Known candidates to verify: stress/bending demo (documented as simplified), diagnostic status rules, component granularity, `AIAssistantView` hardcoded threads, device coverage of the assistant's device dropdown (9 entries vs 15 kinematic profiles vs full catalogue).

Deliverable: `docs/audit/08-status-register.md`.

---

## 4. Preservation checklist

Every item must be demonstrated, not asserted. `Evidence` names the artefact or command that proves it. Sign-off happens after the audit, before Phase 2.

### Application shell and navigation

| ID | Must remain true | Evidence |
|---|---|---|
| P-01 | All nine `ActiveAppView` states remain reachable from the header | 01-route-map |
| P-02 | Documented routes resolve and survive reload/back/forward | 01-route-map |
| P-03 | Admin and Workbench modals still open | 01-route-map |
| P-04 | `run.bat` / `stop.bat` still start and stop services on 3000 + 8000 | 00-stack-baseline |
| P-05 | Deep links to component, guide and diagnose routes still work | 01-route-map |
| P-06 | Public landing remains reachable at `/` without auth | 01-route-map |

### Catalogue and data

| ID | Must remain true | Evidence |
|---|---|---|
| P-07 | All 10 device categories and their ordering unchanged | 02-data-inventory |
| P-08 | Manufacturer set unchanged | 02-data-inventory |
| P-09 | Zero device rows deleted; every pre-existing catalogue ID still resolves | device-matrix |
| P-10 | No device replaced, renamed or re-SKU'd to make the landing page easier | device-matrix diff |
| P-11 | `DeviceComponent.component_key` values unchanged (they appear in URLs and guides) | device-matrix |
| P-12 | `DeviceImage` provenance fields preserved; no licence field blanked | 06-asset-licensing |
| P-13 | `/api/search/?q=` behaviour unchanged for existing queries | 04/02 + API tests |
| P-14 | Migrations remain additive; no destructive schema edit | `showmigrations` + diff |

### 3D and device models

| ID | Must remain true | Evidence |
|---|---|---|
| P-15 | All 15 kinematic profiles still resolve through `DEVICE_PROFILE_MAP` | device-matrix |
| P-16 | `@fixmate/model` public contract (`getDeviceProfile`, `evaluateFrame`) unchanged | `npm test` 9/9 |
| P-17 | Existing component IDs and mesh keys unchanged in the scene | 03-3d-system-map |
| P-18 | `/devices/:id/3d` still supports camera presets, isolation and 2D fallback | route map + manual |
| P-19 | No second WebGL canvas or second Three.js renderer introduced | 03-3d-system-map |
| P-20 | Guide-to-scene sync (`teardown_progress_sync`, component highlight) unchanged | 05-content-inventory |

### AI

| ID | Must remain true | Evidence |
|---|---|---|
| P-21 | `/api/ai/diagnose/` request/response shape unchanged | 04-ai-inventory |
| P-22 | `/api/ai/visual-inspect/` unchanged | 04-ai-inventory |
| P-23 | `/api/ai/device-assistant/` remains available to existing callers | 04-ai-inventory |
| P-24 | `GEMINI_API_KEY` read server-side only; never shipped to the client | 04-ai-inventory |
| P-25 | Image validation limits and format rules unchanged | 04-ai-inventory |
| P-26 | Existing diagnosis UI flows still function end to end | status register |

### Repair content

| ID | Must remain true | Evidence |
|---|---|---|
| P-27 | All guides, steps, tools, parts and safety instructions preserved | 05-content-inventory |
| P-28 | Parts & tools catalogue and its device compatibility links unchanged | 05-content-inventory |
| P-29 | Repair progress / bookmarks / history endpoints untouched | 04 + tests |

### Users and access

| ID | Must remain true | Evidence |
|---|---|---|
| P-30 | Whatever authentication exists today is identified and left functional | 00/08 |
| P-31 | No user data deleted or migrated destructively | 02-data-inventory |

### Build and performance

| ID | Must remain true | Evidence |
|---|---|---|
| P-32 | `npm test` (9 hand checks) and Django API tests pass | 00-stack-baseline |
| P-33 | `npm run build` (tsc + vite) is clean | 00-stack-baseline |
| P-34 | Landing-page JS payload baseline recorded; later phases capped against it | 00-stack-baseline |
| P-35 | Only the selected device's model loads on the landing route | 03-3d-system-map |

---

## 5. Decisions required before Phase 2

These are not audit questions — they are choices the audit will make unavoidable, and each one changes the shape of the implementation. Record the decisions, with rationale, in `docs/audit/09-decisions.md`.

| ID | Decision | Recommendation |
|---|---|---|
| D-1 | How the landing hero picks its featured device | Derive from the matrix: first device with a licensed hero image **and** a teardown-eligible profile, chosen from data — never hardcoded. Keep a `featuredDevice` selector that can rotate through eligible devices, with the full catalogue always one click away. |
| D-2 | Teardown animation source: existing global `progress01` scalar vs. a new per-component timeline | Drive the existing scalar with a single GSAP timeline; derive the active component from each component's `stepRange` window. Avoids touching kinematics and keeps `/3d` identical. |
| D-3 | How to achieve right-to-left separation | Presentation-layer group transform (per-index X offset) so profile `explodedPos` data stays untouched; validate in spike S-1. |
| D-4 | Chat streaming | No streaming exists. Preferred: one additive SSE route reusing `gemini_service`, with the existing POST kept intact. If the provider path cannot stream cheaply, ship non-streaming plus an honest "thinking" state — do not fake token streaming. |
| D-5 | Chat history persistence and the demo seed data | Remove hardcoded threads/messages from the shipped chat; keep session state client-side unless a backend model is explicitly approved. The brief forbids fake data presented as real. |
| D-6 | R3F / drei / shadcn / 21st.dev adoption | Do not add R3F or drei: the scene is imperative and already works. Reuse Lucide + existing Motion. shadcn primitives are optional and only where behaviour already needs a dialog/menu. |
| D-7 | Robot face technology | SVG + CSS + Motion, governed by an explicit state machine (`idle, listening, thinking, happy, confused, sorry, excited, speaking, error, sleeping`) driven by real chat state; reduced-motion honoured. No canvas, no second 3D context. |
| D-8 | Image policy where no licensed photo exists | Show a designed "photograph unavailable — verified specification only" state. Never substitute a different device's photo or a render presented as photography. |
| D-9 | Landing page composition strategy | Keep `LandingPage.tsx` as the orchestrator and extract new sections into `components/landing/*`; do not rewrite the file's routing/navigation contract. |

---

## 6. Phase 1 deliverables

```
docs/audit/
  00-stack-baseline.md      versions, commands, test/build results, ports
  01-route-map.md           every route and view, with status
  02-data-inventory.md      live DB, models, row counts, migration head
  device-matrix.csv         one row per device; teardown eligibility
  03-3d-system-map.md       scene ownership, progress01 pipeline, spikes S-1/S-2
  04-ai-inventory.md        endpoints, models, limits, reuse plan
  05-content-inventory.md   guides, steps, tools, parts, sync coverage
  06-asset-licensing.md     per-image provenance and verdict; missing slots
  07-design-system.md       tokens, palette reach, hard-coded colours
  08-status-register.md     WORKING / PARTIAL / DEMO-ONLY / BROKEN / MISSING
  09-decisions.md           D-1 … D-9 with rationale
  10-preservation-signoff.md  the checklist above, each item with evidence
```

---

## 7. Exit criteria for Phase 1

Phase 1 is complete when all of the following are true:

- [ ] The 35 preservation items each have evidence attached, or a written, owner-approved exception.
- [ ] Every device in the catalogue is classified teardown-eligible or not, with a reason.
- [ ] Every image intended for public presentation has a licence verdict (USE / REPLACE / EXCLUDE).
- [ ] The live database file, migration head and device/guide counts are recorded.
- [ ] `npm test`, Django API tests and `npm run build` have been run and their results recorded.
- [ ] Decisions D-1 … D-9 are answered.
- [ ] A baseline commit or tag exists, so Phase 2 changes are diffable.

Until that gate is passed, no design tokens, no landing-page rewrite and no scroll work begins.

---

## 8. Out of scope for Phase 1

- Any visual change, dependency addition or file rewrite.
- Any migration, seed change or data edit.
- Any claim that a photograph, 3D model, repair procedure or AI response "works" without a recorded test.
