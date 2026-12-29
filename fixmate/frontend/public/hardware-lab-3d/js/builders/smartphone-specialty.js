import * as THREE from 'three';
import { Builder, DEG, rrShape } from '../core/builder.js';
import { createMaterialSet, canvasTex } from '../core/materials.js';
import {
  drawBrandMark,
  makeScreenTexture,
  addProCameraLens,
  addPcbDetailLayer,
  addBatteryModule,
} from './shared-details.js';

/**
 * Specialty form-factor smartphone builder:
 *   - 'fold' (e.g. OnePlus Open unfolded dual-screen)
 *   - 'trifold' (Huawei Mate XT Ultimate Design 3-leaf Z-fold)
 *   - 'flip' (Motorola Razr 40 Ultra, RAZR2 V8, KRZR K1 clamshell)
 *   - 'swivel' (LG Wing 5G T-swivel dual-screen)
 *   - 'qwerty' / 'slider' / 'rugged' / 'mod' (BlackBerry KEY2, Nokia E71/N95, Droid, K800i, SGH-D900, P28K, Armor 24, Moto Z)
 */
export function defineSpecialtyPhone(spec) {
  const {
    id,
    name,
    maker,
    year,
    projected = false,
    category = 'Smartphones',
    tagline,
    form = 'qwerty', // 'fold' | 'trifold' | 'flip' | 'swivel' | 'qwerty' | 'slider' | 'rugged' | 'mods' | 'dualback'
    dims = { W: 72.5, H: 151.4, D: 8.5, R: 8.0 },
    specs = [],
    finishes,
    defaultFinish = Object.keys(finishes)[0],
    soc = 'Snapdragon SoC',
    socSub = 'OCTA-CORE',
    nand = '256 GB UFS',
    ram = '8 GB RAM',
    modem = '5G / LTE',
    batteryMah = '4,500 mAh',
    batteryWh = '17.4 Wh',
    batteryVolts = '3.87V',
    lenses = [{ label: '48 MP Main', prism: false }, { label: '12 MP Ultra Wide', prism: false }],
    accent = '#ff6a2b',
    hasFloodlight = false,
    hasRearMiniScreen = false,
    hasMotoPins = false,
    hasCoverScreen = true,
  } = spec;

  const isWide = form === 'fold' || form === 'trifold';
  const partOrder = [
    'display',
    ...(form === 'swivel' || form === 'fold' || form === 'trifold' || form === 'flip' ? ['hinge'] : []),
    ...(form === 'qwerty' || form === 'slider' ? ['keypad'] : []),
    'camera_island',
    'frame',
    'volume_btns',
    'side_btn',
    'usbc',
    'earpiece',
    'camera_modules',
    'logic_board',
    'battery',
    'taptic',
    'speaker',
    'back_glass',
  ];

  const parts = {
    display: {
      name: isWide ? 'Unfolded Main LTPO AMOLED Panel' : form === 'swivel' ? 'Primary Swiveling 6.8" P-OLED Display' : 'Primary Display & Digitizer Assembly',
      side: 'front',
      viewDir: [0.3, 0.18, 0.92],
      pinOffset: [0, 18, 4.5],
      text: `${name} primary display panel with protective glass/UTG laminate, graphite backer, and gold FPC ribbon.`,
    },
    ...(form === 'swivel' || form === 'fold' || form === 'trifold' || form === 'flip' ? {
      hinge: {
        name: form === 'trifold' ? 'Dual-Axis Tiangong Mechanical Hinges (×2)' : form === 'swivel' ? 'Hydraulic Gimbal Swivel Hinge & Damper' : 'Precision Geared Folding Hinge Spine',
        side: 'edge',
        viewDir: [0.1, 0.65, -0.75],
        pinOffset: [0, 0, -2],
        text: 'Multi-link hardened steel gear hinge synchronizing articulation across folded chassis halves.',
      },
    } : {}),
    ...(form === 'qwerty' || form === 'slider' ? {
      keypad: {
        name: form === 'qwerty' ? 'Tactile Physical QWERTY Keypad + Dome Sheet' : 'Sliding Keypad & Copper Track Mechanism',
        side: 'front',
        viewDir: [0.15, -0.45, 0.88],
        pinOffset: [0, -28, 3],
        text: 'Precision laser-etched tactile key matrix with elastomeric dome array and capacitive scroll/fingerprint contact.',
      },
    } : {}),
    camera_island: {
      name: hasFloodlight ? 'Camera Island & 1,000-Lumen Camping Floodlight' : 'Exterior Camera Bezel & Sapphire Optics',
      side: 'back',
      viewDir: [-0.4, 0.25, -0.88],
      pinOffset: [0, 0, -4.5],
      text: 'Machined multi-element exterior lens ring assembly with optical sapphire cover windows and LED emitter.',
    },
    frame: {
      name: `${maker} Multi-Layer Chassis Midframe`,
      side: 'edge',
      viewDir: [0.75, 0.25, 0.62],
      pinOffset: [-dims.W * 0.4, dims.H * 0.2, 0],
      text: `Machined ${dims.H} × ${dims.W} × ${dims.D} mm chassis housing structural standoffs and thermal graphite cavities.`,
    },
    volume_btns: { name: 'Volume Rocker Keys', side: 'edge', viewDir: [-0.9, 0.05, 0.35], pinOffset: [-1.5, 0, 0], text: 'Precision-milled volume keycaps on the side rail.' },
    side_btn: { name: 'Power / Function Key', side: 'edge', viewDir: [0.9, 0.12, 0.35], pinOffset: [1.5, 0, 0], text: 'Tactile side power key with internal spring retainer.' },
    usbc: { name: 'Charging Port & Primary Mic Flex', side: 'internal', viewDir: [0.15, -0.85, -0.48], pinOffset: [0, -4, 0], text: 'Lower charging interface daughterboard, waterproofing collar, and microphone.' },
    earpiece: { name: 'Top Earpiece Speaker & Sensor Flex', side: 'internal', viewDir: [0.1, 0.35, -0.92], pinOffset: [0, 0, -2], text: 'Upper acoustic transducer with stainless micro-mesh.' },
    camera_modules: { name: 'Internal Optical Sensor Array', side: 'internal', viewDir: [-0.35, 0.25, -0.9], pinOffset: [0, 0, -3], text: 'CMOS optical barrels, OIS copper actuators, and ribbon connectors.' },
    logic_board: { name: `Main Logic Board (${soc} · ${ram})`, side: 'internal', viewDir: [0.3, 0.1, -0.94], pinOffset: [0, 0, -2.5], text: `ENIG multilayer PCB carrying ${soc}, ${nand}, ${ram}, and ${modem}.` },
    battery: { name: `Battery Module (${batteryMah} · ${batteryWh})`, side: 'internal', viewDir: [-0.25, -0.1, -0.95], pinOffset: [0, 0, -2.5], text: `${batteryMah} (${batteryWh}, ${batteryVolts}) lithium-ion power pack with BMS PCB.` },
    taptic: { name: 'Linear Haptic Vibration Motor', side: 'internal', viewDir: [0.25, -0.35, -0.9], pinOffset: [0, 0, -2], text: 'Copper drive coil and weighted mass actuator.' },
    speaker: { name: 'Acoustic Loudspeaker Enclosure', side: 'internal', viewDir: [-0.3, -0.35, -0.88], pinOffset: [0, 0, -2], text: 'Sealed lower loudspeaker driver cavity with spring contacts.' },
    back_glass: {
      name: hasMotoPins ? 'Rear Panel + 16 Gold Moto Mod Pogo Pins' : hasRearMiniScreen ? 'Rear Armor Panel & Secondary Cover OLED' : 'Rear Panel / Cover Display Assembly',
      side: 'back',
      viewDir: [-0.5, -0.15, -0.85],
      pinOffset: [0, -24, -2],
      text: `${name} rear housing featuring protective glass/armor finish and secondary cover display/connectors.`,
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
    subMeta: { boardCode: `${maker.slice(0, 5).toUpperCase()}-${form.toUpperCase()}`, soc, socSub, nand, ram, modem, batteryMah, batteryWh, batteryV: batteryVolts },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame' && x !== 'display'),
    fixedBase: ['frame', 'display', 'volume_btns', 'side_btn'],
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

      const addMod = (pid, ez, fn) => {
        const b = new Builder();
        fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeZ = ez;
        modules.push(m);
      };

      const inW = W - 5.5;
      const zCavMin = zBack + 0.95;
      const zCavMax = zFront - 1.75;
      const cavZ = (zCavMin + zCavMax) / 2;
      const cavThick = Math.max(1.4, zCavMax - zCavMin - 0.12);

      // Display (plus swivel/keypad/fold geometry!)
      addMod('display', 22, (b) => {
        if (form === 'trifold') {
          b.extrudeZ(rrShape(W - 1.6, H - 1.6, 5), 0.55, M.frontGlass, 0, 0, zFront - 0.55, { bevel: 0.12 });
          const stex = makeScreenTexture(`scr|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
          b.planeZ(W - 4.0, H - 4.0, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.18 }), 0, 0, zFront + 0.02);
          b.rbox(W * 0.78, H * 0.78, 0.16, 2, M.graphiteSheet, 0, 0, zFront - 0.72);
        } else if (form === 'fold') {
          b.extrudeZ(rrShape(W - 1.6, H - 1.6, 7), 0.6, M.frontGlass, 0, 0, zFront - 0.6, { bevel: 0.12 });
          const stex = makeScreenTexture(`scr|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
          b.planeZ(W - 4.2, H - 4.2, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.18 }), 0, 0, zFront + 0.02);
          b.rbox(W * 0.78, H * 0.78, 0.16, 2, M.graphiteSheet, 0, 0, zFront - 0.76);
        } else if (form === 'swivel') {
          // Swiveled upper P-OLED rotated across main body forming LG Wing T-shape!
          b.rbox(W - 1.6, H * 0.80, 1.2, 5, M.frontGlass, 0, H * 0.12, zFront + 0.7, 12);
          const stex = makeScreenTexture(`scr|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
          b.planeZ(W - 4.5, H * 0.76, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.16 }), 0, H * 0.12, zFront + 1.34, {});
          b.rbox(W * 0.76, H * 0.72, 0.16, 2, M.graphiteSheet, 0, H * 0.12, zFront - 0.02);
        } else if (form === 'qwerty' || form === 'slider') {
          const dispH = H * 0.54;
          const dispY = H * 0.20;
          b.extrudeZ(rrShape(W - 2.2, dispH, 3.5), 0.68, M.frontGlass, 0, dispY, zFront - 0.68, { bevel: 0.12 });
          const stex = makeScreenTexture(`scr|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: name, year, os: year < 2012 ? 'classic' : 'android' });
          b.planeZ(W - 6, dispH - 4, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.18 }), 0, dispY, zFront + 0.02);
          b.rbox(W * 0.74, dispH - 4, 0.16, 2, M.graphiteSheet, 0, dispY, zFront - 0.82);
        } else {
          b.extrudeZ(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), 0.72, M.frontGlass, 0, 0, zFront - 0.72, { bevel: 0.14 });
          const stex = makeScreenTexture(`scr|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: name, year, os: year < 2010 ? 'classic' : 'android' });
          b.planeZ(W - 6, H - 10, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.2 }), 0, 0, zFront + 0.03);
          b.rbox(W * 0.78, H * 0.78, 0.16, 2, M.graphiteSheet, 0, 0, zFront - 0.88);
        }
      });

      if (form === 'qwerty' || form === 'slider') {
        addMod('keypad', 16, (b) => {
          const ky = -H * 0.27;
          const kh = H * 0.34;
          b.rbox(W - 3.6, kh, 1.2, 2.5, M.darkHousing, 0, ky, zFront - 0.45);
          const cols = form === 'qwerty' ? 10 : 4;
          const rows = 4;
          const kw = (W - 10) / cols;
          const kbh = (kh - 8) / rows;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const kx = -(cols - 1) * kw / 2 + c * kw;
              const kby = ky + (rows - 1) * kbh / 2 - r * kbh;
              b.rbox(kw * 0.82, kbh * 0.78, 0.8, 0.5, M.mattePlastic, kx, kby, zFront + 0.25);
            }
          }
          for (let r = 0; r < rows - 1; r++) {
            const fy = ky + (rows / 2 - r - 1) * kbh;
            b.box(W - 7, 0.45, 0.45, M.steel, 0, fy, zFront + 0.2);
          }
        });
      }

      if (form === 'hinge' || form === 'fold' || form === 'trifold' || form === 'flip' || form === 'swivel') {
        const hEz = form === 'swivel' ? 12 : -15;
        addMod('hinge', hEz, (b) => {
          if (form === 'trifold') {
            for (const hx of [-W / 6, W / 6]) {
              b.rbox(4.8, H - 5, Math.min(D - 1.5, cavThick + 0.4), 1.8, M.ringMetal, hx, 0, cavZ);
              for (let i = -3; i <= 3; i++) b.cyl(1.2, 2.8, M.steel, hx, i * 18, cavZ, { axis: 'y' });
            }
          } else if (form === 'flip') {
            b.rbox(W - 4.4, 9.6, Math.min(D - 1.5, cavThick + 0.4), 3.6, M.ringMetal, 0, 0, cavZ);
            b.cyl(2.6, W - 5.2, M.steel, 0, 0, cavZ, { axis: 'x' });
          } else if (form === 'swivel') {
            b.cyl(12.0, 1.0, M.steel, 0, H * 0.12, zFront - 0.45);
            b.cyl(5.8, 1.1, M.brass, 0, H * 0.12, zFront - 0.45);
          } else {
            b.rbox(5.2, H - 5, Math.min(D - 1.5, cavThick + 0.4), 2.0, M.ringMetal, 0, 0, cavZ);
            for (let i = -3; i <= 3; i++) b.cyl(1.3, 2.8, M.copper, 0, i * 18, cavZ, { axis: 'y' });
          }
        });
      }

      // Frame (rim + inner wall + midplate cleanly behind display)
      addMod('frame', 0, (b) => {
        const rim = rrShape(W, H, R);
        rim.holes.push(rrShape(W - 1.5, H - 1.5, Math.max(1.2, R - 0.75)));
        b.extrudeZ(rim, D - 0.3, M.titanium, 0, 0, -(D - 0.3) / 2, { bevel: 0.18, seg: 18 });
        const out = rrShape(W - 1.4, H - 1.4, Math.max(1.2, R - 0.7));
        out.holes.push(rrShape(W - 4.2, H - 4.2, Math.max(1.2, R - 2)));
        b.extrudeZ(out, D - 1.56, M.titanium, 0, 0, -(D - 1.56) / 2, { bevel: 0.22, seg: 18 });
        if (form === 'fold') {
          const hw = (W - 4.2 - 7.0) / 2;
          for (const sx of [-1, 1]) b.rbox(hw, H - 4.6, 0.5, 1.5, M.aluminumSub, sx * (3.5 + hw / 2), 0, zFront - 1.35);
        } else if (form === 'trifold') {
          const lw = (W - 4.2) / 3 - 5.6;
          for (const lx of [-W / 3, 0, W / 3]) b.rbox(lw, H - 4.6, 0.5, 1.5, M.aluminumSub, lx, 0, zFront - 1.35);
        } else if (form === 'flip') {
          const hh = (H - 4.2 - 11.0) / 2;
          for (const sy of [-1, 1]) b.rbox(W - 4.6, hh, 0.5, 1.5, M.aluminumSub, 0, sy * (5.5 + hh / 2), zFront - 1.35);
        } else {
          b.extrudeZ(rrShape(W - 4.2, H - 4.2, Math.max(1.2, R - 2)), 0.5, M.aluminumSub, 0, 0, zFront - 1.60);
        }
        if (form === 'rugged') {
          for (const sx of [-1, 1]) {
            for (const sy of [-1, 1]) {
              b.rbox(9, 11, D - 1.65, 2.5, M.rubber, sx * (W / 2 - 4), sy * (H / 2 - 4), 0);
              b.rbox(2.0, 12, D + 0.6, 0.8, M.rubber, sx * (W / 2 + 0.2), sy * (H / 2 - 5), 0);
            }
          }
        }
      });

      addMod('volume_btns', 0, (b) => b.rbox(1.6, 22, 2.8, 0.6, M.titanium, -W / 2 - 0.3, H * 0.14, 0));
      addMod('side_btn', 0, (b) => b.rbox(1.6, 15, 2.8, 0.6, M.accent, W / 2 + 0.3, H * 0.1, 0));

      // Internals (cleanly partitioned per form factor, zero overlaps)
      const pcbThick = Math.min(1.4, Math.max(0.8, cavThick - 1.25));
      const pcbTopZ = zCavMin + 1.06;
      const rightLeafX = form === 'trifold' ? W / 3 : form === 'fold' ? W * 0.26 : 0;
      const leafW = form === 'trifold' ? W / 3 - 8 : form === 'fold' ? W * 0.42 : Math.min(inW * 0.82, 52);

      addMod('logic_board', -9, (b) => {
        const ly = form === 'flip' ? H * 0.16 : isWide ? H * 0.06 : H * 0.12;
        const lh = form === 'flip' ? H * 0.20 : isWide ? H * 0.28 : Math.min(H * 0.21, 42);
        const lw = isWide ? leafW * 0.88 : Math.min(inW * 0.78, 48);
        addPcbDetailLayer(b, M, rightLeafX, ly, pcbTopZ, lw, lh, pcbThick, {
          boardCode: `${maker.slice(0, 5).toUpperCase()}-${id.slice(-5).toUpperCase()}`,
          soc, socSub, nand, ram, modem, maker,
        });
      });

      addMod('battery', -10.5, (b) => {
        const batT = Math.min(cavThick - 0.35, 6.5);
        if (form === 'trifold') {
          const bw = W / 3 - 9;
          addBatteryModule(b, M, -W / 3, 0, cavZ, bw, H * 0.72, batT, {
            mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id.slice(-7)}-L`, maker,
          });
          addBatteryModule(b, M, 0, 4, cavZ, bw, H * 0.62, batT, {
            mah: 'AUX CELL', wh: batteryWh, volts: batteryVolts, modelCode: `${id.slice(-7)}-C`, maker,
          });
        } else if (form === 'fold') {
          addBatteryModule(b, M, -W * 0.26, 4, cavZ, W * 0.36, H * 0.64, batT, {
            mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id.slice(-7)}-L`, maker,
          });
          addBatteryModule(b, M, rightLeafX, -H * 0.22, cavZ, leafW * 0.84, H * 0.22, batT, {
            mah: 'AUX CELL', wh: batteryWh, volts: batteryVolts, modelCode: `${id.slice(-7)}-R`, maker,
          });
        } else {
          const by = form === 'flip' ? -H * 0.165 : -H * 0.15;
          const bh = form === 'flip' ? H * 0.18 : H * 0.24;
          addBatteryModule(b, M, 0, by, cavZ, Math.min(inW * 0.78, 52), bh, batT, {
            mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id.slice(-8)}`, maker,
          });
        }
      });

      addMod('camera_modules', -11, (b) => {
        const cx = isWide ? rightLeafX : inW * 0.18;
        const cy = form === 'flip' ? H * 0.35 : H * 0.32;
        const cw = Math.min(22, isWide ? leafW * 0.78 : inW * 0.42);
        const ch = Math.min(18, H * 0.16);
        const ct = Math.min(2.8, cavThick);
        b.rbox(cw, ch, ct * 0.9, 2, M.steelDark, cx, cy, cavZ);
        const n = Math.min(3, lenses.length);
        const step = Math.min(6.0, cw * 0.26);
        for (let i = 0; i < n; i++) {
          const lx = cx + (i - (n - 1) / 2) * step;
          b.cyl(Math.min(3.2, step * 0.45), ct * 0.96, i === 0 ? M.copper : M.steel, lx, cy, cavZ);
          b.cyl(Math.min(2.2, step * 0.32), ct, M.lensGlass, lx, cy, cavZ);
        }
      });

      addMod('earpiece', -6, (b) => {
        const ex = isWide ? rightLeafX : -inW * 0.18;
        const ew = Math.min(14, inW * 0.30);
        b.rbox(ew, 4.5, Math.min(2.0, cavThick), 0.8, M.acousticMesh, ex, H / 2 - 5.2, cavZ);
      });
      addMod('usbc', -5, (b) => {
        const ux = form === 'fold' ? rightLeafX : 0;
        const ut = Math.min(2.2, cavThick);
        b.rbox(8.8, 5.4, ut, 0.8, M.darkHousing, ux, -H / 2 + 4.5, cavZ);
        b.rbox(9.0, 1.0, Math.min(2.6, ut + 0.3), 0.6, M.orangeSilicone, ux, -H / 2 + 2.5, cavZ);
      });
      addMod('taptic', -7, (b) => {
        const tx = isWide ? -W * 0.25 : -inW * 0.25;
        const tw = Math.max(9, Math.min(18, inW * 0.36));
        const ty = -H / 2 + 15.5;
        const tt = Math.min(2.5, cavThick);
        b.rbox(tw, 8.2, tt * 0.94, 0.8, M.darkHousing, tx, ty, cavZ);
        b.rbox(tw * 0.45, 3.8, tt, 0.4, M.copper, tx, ty, cavZ);
      });
      addMod('speaker', -7, (b) => {
        const sx = form === 'trifold' ? W / 3 : form === 'fold' ? W * 0.26 : inW * 0.25;
        const sw = Math.max(9, Math.min(19, inW * 0.38));
        const sy = -H / 2 + 15.5;
        const st = Math.min(2.5, cavThick);
        b.rbox(sw, 9.0, st * 0.94, 0.9, M.darkHousing, sx, sy, cavZ);
        b.cyl(Math.min(3.4, sw * 0.25), st, M.steel, sx, sy, cavZ);
      });

      // Back Panel (Cover Screen / Mini Watch Screen / Moto Pins / Fold Half)
      addMod('back_glass', -22, (b) => {
        b.extrudeBack(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), 0.72, M.backGlass, 0, 0, zBack + 0.72, { bevel: 0.14 });
        const ltex = canvasTex(`logo|${maker}|${fObj.logo}`, 256, 256, (ctx, cw, ch) => {
          ctx.clearRect(0, 0, cw, ch);
          drawBrandMark(ctx, maker, cw / 2, ch / 2, 1.7, fObj.logo || '#9ca3af');
        });
        b.planeZ(24, 24, new THREE.MeshStandardMaterial({ map: ltex, transparent: true, roughness: 0.2 }), 0, -14, zBack - 0.03, { back: true });
        if ((form === 'fold' || form === 'flip') && hasCoverScreen) {
          const cx = form === 'fold' ? -W * 0.24 : 0;
          const cw = form === 'fold' ? W * 0.42 : W * 0.82;
          const ch = form === 'fold' ? H * 0.88 : H * 0.4;
          const cy = form === 'fold' ? 0 : H * 0.25;
          const ctex = makeScreenTexture(`cov|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: 'COVER', year });
          b.planeZ(cw, ch, new THREE.MeshStandardMaterial({ map: ctex, roughness: 0.16 }), cx, cy, zBack - 0.04, { back: true });
        }
        if (hasRearMiniScreen) {
          const mtex = makeScreenTexture(`mini|${id}`, { accent: '#38bdf8', brand: maker, model: 'SUB', year, subtle: true });
          b.cyl(12.5, 0.25, M.ringMetal, 0, H * 0.16, zBack - 0.1);
          b.planeZ(18, 18, new THREE.MeshStandardMaterial({ map: mtex, roughness: 0.15 }), 0, H * 0.16, zBack - 0.24, { back: true });
        }
        if (hasMotoPins) {
          b.rbox(44, 10, 0.35, 1.2, M.darkHousing, 0, -H / 2 + 16, zBack - 0.12);
          for (let i = 0; i < 16; i++) {
            const px = -15 + (i % 8) * 4.2;
            const py = -H / 2 + (i < 8 ? 18 : 14);
            b.cyl(0.85, 0.42, M.gold, px, py, zBack - 0.18);
          }
        }
      });

      // Exterior Camera Island (+ optional Rugged 1000-Lumen Floodlight)
      addMod('camera_island', -28, (b) => {
        const platY = H / 2 - 22;
        const platX = form === 'trifold' ? W / 3 : form === 'fold' ? W * 0.26 : 0;
        const ir = Math.min(18, isWide ? leafW * 0.42 : W * 0.36);
        b.cyl(ir, 1.8, M.ringMetal, platX, platY, zBack - 0.9, { seg: 40 });
        b.cyl(ir - 1.6, 0.25, M.cavity, platX, platY, zBack - 1.85, { seg: 36 });
        lenses.slice(0, 3).forEach((ln, idx) => {
          const a = (idx / Math.max(1, lenses.length)) * Math.PI * 2;
          const dist = Math.min(7.5, ir * 0.42);
          const ox = lenses.length === 1 ? 0 : Math.cos(a) * dist;
          const oy = lenses.length === 1 ? 0 : Math.sin(a) * dist;
          addProCameraLens(b, M, platX + ox, platY + oy, zBack - 1.8, Math.min(ln.r || 5.0, ir * 0.28), 1.2, { prism: !!ln.prism });
        });
        if (hasFloodlight) {
          b.rbox(40, 26, 2.0, 4.0, M.ringMetal, 0, 8, zBack - 1.0);
          b.rbox(35, 21, 2.2, 3.0, new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd166, emissiveIntensity: 0.7, roughness: 0.15 }), 0, 8, zBack - 1.1);
        }
      });

      const partsMap = {};
      for (const g of modules) {
        group.add(g);
        const pid = g.userData.partId;
        if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] };
      }

      const st = { explodeFactor: 0 };
      return {
        group,
        parts: partsMap,
        coverIds: ['back_glass', 'camera_island'],
        w: dims.W,
        h: dims.H,
        d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(factor) {
          st.explodeFactor = Math.max(0, Math.min(1, factor));
          for (const g of modules) g.position.z = (g.userData.explodeZ || 0) * st.explodeFactor;
        },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}
