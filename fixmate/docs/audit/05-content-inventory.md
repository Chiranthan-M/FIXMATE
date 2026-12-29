# 05 — Repair Content, Tools & Parts Inventory

**Raw dump:** `_logs/content.json`.

---

## 1. Guides and steps

| Metric | Value |
|---|---|
| Guides | **30** |
| Devices with a guide | 30 (exactly one guide per device) |
| Steps | **122** |
| Steps with `teardown_progress_sync > 0` | **121** (99.2%) |
| Steps with a camera anchor | all step records carry an anchor field; populated per guide |
| Guides with no steps | 0 |
| Difficulties used | **Beginner, Moderate** only |

Guide-level `target_component_key` never points at a missing component. Step-level targets do, in one place:

```
iphone-16-pro-battery-replacement
  -> battery-connector   (not a DeviceComponent of this device)
  -> p2-screws           (not a DeviceComponent of this device)
```

These two keys exist in the kinematic profile/visual scene vocabulary but not in the `DeviceComponent` table, so a step can highlight in 3D while the component panel/serializer has no record for it. Any teardown panel that joins step → component row must handle this.

## 2. Tools

- `RepairTool` table: **10 rows**.
- **27 of 30 guides have no tools attached.** The three that do are the iPhone 16 Pro battery guide, the Galaxy M31s battery guide and the Steam Deck thumbstick guide.
- `RepairGuide.tools_required` is a M2M and is otherwise empty.

So "required tools" on the landing page can only be shown honestly for 3 devices.

## 3. Parts

- `RepairPart` table: **0 rows**.
- **30 of 30 guides have no parts attached.**
- `PartsAndToolsCatalogue.tsx` is a **hardcoded React array**: 6 part entries, each with a price, an OEM part number, a compatibility array and a verification badge such as `OEM SPECIFICATION CERTIFIED`, plus **Unsplash stock photo URLs**.
- There is no join between that UI data and `Device`, `DeviceComponent` or `RepairPart`.

Implication: brief §7E ("compatible parts and tools… device-specific compatibility only when supported by verified data") **cannot be built from the database today**. Either the section is limited to the three tool-backed guides and clearly marked as catalogue content, or a parts dataset is created later — which would be new content, not a redesign change.

## 4. Safety

- `SafetyInstruction`: **5 rows**.
- Only **3 of 30 guides** have safety instructions attached (same three as tools).
- Per-component `safety_warnings` exist on `DeviceComponent` for some components and are returned by the serializer — this is the better source for the teardown panel's battery warning.
- Lithium-battery language already exists in the knowledge base; the redesign must reuse it rather than invent warnings.

## 5. Symptoms and problems

- `DeviceProblem`: **4 rows**, all seeded demo content.
- Component-level `common_failure_symptoms` exist on `DeviceComponent` (JSON list) and are the only device-specific symptom data available at scale.
- `DiagnosisCase`: 6 seeded cases; `RepairCase`, `UserRepair`, `Bookmark`: 0.

## 6. Content shape per device

For the 30 devices that have guides, the shape is:

```
Device -> 1 RepairGuide (Beginner|Moderate, ~N steps, sync values)
       -> 0 tools (except 3 devices)
       -> 0 parts (all)
       -> 0|1 safety block (except 3 devices)
```

That is enough for a "repair with confidence" teaser built from real steps, but **not** enough to claim a complete repair library, and not enough to populate a tools/parts showcase for arbitrary devices.

## 7. Landing-page implications

| Brief section | Can be real today? | Condition |
|---|---|---|
| §7D Repair with confidence | Partly | Use one of the 30 real guides; show only the tools/safety that exist |
| §7E Compatible parts & tools | **No** (parts), partly (tools) | Must not present hardcoded prices as verified compatibility |
| Teardown component panel: "related repair guide" | Yes, for 3 teardown-eligible devices | Guides exist for iPhone 16 Pro, M31s, Steam Deck |
| Teardown component panel: difficulty | Yes | Component `replacement_difficulty` + guide difficulty |
| Teardown component panel: safety | Yes for battery | `DeviceComponent.safety_warnings` |

## 8. Data hygiene notes

- `last_verified_date` defaults to a fixed string (`2026-11-06` for components, `2026-11-04` for guides). It is not evidence of a recent check and must not be displayed as a verification date without review.
- Guide author defaults to "FixMate Engineering Laboratory" — that is the existing attribution and should be preserved.
