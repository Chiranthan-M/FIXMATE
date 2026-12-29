import type { LabManifest } from '../manifestSchema';

/** Authored lab manifest. Phase 0 seed, updated in Phase 1 with added profile parts. */
export const SAMSUNG_GALAXY_S24_ULTRA_MANIFEST: LabManifest = {
  "schemaVersion": 1,
  "deviceId": "samsung-galaxy-s24-ultra",
  "profileKey": "samsung-galaxy-s24-ultra",
  "profileId": "s24-ultra",
  "tier": "authored",
  "brand": "Samsung",
  "displayName": "Samsung Galaxy S24 Ultra",
  "releaseYear": 2024,
  "dimensionsMm": {
    "width": 79,
    "height": 162.3,
    "thickness": 8.6,
    "massGrams": 232
  },
  "sources": [
    {
      "kind": "manufacturer-spec",
      "title": "Samsung Galaxy S24 Ultra published specifications (display, chipset, battery, cameras, dimensions, mass)",
      "usedFor": [
        "display",
        "processor",
        "battery",
        "cameras",
        "dimensions",
        "mass"
      ]
    },
    {
      "kind": "catalogue-record",
      "title": "FixMate catalogue record: samsung-galaxy-s24-ultra",
      "usedFor": [
        "catalogue specs",
        "service notes"
      ]
    },
    {
      "kind": "studio-profile",
      "title": "FixMate 3D profile: s24-ultra",
      "usedFor": [
        "component geometry",
        "fastener and connector flags"
      ]
    },
    {
      "kind": "estimate",
      "title": "FixMate Phase 1 derived layout: S24 Ultra battery, logic board, camera array, speaker, charging port and wireless coil",
      "usedFor": [
        "derived part geometry",
        "estimated component placement"
      ]
    }
  ],
  "safety": [
    "Eject the S-Pen before opening the rear glass.",
    "Warm the rear glass evenly before prying. Avoid sharp metal tools near glass edges.",
    "Power off the phone and disconnect the battery before any real repair work; this model is for training only."
  ],
  "parts": [
    {
      "componentId": "s24-frame",
      "mesh": "frame",
      "transform": {
        "positionMm": [
          0,
          0,
          0
        ],
        "sizeMm": [
          79,
          162.3,
          8.6
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "s24-spen",
      "mesh": "stylus",
      "transform": {
        "positionMm": [
          -34.5,
          -25,
          -1
        ],
        "sizeMm": [
          5.8,
          104.5,
          4.4
        ]
      },
      "material": "polymer",
      "verified": true
    },
    {
      "componentId": "s24-back-glass",
      "mesh": "back-glass",
      "transform": {
        "positionMm": [
          0,
          0,
          -3.85
        ],
        "sizeMm": [
          77.8,
          161.1,
          0.9
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "s24-vapor-chamber",
      "mesh": "vapor-chamber",
      "transform": {
        "positionMm": [
          5,
          0,
          -0.4
        ],
        "sizeMm": [
          44,
          110,
          0.45
        ]
      },
      "material": "copper",
      "verified": true
    },
    {
      "componentId": "s24-front-display",
      "mesh": "display-panel",
      "transform": {
        "positionMm": [
          0,
          0,
          3.55
        ],
        "sizeMm": [
          77.8,
          161.1,
          1.45
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "s24-wireless-coil",
      "mesh": "wireless-coil",
      "transform": {
        "positionMm": [
          0,
          -10,
          1.5
        ],
        "sizeMm": [
          52,
          52,
          0.45
        ]
      },
      "material": "copper",
      "verified": false
    },
    {
      "componentId": "s24-battery",
      "mesh": "battery",
      "transform": {
        "positionMm": [
          -16.5,
          -2,
          -1
        ],
        "sizeMm": [
          42,
          100,
          4.4
        ]
      },
      "material": "metal",
      "verified": false
    },
    {
      "componentId": "s24-camera-module",
      "mesh": "camera-module",
      "transform": {
        "positionMm": [
          -17,
          43,
          -2.6
        ],
        "sizeMm": [
          38,
          48,
          3.2
        ]
      },
      "material": "metal",
      "verified": false
    },
    {
      "componentId": "s24-motherboard",
      "mesh": "logic-board",
      "transform": {
        "positionMm": [
          19,
          14,
          0
        ],
        "sizeMm": [
          29,
          104,
          1.4
        ]
      },
      "material": "pcb",
      "verified": false
    },
    {
      "componentId": "s24-speaker",
      "mesh": "loudspeaker",
      "transform": {
        "positionMm": [
          21.5,
          -70,
          -0.8
        ],
        "sizeMm": [
          24,
          11,
          3.4
        ]
      },
      "material": "polymer",
      "verified": false
    },
    {
      "componentId": "s24-charging-port",
      "mesh": "charging-port",
      "transform": {
        "positionMm": [
          0,
          -71,
          -0.3
        ],
        "sizeMm": [
          26,
          12,
          2.4
        ]
      },
      "material": "pcb",
      "verified": false
    }
  ],
  "fasteners": [
    {
      "id": "s24-spen-eject",
      "componentId": "s24-spen",
      "kind": "slide",
      "count": 1,
      "verified": true,
      "notes": "Catalogue service note: eject the S-Pen before prying the rear glass."
    },
    {
      "id": "s24-back-glass-adhesive",
      "componentId": "s24-back-glass",
      "kind": "adhesive",
      "count": 1,
      "verified": true,
      "notes": "Catalogue service note: disassembly begins through the rear glass."
    },
    {
      "id": "s24-battery-adhesive",
      "componentId": "s24-battery",
      "kind": "adhesive",
      "count": 1,
      "verified": false,
      "notes": "Typical battery pull-tab adhesive; exact strip layout is not verified."
    }
  ],
  "connectors": [
    {
      "id": "s24-battery-conn",
      "fromComponentId": "s24-battery",
      "toComponentId": "s24-motherboard",
      "kind": "b2b",
      "label": "Battery connector to logic board",
      "pins": 8,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "s24-display-conn",
      "fromComponentId": "s24-front-display",
      "toComponentId": "s24-motherboard",
      "kind": "zif",
      "label": "Display flex to logic board",
      "pins": 40,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "s24-camera-conn",
      "fromComponentId": "s24-camera-module",
      "toComponentId": "s24-motherboard",
      "kind": "b2b",
      "label": "Camera array flex to logic board",
      "pins": 60,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "s24-charging-conn",
      "fromComponentId": "s24-charging-port",
      "toComponentId": "s24-motherboard",
      "kind": "b2b",
      "label": "Charging sub-board to logic board",
      "pins": 24,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "s24-speaker-conn",
      "fromComponentId": "s24-speaker",
      "toComponentId": "s24-motherboard",
      "kind": "spring",
      "label": "Speaker spring contacts to logic board",
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "s24-coil-conn",
      "fromComponentId": "s24-wireless-coil",
      "toComponentId": "s24-motherboard",
      "kind": "b2b",
      "label": "Wireless coil to logic board",
      "pins": 6,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    }
  ],
  "testPoints": [
    {
      "id": "s24-bat-plus",
      "componentId": "s24-battery",
      "label": "Battery positive (BAT+)",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        -12,
        22,
        0.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery voltage",
        "value": "3.88 V",
        "simulated": true
      },
      "notes": "Training seed; pad location and reading are not verified."
    },
    {
      "id": "s24-bat-minus",
      "componentId": "s24-battery",
      "label": "Battery ground (BAT-)",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        -8,
        22,
        0.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery voltage",
        "value": "3.88 V",
        "simulated": true
      },
      "notes": "Training seed; pad location and reading are not verified."
    },
    {
      "id": "s24-usbc-vbus",
      "componentId": "s24-charging-port",
      "label": "USB-C VBUS",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        6,
        -70.5,
        -0.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "USB-C VBUS",
        "value": "5.02 V",
        "simulated": true
      },
      "notes": "Training seed; pad location and reading are not verified."
    },
    {
      "id": "s24-usbc-gnd",
      "componentId": "s24-charging-port",
      "label": "USB-C ground",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        -6,
        -70.5,
        -0.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "USB-C ground",
        "value": "0 V",
        "simulated": true
      },
      "notes": "Training seed; pad location and reading are not verified."
    }
  ],
  "assembly": [
    {
      "id": "fit-s24-charging-port",
      "componentId": "s24-charging-port",
      "title": "Seat the USB-C Charging Port",
      "instruction": "Align the usb-c charging port with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -71,
          -0.3
        ],
        "sizeMm": [
          26,
          12,
          2.4
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-s24-speaker",
      "componentId": "s24-speaker",
      "title": "Seat the Bottom Loudspeaker",
      "instruction": "Align the bottom loudspeaker with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          21.5,
          -70,
          -0.8
        ],
        "sizeMm": [
          24,
          11,
          3.4
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-s24-vapor-chamber",
      "componentId": "s24-vapor-chamber",
      "title": "Seat the Vapor Chamber",
      "instruction": "Align the vapor chamber with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          5,
          0,
          -0.4
        ],
        "sizeMm": [
          44,
          110,
          0.45
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-s24-motherboard",
      "componentId": "s24-motherboard",
      "title": "Seat the Snapdragon 8 Gen 3 Board",
      "instruction": "Align the snapdragon 8 gen 3 board with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          19,
          14,
          0
        ],
        "sizeMm": [
          29,
          104,
          1.4
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-s24-front-display",
      "componentId": "s24-front-display",
      "title": "Seat the Gorilla Armor Display",
      "instruction": "Clean the mating surface, apply new adhesive, align the gorilla armor display and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          3.55
        ],
        "sizeMm": [
          77.8,
          161.1,
          1.45
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-s24-camera-module",
      "componentId": "s24-camera-module",
      "title": "Seat the Quad Camera Array",
      "instruction": "Align the quad camera array with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          -17,
          43,
          -2.6
        ],
        "sizeMm": [
          38,
          48,
          3.2
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-s24-battery",
      "componentId": "s24-battery",
      "title": "Seat the 5000mAh Battery",
      "instruction": "Clean the mating surface, apply new adhesive, align the 5000mah battery and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          -16.5,
          -2,
          -1
        ],
        "sizeMm": [
          42,
          100,
          4.4
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-s24-wireless-coil",
      "componentId": "s24-wireless-coil",
      "title": "Seat the Wireless Charging Coil",
      "instruction": "Align the wireless charging coil with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -10,
          1.5
        ],
        "sizeMm": [
          52,
          52,
          0.45
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-s24-back-glass",
      "componentId": "s24-back-glass",
      "title": "Seat the Rear Satin Glass",
      "instruction": "Align the rear satin glass with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          0,
          -3.85
        ],
        "sizeMm": [
          77.8,
          161.1,
          0.9
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-s24-spen",
      "componentId": "s24-spen",
      "title": "Seat the S-Pen Stylus",
      "instruction": "Slide the s-pen stylus into its slot until it sits flush.",
      "footprint": {
        "positionMm": [
          -34.5,
          -25,
          -1
        ],
        "sizeMm": [
          5.8,
          104.5,
          4.4
        ]
      },
      "fasten": "slide",
      "holdMs": 450,
      "verified": false
    }
  ],
  "lesson": [
    {
      "id": "meet-s24-ultra",
      "title": "Meet the Galaxy S24 Ultra",
      "body": "A 6.8-inch Dynamic AMOLED 2X phone with a Snapdragon 8 Gen 3 for Galaxy chipset. This profile measures 79 x 162.3 x 8.6 mm. The body uses a titanium frame with a satin glass back.",
      "componentIds": [
        "s24-frame",
        "s24-front-display",
        "s24-back-glass"
      ]
    },
    {
      "id": "s24-display",
      "title": "Display and glass",
      "body": "The 6.8-inch Dynamic AMOLED 2X panel sits at the front (+Z) with Gorilla Armor glass. In this profile it is a removable service part with a 1.45 mm stack.",
      "componentIds": [
        "s24-front-display",
        "s24-frame"
      ]
    },
    {
      "id": "s24-rear-spen",
      "title": "Rear glass and S-Pen",
      "body": "The satin rear glass covers the camera area and the internals. The S-Pen stores in a slot on the left side of the frame; eject it before you open the phone.",
      "componentIds": [
        "s24-back-glass",
        "s24-spen",
        "s24-frame"
      ]
    },
    {
      "id": "s24-thermal",
      "title": "Heat spreading",
      "body": "A vapor chamber spreads heat from the processor. This profile lists it as a service part on the motherboard subsystem.",
      "componentIds": [
        "s24-vapor-chamber",
        "s24-frame"
      ]
    },
    {
      "id": "s24-limits",
      "title": "Safety and model limits",
      "body": "Warm the rear glass evenly before prying. The profile now models eleven parts: frame, S-Pen, rear glass, display, wireless coil, battery, logic board, camera array, vapor chamber, speaker and charging port. Battery, board, camera, speaker, charging port and coil placements are derived estimates, not measured teardown data. Microphones, antennas, NFC and board-level chips remain inspection detail only.",
      "componentIds": [
        "s24-back-glass",
        "s24-spen"
      ],
      "note": "Phase 1 added the missing service parts; verify derived geometry against service data."
    },
    {
      "id": "s24-internals",
      "title": "Battery, board and cameras",
      "body": "The 5,000 mAh battery sits to the left of the Snapdragon 8 Gen 3 for Galaxy logic board. The quad rear camera array is at the top-left of the back. These part envelopes are derived estimates for training; verify them against service data.",
      "componentIds": [
        "s24-battery",
        "s24-motherboard",
        "s24-camera-module",
        "s24-wireless-coil"
      ]
    },
    {
      "id": "s24-bottom-edge",
      "title": "Bottom edge and wireless charging",
      "body": "The USB-C charging sub-board sits at the bottom centre of the frame. The loudspeaker module is at the bottom right and the wireless charging coil sits under the battery area. Coil, speaker and charging part geometry is derived and unverified.",
      "componentIds": [
        "s24-charging-port",
        "s24-speaker",
        "s24-wireless-coil"
      ]
    }
  ],
  "quiz": [
    {
      "componentId": "s24-front-display",
      "prompt": "Find the Gorilla Armor Display — the front screen assembly.",
      "hint": "It is the front glass and panel at +Z, spanning almost the full front face."
    },
    {
      "componentId": "s24-back-glass",
      "prompt": "Find the Rear Satin Glass — the rear panel.",
      "hint": "It is the large flat panel at the back (-Z) of the phone."
    },
    {
      "componentId": "s24-spen",
      "prompt": "Find the S-Pen Stylus — the built-in pen.",
      "hint": "It stores in the long slot along the left edge of the frame."
    },
    {
      "componentId": "s24-vapor-chamber",
      "prompt": "Find the Vapor Chamber — the flat heat spreader.",
      "hint": "It is the thin copper plate inside the phone, behind the display area."
    },
    {
      "componentId": "s24-frame",
      "prompt": "Find the Titanium Frame — the outer chassis.",
      "hint": "It is the outer metal body that holds all other parts."
    },
    {
      "componentId": "s24-battery",
      "prompt": "Find the 5000mAh Battery — the large energy pack.",
      "hint": "It is the big rectangular pouch on the left side inside the frame."
    },
    {
      "componentId": "s24-motherboard",
      "prompt": "Find the Snapdragon 8 Gen 3 Board — the main logic board.",
      "hint": "It is the tall PCB on the right side of the frame, beside the battery."
    },
    {
      "componentId": "s24-camera-module",
      "prompt": "Find the Quad Camera Array — the rear lens cluster.",
      "hint": "It is the group of lens rings at the top-left corner of the back."
    },
    {
      "componentId": "s24-charging-port",
      "prompt": "Find the USB-C Charging Port — the bottom connector board.",
      "hint": "It sits at the bottom centre of the frame where the cable plugs in."
    },
    {
      "componentId": "s24-speaker",
      "prompt": "Find the Bottom Loudspeaker — the audio module.",
      "hint": "It is the small module at the bottom right, next to the charging port."
    },
    {
      "componentId": "s24-wireless-coil",
      "prompt": "Find the Wireless Charging Coil — the copper induction ring.",
      "hint": "It is the round copper coil on the battery side of the midplate."
    }
  ],
  "missions": [
    {
      "id": "battery-voltage",
      "title": "Measure the battery voltage",
      "summary": "Use the multimeter to read the battery in this training simulation.",
      "level": "beginner",
      "tools": [
        "multimeter"
      ],
      "wires": [
        {
          "id": "com",
          "from": {
            "kind": "tool-pin",
            "tool": "multimeter",
            "pin": "COM"
          },
          "to": {
            "kind": "test-point",
            "testPointId": "s24-bat-minus"
          }
        },
        {
          "id": "v",
          "from": {
            "kind": "tool-pin",
            "tool": "multimeter",
            "pin": "V"
          },
          "to": {
            "kind": "test-point",
            "testPointId": "s24-bat-plus"
          }
        }
      ],
      "readings": [
        {
          "label": "Battery voltage",
          "value": "3.88 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the battery reads 3.88 V. A real measurement depends on charge state and cell health.",
      "safety": [
        "Never short the battery terminals with the probes."
      ]
    },
    {
      "id": "charging-input",
      "title": "Check USB-C input power",
      "summary": "Use the USB power meter to read the USB-C charging input in this training simulation.",
      "level": "intermediate",
      "tools": [
        "usb-power-meter"
      ],
      "wires": [
        {
          "id": "vbus",
          "from": {
            "kind": "tool-pin",
            "tool": "usb-power-meter",
            "pin": "VBUS"
          },
          "to": {
            "kind": "test-point",
            "testPointId": "s24-usbc-vbus"
          }
        },
        {
          "id": "gnd",
          "from": {
            "kind": "tool-pin",
            "tool": "usb-power-meter",
            "pin": "GND"
          },
          "to": {
            "kind": "test-point",
            "testPointId": "s24-usbc-gnd"
          }
        }
      ],
      "readings": [
        {
          "label": "USB-C input voltage",
          "value": "5.02 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the USB-C input reads 5.02 V. A real reading depends on the charger, cable and charge state.",
      "safety": [
        "Check the cable and port for debris or damage before connecting a charger."
      ],
      "estimatedMinutes": 4
    }
  ],
  "notes": [
    "Phase 1 update: profile expanded from 5 to 11 components (added wireless coil, battery, quad camera array, logic board, speaker and USB-C charging port).",
    "Battery, logic board, camera, speaker, charging port and coil geometry is derived and marked verified: false; connector pin counts and test points are training seeds.",
    "Antenna flexes, microphones and board-level chips are not yet separate parts."
  ]
};
