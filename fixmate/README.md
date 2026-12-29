# FixMate — Universal Device Repair Intelligence & 3D Teardown Lab

A world-class universal device repair platform inspired by the open knowledge architecture of iFixit and the cinematic hardware presentation of StringTune. FixMate combines a global expandable device catalogue, verified product photography, real-time 3D hardware teardowns, context-aware AI diagnosis, and synchronized step-by-step repair guides.

![FixMate Studio Teardown Lab Preview](docs/og-preview.png)

---

## 1. Quick Start & Execution Commands

### Prerequisites
- **Node.js**: v20+ (Node v26.13.0 verified)
- **Python**: v3.11+ (Python 3.12 verified)

### 1. One-Click Launch (Windows Batch Script)
Simply double-click **`run.bat`** (or `start.bat`) in the project root, or execute:
```cmd
run.bat
```
This automatically:
1. Detects Python 3.11+ and Node.js.
2. Clears any zombie port allocations.
3. Verifies and builds the frontend production bundle if needed.
4. Applies Django migrations to the SQLite database.
5. Launches the **Django REST Framework API** on port `8000` in a dedicated console window.
6. Launches the **Node.js Production Server & Reverse Proxy** on port `3000`.
7. Automatically opens your default web browser to **`http://localhost:3000`**.

To stop all services cleanly, run **`stop.bat`**.

---

### 2. Manual Terminal Launch
```bash
# 1. Start Django API Backend (port 8000)
python backend/manage.py runserver 127.0.0.1:8000

# 2. In a separate terminal, start the Production Server & Reverse Proxy (port 3000)
npm start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 2. Core Platform Capabilities

### A. Global Multi-Category Device Catalogue
- Multi-category support: **Smartphones**, **Tablets**, **Laptops**, **Desktops**, **Gaming Hardware**, **Wearables**, **Audio**, **Cameras**, **Electronics**, and **Appliances**.
- Covers major manufacturers: Apple, Samsung, Google, OnePlus, Xiaomi, Nothing, Sony, Valve, Framework, Lenovo, Dell, Dyson, and GoPro.
- Filter chips, brand selection, and multi-field instant search (`/api/search/?q=m31s`).

### B. Real Product Photography & Provenance
- Verified photography tracking image type, resolution, original source, legal license, and attribution.
- Zero fake images: Unverified models show transparent placeholder cards.

### C. Cinematic 3D Teardown Lab
- **1 Three.js unit = 1.0 physical millimeter**.
- Smoothstep kinematic easing ($u = \text{clamp}((p - \text{start}_i)/(\text{end}_i - \text{start}_i), 0, 1)$, $e = u^2(3 - 2u)$) with reverse monotonicity.
- Pale studio workbench background (`#ecf0f6`), soft floor contact shadow, Ceramic Shield physical glass shading (`transmission: 0.85`), dark glossy components, and strict metal roughness clamp ($\ge 0.45$).
- Live telemetry charts: millimeter displacement and disassembly progress.
- Calibrated 3-point bending load demo ($0\text{--}500\text{ N}$) deriving first failure on rear glass at $320\text{ N} \pm 12\%$.

### D. Step-by-Step Repair Guides with 3D Synchronization
- Original technical repair procedures with ordered steps, required precision tools, replacement parts, and hazard warnings.
- **Real-Time 3D Sync**: Selecting a repair step (e.g. Step 3: "Disconnect Battery Cowling") automatically scrubs the 3D model to that exact teardown stage ($p = 0.30$) and highlights the target component.

### E. AI Device-Aware Repair Intelligence
- Retrieval-augmented diagnosis querying device specs, battery chemistry, SoC thermal limits, and known failure modes.
- Clear technical separation: Confirmed Facts, Probable Root Causes, Recommended Diagnostic Tests, Safety Hazard PPE, and Verified Repair Guide link.

### F. Administration Control Center
- Bulk JSON ingestion pipeline for registering new devices, specs, and 3D assets.
- Compliance audit records and verified asset status management.

---

## 3. Test Suites & Verification

### 1. Pure Model Kinematic Test Suite
```bash
npm test
```
Verifies all 9 non-negotiable physical hand-checks (bounds, diagonal $6.3″$, 600px scaling $286.55\text{ px}$, stackup audit $\Delta = 0.00\text{ mm}$, lateral clearance $2.95\text{ mm}$, DAG order, roughness $\ge 0.45$, and bending yield).

### 2. Django API Test Suite
```bash
python backend/manage.py test api
```
Verifies categories, device details, multi-index search, 3D step synchronization, and AI diagnosis retrieval.

### 3. Visual QA Stills & Key-Moment Contact Sheet
```bash
npm run stills
```
Captures 20 full HD (1920×1080) key moments in headless Chrome and outputs `docs/qa-stills/contact-sheet.html` and `docs/og-preview.png`.

---

## 4. Documentation Index

- [`ARCHITECTURE.md`](ARCHITECTURE.md): System design, 3D synchronization protocol, component hierarchy.
- [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md): Entity-relationship diagrams and Django ORM schema.
- [`API_DOCUMENTATION.md`](API_DOCUMENTATION.md): Complete REST endpoint reference and JSON payloads.
- [`DEVICE_DATA_GUIDE.md`](DEVICE_DATA_GUIDE.md): Sourcing standards and registering new devices.
- [`3D_ASSET_GUIDE.md`](3D_ASSET_GUIDE.md): Geometry coordinate standards, shaders, and accuracy tiers.
- [`ASSET_LICENSE_POLICY.md`](ASSET_LICENSE_POLICY.md): Legal licensing, copyright compliance, and attribution rules.
- [`REPAIR_CONTENT_GUIDE.md`](REPAIR_CONTENT_GUIDE.md): Editorial authoring standards for synchronized repair guides.
- [`ADMIN_GUIDE.md`](ADMIN_GUIDE.md): Bulk ingestion, management commands, and operator controls.
- [`DEPLOYMENT.md`](DEPLOYMENT.md): Local production and cloud hosting setup.
- [`TESTING.md`](TESTING.md): Test verification procedures.
