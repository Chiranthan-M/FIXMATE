# FixMate Next Phase Implementation Plan
**Component-Level Hardware Intelligence, Failure Detection & Interactive Repair System**

---

## 1. Roadmap & Implementation Phases

```mermaid
flowchart TD
    P1["Phase 1: Repository Audit & Planning"] --> P2["Phase 2: Component Data Foundation & Django Models"]
    P2 --> P3["Phase 3: 3D Component Inspection & Shader Highlights"]
    P3 --> P4["Phase 4: Evidence-Based Diagnostic Engine"]
    P4 --> P5["Phase 5: Grounded AI Diagnosis & RAG Safety"]
    P5 --> P6["Phase 6: Component-Level Diagnosis Workspace UI"]
    P6 --> P7["Phase 7: End-to-End Component ID Synchronization"]
    P7 --> P8["Phase 8: Admin & Technician Workbench Upgrade"]
    P8 --> P9["Phase 9: Comprehensive Test Suite & Visual QA"]
    P9 --> P10["Phase 10: Sourced Documentation Suite & Delivery"]
```

---

## 2. Phase-by-Phase Deliverables

### Phase 1 — Audit & Protection (Completed)
- **Files:** `docs/NEXT_PHASE_AUDIT.md`, `docs/NEXT_PHASE_IMPLEMENTATION_PLAN.md`.
- **Target:** Verify baseline tests (kinematics 9/9 pass, Django 5/5 pass, Vite production build clean).

### Phase 2 — Component Data Foundation & Django Schema
- **Files:** 
  - `docs/COMPONENT_DATA_STANDARD.md`
  - `backend/api/models.py`
  - `backend/api/serializers.py`
  - `backend/api/seed_data.py`
- **Actions:**
  - Add `DiagnosticTest` model (test key, subsystem, title, tools required, procedure, expected result, failure indication, safety hazards, is_technician_only).
  - Add `DiagnosisSession` & `DiagnosticEvidence` models with the strict 5-status enum (`CONFIRMED_FAILED`, `SUSPECTED`, `HEALTHY_PASSED`, `NOT_TESTED`, `INCONCLUSIVE`).
  - Add `RepairCase` model (case reference, technician ID, customer issue, test results, replaced parts, QA status).
  - Expand `DeviceComponent` subsystem options and add accuracy levels (`VERIFIED_EXACT`, `VERIFIED_APPROXIMATION`, `PARTIAL_HARDWARE`, `2D_ONLY`, `ASSET_PENDING`, `UNAVAILABLE`) and physical confidence levels (`EXACT`, `MEASURED`, `DERIVED`, `ESTIMATED`, `UNKNOWN`).
  - Populate full 7-subsystem component manifests for iPhone 16 Pro (A3297) and diagnostic tests for Battery, Charging, Display, Camera, Audio, Power.
  - Run database migrations (`makemigrations`, `migrate`, `seed_catalog`).

### Phase 3 — 3D Component Inspection & Status Overlays
- **Files:**
  - `frontend/src/renderer/phoneMeshes.ts`
  - `frontend/src/renderer/scene.ts`
  - `frontend/src/components/Viewport3D.tsx`
  - `docs/COMPONENT_3D_SYNCHRONIZATION.md`
- **Actions:**
  - Support diagnostic status coloring and pulsing overlays on meshes (`CONFIRMED_FAILED` = Crimson Red `#ef4444`, `SUSPECTED` = Amber Gold `#f59e0b`, `HEALTHY_PASSED` = Emerald Green `#10b981`, `SELECTED` = User Accent `#3b82f6`).
  - Implement component isolation mode (dim non-target meshes or set opacity to 0.15).
  - Camera focus targeting specific component world anchor coordinates.

### Phase 4 — Evidence-Based Diagnostic Engine
- **Files:**
  - `backend/api/views.py`
  - `backend/api/urls.py`
  - `docs/DIAGNOSTIC_ENGINE.md`
  - `docs/DIAGNOSTIC_STATUS_RULES.md`
- **Actions:**
  - Implement `/api/devices/{id}/diagnostic-tests/` endpoint.
  - Implement `/api/diagnoses/evaluate/` endpoint:
    - Strictly prevents `CONFIRMED_FAILED` unless a documented diagnostic test has failed.
    - If symptoms match without test evidence $\rightarrow$ `SUSPECTED`.
    - If diagnostic test passes $\rightarrow$ `HEALTHY_PASSED`.
    - If contradictory evidence $\rightarrow$ `INCONCLUSIVE`.
    - Default $\rightarrow$ `NOT_TESTED`.
  - Add safety hazard evaluation blocking unsafe instructions for novices.

### Phase 5 — AI Diagnosis API Grounding
- **Files:**
  - `backend/api/views.py` (update `/api/ai/diagnose/`)
- **Actions:**
  - Inject real component manifest and test results into AI context.
  - Reject hallucinated IC designations or unverified dimensional coordinates.
  - Explicitly document confidence tiers and link directly to repair guides.

### Phase 6 — Component-Level Diagnosis Workspace UI
- **Files:**
  - `frontend/src/components/DiagnosticWorkspace.tsx`
  - `frontend/src/components/DashboardHeader.tsx`
  - `frontend/src/App.tsx`
- **Actions:**
  - Build responsive 3-column diagnostic dashboard:
    - **Left Panel:** Device variant, problem taxonomy, symptom checklist, interactive test execution runner with measurement inputs.
    - **Center Panel:** 3D inspection viewport with exploded slider, camera focus, component isolation, and live status coloring.
    - **Right Panel:** Component inspector detailing functions, dimensional confidence, test outcomes, safety alerts, and direct repair guide launcher.
    - **Bottom Results:** Evidence table ranking candidates with status badges, rationale, and next steps.
  - Add top-level navigation tab "Diagnostics" in header.

### Phase 7 — Repair Guide & Component ID Synchronization
- **Files:**
  - `frontend/src/components/RepairGuideViewer.tsx`
  - `frontend/src/components/DeviceRepairHub.tsx`
- **Actions:**
  - Connect step selection in repair guides to highlight the exact component ID in 3D viewer.
  - Seamless jump from Diagnostic Workspace directly into step 1 of the repair procedure.

### Phase 8 — Admin & Technician Workbench Upgrade
- **Files:**
  - `frontend/src/components/AdminControlCenter.tsx`
  - `frontend/src/components/UserRepairHistoryModal.tsx`
- **Actions:**
  - Admin: view/edit diagnostic tests, component manifests, audit logs.
  - Technician Workbench: create new `RepairCase`, record live test results, log part serial numbers, track warranty sign-off.

### Phase 9 — Comprehensive Testing & Visual QA
- **Files:**
  - `backend/api/tests.py`
  - `scripts/capture-key-moments.js`
- **Actions:**
  - Run kinematic test suite.
  - Run backend unit tests covering all 5 diagnostic statuses and API endpoints.
  - Run frontend build.
  - Execute Puppeteer automated visual QA to capture high-resolution stills in `docs/qa-stills/`.

### Phase 10 — Sourced Documentation Suite & Delivery
- **Files:**
  - `docs/COMPONENT_DATA_STANDARD.md`
  - `docs/DIAGNOSTIC_ENGINE.md`
  - `docs/DIAGNOSTIC_STATUS_RULES.md`
  - `docs/DEVICE_VARIANT_STANDARD.md`
  - `docs/COMPONENT_3D_SYNCHRONIZATION.md`
  - `docs/DIAGNOSTIC_API.md`
  - `docs/TEST_RESULTS.md`
  - `docs/KNOWN_LIMITATIONS.md`
- **Actions:**
  - Complete all documentation reflecting exact codebase state and deliver final master report.
