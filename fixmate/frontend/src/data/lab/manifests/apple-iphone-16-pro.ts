import type { LabManifest } from '../manifestSchema';

/** Authored lab manifest seed (Phase 0). Generated from the FixMate profile, then maintained by hand. */
export const APPLE_IPHONE_16_PRO_MANIFEST: LabManifest = {
  "schemaVersion": 1,
  "deviceId": "apple-iphone-16-pro",
  "profileKey": "apple-iphone-16-pro",
  "profileId": "iphone-16-pro-provisional",
  "tier": "authored",
  "brand": "Apple",
  "displayName": "iPhone 16 Pro",
  "releaseYear": 2024,
  "dimensionsMm": {
    "width": 71.45,
    "height": 149.61,
    "thickness": 8.25,
    "massGrams": 199
  },
  "sources": [
    {
      "kind": "manufacturer-spec",
      "title": "Apple iPhone 16 Pro technical specifications (display, chip, cameras, battery, dimensions, mass)",
      "usedFor": [
        "display",
        "processor",
        "cameras",
        "battery",
        "dimensions",
        "mass"
      ]
    },
    {
      "kind": "catalogue-record",
      "title": "FixMate catalogue record: apple-iphone-16-pro",
      "usedFor": [
        "catalogue specs",
        "service notes"
      ]
    },
    {
      "kind": "studio-profile",
      "title": "FixMate 3D profile: iphone-16-pro-provisional",
      "usedFor": [
        "component geometry",
        "fastener and connector flags"
      ]
    }
  ],
  "safety": [
    "Power off the phone and disconnect the battery B2B connector before removing other parts.",
    "The battery sits in a laser-welded steel casing. Do not puncture, bend or heat it.",
    "Warm the rear glass to soften adhesive before prying. Use an ESD-safe mat for board work."
  ],
  "parts": [
    {
      "componentId": "p2-screws",
      "mesh": "screw",
      "transform": {
        "positionMm": [
          0,
          -72.8,
          -3.8
        ],
        "sizeMm": [
          18,
          3.5,
          1
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "sim-tray",
      "mesh": "sim-tray",
      "transform": {
        "positionMm": [
          -35.2,
          -18,
          0
        ],
        "sizeMm": [
          12.2,
          18.4,
          1.4
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "back-glass",
      "mesh": "back-glass",
      "transform": {
        "positionMm": [
          0,
          0,
          -3.675
        ],
        "sizeMm": [
          70.3,
          148.4,
          0.9
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "battery-connector",
      "mesh": "battery-connector",
      "transform": {
        "positionMm": [
          10.2,
          -8.5,
          -0.65
        ],
        "sizeMm": [
          12,
          8.5,
          0.6
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "wireless-coil",
      "mesh": "wireless-coil",
      "transform": {
        "positionMm": [
          0,
          -8,
          -3.1
        ],
        "sizeMm": [
          54,
          54,
          0.65
        ]
      },
      "material": "copper",
      "verified": false
    },
    {
      "componentId": "rear-graphite",
      "mesh": "thermal-sheet",
      "transform": {
        "positionMm": [
          0,
          -6,
          -2.73
        ],
        "sizeMm": [
          58,
          112,
          0.08
        ]
      },
      "material": "polymer",
      "verified": false
    },
    {
      "componentId": "display-bracket",
      "mesh": "bracket",
      "transform": {
        "positionMm": [
          18.5,
          12,
          2.1
        ],
        "sizeMm": [
          16.5,
          18,
          0.3
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "display-flex",
      "mesh": "flex-cable",
      "transform": {
        "positionMm": [
          18.5,
          12,
          1.8
        ],
        "sizeMm": [
          14,
          32,
          0.18
        ]
      },
      "material": "polymer",
      "verified": true
    },
    {
      "componentId": "front-glass",
      "mesh": "front-glass",
      "transform": {
        "positionMm": [
          0,
          0,
          3.85
        ],
        "sizeMm": [
          70.3,
          148.4,
          0.55
        ]
      },
      "material": "glass",
      "verified": true
    },
    {
      "componentId": "camera-bracket",
      "mesh": "bracket",
      "transform": {
        "positionMm": [
          -15.5,
          52.5,
          -1.2
        ],
        "sizeMm": [
          37.5,
          39,
          0.35
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "camera-module",
      "mesh": "camera-module",
      "transform": {
        "positionMm": [
          -15.5,
          52.5,
          -2.2
        ],
        "sizeMm": [
          36.2,
          37.8,
          6.8
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "loudspeaker",
      "mesh": "loudspeaker",
      "transform": {
        "positionMm": [
          -18.2,
          -61.5,
          -1.45
        ],
        "sizeMm": [
          28.5,
          21,
          4.8
        ]
      },
      "material": "polymer",
      "verified": true
    },
    {
      "componentId": "taptic-engine",
      "mesh": "haptic-motor",
      "transform": {
        "positionMm": [
          18,
          -61.5,
          -1.6
        ],
        "sizeMm": [
          24.5,
          16.8,
          3.8
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "usbc-assembly",
      "mesh": "charging-port",
      "transform": {
        "positionMm": [
          0,
          -70,
          -1.2
        ],
        "sizeMm": [
          34,
          14.5,
          3.2
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "front-truedepth",
      "mesh": "sensor-array",
      "transform": {
        "positionMm": [
          0,
          64.2,
          1.5
        ],
        "sizeMm": [
          28.5,
          9.8,
          3.2
        ]
      },
      "material": "composite",
      "verified": true
    },
    {
      "componentId": "earpiece-speaker",
      "mesh": "earpiece-speaker",
      "transform": {
        "positionMm": [
          0,
          70,
          1.4
        ],
        "sizeMm": [
          22,
          8.5,
          2.8
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "motherboard",
      "mesh": "logic-board",
      "transform": {
        "positionMm": [
          19.4,
          8.5,
          -1.15
        ],
        "sizeMm": [
          24.8,
          92.5,
          1.35
        ]
      },
      "material": "pcb",
      "verified": true
    },
    {
      "componentId": "battery",
      "mesh": "battery",
      "transform": {
        "positionMm": [
          -13.25,
          -14,
          -1.65
        ],
        "sizeMm": [
          40.5,
          97.2,
          4.5
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "antenna-5g",
      "mesh": "antenna-array",
      "transform": {
        "positionMm": [
          0,
          0,
          -0.2
        ],
        "sizeMm": [
          66,
          140,
          0.25
        ]
      },
      "material": "polymer",
      "verified": false
    },
    {
      "componentId": "camera-control-flex",
      "mesh": "flex-cable",
      "transform": {
        "positionMm": [
          35,
          -24,
          0
        ],
        "sizeMm": [
          14.2,
          6.8,
          1.2
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "touch-digitizer",
      "mesh": "display-layer",
      "transform": {
        "positionMm": [
          0,
          0,
          3.515
        ],
        "sizeMm": [
          69.5,
          147.6,
          0.12
        ]
      },
      "material": "polymer",
      "verified": true
    },
    {
      "componentId": "oled-panel",
      "mesh": "display-layer",
      "transform": {
        "positionMm": [
          0,
          0,
          3.215
        ],
        "sizeMm": [
          69.1,
          147.2,
          0.48
        ]
      },
      "material": "silicon",
      "verified": false
    },
    {
      "componentId": "display-backing-plate",
      "mesh": "display-layer",
      "transform": {
        "positionMm": [
          0,
          0,
          2.825
        ],
        "sizeMm": [
          68,
          145,
          0.3
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "soc-a18-pro",
      "mesh": "chip",
      "transform": {
        "positionMm": [
          19.4,
          18,
          -0.7
        ],
        "sizeMm": [
          11.5,
          10.8,
          0.42
        ]
      },
      "material": "silicon",
      "verified": true
    },
    {
      "componentId": "ram-package",
      "mesh": "chip",
      "transform": {
        "positionMm": [
          19.4,
          18,
          -0.35
        ],
        "sizeMm": [
          12,
          11.2,
          0.35
        ]
      },
      "material": "silicon",
      "verified": true
    },
    {
      "componentId": "nand-storage",
      "mesh": "chip",
      "transform": {
        "positionMm": [
          19.4,
          -12,
          -0.7
        ],
        "sizeMm": [
          10,
          8,
          0.6
        ]
      },
      "material": "silicon",
      "verified": true
    },
    {
      "componentId": "rf-shields",
      "mesh": "shield-can",
      "transform": {
        "positionMm": [
          19.4,
          8.5,
          -0.45
        ],
        "sizeMm": [
          23.5,
          88,
          0.35
        ]
      },
      "material": "metal",
      "verified": true
    },
    {
      "componentId": "frame",
      "mesh": "frame",
      "transform": {
        "positionMm": [
          0,
          0,
          0
        ],
        "sizeMm": [
          71.45,
          149.61,
          8.25
        ]
      },
      "material": "metal",
      "verified": true
    }
  ],
  "fasteners": [
    {
      "id": "p2-screws",
      "componentId": "p2-screws",
      "kind": "screw",
      "count": 2,
      "tool": "Pentalobe P2 screwdriver",
      "torqueCnm": 8.5,
      "verified": true,
      "notes": "Catalogue note and profile: two bottom P2 Pentalobe screws."
    },
    {
      "id": "display-bracket-screw",
      "componentId": "display-bracket",
      "kind": "screw",
      "count": 1,
      "tool": "Tri-point Y000 screwdriver",
      "torqueCnm": 7,
      "verified": false,
      "notes": "Profile lists a Tri-point Y000 fastener on the display bracket; the exact count is not verified."
    },
    {
      "id": "camera-bracket-screw",
      "componentId": "camera-bracket",
      "kind": "screw",
      "count": 1,
      "tool": "Phillips #000 screwdriver",
      "torqueCnm": 6.5,
      "verified": false,
      "notes": "Profile lists a Phillips #000 fastener on the camera bracket; the exact count is not verified."
    },
    {
      "id": "back-glass-adhesive",
      "componentId": "back-glass",
      "kind": "adhesive",
      "count": 1,
      "verified": true,
      "notes": "Profile and catalogue note: the rear glass is bonded and needs heat to remove."
    },
    {
      "id": "front-glass-adhesive",
      "componentId": "front-glass",
      "kind": "adhesive",
      "count": 1,
      "verified": true,
      "notes": "Profile marks the front glass as bonded."
    },
    {
      "id": "battery-adhesive",
      "componentId": "battery",
      "kind": "adhesive",
      "count": 1,
      "verified": true,
      "notes": "Profile and catalogue note: the battery is secured with electrically debondable adhesive."
    }
  ],
  "connectors": [
    {
      "id": "battery-connector-to-board",
      "fromComponentId": "battery-connector",
      "toComponentId": "motherboard",
      "kind": "b2b",
      "label": "Battery B2B connector to logic board",
      "pins": 8,
      "verified": true,
      "notes": "Profile: 8-pin B2B battery connector."
    },
    {
      "id": "display-flex-to-board",
      "fromComponentId": "display-flex",
      "toComponentId": "motherboard",
      "kind": "b2b",
      "label": "Display flex to logic board",
      "pins": 40,
      "verified": true,
      "notes": "Profile: 40-pin display B2B connector."
    },
    {
      "id": "camera-to-board",
      "fromComponentId": "camera-module",
      "toComponentId": "motherboard",
      "kind": "b2b",
      "label": "Rear camera array to logic board",
      "pins": 64,
      "verified": true,
      "notes": "Profile: 64-pin camera B2B connector."
    },
    {
      "id": "charging-to-board",
      "fromComponentId": "usbc-assembly",
      "toComponentId": "motherboard",
      "kind": "b2b",
      "label": "USB-C assembly flex to logic board",
      "verified": false,
      "notes": "Typical layout; connector details are not verified for this profile."
    },
    {
      "id": "speaker-to-board",
      "fromComponentId": "loudspeaker",
      "toComponentId": "motherboard",
      "kind": "spring",
      "label": "Loudspeaker contacts to logic board",
      "verified": false,
      "notes": "Typical layout; contact arrangement is not verified."
    },
    {
      "id": "taptic-to-board",
      "fromComponentId": "taptic-engine",
      "toComponentId": "motherboard",
      "kind": "b2b",
      "label": "Taptic Engine flex to logic board",
      "verified": false,
      "notes": "Typical layout; connector details are not verified."
    },
    {
      "id": "truedepth-to-board",
      "fromComponentId": "front-truedepth",
      "toComponentId": "motherboard",
      "kind": "zif",
      "label": "TrueDepth sensor flex to logic board",
      "verified": false,
      "notes": "Typical layout; connector details are not verified."
    },
    {
      "id": "earpiece-to-board",
      "fromComponentId": "earpiece-speaker",
      "toComponentId": "motherboard",
      "kind": "spring",
      "label": "Earpiece contacts to logic board",
      "verified": false,
      "notes": "Typical layout; contact arrangement is not verified."
    },
    {
      "id": "coil-to-board",
      "fromComponentId": "wireless-coil",
      "toComponentId": "motherboard",
      "kind": "b2b",
      "label": "MagSafe coil flex to logic board",
      "verified": false,
      "notes": "Typical layout; connector details are not verified."
    },
    {
      "id": "antenna-to-board",
      "fromComponentId": "antenna-5g",
      "toComponentId": "motherboard",
      "kind": "coax",
      "label": "Antenna feed to logic board",
      "verified": false,
      "notes": "Typical layout; feed routing is not verified."
    },
    {
      "id": "battery-cell-to-connector",
      "fromComponentId": "battery",
      "toComponentId": "battery-connector",
      "kind": "b2b",
      "label": "Battery cell flex to B2B connector",
      "verified": false,
      "notes": "The cell flex and connector are modelled as separate profile parts; the joint is not verified."
    }
  ],
  "testPoints": [
    {
      "id": "bat-plus",
      "componentId": "battery-connector",
      "label": "Battery B+",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        8.2,
        -11.5,
        0.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery voltage",
        "value": "3.86 V",
        "simulated": true
      },
      "notes": "Seeded near the battery B2B connector; pad location is not verified."
    },
    {
      "id": "bat-minus",
      "componentId": "battery-connector",
      "label": "Battery B-",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        12.4,
        -11.5,
        0.2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Battery return",
        "value": "0 V",
        "simulated": true
      },
      "notes": "Seeded near the battery B2B connector; pad location is not verified."
    },
    {
      "id": "usbc-vbus",
      "componentId": "usbc-assembly",
      "label": "USB-C VBUS",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        6,
        -72.5,
        -0.8
      ],
      "verified": false,
      "trainingReading": {
        "label": "USB-C VBUS",
        "value": "5.02 V",
        "simulated": true
      },
      "notes": "Seeded on the USB-C assembly; pad location is not verified."
    },
    {
      "id": "usbc-gnd",
      "componentId": "usbc-assembly",
      "label": "USB-C GND",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        -6,
        -72.5,
        -0.8
      ],
      "verified": false,
      "trainingReading": {
        "label": "USB-C ground",
        "value": "0 V",
        "simulated": true
      },
      "notes": "Seeded on the USB-C assembly; pad location is not verified."
    },
    {
      "id": "usbc-cc",
      "componentId": "usbc-assembly",
      "label": "USB-C CC",
      "kind": "control",
      "polarity": "none",
      "locationMm": [
        0,
        -72.5,
        -0.8
      ],
      "verified": false,
      "trainingReading": {
        "label": "CC line",
        "value": "1.65 V",
        "simulated": true
      },
      "notes": "Seeded on the USB-C assembly; pad location is not verified."
    },
    {
      "id": "display-rail",
      "componentId": "display-flex",
      "label": "Display supply rail",
      "kind": "power",
      "polarity": "positive",
      "locationMm": [
        18.5,
        15,
        2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Display supply rail",
        "value": "3.30 V",
        "simulated": true
      },
      "notes": "Seeded on the display flex; pad location is not verified."
    },
    {
      "id": "display-gnd",
      "componentId": "display-flex",
      "label": "Display ground",
      "kind": "ground",
      "polarity": "negative",
      "locationMm": [
        15.5,
        15,
        2
      ],
      "verified": false,
      "trainingReading": {
        "label": "Display ground",
        "value": "0 V",
        "simulated": true
      },
      "notes": "Seeded on the display flex; pad location is not verified."
    }
  ],
  "assembly": [
    {
      "id": "fit-camera-control-flex",
      "componentId": "camera-control-flex",
      "title": "Seat the Camera Control Sensor",
      "instruction": "Align the camera control sensor with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          35,
          -24,
          0
        ],
        "sizeMm": [
          14.2,
          6.8,
          1.2
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-antenna-5g",
      "componentId": "antenna-5g",
      "title": "Seat the 5G / Wi-Fi 7 Antennas",
      "instruction": "Align the 5g / wi-fi 7 antennas with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          0,
          -0.2
        ],
        "sizeMm": [
          66,
          140,
          0.25
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-battery",
      "componentId": "battery",
      "title": "Seat the Battery Cell (3582 mAh)",
      "instruction": "Clean the mating surface, apply new adhesive, align the battery cell (3582 mah) and press evenly around the edge.",
      "tool": "Plastic card or tweezers; do not puncture the cell",
      "safety": "Do not puncture, bend or heat the battery. Disconnect it before removal.",
      "footprint": {
        "positionMm": [
          -13.25,
          -14,
          -1.65
        ],
        "sizeMm": [
          40.5,
          97.2,
          4.5
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": true
    },
    {
      "id": "fit-earpiece-speaker",
      "componentId": "earpiece-speaker",
      "title": "Seat the Earpiece Speaker",
      "instruction": "Align the earpiece speaker with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          70,
          1.4
        ],
        "sizeMm": [
          22,
          8.5,
          2.8
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-front-truedepth",
      "componentId": "front-truedepth",
      "title": "Seat the TrueDepth / Dynamic Island",
      "instruction": "Align the truedepth / dynamic island with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          64.2,
          1.5
        ],
        "sizeMm": [
          28.5,
          9.8,
          3.2
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-motherboard",
      "componentId": "motherboard",
      "title": "Seat the Logic Board (A18 Pro PCB)",
      "instruction": "Align the logic board (a18 pro pcb) with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          19.4,
          8.5,
          -1.15
        ],
        "sizeMm": [
          24.8,
          92.5,
          1.35
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-front-glass",
      "componentId": "front-glass",
      "title": "Seat the Ceramic Shield Glass",
      "instruction": "Clean the mating surface, apply new adhesive, align the ceramic shield glass and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          3.85
        ],
        "sizeMm": [
          70.3,
          148.4,
          0.55
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": true
    },
    {
      "id": "fit-usbc-assembly",
      "componentId": "usbc-assembly",
      "title": "Seat the USB-C Assembly",
      "instruction": "Align the usb-c assembly with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -70,
          -1.2
        ],
        "sizeMm": [
          34,
          14.5,
          3.2
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-camera-module",
      "componentId": "camera-module",
      "title": "Seat the Rear Triple Camera Array",
      "instruction": "Align the rear triple camera array with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          -15.5,
          52.5,
          -2.2
        ],
        "sizeMm": [
          36.2,
          37.8,
          6.8
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": true
    },
    {
      "id": "fit-display-flex",
      "componentId": "display-flex",
      "title": "Seat the Display Flex Connector",
      "instruction": "Seat the display flex connector, then press the connector flat until it clicks.",
      "tool": "Spudger and ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          18.5,
          12,
          1.8
        ],
        "sizeMm": [
          14,
          32,
          0.18
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": true
    },
    {
      "id": "fit-taptic-engine",
      "componentId": "taptic-engine",
      "title": "Seat the Taptic Engine",
      "instruction": "Align the taptic engine with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          18,
          -61.5,
          -1.6
        ],
        "sizeMm": [
          24.5,
          16.8,
          3.8
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-loudspeaker",
      "componentId": "loudspeaker",
      "title": "Seat the Bottom Loudspeaker",
      "instruction": "Align the bottom loudspeaker with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          -18.2,
          -61.5,
          -1.45
        ],
        "sizeMm": [
          28.5,
          21,
          4.8
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-camera-bracket",
      "componentId": "camera-bracket",
      "title": "Fit the Camera Cowling Bracket",
      "instruction": "Align the camera cowling bracket and tighten evenly. Do not over-torque small screws.",
      "tool": "Phillips #000 screwdriver",
      "footprint": {
        "positionMm": [
          -15.5,
          52.5,
          -1.2
        ],
        "sizeMm": [
          37.5,
          39,
          0.35
        ]
      },
      "fasten": "screw",
      "holdMs": 900,
      "verified": true
    },
    {
      "id": "fit-display-bracket",
      "componentId": "display-bracket",
      "title": "Fit the Display Flex Cowling",
      "instruction": "Align the display flex cowling and tighten evenly. Do not over-torque small screws.",
      "tool": "Tri-point Y000 screwdriver",
      "footprint": {
        "positionMm": [
          18.5,
          12,
          2.1
        ],
        "sizeMm": [
          16.5,
          18,
          0.3
        ]
      },
      "fasten": "screw",
      "holdMs": 900,
      "verified": true
    },
    {
      "id": "fit-wireless-coil",
      "componentId": "wireless-coil",
      "title": "Seat the MagSafe Qi2 Coil",
      "instruction": "Align the magsafe qi2 coil with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "footprint": {
        "positionMm": [
          0,
          -8,
          -3.1
        ],
        "sizeMm": [
          54,
          54,
          0.65
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": false
    },
    {
      "id": "fit-battery-connector",
      "componentId": "battery-connector",
      "title": "Seat the Battery B2B Interconnect",
      "instruction": "Align the battery b2b interconnect with its footprint, connect its flex if present, and press it into place.",
      "tool": "ESD-safe tweezers",
      "safety": "Do not puncture, bend or heat the battery. Disconnect it before removal.",
      "footprint": {
        "positionMm": [
          10.2,
          -8.5,
          -0.65
        ],
        "sizeMm": [
          12,
          8.5,
          0.6
        ]
      },
      "fasten": "press",
      "holdMs": 650,
      "verified": true
    },
    {
      "id": "fit-back-glass",
      "componentId": "back-glass",
      "title": "Seat the Back Glass",
      "instruction": "Clean the mating surface, apply new adhesive, align the back glass and press evenly around the edge.",
      "tool": "Heat mat or pad and plastic opening picks",
      "footprint": {
        "positionMm": [
          0,
          0,
          -3.675
        ],
        "sizeMm": [
          70.3,
          148.4,
          0.9
        ]
      },
      "fasten": "adhesive",
      "holdMs": 850,
      "verified": true
    },
    {
      "id": "fit-sim-tray",
      "componentId": "sim-tray",
      "title": "Seat the SIM Tray",
      "instruction": "Slide the sim tray into its slot until it sits flush.",
      "footprint": {
        "positionMm": [
          -35.2,
          -18,
          0
        ],
        "sizeMm": [
          12.2,
          18.4,
          1.4
        ]
      },
      "fasten": "slide",
      "holdMs": 450,
      "verified": false
    },
    {
      "id": "fit-p2-screws",
      "componentId": "p2-screws",
      "title": "Fit the Bottom P2 Screws",
      "instruction": "Align the bottom p2 screws and tighten evenly. Do not over-torque small screws.",
      "tool": "Pentalobe P2 screwdriver",
      "footprint": {
        "positionMm": [
          0,
          -72.8,
          -3.8
        ],
        "sizeMm": [
          18,
          3.5,
          1
        ]
      },
      "fasten": "screw",
      "holdMs": 900,
      "verified": true
    }
  ],
  "lesson": [
    {
      "id": "meet-iphone-16-pro",
      "title": "Meet the iPhone 16 Pro",
      "body": "A 6.3-inch Super Retina XDR OLED phone in a Grade 5 titanium frame. This profile measures 71.45 x 149.61 x 8.25 mm and 199 g. The profile is marked provisional because regional SIM versions differ.",
      "componentIds": [
        "front-glass",
        "back-glass",
        "frame"
      ]
    },
    {
      "id": "display-truedepth",
      "title": "Display and TrueDepth",
      "body": "The front is a Ceramic Shield 2 cover glass over the OLED panel and touch layer. The display flex links the panel to the logic board. The TrueDepth assembly at the top of the display carries the face unlock sensors.",
      "componentIds": [
        "front-glass",
        "oled-panel",
        "display-flex",
        "front-truedepth"
      ]
    },
    {
      "id": "battery-charging",
      "title": "Battery and charging",
      "body": "The 3,582 mAh cell sits under the logic board. Disconnect the battery B2B connector first. The USB-C assembly handles charging and data, and the MagSafe/Qi2 coil sits behind the rear glass.",
      "componentIds": [
        "battery",
        "battery-connector",
        "wireless-coil",
        "usbc-assembly"
      ]
    },
    {
      "id": "board-cameras",
      "title": "Logic board and cameras",
      "body": "The stacked logic board carries the A18 Pro SoC, LPDDR5X RAM and NAND. The triple-camera array and LiDAR sit at the top left of the rear and use one 64-pin board connector.",
      "componentIds": [
        "motherboard",
        "soc-a18-pro",
        "camera-module",
        "camera-bracket"
      ]
    },
    {
      "id": "audio-haptics",
      "title": "Audio and haptics",
      "body": "The bottom loudspeaker, earpiece speaker and Taptic Engine connect to the logic board. Two P2 screws at the bottom edge hold the phone closed before the rear glass can be lifted.",
      "componentIds": [
        "loudspeaker",
        "earpiece-speaker",
        "taptic-engine",
        "p2-screws"
      ]
    },
    {
      "id": "safety-opening",
      "title": "Safety and opening order",
      "body": "Power off the phone before work. Warm the rear glass to soften its adhesive, remove the two bottom P2 screws, and disconnect the battery connector before other parts. Use an ESD-safe mat for board work.",
      "componentIds": [
        "p2-screws",
        "sim-tray",
        "back-glass",
        "battery-connector"
      ]
    }
  ],
  "quiz": [
    {
      "componentId": "battery",
      "prompt": "Find the Battery Cell (3582 mAh) — the part that stores power.",
      "hint": "Look behind the display and under the logic board. It is the large metal-cased pack with a flex at its top."
    },
    {
      "componentId": "front-glass",
      "prompt": "Find the Ceramic Shield Glass — the outer front layer.",
      "hint": "It is the topmost layer at the front (+Z) of the phone."
    },
    {
      "componentId": "back-glass",
      "prompt": "Find the Back Glass — the frosted rear panel.",
      "hint": "It is the outermost layer at the rear (-Z), bonded with adhesive."
    },
    {
      "componentId": "motherboard",
      "prompt": "Find the Logic Board (A18 Pro PCB) — the main circuit board.",
      "hint": "It runs down the right side of the phone and carries the A18 Pro chip."
    },
    {
      "componentId": "camera-module",
      "prompt": "Find the Rear Triple Camera Array — the lens block at the top left of the back.",
      "hint": "It is the large camera bump in the upper-left corner of the rear."
    },
    {
      "componentId": "wireless-coil",
      "prompt": "Find the MagSafe Qi2 Coil — the ring used for wireless charging.",
      "hint": "It is a circular copper ring in the middle of the rear section."
    },
    {
      "componentId": "loudspeaker",
      "prompt": "Find the Bottom Loudspeaker — the module that produces sound at the bottom.",
      "hint": "It sits at the bottom edge, on the left side of the charging port."
    },
    {
      "componentId": "taptic-engine",
      "prompt": "Find the Taptic Engine — the part that creates vibration.",
      "hint": "It sits at the bottom edge, next to the loudspeaker and below the battery."
    },
    {
      "componentId": "usbc-assembly",
      "prompt": "Find the USB-C Assembly — the charging and data port.",
      "hint": "It is on the bottom edge, in the centre of the phone."
    },
    {
      "componentId": "front-truedepth",
      "prompt": "Find the TrueDepth / Dynamic Island — the top sensor assembly.",
      "hint": "It sits at the top edge of the front, above the display panel."
    },
    {
      "componentId": "sim-tray",
      "prompt": "Find the SIM Tray — the removable card tray.",
      "hint": "It slides into the left edge of the phone."
    },
    {
      "componentId": "earpiece-speaker",
      "prompt": "Find the Earpiece Speaker — the small speaker at the top.",
      "hint": "It sits near the top edge of the phone, above the logic board."
    }
  ],
  "missions": [
    {
      "id": "battery-voltage",
      "title": "Measure the battery voltage",
      "summary": "Use the multimeter to read the battery connector in this training simulation.",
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
          "value": "3.86 V",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the battery reads 3.86 V. A real measurement depends on charge state and cell health.",
      "safety": [
        "Never short the battery terminals with the probes."
      ]
    },
    {
      "id": "charging-input",
      "title": "Check the USB-C charging input",
      "summary": "Connect the USB power meter to the charging port test points and read the result.",
      "level": "beginner",
      "tools": [
        "usb-power-meter"
      ],
      "wires": [
        {
          "id": "gnd",
          "from": {
            "kind": "tool-pin",
            "tool": "usb-power-meter",
            "pin": "GND"
          },
          "to": {
            "kind": "test-point",
            "testPointId": "usbc-gnd"
          }
        },
        {
          "id": "vbus",
          "from": {
            "kind": "tool-pin",
            "tool": "usb-power-meter",
            "pin": "VBUS"
          },
          "to": {
            "kind": "test-point",
            "testPointId": "usbc-vbus"
          }
        }
      ],
      "readings": [
        {
          "label": "USB-C VBUS",
          "value": "5.02 V",
          "simulated": true
        },
        {
          "label": "USB current",
          "value": "0.42 A",
          "simulated": true
        }
      ],
      "outcome": "pass",
      "message": "Training simulation: the meter shows a valid 5 V input and 0.42 A. Real charging current changes with the charger and battery state.",
      "safety": [
        "Use a known-good USB-C cable and keep the port dry."
      ]
    },
    {
      "id": "display-rail",
      "title": "Check the display supply rail",
      "summary": "Probe the display flex supply and ground test points with the multimeter.",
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
            "testPointId": "display-rail"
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
    "The FixMate profile is labelled provisional for regional variants (global physical SIM and US eSIM).",
    "Electrical connectors without a profile flag and all test points are Phase 4 training seeds until verified."
  ]
};
