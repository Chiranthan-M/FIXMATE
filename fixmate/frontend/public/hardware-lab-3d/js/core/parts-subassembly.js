import * as THREE from 'three';
import { Builder, rrShape, stadiumShape } from './builder.js';
import { canvasTex } from './materials.js';

/**
 * Helper to create a single placeable sub-component mesh group in local XZ-flat board coords
 * (y = height above substrate, x/z = footprint center on the sub-assembly bench).
 */
function subMesh(id, label, desc, tool, pos, buildFn) {
  const B = new Builder();
  buildFn(B);
  const obj = B.build(`sub-${id}`);
  // Authoring uses Builder (XY plane +Z up), so rotate -90 deg around X so local +Z becomes world +Y (flat on bench)
  obj.rotation.x = -Math.PI / 2;
  return { id, label, desc, tool, homeLocal: pos, obj };
}

function drawAppleMark(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.bezierCurveTo(10, -24, 24, -18, 25, -4);
  ctx.bezierCurveTo(17, 1, 17, 13, 27, 18);
  ctx.bezierCurveTo(23, 28, 16, 35, 10, 35);
  ctx.bezierCurveTo(6, 35, 4, 32, 0, 32);
  ctx.bezierCurveTo(-4, 32, -6, 35, -10, 35);
  ctx.bezierCurveTo(-17, 35, -26, 22, -26, 3);
  ctx.bezierCurveTo(-26, -13, -15, -22, -5, -21);
  ctx.bezierCurveTo(-1, -21, -2, -18, 0, -18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-1, -22);
  ctx.bezierCurveTo(-2, -31, 6, -38, 13, -38);
  ctx.bezierCurveTo(14, -29, 7, -22, -1, -22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSubQr(ctx, x0, y0, size, col, seed = 29) {
  const n = 8;
  const cell = size / n;
  let s = seed | 0;
  const rnd = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  ctx.fillStyle = col;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (r === 0 || c === 0 || rnd() > 0.45) {
        ctx.fillRect(x0 + c * cell, y0 + r * cell, cell * 0.86, cell * 0.86);
      }
    }
  }
}

function icCanvas(key, title, sub, sub2 = '') {
  return canvasTex(key, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#14161a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(216, 204, 184, 0.3)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#d4d6dc';
    ctx.beginPath();
    ctx.arc(24, 24, 5, 0, Math.PI * 2);
    ctx.fill();
    drawSubQr(ctx, w - 54, 18, 34, 'rgba(215,218,224,0.68)', title.length * 41);
    ctx.fillStyle = '#d0d2d8';
    ctx.textAlign = 'center';
    ctx.font = '700 28px -apple-system, sans-serif';
    ctx.fillText(title, w / 2, h * 0.48);
    ctx.font = '600 17px monospace';
    ctx.fillStyle = '#9aa0a8';
    ctx.fillText(sub, w / 2, h * 0.68);
    if (sub2) ctx.fillText(sub2, w / 2, h * 0.83);
  });
}

function buildPcbBase(w, h, thickness, title, M) {
  const B = new Builder();
  const tex = canvasTex(`sub-pcb|${title}|${w}|${h}`, 1024, 1024, (ctx, cw, ch) => {
    ctx.fillStyle = '#0c1419';
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#1a3642';
    ctx.lineWidth = 3.5;
    for (let i = 44; i < cw - 44; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 36);
      ctx.lineTo(i, ch - 36);
      ctx.stroke();
    }
    ctx.fillStyle = '#264e5c';
    for (let y = 72; y < ch - 72; y += 38) {
      for (let x = 68; x < cw - 68; x += 42) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#d8b45c';
    for (let y = 48; y < ch - 48; y += 36) {
      ctx.fillRect(22, y, 16, 16);
      ctx.fillRect(cw - 38, y, 16, 16);
    }
    ctx.fillStyle = 'rgba(235, 240, 245, 0.72)';
    ctx.font = '700 32px monospace';
    ctx.fillText(title, 62, 68);
    drawSubQr(ctx, cw - 150, 36, 92, 'rgba(230,234,240,0.68)', title.length * 19);
  });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.25 });
  B.rbox(w, h, thickness, 1.8, M.pcb, 0, 0, -thickness / 2);
  B.planeZ(w - 1.2, h - 1.2, mat, 0, 0, 0.04);
  const g = B.build('sub-base');
  g.rotation.x = -Math.PI / 2;
  return { group: g, w, h, t: thickness };
}

function buildChassisBase(w, h, thickness, mat, M) {
  const B = new Builder();
  B.rbox(w, h, thickness, 3.0, mat, 0, 0, -thickness / 2);
  B.rbox(w - 4, h - 4, 0.3, 2.0, M.graphite, 0, 0, 0.02);
  const g = B.build('sub-base');
  g.rotation.x = -Math.PI / 2;
  return { group: g, w, h, t: thickness };
}

/**
 * Return a full component-level fix/assembly kit for any module of any device:
 *   { title, subtitle, toolName, base: { group, w, h, t }, steps: [ { id, label, desc, tool, homeLocal, obj } ] }
 */
export function buildSubAssemblyKit(partId, M, deviceDef = null, partInfo = null) {
  if (deviceDef?.subassemblies?.[partId]) {
    return deviceDef.subassemblies[partId](M, { subMesh, icCanvas, buildPcbBase, buildChassisBase, canvasTex, rrShape, stadiumShape });
  }
  const meta = deviceDef?.subMeta || {};
  const isCustomDevice = !!(deviceDef && deviceDef.id !== 'apple-iphone-16-pro-max');

  switch (partId) {
    case 'logic_board': {
      const boardCode = meta.boardCode || (isCustomDevice ? `${(deviceDef.maker || 'HW').toUpperCase()} MAIN PCB` : 'LOGIC BOARD · 820-03188-A');
      const socName = meta.soc || (isCustomDevice ? 'MAIN SOC' : 'A18 PRO');
      const socSub = meta.socSub || (isCustomDevice ? 'MULTI-CORE CPU' : '3NM · APL1V07');
      const nandName = meta.nand || (isCustomDevice ? 'UFS / NVME' : 'KIOXIA NAND');
      const ramSub = meta.ram || (isCustomDevice ? 'LPDDR5X DRAM' : 'LPDDR5X 8GB');
      const modemName = meta.modem || (isCustomDevice ? '5G RF MODEM' : 'SDX71M-000');
      const base = buildPcbBase(48, 88, 2.2, boardCode, M);
      const steps = [
        subMesh('interposer', isCustomDevice ? 'EMI Shielding Frame & Stiffener' : 'Sandwich Interposer Frame', 'Perimeter solder frame bonding EMI shield & stacked RF circuitry.', 'solder', [0, 0.5, 0], (B) => {
          const out = rrShape(45, 84, 2.5);
          out.holes.push(rrShape(39, 78, 1.5));
          B.extrudeZ(out, 1.1, M.pcb, 0, 0, 0, { bevel: 0.1 });
        }),
        subMesh('pmic', 'Main Power Management IC (PMIC)', 'Multi-rail power regulator supplying core processor & memory voltages.', 'solder', [-12, 0.2, -30], (B) => {
          B.rbox(10, 10, 1.2, 0.3, M.epoxy, 0, 0, 0.6);
          B.planeZ(9, 9, new THREE.MeshStandardMaterial({ map: icCanvas(`sub-pmic|${boardCode}`, 'PMIC', 'PWR REG IC', 'BUCK CTRL') }), 0, 0, 1.24);
        }),
        subMesh('inductors', 'Power Inductor Array (×6)', 'High-current ferrite buck inductors filtering Vcore power rails.', 'solder', [11, 0.2, -26], (B) => {
          for (let i = 0; i < 6; i++) {
            const oy = (i - 2.5) * 4.0;
            B.rbox(4.6, 2.8, 1.4, 0.25, M.graphite, 0, oy, 0.7);
            B.box(1.0, 2.9, 1.45, M.copper, -2.0, oy, 0.7);
            B.box(1.0, 2.9, 1.45, M.copper, 2.0, oy, 0.7);
          }
        }),
        subMesh('fpc_bank', 'Mezzanine FPC Connectors (×4)', 'Gold-plated board-to-board connectors for display, battery, and cameras.', 'solder', [0, 0.2, 36], (B) => {
          for (let i = 0; i < 4; i++) {
            const ox = (i - 1.5) * 9.5;
            B.rbox(7.4, 3.2, 1.1, 0.2, M.darkHousing, ox, 0, 0.55);
            B.box(6.4, 2.2, 1.18, M.gold, ox, 0, 0.55);
          }
        }),
        subMesh('modem', `${modemName} Baseband / RFIC`, 'Sub-6 & cellular RF front-end module and transceiver.', 'solder', [0, 0.2, 23], (B) => {
          B.rbox(18, 13, 1.4, 0.4, M.epoxy, 0, 0, 0.7);
          B.planeZ(17, 12, new THREE.MeshStandardMaterial({ map: icCanvas(`sub-sdx|${modemName}`, modemName.slice(0, 11), 'RF TRANSCEIVER', '5G / LTE FEM') }), 0, 0, 1.44);
        }),
        subMesh('rf_shield', 'RF EMI Shield Can', 'Stamped stainless shield protecting RF circuitry.', 'solder', [0, 1.8, 23], (B) => {
          B.rbox(22, 17, 0.8, 0.4, M.steel, 0, 0, 0.4);
        }),
        subMesh('wifi_uwb', 'Wi-Fi / Bluetooth Combo IC', 'Dual-band wireless connectivity & NFC/BT controller IC.', 'solder', [10, 0.2, -5], (B) => {
          B.rbox(11, 9, 1.2, 0.3, M.steelDark, 0, 0, 0.6);
          B.planeZ(10, 8, new THREE.MeshStandardMaterial({ map: icCanvas(`sub-wifi|${socName}`, meta.wifi || 'WIFI · BT', 'RF COMBO', 'WIRELESS IC') }), 0, 0, 1.24);
        }),
        subMesh('nand', `${nandName} + ${ramSub}`, 'High-speed flash storage and low-power DRAM package.', 'solder', [-9, 0.2, 8], (B) => {
          B.rbox(14, 13, 1.3, 0.4, M.epoxy, 0, 0, 0.65);
          B.planeZ(13, 12, new THREE.MeshStandardMaterial({ map: icCanvas(`sub-nand|${nandName}|${ramSub}`, nandName.slice(0, 11), ramSub.slice(0, 12), 'FLASH NAND') }), 0, 0, 1.34);
        }),
        subMesh('a18_pro', `${socName} Processor SoC`, `Primary compute processor (${socSub}).`, 'solder', [-7, 0.2, -11], (B) => {
          B.rbox(17, 17, 1.5, 0.5, M.epoxy, 0, 0, 0.75);
          B.planeZ(16, 16, new THREE.MeshStandardMaterial({ map: icCanvas(`sub-soc|${socName}|${socSub}`, socName.slice(0, 12), socSub.slice(0, 14), 'MAIN PROCESSOR') }), 0, 0, 1.54);
        }),
      ];
      return { title: `${deviceDef?.name || 'Logic Board'} PCB Micro-Assembly`, subtitle: `Populate & solder ${socName}, memory, RF front-end, PMIC & FPCs`, toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'camera_modules': {
      const base = buildChassisBase(58, 58, 2.0, M.steelDark, M);
      const steps = [
        subMesh('bracket', 'OIS Stainless Sensor Bracket', 'Precision alignment cage holding all three camera sensors.', 'driver', [0, 0.2, 0], (B) => {
          const out = rrShape(54, 54, 4);
          out.holes.push(rrShape(20, 20, 3));
          B.extrudeZ(out, 2.0, M.steel, 0, 0, 0, { bevel: 0.2 });
        }),
        subMesh('uw_sensor', '48 MP Ultra Wide Sensor Module', '13 mm ƒ/2.2 autofocus optical barrel & CMOS sensor.', 'driver', [12, 0.4, 12], (B) => {
          B.rbox(18, 18, 5.2, 1.5, M.darkHousing, 0, 0, 2.6);
          B.cyl(6.2, 5.6, M.steel, 0, 0, 2.7);
          B.cyl(4.4, 5.8, M.lensGlass, 0, 0, 2.7);
        }),
        subMesh('main_sensor', '48 MP Fusion Main Sensor (OIS)', '24 mm ƒ/1.78 second-gen sensor-shift OIS optical unit.', 'driver', [12, 0.4, -12], (B) => {
          B.rbox(20, 20, 5.8, 1.6, M.darkHousing, 0, 0, 2.9);
          B.cyl(7.2, 6.2, M.copper, 0, 0, 3.0);
          B.cyl(5.2, 6.4, M.lensGlass, 0, 0, 3.0);
        }),
        subMesh('tetraprism', '5× Tetraprism Folded Prism Chamber', 'Four-reflection folded glass prism for 120 mm optical zoom.', 'driver', [-12, 0.4, 2], (B) => {
          B.rbox(18, 30, 5.6, 1.4, M.steel, 0, 0, 2.8);
          B.rbox(9, 9, 5.9, 0.5, M.darkHousing, 0, 4, 2.8);
          B.rbox(6.5, 6.5, 6.1, 0.3, M.lensGlass, 0, 4, 2.8);
        }),
        subMesh('cam_flex', 'Triple-Sensor FPC Flex Ribbons', 'Shielded copper interconnect cables routing to the logic board.', 'driver', [-22, 1.5, -16], (B) => {
          for (let i = 0; i < 3; i++) {
            B.rbox(18, 3.8, 0.4, 0.4, M.copper, 0, (i - 1) * 6, 0.2);
            B.box(2.4, 4.0, 0.6, M.gold, -8, (i - 1) * 6, 0.2);
          }
        }),
      ];
      return { title: 'Pro Triple Camera Module Assembly', subtitle: 'Seat the 48 MP sensors, 5× Tetraprism optics & FPC flexes', toolName: 'Precision Driver', base, steps };
    }

    case 'camera_island': {
      const base = buildChassisBase(58, 60, 2.2, M.plateauGlass, M);
      const lensSub = (id, label, desc, pos, prism = false) =>
        subMesh(id, label, desc, 'driver', pos, (B) => {
          const outerR = 10.6;
          const h = 3.4;
          B.latheZ([
            [outerR + 0.5, 0], [outerR + 0.5, h * 0.45], [outerR, h * 0.92],
            [outerR - 0.65, h], [outerR - 1.3, h], [outerR - 1.3, h * 0.25],
          ], M.ringMetal, 0, 0, 0, 48);
          B.latheZ([
            [outerR - 1.3, h * 0.25], [outerR - 1.3, h * 0.9], [outerR - 2.3, h * 0.72],
            [outerR - 3.2, h * 0.5], [outerR - 4.4, h * 0.3], [0.01, h * 0.25],
          ], M.cavity, 0, 0, 0, 40);
          if (prism) {
            const mask = rrShape((outerR - 1.6) * 2, (outerR - 1.6) * 2, outerR - 1.6);
            mask.holes.push(rrShape(6.8, 5.6, 0.7));
            B.extrudeZ(mask, 0.35, M.cavity, 0, 0, h * 0.45, { seg: 20 });
            B.rbox(6.2, 5.0, 0.3, 0.4, M.lensGlass, 0, 0, h * 0.4);
          } else {
            B.cyl(outerR - 4.2, 0.3, M.steelDark, 0, 0, h * 0.35, { seg: 32 });
            B.lensDome(outerR - 2.7, 0.7, M.lensGlass, 0, 0, h * 0.42, { seg: 32 });
          }
          B.lensDome(outerR - 1.4, 0.55, M.sapphireCover, 0, 0, h - 0.2, { seg: 32 });
        });
      const steps = [
        lensSub('ring_main', '48 MP Main Sapphire Lens & Titanium Ring', 'Stepped Titanium outer bezel + sapphire crystal cover.', [13, 0.2, -13]),
        lensSub('ring_uw', '48 MP Ultra Wide Sapphire Lens & Ring', 'Ultra-wide optical sapphire lens housing.', [13, 0.2, 13]),
        lensSub('ring_tele', '5× Tetraprism Telephoto Sapphire Lens', 'Telephoto bezel with rectangular prism aperture mask.', [-12, 0.2, 0], true),
        subMesh('flash_lens', 'Adaptive True Tone Flash Lens', 'Fresnel lens & warm/cool LED diffuser window.', 'driver', [-12, 0.2, -18.5], (B) => {
          B.cyl(4.6, 1.2, M.ringMetal, 0, 0, 0.6);
          B.cyl(4.0, 1.4, M.flash, 0, 0, 0.6);
        }),
        subMesh('lidar_win', 'LiDAR Optical Window & Mic Collar', 'Infrared LiDAR glass window & rear mic screen.', 'driver', [-12, 0.2, 18.5], (B) => {
          B.cyl(4.5, 1.2, M.ringMetal, 0, 0, 0.6);
          B.cyl(3.9, 1.4, M.lidar, 0, 0, 0.6);
          B.cyl(1.4, 1.2, M.steelDark, -7, -3, 0.6);
        }),
      ];
      return { title: 'Camera Plateau & Sapphire Optics', subtitle: 'Install Titanium lens bezels, sapphire glass, Flash & LiDAR', toolName: 'Optical Press', base, steps };
    }

    case 'display': {
      const base = buildChassisBase(52, 92, 1.6, M.frontGlass, M);
      const steps = [
        subMesh('graphite_pad', 'OLED Graphite Heat Spreader', 'Conductive graphite thermal sheet dispersing OLED driver heat.', 'driver', [0, 0.2, 0], (B) => {
          B.rbox(46, 84, 0.6, 3.0, M.graphite, 0, 0, 0.3);
        }),
        subMesh('copper_foil', 'Copper EMI Shielding Patch', 'RF & display noise shield foil bonded behind the OLED.', 'driver', [-11, 0.6, -12], (B) => {
          B.rbox(18, 28, 0.5, 1.5, M.copper, 0, 0, 0.25);
        }),
        subMesh('ddic', 'Display Driver IC (COF)', '120 Hz ProMotion LTPO controller chip at bottom chin.', 'solder', [0, 0.6, 35], (B) => {
          B.rbox(22, 4.5, 0.9, 0.4, M.epoxy, 0, 0, 0.45);
          B.rbox(10, 4.8, 0.3, 0.2, M.gold, 0, 0, 0.45);
        }),
        subMesh('disp_flex', 'Display & Touch Dual FPC Flexes', 'Copper ribbon cables & gold connectors linking to logic board.', 'solder', [-12, 0.8, 12], (B) => {
          B.rbox(6, 18, 0.4, 0.4, M.copper, 0, 0, 0.2);
          B.box(5, 2.2, 0.6, M.gold, 0, 8, 0.2);
          B.rbox(5, 14, 0.4, 0.4, M.copper, 10, -14, 0.2);
          B.box(4, 2.0, 0.6, M.gold, 10, -20, 0.2);
        }),
      ];
      return { title: '6.9" Super Retina XDR Assembly', subtitle: 'Install thermal graphite sheet, EMI foil, DDIC & display flexes', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'battery': {
      const base = buildChassisBase(52, 92, 1.6, M.foamPad, M);
      const pullMat = new THREE.MeshStandardMaterial({ color: 0xeae8e1, roughness: 0.65 });
      const batLabel = meta.batteryMah || (isCustomDevice ? '5,000 mAh' : '4,685 mAh');
      const batWh = meta.batteryWh || (isCustomDevice ? '19.35 Wh' : '18.17 Wh');
      const batV = meta.batteryV || '3.88V';
      const steps = [
        subMesh('adhesive', 'Stretch-Release Adhesive Pull Tabs', `Pull-tab adhesive strips securing the ${batLabel} battery pack.`, 'driver', [4, 0.2, 0], (B) => {
          B.rbox(6, 74, 0.4, 0.8, pullMat, -10, 2, 0.2);
          B.rbox(6, 74, 0.4, 0.8, pullMat, 10, 2, 0.2);
        }),
        subMesh('cell', `${batLabel} (${batWh}) Li-Ion Cell`, 'High-density lithium-ion polymer cell with protective pouch.', 'driver', [2, 0.5, 0], (B) => {
          B.rbox(40, 76, 3.6, 2.0, M.darkHousing, 4, -4, 1.8);
          if (!isCustomDevice || meta.batteryShape === 'L') B.rbox(18, 22, 3.6, 1.8, M.darkHousing, -12, 24, 1.8);
        }),
        subMesh('bms', 'Battery Management PCB & Gold Flex', 'Fuel-gauge & overcurrent protection board with gold connector.', 'solder', [4, 0.8, -42], (B) => {
          B.rbox(22, 6, 0.8, 0.5, M.pcb, 0, 0, 0.4);
          B.rbox(5, 10, 0.4, 0.4, M.copper, -14, 0, 0.4);
          B.box(4, 2, 0.6, M.gold, -18, 0, 0.4);
        }),
        subMesh('foil_shield', 'Protective Polymer Foil & Spec Label', 'Protective insulating wrap & regulatory spec markings.', 'driver', [2, 3.7, -2], (B) => {
          const specTex = canvasTex(`sub-bat-spec|${batLabel}|${batWh}|${isCustomDevice}`, 256, 512, (ctx, w, h) => {
            ctx.fillStyle = '#17191d';
            ctx.fillRect(0, 0, w, h);
            if (!isCustomDevice) drawAppleMark(ctx, w / 2, 76, 0.68, '#8d929b');
            ctx.fillStyle = '#d2d6de';
            ctx.textAlign = 'center';
            ctx.font = '700 18px -apple-system, sans-serif';
            ctx.fillText('Li-ion Polymer Battery', w / 2, 146);
            ctx.font = '600 15px monospace';
            ctx.fillStyle = '#9ea4ad';
            ctx.fillText(`${batV} ⎓ ${batWh}`, w / 2, 178);
            ctx.fillText(batLabel, w / 2, 204);
            ctx.strokeStyle = '#d4a64a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(w / 2, 310);
            ctx.lineTo(w / 2 + 24, 352);
            ctx.lineTo(w / 2 - 24, 352);
            ctx.closePath();
            ctx.stroke();
          });
          B.rbox(41, 77, 0.5, 2.2, M.graphite, 4, -4, 0.25);
          B.planeZ(38, 72, new THREE.MeshStandardMaterial({ map: specTex, roughness: 0.45 }), 4, -4, 0.54);
        }),
      ];
      return { title: `Battery Pack (${batLabel} · ${batWh})`, subtitle: 'Install pull tabs, pouch cell, BMS protection PCB & foil wrap', toolName: 'Precision Driver', base, steps };
    }

    case 'magsafe': {
      const base = buildChassisBase(66, 72, 1.2, M.graphite, M);
      const coilTex = canvasTex('sub-magsafe-coil', 512, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        for (let r = 104; r <= 198; r += 7) {
          ctx.strokeStyle = r % 14 === 0 ? '#dc8e54' : '#b76c35';
          ctx.lineWidth = 4.8;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      const coilMat = new THREE.MeshStandardMaterial({ map: coilTex, transparent: true, roughness: 0.28, metalness: 0.88, side: THREE.DoubleSide });
      const steps = [
        subMesh('ferrite_sheet', 'Qi2 Ferrite Flux Shield', 'Magnetic flux concentrator protecting internal electronics.', 'driver', [0, 0.2, 0], (B) => {
          B.cyl(26, 0.4, M.foamPad, 0, 0, 0.2, { seg: 36 });
        }),
        subMesh('copper_coil', '25 W Copper Inductive Coil', 'Multi-turn wound copper wireless power & NFC antenna coil.', 'solder', [0, 0.5, 0], (B) => {
          B.planeZ(56, 56, coilMat, 0, 0, 0.35);
          B.rbox(6, 12, 0.4, 0.3, M.copper, -22, 14, 0.35);
        }),
        subMesh('mag_ring', '18-Segment NdFeB Magnet Ring', 'Precision radial array of neodymium magnets for MagSafe snap.', 'driver', [0, 0.8, 0], (B) => {
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2;
            if (Math.abs(a - Math.PI * 1.5) < 0.28) continue;
            B.rbox(6.2, 3.4, 0.8, 0.4, M.magnet, Math.cos(a) * 24.5, Math.sin(a) * 24.5, 0.4, (a * 180) / Math.PI + 90);
          }
        }),
        subMesh('align_mag', 'Lower Alignment Magnet Pill', 'Vertical orientation magnet locking accessories straight.', 'driver', [0, 0.8, 30], (B) => {
          B.rbox(3.8, 8.5, 0.8, 0.9, M.magnet, 0, 0, 0.4);
        }),
      ];
      return { title: 'MagSafe & Qi2 Coil Assembly', subtitle: 'Build the ferrite shield, copper coil & 18-magnet NdFeB ring', toolName: 'Precision Driver', base, steps };
    }

    case 'usbc': {
      const base = buildPcbBase(36, 54, 1.4, 'USB-C CHARGING FLEX', M);
      const steps = [
        subMesh('tongue', '24-Pin Gold USB-C Contact Tongue', 'Reversible high-speed 10 Gb/s USB 3 contact array.', 'solder', [0, 0.2, 16], (B) => {
          B.rbox(12, 8, 1.4, 0.3, M.darkHousing, 0, 0, 0.7);
          for (let i = -5; i <= 5; i++) B.box(0.45, 5.2, 1.55, M.gold, i * 0.9, 0, 0.7);
        }),
        subMesh('collar', 'Titanium USB-C Housing Shell', 'Shielded Type-C receptacle sleeve & waterproof gasket.', 'driver', [0, 0.2, 16], (B) => {
          const s = stadiumShape(16, 6.2);
          s.holes.push(stadiumShape(14, 4.4));
          B.extrudeZ(s, 3.2, M.titanium, 0, 0, 0, { bevel: 0.2 });
        }),
        subMesh('ctrl_ic', 'USB-C PD & Audio Controller IC', 'Power delivery negotiation & bottom microphone preamp chip.', 'solder', [0, 0.2, -2], (B) => {
          B.rbox(9, 9, 1.1, 0.3, M.epoxy, 0, 0, 0.55);
          B.planeZ(8, 8, new THREE.MeshStandardMaterial({ map: icCanvas('sub-usbc', 'USB-PD', '10GBPS', 'CONTROLLER') }), 0, 0, 1.14);
        }),
        subMesh('mic_flex', 'Lower Mic & Logic Interconnect Tail', 'Copper flex cable connecting USB-C port to main logic board.', 'solder', [-7, 0.2, -18], (B) => {
          B.rbox(8, 14, 0.4, 0.4, M.copper, 0, 0, 0.2);
          B.box(6, 2.5, 0.6, M.gold, 0, -6, 0.2);
        }),
      ];
      return { title: 'USB-C Port & Charging Flex', subtitle: 'Assemble 24-pin tongue, Type-C shell, PD chip & flex ribbon', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'truedepth': {
      const base = buildChassisBase(54, 24, 1.4, M.steelDark, M);
      const steps = [
        subMesh('dot_proj', 'Face ID Dot Projector', 'Projects 30,000+ invisible IR dots onto your face.', 'driver', [-16, 0.3, 0], (B) => {
          B.rbox(11, 11, 4.2, 0.8, M.darkHousing, 0, 0, 2.1);
          B.cyl(3.4, 4.5, M.lensGlass, 0, 0, 2.2);
        }),
        subMesh('ir_cam', 'Infrared Face ID Camera', 'Reads the dot pattern & captures infrared depth map.', 'driver', [-2, 0.3, 0], (B) => {
          B.rbox(10, 10, 4.0, 0.8, M.darkHousing, 0, 0, 2.0);
          B.cyl(2.8, 4.3, M.sapphireCap, 0, 0, 2.1);
        }),
        subMesh('selfie_cam', '12 MP TrueDepth Front Camera', 'ƒ/1.9 autofocus front selfie optical module.', 'driver', [14, 0.3, 0], (B) => {
          B.rbox(12, 12, 4.4, 0.9, M.darkHousing, 0, 0, 2.2);
          B.cyl(3.8, 4.7, M.lensGlass, 0, 0, 2.2);
        }),
        subMesh('td_flex', 'TrueDepth Copper Flex & Connectors', 'Routes all three optical sensors down to the logic board.', 'solder', [-14, 0.8, 12.5], (B) => {
          B.rbox(8, 10, 0.4, 0.4, M.copper, 0, 0, 0.2);
          B.box(6, 2.4, 0.6, M.gold, 0, 4, 0.2);
        }),
      ];
      return { title: 'TrueDepth / Face ID Array', subtitle: 'Mount Dot Projector, IR Camera, 12 MP Selfie & flex ribbon', toolName: 'Precision Driver', base, steps };
    }

    case 'taptic': {
      const base = buildChassisBase(58, 28, 1.4, M.darkHousing, M);
      const steps = [
        subMesh('stator', 'Neodymium Stator Magnet Bar', 'High-flux permanent magnet track inside actuator.', 'driver', [0, 0.2, 0], (B) => {
          B.rbox(44, 14, 1.3, 0.6, M.magnet, 0, 0, 0.65);
        }),
        subMesh('coil', 'Copper Linear Drive Coil', 'Precision wound voice coil driving horizontal impulse.', 'solder', [0, 1.6, 0], (B) => {
          B.rbox(14, 10, 2.0, 0.5, M.copper, 0, 0, 1.0);
        }),
        subMesh('mass', 'Tungsten Oscillating Mass & Springs', 'High-density reciprocating weight for crisp haptic clicks.', 'driver', [-15, 1.6, 0], (B) => {
          B.rbox(12, 14, 2.2, 0.6, M.steelDark, 0, 0, 1.1);
          B.rbox(12, 14, 2.2, 0.6, M.steelDark, 30, 0, 1.1);
        }),
        subMesh('lid', 'Stamped Steel Cover & Flex', 'Laser-marked stainless housing cover & flex tail to lower board.', 'driver', [0, 4.0, 0], (B) => {
          const lidTex = canvasTex('sub-taptic-lid', 256, 128, (ctx, w, h) => {
            ctx.fillStyle = '#aeb3ba';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#2d3036';
            ctx.textAlign = 'center';
            ctx.font = '700 22px -apple-system, sans-serif';
            ctx.fillText('TAPTIC ENGINE', w / 2, h * 0.56);
          });
          B.rbox(50, 20, 0.8, 0.8, M.steel, 0, 0, 0.4);
          B.planeZ(44, 16, new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.3, metalness: 0.7 }), 0, 0, 0.83);
          B.rbox(6, 10, 0.35, 0.3, M.kapton, -22, -12, 0.2);
          B.box(5, 2.2, 0.5, M.gold, -22, -16, 0.2);
        }),
      ];
      return { title: 'Taptic Engine Linear Actuator', subtitle: 'Assemble magnet bar, copper drive coil, tungsten mass & lid', toolName: 'Precision Driver', base, steps };
    }

    case 'speaker': {
      const base = buildChassisBase(54, 30, 1.4, M.darkHousing, M);
      const steps = [
        subMesh('gasket', 'Acoustic Foam Sealing Gasket', 'Seals speaker port against titanium frame to boost bass.', 'driver', [14, 0.2, 8], (B) => {
          B.rbox(12, 6, 0.8, 0.4, M.foamPad, 0, 0, 0.4);
        }),
        subMesh('driver', 'Dynamic Micro-Speaker Driver', 'Neodymium magnet & acoustic diaphragm transducer.', 'driver', [-4, 0.3, 0], (B) => {
          B.cyl(9.5, 3.6, M.steel, 0, 0, 1.8);
          B.cyl(6.2, 3.8, M.cavity, 0, 0, 1.8);
        }),
        subMesh('contacts', 'Gold Spring Contact Pads', 'Press-fit contact fingers mating with charging flex.', 'solder', [-20, 0.5, -8], (B) => {
          B.rbox(8, 5, 1.2, 0.3, M.gold, 0, 0, 0.6);
        }),
      ];
      return { title: 'Bottom Acoustic Loudspeaker', subtitle: 'Seat acoustic gasket, dynamic speaker driver & gold contacts', toolName: 'Precision Driver', base, steps };
    }

    case 'frame': {
      const base = buildChassisBase(54, 96, 2.2, M.titanium, M);
      const steps = [
        subMesh('subplate', 'Aluminum Structural Substructure', 'Diffusion-bonded internal midplate stiffening the titanium frame.', 'driver', [0, 0.2, 0], (B) => {
          B.rbox(48, 88, 1.0, 2.5, M.steelDark, 0, 0, 0.5);
        }),
        subMesh('ribs', 'Thermal Pocket Divider Ribs', 'Machined aluminum isolation walls separating battery & logic pockets.', 'driver', [0, 0.8, 10], (B) => {
          B.box(46, 2.0, 2.0, M.steel, 0, 16, 1.0);
          B.box(2.0, 46.0, 2.0, M.steel, -8, -8, 1.0);
        }),
        subMesh('standoffs', 'Internal Screw Standoffs (×6)', 'Threaded mounting bosses securing logic board & shields.', 'driver', [0, 1.0, 0], (B) => {
          for (const [sx, sy] of [[-20, 32], [20, 32], [-20, 0], [20, 0], [-20, -32], [20, -32]]) {
            B.cyl(1.6, 2.4, M.steel, sx, sy, 1.2);
          }
        }),
        subMesh('pentalobes', 'Bottom Pentalobe Security Screws (×2)', '5-lobe titanium fasteners locking the bottom chassis edge.', 'driver', [0, 0.8, 42], (B) => {
          B.cyl(1.8, 2.8, M.steel, -9, 0, 1.4);
          B.cyl(1.8, 2.8, M.steel, 9, 0, 1.4);
        }),
      ];
      return { title: 'Titanium Midframe Sub-Assembly', subtitle: 'Install internal aluminum midplate, divider ribs & standoffs', toolName: 'Precision Driver', base, steps };
    }

    case 'back_glass': {
      const base = buildChassisBase(54, 96, 1.6, M.backGlass, M);
      const steps = [
        subMesh('graphite_back', 'Rear Graphite Thermal Pad', 'Heat-spreading graphite sheet bonded inside back glass.', 'driver', [0, 0.2, 10], (B) => {
          B.rbox(44, 58, 0.6, 2.5, M.graphite, 0, 0, 0.3);
        }),
        subMesh('cam_gasket', 'Camera Plateau Sealing Gasket', 'Water-resistant perimeter seal around rear camera cutout.', 'driver', [-12, 0.4, -28], (B) => {
          const s = rrShape(26, 26, 4);
          s.holes.push(rrShape(21, 21, 3));
          B.extrudeZ(s, 0.8, M.foamPad, 0, 0, 0);
        }),
        subMesh('logo_plate', 'Metallic Rear Emblem Backing', 'Precision Apple emblem & inner conductive backing.', 'driver', [0, 0.6, -2], (B) => {
          const logoTex = canvasTex(`sub-apple-emblem|${M.finish.name}`, 256, 256, (ctx, w, h) => {
            ctx.clearRect(0, 0, w, h);
            drawAppleMark(ctx, w / 2, h / 2 + 6, 2.3, M.finish.logo);
          });
          B.cyl(9.0, 0.4, M.graphite, 0, 0, 0.2);
          B.planeZ(18, 18, new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.16, metalness: 0.88 }), 0, 0, 0.44);
        }),
      ];
      return { title: 'Matte Back Glass Assembly', subtitle: 'Install thermal graphite film, camera seal & emblem backing', toolName: 'Precision Driver', base, steps };
    }

    case 'camera_control': {
      const base = buildChassisBase(48, 22, 1.8, M.titanium, M);
      const steps = [
        subMesh('cc_bezel', 'Stainless Steel Recessed Collar', 'Precision-machined bezel framing the Camera Control cutout.', 'driver', [0, 0.2, 0], (B) => {
          const s = stadiumShape(34, 9);
          s.holes.push(stadiumShape(29, 5.5));
          B.extrudeZ(s, 1.6, M.ringMetal, 0, 0, 0, { bevel: 0.2 });
        }),
        subMesh('cc_force', 'Force & Capacitive Touch Sensor IC', 'High-precision strain gauge & finger-slide capacitive PCB.', 'solder', [0, 0.4, 0], (B) => {
          B.rbox(26, 5.2, 1.0, 0.4, M.kapton, 0, 0, 0.5);
          B.rbox(8, 3.6, 1.2, 0.2, M.epoxy, 0, 0, 0.6);
        }),
        subMesh('cc_cap', 'Sapphire Crystal Flush Cap', 'Smooth sapphire touch surface with conductive layer.', 'driver', [0, 1.2, 0], (B) => {
          B.rbox(28, 5.0, 1.0, 1.4, M.sapphireCap, 0, 0, 0.5);
        }),
      ];
      return { title: 'Camera Control Button Assembly', subtitle: 'Install stainless collar, force/capacitive IC & sapphire crystal', toolName: 'Precision Driver', base, steps };
    }

    case 'lidar_flex': {
      const base = buildPcbBase(24, 56, 1.2, 'LIDAR & FLASH FLEX', M);
      const steps = [
        subMesh('vcsel', 'LiDAR VCSEL Laser Emitter', 'Time-of-flight infrared laser array for 3D depth mapping.', 'solder', [0, 0.2, 16], (B) => {
          B.rbox(11, 11, 3.0, 0.6, M.darkHousing, 0, 0, 1.5);
          B.cyl(3.8, 3.2, M.lidar, 0, 0, 1.6);
        }),
        subMesh('dual_led', 'Adaptive True Tone Dual-Die Flash', 'Warm & cool high-CRI LED emitters on ceramic substrate.', 'solder', [0, 0.2, -16], (B) => {
          B.rbox(11, 11, 2.8, 0.6, M.darkHousing, 0, 0, 1.4);
          B.cyl(3.8, 3.0, M.flash, 0, 0, 1.5);
        }),
        subMesh('flex_tail', 'Kapton Optical Interconnect Flex', 'Gold-plated connector ribbon linking LiDAR & Flash to logic board.', 'solder', [-4, 0.2, 0], (B) => {
          B.rbox(6, 16, 0.4, 0.3, M.kapton, 0, 0, 0.2);
          B.box(5, 2.5, 0.6, M.gold, 0, 7, 0.2);
        }),
      ];
      return { title: 'LiDAR & Flash Flex Repair', subtitle: 'Solder VCSEL emitter, dual-die True Tone LED & Kapton flex', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'sim_esim': {
      const base = buildChassisBase(42, 46, 1.6, M.steel, M);
      const steps = [
        subMesh('sim_pins', '6-Pin Gold SIM Contact Array', 'Spring-loaded gold contacts reading nano-SIM pads.', 'solder', [0, 0.2, 0], (B) => {
          for (let i = 0; i < 6; i++) B.rbox(2.8, 5.2, 0.7, 0.2, M.gold, (i % 3 - 1) * 7, (i < 3 ? -6 : 6), 0.35);
        }),
        subMesh('sim_eject', 'SIM Ejector Lever Mechanism', 'Stainless push-rod ejecting the nano-SIM tray.', 'driver', [-14, 0.4, 4], (B) => {
          B.rbox(4, 24, 1.2, 0.4, M.steelDark, 0, 0, 0.6);
        }),
        subMesh('sim_shield', 'EMI Reader Top Shield & Flex', 'Stamped metal cover & gold board-to-board connector.', 'solder', [0, 1.2, 0], (B) => {
          B.rbox(32, 34, 0.8, 1.0, M.steel, 0, 0, 0.4);
          B.box(8, 3, 0.8, M.gold, 14, -15, 0.4);
        }),
      ];
      return { title: 'SIM Card Reader Assembly', subtitle: 'Solder 6-pin gold contacts, install ejector & EMI shield', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'antenna_5g': {
      const base = buildPcbBase(24, 60, 1.4, '5G MMWAVE ARRAY', M);
      const steps = [
        subMesh('patch_array', 'mmWave Gold Patch Antenna Elements', '4-element phased-array beamforming radiators.', 'solder', [0, 0.2, -12], (B) => {
          for (let i = 0; i < 4; i++) B.rbox(10, 6.5, 0.6, 0.2, M.gold, 0, (i - 1.5) * 9, 0.3);
        }),
        subMesh('rf_amp', 'mmWave Beamformer Transceiver IC', 'High-frequency front-end amplifier & phase shifter.', 'solder', [0, 0.2, 16], (B) => {
          B.rbox(11, 10, 1.1, 0.3, M.epoxy, 0, 0, 0.55);
          B.planeZ(10, 9, new THREE.MeshStandardMaterial({ map: icCanvas('sub-mmw', 'MMWAVE', '5G RF AMP', 'BEAMFORM') }), 0, 0, 1.14);
        }),
        subMesh('coax_feed', 'RF Coaxial Interconnect Cable', 'Shielded micro-coax routing RF signal to the 5G modem.', 'driver', [8, 0.8, 22], (B) => {
          B.cyl(1.1, 20, M.coax, 0, 0, 0.6, { axis: 'y' });
          B.cyl(1.8, 1.4, M.gold, 0, 10, 0.6);
        }),
      ];
      return { title: '5G mmWave Antenna Module', subtitle: 'Solder gold patch elements, RF beamformer IC & attach coax', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'earpiece': {
      const base = buildChassisBase(52, 22, 1.4, M.darkHousing, M);
      const steps = [
        subMesh('ear_mesh', 'Acoustic Micro-Mesh & Gasket', 'Fine stainless acoustic grille & perimeter sealing foam.', 'driver', [0, 0.2, 0], (B) => {
          B.rbox(38, 10, 0.7, 1.2, M.foamPad, 0, 0, 0.35);
          B.rbox(30, 5, 0.85, 0.6, M.steelDark, 0, 0, 0.42);
        }),
        subMesh('ear_driver', 'Top Receiver Speaker Driver', 'Neodymium acoustic transducer delivering upper stereo channel.', 'driver', [4, 0.6, 0], (B) => {
          B.rbox(22, 12, 2.8, 1.0, M.steel, 0, 0, 1.4);
          B.cyl(4.2, 3.0, M.cavity, 0, 0, 1.5);
        }),
        subMesh('ear_prox', 'Ambient Light & Proximity Sensor Flex', 'Twin optical sensor dies on Kapton flex with gold FPC plug.', 'solder', [-18, 0.6, 4], (B) => {
          B.rbox(10, 8, 0.4, 0.3, M.kapton, 0, 0, 0.2);
          B.rbox(3.5, 3.5, 1.0, 0.2, M.sapphireCap, -2, -1, 0.6);
          B.box(4.5, 2.2, 0.6, M.gold, 2, 4, 0.3);
        }),
      ];
      return { title: 'Top Earpiece Speaker & Sensor Flex', subtitle: 'Install acoustic mesh, stereo receiver driver & ambient sensor flex', toolName: 'Precision Driver', base, steps };
    }

    case 'lower_antenna': {
      const base = buildPcbBase(46, 22, 1.4, 'LOWER DIVERSITY ANTENNA', M);
      const steps = [
        subMesh('baro_vent', 'Barometric Gore Pressure Vent', 'Water-resistant breathable membrane equalizing internal pressure.', 'driver', [-12, 0.2, 0], (B) => {
          B.cyl(5.2, 1.4, M.steel, 0, 0, 0.7);
          B.cyl(3.4, 1.5, M.foamPad, 0, 0, 0.75);
        }),
        subMesh('div_trace', 'Cellular Diversity Radiator PCB', 'Gold meandering antenna element tuned for low-band cellular.', 'solder', [6, 0.2, 0], (B) => {
          B.rbox(22, 12, 0.8, 0.4, M.pcb, 0, 0, 0.4);
          B.rbox(18, 3.0, 0.9, 0.2, M.gold, 0, -2.5, 0.45);
          B.rbox(18, 3.0, 0.9, 0.2, M.gold, 0, 2.5, 0.45);
        }),
        subMesh('rf_coax_pin', 'Micro-Coax Jack & Ground Spring', 'Gold RF coaxial receptacle & stainless chassis ground finger.', 'solder', [18, 0.8, -5], (B) => {
          B.cyl(2.0, 1.5, M.gold, 0, 0, 0.75);
          B.rbox(5, 3, 1.2, 0.3, M.steel, -6, 8, 0.6);
        }),
      ];
      return { title: 'Barometric Vent & Lower Antenna', subtitle: 'Seat Gore pressure vent, solder diversity radiator & coax plug', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'btn_flex': {
      const base = buildChassisBase(22, 76, 1.2, M.steelDark, M);
      const steps = [
        subMesh('bf_ribbon', 'Right-Rail Kapton Flex Carrier', 'Polyimide flex strip routing power & Camera Control signals.', 'solder', [0, 0.2, 0], (B) => {
          B.rbox(6, 68, 0.4, 0.4, M.kapton, 0, 0, 0.2);
          B.box(4, 2.5, 0.6, M.gold, 0, -32, 0.2);
        }),
        subMesh('pwr_dome', 'Side Button Tactile Dome Switch', 'Crisp stainless snap-dome microswitch for Power button.', 'solder', [0, 0.5, -18], (B) => {
          B.rbox(6.5, 11, 1.6, 0.4, M.darkHousing, 0, 0, 0.8);
          B.cyl(2.2, 1.8, M.steel, 0, 0, 0.9);
        }),
        subMesh('cc_ic_sub', 'Camera Control Strain-Gauge IC', 'Force & capacitive slide ASIC interfacing Camera Control.', 'solder', [0, 0.5, 20], (B) => {
          B.rbox(7, 16, 1.5, 0.4, M.epoxy, 0, 0, 0.75);
          B.rbox(5, 12, 1.65, 0.2, M.gold, 0, 0, 0.82);
        }),
      ];
      return { title: 'Side & Camera Control Internal Flex', subtitle: 'Install Kapton flex carrier, Power dome switch & Camera Control IC', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'vol_flex': {
      const base = buildChassisBase(22, 66, 1.2, M.steelDark, M);
      const steps = [
        subMesh('vf_ribbon', 'Left-Rail Kapton Switch Flex', 'Polyimide ribbon routing Action & Volume switches to logic board.', 'solder', [0, 0.2, 0], (B) => {
          B.rbox(6, 58, 0.4, 0.4, M.kapton, 0, 0, 0.2);
          B.box(4, 2.5, 0.6, M.gold, 0, 27, 0.2);
        }),
        subMesh('act_dome', 'Action Button Dome Switch', 'Tactile microswitch positioned behind the Action button.', 'solder', [0, 0.5, -20], (B) => {
          B.rbox(6, 9, 1.5, 0.4, M.darkHousing, 0, 0, 0.75);
          B.cyl(2.0, 1.7, M.steel, 0, 0, 0.85);
        }),
        subMesh('vol_domes', 'Volume Up / Down Dual Switches', 'Twin metal dome switches & stainless stiffener bracket.', 'solder', [0, 0.5, 8], (B) => {
          B.rbox(6.5, 10, 1.5, 0.4, M.darkHousing, 0, -9, 0.75);
          B.cyl(2.0, 1.7, M.steel, 0, -9, 0.85);
          B.rbox(6.5, 10, 1.5, 0.4, M.darkHousing, 0, 9, 0.75);
          B.cyl(2.0, 1.7, M.steel, 0, 9, 0.85);
        }),
      ];
      return { title: 'Action & Volume Switch Flex', subtitle: 'Solder Kapton carrier, Action dome & dual Volume switches', toolName: 'Micro-Soldering Iron', base, steps };
    }

    case 'action_btn': {
      const base = buildChassisBase(36, 22, 1.6, M.titanium, M);
      const steps = [
        subMesh('act_seal', 'Silicone IP68 O-Ring Gasket', 'Waterproof elastomer seal around the Action button stem.', 'driver', [0, 0.2, 0], (B) => {
          const s = stadiumShape(18, 6);
          s.holes.push(stadiumShape(14, 3));
          B.extrudeZ(s, 0.9, M.foamPad, 0, 0, 0);
        }),
        subMesh('act_clip', 'Stainless Retention C-Clip', 'Spring steel bracket locking button inside titanium rail.', 'driver', [0, 0.8, 0], (B) => {
          B.rbox(16, 4.5, 0.8, 0.3, M.steel, 0, 0, 0.4);
        }),
        subMesh('act_cap', 'Milled Grade 5 Titanium Action Cap', 'Micro-blasted titanium pill keycap matching chassis finish.', 'driver', [0, 1.4, 0], (B) => {
          B.rbox(20, 6.2, 2.2, 1.4, M.titanium, 0, 0, 1.1);
        }),
      ];
      return { title: 'Action Button Hardware', subtitle: 'Install IP68 O-ring seal, retention clip & Titanium cap', toolName: 'Precision Driver', base, steps };
    }

    case 'volume_btns': {
      const base = buildChassisBase(56, 22, 1.6, M.titanium, M);
      const steps = [
        subMesh('vol_seals', 'Dual IP68 Silicone O-Ring Seals', 'Twin waterproof gaskets sealing Volume Up & Down shafts.', 'driver', [0, 0.2, 0], (B) => {
          for (const ox of [-14, 14]) {
            const s = stadiumShape(20, 6);
            s.holes.push(stadiumShape(16, 3));
            B.extrudeZ(s, 0.9, M.foamPad, ox, 0, 0);
          }
        }),
        subMesh('vol_clips', 'Steel Retention Brackets (×2)', 'Internal spring clips preventing button ejection.', 'driver', [0, 0.8, 0], (B) => {
          B.rbox(18, 4.2, 0.8, 0.3, M.steel, -14, 0, 0.4);
          B.rbox(18, 4.2, 0.8, 0.3, M.steel, 14, 0, 0.4);
        }),
        subMesh('vol_caps', 'Titanium Volume Up & Down Caps', 'Precision-milled Grade 5 Titanium rocker pills.', 'driver', [0, 1.4, 0], (B) => {
          B.rbox(22, 6.0, 2.2, 1.4, M.titanium, -14, 0, 1.1);
          B.rbox(22, 6.0, 2.2, 1.4, M.titanium, 14, 0, 1.1);
        }),
      ];
      return { title: 'Volume Up & Down Buttons', subtitle: 'Seat IP68 seals, retention brackets & milled Titanium caps', toolName: 'Precision Driver', base, steps };
    }

    case 'pentalobe_screws': {
      const base = buildChassisBase(40, 22, 1.6, M.titanium, M);
      const steps = [
        subMesh('p2_gasket', 'Blue Loctite Threadlocker Collars', 'Micro-encapsulated thread sealant securing bottom security screws.', 'driver', [0, 0.3, 0], (B) => {
          for (const ox of [-9, 9]) {
            B.cyl(1.4, 0.6, M.ribbonBlue, ox, 0, 0.3);
          }
        }),
        subMesh('p2_left', 'Left P2 Pentalobe Screw (6.8 mm)', '0.8 mm 5-lobe stainless steel security screw (left of USB-C).', 'driver', [-9, 0.7, 0], (B) => {
          B.cyl(1.5, 0.8, M.steel, 0, 0, 2.8);
          B.cyl(0.65, 2.8, M.steelDark, 0, 0, 1.4);
          B.cyl(0.55, 0.3, M.cavity, 0, 0, 3.2, { seg: 5 });
        }),
        subMesh('p2_right', 'Right P2 Pentalobe Screw (6.8 mm)', '0.8 mm 5-lobe stainless steel security screw (right of USB-C).', 'driver', [9, 0.7, 0], (B) => {
          B.cyl(1.5, 0.8, M.steel, 0, 0, 2.8);
          B.cyl(0.65, 2.8, M.steelDark, 0, 0, 1.4);
          B.cyl(0.55, 0.3, M.cavity, 0, 0, 3.2, { seg: 5 });
        }),
      ];
      return { title: 'P2 Pentalobe Security Screws', subtitle: 'Apply threadlocker & torque twin 0.8 mm Pentalobe fasteners', toolName: 'P2 Pentalobe Driver', base, steps };
    }

    case 'side_btn': {
      const base = buildChassisBase(48, 22, 1.6, M.titanium, M);
      const steps = [
        subMesh('pwr_seal', 'Dual IP68 Elastomer Seals', 'Water-resistant gaskets sealing both Power button posts.', 'driver', [0, 0.2, 0], (B) => {
          const s = stadiumShape(32, 6);
          s.holes.push(stadiumShape(28, 3));
          B.extrudeZ(s, 0.9, M.foamPad, 0, 0, 0);
        }),
        subMesh('pwr_plate', 'Stainless Spring Backer Plate', 'Internal rigid spine transferring finger press to dome switch.', 'driver', [0, 0.8, 0], (B) => {
          B.rbox(30, 4.4, 0.8, 0.3, M.steel, 0, 0, 0.4);
        }),
        subMesh('pwr_cap', 'Milled Side Button Keycap', 'Precision-machined power keycap matching frame finish.', 'driver', [0, 1.4, 0], (B) => {
          B.rbox(34, 6.2, 2.2, 1.4, M.titanium, 0, 0, 1.1);
        }),
      ];
      return { title: 'Side (Power) Button Hardware', subtitle: 'Install IP68 seals, spring backer plate & milled button cap', toolName: 'Precision Driver', base, steps };
    }

    default: {
      // Dynamic architectural sub-assembly kit for any category module (Cooling, Fans, Hinges, Gimbals, Sensors, Cyclones, Toolheads, etc.)
      const title = partInfo?.name || partId.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      const isCooling = /vapor|cool|fan|heat|thermal|blower|extruder|hotend/i.test(partId + ' ' + title);
      const isOptical = /lens|sensor|cam|lidar|gimbal|evf|optic|pancake|prism/i.test(partId + ' ' + title);
      const isMech = /hinge|pen|stylus|motor|prop|rotor|trigger|stick|cyclone|bin|door|gantry|bed|band|crown|key/i.test(partId + ' ' + title);
      if (isCooling) {
        const base = buildChassisBase(64, 52, 1.8, M.copper, M);
        const steps = [
          subMesh('tim_paste', 'Phase-Change Thermal Interface Pad', 'High-conductivity thermal interface coupling die heat into vapor chamber.', 'driver', [0, 0.2, 0], (B) => {
            B.rbox(18, 18, 0.5, 0.5, M.ribbonBlue, 0, 0, 0.25);
          }),
          subMesh('heatpipe', 'Sintered Copper Heatpipe Array', 'Twin flattened vapor heatpipes distributing heat across fin stack.', 'driver', [0, 0.6, 0], (B) => {
            B.rbox(52, 12, 1.4, 0.8, M.copper, 0, -10, 0.7);
            B.rbox(52, 12, 1.4, 0.8, M.copper, 0, 10, 0.7);
          }),
          subMesh('blower_hub', 'High-RPM LCP Impeller & Stator', 'Multi-blade liquid crystal polymer fan impeller and brushless stator.', 'driver', [14, 0.8, 0], (B) => {
            B.cyl(16, 2.2, M.darkHousing, 0, 0, 1.1);
            B.cyl(6.5, 2.5, M.copper, 0, 0, 1.25);
            for (let i = 0; i < 8; i++) {
              B.box(12, 1.6, 1.8, M.steelDark, Math.cos((i * Math.PI) / 4) * 9, Math.sin((i * Math.PI) / 4) * 9, 1.1, (i * 45));
            }
          }),
          subMesh('shroud', 'Anodized Aluminum Duct Shroud', 'Airflow cowling and mounting standoffs.', 'driver', [0, 2.2, 0], (B) => {
            const out = rrShape(58, 46, 4);
            out.holes.push(rrShape(42, 34, 3));
            B.extrudeZ(out, 1.2, M.graphite, 0, 0, 0);
          }),
        ];
        return { title: `${title} Micro-Assembly`, subtitle: 'Apply thermal pad, seat copper heatpipes, LCP rotor & airflow shroud', toolName: 'Precision Driver', base, steps };
      }
      if (isOptical) {
        const base = buildChassisBase(54, 54, 1.8, M.steelDark, M);
        const steps = [
          subMesh('opt_pcb', 'CMOS Sensor & Stabilization Carrier', 'Multi-axis OIS/IBIS carrier board with copper drive coils.', 'solder', [0, 0.3, 0], (B) => {
            B.rbox(36, 36, 1.0, 1.5, M.pcb, 0, 0, 0.5);
            B.rbox(18, 18, 1.4, 0.6, M.lensGlass, 0, 0, 0.7);
            for (const [cx, cy] of [[-12, 0], [12, 0], [0, -12], [0, 12]]) B.rbox(4, 7, 1.2, 0.3, M.copper, cx, cy, 0.6);
          }),
          subMesh('opt_barrel', 'Precision Aspherical Lens Stack', 'Multi-element coated optical barrel with aperture blades.', 'driver', [0, 1.2, 0], (B) => {
            B.cyl(13, 4.2, M.darkHousing, 0, 0, 2.1);
            B.cyl(9.5, 4.4, M.lensGlass, 0, 0, 2.1);
            B.lensDome(9.2, 1.2, M.sapphireCover, 0, 0, 4.1);
          }),
          subMesh('opt_flex', 'Shielded Sensor FPC & Shield Can', 'High-bandwidth shielded sensor ribbon and EMI collar.', 'solder', [-18, 0.8, 0], (B) => {
            B.rbox(14, 7, 0.4, 0.3, M.kapton, 0, 0, 0.2);
            B.box(3.5, 6.2, 0.7, M.gold, -6, 0, 0.35);
          }),
        ];
        return { title: `${title} Assembly`, subtitle: 'Align CMOS sensor carrier, optical barrel & shielded FPC ribbon', toolName: 'Optical Press', base, steps };
      }
      if (isMech) {
        const base = buildChassisBase(66, 38, 1.6, M.steelDark, M);
        const steps = [
          subMesh('mech_frame', 'Precision Structural Carrier', 'CNC steel/aluminum inner chassis frame with pivot mounts.', 'driver', [0, 0.3, 0], (B) => {
            B.rbox(56, 26, 1.4, 2.0, M.steel, 0, 0, 0.7);
          }),
          subMesh('mech_drive', 'Copper Coil / Gear Actuator', 'Precision electromechanical drive mechanism and spring assembly.', 'driver', [-12, 1.0, 0], (B) => {
            B.cyl(8, 2.6, M.copper, 0, 0, 1.3);
            B.cyl(3.2, 3.0, M.brass, 0, 0, 1.5);
          }),
          subMesh('mech_cap', 'Outer Protective Housing & Gasket', 'Weatherproof seal and outer ergonomic cap.', 'driver', [10, 1.2, 0], (B) => {
            B.rbox(26, 20, 2.2, 2.5, M.titanium, 0, 0, 1.1);
            B.rbox(22, 16, 2.4, 2.0, M.foamPad, 0, 0, 1.2);
          }),
        ];
        return { title: `${title} Assembly`, subtitle: 'Install structural carrier, actuator drive & sealed outer cap', toolName: 'Precision Driver', base, steps };
      }
      const base = buildPcbBase(54, 62, 1.8, title.slice(0, 22).toUpperCase(), M);
      const steps = [
        subMesh('mod_ic', `${title.slice(0, 18)} Controller IC`, 'Primary surface-mount ASIC & decoupled power regulation.', 'solder', [0, 0.2, -8], (B) => {
          B.rbox(16, 16, 1.3, 0.4, M.epoxy, 0, 0, 0.65);
          B.planeZ(15, 15, new THREE.MeshStandardMaterial({ map: icCanvas(`sub-gen|${partId}`, partId.toUpperCase().slice(0, 10), 'CTRL ASIC', 'SMD REV1') }), 0, 0, 1.35);
        }),
        subMesh('mod_passives', 'Ferrite Inductors & MLCC Banks', 'Buck converter coils and multi-layer ceramic capacitors.', 'solder', [14, 0.2, 12], (B) => {
          for (let i = 0; i < 4; i++) B.rbox(4.2, 2.8, 1.2, 0.25, M.ferrite, 0, (i - 1.5) * 4.2, 0.6);
          for (let i = 0; i < 4; i++) B.rbox(2.2, 1.2, 0.8, 0.1, M.ceramicCap, -7, (i - 1.5) * 3.0, 0.4);
        }),
        subMesh('mod_conn', 'Gold B2B Header & EMI Can', 'Shielded stainless EMI cover and gold mezzanine plug.', 'solder', [-10, 0.4, 18], (B) => {
          B.rbox(18, 12, 1.2, 0.5, M.steel, 0, -14, 0.6);
          B.rbox(14, 3.6, 1.0, 0.2, M.darkHousing, 0, 4, 0.5);
          B.box(12, 2.4, 1.08, M.gold, 0, 4, 0.5);
        }),
      ];
      return { title: `${title} Sub-Assembly`, subtitle: 'Solder controller IC, inductors/capacitors & shielded B2B connector', toolName: 'Micro-Soldering Iron', base, steps };
    }
  }
}
