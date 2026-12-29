import * as THREE from 'three';
import { Builder, DEG, rrShape } from '../core/builder.js';
import { createMaterialSet, canvasTex } from '../core/materials.js';
import {
  makeScreenTexture,
  addProCameraLens,
  addPcbDetailLayer,
  addBatteryModule,
} from './shared-details.js';

/** Full-frame Mirrorless & Action Cameras (Canon EOS R6 Mark II, Nikon Z8, GoPro HERO12 Black). */
export function defineCameraDevice(spec) {
  const {
    id, name, maker, year, tagline, form = 'mirrorless', // 'mirrorless' | 'action'
    specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    soc = 'DIGIC X', nand = 'CFexpress / SD', batteryWh = '16 Wh', accent = '#dc2626',
  } = spec;

  const dims = form === 'action' ? { W: 71.8, H: 50.8, D: 33.6, R: 6.5 } : { W: 144, H: 108, D: 68, R: 7.0 };
  const partOrder = form === 'action'
    ? ['front_lens', 'display', 'frame', 'camera_modules', 'logic_board', 'battery', 'usbc']
    : ['bayonet_mount', 'sensor_ibis', 'evf_shutter', 'display', 'frame', 'logic_board', 'battery', 'card_slots'];

  const parts = form === 'action' ? {
    front_lens: { name: 'Twist-Off Hydrophobic Lens Cover & GP2 Optics', side: 'front', viewDir: [0.3, 0.2, 0.92], text: 'Waterproof replaceable wide-angle cover glass + HyperSmooth optics.' },
    display: { name: '2.27" Rear & 1.4" Front Status Displays', side: 'back', viewDir: [-0.3, 0.2, -0.9], text: 'Dual LCD screens with waterproof gasket & touch digitizer.' },
    frame: { name: 'Rubberized Action Cam Chassis & Folding Fingers', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: '10 m waterproof shockproof chassis with fold-out mounting fingers.' },
    camera_modules: { name: '1/1.9" 27 MP 8:7 CMOS Optical Block', side: 'internal', viewDir: [0.3, 0.2, 0.9], text: '7-element wide f/2.0 optical barrel bonded to image sensor.' },
    logic_board: { name: `${soc} Main Video Processor PCB`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: 'Multi-layer copper-heatsinked PCB running 5.3K60 HyperSmooth 6.0.' },
    battery: { name: `1,720 mAh Enduro Cold-Weather Battery (${batteryWh})`, side: 'internal', viewDir: [-0.3, -0.2, -0.9], text: 'Side-door removable lithium-ion pack.' },
    usbc: { name: 'Sealed USB-C / microSD Compartment', side: 'edge', viewDir: [-0.7, 0.1, 0.6], text: 'IP-rated side latch covering Type-C & card slot.' },
  } : {
    bayonet_mount: { name: 'Stainless Steel Lens Mount & Gold Contacts', side: 'front', viewDir: [0.25, 0.15, 0.94], text: 'Precision-machined locking bayonet flange & electronic lens communication pins.' },
    sensor_ibis: { name: 'Full-Frame CMOS Sensor + 5-Axis IBIS Frame', side: 'internal', viewDir: [0.2, 0.15, 0.94], text: 'Electro-magnetic floating stabilization stage holding full-frame stacked sensor.' },
    evf_shutter: { name: 'Mechanical Curtain Shutter & 3.69M-Dot OLED EVF', side: 'internal', viewDir: [0.1, 0.65, -0.72], text: 'Top viewfinder prism optics + ultra-fast focal-plane blade mechanism.' },
    display: { name: 'Vari-Angle Touch LCD Display Hinge Assembly', side: 'back', viewDir: [-0.3, -0.2, -0.9], text: '3.2" articulating high-res IPS screen mounted on 2-axis hinge.' },
    frame: { name: 'Magnesium Alloy Weather-Sealed Body & Handgrip', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Die-cast magnesium structural skeleton with textured rubber handgrip.' },
    logic_board: { name: `Main Processor PCB (${soc})`, side: 'internal', viewDir: [-0.2, 0.1, -0.94], text: `Thermal-shielded board powered by ${soc} ISP with ${nand}.` },
    battery: { name: `High-Capacity Camera Battery (${batteryWh})`, side: 'internal', viewDir: [0.55, -0.3, -0.75], text: 'Grip-bay removable lithium-ion battery with smart info chip.' },
    card_slots: { name: `Dual Card Reader (${nand}) & HDMI/USB-C`, side: 'edge', viewDir: [-0.7, 0.1, -0.6], text: 'Side armored media door & full-size HDMI / USB-C I/O board.' },
  };

  return {
    id, name, maker, year, projected: false, category: 'Cameras',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${maker.slice(0, 4).toUpperCase()}-CAM`, soc, socSub: 'IMAGE ISP', nand, ram: 'DRAM BUFFER', modem: 'Wi-Fi / BT', batteryMah: batteryWh, batteryWh, batteryV: '7.2V' },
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
      const zFront = D / 2, zBack = -D / 2;
      const addMod = (pid, ez, fn, ex = 0, ey = 0) => {
        const b = new Builder(); fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeX = ex; m.userData.explodeY = ey; m.userData.explodeZ = ez;
        modules.push(m);
      };

      if (form === 'action') {
        addMod('frame', 0, (b) => {
          const out = rrShape(W, H, R);
          out.holes.push(rrShape(W - 6, H - 6, Math.max(2, R - 2)));
          b.extrudeZ(out, D - 3, M.rubber, 0, 0, -(D - 3) / 2, { bevel: 0.8 });
        });
        addMod('front_lens', 22, (b) => {
          b.rbox(26, 26, 4, 4.0, M.darkHousing, -15, 5, zFront + 0.5);
          addProCameraLens(b, M, -15, 5, zFront + 2.5, 10, 3.0, { flipZ: false });
        });
        addMod('camera_modules', 14, (b) => { b.rbox(22, 22, 8, 2, M.steelDark, -15, 5, 7); });
        addMod('logic_board', -8, (b) => addPcbDetailLayer(b, M, -9, 0, 0, 26, 32, 2.0, { boardCode: 'GP2-SOC', soc, socSub: 'GP2 ISP', nand: 'DDR', ram: 'HEVC', modem: 'BLE/WIFI', maker }));
        addMod('battery', -12, (b) => addBatteryModule(b, M, 19, 0, 0, 22, 34, 10, { mah: '1,720 mAh', wh: batteryWh, volts: '3.85V', modelCode: 'ENDURO', maker }));
        addMod('display', -20, (b) => {
          const stex = makeScreenTexture(`cam|${id}`, { accent, brand: maker, model: '4K60', year });
          b.rbox(W - 8, H - 8, 1.5, 2, M.frontGlass, 0, 0, zBack - 0.5);
          b.planeZ(W - 12, H - 12, new THREE.MeshStandardMaterial({ map: stex }), 0, 0, zBack - 1.3, { back: true });
        });
        addMod('usbc', -14, (b) => b.rbox(6, 22, 10, 1.5, M.titanium, -W / 2 + 6.5, 0, 0));
      } else {
        addMod('frame', 0, (b) => {
          const out = rrShape(W, H * 0.74, R);
          out.holes.push(rrShape(W - 10, H * 0.74 - 10, Math.max(2, R - 2)));
          b.extrudeZ(out, D * 0.62, M.titanium, 0, -10, -D * 0.31, { bevel: 1.0 });
          b.rbox(16, H * 0.74, D * 0.74, 6, M.rubber, -W / 2 + 8, -10, 6);
          b.rbox(48, 14, D * 0.68, 4, M.titanium, 4, H * 0.39, 0);
        });
        addMod('bayonet_mount', 24, (b) => {
          b.cyl(26, 5.5, M.steel, 4, -8, zFront * 0.66 + 3.0, { seg: 40 });
          b.cyl(22, 6.0, M.cavity, 4, -8, zFront * 0.66 + 3.0, { seg: 36 });
          b.rbox(14, 4, 1.0, 0.2, M.gold, 4, -27, zFront * 0.66 + 3.5);
        });
        addMod('sensor_ibis', 14, (b) => {
          b.rbox(36, 32, 3.0, 2, M.copper, 6, -8, 12);
          b.rbox(28, 19, 3.5, 0.5, M.lensGlass, 6, -8, 12);
        });
        addMod('evf_shutter', 10, (b) => { b.rbox(30, 18, 22, 3, M.darkHousing, 4, H * 0.20, -2); });
        addMod('logic_board', -10, (b) => addPcbDetailLayer(b, M, 10, -10, -6, 52, 44, 2.2, { boardCode: `${id.toUpperCase()}`, soc, socSub: 'RAW ISP', nand, ram: 'LPDRAM', modem: 'Wi-Fi 5G', maker }));
        addMod('battery', -14, (b) => addBatteryModule(b, M, -34, -12, 0, 22, 42, 14, { mah: '2,130 mAh', wh: batteryWh, volts: '7.2V', modelCode: `${id}-BAT`, maker }));
        addMod('card_slots', -12, (b) => b.rbox(8, 42, 22, 2, M.steelDark, W / 2 - 10, -12, -2));
        addMod('display', -24, (b) => {
          b.rbox(78, 52, 2.5, 2, M.darkHousing, 2, -14, zBack * 0.72);
          const stex = makeScreenTexture(`cam|${id}`, { accent, brand: maker, model: 'M 1/250', year });
          b.planeZ(72, 46, new THREE.MeshStandardMaterial({ map: stex }), 2, -14, zBack * 0.72 - 1.35, { back: true });
        });
      }

      const partsMap = {};
      for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
      const st = { explodeFactor: 0 };
      return {
        group, parts: partsMap, coverIds: ['display'], w: dims.W, h: dims.H, d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(f) {
          st.explodeFactor = Math.max(0, Math.min(1, f));
          for (const g of modules) g.position.set((g.userData.explodeX || 0) * st.explodeFactor, (g.userData.explodeY || 0) * st.explodeFactor, (g.userData.explodeZ || 0) * st.explodeFactor);
        },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}

/** Folding Quadcopter Drones (DJI Air 3S, DJI Mini 4 Pro). */
export function defineDroneDevice(spec) {
  const {
    id, name, maker, year, tagline, realDims = { W: 326, H: 259, D: 106 },
    scale = 0.44, specs = [], finishes, defaultFinish = Object.keys(finishes)[0],
    soc = 'O4 Flight SoC', batteryWh = '62.4 Wh', hasDualCamera = false, accent = '#ff6a2b',
  } = spec;

  const dims = { W: realDims.W * scale, H: realDims.H * scale, D: Math.max(realDims.D * scale, 36), R: 10 };
  const partOrder = ['back_glass', 'motors', 'propellers', 'gimbal', 'sensors', 'frame', 'cooling', 'logic_board', 'battery'];
  const parts = {
    back_glass: { name: 'Top Aerodynamic Fuselage Shell', side: 'front', viewDir: [0.3, 0.4, 0.85], text: 'Injection-molded lightweight airframe top cover with intake louvers.' },
    motors: { name: 'Brushless Outrunner Stator Motors (×4)', side: 'edge', viewDir: [0.65, 0.45, 0.6], text: 'Four copper-wound high-KV brushless motors mounted at carbon arm tips.' },
    propellers: { name: 'Low-Noise Quick-Release Propellers (×4)', side: 'front', viewDir: [0.25, 0.65, 0.72], text: 'Aerodynamic dual-blade balanced props with color-coded quick-lock hubs.' },
    gimbal: { name: hasDualCamera ? '3-Axis Gimbal + Dual 1"/Tele Cameras' : '3-Axis Stabilized 1/1.3" 4K Gimbal Camera', side: 'front', viewDir: [0.1, -0.35, 0.92], text: '3-axis brushless gimbal suspending sapphire coated camera optics.' },
    sensors: { name: 'Omnidirectional Fisheye Obstacle & LiDAR Array', side: 'edge', viewDir: [0.4, 0.25, 0.88], text: 'Wide-FOV binocular vision + infrared ToF/LiDAR sensors for APAS avoidance.' },
    frame: { name: 'Carbon/Composite Central Body & Folding Arms', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Articulated folding quadcopter airframe with lower chassis spine.' },
    cooling: { name: 'Aluminum Heatsink Core & Intake Fan', side: 'internal', viewDir: [0.1, 0.35, -0.9], text: 'Active central fan drawing air across ESC & video transmission chips.' },
    logic_board: { name: `Flight Controller + 4-in-1 ESC + ${soc}`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: 'IMU gyro stack, GPS/O4 video downlink, and MOSFET motor ESC board.' },
    battery: { name: `Intelligent Flight Battery (${batteryWh})`, side: 'back', viewDir: [-0.25, -0.1, -0.95], text: `Slide-in smart Li-ion flight pack (${batteryWh}) with charge LED bar.` },
  };

  return {
    id, name, maker, year, projected: false, category: 'Drones',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${id.toUpperCase()}`, soc, socSub: 'O4 + IMU + ESC', nand: 'INTERNAL eMMC', ram: 'LPDDR4', modem: 'OcuSync 4', batteryMah: batteryWh, batteryWh, batteryV: '14.6V' },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame'),
    fixedBase: ['frame'],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D } = dims;
      const group = new THREE.Group();
      group.name = id;
      const modules = [];
      const addMod = (pid, ez, fn) => { const b = new Builder(); fn(b); const m = b.build(pid, { partId: pid }); m.userData.explodeZ = ez; modules.push(m); };

      const armPts = [[-W * 0.45, H * 0.38], [W * 0.45, H * 0.38], [-W * 0.42, -H * 0.38], [W * 0.42, -H * 0.38]];
      addMod('frame', 0, (b) => {
        const bodyOut = rrShape(36, H * 0.72, 8);
        bodyOut.holes.push(rrShape(29, H * 0.64, 5));
        b.extrudeZ(bodyOut, 20, M.titanium, 0, 0, -10, { bevel: 0.6 });
        for (const [ax, ay] of armPts) {
          const ang = (Math.atan2(ay, ax) * 180) / Math.PI;
          const dist = Math.hypot(ax, ay);
          const armLen = Math.max(10, dist - 28);
          const t = (19 + armLen / 2) / dist;
          b.rbox(armLen, 7.0, 5.5, 2.2, M.titanium, ax * t, ay * t, 1.0, ang);
        }
      });
      addMod('back_glass', 24, (b) => b.rbox(34, H * 0.68, 5.5, 8, M.backGlass, 0, 2, 13));
      addMod('motors', 8, (b) => {
        for (const [ax, ay] of armPts) {
          b.cyl(7.0, 5.5, M.steelDark, ax, ay, 6.2);
          b.cyl(5.6, 5.8, M.copper, ax, ay, 6.3);
        }
      });
      addMod('propellers', 22, (b) => {
        armPts.forEach(([ax, ay], idx) => {
          b.cyl(3.2, 2.4, M.ringMetal, ax, ay, 10.8);
          b.rbox(36, 4.2, 0.7, 1.8, M.darkHousing, ax, ay, 11.4, 25 + idx * 35);
          b.rbox(36, 1.2, 0.8, 0.4, M.accent, ax, ay, 11.4, 25 + idx * 35);
        });
      });
      addMod('gimbal', 20, (b) => {
        b.rbox(16, 14, 14, 4.0, M.darkHousing, 0, H * 0.45, 0);
        addProCameraLens(b, M, 0, H * 0.45 + 2, 7.5, 5.2, 2.0, { flipZ: false });
        if (hasDualCamera) addProCameraLens(b, M, 0, H * 0.45 - 4.5, 7.5, 3.8, 1.8, { prism: true, flipZ: false });
      });
      addMod('sensors', 14, (b) => {
        for (const sx of [-12.5, 12.5]) b.cyl(3.2, 3.0, M.lensGlass, sx, H * 0.40, 8);
      });
      addMod('cooling', -15, (b) => {
        b.rbox(24, 34, 3.5, 2, M.steelDark, 0, -2, -5.5);
        b.cyl(9, 3.8, M.darkHousing, 0, 8, -5.5);
      });
      addMod('logic_board', -10, (b) => addPcbDetailLayer(b, M, 0, -2, 2.2, 25, H * 0.50, 2.0, { boardCode: `${id.toUpperCase()}`, soc, socSub: 'FLIGHT + ESC', nand: 'FLASH', ram: 'LPDDR4', modem: 'O4 SDR', maker }));
      addMod('battery', -22, (b) => addBatteryModule(b, M, 0, -6, -13, 26, H * 0.46, 8, { mah: batteryWh, wh: batteryWh, volts: '14.6V', modelCode: `${id}-IFB`, maker }));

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

/** Spatial Computing XR Headsets (Apple Vision Pro, Meta Quest 3). */
export function defineXrDevice(spec) {
  const { id, name, maker, year, tagline, specs = [], finishes, defaultFinish = Object.keys(finishes)[0], soc = 'M2 + R1', batteryWh = '35.9 Wh', accent = '#38bdf8' } = spec;
  const dims = { W: 152, H: 84, D: 64, R: 22 };
  const partOrder = ['display', 'frame', 'optics', 'sensors', 'cooling', 'logic_board', 'strap', 'battery'];
  const parts = {
    display: { name: 'Laminated Curved Front Visor & Shield', side: 'front', viewDir: [0.3, 0.15, 0.92], text: 'Curved outer optical visor shielding front cameras & EyeSight/Depth array.' },
    frame: { name: 'Sculpted Aluminum / Composite Chassis Frame', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Precision-molded main spatial headset body & light seal mount.' },
    optics: { name: 'Dual Micro-Display + Pancake Lens Stacks (×2)', side: 'internal', viewDir: [0.2, 0.1, -0.95], text: 'Motorized IPD optical tubes carrying custom 4K micro-OLED/LCD + folded pancake glass.' },
    sensors: { name: 'Multi-Camera Passthrough, Depth & Eye-Tracking Array', side: 'internal', viewDir: [0.4, 0.2, 0.88], text: '6-DoF tracking, RGB passthrough, IR eye-tracking LEDs & depth LiDAR.' },
    cooling: { name: 'Dual Whisper-Quiet Radial Fans', side: 'internal', viewDir: [0.1, 0.5, -0.8], text: 'Twin radial blowers circulating cool air across bottom & top intake channels.' },
    logic_board: { name: `Spatial Compute Logic Board (${soc})`, side: 'internal', viewDir: [0.25, 0.1, -0.95], text: `Multi-board compute & sensor fusion architecture (${soc}).` },
    strap: { name: 'Knit Acoustic Strap / Audio Pods', side: 'back', viewDir: [-0.6, 0.3, -0.7], text: 'Breathable woven strap with dual spatial audio pods along the temples.' },
    battery: { name: `Power Pack (${batteryWh})`, side: 'back', viewDir: [-0.4, -0.4, -0.8], text: `Anodized/integrated Li-ion battery system (${batteryWh}).` },
  };
  return {
    id, name, maker, year, projected: false, category: 'XR',
    tagline: tagline || `${maker} (${year}) · ${soc}`,
    dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: `${id.toUpperCase()}`, soc, socSub: 'SPATIAL DSP', nand: '256 GB', ram: 'LPDDR5', modem: 'Wi-Fi 6E', batteryMah: batteryWh, batteryWh, batteryV: '7.4V' },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame'),
    fixedBase: ['frame'],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || finishes[defaultFinish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const group = new THREE.Group(); group.name = id; const modules = [];
      const addMod = (pid, ez, fn, ex = 0, ey = 0) => {
        const b = new Builder(); fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeX = ex; m.userData.explodeY = ey; m.userData.explodeZ = ez;
        modules.push(m);
      };

      addMod('display', 26, (b) => {
        b.rbox(W - 4, H - 6, 4.5, R, M.frontGlass, 0, 0, D * 0.36);
        const stex = makeScreenTexture(`xr|${id}`, { accent: fObj.accent || accent, brand: maker, model: 'SPATIAL OS', year });
        b.planeZ(W - 18, H - 20, new THREE.MeshStandardMaterial({ map: stex, transparent: true, opacity: 0.72 }), 0, 0, D * 0.36 + 2.4);
      });
      addMod('frame', 0, (b) => {
        const out = rrShape(W, H, R); out.holes.push(rrShape(W - 12, H - 14, R - 4));
        b.extrudeZ(out, D * 0.55, M.titanium, 0, 0, -D * 0.2, { bevel: 1.5, seg: 20 });
      });
      addMod('optics', -16, (b) => {
        for (const sx of [-1, 1]) {
          b.cyl(16, 12, M.darkHousing, sx * 24, -2, -D * 0.14);
          b.lensDome(13, 2.2, M.lensGlass, sx * 24, -2, -D * 0.14 - 6.2, { back: true });
        }
      });
      addMod('sensors', 14, (b) => {
        for (const sx of [-1, 1]) {
          addProCameraLens(b, M, sx * 36, 4, D * 0.25, 5.2, 2.0, { flipZ: false });
          addProCameraLens(b, M, sx * 16, -12, D * 0.25, 4.0, 1.8, { flipZ: false });
        }
      });
      addMod('cooling', 10, (b) => { for (const sx of [-1, 1]) b.cyl(10, 5, M.steelDark, sx * 38, 12, 4); });
      addMod('logic_board', 4, (b) => addPcbDetailLayer(b, M, 0, 8, 2, 48, 22, 2.0, { boardCode: `${id.toUpperCase()}`, soc, socSub: 'XR SILICON', nand: 'UFS/NVME', ram: '8-16GB', modem: 'Wi-Fi 6E', maker }));
      addMod('strap', -24, (b) => {
        b.rbox(W + 6, 16, 14, 4, M.foamPad, 0, 0, -D * 0.65);
        for (const sx of [-1, 1]) b.rbox(8, 16, 20, 4, M.titanium, sx * (W / 2 - 1), 0, -D * 0.42);
      });
      addMod('battery', -32, (b) => addBatteryModule(b, M, 0, -H * 0.24, -D * 0.88, 52, 26, 8, { mah: batteryWh, wh: batteryWh, volts: '7.4V', modelCode: `${id}-PWR`, maker }));

      const partsMap = {};
      for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
      const st = { explodeFactor: 0 };
      return {
        group, parts: partsMap, coverIds: ['display'], w: dims.W, h: dims.H, d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(f) {
          st.explodeFactor = Math.max(0, Math.min(1, f));
          for (const g of modules) g.position.set((g.userData.explodeX || 0) * st.explodeFactor, (g.userData.explodeY || 0) * st.explodeFactor, (g.userData.explodeZ || 0) * st.explodeFactor);
        },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}

/** Smart Home (Echo Dot 5th Gen), Appliance (Dyson V15 Detect), and 3D Printer (Bambu Lab X1 Carbon). */
export function defineSpecialHardwareDevice(spec) {
  const { id, name, maker, year, tagline, form = 'echo', specs = [], finishes, defaultFinish = Object.keys(finishes)[0] } = spec;

  if (form === 'echo') {
    const dims = { W: 100, H: 89, D: 100, R: 45 };
    const partOrder = ['top_shell', 'speaker', 'logic_board', 'led_ring', 'frame', 'usbc'];
    const parts = {
      top_shell: { name: 'Acoustic Knit Fabric Upper Hemisphere', side: 'front', viewDir: [0.3, 0.4, 0.85], text: 'Seamless acoustically transparent fabric dome over 4-mic & tap accelerometer PCB.' },
      speaker: { name: '1.73" Front-Firing Full-Range Driver', side: 'internal', viewDir: [0.2, 0.2, 0.92], text: 'High-excursion neodymium speaker cone with ported acoustic baffle.' },
      logic_board: { name: 'AZ2 Neural Edge Processor PCB & Temp Sensor', side: 'internal', viewDir: [0.25, 0.1, -0.95], text: 'Main PCB carrying MediaTek MT8512 / AZ2 chip, Wi-Fi 5 & ambient temperature sensor.' },
      led_ring: { name: 'Bottom Alexa RGB LED Light Guide Ring', side: 'back', viewDir: [0.2, -0.6, 0.78], text: 'Diffused polycarbonate bottom halo illuminated by 12 RGB LEDs.' },
      frame: { name: 'Lower Recycled Polymer Acoustic Base', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Weighted rubber-foot lower shell & DC power jack.' },
      usbc: { name: '15W Barrel Power Input Daughterboard', side: 'back', viewDir: [0.15, -0.8, -0.45], text: 'Rear power connector & voltage regulator board.' },
    };
    return {
      id, name, maker, year, projected: false, category: 'Smart home', tagline, dims, specs, finishes, defaultFinish,
      subMeta: { boardCode: 'ECHO-DOT-5', soc: 'AZ2 NEURAL', socSub: 'MT8512', nand: 'FLASH', ram: 'LPDDR4', modem: 'Wi-Fi / Matter', batteryMah: '15W DC', batteryWh: 'AC Adapter', batteryV: '12V' },
      dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
      assemblyOrder: partOrder.filter((x) => x !== 'frame'),
      fixedBase: ['frame'],
      partOrder, parts,
      build({ finish = defaultFinish } = {}) {
        const fObj = finishes[finish] || Object.values(finishes)[0];
        const M = createMaterialSet(fObj);
        const group = new THREE.Group(); group.name = id; const modules = [];
        const addMod = (pid, ez, fn, ex = 0, ey = 0) => {
          const b = new Builder(); fn(b);
          const m = b.build(pid, { partId: pid });
          m.userData.explodeX = ex; m.userData.explodeY = ey; m.userData.explodeZ = ez;
          modules.push(m);
        };
        addMod('top_shell', 0, (b) => {
          const dome = new THREE.SphereGeometry(46, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.32);
          b.geo(dome, M.backGlass, 0, 8, 0);
        }, 0, 24);
        addMod('speaker', 12, (b) => { b.cyl(19, 14, M.darkHousing, 0, 12, 0, { seg: 32 }); b.cyl(15, 15, M.copper, 0, 12, 0); }, 0, 10);
        addMod('logic_board', -10, (b) => addPcbDetailLayer(b, M, 0, -20, 0, 44, 14, 2.0, { boardCode: 'ECHO-DOT-G5', soc: 'AMAZON AZ2', socSub: 'NPU + BLE', nand: 'eMMC', ram: 'DDR4', modem: 'Matter', maker }));
        addMod('led_ring', 0, (b) => b.cyl(36, 4.0, M.ledEmissive, 0, -35, 0, { axis: 'y', seg: 36 }), 0, -14);
        addMod('frame', 0, (b) => {
          const ring = rrShape(88, 88, 42);
          ring.holes.push(rrShape(68, 68, 32));
          const g = new THREE.ExtrudeGeometry(ring, { depth: 22, bevelEnabled: false, curveSegments: 32 });
          g.rotateX(Math.PI / 2);
          b.geo(g, M.mattePlastic, 0, -10, 0);
        });
        addMod('usbc', -18, (b) => b.rbox(14, 10, 10, 2, M.steel, 0, -22, -49));
        const partsMap = {}; for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
        const st = { explodeFactor: 0 };
        return {
          group, parts: partsMap, coverIds: ['top_shell'], w: dims.W, h: dims.H, d: dims.D,
          get explodeFactor() { return st.explodeFactor; },
          setExplode(f) {
            st.explodeFactor = Math.max(0, Math.min(1, f));
            for (const g of modules) g.position.set((g.userData.explodeX || 0) * st.explodeFactor, (g.userData.explodeY || 0) * st.explodeFactor, (g.userData.explodeZ || 0) * st.explodeFactor);
          },
          dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
        };
      },
    };
  }

  if (form === 'dyson') {
    const dims = { W: 112, H: 156, D: 66, R: 12 };
    const partOrder = ['dust_bin', 'cyclones', 'hepa_filter', 'motor_core', 'logic_board', 'frame', 'battery', 'cleaner_head'];
    const parts = {
      dust_bin: { name: 'Clear 0.77L Polycarbonate Dust Bin', side: 'front', viewDir: [0.4, 0.2, 0.9], text: 'Transparent high-impact bin with red silicone wiper seal.' },
      cyclones: { name: '14 Root Cyclone Radial Assembly', side: 'edge', viewDir: [0.5, 0.3, 0.8], text: '14 concentric purple vortex cones separating fine 0.3 micron dust.' },
      hepa_filter: { name: 'Rear Washable HEPA Post-Motor Filter', side: 'back', viewDir: [-0.4, 0.3, -0.85], text: 'Pleated PTFE & electrostatic filter capturing 99.99% particles.' },
      motor_core: { name: 'Hyperdymium 125,000 RPM Digital Motor', side: 'internal', viewDir: [0.2, 0.3, -0.9], text: 'Compact ceramic-shaft radial impeller spinning at 125k rpm.' },
      logic_board: { name: 'Piezo Acoustic Sensor & LCD Controller PCB', side: 'internal', viewDir: [0.2, 0.1, -0.92], text: 'Counts dust particles via acoustic piezo & drives color rear LCD.' },
      frame: { name: 'Ergonomic Pistol Grip & Wand Chassis', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Primary structural manifold housing trigger switch & aluminum wand.' },
      battery: { name: 'Click-In 7-Cell 25.2V Lithium Battery Pack', side: 'internal', viewDir: [-0.3, -0.5, -0.8], text: 'Modular 91 Wh high-discharge battery pack beneath the handle.' },
      cleaner_head: { name: 'Fluffy Optic Green-Laser Cleaner Head', side: 'front', viewDir: [0.2, -0.7, 0.65], text: 'Angled 520nm green laser projector illuminating microscopic floor dust.' },
    };
    return {
      id, name, maker, year, projected: false, category: 'Appliances', tagline, dims, specs, finishes, defaultFinish,
      subMeta: { boardCode: 'DYSON-V15', soc: 'MOTOR MCU', socSub: '125K RPM FOC', nand: 'PIEZO DSP', ram: 'LCD CTRL', modem: 'IR / HALL', batteryMah: '3,600 mAh', batteryWh: '91 Wh', batteryV: '25.2V' },
      dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
      assemblyOrder: partOrder.filter((x) => x !== 'frame'),
      fixedBase: ['frame'],
      partOrder, parts,
      build({ finish = defaultFinish } = {}) {
        const fObj = finishes[finish] || Object.values(finishes)[0];
        const M = createMaterialSet(fObj);
        const group = new THREE.Group(); group.name = id; const modules = [];
        const addMod = (pid, ez, fn, ex = 0, ey = 0) => {
          const b = new Builder(); fn(b);
          const m = b.build(pid, { partId: pid });
          m.userData.explodeX = ex; m.userData.explodeY = ey; m.userData.explodeZ = ez;
          modules.push(m);
        };
        addMod('frame', 0, (b) => {
          b.rbox(22, 42, 20, 4, M.titanium, 0, -14, -2);
          b.cyl(7, 42, M.titanium, 0, 28, 68, { axis: 'z' });
        });
        addMod('dust_bin', 0, (b) => b.cyl(22, 26, M.clearGlass, 0, 28, 32, { axis: 'z', seg: 32 }), 44, 0);
        addMod('cyclones', 14, (b) => {
          b.cyl(18, 18, M.accent, 0, 28, 7, { axis: 'z', seg: 28 });
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            b.cyl(3.2, 16, M.ringMetal, Math.cos(a) * 14, 28 + Math.sin(a) * 14, 7);
          }
        });
        addMod('motor_core', -8, (b) => { b.cyl(14, 14, M.steel, 0, 28, -10); b.cyl(9, 15, M.copper, 0, 28, -10); });
        addMod('logic_board', -16, (b) => addPcbDetailLayer(b, M, 0, 28, -21, 24, 24, 2.0, { boardCode: 'V15-PIEZO', soc: 'FOC MCU', socSub: '125K RPM', nand: 'PIEZO', ram: 'LCD', modem: 'SENSE', maker }));
        addMod('hepa_filter', -26, (b) => b.cyl(19, 12, M.ribbonBlue, 0, 28, -32, { axis: 'z', seg: 28 }));
        addMod('battery', 0, (b) => addBatteryModule(b, M, 0, -48, -2, 24, 24, 20, { mah: '3,600 mAh', wh: '91 Wh', volts: '25.2V', modelCode: 'DYSON-CLICK', maker }), 0, -16);
        addMod('cleaner_head', 26, (b) => {
          b.rbox(68, 18, 32, 4, M.darkHousing, 0, -56, 42);
          b.cyl(6.5, 60, M.accent, 0, -58, 42, { axis: 'x' });
          b.rbox(8, 5, 5, 1, new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.5 }), 30, -56, 56);
        }, 0, -14);
        const partsMap = {}; for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
        const st = { explodeFactor: 0 };
        return {
          group, parts: partsMap, coverIds: ['dust_bin'], w: dims.W, h: dims.H, d: dims.D,
          get explodeFactor() { return st.explodeFactor; },
          setExplode(f) {
            st.explodeFactor = Math.max(0, Math.min(1, f));
            for (const g of modules) g.position.set((g.userData.explodeX || 0) * st.explodeFactor, (g.userData.explodeY || 0) * st.explodeFactor, (g.userData.explodeZ || 0) * st.explodeFactor);
          },
          dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
        };
      },
    };
  }

  // Bambu Lab X1 Carbon CoreXY 3D Printer
  const dims = { W: 146, H: 168, D: 146, R: 4.5 };
  const partOrder = ['glass_door', 'top_glass', 'toolhead', 'gantry', 'build_plate', 'frame', 'logic_board', 'psu'];
  const parts = {
    glass_door: { name: 'Tinted Tempered Front Glass Door', side: 'front', viewDir: [0.35, 0.15, 0.92], text: 'Hinged smoked safety glass chamber door with magnetic latch.' },
    top_glass: { name: 'Removable Top Glass Lid', side: 'front', viewDir: [0.2, 0.65, 0.72], text: 'Upper transparent glass enclosure lid supporting AMS PTFE feed.' },
    toolhead: { name: 'All-Metal Hotend, Direct Extruder & Micro-LiDAR', side: 'internal', viewDir: [0.3, 0.25, 0.9], text: 'Hardened steel 300°C hotend, dual-gear extruder, cooling fan & 7μm LiDAR.' },
    gantry: { name: 'CoreXY Carbon Fiber X-Rods & Stepper Motion', side: 'internal', viewDir: [0.2, 0.45, 0.85], text: 'Lightweight carbon-fiber X-axis gantry rails reducing ringing at 20,000 mm/s².' },
    build_plate: { name: 'Textured PEI Spring Steel Bed & Heated Aluminum Slab', side: 'internal', viewDir: [0.2, -0.3, 0.9], text: '110°C AC heated print bed with triple Z-leadscrew bed leveling.' },
    frame: { name: 'Brushed Anodized Aluminum & Steel CoreXY Frame', side: 'edge', viewDir: [0.75, 0.25, 0.62], text: 'Welded steel internal skeleton wrapped in brushed space-gray panels (389×389×457 mm).' },
    logic_board: { name: 'Quad-Core AP Board & TMC2209 Stepper MC Board', side: 'back', viewDir: [-0.35, 0.1, -0.92], text: 'Linux NPU mainboard for Spaghetti detection & Klipper-class motion planner.' },
    psu: { name: 'Internal 24V / AC Heated-Bed Power Module', side: 'back', viewDir: [0.25, -0.5, -0.82], text: 'Shielded high-wattage switching PSU driving chamber & 110°C bed heater.' },
  };
  return {
    id, name, maker, year, projected: false, category: '3D printing', tagline, dims, specs, finishes, defaultFinish,
    subMeta: { boardCode: 'BAMBU-X1C', soc: 'QUAD ARM + NPU', socSub: '2 TOPS AI', nand: 'eMMC 8GB', ram: '2 GB DDR', modem: 'Wi-Fi', batteryMah: 'AC 1000W MAX', batteryWh: '24V + AC', batteryV: '110-240V' },
    dismantleOrder: partOrder.slice().reverse().filter((x) => x !== 'frame'),
    assemblyOrder: partOrder.filter((x) => x !== 'frame'),
    fixedBase: ['frame'],
    partOrder, parts,
    build({ finish = defaultFinish } = {}) {
      const fObj = finishes[finish] || Object.values(finishes)[0];
      const M = createMaterialSet(fObj);
      const { W, H, D, R } = dims;
      const group = new THREE.Group(); group.name = id; const modules = [];
      const addMod = (pid, ez, fn, ex = 0, ey = 0) => {
        const b = new Builder(); fn(b);
        const m = b.build(pid, { partId: pid });
        m.userData.explodeX = ex; m.userData.explodeY = ey; m.userData.explodeZ = ez;
        modules.push(m);
      };

      addMod('frame', 0, (b) => {
        const out = rrShape(W, H, R); out.holes.push(rrShape(W - 14, H - 16, 2));
        b.extrudeZ(out, D - 6, M.titanium, 0, 0, -(D - 6) / 2, { bevel: 0.4 });
        b.rbox(W - 2, H - 2, 3.0, 2, M.backGlass, 0, 0, -D / 2 + 1.5);
        b.rbox(48, 8, 3.5, 2.0, M.frontGlass, -W * 0.2, H / 2 - 4, D / 2 - 1.5);
      });
      addMod('glass_door', 28, (b) => b.rbox(W - 16, H - 20, 2.2, 2, M.clearGlass, 0, -2, D / 2 + 0.5));
      addMod('top_glass', 0, (b) => b.rbox(W - 14, 2.4, D - 14, 2, M.clearGlass, 0, H / 2 + 2.2, 0), 0, 22);
      addMod('gantry', 14, (b) => {
        for (const dy of [-4, 4]) b.cyl(2.0, W - 24, M.carbonMat, 0, H * 0.30 + dy, 0, { axis: 'x' });
        for (const sx of [-1, 1]) b.cyl(2.0, D - 24, M.steel, sx * (W * 0.4), H * 0.30, 0, { axis: 'z' });
      });
      addMod('toolhead', 20, (b) => {
        b.rbox(22, 24, 20, 3, M.darkHousing, 8, H * 0.14, 6);
        b.cyl(2.0, 9, M.brass, 8, H * 0.03, 6, { axis: 'y', rTop: 0.5 });
        b.cyl(3.0, 14, M.lidar, 2, H * 0.10, 14);
      });
      addMod('build_plate', 8, (b) => {
        b.rbox(W - 28, 3.5, D - 36, 2, M.gold, 0, -18, 0);
        b.rbox(W - 32, 6.0, D - 40, 2, M.aluminumSub, 0, -22, 0);
      });
      addMod('logic_board', -18, (b) => addPcbDetailLayer(b, M, -24, 14, -D / 2 - 2.6, 44, 52, 2.2, { boardCode: 'BAMBU-AP-MC', soc: 'RV1126 AI', socSub: 'COREXY MCU', nand: 'eMMC', ram: 'DDR', modem: 'Wi-Fi', maker }));
      addMod('psu', -24, (b) => b.rbox(44, 68, 12, 2, M.steelDark, 24, -18, -D / 2 - 6.5));

      const partsMap = {}; for (const g of modules) { group.add(g); const pid = g.userData.partId; if (pid && parts[pid]) partsMap[pid] = { ...parts[pid], id: pid, objects: [g] }; }
      const st = { explodeFactor: 0 };
      return {
        group, parts: partsMap, coverIds: ['glass_door', 'top_glass'], w: dims.W, h: dims.H, d: dims.D,
        get explodeFactor() { return st.explodeFactor; },
        setExplode(f) {
          st.explodeFactor = Math.max(0, Math.min(1, f));
          for (const g of modules) g.position.set((g.userData.explodeX || 0) * st.explodeFactor, (g.userData.explodeY || 0) * st.explodeFactor, (g.userData.explodeZ || 0) * st.explodeFactor);
        },
        dispose() { group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); },
      };
    },
  };
}
