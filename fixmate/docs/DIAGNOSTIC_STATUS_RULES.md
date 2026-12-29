# FixMate Diagnostic Status Rules — Zero False Confirmation Standard
**Specification:** Version 2.0  
**Effective Date:** 2026-11-06  
**Safety Mandate:** Never assign `CONFIRMED FAILED` without physical or instrumented diagnostic proof.  

---

## 1. The Five Diagnostic States

FixMate enforces a formal finite state machine for all hardware component diagnostic evaluations:

```mermaid
stateDiagram-v2
    [*] --> NOT_TESTED
    NOT_TESTED --> SUSPECTED: Symptom Matches Component
    SUSPECTED --> HEALTHY_PASSED: Diagnostic Test Passed
    SUSPECTED --> CONFIRMED_FAILED: Diagnostic Test Fails (Established)
    SUSPECTED --> INCONCLUSIVE: Conflicting / Contradictory Evidence
    NOT_TESTED --> HEALTHY_PASSED: Diagnostic Test Passed
    NOT_TESTED --> CONFIRMED_FAILED: Diagnostic Test Fails (Established)
    INCONCLUSIVE --> SUSPECTED: Additional Evidence Added
    INCONCLUSIVE --> CONFIRMED_FAILED: Rigorous Diagnostic Test Fails
    CONFIRMED_FAILED --> [*]: Repair / Part Replaced
```

---

## 2. Status Definitions & Invariants

### 1. `CONFIRMED_FAILED` (Crimson Red `#ef4444`)
- **Definition:** An established, device-specific diagnostic test or calibrated measurement has conclusively proven hardware failure.
- **Strict Invariants:**
  1. An AI model, LLM heuristic, or keyword match is **STRICTLY FORBIDDEN** from assigning `CONFIRMED_FAILED`.
  2. A user symptom alone (e.g. "my phone won't turn on") can **NEVER** set `CONFIRMED_FAILED`.
  3. Requires recorded evidence (e.g. measured current of $0.00\text{ A}$ under $9\text{V}$ VBUS PD negotiation, physical caliper reading of swollen battery exceeding $5.25\text{ mm}$, or continuous line break on the touch grid test).

### 2. `SUSPECTED` (Amber Gold `#f59e0b`)
- **Definition:** The user-reported symptoms, error codes, or visual observations strongly correlate with known failure mechanisms for this component, but verification has not yet been executed.
- **Rules:**
  1. AI diagnosis recommendations start at `SUSPECTED`.
  2. Every `SUSPECTED` component must present the specific diagnostic tests required to transition it to either `CONFIRMED_FAILED` or `HEALTHY_PASSED`.

### 3. `HEALTHY_PASSED` (Emerald Green `#10b981`)
- **Definition:** A relevant diagnostic test was performed and met all OEM pass criteria.
- **Rules:**
  1. Once a component passes its relevant test, it is ruled out from replacement.
  2. Prevents unnecessary component purchases and unnecessary device teardown.

### 4. `NOT_TESTED` (Cool Slate `#94a3b8`)
- **Definition:** The component is part of the affected subsystem but no specific troubleshooting or test has been conducted.
- **Rules:**
  1. Default initial state for all hardware components in an intake session.

### 5. `INCONCLUSIVE` (Violet Purple `#a855f7`)
- **Definition:** Test results or reported symptoms contradict one another (e.g. phone draws normal $2.1\text{ A}$ charging current, but battery percentage fails to increment and haptics click without display output).
- **Rules:**
  1. Advises secondary bench-level testing or escalation to a technician with thermal imaging equipment.

---

## 3. Transition Matrix

| Current State | Input / Event | Target State | Required Payload |
|---|---|---|---|
| `NOT_TESTED` | Problem symptom selected | `SUSPECTED` | Symptom tag matching component |
| `SUSPECTED` | Diagnostic test completed with `FAIL` outcome | `CONFIRMED_FAILED` | `test_id`, `observation`, `measurement_value` |
| `SUSPECTED` | Diagnostic test completed with `PASS` outcome | `HEALTHY_PASSED` | `test_id`, `observation` |
| `SUSPECTED` | Test result ambiguous or incomplete | `INCONCLUSIVE` | Note explaining ambiguity |
| Any | Replaced with verified OEM part & bench verified | `HEALTHY_PASSED` | Part serial / confirmation |
