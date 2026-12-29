/**
 * FixMate Pure Model Schema Definitions
 * 
 * Strict typing for:
 * 1. Device profiles, dimensions, cavity budgets, and hand checks
 * 2. Component manifests, DAG dependencies, waypoints, and anchors
 * 3. Provenance records (exact, derived, measured, estimated, unknown)
 * 4. Deterministic evaluated frames (FixMateFrame)
 */

export type ConfidenceStatus = 'exact' | 'derived' | 'measured' | 'estimated' | 'unknown';

export interface EstimateRecord {
  method: string;
  source: string;
  uncertainty: string;
  notes?: string;
}

export type ComponentClassification = 'service-part' | 'inspection-layer';

export type SubsystemGroup =
  | 'display'
  | 'battery'
  | 'camera'
  | 'motherboard'
  | 'charging'
  | 'speaker'
  | 'sensors'
  | 'frame';

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Rotation3D {
  x: number; // radians
  y: number; // radians
  z: number; // radians
}

export interface FastenerDetail {
  headType: 'P2 Pentalobe' | 'Tri-point Y000' | 'Phillips #000' | 'Standoff';
  shankDiameterMm: number;
  lengthMm: number;
  revolutions: number;
  nominalTorqueCnm: number;
}

export interface ConnectorEndpoint {
  type: 'Board-to-Board (B2B)' | 'ZIF Flex' | 'Coaxial RF' | 'Spring Contact';
  pinCount?: number;
  peakMatingForceN: number;
  direction: Vector3D;
}

export interface ThermalLayerDetail {
  material: string;
  inPlaneConductivityWmK: number;
  thicknessMm: number;
}

export interface MaterialSpec {
  type: 'metal' | 'glass' | 'silicon' | 'copper' | 'polymer' | 'pcb' | 'composite';
  color: string;
  metalness: number;
  roughness: number; // Must never be below 0.45 for metals
  opacity: number;
  transparent: boolean;
  roughnessMinAllowed?: number;
  hasDarkOutline?: boolean; // For near-white parts to enhance studio visibility
}

export interface ModelAnchors {
  seatedCenter: Vector3D;
  labelPin: Vector3D;
  screenPriority: number; // 1 = high, 3 = secondary
}

export interface ComponentDefinition {
  id: string;
  name: string;
  label: string;
  subsystem: SubsystemGroup;
  classification: ComponentClassification;
  isSolderedToBoard?: boolean; // True for SoC, RAM, NAND (visual inspection layer, not independently removable)
  regionApplicability: ('global' | 'us' | 'cn' | 'eu')[]; // US iPhone 16 Pro lacks physical SIM
  
  dimensions: {
    width: number;    // X axis (mm)
    height: number;   // Y axis (mm)
    thickness: number;// Z axis (mm)
    massGrams?: number;
  };
  
  homeTransform: {
    position: Vector3D;
    rotation: Rotation3D;
  };
  
  // Extraction trajectory
  stepInterval: [number, number]; // [startProgress01, endProgress01]
  terminalPosition: Vector3D;
  terminalRotation: Rotation3D;
  intermediateWaypoints?: Vector3D[];
  
  // Material and visual presentation
  material: MaterialSpec;
  anchors: ModelAnchors;
  
  // Provenance & Source Evidence
  provenance: {
    status: ConfidenceStatus;
    source: string;
    estimateRecord?: EstimateRecord;
  };
  
  // DAG Dependency Graph
  dependencies: string[]; // Component IDs that must be completely removed before this part begins extraction
  
  // Specific physical mechanics
  fastener?: FastenerDetail;
  isAdhesive?: boolean;
  adhesivePeakForceN?: number;
  connector?: ConnectorEndpoint;
  thermal?: ThermalLayerDetail;
  cutawayShellPiece?: boolean; // When subsystem focus is enabled, can be opened as shell cutaway
}

export interface LayerAuditItem {
  name: string;
  thicknessMm: number;
  confidence: ConfidenceStatus;
  source: string;
  isSoldered?: boolean;
}

export interface HandChecksAudit {
  outerBoundsMm: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    zMin: number;
    zMax: number;
  };
  activeAreaCheck: {
    formula: string;
    widthMm: number;
    heightMm: number;
    calculatedDiagonalMm: number;
    calculatedDiagonalInches: number;
    nominalInches: number;
    pass: boolean;
  };
  orthographicFrontPx: {
    targetCanvasHeightPx: number;
    deviceHeightMm: number;
    scalePxPerMm: number;
    nominalWidthMm: number;
    calculatedWidthPx: number;
    pass: boolean;
  };
  stackupAudit: {
    layers: LayerAuditItem[];
    sumTotalMm: number;
    nominalManufacturerMm: number;
    stackupDeltaMm: number;
    isForcedFit: false; // Explicit policy: NEVER force fit
    statement: string;
  };
  lateralClearanceAudit: {
    cavityWidthMm: number;
    batteryWidthMm: number;
    motherboardWidthMm: number;
    combinedWidthMm: number;
    clearanceMarginMm: number;
    pass: boolean;
  };
}

export interface BendingStressSpec {
  elasticModulusGpa: number;
  momentOfInertiaMm4: number;
  spanLengthMm: number;
  criticalTensileYieldMpa: number;
  nominalBucklingForceN: number;
  firstFailingPartId: string;
  calibrationSource: string;
  uncertaintyPercent: number;
  notes: string;
}

export interface DeviceProfile {
  id: string;
  sku: string;
  name: string;
  brand: string;
  regionalVariant: 'provisional-global-sim' | 'us-esim' | 'cn-dual-sim';
  regionalVariantLabel: string;
  hasPhysicalSim: boolean;
  
  nominalDimensions: {
    width: number;
    height: number;
    thickness: number;
    massGrams: number;
  };
  
  innerCavity: {
    width: number;
    height: number;
    depth: number;
  };
  
  chassisWallThickness: number;
  midplateThickness: number;
  
  handChecks: HandChecksAudit;
  bendingPhysics: BendingStressSpec;
  components: ComponentDefinition[];
}

export interface EvaluatedComponent {
  id: string;
  name: string;
  label: string;
  subsystem: SubsystemGroup;
  classification: ComponentClassification;
  isSolderedToBoard: boolean;
  position: Vector3D;
  rotation: Rotation3D;
  displacementMm: number;
  localProgress01: number;
  isSeated: boolean;
  isExtracted: boolean;
  isVisible: boolean;
  isCutawayHidden: boolean;
  isDimmed: boolean;
  isFocused: boolean;
  color: string;
  opacity: number;
  roughness: number;
  metalness: number;
  hasDarkOutline: boolean;
  labelAnchorWorld: Vector3D;
  activeTorqueCnm: number;
  activeAdhesiveForceN: number;
  activeConnectorForceN: number;
  provenance: {
    status: ConfidenceStatus;
    source: string;
    estimateRecord?: EstimateRecord;
  };
}

export interface SubsystemMetric {
  id: SubsystemGroup;
  name: string;
  maxDisplacementMm: number;
  avgDisplacementMm: number;
  totalParts: number;
  extractedParts: number;
}

export interface StressEvaluation {
  bendLoadN: number;
  deflectionMm: number;
  maxStressMpa: number;
  safetyFactor: number;
  isYielded: boolean;
  isCriticalFailure: boolean;
  failingComponentId: string;
  failingComponentName: string;
  failureWarning: string;
  method: string;
  uncertainty: string;
}

export interface TourStageExplanation {
  stageNumber: number;
  stageCount: number;
  phaseName: string;
  headline: string;
  fullExplanation: string;
  focusSubsystem: SubsystemGroup | 'exterior' | 'optics';
  keyPartsInView: string[];
  serviceGuidelines: string;
  torqueOrThermalSpec: string;
  safetyAlert: string;
  requiredTools: string[];
}

export interface TourPose {
  timeSec: number;
  cameraPosition: Vector3D;
  cameraTarget: Vector3D;
  spotlightTarget: Vector3D | null;
  activeStepTitle: string;
  stageNumber?: number;
  stageCount?: number;
  explanation?: TourStageExplanation;
}

export interface FixMateFrame {
  profileId: string;
  regionalVariant: string;
  progress01: number;
  progressPercent: number;
  
  components: Record<string, EvaluatedComponent>;
  componentList: EvaluatedComponent[];
  subsystems: Record<SubsystemGroup, SubsystemMetric>;
  
  activeComponentId: string | null;
  focusedSubsystem: SubsystemGroup | null;
  cameraPreset: 'hero' | 'front' | 'rear' | 'side' | 'top';
  
  metrics: {
    totalDisplacementMm: number;
    maxComponentDisplacementMm: number;
    partsDisplacedCount: number;
    partsTotalCount: number;
    activeTorqueCnm: number;
    activeAdhesiveN: number;
    activeConnectorN: number;
  };
  
  stress: StressEvaluation;
  tour: TourPose;
  timestampMs: number;
}
