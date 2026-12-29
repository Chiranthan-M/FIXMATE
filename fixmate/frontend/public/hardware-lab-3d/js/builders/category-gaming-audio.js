import * as THREE from 'three';
import { Builder, rrShape } from '../core/builder.js';
import { createMaterialSet, canvasTex } from '../core/materials.js';
import {
  makeScreenTexture,
  addPcbDetailLayer,
  addBatteryModule,
} from './shared-details.js';

/** Gaming Handhelds (ROG Ally Z1 Extreme, Switch OLED, Steam Deck OLED) & Consoles (PS5 Slim, Xbox Series X). */
export function defineGamingDevice(spec) {
  const {
    id, name, maker, year, tagline, realDims = { W: 280, H: 111, D: 21.2 },
    scale = 0.54, form = 'handheld', // 'handheld' | 'console-tower' | 'console-ps5'
    specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    soc = 'AMD Ryzen Z1 Extreme', socSub = 'ZEN4 + RDNA3', nand = '512 GB NVMe', ram = '16 GB LPDDR5',
    batteryMah = '40 Wh', batteryWh = '40 Wh', batteryVolts = '15.4V',
    hasDetachableJoycon = false, accent = '#ef4444',
  } = spec;

  const dims = form === 'console-tower'
    ? { W: 76, H: 150, D: 76, R: 2.0 }
    : form === 'console-ps5'
      ? { W: 48, H: 168, D: 102, R: 5.5 }
      : { W: realDims.W * scale, H: realDims.H * scale, D: Math.max(realDims.D * scale + 3, 14), R: 12 };

  const partOrder = form === 'handheld'
    ? ['display', 'controls', 'frame', 'cooling', 'ssd', 'logic_board', 'battery', 'speaker', 'taptic', 'usbc', 'back_glass']
    : ['back_glass', 'optical_drive', 'frame', 'cooling', 'logic_board', 'ssd', 'psu', 'usbc'];

  const parts = form === 'handheld' ? {
    display: { name: `${specs.find((s) => s[0].includes('Display'))?.[1] || 'Gaming Display'} Assembly`, side: 'front', viewDir: [0.3, 0.15, 0.92], text: 'High-refresh gaming touchscreen laminated behind Gorilla Glass.' },
    controls: { name: hasDetachableJoycon ? 'Detachable Joy-Con Controllers & Rails' : 'Hall/Alps Thumbsticks, D-Pad & Triggers', side: 'front', viewDir: [0.2, 0.3, 0.92], text: 'Analog sticks, microswitch D-pad, ABXY buttons, and rear paddle/trigger assemblies.' },
    frame: { name: 'Reinforced Gaming Unibody Shell', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: `Ergonomic sculpted housing (${realDims.W} × ${realDims.H} × ${realDims.D} mm) with intake grilles.` },
    cooling: { name: 'Copper Vapor Heatpipes & Blower Fan(s)', side: 'internal', viewDir: [0.1, 0.35, -0.9], text: 'Active liquid-crystal polymer blower cooling array over APU.' },
    ssd: { name: `M.2 NVMe / eMMC Storage (${nand})`, side: 'internal', viewDir: [-0.3, 0.2, -0.9], text: `Removable high-speed solid-state storage module (${nand}).` },
    logic_board: { name: `Gaming APU Logic Board (${soc})`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: `Main PCB integrating ${soc}, ${ram}, and ${nand}.` },
    battery: { name: `High-Discharge Battery (${batteryWh})`, side: 'internal', viewDir: [-0.25, -0.1, -0.95], text: `Multi-cell ${batteryWh} Li-Po battery pack fueling peak TDP.` },
    speaker: { name: 'Front-Firing Stereo Drivers', side: 'internal', viewDir: [-0.3, -0.3, -0.88], text: 'Dual acoustic chambers oriented toward the player.' },
    taptic: { name: 'HD Rumble / Dual Haptic Actuators', side: 'internal', viewDir: [0.3, -0.3, -0.88], text: 'Dual-side linear resonant actuators providing tactile feedback.' },
    usbc: { name: 'USB-C DisplayPort / SD Reader Board', side: 'internal', viewDir: [0.15, 0.8, -0.45], text: 'Top high-power USB-C charging + DisplayPort & microSD board.' },
    back_glass: { name: 'Sculpted Rear Shell & Dust Filter', side: 'back', viewDir: [-0.45, -0.15, -0.88], text: 'Textured rear housing with exhaust fin ports & rear paddles.' },
  } : {
    back_glass: { name: form === 'console-ps5' ? 'Quad Gloss/Matte Faceplates' : 'Outer Textured Tower Shroud', side: 'back', viewDir: [-0.5, 0.2, -0.84], text: 'Outer snap-off sculpted ABS/polycarbonate service covers.' },
    optical_drive: { name: 'Modular Ultra HD Blu-ray Optical Drive', side: 'edge', viewDir: [0.85, -0.2, 0.45], text: 'Slot-loading dual-lens optical disc drive with brushed faceplate.' },
    frame: { name: 'Internal Steel EMI & Die-Cast Chassis', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Internal structural steel spine isolating EMI across PSU & APU.' },
    cooling: { name: form === 'console-ps5' ? '120mm Double-Sided Intake Fan & Liquid Metal Fin Stack' : '130mm Axial Exhaust Fan & Split Vapor Chamber', side: 'internal', viewDir: [0.2, 0.6, -0.78], text: 'High-volume axial/radial cooling system & dense copper heatsink.' },
    logic_board: { name: `Custom SoC Motherboard (${soc})`, side: 'internal', viewDir: [0.3, 0.1, -0.94], text: `Multi-layer gaming PCB carrying ${soc} and ${ram}.` },
    ssd: { name: `Custom PCIe Gen4 NVMe Expansion & ${nand}`, side: 'internal', viewDir: [-0.3, 0.2, -0.9], text: `Onboard flash controller + expandable M.2 NVMe slot (${nand}).` },
    psu: { name: 'Internal High-Efficiency 315W–350W Switching PSU', side: 'internal', viewDir: [0.2, -0.5, -0.85], text: 'Compact PFC + 12V single-rail internal wedge power supply.' },
    usbc: { name: 'Front & Rear High-Speed I/O Shield Board', side: 'internal', viewDir: [0.15, -0.8, -0.45], text: 'HDMI 2.1, Gigabit Ethernet, and USB-C/USB-A I/O block.' },
  };

  return {
    id, name, maker, year, projected: false, category: 'Gaming',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${maker.slice(0, 4).toUpperCase()}-GAME`, soc, socSub, nand, ram, modem: 'Wi-Fi 6E', batteryMah, batteryWh, batteryV: batteryVolts },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame' && x !== 'display'),
    fixedBase: ['frame', ...(form === 'handheld' ? ['display'] : [])],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const group = new THREE.Group();
      group.name = id;
      const modules = [];
      const zFront = D / 2, zBack = -D / 2;
      const addMod = (pid, ez, fn, ex = 0, ey = 0) => {
        const b = new Builder(); fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeX = ex; m.userData.explodeY = ey; m.userData.explodeZ = ez;
        modules.push(m);
      };

      if (form === 'handheld') {
        addMod('display', 22, (b) => {
          b.extrudeZ(rrShape(W * 0.54, H - 6, 3.5), 0.9, M.frontGlass, 0, 0, zFront - 0.9, { bevel: 0.14 });
          const stex = makeScreenTexture(`game|${id}`, { accent: fObj.accent || accent, brand: maker, model: name, year, os: 'rog' });
          b.planeZ(W * 0.51, H - 9, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.16 }), 0, 0, zFront + 0.04);
        });
        addMod('controls', 16, (b) => {
          const gw = W * 0.17;
          const gx = W / 2 - gw / 2 - 0.5;
          for (const sx of [-1, 1]) {
            b.rbox(gw, H - 2, D - 1.2, 6, hasDetachableJoycon ? (sx < 0 ? M.accent : M.blueAnod || M.ribbonBlue) : M.titanium, sx * gx, 0, 0.2);
            b.cyl(4.4, 3.4, M.rubber, sx * gx, 8 * sx, zFront + 1.2);
            b.cyl(4.8, 0.8, M.darkHousing, sx * gx, -9 * sx, zFront + 0.8);
          }
        });
        addMod('frame', 0, (b) => {
          const out = rrShape(W * 0.60, H, R);
          out.holes.push(rrShape(W * 0.54, H - 6, R - 2));
          b.extrudeZ(out, D - 1.5, M.titanium, 0, 0, -(D - 1.5) / 2, { bevel: 0.4 });
          b.extrudeZ(rrShape(W * 0.54, H - 6, R - 2), 0.55, M.aluminumSub, 0, 0, zFront - 1.65);
        });
        const zCavMin = zBack + 1.15;
        const zCavMax = zFront - 1.75;
        const cavZ = (zCavMin + zCavMax) / 2;
        const cavThick = Math.max(2.0, zCavMax - zCavMin - 0.15);
        addMod('cooling', -16, (b) => {
          b.rbox(W * 0.32, 6.5, 0.9, 0.8, M.copper, W * 0.05, H * 0.14, zCavMin + 0.6);
          b.cyl(9.5, 1.3, M.darkHousing, W * 0.05, H * 0.14, zCavMin + 0.7, { seg: 28 });
          b.cyl(4.2, 1.4, M.copper, W * 0.05, H * 0.14, zCavMin + 0.7);
        });
        addMod('ssd', -9, (b) => b.rbox(9.5, 11, 1.4, 0.4, M.pcbGreen, -W * 0.19, H * 0.10, cavZ));
        addMod('logic_board', -12, (b) => addPcbDetailLayer(b, M, W * 0.06, H * 0.14, zCavMin + 2.55, W * 0.33, H * 0.32, 1.5, { boardCode: `${id.toUpperCase()}`, soc, socSub, nand, ram, modem: 'Wi-Fi 6E', maker }));
        addMod('battery', -13, (b) => addBatteryModule(b, M, 0, -H * 0.20, cavZ, W * 0.32, H * 0.32, Math.min(3.8, cavThick - 0.3), { mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id}-BAT`, maker }));
        addMod('speaker', -7, (b) => { for (const sx of [-1, 1]) b.rbox(5.0, 14, 2.2, 1, M.darkHousing, sx * (W * 0.225), -H * 0.20, cavZ); });
        addMod('taptic', -7, (b) => { for (const sx of [-1, 1]) b.cyl(3.0, 3.0, M.steel, sx * (W * 0.23), H * 0.29, cavZ); });
        addMod('usbc', -6, (b) => { b.rbox(8.5, 4.2, 2.2, 0.8, M.darkHousing, 0, H / 2 - 5.4, cavZ); });
        addMod('back_glass', -22, (b) => {
          b.extrudeBack(rrShape(W * 0.60, H - 1.6, R), 0.9, M.backGlass, 0, 0, zBack + 0.9, { bevel: 0.2 });
          b.rbox(20, 12, 0.4, 1, M.cavity, -10, 12, zBack - 0.05);
        });
      } else {
        // Console (Xbox Series X monolith OR PS5 Slim wavy vertical chassis)
        addMod('frame', 0, (b) => {
          const out = rrShape(W * 0.84, H * 0.90, 3.0);
          out.holes.push(rrShape(W * 0.72, H * 0.80, 2.0));
          b.extrudeZ(out, D * 0.84, M.darkHousing, 0, 0, -D * 0.42, { bevel: 0.4 });
        });
        addMod('back_glass', -24, (b) => {
          if (form === 'console-ps5') {
            for (const sx of [-1, 1]) {
              b.rbox(2.4, H, D, 3.0, M.backGlass, sx * (W / 2 - 1.4), 0, 0);
              b.rbox(2.6, 1.8, D + 0.4, 0.4, M.cavity, sx * (W / 2 - 1.4), 14, 0);
            }
          } else {
            const shell = rrShape(W, H, 2.5);
            shell.holes.push(rrShape(W - 4.5, H - 4.5, 2.0));
            b.extrudeZ(shell, D, M.backGlass, 0, 0, -D / 2, { bevel: 0.3 });
            b.rbox(W * 0.72, 2.0, D * 0.72, 1.5, M.cavity, 0, H / 2 - 1.2, 0);
            b.rbox(W * 0.64, 1.2, D * 0.64, 1.5, new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.9 }), 0, H / 2 - 3.0, 0);
          }
        });
        addMod('optical_drive', 0, (b) => { b.rbox(14, 48, 44, 2.5, M.steel, W * 0.5 + 9, -18, 0); }, 20, 0);
        addMod('cooling', 12, (b) => {
          b.cyl(W * 0.28, 10, M.darkHousing, 0, H * 0.34, 0, { axis: 'y', seg: 32 });
          b.rbox(W * 0.44, 22, D * 0.44, 2.0, M.copper, 0, H * 0.22, 0);
        });
        addMod('logic_board', -10, (b) => addPcbDetailLayer(b, M, 0, -4, 2, W * 0.54, 36, 2.2, { boardCode: `${id.toUpperCase()}`, soc, socSub, nand, ram, modem: 'Wi-Fi 6', maker }));
        addMod('ssd', -14, (b) => b.rbox(10, 22, 1.6, 0.5, M.pcbGreen, -W * 0.16, -6, -6));
        addMod('psu', -18, (b) => b.rbox(W * 0.54, 26, D * 0.44, 2.0, M.steelDark, 0, -H * 0.28, 0));
        addMod('usbc', -22, (b) => b.rbox(14, 14, 3.5, 0.8, M.steel, 0, -H * 0.30, -D * 0.32));
      }

      const partsMap = {};
      for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
      const st = { explodeFactor: 0 };
      return {
        group, parts: partsMap, coverIds: ['back_glass'], w: dims.W, h: dims.H, d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(f) {
          st.explodeFactor = Math.max(0, Math.min(1, f));
          for (const g of modules) {
            g.position.set((g.userData.explodeX || 0) * st.explodeFactor, (g.userData.explodeY || 0) * st.explodeFactor, (g.userData.explodeZ || 0) * st.explodeFactor);
          }
        },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}

/** True Wireless Earbuds + Case & Over-Ear ANC Headphones (AirPods Pro 2, Galaxy Buds 2 Pro, Bose QC Ultra, Sony WH-1000XM5). */
export function defineAudioDevice(spec) {
  const {
    id, name, maker, year, tagline, realDims = { W: 60.6, H: 45.2, D: 21.7 },
    scale = 1.35, form = 'tws', // 'tws' | 'overear'
    specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    soc = 'Audio DSP / SoC', batteryWh = '2.0 Wh', accent = '#38bdf8',
  } = spec;

  const dims = form === 'overear' ? { W: 112, H: 132, D: 48, R: 12 } : { W: realDims.W * scale, H: realDims.H * scale, D: realDims.D * scale, R: 16 };
  const partOrder = form === 'tws'
    ? ['back_glass', 'frame', 'earbuds', 'speaker', 'logic_board', 'battery', 'magsafe', 'usbc']
    : ['earpads', 'headband', 'hinge', 'frame', 'speaker', 'logic_board', 'battery', 'usbc'];

  const parts = form === 'tws' ? {
    back_glass: { name: 'Magnetic Charging Case Lid & Hinge', side: 'front', viewDir: [0.3, 0.4, 0.85], text: 'Articulated stainless spring lid securing both wireless earbuds.' },
    frame: { name: 'Pocket Gloss Charging Case Shell', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: `Molded outer case housing (${realDims.W} × ${realDims.H} × ${realDims.D} mm) with status LED.` },
    earbuds: { name: 'Left & Right Earbud Acoustic Shells', side: 'front', viewDir: [0.2, 0.5, 0.85], text: 'Ergonomic in-ear silicone tips, force/touch stems & beamforming mics.' },
    speaker: { name: '11mm High-Excursion Acoustic Drivers (×2)', side: 'internal', viewDir: [-0.3, 0.2, -0.9], text: 'Low-distortion neodymium dynamic transducer capsules inside earbuds.' },
    logic_board: { name: `Case & Earbud Mainboards (${soc})`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: `Ultra-compact rigid-flex PCBs carrying ${soc} & ANC DSP.` },
    battery: { name: `Case & Bud Li-Ion Batteries (${batteryWh})`, side: 'internal', viewDir: [-0.25, -0.1, -0.95], text: 'High-density primary case pouch + miniature cylindrical bud cells.' },
    magsafe: { name: 'Wireless Qi / MagSafe Charging Copper Coil', side: 'back', viewDir: [-0.3, 0.1, -0.94], text: 'Copper inductive coil bonded behind the rear housing.' },
    usbc: { name: 'Bottom USB-C Port & Lanyard Loop Flex', side: 'edge', viewDir: [0.15, -0.85, -0.45], text: 'Lower charging connector & pairing button.' },
  } : {
    earpads: { name: 'Acoustic Memory-Foam Leatherette Ear Cushions (×2)', side: 'front', viewDir: [0.3, 0.2, 0.92], text: 'Plush passive-isolation acoustic cushions snap-fitted to earcups.' },
    headband: { name: 'Stepless Sliding Headband & Cushion Spine', side: 'edge', viewDir: [0.1, 0.8, 0.55], text: 'Lightweight reinforced spring-steel headband slider.' },
    hinge: { name: 'Dual-Axis Swivel Yokes & Ball Joints', side: 'edge', viewDir: [0.6, 0.3, 0.72], text: 'Silent friction swivel hinges folding earcups flat.' },
    frame: { name: 'Outer Matte Polymer Acoustic Earcups (×2)', side: 'back', viewDir: [-0.6, 0.2, -0.78], text: 'Left & right outer cups with touch control plates and ANC mic ports.' },
    speaker: { name: '30–40mm Neodymium Dynamic Drivers (×2)', side: 'internal', viewDir: [0.2, 0.2, 0.94], text: 'High-precision carbon/LCP dome acoustic transducers + acoustic damping mesh.' },
    logic_board: { name: `Master ANC & Bluetooth 5.3 PCBs (${soc})`, side: 'internal', viewDir: [0.3, 0.1, -0.94], text: `Left/right circular PCBs with ${soc}, touch sensor & 8-mic ANC array.` },
    battery: { name: `Internal Li-Polymer Battery Pack (${batteryWh})`, side: 'internal', viewDir: [-0.3, -0.1, -0.94], text: `Curved high-capacity battery delivering 24–30h ANC playback.` },
    usbc: { name: 'USB-C Fast-Charge & 3.5mm Aux Jack Board', side: 'edge', viewDir: [0.2, -0.8, -0.45], text: 'Lower charging port and analog wired audio input board.' },
  };

  return {
    id, name, maker, year, projected: false, category: 'Audio',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${maker.slice(0, 4).toUpperCase()}-AUDIO`, soc, socSub: 'ANC DSP', nand: 'FLASH', ram: 'BT 5.3', modem: 'BLE AUDIO', batteryMah: batteryWh, batteryWh, batteryV: '3.8V' },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame'),
    fixedBase: ['frame'],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const group = new THREE.Group();
      group.name = id;
      const modules = [];
      const addMod = (pid, ez, fn, ex = 0, ey = 0) => {
        const b = new Builder(); fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeX = ex; m.userData.explodeY = ey; m.userData.explodeZ = ez;
        modules.push(m);
      };

      if (form === 'tws') {
        addMod('frame', 0, (b) => {
          const out = rrShape(W, H * 0.68, R);
          out.holes.push(rrShape(W - 6, H * 0.68 - 6, Math.max(4, R - 3)));
          b.extrudeZ(out, D - 2, M.backGlass, 0, -H * 0.14, -(D - 2) / 2, { bevel: 0.8 });
          b.rbox(W - 4, 4, D - 4, 2, M.backGlass, 0, -H / 2 + 2.5, 0);
        });
        addMod('back_glass', 18, (b) => {
          b.rbox(W, 14, D, Math.min(10, R), M.backGlass, 0, H / 2 - 7, 0);
          b.rbox(14, 3.5, 2.0, 0.5, M.steel, 0, H / 2 - 13, -D / 2 + 1.0);
        }, 0, 14);
        addMod('earbuds', 24, (b) => {
          for (const sx of [-1, 1]) {
            b.rbox(12, 12, 11, 5.0, M.lightPlastic, sx * 15, 10, 2.5);
            b.cyl(2.2, 10, M.lightPlastic, sx * 16, 1.5, 4.5, { axis: 'y' });
            b.cyl(3.8, 4.0, M.rubber, sx * 11, 12, -1.0);
          }
        }, 0, 10);
        addMod('speaker', 12, (b) => { for (const sx of [-1, 1]) b.cyl(4.8, 2.4, M.copper, sx * 15, 10, -4.8); }, 0, 4);
        addMod('logic_board', -10, (b) => addPcbDetailLayer(b, M, 0, -14, 1.2, W * 0.50, H * 0.24, 1.4, { boardCode: `${id.toUpperCase()}`, soc, socSub: 'ANC H2/DSP', nand: 'NVM', ram: 'BT 5.3', modem: 'UWB', maker }));
        addMod('battery', -16, (b) => addBatteryModule(b, M, 0, -14, -2.8, W * 0.44, H * 0.22, 3.8, { mah: batteryWh, wh: batteryWh, volts: '3.8V', modelCode: `${id}-BAT`, maker }));
        addMod('magsafe', -22, (b) => b.cyl(15, 0.6, M.copper, 0, -10, -D / 2 + 1.2));
        addMod('usbc', -12, (b) => { b.rbox(9, 5, 2.5, 0.8, M.steel, 0, -H / 2 + 7.5, 0); });
      } else {
        // Over-ear headphones
        addMod('headband', 0, (b) => {
          const arc = new THREE.CatmullRomCurve3([new THREE.Vector3(-42, 10, 0), new THREE.Vector3(-34, 48, 0), new THREE.Vector3(0, 62, 0), new THREE.Vector3(34, 48, 0), new THREE.Vector3(42, 10, 0)]);
          b.geo(new THREE.TubeGeometry(arc, 36, 5.4, 14, false), M.titanium);
          b.geo(new THREE.TubeGeometry(arc, 24, 6.2, 12, false), M.foamPad);
        }, 0, 18);
        addMod('hinge', 0, (b) => { for (const sx of [-1, 1]) b.rbox(5, 11, 5, 2, M.ringMetal, sx * 42, -1, 0); }, 0, 8);
        addMod('frame', 0, (b) => {
          for (const sx of [-1, 1]) b.cyl(22, 4.5, M.backGlass, sx * 47, -28, 0, { axis: 'x', seg: 32 });
        });
        addMod('earpads', 22, (b) => {
          for (const sx of [-1, 1]) b.cyl(23, 8, M.foamPad, sx * 29, -28, 0, { axis: 'x', seg: 32 });
        });
        addMod('speaker', 12, (b) => {
          for (const sx of [-1, 1]) b.cyl(17, 3.8, M.copper, sx * 36, -28, 0, { axis: 'x', seg: 28 });
        });
        addMod('logic_board', -14, (b) => {
          b.rbox(2.0, 22, 22, 1.5, M.pcb, 41.5, -28, 0);
          b.rbox(1.2, 10, 10, 0.5, M.epoxy, 40.0, -28, 0);
        });
        addMod('battery', -14, (b) => {
          b.rbox(4.5, 22, 22, 2.0, M.batteryFoil, -41.5, -28, 0);
        });
        addMod('usbc', -10, (b) => b.rbox(6, 5, 3, 0.8, M.steel, 41.5, -52, 0));
      }

      const partsMap = {};
      for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
      const st = { explodeFactor: 0 };
      return {
        group, parts: partsMap, coverIds: ['back_glass'], w: dims.W, h: dims.H, d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(f) {
          st.explodeFactor = Math.max(0, Math.min(1, f));
          for (const g of modules) {
            g.position.set((g.userData.explodeX || 0) * st.explodeFactor, (g.userData.explodeY || 0) * st.explodeFactor, (g.userData.explodeZ || 0) * st.explodeFactor);
          }
        },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}
