import * as THREE from 'three';
import { Builder, DEG, rrShape, stadiumShape } from '../core/builder.js';
import { createMaterialSet, canvasTex } from '../core/materials.js';
import {
  drawQrMatrix,
  drawBrandMark,
  makeIcTexture,
  makeScreenTexture,
  addProCameraLens,
  addPcbDetailLayer,
  addBatteryModule,
} from './shared-details.js';

/**
 * Create a complete, iPhone-16-Pro-Max-grade interactive 3D smartphone definition from a compact hardware manifest.
 * Every device receives its own real dimensions, finishes, display style, camera island architecture, SoC/NAND/Battery
 * labels, 20+ removable internal/external modules, repair tool plans, and sub-assembly micro-workbenches.
 */
export function defineSlabPhone(spec) {
  const {
    id,
    name,
    maker,
    year,
    projected = false,
    category = 'Smartphones',
    tagline,
    dims = { W: 76.8, H: 162.8, D: 8.5, R: 10.5 },
    specs = [],
    finishes = {
      obsidian: { name: 'Obsidian Black', swatch: '#272930', rail: '#2d3038', backGlass: '#1b1d23', bumpTint: '#15171c', ring: '#424652', logo: '#8f96a3', antenna: '#181a20', accent: '#ff6a2b' },
    },
    defaultFinish = Object.keys(finishes)[0],
    displayStyle = 'punch',       // 'island' | 'notch' | 'punch' | 'classic-home' | 'bezelless'
    islandStyle = 'vertical-pill',// 'apple-plateau' | 'rog-pentagon' | 'pixel-visor' | 'pixel-pill' | 'samsung-rings' | 'circle-oreo' | 'square-matrix' | 'nothing-glyph' | 'poco-visor' | 'vertical-pill' | 'corner-single' | 'center-strip'
    lenses = [                    // up to 4 lenses: { r, prism, accent, dx, dy } or auto-laid-out
      { label: '50 MP Main', prism: false },
      { label: '12 MP Ultra Wide', prism: false },
      { label: 'Telephoto', prism: false },
    ],
    portType = 'usbc',            // 'usbc' | 'lightning' | 'microusb'
    sideUsbc = false,             // ROG / Legion side gaming port
    hasWireless = true,
    hasVaporChamber = true,
    hasSpen = false,
    hasAudioJack = false,
    hasGlyph = false,
    hasAnimeMatrix = false,
    os = 'android',               // 'ios' | 'android' | 'nothing' | 'rog' | 'classic'
    soc = 'Flagship SoC',
    socSub = 'ARM64',
    nand = 'UFS 4.0',
    ram = '12 GB LPDDR5X',
    modem = '5G MODEM',
    batteryMah = '5,000 mAh',
    batteryWh = '19.35 Wh',
    batteryVolts = '3.87V',
    batteryShape = 'rect',
    accent = '#ff6a2b',
  } = spec;

  const partOrder = [
    'display',
    'pentalobe_screws',
    'camera_island',
    ...(hasSpen ? ['stylus_pen'] : []),
    'frame',
    'volume_btns',
    'side_btn',
    'usbc',
    'lower_antenna',
    'earpiece',
    'truedepth',
    'camera_modules',
    'lidar_flex',
    ...(hasVaporChamber ? ['vapor_chamber'] : []),
    'logic_board',
    'sim_esim',
    'antenna_5g',
    'btn_flex',
    'vol_flex',
    'battery',
    'taptic',
    'speaker',
    ...(hasWireless ? ['magsafe'] : []),
    'back_glass',
  ];

  const parts = {
    display: {
      name: `${specs.find((s) => s[0].includes('Display'))?.[1] || 'OLED Display'} Assembly`,
      side: 'front',
      viewDir: [0.35, 0.15, 0.92],
      pinOffset: [0, 24, 4.5],
      text: `${name} front glass & display assembly with graphite heat-spreader film, lower COF display driver IC, and high-speed FPC flex cable.`,
    },
    pentalobe_screws: {
      name: portType === 'lightning' ? 'Bottom Pentalobe Screws (×2)' : 'Perimeter Frame Micro-Screws (×2)',
      side: 'edge',
      viewDir: [0.16, -0.58, 0.8],
      pinOffset: [7.6, -2, 1.5],
      text: `Twin stainless security micro-screws anchoring the lower ${dims.W.toFixed(1)} mm perimeter chassis rail.`,
    },
    camera_island: {
      name: 'Exterior Camera Module Bezel & Sapphire Optics',
      side: 'back',
      viewDir: [-0.45, 0.25, -0.85],
      pinOffset: [0, 0, -4.5],
      text: `${lenses.length}-lens exterior camera housing with coated optical glass elements, anodized metal bezels, LED flash diffuser, and AF/ToF window.`,
    },
    ...(hasSpen ? {
      stylus_pen: {
        name: 'Integrated Active Stylus (S Pen)',
        side: 'edge',
        viewDir: [-0.7, -0.6, -0.35],
        pinOffset: [-24, -40, 0],
        text: 'Low-latency 4,096-level pressure-sensitive inductive stylus stowed inside the lower chassis silo with Bluetooth/supercapacitor PCB.',
      },
    } : {}),
    frame: {
      name: `${specs.find((s) => s[0].includes('Chassis') || s[0].includes('Build'))?.[1] || 'CNC Metal Midframe'} Chassis`,
      side: 'edge',
      viewDir: [0.75, 0.25, 0.62],
      pinOffset: [-dims.W * 0.45, dims.H * 0.25, 0],
      text: `Machined internal midframe substrate (${dims.H} × ${dims.W} × ${dims.D} mm) with perimeter antenna splits, brass screw standoffs, and EMI grounding fingers.`,
    },
    volume_btns: {
      name: 'Volume Rocker Keys',
      side: 'edge',
      viewDir: [-0.92, 0.05, 0.35],
      pinOffset: [-1.5, 0, 0],
      text: 'Precision-milled side volume keycaps sealed with elastomeric perimeter gaskets.',
    },
    side_btn: {
      name: 'Power / Side Button',
      side: 'edge',
      viewDir: [0.92, 0.12, 0.35],
      pinOffset: [1.5, 0, 0],
      text: 'Tactile power button keycap on the chassis rail with internal retention bracket.',
    },
    usbc: {
      name: `${portType === 'lightning' ? 'Lightning' : portType === 'microusb' ? 'Micro-USB' : 'USB-C'}${sideUsbc ? ' Dual-Port' : ''} Sub-Board & Mic`,
      side: 'internal',
      viewDir: [0.15, -0.85, -0.48],
      pinOffset: [0, -4, 0],
      text: `Lower charging daughterboard featuring ${portType.toUpperCase()} receptacle, waterproof O-ring collar, MEMS primary mic, and gold contact pins.`,
    },
    lower_antenna: {
      name: 'Lower Diversity Antenna & Pressure Vent',
      side: 'internal',
      viewDir: [-0.25, -0.75, -0.6],
      pinOffset: [0, 0, -2],
      text: 'Bottom cellular diversity antenna module with hydrophobic breathable acoustic/pressure vent membrane.',
    },
    earpiece: {
      name: 'Top Receiver Speaker & Proximity Flex',
      side: 'internal',
      viewDir: [0.1, 0.35, -0.92],
      pinOffset: [0, 0, -2],
      text: 'Upper earpiece stereo transducer box with perforated steel acoustic mesh and ambient/proximity sensor flex.',
    },
    truedepth: {
      name: displayStyle === 'island' || displayStyle === 'notch' ? 'Front Camera & Face Biometric Array' : 'Front Selfie Camera Module',
      side: 'internal',
      viewDir: [0.1, 0.25, -0.94],
      pinOffset: [0, 0, -2],
      text: 'Front imaging optical sensor canister tucked at the upper display bay with shielded Kapton ribbon.',
    },
    camera_modules: {
      name: `Internal Camera Sensor Array (${lenses.map((l) => l.label).slice(0, 3).join(' · ')})`,
      side: 'internal',
      viewDir: [-0.35, 0.25, -0.9],
      pinOffset: [0, 0, -3],
      text: `Rear optical sensor cluster (${lenses.map((l) => l.label).join(', ')}) with OIS copper drive coils and triple mezzanine FPCs.`,
    },
    lidar_flex: {
      name: 'Flash LED & AF / ToF Sensor Flex',
      side: 'internal',
      viewDir: [-0.3, 0.25, -0.92],
      pinOffset: [0, 0, -2.5],
      text: 'Auxiliary Dual-LED True Tone flash emitter and depth/laser autofocus sensor flex module.',
    },
    ...(hasVaporChamber ? {
      vapor_chamber: {
        name: 'Copper Vapor Chamber & Graphite Heatsink',
        side: 'internal',
        viewDir: [0.1, 0.1, -0.95],
        pinOffset: [0, 8, -2.5],
        text: 'Stamped sintered copper vapor chamber and multi-layer graphite thermal spreader wicking SoC heat across the chassis.',
      },
    } : {}),
    logic_board: {
      name: `Main Logic Board (${soc} · ${ram})`,
      side: 'internal',
      viewDir: [0.3, 0.1, -0.94],
      pinOffset: [0, 0, -2.5],
      text: `Multi-layer ENIG PCB housing the ${soc}, ${nand} storage, ${ram}, ${modem}, power management ICs, and RF shield cans.`,
    },
    sim_esim: {
      name: 'SIM Card Reader / Daughterboard Shield',
      side: 'internal',
      viewDir: [0.6, -0.1, -0.78],
      pinOffset: [0, 0, -2],
      text: 'Shielded nano-SIM tray reader / eSIM interconnect module with gold spring contact fingers.',
    },
    antenna_5g: {
      name: '5G / LTE Antenna & RF Coax Leads',
      side: 'internal',
      viewDir: [0.65, -0.1, -0.75],
      pinOffset: [0, 0, -2],
      text: 'Side-rail phased/diversity antenna assembly and U.FL coaxial RF cables feeding the logic board.',
    },
    btn_flex: {
      name: 'Right-Rail Side Switch Flex',
      side: 'internal',
      viewDir: [-0.65, 0.0, -0.75],
      pinOffset: [0, 0, -2],
      text: 'Polyimide tactile dome switch carrier running along the right chassis pocket.',
    },
    vol_flex: {
      name: 'Left-Rail Volume Switch Flex',
      side: 'internal',
      viewDir: [0.65, 0.25, -0.72],
      pinOffset: [0, 0, -2],
      text: 'Internal dome switch flex routing Volume Up/Down signals to the main PCB.',
    },
    battery: {
      name: `Battery Pack (${batteryMah} · ${batteryWh})`,
      side: 'internal',
      viewDir: [-0.25, -0.1, -0.95],
      pinOffset: [0, 0, -2.5],
      text: `${batteryMah} (${batteryWh}, ${batteryVolts}) lithium-ion polymer cell secured with pull tabs and Kapton BMS protection PCB.`,
    },
    taptic: {
      name: 'Linear Haptic Actuator',
      side: 'internal',
      viewDir: [0.25, -0.35, -0.9],
      pinOffset: [0, 0, -2],
      text: 'Precision X-axis linear resonant haptic motor with twin wound copper coils and tungsten inertial mass.',
    },
    speaker: {
      name: 'Bottom Loudspeaker Acoustic Chamber',
      side: 'internal',
      viewDir: [-0.3, -0.35, -0.88],
      pinOffset: [0, 0, -2],
      text: 'Sealed bottom acoustic driver enclosure with diaphragm cone, voice coil, and spring pogo contacts.',
    },
    ...(hasWireless ? {
      magsafe: {
        name: 'Wireless Qi Charging & NFC Coil Array',
        side: 'internal',
        viewDir: [-0.3, 0.1, -0.94],
        pinOffset: [0, 0, -1.5],
        text: 'Multi-turn wound copper inductive wireless charging & NFC coil over ferrite flux backing.',
      },
    } : {}),
    back_glass: {
      name: 'Rear Panel Assembly & Thermal Film',
      side: 'back',
      viewDir: [-0.5, -0.15, -0.85],
      pinOffset: [0, -26, -1.5],
      text: `${name} precision rear enclosure panel with inner perimeter gasket seal, thermal spreader sheet, and service DataMatrix label.`,
    },
  };

  return {
    id,
    name,
    maker,
    year,
    projected,
    category,
    tagline: tagline || `${maker} (${year})${projected ? ' · Projected' : ''} · ${soc}`,
    dims,
    specs,
    finishes,
    defaultFinish,
    subMeta: {
      boardCode: `${maker.toUpperCase().slice(0, 5)}-${id.slice(-6).toUpperCase()}`,
      soc,
      socSub,
      nand,
      ram,
      modem,
      batteryMah,
      batteryWh,
      batteryV: batteryVolts,
      batteryShape,
    },
    dismantleOrder: [
      'pentalobe_screws',
      ...(hasSpen ? ['stylus_pen'] : []),
      'back_glass',
      'camera_island',
      ...(hasWireless ? ['magsafe'] : []),
      'battery',
      'lidar_flex',
      'camera_modules',
      ...(hasVaporChamber ? ['vapor_chamber'] : []),
      'logic_board',
      'antenna_5g',
      'sim_esim',
      'truedepth',
      'earpiece',
      'vol_flex',
      'btn_flex',
      'usbc',
      'taptic',
      'speaker',
      'lower_antenna',
      'display',
    ],
    assemblyOrder: [
      'lower_antenna',
      'speaker',
      'taptic',
      'usbc',
      'vol_flex',
      'btn_flex',
      'earpiece',
      'truedepth',
      'sim_esim',
      'antenna_5g',
      'logic_board',
      ...(hasVaporChamber ? ['vapor_chamber'] : []),
      'camera_modules',
      'lidar_flex',
      'battery',
      ...(hasWireless ? ['magsafe'] : []),
      'back_glass',
      'camera_island',
      ...(hasSpen ? ['stylus_pen'] : []),
    ],
    partOrder,
    parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const group = new THREE.Group();
      group.name = id;

      const modules = [];
      const zFront = D / 2;
      const zBack = -D / 2;
      const glassT = 0.68;

      // 1. Display + Front Glass + Rear Shield & COF Driver
      const dispB = new Builder();
      dispB.extrudeZ(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), 0.72, M.frontGlass, 0, 0, zFront - 0.72, { bevel: 0.14, seg: 18 });
      const activeW = displayStyle === 'classic-home' ? W - 5.2 : W - 3.6;
      const activeH = displayStyle === 'classic-home' ? H - 24.0 : H - 4.0;
      const screenTex = makeScreenTexture(`scr|${id}|${finish}`, { accent: fObj.accent || accent, accent2: fObj.ring || '#38bdf8', brand: maker, model: name, year, os });
      dispB.planeZ(activeW, activeH, new THREE.MeshStandardMaterial({ map: screenTex, roughness: 0.18, emissive: 0x090b10, emissiveIntensity: 0.25 }), 0, 0, zFront + 0.02);

      // Cutout / bezel accents per displayStyle
      if (displayStyle === 'island') {
        dispB.extrudeZ(stadiumShape(17.5, 4.8), 0.1, M.cavity, 0, H / 2 - 7.8, zFront + 0.03, { seg: 14 });
        dispB.cyl(1.4, 0.12, M.lensGlass, 4.6, H / 2 - 7.8, zFront + 0.04, { seg: 20 });
      } else if (displayStyle === 'notch') {
        dispB.rbox(26.0, 5.2, 0.12, 1.5, M.cavity, 0, H / 2 - 4.2, zFront + 0.03);
        dispB.cyl(1.3, 0.14, M.lensGlass, 5.0, H / 2 - 4.2, zFront + 0.04, { seg: 20 });
      } else if (displayStyle === 'punch') {
        dispB.cyl(1.8, 0.12, M.cavity, 0, H / 2 - 5.8, zFront + 0.03, { seg: 24 });
        dispB.cyl(1.15, 0.14, M.lensGlass, 0, H / 2 - 5.8, zFront + 0.04, { seg: 20 });
      } else if (displayStyle === 'classic-home') {
        dispB.cyl(5.2, 0.14, M.ringMetal, 0, -H / 2 + 7.2, zFront + 0.03, { seg: 28 });
        dispB.cyl(4.5, 0.16, M.darkHousing, 0, -H / 2 + 7.2, zFront + 0.04, { seg: 28 });
        dispB.cyl(1.4, 0.12, M.lensGlass, -10, H / 2 - 6.0, zFront + 0.04, { seg: 18 });
      }
      dispB.rbox(14.5, 0.65, 0.16, 0.25, M.acousticMesh, 0, H / 2 - 1.35, zFront + 0.01);
      // Rear copper/graphite OLED shield + COF chip + flexes
      dispB.rbox(W - 6.8, H - 11.0, 0.18, Math.max(1.5, R - 2.6), M.copper, 0, 0, zFront - 0.85);
      dispB.rbox(W - 8.2, H - 14.0, 0.10, Math.max(1.2, R - 3.0), M.graphiteSheet, 0, 0, zFront - 0.98);
      dispB.rbox(14.0, 3.2, 0.28, 0.25, M.epoxy, 0, -H / 2 + 8.5, zFront - 1.04);
      dispB.rbox(4.8, 13.0, 0.18, 0.3, M.copper, -W * 0.25, -H * 0.1, zFront - 1.02);
      dispB.box(3.8, 1.8, 0.26, M.gold, -W * 0.25, -H * 0.1 + 6.5, zFront - 1.04);
      const disp = dispB.build('display-assy', { partId: 'display' });
      disp.userData.explodeZ = 24;
      modules.push(disp);

      // 2. CNC Midframe Band + Inner Shelf + Antenna Splits + Brass Standoffs
      const frB = new Builder();
      const rimOuter = rrShape(W, H, R);
      rimOuter.holes.push(rrShape(W - 1.5, H - 1.5, Math.max(1.5, R - 0.75)));
      frB.extrudeZ(rimOuter, D - 0.4, M.titanium, 0, 0, -(D - 0.4) / 2, { bevel: 0.18, seg: 20 });
      const outerF = rrShape(W - 1.4, H - 1.4, Math.max(1.5, R - 0.7));
      outerF.holes.push(rrShape(W - 3.8, H - 3.8, Math.max(1.2, R - 1.9)));
      frB.extrudeZ(outerF, D - 1.56, M.titanium, 0, 0, -(D - 1.56) / 2, { bevel: 0.22, seg: 20 });
      frB.extrudeZ(rrShape(W - 3.8, H - 3.8, Math.max(1.2, R - 1.9)), 0.55, M.aluminumSub, 0, 0, zFront - 1.75, { seg: 16 });
      frB.rbox(W - 14, H - 34, 0.10, 2.5, M.graphiteSheet, 0, 0, zFront - 1.80);
      // Antenna band breaks on sides
      for (const sx of [-1, 1]) {
        for (const ay of [-H * 0.36, H * 0.36]) {
          frB.box(0.7, 1.8, D - 0.48, M.antennaBand, sx * (W / 2 - 0.4), ay, 0);
        }
      }
      // USB-C cutout & bottom speaker holes
      const yBot = -H / 2 + 0.3;
      frB.rbox(9.6, 0.5, 3.6, 1.4, M.cavity, 0, yBot, 0);
      for (let i = 0; i < 4; i++) {
        frB.cyl(0.45, 0.7, M.cavity, -18 - i * 2.2, yBot, 0, { axis: 'y' });
        frB.cyl(0.45, 0.7, M.cavity, 14 + i * 2.2, yBot, 0, { axis: 'y' });
      }
      if (hasAudioJack) frB.cyl(2.1, 1.2, M.cavity, -W / 2 + 11, H / 2 - 0.3, 0, { axis: 'y' });
      if (sideUsbc) frB.rbox(0.6, 9.4, 3.4, 1.4, M.cavity, -W / 2 + 0.3, 0, 0);
      // Brass standoffs & grounding EMI fingers placed outside internal part zones
      for (const [bx, by] of [[-W / 2 + 2.7, H * 0.41], [W / 2 - 2.7, H * 0.41], [-W / 2 + 2.7, -H * 0.41], [W / 2 - 2.7, -H * 0.41]]) {
        frB.cyl(0.75, 1.1, M.brass, bx, by, zFront - 2.2);
      }
      for (let i = 0; i < 4; i++) {
        frB.rbox(0.55, 2.2, 0.5, 0.15, M.gold, -W / 2 + 2.2, -H * 0.3 + i * (H * 0.2), 0);
        frB.rbox(0.55, 2.2, 0.5, 0.15, M.gold, W / 2 - 2.2, -H * 0.3 + i * (H * 0.2), 0);
      }
      const frame = frB.build('chassis-midframe', { partId: 'frame' });
      frame.userData.explodeZ = 0;
      modules.push(frame);

      // 3. Lower Security Screws
      const scrB = new Builder();
      for (const sx of [-7.6, 7.6]) {
        scrB.cyl(0.95, 0.45, M.steel, sx, -H / 2 + 0.15, 0, { axis: 'y', seg: 16 });
        scrB.cyl(0.45, 2.6, M.steelDark, sx, -H / 2 + 1.5, 0, { axis: 'y', seg: 12 });
      }
      const pentalobes = scrB.build('pentalobe-screws', { partId: 'pentalobe_screws' });
      pentalobes.userData.explodeZ = 0;
      modules.push(pentalobes);

      // 4. Exterior Buttons
      const addBtn = (pid, fn) => {
        const b = new Builder();
        fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeZ = 0;
        modules.push(m);
      };
      addBtn('volume_btns', (b) => {
        b.rbox(1.4, 24.0, 2.8, 0.65, M.titanium, -W / 2 - 0.3, H * 0.14, 0);
      });
      addBtn('side_btn', (b) => {
        b.rbox(1.4, 16.5, 2.8, 0.65, M.titanium, W / 2 + 0.3, H * 0.1, 0);
      });

      // Internal cavity Z bounds shared by all internal modules
      const zCavMin = zBack + (hasVaporChamber ? 1.62 : 1.05);
      const zCavMax = zFront - 1.90;
      const cavZ = (zCavMin + zCavMax) / 2;
      const cavThick = Math.max(1.5, zCavMax - zCavMin - 0.12);
      const inW = W - 6.0;

      if (hasSpen) {
        addBtn('stylus_pen', (b) => {
          const sx = -W / 2 + 6.2;
          const penR = Math.min(1.8, cavThick * 0.44);
          b.cyl(penR, H * 0.54, M.darkHousing, sx, -H / 2 + H * 0.29 + 2.5, cavZ, { axis: 'y' });
          b.cyl(penR + 0.1, 5.0, M.ringMetal, sx, -H / 2 + 3.0, cavZ, { axis: 'y' });
          b.cyl(0.7, 4.5, M.graphite, sx, -H / 2 + H * 0.56 + 4.5, cavZ, { axis: 'y', rTop: 0.1 });
        });
      }

      // 5. Internal Modules (100% populated chassis cavity, zero XY/Z overlap)
      const addMod = (pid, ez, fn) => {
        const b = new Builder();
        fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeZ = ez;
        modules.push(m);
      };

      // Logic Board (middle-right bay)
      const lbLeft = inW * 0.06;
      const lbRight = inW * 0.43;
      const lbW = lbRight - lbLeft;
      const lbH = H * 0.29;
      const lbX = (lbLeft + lbRight) / 2;
      const lbY = H * 0.055;
      const pcbThick = Math.min(1.5, Math.max(0.85, cavThick - 1.25));
      const pcbTopZ = zCavMin + 1.08;
      addMod('logic_board', -10, (b) => {
        addPcbDetailLayer(b, M, lbX, lbY, pcbTopZ, lbW, lbH, pcbThick, {
          boardCode: `${maker.toUpperCase().slice(0, 5)}-${id.slice(-5).toUpperCase()}`,
          soc,
          socSub,
          nand,
          ram,
          modem,
          maker,
        });
      });

      if (hasVaporChamber) {
        addMod('vapor_chamber', -16, (b) => {
          b.rbox(W * 0.64, H * 0.52, 0.40, 2.2, M.copper, 0, -2, zBack + 1.15);
          b.rbox(W * 0.56, H * 0.44, 0.14, 1.8, M.graphiteSheet, 0, -2, zBack + 1.44);
        });
      }

      // Triple / Multi Camera Sensor Array (upper-right bay)
      const camLeft = inW * 0.11;
      const camRight = inW * 0.46;
      const camW = camRight - camLeft;
      const camH = H * 0.20;
      const camX = (camLeft + camRight) / 2;
      const camY = H * 0.33;
      addMod('camera_modules', -11, (b) => {
        const modT = Math.min(3.2, cavThick);
        b.rbox(camW, camH, modT * 0.88, 2.0, M.steelDark, camX, camY, cavZ);
        const count = Math.min(3, Math.max(1, lenses.length));
        const boxSz = Math.min(9.6, camW * 0.46, camH * 0.42);
        for (let i = 0; i < count; i++) {
          const lx = camX + (count === 1 ? 0 : (i % 2 === 0 ? -camW * 0.22 : camW * 0.22));
          const ly = camY + (count === 1 ? 0 : (i === 2 ? -camH * 0.24 : camH * 0.22 - i * camH * 0.08));
          b.rbox(boxSz, boxSz, modT * 0.96, 1.0, M.darkHousing, lx, ly, cavZ);
          b.cyl(boxSz * 0.34, modT * 0.98, i === 0 ? M.copper : M.steel, lx, ly, cavZ);
          b.cyl(boxSz * 0.23, modT, M.lensGlass, lx, ly, cavZ);
        }
        b.rbox(Math.min(4.0, camW * 0.2), Math.min(9.0, camH * 0.35), 0.28, 0.2, M.kapton, camX - camW * 0.3, camY - camH * 0.25, cavZ - modT * 0.35);
      });

      // Flashlight & ToF flex (upper-left bay, clear of TrueDepth & battery)
      addMod('lidar_flex', -9, (b) => {
        const fx = -inW * 0.32;
        const fy = H * 0.31;
        const fw = Math.min(7.8, inW * 0.14);
        const fh = Math.min(11.0, H * 0.11);
        const ft = Math.min(1.2, cavThick * 0.6);
        b.rbox(fw, fh, ft, 0.6, M.darkHousing, fx, fy, cavZ);
        b.cyl(Math.min(1.9, fw * 0.26), ft + 0.15, M.flash, fx, fy + fh * 0.24, cavZ);
        b.cyl(Math.min(1.7, fw * 0.23), ft + 0.15, M.lidar, fx, fy - fh * 0.24, cavZ);
      });

      // Front Selfie / TrueDepth (upper-center bay, below earpiece)
      addMod('truedepth', -8, (b) => {
        const tdW = Math.min(14.0, inW * 0.24);
        const tdH = 5.6;
        const tdX = -inW * 0.10;
        const tdY = H / 2 - 11.4;
        const tdT = Math.min(2.6, cavThick);
        b.rbox(tdW, tdH, tdT * 0.94, 1.0, M.steel, tdX, tdY, cavZ);
        b.cyl(Math.min(2.3, tdH * 0.4), tdT, M.lensGlass, tdX, tdY, cavZ);
      });

      // Top Earpiece (top-center bay)
      addMod('earpiece', -7, (b) => {
        const earW = Math.min(18.0, inW * 0.30);
        const earX = -inW * 0.14;
        const earY = H / 2 - 5.2;
        const earT = Math.min(2.2, cavThick);
        b.rbox(earW, 4.2, earT, 0.9, M.darkHousing, earX, earY, cavZ);
        b.rbox(earW * 0.55, 1.5, earT + 0.08, 0.4, M.acousticMesh, earX, earY + 0.8, cavZ);
        b.rbox(2.6, 1.8, earT + 0.08, 0.3, M.whiteMembrane, earX - earW * 0.34, earY - 0.4, cavZ);
      });

      // SIM / eSIM Reader (below logic board, right of battery)
      addMod('sim_esim', -8, (b) => {
        const simW = Math.min(11.5, lbW * 0.78);
        const simH = Math.min(12.0, H * 0.105);
        const simX = lbX - inW * 0.02;
        const simY = -H * 0.175;
        const simT = Math.min(1.6, cavThick * 0.8);
        b.rbox(simW, simH, simT, 0.7, M.steel, simX, simY, cavZ);
        for (let i = 0; i < 5; i++) b.rbox(0.7, 2.0, simT + 0.12, 0.1, M.gold, simX - simW * 0.28 + i * (simW * 0.14), simY, cavZ);
      });

      // 5G Side Antenna (right rail lower)
      addMod('antenna_5g', -7, (b) => {
        const ax = W / 2 - 3.6;
        const ay = -H * 0.15;
        const ah = H * 0.22;
        const at = Math.min(1.6, cavThick * 0.8);
        b.rbox(2.0, ah, at, 0.5, M.darkHousing, ax, ay, cavZ);
        for (let i = 0; i < 3; i++) b.rbox(1.2, ah * 0.2, at + 0.1, 0.25, M.gold, ax, ay + (i - 1) * (ah * 0.3), cavZ);
      });

      // Side Button & Volume Switch Flexes
      addMod('btn_flex', -6, (b) => {
        b.rbox(1.8, H * 0.19, 0.35, 0.2, M.kapton, W / 2 - 3.6, H * 0.12, cavZ);
        b.cyl(0.8, 0.7, M.steel, W / 2 - 3.6, H * 0.12, cavZ);
      });
      addMod('vol_flex', -6, (b) => {
        b.rbox(1.6, H * 0.19, 0.35, 0.2, M.kapton, -W / 2 + 3.4, H * 0.14, cavZ);
        for (const dy of [-H * 0.04, H * 0.04]) b.cyl(0.75, 0.7, M.steel, -W / 2 + 3.4, H * 0.14 + dy, cavZ);
      });

      // Battery (middle-left bay)
      const batLeft = hasSpen ? (-W / 2 + 9.4) : sideUsbc ? (-W / 2 + 8.5) : (-inW * 0.45);
      const batRight = inW * 0.03;
      const batW = Math.max(15, batRight - batLeft - 1.6);
      const batH = H * 0.42;
      const batX = (batLeft + batRight) / 2;
      const batY = -H * 0.025;
      addMod('battery', -11.5, (b) => {
        addBatteryModule(b, M, batX, batY, cavZ, batW, batH, Math.min(3.4, cavThick - 0.5), {
          mah: batteryMah,
          wh: batteryWh,
          volts: batteryVolts,
          modelCode: `${id.slice(-8).toUpperCase()}`,
          maker,
          shape: batteryShape,
        });
      });

      // Taptic / X-axis Linear Motor (bottom-left-center)
      addMod('taptic', -7.5, (b) => {
        const tapLeft = hasSpen ? (-W / 2 + 9.4) : (-inW * 0.45);
        const tapRight = -4.2;
        const tapW = Math.max(11, tapRight - tapLeft);
        const tapX = (tapLeft + tapRight) / 2;
        const tapY = -H / 2 + 19.5;
        const tapT = Math.min(3.0, cavThick);
        b.rbox(tapW, 9.2, tapT * 0.92, 0.9, M.darkHousing, tapX, tapY, cavZ);
        b.rbox(tapW * 0.28, 4.0, tapT * 0.98, 0.4, M.copper, tapX - tapW * 0.22, tapY, cavZ);
        b.rbox(tapW * 0.28, 4.0, tapT * 0.98, 0.4, M.copper, tapX + tapW * 0.22, tapY, cavZ);
        b.rbox(tapW * 0.16, 4.6, tapT, 0.3, M.steel, tapX, tapY, cavZ);
      });

      // Bottom Loudspeaker (bottom-right)
      addMod('speaker', -7.5, (b) => {
        const spkLeft = 4.2;
        const spkRight = inW * 0.45;
        const spkW = Math.max(11, spkRight - spkLeft);
        const spkX = (spkLeft + spkRight) / 2;
        const spkY = -H / 2 + 19.5;
        const spkT = Math.min(3.1, cavThick);
        b.rbox(spkW, 10.2, spkT * 0.94, 1.0, M.darkHousing, spkX, spkY, cavZ);
        b.cyl(Math.min(3.8, spkW * 0.22), spkT * 0.98, M.steel, spkX - spkW * 0.08, spkY, cavZ);
        b.cyl(Math.min(1.9, spkW * 0.11), spkT, M.copper, spkX - spkW * 0.08, spkY, cavZ);
        b.rbox(Math.min(3.4, spkW * 0.16), 1.8, spkT * 0.98, 0.3, M.whiteMembrane, spkX + spkW * 0.32, spkY, cavZ);
      });

      // USB-C & Lower Flex (+ optional side gaming port)
      addMod('usbc', -5.5, (b) => {
        const portT = Math.min(2.6, cavThick);
        b.rbox(8.8, 5.6, portT, 0.9, M.darkHousing, 0, -H / 2 + 4.2, cavZ);
        b.rbox(9.2, 1.2, Math.min(3.0, portT + 0.3), 0.7, M.orangeSilicone, 0, -H / 2 + 2.4, cavZ);
        for (let i = -4; i <= 4; i++) b.box(0.24, 2.2, 0.72, M.gold, i * 0.52, -H / 2 + 2.2, cavZ);
        b.rbox(4.0, 12.5, 0.28, 0.3, M.kapton, 0, -H / 2 + 13.0, cavZ - portT * 0.3);
        if (sideUsbc) {
          b.rbox(4.8, 9.0, portT, 0.9, M.darkHousing, -W / 2 + 4.8, 0, cavZ);
          b.rbox(1.4, 9.4, Math.min(3.0, portT + 0.3), 0.6, M.orangeSilicone, -W / 2 + 3.0, 0, cavZ);
        }
      });

      // Lower Diversity Antenna (bottom-left, below taptic, left of usbc)
      addMod('lower_antenna', -6, (b) => {
        const laLeft = hasSpen ? (-W / 2 + 9.4) : (-inW * 0.45);
        const laRight = -6.0;
        const laW = Math.max(9, laRight - laLeft);
        const laX = (laLeft + laRight) / 2;
        const laY = -H / 2 + 6.5;
        const laT = Math.min(2.1, cavThick);
        b.rbox(laW, 4.6, laT * 0.94, 0.7, M.darkHousing, laX, laY, cavZ);
        b.cyl(1.0, laT, M.whiteMembrane, laX + laW * 0.24, laY, cavZ);
        b.rbox(2.6, 1.1, laT, 0.2, M.gold, laX - laW * 0.2, laY + 1.0, cavZ);
      });

      // Optional Wireless Charging Coil
      if (hasWireless) {
        addMod('magsafe', -21, (b) => {
          const coilTex = canvasTex(`qi-coil|${id}`, 512, 512, (ctx, cw, ch) => {
            ctx.clearRect(0, 0, cw, ch);
            for (let r = 98; r <= 200; r += 9) {
              ctx.strokeStyle = r % 18 === 0 ? '#e3965b' : '#b86d36';
              ctx.lineWidth = 4.2;
              ctx.beginPath();
              ctx.arc(cw / 2, ch / 2, r, 0, Math.PI * 2);
              ctx.stroke();
            }
          });
          const coilMat = new THREE.MeshStandardMaterial({ map: coilTex, transparent: true, roughness: 0.25, metalness: 0.9, side: THREE.DoubleSide });
          b.planeZ(48, 48, coilMat, 0, 2, zBack + glassT + 0.16, { back: true });
          b.planeZ(48, 48, coilMat, 0, 2, zBack + glassT + 0.22);
          b.rbox(4.8, 11.0, 0.22, 0.3, M.kapton, -20, 12, zBack + glassT + 0.20);
        });
      }

      // 6. Back Glass / Rear Panel + Brand Mark + Glyph / AniMe Matrix
      const backB = new Builder();
      backB.extrudeBack(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), glassT, M.backGlass, 0, 0, zBack + glassT, { bevel: 0.14, seg: 20 });
      backB.rbox(W - 9.0, H - 56.0, 0.12, 3.5, M.graphiteSheet, 0, -14.0, zBack + glassT + 0.08);
      // Brand mark / logo cleanly etched
      const logoTex = canvasTex(`logo|${maker}|${fObj.logo}`, 256, 256, (ctx, cw, ch) => {
        ctx.clearRect(0, 0, cw, ch);
        drawBrandMark(ctx, maker, cw / 2, ch / 2, 1.85, fObj.logo || '#a2a7b0');
      });
      const logoMat = new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.18, metalness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 });
      logoMat.userData.noShadow = true;
      backB.planeZ(24, 24, logoMat, 0, islandStyle === 'circle-oreo' ? -38 : -8, zBack - 0.02, { back: true });

      if (hasGlyph) {
        // Nothing Phone signature glowing white Glyph LED bars
        const glyphMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdbeafe, emissiveIntensity: 1.35, roughness: 0.18 });
        backB.extrudeBack(stadiumShape(16, 2.2), 0.18, glyphMat, 0, H * 0.34, zBack - 0.03);
        const coilArc = rrShape(44, 44, 21);
        coilArc.holes.push(rrShape(40, 40, 19));
        backB.extrudeBack(coilArc, 0.16, glyphMat, 0, 2, zBack - 0.03, { seg: 24 });
        backB.rbox(2.4, 24, 0.18, 1.0, glyphMat, 0, -H * 0.31, zBack - 0.03);
      }
      if (hasAnimeMatrix) {
        // ROG AniMe Vision mini-LED slash matrix on back glass
        const animeTex = canvasTex(`anime|${id}`, 256, 256, (ctx, cw, ch) => {
          ctx.clearRect(0, 0, cw, ch);
          ctx.fillStyle = '#38bdf8';
          for (let y = 32; y < 224; y += 16) {
            for (let x = 32; x < 224; x += 16) {
              if (Math.abs(x - y) < 62 && (x + y) % 32 === 0) {
                ctx.beginPath();
                ctx.arc(x, y, 4.5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        });
        backB.planeZ(42, 42, new THREE.MeshStandardMaterial({ map: animeTex, transparent: true, emissive: 0x38bdf8, emissiveMap: animeTex, emissiveIntensity: 1.4 }), 0, -10, zBack - 0.03, { back: true });
      }
      const bgTag = canvasTex(`bg-tag|${id}`, 512, 128, (ctx, cw, ch) => {
        ctx.fillStyle = '#e6e5df';
        ctx.fillRect(0, 0, cw, ch);
        drawQrMatrix(ctx, 16, 16, 96, '#14161a', id.length * 19);
        ctx.fillStyle = '#181a1f';
        ctx.font = '700 24px monospace';
        ctx.fillText('REAR ENCLOSURE ASSY', 128, 48);
        ctx.font = '600 18px monospace';
        ctx.fillStyle = '#4e545c';
        ctx.fillText(`${maker.toUpperCase()} · ${year} · SERVICE`, 128, 84);
      });
      backB.planeZ(25, 6.2, new THREE.MeshStandardMaterial({ map: bgTag, roughness: 0.6 }), 0, -H / 2 + 24, zBack + glassT + 0.16);
      const backGlass = backB.build('back-glass', { partId: 'back_glass' });
      backGlass.userData.explodeZ = -26;
      modules.push(backGlass);

      // 7. Exterior Camera Island Architecture (12 Distinct Iconographies!)
      const camB = new Builder();
      const platD = 1.65;
      const zPlat = zBack - platD;
      const topY = H / 2 - 22;

      if (islandStyle === 'pixel-visor' || islandStyle === 'pixel-pill' || islandStyle === 'poco-visor') {
        const vw = islandStyle === 'pixel-pill' ? W - 12 : W - 1.6;
        const vh = islandStyle === 'poco-visor' ? 30 : 20.5;
        const vr = islandStyle === 'pixel-pill' ? 10.0 : 2.5;
        camB.extrudeBack(rrShape(vw, vh, vr), platD + 0.4, M.titanium, 0, topY - 4, zBack, { bevel: 0.4, seg: 20 });
        camB.rbox(vw - 8, vh - 4, 0.3, Math.max(1, vr - 2), M.cavity, 0, topY - 4, zPlat - 0.45);
        const visLenses = lenses.slice(0, 4);
        const n = visLenses.length;
        const span = Math.max(0, vw - 24);
        const step = n > 1 ? Math.min(14.0, span / (n - 1)) : 0;
        const startX = n > 1 ? -vw / 2 + 10 : -4;
        const maxR = n > 1 ? Math.min(5.6, step * 0.41) : 5.8;
        visLenses.forEach((ln, idx) => {
          const lx = startX + idx * step;
          addProCameraLens(camB, M, lx, topY - 4, zPlat - 0.3, Math.min(ln.r || 5.6, maxR), 1.4, { prism: !!ln.prism });
        });
        camB.cyl(2.0, 0.25, M.flash, vw / 2 - 6.0, topY - 2, zPlat - 0.4);
      } else if (islandStyle === 'circle-oreo') {
        const cr = Math.min(W * 0.34, 24.5);
        const cy = topY - 12;
        camB.cyl(cr, platD + 0.6, M.ringMetal, 0, cy, zBack - (platD + 0.6) / 2, { seg: 48 });
        camB.cyl(cr - 1.6, 0.3, M.cavity, 0, cy, zPlat - 0.65, { seg: 44 });
        const n = Math.min(4, lenses.length);
        const offs = n === 1 ? [[0, 0]] : n === 2 ? [[-8.5, 0], [8.5, 0]] : n === 3 ? [[-8.5, 6.5], [8.5, 6.5], [0, -8.5]] : [[-8.5, 8.0], [8.5, 8.0], [-8.5, -8.0], [8.5, -8.0]];
        offs.forEach(([ox, oy], idx) => {
          const ln = lenses[idx] || {};
          addProCameraLens(camB, M, ox, cy + oy, zPlat - 0.6, Math.min(ln.r || 6.0, n === 4 ? 5.6 : 6.2), 1.5, { prism: !!ln.prism, accentRing: !!ln.accent });
        });
        const [flX, flY] = n === 1 ? [cr - 5.5, cy] : n === 2 ? [0, cy + 9.5] : n === 3 ? [0, cy + 12.5] : [0, cy];
        camB.cyl(2.0, 0.25, M.flash, flX, flY, zPlat - 0.68);
      } else if (islandStyle === 'samsung-rings') {
        const xCol = W / 2 - 14.5;
        lenses.slice(0, 4).forEach((ln, idx) => {
          const ly = H / 2 - 14.0 - idx * 14.8;
          addProCameraLens(camB, M, xCol, ly, zBack, Math.min(ln.r || 6.0, 6.2), 2.2, { prism: !!ln.prism });
        });
        camB.cyl(2.1, 0.25, M.flash, xCol - 12.5, H / 2 - 21.4, zBack - 0.1);
        camB.cyl(1.9, 0.25, M.lidar, xCol - 12.5, H / 2 - 36.2, zBack - 0.1);
      } else if (islandStyle === 'rog-pentagon') {
        // Asymmetrical chamfered pentagon ROG gaming plateau
        const pw = 38;
        const ph = 28;
        const px = W / 2 - 23;
        const py = H / 2 - 19;
        const s = new THREE.Shape();
        s.moveTo(-pw / 2 + 4, -ph / 2);
        s.lineTo(pw / 2 - 2, -ph / 2);
        s.lineTo(pw / 2, ph / 2 - 2);
        s.lineTo(-pw / 2 + 9, ph / 2);
        s.lineTo(-pw / 2, 0);
        s.closePath();
        camB.extrudeBack(s, platD + 0.3, M.plateauGlass, px, py, zBack, { bevel: 0.35, seg: 12 });
        const rogOffs = [[8.5, 6.0], [-6.5, 5.0], [8.5, -6.5]];
        lenses.slice(0, 3).forEach((ln, idx) => {
          const [ox, oy] = rogOffs[idx];
          addProCameraLens(camB, M, px + ox, py + oy, zPlat - 0.2, Math.min(ln.r || 5.2, 5.2), 1.5, { prism: !!ln.prism, accentRing: idx === 0 });
        });
        camB.cyl(1.9, 0.22, M.flash, px - 6.5, py - 6.5, zPlat - 0.3);
      } else if (islandStyle === 'center-strip') {
        const vw = 18;
        const n = Math.min(4, lenses.length);
        const vh = Math.max(22, n * 13.5 + 10);
        camB.extrudeBack(rrShape(vw, vh, 6.5), platD, M.plateauGlass, 0, topY - 8, zBack, { bevel: 0.3, seg: 16 });
        lenses.slice(0, 4).forEach((ln, idx) => {
          const ly = topY - 8 + ((n - 1) / 2 - idx) * 13.0;
          addProCameraLens(camB, M, 0, ly, zPlat, Math.min(ln.r || 5.4, 5.4), 1.5, { prism: !!ln.prism });
        });
      } else {
        // 'apple-plateau' | 'square-matrix' | 'vertical-pill' | 'corner-single' | 'nothing-glyph'
        const isSquare = islandStyle === 'square-matrix' || islandStyle === 'apple-plateau' || (lenses.length >= 3 && islandStyle !== 'vertical-pill');
        const pw = isSquare ? 36.0 : 18.5;
        const n = Math.min(isSquare ? 4 : 3, lenses.length);
        const ph = isSquare ? 37.0 : Math.max(21, n * 13.5 + 11);
        const px = W / 2 - 4.2 - pw / 2;
        const py = H / 2 - 4.2 - ph / 2;
        camB.extrudeBack(rrShape(pw, ph, 7.2), platD, M.plateauGlass, px, py, zBack, { bevel: 0.4, seg: 18 });
        if (isSquare) {
          if (n <= 3) {
            const offs3 = [[8.5, 8.8], [8.5, -8.8], [-8.5, 0]];
            lenses.slice(0, 3).forEach((ln, idx) => {
              const [ox, oy] = offs3[idx];
              addProCameraLens(camB, M, px + ox, py + oy, zPlat, Math.min(ln.r || 6.2, 6.4), 1.8, { prism: !!ln.prism });
            });
            camB.cyl(2.2, 0.22, M.flash, px - 8.5, py + 9.8, zPlat - 0.05);
          } else {
            lenses.slice(0, 4).forEach((ln, idx) => {
              const ox = idx % 2 === 0 ? 8.5 : -8.5;
              const oy = idx < 2 ? 8.8 : -8.8;
              addProCameraLens(camB, M, px + ox, py + oy, zPlat, Math.min(ln.r || 6.0, 6.2), 1.8, { prism: !!ln.prism });
            });
            camB.cyl(2.2, 0.22, M.flash, px, py, zPlat - 0.05);
          }
        } else {
          lenses.slice(0, n).forEach((ln, idx) => {
            const ly = py + 3.5 + ((n - 1) / 2 - idx) * 13.0;
            addProCameraLens(camB, M, px, ly, zPlat, Math.min(ln.r || 5.5, 5.6), 1.7, { prism: !!ln.prism });
          });
          camB.cyl(2.0, 0.22, M.flash, px, py - ph / 2 + 4.0, zPlat - 0.05);
        }
      }

      const cameraIsland = camB.build('camera-island', { partId: 'camera_island' });
      cameraIsland.userData.explodeZ = -32;
      modules.push(cameraIsland);

      const partsMap = {};
      for (const g of modules) {
        group.add(g);
        const pid = g.userData.partId;
        if (pid && parts[pid]) {
          partsMap[pid] = { ...parts[pid], id: pid, objects: [g] };
        }
      }

      const st = { explodeFactor: 0 };
      return {
        group,
        parts: partsMap,
        coverIds: ['back_glass', 'camera_island', ...(hasWireless ? ['magsafe'] : [])],
        w: dims.W,
        h: dims.H,
        d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(factor) {
          st.explodeFactor = Math.max(0, Math.min(1, factor));
          for (const g of modules) g.position.z = (g.userData.explodeZ || 0) * st.explodeFactor;
        },
        dispose() {
          group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
        },
      };
    },
  };
}
