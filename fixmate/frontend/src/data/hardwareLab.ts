import {
  ALL_DEVICE_PROFILES,
  createUniversalProfile,
  getDeviceProfile,
  type ComponentDefinition,
  type DeviceProfile,
  type SubsystemGroup
} from '@fixmate/model';
import { CATALOG_DEVICE_DATA, type CatalogDevice } from './catalogRepairProfiles';
import { getComponentRepairInfo, getDeviceRepairSummary } from './componentRepairInfo';
import { getLabManifest } from './lab/manifests';
import type {
  LabAssemblyFastenMethod,
  LabBenchMission,
  LabConnector,
  LabConnectorKind,
  LabFastener,
  LabFootprint,
  LabManifest,
  LabTestPoint
} from './lab/manifestSchema';

export type {
  LabAssemblyFastenMethod,
  LabBenchMission,
  LabFastener,
  LabFootprint,
  LabTestPoint
} from './lab/manifestSchema';
import { DEVICE_KEY_ALIASES } from '../services/deviceMedia';

/**
 * Universal Hardware Lab data layer.
 *
 * One shared component/connection/sequence manifest serves every device.
 * Authored profiles keep their own parts. Catalogue devices without a full
 * teardown profile get an honest approximate smartphone model whose geometry
 * and component positions are clearly labelled as unverified.
 */

export type LabAccuracy = 'reference-profile' | 'approximate';

export interface LabSpec {
  label: string;
  value: string;
}

export interface LabComponent {
  id: string;
  name: string;
  label: string;
  subsystem: SubsystemGroup;
  subsystemLabel: string;
  classification: 'service-part' | 'inspection-layer';
  accuracy: string;
  accuracyNote: string;
  role: string;
  specs: LabSpec[];
  faults: string[];
  safety: string[];
  connections: LabConnection[];
  guideId?: string;
  tools: string[];
  minutes?: number;
  difficulty?: string;
}

export type ConnectionKind = 'power' | 'display' | 'data' | 'audio' | 'mechanical';

export interface LabConnection {
  id: string;
  from: string;
  to: string;
  label: string;
  kind: ConnectionKind;
  detail: string;
  /** Connector details supplied by an authored manifest (Phase 4). */
  connectorKind?: LabConnectorKind;
  pins?: number;
  verified?: boolean;
  source: 'manifest' | 'generated';
}

export interface LabStep {
  index: number;
  componentId: string;
  componentLabel: string;
  title: string;
  instruction: string;
  detail: string;
  tool?: string;
  safety?: string;
  progressStart: number;
  progressEnd: number;
  /** `manifest` for authored assembly steps; `generated` for profile-order steps. */
  source: 'manifest' | 'generated';
  /** Authored footprint and fastening data (Phase 3). */
  footprint?: LabFootprint;
  fasten?: LabAssemblyFastenMethod;
  holdMs?: number;
  verified?: boolean;
  fasteners?: LabFastener[];
}

export interface LabLesson {
  id: string;
  title: string;
  summary: string;
  componentIds: string[];
  connectionIds: string[];
  /** Optional chapter note from an authored manifest. */
  note?: string;
  /** `manifest` for authored chapters; `generated` for connection-path lessons. */
  source: 'manifest' | 'generated';
}

export interface LabQuizQuestion {
  componentId: string;
  label: string;
  prompt: string;
  hint: string;
  explanation?: string;
  subsystemLabel: string;
}

export interface LabDevice {
  id: string;
  catalogId: string;
  brand: string;
  name: string;
  displayName: string;
  category: string;
  isSmartphone: boolean;
  accuracy: LabAccuracy;
  accuracyLabel: string;
  accuracyNote: string;
  profile: DeviceProfile;
  components: LabComponent[];
  connections: LabConnection[];
  disassembly: LabStep[];
  assembly: LabStep[];
  assemblySource: 'manifest' | 'generated';
  /** Manifest fasteners for authored phones; empty for approximate phones. */
  fasteners: LabFastener[];
  connectorSource: 'manifest' | 'generated';
  testPoints: LabTestPoint[];
  testPointSource: 'manifest' | 'none';
  missions: LabBenchMission[];
  missionSource: 'manifest' | 'none';
  specs: LabSpec[];
  safety: string[];
  lessons: LabLesson[];
  quiz: LabQuizQuestion[];
  lessonSource: 'manifest' | 'generated';
  quizSource: 'manifest' | 'generated';
  manifestId?: string;
  primaryComponentBySubsystem: Partial<Record<SubsystemGroup, string>>;
}

export const SUBSYSTEM_LABELS: Record<SubsystemGroup, string> = {
  display: 'Display & Glass',
  battery: 'Battery & Power',
  motherboard: 'Logic Board & Silicon',
  camera: 'Camera & Optics',
  charging: 'Charging & Ports',
  speaker: 'Speaker & Haptics',
  sensors: 'Sensors & Biometrics',
  frame: 'Frame & Enclosure'
};

const FAULTS_BY_SUBSYSTEM: Record<SubsystemGroup, string[]> = {
  display: ['No image or black screen', 'Touch does not respond', 'Cracks or dead pixel rows', 'Flicker or green tint'],
  battery: ['Rapid battery drain', 'Unexpected shutdown', 'Battery not charging', 'Swollen battery or lifted cover', 'Battery not detected'],
  motherboard: ['No power or no boot', 'Random restarts', 'No display or camera output', 'Charging stops under load'],
  camera: ['Blurry or soft photos', 'Black or green camera frames', 'Camera app crashes', 'Autofocus noise'],
  charging: ['Cable does not charge', 'Loose or intermittent port', 'Slow charging or no data', 'Microphone or SIM faults'],
  speaker: ['No sound from speaker', 'Distorted or crackling audio', 'Weak earpiece volume', 'No vibration'],
  sensors: ['Fingerprint or face unlock fails', 'Proximity sensor stays blank during calls', 'Auto-brightness does not work'],
  frame: ['Bent frame or cracked back cover', 'Loose frame screws or clips', 'Water or dust ingress', 'Antenna or signal faults']
};

const SPEC_KEYS_BY_SUBSYSTEM: Record<SubsystemGroup, string[]> = {
  display: ['display', 'screen'],
  battery: ['battery'],
  motherboard: ['processor', 'chipset', 'soc', 'ram', 'storage'],
  camera: ['cameras', 'camera'],
  charging: ['ports', 'charging_port', 'charging'],
  speaker: ['audio', 'speaker'],
  sensors: ['biometrics', 'sensors'],
  frame: ['chassis', 'build', 'waterproof']
};

const APPROX_SUFFIX: Record<SubsystemGroup, string> = {
  display: 'Display Assembly',
  battery: 'Battery Cell Pack',
  motherboard: 'Main Logic Board',
  camera: 'Rear Camera Module',
  charging: 'Charging Port Sub-Board',
  speaker: 'Loudspeaker Module',
  sensors: 'Sensor Flex',
  frame: 'Structural Midframe'
};

const PROFILE_NAME_TO_SUBSYSTEM: Record<string, SubsystemGroup> = {
  display: 'display',
  screen: 'display',
  battery: 'battery',
  motherboard: 'motherboard',
  'main logic board': 'motherboard',
  cameras: 'camera',
  camera: 'camera',
  'charging-board': 'charging',
  charging: 'charging',
  speaker: 'speaker',
  audio: 'speaker',
  frame: 'frame',
  chassis: 'frame'
};

const APPROXIMATE_NOTE =
  'No verified teardown is published for this model. Layers follow a typical smartphone architecture; exact part positions, sizes and connector locations are not verified.';
const REFERENCE_NOTE =
  'Built from the authored FixMate device profile. Geometry is procedural and may simplify fine detail; the component record is the reference.';

/** All catalogue devices, newest data source shared with the repair hub. */
export const ALL_CATALOG_DEVICES: CatalogDevice[] = Object.values(CATALOG_DEVICE_DATA);

/** Every smartphone in the existing catalogue. */
export const SMARTPHONE_CATALOG: CatalogDevice[] = ALL_CATALOG_DEVICES
  .filter((device) => device.category === 'smartphones')
  .sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));

/** Devices that use their authored FixMate 3D profile instead of the approximate builder. */
export const REFERENCE_PROFILE_IDS = new Set(Object.keys(ALL_DEVICE_PROFILES));

const approximateProfileCache = new Map<string, DeviceProfile>();

export function resolveCatalogId(idOrProfile: string): string {
  if (CATALOG_DEVICE_DATA[idOrProfile]) return idOrProfile;
  const alias = DEVICE_KEY_ALIASES[idOrProfile];
  if (alias && CATALOG_DEVICE_DATA[alias]) return alias;
  // Compare by profile identity for aliases such as s24-ultra.
  const profile = ALL_DEVICE_PROFILES[idOrProfile];
  if (profile) {
    for (const [key, candidate] of Object.entries(ALL_DEVICE_PROFILES)) {
      if (candidate.id === profile.id && CATALOG_DEVICE_DATA[key]) return key;
    }
  }
  return idOrProfile;
}

export function isReferenceProfile(idOrProfile: string): boolean {
  const profile = ALL_DEVICE_PROFILES[idOrProfile];
  if (!profile) return false;
  return !profile.components.some(
    (component) => component.provenance.estimateRecord?.method === 'procedural-layer'
  );
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function derivePhoneDimensions(record: CatalogDevice) {
  const displayText = `${record.specs.display || record.specs.screen || ''}`;
  const match = displayText.match(/(\d+(?:\.\d+)?)\s*[- ]?(?:inch|"|”)/i);
  const inches = match ? Number(match[1]) : 0;
  if (inches >= 3 && inches <= 9) {
    const diagonalMm = inches * 25.4;
    const ratio = 20 / 9;
    const height = diagonalMm * (ratio / Math.sqrt(1 + ratio * ratio));
    const width = height / ratio;
    return {
      width: round1(width + 4),
      height: round1(height + 6),
      thickness: 8.5,
      massGrams: 195
    };
  }
  return { width: 75, height: 155, thickness: 8.5, massGrams: 195 };
}

function catalogComponentName(record: CatalogDevice, subsystem: SubsystemGroup): string | undefined {
  const found = record.components.find((component) => {
    const key = component.subsystem || component.key;
    const mapped = PROFILE_NAME_TO_SUBSYSTEM[key] || PROFILE_NAME_TO_SUBSYSTEM[component.subsystem];
    return mapped === subsystem;
  });
  if (!found) return undefined;
  return found.name;
}

function cleanLabel(record: CatalogDevice, name: string): string {
  const prefix = new RegExp(`^${record.brand}\\s+|^${record.name}\\s+`, 'i');
  return name.replace(prefix, '').trim() || name;
}

/**
 * Builds an honest approximate smartphone profile from a catalogue record.
 * Dimensions use the published display size where available; otherwise a
 * typical 6.5-inch smartphone envelope is used and labelled as estimated.
 */
export function buildApproximatePhoneProfile(record: CatalogDevice): DeviceProfile {
  const cached = approximateProfileCache.get(record.id);
  if (cached) return cached;

  const dims = derivePhoneDimensions(record);
  const base = createUniversalProfile({
    id: record.id,
    name: record.name,
    brand: record.brand,
    model_number: record.modelNumber || 'CATALOG',
    dimensions_mm: dims,
    category_id: record.category
  });

  const { width, height, thickness } = base.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;
  const devId = record.id;
  const displaySpec = record.specs.display || record.specs.screen || '';
  const batterySpec = record.specs.battery || '';
  const cameraSpec = record.specs.cameras || '';
  const processorSpec = record.specs.processor || '';
  const chargingSpec = record.specs.ports || record.specs.charging_port || '';
  const audioSpec = record.specs.audio || '';
  const chassisSpec = record.specs.chassis || record.specs.waterproof || '';

  const approxSource = (what: string) =>
    `Approximate educational ${what} of the ${record.brand} ${record.name}. Not verified against a device teardown.`;

  const layerProvenance = (what: string) => ({
    status: 'estimated' as const,
    source: approxSource(what),
    estimateRecord: {
      method: 'procedural-layer',
      source: 'FixMate universal smartphone template',
      uncertainty: 'Component geometry, position and connector layout are approximate.'
    }
  });

  const component = (
    idSuffix: string,
    name: string,
    label: string,
    subsystem: SubsystemGroup,
    opts: {
      position: { x: number; y: number; z: number };
      width: number;
      height: number;
      thickness: number;
      stepInterval: [number, number];
      terminal: { x: number; y: number; z: number };
      color: string;
      materialType: ComponentDefinition['material']['type'];
      layer: boolean;
      dependencies: string[];
      sourceNote?: string;
      rotationX?: number;
    }
  ): ComponentDefinition => ({
    id: `${devId}-${idSuffix}`,
    name,
    label,
    subsystem,
    classification: 'service-part',
    regionApplicability: ['global', 'us', 'cn', 'eu'],
    dimensions: { width: opts.width, height: opts.height, thickness: opts.thickness },
    homeTransform: {
      position: opts.position,
      rotation: { x: 0, y: 0, z: 0 }
    },
    stepInterval: opts.stepInterval,
    terminalPosition: opts.terminal,
    terminalRotation: { x: opts.rotationX ?? 0, y: 0, z: 0 },
    material: {
      type: opts.materialType,
      color: opts.color,
      metalness: opts.materialType === 'metal' ? 0.8 : 0.3,
      roughness: 0.5,
      opacity: 1,
      transparent: false
    },
    anchors: {
      seatedCenter: opts.position,
      labelPin: { x: opts.position.x, y: opts.position.y, z: opts.position.z + tHalf },
      screenPriority: 1
    },
    provenance: opts.layer
      ? layerProvenance(opts.sourceNote || label)
      : {
          status: 'estimated',
          source: approxSource(opts.sourceNote || label),
          estimateRecord: {
            method: 'approximate-mesh',
            source: 'FixMate universal smartphone template',
            uncertainty: 'Part size and position are approximate.'
          }
        },
    dependencies: opts.dependencies
  });

  const displayName = catalogComponentName(record, 'display')
    ? `${record.brand} ${record.name} ${catalogComponentName(record, 'display')}`
    : `${record.brand} ${record.name} ${APPROX_SUFFIX.display}`;
  const batteryName = batterySpec
    ? `${batterySpec.split(/[,(]/)[0].trim()} Battery Pack`
    : `${record.brand} ${record.name} ${APPROX_SUFFIX.battery}`;
  const cameraName = cameraSpec
    ? `${cameraSpec.split(/[,(]/)[0].trim()} Camera Module`
    : `${record.brand} ${record.name} ${APPROX_SUFFIX.camera}`;
  const motherboardName = processorSpec
    ? `${processorSpec.split('(')[0].trim()} Logic Board`
    : `${record.brand} ${record.name} ${APPROX_SUFFIX.motherboard}`;

  const components: ComponentDefinition[] = [
    component('back-cover', `${record.brand} ${record.name} Rear Cover`, 'Back Cover', 'frame', {
      position: { x: 0, y: 0, z: -tHalf * 0.9 },
      width: width * 0.98,
      height: height * 0.98,
      thickness: thickness * 0.12,
      stepInterval: [0, 0.16],
      terminal: { x: 0, y: 0, z: -55 },
      color: '#1a1c22',
      materialType: 'glass',
      layer: true,
      dependencies: [],
      rotationX: -0.06
    }),
    component('charging-board', `${record.brand} ${record.name} ${APPROX_SUFFIX.charging}`, 'Charging Port Board', 'charging', {
      position: { x: 0, y: -hHalf * 0.8, z: -0.4 },
      width: Math.max(18, width * 0.34),
      height: Math.max(4, height * 0.035),
      thickness: Math.max(1.2, thickness * 0.25),
      stepInterval: [0.16, 0.28],
      terminal: { x: 0, y: -hHalf - 30, z: -6 },
      color: '#1e3a1e',
      materialType: 'pcb',
      layer: false,
      dependencies: [`${devId}-back-cover`],
      sourceNote: chargingSpec ? `Charging reference: ${chargingSpec}` : undefined
    }),
    component('speaker', `${record.brand} ${record.name} ${APPROX_SUFFIX.speaker}`, 'Loudspeaker', 'speaker', {
      position: { x: width * 0.2, y: -hHalf * 0.7, z: -0.8 },
      width: Math.max(16, width * 0.3),
      height: Math.max(6, height * 0.07),
      thickness: Math.max(1.5, thickness * 0.22),
      stepInterval: [0.28, 0.38],
      terminal: { x: width * 0.2, y: -hHalf - 26, z: -8 },
      color: '#2a2f37',
      materialType: 'composite',
      layer: false,
      dependencies: [`${devId}-back-cover`],
      sourceNote: audioSpec ? `Audio reference: ${audioSpec}` : undefined
    }),
    component('camera', cameraName, cleanLabel(record, cameraName).slice(0, 26) || 'Rear Camera', 'camera', {
      position: { x: width * 0.22, y: hHalf * 0.62, z: -thickness * 0.12 },
      width: width * 0.38,
      height: height * 0.16,
      thickness: thickness * 0.32,
      stepInterval: [0.38, 0.5],
      terminal: { x: width * 0.22, y: hHalf * 0.62, z: -72 },
      color: '#0d1117',
      materialType: 'glass',
      layer: true,
      dependencies: [`${devId}-back-cover`]
    }),
    component('battery', batteryName, 'Battery Pack', 'battery', {
      position: { x: -width * 0.1, y: -height * 0.1, z: -thickness * 0.1 },
      width: width * 0.58,
      height: height * 0.52,
      thickness: thickness * 0.62,
      stepInterval: [0.5, 0.64],
      terminal: { x: -width * 0.1, y: -height * 0.1, z: -52 },
      color: '#16191d',
      materialType: 'metal',
      layer: true,
      dependencies: [`${devId}-back-cover`]
    }),
    component('motherboard', motherboardName, 'Logic Board', 'motherboard', {
      position: { x: 0, y: height * 0.24, z: -thickness * 0.06 },
      width: width * 0.78,
      height: height * 0.34,
      thickness: thickness * 0.2,
      stepInterval: [0.64, 0.82],
      terminal: { x: 0, y: height * 0.24, z: -28 },
      color: '#163524',
      materialType: 'pcb',
      layer: true,
      dependencies: [`${devId}-battery`, `${devId}-camera`]
    }),
    component('display', displayName, 'Display Assembly', 'display', {
      position: { x: 0, y: 0, z: tHalf * 0.9 },
      width: width * 0.98,
      height: height * 0.98,
      thickness: thickness * 0.18,
      stepInterval: [0.82, 1.0],
      terminal: { x: 0, y: 0, z: 60 },
      color: '#090a0d',
      materialType: 'glass',
      layer: true,
      dependencies: [`${devId}-motherboard`],
      sourceNote: displaySpec ? `Display reference: ${displaySpec}` : undefined,
      rotationX: 0.08
    }),
    component('frame', `${record.brand} ${record.name} ${APPROX_SUFFIX.frame}`, 'Structural Midframe', 'frame', {
      position: { x: 0, y: 0, z: 0 },
      width,
      height,
      thickness: thickness * 0.5,
      stepInterval: [0, 0],
      terminal: { x: 0, y: 0, z: 0 },
      color: '#2b2e35',
      materialType: 'metal',
      layer: true,
      dependencies: [],
      sourceNote: chassisSpec ? `Chassis reference: ${chassisSpec}` : undefined
    })
  ];

  // Use catalogue component names where the catalogue has an authored record.
  for (const comp of components) {
    const catalogName = catalogComponentName(record, comp.subsystem);
    if (catalogName && comp.subsystem !== 'frame') {
      comp.name = catalogName;
    }
  }

  const profile: DeviceProfile = {
    ...base,
    id: record.id,
    sku: record.modelNumber || 'CATALOG',
    name: record.name.toLowerCase().startsWith(record.brand.toLowerCase())
      ? record.name
      : `${record.brand} ${record.name}`,
    brand: record.brand,
    hasPhysicalSim: !/esim|e-sim/i.test(`${record.notes} ${record.name}`),
    components,
    handChecks: {
      ...base.handChecks,
      stackupAudit: {
        ...base.handChecks.stackupAudit,
        statement: `Approximate ${thickness} mm envelope derived from the catalogue specification. Not a measured stack-up.`,
        layers: base.handChecks.stackupAudit.layers.map((layer) => ({
          ...layer,
          confidence: 'estimated' as const,
          source: 'Approximate universal smartphone template'
        }))
      }
    }
  };

  approximateProfileCache.set(record.id, profile);
  return profile;
}

/** Resolves the studio profile for a device id: authored profile or honest approximate. */
export function getLabProfile(idOrKey: string): DeviceProfile {
  if (ALL_DEVICE_PROFILES[idOrKey]) return ALL_DEVICE_PROFILES[idOrKey];
  const catalogId = resolveCatalogId(idOrKey);
  const record = CATALOG_DEVICE_DATA[catalogId];
  if (record && record.category === 'smartphones') {
    return buildApproximatePhoneProfile(record);
  }
  if (record) {
    return createUniversalProfile({
      id: record.id,
      name: record.name,
      brand: record.brand,
      model_number: record.modelNumber || 'CATALOG',
      category_id: record.category
    });
  }
  return getDeviceProfile(idOrKey);
}

function isApproximateProfile(profile: DeviceProfile): boolean {
  return !ALL_DEVICE_PROFILES[profile.id] || profile.components.some(
    (component) => component.provenance.estimateRecord?.method === 'procedural-layer'
  );
}

/**
 * Mirrors the scene's layer-to-component mapping so the lab selects the same
 * component that a click on a 3D layer resolves to.
 */
function buildLayerFocusMap(profile: DeviceProfile): Partial<Record<SubsystemGroup, string>> {
  const map: Partial<Record<SubsystemGroup, string>> = {};
  for (const comp of profile.components) {
    const haystack = `${comp.name} ${comp.label}`.toLowerCase();
    if (comp.subsystem === 'display' && !map.display) map.display = comp.id;
    else if (comp.subsystem === 'battery' && !map.battery) map.battery = comp.id;
    else if (comp.subsystem === 'camera' && !map.camera) map.camera = comp.id;
    else if (comp.subsystem === 'motherboard' && !map.motherboard && /board|mainboard|logic/.test(haystack)) map.motherboard = comp.id;
    else if (comp.subsystem === 'frame' && !map.frame && /frame|chassis|back|housing|enclosure/.test(haystack)) map.frame = comp.id;
  }
  // Charging, speaker, sensor: pick the first component in that subsystem.
  for (const subsystem of ['charging', 'speaker', 'sensors'] as SubsystemGroup[]) {
    const found = profile.components.find((component) => component.subsystem === subsystem);
    if (found) map[subsystem] = found.id;
  }
  return map;
}

function catalogGuideFor(record: CatalogDevice | undefined, comp: ComponentDefinition): string | undefined {
  if (!record) return undefined;
  const name = `${comp.name} ${comp.label}`.toLowerCase();
  const guide = record.guides.find((candidate) => {
    const target = String(candidate.target || '').toLowerCase();
    if (!target) return false;
    return target === comp.id.toLowerCase() ||
      target === comp.subsystem ||
      name.includes(target) ||
      target.includes(comp.subsystem) ||
      candidate.id.toLowerCase().includes(comp.subsystem);
  });
  return guide?.id;
}

function specForSubsystem(record: CatalogDevice | undefined, subsystem: SubsystemGroup): LabSpec[] {
  if (!record) return [];
  const specs: LabSpec[] = [];
  for (const key of SPEC_KEYS_BY_SUBSYSTEM[subsystem]) {
    const value = record.specs[key];
    if (value) {
      specs.push({ label: key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()), value });
    }
  }
  return specs;
}

function buildConnections(profile: DeviceProfile, primary: Partial<Record<SubsystemGroup, string>>): LabConnection[] {
  const edges: LabConnection[] = [];
  const add = (kind: ConnectionKind, fromSys: SubsystemGroup, toSys: SubsystemGroup, label: string, detail: string) => {
    const from = primary[fromSys];
    const to = primary[toSys];
    if (!from || !to || from === to) return;
    edges.push({ id: `${from}--${to}-${kind}`, from, to, label, kind, detail, source: 'generated' });
  };

  const hub = primary.motherboard;
  if (hub) {
    add('power', 'battery', 'motherboard', 'Battery flex — board-to-board power connector', 'The battery flex carries the main power rail into the logic board. Disconnect it first for service and reconnect it last.');
    add('power', 'charging', 'motherboard', 'Charging sub-board flex — power and USB data', 'The charging port board routes USB power and data to the logic board. On many phones it also carries the microphone and antenna contacts.');
    add('display', 'display', 'motherboard', 'Display flex — video, touch and bias power', 'The display flex connects the OLED/LCD panel and touch digitizer to the logic board. On most phones it is the last connector to release and the first to test.');
    add('data', 'camera', 'motherboard', 'Camera flex connectors — sensor data and power', 'Each camera module has its own board-to-board flex. Release the connector with a spudger, never by pulling the cable.');
    add('audio', 'speaker', 'motherboard', 'Speaker / coax flex — audio drive', 'The loudspeaker and vibration motor share a flex or spring contacts with the logic board.');
    add('data', 'sensors', 'motherboard', 'Sensor flex — fingerprint or proximity data', 'Biometric and proximity flexes connect to the logic board and are paired or calibrated on many models.');
  }
  const chassis = primary.frame;
  const back = profile.components.find((comp) => comp.subsystem === 'frame' && /back|rear|cover|lid|glass/i.test(`${comp.name} ${comp.label}`));
  if (chassis && back && back.id !== chassis) {
    edges.push({
      id: `${back.id}--${chassis}-mechanical`,
      from: back.id,
      to: chassis,
      label: 'Rear cover — perimeter adhesive or clips',
      kind: 'mechanical',
      detail: 'The rear cover is the service access point on most phones. Some models open from the display instead; check the device guide before prying.',
      source: 'generated'
    });
  }
  return edges;
}

function buildLessons(connections: LabConnection[], primary: Partial<Record<SubsystemGroup, string>>): LabLesson[] {
  const lessons: LabLesson[] = [];
  const push = (id: string, title: string, summary: string, kinds: ConnectionKind[]) => {
    const edges = connections.filter((edge) => kinds.includes(edge.kind));
    if (!edges.length) return;
    const ids = new Set<string>();
    edges.forEach((edge) => {
      ids.add(edge.from);
      ids.add(edge.to);
    });
    lessons.push({ id, title, summary, componentIds: [...ids], connectionIds: edges.map((edge) => edge.id), source: 'generated' });
  };
  push('power', 'Power path', 'Trace how energy moves from the charging port and battery into the logic board.', ['power']);
  push('display', 'Display path', 'Follow the display flex from the panel to the logic board.', ['display']);
  push('data', 'Camera and sensor paths', 'See how cameras and biometric flexes terminate on the logic board.', ['data']);
  push('audio', 'Audio path', 'Trace the speaker and haptic connection to the logic board.', ['audio']);
  push('mechanical', 'Enclosure', 'Understand how the rear cover attaches to the frame.', ['mechanical']);
  if (!lessons.length && primary.motherboard) {
    lessons.push({
      id: 'explore',
      title: 'Free exploration',
      summary: 'Pick any component in the 3D model or list to inspect its connections.',
      componentIds: Object.values(primary).filter(Boolean) as string[],
      connectionIds: connections.map((edge) => edge.id),
      source: 'generated'
    });
  }
  return lessons;
}

const CONNECTOR_KIND_TEXT: Record<LabConnectorKind, string> = {
  b2b: 'Board-to-board connector',
  zif: 'ZIF flex connector',
  coax: 'Coaxial connector',
  solder: 'Solder joint',
  spring: 'Spring contact'
};

/** Maps a manifest connector kind to the colour/path group on the lab map. */
function connectionKindForConnector(
  connector: LabConnector,
  fromComponent: ComponentDefinition | undefined
): ConnectionKind {
  const subsystem = fromComponent?.subsystem;
  if (subsystem === 'battery' || subsystem === 'charging') return 'power';
  if (subsystem === 'display') return 'display';
  if (subsystem === 'speaker') return 'audio';
  if (subsystem === 'frame') return 'mechanical';
  return 'data';
}

/** Authored connectors replace the generated connection map for a manifest phone. */
function buildManifestConnections(manifest: LabManifest, profile: DeviceProfile): LabConnection[] {
  const componentById = new Map(profile.components.map((component) => [component.id, component]));
  return manifest.connectors.flatMap((connector) => {
    const fromComponent = componentById.get(connector.fromComponentId);
    const toComponent = componentById.get(connector.toComponentId);
    if (!fromComponent || !toComponent) return [];
    const kindText = CONNECTOR_KIND_TEXT[connector.kind] || connector.kind;
    const pinText = connector.pins !== undefined ? ` · ${connector.pins} pins` : '';
    const noteText = connector.notes ? ` ${connector.notes}` : '';
    return [{
      id: connector.id,
      from: connector.fromComponentId,
      to: connector.toComponentId,
      label: connector.label,
      kind: connectionKindForConnector(connector, fromComponent),
      detail: `${kindText}${pinText}.${noteText}`.trim(),
      connectorKind: connector.kind,
      ...(connector.pins !== undefined ? { pins: connector.pins } : {}),
      verified: connector.verified,
      source: 'manifest' as const
    } satisfies LabConnection];
  });
}

/** Authored lesson chapters map straight to the shared lesson model. */
function buildManifestLessons(manifest: LabManifest, connections: LabConnection[]): LabLesson[] {
  return manifest.lesson.map((chapter) => {
    const componentIds = [...chapter.componentIds];
    const componentSet = new Set(componentIds);
    const connectionIds = connections
      .filter((edge) => componentSet.has(edge.from) || componentSet.has(edge.to))
      .map((edge) => edge.id);
    return {
      id: `manifest-${chapter.id}`,
      title: chapter.title,
      summary: chapter.body,
      componentIds,
      connectionIds,
      ...(chapter.note ? { note: chapter.note } : {}),
      source: 'manifest' as const
    };
  });
}

/** Authored quiz questions reuse the manifest prompt, hint and answer id. */
function buildManifestQuiz(manifest: LabManifest, components: LabComponent[]): LabQuizQuestion[] {
  const byId = new Map(components.map((component) => [component.id, component]));
  return manifest.quiz.flatMap((question) => {
    const component = byId.get(question.componentId);
    if (!component) return [];
    return [{
      componentId: question.componentId,
      label: component.label || component.name,
      prompt: question.prompt,
      hint: question.hint,
      ...(question.explanation ? { explanation: question.explanation } : {}),
      subsystemLabel: component.subsystemLabel
    } satisfies LabQuizQuestion];
  });
}

function generatedHint(component: LabComponent): string {
  const role = component.subsystem === 'battery' ? 'stores power' : component.subsystem === 'display' ? 'shows the interface' : component.subsystem === 'camera' ? 'captures images' : component.subsystem === 'charging' ? 'handles cable power and data' : component.subsystem === 'speaker' ? 'produces sound' : component.subsystem === 'motherboard' ? 'runs the system' : 'forms the body';
  return `Look in the ${component.subsystemLabel} group. It ${role}.`;
}

/** Practice quiz for approximate phones with no authored manifest. */
function buildGeneratedQuiz(components: LabComponent[], primary: Partial<Record<SubsystemGroup, string>>): LabQuizQuestion[] {
  const primaryIds = new Set(Object.values(primary).filter(Boolean) as string[]);
  return components
    .filter((component) => primaryIds.has(component.id) && component.classification === 'service-part')
    .map((component) => ({
      componentId: component.id,
      label: component.label || component.name,
      prompt: `Find the ${component.label || component.name}.`,
      hint: generatedHint(component),
      subsystemLabel: component.subsystemLabel
    }));
}

function buildSteps(
  labComponents: LabComponent[],
  profile: DeviceProfile,
  direction: 'disassembly' | 'assembly'
): LabStep[] {
  const defs = profile.components
    .filter((comp) => comp.stepInterval[1] > comp.stepInterval[0] + 0.001)
    .sort((a, b) => a.stepInterval[0] - b.stepInterval[0]);

  const selected = defs.length > 12
    ? defs.filter((_, index) => index % Math.ceil(defs.length / 12) === 0 || index === defs.length - 1)
    : defs;

  const steps = selected.map((comp, index) => {
    const labComp = labComponents.find((item) => item.id === comp.id);
    const start = comp.stepInterval[0];
    const end = comp.stepInterval[1];
    const firstSafety = labComp?.safety[0];
    const isBattery = comp.subsystem === 'battery';
    const safety = isBattery
      ? 'Disconnect the battery first. Never puncture, bend or heat a swollen cell.'
      : firstSafety;
    return {
      index,
      componentId: comp.id,
      componentLabel: labComp?.label || comp.label || comp.name,
      title: direction === 'disassembly' ? `Remove the ${labComp?.label || comp.label}` : `Seat the ${labComp?.label || comp.label}`,
      instruction: direction === 'disassembly'
        ? `Release the ${labComp?.label || comp.label} and lift it clear of the frame. ${labComp?.role ? labComp.role.split('.')[0] + '.' : ''}`
        : `Align the ${labComp?.label || comp.label} with its cavity, connect its flex, and seat it fully.`,
      detail: direction === 'disassembly'
        ? (labComp?.tools.length ? `Typical tool: ${labComp.tools.slice(0, 3).join(', ')}.` : 'Use the device guide for the exact fastener sequence.')
        : 'Check that every flex is seated flat before fitting the next layer.',
      tool: labComp?.tools[0],
      safety,
      progressStart: start,
      progressEnd: end,
      source: 'generated' as const
    } satisfies LabStep;
  });

  if (direction === 'disassembly') return steps;
  return steps
    .slice()
    .reverse()
    .map((step, index) => ({ ...step, index }));
}

/**
 * Authored assembly steps map straight to the shared step model. The manifest
 * order is the installation order; progress uses the profile extraction range
 * so the 3D stack closes as each step is fitted.
 */
function buildManifestAssembly(
  manifest: LabManifest,
  profile: DeviceProfile,
  components: LabComponent[]
): LabStep[] {
  const componentById = new Map(components.map((component) => [component.id, component]));
  const profileById = new Map(profile.components.map((component) => [component.id, component]));
  const fastenersByComponent = new Map<string, LabFastener[]>();
  for (const fastener of manifest.fasteners) {
    const list = fastenersByComponent.get(fastener.componentId) || [];
    list.push(fastener);
    fastenersByComponent.set(fastener.componentId, list);
  }

  const steps: LabStep[] = [];
  for (const step of manifest.assembly) {
    const labComp = componentById.get(step.componentId);
    if (!labComp) continue;
    const profileComp = profileById.get(step.componentId);
    const start = profileComp?.stepInterval[0] ?? 1;
    const end = profileComp?.stepInterval[1] ?? 1;
    steps.push({
      index: steps.length,
      componentId: step.componentId,
      componentLabel: labComp.label || labComp.name,
      title: step.title,
      instruction: step.instruction,
      detail: step.detail || '',
      ...(step.tool ? { tool: step.tool } : {}),
      ...(step.safety ? { safety: step.safety } : {}),
      progressStart: start,
      progressEnd: end,
      source: 'manifest',
      footprint: step.footprint,
      fasten: step.fasten,
      ...(step.holdMs !== undefined ? { holdMs: step.holdMs } : {}),
      verified: step.verified,
      fasteners: fastenersByComponent.get(step.componentId) || []
    });
  }
  return steps;
}

/**
 * Builds the complete lab manifest for a profile + catalogue device.
 */
export function buildLabDevice(profile: DeviceProfile, catalogDeviceId?: string): LabDevice {
  const catalogId = resolveCatalogId(catalogDeviceId || profile.id);
  const record = CATALOG_DEVICE_DATA[catalogId] || CATALOG_DEVICE_DATA[profile.id];
  const approximate = isApproximateProfile(profile);
  const primary = buildLayerFocusMap(profile);
  const manifest =
    getLabManifest(catalogId) ||
    getLabManifest(profile.id) ||
    getLabManifest(catalogDeviceId || '');
  const manifestConnections = manifest ? buildManifestConnections(manifest, profile) : [];
  const connections = manifestConnections.length ? manifestConnections : buildConnections(profile, primary);

  let summaryWarning: string | undefined;
  let repairability: number | undefined;
  try {
    const repairSummary = getDeviceRepairSummary(record?.id || profile.id);
    summaryWarning = repairSummary.thermalProfile?.warningNotice;
    repairability = repairSummary.repairabilityScore;
  } catch {
    // Repair summary is optional for catalogue-only records.
  }

  const components: LabComponent[] = profile.components.map((comp) => {
    let info: ReturnType<typeof getComponentRepairInfo> | undefined;
    try {
      info = getComponentRepairInfo(record?.id || profile.id, comp);
    } catch {
      info = undefined;
    }
    const compConnections = connections.filter((edge) => edge.from === comp.id || edge.to === comp.id);
    const catalogGuide = catalogGuideFor(record, comp);
    const authoredGuide = info?.authoredGuide && !info.authoredGuide.id.endsWith('-documentation')
      ? info.authoredGuide.id
      : undefined;
    const provenanceStatus = comp.provenance.status;
    const compAccuracy = approximate
      ? 'Approximate'
      : provenanceStatus.charAt(0).toUpperCase() + provenanceStatus.slice(1);

    return {
      id: comp.id,
      name: comp.name,
      label: comp.label || comp.name,
      subsystem: comp.subsystem,
      subsystemLabel: SUBSYSTEM_LABELS[comp.subsystem] || comp.subsystem,
      classification: comp.classification,
      accuracy: compAccuracy,
      accuracyNote: approximate ? APPROXIMATE_NOTE : comp.provenance.source,
      role: info?.componentRole || `${comp.name} is part of the ${SUBSYSTEM_LABELS[comp.subsystem]} assembly.`,
      specs: [
        {
          label: 'Envelope',
          value: `${comp.dimensions.width.toFixed(1)} × ${comp.dimensions.height.toFixed(1)} × ${comp.dimensions.thickness.toFixed(1)} mm`
        },
        { label: 'Material', value: `${comp.material.type} · ${Math.round(comp.material.roughness * 100)}% roughness` },
        ...specForSubsystem(record, comp.subsystem)
      ],
      faults: FAULTS_BY_SUBSYSTEM[comp.subsystem] || [],
      safety: info?.safety?.slice(0, 4) || [],
      connections: compConnections,
      guideId: catalogGuide || authoredGuide,
      tools: info?.tools?.slice(0, 5) || [],
      minutes: info?.estimatedMinutes,
      difficulty: info?.difficulty
    };
  });

  const disassembly = buildSteps(components, profile, 'disassembly');

  // Authored manifests supply assembly steps, fasteners, connectors, bench
  // content, lesson chapters and quiz questions for the five authored phones.
  // Other profiles keep generated connections, lessons, quiz and steps.
  const manifestAssembly = manifest ? buildManifestAssembly(manifest, profile, components) : [];
  const assembly = manifestAssembly.length ? manifestAssembly : buildSteps(components, profile, 'assembly');
  const manifestLessons = manifest ? buildManifestLessons(manifest, connections) : [];
  const manifestQuiz = manifest ? buildManifestQuiz(manifest, components) : [];
  const lessons = manifestLessons.length ? manifestLessons : buildLessons(connections, primary);
  const quiz = manifestQuiz.length ? manifestQuiz : buildGeneratedQuiz(components, primary);
  const componentIds = new Set(components.map((component) => component.id));
  const testPoints = manifest
    ? manifest.testPoints.filter((testPoint) => componentIds.has(testPoint.componentId))
    : [];
  const testPointIds = new Set(testPoints.map((testPoint) => testPoint.id));
  const missions = manifest
    ? manifest.missions.filter((mission) =>
        mission.wires.every((wire) =>
          [wire.from, wire.to].every(
            (endpoint) => endpoint.kind !== 'test-point' || testPointIds.has(endpoint.testPointId)
          )
        )
      )
    : [];

  const specs: LabSpec[] = record
    ? Object.entries(record.specs).map(([key, value]) => ({
        label: key.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
        value
      }))
    : [];
  if (!specs.length) {
    specs.push(
      { label: 'Dimensions', value: `${profile.nominalDimensions.width} × ${profile.nominalDimensions.height} × ${profile.nominalDimensions.thickness} mm` },
      { label: 'Envelope source', value: 'Approximate / authored studio profile' }
    );
  }
  if (repairability !== undefined && repairability > 0) {
    specs.push({ label: 'Repairability', value: `${repairability}/10` });
  }

  const safety = Array.from(new Set([
    'Power the device off and disconnect the battery before touching any internal component.',
    'Work on an ESD-safe mat. Never puncture, bend or heat a swollen battery.',
    ...(summaryWarning ? [summaryWarning] : [])
  ]));

  const brand = record?.brand || profile.brand || 'Device';
  const modelName = record?.name || profile.name;
  const displayName = modelName.toLowerCase().startsWith(brand.toLowerCase())
    ? modelName
    : `${brand} ${modelName}`;

  return {
    id: profile.id,
    catalogId: record?.id || catalogId,
    brand,
    name: modelName,
    displayName,
    category: record?.category || (profile.id.includes('ipad') || profile.id.includes('ipod') ? 'tablets' : 'smartphones'),
    isSmartphone: !record || record.category === 'smartphones',
    accuracy: approximate ? 'approximate' : 'reference-profile',
    accuracyLabel: approximate ? 'Approximate educational model' : 'Reference device profile',
    accuracyNote: approximate ? APPROXIMATE_NOTE : REFERENCE_NOTE,
    profile,
    components,
    connections,
    disassembly,
    assembly,
    assemblySource: manifestAssembly.length ? 'manifest' : 'generated',
    fasteners: manifest ? manifest.fasteners : [],
    connectorSource: manifestConnections.length ? 'manifest' : 'generated',
    testPoints,
    testPointSource: testPoints.length ? 'manifest' : 'none',
    missions,
    missionSource: missions.length ? 'manifest' : 'none',
    specs,
    safety,
    lessons,
    quiz,
    lessonSource: manifestLessons.length ? 'manifest' : 'generated',
    quizSource: manifestQuiz.length ? 'manifest' : 'generated',
    ...(manifest ? { manifestId: manifest.deviceId } : {}),
    primaryComponentBySubsystem: primary
  };
}

/** Component ids that can be picked fairly in the Find the Part quiz. */
export function getQuizTargets(lab: LabDevice): LabComponent[] {
  const ids = new Set<string>();
  Object.values(lab.primaryComponentBySubsystem).forEach((id) => {
    if (id) ids.add(id);
  });
  // Keep only parts a learner can identify from the 3D model and its labels.
  return lab.components.filter((comp) => ids.has(comp.id) && comp.classification === 'service-part');
}

/** Specs for the comparison table. Missing data stays visibly missing. */
export interface CompareRow {
  key: string;
  label: string;
  specKey?: string;
}

export const COMPARE_ROWS: CompareRow[] = [
  { key: 'display', label: 'Display', specKey: 'display' },
  { key: 'processor', label: 'Processor', specKey: 'processor' },
  { key: 'ram', label: 'RAM', specKey: 'ram' },
  { key: 'storage', label: 'Storage', specKey: 'storage' },
  { key: 'battery', label: 'Battery', specKey: 'battery' },
  { key: 'cameras', label: 'Cameras', specKey: 'cameras' },
  { key: 'charging', label: 'Charging / ports', specKey: 'ports' },
  { key: 'cooling', label: 'Cooling', specKey: 'cooling' },
  { key: 'chassis', label: 'Chassis', specKey: 'chassis' }
];

export function getCompareValue(deviceId: string, row: CompareRow): string {
  const record = CATALOG_DEVICE_DATA[deviceId];
  if (!record) return 'Not published in catalogue';
  if (row.key === 'ports') {
    return record.specs.ports || record.specs.charging_port || record.specs.charging || 'Not published in catalogue';
  }
  if (row.key === 'display') return record.specs.display || record.specs.screen || 'Not published in catalogue';
  if (row.key === 'cameras') return record.specs.cameras || record.specs.camera || 'Not published in catalogue';
  const value = row.specKey ? record.specs[row.specKey] : undefined;
  return value || 'Not published in catalogue';
}

export function getCompareSubsystems(lab: LabDevice): Array<{ subsystem: SubsystemGroup; label: string; componentId?: string }> {
  return (Object.keys(SUBSYSTEM_LABELS) as SubsystemGroup[])
    .map((subsystem) => ({
      subsystem,
      label: SUBSYSTEM_LABELS[subsystem],
      componentId: lab.primaryComponentBySubsystem[subsystem]
    }))
    .filter((item) => Boolean(item.componentId));
}

/** Device picker options: authored profile variants first, then every catalogue device. */
export interface StudioDeviceGroup {
  label: string;
  options: Array<{ value: string; label: string }>;
}

const EXTRA_PROFILE_OPTIONS: Array<{ value: string; label: string; group: string }> = [
  { value: 'iphone-16-pro-provisional', label: 'iPhone 16 Pro (Global SIM)', group: 'Reference profiles' },
  { value: 'iphone-16-pro-us-esim', label: 'iPhone 16 Pro (US eSIM)', group: 'Reference profiles' },
  { value: 'apple-ipad-pro-13-m4', label: 'Apple iPad Pro 13" (M4)', group: 'Reference profiles' },
  { value: 'framework-laptop-16', label: 'Framework Laptop 16', group: 'Reference profiles' },
  { value: 'apple-macbook-air-13-m3', label: 'MacBook Air 13" (M3)', group: 'Reference profiles' },
  { value: 'valve-steam-deck-oled', label: 'Valve Steam Deck OLED', group: 'Reference profiles' },
  { value: 'sony-playstation-5-slim', label: 'Sony PlayStation 5 Slim', group: 'Reference profiles' },
  { value: 'apple-watch-ultra-2', label: 'Apple Watch Ultra 2', group: 'Reference profiles' },
  { value: 'apple-airpods-pro-2-usbc', label: 'Apple AirPods Pro 2 (USB-C)', group: 'Reference profiles' },
  { value: 'sony-wh-1000xm5', label: 'Sony WH-1000XM5', group: 'Reference profiles' },
  { value: 'gopro-hero-12-black', label: 'GoPro HERO12 Black', group: 'Reference profiles' },
  { value: 'dyson-v15-detect', label: 'Dyson V15 Detect', group: 'Reference profiles' }
];

export function getStudioDeviceGroups(): StudioDeviceGroup[] {
  const groups: StudioDeviceGroup[] = [];
  groups.push({ label: 'Reference profiles', options: EXTRA_PROFILE_OPTIONS.map(({ value, label }) => ({ value, label })) });

  const deviceLabel = (brand: string, name: string) =>
    name.toLowerCase().startsWith(brand.toLowerCase()) ? name : `${brand} ${name}`;

  const byBrand = new Map<string, Array<{ value: string; label: string }>>();
  for (const device of SMARTPHONE_CATALOG) {
    const list = byBrand.get(device.brand) || [];
    list.push({ value: device.id, label: deviceLabel(device.brand, device.name) });
    byBrand.set(device.brand, list);
  }
  [...byBrand.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([brand, options]) => groups.push({ label: `${brand} smartphones`, options }));

  const others = ALL_CATALOG_DEVICES
    .filter((device) => device.category !== 'smartphones')
    .sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
  if (others.length) {
    groups.push({
      label: 'Other catalogue devices',
      options: others.map((device) => ({ value: device.id, label: deviceLabel(device.brand, device.name) }))
    });
  }
  return groups;
}
