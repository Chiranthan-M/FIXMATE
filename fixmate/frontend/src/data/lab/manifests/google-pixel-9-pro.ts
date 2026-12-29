import type { LabManifest } from '../manifestSchema';

/** Authored lab manifest. Phase 0 seed, updated in Phase 1 with added profile parts. */
export const GOOGLE_PIXEL_9_PRO_MANIFEST: LabManifest = {
  "schemaVersion": 1,
  "deviceId": "google-pixel-9-pro",
  "profileKey": "google-pixel-9-pro",
  "profileId": "pixel-9-pro",
  "tier": "authored",
  "brand": "Google",
  "displayName": "Google Pixel 9 Pro",
  "releaseYear": 2024,
  "dimensionsMm": {
    "width": 72,
    "height": 152.8,
    "thickness": 8.5,
    "massGrams": 199
  },
  "sources": [
    {
      "kind": "manufacturer-spec",
      "title": "Google Pixel 9 Pro published specifications (display, Tensor G4, battery, cameras, dimensions, mass)",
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
      "title": "FixMate catalogue record: google-pixel-9-pro",
      "usedFor": [
        "catalogue specs",
        "service notes"
      ]
    },
    {
      "kind": "studio-profile",
      "title": "FixMate 3D profile: pixel-9-pro",
      "usedFor": [
        "component geometry",
        "fastener and connector flags"
      ]
    },
    {
      "kind": "estimate",
      "title": "FixMate Phase 1 derived layout: Pixel 9 Pro SIM tray, back glass, logic board, wireless coil, charging port and speaker",
      "usedFor": [
        "derived part geometry",
        "estimated component placement"
      ]
    }
  ],
  "safety": [
    "Power off the phone and disconnect the battery before real repair work.",
    "Heat the display perimeter evenly to soften adhesive before lifting the panel.",
    "Use an ESD-safe mat and grounded wrist strap for board work."
  ],
  "parts": [
    {
      "componentId": "pixel-frame",
      "mesh": "frame",
      "transform": {
        "positionMm": [
          0,
          0,
          0
        ],
        "sizeMm": [
          72,
          152.8,
          8.5
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "pixel-visor-bar",
      "mesh": "visor-bar",
      "transform": {
        "positionMm": [
          0,
          48,
          -5.5
        ],
        "sizeMm": [
          68,
          26.5,
          3.4
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "pixel-battery",
      "mesh": "battery",
      "transform": {
        "positionMm": [
          -6,
          -16,
          -0.8
        ],
        "sizeMm": [
          44,
          86,
          5.2
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "pixel-display",
      "mesh": "display-panel",
      "transform": {
        "positionMm": [
          0,
          0,
          3.52
        ],
        "sizeMm": [
          70.5,
          151.2,
          1.45
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "tensor-g4",
      "mesh": "chip",
      "transform": {
        "positionMm": [
          14,
          12,
          -0.75
        ],
        "sizeMm": [
          12.2,
          11.5,
          0.4
        ]
      },
      "material": "silicon",
      "verified": true
    },
    {
      "componentId": "pixel-sim-tray",
      "mesh": "sim-tray",
      "transform": {
        "positionMm": [
          -24,
          -71,
          0
        ],
        "sizeMm": [
          12,
          10,
          1.2
        ]
      },
      "material": "metal",
      "verified": false
    },
    {
      "componentId": "pixel-back-glass",
      "mesh": "back-glass",
      "transform": {
        "positionMm": [
          0,
          0,
          -3.8
        ],
        "sizeMm": [
          71.2,
          152,
          0.85
        ]
      },
      "material": "glass",
      "verified": false
    },
    {
      "componentId": "pixel-wireless-coil",
      "mesh": "wireless-coil",
      "transform": {
        "positionMm": [
          0,
          -8,
          1.85
        ],
        "sizeMm": [
          50,
          50,
          0.45
        ]
      },
      "material": "copper",
      "verified": false
    },
    {
      "componentId": "pixel-motherboard",
      "mesh": "logic-board",
      "transform": {
        "positionMm": [
          19.5,
          10,
          0
        ],
        "sizeMm": [
          24,
          100,
          1.3
        ]
      },
      "material": "pcb",
      "verified": false
    },
    {
      "componentId": "pixel-charging-port",
      "mesh": "charging-port",
      "transform": {
        "positionMm": [
          0,
          -68.5,
          -0.4
        ],
        "sizeMm": [
          22,
          12,
          2.4
        ]
      },
      "material": "pcb",
      "verified": false
    },
    {
      "componentId": "pixel-speaker",
      "mesh": "loudspeaker",
      "transform": {
        "positionMm": [
          20,
          -68,
          -0.8
        ],
        "sizeMm": [
          22,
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
      "id": "pixel-display-adhesive",
      "componentId": "pixel-display",
      "kind": "adhesive",
      "count": 1,
      "verified": true,
      "notes": "Catalogue service note: the display separates first with perimeter heating."
    },
    {
      "id": "pixel-sim-tray-eject",
      "componentId": "pixel-sim-tray",
      "kind": "slide",
      "count": 1,
      "verified": true,
      "notes": "Catalogue service note: eject the SIM tray before internal disassembly."
    },
    {
      "id": "pixel-back-glass-adhesive",
      "componentId": "pixel-back-glass",
      "kind": "adhesive",
      "count": 1,
      "verified": false,
      "notes": "Typical perimeter adhesive for a rear glass panel; not verified for this profile."
    }
  ],
  "connectors": [
    {
      "id": "pixel-battery-conn",
      "fromComponentId": "pixel-battery",
      "toComponentId": "pixel-motherboard",
      "kind": "b2b",
      "label": "Battery connector to logic board",
      "pins": 8,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "pixel-display-conn",
      "fromComponentId": "pixel-display",
      "toComponentId": "pixel-motherboard",
      "kind": "zif",
      "label": "Display flex to logic board",
      "pins": 40,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "pixel-visor-conn",
      "fromComponentId": "pixel-visor-bar",
      "toComponentId": "pixel-motherboard",
      "kind": "b2b",
      "label": "Camera visor flex to logic board",
      "pins": 60,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "pixel-charging-conn",
      "fromComponentId": "pixel-charging-port",
      "toComponentId": "pixel-motherboard",
      "kind": "b2b",
      "label": "Charging sub-board to logic board",
      "pins": 24,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "pixel-speaker-conn",
      "fromComponentId": "pixel-speaker",
      "toComponentId": "pixel-motherboard",
      "kind": "spring",
      "label": "Speaker spring contacts to logic board",
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    },
    {
      "id": "pixel-coil-conn",
      "fromComponentId": "pixel-wireless-coil",
      "toComponentId": "pixel-motherboard",
      "kind": "b2b",
      "label": "Wireless coil to logic board",
      "pins": 6,
      "verified": false,
      "notes": "Typical connection; pin count and routing are not verified."
    }
  ],
  "testPoints": [
    {
      "id": "bat-plus",
      "componentId": "pixel-battery",
      "label": "Battery B+",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        -2,
        10,
        1
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery voltage",
        "value": "3.95 V",
        "simulated": true
      },
      "notes": "Seeded on the profile battery; pad location is not verified."
    },
    {
      "id": "bat-minus",
      "componentId": "pixel-battery",
      "label": "Battery B-",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        4,
        10,
        1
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
      "id": "pixel-usbc-vbus",
      "componentId": "pixel-charging-port",
      "label": "USB-C VBUS",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        5,
        -68.5,
        -0.4
      ],
      "verified": false,
      "trainingReading": {
        "label": "USB-C VBUS",
        "value": "5.04 V",
        "simulated": true
      },
      "notes": "Training seed; pad location and reading are not verified."
    },
    {
      "id": "pixel-usbc-gnd",
      "componentId": "pixel-charging-port",
      "label": "USB-C ground",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        -5,
        -68.5,
        -0.4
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
      "id": "fit-pixel-speaker",
      "componentId": "pixel-speaker",
      "title": "Seat the Bottom Loudspeaker",
      "instruction": "Align the bottom loudspeaker with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          20,
          -68,
          -0.8
        ],
        "sizeMm": [
          22,
          11,
          3.4
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-pixel-charging-port",
      "componentId": "pixel-charging-port",
      "title": "Seat the USB-C Charging Port",
      "instruction": "Align the usb-c charging port with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -68.5,
          -0.4
        ],
        "sizeMm": [
          22,
          12,
          2.4
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-pixel-motherboard",
      "componentId": "pixel-motherboard",
      "title": "Seat the Tensor G4 Board",
      "instruction": "Align the tensor g4 board with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          19.5,
          10,
          0
        ],
        "sizeMm": [
          24,
          100,
          1.3
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-pixel-wireless-coil",
      "componentId": "pixel-wireless-coil",
      "title": "Seat the Wireless Charging Coil",
      "instruction": "Align the wireless charging coil with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -8,
          1.85
        ],
        "sizeMm": [
          50,
          50,
          0.45
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-pixel-back-glass",
      "componentId": "pixel-back-glass",
      "title": "Seat the Obsidian Back Glass",
      "instruction": "Align the obsidian back glass with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          0,
          -3.8
        ],
        "sizeMm": [
          71.2,
          152,
          0.85
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-pixel-display",
      "componentId": "pixel-display",
      "title": "Seat the Super Actua Display",
      "instruction": "Clean the mating surface, apply new adhesive, align the super actua display and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          3.52
        ],
        "sizeMm": [
          70.5,
          151.2,
          1.45
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-pixel-battery",
      "componentId": "pixel-battery",
      "title": "Seat the 4700mAh Battery",
      "instruction": "Clean the mating surface, apply new adhesive, align the 4700mah battery and press evenly around the edge.",
      "tool": "Plastic card or tweezers; do not puncture the cell",
      "safety": "Do not puncture, bend or heat the battery. Disconnect it before removal.",
      "footprint": {
        "positionMm": [
          -6,
          -16,
          -0.8
        ],
        "sizeMm": [
          44,
          86,
          5.2
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": false
    },
    {
      "id": "fit-pixel-visor-bar",
      "componentId": "pixel-visor-bar",
      "title": "Seat the Camera Visor Bar",
      "instruction": "Align the camera visor bar with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          48,
          -5.5
        ],
        "sizeMm": [
          68,
          26.5,
          3.4
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-pixel-sim-tray",
      "componentId": "pixel-sim-tray",
      "title": "Seat the SIM Tray",
      "instruction": "Slide the sim tray into its slot until it sits flush.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          -24,
          -71,
          0
        ],
        "sizeMm": [
          12,
          10,
          1.2
        ]
      },
      "fasten": "slide",
      "holdMs": 450,
      "verified": false
    }
  ],
  "lesson": [
    {
      "id": "meet-pixel-9-pro",
      "title": "Meet the Pixel 9 Pro",
      "body": "A 6.3-inch Super Actua LTPO OLED phone with the Google Tensor G4 chipset. This profile measures 72 x 152.8 x 8.5 mm. The body uses a recycled aluminum frame and a matte glass back.",
      "componentIds": [
        "pixel-frame",
        "pixel-display",
        "pixel-battery"
      ]
    },
    {
      "id": "pixel-display",
      "title": "Display",
      "body": "The 6.3-inch LTPO OLED runs at 1-120 Hz and uses Gorilla Glass Victus 2. The catalogue note says the display separates first with perimeter heating.",
      "componentIds": [
        "pixel-display",
        "pixel-frame"
      ]
    },
    {
      "id": "pixel-visor",
      "title": "Camera visor",
      "body": "The floating visor bar at the top of the back holds the 50MP main camera, 48MP ultra-wide camera and 48MP 5x telephoto camera. The profile models the visor as one camera part.",
      "componentIds": [
        "pixel-visor-bar",
        "pixel-frame"
      ]
    },
    {
      "id": "pixel-battery-board",
      "title": "Battery and processor",
      "body": "The 4,700 mAh battery uses a pull-tab adhesive strip and sits behind the display. The Tensor G4 SoC is modelled as an inspection layer on the pixel-motherboard logic board, not as a separate service part.",
      "componentIds": [
        "pixel-battery",
        "tensor-g4"
      ]
    },
    {
      "id": "pixel-limits",
      "title": "Safety and model limits",
      "body": "The catalogue note says to eject the SIM tray and that Torx T5 screws secure the central thermal midplate. Phase 1 adds the SIM tray, back glass, logic board, wireless coil, charging port and speaker. The midplate and its Torx T5 screws are still not modelled, so verify the back panel, board layout and derived part envelopes against service data before repair.",
      "componentIds": [
        "pixel-display",
        "pixel-frame"
      ],
      "note": "Phase 1 added the missing service parts; midplate screws remain unmodelled."
    },
    {
      "id": "pixel-rear-internals",
      "title": "Rear glass, logic board and coil",
      "body": "The matte Obsidian back glass covers the battery and the wireless charging coil. The Tensor G4 logic board runs along the right side of the frame. These enclosures and the board position are derived estimates for training.",
      "componentIds": [
        "pixel-back-glass",
        "pixel-motherboard",
        "pixel-wireless-coil",
        "pixel-battery"
      ]
    },
    {
      "id": "pixel-bottom-edge",
      "title": "Bottom edge and SIM tray",
      "body": "The SIM tray ejects from the bottom edge to the left of the USB-C port. The charging sub-board sits at the bottom centre and the loudspeaker sits to the right. Tray, charging and speaker geometry is derived and unverified.",
      "componentIds": [
        "pixel-sim-tray",
        "pixel-charging-port",
        "pixel-speaker"
      ]
    }
  ],
  "quiz": [
    {
      "componentId": "pixel-display",
      "prompt": "Find the Super Actua Display — the front screen.",
      "hint": "It is the front glass and panel at +Z, covering most of the front face."
    },
    {
      "componentId": "pixel-battery",
      "prompt": "Find the 4700mAh Battery — the part that stores power.",
      "hint": "It is the large pack below the camera visor and behind the display."
    },
    {
      "componentId": "pixel-visor-bar",
      "prompt": "Find the Camera Visor Bar — the rear camera bar.",
      "hint": "It is the wide horizontal bar across the top of the back."
    },
    {
      "componentId": "pixel-frame",
      "prompt": "Find the Aluminum Midframe — the outer frame.",
      "hint": "It is the outer metal body that holds the display, battery and visor."
    },
    {
      "componentId": "pixel-sim-tray",
      "prompt": "Find the SIM Tray — the removable card tray.",
      "hint": "It pulls out from the bottom edge, to the left of the USB-C port."
    },
    {
      "componentId": "pixel-back-glass",
      "prompt": "Find the Obsidian Back Glass — the rear panel.",
      "hint": "It is the large matte glass panel at the back (-Z) of the phone."
    },
    {
      "componentId": "pixel-wireless-coil",
      "prompt": "Find the Wireless Charging Coil — the round induction coil.",
      "hint": "It sits on the battery side behind the battery, under the back glass."
    },
    {
      "componentId": "pixel-motherboard",
      "prompt": "Find the Tensor G4 Board — the main logic board.",
      "hint": "It is the tall PCB on the right side inside the frame."
    },
    {
      "componentId": "pixel-charging-port",
      "prompt": "Find the USB-C Charging Port — the bottom connector board.",
      "hint": "It sits at the bottom centre, between the SIM tray and the speaker."
    },
    {
      "componentId": "pixel-speaker",
      "prompt": "Find the Bottom Loudspeaker — the audio module.",
      "hint": "It is the small module at the bottom right, beside the charging port."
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
          "value": "3.95 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the battery reads 3.95 V. A real measurement depends on charge state and cell health.",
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
            "testPointId": "pixel-usbc-vbus"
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
            "testPointId": "pixel-usbc-gnd"
          }
        }
      ],
      "readings": [
        {
          "label": "USB-C input voltage",
          "value": "5.04 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the USB-C input reads 5.04 V. A real reading depends on the charger, cable and charge state.",
      "safety": [
        "Check the cable and port for debris or damage before connecting a charger."
      ],
      "estimatedMinutes": 4
    }
  ],
  "notes": [
    "Phase 1 update: profile expanded from 5 to 11 components (added SIM tray, back glass, wireless coil, logic board, charging port and speaker).",
    "New part geometry is derived and marked verified: false; connector pin counts and test points are training seeds.",
    "The thermal midplate and its Torx T5 screws remain unmodelled."
  ]
};
