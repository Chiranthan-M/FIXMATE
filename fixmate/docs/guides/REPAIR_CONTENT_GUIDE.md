# FixMate Repair Content Authoring Guide

This guide establishes the editorial and engineering standards for authoring step-by-step repair guides that synchronize with FixMate 3D hardware models.

---

## 1. Guide Structure

Every repair guide must define:
- `title`: Action-oriented title (e.g. "iPhone 16 Pro Battery Replacement Guide").
- `difficulty`: One of `Beginner`, `Moderate`, `Difficult`, `Master Technician`.
- `estimated_time_minutes`: Real-world bench time for an experienced technician.
- `target_component_key`: The canonical component ID targeted for service.
- `tools_required`: References to precision tools registered in `RepairTool`.
- `parts_required`: OEM and aftermarket parts with estimated cost.
- `safety_instructions`: Mandatory links to safety protocols (lithium battery fire, glass shards, ESD).

---

## 2. Step Synchronization Format

Each `RepairStep` requires:

```typescript
{
  step_number: 3,
  title: "MANDATORY SAFETY: Disconnect Battery Connector Cowling",
  instructions: "Locate the metal battery connector cowling bracket positioned over the lower logic board connector. Remove the two Tri-point Y000 screws...",
  target_component_key: "battery-connector",
  teardown_progress_sync: 0.30,   // Controls 3D explosion scrubber
  tool_hint: "Tri-point Y000 & Nylon Spudger",
  warning_text: "Always disconnect the battery BEFORE disconnecting any other components."
}
```

### Writing Rules:
1. **Safety First**: Step 1 or 2 after opening must disconnect power (battery connector or mains plug).
2. **Clear Warning Cautions**: Always specify screw head types, torque limits, and heat temperatures.
3. **Reassembly Reversal**: Ensure instructions state whether reassembly proceeds in exact reverse order or requires specific calibration steps.
