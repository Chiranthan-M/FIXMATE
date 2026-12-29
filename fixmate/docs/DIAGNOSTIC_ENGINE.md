# FixMate Hardware Failure Detection Engine
**Engine Architecture:** Deterministic Rule-Based Inference + RAG Grounded Intelligence  
**Document Revision:** 2.0  
**Effective Date:** 2026-11-06  

---

## 1. Engine Architecture

The FixMate Hardware Failure Detection Engine is built on a 9-step evidence pipeline:

```mermaid
flowchart LR
    S1["1. Select Device SKU & Variant"] --> S2["2. Select Problem Category"]
    S2 --> S3["3. Symptom Checklist"]
    S3 --> S4["4. Diagnostic Test Execution"]
    S4 --> S5["5. Evidence Capture (Values, Photos)"]
    S5 --> S6["6. Candidate Ranking Engine"]
    S6 --> S7["7. Status Evaluation (No False Confirms)"]
    S7 --> S8["8. 3D Model Synchronization"]
    S8 --> S9["9. Launch Step-by-Step Repair Guide"]
```

---

## 2. Evaluation Rules & Logic

### 2.1 Multi-Candidate Generation
When a problem category is chosen (e.g. `charging`, `battery_power`, `display_touch`), the engine retrieves:
1. Primary affected components (e.g. for charging: `charging-port`, `battery`, `motherboard`, `wireless-coil`).
2. Sibling and upstream dependencies (e.g. logic board PMIC, battery BMS).

### 2.2 Evidence Weighting
Each component candidate is scored based on:
$$\text{Score} = \sum w_i \cdot E_i$$
Where:
- $E_{\text{symptom}}$: Direct symptom match ($+20\text{ pts}$)
- $E_{\text{observation}}$: Visual defect observed (e.g. swollen battery, cracked glass) ($+30\text{ pts}$)
- $E_{\text{test\_fail}}$: Objective diagnostic instrument failure ($+50\text{ pts}$ $\rightarrow$ triggers `CONFIRMED_FAILED`)
- $E_{\text{test\_pass}}$: Objective diagnostic instrument pass (triggers `HEALTHY_PASSED`, resets priority to bottom)

### 2.3 Contradiction & Ambiguity Detection
If a test passes but a symptom persists (e.g., USB port draws $2.2\text{ A}$ at $9\text{V}$, yet battery fails to charge), the engine marks the charging port `HEALTHY_PASSED` and elevates the downstream battery and PMIC to `SUSPECTED` or `INCONCLUSIVE`, prompting a second-tier test.

### 2.4 Safety Gating
If a user selects a procedure marked `is_technician_only=True`, the engine renders a prominent safety warning banner and prevents non-technician users from performing dangerous live circuit probing.
