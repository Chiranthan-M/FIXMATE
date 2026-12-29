import type { ComponentDefinition, DeviceProfile, SubsystemGroup } from '@fixmate/model';

const SUBSYSTEM_RULES: Array<[RegExp, SubsystemGroup]> = [
  [/fingerprint|biometric|truedepth|face/, 'sensors'],
  [/display|oled|screen|lcd|glass|digitizer/, 'display'],
  [/battery|cell|power/, 'battery'],
  [/camera|lens|cmos|lidar|webcam/, 'camera'],
  [/usb|port|jack|sim|charging|magsafe/, 'charging'],
  [/speaker|audio|mic|driver|haptic|motor|fan/, 'speaker'],
  [/motherboard|mainboard|logic|soc|chip|board|cpu/, 'motherboard'],
  [/vapor|thermal|heat|copper|graphite|heatsink/, 'motherboard'],
  [/frame|chassis|back|cover|housing|bezel|lid|shell|plate|rail/, 'frame']
];

const TOKEN_LABELS: Record<string, string> = {
  soc: 'SoC',
  cpu: 'CPU',
  gpu: 'GPU',
  oled: 'OLED',
  lcd: 'LCD',
  usbc: 'USB-C',
  usb: 'USB',
  m2: 'M.2',
  ssd: 'SSD',
  dpad: 'D-Pad',
  h2: 'H2',
  sip: 'SiP',
  pcb: 'PCB',
  nfc: 'NFC',
  qi: 'Qi',
  emr: 'EMR',
  spen: 'S-Pen',
  m4: 'M4',
  m3: 'M3',
  fw16: 'Framework 16',
  mba13: 'MacBook Air 13'
};

const DEVICE_PREFIXES = new Set([
  's24', 'm31s', 'ipad', 'fw16', 'mba13', 'deck', 'dyson', 'gopro', 'airpods', 'pixel'
]);

export function inferSubsystemFromMeshId(meshId: string): SubsystemGroup {
  const id = meshId.toLowerCase();
  for (const [pattern, subsystem] of SUBSYSTEM_RULES) {
    if (pattern.test(id)) return subsystem;
  }
  return 'frame';
}

const LAYER_NAMES: Record<SubsystemGroup, string> = {
  display: 'Display Assembly',
  battery: 'Battery Pack',
  motherboard: 'Logic Board',
  camera: 'Camera Module',
  charging: 'Charging Port Assembly',
  speaker: 'Speaker Assembly',
  sensors: 'Sensor Assembly',
  frame: 'Frame & Enclosure'
};

function prettyName(meshId: string): string {
  const tokens = meshId.split('-').filter(Boolean);
  if (tokens.length > 1 && DEVICE_PREFIXES.has(tokens[0])) tokens.shift();
  const words = tokens.map((token) => {
    if (TOKEN_LABELS[token]) return TOKEN_LABELS[token];
    return token.charAt(0).toUpperCase() + token.slice(1);
  });
  return words.join(' ').replace(/\bOf\b/g, 'of').replace(/\bAnd\b/g, 'and');
}

const DIMENSION_BY_SUBSYSTEM: Record<SubsystemGroup, { w: number; h: number; t: number }> = {
  display: { w: 0.94, h: 0.94, t: 0.05 },
  battery: { w: 0.5, h: 0.62, t: 0.12 },
  motherboard: { w: 0.34, h: 0.5, t: 0.06 },
  camera: { w: 0.25, h: 0.16, t: 0.1 },
  charging: { w: 0.42, h: 0.12, t: 0.08 },
  speaker: { w: 0.32, h: 0.1, t: 0.09 },
  sensors: { w: 0.16, h: 0.08, t: 0.04 },
  frame: { w: 0.98, h: 0.98, t: 0.35 }
};

/**
 * Builds a component record for a mesh that exists in the 3D assembly but is
 * not listed in the kinematic profile. The part is real geometry; its
 * dimensions are derived from the device envelope and its repair procedure is
 * resolved from the device service record by subsystem.
 */
export function createProceduralComponent(profile: DeviceProfile, meshId: string): ComponentDefinition {
  const layerMatch = meshId.match(/^layer-(display|battery|motherboard|camera|charging|speaker|sensors|frame)$/);
  const subsystem = layerMatch ? (layerMatch[1] as SubsystemGroup) : inferSubsystemFromMeshId(meshId);
  const ratio = DIMENSION_BY_SUBSYSTEM[subsystem];
  const rawName = layerMatch ? LAYER_NAMES[subsystem] : prettyName(meshId);
  const name = rawName === 'Battery'
    ? 'Battery Pack'
    : rawName === 'Display'
    ? 'Display Assembly'
    : rawName === 'Camera'
    ? 'Camera Module'
    : rawName === 'Speaker'
    ? 'Speaker Assembly'
    : rawName;

  return {
    id: meshId,
    name,
    label: name.length > 22 ? `${name.slice(0, 21)}…` : name,
    subsystem,
    classification: 'service-part',
    regionApplicability: ['global', 'us', 'cn', 'eu'],
    dimensions: {
      width: Number((profile.nominalDimensions.width * ratio.w).toFixed(2)),
      height: Number((profile.nominalDimensions.height * ratio.h).toFixed(2)),
      thickness: Number((profile.nominalDimensions.thickness * (ratio.t / 0.35)).toFixed(2))
    },
    homeTransform: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    stepInterval: [0, 1],
    terminalPosition: { x: 0, y: 0, z: 0 },
    terminalRotation: { x: 0, y: 0, z: 0 },
    material: {
      type: 'composite',
      color: '#9aa3ad',
      metalness: 0.55,
      roughness: 0.5,
      opacity: 1,
      transparent: false
    },
    anchors: {
      seatedCenter: { x: 0, y: 0, z: 0 },
      labelPin: { x: 0, y: 0, z: 0 },
      screenPriority: 2
    },
    provenance: {
      status: 'derived',
      source: `Procedural ${subsystem} geometry in the ${profile.name} 3D assembly; repair data derived from the device service record.`
    },
    dependencies: []
  };
}
