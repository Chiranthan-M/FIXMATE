# 03 — 3D System Map

**Files:** `packages/model/src/{schema,kinematics,stress}.ts`, `packages/model/src/profiles/*`,
`frontend/src/renderer/{scene,phoneMeshes,proceduralHardwareModel,audio}.ts`,
`frontend/src/renderer/deviceBuilders/*`, `frontend/src/components/{Viewport3D,Viewport2DFallback,CameraControls,ExplodedView}.tsx`,
`frontend/src/services/draftlyScrubber.ts`, `frontend/src/hooks/useTeardownState.ts`.

---

## 1. Rendering ownership

- `FixMateStudioScene` (`renderer/scene.ts`) owns the `THREE.WebGLRenderer` (created once inside the class, line 138), the camera, lights and the component group.
- Two components instantiate it:
  - `Viewport3D.tsx:367`
  - `DiagnosticWorkspace.tsx:175`
- They live on different views, so normally only one is mounted. There is **no shared renderer singleton**; a future landing teardown must not mount a third one alongside `Viewport3D`.
- **No React Three Fiber, no drei, no `@react-three/*`** in `frontend/package.json`. The scene is imperative; adding R3F would be a second paradigm, not an upgrade.
- `Viewport2DFallback.tsx` renders an SVG/orthographic schematic when WebGL is unavailable — the existing graceful fallback the brief asks for.

## 2. Frame evaluation pipeline

```
profileId -> getDeviceProfile(profileId) -> DeviceProfile
progress01 (0..1) + cameraPreset + focusedSubsystem + cutaway + bendLoad + tourTime
        -> evaluateFrame(...) -> FixMateFrame (pure, no Three.js)
        -> FixMateStudioScene.updateFrame(frame)
```

- `evaluateFrame` is deterministic and pure (10/10 tests assert zero drift and DAG reassembly).
- Per-component extraction is a `stepInterval: [startProgress01, endProgress01]`; local progress is eased with smoothstep `e = u²(3−2u)`.
- Each component has `homeTransform`, `terminalPosition` / `terminalRotation`, optional waypoints, material spec, `anchors`, provenance and DAG `dependencies`.
- The single global scalar `progress01` already drives: transport scrubber, subsystem focus, guide-step sync (`teardown_progress_sync`), tour playback and the exploded view.

**Implication for the scroll teardown:** a GSAP ScrollTrigger timeline can scrub this one scalar without touching `@fixmate/model`. That is the lowest-risk integration and preserves the 3D studio exactly.

## 3. Separation direction (evidence for decision D-3)

Counting components whose terminal displacement is Z-dominant vs X-dominant, per profile:

| Profile | Components | Z-dominant | X-dominant |
|---|---|---|---|
| iPhone 16 Pro | 28 | 14 | 14 |
| Galaxy S24 Ultra | 5 | 4 | 1 |
| Galaxy M31s | 7 | 6 | 1 |
| Pixel 9 Pro | 5 | 4 | 1 |
| OnePlus 12 | 7 | 7 | 0 |
| iPad Pro 13 M4 | 6 | 4 | 2 |
| Framework 16 | 7 | 6 | 1 |
| MacBook Air M3 | 6 | 6 | 0 |
| Steam Deck OLED | 7 | 6 | 1 |
| PS5 Slim | 7 | 3 | **4** |
| Apple Watch Ultra 2 | 6 | 6 | 0 |
| AirPods Pro 2 | 5 | 5 | 0 |
| Sony WH-1000XM5 | 5 | 1 | **4** |
| GoPro HERO12 | 6 | 4 | 2 |
| Dyson V15 | 6 | 6 | 0 |

The data is **predominantly Z-separating**. A right-to-left horizontal presentation therefore cannot come from the existing terminal positions alone.

**Recommended approach (to validate in Phase 4):** leave `terminalPosition` untouched and compose the horizontal layout in the presentation layer — offset each separating component group along −X by an index-derived distance, while the existing explosion supplies depth. This keeps `/3d`, guide sync and the kinematic tests byte-identical.

## 4. Camera

`scene.ts` defines numeric presets derived from model radius:

```
hero, front, rear, side, top, internal, exploded, component
```

There is no camera-path interpolation system; presets are discrete positions (`presets.*.position.set(...)`). A scroll-driven camera move needs either:
- interpolation between existing presets (cheap, uses proven framing), or
- a dedicated teardown path.

Spike **S-2** result: interpolation is feasible because all presets are plain vectors and `camera.lookAt(target)` is already used (`scene.ts:135`). No new dependency required.

## 5. Second, parallel teardown presentation: the "Draftly" scrubber

`services/draftlyScrubber.ts` defines a **10-frame photographic sequence** per device with:
- `progress` 0 → 1 in ten steps,
- a photo, a stage name, component focus, separation-in-mm figure and commentary,
- an in-memory image preload cache for 60 fps scrubbing.

`Viewport3D` imports it alongside the Three.js scene.

Problem: the stage text is **device-agnostic boilerplate written for an iPhone** — "P2 Fastener & SIM Extraction", "Titanium Chassis Perimeter", "MagSafe wireless coil" — and is applied to a Dyson vacuum or a PS5 if that device is selected. It also asserts millimetre separations that are not derived from the device profile.

For the redesign this is a **status-register item**: either the scrubber is made device-data-driven, or it is not surfaced. It must not be promoted to the landing page as-is.

## 6. Interaction and animation inventory

| Feature | State |
|---|---|
| Orbit / camera presets | working (`CameraControls`) |
| Progress transport (0–100%) | working (`TransportBar`) |
| Subsystem focus, cutaway, isolation | working |
| Guide-step → 3D sync | data present (121/122 steps) |
| 2D schematic fallback | working component exists |
| GSAP / ScrollTrigger | **installed (3.15.1) but unused anywhere in `frontend/src`** |
| Motion (Framer) | used in `AIAssistantView` and others |
| Idle auto-tour | 25 s inactivity **auto-starts playback** (`useTeardownState`) and plays mechanical thump audio |

The idle auto-tour conflicts with the brief's "no automatic sound" and "no forced full-screen experiences" if reused on the landing page. It is acceptable inside the studio but must not be inherited by the landing teardown.

## 7. Performance constraints

- One 2.1 MB JS bundle currently ships Three.js and all views together (see 00).
- `getDeviceProfile()` synthesises a universal profile for **any** unmapped ID, so opening an arbitrary catalogue device creates a fabricated model rather than reporting "no model".
- `Viewport3D` loads up to 10 preloaded photos per device for the scrubber in addition to WebGL.
- Landing must lazy-load the 3D scene and only ever mount one renderer.

## 8. What the scroll teardown needs (gap list)

1. A ScrollTrigger timeline that writes `progress01` (no existing scroll wiring).
2. A horizontal presentation transform for separated components (D-3).
3. A pinned section container with cleanup on unmount.
4. A reduced-motion path (static exploded render / step buttons).
5. Component metadata for the information panel sourced from `DeviceComponent` — but only 30 devices have any, and only 3 are teardown-eligible.
