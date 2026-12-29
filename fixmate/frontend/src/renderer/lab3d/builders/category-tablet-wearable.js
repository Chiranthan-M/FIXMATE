import * as THREE from 'three';
import { Builder, rrShape } from '../core/builder.js';
import { createMaterialSet, canvasTex } from '../core/materials.js';
import {
  drawBrandMark,
  makeScreenTexture,
  addProCameraLens,
  addPcbDetailLayer,
  addBatteryModule,
} from './shared-details.js';

/** Build full micro-detailed Tablet (iPad Pro M4, Surface Pro 10, Galaxy Tab S9 Ultra). */
export function defineTabletDevice(spec) {
  const {
    id, name, maker, year, tagline, realDims = { W: 215.5, H: 281.6, D: 5.1 },
    scale = 0.56, specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    soc = 'Apple M4', socSub = '10-CORE 3NM', nand = '512 GB NVMe', ram = '8 GB LPDDR5X', modem = 'WIFI 6E',
    batteryMah = '10,290 mAh', batteryWh = '38.99 Wh', batteryVolts = '3.82V',
    hasKickstand = false, hasSpen = false, accent = '#38bdf8',
  } = spec;

  const dims = { W: realDims.W * scale, H: realDims.H * scale, D: Math.max(realDims.D * scale, 4.8), R: 7.5 };
  const partOrder = [
    'display',
    ...(hasKickstand ? ['kickstand'] : []),
    ...(hasSpen ? ['stylus_pen'] : []),
    'camera_island',
    'frame',
    'logic_board',
    'battery',
    'speaker',
    'taptic',
    'usbc',
    'magsafe',
    'back_glass',
  ];

  const parts = {
    display: { name: `${specs.find((s) => s[0].includes('Display'))?.[1] || 'OLED Display'} Assembly`, side: 'front', viewDir: [0.3, 0.15, 0.92], text: 'Edge-to-edge ultra-thin display laminate with copper EMI backing & dual ribbon flexes.' },
    ...(hasKickstand ? { kickstand: { name: 'Integrated Forged Friction Kickstand', side: 'back', viewDir: [-0.4, -0.35, -0.85], text: '165-degree dual-hinge CNC kickstand built into rear aluminum chassis.' } } : {}),
    ...(hasSpen ? { stylus_pen: { name: 'Magnetic Wireless Charging Stylus', side: 'back', viewDir: [-0.5, 0.1, -0.85], text: 'Active capacitive stylus snapping inductively onto rear magnetic strip.' } } : {}),
    camera_island: { name: 'Rear Camera Bezel & LiDAR Window', side: 'back', viewDir: [-0.45, 0.25, -0.85], text: 'Anodized camera bump with sapphire optics, flash, and depth sensor.' },
    frame: { name: `${maker} CNC Unibody Chassis`, side: 'edge', viewDir: [0.75, 0.25, 0.62], text: `Milled aluminum alloy unibody frame (${realDims.H} × ${realDims.W} × ${realDims.D} mm).` },
    logic_board: { name: `Central Logic Board (${soc})`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: `Center-spine PCB housing ${soc}, ${ram}, ${nand}, and ${modem}.` },
    battery: { name: `Twin-Wing Dual Battery Cells (${batteryWh})`, side: 'internal', viewDir: [-0.25, -0.1, -0.95], text: `Left and right balanced Li-Po battery packs totaling ${batteryWh} (${batteryMah}).` },
    speaker: { name: 'Quad Stereo Acoustic Speaker Array (×4)', side: 'internal', viewDir: [-0.3, -0.35, -0.88], text: 'Four precision woofer/tweeter acoustic boxes mounted in each chassis corner.' },
    taptic: { name: 'Apple Pencil / Charging Inductive Strip', side: 'internal', viewDir: [0.55, 0.1, -0.82], text: 'Side-rail magnetic inductive Qi stylus charging bar.' },
    usbc: { name: 'Thunderbolt / USB-C Port & Shield Flex', side: 'internal', viewDir: [0.15, -0.85, -0.48], text: 'Modular bottom high-bandwidth Type-C connector assembly.' },
    magsafe: { name: 'Wireless Magnetic Accessory Array & Copper Foil', side: 'internal', viewDir: [-0.3, 0.1, -0.94], text: 'Copper graphite thermal foil and 3-pin Smart Connector / magnetic array.' },
    back_glass: { name: 'Rear Unibody Enclosure Shell', side: 'back', viewDir: [-0.45, -0.15, -0.88], text: 'Bead-blasted anodized rear enclosure backing.' },
  };

  return {
    id, name, maker, year, projected: false, category: 'Tablets',
    tagline: tagline || `${maker} (${year}) · ${soc} · ${realDims.W}×${realDims.H}×${realDims.D} mm`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${maker.slice(0, 4).toUpperCase()}-TAB-${year}`, soc, socSub, nand, ram, modem, batteryMah, batteryWh, batteryV: batteryVolts },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame' && x !== 'display'),
    fixedBase: ['frame', 'display'],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const group = new THREE.Group();
      group.name = id;
      const modules = [];
      const zFront = D / 2;
      const zBack = -D / 2;
      const addMod = (pid, ez, fn) => {
        const b = new Builder(); fn(b);
        const m = b.build(pid, { partId: pid }); m.userData.explodeZ = ez; modules.push(m);
      };

      addMod('display', 22, (b) => {
        b.extrudeZ(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), 0.7, M.frontGlass, 0, 0, zFront - 0.7, { bevel: 0.14 });
        const stex = makeScreenTexture(`tab|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
        b.planeZ(W - 5, H - 5, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.18 }), 0, 0, zFront + 0.03);
        b.rbox(W - 10, H - 10, 0.18, 4, M.copper, 0, 0, zFront - 0.85);
      });

      addMod('frame', 0, (b) => {
        const rim = rrShape(W, H, R);
        rim.holes.push(rrShape(W - 1.5, H - 1.5, Math.max(2, R - 0.75)));
        b.extrudeZ(rim, D - 0.3, M.titanium, 0, 0, -(D - 0.3) / 2, { bevel: 0.18 });
        const out = rrShape(W - 1.4, H - 1.4, Math.max(2, R - 0.7));
        out.holes.push(rrShape(W - 4.5, H - 4.5, Math.max(1.5, R - 2)));
        b.extrudeZ(out, D - 1.56, M.titanium, 0, 0, -(D - 1.56) / 2, { bevel: 0.22 });
        b.extrudeZ(rrShape(W - 4.5, H - 4.5, Math.max(1.5, R - 2)), 0.5, M.aluminumSub, 0, 0, zFront - 1.50);
      });

      const zCavMin = zBack + 1.10;
      const zCavMax = zFront - 1.60;
      const cavZ = (zCavMin + zCavMax) / 2;
      const cavThick = Math.max(1.4, zCavMax - zCavMin - 0.12);
      const pcbThick = Math.min(1.2, Math.max(0.75, cavThick - 1.15));

      addMod('logic_board', -10, (b) => {
        addPcbDetailLayer(b, M, 0, 4, zCavMin + 1.05, 24, H * 0.70, pcbThick, { boardCode: `${id.toUpperCase()}`, soc, socSub, nand, ram, modem, maker });
      });

      addMod('battery', -11, (b) => {
        const batLeftX = -W * 0.295;
        const batRightX = W * 0.275;
        const batW = Math.min(W * 0.30, W * 0.44 - 14);
        const batT = Math.min(2.0, cavThick - 0.25);
        addBatteryModule(b, M, batLeftX, 0, cavZ, batW, H * 0.70, batT, { mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id}-L`, maker });
        addBatteryModule(b, M, batRightX, 0, cavZ, batW, H * 0.70, batT, { mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id}-R`, maker });
      });

      addMod('speaker', -8, (b) => {
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
          b.rbox(18, 10, Math.min(2.0, cavThick), 1.2, M.darkHousing, sx * (W / 2 - 15), sy * (H / 2 - 9), cavZ);
          b.cyl(3.4, Math.min(2.1, cavThick), M.copper, sx * (W / 2 - 15), sy * (H / 2 - 9), cavZ);
        }
      });

      addMod('taptic', -7, (b) => b.rbox(2.6, 40, Math.min(1.6, cavThick), 0.6, M.copper, W / 2 - 4.0, 0, cavZ));
      addMod('usbc', -6, (b) => { b.rbox(9.5, 5.6, Math.min(2.0, cavThick), 0.8, M.darkHousing, 0, -H / 2 + 4.4, cavZ); b.rbox(9.8, 1.0, Math.min(2.4, cavThick), 0.5, M.orangeSilicone, 0, -H / 2 + 2.4, cavZ); });
      addMod('magsafe', -16, (b) => b.rbox(W * 0.7, H * 0.6, 0.20, 3, M.graphiteSheet, 0, 0, zBack + 0.88));

      addMod('back_glass', -22, (b) => {
        b.extrudeBack(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), 0.72, M.backGlass, 0, 0, zBack + 0.72, { bevel: 0.14 });
        const ltex = canvasTex(`logo|${maker}|${fObj.logo}`, 256, 256, (ctx, cw, ch) => {
          ctx.clearRect(0, 0, cw, ch);
          drawBrandMark(ctx, maker, cw / 2, ch / 2, 1.8, fObj.logo || '#9ca3af');
        });
        b.planeZ(24, 24, new THREE.MeshStandardMaterial({ map: ltex, transparent: true }), 0, 0, zBack - 0.03, { back: true });
      });

      addMod('camera_island', -27, (b) => {
        const px = W / 2 - 15, py = H / 2 - 16;
        b.extrudeBack(rrShape(22, 22, 5.5), 1.4, M.plateauGlass, px, py, zBack, { bevel: 0.3 });
        addProCameraLens(b, M, px, py + 3.5, zBack - 1.4, 5.2, 1.2);
        b.cyl(2.0, 0.25, M.flash, px, py - 5, zBack - 1.45);
      });

      if (hasKickstand) {
        addMod('kickstand', -26, (b) => {
          b.rbox(W - 4, H * 0.44, 0.9, 2.0, M.titanium, 0, -H * 0.25, zBack - 0.60);
          b.rbox(16, 4, 0.7, 0.6, M.steel, -W * 0.32, -H * 0.06, zBack - 0.50);
          b.rbox(16, 4, 0.7, 0.6, M.steel, W * 0.32, -H * 0.06, zBack - 0.50);
        });
      }
      if (hasSpen) {
        addMod('stylus_pen', -26, (b) => b.cyl(2.0, 76, M.darkHousing, W / 2 - 14, 0, zBack - 2.2, { axis: 'y' }));
      }

      const partsMap = {};
      for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
      const st = { explodeFactor: 0 };
      return {
        group, parts: partsMap, coverIds: ['back_glass', 'camera_island'], w: dims.W, h: dims.H, d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(f) { st.explodeFactor = Math.max(0, Math.min(1, f)); for (const g of modules) g.position.z = (g.userData.explodeZ || 0) * st.explodeFactor; },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}

/** Build ultra-detailed Smartwatch (Apple Watch Ultra 2, Pixel Watch 2, Galaxy Watch 6 Classic). */
export function defineWearableDevice(spec) {
  const {
    id, name, maker, year, tagline, realDims = { W: 44, H: 49, D: 14.4 },
    scale = 1.45, specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    shape = 'squircle', // 'squircle' | 'circle'
    soc = 'Apple S9 SiP', socSub = 'DUAL-CORE', nand = '64 GB', ram = '2 GB', modem = 'LTE + UWB',
    batteryMah = '564 mAh', batteryWh = '2.18 Wh', batteryVolts = '3.86V',
    hasActionBtn = true, hasRotatingBezel = false, accent = '#ff6a2b',
  } = spec;

  const dims = { W: realDims.W * scale, H: realDims.H * scale, D: realDims.D * scale, R: shape === 'circle' ? (realDims.W * scale) / 2 - 0.5 : 14 };
  const partOrder = ['display', 'frame', 'side_btn', 'volume_btns', 'band_lugs', 'logic_board', 'battery', 'taptic', 'speaker', 'magsafe', 'back_glass'];
  const parts = {
    display: { name: 'Sapphire Crystal & LTPO OLED Display', side: 'front', viewDir: [0.3, 0.2, 0.92], text: 'Domed sapphire crystal bonded to high-brightness OLED panel.' },
    frame: { name: `${maker} Precision Watch Case`, side: 'edge', viewDir: [0.75, 0.25, 0.62], text: `Machined ${realDims.W}×${realDims.H}×${realDims.D} mm case with guard & lug channels.` },
    side_btn: { name: 'Knurled Digital Crown / Rotary Encoder', side: 'edge', viewDir: [0.95, 0.1, 0.3], text: 'Optical rotary encoder crown with tactile ECG electrode contact.' },
    volume_btns: { name: hasActionBtn ? 'International Orange Action Button' : hasRotatingBezel ? 'Notched Rotating Stainless Bezel' : 'Secondary Side Button', side: 'edge', viewDir: [-0.9, 0.1, 0.3], text: 'External mechanical control input sealed with IP68 / WR50 gaskets.' },
    band_lugs: { name: 'Upper & Lower Strap Connectors', side: 'edge', viewDir: [0.2, 0.7, 0.65], text: 'Quick-release stainless spring-latch strap lugs.' },
    logic_board: { name: `${soc} System-in-Package (SiP)`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: `Encapsulated ${soc} module with ${nand}, ${modem}, and NFC antenna.` },
    battery: { name: `Battery Cell (${batteryMah})`, side: 'internal', viewDir: [-0.25, -0.1, -0.95], text: `Compact high-density ${batteryMah} (${batteryWh}) Li-ion pouch cell.` },
    taptic: { name: 'Precision Taptic Haptic Engine', side: 'internal', viewDir: [0.25, -0.35, -0.9], text: 'Miniature linear actuator tuned for silent wrist alerts.' },
    speaker: { name: 'Siren / Dual Acoustic Speaker Cavity', side: 'internal', viewDir: [-0.3, -0.35, -0.88], text: 'Water-eject acoustic chamber with micro-mesh vent.' },
    magsafe: { name: 'Wireless Magnetic Charging Copper Coil', side: 'internal', viewDir: [-0.3, 0.1, -0.94], text: 'Ferrite-shielded inductive receiver coil & magnet ring.' },
    back_glass: { name: 'Ceramic Rear Crystal & PPG Biometric Array', side: 'back', viewDir: [-0.45, -0.15, -0.88], text: 'Optical heart-rate, SpO2, skin temperature LEDs & electrical ECG dome.' },
  };

  return {
    id, name, maker, year, projected: false, category: 'Wearables',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${maker.slice(0, 4).toUpperCase()}-WATCH`, soc, socSub, nand, ram, modem, batteryMah, batteryWh, batteryV: batteryVolts },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame' && x !== 'display'),
    fixedBase: ['frame', 'display', 'band_lugs'],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const group = new THREE.Group();
      group.name = id;
      const modules = [];
      const zFront = D / 2, zBack = -D / 2;
      const addMod = (pid, ez, fn) => { const b = new Builder(); fn(b); const m = b.build(pid, { partId: pid }); m.userData.explodeZ = ez; modules.push(m); };

      addMod('display', 20, (b) => {
        if (shape === 'circle') {
          const dispR = hasRotatingBezel ? W / 2 - 2.6 : W / 2 - 2.0;
          b.cyl(dispR, 2.0, M.frontGlass, 0, 0, zFront - 1.0, { seg: 40 });
          const stex = makeScreenTexture(`watch|${id}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
          b.planeZ(dispR * 1.8, dispR * 1.8, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.14 }), 0, 0, zFront + 0.04);
        } else {
          b.extrudeZ(rrShape(W - 3, H - 4, R - 2), 1.8, M.frontGlass, 0, 0, zFront - 1.8, { bevel: 0.3 });
          const stex = makeScreenTexture(`watch|${id}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
          b.planeZ(W - 9, H - 10, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.14 }), 0, 0, zFront + 0.04);
        }
      });

      addMod('frame', 0, (b) => {
        if (shape === 'circle') {
          const out = rrShape(W, W, W / 2 - 0.1);
          out.holes.push(rrShape(W - 7, W - 7, (W - 7) / 2 - 0.1));
          b.extrudeZ(out, D - 1.5, M.titanium, 0, 0, -(D - 1.5) / 2, { bevel: 0.8, seg: 32 });
        } else {
          const out = rrShape(W, H, R);
          out.holes.push(rrShape(W - 7, H - 7, Math.max(4, R - 3.5)));
          b.extrudeZ(out, D - 1.5, M.titanium, 0, 0, -(D - 1.5) / 2, { bevel: 0.8, seg: 24 });
        }
      });

      addMod('band_lugs', 0, (b) => {
        for (const sy of [-1, 1]) {
          b.rbox(W * 0.62, 16, 4.2, 2.0, M.rubber, 0, sy * (H / 2 + 7), 0);
          b.rbox(W * 0.52, 4.0, 4.8, 1.2, M.ringMetal, 0, sy * (H / 2 + 0.5), 0);
        }
      });

      addMod('side_btn', 0, (b) => {
        b.cyl(5.4, 5.2, M.ringMetal, W / 2 + 2.4, 6, 0, { axis: 'x', seg: 24 });
        b.cyl(4.2, 5.6, M.accent, W / 2 + 2.4, 6, 0, { axis: 'x', seg: 24 });
        b.rbox(2.5, 13, 3.8, 1.0, M.titanium, W / 2 + 1.0, -9, 0);
      });

      addMod('volume_btns', 0, (b) => {
        if (hasRotatingBezel) {
          const out = rrShape(W + 1.5, W + 1.5, (W + 1.5) / 2 - 0.1);
          out.holes.push(rrShape(W - 4.4, W - 4.4, (W - 4.4) / 2 - 0.1));
          b.extrudeZ(out, 2.4, M.ringMetal, 0, 0, zFront - 1.4, { seg: 36 });
        } else {
          b.rbox(2.5, 16, 3.6, 1.0, hasActionBtn ? M.orangeSilicone : M.titanium, -W / 2 - 0.8, 0, 0);
        }
      });

      addMod('logic_board', -16, (b) => {
        addPcbDetailLayer(b, M, 0, 0, zBack + 2.2, W * 0.58, H * 0.44, 1.8, { boardCode: `${id.toUpperCase()}`, soc, socSub, nand, ram, modem, maker });
      });
      addMod('battery', -11, (b) => addBatteryModule(b, M, 0, 0, 1.8, W * 0.52, H * 0.36, 3.4, { mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id}-CELL`, maker }));
      addMod('taptic', -7, (b) => { b.rbox(20, 7.2, 3.0, 1, M.darkHousing, 0, -H * 0.29, 0.5); b.rbox(8, 3.6, 3.2, 0.5, M.copper, 0, -H * 0.29, 0.5); });
      addMod('speaker', -7, (b) => { b.rbox(18, 7.2, 2.8, 1, M.darkHousing, 0, H * 0.29, 0.5); b.cyl(3.0, 3.0, M.copper, 0, H * 0.29, 0.5); });
      addMod('magsafe', -20, (b) => b.cyl(W * 0.3, 0.6, M.copper, 0, 0, zBack + 0.5, { seg: 32 }));

      addMod('back_glass', -24, (b) => {
        b.cyl(W * 0.42, 2.2, M.backGlass, 0, 0, zBack - 0.9, { seg: 36 });
        b.cyl(W * 0.26, 2.4, M.cavity, 0, 0, zBack - 1.1, { seg: 32 });
        b.cyl(2.2, 2.6, new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.2 }), -4, 0, zBack - 1.1);
        b.cyl(2.2, 2.6, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.0 }), 4, 0, zBack - 1.1);
      });

      const partsMap = {};
      for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
      const st = { explodeFactor: 0 };
      return {
        group, parts: partsMap, coverIds: ['back_glass'], w: dims.W, h: dims.H, d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(f) { st.explodeFactor = Math.max(0, Math.min(1, f)); for (const g of modules) g.position.z = (g.userData.explodeZ || 0) * st.explodeFactor; },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}
