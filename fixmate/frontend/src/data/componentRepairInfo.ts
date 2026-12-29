import type { ComponentDefinition, SubsystemGroup } from '@fixmate/model';
import {
  getMasterRepairProfile,
  type DeviceRepairProfile,
  type MasterRepairGuide
} from './repairMasterDatabase';
import { getModelPartRole, getModelSubPart } from './modelRepairProcedures';

/**
 * Repair content for a single 3D component.
 *
 * The resolver prefers the authored master repair guide for the device and
 * only falls back to the subsystem procedure when no authored guide covers
 * that part. Thermal limits, fasteners, tools and calibration traps always
 * come from the device record, never from invented values.
 */
export interface ComponentRepairStep {
  title: string;
  detail: string;
  tool: string;
}

export interface ComponentRepairInfo {
  categoryNumber: number;
  categoryName: string;
  componentRole: string;
  tools: string[];
  steps: ComponentRepairStep[];
  safety: string[];
  consumables: string[];
  fastenerSummary?: string;
  thermalNote?: string;
  calibration?: {
    name: string;
    policy: string;
    tool: string;
    solution: string[];
  };
  estimatedMinutes: number;
  difficulty: string;
  authoredGuide?: { id: string; title: string };
}

interface CategoryMeta {
  number: number;
  name: string;
  role: string;
  minutes: number;
  difficulty: string;
  tools: string[];
  safety: string[];
  consumables: string[];
}

const CATEGORY_META: Record<SubsystemGroup, CategoryMeta> = {
  display: {
    number: 1,
    name: 'Display & Biometrics',
    role: 'The primary visual and touch interface. The panel, digitizer and front biometric sensor are bonded to the chassis with a perimeter adhesive gasket, so heat control and pick depth decide whether the replacement survives.',
    minutes: 45,
    difficulty: 'MODERATE',
    tools: ['Heat mat or heat gun', 'Suction cup', 'Thin plastic opening picks', 'Nylon spudger', 'Precision driver'],
    safety: [
      'Power the device off and disconnect the battery before unclipping the display flex.',
      'Never insert an opening pick deeper than the rated limit along the flex edge — the panel edge and digitizer traces sit directly beneath the adhesive.',
      'Do not flex an OLED panel past a few degrees while lifting; creased panels fail permanently.'
    ],
    consumables: ['Pre-cut display adhesive gasket', '90%+ isopropyl alcohol', 'Lint-free wipes']
  },
  battery: {
    number: 2,
    name: 'Battery & Power Delivery',
    role: 'Stores and delivers all system power. The pouch cell is bonded into the cavity and connects through a board-to-board flex that must be isolated before any other subsystem is handled.',
    minutes: 30,
    difficulty: 'MODERATE',
    tools: ['Precision driver', 'Nylon spudger', 'Wide plastic card', '90%+ isopropyl alcohol', 'ESD tweezers'],
    safety: [
      'Discharge the battery below 25% before opening the device.',
      'Disconnect the battery connector first and reconnect it last.',
      'Never pry a pouch cell with metal or bend it — a punctured or creased cell can vent.',
      'Do not heat a swollen battery; isolate and replace it instead.'
    ],
    consumables: ['Replacement battery adhesive strips', '90%+ isopropyl alcohol', 'Lint-free wipes']
  },
  motherboard: {
    number: 3,
    name: 'Processor (SoC) & Logic Board',
    role: 'The central logic assembly carrying the SoC, memory, storage, power management and every display, camera and radio interface. All other subsystems terminate here, so it is removed last.',
    minutes: 55,
    difficulty: 'DIFFICULT',
    tools: ['Precision driver', 'Nylon spudger', 'ESD tweezers', '99% isopropyl alcohol', 'Thermal compound or pad'],
    safety: [
      'Disconnect the battery before touching the board.',
      'Pry coaxial connectors from their brass heads, never by pulling the cable.',
      'Work on an ESD-safe mat and ground yourself before handling the board.',
      'Do not reuse compressed or torn thermal pads.'
    ],
    consumables: ['High-conductivity thermal paste or pad', '99% isopropyl alcohol', 'Lint-free wipes']
  },
  camera: {
    number: 4,
    name: 'Cameras & Optics',
    role: 'The imaging subsystem: sensor modules, lens stacks, OIS actuators and their board-to-board flexes. Camera modules are optical assemblies and are replaced as complete units.',
    minutes: 25,
    difficulty: 'EASY',
    tools: ['Nylon spudger', 'ESD tweezers', 'Precision driver', 'Lint-free swab'],
    safety: [
      'Never touch the lens glass or sensor surface with bare fingers.',
      'Lift modules vertically out of their guide pins; sideways force cracks the lens barrel.',
      'Disconnect the battery before unclipping camera flexes.',
      'Keep dust caps on replacement modules until they are seated.'
    ],
    consumables: ['Lint-free swabs', 'Replacement camera gaskets if torn']
  },
  charging: {
    number: 6,
    name: 'I/O Ports, Audio & Haptics',
    role: 'The bottom I/O assembly: USB-C receptacle, SIM reader, microphone and antenna contacts. On most phones it is a separate daughterboard connected by an inter-board flex.',
    minutes: 30,
    difficulty: 'MODERATE',
    tools: ['Precision driver', 'SIM eject pin', 'Nylon spudger', 'ESD tweezers'],
    safety: [
      'Eject the SIM tray before separating the lower assembly.',
      'Disconnect the battery before unclipping the inter-board ribbon.',
      'Transfer the waterproof port gasket intact — a missing O-ring destroys water resistance.',
      'Do not pull coaxial antenna wires by the cable; release the connector head.'
    ],
    consumables: ['USB-C port gasket / O-ring', 'Replacement lower adhesive']
  },
  speaker: {
    number: 6,
    name: 'I/O Ports, Audio & Haptics',
    role: 'The acoustic and haptic assembly: loudspeaker box, earpiece driver and linear haptic motor, each sealed to the chassis with a gasket for acoustic and water resistance.',
    minutes: 20,
    difficulty: 'EASY',
    tools: ['Precision driver', 'Nylon spudger', 'ESD tweezers'],
    safety: [
      'Disconnect the battery before unclipping speaker or haptic flexes.',
      'Do not puncture the speaker mesh or the acoustic gasket.',
      'Keep the haptic motor square to its mount — a tilted motor rattles.'
    ],
    consumables: ['Acoustic gasket', 'Replacement adhesive pad']
  },
  sensors: {
    number: 1,
    name: 'Display & Biometrics',
    role: 'Biometric and environmental sensors: fingerprint reader, proximity and ambient-light sensing, and their factory-calibrated flex assemblies.',
    minutes: 25,
    difficulty: 'MODERATE',
    tools: ['Precision driver', 'Nylon spudger', 'ESD tweezers', 'Heat mat'],
    safety: [
      'Disconnect the battery before unclipping the sensor flex.',
      'Do not crease the sensor flex; calibration data can be lost with the trace.',
      'Keep the sensor window free of adhesive residue and fingerprints.'
    ],
    consumables: ['Pre-cut sensor adhesive', '90%+ isopropyl alcohol']
  },
  frame: {
    number: 7,
    name: 'Enclosure & Frame',
    role: 'The structural enclosure: mid-frame, rear cover or glass, gaskets and the chassis that carries every other module. Correct adhesive replacement is what restores water resistance.',
    minutes: 25,
    difficulty: 'MODERATE',
    tools: ['Heat mat or heat gun', 'Thin plastic picks', 'Precision driver', '99% isopropyl alcohol', 'Clamping jig'],
    safety: [
      'Heat evenly and stay below the device thermal limit; localized hot spots crack glass.',
      'Never lever against bare glass edges — use a plastic pick only.',
      'Remove every trace of old adhesive before applying a new gasket or the seal will leak.'
    ],
    consumables: ['Pre-cut OEM waterproof gasket', '99% isopropyl alcohol', 'Lint-free wipes']
  }
};

const THERMAL_META: CategoryMeta = {
  number: 5,
  name: 'Thermal & Cooling',
  role: 'Spreads and rejects heat from the SoC and power stage into the chassis. The vapor chamber, heat pipes, graphite films and thermal pads only work when the stack is clean and fully compressed.',
  minutes: 20,
  difficulty: 'EASY',
  tools: ['99% isopropyl alcohol', 'Lint-free wipes', 'ESD tweezers', 'High-conductivity thermal pad or paste'],
  safety: [
    'Never reinstall a creased, torn or contaminated thermal pad.',
    'Keep thermal compound off connectors and flex cables.',
    'Do not bend a vapor chamber; a dented chamber loses its vapour path.'
  ],
  consumables: ['Replacement graphite film or thermal pad', '99% isopropyl alcohol', 'Lint-free wipes']
};

const STYLUS_META: CategoryMeta = {
  number: 1,
  name: 'Display & Biometrics',
  role: 'A removable active stylus with its own battery, pressure sensing and inductive charging coil. It lives in a silo beside the mid-frame and pairs over BLE.',
  minutes: 10,
  difficulty: 'EASY',
  tools: ['ESD tweezers', 'Nylon spudger'],
  safety: [
    'Never pull the stylus by its tip; grip the barrel only.',
    'Keep the inductive coil flat when refitting the silo cap.'
  ],
  consumables: ['Replacement stylus tip if worn']
};

const GUIDE_KEYWORDS: Record<SubsystemGroup, string[]> = {
  display: ['display', 'screen', 'oled', 'lcd', 'tandem'],
  battery: ['battery', 'cell', 'power'],
  motherboard: ['mainboard', 'logic board', 'motherboard', 'ryzen', 'board'],
  camera: ['camera', 'lens', 'module array', 'webcam'],
  charging: ['usb', 'charging port', 'port', 'sim'],
  speaker: ['speaker', 'audio', 'fan', 'motor', 'thumbstick', 'haptic'],
  sensors: ['sensor', 'fingerprint', 'biometric', 'face id'],
  frame: ['enclosure', 'frame', 'chassis', 'rear cover', 'back glass', 'trackpad', 'bezel']
};

function findAuthoredGuide(master: DeviceRepairProfile, comp: ComponentDefinition): MasterRepairGuide | undefined {
  const keywords = GUIDE_KEYWORDS[comp.subsystem] || [];
  const compName = comp.name.toLowerCase();

  // 1. A guide whose target component is named in this component wins.
  const direct = master.guides.find((guide) => {
    const target = guide.targetComponent.toLowerCase();
    const tokens = target.split(/[^a-z0-9]+/).filter((token) => token.length > 3 && compName.includes(token));
    return tokens.length >= 2;
  });
  if (direct) return direct;

  // 2. Otherwise fall back to the guide covering this subsystem.
  return master.guides.find((guide) => {
    const text = `${guide.targetComponent} ${guide.title}`.toLowerCase();
    return keywords.some((keyword) => text.includes(keyword));
  });
}

function buildSteps(comp: ComponentDefinition, category: SubsystemGroup, master: DeviceRepairProfile): ComponentRepairStep[] {
  const part = comp.name;
  const heat = master.thermalProfile.targetTempC;
  const maxHeat = master.thermalProfile.maxSafeTempC;
  const pick = master.thermalProfile.maxPickDepthMm;
  const flexEdge = master.thermalProfile.criticalFlexEdge;
  const gasket = master.primaryAdhesiveType;

  switch (category) {
    case 'display':
      return [
        {
          title: 'Power down and release the tray',
          detail: `Power off the ${master.deviceName}, eject the SIM tray and discharge below 25%. Photograph the perimeter so the new panel is seated in the same orientation.`,
          tool: 'SIM eject pin'
        },
        {
          title: 'Soften the perimeter adhesive',
          detail: `Heat the front glass perimeter to ${heat}°C (never above ${maxHeat}°C) for about ${Math.round(master.thermalProfile.durationSec / 60)} minutes. Keep the heat moving and away from the camera island.`,
          tool: 'Heat mat / heat gun'
        },
        {
          title: 'Separate the panel',
          detail: `Attach a suction cup at the bottom edge and slide a thin plastic pick no deeper than ${pick} mm. Work the perimeter, paying attention to ${flexEdge}. Open slowly and support the panel.`,
          tool: 'Suction cup + plastic picks'
        },
        {
          title: 'Unclip the display flex',
          detail: `Remove the connector bracket screws and walk the display B2B connector straight up with a nylon spudger. Do not lift the panel by its flex.`,
          tool: 'Precision driver + nylon spudger'
        },
        {
          title: 'Transfer hardware and recalibrate',
          detail: `Move the earpiece mesh, sensor gaskets and brackets to the replacement ${part}. Clean the frame channel, fit the new ${gasket}, and run the device calibration/diagnostic flow before sealing.`,
          tool: 'Precision driver + calibration tool'
        }
      ];
    case 'battery':
      return [
        {
          title: 'Open the service path',
          detail: `Remove the rear cover or service panel using ${heat}°C heat and plastic picks, then take out the shield or mid-plate screws over the ${part}.`,
          tool: 'Heat mat + precision driver'
        },
        {
          title: 'Isolate power first',
          detail: 'Disconnect the battery B2B connector before any other flex. This is the single step that prevents short circuits while the board is exposed.',
          tool: 'Nylon spudger'
        },
        {
          title: 'Release the cell',
          detail: `Peel the adhesive pull tabs and pull upward at a steady 45°. If the cell resists, add a few drops of 90%+ IPA along the edge — never lever with metal.`,
          tool: 'Plastic card + 90%+ IPA'
        },
        {
          title: 'Seat the replacement',
          detail: `Press the new ${part} into the cavity with fresh adhesive strips, reconnect the B2B connector last, and confirm charging, thermals and battery health before closing.`,
          tool: 'ESD tweezers + precision driver'
        }
      ];
    case 'motherboard':
      return [
        {
          title: 'Disconnect power and peripherals',
          detail: `Disconnect the battery, then unclip the cameras, display flex, inter-board ribbons and coaxial antennas from the ${part}. Photograph every connector before removal.`,
          tool: 'Nylon spudger + ESD tweezers'
        },
        {
          title: 'Remove the board fasteners',
          detail: `Remove the retaining screws and shield cowlings around the board. Keep them grouped by length — mixing lengths can puncture traces on reassembly.`,
          tool: 'Precision driver'
        },
        {
          title: 'Lift the board straight out',
          detail: `Release the board from its guide pins and lift from the connector edge. Do not flex the PCB; unsolder nothing unless the replacement is supplied as a paired assembly.`,
          tool: 'Nylon spudger + ESD tweezers'
        },
        {
          title: 'Transfer the thermal interface',
          detail: `Clean old compound from the SoC shield and the copper chamber with 99% IPA, then apply a fresh pad or a pea-sized dot of non-conductive compound before seating the replacement.`,
          tool: '99% IPA + thermal compound'
        },
        {
          title: 'Reconnect and verify',
          detail: 'Reconnect the display and battery last, then check boot, charge, cameras, radios and touch before fitting the rear cover.',
          tool: 'Diagnostic suite'
        }
      ];
    case 'camera':
      return [
        {
          title: 'Expose the camera assembly',
          detail: `With the battery disconnected, remove the shield or cowling that retains the ${part}. Note the guide pins and the direction each module faces.`,
          tool: 'Precision driver'
        },
        {
          title: 'Unclip the camera flex',
          detail: 'Walk each board-to-board connector straight up with a plastic spudger. Never pull the flex ribbon or twist the connector.',
          tool: 'Nylon spudger'
        },
        {
          title: 'Lift the module vertically',
          detail: `Lift the ${part} out with ESD tweezers, keeping it square to the chassis so the lens barrel clears the opening. Do not touch the lens glass or the sensor.`,
          tool: 'ESD tweezers'
        },
        {
          title: 'Seat and calibrate',
          detail: 'Drop the replacement onto its guide pins until it clicks, reconnect the flex, and verify autofocus, OIS and every lens in the camera diagnostic before sealing.',
          tool: 'Diagnostic suite'
        }
      ];
    case 'charging':
      return [
        {
          title: 'Eject the tray and open the lower section',
          detail: `Eject the SIM tray, remove the lower loudspeaker screws and lift the speaker box to expose the ${part}.`,
          tool: 'SIM pin + precision driver'
        },
        {
          title: 'Unclip the inter-board connections',
          detail: 'Disconnect the battery, then the inter-board ribbon and coaxial antenna leads. Release antenna connectors by their heads, not by the cable.',
          tool: 'Nylon spudger + ESD tweezers'
        },
        {
          title: 'Remove the daughterboard',
          detail: `Take out the retaining screws and lift the ${part} straight up. Transfer the microphone gasket and the waterproof port O-ring to the replacement.`,
          tool: 'Precision driver + ESD tweezers'
        },
        {
          title: 'Verify the port',
          detail: 'Reconnect, then test charging in both orientations, data transfer, microphone and SIM detection before closing the device.',
          tool: 'Diagnostic suite'
        }
      ];
    case 'speaker':
      return [
        {
          title: 'Open the acoustic chamber',
          detail: `With the battery disconnected, remove the screws retaining the ${part} and lift it clear of the chassis posts.`,
          tool: 'Precision driver'
        },
        {
          title: 'Release the connector',
          detail: 'Unclip the speaker or haptic flex with a spudger. Do not pull on the wires or puncture the acoustic mesh.',
          tool: 'Nylon spudger'
        },
        {
          title: 'Swap the module',
          detail: `Seat the replacement ${part} on its gasket and posts, then reconnect. A missing gasket causes distortion and water ingress.`,
          tool: 'ESD tweezers'
        },
        {
          title: 'Check acoustic phase',
          detail: 'Run a left/right channel and haptic sweep test to confirm polarity and that the motor is not rattling against the frame.',
          tool: 'Diagnostic suite'
        }
      ];
    case 'sensors':
      return [
        {
          title: 'Expose the sensor flex',
          detail: `Disconnect the battery and remove the shield covering the ${part}. Note the alignment of the sensor window before lifting anything.`,
          tool: 'Precision driver'
        },
        {
          title: 'Release the calibrated flex',
          detail: 'Warm the adhesive slightly, unclip the sensor flex, and peel it without creasing. The flex carries calibration data and cannot be folded.',
          tool: 'Heat mat + nylon spudger'
        },
        {
          title: 'Fit the replacement',
          detail: `Seat the new ${part} on its alignment pins with fresh adhesive, reconnect the flex, and keep the sensor window clean.`,
          tool: 'ESD tweezers'
        },
        {
          title: 'Recalibrate',
          detail: 'Run the fingerprint/sensor calibration routine for this model and verify unlock, proximity and auto-brightness before sealing.',
          tool: 'Calibration tool'
        }
      ];
    default:
      return [
        {
          title: 'Soften the perimeter seal',
          detail: `Heat the rear perimeter to ${heat}°C (never above ${maxHeat}°C), then slice the adhesive with a thin plastic pick no deeper than ${pick} mm.`,
          tool: 'Heat mat + plastic picks'
        },
        {
          title: 'Separate the cover',
          detail: `Lift the ${part} slowly and watch ${flexEdge}. Disconnect the fingerprint or coil flex before fully separating the panel.`,
          tool: 'Suction cup + plastic picks'
        },
        {
          title: 'Clean the mating surface',
          detail: `Remove every trace of old ${gasket} with 99% IPA and a lint-free wipe. Any residue left behind becomes a leak path.`,
          tool: '99% IPA + lint-free wipes'
        },
        {
          title: 'Apply a new gasket and clamp',
          detail: `Fit the pre-cut gasket, press the ${part} down evenly, and clamp for ${master.gasketCureTimeMinutes} minutes before handling.`,
          tool: 'Clamping jig'
        }
      ];
  }
}

function findCalibration(master: DeviceRepairProfile, comp: ComponentDefinition) {
  const name = comp.name.toLowerCase();
  return master.calibrationTraps.find((item) => {
    const target = item.componentName.toLowerCase();
    const tokens = target.split(/[^a-z0-9]+/).filter((token) => token.length > 3 && name.includes(token));
    return tokens.length >= 1;
  });
}

function getGuideById(master: DeviceRepairProfile, guideId?: string): MasterRepairGuide | undefined {
  if (!guideId) return undefined;
  return master.guides.find((guide) => guide.id === guideId);
}

export function getComponentRepairInfo(deviceId: string, comp: ComponentDefinition): ComponentRepairInfo {
  const master = getMasterRepairProfile(deviceId);
  const lowerName = comp.name.toLowerCase();
  const isThermal = /vapor chamber|heat ?pipe|cooling|thermal|graphite|heatsink|fan\b/.test(lowerName);
  const isStylus = /s-?pen|stylus|wacom/.test(lowerName);

  // Model-specific hierarchy wins for every registered studio device. This
  // carries the actual per-part tools, fasteners and steps from the teardown
  // record instead of the old phone-shaped subsystem template.
  const modelPart = getModelSubPart(deviceId, comp);
  if (modelPart) {
    const guide = getGuideById(master, modelPart.guideId);
    const roleMeta = modelPart.category === 5 ? THERMAL_META : isStylus ? STYLUS_META : CATEGORY_META[comp.subsystem];
    const fastenerLines: string[] = [];
    if (comp.fastener) {
      fastenerLines.push(
        `${comp.fastener.headType} · ${comp.fastener.nominalTorqueCnm} cN·m · ${comp.fastener.revolutions} revolutions`
      );
    }
    for (const fastener of modelPart.fasteners || []) fastenerLines.push(fastener);

    return {
      categoryNumber: modelPart.category,
      categoryName: modelPart.categoryName,
      componentRole: getModelPartRole(modelPart) || roleMeta.role,
      tools: modelPart.tools,
      steps: modelPart.steps,
      safety: modelPart.safety || [],
      consumables: roleMeta.consumables,
      fastenerSummary: fastenerLines.length ? fastenerLines.join('\n') : undefined,
      thermalNote: `${master.thermalProfile.targetTempC}°C target · ${master.thermalProfile.maxSafeTempC}°C maximum · ${master.thermalProfile.maxPickDepthMm} mm max pick depth`,
      calibration: modelPart.calibration,
      estimatedMinutes: modelPart.minutes,
      difficulty: modelPart.difficulty,
      authoredGuide: guide ? { id: guide.id, title: guide.title } : undefined
    };
  }

  // Authored-guide path for the iPhone 16 Pro and any future profile that has
  // not been added to the per-model hierarchy yet.
  const meta = isStylus ? STYLUS_META : isThermal ? THERMAL_META : CATEGORY_META[comp.subsystem];
  const guide = isThermal || isStylus ? undefined : findAuthoredGuide(master, comp);
  const calibration = guide?.calibrationTrap || (isThermal || isStylus ? undefined : findCalibration(master, comp));

  const categoryFasteners = master.fasteners.filter((fastener) => {
    const subsystem = fastener.subsystem.toLowerCase();
    if (comp.subsystem === 'display') return subsystem.includes('display') || subsystem.includes('frame');
    if (comp.subsystem === 'battery') return subsystem.includes('battery');
    if (comp.subsystem === 'motherboard') return subsystem.includes('board') || subsystem.includes('mother');
    if (comp.subsystem === 'charging' || comp.subsystem === 'speaker') return subsystem.includes('io') || subsystem.includes('charging');
    return subsystem.includes('frame') || subsystem.includes('housing');
  });

  const fastenerLines: string[] = [];
  if (comp.fastener) {
    fastenerLines.push(
      `${comp.fastener.headType} · ${comp.fastener.nominalTorqueCnm} cN·m · ${comp.fastener.revolutions} revolutions`
    );
  }
  for (const fastener of categoryFasteners.slice(0, 4)) {
    fastenerLines.push(`${fastener.label}: ${fastener.bitSize}, ${fastener.torqueCnm} cN·m${fastener.dangerNote ? ` — ${fastener.dangerNote}` : ''}`);
  }

  const tools = Array.from(new Set([...(guide?.toolsRequired || []), ...meta.tools])).slice(0, 8);
  const safety = Array.from(new Set([...(guide?.safetyAdvisories || []), ...meta.safety]));
  if (comp.subsystem === 'display' || comp.subsystem === 'frame' || comp.subsystem === 'sensors') {
    safety.push(master.thermalProfile.warningNotice);
  }

  const authoredSteps = guide?.steps.map((step) => ({
    title: step.title,
    detail: step.instructions,
    tool: step.toolUsed
  }));

  return {
    categoryNumber: meta.number,
    categoryName: meta.name,
    componentRole: meta.role,
    tools,
    steps: isThermal
      ? [
          {
            title: 'Expose the thermal stack',
            detail: `Disconnect the battery and lift the board or shield covering the ${comp.name}. Photograph the pad and film positions before disturbing them.`,
            tool: 'Precision driver + nylon spudger'
          },
          {
            title: 'Peel the old interface',
            detail: 'Lift the graphite film or pad from one corner and peel it flat. A creased film must be replaced, never flattened back down.',
            tool: 'ESD tweezers'
          },
          {
            title: 'Clean both contact faces',
            detail: 'Remove all dried compound from the SoC shield and the chamber with 99% IPA and a lint-free wipe. Any grit creates an air gap.',
            tool: '99% IPA + lint-free wipes'
          },
          {
            title: 'Apply the new interface',
            detail: `Seat a fresh pad or film over the full contact area of the ${comp.name}, then refit the board or shield and tighten evenly.`,
            tool: 'Thermal pad + precision driver'
          }
        ]
      : isStylus
      ? [
          {
            title: 'Eject the stylus',
            detail: `Eject the ${comp.name} from its silo and inspect the tip and barrel for damage before ordering a replacement.`,
            tool: 'None'
          },
          {
            title: 'Release the silo hardware',
            detail: 'Open the device, remove the lower daughterboard, and unclip the stylus charging coil ribbon from the frame channel.',
            tool: 'Precision driver + ESD tweezers'
          },
          {
            title: 'Fit the replacement',
            detail: `Seat the new ${comp.name}, reconnect the inductive coil, and confirm charging and pairing in the stylus menu.`,
            tool: 'ESD tweezers'
          }
        ]
      : authoredSteps && authoredSteps.length
      ? authoredSteps
      : buildSteps(comp, comp.subsystem, master),
    safety: Array.from(new Set(safety)).slice(0, 5),
    consumables: meta.consumables,
    fastenerSummary: fastenerLines.length ? fastenerLines.join('\n') : undefined,
    thermalNote: `${master.thermalProfile.targetTempC}°C target · ${master.thermalProfile.maxSafeTempC}°C maximum · ${master.thermalProfile.maxPickDepthMm} mm max pick depth`,
    calibration: calibration
      ? {
          name: calibration.componentName,
          policy: calibration.oemPolicy.replace(/_/g, ' '),
          tool: calibration.factoryCodeOrTool,
          solution: calibration.stepByStepSolution
        }
      : undefined,
    estimatedMinutes: guide?.estimatedMinutes || meta.minutes,
    difficulty: guide?.difficulty || meta.difficulty,
    authoredGuide: guide ? { id: guide.id, title: guide.title } : undefined
  };
}

export function getDeviceRepairSummary(deviceId: string) {
  const profile = getMasterRepairProfile(deviceId);
  return {
    deviceName: profile.deviceName,
    modelCode: profile.modelCode,
    repairabilityScore: profile.repairabilityScore,
    teardownDifficulty: profile.teardownDifficulty,
    thermalProfile: profile.thermalProfile,
    guideCount: profile.guides.length,
    fastenerCount: profile.fasteners.length,
    calibrationCount: profile.calibrationTraps.length
  };
}
