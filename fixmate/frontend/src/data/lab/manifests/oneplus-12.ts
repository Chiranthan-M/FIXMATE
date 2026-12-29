import type { LabManifest } from '../manifestSchema';

/** Authored lab manifest. Phase 0 seed, updated in Phase 1 with added profile parts. */
export const ONEPLUS_12_MANIFEST: LabManifest = {
  "schemaVersion": 1,
  "deviceId": "oneplus-12",
  "profileKey": "oneplus-12",
  "profileId": "oneplus-12",
  "tier": "authored",
  "brand": "OnePlus",
  "displayName": "OnePlus 12",
  "releaseYear": 2023,
  "dimensionsMm": {
    "width": 75.8,
    "height": 164.3,
    "thickness": 9.15,
    "massGrams": 220
  },
  "sources": [
    {
      "kind": "manufacturer-spec",
      "title": "OnePlus 12 published specifications (display, Snapdragon 8 Gen 3, battery, cameras, dimensions, mass)",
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
      "title": "FixMate catalogue record: oneplus-12",
      "usedFor": [
        "catalogue specs",
        "service notes"
      ]
    },
    {
      "kind": "studio-profile",
      "title": "FixMate 3D profile: oneplus-12",
      "usedFor": [
        "component geometry",
        "fastener and connector flags"
      ]
    },
    {
      "kind": "estimate",
      "title": "FixMate Phase 1 derived layout: OnePlus 12 wireless coil, charging port and loudspeaker",
      "usedFor": [
        "derived part geometry",
        "estimated component placement"
      ]
    }
  ],
  "safety": [
    "Soften the curved rear glass carefully before prying. Do not force it at room temperature.",
    "Power off the phone and disconnect the dual-cell battery before other internal work.",
    "Do not puncture, bend or heat the battery cells."
  ],
  "parts": [
    {
      "componentId": "op12-frame",
      "mesh": "frame",
      "transform": {
        "positionMm": [
          0,
          0,
          0
        ],
        "sizeMm": [
          75.8,
          164.3,
          9.15
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "op12-back-glass",
      "mesh": "back-glass",
      "transform": {
        "positionMm": [
          0,
          0,
          -4.1
        ],
        "sizeMm": [
          74.6,
          163,
          0.95
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "op12-camera-island",
      "mesh": "camera-module",
      "transform": {
        "positionMm": [
          -14,
          48,
          -4.6
        ],
        "sizeMm": [
          44,
          44,
          3.8
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "op12-dual-battery",
      "mesh": "battery",
      "transform": {
        "positionMm": [
          -6,
          -16,
          -0.8
        ],
        "sizeMm": [
          45,
          92,
          5.6
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "op12-vapor-chamber",
      "mesh": "vapor-chamber",
      "transform": {
        "positionMm": [
          0,
          10,
          -0.2
        ],
        "sizeMm": [
          52,
          115,
          0.45
        ]
      },
      "material": "copper",
      "verified": true
    },
    {
      "componentId": "op12-motherboard",
      "mesh": "logic-board",
      "transform": {
        "positionMm": [
          0,
          52,
          -0.6
        ],
        "sizeMm": [
          66,
          50,
          1.35
        ]
      },
      "material": "pcb",
      "verified": true
    },
    {
      "componentId": "op12-display",
      "mesh": "display-panel",
      "transform": {
        "positionMm": [
          0,
          0,
          3.82
        ],
        "sizeMm": [
          74.4,
          162.8,
          1.5
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "op12-wireless-coil",
      "mesh": "wireless-coil",
      "transform": {
        "positionMm": [
          0,
          -10,
          1.8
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
      "componentId": "op12-charging-port",
      "mesh": "charging-port",
      "transform": {
        "positionMm": [
          0,
          -73,
          -0.4
        ],
        "sizeMm": [
          24,
          12,
          2.4
        ]
      },
      "material": "pcb",
      "verified": false
    },
    {
      "componentId": "op12-loudspeaker",
      "mesh": "loudspeaker",
      "transform": {
        "positionMm": [
          18,
          -72,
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
    }
  ],
  "fasteners": [
    {
      "id": "op12-back-glass-adhesive",
      "componentId": "op12-back-glass",
      "kind": "adhesive",
      "count": 1,
      "verified": true,
      "notes": "Catalogue service note: the curved rear glass is softened before removal."
    },
    {
      "id": "op12-camera-bracket-screws",
      "componentId": "op12-camera-island",
      "kind": "screw",
      "count": 6,
      "tool": "Phillips screwdriver",
      "verified": true,
      "notes": "Catalogue service note: the circular camera bracket has 6x Phillips screws."
    }
  ],
  "connectors": [
    {
      "id": "battery-to-board",
      "fromComponentId": "op12-dual-battery",
      "toComponentId": "op12-motherboard",
      "kind": "b2b",
      "label": "Dual-cell battery flex to logic board",
      "verified": false,
      "notes": "Typical connection; connector pins are not verified in the profile."
    },
    {
      "id": "display-to-board",
      "fromComponentId": "op12-display",
      "toComponentId": "op12-motherboard",
      "kind": "zif",
      "label": "Display flex to logic board",
      "verified": false,
      "notes": "Typical connection; connector pins are not verified in the profile."
    },
    {
      "id": "camera-to-board",
      "fromComponentId": "op12-camera-island",
      "toComponentId": "op12-motherboard",
      "kind": "b2b",
      "label": "Camera island flex to logic board",
      "verified": false,
      "notes": "Typical connection; connector pins are not verified in the profile."
    },
    {
      "id": "op12-charging-conn",
      "fromComponentId": "op12-charging-port",
      "toComponentId": "op12-motherboard",
      "kind": "b2b",
      "label": "Charging sub-board to logic board",
      "pins": 24,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "op12-speaker-conn",
      "fromComponentId": "op12-loudspeaker",
      "toComponentId": "op12-motherboard",
      "kind": "spring",
      "label": "Speaker spring contacts to logic board",
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "op12-coil-conn",
      "fromComponentId": "op12-wireless-coil",
      "toComponentId": "op12-motherboard",
      "kind": "b2b",
      "label": "AIRVOOC wireless coil to logic board",
      "pins": 6,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    }
  ],
  "testPoints": [
    {
      "id": "bat-plus",
      "componentId": "op12-dual-battery",
      "label": "Battery B+",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        -2,
        20,
        0.8
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery voltage",
        "value": "3.87 V",
        "simulated": true
      },
      "notes": "Seeded on the profile battery; pad location is not verified."
    },
    {
      "id": "bat-minus",
      "componentId": "op12-dual-battery",
      "label": "Battery B-",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        4,
        20,
        0.8
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery return",
        "value": "0 V",
        "simulated": true
      },
      "notes": "Seeded on the profile battery; pad location is not verified."
    },
    {
      "id": "display-pwr",
      "componentId": "op12-display",
      "label": "Display supply rail",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        4,
        -76,
        4.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Display supply rail",
        "value": "3.30 V",
        "simulated": true
      },
      "notes": "Seeded on the profile display; pad location is not verified."
    },
    {
      "id": "display-gnd",
      "componentId": "op12-display",
      "label": "Display ground",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        -4,
        -76,
        4.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Display ground",
        "value": "0 V",
        "simulated": true
      },
      "notes": "Seeded on the profile display; pad location is not verified."
    }
  ],
  "assembly": [
    {
      "id": "fit-op12-display",
      "componentId": "op12-display",
      "title": "Seat the 2K ProXDR Display",
      "instruction": "Clean the mating surface, apply new adhesive, align the 2k proxdr display and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          3.82
        ],
        "sizeMm": [
          74.4,
          162.8,
          1.5
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-op12-loudspeaker",
      "componentId": "op12-loudspeaker",
      "title": "Seat the Bottom Loudspeaker",
      "instruction": "Align the bottom loudspeaker with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          18,
          -72,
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
      "id": "fit-op12-charging-port",
      "componentId": "op12-charging-port",
      "title": "Seat the USB-C Charging Port",
      "instruction": "Align the usb-c charging port with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -73,
          -0.4
        ],
        "sizeMm": [
          24,
          12,
          2.4
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-op12-motherboard",
      "componentId": "op12-motherboard",
      "title": "Seat the Snapdragon 8 Gen 3 Board",
      "instruction": "Align the snapdragon 8 gen 3 board with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          52,
          -0.6
        ],
        "sizeMm": [
          66,
          50,
          1.35
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-op12-vapor-chamber",
      "componentId": "op12-vapor-chamber",
      "title": "Seat the Cryo-velocity VC",
      "instruction": "Align the cryo-velocity vc with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          10,
          -0.2
        ],
        "sizeMm": [
          52,
          115,
          0.45
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-op12-dual-battery",
      "componentId": "op12-dual-battery",
      "title": "Seat the 5400mAh Dual Battery",
      "instruction": "Clean the mating surface, apply new adhesive, align the 5400mah dual battery and press evenly around the edge.",
      "tool": "Plastic card or tweezers; do not puncture the cell",
      "safety": "Do not puncture, bend or heat the battery. Disconnect it before removal.",
      "footprint": {
        "positionMm": [
          -6,
          -16,
          -0.8
        ],
        "sizeMm": [
          45,
          92,
          5.6
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-op12-wireless-coil",
      "componentId": "op12-wireless-coil",
      "title": "Seat the AIRVOOC Wireless Coil",
      "instruction": "Align the airvooc wireless coil with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -10,
          1.8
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
      "id": "fit-op12-camera-island",
      "componentId": "op12-camera-island",
      "title": "Seat the Hasselblad Camera Island",
      "instruction": "Align the hasselblad camera island with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          -14,
          48,
          -4.6
        ],
        "sizeMm": [
          44,
          44,
          3.8
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-op12-back-glass",
      "componentId": "op12-back-glass",
      "title": "Seat the Curved Rear Glass",
      "instruction": "Clean the mating surface, apply new adhesive, align the curved rear glass and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          -4.1
        ],
        "sizeMm": [
          74.6,
          163,
          0.95
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    }
  ],
  "lesson": [
    {
      "id": "meet-oneplus-12",
      "title": "Meet the OnePlus 12",
      "body": "A 6.82-inch 2K ProXDR 120Hz LTPO OLED phone with the Snapdragon 8 Gen 3 chipset and a 5,400 mAh dual-cell battery. This profile measures 75.8 x 164.3 x 9.15 mm.",
      "componentIds": [
        "op12-frame",
        "op12-display",
        "op12-back-glass"
      ]
    },
    {
      "id": "op12-display",
      "title": "Curved display",
      "body": "The 6.82-inch curved LTPO OLED display sits at the front (+Z) with Gorilla Glass Victus 2. It is the last part removed in the profile extraction order.",
      "componentIds": [
        "op12-display",
        "op12-frame"
      ]
    },
    {
      "id": "op12-cameras",
      "title": "Hasselblad camera island",
      "body": "The round camera island at the top-left of the back holds the 50MP main, 64MP 3x periscope and 48MP ultra-wide cameras. The catalogue note lists 6x Phillips screws on the camera grounding bracket.",
      "componentIds": [
        "op12-camera-island",
        "op12-back-glass"
      ]
    },
    {
      "id": "op12-power",
      "title": "Dual-cell battery",
      "body": "The 5,400 mAh dual-cell pack supports 100W SUPERVOOC wired charging and 50W AIRVOOC wireless charging through the separate wireless coil. It sits in the middle of the frame behind the display.",
      "componentIds": [
        "op12-dual-battery",
        "op12-wireless-coil",
        "op12-frame"
      ]
    },
    {
      "id": "op12-board-thermal",
      "title": "Logic board and heat spreader",
      "body": "The Snapdragon 8 Gen 3 board sits in the upper part of the phone. A large vapor chamber spreads heat across the middle of the frame.",
      "componentIds": [
        "op12-motherboard",
        "op12-vapor-chamber"
      ]
    },
    {
      "id": "op12-limits",
      "title": "Safety and model limits",
      "body": "Soften the curved rear glass before prying. The profile now models ten parts: frame, rear glass, camera island, display, dual-cell battery, vapor chamber, logic board, AIRVOOC wireless coil, USB-C charging port and loudspeaker. Wireless coil, charging port and speaker geometry is derived, not measured service data. Separate camera sensors and the alert slider are shown as detail only.",
      "componentIds": [
        "op12-back-glass",
        "op12-frame"
      ],
      "note": "Phase 1 added charging, speaker and wireless coil; verify derived geometry against service data."
    },
    {
      "id": "op12-bottom-edge",
      "title": "Bottom edge",
      "body": "The USB-C charging sub-board sits at the bottom centre of the frame. The loudspeaker module is at the bottom right. Charging and speaker geometry is a derived estimate for training; verify it against service data.",
      "componentIds": [
        "op12-charging-port",
        "op12-loudspeaker"
      ]
    }
  ],
  "quiz": [
    {
      "componentId": "op12-display",
      "prompt": "Find the 2K ProXDR Display — the front screen assembly.",
      "hint": "It is the curved front panel at +Z, covering most of the front."
    },
    {
      "componentId": "op12-dual-battery",
      "prompt": "Find the 5400mAh Dual Battery — the part that stores power.",
      "hint": "It is the large dual-cell pack in the middle of the frame, behind the display."
    },
    {
      "componentId": "op12-camera-island",
      "prompt": "Find the Hasselblad Camera Island — the round rear camera block.",
      "hint": "It is the round camera module at the top-left corner of the back."
    },
    {
      "componentId": "op12-motherboard",
      "prompt": "Find the Snapdragon 8 Gen 3 Board — the main logic board.",
      "hint": "It sits in the upper part of the phone, above the battery."
    },
    {
      "componentId": "op12-back-glass",
      "prompt": "Find the Curved Rear Glass — the rear panel.",
      "hint": "It is the curved outer rear panel at -Z, softened before removal."
    },
    {
      "componentId": "op12-frame",
      "prompt": "Find the Aluminum Frame — the outer chassis.",
      "hint": "It is the outer metal body that holds the display, battery and board."
    },
    {
      "componentId": "op12-wireless-coil",
      "prompt": "Find the AIRVOOC Wireless Coil — the round induction coil.",
      "hint": "It is the round coil on the battery side of the midplate, behind the battery."
    },
    {
      "componentId": "op12-charging-port",
      "prompt": "Find the USB-C Charging Port — the bottom connector board.",
      "hint": "It sits at the bottom centre of the frame where the cable plugs in."
    },
    {
      "componentId": "op12-loudspeaker",
      "prompt": "Find the Bottom Loudspeaker — the audio module.",
      "hint": "It is the small module at the bottom right of the frame."
    }
  ],
  "missions": [
    {
      "id": "battery-voltage",
      "title": "Measure the battery voltage",
      "summary": "Use the multimeter to read the dual-cell battery in this training simulation.",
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
            "testPointId": "bat-minus"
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
            "testPointId": "bat-plus"
          }
        }
      ],
      "readings": [
        {
          "label": "Battery voltage",
          "value": "3.87 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the battery reads 3.87 V. A real measurement depends on charge state and cell health.",
      "safety": [
        "Never short the battery terminals with the probes."
      ]
    },
    {
      "id": "display-rail",
      "title": "Check the display supply rail",
      "summary": "Probe the display supply and ground test points with the multimeter.",
      "level": "intermediate",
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
            "testPointId": "display-gnd"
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
            "testPointId": "display-pwr"
          }
        }
      ],
      "readings": [
        {
          "label": "Display supply rail",
          "value": "3.30 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the display rail reads 3.30 V. The real value depends on the powered state and panel design.",
      "safety": [
        "Power off the phone before touching the display flex."
      ]
    }
  ],
  "notes": [
    "Phase 1 update: profile expanded from 7 to 10 components (added AIRVOOC wireless coil, USB-C charging port and loudspeaker).",
    "New part geometry is derived and marked verified: false; connector pin counts and test points are training seeds.",
    "Separate camera sensors and the alert slider remain detail meshes, not service parts."
  ]
};
