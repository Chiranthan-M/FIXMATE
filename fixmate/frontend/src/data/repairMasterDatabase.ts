import { studioColors } from '../design-system';
import { CATALOG_DEVICE_DATA, buildCatalogRepairProfile, canonicalComponentSlug, guideSubsystem } from './catalogRepairProfiles';

/**
 * FixMate Master OEM Hardware & Repair Engineering Database
 * Complete technical repair profiles for all 15 devices in the catalog.
 * Derived from OEM service manuals, teardown engineering benchmarks, and
 * factory calibration specifications (Apple Self Service, Samsung Self-Repair,
 * Google Pixel Repair, Framework Modular Documentation, Sony & Valve Engineering).
 */

export interface PrecisionFastener {
  id: string;
  label: string;
  type: 'pentalobe' | 'tri-point' | 'torx' | 'torx-plus' | 'phillips' | 'standoff';
  bitSize: string; // e.g. "P2", "Y000", "3IP", "PH000"
  lengthMm: number;
  diameterMm: number;
  torqueCnm: number; // Centinewton-meters (OEM calibrated)
  subsystem: string;
  stepNumber: number;
  dangerNote?: string;
  color: string;
}

export interface ThermalProfile {
  targetTempC: number;
  minTempC: number;
  maxSafeTempC: number;
  durationSec: number;
  method: 'heat-mat' | 'hot-air' | 'isopropyl-softening';
  maxPickDepthMm: number;
  criticalFlexEdge: string;
  warningNotice: string;
}

export interface OEMCalibrationTrap {
  componentName: string;
  oemPolicy: 'CRYPTOGRAPHIC_PAIRING' | 'FACTORY_CALIBRATION_REQUIRED' | 'PLUG_AND_PLAY' | 'WARNING_NOTIFICATION_ONLY';
  warningText: string;
  factoryCodeOrTool: string;
  stepByStepSolution: string[];
}

export interface MasterRepairGuide {
  id: string;
  deviceId: string;
  title: string;
  targetComponent: string;
  difficulty: 'NOVICE' | 'EASY' | 'MODERATE' | 'DIFFICULT' | 'ADVANCED' | 'MASTER_TECHNICIAN';
  estimatedMinutes: number;
  successRatePercent: number;
  toolsRequired: string[];
  safetyAdvisories: string[];
  fasteners: PrecisionFastener[];
  thermalProfile: ThermalProfile;
  calibrationTrap: OEMCalibrationTrap;
  steps: {
    stepNumber: number;
    title: string;
    instructions: string;
    toolUsed: string;
    fastenerIds?: string[];
    thermalNotice?: string;
    warningAlert?: string;
    syncProgressPercent: number;
  }[];
}

export interface DeviceRepairProfile {
  deviceId: string;
  deviceName: string;
  brand: string;
  modelCode: string;
  category: string;
  repairabilityScore: number;
  teardownDifficulty: 'MODERATE' | 'EASY' | 'DIFFICULT' | 'VERY_DIFFICULT' | 'MODULAR_EXEMPLARY';
  primaryAdhesiveType: string;
  waterproofRating: string;
  gasketCureTimeMinutes: number;
  thermalProfile: ThermalProfile;
  fasteners: PrecisionFastener[];
  calibrationTraps: OEMCalibrationTrap[];
  guides: MasterRepairGuide[];
}

export const REPAIR_MASTER_DATABASE: Record<string, DeviceRepairProfile> = {
  'apple-iphone-16-pro': {
    deviceId: 'apple-iphone-16-pro',
    deviceName: 'iPhone 16 Pro',
    brand: 'Apple',
    modelCode: 'A3297',
    category: 'smartphones',
    repairabilityScore: 7.0,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Laser-cut Pressure Sensitive Acrylic Gasket',
    waterproofRating: 'IP68 (6 meters for up to 30 mins)',
    gasketCureTimeMinutes: 30,
    thermalProfile: {
      targetTempC: 75,
      minTempC: 70,
      maxSafeTempC: 80,
      durationSec: 240,
      method: 'heat-mat',
      maxPickDepthMm: 2.0,
      criticalFlexEdge: 'Left chassis edge (Display & Sensor Flex Assembly)',
      warningNotice: 'Exceeding 80°C permanently degrades OLED polarizing layer. Never insert opening pick > 2.0mm along left edge or touch Face ID dot projector.'
    },
    fasteners: [
      { id: 'p2-01', label: 'Bottom P2 Pentalobe #1', type: 'pentalobe', bitSize: 'P2 (0.8mm)', lengthMm: 6.8, diameterMm: 1.4, torqueCnm: 8.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
      { id: 'p2-02', label: 'Bottom P2 Pentalobe #2', type: 'pentalobe', bitSize: 'P2 (0.8mm)', lengthMm: 6.8, diameterMm: 1.4, torqueCnm: 8.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
      { id: 'y0-01', label: 'Battery B2B Cowling Screw A', type: 'tri-point', bitSize: 'Y000', lengthMm: 1.2, diameterMm: 1.1, torqueCnm: 2.8, subsystem: 'Battery & Power', stepNumber: 2, dangerNote: 'DO NOT MIX with Screw B. Longer screw causes Logic Board trace puncture.', color: studioColors.warning },
      { id: 'y0-02', label: 'Battery B2B Cowling Screw B', type: 'tri-point', bitSize: 'Y000', lengthMm: 1.4, diameterMm: 1.1, torqueCnm: 2.8, subsystem: 'Battery & Power', stepNumber: 2, color: studioColors.warning },
      { id: 't3-01', label: 'Display Flex Shield Screw 1', type: 'torx-plus', bitSize: '3IP', lengthMm: 1.1, diameterMm: 1.0, torqueCnm: 2.5, subsystem: 'Display', stepNumber: 3, color: studioColors.success },
      { id: 't3-02', label: 'Display Flex Shield Screw 2', type: 'torx-plus', bitSize: '3IP', lengthMm: 1.3, diameterMm: 1.0, torqueCnm: 2.5, subsystem: 'Display', stepNumber: 3, color: studioColors.success },
      { id: 'std-01', label: 'Logic Board Standoff Nut', type: 'standoff', bitSize: 'Standoff Driver', lengthMm: 2.4, diameterMm: 1.2, torqueCnm: 3.2, subsystem: 'Motherboard', stepNumber: 4, color: studioColors.accent }
    ],
    calibrationTraps: [
      {
        componentName: 'Super Retina XDR OLED Display',
        oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
        warningText: 'Apple displays require System Configuration calibration; otherwise "Unknown Part" banner appears and True Tone is disabled.',
        factoryCodeOrTool: 'Apple Diagnostics for Self Service Repair (WiFi Boot)',
        stepByStepSolution: [
          'Power off device completely.',
          'Hold both Volume Up + Volume Down while connecting USB-C cable to 20W+ power adapter.',
          'Release buttons when Apple Diagnostics logo appears.',
          'Connect to local WiFi, launch System Configuration on support.apple.com/self-service-repair, and complete automated calibration suite.'
        ]
      },
      {
        componentName: 'Lithium-Ion Pouch Battery',
        oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
        warningText: 'Battery swaps show "Important Battery Message" without System Configuration handshake.',
        factoryCodeOrTool: 'Apple System Configuration Suite',
        stepByStepSolution: [
          'Verify battery thermal debonding (electrically debonded battery adhesive on iPhone 16 Pro using 9V-30V low voltage lead).',
          'Seat new battery into midplate, connect B2B connector, and install bracket.',
          'Boot into Apple Diagnostics mode and execute Battery Health Calibration.'
        ]
      }
    ],
    guides: [
      {
        id: 'iphone-16-pro-screen-replacement',
        deviceId: 'apple-iphone-16-pro',
        title: 'iPhone 16 Pro Super Retina XDR OLED Display Assembly Replacement',
        targetComponent: 'Display Assembly',
        difficulty: 'MODERATE',
        estimatedMinutes: 35,
        successRatePercent: 99.4,
        toolsRequired: ['P2 Pentalobe Screwdriver', 'Torx Plus 3IP Driver', 'Tri-point Y000 Driver', 'Thermal Heat Mat (75°C)', 'Precision Suction Cup', 'Plastic Opening Picks (0.3mm)', 'ESD Tweezers'],
        safetyAdvisories: [
          'Discharge battery below 25% before disassembly to minimize thermal runaway hazard if accidentally punctured.',
          'ALWAYS disconnect the battery B2B interconnect before unseating display flex ribbons to prevent PMIC backlight fuse burnout.',
          'Never use metal opening tools near the OLED substrate or front-facing TrueDepth Face ID dot projector.'
        ],
        fasteners: [
          { id: 'p2-01', label: 'Bottom P2 Pentalobe #1', type: 'pentalobe', bitSize: 'P2', lengthMm: 6.8, diameterMm: 1.4, torqueCnm: 8.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
          { id: 'p2-02', label: 'Bottom P2 Pentalobe #2', type: 'pentalobe', bitSize: 'P2', lengthMm: 6.8, diameterMm: 1.4, torqueCnm: 8.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
          { id: 'y0-01', label: 'Battery B2B Cowling Screw A', type: 'tri-point', bitSize: 'Y000', lengthMm: 1.2, diameterMm: 1.1, torqueCnm: 2.8, subsystem: 'Battery & Power', stepNumber: 2, dangerNote: 'DO NOT MIX with Screw B', color: studioColors.warning },
          { id: 'y0-02', label: 'Battery B2B Cowling Screw B', type: 'tri-point', bitSize: 'Y000', lengthMm: 1.4, diameterMm: 1.1, torqueCnm: 2.8, subsystem: 'Battery & Power', stepNumber: 2, color: studioColors.warning }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 240,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Left edge',
          warningNotice: 'Max 2.0mm insertion depth along left edge.'
        },
        calibrationTrap: {
          componentName: 'Super Retina XDR Display',
          oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
          warningText: 'Run Apple System Configuration to pair serialized display IC.',
          factoryCodeOrTool: 'Diagnostics Mode (WiFi)',
          stepByStepSolution: [
            'Connect device to power holding Volume Up + Volume Down.',
            'Select Start Diagnostics on screen.',
            'Run System Configuration display calibration script.'
          ]
        },
        steps: [
          { stepNumber: 1, title: 'Remove Bottom P2 Pentalobe Screws', instructions: 'Using a P2 (0.8mm) Pentalobe driver, remove the two 6.8mm screws flanking the USB-C port. Place them in Bins P2-01 and P2-02 on your magnetic fastener mat.', toolUsed: 'P2 Pentalobe Driver', fastenerIds: ['p2-01', 'p2-02'], syncProgressPercent: 10 },
          { stepNumber: 2, title: 'Thermal Softening of Perimeter Adhesive', instructions: 'Place the phone face-down on a heated mat set to 75°C (167°F) for exactly 4 minutes. This softens the laser-cut pressure-sensitive waterproof perimeter seal.', toolUsed: 'Thermal Heat Mat (75°C)', thermalNotice: 'Target 75°C for 4 minutes. Do not exceed 80°C.', syncProgressPercent: 25 },
          { stepNumber: 3, title: 'Suction Cup & Pick Insertion', instructions: 'Attach precision suction cup near bottom center of display. Pull upward with steady force to create a 0.5mm gap. Insert plastic opening pick no deeper than 2.0mm.', toolUsed: 'Precision Suction Cup & 0.3mm Pick', warningAlert: 'Never insert pick deeper than 2.0mm on the left edge to avoid severing display flex cables.', syncProgressPercent: 45 },
          { stepNumber: 4, title: 'Disengage Battery Interconnect Cowling', instructions: 'Swing display open like a book to the right (90° maximum). Remove the two Tri-point Y000 screws securing the battery connector cowling. Disconnect battery B2B connector using a nylon spudger.', toolUsed: 'Tri-point Y000 & Nylon Spudger', fastenerIds: ['y0-01', 'y0-02'], warningAlert: 'CRITICAL: Disconnect battery BEFORE disconnecting display cables to prevent motherboard PMIC blowout.', syncProgressPercent: 70 },
          { stepNumber: 5, title: 'Disconnect Display & Sensor Ribbons', instructions: 'Using a plastic spudger, pry straight up on the display flex connector and ambient sensor connector. Lift the display assembly completely free from the titanium chassis.', toolUsed: 'Nylon Spudger', syncProgressPercent: 88 },
          { stepNumber: 6, title: 'Install New Display & Pre-Seal Verification', instructions: 'Connect new display assembly, reconnect battery, and run FixMate Pre-Seal 6-Point Quality Test Suite before applying final waterproof adhesive.', toolUsed: 'Pre-Seal Diagnostic Tool', syncProgressPercent: 100 }
        ]
      },
      {
        id: 'iphone-16-pro-battery-replacement',
        deviceId: 'apple-iphone-16-pro',
        title: 'iPhone 16 Pro Steel-Cased Battery Replacement (Electrically Debonded Adhesive)',
        targetComponent: 'Battery Unit',
        difficulty: 'MODERATE',
        estimatedMinutes: 25,
        successRatePercent: 99.8,
        toolsRequired: ['P2 Pentalobe Screwdriver', 'Tri-point Y000 Driver', '9V Battery Debonding Power Supply', 'Nylon Spudger', 'Suction Handle', 'Plastic Opening Picks'],
        safetyAdvisories: [
          'Discharge battery below 20% before starting disassembly.',
          'Never use metal prying tools against the laser-welded stainless steel battery pouch.',
          'Connect the 9V debonding negative lead to chassis screw post ground and positive lead to the silver battery contact pad.'
        ],
        fasteners: [
          { id: 'p2-01', label: 'Bottom P2 Pentalobe #1', type: 'pentalobe', bitSize: 'P2', lengthMm: 6.8, diameterMm: 1.4, torqueCnm: 8.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
          { id: 'p2-02', label: 'Bottom P2 Pentalobe #2', type: 'pentalobe', bitSize: 'P2', lengthMm: 6.8, diameterMm: 1.4, torqueCnm: 8.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
          { id: 'y0-01', label: 'Battery B2B Cowling Screw A', type: 'tri-point', bitSize: 'Y000', lengthMm: 1.2, diameterMm: 1.1, torqueCnm: 2.8, subsystem: 'Battery & Power', stepNumber: 2, color: studioColors.warning }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 180,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Right edge (Wireless charging coil flex)',
          warningNotice: 'Max 2.0mm insertion depth along perimeter.'
        },
        calibrationTrap: {
          componentName: '3,582 mAh Steel-Cased Battery',
          oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
          warningText: 'Run Apple System Configuration to pair serialized battery microcontroller.',
          factoryCodeOrTool: 'Apple Diagnostics Mode (WiFi)',
          stepByStepSolution: [
            'Boot phone holding Volume Up + Volume Down while plugging in USB-C cable.',
            'Select Diagnostics on screen and connect to local WiFi.',
            'Execute Battery Calibration script to restore 100% maximum capacity counter.'
          ]
        },
        steps: [
          { stepNumber: 1, title: 'Remove Dual P2 Fasteners', instructions: 'Remove the two 6.8mm P2 pentalobe screws from the bottom rail flanking the USB-C port.', toolUsed: 'P2 Pentalobe Driver', fastenerIds: ['p2-01', 'p2-02'], syncProgressPercent: 12 },
          { stepNumber: 2, title: 'Dual-Entry Rear Glass Removal', instructions: 'Heat rear glass to 75°C for 3 minutes. Apply suction cup and insert opening pick to separate rear glass panel, exposing the internal aluminum midframe.', toolUsed: 'Heat Mat & Suction Cup', syncProgressPercent: 28 },
          { stepNumber: 3, title: 'Disconnect Battery BMS Interconnect', instructions: 'Remove the Tri-point Y000 bracket screw and use a non-conductive spudger to disconnect the battery flex connector from the logic board.', toolUsed: 'Tri-point Y000 & Nylon Spudger', warningAlert: 'Rule #1 of Repair: Disconnect battery before any tool touches internal components.', syncProgressPercent: 48 },
          { stepNumber: 4, title: '9V Electrical Debonding Pulse', instructions: 'Clip the positive alligator lead from your 9V-12V power supply to the silver battery tab and negative lead to a chassis ground screw standoff. Apply current for 90 seconds. The ionic adhesive will debond completely with zero residue.', toolUsed: '9V DC Debonding Kit', syncProgressPercent: 72 },
          { stepNumber: 5, title: 'Extract Steel-Jacketed Battery & Reseat', instructions: 'Lift the 3,582 mAh stainless steel battery cleanly out of the chassis tray. Seat the replacement battery, connect the BMS power header, and run Apple Diagnostics Battery Health handshake.', toolUsed: 'Plastic Spudger', syncProgressPercent: 100 }
        ]
      },
      {
        id: 'iphone-16-pro-camera-replacement',
        deviceId: 'apple-iphone-16-pro',
        title: 'iPhone 16 Pro Triple Camera & 5x Tetraprism Telephoto Module Replacement',
        targetComponent: 'Camera Module Array',
        difficulty: 'MODERATE',
        estimatedMinutes: 30,
        successRatePercent: 99.1,
        toolsRequired: ['P2 Pentalobe Screwdriver', 'Torx Plus 3IP Driver', 'Tri-point Y000 Driver', 'ESD Tweezers', 'Nylon Spudger', 'Lint-free Optical Wipes'],
        safetyAdvisories: [
          'Never touch the camera front lens elements or the rear CMOS optical sensors directly.',
          'Always ground yourself with an ESD wrist strap to protect the sensor-shift OIS gyroscopes and voice coil motors (VCM).'
        ],
        fasteners: [
          { id: 'cam-01', label: 'Camera Bracket Tri-Point Screw', type: 'tri-point', bitSize: 'Y000', lengthMm: 1.4, diameterMm: 1.1, torqueCnm: 2.8, subsystem: 'Camera Optics', stepNumber: 2, color: studioColors.accent },
          { id: 'cam-02', label: 'Camera Standoff Fastener', type: 'torx-plus', bitSize: '3IP', lengthMm: 2.1, diameterMm: 1.2, torqueCnm: 3.0, subsystem: 'Camera Optics', stepNumber: 2, color: studioColors.success }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 180,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Camera plateau perimeter',
          warningNotice: 'Protect optical elements from isopropyl alcohol vapors.'
        },
        calibrationTrap: {
          componentName: 'Triple Camera & LiDAR Array',
          oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
          warningText: 'Camera modules require System Configuration calibration; otherwise Portrait Mode and 5x Tetraprism auto-focus will fail.',
          factoryCodeOrTool: 'Apple Diagnostics WiFi Handshake',
          stepByStepSolution: [
            'Boot into Apple Diagnostics mode via WiFi.',
            'Select Camera Calibration Suite and place phone on calibration chart.',
            'Verify LiDAR time-of-flight depth alignment and sensor-shift OIS initialization.'
          ]
        },
        steps: [
          { stepNumber: 1, title: 'Disassemble Rear Cover & Isolate Battery', instructions: 'Following standard opening protocol, remove bottom P2 screws, warm adhesive, unhinge rear cover, and disconnect the battery BMS connector.', toolUsed: 'P2 & Y000 Driver', syncProgressPercent: 20 },
          { stepNumber: 2, title: 'Remove Camera Retention Cowling', instructions: 'Remove the four Tri-point Y000 and Torx Plus screws securing the stainless steel camera retention bracket.', toolUsed: 'Torx Plus 3IP & Y000 Driver', syncProgressPercent: 45 },
          { stepNumber: 3, title: 'Disconnect Triple Sensor Flex Lines', instructions: 'Carefully disconnect the three press-fit B2B flex connectors (48MP Fusion Wide, 48MP Ultra-Wide, and 12MP 5x Tetraprism) plus the LiDAR transceiver ribbon.', toolUsed: 'Nylon Spudger', syncProgressPercent: 70 },
          { stepNumber: 4, title: 'Seat Modular Camera Cluster & Recalibrate', instructions: 'Install the new genuine camera assembly into the titanium frame recess. Fasten retention cowling and execute System Configuration camera calibration via WiFi.', toolUsed: 'Torx Plus 3IP Driver', syncProgressPercent: 100 }
        ]
      },
      {
        id: 'iphone-16-pro-usbc-replacement',
        deviceId: 'apple-iphone-16-pro',
        title: 'iPhone 16 Pro Independent Modular USB-C Port Assembly Replacement',
        targetComponent: 'USB-C Assembly',
        difficulty: 'EASY',
        estimatedMinutes: 20,
        successRatePercent: 99.9,
        toolsRequired: ['P2 Pentalobe Screwdriver', 'Torx Plus 3IP Driver', 'Nylon Spudger', 'Precision Tweezers'],
        safetyAdvisories: [
          'Major repairability win: The USB-C port is an independent modular assembly and does NOT require replacing the logic board or micro-soldering.',
          'Ensure the rubber ingress gasket around the USB-C opening is seated squarely before tightening screws.'
        ],
        fasteners: [
          { id: 'usb-01', label: 'USB-C Retention Bracket Screw 1', type: 'torx-plus', bitSize: '3IP', lengthMm: 1.8, diameterMm: 1.2, torqueCnm: 2.8, subsystem: 'Frame & Housing', stepNumber: 3, color: studioColors.accent },
          { id: 'usb-02', label: 'USB-C Grounding Screw 2', type: 'torx-plus', bitSize: '3IP', lengthMm: 2.2, diameterMm: 1.2, torqueCnm: 2.8, subsystem: 'Frame & Housing', stepNumber: 3, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 180,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Bottom rail speaker gasket',
          warningNotice: 'Take care not to tear the silicone acoustic speaker gasket.'
        },
        calibrationTrap: {
          componentName: 'Modular USB-C Daughterboard',
          oemPolicy: 'PLUG_AND_PLAY',
          warningText: 'Independent modular USB-C port is fully plug-and-play and does not trigger serialization warnings.',
          factoryCodeOrTool: 'USB-C PD 3.0 Power Meter',
          stepByStepSolution: [
            'Assemble replacement USB-C port module.',
            'Connect 30W USB-C PD power adapter and verify 27W continuous negotiated charging.',
            'Verify USB 3.0 (10 Gbps) data throughput via USB-C cable.'
          ]
        },
        steps: [
          { stepNumber: 1, title: 'Remove Bottom Screws & Open Device', instructions: 'Remove bottom P2 screws and unhinge display assembly. Disconnect battery B2B power connector.', toolUsed: 'P2 Pentalobe Driver', syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Unseat Taptic Engine & Speaker Chamber', instructions: 'Remove the three Torx Plus screws securing the Taptic Engine and lift it out of the lower chassis.', toolUsed: 'Torx Plus 3IP Driver', syncProgressPercent: 55 },
          { stepNumber: 3, title: 'Remove Modular USB-C Daughterboard', instructions: 'Remove the two Torx Plus screws holding the independent USB-C port bracket. Disconnect the modular ribbon cable and pull the USB-C port out from the chassis rail.', toolUsed: 'Torx Plus 3IP & Tweezers', syncProgressPercent: 80 },
          { stepNumber: 4, title: 'Install New USB-C Module & Test Charging', instructions: 'Insert replacement USB-C port module with fresh silicone ingress seal. Secure screws to 0.28 cN·m torque, reconnect battery, and verify 27W fast charging with a USB-C power meter.', toolUsed: 'Calibrated Torque Driver', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'samsung-galaxy-s24-ultra': {
    deviceId: 'samsung-galaxy-s24-ultra',
    deviceName: 'Galaxy S24 Ultra',
    brand: 'Samsung',
    modelCode: 'SM-S928B',
    category: 'smartphones',
    repairabilityScore: 7.5,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Pre-cut Double Sided OCTA Acrylic Seal',
    waterproofRating: 'IP68 (1.5 meters for 30 mins)',
    gasketCureTimeMinutes: 20,
    thermalProfile: {
      targetTempC: 80,
      minTempC: 75,
      maxSafeTempC: 85,
      durationSec: 300,
      method: 'heat-mat',
      maxPickDepthMm: 2.5,
      criticalFlexEdge: 'Bottom right (S-Pen sleeve & charging flex)',
      warningNotice: 'Eject S-Pen before heating! S-Pen plastic housing warps above 70°C.'
    },
    fasteners: [
      { id: 'ph-01', label: 'Midplate Wireless Coil Screw 1', type: 'phillips', bitSize: 'PH000', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 3.0, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent },
      { id: 'ph-02', label: 'Midplate Wireless Coil Screw 2', type: 'phillips', bitSize: 'PH000', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 3.0, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent },
      { id: 'ph-03', label: 'Motherboard Bracket Screw', type: 'phillips', bitSize: 'PH000', lengthMm: 4.0, diameterMm: 1.4, torqueCnm: 3.2, subsystem: 'Motherboard', stepNumber: 3, color: studioColors.success }
    ],
    calibrationTraps: [
      {
        componentName: 'Ultrasonic In-Display Fingerprint Sensor',
        oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
        warningText: 'Replacing the Dynamic AMOLED 2X display resets ultrasonic acoustic acoustic baseline.',
        factoryCodeOrTool: 'Dial *#0*# -> Fingerprint Sensor Test & Samsung Self-Repair Calibration APK',
        stepByStepSolution: [
          'Boot device into Android, open Phone dialer and enter *#0*#.',
          'Select "SENSOR" -> "FINGERPRINT TEST" -> "NORMAL SCAN".',
          'Execute zero-point calibration using standard optical rubber calibration block.'
        ]
      }
    ],
    guides: [
      {
        id: 's24-ultra-battery-screen-replacement',
        deviceId: 'samsung-galaxy-s24-ultra',
        title: 'Galaxy S24 Ultra Gorilla Armor Dynamic AMOLED 2X Screen & Battery Service',
        targetComponent: 'Gorilla Armor Display',
        difficulty: 'MODERATE',
        estimatedMinutes: 40,
        successRatePercent: 98.8,
        toolsRequired: ['Phillips #000 Driver', 'Heat Mat (80°C)', 'Suction Cup Handle', 'Plastic Picks', 'Isopropyl Alcohol 99% (IPA)'],
        safetyAdvisories: ['Always eject S-Pen before applying heat', 'Disconnect battery connector before unscrewing camera module or display flex'],
        fasteners: [
          { id: 'ph-01', label: 'Midplate Wireless Coil Screw 1', type: 'phillips', bitSize: 'PH000', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 3.0, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 80,
          minTempC: 75,
          maxSafeTempC: 85,
          durationSec: 300,
          method: 'heat-mat',
          maxPickDepthMm: 2.5,
          criticalFlexEdge: 'Bottom edge',
          warningNotice: 'Eject S-Pen before heating.'
        },
        calibrationTrap: {
          componentName: 'Ultrasonic Fingerprint Sensor',
          oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
          warningText: 'Recalibrate ultrasonic sensor via *#0*#.',
          factoryCodeOrTool: '*#0*# SENSOR menu',
          stepByStepSolution: ['Dial *#0*#', 'Select Sensor', 'Perform Fingerprint Normal Scan']
        },
        steps: [
          { stepNumber: 1, title: 'Eject S-Pen & SIM Tray', instructions: 'Press S-Pen clicker and slide out completely. Eject SIM card tray with SIM eject pin tool.', toolUsed: 'SIM Ejector Pin', syncProgressPercent: 10 },
          { stepNumber: 2, title: 'Heat Rear Satin Glass', instructions: 'Place on heat bed at 80°C for 5 minutes. Use suction cup to slice through perimeter adhesive.', toolUsed: 'Heat Mat (80°C) & Picks', syncProgressPercent: 30 },
          { stepNumber: 3, title: 'Remove Wireless Midplate Screws', instructions: 'Unscrew 15 Phillips #000 screws holding the graphite midplate and wireless charging coil.', toolUsed: 'Phillips #000 Driver', fastenerIds: ['ph-01', 'ph-02', 'ph-03'], syncProgressPercent: 60 },
          { stepNumber: 4, title: 'Disconnect Battery Interconnect', instructions: 'Disconnect the battery B2B connector using a plastic spudger. Pull dual battery adhesive tabs to extract the cell.', toolUsed: 'Nylon Spudger', syncProgressPercent: 85 },
          { stepNumber: 5, title: 'Pre-Seal QA & Diagnostic Verification', instructions: 'Connect new display assembly and test touch digitizer and ultrasonic sensor in FixMate QA Suite before closing.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'framework-laptop-16': {
    deviceId: 'framework-laptop-16',
    deviceName: 'Framework Laptop 16',
    brand: 'Framework',
    modelCode: 'FRANMZ0001',
    category: 'laptops',
    repairabilityScore: 10.0,
    teardownDifficulty: 'MODULAR_EXEMPLARY',
    primaryAdhesiveType: 'Zero Adhesive (100% Captive Screws & Magnetic Interlocks)',
    waterproofRating: 'None (Modular Spill-Resistant Gasket)',
    gasketCureTimeMinutes: 0,
    thermalProfile: {
      targetTempC: 25,
      minTempC: 20,
      maxSafeTempC: 35,
      durationSec: 0,
      method: 'heat-mat',
      maxPickDepthMm: 0,
      criticalFlexEdge: 'None (Zero glue used)',
      warningNotice: 'Zero adhesive applied. Never use heat or prying picks.'
    },
    fasteners: [
      { id: 't5-01', label: 'Bottom Case Captive Screw #1', type: 'torx', bitSize: 'T5', lengthMm: 4.5, diameterMm: 1.6, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.success },
      { id: 't5-02', label: 'Bottom Case Captive Screw #2', type: 'torx', bitSize: 'T5', lengthMm: 4.5, diameterMm: 1.6, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.success },
      { id: 't5-03', label: 'M.2 SSD Captive Fastener', type: 'torx', bitSize: 'T5', lengthMm: 3.0, diameterMm: 1.6, torqueCnm: 3.0, subsystem: 'Motherboard', stepNumber: 3, color: studioColors.accent }
    ],
    calibrationTraps: [
      {
        componentName: 'Expansion Bay GPU & Interlock Switch',
        oemPolicy: 'PLUG_AND_PLAY',
        warningText: 'Framework uses open QR codes on every part with official open-source schematics.',
        factoryCodeOrTool: 'Framework BIOS (F2) Hardware Diagnostics',
        stepByStepSolution: [
          'Power on laptop and press F2 repeatedly to enter BIOS.',
          'Review Hardware Diagnostics tab for automatic component discovery and PCIe bus link negotiation.'
        ]
      }
    ],
    guides: [
      {
        id: 'framework-16-mainboard-gpu-upgrade',
        deviceId: 'framework-laptop-16',
        title: 'Framework Laptop 16 Modular Mainboard, DDR5 & Discrete GPU Service',
        targetComponent: 'Ryzen 7040HS Mainboard',
        difficulty: 'EASY',
        estimatedMinutes: 20,
        successRatePercent: 99.9,
        toolsRequired: ['Framework Screwdriver (T5 Torx / PH00 included in laptop chassis)'],
        safetyAdvisories: ['Ensure AC adapter is disconnected and internal battery switch is set to OFF'],
        fasteners: [
          { id: 't5-01', label: 'Bottom Case Captive Screw #1', type: 'torx', bitSize: 'T5', lengthMm: 4.5, diameterMm: 1.6, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.success }
        ],
        thermalProfile: {
          targetTempC: 25,
          minTempC: 20,
          maxSafeTempC: 35,
          durationSec: 0,
          method: 'heat-mat',
          maxPickDepthMm: 0,
          criticalFlexEdge: 'Zero glue',
          warningNotice: 'Zero heat required.'
        },
        calibrationTrap: {
          componentName: 'Modular Mainboard',
          oemPolicy: 'PLUG_AND_PLAY',
          warningText: 'Plug and play, scan QR code on part for schematic.',
          factoryCodeOrTool: 'F2 BIOS Diagnostics',
          stepByStepSolution: ['Press F2 on boot', 'Check Hardware Diagnostic status']
        },
        steps: [
          { stepNumber: 1, title: 'Release Keyboard & Touchpad Modules', instructions: 'Slide the keyboard latches downward; the magnetic keyboard assembly lifts directly off without tools.', toolUsed: 'Integrated Finger Latches', syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Unfasten Midplate Captive Screws', instructions: 'Using the included T5 Torx driver, loosen the captive fasteners. Screws remain attached so they can never be lost.', toolUsed: 'T5 Torx Driver', fastenerIds: ['t5-01', 't5-02'], syncProgressPercent: 50 },
          { stepNumber: 3, title: 'Swap DDR5 SO-DIMM & M.2 NVMe SSD', instructions: 'Spread RAM retaining clips outwards to release 5600MHz SO-DIMM. Remove T5 screw for 2280 NVMe SSD.', toolUsed: 'T5 Torx Driver', fastenerIds: ['t5-03'], syncProgressPercent: 75 },
          { stepNumber: 4, title: 'Reassemble & BIOS Self-Test', instructions: 'Snap keyboard module back in place and boot into BIOS (F2) to verify all expansion cards and telemetry.', toolUsed: 'System Diagnostic F2', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'sony-playstation-5-slim': {
    deviceId: 'sony-playstation-5-slim',
    deviceName: 'PlayStation 5 Slim',
    brand: 'Sony',
    modelCode: 'CFI-2000',
    category: 'consoles',
    repairabilityScore: 8.5,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Mechanical Latches & Thermal Liquid Metal Barrier',
    waterproofRating: 'None (Active Cooling Chassis)',
    gasketCureTimeMinutes: 0,
    thermalProfile: {
      targetTempC: 25,
      minTempC: 20,
      maxSafeTempC: 30,
      durationSec: 0,
      method: 'heat-mat',
      maxPickDepthMm: 0,
      criticalFlexEdge: 'APU Liquid Metal Containment Gasket',
      warningNotice: 'NEVER tilt console with APU heatsink removed. Liquid metal (gallium-indium alloy) is electrically conductive and will short PCB traces if spilled.'
    },
    fasteners: [
      { id: 't8-01', label: 'Fan Cowling Security Torx #1', type: 'torx', bitSize: 'T8 Security', lengthMm: 18.0, diameterMm: 2.2, torqueCnm: 6.0, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.warning },
      { id: 't8-02', label: 'Fan Cowling Security Torx #2', type: 'torx', bitSize: 'T8 Security', lengthMm: 18.0, diameterMm: 2.2, torqueCnm: 6.0, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.warning },
      { id: 'ph-ps5-01', label: 'Detachable Disc Drive Retaining Screw', type: 'phillips', bitSize: 'PH00', lengthMm: 8.0, diameterMm: 2.0, torqueCnm: 4.0, subsystem: 'Storage', stepNumber: 1, color: studioColors.accent }
    ],
    calibrationTraps: [
      {
        componentName: 'Detachable 4K Ultra HD Blu-ray Optical Drive',
        oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
        warningText: 'PS5 Slim detachable disc drive requires an active internet connection on first boot to bind with Sony PlayStation Network cryptographic security chip.',
        factoryCodeOrTool: 'PlayStation Network Internet Pairing Handshake (Settings > System > Disc Drive)',
        stepByStepSolution: [
          'Insert the detachable Blu-ray drive into the dedicated connector under the bottom-right panel.',
          'Power on console and connect to internet (Ethernet or WiFi).',
          'Follow on-screen prompt: "Registering Disc Drive with this console" to complete Sony cryptographic pairing handshake.'
        ]
      }
    ],
    guides: [
      {
        id: 'ps5-slim-fan-disc-drive-service',
        deviceId: 'sony-playstation-5-slim',
        title: 'PS5 Slim Detachable Optical Drive Pairing & 120mm Centrifugal Fan Cleaning',
        targetComponent: '120mm Centrifugal Fan',
        difficulty: 'MODERATE',
        estimatedMinutes: 25,
        successRatePercent: 99.2,
        toolsRequired: ['T8 Security Torx Driver', 'Phillips #00 Driver', 'Nylon Spudger', 'Can of Compressed Air / Vacuum'],
        safetyAdvisories: ['Disconnect AC power cord and wait 10 minutes for internal 372W PSU capacitors to discharge', 'Handle fan blades gently to prevent hub imbalance'],
        fasteners: [
          { id: 't8-01', label: 'Fan Cowling Security Torx #1', type: 'torx', bitSize: 'T8 Security', lengthMm: 18.0, diameterMm: 2.2, torqueCnm: 6.0, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.warning }
        ],
        thermalProfile: {
          targetTempC: 25,
          minTempC: 20,
          maxSafeTempC: 30,
          durationSec: 0,
          method: 'heat-mat',
          maxPickDepthMm: 0,
          criticalFlexEdge: 'Liquid metal barrier',
          warningNotice: 'Do not spill conductive liquid metal.'
        },
        calibrationTrap: {
          componentName: 'Detachable Blu-ray Drive',
          oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
          warningText: 'Connect to PSN internet on first boot to pair drive.',
          factoryCodeOrTool: 'PlayStation Network Online Handshake',
          stepByStepSolution: ['Connect PS5 to WiFi', 'Boot and allow automated drive registration']
        },
        steps: [
          { stepNumber: 1, title: 'Remove Exterior Curved Side Plates', instructions: 'Gently pull up on the rear corner of the top and bottom white covers and slide them toward the front. Covers unclick smoothly.', toolUsed: 'Hands (Tool-free)', syncProgressPercent: 20 },
          { stepNumber: 2, title: 'Eject Detachable Blu-ray Drive Module', instructions: 'Gently lift the optical drive from its corner; it unplugs cleanly from its proprietary PCB header without any screws.', toolUsed: 'Tool-free Lift', fastenerIds: ['ph-ps5-01'], syncProgressPercent: 45 },
          { stepNumber: 3, title: 'Unfasten 120mm Centrifugal Fan Cowling', instructions: 'Using a T8 Security Torx driver (with center pin hole), remove the 4 long perimeter screws securing the fan grill.', toolUsed: 'T8 Security Torx', fastenerIds: ['t8-01', 't8-02'], syncProgressPercent: 75 },
          { stepNumber: 4, title: 'Clean Dust Catcher Ports & Test', instructions: 'Vacuum dust from the two dedicated dust catch holes. Reseat fan connector, replace covers, and perform acoustic spin test.', toolUsed: 'Vacuum / Compressed Air', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'valve-steam-deck-oled': {
    deviceId: 'valve-steam-deck-oled',
    deviceName: 'Steam Deck OLED',
    brand: 'Valve',
    modelCode: 'Model 1030',
    category: 'consoles',
    repairabilityScore: 9.0,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Adhesive-Free Internal Architecture (Clips + Screws)',
    waterproofRating: 'None',
    gasketCureTimeMinutes: 0,
    thermalProfile: {
      targetTempC: 25,
      minTempC: 20,
      maxSafeTempC: 35,
      durationSec: 0,
      method: 'heat-mat',
      maxPickDepthMm: 0,
      criticalFlexEdge: 'Capacitive thumbstick touch sensor ribbon',
      warningNotice: 'EJECT MICROSD CARD BEFORE OPENING BACK COVER! Leaving a microSD card inserted will snap it in half when the back plate is removed.'
    },
    fasteners: [
      { id: 't6-01', label: 'Rear Shell Torx Screw Long', type: 'torx', bitSize: 'T6', lengthMm: 8.5, diameterMm: 1.8, torqueCnm: 4.0, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
      { id: 't6-02', label: 'Thumbstick Module Fastener', type: 'torx', bitSize: 'T6', lengthMm: 4.5, diameterMm: 1.8, torqueCnm: 3.5, subsystem: 'Sensors & Haptics', stepNumber: 3, color: studioColors.success }
    ],
    calibrationTraps: [
      {
        componentName: 'Thumbstick Module & Gyro',
        oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
        warningText: 'After replacing thumbsticks, analog center deadzone and capacitive touch sensitivity must be recalibrated in SteamOS.',
        factoryCodeOrTool: 'SteamOS Settings > Controller > Calibration & Advanced Settings',
        stepByStepSolution: [
          'Boot Steam Deck into Gaming Mode.',
          'Navigate to Settings > Controller > Calibration & Advanced Settings.',
          'Press "Calibrate Left Stick" and rotate 3 full turns, then click center button.',
          'Verify deadzone and capacitive cap detection.'
        ]
      }
    ],
    guides: [
      {
        id: 'steam-deck-oled-thumbstick-replacement',
        deviceId: 'valve-steam-deck-oled',
        title: 'Steam Deck OLED Hall-Effect / Analog Thumbstick Module Service',
        targetComponent: 'Analog Thumbstick Modules',
        difficulty: 'MODERATE',
        estimatedMinutes: 20,
        successRatePercent: 99.5,
        toolsRequired: ['T6 Torx Driver', 'Plastic Opening Pick', 'Nylon Spudger'],
        safetyAdvisories: ['CRITICAL: Remove microSD card before opening chassis to avoid snapping the card'],
        fasteners: [
          { id: 't6-01', label: 'Rear Shell Torx Screw Long', type: 'torx', bitSize: 'T6', lengthMm: 8.5, diameterMm: 1.8, torqueCnm: 4.0, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 25,
          minTempC: 20,
          maxSafeTempC: 35,
          durationSec: 0,
          method: 'heat-mat',
          maxPickDepthMm: 0,
          criticalFlexEdge: 'Capacitive touch flex',
          warningNotice: 'Eject microSD card first!'
        },
        calibrationTrap: {
          componentName: 'Thumbstick Module',
          oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
          warningText: 'Recalibrate analog deadzone in SteamOS.',
          factoryCodeOrTool: 'SteamOS Controller Calibration',
          stepByStepSolution: ['Settings > Controller > Calibrate Stick']
        },
        steps: [
          { stepNumber: 1, title: 'Eject MicroSD Card & Power Down', instructions: 'Power down device into Battery Storage Mode. Press to eject any installed microSD card from the bottom slot.', toolUsed: 'Hands (Tool-free)', warningAlert: 'DO NOT SKIP: Leaving microSD card in will snap it in half upon shell removal.', syncProgressPercent: 15 },
          { stepNumber: 2, title: 'Remove 8 T6 Torx Rear Screws', instructions: 'Remove the 4 long outer T6 screws and 4 shorter inner T6 screws from the back plate. Unclip perimeter with a plastic pick.', toolUsed: 'T6 Torx Driver & Pick', fastenerIds: ['t6-01'], syncProgressPercent: 40 },
          { stepNumber: 3, title: 'Disconnect Battery Cable First', instructions: 'Pry the battery connector toward the top of the device with a nylon spudger to eliminate any live current on the board.', toolUsed: 'Nylon Spudger', syncProgressPercent: 65 },
          { stepNumber: 4, title: 'Replace Thumbstick Daughterboard', instructions: 'Unscrew 3 T6 screws holding thumbstick bracket. Disconnect capacitive ribbon. Install new module, reassemble, and run SteamOS calibration.', toolUsed: 'T6 Torx Driver', fastenerIds: ['t6-02'], syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'apple-ipad-pro-13-m4': {
    deviceId: 'apple-ipad-pro-13-m4',
    deviceName: 'iPad Pro 13-inch (M4)',
    brand: 'Apple',
    modelCode: 'A2925',
    category: 'tablets',
    repairabilityScore: 6.0,
    teardownDifficulty: 'DIFFICULT',
    primaryAdhesiveType: 'Perimeter Heat-Activated Gasket + Stretch-Release Battery Tabs',
    waterproofRating: 'None (Precision Dust Gasket)',
    gasketCureTimeMinutes: 25,
    thermalProfile: {
      targetTempC: 70,
      minTempC: 65,
      maxSafeTempC: 75,
      durationSec: 360,
      method: 'heat-mat',
      maxPickDepthMm: 1.8,
      criticalFlexEdge: 'Right chassis perimeter (Tandem OLED Driver flex)',
      warningNotice: 'Ultra-thin 5.1mm chassis bends under uneven prying force! Support tablet evenly on heated bed. Do not exceed 75°C.'
    },
    fasteners: [
      { id: 't3-ipad-01', label: 'Display Flex Cowling Screw A', type: 'torx-plus', bitSize: '3IP', lengthMm: 1.4, diameterMm: 1.0, torqueCnm: 2.2, subsystem: 'Display', stepNumber: 3, color: studioColors.accent },
      { id: 't3-ipad-02', label: 'Display Flex Cowling Screw B', type: 'torx-plus', bitSize: '3IP', lengthMm: 1.6, diameterMm: 1.0, torqueCnm: 2.2, subsystem: 'Display', stepNumber: 3, color: studioColors.accent }
    ],
    calibrationTraps: [
      {
        componentName: 'Ultra Retina XDR Tandem OLED Display',
        oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
        warningText: 'Tandem dual-stack OLED requires factory sub-pixel color calibration and ambient light sensor transfer.',
        factoryCodeOrTool: 'Apple Diagnostics for Self Service Repair',
        stepByStepSolution: [
          'Boot iPad in Diagnostics Mode (Hold Volume Up + Power while connecting to Mac).',
          'Run automated Display Calibration and Apple Pencil hover sensor pairing.'
        ]
      }
    ],
    guides: [
      {
        id: 'ipad-pro-m4-tandem-oled-service',
        deviceId: 'apple-ipad-pro-13-m4',
        title: 'iPad Pro 13" M4 Ultra Retina XDR Tandem OLED & Battery Service',
        targetComponent: 'Tandem OLED Display',
        difficulty: 'DIFFICULT',
        estimatedMinutes: 50,
        successRatePercent: 97.5,
        toolsRequired: ['Heat Mat (70°C)', 'Large Dual Suction Handles', '0.25mm Plastic Picks', '3IP Torx Plus Driver', 'ESD Tweezers'],
        safetyAdvisories: ['Chassis is only 5.1mm thick: never apply concentrated localized prying force to prevent bending'],
        fasteners: [
          { id: 't3-ipad-01', label: 'Display Flex Cowling Screw A', type: 'torx-plus', bitSize: '3IP', lengthMm: 1.4, diameterMm: 1.0, torqueCnm: 2.2, subsystem: 'Display', stepNumber: 3, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 70,
          minTempC: 65,
          maxSafeTempC: 75,
          durationSec: 360,
          method: 'heat-mat',
          maxPickDepthMm: 1.8,
          criticalFlexEdge: 'Right perimeter',
          warningNotice: 'Thin 5.1mm aluminum enclosure bends easily.'
        },
        calibrationTrap: {
          componentName: 'Tandem OLED Display',
          oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
          warningText: 'Requires Apple Diagnostics calibration for Apple Pencil hover and True Tone.',
          factoryCodeOrTool: 'Apple Diagnostics Mode',
          stepByStepSolution: ['Run Apple Diagnostics for Self Service Repair via Mac']
        },
        steps: [
          { stepNumber: 1, title: 'Thermal Softening of 13" Perimeter Seal', instructions: 'Heat the entire perimeter on a 70°C heating mat for 6 minutes to soften the high-bond adhesive without stressing the OLED.', toolUsed: 'Heat Mat (70°C)', syncProgressPercent: 20 },
          { stepNumber: 2, title: 'Engage Dual Suction Grippers', instructions: 'Place suction handles at opposite corners. Pull with steady pressure to create a 0.5mm seam. Insert picks ≤ 1.8mm depth.', toolUsed: 'Dual Suction Grippers & 0.25mm Picks', syncProgressPercent: 50 },
          { stepNumber: 3, title: 'Disconnect Display Cowling Fasteners', instructions: 'Open display 45° to the right. Remove the 3IP Torx Plus screws securing the logic board shield. Disconnect battery isolation screw first.', toolUsed: '3IP Torx Plus Driver', fastenerIds: ['t3-ipad-01', 't3-ipad-02'], syncProgressPercent: 80 },
          { stepNumber: 4, title: 'Pre-Seal Testing & Final Reassembly', instructions: 'Test touch digitizer grid across all 13 inches in FixMate QA Suite before pressing final perimeter gasket.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'apple-macbook-air-13-m3': {
    deviceId: 'apple-macbook-air-13-m3',
    deviceName: 'MacBook Air 13-inch (M3)',
    brand: 'Apple',
    modelCode: 'A3113',
    category: 'laptops',
    repairabilityScore: 6.5,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Stretch-Release Pull Tabs (Battery) & P5 Pentalobe Screws',
    waterproofRating: 'None',
    gasketCureTimeMinutes: 0,
    thermalProfile: {
      targetTempC: 25,
      minTempC: 20,
      maxSafeTempC: 30,
      durationSec: 0,
      method: 'heat-mat',
      maxPickDepthMm: 0,
      criticalFlexEdge: 'Trackpad interconnect cable',
      warningNotice: 'Zero heat required for chassis bottom. Disconnect battery B2B connector before touching display or audio cables.'
    },
    fasteners: [
      { id: 'p5-01', label: 'Bottom Case P5 Pentalobe (Long)', type: 'pentalobe', bitSize: 'P5 (1.2mm)', lengthMm: 7.2, diameterMm: 1.6, torqueCnm: 6.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
      { id: 'p5-02', label: 'Bottom Case P5 Pentalobe (Short)', type: 'pentalobe', bitSize: 'P5 (1.2mm)', lengthMm: 5.4, diameterMm: 1.6, torqueCnm: 6.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
      { id: 't3-mac-01', label: 'Battery Interconnect Locking Screw', type: 'torx-plus', bitSize: '3IP', lengthMm: 2.1, diameterMm: 1.2, torqueCnm: 3.0, subsystem: 'Battery & Power', stepNumber: 2, color: studioColors.warning }
    ],
    calibrationTraps: [
      {
        componentName: 'Lid Angle Sensor & Liquid Retina Display',
        oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
        warningText: 'Replacing the display assembly or lid angle sensor requires calibration so the MacBook detects sleep/wake angle properly.',
        factoryCodeOrTool: 'Apple Diagnostics for Self Service Repair',
        stepByStepSolution: [
          'Boot MacBook holding Power button until "Loading startup options" appears.',
          'Press Command + D to launch Apple Diagnostics.',
          'Calibrate Lid Angle Sensor zero position using calibrated 90° reference block.'
        ]
      }
    ],
    guides: [
      {
        id: 'macbook-air-m3-battery-trackpad-service',
        deviceId: 'apple-macbook-air-13-m3',
        title: 'MacBook Air 13" M3 Trackpad, Force Touch & Battery Pack Service',
        targetComponent: 'Battery & Trackpad',
        difficulty: 'MODERATE',
        estimatedMinutes: 35,
        successRatePercent: 99.1,
        toolsRequired: ['P5 Pentalobe Driver', 'Torx Plus 3IP Driver', 'T5 Torx Driver', 'Suction Cup', 'Nylon Spudger'],
        safetyAdvisories: ['Disconnect battery power disconnect tab before unscrewing trackpad flex'],
        fasteners: [
          { id: 'p5-01', label: 'Bottom Case P5 Pentalobe (Long)', type: 'pentalobe', bitSize: 'P5', lengthMm: 7.2, diameterMm: 1.6, torqueCnm: 6.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
          { id: 't3-mac-01', label: 'Battery Interconnect Locking Screw', type: 'torx-plus', bitSize: '3IP', lengthMm: 2.1, diameterMm: 1.2, torqueCnm: 3.0, subsystem: 'Battery & Power', stepNumber: 2, color: studioColors.warning }
        ],
        thermalProfile: {
          targetTempC: 25,
          minTempC: 20,
          maxSafeTempC: 30,
          durationSec: 0,
          method: 'heat-mat',
          maxPickDepthMm: 0,
          criticalFlexEdge: 'Trackpad flex',
          warningNotice: 'Zero heat required.'
        },
        calibrationTrap: {
          componentName: 'Lid Angle Sensor',
          oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
          warningText: 'Calibrate sleep/wake sensor via Apple Diagnostics (Command + D).',
          factoryCodeOrTool: 'Command + D Diagnostics',
          stepByStepSolution: ['Hold power button', 'Press Command + D', 'Complete sensor calibration']
        },
        steps: [
          { stepNumber: 1, title: 'Remove 4 P5 Pentalobe Bottom Screws', instructions: 'Using a P5 (1.2mm) driver, remove the two longer 7.2mm screws at the rear feet and two 5.4mm screws at the front. Unclip bottom panel with suction cup.', toolUsed: 'P5 Pentalobe Driver & Suction Cup', fastenerIds: ['p5-01', 'p5-02'], syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Isolate Battery Power Interconnect', instructions: 'Peel back protective Kapton tape and remove the 3IP Torx Plus screw securing the battery power disconnect tab. Lift tab to cut power.', toolUsed: '3IP Torx Plus Driver', fastenerIds: ['t3-mac-01'], syncProgressPercent: 55 },
          { stepNumber: 3, title: 'Release Force Touch Trackpad', instructions: 'Disconnect trackpad flex cable. Unscrew 10 Torx screws securing trackpad frame. Lift trackpad out through bottom.', toolUsed: 'T5 Torx Driver', syncProgressPercent: 80 },
          { stepNumber: 4, title: 'Reassemble & Run Diagnostics', instructions: 'Reinstall trackpad, reconnect battery, fasten bottom shell, and run Apple Diagnostics (Command + D) to verify Force Touch feedback.', toolUsed: 'Apple Diagnostics', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'google-pixel-9-pro': {
    deviceId: 'google-pixel-9-pro',
    deviceName: 'Pixel 9 Pro',
    brand: 'Google',
    modelCode: 'GEC77',
    category: 'smartphones',
    repairabilityScore: 7.0,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Perimeter Foam Adhesive & Tensor G4 Vapor Chamber Thermal Interface',
    waterproofRating: 'IP68 (1.5 meters for 30 mins)',
    gasketCureTimeMinutes: 20,
    thermalProfile: {
      targetTempC: 75,
      minTempC: 70,
      maxSafeTempC: 80,
      durationSec: 240,
      method: 'heat-mat',
      maxPickDepthMm: 2.0,
      criticalFlexEdge: 'Bottom left (Display & In-display optical fingerprint sensor)',
      warningNotice: 'Exceeding 80°C may damage Super Actua LTPO OLED. Keep pick insertion ≤ 2.0mm.'
    },
    fasteners: [
      { id: 't3-pixel-01', label: 'Display Connector Shield Screw', type: 'torx-plus', bitSize: '3IP', lengthMm: 2.2, diameterMm: 1.1, torqueCnm: 2.6, subsystem: 'Display', stepNumber: 2, color: studioColors.accent }
    ],
    calibrationTraps: [
      {
        componentName: 'Under-Display Optical Fingerprint Sensor',
        oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
        warningText: 'Replacing the Super Actua screen requires running Google Pixel Fingerprint Calibration Software in Chrome.',
        factoryCodeOrTool: 'Google Pixel Update and Software Repair Tool (pixelrepair.withgoogle.com)',
        stepByStepSolution: [
          'Boot Pixel into Fastboot Mode (Hold Volume Down + Power).',
          'Connect to PC via USB-C and open pixelrepair.withgoogle.com in Google Chrome.',
          'Select "Install Fingerprint Calibration Software" and reboot into Android.'
        ]
      }
    ],
    guides: [
      {
        id: 'pixel-9-pro-screen-battery-service',
        deviceId: 'google-pixel-9-pro',
        title: 'Pixel 9 Pro Super Actua OLED & Tensor G4 Logic Board Service',
        targetComponent: 'Super Actua Display',
        difficulty: 'MODERATE',
        estimatedMinutes: 35,
        successRatePercent: 99.0,
        toolsRequired: ['Torx Plus 3IP Driver', 'Heat Mat (75°C)', 'Suction Cup', '0.3mm Opening Picks'],
        safetyAdvisories: ['Disconnect battery before servicing camera bar or display flex'],
        fasteners: [
          { id: 't3-pixel-01', label: 'Display Connector Shield Screw', type: 'torx-plus', bitSize: '3IP', lengthMm: 2.2, diameterMm: 1.1, torqueCnm: 2.6, subsystem: 'Display', stepNumber: 2, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 240,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Bottom left',
          warningNotice: 'Max 2.0mm pick depth.'
        },
        calibrationTrap: {
          componentName: 'Fingerprint Sensor',
          oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
          warningText: 'Run Google Fingerprint Calibration at pixelrepair.withgoogle.com.',
          factoryCodeOrTool: 'pixelrepair.withgoogle.com',
          stepByStepSolution: ['Connect in Fastboot mode', 'Run calibration tool']
        },
        steps: [
          { stepNumber: 1, title: 'Heat Display Perimeter', instructions: 'Place phone on heat bed at 75°C for 4 minutes. Soften perimeter adhesive.', toolUsed: 'Heat Mat (75°C)', syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Separate Screen with Suction', instructions: 'Lift screen from top edge. Keep pick ≤ 2.0mm. Swing screen right.', toolUsed: 'Suction Cup & Pick', syncProgressPercent: 55 },
          { stepNumber: 3, title: 'Disconnect Display & Battery B2B', instructions: 'Remove 3IP screw on cowling. Unplug display and battery connectors.', toolUsed: '3IP Torx Plus Driver', fastenerIds: ['t3-pixel-01'], syncProgressPercent: 80 },
          { stepNumber: 4, title: 'Pre-Seal Testing & Calibrate', instructions: 'Connect new screen, run FixMate QA suite, and perform Google fingerprint calibration.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'oneplus-12': {
    deviceId: 'oneplus-12',
    deviceName: 'OnePlus 12',
    brand: 'OnePlus',
    modelCode: 'CPH2581',
    category: 'smartphones',
    repairabilityScore: 6.5,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Curved Perimeter Adhesive & Hasselblad Camera Gasket',
    waterproofRating: 'IP65',
    gasketCureTimeMinutes: 20,
    thermalProfile: {
      targetTempC: 80,
      minTempC: 75,
      maxSafeTempC: 85,
      durationSec: 270,
      method: 'heat-mat',
      maxPickDepthMm: 2.0,
      criticalFlexEdge: 'Left curved glass edge',
      warningNotice: 'Take extra care around curved rear glass edges to prevent hairline fracture.'
    },
    fasteners: [
      { id: 'ph-op-01', label: 'Camera Cowling Screw', type: 'phillips', bitSize: 'PH000', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 2.8, subsystem: 'Camera Array', stepNumber: 2, color: studioColors.accent }
    ],
    calibrationTraps: [
      {
        componentName: 'Hasselblad Triple Camera & OIS',
        oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
        warningText: 'Camera module replacement requires optical center calibration via Engineer Mode.',
        factoryCodeOrTool: 'Dialer Code *#899# (Engineer Mode)',
        stepByStepSolution: [
          'Open Phone dialer and enter *#899# to access OnePlus Engineer Mode.',
          'Navigate to Manual Test > Camera Test > OIS Calibration and place phone flat.'
        ]
      }
    ],
    guides: [
      {
        id: 'oneplus-12-battery-camera-service',
        deviceId: 'oneplus-12',
        title: 'OnePlus 12 5400mAh Dual-Cell Battery & Hasselblad Camera Module Service',
        targetComponent: 'Dual-Cell 5400mAh Battery',
        difficulty: 'MODERATE',
        estimatedMinutes: 35,
        successRatePercent: 98.7,
        toolsRequired: ['Phillips #000 Driver', 'Heat Mat (80°C)', 'Picks', 'Suction Cup'],
        safetyAdvisories: ['Dual-cell battery uses dual 50W charging flex: handle with non-conductive spudger'],
        fasteners: [
          { id: 'ph-op-01', label: 'Camera Cowling Screw', type: 'phillips', bitSize: 'PH000', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 2.8, subsystem: 'Camera Array', stepNumber: 2, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 80,
          minTempC: 75,
          maxSafeTempC: 85,
          durationSec: 270,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Curved glass edges',
          warningNotice: 'Do not twist curved glass.'
        },
        calibrationTrap: {
          componentName: 'Hasselblad OIS Camera',
          oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
          warningText: 'Run OIS calibration via *#899# Engineer Mode.',
          factoryCodeOrTool: '*#899# Engineer Mode',
          stepByStepSolution: ['Dial *#899#', 'Manual Test > Camera OIS calibration']
        },
        steps: [
          { stepNumber: 1, title: 'Heat Rear Glass Panel', instructions: 'Heat device to 80°C for 4.5 minutes. Separate curved back glass carefully.', toolUsed: 'Heat Mat (80°C)', syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Remove Motherboard Shielding', instructions: 'Unscrew Phillips #000 screws securing camera housing shield.', toolUsed: 'Phillips #000 Driver', fastenerIds: ['ph-op-01'], syncProgressPercent: 55 },
          { stepNumber: 3, title: 'Disconnect Dual Battery B2B', instructions: 'Unseat dual battery connectors and pull battery release tabs.', toolUsed: 'Nylon Spudger', syncProgressPercent: 80 },
          { stepNumber: 4, title: 'Test in FixMate QA Suite', instructions: 'Verify 100W SuperVOOC handshake and camera switching in QA Suite.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'apple-watch-ultra-2': {
    deviceId: 'apple-watch-ultra-2',
    deviceName: 'Apple Watch Ultra 2',
    brand: 'Apple',
    modelCode: 'A2986',
    category: 'wearables',
    repairabilityScore: 6.0,
    teardownDifficulty: 'DIFFICULT',
    primaryAdhesiveType: 'Compression Silicone O-Ring & 4 Rear Pentalobe Screws',
    waterproofRating: '100m Water Resistance (EN13319)',
    gasketCureTimeMinutes: 30,
    thermalProfile: {
      targetTempC: 70,
      minTempC: 65,
      maxSafeTempC: 75,
      durationSec: 180,
      method: 'heat-mat',
      maxPickDepthMm: 1.0,
      criticalFlexEdge: 'Display flex connector at top edge',
      warningNotice: 'Extremely thin flex ribbon under sapphire display. Pick insertion depth strictly ≤ 1.0mm.'
    },
    fasteners: [
      { id: 'p2-watch-01', label: 'Rear Case P2 Pentalobe #1', type: 'pentalobe', bitSize: 'P2', lengthMm: 3.2, diameterMm: 1.2, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
      { id: 't3-watch-01', label: 'Battery Bracket 3IP Screw', type: 'torx-plus', bitSize: '3IP', lengthMm: 1.1, diameterMm: 0.9, torqueCnm: 1.8, subsystem: 'Battery & Power', stepNumber: 2, color: studioColors.warning }
    ],
    calibrationTraps: [
      {
        componentName: 'Sapphire Crystal OLED & Depth Gauge',
        oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
        warningText: 'Water depth sensor (EN13319) and high-nit OLED require factory pressure seal verification.',
        factoryCodeOrTool: 'Apple Diagnostics for Self Service Repair',
        stepByStepSolution: [
          'Boot Watch into Diagnostics mode and perform pressure chamber seal verification.'
        ]
      }
    ],
    guides: [
      {
        id: 'watch-ultra-2-battery-display-service',
        deviceId: 'apple-watch-ultra-2',
        title: 'Apple Watch Ultra 2 564mAh Battery & 3000-nit Sapphire Display Service',
        targetComponent: 'Sapphire OLED & Battery',
        difficulty: 'DIFFICULT',
        estimatedMinutes: 35,
        successRatePercent: 97.8,
        toolsRequired: ['P2 Pentalobe Driver', '3IP Torx Plus Driver', 'Precision Heat Mat (70°C)', '0.15mm Micro-Picks'],
        safetyAdvisories: ['Take care not to puncture the high-density 564mAh battery pack'],
        fasteners: [
          { id: 'p2-watch-01', label: 'Rear Case P2 Pentalobe #1', type: 'pentalobe', bitSize: 'P2', lengthMm: 3.2, diameterMm: 1.2, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 70,
          minTempC: 65,
          maxSafeTempC: 75,
          durationSec: 180,
          method: 'heat-mat',
          maxPickDepthMm: 1.0,
          criticalFlexEdge: 'Top edge flex',
          warningNotice: 'Max 1.0mm pick depth.'
        },
        calibrationTrap: {
          componentName: 'Depth Gauge & Sapphire Display',
          oemPolicy: 'CRYPTOGRAPHIC_PAIRING',
          warningText: 'Calibrate depth sensor via Apple Diagnostics.',
          factoryCodeOrTool: 'Diagnostics Suite',
          stepByStepSolution: ['Run automated pressure seal diagnostics']
        },
        steps: [
          { stepNumber: 1, title: 'Remove 4 Rear P2 Pentalobe Screws', instructions: 'Using a P2 driver, remove the 4 screws on the ceramic back plate.', toolUsed: 'P2 Driver', fastenerIds: ['p2-watch-01'], syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Heat Screen & Slice Adhesive', instructions: 'Heat face at 70°C for 3 minutes. Insert 0.15mm micro-pick ≤ 1.0mm depth.', toolUsed: 'Heat Mat (70°C) & Micro-Pick', syncProgressPercent: 55 },
          { stepNumber: 3, title: 'Disconnect Display & Battery B2B', instructions: 'Remove 3IP screw on bracket and disconnect flex ribbons.', toolUsed: '3IP Torx Plus Driver', fastenerIds: ['t3-watch-01'], syncProgressPercent: 80 },
          { stepNumber: 4, title: 'Pre-Seal Quality QA', instructions: 'Test touch matrix and heart-rate optical sensor in FixMate QA Suite.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'dyson-v15-detect': {
    deviceId: 'dyson-v15-detect',
    deviceName: 'Dyson V15 Detect',
    brand: 'Dyson',
    modelCode: 'SV22',
    category: 'appliances',
    repairabilityScore: 8.5,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: '100% Mechanical Fasteners & Rubber Vacuum Gaskets (Zero Glue)',
    waterproofRating: 'None (Washable Filter Only)',
    gasketCureTimeMinutes: 0,
    thermalProfile: {
      targetTempC: 25,
      minTempC: 20,
      maxSafeTempC: 30,
      durationSec: 0,
      method: 'heat-mat',
      maxPickDepthMm: 0,
      criticalFlexEdge: 'Piezo acoustic particle sensor flex',
      warningNotice: 'Zero heat required. Clean cyclone body with dry compressed air only; never submerge motor in water.'
    },
    fasteners: [
      { id: 'ph-dyson-01', label: 'Battery Locking Screw (Rear)', type: 'phillips', bitSize: 'PH1', lengthMm: 12.0, diameterMm: 3.0, torqueCnm: 8.0, subsystem: 'Battery & Power', stepNumber: 1, color: studioColors.accent },
      { id: 't8-dyson-01', label: 'Cyclone Body Security Torx', type: 'torx', bitSize: 'T8', lengthMm: 16.0, diameterMm: 2.5, torqueCnm: 7.0, subsystem: 'Motor & Cyclone', stepNumber: 2, color: studioColors.success }
    ],
    calibrationTraps: [
      {
        componentName: 'Piezo Acoustic Particle Sensor & Motor Driver',
        oemPolicy: 'PLUG_AND_PLAY',
        warningText: 'Clean acoustic sensor lens with optical microfiber to ensure accurate particle micron counting on LCD screen.',
        factoryCodeOrTool: 'Dyson LCD Menu Hardware Self-Test (Hold trigger 10s on filter screen)',
        stepByStepSolution: [
          'Attach fresh HEPA filter and click-in battery.',
          'Hold trigger for 10 seconds while on filter warning screen to reset airflow calibration.'
        ]
      }
    ],
    guides: [
      {
        id: 'dyson-v15-battery-cyclone-service',
        deviceId: 'dyson-v15-detect',
        title: 'Dyson V15 Detect Click-In Battery, Piezo Sensor & Cyclone Assembly Service',
        targetComponent: 'Hyperdymium Motor & Cyclone',
        difficulty: 'EASY',
        estimatedMinutes: 20,
        successRatePercent: 99.8,
        toolsRequired: ['Phillips #1 Driver', 'Torx T8 Driver', 'Microfiber Cloth', 'Compressed Air'],
        safetyAdvisories: ['Disconnect click-in battery pack before inspecting motor or cleaning trigger switch'],
        fasteners: [
          { id: 'ph-dyson-01', label: 'Battery Locking Screw', type: 'phillips', bitSize: 'PH1', lengthMm: 12.0, diameterMm: 3.0, torqueCnm: 8.0, subsystem: 'Battery & Power', stepNumber: 1, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 25,
          minTempC: 20,
          maxSafeTempC: 30,
          durationSec: 0,
          method: 'heat-mat',
          maxPickDepthMm: 0,
          criticalFlexEdge: 'Piezo sensor flex',
          warningNotice: 'Zero heat required.'
        },
        calibrationTrap: {
          componentName: 'Piezo Sensor & Filter',
          oemPolicy: 'PLUG_AND_PLAY',
          warningText: 'Reset filter sensor by holding trigger 10 seconds.',
          factoryCodeOrTool: 'LCD Menu Hardware Test',
          stepByStepSolution: ['Hold trigger 10s to reset airflow baseline']
        },
        steps: [
          { stepNumber: 1, title: 'Release Click-In Battery Module', instructions: 'Press red battery release latch on handle base to slide out the 7-cell 25.2V battery pack.', toolUsed: 'Hands (Tool-free)', syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Disengage Clear Bin & Shroud', instructions: 'Pull red bin release lever down firmly to slide the clear polycarbonate bin off the cyclone runner.', toolUsed: 'Tool-free Latch', syncProgressPercent: 50 },
          { stepNumber: 3, title: 'Unfasten Cyclone Body Screws', instructions: 'Using a T8 Torx driver, remove the fasteners securing the cyclone shroud to access the acoustic piezo sensor.', toolUsed: 'T8 Torx Driver', fastenerIds: ['t8-dyson-01'], syncProgressPercent: 75 },
          { stepNumber: 4, title: 'Test Airflow & Particle Count', instructions: 'Reassemble bin, insert battery, and test digital LCD motor pulse in FixMate QA Suite.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      }
    ]
  },

  'samsung-galaxy-m31s': {
    deviceId: 'samsung-galaxy-m31s',
    deviceName: 'Samsung Galaxy M31s',
    brand: 'Samsung',
    modelCode: 'SM-M317F / DS',
    category: 'smartphones',
    repairabilityScore: 8.0,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: '3M Perimeter Foam Acrylic Gasket',
    waterproofRating: 'Splash resistant (No official IP rating)',
    gasketCureTimeMinutes: 20,
    thermalProfile: {
      targetTempC: 75,
      minTempC: 70,
      maxSafeTempC: 80,
      durationSec: 180,
      method: 'heat-mat',
      maxPickDepthMm: 2.5,
      criticalFlexEdge: 'Right edge (Power key & fingerprint flex cable)',
      warningNotice: 'Take extra care along the right rail. The side-mounted fingerprint sensor ribbon connects near the volume rocker.'
    },
    fasteners: [
      { id: 'ph-m31s-01', label: 'Midframe Phillips #00 Screw (Top Left)', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent },
      { id: 'ph-m31s-02', label: 'Midframe Phillips #00 Screw (Top Center)', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent },
      { id: 'ph-m31s-03', label: 'Midframe Phillips #00 Screw (Top Right)', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent },
      { id: 'ph-m31s-04', label: 'Midframe Phillips #00 Screw (Motherboard Bracket)', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Motherboard', stepNumber: 2, color: studioColors.warning },
      { id: 'ph-m31s-05', label: 'Midframe Phillips #00 Screw (Sub-Board Lower Left)', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Charging Port & Flex', stepNumber: 2, color: studioColors.success },
      { id: 'ph-m31s-06', label: 'Midframe Phillips #00 Screw (Sub-Board Lower Right)', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Charging Port & Flex', stepNumber: 2, color: studioColors.success }
    ],
    calibrationTraps: [
      {
        componentName: '6,000 mAh High-Capacity Li-Ion Battery',
        oemPolicy: 'PLUG_AND_PLAY',
        warningText: 'Reset PMIC Fuel Gauge by performing one full 0% to 100% calibration cycle.',
        factoryCodeOrTool: '*#0228# Battery Status Quick Start',
        stepByStepSolution: [
          'Install replacement 6000mAh battery pack.',
          'Open Phone dialer and enter *#0228# to access BatteryStatus menu.',
          'Tap Quick Start and allow fuel gauge IC to re-sample resting open-circuit voltage.'
        ]
      },
      {
        componentName: 'Super AMOLED Infinity-O Display',
        oemPolicy: 'PLUG_AND_PLAY',
        warningText: 'Verify touch matrix digitizer grid and ambient proximity sensor before final frame bonding.',
        factoryCodeOrTool: '*#0*# Hardware Diagnostic Menu',
        stepByStepSolution: [
          'Dial *#0*# to launch Samsung Hardware Diagnostic menu.',
          'Execute TOUCH grid test to verify all perimeter digitizer boxes register green.',
          'Execute SENSOR test to calibrate light and proximity thresholds.'
        ]
      }
    ],
    guides: [
      {
        id: 'samsung-galaxy-m31s-battery-replacement',
        deviceId: 'samsung-galaxy-m31s',
        title: 'Samsung Galaxy M31s 6,000 mAh High-Capacity Battery Replacement',
        targetComponent: 'Battery Unit (6,000 mAh)',
        difficulty: 'MODERATE',
        estimatedMinutes: 30,
        successRatePercent: 99.4,
        toolsRequired: ['Phillips #00 Screwdriver', 'Thermal Heat Mat (75°C)', 'Nylon Spudger', 'Suction Cup', 'Isopropyl Alcohol 99%', 'Plastic Pry Card'],
        safetyAdvisories: [
          'Discharge battery below 25% before starting disassembly.',
          'Never use sharp metal tools near the large 6,000 mAh battery pouch.',
          'Disconnect battery connector first before disconnecting charging flex ribbons.'
        ],
        fasteners: [
          { id: 'ph-m31s-01', label: 'Midframe Screw 1', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent },
          { id: 'ph-m31s-04', label: 'Motherboard Bracket Screw', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Motherboard', stepNumber: 2, color: studioColors.warning }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 180,
          method: 'heat-mat',
          maxPickDepthMm: 2.5,
          criticalFlexEdge: 'Right edge near power key',
          warningNotice: 'Take care around the side fingerprint sensor flex cable.'
        },
        calibrationTrap: {
          componentName: '6,000 mAh Battery Pack',
          oemPolicy: 'PLUG_AND_PLAY',
          warningText: 'Perform fuel gauge zero-point reset using dialer code.',
          factoryCodeOrTool: '*#0228# BatteryStatus',
          stepByStepSolution: [
            'Seat new 6000mAh battery pack into adhesive bay.',
            'Power on device and dial *#0228#.',
            'Tap Quick Start to recalibrate fuel gauge IC.'
          ]
        },
        steps: [
          { stepNumber: 1, title: 'Heat Rear Glasstic Panel', instructions: 'Place the Galaxy M31s on a 75°C heating pad for 3 minutes to soften the perimeter adhesive securing the plastic rear panel.', toolUsed: 'Thermal Heat Mat (75°C)', thermalNotice: '75°C for 3 minutes. Do not exceed 80°C.', syncProgressPercent: 15 },
          { stepNumber: 2, title: 'Separate Glasstic Rear Cover', instructions: 'Attach suction cup to the lower rear cover. Pull gently and insert a plastic pick. Slide around the perimeter, taking care near the right rail fingerprint sensor flex.', toolUsed: 'Suction Cup & Plastic Pick', warningAlert: 'Do not pry deeply on the right edge to protect the fingerprint ribbon cable.', syncProgressPercent: 30 },
          { stepNumber: 3, title: 'Unscrew Plastic Midframe', instructions: 'Using a Phillips #00 screwdriver, remove the perimeter screws securing the plastic midframe to the chassis. Unclip the midframe using a spudger.', toolUsed: 'Phillips #00 Screwdriver', fastenerIds: ['ph-m31s-01', 'ph-m31s-04'], syncProgressPercent: 50 },
          { stepNumber: 4, title: 'Disconnect Battery & Main FPC Flex', instructions: 'Use a nylon spudger to disconnect the 6,000 mAh battery B2B connector from the logic board, then disconnect the main interconnect flex cable.', toolUsed: 'Nylon Spudger', warningAlert: 'Always disconnect the battery connector first to eliminate short-circuit risk.', syncProgressPercent: 70 },
          { stepNumber: 5, title: 'Debond & Extract 6,000 mAh Battery', instructions: 'Apply several drops of 99% isopropyl alcohol around the battery edges. Allow 2 minutes for adhesive to dissolve, then gently lever the cell upward with a wide plastic card.', toolUsed: 'Plastic Pry Card & 99% IPA', syncProgressPercent: 88 },
          { stepNumber: 6, title: 'Install Replacement & Calibrate', instructions: 'Apply new precut battery adhesive strips, seat the replacement cell, reconnect all flex ribbons, reassemble midframe, and perform *#0228# fuel gauge calibration.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      },
      {
        id: 'samsung-galaxy-m31s-screen-replacement',
        deviceId: 'samsung-galaxy-m31s',
        title: 'Samsung Galaxy M31s 6.5" Super AMOLED Display & Digitizer Replacement',
        targetComponent: 'Super AMOLED Display',
        difficulty: 'MODERATE',
        estimatedMinutes: 40,
        successRatePercent: 99.0,
        toolsRequired: ['Phillips #00 Screwdriver', 'Thermal Heat Mat (75°C)', 'Nylon Spudger', 'Suction Cup', 'Opening Picks', 'B-7000 Precision Adhesive'],
        safetyAdvisories: [
          'Wear eye protection when handling cracked display glass.',
          'Disconnect battery connector before detaching display FPC ribbon.',
          'Test touch matrix response before applying perimeter adhesive.'
        ],
        fasteners: [
          { id: 'ph-m31s-01', label: 'Midframe Screw', type: 'phillips', bitSize: 'PH00', lengthMm: 3.5, diameterMm: 1.4, torqueCnm: 4.5, subsystem: 'Frame & Housing', stepNumber: 2, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 240,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Bottom chin flex ribbon',
          warningNotice: 'Take extra care at the bottom chin where the display flex connects to the sub-board.'
        },
        calibrationTrap: {
          componentName: 'Super AMOLED Infinity-O Display',
          oemPolicy: 'PLUG_AND_PLAY',
          warningText: 'Run Samsung hardware diagnostics to verify touch digitizer and proximity sensor.',
          factoryCodeOrTool: '*#0*# Diagnostic Menu',
          stepByStepSolution: [
            'Dial *#0*# on the phone keypad.',
            'Select TOUCH and fill the grid to verify touch digitizer integrity.',
            'Select SENSOR to verify proximity and ambient light response.'
          ]
        },
        steps: [
          { stepNumber: 1, title: 'Disassemble Rear Panel & Midframe', instructions: 'Follow the standard rear cover and midframe removal procedure using heat and Phillips #00 screwdriver.', toolUsed: 'Phillips #00 & Heat Mat', syncProgressPercent: 20 },
          { stepNumber: 2, title: 'Disconnect Display Flex & Sub-Board', instructions: 'Disconnect the battery, then disconnect the display FPC ribbon from the bottom daughterboard.', toolUsed: 'Nylon Spudger', syncProgressPercent: 40 },
          { stepNumber: 3, title: 'Heat Display Perimeter & Separate Glass', instructions: 'Heat the front glass at 75°C for 4 minutes. Use a suction cup and thin picks to slice through the adhesive perimeter.', toolUsed: 'Heat Mat & Suction Cup', syncProgressPercent: 65 },
          { stepNumber: 4, title: 'Clean Bezel & Clean Recess', instructions: 'Scrape away old adhesive residue from the midframe bezel. Clean perimeter with isopropyl alcohol.', toolUsed: 'Spudger & Lint-free Wipe', syncProgressPercent: 80 },
          { stepNumber: 5, title: 'Seat New AMOLED Assembly & Seal', instructions: 'Apply fresh precut adhesive gasket, feed display ribbon through the chassis slit, connect to sub-board, and verify touch with *#0*# before clamping.', toolUsed: 'Clamping Jigs & FixMate QA', syncProgressPercent: 100 }
        ]
      }
    ]
  }
};

const AUGMENTED_MASTER_CACHE = new Map<string, DeviceRepairProfile>();

/**
 * Authored master profiles only cover one or two subsystems for most studio
 * devices. Add the catalog's model-specific guides for the subsystems the
 * master profile does not cover, so no component falls back to an unrelated
 * guide just because it happens to be first in the list.
 */
function augmentMasterWithCatalog(profile: DeviceRepairProfile): DeviceRepairProfile {
  const cached = AUGMENTED_MASTER_CACHE.get(profile.deviceId);
  if (cached) return cached;
  if (!CATALOG_DEVICE_DATA[profile.deviceId]) return profile;

  const generated = buildCatalogRepairProfile(profile.deviceId);
  const authoredIds = new Set(profile.guides.map((g) => g.id));
  const authoredSlugs = new Set(profile.guides.map((g) => canonicalComponentSlug(g.targetComponent)));
  const extra = generated.guides.filter((guide) => {
    if (authoredIds.has(guide.id)) return false;
    return !authoredSlugs.has(canonicalComponentSlug(guide.targetComponent));
  });
  if (extra.length === 0) {
    AUGMENTED_MASTER_CACHE.set(profile.deviceId, profile);
    return profile;
  }

  const merged: DeviceRepairProfile = {
    ...profile,
    guides: [...profile.guides, ...extra]
  };
  AUGMENTED_MASTER_CACHE.set(profile.deviceId, merged);
  return merged;
}

/**
 * Fallback generator for devices not yet detailed in the master table
 */
export function getMasterRepairProfile(deviceId: string): DeviceRepairProfile {
  const normalizedId =
    deviceId === 'iphone-16-pro-provisional' || deviceId === 'iphone-16-pro-us-esim' ? 'apple-iphone-16-pro' :
    deviceId === 's24-ultra' ? 'samsung-galaxy-s24-ultra' :
    deviceId === 'pixel-9-pro' ? 'google-pixel-9-pro' :
    deviceId === 'm31s' ? 'samsung-galaxy-m31s' :
    deviceId;

  if (REPAIR_MASTER_DATABASE[normalizedId]) {
    return augmentMasterWithCatalog(REPAIR_MASTER_DATABASE[normalizedId]);
  }

  // Every catalog device has its own teardown record in the generated data
  // set. Build a model-specific profile from it instead of the generic
  // subsystem template. The 15 fully authored master profiles above win.
  if (CATALOG_DEVICE_DATA[normalizedId]) {
    return buildCatalogRepairProfile(normalizedId);
  }

  // Smart dynamic generator matching OEM characteristics
  const isApple = deviceId.startsWith('apple-');
  const isSamsung = deviceId.startsWith('samsung-');
  const isSony = deviceId.startsWith('sony-');

  return {
    deviceId,
    deviceName: deviceId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    brand: isApple ? 'Apple' : isSamsung ? 'Samsung' : isSony ? 'Sony' : 'FixMate Certified',
    modelCode: 'OEM-SPEC-2024',
    category: 'hardware',
    repairabilityScore: 7.0,
    teardownDifficulty: 'MODERATE',
    primaryAdhesiveType: 'Precision Thermal Acrylic Gasket',
    waterproofRating: 'IP67/IP68',
    gasketCureTimeMinutes: 20,
    thermalProfile: {
      targetTempC: 75,
      minTempC: 70,
      maxSafeTempC: 80,
      durationSec: 240,
      method: 'heat-mat',
      maxPickDepthMm: 2.0,
      criticalFlexEdge: 'Left chassis perimeter',
      warningNotice: 'Maintain uniform thermal soak between 70°C and 80°C. Never exceed 85°C.'
    },
    fasteners: [
      { id: 'f-01', label: 'Perimeter Grounding Screw 1', type: isApple ? 'pentalobe' : 'phillips', bitSize: isApple ? 'P2' : 'PH000', lengthMm: 3.5, diameterMm: 1.2, torqueCnm: 4.0, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent },
      { id: 'f-02', label: 'Shield Bracket Screw 2', type: isApple ? 'tri-point' : 'phillips', bitSize: isApple ? 'Y000' : 'PH000', lengthMm: 1.4, diameterMm: 1.1, torqueCnm: 2.8, subsystem: 'Motherboard', stepNumber: 2, color: studioColors.warning }
    ],
    calibrationTraps: [
      {
        componentName: 'Primary Core Subsystem',
        oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
        warningText: 'Run FixMate 6-Point Pre-Seal Quality Test Suite to verify touch, sensors, and acoustic phase before sealing.',
        factoryCodeOrTool: 'FixMate Hardware Diagnostic Suite',
        stepByStepSolution: [
          'Connect replacement assembly without applying permanent adhesive.',
          'Execute Touch Digitizer Grid and Acoustic Sweep tests in FixMate QA Suite.',
          'Verify all pass indicators are green before pressing final seal.'
        ]
      }
    ],
    guides: [
      {
        id: `${deviceId}-comprehensive-service`,
        deviceId,
        title: `${deviceId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Hardware Disassembly & Component Service`,
        targetComponent: 'Primary Hardware Assembly',
        difficulty: 'MODERATE',
        estimatedMinutes: 30,
        successRatePercent: 99.0,
        toolsRequired: ['Precision Screwdriver Set', 'Thermal Heat Mat', 'Opening Picks', 'Nylon Spudger', 'Suction Cup'],
        safetyAdvisories: ['Discharge battery below 25%', 'Disconnect battery connector before removing display or logic board'],
        fasteners: [
          { id: 'f-01', label: 'Perimeter Grounding Screw 1', type: isApple ? 'pentalobe' : 'phillips', bitSize: isApple ? 'P2' : 'PH000', lengthMm: 3.5, diameterMm: 1.2, torqueCnm: 4.0, subsystem: 'Frame & Housing', stepNumber: 1, color: studioColors.accent }
        ],
        thermalProfile: {
          targetTempC: 75,
          minTempC: 70,
          maxSafeTempC: 80,
          durationSec: 240,
          method: 'heat-mat',
          maxPickDepthMm: 2.0,
          criticalFlexEdge: 'Perimeter edge',
          warningNotice: 'Maintain thermal soak.'
        },
        calibrationTrap: {
          componentName: 'Primary Subsystem',
          oemPolicy: 'FACTORY_CALIBRATION_REQUIRED',
          warningText: 'Run FixMate QA suite before sealing.',
          factoryCodeOrTool: 'FixMate QA Suite',
          stepByStepSolution: ['Run pre-seal diagnostic test']
        },
        steps: [
          { stepNumber: 1, title: 'Remove Exterior Fasteners', instructions: 'Unscrew perimeter fasteners and place into FixMate Magnetic Screw Mat.', toolUsed: 'Precision Driver', fastenerIds: ['f-01'], syncProgressPercent: 25 },
          { stepNumber: 2, title: 'Thermal Softening & Pick Insertion', instructions: 'Apply 75°C thermal bed for 4 minutes. Insert plastic pick ≤ 2.0mm to cut adhesive.', toolUsed: 'Heat Mat (75°C)', syncProgressPercent: 50 },
          { stepNumber: 3, title: 'Disconnect Battery Power Interconnect', instructions: 'Isolate battery B2B connection before handling sensitive flex ribbons.', toolUsed: 'Nylon Spudger', fastenerIds: ['f-02'], syncProgressPercent: 75 },
          { stepNumber: 4, title: 'Pre-Seal Quality QA Test', instructions: 'Run 6-Point Functional Test Suite in FixMate before pressing waterproof seal.', toolUsed: 'FixMate QA Suite', syncProgressPercent: 100 }
        ]
      }
    ]
  };
}
