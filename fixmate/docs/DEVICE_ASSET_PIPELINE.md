# Device-Specific 3D Asset Pipeline

The pipeline loads one licensed GLB/GLTF per device, maps its named nodes to a
component manifest, and exposes those components for selection. It never
generates hardware geometry and never falls back to boxes.

Current target: **iPhone 17 Pro Max** (`apple-iphone-17-pro-max`).

> Status: the slot exists, but no licensed iPhone 17 Pro Max teardown model has
> been supplied. Every required component is explicitly `missing` in the
> manifest. The linked Sketchfab item is an **iPhone 12 teardown**, a different
> device; it is a reference only and is not downloaded or used as iPhone 17 Pro
> Max geometry.

## Directory layout

```
frontend/public/device-assets/
└── apple-iphone-17-pro-max/
    ├── manifest.json          # device metadata + component/node map
    └── model.glb              # added later; optional model.gltf + .bin + textures
```

Every device gets its own directory. A manifest may exist before its model; in
that case `model.status` must be `missing`, `model.role` must be `none`, and
`model.url` must be `null`.

## Supported formats

- **GLB** (`.glb`), single file, optional Draco compression.
- **GLTF** (`.gltf`) with external `.bin` buffers and image files in the same
  device directory. Relative URIs are resolved by `GLTFLoader`.

Runtime code: `frontend/src/renderer/deviceAssets/`.

## Manifest model block

| Field | Meaning |
|---|---|
| `url` | Model path relative to the manifest, or absolute URL. `null` if missing. |
| `format` | `glb` or `gltf`. Must match the URL extension. |
| `role` | `none`, `placeholder` or `real`. Placeholders can never be verified. |
| `status` | `missing`, `unverified` or `verified`. |
| `unitScale` | Millimetres per glTF unit. Use `1000` for a metre-authored export, `1` for mm. |
| `rotationDeg` | X/Y/Z correction applied before centring. |
| `center` / `ground` | Centre the imported bounds at the origin / sit the bounds on Y=0. |
| `source` | Label, URL, author, licence and retrieval date. Required for verified models. |

## Components

Every manifest must contain these keys, each with `required: true`:

`display`, `battery`, `motherboard`, `cameras`, `speakers`, `frame`.

Additional keys are allowed (for example `charging-port`, `sensors`,
`rear-glass`). Component keys are lower-kebab-case and unique.

Each component records:

- `nodes`: exact glTF node names that belong to it. A node may belong to only
  one component. The loader tags the node and every mesh beneath it with
  `userData.componentKey`.
- `status`: `missing`, `unverified` or `verified`.
- `subsystem`: the matching FixMate subsystem (`display`, `battery`, `camera`,
  `motherboard`, `charging`, `speaker`, `sensors`, `frame`) or `null`.
- `aliases`: optional profile/guide keys that should resolve to this component.
- `source`: same shape as the model source.
- `notes`: why it is missing, unverified, or how it was verified.

Verification rules enforced by the validator:

- `missing` components have no nodes.
- `unverified` components have nodes but no verification claim.
- `verified` components have nodes **and** a licence in `component.source`.
- a verified model has a URL and a licence in `model.source`.
- a model or component node name cannot be claimed twice.
- every declared node must exist in the GLB/GLTF.

## Runtime API

```ts
import {
  loadDeviceAssetFromUrl,
  requireDeviceAssetDescriptor
} from '@/renderer/deviceAssets';

const descriptor = requireDeviceAssetDescriptor('apple-iphone-17-pro-max');
const asset = await loadDeviceAssetFromUrl(descriptor.manifestUrl);

if (!asset.root) {
  // Honest empty state: use asset.report.missingComponents.
}

scene.add(asset.root);
const hits = asset.intersect(raycaster); // [{ componentKey, object, point, distance }]
asset.isolateComponent('battery');
asset.showAll();
```

`asset.report` lists `missingComponents`, `unverifiedComponents`,
`unboundComponents` and every issue. A model that loads but whose nodes do not
match the manifest is reported as `unbound`, not silently accepted.

The pipeline does not alter the landing page, the existing procedural models,
the Studio or the repair-hub UI. It is an asset layer that the teardown/Studio
can consume when a real model is available.

## Replacing a missing or placeholder asset

1. Obtain a licensed teardown model for the exact device. Record the author,
   licence and source URL. Do not substitute a different model number.
2. Export from Blender with one separate node per component. Keep node names
   unique and prefer `Display_Assembly`, `Battery`, `Logic_Board`,
   `Camera_Module`, `Speaker`, `Frame` (spaces are sanitised to `_` by
   `GLTFLoader`; the loader also tries the sanitised name).
3. Apply object transforms before export. Delete the primitive/default cube.
4. Put the file in `public/device-assets/<deviceId>/` and set `model.url`,
   `model.format`, `model.role: "real"`, `model.status: "verified"`,
   `model.unitScale`, `source` and `notes`.
5. Set each component's `nodes` to the exported node names, set
   `status: "verified"` and fill its `source.license`. Leave genuinely absent
   parts as `missing`.
6. Run:
   ```bash
   cd fixmate/frontend
   npm run assets:validate
   npm run assets:validate:strict
   ```
7. Load the manifest in a staging scene and confirm selection, isolation and
   the report before referencing it from any page.

`placeholder` role exists for an explicitly temporary import. It is always
reported as a warning and cannot pass strict validation. The repository ships
no placeholder geometry.

## Commands

```bash
cd fixmate/frontend
npm run assets:validate         # structural validation; missing assets are reported, not fatal
npm run assets:validate:strict  # fails if a model or required component is missing/unverified
```

The validator is dependency-free. It reads both GLB JSON chunks and `.gltf`
JSON, checks external buffers/images, and verifies every manifest node against
the model's named nodes.

## Current limitation

The iPhone 17 Pro Max slot intentionally has **no model, no dimensions, no
component geometry and no repair claims**. Filling those in requires a licensed
asset and a verified source; the pipeline will report the gap until then.
