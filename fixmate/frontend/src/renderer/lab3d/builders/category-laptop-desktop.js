import * as THREE from 'three';
import { Builder, rrShape } from '../core/builder.js';
import { createMaterialSet, canvasTex } from '../core/materials.js';
import {
  drawBrandMark,
  makeIcTexture,
  makeScreenTexture,
  addPcbDetailLayer,
  addBatteryModule,
} from './shared-details.js';

/** Build micro-detailed Clamshell Laptop (MacBook Air M3, Dell XPS 15, Framework 16, ThinkPad X1, etc.). */
export function defineLaptopDevice(spec) {
  const {
    id, name, maker, year, tagline, realDims = { W: 304.1, H: 215.0, D: 11.3 },
    scale = 0.48, specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    soc = 'Processor', socSub = 'CPU/GPU', nand = 'NVMe M.2 SSD', ram = '16 GB', modem = 'Wi-Fi 6E',
    batteryMah = '52.6 Wh', batteryWh = '52.6 Wh', batteryVolts = '11.4V',
    hasTrackPoint = false, hasModularBays = false, fanless = false, accent = '#ff6a2b',
  } = spec;

  const dims = { W: realDims.W * scale, H: realDims.H * scale, D: Math.max(realDims.D * scale + 5.0, 9.2), R: 4.5 };
  const partOrder = ['display', 'keyboard', 'trackpad', 'hinge', 'frame', 'logic_board', 'cooling', 'ssd', 'battery', 'speaker', 'usbc', 'back_glass'];
  const parts = {
    display: { name: `${specs.find((s) => s[0].includes('Display'))?.[1] || 'Laptop Display'} Lid`, side: 'front', viewDir: [0.35, 0.2, 0.92], text: 'CNC aluminum display lid housing ultra-thin LCD/OLED panel, webcam PCB, and LVDS flex.' },
    keyboard: { name: hasTrackPoint ? 'Backlit Keyboard & TrackPoint' : 'Scissor-Switch Backlit Keyboard', side: 'front', viewDir: [0.25, 0.4, 0.88], text: 'Illuminated scissor-mechanism key matrix over steel ESD support plate.' },
    trackpad: { name: 'Precision Glass Haptic Trackpad', side: 'front', viewDir: [0.15, -0.5, 0.85], text: 'Force-sensing glass touchpad module mounted above lower battery bay.' },
    hinge: { name: 'Dual-Torque Clutch Hinges (×2)', side: 'edge', viewDir: [0.1, 0.7, 0.65], text: 'Hardened stainless friction hinges anchoring display lid to top case.' },
    frame: { name: `${maker} CNC Unibody Palmrest`, side: 'edge', viewDir: [0.75, 0.25, 0.62], text: `Milled structural chassis (${realDims.W} × ${realDims.H} × ${realDims.D} mm) with IO ports & standoffs.` },
    logic_board: { name: `Main System Motherboard (${soc})`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: `Multilayer PCB housing ${soc}, ${ram}, ${modem}, VRM MOSFETs & Thunderbolt controllers.` },
    cooling: { name: fanless ? 'Graphite & Copper Heat Spreader Plate' : 'Dual Copper Heatpipes & Blower Fans', side: 'internal', viewDir: [0.1, 0.35, -0.9], text: fanless ? 'Silent stamped copper/graphite heat sink.' : 'Sintered copper vapor heatpipes paired with dual high-airflow LCP blower fans.' },
    ssd: { name: hasModularBays ? 'Dual M.2 NVMe SSD & Expansion Cards' : `M.2 2280 NVMe SSD (${nand})`, side: 'internal', viewDir: [-0.3, 0.15, -0.9], text: `Removable high-speed PCIe NVMe flash storage module (${nand}).` },
    battery: { name: `Segmented Li-Polymer Battery (${batteryWh})`, side: 'internal', viewDir: [-0.2, -0.3, -0.92], text: `Multi-cell ${batteryWh} (${batteryVolts}) laptop battery pack with smart BMS board.` },
    speaker: { name: 'Stereo Woofer & Tweeter Chambers (×2)', side: 'internal', viewDir: [-0.35, -0.25, -0.88], text: 'Left and right sealed bass-reflex speaker modules.' },
    usbc: { name: hasModularBays ? 'Expansion Card I/O Modules (USB-C / HDMI)' : 'USB-C / Thunderbolt I/O Daughterboard', side: 'internal', viewDir: [-0.7, 0.2, -0.6], text: 'Swappable/modular left and right side port boards.' },
    back_glass: { name: 'Machined Bottom Cover Plate', side: 'back', viewDir: [-0.45, -0.15, -0.88], text: 'Anodized lower service cover secured by perimeter Torx screws & intake vents.' },
  };

  return {
    id, name, maker, year, projected: false, category: 'Laptops',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${maker.slice(0, 4).toUpperCase()}-BOOK`, soc, socSub, nand, ram, modem, batteryMah, batteryWh, batteryV: batteryVolts },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame' && x !== 'display'),
    fixedBase: ['frame', 'display', 'hinge'],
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

      // Display Lid (flush on top of palmrest deck, clear of keyboard/hinge)
      addMod('display', 28, (b) => {
        b.extrudeZ(rrShape(W - 1.6, H - 1.6, Math.max(1.5, R - 0.8)), 1.3, M.titanium, 0, 0, zFront + 0.15, { bevel: 0.15 });
        const stex = makeScreenTexture(`lap|${id}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
        b.planeZ(W - 7, H - 9, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.16 }), 0, 1, zFront + 1.49);
        b.cyl(1.4, 0.2, M.lensGlass, 0, H / 2 - 2.6, zFront + 1.51);
      });

      // Keyboard & Trackpad Deck (recessed cleanly below display lid)
      addMod('keyboard', 14, (b) => {
        const ky = H * 0.14;
        b.rbox(W - 14, H * 0.44, 0.7, 1.8, M.cavity, 0, ky, zFront - 1.5);
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 13; c++) {
            const kw = (W - 22) / 13;
            const kx = -(12 * kw) / 2 + c * kw;
            const kby = ky + (2 - r) * 8.2;
            b.rbox(kw * 0.86, 6.8, 0.65, 0.4, M.darkHousing, kx, kby, zFront - 1.3);
          }
        }
        if (hasTrackPoint) b.cyl(2.1, 0.75, M.accent, -6, ky + 4, zFront - 0.7);
      });

      addMod('trackpad', 12, (b) => {
        b.rbox(W * 0.36, H * 0.25, 0.75, 2.2, M.steelDark, 0, -H * 0.28, zFront - 1.5);
      });

      addMod('hinge', 8, (b) => {
        for (const sx of [-1, 1]) b.rbox(18, 5.5, 2.2, 1.0, M.steelDark, sx * (W * 0.3), H / 2 - 5.5, zFront - 1.2);
      });

      addMod('frame', 0, (b) => {
        const rim = rrShape(W, H, R);
        rim.holes.push(rrShape(W - 1.5, H - 1.5, Math.max(1.5, R - 0.75)));
        b.extrudeZ(rim, D - 0.4, M.titanium, 0, 0, -(D - 0.4) / 2, { bevel: 0.18 });
        const out = rrShape(W - 1.4, H - 1.4, Math.max(1.5, R - 0.7));
        out.holes.push(rrShape(W - 5, H - 5, Math.max(1.5, R - 2)));
        b.extrudeZ(out, D - 1.6, M.titanium, 0, 0, -(D - 1.6) / 2, { bevel: 0.22 });
        b.extrudeZ(rrShape(W - 5, H - 5, Math.max(1.5, R - 2)), 0.55, M.aluminumSub, 0, 0, zFront - 2.95);
      });

      const zCavMin = zBack + 0.95;
      const zCavMax = zFront - 3.05;
      const cavZ = (zCavMin + zCavMax) / 2;
      const cavThick = Math.max(1.6, zCavMax - zCavMin - 0.12);
      const pcbThick = Math.min(1.4, Math.max(0.9, cavThick - 2.4));

      addMod('logic_board', -10, (b) => {
        addPcbDetailLayer(b, M, 0, H * 0.21, zCavMin + 2.55, W * 0.70, H * 0.28, pcbThick, { boardCode: `${id.toUpperCase()}`, soc, socSub, nand, ram, modem, maker });
      });

      addMod('cooling', -15, (b) => {
        b.rbox(W * 0.44, 7.0, 0.9, 1.0, M.copper, 0, H * 0.21, zCavMin + 0.65);
        if (!fanless) {
          for (const sx of [-1, 1]) {
            b.cyl(11.0, 1.15, M.darkHousing, sx * (W * 0.24), H * 0.23, zCavMin + 0.70, { seg: 28 });
            b.cyl(4.8, 1.25, M.copper, sx * (W * 0.24), H * 0.23, zCavMin + 0.70, { seg: 20 });
          }
        }
      });

      addMod('ssd', -12, (b) => {
        b.rbox(24, 9.5, Math.min(1.4, cavThick), 0.5, M.pcbGreen, -W * 0.22, -H * 0.01, cavZ);
        b.rbox(12, 7.2, Math.min(1.6, cavThick), 0.3, M.epoxy, -W * 0.20, -H * 0.01, cavZ);
      });

      addMod('battery', -11, (b) => {
        const batT = Math.min(2.2, cavThick - 0.3);
        for (let i = -1; i <= 1; i++) {
          addBatteryModule(b, M, i * (W * 0.26), -H * 0.24, cavZ, W * 0.22, H * 0.30, batT, { mah: batteryMah, wh: batteryWh, volts: batteryVolts, modelCode: `${id}-C${i + 2}`, maker });
        }
      });

      addMod('speaker', -8, (b) => {
        const spkT = Math.min(2.0, cavThick);
        for (const sx of [-1, 1]) {
          b.rbox(9.5, 32, spkT, 1.5, M.darkHousing, sx * (W / 2 - 8.2), -H * 0.16, cavZ);
          b.cyl(3.8, spkT + 0.1, M.copper, sx * (W / 2 - 8.2), -H * 0.16, cavZ);
        }
      });

      addMod('usbc', -7, (b) => {
        const ut = Math.min(2.0, cavThick);
        for (const sx of [-1, 1]) {
          b.rbox(6.5, 16, ut, 0.8, M.darkHousing, sx * (W / 2 - 6.2), H * 0.16, cavZ);
          b.rbox(5.8, 7.5, ut + 0.2, 0.5, M.orangeSilicone, sx * (W / 2 - 5.2), H * 0.16, cavZ);
        }
      });

      addMod('back_glass', -22, (b) => {
        b.extrudeBack(rrShape(W - 1.6, H - 1.6, Math.max(1.5, R - 0.8)), 0.75, M.backGlass, 0, 0, zBack + 0.75, { bevel: 0.14 });
        const ltex = canvasTex(`logo|${maker}|${fObj.logo}`, 256, 256, (ctx, cw, ch) => {
          ctx.clearRect(0, 0, cw, ch);
          drawBrandMark(ctx, maker, cw / 2, ch / 2, 1.9, fObj.logo || '#9ca3af');
        });
        b.planeZ(24, 24, new THREE.MeshStandardMaterial({ map: ltex, transparent: true }), 0, 0, zBack - 0.03, { back: true });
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

/** Build iMac 24-inch (M3) all-in-one desktop workstation. */
export function defineDesktopDevice(spec) {
  const {
    id, name, maker, year, tagline, realDims = { W: 547, H: 461, D: 147 },
    scale = 0.30, specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    soc = 'Apple M3 (8-Core)', nand = '512 GB SSD', ram = '16 GB Unified', accent = '#38bdf8',
  } = spec;

  const dims = { W: realDims.W * scale, H: realDims.H * scale, D: 16.0, R: 3.5 };
  const partOrder = ['display', 'frame', 'stand', 'logic_board', 'cooling', 'speaker', 'usbc', 'back_glass'];
  const parts = {
    display: { name: '24" 4.5K Retina Display Panel & Glass', side: 'front', viewDir: [0.35, 0.15, 0.92], text: 'Laminated 4480×2520 IPS display with anodized chin bezel & eDP flex.' },
    frame: { name: 'Anodized Aluminum Enclosure & Chassis', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Thin 11.5 mm unibody aluminum housing.' },
    stand: { name: 'Counterbalanced Aluminum L-Stand', side: 'back', viewDir: [-0.4, -0.3, -0.85], text: 'Forged hinged foot and tilt clutch supporting the 24-inch panel.' },
    logic_board: { name: `Lower Chin Logic Board (${soc})`, side: 'internal', viewDir: [0.2, -0.3, -0.92], text: `Compact bottom-chin PCB carrying ${soc}, ${ram}, and ${nand}.` },
    cooling: { name: 'Dual Blower Fans & Copper Heatpipe', side: 'internal', viewDir: [-0.2, -0.3, -0.92], text: 'Left and right radial blowers cooling the compact chin motherboard.' },
    speaker: { name: 'Force-Cancelling 6-Speaker System', side: 'internal', viewDir: [-0.35, -0.3, -0.88], text: 'Dual pairs of force-cancelling woofers with high-performance tweeters.' },
    usbc: { name: 'Quad Thunderbolt / USB-C Port Strip', side: 'back', viewDir: [0.4, -0.3, -0.86], text: 'Color-matched rear USB-C / Thunderbolt 3 I/O module.' },
    back_glass: { name: 'Rear Aluminum Thermal Backplate', side: 'back', viewDir: [-0.45, -0.15, -0.88], text: 'Saturated matte rear enclosure plate with central hinge cutout.' },
  };

  return {
    id, name, maker, year, projected: false, category: 'Desktops',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: 'IMAC-M3-24', soc, socSub: '8C CPU 10C GPU', nand, ram, modem: 'Wi-Fi 6E', batteryMah: 'AC 143W', batteryWh: '143W PSU', batteryV: '24V' },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame' && x !== 'display'),
    fixedBase: ['frame', 'display'],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const bodyH = H * 0.78;
      const cyBody = H * 0.10;
      const group = new THREE.Group();
      group.name = id;
      const modules = [];
      const zFront = D / 2, zBack = -D / 2;
      const addMod = (pid, ez, fn) => { const b = new Builder(); fn(b); const m = b.build(pid, { partId: pid }); m.userData.explodeZ = ez; modules.push(m); };

      addMod('display', 24, (b) => {
        b.extrudeZ(rrShape(W - 1.6, bodyH - 1.6, R), 0.9, M.frontGlass, 0, cyBody, zFront - 0.9, { bevel: 0.15 });
        const stex = makeScreenTexture(`imac|${id}|${finish}`, { accent: fObj.accent || accent, brand: maker, model: name, year });
        b.planeZ(W - 5, bodyH - 18, new THREE.MeshStandardMaterial({ map: stex, roughness: 0.16 }), 0, cyBody + 6, zFront + 0.04);
        b.rbox(W - 2.2, 14, 0.95, 0.5, M.backGlass, 0, cyBody - bodyH / 2 + 8, zFront - 0.45);
      });

      addMod('frame', 0, (b) => {
        const rim = rrShape(W, bodyH, R);
        rim.holes.push(rrShape(W - 1.5, bodyH - 1.5, Math.max(1.5, R - 0.75)));
        b.extrudeZ(rim, D - 0.4, M.titanium, 0, cyBody, -(D - 0.4) / 2, { bevel: 0.2 });
        const out = rrShape(W - 1.4, bodyH - 1.4, Math.max(1.5, R - 0.7));
        out.holes.push(rrShape(W - 5, bodyH - 5, Math.max(1.2, R - 1.5)));
        b.extrudeZ(out, D - 2.2, M.titanium, 0, cyBody, -(D - 2.2) / 2, { bevel: 0.2 });
      });

      addMod('stand', -28, (b) => {
        b.rbox(32, H * 0.55, 2.2, 1.5, M.titanium, 0, -H * 0.18, zBack - 6.0);
        b.rbox(44, 2.8, 36, 1.5, M.titanium, 0, -H / 2 + 2.0, zBack - 16.0);
      });

      addMod('logic_board', -10, (b) => {
        addPcbDetailLayer(b, M, 0, cyBody - bodyH * 0.32, 2.0, W * 0.50, 16, 1.8, { boardCode: 'IMAC-M3', soc, socSub: 'APPLE M3', nand, ram, modem: 'Wi-Fi 6E', maker });
      });
      addMod('cooling', -15, (b) => {
        for (const sx of [-1, 1]) b.cyl(9.0, 2.2, M.darkHousing, sx * (W * 0.20), cyBody - bodyH * 0.3, -2.0);
        b.rbox(W * 0.40, 4.0, 1.3, 0.6, M.copper, 0, cyBody - bodyH * 0.3, -2.2);
      });
      addMod('speaker', -8, (b) => {
        for (const sx of [-1, 1]) b.rbox(20, 10, 3.0, 1.2, M.darkHousing, sx * (W * 0.38), cyBody - bodyH * 0.32, -0.4);
      });
      addMod('usbc', -14, (b) => b.rbox(18, 6, 1.8, 0.6, M.ringMetal, -W * 0.25, cyBody - bodyH * 0.35, zBack + 2.1));
      addMod('back_glass', -20, (b) => {
        b.extrudeBack(rrShape(W - 1.6, bodyH - 1.6, R), 1.0, M.backGlass, 0, cyBody, zBack + 1.0, { bevel: 0.15 });
        const ltex = canvasTex(`logo|${maker}|${fObj.logo}`, 256, 256, (ctx, cw, ch) => {
          ctx.clearRect(0, 0, cw, ch);
          drawBrandMark(ctx, maker, cw / 2, ch / 2, 1.8, fObj.logo || '#a2a7b0');
        });
        b.planeZ(22, 22, new THREE.MeshStandardMaterial({ map: ltex, transparent: true }), 0, cyBody + 6, zBack - 0.04, { back: true });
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
