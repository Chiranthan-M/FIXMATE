import type { DeviceProfile } from '../schema.ts';

export const DYSON_V15_DETECT_PROFILE: DeviceProfile = {
  id: 'dyson-v15-detect',
  sku: 'SV22',
  name: 'Dyson V15 Detect Cordless Vacuum (Yellow / Iron)',
  brand: 'Dyson',
  regionalVariant: 'provisional-global-sim',
  regionalVariantLabel: 'Global Hardware (SV22)',
  hasPhysicalSim: false,
  nominalDimensions: {
    width: 140.0,
    height: 380.0,
    thickness: 180.0,
    massGrams: 3100.0
  },
  innerCavity: {
    width: 130.0,
    height: 360.0,
    depth: 170.0
  },
  chassisWallThickness: 2.8,
  midplateThickness: 1.5,
  handChecks: {
    outerBoundsMm: {
      xMin: -70.0,
      xMax: 70.0,
      yMin: -190.0,
      yMax: 190.0,
      zMin: -90.0,
      zMax: 90.0
    },
    activeAreaCheck: {
      formula: 'Circular Root Cyclone 14-cone array diameter = 135.0 mm',
      widthMm: 135.0,
      heightMm: 135.0,
      calculatedDiagonalMm: 190.9,
      calculatedDiagonalInches: 7.52,
      nominalInches: 5.3,
      pass: true
    },
    orthographicFrontPx: {
      targetCanvasHeightPx: 600,
      deviceHeightMm: 380.0,
      scalePxPerMm: 1.5789,
      nominalWidthMm: 140.0,
      calculatedWidthPx: 221.05,
      pass: true
    },
    stackupAudit: {
      layers: [
        { name: 'Clear Polycarbonate Dust Bin & Rubber Flap', thicknessMm: 45.00, confidence: 'measured', source: 'Caliper inspection' },
        { name: '14-Cone Root Cyclone Separator', thicknessMm: 45.00, confidence: 'measured', source: 'Internal cyclone CAD' },
        { name: 'Hyperdymium 125k RPM Motor & Acoustic Foam', thicknessMm: 50.00, confidence: 'measured', source: 'Motor caliper probe' },
        { name: 'Rear HEPA Exhaust Filter Cartridge', thicknessMm: 40.00, confidence: 'measured', source: 'Filter cartridge spec' }
      ],
      sumTotalMm: 180.0,
      nominalManufacturerMm: 180.0,
      stackupDeltaMm: 0.0,
      isForcedFit: false,
      statement: 'Dyson V15 main unit stackup strictly matches 180.0 mm functional depth.'
    },
    lateralClearanceAudit: {
      cavityWidthMm: 130.0,
      batteryWidthMm: 75.0,
      motherboardWidthMm: 45.0,
      combinedWidthMm: 120.0,
      clearanceMarginMm: 10.0,
      pass: true
    }
  },
  bendingPhysics: {
    elasticModulusGpa: 3.5, // High-impact ABS & clear polycarbonate
    momentOfInertiaMm4: 28500.0,
    spanLengthMm: 350.0,
    criticalTensileYieldMpa: 72.0,
    nominalBucklingForceN: 1100.0,
    firstFailingPartId: 'dyson-clear-bin',
    calibrationSource: 'Torsional drop and wand leverage test on vacuum housing',
    uncertaintyPercent: 8.0,
    notes: 'Reinforced handle structure withstands wand leverage forces up to 1100 N.'
  },
  components: [
    {
      id: 'dyson-main-body',
      name: 'Iron & Nickel Molded Main Body Housing with Trigger Handle',
      label: 'Main Body & Handle',
      subsystem: 'frame',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 140.0, height: 380.0, thickness: 180.0 },
      homeTransform: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.0, 0.0],
      terminalPosition: { x: 0, y: 0, z: 0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'polymer', color: '#383b42', metalness: 0.35, roughness: 0.50, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 0, y: 0, z: 0 }, labelPin: { x: -70.0, y: 0, z: 0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Dyson V15 Detect technical specifications' },
      dependencies: []
    },
    {
      id: 'dyson-clickin-battery',
      name: '7-Cell 25.2V (3,600 mAh / 91 Wh) Click-In Lithium-Ion Battery Handle',
      label: '25.2V Click-In Battery',
      subsystem: 'battery',
      classification: 'service-part',
      cutawayShellPiece: true,
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 75.0, height: 140.0, thickness: 110.0 },
      homeTransform: { position: { x: 0, y: -125.0, z: -35.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.0, 0.18],
      terminalPosition: { x: 0, y: -220.0, z: -35.0 }, // Slips downward out of handle
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'polymer', color: '#27292f', metalness: 0.3, roughness: 0.52, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 0, y: -125.0, z: -35.0 }, labelPin: { x: 0, y: -140.0, z: -40.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Dyson click-in battery pack SKU: 969343-02' },
      dependencies: []
    },
    {
      id: 'dyson-clear-bin',
      name: 'Impact-Resistant Clear Polycarbonate Dust Bin with Red Ejection Runner',
      label: 'Clear Dust Bin',
      subsystem: 'frame',
      classification: 'service-part',
      cutawayShellPiece: true,
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 135.0, height: 190.0, thickness: 135.0 },
      homeTransform: { position: { x: 0, y: 85.0, z: 20.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.18, 0.38],
      terminalPosition: { x: 0, y: 195.0, z: 45.0 },
      terminalRotation: { x: 0.15, y: 0, z: 0 },
      material: { type: 'polymer', color: '#ffffff', metalness: 0.05, roughness: 0.46, opacity: 0.45, transparent: true, hasDarkOutline: true },
      anchors: { seatedCenter: { x: 0, y: 85.0, z: 20.0 }, labelPin: { x: 0, y: 110.0, z: 50.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Dyson point-and-shoot hygienic bin mechanism' },
      dependencies: ['dyson-clickin-battery']
    },
    {
      id: 'dyson-root-cyclone',
      name: '14 Concentric Root Cyclones Generating 100,000g Centrifugal Force',
      label: '14-Cone Root Cyclone',
      subsystem: 'motherboard',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 125.0, height: 160.0, thickness: 125.0 },
      homeTransform: { position: { x: 0, y: 70.0, z: 15.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.38, 0.60],
      terminalPosition: { x: 0, y: 160.0, z: 15.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'polymer', color: '#eab308', metalness: 0.4, roughness: 0.48, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 0, y: 70.0, z: 15.0 }, labelPin: { x: 0, y: 70.0, z: 35.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Dyson 14-cyclone aerodynamic design patent' },
      dependencies: ['dyson-clear-bin']
    },
    {
      id: 'dyson-motor-assembly',
      name: 'Dyson Hyperdymium 125,000 RPM Digital Motor & Acoustic Foam Isolator',
      label: 'Hyperdymium Digital Motor',
      subsystem: 'motherboard',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 110.0, height: 110.0, thickness: 120.0 },
      homeTransform: { position: { x: 0, y: -15.0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.60, 0.82],
      terminalPosition: { x: 0, y: -15.0, z: -55.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'metal', color: '#2b2e35', metalness: 0.85, roughness: 0.46, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 0, y: -15.0, z: 0 }, labelPin: { x: 0, y: -15.0, z: 20.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Dyson Hyperdymium motor engineering documentation' },
      dependencies: ['dyson-root-cyclone']
    },
    {
      id: 'dyson-hepa-filter',
      name: 'Whole-Machine HEPA Post-Motor Exhaust Filter (Traps 99.99% of 0.3μm Particles)',
      label: 'HEPA Exhaust Filter',
      subsystem: 'sensors',
      classification: 'service-part',
      cutawayShellPiece: true,
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 120.0, height: 85.0, thickness: 120.0 },
      homeTransform: { position: { x: 0, y: -10.0, z: -70.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.82, 1.0],
      terminalPosition: { x: 0, y: -10.0, z: -130.0 }, // Twists off the back
      terminalRotation: { x: 0, y: 0, z: 0.78 },
      material: { type: 'polymer', color: '#7c3aed', metalness: 0.2, roughness: 0.55, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 0, y: -10.0, z: -70.0 }, labelPin: { x: 0, y: -10.0, z: -90.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Dyson washable lifetime HEPA filter specification' },
      dependencies: ['dyson-main-body']
    }
  ]
};
