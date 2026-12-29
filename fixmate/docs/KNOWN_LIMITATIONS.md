# FixMate Known Limitations & Engineering Disclaimers
**Document Revision:** 2.0  
**Effective Date:** 2026-11-06  

---

## 1. 3D Geometric Representation Limitations

1. **Procedural Geometry vs. High-Precision CAD:**
   - 3D models for the iPhone 16 Pro, Samsung Galaxy S24 Ultra, and Google Pixel 9 Pro are rendered using calibrated procedural Three.js meshes and high-resolution canvas textures.
   - While primary bounding dimensions ($X, Y, Z$), camera plateau elevations, and component anchors match published OEM service drawings, micro-features (such as internal screw thread pitches, flex cable fold radii, and silicon die wire-bonds) are simplified representations.
2. **Chip-Level Silicon Topography:**
   - In accordance with the project integrity directive, individual IC chip footprints and capacitor solder joints on the logic board interposer are represented as verified assembly layers (`board-shields`, `logic-board`, `soc-processor`). FixMate does not invent unverified micro-trace routings or speculative BGA ball patterns.
3. **Asset Coverage Tiers:**
   - Flagship devices possess `VERIFIED_EXACT` or `VERIFIED_APPROXIMATION` 3D internal teardown models.
   - Devices in the expanded catalog without 3D CAD models present honest fallback representations (`2D_ONLY` or `ASSET_PENDING`) rather than substituting misleading generic geometries.

---

## 2. Diagnostics & Failure Detection Engine Limitations

1. **Non-Intrusive vs. Destructive Testing:**
   - The diagnostic test library distinguishes between non-intrusive tests (e.g. USB-PD multimeter readings, capacitive touch grid traces, optical camera shakes) and invasive tests (e.g. diode mode micro-probing, VDD_MAIN voltage injection).
   - FixMate cannot physically execute electrical measurements itself; it relies on the technician or user recording objective readings into the evidence inputs.
2. **Zero False Confirmation Guarantee:**
   - The engine will strictly refuse to mark a component `CONFIRMED_FAILED` based merely on symptom correlation or LLM text generation. If no test has been recorded, the component remains `SUSPECTED` or `NOT_TESTED`.
3. **Lithium Battery Thermal Runaway Risks:**
   - Although FixMate provides step-by-step safety instructions (e.g. electrochemical debonding protocols), handling physically damaged or punctured lithium-ion cells presents inherent fire risks. Physical repairs must always be conducted with appropriate personal protective equipment (PPE) and a dry sand bucket accessible.

---

## 3. Structural Bending Simulation Disclaimer

1. **Euler-Bernoulli Beam Simplification:**
   - The bending stress demonstration in the 3D studio applies an empirical Euler-Bernoulli beam calculation across the device's composite titanium-aluminum-glass cross-section.
   - **Disclaimer:** This is an interactive educational demonstration of load distribution and stress concentration. It is **not** a validated finite element analysis (FEA) solver and must not be used as an engineering safety certification for real-world drop or crush resistance.
