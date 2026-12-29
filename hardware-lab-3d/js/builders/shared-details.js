import * as THREE from 'three';
import { DEG, rrShape, stadiumShape } from '../core/builder.js';
import { canvasTex, seededRng } from '../core/materials.js';

/** Deterministic 2D DataMatrix laser-etched QR code for ICs, PCBs, and rear stickers. */
export function drawQrMatrix(ctx, x0, y0, size, color = '#9da3ac', seed = 17) {
  const n = 9;
  const cell = size / n;
  const rnd = seededRng(seed);
  ctx.fillStyle = color;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const finder = r === 0 || c === 0 || (r === n - 1 && c % 2 === 0) || (c === n - 1 && r % 2 === 0);
      if (finder || rnd() > 0.45) {
        ctx.fillRect(x0 + c * cell, y0 + r * cell, cell * 0.88, cell * 0.88);
      }
    }
  }
}

/** Crisp brand mark or clean wordmark on rear panel / IC canvas. */
export function drawBrandMark(ctx, maker = '', cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  const m = String(maker).toLowerCase();
  if (m.includes('apple')) {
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
  } else if (m.includes('google')) {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0.35, Math.PI * 1.82);
    ctx.stroke();
    ctx.fillRect(0, -4, 24, 8);
  } else if (m.includes('motorola')) {
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-17, 14);
    ctx.lineTo(-9, -15);
    ctx.lineTo(0, 3);
    ctx.lineTo(9, -15);
    ctx.lineTo(17, 14);
    ctx.lineTo(9, 4);
    ctx.lineTo(0, 14);
    ctx.lineTo(-9, 4);
    ctx.closePath();
    ctx.fill();
  } else if (m.includes('oneplus')) {
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.font = '800 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1', -2, 2);
    ctx.fillRect(10, -24, 14, 4);
    ctx.fillRect(15, -29, 4, 14);
  } else if (m.includes('rog')) {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-28, 6);
    ctx.lineTo(-6, -16);
    ctx.lineTo(28, -10);
    ctx.lineTo(4, 14);
    ctx.closePath();
    ctx.stroke();
  } else {
    const label = (maker || 'DEVICE').toUpperCase().slice(0, 12);
    ctx.font = '700 18px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);
  }
  ctx.restore();
}

/** Laser-etched BGA IC package canvas texture with Pin-1 bevel dot and DataMatrix QR. */
export function makeIcTexture(key, title, sub = '', sub2 = '', { maker = '', qr = true } = {}) {
  return canvasTex(key, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#14161a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(216, 204, 184, 0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#d4d6dc';
    ctx.beginPath();
    ctx.arc(26, 26, 5.5, 0, Math.PI * 2);
    ctx.fill();
    if (maker) drawBrandMark(ctx, maker, w * 0.45, h * 0.26, 0.62, '#b6b4ae');
    if (qr) drawQrMatrix(ctx, w - 58, 20, 36, 'rgba(215,218,224,0.68)', title.length * 37 + sub.length * 13);
    ctx.fillStyle = '#d0d2d8';
    ctx.textAlign = 'center';
    ctx.font = '700 26px -apple-system, sans-serif';
    ctx.fillText(title.slice(0, 13), w / 2, h * 0.56);
    ctx.font = '600 16px monospace';
    ctx.fillStyle = '#9aa0a8';
    if (sub) ctx.fillText(sub.slice(0, 18), w / 2, h * 0.72);
    if (sub2) ctx.fillText(sub2.slice(0, 18), w / 2, h * 0.85);
  });
}

/** Procedural crisp OLED / LCD lockscreen or OS wallpaper per device style & era. */
export function makeScreenTexture(key, { accent = '#ff6a2b', accent2 = '#38bdf8', brand = 'Device', model = '', year = 2024, os = 'android', timeText = '9:41', subtle = false } = {}) {
  return canvasTex(key, 512, 1080, (ctx, w, h) => {
    if (year <= 2009 && os === 'classic') {
      // Classic monochrome / early Symbian / Pocket PC UI
      ctx.fillStyle = '#0f232c';
      ctx.fillRect(0, 0, w, h);
      const gr = ctx.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#1f4959');
      gr.addColorStop(1, '#09151c');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(0, 0, w, 64);
      ctx.fillStyle = '#0b1820';
      ctx.font = '700 26px monospace';
      ctx.fillText(`${brand} OS`, 22, 42);
      ctx.fillStyle = '#d6f0ff';
      ctx.textAlign = 'center';
      ctx.font = '700 84px monospace';
      ctx.fillText('12:30', w / 2, h * 0.36);
      ctx.font = '600 26px sans-serif';
      ctx.fillStyle = '#8ecae6';
      ctx.fillText(model.slice(0, 22), w / 2, h * 0.45);
      // App icon grid
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle = 'rgba(255,255,255,0.14)';
          ctx.beginPath();
          ctx.roundRect(76 + c * 136, h * 0.54 + r * 116, 88, 88, 16);
          ctx.fill();
        }
      }
      return;
    }

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#07080d');
    bg.addColorStop(0.32, '#141926');
    bg.addColorStop(0.65, '#0c1018');
    bg.addColorStop(1, '#050609');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.48, h * 0.46, 12, w * 0.5, h * 0.5, w * 0.78);
    g1.addColorStop(0, accent);
    g1.addColorStop(0.45, accent2 + '55');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = subtle ? 0.42 : 0.62;
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Flowing light ribbon
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(w * 0.12, h * 0.58, w * 0.88, -0.7, 0.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(w * 0.88, h * 0.44, w * 0.76, 2.35, 3.8);
    ctx.stroke();
    ctx.restore();

    if (os === 'nothing') {
      // Dotted Nothing OS lockscreen clock
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.textAlign = 'center';
      ctx.font = '700 96px monospace';
      ctx.fillText('09:41', w / 2, 260);
      ctx.font = '600 22px monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.fillText('NOTHING OS · DOT MATRIX', w / 2, 310);
    } else if (os === 'rog') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(40, h * 0.68);
      ctx.lineTo(w - 40, h * 0.34);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 96px sans-serif';
      ctx.fillText(timeText, w / 2, 240);
      ctx.fillStyle = accent;
      ctx.font = '700 22px monospace';
      ctx.fillText('ARMOURY CRATE · X MODE', w / 2, 290);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '600 18px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(timeText, 44, 46);
      ctx.textAlign = 'right';
      ctx.fillText('5G', w - 44, 46);
      ctx.textAlign = 'center';
      ctx.font = '600 22px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.fillText(brand.toUpperCase(), w / 2, 134);
      ctx.font = '700 108px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillText(timeText, w / 2, 242);
    }

    // Bottom home gesture bar
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 86, h - 28, 172, 6, 3);
    ctx.fill();
  });
}

/** Multi-element AR-coated optical camera barrel with optional periscope rectangular mask or accent ring. */
export function addProCameraLens(B, M, cx, cy, zBase, outerR = 7.2, height = 2.1, { prism = false, accentRing = false, flipZ = true } = {}) {
  const dir = flipZ ? -1 : 1;
  const z0 = flipZ ? zBase - height : zBase;
  const bezelPts = [
    [outerR + 0.36, 0],
    [outerR + 0.36, height * 0.45],
    [outerR, height * 0.92],
    [outerR - 0.45, height],
    [outerR - 0.95, height],
    [outerR - 0.95, height * 0.25],
  ];
  B.latheZ(bezelPts, accentRing ? M.accent : M.ringMetal, cx, cy, z0, 40);

  const bafflePts = [
    [outerR - 0.95, height * 0.25],
    [outerR - 0.95, height * 0.9],
    [outerR - 1.75, height * 0.72],
    [outerR - 2.4, height * 0.5],
    [outerR - 3.3, height * 0.3],
    [0.01, height * 0.25],
  ];
  B.latheZ(bafflePts, M.cavity, cx, cy, z0, 32);

  if (prism) {
    const maskOuter = rrShape((outerR - 1.2) * 2, (outerR - 1.2) * 2, outerR - 1.2);
    maskOuter.holes.push(rrShape(4.6, 3.9, 0.5));
    B.extrudeBack(maskOuter, 0.24, M.cavity, cx, cy, zBase + dir * height * 0.52, { seg: 16 });
    B.rbox(4.2, 3.5, 0.28, 0.25, M.prismGlass, cx, cy, zBase + dir * height * 0.65);
  } else {
    B.cyl(Math.max(0.8, outerR - 2.6), 0.16, M.steelDark, cx, cy, zBase + dir * height * 0.68, { seg: 28 });
    B.lensDome(Math.max(1.2, outerR - 2.0), 0.48, M.lensGlass, cx, cy, zBase + dir * height * 0.62, { back: flipZ, seg: 28 });
  }
  B.lensDome(Math.max(1.4, outerR - 1.0), 0.38, M.sapphireCover, cx, cy, zBase + dir * (height - 0.14), { back: flipZ, seg: 28 });
}

/** Add detailed PCB plane with ENIG gold traces, vias, SoC, NAND, PMIC, SMDs, inductors & B2B plugs. */
export function addPcbDetailLayer(B, M, cx, cy, zTop, w, h, thick = 1.6, {
  boardCode = 'MAIN-PCB',
  soc = 'ARM SOC',
  socSub = 'OCTA-CORE',
  nand = 'UFS FLASH',
  ram = 'LPDDR5 DRAM',
  modem = '5G RF MODEM',
  maker = '',
  pcbMat = M.pcb,
  backFacing = true,
} = {}) {
  const dir = backFacing ? -1 : 1;
  B.rbox(w, h, thick, 2.0, pcbMat, cx, cy, zTop - dir * (thick / 2));

  const pcbTex = canvasTex(`pcb|${boardCode}|${Math.round(w)}|${Math.round(h)}`, 512, 1024, (ctx, cw, ch) => {
    ctx.fillStyle = pcbMat === M.pcbGreen ? '#0c3322' : pcbMat === M.pcbRed ? '#4d0f15' : '#0b141a';
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = pcbMat === M.pcbGreen ? '#1b5e3f' : pcbMat === M.pcbRed ? '#7c1c26' : '#183746';
    ctx.lineWidth = 3;
    for (let x = 28; x < cw - 28; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 28);
      ctx.lineTo(x + (x % 44 === 0 ? 12 : -8), ch * 0.45);
      ctx.lineTo(x, ch - 28);
      ctx.stroke();
    }
    ctx.fillStyle = '#254e5d';
    for (let y = 44; y < ch - 44; y += 34) {
      for (let x = 40; x < cw - 40; x += 34) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#dcb557';
    for (let y = 36; y < ch - 36; y += 28) {
      ctx.fillRect(10, y, 10, 12);
      ctx.fillRect(cw - 20, y, 10, 12);
    }
    ctx.fillStyle = 'rgba(232,238,244,0.75)';
    ctx.font = '700 22px monospace';
    ctx.fillText(boardCode.slice(0, 16), 34, 44);
    drawQrMatrix(ctx, cw - 92, 24, 62, 'rgba(232,238,244,0.68)', boardCode.length * 29);
  });

  const faceZ = zTop + dir * 0.05;
  B.planeZ(w - 1.2, h - 1.2, new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.34, metalness: 0.2 }), cx, cy, faceZ, { back: backFacing });

  // Main SoC + DRAM/NAND + Modem + Inductors + B2B connectors
  const sw = Math.min(w * 0.36, 15);
  const icZ = zTop + dir * 0.55;
  B.rbox(sw, sw, 0.9, 0.3, M.epoxy, cx - w * 0.14, cy + h * 0.12, icZ);
  B.planeZ(sw - 0.8, sw - 0.8, new THREE.MeshStandardMaterial({
    map: makeIcTexture(`ic|${soc}|${socSub}`, soc, socSub, 'SILICON DIE', { maker }),
  }), cx - w * 0.14, cy + h * 0.12, icZ + dir * 0.48, { back: backFacing });

  // NAND + LPDDR package
  const nw = Math.min(w * 0.3, 13);
  B.rbox(nw, nw * 1.1, 0.85, 0.3, M.epoxy, cx + w * 0.2, cy + h * 0.1, icZ);
  B.planeZ(nw - 0.6, nw * 1.1 - 0.6, new THREE.MeshStandardMaterial({
    map: makeIcTexture(`nand|${nand}|${ram}`, nand, ram, 'STORAGE IC'),
  }), cx + w * 0.2, cy + h * 0.1, icZ + dir * 0.45, { back: backFacing });

  // RF / PMIC / Shield Can
  B.rbox(w * 0.38, h * 0.24, 0.95, 0.5, M.steel, cx + w * 0.12, cy - h * 0.18, icZ);
  B.rbox(w * 0.24, h * 0.14, 0.82, 0.3, M.epoxy, cx - w * 0.2, cy - h * 0.16, icZ);
  B.planeZ(w * 0.22, h * 0.12, new THREE.MeshStandardMaterial({
    map: makeIcTexture(`mod|${modem}`, modem, 'RF / PMIC', ''),
  }), cx - w * 0.2, cy - h * 0.16, icZ + dir * 0.44, { back: backFacing });

  // 0201 Ceramic SMD Capacitors + Ferrite Buck Inductors
  for (let i = -2; i <= 2; i++) {
    B.rbox(1.1, 0.65, 0.42, 0.08, M.ceramicCap, cx - w * 0.14 + i * 2.4, cy + h * 0.12 - sw * 0.65, zTop + dir * 0.24);
  }
  for (let i = 0; i < 4; i++) {
    const ix = cx - w * 0.24 + i * (w * 0.16);
    B.rbox(2.2, 1.5, 0.68, 0.15, M.ferrite, ix, cy - h * 0.35, zTop + dir * 0.36);
    B.box(0.5, 1.55, 0.72, M.steel, ix - 0.9, cy - h * 0.35, zTop + dir * 0.36);
    B.box(0.5, 1.55, 0.72, M.steel, ix + 0.9, cy - h * 0.35, zTop + dir * 0.36);
  }
  // Mezzanine B2B Gold Headers
  for (let i = 0; i < 3; i++) {
    const hx = cx - w * 0.24 + i * (w * 0.24);
    B.rbox(4.8, 1.8, 0.52, 0.15, M.darkHousing, hx, cy + h * 0.38, zTop + dir * 0.28);
    B.box(4.0, 1.2, 0.58, M.gold, hx, cy + h * 0.38, zTop + dir * 0.28);
  }
}

/** Add detailed foil-pouch Li-ion / Li-Po battery pack with specs decal, Kapton BMS, and crimp flange. */
export function addBatteryModule(B, M, cx, cy, zCenter, w, h, thick, {
  mah = '5,000 mAh',
  wh = '19.35 Wh',
  volts = '3.87V',
  modelCode = 'CELL-01',
  maker = '',
  shape = 'rect',
} = {}) {
  if (shape === 'L') {
    B.rbox(w * 0.78, h, thick, 2.2, M.batteryFoil, cx + w * 0.11, cy, zCenter);
    B.rbox(w * 0.35, h * 0.45, thick, 2.0, M.batteryFoil, cx - w * 0.3, cy - h * 0.26, zCenter);
  } else {
    B.rbox(w, h, thick, 2.2, M.batteryFoil, cx, cy, zCenter);
  }
  // Heat-sealed foil crimp border & Kapton BMS top bar
  B.rbox(w + 1.4, h + 1.4, 0.35, 2.5, M.batteryFoil, cx, cy, zCenter);
  B.rbox(w * 0.72, 4.2, 0.55, 0.4, M.kapton, cx, cy + h / 2 - 2.4, zCenter - thick / 2 - 0.1);
  for (let i = -1; i <= 1; i++) {
    B.rbox(2.0, 2.0, 0.65, 0.2, M.epoxy, cx + i * 4.2, cy + h / 2 - 2.4, zCenter - thick / 2 - 0.2);
  }
  // High-contrast printed battery spec decal on rear & front face
  const tex = canvasTex(`bat|${modelCode}|${mah}|${wh}`, 512, 768, (ctx, cw, ch) => {
    ctx.fillStyle = '#15181d';
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, cw - 36, ch - 36);
    if (maker) drawBrandMark(ctx, maker, cw / 2, 110, 1.35, '#8f96a2');
    ctx.fillStyle = '#d8dde6';
    ctx.textAlign = 'center';
    ctx.font = '700 28px -apple-system, sans-serif';
    ctx.fillText('Li-ion Polymer Battery', cw / 2, 220);
    ctx.font = '700 32px monospace';
    ctx.fillStyle = '#f3a652';
    ctx.fillText(`${mah} · ${wh}`, cw / 2, 286);
    ctx.font = '600 22px monospace';
    ctx.fillStyle = '#9aa2ad';
    ctx.fillText(`Nominal ${volts}   Model ${modelCode}`, cw / 2, 342);
    ctx.strokeStyle = '#d6a84c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cw / 2, 420);
    ctx.lineTo(cw / 2 + 44, 496);
    ctx.lineTo(cw / 2 - 44, 496);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#d6a84c';
    ctx.font = '800 40px sans-serif';
    ctx.fillText('!', cw / 2, 480);
    ctx.fillStyle = '#7e8691';
    ctx.font = '700 22px sans-serif';
    ctx.fillText('CE   UKCA   UL   ♻   Li-ion', cw / 2, 620);
  });
  const labelMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.44, metalness: 0.14 });
  const lw = shape === 'L' ? w * 0.72 : w - 4;
  const lx = shape === 'L' ? cx + w * 0.11 : cx;
  B.planeZ(lw, h - 8, labelMat, lx, cy - 2, zCenter - thick / 2 - 0.06, { back: true });
  B.planeZ(lw, h - 8, labelMat, lx, cy - 2, zCenter + thick / 2 + 0.06);
}
