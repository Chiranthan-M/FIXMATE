# FixMate Device Variant Standard & Regional Architecture
**Standard Revision:** 2.0  
**Effective Date:** 2026-11-06  
**Scope:** Regional Hardware Discrepancies, Motherboard Topology, and Component Manifest Association  

---

## 1. Variant Association Principle

Modern mobile consumer devices, particularly flagship smartphones, exhibit critical internal hardware divergences across geographical distribution markets. 

**Rule of Traceability:** The FixMate hardware catalogue and 3D teardown engine must explicitly bind each component manifest to a specific regional Model SKU. A single generic device identity must never be assumed to represent all internal hardware variations.

---

## 2. iPhone 16 Pro Regional Variant Matrix

| Attribute / Component | Regional Model: A3297 (Global / India / EU / UK) | Regional Model: A3081 (United States) |
|---|---|---|
| **Primary Cellular Baseband** | 5G NR Sub-6GHz + FDD/TDD LTE Bands | 5G NR Sub-6GHz + mmWave (Bands n258, n260, n261) |
| **Physical SIM Tray & Slot** | **Present:** Integrated Nano-SIM spring-loaded card socket (`sim-tray-reader`) | **Absent:** No physical SIM slot. Chassis unpenetrated on left rail. |
| **Internal Void / Spacer** | Populated by physical SIM daughterboard & flex | Occupied by plastic structural spacer & mmWave antenna module |
| **Logic Board Layout** | B2B connector header populated for SIM flex ribbon | Header unpopulated on logic board substrate |
| **Frame Outer Envelope** | $71.45 \times 149.61 \times 8.25\text{ mm}$ with SIM pinhole ejection aperture | $71.45 \times 149.61 \times 8.25\text{ mm}$ without SIM pinhole aperture |
| **mmWave Antenna Window** | Absent | Present on right titanium frame rail |

---

## 3. Disassembly & Teardown Impacts

When disassembling Model A3297 (Global variant):
1. **Mandatory Step 01:** Eject Nano-SIM card tray using a 0.8mm SIM ejector pin prior to prying internal frame. Failure to remove the tray will sheer the retention latch and damage the spring-loaded contact pins.
2. When replacing the main logic board on A3297, the SIM reader interconnect flex must be transferred or mated to the new board.

When servicing Model A3081 (US variant):
1. No SIM ejection step required.
2. The technician must observe additional caution around the mmWave RF feedline routed along the right-hand battery rail.

---

## 4. Platform Representation Contract

In the FixMate UI and API:
- The regional variant selector in `DiagnosticWorkspace` and `DashboardHeader` explicitly switches the loaded kinematic profile (`iphone-16-pro-provisional` vs `iphone-16-pro-us-esim`).
- When `A3081 (US eSIM)` is active, `sim-tray-reader` is omitted from the exploded view and component inventory.
