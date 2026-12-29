import type { ModelSubPart } from './types';

/** Framework Laptop 16 and MacBook Air M3 procedures from the model hierarchy. */

export const FRAMEWORK_16_PROCEDURES: ModelSubPart[] = [
  {
    id: 'fw16-1.1-display',
    category: 1,
    categoryName: 'Display & Lid',
    title: '16.0" 165Hz 2560×1600 Matte IPS Display Assembly & Magnetic Bezel',
    componentIds: ['fw16-display-lid'],
    subsystems: ['display'],
    nameTokens: ['display', 'lid', 'bezel', 'screen', 'panel'],
    tools: ['T5 Torx driver', 'Plastic opening pick', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Display hinge screws (T5)', 'Bezel retention clips'],
    safety: ['Disconnect the battery and unplug AC before opening the lid assembly.', 'Support the lid at 90° so the eDP cable is not tensioned.'],
    steps: [
      { title: 'Remove the magnetic bezel', detail: 'Work a plastic pick under the bezel at the bottom corners and peel it away; the bezel is magnetic and tool-free after the first corner.', tool: 'Plastic pick' },
      { title: 'Disconnect the eDP and camera cable', detail: 'Lift the metal pull-tab and unclip the display eDP and webcam cables from the mainboard side.', tool: 'Nylon spudger' },
      { title: 'Remove the hinge screws', detail: 'Take out the T5 screws from both hinges while holding the lid, then lift the display assembly straight off the chassis.', tool: 'T5 Torx' },
      { title: 'Fit the replacement', detail: 'Seat the new panel, reconnect eDP and webcam, fit the hinge screws, and snap the magnetic bezel back on.', tool: 'T5 Torx' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'fw16-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '85 Wh Lithium-Ion Battery Pack with Captive Screws (Zero Adhesive)',
    componentIds: ['fw16-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['T5 Torx driver', 'Nylon spudger'],
    fasteners: ['16× midplate captive screws (T5)', '3× battery retaining screws (T5)'],
    safety: ['Set the BIOS battery disconnect to OFF before removing the pack.', 'Do not puncture the pack; it is held only by screws, so no prying is needed.'],
    steps: [
      { title: 'Enter battery disconnect mode', detail: 'Boot into BIOS (F2) and enable Battery Disconnect, then shut down and unplug AC.', tool: 'Framework BIOS' },
      { title: 'Remove the midplate', detail: 'Loosen the 16 captive T5 screws around the perimeter; they stay in the plate. Lift the midplate away.', tool: 'T5 Torx' },
      { title: 'Unplug and unscrew the pack', detail: 'Disconnect the battery B2B connector, remove the three T5 battery screws, and lift the 85 Wh pack out.', tool: 'T5 Torx + spudger' },
      { title: 'Fit and calibrate', detail: 'Seat the replacement pack, reconnect, refit the midplate, and charge to 100% once so the BIOS can relearn capacity.', tool: 'T5 Torx' }
    ],
    minutes: 15,
    difficulty: 'EASY'
  },
  {
    id: 'fw16-3.1-mainboard',
    category: 3,
    categoryName: 'Mainboard & Memory',
    title: 'AMD Ryzen 7040HS Mainboard with Dual DDR5 SO-DIMMs & Dual M.2 SSD',
    componentIds: ['fw16-motherboard', 'fw16-memory-ssd'],
    subsystems: ['motherboard'],
    nameTokens: ['mainboard', 'motherboard', 'ryzen', 'memory', 'ssd', 'ram', 'board'],
    tools: ['T5 Torx driver', 'Phillips #00 driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Mainboard screws (T5)', 'M.2 SSD captive fasteners (T5)'],
    safety: ['Enable Battery Disconnect in BIOS and unplug AC before opening.', 'Ground yourself before touching the board or SO-DIMMs.'],
    steps: [
      { title: 'Open the chassis', detail: 'Enable Battery Disconnect, shut down, unplug AC, and remove the 16 captive T5 midplate screws.', tool: 'T5 Torx' },
      { title: 'Remove the expansion bay and cooling', detail: 'Slide the Graphics Module out, unplug the fan headers and heatpipe assembly, and lift the cooling module.', tool: 'T5 Torx' },
      { title: 'Disconnect the board', detail: 'Unclip the battery, display eDP, webcam, speaker, Wi-Fi and I/O cables. Note the routing of each ribbon.', tool: 'Nylon spudger' },
      { title: 'Lift the mainboard', detail: 'Remove the five T5 mainboard screws and lift the board from the I/O edge. Transfer the SO-DIMMs and SSDs if reusing them.', tool: 'T5 Torx' },
      { title: 'Reassemble and test', detail: 'Refit the board, reconnect every cable, install the cooling module in reverse order, and run the F2 hardware diagnostics.', tool: 'Framework BIOS diagnostics' }
    ],
    minutes: 30,
    difficulty: 'MODERATE',
    guideId: 'framework-16-mainboard-gpu-upgrade'
  },
  {
    id: 'fw16-3.2-gpu',
    category: 3,
    categoryName: 'Mainboard & Memory',
    title: 'Swappable Graphics Expansion Bay (AMD Radeon RX 7700S 8 GB) & PCIe Interposer',
    componentIds: ['fw16-graphics-module'],
    subsystems: ['motherboard'],
    nameTokens: ['graphics', 'gpu', 'radeon', 'expansion bay', 'interposer'],
    tools: ['T5 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Expansion bay captive screws (T5)'],
    safety: ['Enable Battery Disconnect before removing the bay.', 'Do not touch the PCIe interposer contacts; reseat the bay squarely.'],
    steps: [
      { title: 'Release the expansion bay', detail: 'Enable Battery Disconnect, shut down, and loosen the two captive T5 screws at the rear of the Graphics Module.', tool: 'T5 Torx' },
      { title: 'Slide the module out', detail: 'Pull the module straight back until the PCIe interposer clears the chassis.', tool: 'None' },
      { title: 'Swap the module', detail: 'Slide the replacement bay in until it seats, tighten the captive screws, and confirm the dGPU appears in F2 diagnostics.', tool: 'T5 Torx' }
    ],
    minutes: 10,
    difficulty: 'EASY',
    guideId: 'framework-16-mainboard-gpu-upgrade'
  },
  {
    id: 'fw16-4.1-webcam',
    category: 4,
    categoryName: 'Camera & Sensors',
    title: '1080p Webcam Module & Dual Microphone Array',
    componentIds: ['fw16-webcam'],
    subsystems: ['camera', 'sensors'],
    nameTokens: ['webcam', 'camera', 'microphone'],
    tools: ['T5 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Webcam module screws (T5)'],
    safety: ['Disconnect the battery and unplug AC.', 'Do not touch the image sensor or microphone ports.'],
    steps: [
      { title: 'Remove the bezel', detail: 'Peel the magnetic bezel from the top edge to expose the webcam module.', tool: 'Plastic pick' },
      { title: 'Disconnect the module', detail: 'Unclip the webcam/mic ribbon from the module and free it from the lid channel.', tool: 'Nylon spudger' },
      { title: 'Fit and test', detail: 'Seat the replacement module, reconnect the ribbon, and verify camera and both microphones in the OS privacy settings.', tool: 'Diagnostic suite' }
    ],
    minutes: 20,
    difficulty: 'EASY'
  },
  {
    id: 'fw16-5.1-cooling',
    category: 5,
    categoryName: 'Thermal & Cooling',
    title: 'Dual Centrifugal Fans & Heatpipe Assembly with PTM7958 Phase-Change Pads',
    subsystems: ['motherboard'],
    nameTokens: ['thermal', 'cooling', 'fan', 'heatpipe', 'heatsink'],
    tools: ['T5 Torx driver', '99% isopropyl alcohol', 'Lint-free wipes', 'Replacement PTM7958 pads'],
    fasteners: ['Heatsink screws (T5, numbered 1–4)'],
    safety: ['Enable Battery Disconnect before opening.', 'Tighten the heatsink in the numbered order to avoid cracking the die.', 'Never reuse torn phase-change pads.'],
    steps: [
      { title: 'Open and disconnect', detail: 'Enable Battery Disconnect, remove the midplate, and unplug both fan headers.', tool: 'T5 Torx' },
      { title: 'Remove the cooling module', detail: 'Loosen the four numbered T5 heatsink screws in reverse order (4→1), then lift the heatpipe and fan assembly straight up.', tool: 'T5 Torx' },
      { title: 'Clean and re-pad', detail: 'Clean the die and cold plate with 99% IPA and fit fresh PTM7958 phase-change pads.', tool: 'IPA + PTM7958' },
      { title: 'Refit and test', detail: 'Seat the module and tighten the screws in 1→4 order, reconnect the fans, and run a thermal stress test in F2 diagnostics.', tool: 'T5 Torx' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'fw16-6.1-expansion',
    category: 6,
    categoryName: 'I/O & Expansion',
    title: 'Six Modular Expansion Cards (USB-C, USB-A, HDMI, DisplayPort, Ethernet, SD)',
    subsystems: ['charging'],
    nameTokens: ['expansion', 'usb', 'hdmi', 'displayport', 'ethernet', 'sd', 'card'],
    tools: ['None (tool-free)'],
    fasteners: ['None'],
    safety: ['Disable the card in the OS before hot-swapping storage or Ethernet.', 'Do not force a card; the bay is keyed.'],
    steps: [
      { title: 'Release the card', detail: 'Press the black latch beside the card and pull it straight out by the connector body.', tool: 'None' },
      { title: 'Fit the replacement', detail: 'Slide the new card in until the latch clicks. The bay accepts any of the six card types.', tool: 'None' },
      { title: 'Verify', detail: 'Check the port in the OS and confirm the card is detected in F2 diagnostics.', tool: 'Framework BIOS diagnostics' }
    ],
    minutes: 2,
    difficulty: 'EASY'
  },
  {
    id: 'fw16-6.2-speakers',
    category: 6,
    categoryName: 'I/O & Expansion',
    title: 'Quad Speaker Array & Audio Board',
    subsystems: ['speaker'],
    nameTokens: ['speaker', 'audio', 'microphone'],
    tools: ['T5 Torx driver', 'Nylon spudger'],
    fasteners: ['Speaker module screws (T5)'],
    safety: ['Enable Battery Disconnect before opening.', 'Do not puncture the speaker cones.'],
    steps: [
      { title: 'Open the chassis', detail: 'Enable Battery Disconnect, remove the midplate, and locate the speaker modules at the front corners.', tool: 'T5 Torx' },
      { title: 'Swap the modules', detail: 'Unplug the speaker headers, remove the T5 screws, and lift the modules out.', tool: 'T5 Torx' },
      { title: 'Test channels', detail: 'Refit, reconnect, and run a left/right channel sweep to confirm polarity.', tool: 'Diagnostic suite' }
    ],
    minutes: 15,
    difficulty: 'EASY'
  },
  {
    id: 'fw16-7.1-input',
    category: 7,
    categoryName: 'Input & Chassis',
    title: 'Keyboard, Numpad & Touchpad Modules',
    subsystems: ['frame'],
    nameTokens: ['keyboard', 'touchpad', 'numpad'],
    tools: ['T5 Torx driver', 'Plastic pick'],
    fasteners: ['Midplate captive screws (T5)'],
    safety: ['Enable Battery Disconnect before removing input modules.', 'Lift the keyboard by the latch, never by the keycaps.'],
    steps: [
      { title: 'Release the input modules', detail: 'Push the two latches above the keyboard downward and lift the keyboard deck straight up; the touchpad and numpad lift the same way.', tool: 'Integrated latches' },
      { title: 'Remove the midplate', detail: 'Loosen the 16 captive T5 screws and lift the midplate to access the chassis.', tool: 'T5 Torx' },
      { title: 'Swap and test', detail: 'Seat the replacement modules, snap the latches, and test every key, the touchpad click and the numpad in BIOS diagnostics.', tool: 'Framework BIOS diagnostics' }
    ],
    minutes: 10,
    difficulty: 'EASY'
  },
  {
    id: 'fw16-7.2-chassis',
    category: 7,
    categoryName: 'Input & Chassis',
    title: 'Thixomolded Magnesium Base Enclosure & Captive Access Cover',
    componentIds: ['fw16-main-chassis', 'fw16-bottom-cover'],
    subsystems: ['frame'],
    nameTokens: ['chassis', 'base', 'bottom cover', 'enclosure', 'midplate'],
    tools: ['T5 Torx driver', 'Plastic pick'],
    fasteners: ['16× captive midplate screws (T5)'],
    safety: ['Enable Battery Disconnect in BIOS before removing the midplate.', 'Do not overtighten the captive screws into the magnesium bosses.'],
    steps: [
      { title: 'Remove the access cover', detail: 'Enable Battery Disconnect, shut down, unplug AC, and loosen the 16 captive T5 screws around the midplate.', tool: 'T5 Torx' },
      { title: 'Transfer the modules', detail: 'Lift the mainboard, battery, speakers and expansion bay out of the base enclosure.', tool: 'T5 Torx + spudger' },
      { title: 'Reseat the chassis', detail: 'Fit the replacement base, seat every module on its standoffs, and tighten the captive screws evenly.', tool: 'T5 Torx' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  }
];

export const MACBOOK_AIR_M3_PROCEDURES: ModelSubPart[] = [
  {
    id: 'mba13-1.1-display',
    category: 1,
    categoryName: 'Display Assembly',
    title: '13.6" Liquid Retina 2560×1664 Display Assembly, Bezel & Lid Angle Sensor',
    componentIds: ['mba13-display-lid'],
    subsystems: ['display'],
    nameTokens: ['display', 'lid', 'screen', 'bezel', 'retina'],
    tools: ['P5 Pentalobe driver', 'T3 Torx driver', 'T8 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Bottom case P5 screws', 'Display hinge screws (T8)', 'Display cable cowling screws (T3)'],
    safety: ['Disconnect the battery before touching the display cables.', 'Support the lid at 90° so the eDP and lid-angle sensor cables are not tensioned.', 'Do not pinch the antenna coax in the hinge.'],
    steps: [
      { title: 'Open the bottom case', detail: 'Remove the four P5 pentalobe screws, lift the rear edge, and unclip the bottom cover.', tool: 'P5 Pentalobe' },
      { title: 'Isolate the battery', detail: 'Remove the 3IP battery interconnect screw and lift the power disconnect tab to cut power.', tool: '3IP Torx Plus' },
      { title: 'Disconnect the display', detail: 'Remove the T3 cowling over the display eDP and lid-angle sensor connectors, then unclip both flexes.', tool: 'T3 Torx' },
      { title: 'Remove the hinge screws', detail: 'Open the lid to 90°, support it, and remove the T8 hinge screws from both hinges while an assistant holds the lid.', tool: 'T8 Torx' },
      { title: 'Fit and calibrate', detail: 'Seat the replacement display, reconnect eDP and the lid-angle sensor, refit the hinges, and calibrate the lid angle in Apple Diagnostics.', tool: 'Apple Diagnostics (Command + D)' }
    ],
    minutes: 45,
    difficulty: 'DIFFICULT',
    calibration: {
      name: 'Lid angle sensor',
      policy: 'FACTORY CALIBRATION REQUIRED',
      tool: 'Apple Diagnostics (Command + D)',
      solution: ['Boot holding Power until startup options appear.', 'Press Command + D to launch Apple Diagnostics.', 'Run the lid-angle sensor calibration with the lid at 90°.']
    }
  },
  {
    id: 'mba13-2.1-battery',
    category: 2,
    categoryName: 'Battery & Power',
    title: '52.6 Wh Lithium-Polymer Quad-Cell Battery Pack with 4× Pull-Tabs',
    componentIds: ['mba13-battery'],
    subsystems: ['battery'],
    nameTokens: ['battery', 'cell', 'power'],
    tools: ['P5 Pentalobe driver', '3IP Torx Plus driver', 'Nylon spudger', '90%+ isopropyl alcohol', 'Replacement battery adhesive'],
    fasteners: ['4× bottom case P5 screws', 'Battery interconnect 3IP screw'],
    safety: ['Disconnect the battery power tab before removing any other cable.', 'Do not puncture or bend the four pouch cells.', 'If a pull-tab snaps, use IPA — never a metal pry tool.'],
    steps: [
      { title: 'Open the bottom case', detail: 'Remove the four P5 screws (two long at the rear feet, two short at the front) and lift the bottom cover.', tool: 'P5 Pentalobe' },
      { title: 'Disconnect power', detail: 'Peel back the Kapton tape, remove the 3IP screw, and lift the battery power disconnect tab.', tool: '3IP Torx Plus' },
      { title: 'Release the pack', detail: 'Pull the four adhesive tabs at 45° in sequence. Add IPA along the channel if a tab breaks; never lever the cells.', tool: 'Pull-tabs + IPA' },
      { title: 'Fit and calibrate', detail: 'Seat the new pack with fresh adhesive, reconnect power, refit the bottom case, and charge to 100% once for capacity calibration.', tool: 'P5 + 3IP' }
    ],
    minutes: 30,
    difficulty: 'MODERATE',
    guideId: 'macbook-air-m3-battery-trackpad-service'
  },
  {
    id: 'mba13-3.1-logic',
    category: 3,
    categoryName: 'Logic Board & Memory',
    title: 'Fanless Apple M3 Logic Board with Unified Memory & Copper Heat Spreader',
    componentIds: ['mba13-m3-logic-board'],
    subsystems: ['motherboard'],
    nameTokens: ['logic board', 'mainboard', 'motherboard', 'm3', 'board'],
    tools: ['P5 Pentalobe driver', 'T5 Torx driver', '3IP Torx Plus driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Logic board retaining screws (T5/3IP)', 'Battery interconnect 3IP screw'],
    safety: ['Disconnect the battery before removing the board.', 'The M3 package and unified memory are soldered — board replacement is the only service path.', 'Do not flex the board or the copper heat spreader.'],
    steps: [
      { title: 'Open and isolate power', detail: 'Remove the bottom case and disconnect the battery power tab.', tool: 'P5 + 3IP' },
      { title: 'Disconnect every cable', detail: 'Unclip the trackpad, display, camera, audio, Wi-Fi/Bluetooth and MagSafe/USB-C board flexes. Photograph the layout.', tool: 'Nylon spudger' },
      { title: 'Remove the board', detail: 'Take out the T5/3IP retaining screws, lift the copper heat spreader, and remove the board from the I/O edge.', tool: 'T5 + 3IP' },
      { title: 'Transfer and verify', detail: 'Move the heat spreader and thermal pads to the replacement board, reconnect every flex, and run Apple Diagnostics.', tool: 'Apple Diagnostics' }
    ],
    minutes: 60,
    difficulty: 'DIFFICULT'
  },
  {
    id: 'mba13-4.1-camera',
    category: 4,
    categoryName: 'Camera & Sensors',
    title: '1080p FaceTime HD Camera, Ambient Light Sensor & Display Flex',
    subsystems: ['camera', 'sensors'],
    nameTokens: ['camera', 'webcam', 'facetime', 'ambient light'],
    tools: ['P5 Pentalobe driver', 'T3 Torx driver', 'Nylon spudger', 'ESD tweezers'],
    fasteners: ['Display cable cowling screws (T3)'],
    safety: ['Disconnect the battery before unclipping the camera flex.', 'Do not touch the image sensor or the ambient-light window.'],
    steps: [
      { title: 'Open the display path', detail: 'Remove the bottom case, disconnect the battery, and remove the T3 cowling over the display cables.', tool: 'P5 + T3' },
      { title: 'Free the camera flex', detail: 'Unclip the camera/ALS flex from the display assembly and peel it from the lid channel.', tool: 'Nylon spudger' },
      { title: 'Swap and test', detail: 'Fit the replacement camera module, reconnect the flex, and verify FaceTime, True Tone and auto-brightness.', tool: 'Diagnostic suite' }
    ],
    minutes: 35,
    difficulty: 'MODERATE'
  },
  {
    id: 'mba13-5.1-thermal',
    category: 5,
    categoryName: 'Thermal & Cooling',
    title: 'Fanless Copper Heat Spreader, Graphite Film & Thermal Pads',
    subsystems: ['motherboard'],
    nameTokens: ['thermal', 'heat spreader', 'copper', 'graphite', 'pad', 'heatsink'],
    tools: ['P5 Pentalobe driver', 'T5 Torx driver', '99% isopropyl alcohol', 'Lint-free wipes', 'ESD tweezers'],
    fasteners: ['Heat spreader screws (T5)'],
    safety: ['There is no fan — the heat spreader is the only cooling path, so it must sit perfectly flat.', 'Never reuse a creased graphite film or torn pad.'],
    steps: [
      { title: 'Open the chassis', detail: 'Remove the bottom case and disconnect the battery power tab.', tool: 'P5 + 3IP' },
      { title: 'Lift the spreader', detail: 'Remove the T5 screws and lift the copper heat spreader straight up; do not bend it.', tool: 'T5 Torx' },
      { title: 'Clean and re-pad', detail: 'Clean the SoC shield and spreader with IPA, fit fresh thermal pads and graphite film, and refit evenly.', tool: 'IPA + thermal pads' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'mba13-6.1-io',
    category: 6,
    categoryName: 'I/O & Audio',
    title: 'MagSafe 3, Dual Thunderbolt / USB-C Ports & 3.5 mm Headphone Jack',
    subsystems: ['charging'],
    nameTokens: ['magsafe', 'usb-c', 'usb', 'thunderbolt', 'headphone', 'jack', 'port'],
    tools: ['P5 Pentalobe driver', 'T5 Torx driver', '3IP Torx Plus driver', 'Nylon spudger'],
    fasteners: ['I/O board screws (T5)', 'Battery interconnect 3IP screw'],
    safety: ['Disconnect the battery before servicing any port.', 'The MagSafe and USB-C ports are board-mounted — replace the I/O board, not the connector shell.', 'Do not pull the port flex by the cable.'],
    steps: [
      { title: 'Open and isolate power', detail: 'Remove the bottom case and disconnect the battery power tab.', tool: 'P5 + 3IP' },
      { title: 'Access the I/O board', detail: 'Remove the T5 screws and shield covering the MagSafe/USB-C board at the left edge.', tool: 'T5 Torx' },
      { title: 'Swap the board', detail: 'Unclip the I/O flex, lift the board, fit the replacement, and reconnect the battery last.', tool: 'Nylon spudger' },
      { title: 'Verify', detail: 'Test MagSafe charging, both Thunderbolt ports, data transfer and the headphone jack.', tool: 'Apple Diagnostics' }
    ],
    minutes: 40,
    difficulty: 'MODERATE'
  },
  {
    id: 'mba13-6.2-speakers',
    category: 6,
    categoryName: 'I/O & Audio',
    title: 'Four-Speaker Array with Force-Cancelling Woofers',
    subsystems: ['speaker'],
    nameTokens: ['speaker', 'audio', 'woofer', 'microphone'],
    tools: ['P5 Pentalobe driver', 'T5 Torx driver', 'Nylon spudger'],
    fasteners: ['Speaker module screws (T5)'],
    safety: ['Disconnect the battery before unclipping speaker flexes.', 'Do not puncture the speaker cones or acoustic mesh.'],
    steps: [
      { title: 'Open the chassis', detail: 'Remove the bottom case and disconnect the battery power tab.', tool: 'P5 + 3IP' },
      { title: 'Remove the speakers', detail: 'Unclip the speaker headers and remove the T5 screws from each module.', tool: 'T5 Torx' },
      { title: 'Swap and test', detail: 'Fit the replacements, reconnect, and run a four-channel sweep to confirm polarity.', tool: 'Diagnostic suite' }
    ],
    minutes: 25,
    difficulty: 'MODERATE'
  },
  {
    id: 'mba13-7.1-input',
    category: 7,
    categoryName: 'Input & Chassis',
    title: 'Unibody Top Case, Magic Keyboard & Force Touch Trackpad',
    componentIds: ['mba13-top-case', 'mba13-trackpad'],
    subsystems: ['frame', 'sensors'],
    nameTokens: ['top case', 'keyboard', 'trackpad'],
    tools: ['P5 Pentalobe driver', 'T5 Torx driver', '3IP Torx Plus driver', 'Nylon spudger', 'Suction cup'],
    fasteners: ['4× bottom case P5 screws', '10× trackpad screws (T5)', 'Battery interconnect 3IP screw'],
    safety: ['Disconnect the battery before removing the trackpad or keyboard.', 'The top case carries the keyboard, so keyboard service means a top-case transfer.', 'Do not crease the trackpad flex.'],
    steps: [
      { title: 'Open and isolate power', detail: 'Remove the four P5 bottom screws, lift the cover with a suction cup, and disconnect the battery power tab.', tool: 'P5 + 3IP' },
      { title: 'Release the trackpad', detail: 'Unclip the trackpad flex, remove the ten T5 screws, and lift the trackpad out through the bottom.', tool: 'T5 Torx' },
      { title: 'Transfer the top case', detail: 'Move the keyboard, trackpad, speakers and logic board to the replacement top case, or swap the individual module if only the trackpad failed.', tool: 'T5 + 3IP' },
      { title: 'Verify', detail: 'Test every key, Force Touch click, haptic feedback and lid close, then run Apple Diagnostics.', tool: 'Apple Diagnostics' }
    ],
    minutes: 50,
    difficulty: 'DIFFICULT',
    guideId: 'macbook-air-m3-battery-trackpad-service'
  },
  {
    id: 'mba13-7.2-bottom',
    category: 7,
    categoryName: 'Input & Chassis',
    title: 'Anodized Midnight Aluminum Bottom Cover',
    componentIds: ['mba13-bottom-plate'],
    subsystems: ['frame'],
    nameTokens: ['bottom plate', 'bottom cover', 'access cover'],
    tools: ['P5 Pentalobe driver', 'Suction cup', 'Plastic pick'],
    fasteners: ['4× P5 Pentalobe screws (2 long rear, 2 short front)'],
    safety: ['Disconnect the battery before working inside the chassis.', 'Do not lift the cover by one corner; release all four clips evenly.'],
    steps: [
      { title: 'Remove the P5 screws', detail: 'Take out the two long 7.2 mm rear-foot screws and two short 5.4 mm front screws.', tool: 'P5 Pentalobe' },
      { title: 'Release the cover', detail: 'Lift the rear edge with a suction cup and unclip the perimeter.', tool: 'Suction cup' },
      { title: 'Refit', detail: 'Seat the replacement cover, press the clips home, and install the correct long/short screws in their original positions.', tool: 'P5 Pentalobe' }
    ],
    minutes: 10,
    difficulty: 'EASY'
  }
];
