# FixMate 3D Asset Guide & Standards

This document establishes engineering criteria for registering, rendering, and verifying 3D CAD assets in the FixMate Teardown Lab.

---

## 1. Supported Formats & Geometry Specifications

- **Unit Scale**: 1 Three.js world unit = 1.0 millimeter (mm).
- **Origin**: Seated at geometric centroid of midframe chassis plate ($0, 0, 0$).
- **Formats Supported**:
  - Procedural Three.js Parametric Assemblies (`frontend/src/renderer/phoneMeshes.ts`)
  - GLB (glTF 2.0 Binary)
  - Draco-Compressed GLB for high-density components
- **Coordinate Conventions**:
  - $+X$: Device Right (from display front)
  - $+Y$: Device Top (towards selfie / earpiece)
  - $+Z$: Forward (towards user / out of screen face)

---

## 2. Material & Shading Guidelines

- **Metal Roughness Rule**: Metalness $\ge 0.70$ must have roughness clamped to $\ge 0.45$. Never use mirror-like roughness below 0.45.
- **Glass Shading**: Ceramic Shield and Gorilla Glass must use `MeshPhysicalMaterial` with:
  - `transmission: 0.85`
  - `roughness: 0.46`
  - `ior: 1.52`
  - `transparent: true`
- **Near-White Outlines**: Near-white components (`color` luminance $> 0.85$) must have crisp dark contour outline edges using `LineSegments` to preserve silhouette clarity against pale workbench backgrounds.

---

## 3. Accuracy Classifications

Every 3D asset registered in `DeviceAsset` must bear one of the following verified classifications:

| Classification | Definition |
| :--- | :--- |
| **`VERIFIED_EXACT`** | CAD geometry sourced from official manufacturer repair manuals, laser scans, or micrometer measurement (e.g. iPhone 16 Pro, S24 Ultra). |
| **`VERIFIED_APPROXIMATION`** | Accurate exterior dimensions and confirmed internal part placements with approximated sub-board contours. |
| **`PARTIAL_HARDWARE`** | Exterior shell with serviceable modules (battery, display, camera) modeled; minor brackets omitted. |
| **`2D_ONLY`** | 3D mesh pending; interactive 2D orthographic schematic provided as graceful fallback. |
| **`ASSET_PENDING`** | Hardware currently undergoing teardown photogrammetry or 3D engineering modeling. |
| **`UNAVAILABLE`** | Internal teardown CAD is unavailable due to sealed proprietary modules or unreleased documentation. |

---

## 4. Simulator Operation Modes

The 3D Teardown Lab operates in 4 synchronized modes:

1. **Mode A: Cinema Scrubber**:
   - Master transport bar scrubbing continuous teardown progress from $0\%$ (assembled) to $100\%$ (fully exploded).
   - Monotonic step kinematics driven by DAG dependency orders with smoothstep easing.

2. **Mode B: Interactive Orbit**:
   - Three.js OrbitControls with calibrated spherical coordinates.
   - Presets for Front, Rear, Side, Top, Internal, Exploded, and Component focus.
   - Smooth camera interpolation and turntable rotation.

3. **Mode C: Engineering Simulation (Digital Twin)**:
   - Synchronized live telemetry waveforms (mm displacement, thermal soak, battery temperature/voltage/current, fan RPM, motor RPM).
   - Calibrated 3-point bending load test ($0\text{--}500\text{ N}$) calculating strain on rear glass, display glass, and midframe.

4. **Mode D: Synchronized Repair Mode**:
   - Repair guide steps directly control the 3D scene.
   - Step progress automatically moves the explosion percentage and highlights target components.
   - Integrated Magnetic Fastener Mat, Thermal Separation Assistant, and Anti-Brick OEM Calibration instructions.

---

## 5. GLTF & Draco Loader Pipeline

External 3D models are loaded using `THREE.GLTFLoader` with `DRACOLoader` support:
```ts
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
```
All loaded models undergo:
- Bounding box calculation and centroid centering at $(0, 0, 0)$.
- Scale normalization to physical millimeters.
- Roughness clamp $\ge 0.45$ on metallic surfaces.
- Traversal of meshes for interactive raycasting and selection.
