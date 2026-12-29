# Hardware Lab phone manifests (Phase 4 wired)

Authored phone data for the FixMate 3D Studio Hardware Lab. Phase 0 delivered
one schema, five seed manifests for the first authored phones, and a validation
script. Phase 1 wired the part data into the 3D models; Phase 2 wired the lesson
and quiz content into the lab UI; Phase 3 wired the authored assembly steps and
fasteners into the Assembly mode; Phase 4 wires the authored connectors, test
points and bench missions into the Connection Workbench.

Manifest fields are consumed by these phases:

| Phase | Uses manifest fields | Status |
| --- | --- | --- |
| 1 - Phone models and stage | `parts[].mesh`, `transform`, `material`, `verified` | Done |
| 2 - Lesson and quiz | `lesson[]`, `quiz[]` | Done |
| 3 - Assembly | `assembly[]`, `fasteners[]` | Done |
| 4 - Workbench | `connectors[]`, `testPoints[]`, `missions[]` | Done |

## Files

| Path | Purpose |
| --- | --- |
| `frontend/src/data/lab/manifestSchema.ts` | Schema types and shared catalogues: `LAB_PART_MESHES`, `LAB_BENCH_TOOLS`, `LAB_MATERIALS`, allowed kinds and levels |
| `frontend/src/data/lab/manifests/*.ts` | One manifest per authored phone, keyed by catalogue device id |
| `frontend/src/data/lab/manifests/index.ts` | `LAB_MANIFESTS`, `AUTHORED_LAB_MANIFEST_IDS`, `getLabManifest(idOrKey)` |
| `frontend/src/data/lab/validateManifest.ts` | Validation rules and report formatter |
| `frontend/scripts/validate-lab-manifests.mjs` | CLI runner (bundles the TypeScript validator with esbuild) |

## Coordinates and units

Same convention as `@fixmate/model` profiles:

- Origin: centre of the phone.
- +X: right when looking at the display.
- +Y: up.
- +Z: front (display side). The rear is -Z.
- Units: millimetres. Rotations: degrees around X, Y, Z.

`transform.positionMm` is the centre of the part. `transform.sizeMm` is the full
size along X, Y, Z.

## Manifest fields

Top level (`LabManifest`, `schemaVersion: 1`):

| Field | Purpose |
| --- | --- |
| `deviceId` | Catalogue device id used in URLs and selection |
| `profileKey` | Key in `ALL_DEVICE_PROFILES` used by the studio |
| `profileId` | `profile.id` of the resolved FixMate profile |
| `tier` | `authored` only. Catalogue phones without authored data stay approximate and have no manifest |
| `brand`, `displayName`, `releaseYear` | Display data. Brand and name must match the catalogue record |
| `dimensionsMm` | Body size and mass. Must be within 0.3 mm and 5% mass of the profile |
| `sources[]` | `manufacturer-spec`, `teardown-reference`, `catalogue-record`, `studio-profile` or `estimate`, with `usedFor[]` |
| `safety[]` | Device-specific safety lines |
| `parts[]` | Every profile component must appear once |
| `fasteners[]` | Screws, clips, adhesive, press connectors, solder joints or slide parts |
| `connectors[]` | Electrical or flex connections between two components |
| `testPoints[]` | Probe points for Phase 4, with an optional training reading |
| `assembly[]` | Installation order with footprint, fasten method and hold time |
| `lesson[]` | Chapters with model highlights |
| `quiz[]` | Find-the-Part questions and hints |
| `missions[]` | Bench missions with tools, wires and simulated readings |
| `notes[]` | Known limits for maintainers |

### Parts

`mesh` must be a key in `LAB_PART_MESHES`. These keys are the contract for the
Phase 1 part library. The validator checks that every profile component has a
part entry, so adding a profile component requires a matching manifest update.

### Assembly

- Covers every removable service part in the profile: `classification ===
  'service-part'` and `stepInterval[1] > stepInterval[0] + 0.001`.
- Order is the reverse of the profile extraction order (installation order).
- Each step carries the same footprint as its part, a fasten method (`press`,
  `screw`, `adhesive`, `solder`, `clip`, `slide`) and an optional `holdMs`
  (150-5000 ms) for the press-and-hold interaction.
- Inspection layers and the fixed frame/chassis are not assembly steps.

### Test points and missions

- Test point kinds: `power`, `ground`, `data`, `control`. Polarity: `positive`,
  `negative`, `none`.
- Every test-point `locationMm` must sit inside the phone body.
- Each wire connects exactly one tool pin to exactly one phone test point.
- Tool pins come from `LAB_BENCH_TOOLS`:
  - `multimeter`: COM, V, A
  - `usb-power-meter`: VBUS, GND, D+, D-
  - `bench-supply`, `known-good-battery`, `known-good-speaker`: POS, NEG
  - `known-good-display`: PWR, GND, DATA
- Each mission must list every tool it uses. An endpoint may be used only once
  per mission.
- Every `trainingReading` and mission `reading` must set `simulated: true`.
  These are fixed training values for the simulator, never real measurements.

## Honesty rules

- `verified: true` means the value is backed by the profile or a cited source.
  `verified: false` marks a training seed that still needs a check.
- Profiles are the geometry authority for now. If a manifest part differs from
  its profile component by more than 0.51 mm, the validator warns. Update the
  profile and the manifest together.
- Catalogue phones without a manifest keep the existing approximate model and
  the "Approximate educational model" label.
- Do not copy text or images from teardown sites. Use original text and cite
  facts from manufacturer specs, the catalogue or the studio profile.

## Validation

```bash
cd fixmate/frontend
npm run lab:validate          # fail on errors, print warnings
npm run lab:validate:strict   # fail on errors and warnings
```

The validator checks:

- schema version, tier, required strings, brand/name match to the catalogue
- dimension and mass match to the profile
- sources and safety content
- part coverage of all profile components, mesh keys, materials, geometry and
  envelope limits, profile drift warnings
- fastener, connector and test-point references and value ranges
- assembly coverage of removable service parts, duplicate steps and order
- lesson highlights, quiz answers (service parts only, no duplicates)
- mission tools, pins, wires, endpoint reuse and simulated readings
- registry duplicates and key/device id consistency

Warnings mark incomplete content, not broken references. `--strict` is the
completion gate for authored phones.

## First authored phones (Phase 1 state)

| Device | Parts | Assembly | Lesson | Quiz | Test points | Missions | Known warnings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `apple-iphone-16-pro` | 28 | 19 | 6 | 12 | 7 | 3 | Test points are training seeds |
| `samsung-galaxy-s24-ultra` | 11 | 10 | 7 | 11 | 4 | 2 | Test points are training seeds |
| `google-pixel-9-pro` | 11 | 9 | 7 | 10 | 4 | 2 | Test points are training seeds; thermal midplate and Torx T5 screws unmodelled |
| `samsung-galaxy-m31s` | 9 | 8 | 7 | 8 | 4 | 2 | Test points are training seeds; midframe screw positions unmodelled |
| `oneplus-12` | 10 | 9 | 7 | 9 | 4 | 2 | Test points are training seeds; separate camera sensors and alert slider are detail only |

`npm run lab:validate` passes with 0 errors and 5 warnings (unverified test-point
seeds only). `npm run lab:validate:strict` exits 1 until those seeds are verified.
All geometry added in Phase 1 is marked `verified: false` and cites an estimate
source in each manifest.

### Phase 4 changes

- `buildLabDevice` in `frontend/src/data/hardwareLab.ts` maps `connectors[]` to
  the connection map for authored phones. Each edge keeps the connector kind
  (`b2b`, `zif`, `coax`, `solder`, `spring`), pin count, `verified` flag and
  notes. Phones without a manifest keep the generated connection edges.
- `LabDevice` exposes `connectorSource`, `testPoints`, `testPointSource`,
  `missions` and `missionSource`. Missions with wires that point at missing test
  points are dropped.
- The Connection Workbench shows an `Authored` badge on the map and the
  connector list shows connector kind, pins, verified state and notes. Map
  nodes that share a subsystem angle are spread apart so extra manifest parts do
  not overlap.
- Authored phones add a `Bench` tab. It lists the manifest test points with
  owning part, kind, polarity, position, verified state and any simulated
  training value. Selecting a test point highlights its part in 3D.
- The `Bench` tab lists the manifest missions. Each mission shows its level,
  tools, safety lines and wires. The learner connects the tool pins to the
  phone test points, then runs the training simulation. The readings stay
  clearly marked `Simulated`, use fixed values and include the manifest message.
- Phones without a manifest keep the Guided and Free tabs with no Bench tab.

### Phase 3 changes

- `buildLabDevice` in `frontend/src/data/hardwareLab.ts` maps `assembly[]` to
  the shared `LabStep` model for authored phones. Each step keeps the title,
  instruction, optional detail, tool, safety, footprint, fasten method,
  `holdMs`, `verified` flag and the fasteners for its component. Steps without
  a manifest keep the generated profile-order sequence.
- `LabDevice` exposes `assemblySource` and the manifest `fasteners` list.
- The Assembly panel shows an `Authored` badge and the authored step card
  (part title, instruction, fasten method, hold time, tool, unverified marker
  and per-step fastener details). Authored steps with `holdMs` use a
  press-and-hold install control; releasing early cancels. The control works
  with the mouse, Space and Enter. A correct 3D pick on a hold step selects the
  part in the tray and asks for the hold instead of installing at once. Phones
  without a manifest keep the click-to-install flow.
- The Assembly panel lists the full fastener schedule from `fasteners[]`
  (count, kind, tool, torque, verified state and notes). Verified and
  unverified entries are marked separately.
- Parts order, 3D picking, the parts tray, safety notes and the hold-to-fit
  3D stack animation are unchanged for both authored and approximate phones.

### Phase 2 changes

- `buildLabDevice` in `frontend/src/data/hardwareLab.ts` resolves the manifest
  by catalogue id, profile id or profile key. It exposes `lessons`, `quiz`,
  `lessonSource`, `quizSource` and `manifestId` on `LabDevice`.
- Authored phones map `lesson[]` chapters to the Workbench guided lessons:
  chapter title, body, optional `note`, part buttons and related connection-map
  edges. An `Authored` badge marks manifest content. Phones without a manifest
  keep the generated connection-path lessons.
- Authored phones map `quiz[]` entries to Find the Part: prompt, hint, optional
  explanation, component label and subsystem label. The panel shows an
  `Authored` badge and source label, and reports the authored question count.
  Phones without a manifest keep the generated six-question practice quiz.
- Quiz answers, scoring, first-try accuracy, hints, skip, restart and 3D picking
  are unchanged.

### Phase 1 changes

- Added `frontend/src/renderer/labParts/`: a shared phone part library covering
  every mesh key in `LAB_PART_MESHES`, material helpers and an exterior hardware
  kit (USB-C opening, speaker grille, side keys, SIM tray, bottom screws).
- Expanded S24 Ultra (5 -> 11 parts), Pixel 9 Pro (5 -> 11), OnePlus 12 (7 -> 10)
  and Galaxy M31s (7 -> 9) with the missing battery, logic board, camera, speaker,
  charging port, wireless coil, back glass and SIM tray parts. Existing ids are
  unchanged; thin device builders now register matching profile ids and use
  the shared exterior kit.
- Added view presets `3/4`, `Front`, `Back`, `Side`, `Top`, `Bottom` (plus
  `Internal` and `Exploded`). Top and bottom views keep a small +Z tilt so the
  camera up-vector never flips. Hotkeys: 1-8.
- Updated manifests with new part entries, regenerated assembly coverage,
  new lesson chapters, quiz questions, connectors and (for S24 Ultra and Pixel
  9 Pro) bench test points and USB-C input missions.

### Phase 0 findings for Phase 1 (resolved in Phase 1)

1. S24 Ultra, Pixel 9 Pro and OnePlus 12 are reference profiles in name, but
   they are thin: 5, 5 and 7 components. They need charging, speaker and (for
   S24 Ultra) battery, camera, logic-board parts before they can match the
   iPhone 16 Pro level.
2. Galaxy M31s lacks a charging sub-board and speaker in its profile even though
   the catalogue mentions a USB-C sub-board.
3. Pixel 9 Pro camera visor sits at z = -5.5 mm, outside the 8.5 mm body. The
   validator allows up to 2 mm centre offset on Z for protruding camera parts.
4. Test-point positions are seeded near the owning component and flagged
   `verified: false`. Verify pad locations against service data before using
   them as real repair guidance.

## Adding or updating an authored phone

1. Add or expand the device profile in `packages/model/src/profiles/`.
2. Copy the closest manifest in `frontend/src/data/lab/manifests/` to
   `<deviceId>.ts`.
3. Set `deviceId`, `profileKey`, `profileId`, brand, name, dimensions, sources
   and safety.
4. Add one `parts[]` entry for every profile component, using a mesh key from
   `LAB_PART_MESHES`.
5. Add fasteners, connectors, test points, assembly steps, lesson chapters,
   quiz questions and missions. Flag unverified facts with `verified: false`
   and keep every simulated reading marked `simulated: true`.
6. Register the manifest in `frontend/src/data/lab/manifests/index.ts`.
7. Run `npm run lab:validate`, then `npm run lab:validate:strict`, then
   `npx tsc --noEmit` and `npm run build`.
