# FixMate Testing & Verification Guide

FixMate maintains test coverage across mathematical kinematics, physical dimensional hand-checks, Django REST APIs, and visual QA rendering.

---

## 1. Pure Model Kinematic Test Suite

Tests dimensional bounds, active area diagonals, orthographic camera scale, Z-stackup audit, DAG order, material roughness constraints, and bending stress deflection.

**Execution:**
```powershell
npm test
```

**Verification Results:**
- 10 passing unit tests (0 failures).
- Execution duration: $<15\text{ ms}$.

---

## 2. Django REST API Test Suite

Tests categories, manufacturers, devices, universal search, 3D synchronization in repair steps, AI diagnostic retrieval, component relationships, and user repair progress recording.

**Execution:**
```powershell
python backend/manage.py test api
```

**Verification Results:**
- 11 passing integration tests (0 failures).
- Execution duration: $<600\text{ ms}$.

---

## 3. Frontend Production Build & TypeScript Verification

Verifies React 19, TypeScript strict type safety, Tailwind CSS compilation, and Vite production bundle optimization.

**Execution:**
```powershell
cd frontend
npm run build
```

**Verification Results:**
- TypeScript (`tsc`) compile with zero errors.
- Vite production bundle generated in `frontend/dist/`.

---

## 4. Visual QA Key-Moment Stills

Uses headless Chrome (Puppeteer) to capture 20 deterministically scripted stills at 1920×1080 across all major explosion stages and camera presets, generating an HTML contact sheet and Open Graph social preview card.

**Execution:**
```powershell
npm run stills
```

Output directory: `docs/qa-stills/contact-sheet.html` and `docs/og-preview.png`.
