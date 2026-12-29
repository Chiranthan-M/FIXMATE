import type { ModelSubPart } from './types';

/**
 * Per-model procedures transcribed from the documented teardown hierarchies
 * supplied for this studio build. These replace the old generic subsystem
 * fallbacks for the six non-iPhone phone models.
 */

export const S24_ULTRA_PROCEDURES: ModelSubPart[] = [
  {
    id: 's24-1.1-display',
    category: 1,
    categoryName: 'Display & Front Glass',
    title: '6.8" Flat Dynamic AMOLED 2X Display (Gorilla Armor) & Ultrasonic Fingerprint Sensor',
    componentIds: ['s24-front-display'],
    subsystems: ['display', 'sensors'],
    nameTokens: ['display', 'oled', 'armor', 'screen', 'fingerprint'],
    tools: ['Heat gun / heat mat (80°C)', 'Suction cup', 'Thin plastic opening picks (≤ 2 mm)', 'Phillips #00 screwdriver', 'Nylon spudger', '90%+ isopropyl alcohol'],
    fasteners: ['Display lower-bracket screws (Phillips #00)'],
    safety: [
      'Power off and eject the S-Pen before heating — its plastic housing warps above 70°C.',
      'Keep the panel below 85°C and picks shallower than 2.5 mm along the bottom flex edge.'
    ],
    steps: [
      { title: 'Power down and prepare', detail: 'Power off, eject the S-Pen, and remove the SIM tray so heat and pry tools cannot catch on either.', tool: 'SIM ejector pin' },
      { title: 'Soften the perimeter adhesive', detail: 'Warm the outer glass perimeter at 80°C for two minutes. Keep heat off the camera island and the S-Pen silo.', tool: 'Heat gun / heat mat' },
      { title: 'Lift and slice the display', detail: 'Pull the bottom edge up with a suction cup, insert a thin pick, and slice the adhesive around all four sides. Open the panel from the side like a book.', tool: 'Suction cup + picks' },
      { title: 'Disconnect the display', detail: 'Remove the lower bracket screws, lift the metal shield, and unclip the display B2B connector with a nylon spudger.', tool: 'Phillips #00 + spudger' },
      { title: 'Transfer hardware and recalibrate', detail: 'Move the earpiece mesh and brackets to the new panel, fit OEM pre-cut adhesive, then recalibrate the ultrasonic fingerprint sensor in the *#0*# sensor menu.', tool: '*#0*# sensor test' }
    ],
    minutes: 40,
    difficulty: 'MODERATE',
    guideId: 's24-ultra-battery-screen-replacement',
    calibration: {
      name: 'Ultrasonic in-display fingerprint sensor',
      policy: 'FACTORY CALIBRATION REQUIRED',
      tool: '*#0*# → SENSOR → FINGERPRINT TEST',
      solution: ['Dial *#0*# on the stock dialer.', 'Open SENSOR → FINGERPRINT TEST.', 'Run NORMAL SCAN across the full sensor area.']
    }
  },
  {
    id: 's24-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '5,000 mAh Li-Ion Pouch Battery (EB-BS928ABY)',
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['Phillips #00 screwdriver', 'Nylon spudger', 'Plastic pry card', '90%+ isopropyl alcohol', 'Pre-cut battery adhesive strips'],
    fasteners: ['17× Phillips #00 midplate / shield screws', 'Wireless charging assembly screws (Phillips #00)'],
    safety: [
      'Disconnect the battery B2B connector before removing any other flex.',
      'Never pry the pouch with metal or bend it; a creased cell can vent.',
      'Do not heat a swollen battery — isolate and replace it.'
    ],
    steps: [
      { title: 'Remove the rear glass', detail: 'Heat the rear panel to 80°C for two minutes, slice the perimeter adhesive, and lift the back glass away from the camera side.', tool: 'Heat mat + plastic picks' },
      { title: 'Remove the midplate', detail: 'Unscrew the 17 Phillips #00 screws around the wireless charging assembly and lift the graphite midplate out in one piece.', tool: 'Phillips #00' },
      { title: 'Disconnect power first', detail: 'Unseat the battery B2B connector with a nylon spudger before touching the display, camera or board flexes.', tool: 'Nylon spudger' },
      { title: 'Release the cell', detail: 'Pull the two green adhesive tabs upward at 45° in a steady motion. If a tab snaps, flood the channel with a few drops of 90%+ IPA and work a plastic card underneath.', tool: 'Plastic card + IPA' },
      { title: 'Seat and verify', detail: 'Fit the new EB-BS928ABY cell with fresh adhesive strips, reconnect the B2B last, and confirm charging, battery health and thermal readings before closing.', tool: 'Diagnostic suite' }
    ],
    minutes: 35,
    difficulty: 'MODERATE'
  },
  {
    id: 's24-2.2-wireless-coil',
    category: 2,
    categoryName: 'Battery & Power',
    title: 'Qi / PMA Wireless Charging Coil & NFC Antenna Assembly',
    subsystems: ['battery'],
    nameTokens: ['wireless', 'coil', 'nfc', 'charging coil'],
    tools: ['Phillips #00 screwdriver', 'Nylon spudger', 'ESD tweezers', '90%+ isopropyl alcohol'],
    fasteners: ['Wireless charging coil retaining screws (Phillips #00)'],
    safety: ['Disconnect the battery before peeling the coil.', 'Do not crease the NFC ferrite sheet; cracked ferrite kills tap-to-pay range.'],
    steps: [
      { title: 'Open the rear panel', detail: 'Heat and remove the rear glass, then lift the graphite shield covering the coil.', tool: 'Heat mat + picks' },
      { title: 'Disconnect the coil', detail: 'Unclip the coil/NFC combo flex from the midboard and free the antenna contact pins.', tool: 'Nylon spudger' },
      { title: 'Transfer the assembly', detail: 'Lift the coil and ferrite sheet together, fit the replacement, reconnect the flex, and test wireless charging and NFC before sealing.', tool: 'ESD tweezers' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 's24-3.1-mainboard',
    category: 3,
    categoryName: 'Processor & Mainboard',
    title: 'Snapdragon 8 Gen 3 Mainboard (US mmWave & Global Sub-6 Variants)',
    subsystems: ['motherboard'],
    nameTokens: ['mainboard', 'motherboard', 'logic', 'snapdragon', 'processor', 'board'],
    tools: ['Phillips #00 screwdriver', 'Nylon spudger', 'ESD tweezers', '99% isopropyl alcohol'],
    fasteners: ['Mainboard retaining screws (Phillips #00)', 'Shield cowling screws'],
    safety: ['Disconnect the battery before any board work.', 'US mmWave boards carry extra antenna modules — transfer them with the board.', 'Pry coaxial leads by the brass head, never by the cable.'],
    steps: [
      { title: 'Disconnect every peripheral', detail: 'With the battery isolated, unclip the display, cameras, S-Pen coil, charging board and all coaxial antennas. Photograph the connector layout.', tool: 'Nylon spudger' },
      { title: 'Remove the board screws', detail: 'Take out the mainboard retaining screws and shield cowlings, keeping US mmWave antenna modules with the board.', tool: 'Phillips #00' },
      { title: 'Lift the board', detail: 'Release the board from its guide pins and lift from the connector edge. Do not flex the PCB.', tool: 'Nylon spudger' },
      { title: 'Transfer the thermal interface', detail: 'Clean the SoC shield and vapor-chamber contact with 99% IPA, apply a fresh pad or compound, and seat the replacement.', tool: 'IPA + thermal pad' },
      { title: 'Verify', detail: 'Reconnect the battery last and check boot, cellular bands, Wi-Fi, cameras and S-Pen before closing.', tool: 'Diagnostic suite' }
    ],
    minutes: 50,
    difficulty: 'DIFFICULT'
  },
  {
    id: 's24-4.1-camera',
    category: 4,
    categoryName: 'Camera Array',
    title: '200MP Main + 50MP Periscope + 12MP Ultrawide Rear Array & 12MP Selfie Camera',
    subsystems: ['camera'],
    nameTokens: ['camera', 'lens', 'periscope', 'selfie'],
    tools: ['Nylon spudger', 'ESD tweezers', 'Phillips #00 screwdriver', 'Lint-free swab'],
    fasteners: ['Camera cowling screws (Phillips #00)'],
    safety: ['Disconnect the battery before unclipping camera flexes.', 'Lift modules vertically out of their guide pins.', 'Never touch the lens glass or sensor surface.'],
    steps: [
      { title: 'Expose the modules', detail: 'Remove the rear glass and camera cowling screws. Note the orientation of the periscope prism and each lens ring.', tool: 'Phillips #00' },
      { title: 'Disconnect the flexes', detail: 'Walk each camera B2B connector straight up with a spudger. Do not pull the ribbon.', tool: 'Nylon spudger' },
      { title: 'Swap the modules', detail: 'Lift each module vertically with ESD tweezers, fit the replacements onto their guide pins, and transfer the lens rings and gaskets.', tool: 'ESD tweezers' },
      { title: 'Calibrate', detail: 'Reconnect, boot, and verify autofocus, OIS, periscope zoom and every lens in the camera diagnostic.', tool: 'Diagnostic suite' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 's24-5.1-vapor-chamber',
    category: 5,
    categoryName: 'Thermal & Midframe',
    title: 'Super-Sized Copper Vapor Chamber (1.9× S23 Ultra) & Graphite Stack',
    componentIds: ['s24-vapor-chamber'],
    subsystems: ['motherboard'],
    nameTokens: ['vapor', 'chamber', 'thermal', 'graphite', 'copper'],
    tools: ['99% isopropyl alcohol', 'Lint-free wipes', 'ESD tweezers', 'High-conductivity thermal pad or paste'],
    safety: ['Never bend a vapor chamber — a dented chamber loses its vapour path.', 'Keep thermal compound off connectors and flex cables.'],
    steps: [
      { title: 'Expose the stack', detail: 'Remove the rear glass and midplate, then disconnect the battery. Photograph the graphite film and pad positions.', tool: 'Phillips #00' },
      { title: 'Peel the old interface', detail: 'Lift the graphite film and thermal pads flat with tweezers. Creased films are replaced, never flattened back down.', tool: 'ESD tweezers' },
      { title: 'Clean both faces', detail: 'Remove dried compound from the SoC shield and the copper chamber with 99% IPA and a lint-free wipe.', tool: 'IPA + wipes' },
      { title: 'Seat the chamber', detail: 'Fit the replacement chamber over the board, apply fresh pads on the SoC and power stage, and refit the midplate evenly.', tool: 'Thermal pad + Phillips #00' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 's24-6.1-io',
    category: 6,
    categoryName: 'I/O, S-Pen & Haptics',
    title: 'USB-C 3.2 Port, SIM Reader, Bottom Speaker & Microphone Sub-Board',
    subsystems: ['charging', 'speaker'],
    nameTokens: ['usb', 'port', 'sim', 'speaker', 'microphone', 'daughterboard', 'haptic'],
    tools: ['Phillips #00 screwdriver', 'SIM eject pin', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Lower daughterboard screws (Phillips #00)'],
    safety: ['Eject the SIM tray before separating the lower assembly.', 'Disconnect the battery before unclipping the inter-board ribbon.', 'Transfer the USB-C port gasket intact.'],
    steps: [
      { title: 'Remove the lower speaker box', detail: 'Eject the SIM tray, remove the loudspeaker screws, and lift the speaker box to expose the USB-C daughterboard.', tool: 'SIM pin + Phillips #00' },
      { title: 'Disconnect the sub-board', detail: 'Unclip the battery, inter-board ribbon and antenna leads. Release connectors by their heads.', tool: 'Nylon spudger' },
      { title: 'Swap the daughterboard', detail: 'Remove the retaining screws, lift the board, and transfer the microphone gasket and port O-ring to the replacement.', tool: 'ESD tweezers' },
      { title: 'Verify', detail: 'Test charging in both orientations, data transfer, microphone and SIM detection before closing.', tool: 'Diagnostic suite' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 's24-6.2-spen',
    category: 6,
    categoryName: 'I/O, S-Pen & Haptics',
    title: 'S-Pen Silo, Wacom EMR Digitizer Coil & Charging Contacts',
    componentIds: ['s24-spen'],
    subsystems: ['sensors'],
    nameTokens: ['s-pen', 'spen', 'stylus', 'wacom', 'silo'],
    tools: ['Phillips #00 screwdriver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['S-Pen silo bracket screws (Phillips #00)'],
    safety: ['Never pull the stylus by its tip; grip the barrel only.', 'Keep the inductive coil flat when refitting the silo cap.'],
    steps: [
      { title: 'Eject and inspect', detail: 'Eject the S-Pen and check the tip, barrel and charging contacts for damage.', tool: 'None' },
      { title: 'Open the silo', detail: 'Remove the rear glass and lower daughterboard, then unclip the stylus charging coil ribbon from the frame channel.', tool: 'Phillips #00 + spudger' },
      { title: 'Replace the coil/silo', detail: 'Fit the new silo and EMR coil, reconnect the ribbon, and verify S-Pen charging, hover and BLE pairing.', tool: 'ESD tweezers' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 's24-7.1-frame',
    category: 7,
    categoryName: 'Rear Glass & Frame',
    title: 'Frosted Satin Back Glass & Titanium Gray Mid-Frame',
    componentIds: ['s24-frame', 's24-back-glass'],
    subsystems: ['frame'],
    nameTokens: ['frame', 'back glass', 'rear', 'chassis', 'titanium', 'enclosure'],
    tools: ['Heat gun / heat mat (80°C)', 'Thin plastic picks', 'Phillips #00 screwdriver', '99% isopropyl alcohol', 'Clamping jig'],
    fasteners: ['Mid-frame screws (Phillips #00)'],
    safety: ['Do not lever against the bare glass edge.', 'Keep heat below 85°C and moving to avoid cracking the panel.', 'Remove all old adhesive before applying a new gasket.'],
    steps: [
      { title: 'Heat the rear panel', detail: 'Warm the back glass to 80°C for two minutes and slice the perimeter adhesive with a thin pick.', tool: 'Heat mat + picks' },
      { title: 'Separate the glass', detail: 'Lift slowly from the bottom edge, watching the wireless coil and fingerprint flex before fully separating.', tool: 'Suction cup' },
      { title: 'Transfer the frame hardware', detail: 'Move the camera lens rings, buttons, antenna covers and gaskets to the replacement frame or glass.', tool: 'ESD tweezers' },
      { title: 'Clean and reseal', detail: 'Remove every trace of old OCTA acrylic seal with 99% IPA, fit the pre-cut gasket, and clamp for 20 minutes.', tool: 'IPA + clamping jig' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  }
];

export const PIXEL_9_PRO_PROCEDURES: ModelSubPart[] = [
  {
    id: 'pixel-1.1-display',
    category: 1,
    categoryName: 'Display & Front Glass',
    title: '6.3" Super Actua LTPO OLED 120Hz Display & 3D Sonic Gen 2 Fingerprint Sensor',
    componentIds: ['pixel-display'],
    subsystems: ['display', 'sensors'],
    nameTokens: ['display', 'oled', 'screen', 'actua', 'fingerprint'],
    tools: ['Heat gun / heat mat (75°C)', 'Suction cup', 'Thin plastic opening picks (≤ 2 mm)', 'Torx Plus 3IP screwdriver', 'Nylon spudger', '90%+ isopropyl alcohol'],
    fasteners: ['Display connector shield screw (3IP)'],
    safety: ['Keep the panel at or below 80°C; excessive heat damages the LTPO backplane.', 'Do not insert picks deeper than 2.0 mm along the bottom-left flex edge.'],
    steps: [
      { title: 'Power down and prepare', detail: 'Power off, eject the SIM tray, and discharge the phone below 25%.', tool: 'SIM ejector pin' },
      { title: 'Soften the perimeter', detail: 'Heat the front perimeter at 75°C for four minutes, keeping the heat moving around the frame.', tool: 'Heat mat' },
      { title: 'Lift the panel', detail: 'Pull the top edge up with a suction cup, insert a pick no deeper than 2.0 mm, and slice the perimeter adhesive.', tool: 'Suction cup + picks' },
      { title: 'Disconnect the display', detail: 'Remove the 3IP shield screw and unclip the display and battery B2B connectors with a spudger.', tool: '3IP driver + spudger' },
      { title: 'Transfer and calibrate', detail: 'Move the sensor gasket and brackets to the new panel, then run Google’s fingerprint calibration tool in Chrome.', tool: 'pixelrepair.withgoogle.com' }
    ],
    minutes: 35,
    difficulty: 'MODERATE',
    guideId: 'pixel-9-pro-screen-battery-service',
    calibration: {
      name: 'Under-display optical fingerprint sensor',
      policy: 'FACTORY CALIBRATION REQUIRED',
      tool: 'Google Pixel Update and Software Repair Tool',
      solution: ['Boot into Fastboot (Volume Down + Power).', 'Connect to a PC and open pixelrepair.withgoogle.com in Chrome.', 'Install the fingerprint calibration software and reboot.']
    }
  },
  {
    id: 'pixel-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '4,700 mAh Li-Ion Battery with Adhesive Pull-Tab Pouch',
    componentIds: ['pixel-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['Torx Plus 3IP screwdriver', 'Nylon spudger', 'Plastic pry card', '90%+ isopropyl alcohol', 'Replacement battery adhesive'],
    fasteners: ['Midframe shield screws (3IP)'],
    safety: ['Disconnect the battery B2B before any other flex.', 'Never pry or bend the pouch; use the pull-tab and IPA.'],
    steps: [
      { title: 'Open the display path', detail: 'Heat and separate the display, then remove the shield screws covering the battery.', tool: 'Heat mat + 3IP driver' },
      { title: 'Disconnect the cell', detail: 'Unseat the battery B2B connector with a spudger before touching anything else.', tool: 'Nylon spudger' },
      { title: 'Pull the adhesive wrap', detail: 'Grip the pull-tab and pull at 45° with steady force. Add IPA if the adhesive resists; never lever with metal.', tool: 'Pull-tab + IPA' },
      { title: 'Fit and verify', detail: 'Seat the new 4,700 mAh cell with fresh adhesive, reconnect, and check charging and battery health.', tool: 'Diagnostic suite' }
    ],
    minutes: 30,
    difficulty: 'MODERATE',
    guideId: 'pixel-9-pro-screen-battery-service'
  },
  {
    id: 'pixel-2.2-coil',
    category: 2,
    categoryName: 'Battery & Power',
    title: 'Qi Wireless Charging & Battery Share Coil',
    subsystems: ['battery'],
    nameTokens: ['wireless', 'coil', 'qi', 'battery share'],
    tools: ['Torx Plus 3IP screwdriver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Coil retaining screws (3IP)'],
    safety: ['Disconnect the battery before peeling the coil.', 'Do not crease the ferrite sheet.'],
    steps: [
      { title: 'Remove the rear glass', detail: 'Heat and separate the back glass, then lift the graphite shield over the coil.', tool: 'Heat mat + picks' },
      { title: 'Disconnect the coil flex', detail: 'Unclip the coil/NFC flex from the midboard and free the contact pins.', tool: 'Nylon spudger' },
      { title: 'Swap and test', detail: 'Transfer the coil and ferrite together, reconnect, and verify wireless charging and Battery Share.', tool: 'ESD tweezers' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'pixel-3.1-mainboard',
    category: 3,
    categoryName: 'Processor & Mainboard',
    title: 'Google Tensor G4 SoC & Titan M2 Security Coprocessor Mainboard',
    componentIds: ['tensor-g4'],
    subsystems: ['motherboard'],
    nameTokens: ['mainboard', 'motherboard', 'logic', 'tensor', 'board'],
    tools: ['Torx Plus 3IP screwdriver', 'Nylon spudger', 'ESD tweezers', '99% isopropyl alcohol'],
    fasteners: ['Mainboard retaining screws (3IP)', 'Shield cowling screws'],
    safety: ['Disconnect the battery first.', 'US mmWave models use extra antenna modules; transfer them with the board.', 'Release coaxial connectors by the head.'],
    steps: [
      { title: 'Disconnect peripherals', detail: 'With the battery isolated, unclip the display, cameras, charging board and coax antennas. Photograph the layout.', tool: 'Nylon spudger' },
      { title: 'Remove the board', detail: 'Take out the 3IP retaining screws and shields, then lift the board from the connector edge.', tool: '3IP driver' },
      { title: 'Transfer thermal hardware', detail: 'Move the mmWave modules and thermal pads to the replacement board, clean both faces with IPA, and seat it.', tool: 'ESD tweezers + IPA' },
      { title: 'Verify', detail: 'Reconnect the battery last and test boot, cellular bands, Wi-Fi, cameras and fingerprint.', tool: 'Diagnostic suite' }
    ],
    minutes: 50,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'pixel-4.1-camera',
    category: 4,
    categoryName: 'Camera Array',
    title: '50MP Main + 48MP Ultrawide + 48MP 5× Telephoto & Temperature Sensor in Camera Bar',
    componentIds: ['pixel-visor-bar'],
    subsystems: ['camera'],
    nameTokens: ['camera', 'visor', 'lens', 'telephoto', 'temperature'],
    tools: ['Torx Plus 3IP screwdriver', 'Nylon spudger', 'ESD tweezers', 'Lint-free swab'],
    fasteners: ['Camera bar cowling screws (3IP)'],
    safety: ['Disconnect the battery before unclipping camera flexes.', 'Lift modules vertically; the visor is a structural thermal bridge.', 'Do not touch the lens or sensor surfaces.'],
    steps: [
      { title: 'Open the visor', detail: 'Remove the rear glass and the 3IP screws retaining the camera bar cowling.', tool: '3IP driver' },
      { title: 'Disconnect the modules', detail: 'Walk each camera and temperature-sensor flex straight up with a spudger.', tool: 'Nylon spudger' },
      { title: 'Swap the array', detail: 'Lift the modules vertically, fit the replacements on their guide pins, and transfer the visor gasket.', tool: 'ESD tweezers' },
      { title: 'Calibrate', detail: 'Verify every lens, autofocus, OIS and the temperature sensor in the camera diagnostic.', tool: 'Diagnostic suite' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'pixel-5.1-thermal',
    category: 5,
    categoryName: 'Thermal & Midframe',
    title: 'Tensor G4 Vapor Chamber, Graphite & Copper Thermal Stack',
    subsystems: ['motherboard'],
    nameTokens: ['vapor', 'chamber', 'thermal', 'graphite', 'copper', 'heat'],
    tools: ['99% isopropyl alcohol', 'Lint-free wipes', 'ESD tweezers', 'High-conductivity thermal pad or paste'],
    safety: ['Do not bend the vapor chamber.', 'Keep compound off connectors and flexes.'],
    steps: [
      { title: 'Expose the stack', detail: 'Remove the display and battery, then photograph the graphite and pad positions before lifting them.', tool: '3IP driver' },
      { title: 'Peel and clean', detail: 'Lift the old film and pads flat, then clean the SoC shield and chamber with 99% IPA.', tool: 'ESD tweezers + IPA' },
      { title: 'Seat the new interface', detail: 'Fit fresh pads and graphite film, refit the board or shield, and tighten evenly.', tool: 'Thermal pad' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'pixel-6.1-io',
    category: 6,
    categoryName: 'I/O Ports & Audio',
    title: 'USB-C 3.2 Port, SIM Reader & Bottom Speaker Assembly',
    subsystems: ['charging', 'speaker'],
    nameTokens: ['usb', 'port', 'sim', 'speaker', 'microphone', 'daughterboard'],
    tools: ['Torx Plus 3IP screwdriver', 'SIM eject pin', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Lower assembly screws (3IP)'],
    safety: ['Eject the SIM tray first.', 'Disconnect the battery before unclipping the inter-board ribbon.', 'Transfer the USB-C port gasket.'],
    steps: [
      { title: 'Open the lower section', detail: 'Eject the SIM tray, remove the speaker screws, and lift the speaker box to expose the USB-C board.', tool: 'SIM pin + 3IP driver' },
      { title: 'Disconnect', detail: 'Unclip the battery, inter-board ribbon and antenna leads by their heads.', tool: 'Nylon spudger' },
      { title: 'Swap and verify', detail: 'Transfer the microphone gasket and port O-ring, fit the replacement, and test charging, data, mic and SIM.', tool: 'ESD tweezers + diagnostic' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'pixel-7.1-frame',
    category: 7,
    categoryName: 'Rear Glass & Frame',
    title: 'Matte Rear Glass & Polished Aerospace Aluminum Mid-Frame',
    componentIds: ['pixel-frame'],
    subsystems: ['frame'],
    nameTokens: ['frame', 'rear', 'back glass', 'chassis', 'aluminum'],
    tools: ['Heat gun / heat mat (75°C)', 'Thin plastic picks', 'Torx Plus 3IP screwdriver', '99% isopropyl alcohol', 'Clamping jig'],
    fasteners: ['Mid-frame screws (3IP)'],
    safety: ['Keep heat below 80°C and moving.', 'Never lever against the bare glass edge.', 'Remove all old adhesive before resealing.'],
    steps: [
      { title: 'Heat the rear glass', detail: 'Warm the perimeter to 75°C and slice the foam adhesive with a thin pick.', tool: 'Heat mat + picks' },
      { title: 'Separate the panel', detail: 'Lift from the bottom edge, watching the wireless coil and camera bar flex.', tool: 'Suction cup' },
      { title: 'Transfer hardware', detail: 'Move the camera bar, buttons, antenna covers and gaskets to the replacement frame.', tool: 'ESD tweezers' },
      { title: 'Clean and reseal', detail: 'Remove old adhesive with IPA, fit the pre-cut gasket, and clamp the rear panel evenly.', tool: 'IPA + clamping jig' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  }
];

export const ONEPLUS_12_PROCEDURES: ModelSubPart[] = [
  {
    id: 'op12-1.1-display',
    category: 1,
    categoryName: 'Display & Front Glass',
    title: '6.82" 2K ProXDR 120Hz LTPO Curved OLED & Optical Fingerprint Sensor',
    componentIds: ['op12-display'],
    subsystems: ['display', 'sensors'],
    nameTokens: ['display', 'oled', 'screen', 'proxdr', 'fingerprint'],
    tools: ['Heat gun / heat mat (80°C)', 'Suction cup', 'Thin plastic picks', 'Phillips #000 screwdriver', 'Nylon spudger', 'OEM display adhesive'],
    fasteners: ['Display flex bracket screw (Phillips #000)'],
    safety: ['The 120Hz LTPO panel is fragile along the curved edges — keep picks parallel to the glass.', 'Do not exceed 85°C.'],
    steps: [
      { title: 'Access from the rear', detail: 'Heat and remove the curved rear glass, then disconnect the battery and lower sub-board before touching the display.', tool: 'Heat mat + picks' },
      { title: 'Disconnect the display', detail: 'Remove the display flex bracket screw and unclip the display B2B with a spudger.', tool: 'PH000 + spudger' },
      { title: 'Separate the curved panel', detail: 'Heat the front perimeter to 80°C, lift with a suction cup, and slice the adhesive along the curved edges without twisting.', tool: 'Suction cup + picks' },
      { title: 'Bond the replacement', detail: 'Clean both frames, apply OEM adhesive, seat the new panel, and clamp. Recalibrate the optical fingerprint sensor afterwards.', tool: 'Adhesive + clamp' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT',
    calibration: {
      name: 'Optical in-display fingerprint sensor',
      policy: 'FACTORY CALIBRATION REQUIRED',
      tool: 'OxygenOS fingerprint recalibration',
      solution: ['Open Settings → About device → Version and tap the build number repeatedly.', 'Run the fingerprint calibration test in the hidden hardware menu.', 'Register a fingerprint after the panel settles.']
    }
  },
  {
    id: 'op12-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '5,400 mAh Dual-Cell 100W SUPERVOOC Battery Pack',
    componentIds: ['op12-dual-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power', 'supervooc'],
    tools: ['Phillips #000 screwdriver', 'Nylon spudger', 'Plastic pry card', '90%+ isopropyl alcohol', 'Replacement battery adhesive'],
    fasteners: ['Battery/midplate screws (Phillips #000)'],
    safety: ['The dual-cell pack uses two B2B connectors — disconnect both before removal.', 'Never bend or puncture either pouch; the 100W pack stores significant energy.'],
    steps: [
      { title: 'Open the rear glass', detail: 'Heat the curved back glass to 80°C, slice the adhesive, and lift it away slowly.', tool: 'Heat mat + picks' },
      { title: 'Disconnect both cells', detail: 'Unseat both battery B2B connectors with a non-conductive spudger.', tool: 'Nylon spudger' },
      { title: 'Release the pack', detail: 'Remove the retaining screws and pull the release tabs at 45°. Add IPA if the adhesive resists; never lever with metal.', tool: 'Plastic card + IPA' },
      { title: 'Fit and verify', detail: 'Seat the dual-cell pack with fresh adhesive, reconnect both B2B connectors, and verify 100W SUPERVOOC handshake and battery health.', tool: 'Diagnostic suite' }
    ],
    minutes: 35,
    difficulty: 'MODERATE',
    guideId: 'oneplus-12-battery-camera-service'
  },
  {
    id: 'op12-2.2-airvooc',
    category: 2,
    categoryName: 'Battery & Power',
    title: '50W AIRVOOC Wireless Charging Coil & NFC Antenna',
    subsystems: ['battery'],
    nameTokens: ['wireless', 'airvooc', 'coil', 'nfc'],
    tools: ['Phillips #000 screwdriver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Coil retaining screws (Phillips #000)'],
    safety: ['Disconnect the battery before peeling the coil.', 'Do not crease the ferrite sheet.'],
    steps: [
      { title: 'Expose the coil', detail: 'Remove the rear glass and lift the graphite shield over the coil.', tool: 'Heat mat + picks' },
      { title: 'Disconnect the flex', detail: 'Unclip the coil/NFC flex and free the contact pins.', tool: 'Nylon spudger' },
      { title: 'Swap and test', detail: 'Fit the replacement coil with its ferrite sheet and verify AIRVOOC charging and NFC.', tool: 'ESD tweezers' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'op12-3.1-mainboard',
    category: 3,
    categoryName: 'Processor & Mainboard',
    title: 'Snapdragon 8 Gen 3 Stacked Mainboard & LPDDR5X Memory',
    componentIds: ['op12-motherboard'],
    subsystems: ['motherboard'],
    nameTokens: ['mainboard', 'motherboard', 'logic', 'snapdragon', 'board'],
    tools: ['Phillips #000 screwdriver', 'Nylon spudger', 'ESD tweezers', '99% isopropyl alcohol'],
    fasteners: ['Mainboard retaining screws (Phillips #000)', 'Shield cowling screws'],
    safety: ['Disconnect both battery leads before board work.', 'Release coaxial connectors by their heads.', 'Do not flex the stacked board.'],
    steps: [
      { title: 'Isolate both cells', detail: 'Disconnect both battery B2B connectors, then unclip cameras, display, charging board and coax antennas.', tool: 'Nylon spudger' },
      { title: 'Remove the board', detail: 'Take out the retaining screws and shields, then lift the stacked board from the connector edge.', tool: 'PH000' },
      { title: 'Transfer the thermal stack', detail: 'Move the vapor-chamber pads and shield cans to the replacement board and clean both faces with IPA.', tool: 'ESD tweezers + IPA' },
      { title: 'Verify', detail: 'Reconnect both cells last and test boot, charging, cameras, cellular and Wi-Fi.', tool: 'Diagnostic suite' }
    ],
    minutes: 55,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'op12-4.1-camera',
    category: 4,
    categoryName: 'Camera Array',
    title: 'Hasselblad 4th Gen Triple Camera (50MP + 64MP 3× + 48MP) & OIS',
    componentIds: ['op12-camera-island'],
    subsystems: ['camera'],
    nameTokens: ['camera', 'hasselblad', 'lens', 'island', 'ois'],
    tools: ['Phillips #000 screwdriver', 'Nylon spudger', 'ESD tweezers', 'Lint-free swab'],
    fasteners: ['Camera cowling screws (Phillips #000)'],
    safety: ['Disconnect both battery leads before unclipping camera flexes.', 'Lift modules vertically out of the circular island.', 'Do not touch the lens glass.'],
    steps: [
      { title: 'Open the camera island', detail: 'Remove the rear glass and the PH000 cowling screws around the Hasselblad ring.', tool: 'PH000' },
      { title: 'Disconnect the modules', detail: 'Walk the main, telephoto and ultrawide flexes straight up with a spudger.', tool: 'Nylon spudger' },
      { title: 'Swap the array', detail: 'Lift each module vertically, fit the replacements, and transfer the lens ring gaskets.', tool: 'ESD tweezers' },
      { title: 'Calibrate OIS', detail: 'Run *#899# Engineer Mode → Manual Test → Camera Test and complete OIS calibration with the phone flat.', tool: '*#899# Engineer Mode' }
    ],
    minutes: 30,
    difficulty: 'MODERATE',
    calibration: {
      name: 'Hasselblad triple camera & OIS',
      policy: 'FACTORY CALIBRATION REQUIRED',
      tool: '*#899# Engineer Mode',
      solution: ['Dial *#899# to open Engineer Mode.', 'Open Manual Test → Camera Test.', 'Run OIS calibration with the phone flat.']
    }
  },
  {
    id: 'op12-5.1-vapor',
    category: 5,
    categoryName: 'Thermal & Midframe',
    title: 'Dual Cryo-velocity VC Vapor Chamber Heat Spreader (9,140 mm²)',
    componentIds: ['op12-vapor-chamber'],
    subsystems: ['motherboard'],
    nameTokens: ['vapor', 'chamber', 'thermal', 'cryo', 'copper'],
    tools: ['99% isopropyl alcohol', 'Lint-free wipes', 'ESD tweezers', 'High-conductivity thermal pad or paste'],
    safety: ['Do not bend the vapor chamber.', 'Keep compound off connectors.'],
    steps: [
      { title: 'Expose the chamber', detail: 'Remove the rear glass and disconnect both battery leads, then photograph the pad layout.', tool: 'PH000' },
      { title: 'Peel and clean', detail: 'Lift the old pads and graphite flat, then clean the SoC shield and chamber with IPA.', tool: 'ESD tweezers + IPA' },
      { title: 'Seat the new chamber', detail: 'Fit fresh pads and the replacement chamber, then refit the board and tighten evenly.', tool: 'Thermal pad' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'op12-6.1-io',
    category: 6,
    categoryName: 'I/O, Haptics & Audio',
    title: 'USB-C 3.2 Port, Dual-SIM Reader & Bottom Speaker Sub-Board',
    subsystems: ['charging', 'speaker'],
    nameTokens: ['usb', 'port', 'sim', 'speaker', 'microphone', 'daughterboard'],
    tools: ['Phillips #000 screwdriver', 'SIM eject pin', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Lower daughterboard screws (Phillips #000)'],
    safety: ['Eject both SIM trays first.', 'Disconnect both battery leads before the inter-board ribbon.', 'Transfer the USB-C gasket.'],
    steps: [
      { title: 'Open the lower section', detail: 'Eject the SIM trays, remove the speaker screws, and lift the speaker box.', tool: 'SIM pin + PH000' },
      { title: 'Disconnect the sub-board', detail: 'Unclip both battery leads, the inter-board ribbon and antenna leads.', tool: 'Nylon spudger' },
      { title: 'Swap and verify', detail: 'Transfer the gasket and O-ring, fit the replacement, and test charging, data, mic and both SIMs.', tool: 'ESD tweezers + diagnostic' }
    ],
    minutes: 30,
    difficulty: 'MODERATE'
  },
  {
    id: 'op12-6.2-haptic',
    category: 6,
    categoryName: 'I/O, Haptics & Audio',
    title: 'CSA+ 0916 Turbo Haptic Motor & Acoustic Chamber',
    subsystems: ['speaker'],
    nameTokens: ['haptic', 'motor', 'vibration', 'speaker', 'acoustic'],
    tools: ['Phillips #000 screwdriver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Haptic motor screws (Phillips #000)'],
    safety: ['Disconnect both battery leads before unclipping the haptic flex.', 'Keep the motor square to its mount.'],
    steps: [
      { title: 'Expose the motor', detail: 'Remove the lower speaker box and shield covering the haptic motor.', tool: 'PH000' },
      { title: 'Swap the motor', detail: 'Unclip the haptic flex, remove the retaining screws, and seat the replacement squarely.', tool: 'ESD tweezers' },
      { title: 'Test', detail: 'Run a haptic sweep and confirm the motor does not rattle against the frame.', tool: 'Diagnostic suite' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'op12-7.1-frame',
    category: 7,
    categoryName: 'Rear Glass & Frame',
    title: 'Curved Rear Glass, Aluminum Perimeter Frame & Alert Slider',
    componentIds: ['op12-frame', 'op12-back-glass'],
    subsystems: ['frame'],
    nameTokens: ['frame', 'rear', 'back glass', 'chassis', 'alert slider', 'aluminum'],
    tools: ['Heat gun / heat mat (80°C)', 'Thin plastic picks', 'Phillips #000 screwdriver', '99% isopropyl alcohol', 'Clamping jig'],
    fasteners: ['Mid-frame screws (Phillips #000)'],
    safety: ['Curved glass edges crack easily — keep picks flat and never twist.', 'Keep heat below 85°C.', 'Remove all old adhesive before resealing.'],
    steps: [
      { title: 'Heat the rear glass', detail: 'Warm the curved perimeter to 80°C for four minutes and slice the adhesive with a thin pick.', tool: 'Heat mat + picks' },
      { title: 'Separate slowly', detail: 'Lift from the bottom edge and follow the curve; do not twist the panel.', tool: 'Suction cup' },
      { title: 'Transfer the slider and hardware', detail: 'Move the Alert Slider switch, buttons, lens rings and gaskets to the replacement frame.', tool: 'ESD tweezers' },
      { title: 'Clean and reseal', detail: 'Remove old adhesive with IPA, fit the pre-cut gasket, and clamp evenly.', tool: 'IPA + clamping jig' }
    ],
    minutes: 35,
    difficulty: 'MODERATE'
  }
];

export const M31S_PROCEDURES: ModelSubPart[] = [
  {
    id: 'm31s-1.1-display',
    category: 1,
    categoryName: 'Display & Front Glass',
    title: '6.5" Super AMOLED Infinity-O Display Assembly',
    componentIds: ['m31s-display'],
    subsystems: ['display'],
    nameTokens: ['display', 'oled', 'screen', 'amoled'],
    tools: ['Heat gun (65–70°C)', 'Playing card / plastic pick', 'Phillips #00 screwdriver', 'Nylon spudger', 'OEM display adhesive'],
    fasteners: ['Mid-frame screws (Phillips #00)'],
    safety: ['Keep heat at or below 70°C; the Super AMOLED panel and its driver flex are heat-sensitive.', 'Do not cut the display ribbon running along the right edge.'],
    steps: [
      { title: 'Remove the rear cover', detail: 'Heat the Glasstic back cover to 65°C, slide a playing card under the edge, and release the clips around the perimeter.', tool: 'Heat gun + card' },
      { title: 'Remove the mid-frame', detail: 'Unscrew the Phillips #00 screws and lift the mid-frame away from the display ribbon.', tool: 'PH00' },
      { title: 'Disconnect the display', detail: 'Unclip the display B2B connector and free the ribbon from its channel.', tool: 'Nylon spudger' },
      { title: 'Separate the panel', detail: 'Heat the front perimeter to 70°C, lift with a suction cup, and slice the adhesive without cutting the ribbon.', tool: 'Heat gun + picks' },
      { title: 'Bond the replacement', detail: 'Clean the frame, apply OEM adhesive, seat the new AMOLED assembly, and clamp. Verify touch across the full panel.', tool: 'Adhesive + clamp' }
    ],
    minutes: 45,
    difficulty: 'MODERATE',
    guideId: 'samsung-galaxy-m31s-screen-replacement'
  },
  {
    id: 'm31s-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '6,000 mAh Li-Ion Battery (EB-BM317ABY, 23.1 Wh)',
    componentIds: ['m31s-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['Phillips #00 screwdriver', 'Plastic pry card', 'Nylon spudger', '90%+ isopropyl alcohol', 'Replacement battery adhesive'],
    fasteners: ['14× mid-frame screws (Phillips #00)'],
    safety: ['Disconnect the battery B2B before any other flex.', 'Never bend or puncture the 6,000 mAh pouch.', 'Do not heat a swollen cell.'],
    steps: [
      { title: 'Open the rear cover', detail: 'Heat the back cover to 65°C, slide a card under the edge, and release the perimeter clips.', tool: 'Heat gun + card' },
      { title: 'Remove the mid-frame', detail: 'Unscrew all 14 Phillips #00 screws and lift the mid-frame and fingerprint flex clear.', tool: 'PH00' },
      { title: 'Disconnect and release', detail: 'Unseat the battery B2B, then slide a plastic card under the cell with a few drops of IPA. Do not lever with metal.', tool: 'Plastic card + IPA' },
      { title: 'Fit and verify', detail: 'Seat the new 6,000 mAh cell with fresh adhesive, reconnect, and confirm charging and battery health.', tool: 'Diagnostic suite' }
    ],
    minutes: 30,
    difficulty: 'EASY',
    guideId: 'samsung-galaxy-m31s-battery-replacement'
  },
  {
    id: 'm31s-3.1-mainboard',
    category: 3,
    categoryName: 'Processor & Mainboard',
    title: 'Samsung Exynos 9611 Logic Board with EMI Shields',
    componentIds: ['m31s-motherboard'],
    subsystems: ['motherboard'],
    nameTokens: ['mainboard', 'motherboard', 'logic', 'exynos', 'board'],
    tools: ['Phillips #00 screwdriver', 'Nylon spudger', 'ESD tweezers', '99% isopropyl alcohol'],
    fasteners: ['Mainboard screws (Phillips #00)'],
    safety: ['Disconnect the battery before board work.', 'Release coaxial connectors by their heads.', 'Do not flex the board.'],
    steps: [
      { title: 'Disconnect peripherals', detail: 'Unclip the display, cameras, fingerprint flex, charging board and coax antennas.', tool: 'Nylon spudger' },
      { title: 'Remove the board', detail: 'Take out the Phillips #00 retaining screws and lift the Exynos board from the connector edge.', tool: 'PH00' },
      { title: 'Transfer and verify', detail: 'Move the EMI shields and thermal pads, seat the replacement, and test boot, cameras, radios and fingerprint.', tool: 'ESD tweezers + diagnostic' }
    ],
    minutes: 45,
    difficulty: 'MODERATE'
  },
  {
    id: 'm31s-4.1-camera',
    category: 4,
    categoryName: 'Camera Array',
    title: '64MP Quad Rear Camera Cluster (IMX682 + 12MP + 5MP + 5MP) & 32MP Front Camera',
    componentIds: ['m31s-camera-module'],
    subsystems: ['camera'],
    nameTokens: ['camera', 'lens', 'quad', 'selfie'],
    tools: ['Nylon spudger', 'ESD tweezers', 'Phillips #00 screwdriver', 'Lint-free swab'],
    fasteners: ['Camera bracket screws (Phillips #00)'],
    safety: ['Disconnect the battery before unclipping camera flexes.', 'Lift the L-shaped cluster vertically.', 'Do not touch the lens glass.'],
    steps: [
      { title: 'Expose the cluster', detail: 'Remove the rear cover and mid-frame, then take out the camera bracket screws.', tool: 'PH00' },
      { title: 'Disconnect the flexes', detail: 'Walk the rear cluster and front camera connectors straight up with a spudger.', tool: 'Nylon spudger' },
      { title: 'Swap and verify', detail: 'Fit the replacement cluster on its guide pins, reconnect, and test every rear lens plus the front camera.', tool: 'Diagnostic suite' }
    ],
    minutes: 25,
    difficulty: 'EASY'
  },
  {
    id: 'm31s-5.1-thermal',
    category: 5,
    categoryName: 'Thermal & Midframe',
    title: 'Copper Foil Heat Spreader & EMI Shielding',
    subsystems: ['motherboard'],
    nameTokens: ['copper', 'thermal', 'foil', 'shield', 'heat'],
    tools: ['99% isopropyl alcohol', 'Lint-free wipes', 'ESD tweezers', 'Replacement copper foil'],
    safety: ['Do not crease the copper foil.', 'Keep adhesive residue off the board.'],
    steps: [
      { title: 'Expose the foil', detail: 'Remove the rear cover and mid-frame, then disconnect the battery.', tool: 'PH00' },
      { title: 'Peel and clean', detail: 'Lift the copper foil and graphite flat, then clean the shield with IPA.', tool: 'ESD tweezers + IPA' },
      { title: 'Replace', detail: 'Apply a fresh copper/graphite sheet over the shield and refit the mid-frame evenly.', tool: 'Copper foil' }
    ],
    minutes: 15,
    difficulty: 'EASY'
  },
  {
    id: 'm31s-6.1-io',
    category: 6,
    categoryName: 'I/O, Audio & Haptics',
    title: 'USB-C Port, 3.5 mm Jack & Microphone Sub-Board',
    subsystems: ['charging', 'speaker'],
    nameTokens: ['usb', 'port', 'jack', 'microphone', 'speaker', 'daughterboard'],
    tools: ['Phillips #00 screwdriver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Lower board screws (Phillips #00)'],
    safety: ['Disconnect the battery first.', 'Transfer the port gasket.', 'Release antenna leads by the head.'],
    steps: [
      { title: 'Open the lower section', detail: 'Remove the rear cover and mid-frame, then lift the lower speaker box.', tool: 'PH00' },
      { title: 'Disconnect the sub-board', detail: 'Unclip the inter-board ribbon, antenna leads and microphone flex.', tool: 'Nylon spudger' },
      { title: 'Swap and verify', detail: 'Fit the replacement board, transfer the gasket, and test charging, headphone jack and microphone.', tool: 'Diagnostic suite' }
    ],
    minutes: 25,
    difficulty: 'EASY'
  },
  {
    id: 'm31s-7.1-frame',
    category: 7,
    categoryName: 'Rear Cover & Frame',
    title: 'Glasstic Polycarbonate Rear Cover, Mid-Frame & Side Fingerprint Flex',
    componentIds: ['m31s-chassis', 'm31s-back-cover'],
    subsystems: ['frame', 'sensors'],
    nameTokens: ['frame', 'back cover', 'rear', 'chassis', 'fingerprint'],
    tools: ['Heat gun (65°C)', 'Playing card / plastic pick', 'Phillips #00 screwdriver', 'ESD tweezers', 'Replacement adhesive'],
    fasteners: ['Mid-frame screws (Phillips #00)'],
    safety: ['The Glasstic cover deforms above 70°C — keep the heat moving.', 'Do not crease the side fingerprint flex when lifting the frame.'],
    steps: [
      { title: 'Release the rear cover', detail: 'Heat the cover to 65°C and slide a playing card around the perimeter to release the clips.', tool: 'Heat gun + card' },
      { title: 'Free the fingerprint flex', detail: 'Remove the mid-frame screws and unclip the side-mounted fingerprint flex before separating the frame.', tool: 'PH00 + spudger' },
      { title: 'Transfer and reseal', detail: 'Move the fingerprint flex, buttons and camera lens to the replacement cover, fit new adhesive, and press the clips home.', tool: 'ESD tweezers' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  }
];
