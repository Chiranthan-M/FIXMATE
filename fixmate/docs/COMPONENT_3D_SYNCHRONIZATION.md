# FixMate Component-to-3D Diagnostic Synchronization
**Specification:** Version 2.0  
**Effective Date:** 2026-11-06  
**Core Architecture:** Single Source of Truth for Hardware Component Identity Across 3D Mesh, Catalog, Diagnostic Engine, and Repair Guides  

---

## 1. Single Component Identity Contract

To eliminate fragmentation, FixMate mandates that every hardware subsystem entity shares an identical string key across all architectural layers:

```mermaid
flowchart TD
    DB["Django DeviceComponent Table\n(component_key)"] --> API["REST API Serializer & RAG Context\n(component_key)"]
    API --> DIAG["Hardware Failure Detection Engine\n(DiagnosisCase.candidate_components)"]
    API --> GUIDE["Step-by-Step Repair Guide\n(RepairStep.target_component_key)"]
    DIAG --> MESH["Three.js Scene Graph Object\n(mesh.userData.componentId)"]
    GUIDE --> MESH
```

### Universal Canonical Key Mapping (iPhone 16 Pro Reference)
| Component Key | 3D Mesh Identifier | Subsystem | Repair Guide Step Focus | Diagnostic Test ID |
|---|---|---|---|---|
| `front-glass` | `front-glass` | `display` | Step 1 & Step 2 | `display-touch-grid` |
| `oled-panel` | `oled-panel` | `display` | Step 2 | `display-touch-grid`, `display-mipi-continuity` |
| `touch-digitizer` | `touch-digitizer` | `display` | Step 2 | `display-touch-grid` |
| `display-flex` | `display-flex` | `display` | Step 2 & Step 3 | `display-mipi-continuity` |
| `battery` | `battery` | `battery` | Step 3 & Step 4 | `batt-swelling-inspect`, `batt-capacity-cycle` |
| `battery-bms` | `battery-bms` | `battery` | Step 4 | `batt-capacity-cycle` |
| `battery-adhesive` | `battery-adhesive` | `battery` | Step 4 | `batt-swelling-inspect` |
| `motherboard` | `motherboard` | `motherboard` | Step 5 | `board-power-rail-short`, `usbc-vbus-amp-draw` |
| `board-shields` | `board-shields` | `motherboard` | Step 5 | `board-power-rail-short` |
| `camera-module` | `camera-module` | `camera` | Step 5 | `camera-ois-focus-check` |
| `front-camera` | `front-camera` | `camera` | Step 5 | `camera-ois-focus-check` |
| `charging-port` | `charging-port` | `charging` | Step 6 | `usbc-vbus-amp-draw`, `usbc-port-debris-check` |
| `wireless-coil` | `wireless-coil` | `charging` | Step 3 | `usbc-vbus-amp-draw` |
| `earpiece-speaker` | `earpiece-speaker` | `speaker` | Step 2 | `audio-loudspeaker-sweep` |
| `loudspeaker` | `loudspeaker` | `speaker` | Step 6 | `audio-loudspeaker-sweep` |
| `taptic-engine` | `taptic-engine` | `speaker` | Step 6 | `audio-loudspeaker-sweep` |
| `sim-tray-reader` | `sim-tray-reader` | `sensors` | Step 1 | `board-power-rail-short` |
| `back-glass` | `back-glass` | `frame` | Step 1 | `batt-swelling-inspect` |
| `frame` | `frame` | `frame` | Step 1..6 | `batt-swelling-inspect` |

---

## 2. Interactive Selection & Raycasting Workflow

1. **User Interaction:**
   - User hovers or clicks a 3D mesh in `FixMateStudioScene`.
   - `THREE.Raycaster` identifies the intersected mesh: `intersects[0].object.userData.componentId`.
2. **State Propagation:**
   - The scene notifies the parent workspace: `onComponentClick(componentId)`.
   - The right inspector panel immediately queries `DeviceComponent` specs, failure modes, test records, and safety hazards for that key.
   - The bottom candidate table highlights the corresponding row.
3. **Diagnostic Status Overlays:**
   - When the engine evaluates a diagnosis, each mesh updates its PBR material in real time:
     - `CONFIRMED_FAILED`: Emissive Crimson Red (`#ef4444`, intensity 0.75)
     - `SUSPECTED`: Emissive Amber Gold (`#f59e0b`, intensity 0.55)
     - `HEALTHY_PASSED`: Emissive Emerald Green (`#10b981`, intensity 0.40)
     - `INCONCLUSIVE`: Emissive Violet Purple (`#a855f7`, intensity 0.40)
4. **Camera Framing & Isolation:**
   - Clicking "Isolate Component" sets all sibling meshes to `opacity = 0.10` with zero specular emissive, bringing the focus component into clear spatial isolation.
   - Smooth camera lerp targets the component's evaluated world coordinate anchor.
