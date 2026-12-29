import * as THREE from 'three';
import { defineSlabPhone } from '../../builders/smartphone-slab.js';
import { defineSpecialtyPhone } from '../../builders/smartphone-specialty.js';
import { createMaterialSet, FINISHES } from '../../core/materials.js';
import { buildDisplay, buildMidframe, buildPentalobeScrews, buildButtons, buildInternals, buildBackAndCameras } from '../../core/parts-iphone.js';

/** Preserves the 100% bespoke flagship iPhone 16 Pro Max directly inside the multi-device lab. */
const IPHONE_16_PRO_MAX_FLAGSHIP = {
  id: 'apple-iphone-16-pro-max',
  name: 'iPhone 16 Pro Max',
  maker: 'Apple',
  year: 2024,
  projected: false,
  category: 'Smartphones',
  tagline: 'Grade 5 Titanium · A18 Pro · 6.9" Super Retina XDR',
  dims: { W: 77.6, H: 163.0, D: 8.25, R: 11.8 },
  finishes: FINISHES,
  defaultFinish: 'desert',
  specs: [
    ['Dimensions', '163.0 × 77.6 × 8.25 mm'],
    ['Weight', '227 g'],
    ['Chassis', 'Grade 5 Titanium · Ceramic Shield'],
    ['Display', '6.9" LTPO OLED (2868 × 1320, 120 Hz)'],
    ['SoC & Memory', 'Apple A18 Pro (3 nm) · 8 GB LPDDR5X'],
    ['Main Camera', '48 MP Fusion, 24 mm, ƒ/1.78, OIS'],
    ['Ultra Wide', '48 MP, 13 mm, ƒ/2.2, 120° FOV'],
    ['Telephoto', '12 MP 5× Tetraprism, 120 mm, ƒ/2.8'],
    ['Modem & Wireless', 'Qualcomm SDX71M 5G · BCM4399 Wi-Fi 7'],
    ['Battery', '4,685 mAh (18.17 Wh) · 25 W MagSafe'],
  ],
  partOrder: [
    'display', 'pentalobe_screws', 'camera_island', 'camera_control', 'frame', 'action_btn', 'volume_btns', 'side_btn',
    'usbc', 'lower_antenna', 'earpiece', 'truedepth', 'camera_modules', 'lidar_flex', 'logic_board', 'sim_esim',
    'antenna_5g', 'btn_flex', 'vol_flex', 'battery', 'taptic', 'speaker', 'magsafe', 'back_glass',
  ],
  parts: {
    display: { name: '6.9" Super Retina XDR & Ceramic Shield', side: 'front', viewDir: [0.35, 0.15, 0.92], pinOffset: [0, 26, 4.5], text: '6.9-inch LTPO OLED display (2868 × 1320, 1–120 Hz ProMotion) under Ceramic Shield glass with graphite thermal pad, COF Display Driver IC, and dual flex ribbons.' },
    pentalobe_screws: { name: 'Pentalobe Security Screws (P2 × 2)', side: 'edge', viewDir: [0.16, -0.58, 0.8], pinOffset: [7.6, -2, 1.5], text: 'Pair of 6.8 mm stainless P2 Pentalobe (5-lobe) security screws flanking the USB-C port, anchoring the display and lower chassis frame.' },
    camera_island: { name: 'Exterior Pro Camera Plateau & Sapphire Lenses', side: 'back', viewDir: [-0.45, 0.25, -0.85], pinOffset: [0, 0, -4.5], text: 'Raised glass plateau with dual-stepped titanium lens bezels, coated sapphire optics (5× Tetraprism entrance), Flash, LiDAR & rear mic.' },
    camera_control: { name: 'Camera Control Button', side: 'edge', viewDir: [0.92, -0.1, 0.35], pinOffset: [1.5, 0, 0], text: 'Flush sapphire crystal surface set in a stainless bezel with tactile force and capacitive touch sensing.' },
    frame: { name: 'Grade 5 Titanium Midframe Chassis', side: 'edge', viewDir: [0.75, 0.25, 0.62], pinOffset: [-37, 42, 0], text: 'Micro-blasted Grade 5 titanium perimeter band diffusion-bonded to an aluminum substructure with screw standoffs.' },
    action_btn: { name: 'Action Button', side: 'edge', viewDir: [-0.92, 0.15, 0.35], pinOffset: [-1.5, 0, 0], text: 'Customizable tactile button above the volume rockers.' },
    volume_btns: { name: 'Volume Up & Down Buttons', side: 'edge', viewDir: [-0.92, 0.05, 0.35], pinOffset: [-1.5, 0, 0], text: 'Separate milled titanium pills on the left rail.' },
    side_btn: { name: 'Side (Power) Button', side: 'edge', viewDir: [0.92, 0.12, 0.35], pinOffset: [1.5, 0, 0], text: 'Milled titanium wake/sleep and Siri confirmation button.' },
    usbc: { name: 'USB-C Port & Lower Charging Flex', side: 'internal', viewDir: [0.15, -0.85, -0.48], pinOffset: [0, -4, 0], text: '10 Gb/s USB 3 Type-C receptacle with 24-pin gold contact tongue, orange silicone collar & MEMS mics.' },
    lower_antenna: { name: 'Barometric Vent & Lower Diversity Antenna', side: 'internal', viewDir: [-0.25, -0.75, -0.6], pinOffset: [0, 0, -2], text: 'Lower-left pressure-equalizing barometric vent membrane and cellular diversity antenna.' },
    earpiece: { name: 'Top Earpiece Speaker & Sensor Flex', side: 'internal', viewDir: [0.1, 0.35, -0.92], pinOffset: [0, 0, -2], text: 'Upper stereo acoustic speaker and top ambient/proximity sensor housing.' },
    truedepth: { name: 'TrueDepth / Face ID Sensor Array', side: 'internal', viewDir: [0.1, 0.25, -0.94], pinOffset: [0, 0, -2], text: '12 MP front camera, infrared camera, flood illuminator, and dot projector behind Dynamic Island.' },
    camera_modules: { name: 'Triple Camera & 5× Tetraprism Sensor Array', side: 'internal', viewDir: [-0.35, 0.25, -0.9], pinOffset: [0, 0, -3], text: '48 MP Fusion Main OIS canister, 48 MP Ultra Wide, and folded 5× Tetraprism Telephoto chamber.' },
    lidar_flex: { name: 'LiDAR VCSEL & True Tone Flash Flex', side: 'internal', viewDir: [-0.3, 0.25, -0.92], pinOffset: [0, 0, -2.5], text: 'Depth-sensing LiDAR VCSEL emitter and dual-die Adaptive True Tone flash module.' },
    logic_board: { name: 'Stacked Logic Board (A18 Pro · Kioxia · SDX71M)', side: 'internal', viewDir: [0.3, 0.1, -0.94], pinOffset: [0, 0, -2.5], text: 'Dual-layer sandwich PCB carrying A18 Pro SoC, 8 GB LPDDR5X, Kioxia NAND, SDX71M-000 & BCM4399.' },
    sim_esim: { name: 'SIM Card Reader / eSIM Interconnect Shield', side: 'internal', viewDir: [0.6, -0.1, -0.78], pinOffset: [0, 0, -2], text: 'Shielded nano-SIM card reader / eSIM daughterboard assembly.' },
    antenna_5g: { name: '5G mmWave & Sub-6 Antenna + Coax Cables', side: 'internal', viewDir: [0.65, -0.1, -0.75], pinOffset: [0, 0, -2], text: 'Side-mounted 5G mmWave phased-array antenna and coaxial RF cables.' },
    btn_flex: { name: 'Side & Camera Control Internal Flex', side: 'internal', viewDir: [-0.65, 0.0, -0.75], pinOffset: [0, 0, -2], text: 'Right-rail internal flex carrying Power dome switch and Camera Control force IC.' },
    vol_flex: { name: 'Action & Volume Internal Switch Flex', side: 'internal', viewDir: [0.65, 0.25, -0.72], pinOffset: [0, 0, -2], text: 'Left-rail internal flex strip housing tactile dome switches.' },
    battery: { name: 'L-Shaped Li-Ion Battery (4,685 mAh · 18.17 Wh)', side: 'internal', viewDir: [-0.25, -0.1, -0.95], pinOffset: [0, 0, -2.5], text: 'Foil-wrapped 4,685 mAh L-shaped battery secured with stretch-release tabs and BMS flex.' },
    taptic: { name: 'Taptic Engine', side: 'internal', viewDir: [0.25, -0.35, -0.9], pinOffset: [0, 0, -2], text: 'Linear resonant actuator with dual copper drive coils and tungsten mass.' },
    speaker: { name: 'Bottom Acoustic Loudspeaker Module', side: 'internal', viewDir: [-0.3, -0.35, -0.88], pinOffset: [0, 0, -2], text: 'Lower stereo acoustic chamber coupled to bottom speaker perforations.' },
    magsafe: { name: 'MagSafe Inductive Coil & 18-Magnet Array', side: 'internal', viewDir: [-0.3, 0.1, -0.94], pinOffset: [0, 0, -1.5], text: 'Copper wireless charging coil, 18-piece neodymium magnet ring, and NFC antenna.' },
    back_glass: { name: 'Textured Matte Back Glass & Graphite Pad', side: 'back', viewDir: [-0.5, -0.15, -0.85], pinOffset: [0, -28, -1.5], text: 'Color-infused frosted matte glass rear panel with internal graphite heat-spreader film.' },
  },
  build({ finish = 'desert' } = {}) {
    const M = createMaterialSet(finish);
    const group = new THREE.Group();
    group.name = 'iphone-16-pro-max';
    const display = buildDisplay(M, this.dims);
    const frame = buildMidframe(M, this.dims);
    const pentalobes = buildPentalobeScrews(M, this.dims);
    const buttons = buildButtons(M, this.dims);
    const internals = buildInternals(M, this.dims);
    const { backGlass, magsafe, cameraIsland } = buildBackAndCameras(M, this.dims);
    const allGroups = [display, frame, pentalobes, ...buttons, ...internals, backGlass, magsafe, cameraIsland];
    const parts = {};
    for (const g of allGroups) {
      group.add(g);
      const pid = g.userData.partId;
      if (pid && this.parts[pid]) parts[pid] = { ...this.parts[pid], id: pid, objects: [g] };
    }
    const state = { explodeFactor: 0 };
    return {
      group, parts, coverIds: ['back_glass', 'camera_island', 'magsafe'],
      w: this.dims.W, h: this.dims.H, d: this.dims.D,
      get explodeFactor() { return state.explodeFactor; },
      setExplode(factor) { state.explodeFactor = Math.max(0, Math.min(1, factor)); for (const g of allGroups) g.position.z = (g.userData.explodeZ || 0) * state.explodeFactor; },
      dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
    };
  },
};

export const BATCH1_DEVICES = [
  // ASUS ROG (1)
  defineSlabPhone({
    id: 'asus-rog-phone-8-pro',
    name: 'ROG Phone 8 Pro',
    maker: 'ASUS ROG',
    year: 2024,
    tagline: 'Snapdragon 8 Gen 3 · AniMe Vision · GameCool 8',
    dims: { W: 76.8, H: 163.8, D: 8.9, R: 9.2 },
    specs: [
      ['Dimensions', '163.8 × 76.8 × 8.9 mm · 225 g'],
      ['Display', '6.78" LTPO AMOLED (165 Hz)'],
      ['SoC & Memory', 'Snapdragon 8 Gen 3 · 24 GB LPDDR5X'],
      ['Cameras', '50 MP IMX890 Gimbal OIS + 32 MP 3× + 13 MP'],
      ['Cooling', 'Rapid-Cooling Conductor + Vapor Chamber'],
      ['Battery', '5,500 mAh Dual-Cell · 65 W + 15 W Qi'],
      ['Ports', 'Dual USB-C + 3.5 mm Jack + AirTrigger'],
    ],
    finishes: {
      phantom: { name: 'Phantom Black', swatch: '#1f2228', rail: '#262a32', backGlass: '#16181e', bumpTint: '#111317', ring: '#38bdf8', logo: '#38bdf8', antenna: '#181a20', accent: '#ef4444' },
    },
    islandStyle: 'rog-pentagon',
    displayStyle: 'punch',
    os: 'rog',
    sideUsbc: true,
    hasAudioJack: true,
    hasAnimeMatrix: true,
    hasVaporChamber: true,
    soc: 'SD 8 GEN 3',
    socSub: 'SM8650 · 3.3GHZ',
    nand: '1TB UFS 4.0',
    ram: '24GB LPDDR5X',
    modem: 'X75 5G RF',
    batteryMah: '5,500 mAh',
    batteryWh: '21.34 Wh',
    lenses: [{ label: '50 MP Gimbal OIS', r: 6.2 }, { label: '32 MP 3× Tele', r: 5.0 }, { label: '13 MP Ultra Wide', r: 5.0 }],
  }),

  // ASUS (11)
  defineSlabPhone({
    id: 'asus-p535', name: 'ASUS P535', maker: 'ASUS', year: 2006,
    dims: { W: 59.0, H: 109.0, D: 19.0, R: 6.5 },
    specs: [['Display', '2.8" TFT Resistive (320×240)'], ['SoC', 'Intel XScale PXA270 (520 MHz)'], ['OS', 'Windows Mobile 5.0'], ['Battery', '1,300 mAh']],
    finishes: { silver: { name: 'Metallic Silver', swatch: '#aeb3ba', rail: '#9ea4ad', backGlass: '#2d3138', bumpTint: '#23262c', ring: '#cfd4dc', logo: '#d1d5db', antenna: '#1c1e22', backStyle: 'plastic' } },
    displayStyle: 'classic-home', islandStyle: 'corner-single', os: 'classic', portType: 'microusb', hasWireless: false, hasVaporChamber: false, hasAudioJack: true,
    soc: 'XSCALE PXA270', nand: '256MB ROM', ram: '64MB SDRAM', modem: 'GSM/GPRS', batteryMah: '1,300 mAh', batteryWh: '4.81 Wh', lenses: [{ label: '2 MP AF', r: 5.0 }],
  }),
  defineSpecialtyPhone({
    id: 'asus-padfone', name: 'ASUS PadFone', maker: 'ASUS', year: 2012, form: 'dualback',
    dims: { W: 65.4, H: 128.0, D: 9.2, R: 8.5 },
    specs: [['Display', '4.3" Super AMOLED qHD'], ['SoC', 'Snapdragon S4 MSM8260A'], ['Dock', '10.1" PadFone Station Compatible'], ['Battery', '1,520 mAh']],
    finishes: { brown: { name: 'Concentric Metallic Brown', swatch: '#4a3d36', rail: '#3a322d', backGlass: '#3e332c', bumpTint: '#26211d', ring: '#9c8570', logo: '#c4b09c', antenna: '#201c19' } },
    soc: 'S4 KRAIT', nand: '32GB eMMC', ram: '1GB LPDDR2', modem: 'HSPA+', batteryMah: '1,520 mAh', batteryWh: '5.78 Wh', lenses: [{ label: '8 MP f/2.2', r: 5.2 }],
  }),
  ...[
    ['asus-zenfone-2', 'ZenFone 2', 2015, { W: 77.2, H: 152.5, D: 10.9, R: 9 }, 'Intel Atom Z3580', '4 GB LPDDR3', '3,000 mAh', '11.4 Wh', '#b91c1c', 'center-strip', 'classic-home', false, 'microusb'],
    ['asus-zenfone-3', 'ZenFone 3', 2016, { W: 77.4, H: 152.6, D: 7.7, R: 9.5 }, 'Snapdragon 625', '4 GB LPDDR3', '3,000 mAh', '11.4 Wh', '#d1d5db', 'vertical-pill', 'classic-home', false, 'usbc'],
    ['asus-zenfone-4', 'ZenFone 4', 2017, { W: 75.2, H: 155.4, D: 7.5, R: 9.5 }, 'Snapdragon 660', '6 GB LPDDR4X', '3,300 mAh', '12.6 Wh', '#1f2937', 'corner-single', 'classic-home', false, 'usbc'],
    ['asus-zenfone-5', 'ZenFone 5', 2018, { W: 75.7, H: 153.0, D: 7.7, R: 10 }, 'Snapdragon 636', '4 GB LPDDR4X', '3,300 mAh', '12.6 Wh', '#334155', 'vertical-pill', 'notch', false, 'usbc'],
    ['asus-zenfone-6', 'ZenFone 6', 2019, { W: 75.4, H: 159.1, D: 9.2, R: 10 }, 'Snapdragon 855', '8 GB LPDDR4X', '5,000 mAh', '19.3 Wh', '#1e293b', 'center-strip', 'bezelless', false, 'usbc'],
    ['asus-zenfone-8', 'ZenFone 8', 2021, { W: 68.5, H: 148.0, D: 8.9, R: 9.5 }, 'Snapdragon 888', '8 GB LPDDR5', '4,000 mAh', '15.4 Wh', '#cbd5e1', 'vertical-pill', 'punch', false, 'usbc'],
    ['asus-zenfone-9', 'Zenfone 9', 2022, { W: 68.1, H: 146.5, D: 9.1, R: 9.5 }, 'Snapdragon 8+ Gen 1', '8 GB LPDDR5', '4,300 mAh', '16.6 Wh', '#dc2626', 'vertical-pill', 'punch', false, 'usbc'],
    ['asus-zenfone-10', 'Zenfone 10', 2023, { W: 68.1, H: 146.5, D: 9.4, R: 9.5 }, 'Snapdragon 8 Gen 2', '16 GB LPDDR5X', '4,300 mAh', '16.6 Wh', '#16a34a', 'vertical-pill', 'punch', true, 'usbc'],
    ['asus-zenfone-11-ultra', 'Zenfone 11 Ultra', 2024, { W: 76.8, H: 163.8, D: 8.9, R: 9.5 }, 'Snapdragon 8 Gen 3', '16 GB LPDDR5X', '5,500 mAh', '21.3 Wh', '#2563eb', 'square-matrix', 'punch', true, 'usbc'],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, col, islandStyle, displayStyle, hasWireless, portType]) =>
    defineSlabPhone({
      id, name, maker: 'ASUS', year, dims, displayStyle, islandStyle, hasWireless, portType, hasAudioJack: year >= 2018,
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`]],
      finishes: { primary: { name: `${name} Signature`, swatch: col, rail: '#374151', backGlass: col, bumpTint: '#111318', ring: '#94a3b8', logo: '#e5e7eb', antenna: '#1f2937', accent: '#38bdf8' } },
      soc: soc.toUpperCase().slice(0, 12), ram, batteryMah, batteryWh,
      lenses: year >= 2024 ? [{ label: '50 MP Gimbal' }, { label: '32 MP 3×' }, { label: '13 MP UW' }] : [{ label: '50 MP Main' }, { label: '12 MP UW' }],
    }),
  ),

  // Alcatel (1)
  defineSlabPhone({
    id: 'alcatel-1s', name: 'Alcatel 1S', maker: 'Alcatel', year: 2021,
    dims: { W: 75.2, H: 165.6, D: 8.8, R: 10 },
    specs: [['Display', '6.52" IPS HD+'], ['SoC', 'MediaTek Helio P22'], ['Memory', '3 GB · 32 GB'], ['Battery', '4,000 mAh']],
    finishes: { twilight: { name: 'Twilight Blue', swatch: '#2b4c7e', rail: '#243c64', backGlass: '#264470', bumpTint: '#141a24', ring: '#93c5fd', logo: '#e2e8f0', antenna: '#1d2d44', backStyle: 'plastic' } },
    displayStyle: 'notch', islandStyle: 'vertical-pill', hasWireless: false, hasVaporChamber: false, portType: 'microusb',
    soc: 'HELIO P22', nand: '32GB eMMC', ram: '3GB LPDDR4', modem: '4G LTE', batteryMah: '4,000 mAh', batteryWh: '15.4 Wh',
    lenses: [{ label: '13 MP Main' }, { label: '2 MP Macro' }, { label: '2 MP Depth' }],
  }),

  // Apple iPhone Lineage (1st gen -> 18 Pro, including bespoke 16 Pro Max!)
  ...[
    ['apple-iphone-1', 'iPhone (1st generation)', 2007, { W: 61.0, H: 115.0, D: 11.6, R: 10.5 }, 'S5L8900', '128 MB', '1,400 mAh', '5.18 Wh', '#a3a7ad', '#1a1b1f', 'corner-single', 'classic-home', false, 'microusb'],
    ['apple-iphone-3g', 'iPhone 3G', 2008, { W: 62.1, H: 115.5, D: 12.3, R: 11.0 }, 'S5L8900', '128 MB', '1,150 mAh', '4.25 Wh', '#191a1d', '#191a1d', 'corner-single', 'classic-home', false, 'microusb'],
    ['apple-iphone-3gs', 'iPhone 3GS', 2009, { W: 62.1, H: 115.5, D: 12.3, R: 11.0 }, 'S5PC100', '256 MB', '1,219 mAh', '4.51 Wh', '#1a1c20', '#1a1c20', 'corner-single', 'classic-home', false, 'microusb'],
    ['apple-iphone-4', 'iPhone 4', 2010, { W: 58.6, H: 115.2, D: 9.3, R: 9.0 }, 'Apple A4', '512 MB', '1,420 mAh', '5.25 Wh', '#d1d5db', '#14161a', 'corner-single', 'classic-home', false, 'microusb'],
    ['apple-iphone-4s', 'iPhone 4s', 2011, { W: 58.6, H: 115.2, D: 9.3, R: 9.0 }, 'Apple A5', '512 MB', '1,432 mAh', '5.30 Wh', '#e5e7eb', '#e5e7eb', 'corner-single', 'classic-home', false, 'microusb'],
    ['apple-iphone-5', 'iPhone 5', 2012, { W: 58.6, H: 123.8, D: 7.6, R: 9.0 }, 'Apple A6', '1 GB', '1,440 mAh', '5.45 Wh', '#30333a', '#26282e', 'corner-single', 'classic-home', false, 'lightning'],
    ['apple-iphone-5s', 'iPhone 5s', 2013, { W: 58.6, H: 123.8, D: 7.6, R: 9.0 }, 'Apple A7 (64-bit)', '1 GB', '1,560 mAh', '5.92 Wh', '#d6c7b2', '#dfd2bf', 'corner-single', 'classic-home', false, 'lightning'],
    ['apple-iphone-6', 'iPhone 6', 2014, { W: 67.0, H: 138.1, D: 6.9, R: 10.5 }, 'Apple A8', '1 GB', '1,810 mAh', '6.91 Wh', '#9da1a8', '#9ea2a9', 'corner-single', 'classic-home', false, 'lightning'],
    ['apple-iphone-6s', 'iPhone 6s', 2015, { W: 67.1, H: 138.3, D: 7.1, R: 10.5 }, 'Apple A9', '2 GB', '1,715 mAh', '6.55 Wh', '#dba8a1', '#e0b0a9', 'corner-single', 'classic-home', false, 'lightning'],
    ['apple-iphone-7', 'iPhone 7', 2016, { W: 67.1, H: 138.3, D: 7.1, R: 10.5 }, 'Apple A10 Fusion', '2 GB', '1,960 mAh', '7.45 Wh', '#1f2024', '#16171a', 'corner-single', 'classic-home', false, 'lightning'],
    ['apple-iphone-8', 'iPhone 8', 2017, { W: 67.3, H: 138.4, D: 7.3, R: 10.5 }, 'Apple A11 Bionic', '2 GB', '1,821 mAh', '6.96 Wh', '#e6ddd2', '#ede4d9', 'corner-single', 'classic-home', true, 'lightning'],
    ['apple-iphone-x', 'iPhone X', 2017, { W: 70.9, H: 143.6, D: 7.7, R: 11.2 }, 'Apple A11 Bionic', '3 GB', '2,716 mAh', '10.35 Wh', '#d1d4da', '#eaeae6', 'vertical-pill', 'notch', true, 'lightning'],
    ['apple-iphone-xr', 'iPhone XR', 2018, { W: 75.7, H: 150.9, D: 8.3, R: 11.5 }, 'Apple A12 Bionic', '3 GB', '2,942 mAh', '11.16 Wh', '#2563eb', '#2b6ef2', 'corner-single', 'notch', true, 'lightning'],
    ['apple-iphone-xs', 'iPhone XS', 2018, { W: 70.9, H: 143.6, D: 7.7, R: 11.2 }, 'Apple A12 Bionic', '4 GB', '2,658 mAh', '10.13 Wh', '#c7b08e', '#decab0', 'vertical-pill', 'notch', true, 'lightning'],
    ['apple-iphone-11', 'iPhone 11', 2019, { W: 75.7, H: 150.9, D: 8.3, R: 11.5 }, 'Apple A13 Bionic', '4 GB', '3,110 mAh', '11.91 Wh', '#b9e0d3', '#c8ebdf', 'apple-plateau', 'notch', true, 'lightning'],
    ['apple-iphone-12', 'iPhone 12', 2020, { W: 71.5, H: 146.7, D: 7.4, R: 11.4 }, 'Apple A14 Bionic', '4 GB', '2,815 mAh', '10.78 Wh', '#213555', '#1d3254', 'apple-plateau', 'notch', true, 'lightning'],
    ['apple-iphone-13', 'iPhone 13', 2021, { W: 71.5, H: 146.7, D: 7.65, R: 11.4 }, 'Apple A15 Bionic', '4 GB', '3,227 mAh', '12.41 Wh', '#f5d0da', '#fae0e6', 'apple-plateau', 'notch', true, 'lightning'],
    ['apple-iphone-14', 'iPhone 14', 2022, { W: 71.5, H: 146.7, D: 7.8, R: 11.4 }, 'Apple A15 Bionic', '6 GB', '3,279 mAh', '12.68 Wh', '#7c9eb2', '#8db0c4', 'apple-plateau', 'notch', true, 'lightning'],
    ['apple-iphone-15', 'iPhone 15', 2023, { W: 71.6, H: 147.6, D: 7.8, R: 11.4 }, 'Apple A16 Bionic', '6 GB', '3,349 mAh', '12.98 Wh', '#c8dce8', '#dae8f2', 'apple-plateau', 'island', true, 'usbc'],
    ['apple-iphone-16', 'iPhone 16', 2024, { W: 71.6, H: 147.6, D: 7.8, R: 11.4 }, 'Apple A18', '8 GB', '3,561 mAh', '13.84 Wh', '#4b68b8', '#5473c7', 'vertical-pill', 'island', true, 'usbc'],
    ['apple-iphone-16-pro', 'iPhone 16 Pro', 2024, { W: 71.5, H: 149.6, D: 8.25, R: 11.5 }, 'Apple A18 Pro', '8 GB', '3,582 mAh', '13.94 Wh', '#b5997d', '#d8c4b0', 'apple-plateau', 'island', true, 'usbc'],
  ].map(([id, name, year, dims, soc, ram, batteryMah, batteryWh, rail, backGlass, islandStyle, displayStyle, hasWireless, portType]) =>
    defineSlabPhone({
      id, name, maker: 'Apple', year, dims, islandStyle, displayStyle, hasWireless, portType, os: 'ios', batteryShape: year >= 2017 ? 'L' : 'rect',
      specs: [['Dimensions', `${dims.H} × ${dims.W} × ${dims.D} mm`], ['SoC', soc], ['Memory', ram], ['Battery', `${batteryMah} (${batteryWh})`], ['Connector', portType.toUpperCase()]],
      finishes: { primary: { name: `${name} Finish`, swatch: backGlass, rail, backGlass, bumpTint: rail, ring: rail, logo: '#a2a7b0', antenna: '#6b7280', backStyle: year >= 2019 && year !== 2007 ? 'matte' : 'gloss' } },
      soc: soc.replace('Apple ', '').toUpperCase(), ram, batteryMah, batteryWh, hasVaporChamber: year >= 2023,
      lenses: islandStyle === 'apple-plateau' ? [{ label: 'Main' }, { label: 'Ultra Wide' }, ...(name.includes('Pro') ? [{ label: 'Telephoto', prism: true }] : [])] : islandStyle === 'vertical-pill' ? [{ label: 'Main' }, { label: 'Secondary' }] : [{ label: 'Main' }],
    }),
  ),

  IPHONE_16_PRO_MAX_FLAGSHIP,

  defineSlabPhone({
    id: 'apple-iphone-17', name: 'iPhone 17 (Projected)', maker: 'Apple', year: 2025, projected: true,
    dims: { W: 71.8, H: 149.6, D: 7.4, R: 11.4 }, islandStyle: 'vertical-pill', displayStyle: 'island', os: 'ios', portType: 'usbc',
    specs: [['Status', 'Projected Architecture'], ['Display', '6.3" 120 Hz ProMotion LTPO OLED'], ['SoC & Memory', 'Apple A19 · 8–12 GB LPDDR5X'], ['Battery', '3,600+ mAh · 25 W MagSafe']],
    finishes: { teal: { name: 'Ice Blue Titanium (Projected)', swatch: '#8ab4d0', rail: '#86a2b8', backGlass: '#b6d0e2', bumpTint: '#8da9bd', ring: '#7896ab', logo: '#647f94', antenna: '#627c90' } },
    soc: 'APPLE A19', socSub: 'N3P · PROJECTED', nand: '256GB NVMe', ram: '12GB LPDDR5X', batteryMah: '3,680 mAh', batteryWh: '14.3 Wh',
    lenses: [{ label: '48 MP Fusion' }, { label: '48 MP Ultra Wide' }],
  }),
  defineSlabPhone({
    id: 'apple-iphone-18-pro', name: 'iPhone 18 Pro (Projected)', maker: 'Apple', year: 2026, projected: true,
    dims: { W: 72.0, H: 150.0, D: 8.1, R: 11.6 }, islandStyle: 'apple-plateau', displayStyle: 'island', os: 'ios', portType: 'usbc',
    specs: [['Status', 'Projected Architecture'], ['Display', '6.3" Under-Panel Face ID LTPO OLED'], ['SoC & Memory', 'Apple A20 Pro (2 nm) · 12 GB RAM'], ['Cameras', '48 MP Variable Aperture + 48 MP UW + 5× Tele']],
    finishes: { titanium: { name: 'Graphite Titanium (Projected)', swatch: '#4a4e57', rail: '#555963', backGlass: '#32363e', bumpTint: '#3e424c', ring: '#6b707d', logo: '#9ca3af', antenna: '#2c2f36' } },
    soc: 'APPLE A20 PRO', socSub: '2NM · PROJECTED', nand: '512GB NVMe', ram: '12GB LPDDR5X', batteryMah: '3,950 mAh', batteryWh: '15.4 Wh',
    lenses: [{ label: '48 MP Variable' }, { label: '48 MP UW' }, { label: '48 MP 5× Tele', prism: true }],
  }),
];
