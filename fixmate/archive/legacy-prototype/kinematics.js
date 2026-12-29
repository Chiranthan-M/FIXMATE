/**
 * FixMate Kinematics & Pure Disassembly Engine
 * 
 * Mathematical Formulation:
 * Entire teardown state is computed as a pure function:
 * f : (progress: number in [0, 100], deviceId: string) -> TeardownState
 * 
 * Every component transform, rotation, visibility, gauge reading,
 * label, and assembly dependency is deterministically derived from `progress`.
 * Zero hand animation, zero state drift.
 */

import { DEVICE_CATALOG } from './devices.js';

/**
 * Standard cubic smoothstep easing function
 * S(t) = 3t^2 - 2t^3 for t in [0, 1]
 */
export function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Enhanced quintic smootherstep easing function (Perlin)
 * S(t) = 6t^5 - 15t^4 + 10t^3 for t in [0, 1]
 */
export function smootherstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Mechanical screw unthreading motion profile
 * Combines axial translation along screw normal with multi-revolution unthreading rotation
 * @param {number} lambda local step progress [0, 1]
 * @param {number} revolutions total thread rotations (default: 6)
 */
export function screwMotion(lambda, revolutions = 6) {
  const t = smoothstep(lambda);
  const angle = t * Math.PI * 2 * revolutions;
  return { translation: t, rotationAngle: angle };
}

/**
 * Pure function: Calculate screw torque as a function of thread disengagement
 * Breakaway torque spike at lambda = 0, followed by exponential decay to 0 cN*m as threads clear
 * @param {number} lambda local progress [0, 1]
 * @param {number} nominalTorque nominal torque in cN*m (centiNewton-meters)
 */
export function computeScrewTorque(lambda, nominalTorque = 8.5) {
  if (lambda <= 0) return nominalTorque;
  if (lambda >= 1) return 0.0;
  // Breakaway spike at initial turn (0.0 to 0.1), then rapid decay
  if (lambda < 0.15) {
    const spike = 1.0 + 0.35 * Math.sin((lambda / 0.15) * Math.PI);
    return Number((nominalTorque * spike).toFixed(2));
  }
  const decay = Math.pow(1 - (lambda - 0.15) / 0.85, 2.5);
  return Number((nominalTorque * decay).toFixed(2));
}

/**
 * Pure function: Calculate adhesive shear debonding force
 * Simulates stretch-release pull tabs and perimeter waterproof PSA adhesive
 * @param {number} lambda local progress [0, 1]
 * @param {number} peakForce Newtons
 */
export function computeAdhesiveForce(lambda, peakForce = 22.5) {
  if (lambda <= 0 || lambda >= 1) return 0.0;
  // Yield peak between 10% and 35% of pull travel, then strain softening
  const shape = Math.sin(lambda * Math.PI) * Math.exp(-2.2 * lambda);
  return Number((peakForce * shape * 2.8).toFixed(2));
}

/**
 * Pure function: Calculate B2B (Board-to-Board) connector mating/unmating force
 * Simulates tactile snap release of gold-plated micro-connectors
 * @param {number} lambda local progress [0, 1]
 * @param {number} snapForce Newtons (typically 7-10 N)
 */
export function computeConnectorForce(lambda, snapForce = 8.5) {
  if (lambda <= 0 || lambda >= 0.3) return 0.0;
  // High snap pulse during initial pry (0 to 0.15), then 0 N once disconnected
  const snap = Math.sin((lambda / 0.3) * Math.PI);
  return Number((snapForce * snap).toFixed(2));
}

/**
 * Structured Repair Steps Catalog
 * Defines the certified procedural hierarchy for technician guidance
 */
export const REPAIR_STEPS = [
  {
    stepIndex: 1,
    title: 'Eject SIM Tray & Remove Exterior Fasteners',
    range: [0.0, 0.10],
    focusId: 'p2-screws',
    tools: ['SIM Eject Tool', 'P2 Pentalobe Screwdriver (8.5 cN*m)'],
    hazards: 'Do not strip Pentalobe screw heads. Maintain direct 90-degree downward pressure.',
    instruction: 'Insert SIM ejector into pinhole to release the nano-SIM tray. Unscrew the two P2 Pentalobe screws flanking the USB-C port.'
  },
  {
    stepIndex: 2,
    title: 'Thermal Softening & Back Glass Separation',
    range: [0.10, 0.22],
    focusId: 'back-glass',
    tools: ['Precision Heat Mat (80°C / 2 min)', 'Suction Handle', 'Plastic Opening Pick'],
    hazards: 'Do not insert pick deeper than 3mm to prevent severing the MagSafe wireless charging flex cable.',
    instruction: 'Heat perimeter adhesive to 80°C. Engage suction cup and slice perimeter adhesive seal along the titanium chassis rim. Pivot open gently.'
  },
  {
    stepIndex: 3,
    title: 'SAFETY PROTOCOL: Disconnect Battery Terminal',
    range: [0.22, 0.34],
    focusId: 'battery-connector',
    tools: ['Tri-point Y000 Screwdriver', 'ESD-Safe Antistatic Nylon Spudger'],
    hazards: 'CRITICAL SAFETY LOCKOUT: Never touch metal tools to internal electronics while battery is connected! Prevents main power rail PMIC short circuit.',
    instruction: 'Remove the 2x Tri-point Y000 screws securing the battery terminal cowling bracket. Lift bracket and pry up the battery B2B connector using a nylon spudger.'
  },
  {
    stepIndex: 4,
    title: 'Release Display Assembly & Disconnect MIPI Flex',
    range: [0.34, 0.46],
    focusId: 'front-glass',
    tools: ['Tri-point Y000 Screwdriver', 'Plastic Pry Spudger'],
    hazards: 'Do not strain display flex cable past 85-degree hinge angle before bracket removal.',
    instruction: 'Remove the display connector retention bracket. Disconnect the primary display MIPI DSI flex cable. Separate front Ceramic Shield and OLED panel from chassis.'
  },
  {
    stepIndex: 5,
    title: 'Remove Camera Cowling & Triple-Camera Housing',
    range: [0.46, 0.58],
    focusId: 'camera-module',
    tools: ['Phillips #000 Screwdriver (7.5 cN*m)', 'ESD Tweezers'],
    hazards: 'Do not touch or contaminate sapphire lenses. Keep magnetic tools away from sensor-shift OIS voice coils.',
    instruction: 'Remove 3x Phillips #000 screws securing the camera grounding cowling. Unseat the 48MP Fusion, 48MP Ultra Wide, and 12MP 5x Tetraprism unified camera module.'
  },
  {
    stepIndex: 6,
    title: 'Disconnect Interconnects & Extract Motherboard',
    range: [0.58, 0.70],
    focusId: 'motherboard',
    tools: ['Standoff Bit Screwdriver (9.0 cN*m)', 'Fine Curved ESD Tweezers'],
    hazards: 'Handle stacked logic board only by perimeter ground rings. Highly sensitive to electrostatic discharge (ESD).',
    instruction: 'Disconnect TrueDepth, audio, antenna, and charging port B2B connectors. Remove 3x logic board standoff screws. Carefully lift out the double-stacked A18 Pro motherboard.'
  },
  {
    stepIndex: 7,
    title: 'Debond Stretch Adhesive & Remove Steel Battery',
    range: [0.70, 0.80],
    focusId: 'battery',
    tools: ['Flat-nosed ESD Tweezers', 'Battery Puller Tool (or 9V Ionic Debonding Rig)'],
    hazards: 'DO NOT PUNCTURE OR BEND THE BATTERY! Thermal runaway and fire hazard if breached.',
    instruction: 'Grasp the stretch-release adhesive pull tabs at low horizontal angle (15°). Slowly draw out adhesive strips. Lift out steel-encased Li-ion battery cell.'
  },
  {
    stepIndex: 8,
    title: 'Remove Loudspeaker & Taptic Engine Actuator',
    range: [0.80, 0.90],
    focusId: 'loudspeaker',
    tools: ['Phillips #000 Screwdriver', 'Nylon Pry Tool'],
    hazards: 'Inspect acoustic gasket for tears. Ingress protection (IP68) compromised if gasket is damaged.',
    instruction: 'Unfasten acoustic chamber mounting screws. Lift out bottom loudspeaker assembly, followed by the Taptic Engine linear resonant vibration actuator.'
  },
  {
    stepIndex: 9,
    title: 'Extract USB-C Port & Antenna Assemblies',
    range: [0.90, 0.96],
    focusId: 'usb-c-assembly',
    tools: ['Phillips #000 Screwdriver', 'Micro-Pick'],
    hazards: 'Ensure USB-C silicone waterproof perimeter seal remains intact during extraction.',
    instruction: 'Remove USB-C bracket anchor screws. Peel up 5G mmWave antenna flex, microphones, and extract the 10Gbps USB-C connector assembly.'
  },
  {
    stepIndex: 10,
    title: 'Complete Exploded Inspection Matrix',
    range: [0.96, 1.00],
    focusId: 'oled-panel',
    tools: ['Stereomicroscope', 'Digital Calipers'],
    hazards: 'All components fully isolated in real space. Inspect for corrosion, stress fractures, or silicon delamination.',
    instruction: 'All sub-assemblies (Display, Digitizer, OLED, SoC, RAM, Storage, RF Shields, Lenses, Visor) separated for component-level inspection and dimensional verification.'
  }
];

/**
 * Pure evaluation function for a single component
 * Computes exact position, rotation, opacity, dependency compliance,
 * clearance, and local telemetry based on teardown progress [0, 100].
 */
export function evaluateComponent(component, progressPercent, device) {
  const t = Math.max(0, Math.min(100, progressPercent)) / 100.0;
  const [tStart, tEnd] = component.stepRange || [0, 0];

  // Base state
  let lambda = 0.0;
  if (tEnd > tStart) {
    lambda = Math.max(0, Math.min(1, (t - tStart) / (tEnd - tStart)));
  } else if (t >= tStart && tStart > 0) {
    lambda = 1.0;
  }

  // Smooth interpolation factor
  const easeFactor = smootherstep(lambda);

  // Position interpolation (in mm)
  const pos = {
    x: component.assembledPos.x + easeFactor * (component.explodedPos.x - component.assembledPos.x),
    y: component.assembledPos.y + easeFactor * (component.explodedPos.y - component.assembledPos.y),
    z: component.assembledPos.z + easeFactor * (component.explodedPos.z - component.assembledPos.z)
  };

  // Rotation interpolation (in radians)
  let rot = {
    x: component.assembledRot.x + easeFactor * (component.explodedRot.x - component.assembledRot.x),
    y: component.assembledRot.y + easeFactor * (component.explodedRot.y - component.assembledRot.y),
    z: component.assembledRot.z + easeFactor * (component.explodedRot.z - component.assembledRot.z)
  };

  // Special screw kinematic addition: rapid spin as it unthreads
  if (component.category === 'Fastener' && lambda > 0 && lambda < 1) {
    rot.z += lambda * Math.PI * 12; // 6 full rotations
  }

  // Clearance distance from assembled seat (Euclidean distance in mm)
  const dx = pos.x - component.assembledPos.x;
  const dy = pos.y - component.assembledPos.y;
  const dz = pos.z - component.assembledPos.z;
  const clearanceMm = Number(Math.sqrt(dx * dx + dy * dy + dz * dz).toFixed(2));

  // Determine operational status
  let status = 'FASTENED';
  if (lambda > 0 && lambda < 1) {
    status = 'DISASSEMBLING';
  } else if (lambda >= 1) {
    status = 'REMOVED';
  }

  // Calculate physical telemetry for this component
  let torqueCnm = 0;
  let adhesiveN = 0;
  let connectorN = 0;

  if (component.category === 'Fastener') {
    torqueCnm = computeScrewTorque(lambda, component.id === 'p2-screws' ? 8.5 : 7.0);
  }
  if (component.id === 'back-glass' || component.id === 'front-glass' || component.id === 'battery') {
    adhesiveN = computeAdhesiveForce(lambda, component.id === 'battery' ? 24.0 : 18.0);
  }
  if (component.category === 'Interconnect' || component.id === 'battery-connector' || component.id === 'display-flex') {
    connectorN = computeConnectorForce(lambda, 8.5);
  }

  return {
    id: component.id,
    name: component.name,
    category: component.category,
    status,
    lambda,
    position: pos,
    rotation: rot,
    clearanceMm,
    dimensions: component.dimensions,
    material: component.material,
    provenance: component.provenance,
    isEstimated: component.isEstimated,
    repairDifficulty: component.repairDifficulty,
    telemetry: {
      torqueCnm,
      adhesiveN,
      connectorN
    }
  };
}

/**
 * Pure evaluation function for the complete smartphone teardown simulator
 * Evaluates all components, active repair step, safety locks, and live gauges
 * 
 * @param {string} deviceId target smartphone model identifier
 * @param {number} progressPercent teardown progress from 0 to 100
 * @returns {Object} Full deterministic TeardownState snapshot
 */
export function evaluateDeviceTeardown(deviceId = 'iphone-16-pro', progressPercent = 0) {
  const device = DEVICE_CATALOG[deviceId] || DEVICE_CATALOG['iphone-16-pro'];
  const p = Math.max(0, Math.min(100, Number(progressPercent) || 0));
  const t = p / 100.0;

  // 1. Identify active step from the continuous progress
  let activeStep = REPAIR_STEPS[0];
  for (let i = 0; i < REPAIR_STEPS.length; i++) {
    const s = REPAIR_STEPS[i];
    if (t >= s.range[0] && (t <= s.range[1] || i === REPAIR_STEPS.length - 1)) {
      activeStep = s;
      break;
    }
  }

  // 2. Evaluate every component via pure kinematic mapping
  const evaluatedComponents = {};
  let maxTorque = 0;
  let maxAdhesive = 0;
  let maxConnectorForce = 0;
  let removedCount = 0;
  let totalParts = device.components.length;

  device.components.forEach(comp => {
    const evaluated = evaluateComponent(comp, p, device);
    evaluatedComponents[comp.id] = evaluated;

    if (evaluated.status === 'REMOVED') removedCount++;
    if (evaluated.telemetry.torqueCnm > maxTorque) maxTorque = evaluated.telemetry.torqueCnm;
    if (evaluated.telemetry.adhesiveN > maxAdhesive) maxAdhesive = evaluated.telemetry.adhesiveN;
    if (evaluated.telemetry.connectorN > maxConnectorForce) maxConnectorForce = evaluated.telemetry.connectorN;
  });

  // 3. Safety Lockout Verification:
  // Is battery disconnected before touching sensitive electronics (motherboard, cameras, display)?
  const batteryConn = evaluatedComponents['battery-connector'];
  const isBatterySafe = batteryConn ? (batteryConn.status === 'REMOVED' || t < 0.22) : true;

  // 4. Dimensional Stackup Verification
  const stackup = device.stackupCheck;

  return {
    deviceId: device.id,
    deviceName: device.name,
    chassisColor: device.chassisColor,
    outerDimensions: device.outerDimensions,
    progress: p,
    normalizedT: t,
    activeStep: {
      index: activeStep.stepIndex,
      title: activeStep.title,
      instruction: activeStep.instruction,
      hazards: activeStep.hazards,
      tools: activeStep.tools,
      focusId: activeStep.focusId
    },
    safetyLock: {
      batteryDisconnected: isBatterySafe,
      warning: !isBatterySafe ? 'HAZARD: Battery connected while servicing active bus!' : 'SAFE: Battery isolated'
    },
    gauges: {
      activeTorqueCnm: maxTorque,
      activeAdhesiveN: maxAdhesive,
      activeConnectorForceN: maxConnectorForce,
      partsRemoved: removedCount,
      totalParts,
      removalPercentage: Math.round((removedCount / totalParts) * 100)
    },
    stackupValidation: {
      totalCalculated: stackup.totalCalculated,
      nominalManufacturer: stackup.nominalManufacturer,
      delta: stackup.delta,
      isCompliant: Math.abs(stackup.delta) < 0.001
    },
    components: evaluatedComponents
  };
}

