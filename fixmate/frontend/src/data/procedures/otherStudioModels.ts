import type { ModelSubPart } from './types';

/**
 * Model-specific procedures for the remaining studio profiles. These follow
 * each device's actual construction and its authored master guide rather than
 * the old phone-shaped subsystem template.
 */

export const IPAD_PRO_13_M4_PROCEDURES: ModelSubPart[] = [
  {
    id: 'ipad-1.1-display',
    category: 1,
    categoryName: 'Display & Front Glass',
    title: '13.0" Ultra Retina XDR Tandem OLED Display Stack',
    componentIds: ['ipad-display'],
    subsystems: ['display'],
    nameTokens: ['display', 'oled', 'tandem', 'screen'],
    tools: ['Heat mat (70°C)', 'Dual suction handles', '0.25 mm plastic picks', '3IP Torx Plus driver', 'ESD tweezers'],
    fasteners: ['3× display flex cowling screws (3IP)'],
    safety: ['The 5.1 mm chassis bends under uneven prying — support it flat on the heated bed.', 'Never exceed 75°C or insert picks deeper than 1.8 mm.'],
    steps: [
      { title: 'Soften the perimeter seal', detail: 'Heat the full perimeter at 70°C for six minutes to soften the high-bond adhesive without stressing the tandem OLED.', tool: 'Heat mat (70°C)' },
      { title: 'Lift the panel', detail: 'Place dual suction handles at opposite corners, pull a 0.5 mm seam, and insert 0.25 mm picks no deeper than 1.8 mm.', tool: 'Dual suction + picks' },
      { title: 'Disconnect the display', detail: 'Open the panel 45° to the right, remove the 3IP cowling screws, and disconnect the battery isolation screw before the display flex.', tool: '3IP driver' },
      { title: 'Test before sealing', detail: 'Connect the new panel, test the full 13-inch touch grid and Apple Pencil hover, then fit the perimeter gasket and clamp.', tool: 'Apple Diagnostics' }
    ],
    minutes: 50,
    difficulty: 'DIFFICULT',
    guideId: 'ipad-pro-m4-tandem-oled-service'
  },
  {
    id: 'ipad-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '38.99 Wh (10,290 mAh) Dual Split Li-ion Battery Cells',
    componentIds: ['ipad-battery-split'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['Heat mat (70°C)', '3IP Torx Plus driver', 'Nylon spudger', 'Plastic pry cards', '90%+ isopropyl alcohol'],
    fasteners: ['Battery bracket screws (3IP)'],
    safety: ['Remove the display first; the split cells are bonded under the logic board shield.', 'Never pry a pouch cell — use the pull-tabs and IPA.'],
    steps: [
      { title: 'Remove the display', detail: 'Follow the Tandem OLED procedure to open the tablet and isolate the battery.', tool: 'Heat mat + suction' },
      { title: 'Disconnect and unscrew', detail: 'Lift the battery B2B connector and remove the 3IP bracket screws over both cells.', tool: '3IP driver' },
      { title: 'Release both cells', detail: 'Pull the stretch-release tabs on each half at 45°. Add IPA if a tab snaps; do not lever the cells.', tool: 'Pull-tabs + IPA' },
      { title: 'Fit and verify', detail: 'Seat the replacement split pack, reconnect, and confirm charging and battery health before resealing.', tool: 'Apple Diagnostics' }
    ],
    minutes: 60,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'ipad-3.1-logic',
    category: 3,
    categoryName: 'Logic Board & Thermal Core',
    title: 'Apple M4 SoC Logic Board & Copper Thermal Core',
    componentIds: ['ipad-m4-logic-board'],
    subsystems: ['motherboard'],
    nameTokens: ['logic', 'mainboard', 'motherboard', 'm4', 'board'],
    tools: ['3IP Torx Plus driver', 'T5 Torx driver', 'Nylon spudger', 'ESD tweezers', '99% isopropyl alcohol'],
    fasteners: ['Logic board screws (3IP/T5)', 'Display cowling screws (3IP)'],
    safety: ['Disconnect the battery before any board work.', 'The M4 and memory are soldered — board replacement is the service path.', 'Do not bend the copper thermal core.'],
    steps: [
      { title: 'Open and isolate power', detail: 'Remove the display and disconnect the battery B2B connector.', tool: '3IP driver' },
      { title: 'Disconnect peripherals', detail: 'Unclip the cameras, speakers, USB-C flex and display cables, then remove the board screws.', tool: 'Nylon spudger' },
      { title: 'Lift the board', detail: 'Lift the logic board with its copper core straight out of the chassis; do not flex the PCB.', tool: 'ESD tweezers' },
      { title: 'Transfer and test', detail: 'Move the thermal pads to the replacement board, reconnect, and run Apple Diagnostics before resealing.', tool: 'Apple Diagnostics' }
    ],
    minutes: 70,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'ipad-4.1-camera',
    category: 4,
    categoryName: 'Camera & Sensors',
    title: '12MP Wide Camera, LiDAR Scanner & True Tone Flash',
    componentIds: ['ipad-camera-lidar'],
    subsystems: ['camera', 'sensors'],
    nameTokens: ['camera', 'lidar', 'flash', 'lens'],
    tools: ['3IP Torx Plus driver', 'Nylon spudger', 'ESD tweezers', 'Lint-free swab'],
    fasteners: ['Camera bracket screws (3IP)'],
    safety: ['Disconnect the battery before unclipping the camera flex.', 'Do not touch the LiDAR window or lens surface.'],
    steps: [
      { title: 'Expose the camera module', detail: 'Remove the display and battery shield, then take out the 3IP camera bracket screws.', tool: '3IP driver' },
      { title: 'Disconnect and lift', detail: 'Unclip the camera/LiDAR flex and lift the module vertically out of its guide pins.', tool: 'Nylon spudger' },
      { title: 'Swap and calibrate', detail: 'Seat the replacement, reconnect, and verify wide camera, LiDAR depth and flash in Apple Diagnostics.', tool: 'Apple Diagnostics' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'ipad-5.1-thermal',
    category: 5,
    categoryName: 'Thermal & Cooling',
    title: 'Copper Thermal Core, Graphite Film & Phase-Change Pads',
    subsystems: ['motherboard'],
    nameTokens: ['thermal', 'copper', 'graphite', 'heat', 'pad'],
    tools: ['99% isopropyl alcohol', 'Lint-free wipes', 'ESD tweezers', 'Replacement phase-change pads'],
    safety: ['Do not crease the graphite film.', 'Keep thermal compound off connectors and the battery.'],
    steps: [
      { title: 'Expose the stack', detail: 'Remove the display and battery shield, then photograph the pad and film layout.', tool: '3IP driver' },
      { title: 'Peel and clean', detail: 'Lift the old graphite and pads flat, then clean the SoC shield and copper core with IPA.', tool: 'ESD tweezers + IPA' },
      { title: 'Re-pad', detail: 'Fit fresh phase-change pads and graphite film, then refit the board and shield evenly.', tool: 'Thermal pads' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'ipad-6.1-audio',
    category: 6,
    categoryName: 'I/O & Audio',
    title: 'Four-Speaker Acoustic System & USB-C 4 Port',
    componentIds: ['ipad-quad-speakers'],
    subsystems: ['speaker', 'charging'],
    nameTokens: ['speaker', 'audio', 'woofer', 'usb-c', 'port'],
    tools: ['3IP Torx Plus driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Speaker module screws (3IP)'],
    safety: ['Disconnect the battery before unclipping speaker or USB-C flexes.', 'Do not puncture the speaker cones.'],
    steps: [
      { title: 'Open the chassis', detail: 'Remove the display and battery shield to reach the four speaker modules and USB-C flex.', tool: '3IP driver' },
      { title: 'Swap the modules', detail: 'Unclip each speaker header, remove the 3IP screws, and lift the modules out.', tool: 'Nylon spudger' },
      { title: 'Test audio and port', detail: 'Refit, reconnect, and test all four channels plus USB-C charging and data.', tool: 'Apple Diagnostics' }
    ],
    minutes: 35,
    difficulty: 'MODERATE'
  },
  {
    id: 'ipad-7.1-enclosure',
    category: 7,
    categoryName: 'Enclosure & Frame',
    title: 'Recycled Aluminum Unibody Enclosure & Perimeter Gasket',
    componentIds: ['ipad-enclosure'],
    subsystems: ['frame'],
    nameTokens: ['enclosure', 'frame', 'chassis', 'aluminum', 'back'],
    tools: ['Heat mat (70°C)', 'Suction handles', '0.25 mm picks', '99% isopropyl alcohol', 'Clamping jig'],
    fasteners: ['Display perimeter adhesive only'],
    safety: ['The unibody is 5.1 mm thick — never apply concentrated prying force.', 'Remove all old adhesive before fitting a new gasket.'],
    steps: [
      { title: 'Remove the display', detail: 'Heat and lift the Tandem OLED panel to free the enclosure.', tool: 'Heat mat + suction' },
      { title: 'Transfer the hardware', detail: 'Move the logic board, battery, cameras and speakers to the replacement enclosure.', tool: '3IP driver' },
      { title: 'Clean and reseal', detail: 'Remove old adhesive with IPA, fit the perimeter gasket, seat the display, and clamp for 25 minutes.', tool: 'IPA + clamping jig' }
    ],
    minutes: 90,
    difficulty: 'DIFFICULT'
  }
];

export const STEAM_DECK_OLED_PROCEDURES: ModelSubPart[] = [
  {
    id: 'sd-1.1-oled',
    category: 1,
    categoryName: 'Display & Front Glass',
    title: '7.4" 90Hz HDR OLED 1280×800 Display Panel with Gorilla Glass',
    componentIds: ['sd-oled-screen'],
    subsystems: ['display'],
    nameTokens: ['oled', 'display', 'screen', 'panel'],
    tools: ['Heat mat (60°C)', 'Suction cup', 'Plastic opening picks', 'T6 Torx driver', 'Nylon spudger'],
    fasteners: ['Display bracket screws (T6)'],
    safety: ['Eject the microSD card before opening the shell.', 'The OLED panel is adhered to the front frame — heat evenly and never twist the panel.'],
    steps: [
      { title: 'Open the rear shell', detail: 'Power down into Battery Storage Mode, eject the microSD, remove the eight T6 screws, and unclip the back shell.', tool: 'T6 Torx + pick' },
      { title: 'Disconnect the battery', detail: 'Pry the battery connector toward the top of the device before touching the display.', tool: 'Nylon spudger' },
      { title: 'Separate the panel', detail: 'Heat the front perimeter to 60°C, lift with a suction cup, and slice the adhesive around the frame.', tool: 'Heat mat + picks' },
      { title: 'Fit and test', detail: 'Seat the new OLED, reconnect, and verify touch, 90Hz output and brightness before refitting the shell.', tool: 'SteamOS diagnostics' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'sd-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '50 Wh Lithium-Ion Battery Pack with Pull-Tab',
    componentIds: ['sd-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['T6 Torx driver', 'Nylon spudger', 'Plastic pry card'],
    fasteners: ['Battery retaining screws (T6)', 'Rear shell screws (T6)'],
    safety: ['Eject the microSD card and enter Battery Storage Mode before opening.', 'Do not puncture the 50 Wh pack; lift it by the pull-tab.'],
    steps: [
      { title: 'Open the shell', detail: 'Enter Battery Storage Mode, eject the microSD, remove the eight T6 screws, and unclip the back cover.', tool: 'T6 Torx' },
      { title: 'Disconnect the pack', detail: 'Pry the battery connector toward the top of the device with a spudger.', tool: 'Nylon spudger' },
      { title: 'Release and swap', detail: 'Remove the battery screws, lift the pack by its pull-tab, and seat the replacement with fresh adhesive.', tool: 'T6 Torx' },
      { title: 'Verify', detail: 'Reconnect, refit the shell, and confirm charge rate and battery health in SteamOS.', tool: 'SteamOS' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'sd-3.1-mainboard',
    category: 3,
    categoryName: 'Mainboard, SSD & Cooling',
    title: 'AMD "Sephiroth" APU Motherboard, M.2 2230 SSD & Centrifugal Fan',
    componentIds: ['sd-motherboard-fan'],
    subsystems: ['motherboard'],
    nameTokens: ['motherboard', 'mainboard', 'apu', 'ssd', 'fan', 'board'],
    tools: ['T6 Torx driver', 'Phillips #00 driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Mainboard screws (T6)', 'SSD screw (Phillips #00)', 'Fan screws (T6)'],
    safety: ['Enter Battery Storage Mode and eject the microSD first.', 'Disconnect the battery before removing the board.', 'Do not bend the heatpipe or fan blades.'],
    steps: [
      { title: 'Open and isolate power', detail: 'Remove the back shell and disconnect the battery connector.', tool: 'T6 Torx' },
      { title: 'Remove the EMI shield', detail: 'Take out the shield screws and lift the magnesium EMI plate to expose the board, SSD and fan.', tool: 'T6 Torx' },
      { title: 'Swap the module', detail: 'Disconnect the fan and battery, remove the board screws, and lift the APU board out. Transfer the SSD and heatpipe.', tool: 'T6 Torx' },
      { title: 'Test', detail: 'Refit, reconnect, and boot SteamOS to verify the APU, SSD, fan curve and Wi-Fi.', tool: 'SteamOS' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'sd-4.1-thumbsticks',
    category: 4,
    categoryName: 'Controls & Sensors',
    title: 'Modular Left & Right Analog Thumbstick Daughterboards with Capacitive Touch',
    componentIds: ['sd-thumbsticks'],
    subsystems: ['sensors'],
    nameTokens: ['thumbstick', 'joystick', 'analog', 'stick'],
    tools: ['T6 Torx driver', 'Plastic opening pick', 'Nylon spudger'],
    fasteners: ['3× thumbstick bracket screws (T6) per module'],
    safety: ['Eject the microSD card before opening the shell.', 'Do not crease the capacitive touch ribbon.'],
    steps: [
      { title: 'Open the shell', detail: 'Enter Battery Storage Mode, eject the microSD, remove the eight T6 screws, and unclip the back cover.', tool: 'T6 Torx' },
      { title: 'Disconnect the battery', detail: 'Pry the battery connector toward the top of the device.', tool: 'Nylon spudger' },
      { title: 'Swap the daughterboard', detail: 'Remove the three T6 screws per bracket, unclip the capacitive ribbon, and fit the replacement module.', tool: 'T6 Torx' },
      { title: 'Calibrate', detail: 'Boot SteamOS → Settings → Controller → Calibration and run the stick calibration for both sides.', tool: 'SteamOS calibration' }
    ],
    minutes: 20,
    difficulty: 'MODERATE',
    guideId: 'steam-deck-oled-thumbstick-replacement'
  },
  {
    id: 'sd-5.1-shield',
    category: 5,
    categoryName: 'Thermal & Shielding',
    title: 'Stamped Magnesium-Aluminum Thermal EMI Heat Shield',
    componentIds: ['sd-emi-shield'],
    subsystems: ['motherboard'],
    nameTokens: ['shield', 'emi', 'thermal', 'heat'],
    tools: ['T6 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['EMI shield screws (T6)'],
    safety: ['Disconnect the battery before lifting the shield.', 'Do not crease the shield or tear the thermal pads underneath.'],
    steps: [
      { title: 'Open and isolate power', detail: 'Remove the back shell and disconnect the battery.', tool: 'T6 Torx' },
      { title: 'Lift the shield', detail: 'Remove the T6 shield screws and lift the magnesium plate straight up to avoid bending it.', tool: 'T6 Torx' },
      { title: 'Refit with fresh pads', detail: 'Replace any torn thermal pads and refit the shield evenly.', tool: 'Thermal pads' }
    ],
    minutes: 15,
    difficulty: 'EASY'
  },
  {
    id: 'sd-6.1-audio',
    category: 6,
    categoryName: 'I/O & Audio',
    title: 'Stereo Speakers, 3.5 mm Headphone Jack & USB-C Port',
    subsystems: ['speaker', 'charging'],
    nameTokens: ['speaker', 'audio', 'headphone', 'usb-c', 'port'],
    tools: ['T6 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Speaker screws (T6)'],
    safety: ['Disconnect the battery before unclipping audio or USB-C flexes.', 'Do not puncture the speaker cones.'],
    steps: [
      { title: 'Open the shell', detail: 'Remove the back cover and disconnect the battery.', tool: 'T6 Torx' },
      { title: 'Swap the modules', detail: 'Unclip the speaker and USB-C flexes, remove the T6 screws, and lift the modules.', tool: 'Nylon spudger' },
      { title: 'Test', detail: 'Verify both channels, headphone detection and USB-C charging/data in SteamOS.', tool: 'SteamOS' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'sd-7.1-shell',
    category: 7,
    categoryName: 'Shell & Frame',
    title: 'Rear Shell & Magnesium-Reinforced Front Frame with Grips',
    componentIds: ['sd-front-chassis', 'sd-back-shell'],
    subsystems: ['frame'],
    nameTokens: ['shell', 'frame', 'chassis', 'grip', 'back cover'],
    tools: ['T6 Torx driver', 'Plastic opening pick', 'Nylon spudger'],
    fasteners: ['8× rear shell T6 screws (4 long, 4 short)'],
    safety: ['Eject the microSD card before removing the shell — it will snap otherwise.', 'Do not over-tighten the long screws into the metal bosses.'],
    steps: [
      { title: 'Eject the microSD', detail: 'Power down into Battery Storage Mode and remove the microSD card.', tool: 'None' },
      { title: 'Remove the screws', detail: 'Take out the four long outer and four short inner T6 screws.', tool: 'T6 Torx' },
      { title: 'Unclip the shell', detail: 'Work a plastic pick around the seam and lift the rear shell away from the front frame.', tool: 'Plastic pick' },
      { title: 'Swap and refit', detail: 'Transfer the buttons, triggers and daughterboards, then refit the shell and screws finger-tight.', tool: 'T6 Torx' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  }
];

export const PS5_SLIM_PROCEDURES: ModelSubPart[] = [
  {
    id: 'ps5-2.1-psu',
    category: 2,
    categoryName: 'Power Supply',
    title: 'Internal 372 W Custom Switch-Mode Power Supply Unit (PSU)',
    componentIds: ['ps5-power-supply'],
    subsystems: ['battery'],
    nameTokens: ['power supply', 'psu', 'power'],
    tools: ['Phillips #00 driver', 'T8 Security Torx driver', 'Nylon spudger'],
    fasteners: ['PSU retaining screws (Phillips #00)', 'PSU AC connector screws'],
    safety: ['Unplug AC and wait ten minutes for the 372 W PSU capacitors to discharge.', 'Never touch the PSU board with the covers off and AC connected.', 'Lift the PSU by its metal bracket only.'],
    steps: [
      { title: 'Remove the side panels', detail: 'Pull the rear corners of the white covers and slide them toward the front.', tool: 'Hands' },
      { title: 'Disconnect AC and remove screws', detail: 'Unplug the AC inlet harness and remove the PSU bracket screws.', tool: 'Phillips #00' },
      { title: 'Lift the PSU', detail: 'Slide the PSU out of its bay and transfer the AC socket and gasket to the replacement.', tool: 'Nylon spudger' },
      { title: 'Verify', detail: 'Reconnect, refit the panels, and confirm standby and boot power before closing.', tool: 'Diagnostic suite' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'ps5-3.1-apu',
    category: 3,
    categoryName: 'APU Mainboard',
    title: 'AMD 6 nm Oberon Plus APU Mainboard with Liquid Metal TIM & Copper Heatsink',
    componentIds: ['ps5-apu-motherboard'],
    subsystems: ['motherboard'],
    nameTokens: ['apu', 'mainboard', 'motherboard', 'board'],
    tools: ['T8 Security Torx driver', 'Phillips #00 driver', 'Nylon spudger', '99% isopropyl alcohol', 'Liquid metal applicator'],
    fasteners: ['APU heatsink clamp screws (T8)', 'Mainboard screws (Phillips #00)'],
    safety: ['Never tilt the console with the heatsink removed — liquid metal is electrically conductive.', 'Do not touch the APU die or spill liquid metal on the board.', 'Discharge the PSU before opening.'],
    steps: [
      { title: 'Open the console', detail: 'Remove the side panels and the fan cowling to expose the APU heatsink.', tool: 'T8 Security' },
      { title: 'Remove the heatsink', detail: 'Loosen the heatsink clamp screws in the marked order and lift the copper heatsink straight up.', tool: 'T8 Security' },
      { title: 'Lift the board', detail: 'Disconnect the PSU, fan, Wi-Fi and I/O harnesses, then remove the mainboard screws and lift the board.', tool: 'Phillips #00' },
      { title: 'Transfer liquid metal', detail: 'Clean the APU and cold plate with IPA, apply a fresh liquid-metal bead, and clamp the heatsink evenly.', tool: 'Liquid metal applicator' }
    ],
    minutes: 60,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'ps5-4.1-bluray',
    category: 4,
    categoryName: 'Optical Drive',
    title: 'Tool-Free Detachable Ultra HD Blu-ray Optical Disc Drive Module',
    componentIds: ['ps5-bluray-drive'],
    subsystems: ['motherboard'],
    nameTokens: ['blu-ray', 'disc', 'optical', 'drive'],
    tools: ['Phillips #00 driver', 'Nylon spudger'],
    fasteners: ['Disc drive retaining screw (Phillips #00)'],
    safety: ['Disconnect AC and the PSU before removing the drive.', 'Do not touch the optical pickup lens.'],
    steps: [
      { title: 'Remove the side panel', detail: 'Slide off the right side cover to expose the disc drive bay.', tool: 'Hands' },
      { title: 'Unplug the drive', detail: 'Remove the retaining screw and lift the drive from its corner to unplug the proprietary header.', tool: 'Phillips #00' },
      { title: 'Pair the replacement', detail: 'Fit the new drive, power on with an internet connection, and complete the PSN disc-drive registration prompt.', tool: 'PSN pairing' }
    ],
    minutes: 10,
    difficulty: 'EASY',
    calibration: {
      name: 'Detachable Blu-ray drive',
      policy: 'CRYPTOGRAPHIC PAIRING',
      tool: 'PlayStation Network disc-drive registration',
      solution: ['Insert the drive into its connector.', 'Connect the console to the internet.', 'Complete the on-screen “Registering Disc Drive” handshake.']
    }
  },
  {
    id: 'ps5-5.1-fan',
    category: 5,
    categoryName: 'Cooling & Heatsink',
    title: '120 mm Centrifugal Cooling Fan & Honeycomb Grille',
    componentIds: ['ps5-fan-assembly'],
    subsystems: ['motherboard'],
    nameTokens: ['fan', 'cooling', 'heatsink', 'grille'],
    tools: ['T8 Security Torx driver', 'Phillips #00 driver', 'Nylon spudger', 'Compressed air / vacuum'],
    fasteners: ['4× fan cowling security Torx screws (T8)'],
    safety: ['Disconnect AC and wait ten minutes for the PSU to discharge.', 'Hold the fan blades while cleaning so they do not overspeed.'],
    steps: [
      { title: 'Open the side panels', detail: 'Remove the white covers and set the console on its side.', tool: 'Hands' },
      { title: 'Remove the fan cowling', detail: 'Take out the four long T8 security screws around the fan grille.', tool: 'T8 Security' },
      { title: 'Swap and clean', detail: 'Unplug the fan header, lift the fan, and vacuum the dust catch holes before fitting the replacement.', tool: 'Vacuum + spudger' },
      { title: 'Test', detail: 'Reconnect, refit the covers, and run a fan spin test at full load.', tool: 'Diagnostic suite' }
    ],
    minutes: 25,
    difficulty: 'MODERATE',
    guideId: 'ps5-slim-fan-disc-drive-service'
  },
  {
    id: 'ps5-6.1-io',
    category: 6,
    categoryName: 'Front I/O',
    title: 'Front USB-C / USB-A Port Board & Power Button Flex',
    subsystems: ['charging'],
    nameTokens: ['usb', 'port', 'power button', 'front io'],
    tools: ['T8 Security Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Front I/O board screws (T8)'],
    safety: ['Disconnect AC before removing the front I/O board.', 'Do not pull the button flex by its cable.'],
    steps: [
      { title: 'Open the console', detail: 'Remove the side panels and front fascia to expose the I/O board.', tool: 'T8 Security' },
      { title: 'Swap the board', detail: 'Unclip the I/O and power-button flexes, remove the T8 screws, and lift the board.', tool: 'Nylon spudger' },
      { title: 'Test', detail: 'Verify both front USB ports, the power button and the eject button.', tool: 'Diagnostic suite' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'ps5-7.1-chassis',
    category: 7,
    categoryName: 'Chassis & Panels',
    title: 'Curved Matte White Side Panels & Black Central Spine Chassis',
    componentIds: ['ps5-central-chassis', 'ps5-left-panels', 'ps5-right-panels'],
    subsystems: ['frame'],
    nameTokens: ['panel', 'chassis', 'cover', 'shell', 'spine'],
    tools: ['None (tool-free panels)', 'T8 Security Torx driver'],
    fasteners: ['Central chassis screws (T8)'],
    safety: ['Disconnect AC before removing the central chassis.', 'Do not force the plastic clips; they release with a firm upward pull.'],
    steps: [
      { title: 'Remove the panels', detail: 'Grip the rear corner of each white cover and slide it toward the front to release the clips.', tool: 'Hands' },
      { title: 'Swap the panels', detail: 'Align the replacement panel rails and slide it rearward until the clips engage.', tool: 'Hands' },
      { title: 'Service the spine', detail: 'Remove the T8 screws and transfer the fan, PSU and board mounts to the replacement central chassis.', tool: 'T8 Security' }
    ],
    minutes: 15,
    difficulty: 'EASY'
  }
];

export const WATCH_ULTRA_2_PROCEDURES: ModelSubPart[] = [
  {
    id: 'awu2-1.1-display',
    category: 1,
    categoryName: 'Display & Sapphire',
    title: '49 mm Flat Sapphire Crystal & 3000-nit LTPO OLED Display',
    componentIds: ['awu2-display'],
    subsystems: ['display'],
    nameTokens: ['display', 'sapphire', 'oled', 'crystal'],
    tools: ['Precision heat mat (70°C)', 'P2 Pentalobe driver', '3IP Torx Plus driver', '0.15 mm micro-picks', 'ESD tweezers'],
    fasteners: ['4× rear case P2 screws', 'Battery bracket 3IP screw'],
    safety: ['Pick depth must stay at or below 1.0 mm — the display flex sits directly under the sapphire edge.', 'Do not exceed 75°C.'],
    steps: [
      { title: 'Remove the ceramic back', detail: 'Take out the four P2 screws from the ceramic rear case and lift it away.', tool: 'P2 driver' },
      { title: 'Soften the display adhesive', detail: 'Heat the face at 70°C for three minutes, then insert a 0.15 mm micro-pick no deeper than 1.0 mm.', tool: 'Heat mat + micro-pick' },
      { title: 'Disconnect the display', detail: 'Remove the 3IP battery bracket screw and disconnect the display and battery flexes.', tool: '3IP driver' },
      { title: 'Fit and pressure-test', detail: 'Seat the new sapphire display with a fresh O-ring, then run the pressure-seal and depth-sensor diagnostics.', tool: 'Apple Diagnostics' }
    ],
    minutes: 35,
    difficulty: 'DIFFICULT',
    guideId: 'watch-ultra-2-battery-display-service'
  },
  {
    id: 'awu2-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '564 mAh (2.18 Wh) Li-ion Battery with Laser-Welded Stainless Jacket',
    componentIds: ['awu2-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['P2 Pentalobe driver', '3IP Torx Plus driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['4× rear case P2 screws', 'Battery bracket 3IP screw'],
    safety: ['Do not puncture the high-density 564 mAh pack.', 'Disconnect the battery before lifting the display flex.'],
    steps: [
      { title: 'Open the rear case', detail: 'Remove the four P2 screws and lift the ceramic back away from the titanium case.', tool: 'P2 driver' },
      { title: 'Disconnect the battery', detail: 'Remove the 3IP bracket screw and unclip the battery B2B connector.', tool: '3IP driver' },
      { title: 'Swap the cell', detail: 'Lift the battery by its edge, fit the replacement, and reconnect the B2B last.', tool: 'ESD tweezers' },
      { title: 'Verify', detail: 'Check charging, battery health and the pressure seal before refitting the ceramic back.', tool: 'Apple Diagnostics' }
    ],
    minutes: 25,
    difficulty: 'MODERATE',
    guideId: 'watch-ultra-2-battery-display-service'
  },
  {
    id: 'awu2-3.1-sip',
    category: 3,
    categoryName: 'S9 SiP & Mainboard',
    title: 'Apple S9 SiP Encapsulated Multi-Chip Module',
    componentIds: ['awu2-s9-sip'],
    subsystems: ['motherboard'],
    nameTokens: ['sip', 's9', 'mainboard', 'logic', 'board'],
    tools: ['P2 Pentalobe driver', '3IP Torx Plus driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Mainboard screws (3IP)', 'Rear case P2 screws'],
    safety: ['Disconnect the battery before touching the SiP.', 'The SiP is encapsulated — replace the board assembly, not the chip.'],
    steps: [
      { title: 'Open the watch', detail: 'Remove the ceramic back and disconnect the battery.', tool: 'P2 + 3IP' },
      { title: 'Disconnect the flexes', detail: 'Unclip the display, taptic, sensor and antenna flexes from the SiP board.', tool: 'Nylon spudger' },
      { title: 'Swap the board', detail: 'Remove the 3IP screws and lift the SiP assembly, transferring the gaskets and shields.', tool: 'ESD tweezers' },
      { title: 'Test', detail: 'Verify boot, cellular, Wi-Fi, heart rate and depth sensing before resealing.', tool: 'Apple Diagnostics' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'awu2-4.1-sensors',
    category: 4,
    categoryName: 'Sensors & Ceramic Back',
    title: 'Zirconia Ceramic Rear Case, Heart-Rate & Depth Sensor Matrix',
    componentIds: ['awu2-ceramic-back'],
    subsystems: ['sensors'],
    nameTokens: ['ceramic', 'sensor', 'heart', 'depth', 'back'],
    tools: ['P2 Pentalobe driver', 'Nylon spudger', 'ESD tweezers', 'Lint-free swab'],
    fasteners: ['4× rear case P2 screws'],
    safety: ['Do not scratch the ceramic back or the optical sensor windows.', 'Keep the O-ring free of dust and adhesive.'],
    steps: [
      { title: 'Remove the ceramic back', detail: 'Take out the four P2 screws and lift the back case away from the titanium body.', tool: 'P2 driver' },
      { title: 'Disconnect the sensor flex', detail: 'Unclip the heart-rate/depth sensor flex and lift the ceramic back assembly.', tool: 'Nylon spudger' },
      { title: 'Fit and seal', detail: 'Seat the replacement with a new O-ring, refit the P2 screws, and run the pressure and optical sensor tests.', tool: 'Apple Diagnostics' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'awu2-6.1-taptic',
    category: 6,
    categoryName: 'Haptics & Audio',
    title: 'High-Mass Linear Resonant Taptic Engine, Speaker & Microphone',
    componentIds: ['awu2-taptic-engine'],
    subsystems: ['speaker'],
    nameTokens: ['taptic', 'haptic', 'speaker', 'microphone'],
    tools: ['3IP Torx Plus driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Taptic bracket screws (3IP)'],
    safety: ['Disconnect the battery before unclipping the taptic flex.', 'Do not pry the speaker mesh.'],
    steps: [
      { title: 'Open and isolate power', detail: 'Remove the ceramic back and disconnect the battery.', tool: 'P2 + 3IP' },
      { title: 'Swap the taptic engine', detail: 'Remove the 3IP bracket screws, unclip the taptic flex, and lift the actuator.', tool: '3IP driver' },
      { title: 'Test', detail: 'Run a haptic sweep and verify the speaker and microphone before resealing.', tool: 'Apple Diagnostics' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'awu2-7.1-case',
    category: 7,
    categoryName: 'Case & Gaskets',
    title: 'Grade 5 Aerospace Titanium Unibody & Crystal Lip',
    componentIds: ['awu2-titanium-case'],
    subsystems: ['frame'],
    nameTokens: ['case', 'titanium', 'frame', 'enclosure'],
    tools: ['P2 Pentalobe driver', '99% isopropyl alcohol', 'Lint-free wipes', 'New case O-ring'],
    fasteners: ['4× rear case P2 screws'],
    safety: ['Do not deform the titanium case lip or the sapphire will not seal.', 'Always fit a new O-ring after opening the watch.'],
    steps: [
      { title: 'Strip the case', detail: 'Remove the rear case, display, battery and board from the titanium body.', tool: 'P2 + 3IP' },
      { title: 'Clean the seal channel', detail: 'Remove all old O-ring residue with IPA and inspect the crystal lip for nicks.', tool: 'IPA + wipes' },
      { title: 'Transfer and seal', detail: 'Move the hardware to the replacement case, fit a new O-ring, and pressure-test the assembly.', tool: 'Apple Diagnostics' }
    ],
    minutes: 60,
    difficulty: 'DIFFICULT'
  }
];

export const AIRPODS_PRO_2_PROCEDURES: ModelSubPart[] = [
  {
    id: 'app2-2.1-case-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '523 mAh (1.98 Wh) Charging Case Pouch Cell',
    componentIds: ['app2-case-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['Heat mat (70°C)', 'Thin opening picks', 'Nylon spudger', 'ESD tweezers', 'Adhesive remover'],
    fasteners: ['None — the case is glued'],
    safety: ['The case is sealed with structural adhesive; opening it is destructive and breaks the IPX4 seal.', 'Never puncture the pouch cell — the case battery is the highest-risk part in the product.', 'Replacement cases are the only non-destructive service path.'],
    steps: [
      { title: 'Assess before opening', detail: 'Confirm the case is the fault. Apple does not offer a case-battery service; a replacement case is the safe repair.', tool: 'Diagnostic suite' },
      { title: 'Soften the seam', detail: 'If opening is required, warm the lower seam to 70°C and work a thin pick around the polycarbonate shell.', tool: 'Heat mat + picks' },
      { title: 'Disconnect and extract', detail: 'Lift the USB-C board, unclip the battery, and free the pouch with adhesive remover — never with metal.', tool: 'Nylon spudger' },
      { title: 'Reseal', detail: 'Fit the replacement cell, reconnect, and bond the case with a new gasket; pressure and charging tests are mandatory.', tool: 'Adhesive + clamp' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'app2-3.1-earbuds',
    category: 3,
    categoryName: 'Earbuds & H2 SiP',
    title: 'Left & Right AirPods Pro Earbuds with H2 Silicon & Custom Drivers',
    componentIds: ['app2-earbuds-pair'],
    subsystems: ['motherboard', 'speaker'],
    nameTokens: ['earbud', 'h2', 'driver', 'airpod'],
    tools: ['Heat mat (70°C)', 'Micro picks', 'ESD tweezers', 'Adhesive remover'],
    fasteners: ['None — ultrasonically welded'],
    safety: ['Earbuds are ultrasonically welded and not designed to be opened; battery or driver service destroys the shell.', 'Do not heat above 70°C — the driver diaphragm deforms.'],
    steps: [
      { title: 'Confirm the failed bud', detail: 'Run the Apple audio test and check charging contacts before condemning the earbud.', tool: 'Apple diagnostic' },
      { title: 'Open the shell', detail: 'Warm the stem seam and split the ultrasonic weld with micro picks; expect to replace the shell.', tool: 'Heat mat + micro picks' },
      { title: 'Swap the assembly', detail: 'Disconnect the battery and driver flex, then transfer the H2 board or fit a matched replacement bud.', tool: 'ESD tweezers' },
      { title: 'Reseal and pair', detail: 'Bond the shell, charge both buds, and re-pair them to the case with the case button.', tool: 'Pairing button' }
    ],
    minutes: 60,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'app2-4.1-acoustic',
    category: 4,
    categoryName: 'Acoustics & Sensors',
    title: 'Custom Drivers, Microphones & IR Skin-Detect Sensors',
    subsystems: ['speaker', 'sensors'],
    nameTokens: ['driver', 'microphone', 'sensor', 'acoustic', 'earbud'],
    tools: ['Micro picks', 'ESD tweezers', 'Lint-free swabs'],
    fasteners: ['None — welded / glued'],
    safety: ['Do not touch the driver diaphragm or microphone mesh.', 'The earbud shell must be replaced if the acoustic seal is damaged.'],
    steps: [
      { title: 'Open the earbud', detail: 'Split the stem and shell as in the earbud procedure; the driver and mics are inside the head.', tool: 'Micro picks' },
      { title: 'Free the acoustic module', detail: 'Disconnect the driver flex and lift the driver/baffle without creasing the diaphragm.', tool: 'ESD tweezers' },
      { title: 'Fit and verify', detail: 'Seat the replacement driver, reseal the shell, and run the audio and ANC test.', tool: 'Apple diagnostic' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'app2-6.1-usbc',
    category: 6,
    categoryName: 'I/O & Charging',
    title: 'USB-C Interface Port, MagSafe Coil & U1 Precision Finding PCB',
    componentIds: ['app2-usbc-board'],
    subsystems: ['charging'],
    nameTokens: ['usb-c', 'port', 'magsafe', 'u1', 'charging'],
    tools: ['Heat mat (70°C)', 'Thin picks', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['None — glued'],
    safety: ['The USB-C board is bonded into the case; opening the case breaks the seal.', 'Do not lever the port with metal.'],
    steps: [
      { title: 'Open the case', detail: 'Warm the lower seam and separate the polycarbonate shell to expose the USB-C board.', tool: 'Heat mat + picks' },
      { title: 'Disconnect the board', detail: 'Unclip the battery and coil flexes, then lift the USB-C/U1 board.', tool: 'Nylon spudger' },
      { title: 'Swap and test', detail: 'Fit the replacement board, reseal the case, and verify wired charging, MagSafe and Find My precision finding.', tool: 'Diagnostic suite' }
    ],
    minutes: 40,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'app2-7.1-case',
    category: 7,
    categoryName: 'Case & Hinge',
    title: 'High-Gloss Polycarbonate Case Body, Magnetic Lid & Spring Hinge',
    componentIds: ['app2-case-body', 'app2-case-lid'],
    subsystems: ['frame'],
    nameTokens: ['case', 'lid', 'hinge', 'body', 'shell'],
    tools: ['Heat mat (70°C)', 'Thin picks', 'ESD tweezers', 'Replacement hinge pin'],
    fasteners: ['Spring hinge pin (press-fit)'],
    safety: ['The hinge spring is under tension — contain it when separating the lid.', 'Heat above 70°C warps the polycarbonate.'],
    steps: [
      { title: 'Free the hinge', detail: 'Open the lid and drive out the press-fit hinge pin while containing the spring.', tool: 'Pin punch + tweezers' },
      { title: 'Separate the lid', detail: 'Warm the lid seam and work a thin pick around the perimeter.', tool: 'Heat mat + picks' },
      { title: 'Transfer and refit', detail: 'Move the magnet array and hinge spring to the replacement lid, then press in a new pin.', tool: 'ESD tweezers' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  }
];

export const SONY_XM5_PROCEDURES: ModelSubPart[] = [
  {
    id: 'xm5-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '1,200 mAh (3.8 V, 4.56 Wh) Li-ion Cell in the Right Earcup',
    componentIds: ['xm5-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['Phillips #00 driver', 'Nylon spudger', 'ESD tweezers', 'Replacement battery adhesive'],
    fasteners: ['Right earcup screws (Phillips #00)'],
    safety: ['Power off and disconnect the battery before removing the driver board.', 'Do not puncture the pouch cell.'],
    steps: [
      { title: 'Remove the ear pad', detail: 'Pull the right ear cushion off its clips to expose the driver and battery cavity.', tool: 'Hands' },
      { title: 'Open the cup', detail: 'Remove the Phillips #00 screws around the baffle and lift the driver plate.', tool: 'PH00' },
      { title: 'Swap the cell', detail: 'Disconnect the battery lead, lift the cell, and fit the replacement with fresh adhesive.', tool: 'Nylon spudger' },
      { title: 'Verify', detail: 'Reconnect, refit the baffle and pad, and confirm charging and battery percentage in the Sony Headphones app.', tool: 'Sony Headphones app' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'xm5-3.1-anc',
    category: 3,
    categoryName: 'ANC Mainboard',
    title: 'Integrated Processor V1 + HD Noise Cancelling Processor QN1 Mainboard',
    componentIds: ['xm5-anc-pcb'],
    subsystems: ['motherboard'],
    nameTokens: ['anc', 'mainboard', 'pcb', 'processor', 'board'],
    tools: ['Phillips #00 driver', 'Nylon spudger', 'ESD tweezers', 'Soldering iron (only for board-level work)'],
    fasteners: ['Mainboard screws (Phillips #00)'],
    safety: ['Disconnect the battery before touching the board.', 'Do not flex the board or pull the driver wires.'],
    steps: [
      { title: 'Open the right cup', detail: 'Remove the ear pad and baffle screws to expose the ANC board.', tool: 'PH00' },
      { title: 'Disconnect the board', detail: 'Unclip the battery, driver and microphone flexes; note the antenna routing.', tool: 'Nylon spudger' },
      { title: 'Swap and test', detail: 'Fit the replacement board, reconnect, and verify ANC, transparency and both microphones.', tool: 'Sony Headphones app' }
    ],
    minutes: 40,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'xm5-4.1-driver',
    category: 4,
    categoryName: 'Drivers & Acoustics',
    title: '30 mm Carbon Fiber Composite Dome Drivers & Acoustic Baffle',
    componentIds: ['xm5-driver-baffle'],
    subsystems: ['speaker'],
    nameTokens: ['driver', 'baffle', 'speaker', 'acoustic'],
    tools: ['Phillips #00 driver', 'Nylon spudger', 'ESD tweezers', 'Lint-free swab'],
    fasteners: ['Driver baffle screws (Phillips #00)'],
    safety: ['Do not touch or crease the carbon fiber dome.', 'Keep the acoustic mesh clean and undamaged.'],
    steps: [
      { title: 'Remove the ear pad', detail: 'Pull the cushion off the clips and remove the baffle screws.', tool: 'PH00' },
      { title: 'Free the driver', detail: 'Desolder or unclip the driver lead and lift the driver/baffle assembly.', tool: 'Soldering iron / spudger' },
      { title: 'Fit and test', detail: 'Seat the replacement driver, reconnect, and run a channel sweep and ANC test.', tool: 'Sony Headphones app' }
    ],
    minutes: 35,
    difficulty: 'MODERATE'
  },
  {
    id: 'xm5-6.1-mics',
    category: 6,
    categoryName: 'Mics, Buttons & I/O',
    title: 'Beamforming Microphone Array, USB-C Port & Control Buttons',
    subsystems: ['charging', 'sensors'],
    nameTokens: ['microphone', 'usb-c', 'button', 'port', 'mic'],
    tools: ['Phillips #00 driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Board screws (Phillips #00)'],
    safety: ['Disconnect the battery before unclipping the mic or USB-C flex.', 'Do not puncture the microphone mesh.'],
    steps: [
      { title: 'Open the cup', detail: 'Remove the ear pad and baffle to expose the mic and USB-C board.', tool: 'PH00' },
      { title: 'Swap the flex', detail: 'Unclip the microphone and USB-C flexes and lift the board.', tool: 'Nylon spudger' },
      { title: 'Test', detail: 'Verify USB-C charging, all controls and the beamforming mic array.', tool: 'Sony Headphones app' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'xm5-7.1-frame',
    category: 7,
    categoryName: 'Headband & Earcups',
    title: 'Stepless Steel Slider Headband, Yokes & Memory Foam Ear Cushions',
    componentIds: ['xm5-headband-frame', 'xm5-ear-cushions'],
    subsystems: ['frame'],
    nameTokens: ['headband', 'earcup', 'yoke', 'cushion', 'frame'],
    tools: ['Phillips #00 driver', 'Plastic pry tool', 'ESD tweezers'],
    fasteners: ['Yoke/hinge screws (Phillips #00)'],
    safety: ['Do not stretch the headband beyond its stop.', 'Do not tear the ear cushion clips.'],
    steps: [
      { title: 'Remove the cushions', detail: 'Pull each ear pad away from its clips; no tools are needed.', tool: 'Hands' },
      { title: 'Separate the yokes', detail: 'Remove the hinge screws and slide the earcup off the steel slider.', tool: 'PH00' },
      { title: 'Transfer and refit', detail: 'Move the drivers and boards to the replacement frame or fit new cushions, then check the fit and seal.', tool: 'ESD tweezers' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  }
];

export const GOPRO_HERO12_PROCEDURES: ModelSubPart[] = [
  {
    id: 'gopro-1.1-screen',
    category: 1,
    categoryName: 'Display & Glass',
    title: '2.27" High-Brightness Rear Touchscreen LCD Assembly',
    componentIds: ['gopro-touch-screen'],
    subsystems: ['display'],
    nameTokens: ['screen', 'touchscreen', 'lcd', 'display'],
    tools: ['Heat mat (60°C)', 'Thin plastic picks', 'T4 Torx driver', 'Nylon spudger'],
    fasteners: ['Rear screen bracket screws (T4)'],
    safety: ['The screen is bonded with a water-resistant gasket — heat evenly and do not crack the glass.', 'Disconnect the battery before prying the panel.'],
    steps: [
      { title: 'Open the housing', detail: 'Remove the battery and the six T4 screws around the rear housing.', tool: 'T4 Torx' },
      { title: 'Soften the screen adhesive', detail: 'Warm the rear glass to 60°C and work a thin pick around the panel.', tool: 'Heat mat + picks' },
      { title: 'Disconnect and swap', detail: 'Unclip the LCD flex, lift the panel, and fit the replacement with a new gasket.', tool: 'Nylon spudger' },
      { title: 'Test', detail: 'Verify touch, brightness and waterproof door seals before closing.', tool: 'Diagnostic suite' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'gopro-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '1,720 mAh Enduro Cold-Weather Removable Battery',
    componentIds: ['gopro-enduro-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'enduro', 'door', 'power'],
    tools: ['None (tool-free battery)', 'T4 Torx driver for the door'],
    fasteners: ['Battery door hinge pin'],
    safety: ['Use only genuine Enduro batteries; swollen cells must be replaced.', 'Keep the door gasket clean to preserve the 10 m water rating.'],
    steps: [
      { title: 'Open the battery door', detail: 'Slide the side latch and swing the sealed door open.', tool: 'Hands' },
      { title: 'Swap the pack', detail: 'Pull the Enduro battery tab and seat the replacement until it clicks.', tool: 'Hands' },
      { title: 'Service the door', detail: 'If the latch or gasket failed, drive out the hinge pin and transfer the door to the replacement housing.', tool: 'T4 Torx' }
    ],
    minutes: 5,
    difficulty: 'EASY'
  },
  {
    id: 'gopro-3.1-gp2',
    category: 3,
    categoryName: 'GP2 Mainboard',
    title: 'GoPro GP2 Processor Logic Board & 1/1.9" 27MP CMOS Sensor',
    componentIds: ['gopro-gp2-motherboard'],
    subsystems: ['motherboard'],
    nameTokens: ['gp2', 'mainboard', 'logic', 'board', 'cmos'],
    tools: ['T4 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Mainboard screws (T4)'],
    safety: ['Disconnect the battery before touching the board.', 'Do not touch the CMOS sensor or lens assembly.'],
    steps: [
      { title: 'Open the housing', detail: 'Remove the battery, rear screen and six T4 screws to separate the housing halves.', tool: 'T4 Torx' },
      { title: 'Disconnect the board', detail: 'Unclip the screen, lens, microphone and button flexes.', tool: 'Nylon spudger' },
      { title: 'Swap and test', detail: 'Lift the GP2 board, fit the replacement, and verify recording, stabilization and Wi-Fi.', tool: 'GoPro firmware test' }
    ],
    minutes: 40,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'gopro-4.1-lens',
    category: 4,
    categoryName: 'Lens & Sensor',
    title: 'Tool-Free 90° Twist-Off Hydrophobic Lens Cover & CMOS Module',
    componentIds: ['gopro-lens-cover'],
    subsystems: ['camera'],
    nameTokens: ['lens', 'cover', 'camera', 'cmos'],
    tools: ['None for the lens cover', 'T4 Torx driver for the sensor module'],
    fasteners: ['Lens cover bayonet (tool-free)'],
    safety: ['Do not touch the hydrophobic coating or the sensor surface.', 'Confirm the cover is locked before any water use.'],
    steps: [
      { title: 'Twist off the lens cover', detail: 'Rotate the lens cover 90° counter-clockwise and lift it off the bayonet.', tool: 'Hands' },
      { title: 'Fit the replacement', detail: 'Align the bayonet tabs and twist clockwise until it locks.', tool: 'Hands' },
      { title: 'Service the sensor', detail: 'If the CMOS is damaged, open the housing and remove the lens/sensor module with a T4 driver.', tool: 'T4 Torx' }
    ],
    minutes: 10,
    difficulty: 'EASY'
  },
  {
    id: 'gopro-6.1-io',
    category: 6,
    categoryName: 'I/O & Audio',
    title: 'USB-C Port, Microphone Array & Mode Button Flex',
    subsystems: ['charging', 'sensors'],
    nameTokens: ['usb-c', 'microphone', 'button', 'port', 'mic'],
    tools: ['T4 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Port board screws (T4)'],
    safety: ['Disconnect the battery before unclipping the port flex.', 'Do not tear the microphone gasket.'],
    steps: [
      { title: 'Open the housing', detail: 'Remove the battery, rear screen and housing screws.', tool: 'T4 Torx' },
      { title: 'Swap the flex', detail: 'Unclip the USB-C/mic flex and lift it from the housing.', tool: 'Nylon spudger' },
      { title: 'Test', detail: 'Verify charging, data, both microphones and the mode button.', tool: 'GoPro firmware test' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'gopro-7.1-housing',
    category: 7,
    categoryName: 'Housing & Doors',
    title: 'Rubberized Waterproof Monocoque Housing & Sealed Battery Door',
    componentIds: ['gopro-main-housing', 'gopro-battery-door'],
    subsystems: ['frame'],
    nameTokens: ['housing', 'door', 'frame', 'shell', 'monocoque'],
    tools: ['T4 Torx driver', 'Thin plastic pick', 'New door gasket'],
    fasteners: ['6× housing screws (T4)', 'Battery door hinge pin'],
    safety: ['A damaged housing gasket destroys the 10 m water rating.', 'Do not stretch the rubberized shell while separating the halves.'],
    steps: [
      { title: 'Strip the housing', detail: 'Remove the battery, screen, board and lens module from the housing.', tool: 'T4 Torx' },
      { title: 'Inspect the seals', detail: 'Check every gasket and the battery door O-ring for cuts or grit.', tool: 'Lint-free swab' },
      { title: 'Transfer and seal', detail: 'Move the hardware to the replacement housing, fit a new door gasket, and close the six T4 screws evenly.', tool: 'T4 Torx' }
    ],
    minutes: 35,
    difficulty: 'MODERATE'
  }
];

export const DYSON_V15_PROCEDURES: ModelSubPart[] = [
  {
    id: 'dyson-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '7-Cell 25.2 V (3,600 mAh / 91 Wh) Click-In Battery Handle',
    componentIds: ['dyson-clickin-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power', 'handle'],
    tools: ['T8 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Battery handle release latch', 'Handle screws (T8)'],
    safety: ['Press the release latch and slide the pack out before opening the handle.', 'Do not puncture the 7-cell pack; it delivers high current.'],
    steps: [
      { title: 'Release the pack', detail: 'Press the red battery release button under the handle and slide the pack downward.', tool: 'Hands' },
      { title: 'Open the handle', detail: 'If the handle shell is damaged, remove the T8 screws and split the clamshell.', tool: 'T8 Torx' },
      { title: 'Swap and charge', detail: 'Seat the replacement until it clicks and charge fully on the Dyson charger before use.', tool: 'Dyson charger' }
    ],
    minutes: 5,
    difficulty: 'EASY'
  },
  {
    id: 'dyson-3.1-motor',
    category: 3,
    categoryName: 'Motor & Cyclone',
    title: 'Hyperdymium 125,000 RPM Digital Motor, Acoustic Foam & Root Cyclone Assembly',
    componentIds: ['dyson-motor-assembly', 'dyson-root-cyclone'],
    subsystems: ['motherboard'],
    nameTokens: ['motor', 'cyclone', 'hyperdymium', 'root'],
    tools: ['T8 Torx driver', 'T10 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Motor housing screws (T8/T10)'],
    safety: ['Remove the battery before opening the motor housing.', 'The cyclone and motor are balanced assemblies — do not drop or spin them by hand.'],
    steps: [
      { title: 'Remove the bin and battery', detail: 'Release the clear bin and click out the battery handle.', tool: 'Hands' },
      { title: 'Open the motor housing', detail: 'Remove the T8/T10 screws and separate the cyclone from the motor housing.', tool: 'T8/T10 Torx' },
      { title: 'Swap the assembly', detail: 'Transfer the acoustic foam and seals to the replacement motor/cyclone, then refit the housing.', tool: 'ESD tweezers' },
      { title: 'Test', detail: 'Run the vacuum at max power and check for vibration, airflow and abnormal noise.', tool: 'Dyson test' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT',
    guideId: 'dyson-v15-battery-cyclone-service'
  },
  {
    id: 'dyson-4.1-sensor',
    category: 4,
    categoryName: 'Sensors & Filtration',
    title: 'Piezo Sensor, LCD Display & Whole-Machine HEPA Filtration',
    componentIds: ['dyson-hepa-filter'],
    subsystems: ['sensors'],
    nameTokens: ['sensor', 'hepa', 'filter', 'display', 'piezo'],
    tools: ['T8 Torx driver', 'Nylon spudger', 'Lint-free cloth'],
    fasteners: ['Filter twist-lock (tool-free)', 'Display screws (T8)'],
    safety: ['Do not wash the HEPA filter unless the model label explicitly permits it.', 'Disconnect the battery before opening the display housing.'],
    steps: [
      { title: 'Service the filter', detail: 'Twist the HEPA filter counter-clockwise and pull it off the exhaust outlet.', tool: 'Hands' },
      { title: 'Clean or replace', detail: 'Tap out loose dust and fit a new HEPA cartridge; never use a wet cloth inside the filter.', tool: 'Replacement HEPA' },
      { title: 'Service the display/sensor', detail: 'Remove the T8 screws around the LCD housing and unclip the piezo sensor flex.', tool: 'T8 Torx + spudger' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'dyson-6.1-trigger',
    category: 6,
    categoryName: 'Trigger & Controls',
    title: 'Trigger Switch, Power Button & LCD Control Board',
    subsystems: ['charging'],
    nameTokens: ['trigger', 'switch', 'button', 'control', 'display'],
    tools: ['T8 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Handle/trigger screws (T8)'],
    safety: ['Remove the battery before opening the handle.', 'Do not pull the trigger flex by its cable.'],
    steps: [
      { title: 'Remove the battery', detail: 'Press the release latch and slide the pack out.', tool: 'Hands' },
      { title: 'Open the handle', detail: 'Remove the T8 screws and split the handle clamshell to expose the trigger switch.', tool: 'T8 Torx' },
      { title: 'Swap and test', detail: 'Unclip the trigger flex, fit the replacement, and test trigger response and power modes.', tool: 'Dyson test' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'dyson-7.1-body',
    category: 7,
    categoryName: 'Body, Bin & Wand',
    title: 'Molded Main Body, Clear Dust Bin & Wand/Head Interface',
    componentIds: ['dyson-main-body', 'dyson-clear-bin'],
    subsystems: ['frame'],
    nameTokens: ['body', 'bin', 'wand', 'housing', 'frame'],
    tools: ['T8 Torx driver', 'Nylon spudger', 'Lint-free cloth'],
    fasteners: ['Body screws (T8)', 'Bin release catch'],
    safety: ['Remove the battery before separating the body.', 'Do not force the bin release runner; it cracks easily.'],
    steps: [
      { title: 'Remove the bin and battery', detail: 'Press the red bin release and slide the clear bin off the cyclone inlet.', tool: 'Hands' },
      { title: 'Separate the body', detail: 'Remove the T8 screws and split the main body clamshell.', tool: 'T8 Torx' },
      { title: 'Transfer and test', detail: 'Move the motor, trigger and seals to the replacement body, refit the bin, and check every joint for leaks.', tool: 'Dyson test' }
    ],
    minutes: 40,
    difficulty: 'MODERATE'
  }
];
