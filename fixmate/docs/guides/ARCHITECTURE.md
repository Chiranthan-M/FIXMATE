# FixMate Architecture & System Design

FixMate is a universal device repair intelligence platform combining kinematic 3D hardware simulation, a global multi-category device catalog, real product photography, verifiable engineering manifests, and context-aware AI diagnosis.

---

## 1. System Architecture Overview

```mermaid
flowchart TD
    Client["Client Browser (React 19 + TypeScript + Three.js)"]
    Server["Node.js Reverse Proxy & Static Host (port 3000)"]
    Django["Django REST Framework Backend (port 8000)"]
    DB[("SQLite / PostgreSQL Database")]
    Kinematics["Pure Kinematic Engine (@fixmate/model)"]
    AI["Device-Aware AI Diagnosis Engine"]

    Client -->|Static Assets & SPA| Server
    Client -->|/api/* Requests| Server
    Server -->|Proxy /api/*| Django
    Django -->|ORM Queries| DB
    Django -->|RAG Retrieval| AI
    Client -->|Local 60fps Animation| Kinematics
```

FixMate adheres strictly to the separation of concerns:
- **3D Animation is 100% Client-Side**: No animation frames are transmitted over the network. Kinematic poses and smoothstep interpolation execute in pure TypeScript in the browser.
- **RESTful Data Ingestion**: Device profiles, BOM manifests, repair guides, and verification logs are delivered as structured JSON via Django REST Framework.
- **Unified Proxy**: The zero-dependency Node.js server (`server.js`) serves the compiled production build from `frontend/dist/` and proxies all `/api/*` traffic directly to Django on port 8000.

---

## 2. Component Hierarchy

```mermaid
graph TD
    App["App.tsx (Root State & View Switcher)"]
    Header["DashboardHeader (Brand, Nav Tabs, Sound, Accent)"]
    
    subgraph Views["Active Application Views"]
        Studio["3D Studio Viewport (Viewport3D + Fallback 2D + Charts + Stress)"]
        Catalog["DeviceExplorer (Global Catalog, Search & Filter Chips)"]
        Hub["DeviceRepairHub (Specs Grid, Teardown Notes, Guide List)"]
    end

    subgraph Modals["Interactive Modals"]
        GuideViewer["RepairGuideViewer (Synchronized 3D Steps)"]
        AIModal["AIDiagnosisModal (RAG Diagnosis & Safety Hazards)"]
        AdminModal["AdminControlCenter (Device Registry & Bulk Ingestion)"]
        WorkbenchModal["UserRepairHistoryModal (Active Logs & Bookmarks)"]
        HandChecks["HandChecksModal (Engineering Verification)"]
    end

    App --> Header
    App --> Studio
    App --> Catalog
    App --> Hub
    App --> GuideViewer
    App --> AIModal
    App --> AdminModal
    App --> WorkbenchModal
    App --> HandChecks
```

---

## 3. 3D Synchronization Protocol

The interactive repair guide viewer communicates with the 3D scene through a synchronized state contract:

```typescript
interface RepairStepSync {
  target_component_key: string;      // e.g. 'battery-connector', 'back-glass'
  teardown_progress_sync: number;    // 0.0 to 1.0 explosion progress
  camera_focus_anchor?: {            // Target camera position
    x: number;
    y: number;
    z: number;
  };
}
```

When a user selects a step (e.g., Step 3: "Disconnect Battery Cowling"), the application:
1. Evaluates the frame at $p = 0.30$.
2. Animates the 3D explosion scrubber to 30%.
3. Isolates the target component (`battery-connector`) with active accent color.
4. Centers and zooms the Three.js camera onto the component's seated anchor coordinates.

---

## 4. Multi-Category Hardware Support

The architecture natively supports diverse product categories without code changes:
- **Smartphones**: Dual-entry chassis (iPhone 16 Pro, S24 Ultra, Pixel 9 Pro, Galaxy M31s).
- **Laptops**: Modular DIY architectures (Framework 16) and unibodies (MacBook Air M3).
- **Gaming Hardware**: Handheld consoles (Steam Deck OLED, Switch OLED) and home systems (PS5 Slim).
- **Wearables & Audio**: Micro-fastened ceramics (Apple Watch Ultra 2) and over-ear headphones (Sony WH-1000XM5).
---

## 5. HTML5 Clean History API Routing

FixMate implements clean, bookmarkable URL routing using the browser History API with zero page reloads:

| Route Path | View | State Triggered |
| :--- | :--- | :--- |
| `/devices` or `/catalog` | `device-catalog` | Global Device Explorer with category & brand filters |
| `/search?q=:query` | `device-catalog` | Filtered device explorer with instant multi-field search |
| `/devices/:deviceId` | `repair-hub` | Device Repair Hub showing verified photography, specs, and guides |
| `/devices/:deviceId/3d` | `3d-studio` | 3D Studio & Teardown Lab with 60fps WebGL viewport |
| `/devices/:deviceId/components/:componentId` | `3d-studio` | 3D Studio isolating and focusing on the target component |
| `/devices/:deviceId/repair/:guideId` | `repair-hub` | Direct repair guide view with synchronized 3D step scrubber |
| `/devices/:deviceId/diagnose` | `diagnostics` | Component diagnostic workspace & AI diagnostic assistant |
| `/admin` | Modal | Admin Control Center for device registration and asset review |
| `/workbench` | Modal | User Repair History, active work logs, and saved bookmarks |

---

## 6. Shared Simulation Engine & Live Telemetry

`frontend/src/services/simulationEngine.ts` models deterministic, category-specific physical states:
- **Laptops / Desktops**: CPU/GPU core temperatures ($42\text{--}88^\circ\text{C}$), fan RPM ($0\text{--}5200\text{ RPM}$), and thermal paste degradation factors.
- **Smartphones / Wearables**: Battery cell temperature ($24\text{--}44^\circ\text{C}$), terminal voltage ($3.7\text{--}4.35\text{ V}$), discharge current ($0.2\text{--}2.8\text{ A}$), and cycles.
- **Gaming Consoles**: APU package power ($15\text{--}45\text{ W}$), intake/exhaust airflow velocity ($1.2\text{--}4.6\text{ m/s}$), and heat sink $\Delta T$.
- **Cameras**: Image sensor temperature, image processor clock, and shutter actuations.
- **Home Appliances**: Cyclone suction pressure ($12\text{--}240\text{ AW}$), brushless digital motor RPM ($0\text{--}125,000\text{ RPM}$), and filter saturation percentage.
