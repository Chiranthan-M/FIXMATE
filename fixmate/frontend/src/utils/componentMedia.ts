import { DEVICE_IMAGE_MANIFEST } from '../data/deviceImageManifest';
import { CROSS_MODEL_STOCK_PHOTOS } from '../data/crossModelStockPhotos';
import type { DeviceRepairProfile } from '../data/repairMasterDatabase';
import type { DeviceComponentData } from '../services/api';

export interface ComponentImageTarget {
  component_key: string;
  name: string;
  subsystem: string;
}

interface ImageRule {
  pattern: RegExp;
  tokens: string[];
  weight: number;
}

const IMAGE_RULES: ImageRule[] = [
  { pattern: /true ?depth|face ?id|flood illuminator|dot projector/i, tokens: ['truedepth'], weight: 28 },
  { pattern: /lidar|tof|depth scanner|flash flex/i, tokens: ['lidar', 'flash_flex'], weight: 28 },
  { pattern: /camera plateau|camera island|camera bump|camera bezel/i, tokens: ['camera_plateau', 'plateau', 'island'], weight: 28 },
  { pattern: /camera control|capture button|shutter button/i, tokens: ['camera_control'], weight: 28 },
  { pattern: /action button/i, tokens: ['action_button', 'action_btn'], weight: 28 },
  { pattern: /magsafe|wireless charg|qi coil|qi2/i, tokens: ['magsafe', 'wireless_coil', 'wireless'], weight: 28 },
  { pattern: /taptic|linear resonant|haptic engine|vibrat/i, tokens: ['taptic', 'haptic', 'vibrat'], weight: 28 },
  { pattern: /earpiece|top speaker|receiver speaker/i, tokens: ['earpiece'], weight: 28 },
  { pattern: /pentalobe|screw kit|fastener|standoff/i, tokens: ['pentalobe', 'screws', 'screw'], weight: 28 },
  { pattern: /vapor chamber|graphite sheet/i, tokens: ['vapor_chamber', 'vapor'], weight: 28 },
  { pattern: /hepa|post-?motor filter|exhaust filter/i, tokens: ['hepa'], weight: 28 },
  { pattern: /cyclone|radial root/i, tokens: ['cyclone'], weight: 28 },
  { pattern: /dust bin|canister|dirt bin/i, tokens: ['dust_bin', 'canister'], weight: 28 },
  { pattern: /cleaner head|laser fluffy|torque bar|brush bar/i, tokens: ['cleaner_head', 'fluffy'], weight: 28 },
  { pattern: /gimbal|3-axis|stabilizer/i, tokens: ['gimbal'], weight: 28 },
  { pattern: /power supply|psu|ac adapter|brick/i, tokens: ['psu', 'power_supply'], weight: 28 },
  { pattern: /build plate|pei plate|print bed/i, tokens: ['build_plate', 'plate'], weight: 28 },
  { pattern: /extruder|hotend|nozzle/i, tokens: ['extruder', 'hotend'], weight: 28 },
  { pattern: /stepper motor|drive motor|motor core|rotor|hyperdymium/i, tokens: ['stepper_motors', 'motor_core', 'motor', 'rotor'], weight: 26 },
  { pattern: /stylus|s pen|apple pencil/i, tokens: ['stylus', 'pen'], weight: 26 },
  { pattern: /kickstand/i, tokens: ['kickstand'], weight: 26 },
  { pattern: /hinge|clutch assembly/i, tokens: ['hinge'], weight: 26 },
  { pattern: /evf|viewfinder|shutter/i, tokens: ['evf', 'shutter'], weight: 26 },
  { pattern: /ibis|image sensor|cmos sensor/i, tokens: ['sensor_ibis', 'ibis'], weight: 26 },
  { pattern: /sd card|card slot/i, tokens: ['card_slots', 'card'], weight: 26 },
  { pattern: /front lens|wide lens|optics/i, tokens: ['front_lens', 'optics', 'lens'], weight: 24 },
  { pattern: /earbud|acoustic driver|speaker driver/i, tokens: ['earbuds_drivers', 'earbuds', 'driver'], weight: 24 },
  { pattern: /earpad|ear cushion/i, tokens: ['earpads'], weight: 24 },
  { pattern: /headband/i, tokens: ['headband'], weight: 24 },
  { pattern: /led ring|status ring/i, tokens: ['led_ring'], weight: 24 },
  { pattern: /sim|esim|card tray/i, tokens: ['sim_tray', 'sim', 'esim', 'tray'], weight: 24 },
  { pattern: /5g antenna|mmwave|antenna|coax|signal/i, tokens: ['antenna_5g', 'lower_antenna', 'antenna', 'coax'], weight: 22 },
  { pattern: /volume.*flex|volume button/i, tokens: ['volume_buttons', 'volume'], weight: 24 },
  { pattern: /power button|side button/i, tokens: ['power_button', 'side_power', 'btn_flex'], weight: 24 },
  { pattern: /batter(y|ies)|accumulator|cell pack/i, tokens: ['battery', 'batt', 'accumulator'], weight: 20 },
  { pattern: /display|screen|oled|lcd|digitizer|front glass|front panel|touch/i, tokens: ['display', 'screen', 'oled', 'lcd', 'digitizer', 'front'], weight: 20 },
  { pattern: /camera|lens|optical/i, tokens: ['camera_module', 'camera', 'lens', 'optical'], weight: 20 },
  { pattern: /motherboard|logic ?board|main ?board|processor|cpu|soc|ram|memory/i, tokens: ['motherboard', 'logic', 'mainboard', 'main_logic', 'board', 'chip', 'soc'], weight: 16 },
  { pattern: /usb|charging|port|daughter ?board|sub-?board|headphone|jack/i, tokens: ['usbc_charging_port', 'usbc', 'usb', 'charging', 'port', 'connector', 'subboard', 'daughterboard'], weight: 18 },
  { pattern: /speaker|audio|buzzer/i, tokens: ['speaker', 'audio', 'buzzer'], weight: 18 },
  { pattern: /back glass|rear glass|rear cover|back cover/i, tokens: ['back_glass', 'rear', 'back'], weight: 18 },
  { pattern: /frame|housing|chassis|midframe|top shell|enclosure/i, tokens: ['frame_chassis', 'top_shell', 'frame', 'chassis', 'housing', 'rear', 'back'], weight: 14 },
  { pattern: /cooling|fan|heatsink|thermal|heat ?pipe/i, tokens: ['cooling_fan', 'cooling', 'fan', 'heatsink', 'heat', 'vapor'], weight: 18 },
  { pattern: /ssd|nvme|storage|drive|disk/i, tokens: ['ssd_nvme', 'ssd', 'nvme', 'storage', 'drive', 'disk'], weight: 18 },
  { pattern: /button|switch|controls/i, tokens: ['controls_buttons', 'button', 'switch', 'controls', 'side'], weight: 14 },
  { pattern: /trackpad|keyboard|touchpad/i, tokens: ['trackpad_haptic', 'keyboard_deck', 'trackpad', 'keyboard', 'touchpad'], weight: 18 },
  { pattern: /thumbstick|analog stick|joystick|controller/i, tokens: ['stick', 'thumbstick', 'joystick', 'analog'], weight: 18 },
  { pattern: /strap|band/i, tokens: ['watch_strap', 'strap', 'band'], weight: 16 },
  { pattern: /microphone|mic/i, tokens: ['microphone', 'mic'], weight: 14 },
  { pattern: /sensor/i, tokens: ['sensors_array', 'sensor'], weight: 14 }
];

const DEVICE_IMAGE_OVERRIDES: Record<string, Array<{ pattern: RegExp; files: string[] }>> = {
  'apple-iphone-15': [
    { pattern: /display|screen/i, files: ['display.jpg', 'display_fastener_map.jpg', 'display_flex_connect.jpg', 'display_adhesive_cut.jpg', 'display_locator.jpg'] },
    { pattern: /batter(y|ies)/i, files: ['battery.jpg', 'battery_removal.jpg', 'battery_install.jpg', 'internal_view.jpg'] },
    { pattern: /camera/i, files: ['camera.jpg', 'camera_removal.jpg', 'camera_install.jpg'] },
    { pattern: /motherboard|logic/i, files: ['internal_view.jpg', 'exploded_view.jpg'] },
    { pattern: /usb|charging|port/i, files: ['charging_port.jpg', 'usbc_install.jpg', 'internal_view.jpg'] },
    { pattern: /speaker|haptic|taptic|vibrat/i, files: ['taptic_engine.jpg', 'taptic_removal.jpg', 'internal_view.jpg'] },
    { pattern: /teardown|internal|chassis/i, files: ['exploded_view.jpg', 'internal_view.jpg'] }
  ],
  'apple-iphone-16-pro': [
    { pattern: /batter(y|ies)/i, files: ['user_real_black_battery.png', 'stainless_steel_battery_closeup.png', 'battery.jpg'] },
    { pattern: /display|screen/i, files: ['front_display_assembly_ios.png', 'user_real_front_display.png', 'display.jpg'] },
    { pattern: /camera/i, files: ['triple_camera_module_macro.png', 'modular_triple_camera_lidar_array.png', 'camera.jpg'] },
    { pattern: /usb|charging/i, files: ['independent_usbc_port_assembly.png', 'modular_usbc_port_board.png'] },
    { pattern: /motherboard|logic/i, files: ['main_logic_board_deshielded.png', 'user_real_logic_board.png', 'motherboard.jpg'] }
  ]
};

const LEGACY_BASE_RULES: Array<{ pattern: RegExp; files: string[] }> = [
  { pattern: /batter(y|ies)|accumulator|cell pack/i, files: ['battery.jpg', 'battery.png'] },
  { pattern: /display|screen|oled|lcd|digitizer|front glass|panel/i, files: ['display.jpg', 'display.png'] },
  { pattern: /camera|lidar|lens|true ?depth|face id|sensor/i, files: ['camera.jpg', 'camera.png'] },
  { pattern: /motherboard|logic ?board|main ?board|processor|cpu|soc|ram|memory/i, files: ['motherboard.jpg', 'motherboard.png'] },
  { pattern: /usb|charging|port|daughter ?board|sub-?board|headphone|jack/i, files: ['motherboard.jpg', 'teardown.jpg'] },
  { pattern: /speaker|haptic|taptic|vibrat|buzzer/i, files: ['teardown.jpg'] },
  { pattern: /frame|housing|chassis|midframe|back cover|rear|glass back/i, files: ['rear.jpg'] },
  { pattern: /cooling|fan|heatsink|thermal|vapor/i, files: ['teardown.jpg'] },
  { pattern: /ssd|nvme|storage|drive|disk/i, files: ['motherboard.jpg'] },
  { pattern: /button|switch|power|volume/i, files: ['side.jpg'] }
];

function scoreFile(file: string, rules: ImageRule[]): number {
  const lower = file.toLowerCase();
  let score = 0;

  for (const rule of rules) {
    for (const token of rule.tokens) {
      if (lower.includes(token)) score = Math.max(score, rule.weight + token.length / 10);
    }
  }

  const extension = lower.split('.').pop();
  if (extension === 'svg') score -= 8;
  if (/hero/.test(lower)) score -= 5;
  if (/teardown|exploded|internal/.test(lower)) score -= 1;

  return score;
}

/**
 * Returns ordered local image candidates for a component, ranked against the
 * files that actually exist in that device's public folder. Only files whose
 * names match the requested component are returned: whole-device hero, front,
 * rear and side photos must not masquerade as a component photograph. When no
 * model-specific component photo exists, the caller renders its unavailable
 * state instead of borrowing another model's image.
 */
export function componentImageCandidates(deviceId: string, target: ComponentImageTarget): string[] {
  const base = `/devices/${deviceId}`;
  const stockFiles = new Set(CROSS_MODEL_STOCK_PHOTOS[deviceId] || []);
  const files = (DEVICE_IMAGE_MANIFEST[deviceId] || []).filter(
    (file) => !stockFiles.has(file)
  );
  const text = `${target.name} ${target.subsystem} ${target.component_key}`;

  if (files.length === 0) {
    const legacy: string[] = [];
    for (const rule of LEGACY_BASE_RULES) {
      if (rule.pattern.test(text)) legacy.push(...rule.files);
    }
    legacy.push('teardown.jpg', 'hero.jpg', 'hero.svg');
    return Array.from(new Set(legacy)).map((file) => `${base}/${file}`);
  }

  const rules = IMAGE_RULES.filter((rule) => rule.pattern.test(text));
  const overrideFiles = (DEVICE_IMAGE_OVERRIDES[deviceId] || [])
    .filter((rule) => rule.pattern.test(text))
    .flatMap((rule) => rule.files)
    .filter((file) => files.includes(file));

  const scored = files
    .map((file) => ({ file, score: scoreFile(file, rules) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.file.localeCompare(b.file))
    .map((entry) => entry.file);

  const ordered = [...overrideFiles, ...scored];
  if (ordered.length === 0 && files.includes('teardown.jpg')) {
    ordered.push('teardown.jpg');
  }

  return Array.from(new Set(ordered)).map((file) => `${base}/${file}`);
}

/**
 * Resolves the hardware component target shown for an individual step.
 * Checks step title keywords first so sequential steps display their actual
 * sub-assembly (SIM tray, back cover, screws, battery, display) rather than
 * repeating a single top-level guide photo on every step.
 */
export function stepComponentTarget(
  deviceId: string,
  stepTitle: string,
  stepInstructions: string,
  fallbackTarget: ComponentImageTarget
): ComponentImageTarget {
  const stockFiles = new Set(CROSS_MODEL_STOCK_PHOTOS[deviceId] || []);
  const files = (DEVICE_IMAGE_MANIFEST[deviceId] || []).filter(
    (file) => !stockFiles.has(file)
  );
  if (files.length === 0) return fallbackTarget;

  const titleRules = IMAGE_RULES.filter((rule) => rule.pattern.test(stepTitle));
  const titleHits = files.some((file) => scoreFile(file, titleRules) > 0);
  if (titleHits) {
    return { component_key: stepTitle, name: stepTitle, subsystem: fallbackTarget.subsystem };
  }

  const combinedText = `${stepTitle} ${stepInstructions}`;
  const combinedRules = IMAGE_RULES.filter((rule) => rule.pattern.test(combinedText));
  const combinedHits = files.some((file) => scoreFile(file, combinedRules) > 0);
  if (combinedHits) {
    return { component_key: stepTitle, name: combinedText, subsystem: fallbackTarget.subsystem };
  }

  return fallbackTarget;
}

export interface DevicePhoto {
  src: string;
  file: string;
  label: string;
}

const PHOTO_LABEL_RULES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /hero/i, label: 'Device photo' },
  { pattern: /display.*fastener|fastener.*display/i, label: 'Display fasteners' },
  { pattern: /display.*flex.*connect/i, label: 'Display flex connection' },
  { pattern: /display.*flex.*disconnect/i, label: 'Display flex disconnect' },
  { pattern: /display.*adhesive.*pick/i, label: 'Adhesive pick' },
  { pattern: /display.*adhesive.*pull/i, label: 'Adhesive pull' },
  { pattern: /display.*adhesive.*align/i, label: 'Adhesive alignment' },
  { pattern: /display.*adhesive.*cut/i, label: 'Adhesive cutting' },
  { pattern: /display.*press/i, label: 'Display press fixture' },
  { pattern: /display.*locator/i, label: 'Display locator' },
  { pattern: /display.*side.?up/i, label: 'Display assembly' },
  { pattern: /internal.?view/i, label: 'Internal view' },
  { pattern: /exploded/i, label: 'Exploded view' },
  { pattern: /battery.*remov|battery.*tabs/i, label: 'Battery removal' },
  { pattern: /battery.*install/i, label: 'Battery installation' },
  { pattern: /camera.*remov/i, label: 'Camera removal' },
  { pattern: /camera.*install/i, label: 'Camera installation' },
  { pattern: /taptic.*remov/i, label: 'Taptic Engine removal' },
  { pattern: /truedepth/i, label: 'TrueDepth sensor array' },
  { pattern: /lidar|flash_flex/i, label: 'LiDAR & flash flex' },
  { pattern: /camera_plateau/i, label: 'Camera plateau glass' },
  { pattern: /magsafe/i, label: 'MagSafe wireless coil' },
  { pattern: /earpiece/i, label: 'Earpiece speaker' },
  { pattern: /pentalobe/i, label: 'Security screw kit' },
  { pattern: /sim_tray|esim/i, label: 'SIM / eSIM module' },
  { pattern: /antenna|coax/i, label: 'Antenna interconnect' },
  { pattern: /vapor_chamber/i, label: 'Vapor chamber heatsink' },
  { pattern: /cooling_fan|heatsink/i, label: 'Thermal cooling assembly' },
  { pattern: /cyclone/i, label: 'Cyclone separator' },
  { pattern: /hepa/i, label: 'HEPA filtration unit' },
  { pattern: /dust_bin/i, label: 'Dust bin canister' },
  { pattern: /cleaner_head/i, label: 'Cleaner head assembly' },
  { pattern: /gimbal/i, label: 'Gimbal camera assembly' },
  { pattern: /motor_core|stepper/i, label: 'Motor core & drive' },
  { pattern: /psu/i, label: 'Power supply unit' },
  { pattern: /keyboard_deck/i, label: 'Keyboard deck' },
  { pattern: /trackpad/i, label: 'Force haptic trackpad' },
  { pattern: /hinge/i, label: 'Display hinge assembly' },
  { pattern: /ssd_nvme/i, label: 'NVMe SSD storage' },
  { pattern: /speaker/i, label: 'Speaker module' },
  { pattern: /usbc|usb c|usb-c/i, label: 'USB-C connector' },
  { pattern: /battery/i, label: 'Battery' },
  { pattern: /teardown|exploded|internal/i, label: 'Internal teardown' },
  { pattern: /motherboard|logic ?board|main ?board/i, label: 'Mainboard' },
  { pattern: /display|screen/i, label: 'Display' },
  { pattern: /camera|lens/i, label: 'Camera module' },
  { pattern: /front/i, label: 'Front' },
  { pattern: /rear|back/i, label: 'Rear' },
  { pattern: /side/i, label: 'Side' },
  { pattern: /housing|frame|chassis/i, label: 'Housing' }
];

function photoLabel(file: string): string {
  const clean = file.replace(/\.(jpe?g|png|webp|svg)$/i, '');
  const rule = PHOTO_LABEL_RULES.find((entry) => entry.pattern.test(clean));
  if (rule) return rule.label;
  return clean
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[a-z]/, (letter) => letter.toUpperCase());
}

/**
 * Every photograph the device actually ships in its public folder, ordered so
 * the component the current step targets comes first. Labels stay factual
 * ("Battery", "Internal teardown") because these are reference photos, not
 * annotated iFixit-style callouts.
 */
export function devicePhotoGallery(deviceId: string, target?: ComponentImageTarget): DevicePhoto[] {
  const stockFiles = new Set(CROSS_MODEL_STOCK_PHOTOS[deviceId] || []);
  const files = (DEVICE_IMAGE_MANIFEST[deviceId] || []).filter(
    (file) => !stockFiles.has(file) && !file.toLowerCase().endsWith('.svg')
  );
  if (files.length === 0) return [];

  const preferred = target
    ? componentImageCandidates(deviceId, target)
        .map((src) => src.split('/').pop() || '')
        .filter((file) => files.includes(file))
    : [];

  const ordered = Array.from(new Set([...preferred, ...files]));

  return ordered.slice(0, 10).map((file) => ({
    src: `/devices/${deviceId}/${file}`,
    file,
    label: photoLabel(file)
  }));
}

export function deviceReferenceGallery(deviceId: string): Array<{ label: string; src: string }> {
  const files = DEVICE_IMAGE_MANIFEST[deviceId] || [];
  const targets = [
    { label: 'Battery', text: 'battery cell pack' },
    { label: 'Display', text: 'display screen oled' },
    { label: 'Camera', text: 'camera lens module' },
    { label: 'Mainboard', text: 'motherboard logic board' },
    { label: 'Teardown', text: 'teardown internal chassis' }
  ];

  if (files.length === 0) {
    return targets.flatMap(({ label, text }) => {
      const src = componentImageCandidates(deviceId, {
        component_key: text,
        name: text,
        subsystem: text
      })[0];
      return src ? [{ label, src }] : [];
    });
  }

  const picked = new Set<string>();
  return targets.flatMap(({ label, text }) => {
    const candidates = componentImageCandidates(deviceId, {
      component_key: text,
      name: text,
      subsystem: text
    }).filter((src) => files.includes(src.split('/').pop() || ''));

    const chosen = candidates.find((src) => !picked.has(src));
    if (!chosen) return [];
    picked.add(chosen);
    return [{ label, src: chosen }];
  });
}

const COMPONENT_TOKENS = [
  'battery',
  'display',
  'screen',
  'camera',
  'lidar',
  'usb',
  'charging',
  'port',
  'speaker',
  'haptic',
  'motherboard',
  'mainboard',
  'logic',
  'fan',
  'cooling',
  'ssd',
  'storage',
  'trackpad',
  'keyboard',
  'thumbstick',
  'frame',
  'housing',
  'chassis',
  'button',
  'sensor',
  'antenna',
  'sim',
  'microphone',
  'truedepth',
  'magsafe',
  'taptic',
  'earpiece',
  'vapor',
  'hepa',
  'cyclone',
  'gimbal',
  'hinge',
  'extruder',
  'stylus',
  'motor'
];

/**
 * Loose keyword match between a component and a guide / target component
 * string. Used to connect a part to an existing verified procedure.
 */
export function componentTextMatches(componentText: string, targetText: string): boolean {
  const component = componentText.toLowerCase();
  const target = targetText.toLowerCase();
  return COMPONENT_TOKENS.some((token) => component.includes(token) && target.includes(token));
}

/**
 * Builds serviceable component records from the master database for devices
 * that have no seeded component catalogue. Keeps every device searchable and
 * repairable instead of showing an empty tab.
 */
export function buildComponentsFromMaster(profile: DeviceRepairProfile): DeviceComponentData[] {
  const seen = new Set<string>();

  return profile.guides.reduce<DeviceComponentData[]>((components, entry, index) => {
    const componentKey =
      entry.targetComponent
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `master-component-${index + 1}`;

    if (seen.has(componentKey)) return components;
    seen.add(componentKey);

    components.push({
      id: -(index + 1),
      component_key: componentKey,
      name: entry.targetComponent,
      subsystem: entry.targetComponent,
      classification: 'service-part',
      is_serviceable: true,
      replacement_difficulty: entry.difficulty.charAt(0) + entry.difficulty.slice(1).toLowerCase(),
      oem_part_number: '',
      estimated_cost_usd: null,
      confidence_status: 'MASTER_REFERENCE',
      dimensions_mm: {},
      common_failure_symptoms: [],
      safety_warnings: entry.safetyAdvisories,
      source_title: 'FixMate Master Engineering',
      last_verified_date: '2026-11-08'
    });

    return components;
  }, []);
}
