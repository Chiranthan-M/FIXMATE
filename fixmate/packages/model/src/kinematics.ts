import type {
  ComponentDefinition,
  DeviceProfile,
  EvaluatedComponent,
  FixMateFrame,
  Rotation3D,
  SubsystemGroup,
  SubsystemMetric,
  TourPose,
  TourStageExplanation,
  Vector3D
} from './schema.ts';
import { evaluateBendingStress } from './stress.ts';

/**
 * Utility: Clamp value to [min, max]
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Standard cubic smoothstep easing function
 * e = u^2 * (3 - 2u) for u in [0, 1]
 * Provides C1 continuity at bounds with zero derivative at endpoints.
 */
export function smoothstep(u: number): number {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Vector3D Linear Interpolation
 */
export function lerpVector3D(a: Vector3D, b: Vector3D, t: number): Vector3D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t
  };
}

/**
 * Rotation3D Linear Interpolation
 */
export function lerpRotation3D(a: Rotation3D, b: Rotation3D, t: number): Rotation3D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t
  };
}

/**
 * Calculate Euclidean distance between two 3D vectors in mm
 */
export function distance3D(a: Vector3D, b: Vector3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Pure Fastener Unthreading Torque Calculation
 * Breakaway peak at lambda = 0, decaying exponentially as threads unseat.
 */
export function computeTorqueCnm(localProgress01: number, nominalTorqueCnm: number = 8.5): number {
  if (localProgress01 <= 0) return nominalTorqueCnm;
  if (localProgress01 >= 1) return 0.0;
  if (localProgress01 < 0.15) {
    const spike = 1.0 + 0.35 * Math.sin((localProgress01 / 0.15) * Math.PI);
    return Number((nominalTorqueCnm * spike).toFixed(2));
  }
  const decay = Math.pow(1 - (localProgress01 - 0.15) / 0.85, 2.5);
  return Number((nominalTorqueCnm * decay).toFixed(2));
}

/**
 * Pure Adhesive Debonding Force (Newtons)
 * Simulates stretch-release pull-tab shear resistance and PSA yield curve.
 */
export function computeAdhesiveForceN(localProgress01: number, peakForceN: number = 22.0): number {
  if (localProgress01 <= 0 || localProgress01 >= 1) return 0.0;
  const shape = Math.sin(localProgress01 * Math.PI) * Math.exp(-2.2 * localProgress01);
  return Number((peakForceN * shape * 2.8).toFixed(2));
}

/**
 * Pure Board-to-Board (B2B) Connector Unmating Force (Newtons)
 * High tactile snap force during initial pry travel (0 to 0.2), dropping to 0 N once disengaged.
 */
export function computeConnectorForceN(localProgress01: number, peakForceN: number = 8.0): number {
  if (localProgress01 <= 0 || localProgress01 >= 0.25) return 0.0;
  const snap = Math.sin((localProgress01 / 0.25) * Math.PI);
  return Number((peakForceN * snap).toFixed(2));
}

/**
 * Evaluate single component kinematics deterministically from progress01
 */
export function evaluateComponent(
  comp: ComponentDefinition,
  progress01: number,
  focusedSubsystem: SubsystemGroup | null = null,
  cutaway: boolean = false
): EvaluatedComponent {
  const [start, end] = comp.stepInterval;
  const clampedProgress = clamp(progress01, 0, 1);

  // Structural anchor frame check
  if (start === 0 && end === 0) {
    const isCutawayPiece = Boolean(cutaway && comp.cutawayShellPiece);
    const isDimmed = Boolean(focusedSubsystem && comp.subsystem !== focusedSubsystem);
    return {
      id: comp.id,
      name: comp.name,
      label: comp.label,
      subsystem: comp.subsystem,
      classification: comp.classification,
      isSolderedToBoard: Boolean(comp.isSolderedToBoard),
      position: { ...comp.homeTransform.position },
      rotation: { ...comp.homeTransform.rotation },
      displacementMm: 0,
      localProgress01: 0,
      isSeated: true,
      isExtracted: false,
      isVisible: !isCutawayPiece,
      isCutawayHidden: isCutawayPiece,
      isDimmed,
      isFocused: focusedSubsystem === comp.subsystem,
      color: comp.material.color,
      opacity: isDimmed ? 0.2 : (isCutawayPiece ? 0.0 : comp.material.opacity),
      roughness: Math.max(0.45, comp.material.roughness), // Strictly enforce no metal roughness < 0.45
      metalness: comp.material.metalness,
      hasDarkOutline: Boolean(comp.material.hasDarkOutline),
      labelAnchorWorld: { ...comp.anchors.labelPin },
      activeTorqueCnm: comp.fastener ? comp.fastener.nominalTorqueCnm : 0,
      activeAdhesiveForceN: 0,
      activeConnectorForceN: 0,
      provenance: comp.provenance
    };
  }

  // Normalized local progress u in [0, 1]
  const intervalSpan = Math.max(0.0001, end - start);
  const u = clamp((clampedProgress - start) / intervalSpan, 0, 1);
  
  // Smoothstep easing e = u^2 * (3 - 2u)
  const e = smoothstep(u);

  // Position interpolation
  let pos: Vector3D;
  if (comp.intermediateWaypoints && comp.intermediateWaypoints.length > 0 && e > 0 && e < 1) {
    // Intermediate waypoint interpolation
    const wp = comp.intermediateWaypoints[0];
    if (e < 0.5) {
      pos = lerpVector3D(comp.homeTransform.position, wp, e * 2);
    } else {
      pos = lerpVector3D(wp, comp.terminalPosition, (e - 0.5) * 2);
    }
  } else {
    pos = lerpVector3D(comp.homeTransform.position, comp.terminalPosition, e);
  }

  // Rotation interpolation (fasteners spin by terminalRotation)
  const rot = lerpRotation3D(comp.homeTransform.rotation, comp.terminalRotation, e);

  // Displacement metric from seated home position in mm
  const displacementMm = Number(distance3D(pos, comp.homeTransform.position).toFixed(2));
  const isSeated = displacementMm < 0.01;
  const isExtracted = u >= 0.999;

  // Visual cutaway and focus dimming
  const isCutawayPiece = Boolean(cutaway && comp.cutawayShellPiece);
  const isFocused = focusedSubsystem === comp.subsystem;
  const isDimmed = Boolean(focusedSubsystem && !isFocused);

  // Telemetry forces
  let activeTorque = 0;
  let activeAdhesive = 0;
  let activeConnector = 0;

  if (comp.fastener) {
    activeTorque = computeTorqueCnm(u, comp.fastener.nominalTorqueCnm);
  }
  if (comp.isAdhesive && comp.adhesivePeakForceN) {
    activeAdhesive = computeAdhesiveForceN(u, comp.adhesivePeakForceN);
  }
  if (comp.connector) {
    activeConnector = computeConnectorForceN(u, comp.connector.peakMatingForceN);
  }

  // Label anchor follows current interpolated position
  const labelAnchorWorld: Vector3D = {
    x: comp.anchors.labelPin.x + (pos.x - comp.homeTransform.position.x),
    y: comp.anchors.labelPin.y + (pos.y - comp.homeTransform.position.y),
    z: comp.anchors.labelPin.z + (pos.z - comp.homeTransform.position.z)
  };

  return {
    id: comp.id,
    name: comp.name,
    label: comp.label,
    subsystem: comp.subsystem,
    classification: comp.classification,
    isSolderedToBoard: Boolean(comp.isSolderedToBoard),
    position: pos,
    rotation: rot,
    displacementMm,
    localProgress01: Number(u.toFixed(3)),
    isSeated,
    isExtracted,
    isVisible: !isCutawayPiece,
    isCutawayHidden: isCutawayPiece,
    isDimmed,
    isFocused,
    color: comp.material.color,
    opacity: isDimmed ? 0.15 : (isCutawayPiece ? 0.0 : comp.material.opacity),
    roughness: Math.max(0.45, comp.material.roughness), // Strictly enforce no metal roughness < 0.45
    metalness: comp.material.metalness,
    hasDarkOutline: Boolean(comp.material.hasDarkOutline),
    labelAnchorWorld,
    activeTorqueCnm: activeTorque,
    activeAdhesiveForceN: activeAdhesive,
    activeConnectorForceN: activeConnector,
    provenance: comp.provenance
  };
}

/**
 * Pure Teardown Evaluator:
 * evaluateTeardown(profile, progress01) -> component transforms and visibility
 */
export function evaluateTeardown(
  profile: DeviceProfile,
  progress01: number,
  focusedSubsystem: SubsystemGroup | null = null,
  cutaway: boolean = false
): Record<string, EvaluatedComponent> {
  const result: Record<string, EvaluatedComponent> = {};
  for (const comp of profile.components) {
    result[comp.id] = evaluateComponent(comp, progress01, focusedSubsystem, cutaway);
  }
  return result;
}

/**
 * Synthesizes comprehensive, synchronized engineering tour commentary and repair guidelines
 * for every device profile across the 4 key disassembly phases.
 */
export function generateTourStageExplanation(profile: DeviceProfile | undefined, stageIndex: number): TourStageExplanation {
  const devName = profile?.name || 'Hardware';
  const brand = profile?.brand || 'OEM';
  const id = profile?.id || '';

  // Extract relevant component names from this profile
  const displayParts = profile?.components.filter(c => c.subsystem === 'display' || c.subsystem === 'frame').map(c => c.name) || ['Display Assembly', 'Exterior Frame'];
  const batteryParts = profile?.components.filter(c => c.subsystem === 'battery' || c.subsystem === 'charging').map(c => c.name) || ['Battery Cell', 'Power Delivery Subsystem'];
  const logicParts = profile?.components.filter(c => c.subsystem === 'motherboard').map(c => c.name) || ['Main Logic Board', 'Thermal Dissipation Matrix'];
  const modularParts = profile?.components.filter(c => c.subsystem === 'camera' || c.subsystem === 'speaker' || c.subsystem === 'sensors').map(c => c.name) || ['Camera Optics Array', 'Acoustic Subsystem'];

  // iPhone 16 Pro
  if (id.includes('iphone-16-pro')) {
    if (stageIndex === 0) {
      return {
        stageNumber: 1,
        stageCount: 4,
        phaseName: 'Exterior & Display Separation',
        headline: 'Stage 1: Aerospace Titanium & Super Retina XDR Separation',
        fullExplanation: 'The iPhone 16 Pro features a Grade 5 Titanium perimeter enclosure solid-state diffusion bonded to a 100% recycled aluminum internal substructure. The Super Retina XDR OLED display boasts an ultra-thin 1.44mm active bezel and Ceramic Shield glass. Disassembly requires thermal debonding at 75°C to soften the pressure-sensitive perimeter adhesive before suction extraction.',
        focusSubsystem: 'display',
        keyPartsInView: displayParts.slice(0, 4),
        serviceGuidelines: 'Heat perimeter to 75°C for 4 minutes. Engage heavy-duty suction cup on lower third of display. Insert plastic pick ≤ 2.0mm to avoid severing the display flex cable at the left chassis edge.',
        torqueOrThermalSpec: '75°C Thermal Bed / 0.28 cN·m Torx Plus',
        safetyAlert: 'Never use metallic pry tools near OLED substrate. Exceeding 80°C risks polarizing layer discoloration.',
        requiredTools: ['Thermal Heat Mat / Heat Gun', 'Precision Suction Cup', 'Anti-Static Opening Picks', 'Torx Plus Screwdriver']
      };
    }
    if (stageIndex === 1) {
      return {
        stageNumber: 2,
        stageCount: 4,
        phaseName: 'Battery Unit & Electrical Isolation',
        headline: 'Stage 2: Laser-Welded Stainless Steel Battery Isolation',
        fullExplanation: 'Apple introduces a laser-welded stainless steel enclosure for the 3,582 mAh (13.94 Wh) battery cell to optimize heat dissipation toward the frame. The battery is secured with electrically-debondable adhesive released by applying a low-voltage 9V pulse (or standard stretch-release tabs). Disconnecting the BMS power flex is mandatory before servicing internal silicon.',
        focusSubsystem: 'battery',
        keyPartsInView: batteryParts.slice(0, 4),
        serviceGuidelines: 'Isolate the battery connector immediately using an ESD-safe nylon spudger. Connect 9V debonding leads to positive terminal and chassis ground for 90 seconds to release adhesive cleanly without mechanical force.',
        torqueOrThermalSpec: '9V DC Electrical Release / 3,582 mAh Cell',
        safetyAlert: 'CRITICAL RULE #1: Disconnect battery BMS before touching logic boards. Never bend or puncture the battery cell.',
        requiredTools: ['ESD Pointed Nylon Spudger', '9V Debonding Kit / Pull-Tab Tweezers', 'Battery Extraction Tray', 'Fire-Safe LiPo Bag']
      };
    }
    if (stageIndex === 2) {
      return {
        stageNumber: 3,
        stageCount: 4,
        phaseName: 'Logic Board & Silicon Architecture',
        headline: 'Stage 3: A18 Pro 3nm Silicon & Graphene Thermal Conduction',
        fullExplanation: 'At the heart of the chassis lies the A18 Pro processor manufactured on a 3nm process, paired with 8GB LPDDR5X RAM and high-speed NVMe storage. Thermal energy is dissipated through laser-cut graphite sheets and a copper thermal conduit leading to the unibody frame. The multi-layer logic board is secured by precision Tri-Point standoff screws.',
        focusSubsystem: 'motherboard',
        keyPartsInView: logicParts.slice(0, 4),
        serviceGuidelines: 'Map all standoff and grounding screws carefully to avoid long-screw damage into PCB traces. Disconnect micro-coaxial 5G antenna cables with specialized curved tweezers.',
        torqueOrThermalSpec: '0.28 cN·m Grounding Standoff Torque',
        safetyAlert: 'Anti-static wrist strap mandatory. Stray ESD discharges can permanently degrade high-speed 3nm transistor gates.',
        requiredTools: ['Tri-Point Y000 Driver', 'Standoff Driver (M1.4)', 'Anti-Static ESD Wrist Strap', 'Micro-Coaxial Disconnect Tool']
      };
    }
    return {
      stageNumber: 4,
      stageCount: 4,
      phaseName: 'Optics, Subsystems & Reassembly',
      headline: 'Stage 4: 48MP Fusion Optics, 5x Tetraprism & IP68 Resealing',
      fullExplanation: 'The imaging plateau houses a 48MP Fusion sensor with 2nd-gen sensor-shift OIS, a 48MP Ultra Wide sensor, and a 5x tetraprism periscope telephoto module. Below sits the high-frequency Taptic Engine and stereo speaker acoustic chamber. Reassembly requires scraping old adhesive, installing a pre-cut OEM gasket press, and diagnostic calibration.',
      focusSubsystem: 'camera',
      keyPartsInView: modularParts.slice(0, 4),
      serviceGuidelines: 'Never touch camera optical lenses directly. Clean perimeter frame channels with 99% isopropyl alcohol, install a fresh IP68 die-cut waterproof seal, and torque all fasteners in cross-diagonal sequence.',
      torqueOrThermalSpec: '0.35 cN·m Perimeter Torque / IP68 Ingress Seal',
      safetyAlert: 'Contaminating the LiDAR optical emitter with finger oils degrades depth mapping and autofocus accuracy.',
      requiredTools: ['Pre-Cut OEM Gasket Press', 'Lint-Free Optical Swabs', '99% Isopropyl Alcohol', 'Calibrated Torque Driver']
    };
  }

  // Samsung Galaxy S24 Ultra
  if (id.includes('s24-ultra') || id.includes('samsung-galaxy-s24-ultra')) {
    if (stageIndex === 0) {
      return {
        stageNumber: 1,
        stageCount: 4,
        phaseName: 'Exterior & Gorilla Armor Display',
        headline: 'Stage 1: Flat Corning Gorilla Armor & Grade 2 Titanium Frame',
        fullExplanation: 'The Galaxy S24 Ultra departs from curved edges, implementing a completely flat 6.8-inch Dynamic AMOLED 2X display protected by Corning Gorilla Armor, which reduces surface reflections by 75%. The chassis utilizes Grade 2 Titanium rails surrounding an aluminum midframe. Perimeter debonding requires heating the rear glass at 80°C.',
        focusSubsystem: 'display',
        keyPartsInView: displayParts.slice(0, 4),
        serviceGuidelines: 'Heat rear perimeter at 80°C for 4 minutes. Slice adhesive with plastic pick along sides, staying clear of the NFC and wireless charging coil located directly beneath the rear glass.',
        torqueOrThermalSpec: '80°C Hot Bed / Phillips #00 Screws Throughout',
        safetyAlert: 'Avoid inserting metal spudgers past 3mm along right rail to prevent slicing the volume/power flex interconnect.',
        requiredTools: ['Heat Plate / Gun (80°C)', 'Heavy-Duty Suction Plier', 'Plastic Opening Cards', 'Phillips #00 Driver']
      };
    }
    if (stageIndex === 1) {
      return {
        stageNumber: 2,
        stageCount: 4,
        phaseName: 'Battery Unit & Pull-Pouch',
        headline: 'Stage 2: 5,000 mAh High-Density Cell & Pull-Pouch Mechanism',
        fullExplanation: 'Power is supplied by a massive 5,000 mAh (19.4 Wh) lithium-ion cell supporting 45W wired and 15W wireless charging. Samsung integrates a specialized plastic pull-pouch tab system that allows adhesive release without needing isopropyl alcohol bath or volatile chemical solvents.',
        focusSubsystem: 'battery',
        keyPartsInView: batteryParts.slice(0, 4),
        serviceGuidelines: 'Unseat the battery interconnect ribbon cable first using a plastic pry tool. Firmly grasp the clear pull-pouch tab and peel smoothly upward at a 45-degree angle to free the cell from the aluminum cavity.',
        torqueOrThermalSpec: '5,000 mAh (19.4 Wh) / 45W Fast-Charge Spec',
        safetyAlert: 'Never heat the battery directly above 70°C. Never pry directly under the battery using steel drivers.',
        requiredTools: ['Plastic Pry Tool', 'Pull-Pouch Extraction Gripper', 'Battery Test Harness', 'Safety Goggles']
      };
    }
    if (stageIndex === 2) {
      return {
        stageNumber: 3,
        stageCount: 4,
        phaseName: 'Silicon & Vapor Chamber',
        headline: 'Stage 3: Snapdragon 8 Gen 3 for Galaxy & 1.9x Vapor Chamber',
        fullExplanation: 'Powered by the customized Qualcomm Snapdragon 8 Gen 3 for Galaxy, thermal management is handled by an enlarged vapor chamber 1.9x larger than its predecessor. Phase-change liquid circulation inside the copper wick matrix channels thermal spikes away from the CPU toward the titanium exterior.',
        focusSubsystem: 'motherboard',
        keyPartsInView: logicParts.slice(0, 4),
        serviceGuidelines: 'Remove 17 identical Phillips #00 screws securing the wireless coil and motherboard shielding bracket. Disconnect front camera, display ribbon, and S-Pen sensor flex.',
        torqueOrThermalSpec: '17x Phillips #00 Screws / 0.30 cN·m Torque',
        safetyAlert: 'Disconnect S-Pen sensor sleeve ribbon cable gently to avoid tearing the high-precision inductive digitizer circuit.',
        requiredTools: ['Phillips #00 Precision Screwdriver', 'ESD Tweezers', 'Thermal Paste Applicator', 'Grounding Mat']
      };
    }
    return {
      stageNumber: 4,
      stageCount: 4,
      phaseName: 'Optics, S-Pen & Modular Resealing',
      headline: 'Stage 4: 200MP ISOCELL Optics, 5x Periscope & S-Pen Unit',
      fullExplanation: 'The optics array features a 200MP primary sensor with adaptive pixel binning, accompanied by a 50MP 5x periscope telephoto module with optical image stabilization (OIS). The modular S-Pen silo, bottom loudspeaker, and USB-C 3.2 daughterboard are easily replaceable as individual modules.',
      focusSubsystem: 'camera',
      keyPartsInView: modularParts.slice(0, 4),
      serviceGuidelines: 'Inspect camera module gaskets for particulate dust before seating. Clean S-Pen channel, apply fresh die-cut perimeter adhesive, and clamp for 15 minutes at room temperature.',
      torqueOrThermalSpec: 'IP68 1.5m Water Resistance / 15-Min Clamp Cycle',
      safetyAlert: 'Ensure OIS camera gyro mechanism is not exposed to strong neodymium magnets during workstation handling.',
      requiredTools: ['OEM Die-Cut Adhesive Kit', 'Air Blower / Cleanroom Swab', 'Adhesive Clamp Jig', 'Digital Calipers']
    };
  }

  // Steam Deck OLED
  if (id.includes('steam-deck') || id.includes('valve-steam-deck-oled')) {
    if (stageIndex === 0) {
      return {
        stageNumber: 1,
        stageCount: 4,
        phaseName: 'Chassis & Rear Shell Extraction',
        headline: 'Stage 1: High-Impact Polycarbonate Chassis & Torx Fasteners',
        fullExplanation: 'Valve designed the Steam Deck OLED with high repairability in mind. The rear enclosure is held by 8 Torx T6 screws into metal-threaded inserts (replacing self-tapping plastic threads). The outer ergonomic contours accommodate custom shoulder buttons and thumbstick wells.',
        focusSubsystem: 'frame',
        keyPartsInView: displayParts.slice(0, 4),
        serviceGuidelines: 'Remove MicroSD card first! Unscrew 8 Torx T6 screws (4 long outer, 4 short inner). Use plastic pick along seam starting at shoulder trigger seam to disengage retaining clips.',
        torqueOrThermalSpec: '8x Torx T6 Fasteners / 0.25 cN·m Torque',
        safetyAlert: 'CRITICAL: If MicroSD card is not ejected before opening the shell, it will snap in half upon rear cover removal.',
        requiredTools: ['Torx T6 Screwdriver', 'Plastic Prying Pick', 'MicroSD Ejection Tool', 'Screw Organizer Tray']
      };
    }
    if (stageIndex === 1) {
      return {
        stageNumber: 2,
        stageCount: 4,
        phaseName: 'Battery Isolation & Modular Power',
        headline: 'Stage 2: 50 Wh 3-Cell Battery & Metal Shielding Barrier',
        fullExplanation: 'The Steam Deck OLED upgrades power to a 50 Wh 3-cell battery pack, providing 3-12 hours of gameplay. It is shielded by a stamped aluminum thermal barrier secured by Torx screws, with a designated pull tab for the high-current mainboard power cable.',
        focusSubsystem: 'battery',
        keyPartsInView: batteryParts.slice(0, 4),
        serviceGuidelines: 'Remove 3 metal shield screws (one under foil tape). Disconnect battery cable pull-tab straight out towards the battery pack before removing any heatsink components.',
        torqueOrThermalSpec: '50 Wh / 3-Cell Li-ion Architecture',
        safetyAlert: 'Disconnect battery cable before touching heatsink screws. Accidental contact between copper heatpipe and live traces will short the APU.',
        requiredTools: ['Plastic Pry Tool', 'Torx T6 Driver', 'ESD Tweezers', 'Insulated Mat']
      };
    }
    if (stageIndex === 2) {
      return {
        stageNumber: 3,
        stageCount: 4,
        phaseName: 'Silicon & Active Thermal Cooler',
        headline: 'Stage 3: 6nm AMD Sephiroth APU & Centrifugal Blower System',
        fullExplanation: 'The mainboard features a custom 6nm AMD "Sephiroth" APU combining 4 Zen 2 cores with 8 RDNA 2 compute units and 16GB LPDDR5 RAM. An ultra-quiet centrifugal fan draws air through the intake grille and exhausts heat across a copper fin stack linked by sintered heatpipes.',
        focusSubsystem: 'motherboard',
        keyPartsInView: logicParts.slice(0, 4),
        serviceGuidelines: 'Undo 3 spring-loaded heatsink screws in alternating quarter-turns. Clean old thermal paste with IPA 99% and reapply high-performance non-conductive paste.',
        torqueOrThermalSpec: '3x Spring-Loaded Screws / Phase-Change TIM',
        safetyAlert: 'Hold fan blades stationary with a spudger when blowing compressed air; overspinning generates reverse EMF that damages motherboard diodes.',
        requiredTools: ['High-Performance Thermal Paste', 'Torx T6 Driver', 'Compressed Air Canister', 'Lint-Free Swabs']
      };
    }
    return {
      stageNumber: 4,
      stageCount: 4,
      phaseName: 'OLED Display & Modular Controls',
      headline: 'Stage 4: 7.4" 90Hz HDR OLED & Modular Hall Thumbstick Hubs',
      fullExplanation: 'The 7.4-inch 90Hz HDR OLED panel delivers 1,000 nits peak brightness. Thumbsticks and trackpads are mounted on independent modular daughterboards, making stick replacement and drift repair exceptionally easy. Valve scores an outstanding 9/10 for consumer serviceability.',
      focusSubsystem: 'display',
      keyPartsInView: modularParts.slice(0, 4),
      serviceGuidelines: 'Thumbstick boards require removing 3 Torx screws each. Unseat ZIF ribbon connectors with extreme care by lifting the locking gate, never pulling on the cable itself.',
      torqueOrThermalSpec: '9/10 Repairability Rating / Modular Zero-Solder Sticks',
      safetyAlert: 'Ensure capacitive thumbstick top sensor wire is unlatched before pulling thumbstick module away from housing.',
      requiredTools: ['ZIF Connector Spudger', 'Torx T6 Driver', 'Precision Tweezers', 'Calibration Utility']
    };
  }

  // PS5 Slim
  if (id.includes('ps5') || id.includes('sony-playstation-5-slim')) {
    if (stageIndex === 0) {
      return {
        stageNumber: 1,
        stageCount: 4,
        phaseName: 'Wing Panels & Optical Drive',
        headline: 'Stage 1: Tool-Less Dual Wing Plates & Detachable Ultra HD Drive',
        fullExplanation: 'The PlayStation 5 Slim introduces a 4-panel split enclosure that detaches tool-free by lifting the rear corner and sliding forward. The modular Ultra HD Blu-ray optical drive can be disconnected and swapped in seconds using a single-action friction-pin connector mechanism.',
        focusSubsystem: 'frame',
        keyPartsInView: displayParts.slice(0, 4),
        serviceGuidelines: 'Place console flat on soft cloth. Lift rear corner of upper white panel until friction pins pop, then slide horizontally towards front. Optical drive unplugs with gentle upward lift.',
        torqueOrThermalSpec: 'Tool-Less Quick Release / Modular Friction Pins',
        safetyAlert: 'Never use metal screwdrivers to pry wing panels; panels are engineered to detach with hand pressure alone.',
        requiredTools: ['Soft Workbench Mat', 'Plastic Spudger (Optional)', 'Clean Gloves']
      };
    }
    if (stageIndex === 1) {
      return {
        stageNumber: 2,
        stageCount: 4,
        phaseName: 'High-Velocity Blower & Power Supply',
        headline: 'Stage 2: 370W Internal Power Supply & 120mm Radial Blower Fan',
        fullExplanation: 'Cooling is driven by a massive 120mm multi-blade radial fan enclosed in a high-flow shroud. The integrated 370W power supply unit is tucked beneath the mainboard chassis, protected by high-voltage dielectric isolation tape.',
        focusSubsystem: 'battery',
        keyPartsInView: batteryParts.slice(0, 4),
        serviceGuidelines: 'Remove fan connector cover using Torx T8 Security driver. Unplug 4-wire fan PWM connector with needle-nose ESD tweezers before removing 4 perimeter chassis screws.',
        torqueOrThermalSpec: 'Torx T8 Security (Tamper-Resistant) / 370W Supply',
        safetyAlert: 'WARNING: Power supply capacitors can hold lethal charges. Allow console to sit unplugged for 30 minutes before PSU servicing.',
        requiredTools: ['Torx T8 Security Screwdriver', 'ESD Tweezers', 'Anti-Static Blower Brush', 'Insulated Gloves']
      };
    }
    if (stageIndex === 2) {
      return {
        stageNumber: 3,
        stageCount: 4,
        phaseName: 'Liquid Metal & APU Architecture',
        headline: 'Stage 3: 6nm Oberon Plus APU with Liquid Metal Thermal Barrier',
        fullExplanation: 'Sony utilizes custom liquid metal (gallium-indium alloy) as the thermal interface material between the 6nm AMD Oberon Plus APU and the copper heatsink. A sealed foam sponge dam prevents the electrically conductive liquid metal from spilling onto motherboard capacitors.',
        focusSubsystem: 'motherboard',
        keyPartsInView: logicParts.slice(0, 4),
        serviceGuidelines: 'Only trained technicians should service APU heatsink. If heatsink is unsealed, liquid metal must be redistributed with specialized foam swab. Never allow liquid metal to contact PCB traces.',
        torqueOrThermalSpec: 'Custom Gallium-Indium Liquid Metal TIM',
        safetyAlert: 'EXTREME HAZARD: Liquid metal is electrically conductive. A microscopic drop on motherboard SMD components causes immediate catastrophic short-circuit.',
        requiredTools: ['Liquid Metal Thermal Swabs', 'Precision Torx T8 Security', 'Thermal Paste Barrier Gasket', 'Magnifying Inspection Visor']
      };
    }
    return {
      stageNumber: 4,
      stageCount: 4,
      phaseName: 'NVMe Expansion & I/O Subsystems',
      headline: 'Stage 4: M.2 NVMe SSD Expansion Bay, Dual Front USB-C & Wi-Fi 6',
      fullExplanation: 'The dedicated M.2 NVMe PCIe 4.0 expansion bay allows consumer storage upgrades via a single standard Phillips #1 screw. Front I/O boards, Wi-Fi 6 antenna coaxial lines, and the rear power terminal block connect through modular ribbon cables.',
      focusSubsystem: 'charging',
      keyPartsInView: modularParts.slice(0, 4),
      serviceGuidelines: 'Clean dust-catcher holes with vacuum suction before closing. Reinstall M.2 metal cover plate and torque to 0.4 cN·m to maintain EMI shielding integrity.',
      torqueOrThermalSpec: 'PCIe Gen4 x4 NVMe (≥ 5,500 MB/s Recommended)',
      safetyAlert: 'Ensure M.2 spacer is set to the correct standoff hole (2280) so the SSD PCB does not bend when tightened.',
      requiredTools: ['Phillips #1 Screwdriver', 'Vacuum Dust Attachment', 'Anti-Static Brush', 'Grounding Strap']
    };
  }

  // Generic & All Other Models Fallback (Rich Dynamic Synthesis)
  const defaultStages = [
    {
      phaseName: 'Exterior Architecture & Enclosure Separation',
      headline: `Stage 1: ${devName} Exterior Architecture & Enclosure`,
      fullExplanation: `The ${devName} by ${brand} features precision engineering designed for ergonomic durability and structural stiffness. Disassembly begins by releasing perimeter fasteners and thermal adhesive bonds around the main chassis, separating outer display and glass elements without stressing the underlying frame.`,
      focusSubsystem: 'display' as SubsystemGroup,
      keyPartsInView: displayParts.slice(0, 4),
      serviceGuidelines: `Preheat perimeter seals to 75°C to soften bonding adhesive. Use precision suction tools and plastic picks, keeping insertion depth under 2.5mm to protect internal flex cables.`,
      torqueOrThermalSpec: `75°C Thermal Softening / 0.28 cN·m Torque`,
      safetyAlert: `Never force bonded panels. Uneven mechanical prying can crack tempered glass layers or tear underlying ribbon cables.`,
      requiredTools: ['Precision Heat Pad / Gun', 'Anti-Static Opening Picks', 'Suction Cup Gripper', 'Precision Driver Set']
    },
    {
      phaseName: 'Power Storage & Electrical Isolation',
      headline: `Stage 2: ${devName} Power Unit & Internal Clearances`,
      fullExplanation: `The high-density power cell is safely seated within the structural cavity. Safe engineering protocol mandates isolating the primary power disconnect before any silicon components or logic boards are manipulated. This eliminates short-circuit hazards and transient voltage spikes.`,
      focusSubsystem: 'battery' as SubsystemGroup,
      keyPartsInView: batteryParts.slice(0, 4),
      serviceGuidelines: `Disconnect battery interconnect ribbon immediately using a nylon spudger. Disengage stretch-release pull tabs smoothly at a low 30° angle parallel to the housing.`,
      torqueOrThermalSpec: `High-Density Li-ion Architecture / Low-Angle Pull`,
      safetyAlert: `RULE #1 OF HARDWARE REPAIR: Always disconnect the battery first. Never puncture, bend, or apply direct heat above 70°C to the battery.`,
      requiredTools: ['ESD Nylon Spudger', 'Battery Pull Tweezers', 'Battery Safe Tray', 'Fire-Safe Handling Bag']
    },
    {
      phaseName: 'Mainboard Processing & Thermal Dissipation',
      headline: `Stage 3: ${devName} Processor Logic & Thermal Design`,
      fullExplanation: `The primary logic board houses the main system processing silicon, memory modules, and thermal dissipation matrix. Heat is channeled through copper conduits, graphite spreaders, or vapor chambers toward the outer unibody to prevent thermal throttling under high computing loads.`,
      focusSubsystem: 'motherboard' as SubsystemGroup,
      keyPartsInView: logicParts.slice(0, 4),
      serviceGuidelines: `Map and organize all standoff and grounding screws by location. Ground yourself with an anti-static ESD wrist strap before handling semiconductor packages.`,
      torqueOrThermalSpec: `Calibrated 0.30 cN·m Standoff Fasteners`,
      safetyAlert: `Electrostatic discharge (ESD) can permanently damage microcircuits. Always wear an ESD wrist strap connected to common ground.`,
      requiredTools: ['Precision Bit Set (Torx/Phillips/Pentalobe)', 'ESD Wrist Strap', 'Thermal Paste Kit', 'Tweezers']
    },
    {
      phaseName: 'Modular Subsystems & Reassembly Integrity',
      headline: `Stage 4: ${devName} Component & Subsystem Integration`,
      fullExplanation: `The remaining modular hardware includes optical camera assemblies, audio acoustic resonant chambers, haptic actuators, and I/O daughterboards. Reassembly follows a reverse monotonic sequence with new OEM waterproof gaskets and calibrated fastener torque sequence.`,
      focusSubsystem: 'charging' as SubsystemGroup,
      keyPartsInView: modularParts.slice(0, 4),
      serviceGuidelines: `Thoroughly remove residual adhesive with 99% isopropyl alcohol. Align replacement components cleanly, verify connector seating with a tactile snap, and install fresh environmental seals.`,
      torqueOrThermalSpec: `OEM Environmental Ingress Gasket / Final QC Check`,
      safetyAlert: `Avoid touching camera optical lenses with bare fingers. Fingerprint oils permanently degrade optical image contrast.`,
      requiredTools: ['Pre-Cut Adhesive Gaskets', 'Lint-Free Cleanroom Swabs', '99% Isopropyl Alcohol', 'Digital Caliper']
    }
  ];

  const cur = defaultStages[stageIndex] || defaultStages[0];
  return {
    stageNumber: stageIndex + 1,
    stageCount: 4,
    phaseName: cur.phaseName,
    headline: cur.headline,
    fullExplanation: cur.fullExplanation,
    focusSubsystem: cur.focusSubsystem,
    keyPartsInView: cur.keyPartsInView,
    serviceGuidelines: cur.serviceGuidelines,
    torqueOrThermalSpec: cur.torqueOrThermalSpec,
    safetyAlert: cur.safetyAlert,
    requiredTools: cur.requiredTools
  };
}

/**
 * Deterministic Camera Tour Trajectory based on absolute time
 * Default 60-second seamless orbital tour
 */
export function evaluateTourPose(tourTimeSec: number, profile?: DeviceProfile): TourPose {
  const t = (tourTimeSec % 60.0) / 60.0; // Normalized 0..1 in 60s
  const angle = t * Math.PI * 2;

  // Scale orbit radius according to device dimensions if profile provided
  const maxDim = profile
    ? Math.max(profile.nominalDimensions.width, profile.nominalDimensions.height, profile.nominalDimensions.thickness)
    : 150.0;
  const orbitRadius = Math.max(140.0, Math.min(850.0, maxDim * 1.85));

  // Elevated 360-degree orbital camera path keeping product centered and above the floor
  const eyeX = Math.sin(angle) * orbitRadius * 0.92;
  const eyeY = orbitRadius * 0.38 + Math.sin(angle * 2) * (orbitRadius * 0.08); // Strictly positive elevation looking down
  const eyeZ = Math.cos(angle) * orbitRadius * 0.92;

  const stageIndex = Math.min(3, Math.floor(t * 4));
  const explanation = generateTourStageExplanation(profile, stageIndex);

  let targetX = 0;
  let targetY = 0;
  let targetZ = 0;

  if (profile?.id.includes('iphone-16-pro')) {
    if (stageIndex === 0) {
      // Stage 1: Front Ceramic Shield & Super Retina XDR OLED
      targetX = 0;
      targetY = 2;
      targetZ = 6;
    } else if (stageIndex === 1) {
      // Stage 2: Laser-Welded Stainless Steel Battery Pack
      targetX = -12;
      targetY = -4;
      targetZ = -4;
    } else if (stageIndex === 2) {
      // Stage 3: Apple A18 Pro 3nm Logic Board & Shielding
      targetX = 14;
      targetY = 8;
      targetZ = -2;
    } else {
      // Stage 4: Pro Triple Camera Array, 5x Tetraprism & USB-C
      targetX = -14;
      targetY = 28;
      targetZ = -8;
    }
  }

  return {
    timeSec: tourTimeSec,
    cameraPosition: { x: Number(eyeX.toFixed(2)), y: Number(eyeY.toFixed(2)), z: Number(eyeZ.toFixed(2)) },
    cameraTarget: { x: Number(targetX.toFixed(2)), y: Number(targetY.toFixed(2)), z: Number(targetZ.toFixed(2)) },
    spotlightTarget: { x: Number(targetX.toFixed(2)), y: Number(targetY.toFixed(2)), z: Number(targetZ.toFixed(2)) },
    activeStepTitle: explanation.headline,
    stageNumber: stageIndex + 1,
    stageCount: 4,
    explanation
  };
}

/**
 * Complete Display Evaluator:
 * evaluateFrame({ profile, progress01, cameraPreset, focusedSubsystem, cutaway, bendLoad, tourTime }) -> FixMateFrame
 */
export function evaluateFrame(params: {
  profile: DeviceProfile;
  progress01: number;
  cameraPreset?: 'hero' | 'front' | 'rear' | 'side' | 'top';
  focusedSubsystem?: SubsystemGroup | null;
  cutaway?: boolean;
  bendLoad?: number;
  tourTime?: number;
}): FixMateFrame {
  const {
    profile,
    progress01,
    cameraPreset = 'hero',
    focusedSubsystem = null,
    cutaway = false,
    bendLoad = 0,
    tourTime = 0
  } = params;

  const progress01Clamped = clamp(progress01, 0, 1);
  const progressPercent = Number((progress01Clamped * 100).toFixed(1));

  // Evaluate all component transforms
  const componentsRecord = evaluateTeardown(profile, progress01Clamped, focusedSubsystem, cutaway);
  const componentList = Object.values(componentsRecord);

  // Compute subsystem group metrics
  const subsystemGroups: SubsystemGroup[] = [
    'display',
    'battery',
    'camera',
    'motherboard',
    'charging',
    'speaker',
    'sensors',
    'frame'
  ];

  const subsystemNames: Record<SubsystemGroup, string> = {
    display: 'Display Assembly',
    battery: 'Battery & Power',
    camera: 'Camera System',
    motherboard: 'Motherboard & Chips',
    charging: 'Charging Port & Flex',
    speaker: 'Acoustic Speakers',
    sensors: 'Sensors & Haptics',
    frame: 'Frame & Housing'
  };

  const subsystems: Record<SubsystemGroup, SubsystemMetric> = {} as Record<SubsystemGroup, SubsystemMetric>;

  let totalDisplacementMm = 0;
  let maxComponentDisplacementMm = 0;
  let partsDisplacedCount = 0;
  let activeTorqueCnm = 0;
  let activeAdhesiveN = 0;
  let activeConnectorN = 0;

  for (const group of subsystemGroups) {
    const parts = componentList.filter(c => c.subsystem === group);
    let groupMaxDisp = 0;
    let groupSumDisp = 0;
    let extractedCount = 0;

    for (const p of parts) {
      if (p.displacementMm > groupMaxDisp) {
        groupMaxDisp = p.displacementMm;
      }
      groupSumDisp += p.displacementMm;
      if (p.isExtracted) {
        extractedCount++;
      }
    }

    subsystems[group] = {
      id: group,
      name: subsystemNames[group],
      maxDisplacementMm: Number(groupMaxDisp.toFixed(2)),
      avgDisplacementMm: parts.length > 0 ? Number((groupSumDisp / parts.length).toFixed(2)) : 0,
      totalParts: parts.length,
      extractedParts: extractedCount
    };
  }

  // Aggregate metrics
  for (const c of componentList) {
    totalDisplacementMm += c.displacementMm;
    if (c.displacementMm > maxComponentDisplacementMm) {
      maxComponentDisplacementMm = c.displacementMm;
    }
    if (c.displacementMm > 0.05) {
      partsDisplacedCount++;
    }
    if (c.activeTorqueCnm > activeTorqueCnm) {
      activeTorqueCnm = c.activeTorqueCnm;
    }
    if (c.activeAdhesiveForceN > activeAdhesiveN) {
      activeAdhesiveN = c.activeAdhesiveForceN;
    }
    if (c.activeConnectorForceN > activeConnectorN) {
      activeConnectorN = c.activeConnectorForceN;
    }
  }

  // Bending stress evaluation
  const stress = evaluateBendingStress(profile, bendLoad);

  // Tour pose evaluation
  const tour = evaluateTourPose(tourTime, profile);

  return {
    profileId: profile.id,
    regionalVariant: profile.regionalVariant,
    progress01: progress01Clamped,
    progressPercent,
    components: componentsRecord,
    componentList,
    subsystems,
    activeComponentId: null,
    focusedSubsystem,
    cameraPreset,
    metrics: {
      totalDisplacementMm: Number(totalDisplacementMm.toFixed(2)),
      maxComponentDisplacementMm: Number(maxComponentDisplacementMm.toFixed(2)),
      partsDisplacedCount,
      partsTotalCount: componentList.length,
      activeTorqueCnm: Number(activeTorqueCnm.toFixed(2)),
      activeAdhesiveN: Number(activeAdhesiveN.toFixed(2)),
      activeConnectorN: Number(activeConnectorN.toFixed(2))
    },
    stress,
    tour,
    timestampMs: Date.now()
  };
}
