import { studioColors } from '../design-system';
import type {
  DeviceRepairProfile,
  MasterRepairGuide,
  OEMCalibrationTrap,
  PrecisionFastener,
  ThermalProfile
} from './repairMasterDatabase';
import RAW_CATALOG from './catalogDeviceData.json';
import { DEVICES_BY_ID } from '../renderer/lab3d/registry.js';

/**
 * Compact catalog records generated from backend/db.sqlite3. Every one of the
 * 313 devices has its own teardown notes; 34 also have step-by-step guides and
 * component records. The builder turns those records into model-specific
 * profiles instead of the old one-size-fits-all fallback.
 */
export interface CatalogComponent {
  key: string;
  name: string;
  subsystem: string;
  difficulty: string;
  safety: string[];
  description?: string;
}

export interface CatalogGuideStep {
  title: string;
  instructions: string;
  tool: string;
}

export interface CatalogGuide {
  id: string;
  title: string;
  summary: string;
  difficulty: string;
  minutes: number;
  target: string;
  steps: CatalogGuideStep[];
}

export interface CatalogDevice {
  id: string;
  name: string;
  modelNumber: string;
  brand: string;
  category: string;
  repairability: number;
  notes: string;
  specs: Record<string, string>;
  components: CatalogComponent[];
  guides: CatalogGuide[];
}

export const CATALOG_DEVICE_DATA = RAW_CATALOG as unknown as Record<string, CatalogDevice>;

const CACHE = new Map<string, DeviceRepairProfile>();

const SUBSYSTEM_ORDER = [
  'display',
  'battery',
  'motherboard',
  'camera',
  'charging',
  'speaker',
  'frame',
  'sensors',
  'storage'
] as const;

const SUBSYSTEM_SUFFIX: Record<string, string> = {
  display: 'Display Assembly',
  battery: 'Battery Cell Pack',
  motherboard: 'Main Logic Board',
  camera: 'Camera Module',
  charging: 'Charging Port Sub-Board',
  speaker: 'Acoustic Speaker Module',
  frame: 'Structural Midframe Enclosure',
  sensors: 'Sensor Array',
  storage: 'Storage Module'
};

const SUBSYSTEM_DIFFICULTY: Record<string, string> = {
  display: 'Moderate',
  battery: 'Moderate',
  motherboard: 'Difficult',
  camera: 'Moderate',
  charging: 'Easy',
  speaker: 'Easy',
  frame: 'Difficult',
  sensors: 'Moderate',
  storage: 'Easy'
};

const SUBSYSTEM_MINUTES: Record<string, number> = {
  display: 45,
  battery: 35,
  motherboard: 60,
  camera: 30,
  charging: 30,
  speaker: 20,
  frame: 40,
  sensors: 25,
  storage: 20,
  cooling: 35
};

const LAB_ID_ALIASES: Record<string, string> = {
  'apple-iphone-original': 'apple-iphone-1',
  'google-pixel': 'google-pixel-1',
  'sony-ericsson-xperia-x1': 'sony-xperia-x1',
  'sony-ericsson-xperia-x10': 'sony-xperia-x10',
  'motorola-moto-g': 'motorola-moto-g-1',
  'motorola-moto-x': 'motorola-moto-x-1',
  'nokia-g22': 'nokia-g22-quickfix',
  'i-kall-k400': 'ikall-k400',
  'lava-agni-2': 'lava-agni-2-5g',
  'mobiistar-x1': 'mobiistar-x1-dual',
  'salora-arya': 'salora-arya-z4',
  'videocon-krypton-3-v50jg': 'videocon-krypton3',
  'iball-andi-5q-cobalt-solus': 'iball-andi-5q',
  'lenovo-thinkpad-x1-carbon-gen-12': 'lenovo-thinkpad-x1-carbon-g12',
  'asus-rog-ally-z1-extreme': 'asus-rog-ally-z1e',
  'sony-playstation-5-slim': 'sony-ps5-slim',
  'bose-quietcomfort-ultra': 'bose-qc-ultra-headphones',
  'gopro-hero-12-black': 'gopro-hero12-black',
};

const CATEGORY_SUBSYSTEMS: Record<string, string[]> = {
  audio: ['battery', 'motherboard', 'charging', 'speaker', 'frame'],
  wearables: ['display', 'battery', 'motherboard', 'sensors', 'charging', 'speaker', 'frame'],
  drones: ['battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'],
  appliances: ['battery', 'motherboard', 'charging', 'speaker', 'frame'],
  'smart-home': ['motherboard', 'charging', 'speaker', 'frame'],
  '3d-printing': ['motherboard', 'charging', 'speaker', 'frame'],
  electronics: ['battery', 'motherboard', 'charging', 'frame'],
  cameras: ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'],
  tablets: ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'],
  laptops: ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'],
  desktops: ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'],
  gaming: ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'],
  xr: ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'],
  smartphones: ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame']
};

const PHILLIPS_BY_CATEGORY: Record<string, string> = {
  smartphones: 'Precision Phillips #00 / Torx T3 driver set',
  tablets: 'Precision Phillips #00 / Torx T3 driver set',
  laptops: 'T5 Torx / Phillips #0 driver set',
  desktops: 'T8 Torx / Phillips #1 driver set',
  gaming: 'T6/T8 Torx / Phillips #00 driver set',
  audio: 'Phillips #00 / plastic opening tools',
  wearables: 'P2 Pentalobe / 3IP Torx Plus driver set',
  cameras: 'Phillips #00 / Torx T3 driver set',
  drones: 'Torx T5 / Phillips #00 driver set',
  appliances: 'Torx T8 / Phillips #1 driver set',
  'smart-home': 'Torx T8 / Phillips #1 driver set',
  '3d-printing': 'Torx T8 / Phillips #1 driver set',
  xr: 'Torx T5 / Phillips #00 driver set',
  electronics: 'Torx T5 / Phillips #00 driver set'
};

const DESTRUCTIVE_RE = /cannot be opened non-destructively|not .{0,20}serviceable|ultrasonic cut|dremel|adhesive.{0,30}destructive|fully sealed|sealed (?:unit|enclosure|chassis|shell)/i;
const NO_PROCEDURE_RE = /no verified teardown|no .{0,30}repair procedure|not published for this (?:representative )?catalogue? record|model\/year reference|no teardown/i;

const WORD_COUNTS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10
};

type FastenerType = PrecisionFastener['type'];

function cleanText(value: string): string {
  return value.replace(/\uFFFD/g, '°').replace(/\s+/g, ' ').trim();
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function guideDifficulty(value: string): MasterRepairGuide['difficulty'] {
  const v = value.toUpperCase();
  if (v.includes('MASTER')) return 'MASTER_TECHNICIAN';
  if (v.includes('ADVANCED')) return 'ADVANCED';
  if (v.includes('DIFFICULT')) return 'DIFFICULT';
  if (v.includes('EASY') || v.includes('NOVICE')) return 'EASY';
  if (v.includes('MODERATE')) return 'MODERATE';
  return 'MODERATE';
}

function profileDifficulty(score: number): DeviceRepairProfile['teardownDifficulty'] {
  if (score >= 9) return 'MODULAR_EXEMPLARY';
  if (score >= 8) return 'EASY';
  if (score >= 6.5) return 'MODERATE';
  if (score >= 4) return 'DIFFICULT';
  return 'VERY_DIFFICULT';
}

function subsystemFromText(value: string): string {
  const text = value.toLowerCase();
  if (text.includes('display') || text.includes('screen') || text.includes('oled')) return 'display';
  if (text.includes('battery') || text.includes('power cell')) return 'battery';
  if (text.includes('camera') || text.includes('lens') || text.includes('gimbal') || text.includes('lidar')) return 'camera';
  if (text.includes('charging') || text.includes('usb') || text.includes('i/o') || text.includes('port')) return 'charging';
  if (text.includes('speaker') || text.includes('audio') || text.includes('haptic')) return 'speaker';
  if (text.includes('sensor') || text.includes('biometric')) return 'sensors';
  if (text.includes('storage') || text.includes('ssd') || text.includes('nvme')) return 'storage';
  if (text.includes('motherboard') || text.includes('mainboard') || text.includes('logic board') || text.includes('board')) return 'motherboard';
  return 'frame';
}

export function guideSubsystem(value: string): string {
  return subsystemFromText(value);
}

function normalizeSubsystem(component: CatalogComponent): string {
  const text = `${component.subsystem} ${component.key} ${component.name}`.toLowerCase();
  if (text.includes('cooling') || text.includes('vapor') || text.includes('fan') || text.includes('hepa') || text.includes('cyclone')) return 'cooling';
  if (text.includes('display') || text.includes('screen')) return 'display';
  if (text.includes('battery') || text.includes('power') || text.includes('psu') || text.includes('magsafe')) return 'battery';
  if (text.includes('camera') || text.includes('lens') || text.includes('gimbal') || text.includes('lidar')) return 'camera';
  if (text.includes('charging') || text.includes('usb') || text.includes('port') || text.includes('antenna') || text.includes('sim')) return 'charging';
  if (text.includes('speaker') || text.includes('audio') || text.includes('haptic') || text.includes('taptic') || text.includes('earpiece') || text.includes('earbud') || text.includes('earpad')) return 'speaker';
  if (text.includes('sensor') || text.includes('truedepth')) return 'sensors';
  if (text.includes('storage') || text.includes('ssd') || text.includes('nvme')) return 'storage';
  if (text.includes('motherboard') || text.includes('logic') || text.includes('board') || text.includes('motor')) return 'motherboard';
  return 'frame';
}

function componentAllowed(record: CatalogDevice, component: CatalogComponent): boolean {
  if (record.category === 'drones') {
    const subsystem = normalizeSubsystem(component);
    return subsystem !== 'display' && subsystem !== 'speaker';
  }
  return true;
}

function difficultyForPartId(partId: string, subsystem: string): string {
  if (partId === 'logic_board' || partId === 'frame' || partId === 'truedepth' || partId === 'gimbal' || partId === 'display') return 'Difficult';
  if (partId === 'pentalobe_screws' || partId === 'sim_esim' || partId === 'ssd' || partId === 'earpads' || partId === 'hepa_filter') return 'Easy';
  return SUBSYSTEM_DIFFICULTY[subsystem] || 'Moderate';
}

export function canonicalComponentSlug(keyOrName: string): string {
  const s = keyOrName.toLowerCase();
  if (/pentalobe|micro-?screw/.test(s)) return 'pentalobe_screws';
  if (/camera.?island|plateau|bezel.*camera|camera.*bezel/.test(s)) return 'camera_island';
  if (/lidar/.test(s)) return 'lidar_flex';
  if (/truedepth|front.?camera|face.?id/.test(s)) return 'truedepth';
  if (/magsafe|wireless.?coil|qi2|inductive/.test(s)) return 'magsafe';
  if (/taptic|haptic/.test(s)) return 'taptic';
  if (/earpiece/.test(s)) return 'earpiece';
  if (/loudspeaker|\bspeaker\b|acoustic/.test(s)) return 'speaker';
  if (/back.?glass|rear.?glass|back.?cover/.test(s)) return 'back_glass';
  if (/vapor.?chamber|heatsink|cooling|\bfan\b/.test(s)) return 'cooling';
  if (/sim.?tray|sim.?reader|sim_esim|\besim\b/.test(s)) return 'sim_esim';
  if (/lower.?antenna/.test(s)) return 'lower_antenna';
  if (/antenna.?5g|mmwave/.test(s)) return 'antenna_5g';
  if (/vol.?flex|volume/.test(s)) return 'vol_flex';
  if (/btn.?flex|side.?btn|power.?button/.test(s)) return 'btn_flex';
  if (/logic.?board|motherboard|mainboard/.test(s)) return 'logic_board';
  if (/usb-?c|charging.?port|sub-?board|charging-board/.test(s)) return 'charging_port';
  if (/oled.?panel|amoled|super retina|\bdisplay\b.*\bassembly\b|^display$/.test(s)) return 'display_assembly';
  if (/camera.?module|triple.?camera|rear.*camera|primary camera/.test(s)) return 'camera_modules';
  if (/battery.?cell|li-?ion battery|stainless steel battery|battery unit|battery pack|^battery$|\bm31s-battery\b/.test(s)) return 'battery_pack';
  if (/perimeter band|structural midframe|midframe enclosure|unibody chassis|^frame$/.test(s)) return 'frame_chassis';
  return s.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function deviceComponents(record: CatalogDevice): CatalogComponent[] {
  const list: CatalogComponent[] = [];
  const seenSlugs = new Set<string>();

  for (const component of record.components) {
    if (!componentAllowed(record, component)) continue;
    const slug = canonicalComponentSlug(`${component.key} ${component.name}`);
    if (seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    list.push(component);
  }

  // Merge every real physical 3D module from hardware-lab-3d so all components
  // on the device have dedicated repair guides without duplicating synonyms.
  const labId = LAB_ID_ALIASES[record.id] || record.id;
  const labDef = DEVICES_BY_ID[labId];
  if (labDef?.partOrder && labDef.parts) {
    for (const partId of labDef.partOrder) {
      const partMeta = labDef.parts[partId];
      if (!partMeta?.name) continue;
      const slug = canonicalComponentSlug(`${partId} ${partMeta.name}`);
      if (seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);
      const tempComp: CatalogComponent = {
        key: partId,
        name: partMeta.name,
        subsystem: partId,
        difficulty: 'Moderate',
        safety: [],
        description: partMeta.text || ''
      };
      const sub = normalizeSubsystem(tempComp);
      list.push({
        key: partId,
        name: partMeta.name,
        subsystem: sub,
        difficulty: difficultyForPartId(partId, sub),
        safety: [],
        description: partMeta.text || ''
      });
    }
  }

  const subsystems = CATEGORY_SUBSYSTEMS[record.category] || CATEGORY_SUBSYSTEMS.smartphones;
  for (const subsystem of subsystems) {
    const hasSub = list.some((c) => normalizeSubsystem(c) === subsystem);
    if (!hasSub) {
      list.push({
        key: subsystem,
        name: `${record.name} ${SUBSYSTEM_SUFFIX[subsystem] || titleCase(subsystem)}`,
        subsystem,
        difficulty: SUBSYSTEM_DIFFICULTY[subsystem] || 'Moderate',
        safety: []
      });
    }
  }

  return list;
}

function componentLabel(record: CatalogDevice, component: CatalogComponent): string {
  const prefix = new RegExp(`^${record.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*`, 'i');
  const stripped = component.name.replace(prefix, '').trim();
  return stripped || component.name;
}

/* ------------------------------------------------------------------ */
/* Documented fasteners                                                */
/* ------------------------------------------------------------------ */

interface ParsedFastener {
  count: number;
  bit: string;
  type: FastenerType;
  context: string;
}

const FASTENER_RE = /(?:\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:x|×)?\s*)?((?:Torx(?:\s+Plus)?|Phillips|Pentalobe|Tri[-\s]?point)\s*(?:T\d+|3IP|#?\d{2,4}|P\d+|Y\d+)?|(?:T\d+|P\d+|Y\d+|PH\d+|#\d{2,4}))/gi;

function parseFastenerBit(raw: string): { bit: string; type: FastenerType } | null {
  const value = raw.toUpperCase().replace(/\s+/g, ' ').trim();
  if (!value) return null;
  if (/3IP/.test(value)) return { bit: '3IP', type: 'torx-plus' };
  const torx = value.match(/T\d+/);
  if (/TORX/.test(value) && torx) return { bit: torx[0], type: 'torx' };
  if (/^T\d+/.test(value)) return { bit: value.match(/T\d+/)![0], type: 'torx' };
  const phillips = value.match(/#?(\d{2,4})/);
  if (/PHILLIPS/.test(value)) return { bit: phillips ? `PH${phillips[1]}` : 'PH?', type: 'phillips' };
  if (/^#/.test(value) && phillips) return { bit: `PH${phillips[1]}`, type: 'phillips' };
  const pentalobe = value.match(/P\d+/);
  if (/PENTALOBE/.test(value) && pentalobe) return { bit: pentalobe[0], type: 'pentalobe' };
  if (/^P\d+/.test(value)) return { bit: value.match(/P\d+/)![0], type: 'pentalobe' };
  const tri = value.match(/Y\d+/);
  if (/TRI/.test(value) && tri) return { bit: tri[0], type: 'tri-point' };
  if (/^Y\d+/.test(value)) return { bit: value.match(/Y\d+/)![0], type: 'tri-point' };
  return null;
}

function inferSubsystemFromContext(text: string, fallback: string): string {
  const t = text.toLowerCase();
  if (/display|screen|oled|lcd/.test(t)) return 'display';
  if (/battery|cell|power/.test(t)) return 'battery';
  if (/camera|lens|gimbal|lidar/.test(t)) return 'camera';
  if (/usb|charging|port|jack/.test(t)) return 'charging';
  if (/speaker|audio|microphone|haptic/.test(t)) return 'speaker';
  if (/motherboard|mainboard|logic board|shield|interposer/.test(t)) return 'motherboard';
  if (/ssd|storage|m\.2|nvme/.test(t)) return 'storage';
  if (/frame|chassis|housing|cover|panel|shell|back/.test(t)) return 'frame';
  return fallback;
}

function documentedFasteners(record: CatalogDevice): ParsedFastener[] {
  const notes = cleanText(record.notes);
  const found: ParsedFastener[] = [];
  const seen = new Set<string>();
  for (const match of notes.matchAll(FASTENER_RE)) {
    const parsed = parseFastenerBit(match[2]);
    if (!parsed) continue;
    const count = match[1] ? (WORD_COUNTS[match[1].toLowerCase()] || Number(match[1])) : 0;
    const key = `${parsed.bit}:${count}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const start = Math.max(0, (match.index || 0) - 90);
    const context = notes.slice(start, (match.index || 0) + 120);
    found.push({ count, bit: parsed.bit, type: parsed.type, context });
  }
  return found;
}

function toPrecisionFasteners(record: CatalogDevice, componentSubsystem: string): PrecisionFastener[] {
  return documentedFasteners(record).map((fastener, index) => {
    const subsystem = inferSubsystemFromContext(fastener.context, componentSubsystem);
    const label = `${fastener.count > 0 ? `${fastener.count}× ` : ''}${fastener.bit} ${fastener.type} fastener (documented)`;
    return {
      id: `${record.id}-fastener-${index}`,
      label,
      type: fastener.type,
      bitSize: fastener.bit,
      lengthMm: 0,
      diameterMm: 0,
      torqueCnm: 0,
      subsystem,
      stepNumber: index + 1,
      dangerNote: 'OEM torque not published in the model record.',
      color: studioColors.accent
    };
  });
}

function driverName(fastener: PrecisionFastener): string {
  switch (fastener.type) {
    case 'pentalobe':
      return `Pentalobe ${fastener.bitSize} driver`;
    case 'tri-point':
      return `Tri-point ${fastener.bitSize} driver`;
    case 'torx-plus':
      return `Torx Plus ${fastener.bitSize} driver`;
    case 'torx':
      return `Torx ${fastener.bitSize} driver`;
    case 'phillips':
      return fastener.bitSize === 'PH?' ? 'Phillips driver (size not published)' : `Phillips ${fastener.bitSize} driver`;
    default:
      return 'Precision driver';
  }
}

/* ------------------------------------------------------------------ */
/* Thermal / adhesive / safety                                         */
/* ------------------------------------------------------------------ */

function thermalFor(record: CatalogDevice): ThermalProfile {
  const notes = cleanText(record.notes);
  const temp = notes.match(/(\d{2,3})\s*°?\s*C/i);
  const target = temp ? Math.max(45, Math.min(100, Number(temp[1]))) : 25;
  const hasHeat = Boolean(temp) && !/no heat|without heat|zero heat/i.test(notes);
  const max = hasHeat ? Math.min(110, target + 5) : 25;
  const liquidMetal = /liquid metal/i.test(notes);
  return {
    targetTempC: target,
    minTempC: hasHeat ? Math.max(40, target - 5) : 20,
    maxSafeTempC: max,
    durationSec: hasHeat ? 240 : 0,
    method: hasHeat ? 'heat-mat' : 'isopropyl-softening',
    maxPickDepthMm: /display|glass|adhesive|pry|pick/i.test(notes) ? 2 : 0,
    criticalFlexEdge: liquidMetal ? 'APU liquid-metal interface' : 'Documented flex-cable route',
    warningNotice: liquidMetal
      ? 'Liquid metal is electrically conductive. Never tilt the assembly or spill it on the board.'
      : hasHeat
        ? `Documented softening temperature ${target}°C. Do not exceed ${max}°C; heat evenly and keep picks shallow.`
        : 'No heating step is documented for this model. Use mechanical release only.'
  };
}

function adhesiveFor(record: CatalogDevice): { label: string; cure: number } {
  const notes = record.notes.toLowerCase();
  if (/zero glue|no adhesive|no glue|glue-free|adhesive-free/.test(notes)) {
    return { label: 'Mechanical fasteners / clips (no adhesive documented)', cure: 0 };
  }
  if (/cannot be opened non-destructively|ultrasonic|dremel/.test(notes)) {
    return { label: 'Ultrasonically welded / destructive opening', cure: 0 };
  }
  if (/adhesive|glue|bond|tape|gasket|foam/.test(notes)) {
    return { label: 'Documented adhesive or gasket (per model notes)', cure: 20 };
  }
  if (/screw|torx|phillips|pentalobe|captive|clip/.test(notes)) {
    return { label: 'Mechanical fasteners / clips (no adhesive documented)', cure: 0 };
  }
  return { label: 'Not specified in the model record', cure: 0 };
}

function safetyFor(record: CatalogDevice, component: CatalogComponent, thermal: ThermalProfile): string[] {
  const out = new Set<string>(component.safety.filter(Boolean));
  const notes = cleanText(record.notes);
  if (/battery|lithium|cell/i.test(notes) || component.subsystem === 'battery') {
    out.add('Discharge the battery below 25% and disconnect its B2B connector before handling any other flex.');
    out.add('Do not puncture, bend or pry a pouch cell; a damaged cell can vent or ignite.');
  }
  if (/liquid metal/i.test(notes)) {
    out.add('Liquid metal is electrically conductive. Do not tilt the assembly or allow it to contact the board.');
  }
  if (/high voltage|capacitor|mains|power supply/i.test(notes)) {
    out.add('Disconnect mains power and verify the bulk capacitors are discharged before touching the PSU.');
  }
  if (/glass|crystal|sapphire/i.test(notes)) {
    out.add('Wear eye protection and tape shattered glass before lifting it.');
  }
  if (/adhesive|heat|°c/i.test(notes) && thermal.maxSafeTempC > 25) {
    out.add(`Keep heat at or below ${thermal.maxSafeTempC}°C and never hold a heat source on one spot.`);
  }
  if (component.subsystem === 'motherboard') {
    out.add('Work grounded on an ESD-safe mat; the logic board and flex connectors are ESD-sensitive.');
  }
  return Array.from(out).slice(0, 6);
}

/* ------------------------------------------------------------------ */
/* Note parsing and subsystem procedures                               */
/* ------------------------------------------------------------------ */

function noteSteps(notes: string): string[] {
  const clean = cleanText(notes);
  if (!clean) return [];
  const numbered = clean.split(/\s+(?=\d+[.)]\s+)/).map((part) => part.replace(/^\d+[.)]\s+/, '').trim());
  if (numbered.length > 1) return numbered.filter((part) => part.length > 8).slice(0, 8);
  return clean.split(/(?<=[.!?])\s+/).map((part) => part.trim()).filter((part) => part.length > 12).slice(0, 8);
}

function titleForNote(text: string, index: number): string {
  const t = text.toLowerCase();
  if (/cannot be opened|destructive|ultrasonic|dremel/.test(t)) return 'Destructive-opening warning';
  if (/battery|lithium|cell/.test(t)) return 'Isolate the battery';
  if (/screw|fastener|torx|phillips|pentalobe/.test(t)) return 'Remove documented fasteners';
  if (/heat|°c|adhesive|glue|bond|soften/.test(t)) return 'Soften the adhesive';
  if (/display|screen|oled/.test(t)) return 'Separate the display';
  if (/pry|pick|open|panel|cover|shell|back/.test(t)) return 'Open the enclosure';
  if (/connector|flex|ribbon|zif/.test(t)) return 'Release the flex connector';
  if (/ssd|m\.2|nvme|storage/.test(t)) return 'Service the storage';
  if (/fan|cooling|heatsink|thermal|heatpipe/.test(t)) return 'Service the cooling';
  if (/camera|gimbal|lens|lidar/.test(t)) return 'Service the camera module';
  if (/keyboard|trackpad|touchpad/.test(t)) return 'Remove the input deck';
  if (/motherboard|mainboard|logic board|interposer/.test(t)) return 'Access the logic board';
  if (/calibrat|diagnostic|test/.test(t)) return 'Calibrate and test';
  return `Documented teardown step ${index + 1}`;
}

function toolForNote(text: string, fasteners: PrecisionFastener[]): string {
  const mentioned = fasteners.find((fastener) => text.toUpperCase().includes(fastener.bitSize.toUpperCase()));
  if (mentioned) return driverName(mentioned);
  if (/heat|°c|adhesive|glue|bond|soften/i.test(text)) return 'Heat mat and plastic opening picks';
  if (/pry|pick|open|panel|cover|shell/i.test(text)) return 'Plastic opening picks';
  if (/connector|flex|ribbon|zif/i.test(text)) return 'ESD nylon spudger';
  if (/suction/i.test(text)) return 'Suction cup';
  if (/tweezers|esd/i.test(text)) return 'ESD tweezers';
  if (/screw|fastener/i.test(text)) return 'Precision driver';
  return 'ESD-safe hand tools';
}

function toolsFor(
  record: CatalogDevice,
  component: CatalogComponent,
  fasteners: PrecisionFastener[],
  thermal: ThermalProfile
): string[] {
  const notes = record.notes.toLowerCase();
  const tools = new Set<string>();
  const subsystem = normalizeSubsystem(component);

  for (const fastener of fasteners.slice(0, 4)) tools.add(driverName(fastener));
  if (thermal.maxSafeTempC > 25) tools.add(`Heat mat (${thermal.targetTempC}°C)`);
  if (/pry|pick|adhesive|glass|display|panel|cover|shell/.test(notes)) tools.add('Plastic opening picks');
  if (/connector|flex|ribbon|zif|battery|board|ssd/.test(notes)) tools.add('ESD nylon spudger');
  if (/suction|lift|glass|display|front/.test(notes) || subsystem === 'display') tools.add('Suction cup');
  if (/tweezers|esd|sensor|connector/.test(notes)) tools.add('ESD tweezers');
  if (/adhesive|glue|bond|residue/.test(notes)) tools.add('90%+ isopropyl alcohol and lint-free wipes');
  if (subsystem === 'battery') tools.add('Battery adhesive strips / pull-tabs');
  if (subsystem === 'display') tools.add('Replacement display adhesive gasket');
  if (subsystem === 'frame') tools.add('Replacement perimeter gasket / adhesive');
  if (subsystem === 'motherboard') tools.add('Thermal pad or compound for the SoC interface');
  if (tools.size === 0) tools.add(PHILLIPS_BY_CATEGORY[record.category] || 'Precision driver set');

  return Array.from(tools).slice(0, 8);
}

function accessStep(record: CatalogDevice, component: CatalogComponent, thermal: ThermalProfile): CatalogGuideStep {
  const subsystem = normalizeSubsystem(component);
  const part = component.name;
  const notes = cleanText(record.notes);
  const heat = thermal.maxSafeTempC > 25 ? ` Warm the documented adhesive area to ${thermal.targetTempC}°C first.` : '';
  switch (subsystem) {
    case 'display':
      return {
        title: `Separate the ${part}`,
        instructions: `Open the documented perimeter, keep picks shallower than ${thermal.maxPickDepthMm || 2} mm, and disconnect the display flex before lifting the panel.${heat}`,
        tool: 'Suction cup + plastic picks'
      };
    case 'battery':
      return {
        title: `Release the ${part}`,
        instructions: `Disconnect the battery B2B connector, then release the documented retention (${/adhesive|glue|bond|tape/i.test(notes) ? 'soften the adhesive and pull the tabs' : 'remove the retaining fasteners'}). Never lever the pouch with metal.`,
        tool: 'ESD spudger + plastic card'
      };
    case 'motherboard':
      return {
        title: `Remove the ${part}`,
        instructions: 'Disconnect every documented harness, coax lead and board fastener, then lift the board from the connector edge without flexing the PCB.',
        tool: 'Precision driver + ESD spudger'
      };
    case 'camera':
      return {
        title: `Release the ${part}`,
        instructions: 'Disconnect the camera/LiDAR flex and lift the module vertically out of its guide pins. Do not touch the lens or sensor surface.',
        tool: 'ESD tweezers + spudger'
      };
    case 'charging':
      return {
        title: `Remove the ${part}`,
        instructions: 'Remove the documented I/O fasteners, unclip the inter-board flex, and transfer the port gasket or O-ring to the replacement.',
        tool: 'Precision driver + ESD tweezers'
      };
    case 'speaker':
      return {
        title: `Release the ${part}`,
        instructions: 'Unclip the speaker/haptic flex and lift the module clear. Transfer the acoustic gasket; do not puncture the diaphragm.',
        tool: 'ESD spudger + tweezers'
      };
    case 'frame':
      return {
        title: `Separate the ${part}`,
        instructions: 'Open the documented perimeter, transfer the brackets and buttons, and clean every trace of old adhesive from the seal channel.',
        tool: 'Plastic picks + 90%+ IPA'
      };
    default:
      return {
        title: `Access the ${part}`,
        instructions: 'Follow the documented opening sequence and release the module from its guide pins.',
        tool: 'ESD-safe hand tools'
      };
  }
}

function replaceStep(component: CatalogComponent): CatalogGuideStep {
  return {
    title: `Fit the replacement ${component.name}`,
    instructions: 'Transfer the brackets, shields, gaskets and adhesive from the original part. Do not reuse stretched adhesive, torn thermal pads or damaged flexes.',
    tool: 'ESD tweezers + precision driver'
  };
}

function verifyStep(record: CatalogDevice, component: CatalogComponent): CatalogGuideStep {
  const subsystem = normalizeSubsystem(component);
  const category = record.category;
  let instructions = 'Reconnect the battery last and run the device’s built-in diagnostic or a full functional sweep before closing.';
  if (subsystem === 'display') instructions = 'Verify touch across the full panel, auto-brightness, proximity and the front camera before sealing.';
  if (subsystem === 'battery') instructions = 'Confirm charging, battery health, thermal behavior and safe shutdown before closing.';
  if (subsystem === 'motherboard') instructions = 'Verify boot, charging, all cameras, radios, audio and sensors before refitting the enclosure.';
  if (subsystem === 'camera') instructions = 'Check every lens, autofocus, OIS/LiDAR and video recording before reassembly.';
  if (subsystem === 'charging') instructions = 'Test charging in both orientations, data transfer, audio and any affected button.';
  if (subsystem === 'speaker') instructions = 'Run a left/right channel sweep and check for rattles or distortion.';
  if (subsystem === 'frame') instructions = 'Check every button, port and gasket, then pressure-test or leak-test if the model supports it.';
  if (category === 'laptops' || category === 'desktops') instructions = 'Boot the OS, verify battery health, keyboard/trackpad, ports, Wi-Fi and thermals.';
  if (category === 'gaming') instructions = 'Boot the console/handheld, check the fan curve, ports, storage and controller input.';
  if (category === 'audio') instructions = 'Verify both channels, ANC/transparency and charging before closing the cups.';
  if (category === 'cameras') instructions = 'Verify sensor readout, IBIS, card slot, ports and image stabilization before reassembly.';
  if (category === 'drones') instructions = 'Check motor response, gimbal calibration, IMU and firmware before the first flight.';
  if (category === 'wearables') instructions = 'Verify charging, heart-rate/SpO2 sensors, touch and water-seal integrity.';
  if (category === 'appliances') instructions = 'Run the appliance through a full power cycle and check airflow, motor sound and filter seating.';
  return { title: 'Reassemble and verify', instructions, tool: 'Diagnostic suite' };
}

function buildSteps(
  record: CatalogDevice,
  component: CatalogComponent,
  fasteners: PrecisionFastener[],
  thermal: ThermalProfile,
  realGuide?: CatalogGuide
): MasterRepairGuide['steps'] {
  const notes = cleanText(record.notes);
  const steps: Array<{ title: string; instructions: string; tool: string }> = [];

  if (realGuide?.steps.length) {
    for (const step of realGuide.steps) {
      steps.push({
        title: step.title,
        instructions: step.instructions,
        tool: step.tool || 'Precision tools per model record'
      });
    }
  } else {
    const destructive = DESTRUCTIVE_RE.test(notes);
    const hasNotes = notes.length > 20 && !NO_PROCEDURE_RE.test(notes);
    steps.push({
      title: 'Prepare the device & ESD bench',
      instructions: `${record.name} — Target: ${component.name}.${component.description ? ` Architecture: ${component.description}` : ''} Power down completely, disconnect cables, discharge battery below 25% and ground yourself on an ESD mat.`,
      tool: 'ESD wrist strap + precision driver set'
    });

    if (hasNotes) {
      for (const [index, note] of noteSteps(notes).slice(0, 3).entries()) {
        steps.push({
          title: titleForNote(note, index),
          instructions: note,
          tool: toolForNote(note, fasteners)
        });
      }
    }

    if (destructive) {
      steps.push({
        title: 'Choose module-level service',
        instructions: 'This model is not designed to be opened non-destructively. Replace the affected module or assembly, or use the documented recycling/diagnostic path instead of cutting the shell.',
        tool: 'None — destructive opening required'
      });
    } else {
      steps.push({
        title: 'Disconnect Battery Power Interconnect',
        instructions: 'Remove any internal cowling screws and lift the battery B2B connector vertically with a nylon spudger before servicing internal flexes or sub-assemblies.',
        tool: 'ESD nylon spudger'
      });
      steps.push(accessStep(record, component, thermal));
      steps.push(replaceStep(component));
    }
    steps.push(verifyStep(record, component));
  }

  return steps.slice(0, 8).map((step, index, all) => ({
    stepNumber: index + 1,
    title: step.title,
    instructions: step.instructions,
    toolUsed: step.tool,
    syncProgressPercent: Math.round(((index + 1) / all.length) * 100)
  }));
}

function calibrationFor(record: CatalogDevice, component: CatalogComponent, realGuide?: CatalogGuide): OEMCalibrationTrap {
  const text = `${record.notes} ${realGuide?.summary || ''} ${realGuide?.steps.map((step) => step.instructions).join(' ') || ''}`;
  if (/calibrat|pairing|pair the|diagnostic/i.test(text)) {
    return {
      componentName: component.name,
      oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
      warningText: `The model record mentions calibration or pairing for this service. Complete it before the device is returned.`,
      factoryCodeOrTool: 'Manufacturer diagnostic / calibration routine',
      stepByStepSolution: ['Reconnect the replacement without final adhesive.', 'Run the manufacturer diagnostic or calibration routine.', 'Confirm every test passes before sealing.']
    };
  }
  return {
    componentName: component.name,
    oemPolicy: 'PLUG_AND_PLAY',
    warningText: 'No factory calibration or cryptographic pairing step is documented for this component in the model record.',
    factoryCodeOrTool: 'Not required by the documented procedure',
    stepByStepSolution: ['Reconnect and run a functional test before final assembly.']
  };
}

function findRealGuide(record: CatalogDevice, component: CatalogComponent): CatalogGuide | undefined {
  const exact = record.guides.find((guide) => guide.target === component.key);
  if (exact) return exact;
  const subsystem = normalizeSubsystem(component);
  return record.guides.find((guide) => {
    const target = `${guide.target} ${guide.title}`.toLowerCase();
    return target.includes(component.name.toLowerCase()) || (target.includes(subsystem) && component.key === subsystem);
  });
}

function buildGuide(
  record: CatalogDevice,
  component: CatalogComponent,
  fasteners: PrecisionFastener[],
  thermal: ThermalProfile
): MasterRepairGuide {
  const subsystem = normalizeSubsystem(component);
  const realGuide = findRealGuide(record, component);
  const label = componentLabel(record, component);
  const guideFasteners = fasteners.filter((fastener) => fastener.subsystem === subsystem);
  const selectedFasteners = guideFasteners.length ? guideFasteners : fasteners.slice(0, 4);
  const steps = buildSteps(record, component, selectedFasteners, thermal, realGuide);
  const difficulty = realGuide?.difficulty || component.difficulty || SUBSYSTEM_DIFFICULTY[subsystem] || 'Moderate';
  return {
    id: realGuide?.id || `${record.id}-${component.key}-service`,
    deviceId: record.id,
    title: realGuide?.title || `${record.name} ${label} Service`,
    targetComponent: component.name,
    difficulty: guideDifficulty(difficulty),
    estimatedMinutes: realGuide?.minutes || SUBSYSTEM_MINUTES[subsystem] || 35,
    successRatePercent: guideDifficulty(difficulty) === 'DIFFICULT' ? 97.5 : 99.0,
    toolsRequired: toolsFor(record, component, selectedFasteners, thermal),
    safetyAdvisories: safetyFor(record, component, thermal),
    fasteners: selectedFasteners,
    thermalProfile: thermal,
    calibrationTrap: calibrationFor(record, component, realGuide),
    steps
  };
}

export function hasCatalogDevice(deviceId: string): boolean {
  return Boolean(CATALOG_DEVICE_DATA[deviceId]);
}

export function hasDocumentedProcedure(record: CatalogDevice): boolean {
  return !NO_PROCEDURE_RE.test(record.notes) && record.notes.trim().length > 20;
}

function stubGuide(record: CatalogDevice, component?: CatalogComponent): MasterRepairGuide {
  const thermal = thermalFor(record);
  const part = component?.name || 'Service documentation';
  const model = record.modelNumber || 'model number not listed';
  return {
    id: `${record.id}-${component?.key || 'device'}-documentation`,
    deviceId: record.id,
    title: component
      ? `${record.name} ${componentLabel(record, component)} — documentation unavailable`
      : `${record.name} — Service documentation unavailable`,
    targetComponent: part,
    difficulty: 'MODERATE',
    estimatedMinutes: 0,
    successRatePercent: 0,
    toolsRequired: [],
    safetyAdvisories: [
      'No verified teardown procedure is published for this catalog record.',
      'Do not open this device using a generic procedure; obtain the OEM service manual or use an accredited repairer.'
    ],
    fasteners: [],
    thermalProfile: thermal,
    calibrationTrap: {
      componentName: part,
      oemPolicy: 'PLUG_AND_PLAY',
      warningText: 'No calibration or pairing information is published because no service procedure is published for this record.',
      factoryCodeOrTool: 'Not documented',
      stepByStepSolution: ['Obtain the OEM service manual before attempting any work.']
    },
    steps: [
      {
        stepNumber: 1,
        title: 'No verified teardown published',
        instructions: `The FixMate catalog record for ${record.name} (${model}) contains no verified teardown steps, fasteners or tool data. Do not open this device using a generic procedure.`,
        toolUsed: 'None documented',
        syncProgressPercent: 50
      },
      {
        stepNumber: 2,
        title: 'Use OEM service information',
        instructions: `Obtain the manufacturer service manual or use an accredited repairer for ${record.name}. This catalog entry exists for identification only.`,
        toolUsed: 'OEM service documentation',
        syncProgressPercent: 100
      }
    ]
  };
}

export function buildCatalogRepairProfile(deviceId: string): DeviceRepairProfile {
  const cached = CACHE.get(deviceId);
  if (cached) return cached;

  const record = CATALOG_DEVICE_DATA[deviceId];
  if (!record) throw new Error(`No catalog record for ${deviceId}`);

  const documented = hasDocumentedProcedure(record);
  const notes = cleanText(record.notes);
  const thermal = thermalFor(record);
  const adhesive = adhesiveFor(record);
  const components = deviceComponents(record);
  const fasteners = documented
    ? toPrecisionFasteners(record, components[0] ? normalizeSubsystem(components[0]) : 'frame')
    : [];
  const guides = components.length > 0
    ? components.map((component) => buildGuide(record, component, fasteners, thermal))
    : [stubGuide(record)];
  const calibrationTraps = guides
    .map((guide) => guide.calibrationTrap)
    .filter((trap) => trap.oemPolicy !== 'PLUG_AND_PLAY');

  const profile: DeviceRepairProfile = {
    deviceId: record.id,
    deviceName: record.name,
    brand: record.brand,
    modelCode: record.modelNumber || 'OEM-SPEC',
    category: record.category,
    repairabilityScore: record.repairability || 7.0,
    teardownDifficulty: profileDifficulty(record.repairability || 7.0),
    primaryAdhesiveType: documented ? adhesive.label : 'Not published for this catalog record',
    waterproofRating: (notes.match(/IP\d{2}/i) || ['Not specified in the model record'])[0],
    gasketCureTimeMinutes: documented ? adhesive.cure : 0,
    thermalProfile: thermal,
    fasteners,
    calibrationTraps,
    guides
  };

  CACHE.set(deviceId, profile);
  return profile;
}
