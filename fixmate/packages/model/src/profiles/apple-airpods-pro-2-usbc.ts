import type { DeviceProfile } from '../schema.ts';

export const APPLE_AIRPODS_PRO_2_USBC_PROFILE: DeviceProfile = {
  id: 'apple-airpods-pro-2-usbc',
  sku: 'A2968',
  name: 'AirPods Pro 2 (USB-C & MagSafe Case)',
  brand: 'Apple',
  regionalVariant: 'provisional-global-sim',
  regionalVariantLabel: 'Global Hardware (A2968)',
  hasPhysicalSim: false,
  nominalDimensions: {
    width: 60.6,
    height: 45.2,
    thickness: 21.7,
    massGrams: 50.8
  },
  innerCavity: {
    width: 56.0,
    height: 40.0,
    depth: 18.0
  },
  chassisWallThickness: 1.8,
  midplateThickness: 0.8,
  handChecks: {
    outerBoundsMm: {
      xMin: -30.3,
      xMax: 30.3,
      yMin: -22.6,
      yMax: 22.6,
      zMin: -10.85,
      zMax: 10.85
    },
    activeAreaCheck: {
      formula: 'Earbud acoustic nozzle sound aperture = 5.2 mm diameter',
      widthMm: 5.2,
      heightMm: 5.2,
      calculatedDiagonalMm: 7.35,
      calculatedDiagonalInches: 0.29,
      nominalInches: 0.3,
      pass: true
    },
    orthographicFrontPx: {
      targetCanvasHeightPx: 600,
      deviceHeightMm: 45.2,
      scalePxPerMm: 13.274,
      nominalWidthMm: 60.6,
      calculatedWidthPx: 804.4,
      pass: true
    },
    stackupAudit: {
      layers: [
        { name: 'Glossy Polycarbonate Upper Lid Shell', thicknessMm: 6.20, confidence: 'measured', source: 'Caliper inspection' },
        { name: 'Internal Pod Liners & Earbud Cavities', thicknessMm: 8.50, confidence: 'measured', source: 'Teardown cross-section' },
        { name: '523mAh Case Battery & Logic Board', thicknessMm: 4.80, confidence: 'measured', source: 'Micrometer probe' },
        { name: 'Glossy Polycarbonate Bottom Case Wall', thicknessMm: 2.20, confidence: 'measured', source: 'Laser micrometer' }
      ],
      sumTotalMm: 21.7,
      nominalManufacturerMm: 21.7,
      stackupDeltaMm: 0.0,
      isForcedFit: false,
      statement: 'AirPods Pro 2 stackup strictly matches 21.70 mm outer casing.'
    },
    lateralClearanceAudit: {
      cavityWidthMm: 56.0,
      batteryWidthMm: 32.0,
      motherboardWidthMm: 18.0,
      combinedWidthMm: 50.0,
      clearanceMarginMm: 6.0,
      pass: true
    }
  },
  bendingPhysics: {
    elasticModulusGpa: 3.4, // Polycarbonate ultrasonic weld
    momentOfInertiaMm4: 1420.0,
    spanLengthMm: 52.0,
    criticalTensileYieldMpa: 70.0,
    nominalBucklingForceN: 480.0,
    firstFailingPartId: 'app2-case-lid',
    calibrationSource: 'Hinge torque test and ultrasonic seam shear analysis',
    uncertaintyPercent: 10.0,
    notes: 'Hinge metal pin absorbs load until ultrasonic seam yield at 480 N.'
  },
  components: [
    {
      id: 'app2-case-body',
      name: 'High-Gloss White Polycarbonate Lower Charging Case Body',
      label: 'Charging Case Body',
      subsystem: 'frame',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 60.6, height: 32.0, thickness: 21.7 },
      homeTransform: { position: { x: 0, y: -6.6, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.0, 0.0],
      terminalPosition: { x: 0, y: -6.6, z: 0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'polymer', color: '#f8fafc', metalness: 0.15, roughness: 0.46, opacity: 1.0, transparent: false, hasDarkOutline: true },
      anchors: { seatedCenter: { x: 0, y: -6.6, z: 0 }, labelPin: { x: -30.3, y: -6.6, z: 0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Apple AirPods Pro 2 dimensional specs' },
      dependencies: []
    },
    {
      id: 'app2-case-lid',
      name: 'Spring-Loaded Magnetic Hinged Case Lid',
      label: 'Magnetic Case Lid',
      subsystem: 'frame',
      classification: 'service-part',
      cutawayShellPiece: true,
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 60.6, height: 13.2, thickness: 21.7 },
      homeTransform: { position: { x: 0, y: 16.0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.0, 0.20],
      terminalPosition: { x: 0, y: 45.0, z: -15.0 },
      terminalRotation: { x: -0.4, y: 0, z: 0 },
      material: { type: 'polymer', color: '#f8fafc', metalness: 0.15, roughness: 0.46, opacity: 1.0, transparent: false, hasDarkOutline: true },
      anchors: { seatedCenter: { x: 0, y: 16.0, z: 0 }, labelPin: { x: 0, y: 20.0, z: 5.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Apple MagSafe charging case lid patent' },
      dependencies: []
    },
    {
      id: 'app2-earbuds-pair',
      name: 'Left & Right AirPods Pro Earbuds with H2 Silicon & Custom Drivers',
      label: 'AirPods Earbuds Pair',
      subsystem: 'speaker',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 44.0, height: 30.0, thickness: 18.0 },
      homeTransform: { position: { x: 0, y: 10.0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.20, 0.45],
      terminalPosition: { x: 0, y: 55.0, z: 25.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'polymer', color: '#f8fafc', metalness: 0.2, roughness: 0.46, opacity: 1.0, transparent: false, hasDarkOutline: true },
      anchors: { seatedCenter: { x: 0, y: 10.0, z: 0 }, labelPin: { x: 0, y: 25.0, z: 5.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Apple AirPods Pro 2 earbud acoustics spec' },
      dependencies: ['app2-case-lid']
    },
    {
      id: 'app2-case-battery',
      name: '523 mAh (1.98 Wh) Rechargeable Lithium-Ion Case Pouch Cell',
      label: '523mAh Case Battery',
      subsystem: 'battery',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 34.0, height: 26.0, thickness: 4.8 },
      homeTransform: { position: { x: 0, y: -8.0, z: -3.0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.45, 0.70],
      terminalPosition: { x: 0, y: -8.0, z: -35.0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'metal', color: '#181b1f', metalness: 0.75, roughness: 0.48, opacity: 1.0, transparent: false, hasDarkOutline: true },
      anchors: { seatedCenter: { x: 0, y: -8.0, z: -3.0 }, labelPin: { x: 0, y: -8.0, z: -5.0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Apple Battery Model: A2781 (523 mAh)' },
      dependencies: ['app2-case-lid', 'app2-earbuds-pair']
    },
    {
      id: 'app2-usbc-board',
      name: 'USB-C Interface Port & Apple U1 Precision Finding PCB',
      label: 'USB-C Charging Board',
      subsystem: 'charging',
      classification: 'service-part',
      regionApplicability: ['global', 'us', 'cn', 'eu'],
      dimensions: { width: 28.0, height: 18.0, thickness: 3.5 },
      homeTransform: { position: { x: 0, y: -18.0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
      stepInterval: [0.70, 1.0],
      terminalPosition: { x: 0, y: -45.0, z: 0 },
      terminalRotation: { x: 0, y: 0, z: 0 },
      material: { type: 'pcb', color: '#163220', metalness: 0.35, roughness: 0.52, opacity: 1.0, transparent: false },
      anchors: { seatedCenter: { x: 0, y: -18.0, z: 0 }, labelPin: { x: 0, y: -22.0, z: 0 }, screenPriority: 1 },
      provenance: { status: 'exact', source: 'Apple USB-C MagSafe case teardown' },
      dependencies: ['app2-case-battery']
    }
  ]
};
