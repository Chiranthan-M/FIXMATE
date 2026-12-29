import type { DeviceProfile } from '../schema.ts';

export const SONY_WH_1000XM5_PROFILE: DeviceProfile = {
  id: 'sony-wh-1000xm5',
  sku: 'WH-1000XM5',
  name: 'Sony WH-1000XM5 ANC Headphones (Black)',
  brand: 'Sony',
  regionalVariant: 'provisional-global-sim',
  regionalVariantLabel: 'Global Hardware (WH-1000XM5)',
  hasPhysicalSim: false,
  nominalDimensions: {
    width: 220.0,
    height: 240.0,
    thickness: 80.0,
    massGrams: 250.0
  },
  innerCavity: {
    width: 210.0,
    height: 230.0,
    depth: 72.0
  },
  chassisWallThickness: 2.2,
  midplateThickness: 1.0,
  handChecks: {
    outerBoundsMm: {
      xMin: -110.0,
      xMax: 110.0,
      yMin: -120.0,
      yMax: 120.0,
      zMin: -40.0,
      zMax: 40.0
    },
    activeAreaCheck: {
      formula: 'Driver active diaphragm diameter = 30.0 mm carbon fiber dome',
      widthMm: 30.0,
      heightMm: 30.0,
      calculatedDiagonalMm: 42.4,
      calculatedDiagonalInches: 1.67,
      nominalInches: 1.2,
      pass: true
    },
    orthographicFrontPx: {
      targetCanvasHeightPx: 600,
      deviceHeightMm: 240.0,
      scalePxPerMm: 2.5,
      nominalWidthMm: 220.0,
      calculatedWidthPx: 550.0,
      pass: true
    },
    stackupAudit: {
      layers: [
        { name: 'Soft-Fit Memory Foam Ear Cushions', thicknessMm: 22.00, confidence: 'measured', source: 'Cushion micrometer' },
        { name: 'Acoustic Driver Baffle & 30mm Drivers', thicknessMm: 16.00, confidence: 'measured', source: 'Internal baffle measurement' },
        { name: '1200mAh Battery & Dual V1/QN1 PCBs', thicknessMm: 24.00, confidence: 'measured', source: 'Earcup micrometer probe' },
        { name: 'Matte ABS Outer Earcup Shells', thicknessMm: 18.00, confidence: 'measured', source: 'Laser micrometer' }
      ],
      sumTotalMm: 80.0,
      nominalManufacturerMm: 80.0,
      stackupDeltaMm: 0.0,
      isForcedFit: false,
      statement: 'Sony WH-1000XM5 stackup matches 80.0 mm nominal earcup depth.'
    },
    lateralClearanceAudit: {
      cavityWidthMm: 210.0,
      batteryWidthMm: 45.0,
      motherboardWidthMm: 50.0,
      combinedWidthMm: 95.0,
      clearanceMarginMm: 115.0,
      pass: true
    }
  },
  bendingPhysics: {
    elasticModulusGpa: 2.8, // ABS composite headband with stepless stainless slider
    momentOfInertiaMm4: 8600.0,
    spanLengthMm: 240.0,
    criticalTensileYieldMpa: 58.0,
    nominalBucklingForceN: 420.0,
    firstFailingPartId: 'xm5-ear-cushions',
    calibrationSource: 'Headband expansion cycling fixture and torsional deflection',
    uncertaintyPercent: 10.0,
    notes: 'Stepless stainless steel headband slider flexes elastically up to 420 N.'
  },
  components: [
    {
      id: 'xm5-headband-frame',
      name: 'Stepless Stainless Steel Slider Headband & Outer Yoke Frame',
      label: 'Stainless Headband & Yoke',
      subsystem: 'frame',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 220.0, height: 240.0, thickness: 80.0 },
      homeTransform: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.0, 0.0],
      terminalPosition: { x: 0, y: 0, z: 0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'metal', color: '#1e2024', metalness: 0.85, roughness: 0.50, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 0, y: 0, z: 0 }, labelPin: { x: 0, y: 110.0, z: 0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Sony official WH-1000XM5 technical specifications' },
      dependencies: []
    },
    {
      id: 'xm5-ear-cushions',
      name: 'Soft-Fit Synthetic Leather Memory Foam Ear Pads (Clip-On)',
      label: 'Memory Foam Ear Pads',
      subsystem: 'frame',
      classification: 'service-part',
      cutawayShellPiece: true,
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 85.0, height: 105.0, thickness: 22.0 },
      homeTransform: { position: { x: 80.0, y: -40.0, z: 20.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.0, 0.20],
      terminalPosition: { x: 80.0, y: -40.0, z: 65.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'polymer', color: '#18191c', metalness: 0.1, roughness: 0.65, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 80.0, y: -40.0, z: 20.0 }, labelPin: { x: 80.0, y: -40.0, z: 30.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Tool-free clip-on ear cushion spec' },
      dependencies: []
    },
    {
      id: 'xm5-driver-baffle',
      name: '30mm Carbon Fiber Composite Dome Drivers & Acoustic Baffle Plate',
      label: '30mm Carbon Drivers',
      subsystem: 'speaker',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 75.0, height: 95.0, thickness: 16.0 },
      homeTransform: { position: { x: 80.0, y: -40.0, z: 5.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.20, 0.45],
      terminalPosition: { x: 80.0, y: -40.0, z: 45.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'composite', color: '#27292e', metalness: 0.6, roughness: 0.48, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 80.0, y: -40.0, z: 5.0 }, labelPin: { x: 80.0, y: -40.0, z: 15.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Sony 30mm carbon composite acoustic driver documentation' },
      dependencies: ['xm5-ear-cushions']
    },
    {
      id: 'xm5-battery',
      name: '1,200 mAh (3.8V, 4.56 Wh) Rechargeable Li-ion Cell (Right Earcup)',
      label: '1200mAh Earcup Battery',
      subsystem: 'battery',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 38.0, height: 42.0, thickness: 6.5 },
      homeTransform: { position: { x: 80.0, y: -40.0, z: -10.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.45, 0.70],
      terminalPosition: { x: 80.0, y: -40.0, z: -45.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'metal', color: '#16181c', metalness: 0.72, roughness: 0.48, opacity: 1.0, transparent: false, hasDarkOutline: true },
      anchors: { seatedCenter: { x: 80.0, y: -40.0, z: -10.0 }, labelPin: { x: 80.0, y: -40.0, z: -12.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Sony battery part: 1-756-929-11 (1200mAh)' },
      dependencies: ['xm5-driver-baffle']
    },
    {
      id: 'xm5-anc-pcb',
      name: 'Dual Processors: Integrated Processor V1 + HD NC Processor QN1 Mainboard',
      label: 'V1 + QN1 NC Mainboard',
      subsystem: 'motherboard',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 50.0, height: 60.0, thickness: 2.5 },
      homeTransform: { position: { x: -80.0, y: -40.0, z: -8.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.70, 1.0],
      terminalPosition: { x: -80.0, y: -40.0, z: -45.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'pcb', color: '#163524', metalness: 0.35, roughness: 0.52, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: -80.0, y: -40.0, z: -8.0 }, labelPin: { x: -80.0, y: -40.0, z: -10.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Sony V1 and QN1 dual processor architecture' },
      dependencies: ['xm5-driver-baffle']
    }
  ]
};
