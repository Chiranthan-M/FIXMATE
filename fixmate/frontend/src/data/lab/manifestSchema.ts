/**
 * FixMate Hardware Lab — authored phone manifest schema (schemaVersion 1).
 *
 * Phase 0 of the Hardware Lab plan. One manifest describes one phone that is
 * authored for the lab (not an approximate catalogue model). The manifest is
 * the single source for:
 *   - part geometry and mesh kit keys (Phase 1)
 *   - lesson chapters (Phase 2)
 *   - assembly footprints and fastening steps (Phase 3)
 *   - test points, connectors and bench missions (Phase 4)
 *   - quiz questions and hints (Phase 2)
 *
 * Coordinates use the same convention as @fixmate/model device profiles:
 *   origin = centre of the phone, +X = right, +Y = up, +Z = front (display),
 *   all values in millimetres. Rotations are degrees around X, Y and Z.
 *
 * Honesty rules:
 *   - `verified` means the value is backed by the cited profile or a source in
 *     `sources`. `verified: false` marks a training seed that still needs a
 *     check against a teardown or service document.
 *   - Simulated readings always carry `simulated: true`. The lab never presents
 *     them as real electrical measurements.
 */

export const LAB_MANIFEST_SCHEMA_VERSION = 1;

export type Vec3Mm = [number, number, number];

export type LabManifestTier = 'authored';

/* ------------------------------------------------------------------ */
/* Shared catalogues                                                   */
/* ------------------------------------------------------------------ */

/** Mesh maker keys implemented by the Phase 1 phone part library. */
export const LAB_PART_MESHES = {
  frame: 'Structural frame or chassis',
  'rear-cover': 'Rear cover made of plastic or composite',
  'back-glass': 'Rear glass panel',
  'display-panel': 'Complete display assembly',
  'display-layer': 'Internal display layer (panel, touch or backing)',
  'front-glass': 'Front cover glass',
  battery: 'Battery pack',
  'battery-connector': 'Battery board-to-board connector',
  'logic-board': 'Logic board or main PCB',
  chip: 'Chip, SoC, RAM or NAND package',
  'shield-can': 'RF or EMI shield can',
  'camera-module': 'Camera module',
  'visor-bar': 'Camera visor bar',
  'sensor-array': 'Sensor array (front camera or face unlock)',
  'sensor-flex': 'Fingerprint or sensor flex',
  'charging-port': 'Charging port assembly',
  loudspeaker: 'Loudspeaker module',
  'earpiece-speaker': 'Earpiece speaker',
  'haptic-motor': 'Haptic motor',
  'flex-cable': 'Flexible cable or connector flex',
  'wireless-coil': 'Wireless charging coil',
  'thermal-sheet': 'Graphite or thermal sheet',
  'vapor-chamber': 'Vapor chamber',
  'antenna-array': 'Antenna array or antenna flex',
  bracket: 'Bracket or retention cowling',
  screw: 'Screw set or fasteners',
  'sim-tray': 'SIM tray',
  stylus: 'Stylus',
  'generic-part': 'Other part'
} as const satisfies Record<string, string>;

export type LabPartMesh = keyof typeof LAB_PART_MESHES;

export const LAB_MATERIALS = [
  'metal',
  'glass',
  'silicon',
  'copper',
  'polymer',
  'pcb',
  'composite',
  'adhesive'
] as const;

export type LabMaterial = (typeof LAB_MATERIALS)[number];

export const LAB_SOURCE_KINDS = [
  'manufacturer-spec',
  'teardown-reference',
  'catalogue-record',
  'studio-profile',
  'estimate'
] as const;

export type LabSourceKind = (typeof LAB_SOURCE_KINDS)[number];

export const LAB_FASTENER_KINDS = [
  'screw',
  'clip',
  'adhesive',
  'press-connector',
  'solder',
  'slide'
] as const;

export type LabFastenerKind = (typeof LAB_FASTENER_KINDS)[number];

export const LAB_CONNECTOR_KINDS = ['b2b', 'zif', 'coax', 'solder', 'spring'] as const;

export type LabConnectorKind = (typeof LAB_CONNECTOR_KINDS)[number];

export const LAB_TEST_POINT_KINDS = ['power', 'ground', 'data', 'control'] as const;

export type LabTestPointKind = (typeof LAB_TEST_POINT_KINDS)[number];

export const LAB_POLARITIES = ['positive', 'negative', 'none'] as const;

export type LabPolarity = (typeof LAB_POLARITIES)[number];

export const LAB_ASSEMBLY_FASTEN_METHODS = [
  'press',
  'screw',
  'adhesive',
  'solder',
  'clip',
  'slide'
] as const;

export type LabAssemblyFastenMethod = (typeof LAB_ASSEMBLY_FASTEN_METHODS)[number];

export const LAB_MISSION_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

export type LabMissionLevel = (typeof LAB_MISSION_LEVELS)[number];

export const LAB_MISSION_OUTCOMES = ['pass', 'warn', 'fail'] as const;

export type LabMissionOutcome = (typeof LAB_MISSION_OUTCOMES)[number];

/** Shared bench tool catalogue used by Phase 4 missions. */
export const LAB_BENCH_TOOLS = {
  multimeter: { label: 'Multimeter', pins: ['COM', 'V', 'A'] },
  'usb-power-meter': { label: 'USB power meter', pins: ['VBUS', 'GND', 'D+', 'D-'] },
  'bench-supply': { label: 'Bench power supply', pins: ['POS', 'NEG'] },
  'known-good-battery': { label: 'Known-good battery', pins: ['POS', 'NEG'] },
  'known-good-display': { label: 'Known-good display', pins: ['PWR', 'GND', 'DATA'] },
  'known-good-speaker': { label: 'Known-good speaker', pins: ['POS', 'NEG'] }
} as const;

export type LabBenchToolId = keyof typeof LAB_BENCH_TOOLS;

/* ------------------------------------------------------------------ */
/* Manifest records                                                    */
/* ------------------------------------------------------------------ */

export interface LabDimensions {
  width: number;
  height: number;
  thickness: number;
  massGrams?: number;
}

export interface LabSource {
  kind: LabSourceKind;
  title: string;
  url?: string;
  usedFor: string[];
}

export interface LabTransform {
  /** Centre of the part relative to the phone centre, in mm. */
  positionMm: Vec3Mm;
  /** Full size along X, Y and Z, in mm. */
  sizeMm: Vec3Mm;
  rotationDeg?: Vec3Mm;
}

export interface LabManifestPart {
  /** Must match a component id in the device profile. */
  componentId: string;
  mesh: LabPartMesh;
  transform: LabTransform;
  material?: LabMaterial;
  verified: boolean;
  notes?: string;
}

export interface LabFastener {
  id: string;
  componentId: string;
  kind: LabFastenerKind;
  count: number;
  tool?: string;
  torqueCnm?: number;
  verified: boolean;
  notes?: string;
}

export interface LabConnector {
  id: string;
  fromComponentId: string;
  toComponentId: string;
  kind: LabConnectorKind;
  label: string;
  pins?: number;
  locationMm?: Vec3Mm;
  verified: boolean;
  notes?: string;
}

/** A fixed training value shown by the Phase 4 bench simulation. */
export interface LabTrainingReading {
  label: string;
  value: string;
  simulated: true;
}

export interface LabTestPoint {
  id: string;
  componentId: string;
  label: string;
  kind: LabTestPointKind;
  polarity: LabPolarity;
  locationMm: Vec3Mm;
  verified: boolean;
  /** Optional fixed value shown in the training simulation. */
  trainingReading?: LabTrainingReading;
  notes?: string;
}

export interface LabFootprint {
  positionMm: Vec3Mm;
  sizeMm: Vec3Mm;
  rotationDeg?: Vec3Mm;
}

export interface LabAssemblyStep {
  id: string;
  componentId: string;
  title: string;
  instruction: string;
  detail?: string;
  tool?: string;
  safety?: string;
  footprint: LabFootprint;
  fasten: LabAssemblyFastenMethod;
  /** Hold time for press, screw or adhesive actions, in milliseconds. */
  holdMs?: number;
  verified: boolean;
}

export interface LabLessonChapter {
  id: string;
  title: string;
  body: string;
  /** Component ids highlighted on the 3D model for this chapter. */
  componentIds: string[];
  note?: string;
}

export interface LabQuizQuestion {
  /** Component id of the correct answer. */
  componentId: string;
  prompt: string;
  hint: string;
  explanation?: string;
}

export type LabWireEndpoint =
  | { kind: 'test-point'; testPointId: string }
  | { kind: 'tool-pin'; tool: LabBenchToolId; pin: string };

export interface LabBenchWire {
  id: string;
  from: LabWireEndpoint;
  to: LabWireEndpoint;
  label?: string;
}

export interface LabBenchMission {
  id: string;
  title: string;
  summary: string;
  level: LabMissionLevel;
  tools: LabBenchToolId[];
  /** Each wire pairs one tool pin with one phone test point. */
  wires: LabBenchWire[];
  /** Fixed training readings. Never presented as real measurements. */
  readings: LabTrainingReading[];
  outcome: LabMissionOutcome;
  message: string;
  safety?: string[];
  estimatedMinutes?: number;
}

export interface LabManifest {
  schemaVersion: typeof LAB_MANIFEST_SCHEMA_VERSION;
  /** Catalogue device id used in URLs and device selection. */
  deviceId: string;
  /** Key in ALL_DEVICE_PROFILES used by the studio. */
  profileKey: string;
  /** profile.id of the resolved DeviceProfile. */
  profileId: string;
  tier: LabManifestTier;
  brand: string;
  displayName: string;
  releaseYear?: number;
  dimensionsMm: LabDimensions;
  sources: LabSource[];
  safety: string[];
  parts: LabManifestPart[];
  fasteners: LabFastener[];
  connectors: LabConnector[];
  testPoints: LabTestPoint[];
  /** Installation order (reverse of the profile extraction order). */
  assembly: LabAssemblyStep[];
  lesson: LabLessonChapter[];
  quiz: LabQuizQuestion[];
  missions: LabBenchMission[];
  /** Known limits of this manifest, shown to maintainers. */
  notes?: string[];
}
