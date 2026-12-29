import type { ComponentDefinition } from '@fixmate/model';
import type { ModelSubPart } from './procedures/types';
import { S24_ULTRA_PROCEDURES, PIXEL_9_PRO_PROCEDURES, ONEPLUS_12_PROCEDURES, M31S_PROCEDURES } from './procedures/pastedPhones';
import { FRAMEWORK_16_PROCEDURES, MACBOOK_AIR_M3_PROCEDURES } from './procedures/pastedComputers';
import {
  IPAD_PRO_13_M4_PROCEDURES,
  STEAM_DECK_OLED_PROCEDURES,
  PS5_SLIM_PROCEDURES,
  WATCH_ULTRA_2_PROCEDURES,
  AIRPODS_PRO_2_PROCEDURES,
  SONY_XM5_PROCEDURES,
  GOPRO_HERO12_PROCEDURES,
  DYSON_V15_PROCEDURES
} from './procedures/otherStudioModels';

/**
 * Keyed by the 3D profile id. Every studio model except the iPhone 16 Pro
 * (which already has authored guides) has a full per-model procedure set here.
 */
const MODEL_PROCEDURES: Record<string, ModelSubPart[]> = {
  's24-ultra': S24_ULTRA_PROCEDURES,
  'pixel-9-pro': PIXEL_9_PRO_PROCEDURES,
  'oneplus-12': ONEPLUS_12_PROCEDURES,
  'samsung-galaxy-m31s': M31S_PROCEDURES,
  'framework-laptop-16': FRAMEWORK_16_PROCEDURES,
  'apple-macbook-air-13-m3': MACBOOK_AIR_M3_PROCEDURES,
  'apple-ipad-pro-13-m4': IPAD_PRO_13_M4_PROCEDURES,
  'valve-steam-deck-oled': STEAM_DECK_OLED_PROCEDURES,
  'sony-playstation-5-slim': PS5_SLIM_PROCEDURES,
  'apple-watch-ultra-2': WATCH_ULTRA_2_PROCEDURES,
  'apple-airpods-pro-2-usbc': AIRPODS_PRO_2_PROCEDURES,
  'sony-wh-1000xm5': SONY_XM5_PROCEDURES,
  'gopro-hero-12-black': GOPRO_HERO12_PROCEDURES,
  'dyson-v15-detect': DYSON_V15_PROCEDURES
};

/**
 * Short role descriptions for the parts whose subsystem-level role would be
 * misleading (a console PSU is not a phone battery, a motor is not a SoC).
 */
const MODEL_PART_ROLES: Record<string, string> = {
  'ps5-2.1-psu': 'The internal 372 W switch-mode power supply converts AC mains into the console’s regulated DC rails. It stores lethal charge after shutdown, so the AC cord must be removed and the capacitors allowed to discharge before service.',
  'ps5-4.1-bluray': 'The detachable Ultra HD Blu-ray drive reads game and movie discs and pairs cryptographically with the console on first boot.',
  'ps5-6.1-io': 'The front I/O board carries the USB-C and USB-A ports, power button and eject button on a single serviceable flex assembly.',
  'fw16-3.2-gpu': 'The swappable Graphics Expansion Bay carries the Radeon RX 7700S, its dedicated cooling and a PCIe interposer that plugs into the mainboard.',
  'fw16-7.1-input': 'The keyboard, numpad and touchpad are magnetic modules that lift out through the top deck without removing the mainboard.',
  'fw16-7.2-chassis': 'The thixomolded magnesium base carries every module on threaded standoffs; the captive access cover is the only thing between you and the internals.',
  'mba13-7.1-input': 'The unibody top case integrates the Magic Keyboard and Force Touch trackpad. A keyboard failure is serviced as a top-case transfer, not a key-by-key repair.',
  'mba13-7.2-bottom': 'The anodized aluminum bottom cover is the service access panel, retained by four P5 pentalobe screws and perimeter clips.',
  'sd-4.1-thumbsticks': 'Each analog thumbstick is a separate daughterboard with a capacitive touch cap. The modules are replaceable without removing the APU board.',
  'sd-5.1-shield': 'The stamped magnesium-aluminum shield spreads heat away from the APU and shields the board from EMI; thermal pads underneath must be intact.',
  'sd-6.1-audio': 'The stereo speakers, 3.5 mm headphone jack and USB-C port sit on the lower frame and connect to the mainboard by flex cables.',
  'sd-7.1-shell': 'The rear shell and magnesium-reinforced front frame carry the grips, triggers and buttons. The shell is retained by eight T6 screws.',
  'app2-3.1-earbuds': 'Each AirPod integrates the H2 SiP, custom driver, beamforming microphones, IR sensors and a tiny battery inside an ultrasonically welded shell.',
  'app2-4.1-acoustic': 'The acoustic assembly combines the custom driver, vent mesh and microphone array; the earbud shell is destroyed to reach it.',
  'app2-7.1-case': 'The charging case combines a polycarbonate shell, magnetic lid, spring hinge and the internal battery/charging board in one sealed assembly.',
  'xm5-3.1-anc': 'The ANC mainboard carries the Integrated Processor V1 and QN1 noise-cancelling processor, plus the amplifier and Bluetooth radio.',
  'xm5-6.1-mics': 'The beamforming microphone array, USB-C port and control buttons share a flex board inside the right earcup.',
  'dyson-3.1-motor': 'The Hyperdymium digital motor spins at 125,000 RPM inside the cyclone housing. The motor and 14-root-cyclone assembly are balanced as one unit.',
  'dyson-4.1-sensor': 'The piezo dust sensor measures particle count for the LCD, while the HEPA cartridge filters the exhaust. Both are separate service items from the motor.',
  'dyson-6.1-trigger': 'The trigger switch and control board sit in the handle and command the motor and battery. The battery must be removed before the handle is opened.'
};

/** Catalog ids that differ from the 3D profile id. */
const DEVICE_ALIASES: Record<string, string> = {
  'samsung-galaxy-s24-ultra': 's24-ultra',
  'google-pixel-9-pro': 'pixel-9-pro',
  'oneplus-12': 'oneplus-12',
  'samsung-galaxy-m31s': 'samsung-galaxy-m31s',
  'framework-laptop-16': 'framework-laptop-16',
  'apple-macbook-air-13-m3': 'apple-macbook-air-13-m3',
  'apple-ipad-pro-13-m4': 'apple-ipad-pro-13-m4',
  'valve-steam-deck-oled': 'valve-steam-deck-oled',
  'sony-playstation-5-slim': 'sony-playstation-5-slim',
  'apple-watch-ultra-2': 'apple-watch-ultra-2',
  'apple-airpods-pro-2-usbc': 'apple-airpods-pro-2-usbc',
  'sony-wh-1000xm5': 'sony-wh-1000xm5',
  'gopro-hero-12-black': 'gopro-hero-12-black',
  'dyson-v15-detect': 'dyson-v15-detect'
};

export function getModelProcedureKey(deviceId: string): string {
  return DEVICE_ALIASES[deviceId] || deviceId;
}

export function getModelProcedureSet(deviceId: string): ModelSubPart[] | undefined {
  return MODEL_PROCEDURES[getModelProcedureKey(deviceId)];
}

export function getModelPartRole(part: ModelSubPart): string | undefined {
  return MODEL_PART_ROLES[part.id];
}

/**
 * Finds the documented sub-part for a 3D component. Exact profile ids win,
 * then the subsystem plus the sub-part's name tokens. This lets both profile
 * components and synthetic layer meshes resolve to the model's real record.
 */
export function getModelSubPart(deviceId: string, comp: ComponentDefinition): ModelSubPart | undefined {
  const parts = getModelProcedureSet(deviceId);
  if (!parts) return undefined;

  const haystack = `${comp.name} ${comp.label}`.toLowerCase();
  let best: ModelSubPart | undefined;
  let bestScore = 0;

  for (const part of parts) {
    let score = 0;
    if (part.componentIds?.includes(comp.id)) score += 100;
    if (part.subsystems?.includes(comp.subsystem)) score += 8;
    for (const token of part.nameTokens || []) {
      if (haystack.includes(token.toLowerCase())) score += 5;
    }
    if (score > bestScore) {
      best = part;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : undefined;
}

export function getStudioModelProcedureIds(): string[] {
  return Object.keys(MODEL_PROCEDURES);
}
