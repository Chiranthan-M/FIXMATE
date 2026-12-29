import type { LabManifest } from '../manifestSchema';

/** Authored lab manifest. Phase 0 seed, updated in Phase 1 with added profile parts. */
export const SAMSUNG_GALAXY_M31S_MANIFEST: LabManifest = {
  "schemaVersion": 1,
  "deviceId": "samsung-galaxy-m31s",
  "profileKey": "samsung-galaxy-m31s",
  "profileId": "samsung-galaxy-m31s",
  "tier": "authored",
  "brand": "Samsung",
  "displayName": "Samsung Galaxy M31s",
  "releaseYear": 2020,
  "dimensionsMm": {
    "width": 74.4,
    "height": 159.3,
    "thickness": 9.3,
    "massGrams": 203
  },
  "sources": [
    {
      "kind": "manufacturer-spec",
      "title": "Samsung Galaxy M31s published specifications (display, Exynos 9611, battery, cameras, dimensions, mass)",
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
      "title": "FixMate catalogue record: samsung-galaxy-m31s",
      "usedFor": [
        "catalogue specs",
        "service notes"
      ]
    },
    {
      "kind": "studio-profile",
      "title": "FixMate 3D profile: samsung-galaxy-m31s",
      "usedFor": [
        "component geometry",
        "fastener and connector flags"
      ]
    },
    {
      "kind": "estimate",
      "title": "FixMate Phase 1 derived layout: Galaxy M31s charging sub-board and loudspeaker",
      "usedFor": [
        "derived part geometry",
        "estimated component placement"
      ]
    }
  ],
  "safety": [
    "Heat the Glasstic back panel perimeter to 75 C and pry with plastic picks. Do not use metal tools on the plastic shell.",
    "Disconnect the side fingerprint ribbon before lifting the back cover.",
    "Power off the phone and disconnect the battery before any other internal work."
  ],
  "parts": [
    {
      "componentId": "m31s-chassis",
      "mesh": "frame",
      "transform": {
        "positionMm": [
          0,
          0,
          0
        ],
        "sizeMm": [
          74.4,
          159.3,
          9.3
        ]
      },
      "material": "polymer",
      "verified": true
    },
    {
      "componentId": "m31s-back-cover",
      "mesh": "rear-cover",
      "transform": {
        "positionMm": [
          0,
          0,
          -4.22
        ],
        "sizeMm": [
          73.2,
          158,
          0.85
        ]
      },
      "material": "polymer",
      "verified": true
    },
    {
      "componentId": "m31s-fingerprint-sensor",
      "mesh": "sensor-flex",
      "transform": {
        "positionMm": [
          36.2,
          22,
          -2
        ],
        "sizeMm": [
          4.5,
          16,
          0.6
        ]
      },
      "material": "pcb",
      "verified": false
    },
    {
      "componentId": "m31s-battery",
      "mesh": "battery",
      "transform": {
        "positionMm": [
          -7,
          -18,
          -1
        ],
        "sizeMm": [
          48,
          86,
          6
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "m31s-motherboard",
      "mesh": "logic-board",
      "transform": {
        "positionMm": [
          2,
          50,
          -1
        ],
        "sizeMm": [
          62,
          48,
          1.2
        ]
      },
      "material": "pcb",
      "verified": true
    },
    {
      "componentId": "m31s-camera-module",
      "mesh": "camera-module",
      "transform": {
        "positionMm": [
          -16,
          52,
          -2
        ],
        "sizeMm": [
          28,
          36,
          4.5
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "m31s-display",
      "mesh": "display-panel",
      "transform": {
        "positionMm": [
          0,
          0,
          3.92
        ],
        "sizeMm": [
          72.8,
          157.5,
          1.45
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "m31s-charging-board",
      "mesh": "charging-port",
      "transform": {
        "positionMm": [
          4,
          -69,
          -0.6
        ],
        "sizeMm": [
          28,
          18,
          1.2
        ]
      },
      "material": "pcb",
      "verified": false
    },
    {
      "componentId": "m31s-speaker",
      "mesh": "loudspeaker",
      "transform": {
        "positionMm": [
          18,
          -70,
          -0.8
        ],
        "sizeMm": [
          24,
          11,
          3.8
        ]
      },
      "material": "polymer",
      "verified": false
    }
  ],
  "fasteners": [
    {
      "id": "m31s-back-cover-adhesive",
      "componentId": "m31s-back-cover",
      "kind": "adhesive",
      "count": 1,
      "verified": true,
      "notes": "Catalogue service note: heat the back panel perimeter to 75 C and pry with plastic picks."
    },
    {
      "id": "m31s-fingerprint-flex",
      "componentId": "m31s-fingerprint-sensor",
      "kind": "press-connector",
      "count": 1,
      "verified": true,
      "notes": "Catalogue service note: disconnect the side fingerprint ribbon before lifting the back cover."
    },
    {
      "id": "m31s-midframe-screws",
      "componentId": "m31s-chassis",
      "kind": "screw",
      "count": 16,
      "tool": "Phillips #00 screwdriver",
      "verified": true,
      "notes": "Catalogue service note: 16x Phillips #00 screws secure the inner plastic midframe."
    }
  ],
  "connectors": [
    {
      "id": "battery-to-board",
      "fromComponentId": "m31s-battery",
      "toComponentId": "m31s-motherboard",
      "kind": "b2b",
      "label": "Battery flex to logic board",
      "verified": false,
      "notes": "Typical connection; connector pins are not verified in the profile."
    },
    {
      "id": "display-to-board",
      "fromComponentId": "m31s-display",
      "toComponentId": "m31s-motherboard",
      "kind": "zif",
      "label": "Display flex to logic board",
      "verified": false,
      "notes": "Typical connection; connector pins are not verified in the profile."
    },
    {
      "id": "camera-to-board",
      "fromComponentId": "m31s-camera-module",
      "toComponentId": "m31s-motherboard",
      "kind": "b2b",
      "label": "Quad camera flex to logic board",
      "verified": false,
      "notes": "Typical connection; connector pins are not verified in the profile."
    },
    {
      "id": "fingerprint-to-board",
      "fromComponentId": "m31s-fingerprint-sensor",
      "toComponentId": "m31s-motherboard",
      "kind": "zif",
      "label": "Fingerprint flex to logic board",
      "verified": false,
      "notes": "Typical connection; connector pins are not verified in the profile."
    },
    {
      "id": "charging-to-board",
      "fromComponentId": "m31s-charging-board",
      "toComponentId": "m31s-motherboard",
      "kind": "b2b",
      "label": "Charging sub-board flex to logic board",
      "pins": 24,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "speaker-to-board",
      "fromComponentId": "m31s-speaker",
      "toComponentId": "m31s-motherboard",
      "kind": "spring",
      "label": "Speaker spring contacts to logic board",
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    }
  ],
  "testPoints": [
    {
      "id": "bat-plus",
      "componentId": "m31s-battery",
      "label": "Battery B+",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        0,
        15,
        0.5
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery voltage",
        "value": "3.85 V",
        "simulated": true
      },
      "notes": "Seeded on the profile battery; pad location is not verified."
    },
    {
      "id": "bat-minus",
      "componentId": "m31s-battery",
      "label": "Battery B-",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        5,
        15,
        0.5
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
      "componentId": "m31s-display",
      "label": "Display supply rail",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        3,
        -70,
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
      "componentId": "m31s-display",
      "label": "Display ground",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        -3,
        -70,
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
      "id": "fit-m31s-display",
      "componentId": "m31s-display",
      "title": "Seat the Super AMOLED Display",
      "instruction": "Clean the mating surface, apply new adhesive, align the super amoled display and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          3.92
        ],
        "sizeMm": [
          72.8,
          157.5,
          1.45
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-m31s-camera-module",
      "componentId": "m31s-camera-module",
      "title": "Seat the 64MP Quad Camera",
      "instruction": "Align the 64mp quad camera with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          -16,
          52,
          -2
        ],
        "sizeMm": [
          28,
          36,
          4.5
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-m31s-motherboard",
      "componentId": "m31s-motherboard",
      "title": "Seat the Exynos 9611 Board",
      "instruction": "Align the exynos 9611 board with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          2,
          50,
          -1
        ],
        "sizeMm": [
          62,
          48,
          1.2
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-m31s-speaker",
      "componentId": "m31s-speaker",
      "title": "Seat the Bottom Loudspeaker",
      "instruction": "Align the bottom loudspeaker with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          18,
          -70,
          -0.8
        ],
        "sizeMm": [
          24,
          11,
          3.8
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-m31s-charging-board",
      "componentId": "m31s-charging-board",
      "title": "Seat the USB-C Charging Sub-Board",
      "instruction": "Align the usb-c charging sub-board with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          4,
          -69,
          -0.6
        ],
        "sizeMm": [
          28,
          18,
          1.2
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-m31s-battery",
      "componentId": "m31s-battery",
      "title": "Seat the 6000mAh Battery",
      "instruction": "Clean the mating surface, apply new adhesive, align the 6000mah battery and press evenly around the edge.",
      "tool": "Plastic card or tweezers; do not puncture the cell",
      "safety": "Do not puncture, bend or heat the battery. Disconnect it before removal.",
      "footprint": {
        "positionMm": [
          -7,
          -18,
          -1
        ],
        "sizeMm": [
          48,
          86,
          6
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-m31s-fingerprint-sensor",
      "componentId": "m31s-fingerprint-sensor",
      "title": "Seat the Fingerprint Flex",
      "instruction": "Seat the fingerprint flex, then press the connector flat until it clicks.",
      "tool": "Spudger and ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          36.2,
          22,
          -2
        ],
        "sizeMm": [
          4.5,
          16,
          0.6
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-m31s-back-cover",
      "componentId": "m31s-back-cover",
      "title": "Seat the Glasstic Back Panel",
      "instruction": "Clean the mating surface, apply new adhesive, align the glasstic back panel and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          -4.22
        ],
        "sizeMm": [
          73.2,
          158,
          0.85
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    }
  ],
  "lesson": [
    {
      "id": "meet-m31s",
      "title": "Meet the Galaxy M31s",
      "body": "A 6.5-inch Super AMOLED Infinity-O phone with the Exynos 9611 chipset and a 6,000 mAh battery. This profile measures 74.4 x 159.3 x 9.3 mm and uses a Glasstic polycarbonate rear cover.",
      "componentIds": [
        "m31s-chassis",
        "m31s-display",
        "m31s-back-cover"
      ]
    },
    {
      "id": "m31s-display",
      "title": "Display",
      "body": "The 6.5-inch Super AMOLED panel runs at 2400 x 1080 and uses Gorilla Glass 3. It sits at the front (+Z) of the plastic midframe.",
      "componentIds": [
        "m31s-display",
        "m31s-chassis"
      ]
    },
    {
      "id": "m31s-battery",
      "title": "Battery",
      "body": "The 6,000 mAh battery supports 25W fast charging. It sits in the lower middle of the frame and is the largest part inside the phone.",
      "componentIds": [
        "m31s-battery"
      ]
    },
    {
      "id": "m31s-board-camera",
      "title": "Logic board, cameras and fingerprint",
      "body": "The Exynos 9611 board sits in the upper part of the phone. The 64MP quad camera module is beside it, and the fingerprint flex runs along the right edge to a side-mounted sensor.",
      "componentIds": [
        "m31s-motherboard",
        "m31s-camera-module",
        "m31s-fingerprint-sensor"
      ]
    },
    {
      "id": "m31s-opening",
      "title": "Opening order",
      "body": "Heat the back panel perimeter to 75 C and pry with plastic picks. Disconnect the fingerprint ribbon carefully before lifting the cover. The inner plastic midframe is held by 16 Phillips #00 screws. A USB-C charging sub-board and 3.5 mm headphone jack flex run along the bottom edge.",
      "componentIds": [
        "m31s-back-cover",
        "m31s-fingerprint-sensor",
        "m31s-chassis"
      ]
    },
    {
      "id": "m31s-limits",
      "title": "Safety and model limits",
      "body": "Disconnect the battery before other internal work. The profile now models nine parts: chassis, back cover, fingerprint flex, battery, logic board, camera module, display, USB-C charging sub-board and loudspeaker. The charging sub-board and speaker geometry is derived, not measured service data; verify it against service data before repair.",
      "componentIds": [
        "m31s-display",
        "m31s-back-cover"
      ],
      "note": "Phase 1 added the charging sub-board and speaker; verify derived geometry against service data."
    },
    {
      "id": "m31s-bottom-edge",
      "title": "Bottom edge",
      "body": "The USB-C charging sub-board and 3.5 mm headphone jack sit at the bottom edge of the frame. The loudspeaker module is at the bottom right. Both envelopes are derived estimates for training; verify them against service data.",
      "componentIds": [
        "m31s-charging-board",
        "m31s-speaker"
      ]
    }
  ],
  "quiz": [
    {
      "componentId": "m31s-display",
      "prompt": "Find the Super AMOLED Display — the front screen assembly.",
      "hint": "It is the front glass and panel at +Z, covering most of the front."
    },
    {
      "componentId": "m31s-battery",
      "prompt": "Find the 6000mAh Battery — the part that stores power.",
      "hint": "It is the large pack in the lower middle of the frame."
    },
    {
      "componentId": "m31s-motherboard",
      "prompt": "Find the Exynos 9611 Board — the main logic board.",
      "hint": "It sits in the upper part of the phone, above the battery."
    },
    {
      "componentId": "m31s-camera-module",
      "prompt": "Find the 64MP Quad Camera — the rear camera block.",
      "hint": "It is the camera module at the top of the back, next to the logic board."
    },
    {
      "componentId": "m31s-back-cover",
      "prompt": "Find the Glasstic Back Panel — the rear cover.",
      "hint": "It is the outer rear cover at -Z, held by adhesive around the edge."
    },
    {
      "componentId": "m31s-fingerprint-sensor",
      "prompt": "Find the Fingerprint Flex — the side-mounted fingerprint sensor.",
      "hint": "It sits along the right edge of the phone as a narrow flex."
    },
    {
      "componentId": "m31s-charging-board",
      "prompt": "Find the USB-C Charging Sub-Board — the bottom charging flex.",
      "hint": "It is the narrow board at the bottom edge, beside the 3.5 mm audio jack opening."
    },
    {
      "componentId": "m31s-speaker",
      "prompt": "Find the Bottom Loudspeaker — the audio module.",
      "hint": "It sits at the bottom right of the frame, next to the charging sub-board."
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
          "value": "3.85 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the battery reads 3.85 V. A real measurement depends on charge state and cell health.",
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
        "Power off the phone before touching the display assembly."
      ]
    }
  ],
  "notes": [
    "Phase 1 update: profile expanded from 7 to 9 components (added USB-C charging sub-board and bottom loudspeaker).",
    "New part geometry is derived and marked verified: false; connector pin counts and test points are training seeds.",
    "The 16 Phillips #00 midframe screws are listed from the catalogue service note; screw positions are not modelled individually."
  ]
};
