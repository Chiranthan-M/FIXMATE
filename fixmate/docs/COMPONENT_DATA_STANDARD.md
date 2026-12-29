# FixMate Component Data Standard & Classification Specification
**Standard Version:** 2.0  
**Effective Date:** 2026-11-06  
**Scope:** Universal Hardware Component Modeling, Dimensional Confidence, and Diagnostic Provenance  

---

## 1. Principles of Hardware Data Integrity

FixMate strictly adheres to evidence-based hardware modeling:
1. **No Fabricated Internal Dimensions:** Never invent internal layer thickness, chip pitch, or micro-screw positions simply to force components to add up to outer housing envelope.
2. **Clear Accuracy Classifications:** Every 3D representation must state whether it is a manufacturer-verified exact CAD model, an empirical reverse-engineered approximation, or a partial representation.
3. **Explicit Physical Confidence:** Every measurement must bear a confidence rating: `EXACT`, `MEASURED`, `DERIVED`, `ESTIMATED`, or `UNKNOWN`.
4. **Subsystem Hierarchy:** All components belong to one of seven primary functional smartphone subsystems.

---

## 2. Accuracy Classifications (3D & Visual Assets)

| Tier Classification | Meaning & Criteria | Permissible Uses |
|---|---|---|
| `VERIFIED_EXACT` | Direct OEM dimensional drawing, CAD asset, or CMM / laser micrometer physical scan. Dimensional tolerance $\le \pm 0.05\text{ mm}$. | Production repair instructions, automated kinematic teardowns. |
| `VERIFIED_APPROXIMATION` | Reverse-engineered from high-resolution teardown photographs and published outer dimensions. Internal proportions scaled relative to known fiducials. | Interactive spatial inspection, repair guide step anchors. |
| `PARTIAL_HARDWARE` | Exterior housing and primary modules (e.g. battery, logic board outline) verified, but internal IC chip placements or underlying flex traces simplified. | General troubleshooting and assembly overview. |
| `2D_ONLY` | No reliable 3D CAD mesh available; represented via calibrated orthographic 2D schematic diagram or teardown photograph. | Fallback viewports and schematic inspection. |
| `ASSET_PENDING` | Device metadata and specifications verified, but 3D geometric asset is currently under laboratory review or modeling. | Catalogue listing and diagnostic test execution. |
| `UNAVAILABLE` | Proprietary or unreleased internal architecture; internal hardware view deliberately blocked to prevent misrepresentation. | Exterior identification only. |

---

## 3. Physical Measurement Confidence Tiers

For any dimensional attribute ($X, Y, Z\text{ mm}$, mass in grams, volume in $\text{mm}^3$):

- **`EXACT`**: Published directly in manufacturer design guidelines, regulatory filings (FCC/CE/TRA), or official CAD drawings. (Example: iPhone 16 Pro outer envelope $71.45 \times 149.61 \times 8.25\text{ mm}$).
- **`MEASURED`**: Measured with calibrated digital vernier calipers ($\pm 0.02\text{ mm}$) or micro-balance ($\pm 0.01\text{ g}$) during physical laboratory teardown.
- **`DERIVED`**: Mathematically computed from verified geometric relations (e.g. screen diagonal calculated from active width and height: $\sqrt{66.57^2 + 144.79^2} = 159.36\text{ mm} = 6.274'' \approx 6.3''$).
- **`ESTIMATED`**: Scaled proportionally from calibrated teardown imagery using known reference landmarks. Must document estimation methodology and error margin ($\pm \delta$).
- **`UNKNOWN`**: No reliable measurement available. Recorded as `null` or `unknown`. Never guessed.

---

## 4. Subsystem Hardware Taxonomy (7 Primary Subsystems)

### Subsystem A: Display Subsystem (`display`)
1. **Front Cover Glass (`front-glass`)**: Chemically strengthened ceramic glass outer lens.
2. **OLED Display Panel (`oled-panel`)**: Flexible OLED substrate with micro-lenses.
3. **Touch Digitizer Layer (`touch-digitizer`)**: On-cell capacitive touch sensor mesh.
4. **Display Assembly (`display-assembly`)**: Laminated module combining glass, OLED, and digitizer.
5. **Display Flex Cable (`display-flex`)**: High-speed MIPI DSI interconnect ribbon.
6. **Display Shield Plate & Brackets (`display-shield`)**: Structural backing and EMI grounding.

### Subsystem B: Battery Subsystem (`battery`)
1. **Lithium-Ion Battery Cell (`battery-cell` / `battery`)**: Rechargeable battery pack with pouch enclosure.
2. **Battery Protection Circuit (`battery-bms`)**: Fuel gauge IC, overcurrent protection FETs, NTC thermistor.
3. **Battery Interconnect Flex (`battery-flex`)**: Laser-welded connection tab to main logic board.
4. **Adhesive Pull Tabs (`battery-adhesive`)**: Stretch-release acrylic/elastomeric adhesive strips.

### Subsystem C: Motherboard & Processing Subsystem (`motherboard`)
1. **Main Logic Board PCB (`logic-board`)**: Multi-layer stacked substrate (Interposer architecture).
2. **Processor / SoC (`soc-processor`)**: Application processor with integrated neural engine (e.g. A18 Pro).
3. **RAM / Memory (`system-ram`)**: LPDDR5X SDRAM package PoP stacked atop SoC.
4. **Storage NAND (`nand-storage`)**: Non-volatile NVMe/UFS flash memory package.
5. **Power Management IC (`pmic`)**: Multi-channel voltage regulator supplying SoC power rails.
6. **Charging / Fuel Gauge IC (`charging-ic`)**: USB-PD controller and high-efficiency buck charger.
7. **EMI Shielding Cans (`board-shields`)**: Solder-mounted or clip-on stainless steel EMI shields.

### Subsystem D: Camera Subsystem (`camera`)
1. **Main Wide Camera Module (`main-camera`)**: 48MP primary sensor with sensor-shift OIS.
2. **Ultra-Wide Camera Module (`ultrawide-camera`)**: 48MP secondary sensor with macro autofocus.
3. **Telephoto Camera Module (`telephoto-camera`)**: Tetraprism 5x optical zoom module.
4. **Front TrueDepth Camera (`front-camera`)**: 12MP selfie camera module.
5. **LiDAR Scanner (`lidar-sensor`)**: Time-of-flight VCSEL laser transmitter and SPAD receiver.
6. **Sapphire Lens Covers (`camera-lenses`)**: Anti-reflective coated sapphire crystal lenses.

### Subsystem E: Charging Subsystem (`charging`)
1. **USB-C Port Assembly (`usbc-port`)**: Surface-mounted 24-pin reversible receptacle.
2. **Bottom Sub-Board Flex (`charging-flex`)**: Flexible PCB routing VBUS, CC1/CC2, and data lines.
3. **Wireless Charging Coil (`wireless-coil`)**: Copper induction coil tuned to 15W Qi2/MagSafe.
4. **NFC Antenna (`nfc-antenna`)**: Near-field loop antenna surrounding wireless coil.

### Subsystem F: Audio Subsystem (`audio`)
1. **Earpiece Speaker (`earpiece-speaker`)**: Top acoustically sealed micro-transducer.
2. **Bottom Loudspeaker Box (`loudspeaker`)**: Tuned acoustic cavity resonator with foam beads.
3. **Microphone Array (`mic-array`)**: Studio-quality beamforming MEMS microphones (3 to 4 locations).
4. **Taptic Engine / Haptic Motor (`taptic-engine`)**: Linear resonant actuator for tactile feedback.

### Subsystem G: Sensors & Supporting Hardware (`sensors`)
1. **Proximity & Ambient Light Sensor (`proximity-sensor`)**: IR emitter and photodiode package.
2. **TrueDepth Dot Projector (`dot-projector`)**: Structured light IR projector for biometric authentication.
3. **Inertial Measurement Unit (`imu-sensor`)**: Combined 3-axis accelerometer and 3-axis gyroscope.
4. **Physical SIM Reader (`sim-tray-reader`)**: Present on Global regional variants (e.g. A3297); omitted on US eSIM variants.
5. **Structural Chassis Frame (`titanium-frame` / `midplate`)**: Grade 5 titanium outer band bonded to aluminum substructure.
6. **Back Glass Cover (`back-glass`)**: Textured frosted back glass panel with MagSafe magnet array.

---

## 5. Schema Contract

Each component JSON payload in the API conforms to:
```typescript
interface DeviceComponentManifest {
  component_key: string;
  name: string;
  subsystem: 'display' | 'battery' | 'camera' | 'motherboard' | 'charging' | 'audio' | 'sensors' | 'frame';
  classification: 'service-part' | 'inspection-layer' | 'fastener';
  accuracy_level: 'VERIFIED_EXACT' | 'VERIFIED_APPROXIMATION' | 'PARTIAL_HARDWARE' | '2D_ONLY' | 'ASSET_PENDING' | 'UNAVAILABLE';
  confidence_status: 'exact' | 'measured' | 'derived' | 'estimated' | 'unknown';
  dimensions_mm: {
    width?: number;
    height?: number;
    thickness?: number;
    mass_grams?: number;
    uncertainty_mm?: number;
  };
  material_spec: {
    base_material: string;
    roughness: number; // minimum 0.45 for metals
    metalness: number;
    color: string;
    opacity?: number;
    transparent?: boolean;
  };
  is_serviceable: boolean;
  replacement_difficulty: 'Easy' | 'Moderate' | 'Difficult' | 'Pro Only';
  oem_part_number?: string;
  estimated_cost_usd?: number;
  common_failure_symptoms: string[];
  diagnostic_test_ids: string[];
  safety_warnings: string[];
  source_title: string;
  citation: string;
  last_verified: string;
}
```
