import * as THREE from 'three';
import { Builder, DEG, rrShape, stadiumShape } from './builder.js';
import { canvasTex } from './materials.js';

/** Draw a clean Apple-like silhouette on a 2D canvas without external assets. */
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

/** Procedural 6.9" Super Retina XDR iOS lockscreen + Dynamic Island canvas texture. */
function screenTexture(finishName) {
  return canvasTex(`screen-hd|${finishName}`, 1024, 2224, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    if (finishName.includes('Desert')) {
      bg.addColorStop(0, '#09080b');
      bg.addColorStop(0.24, '#2a1b13');
      bg.addColorStop(0.5, '#966b49');
      bg.addColorStop(0.75, '#2b1b13');
      bg.addColorStop(1, '#060608');
    } else if (finishName.includes('White')) {
      bg.addColorStop(0, '#080b10');
      bg.addColorStop(0.28, '#232d3d');
      bg.addColorStop(0.54, '#6d7f96');
      bg.addColorStop(0.8, '#19202b');
      bg.addColorStop(1, '#06080b');
    } else if (finishName.includes('Natural')) {
      bg.addColorStop(0, '#08090b');
      bg.addColorStop(0.28, '#24252a');
      bg.addColorStop(0.54, '#736d61');
      bg.addColorStop(0.8, '#1c1d21');
      bg.addColorStop(1, '#070709');
    } else {
      bg.addColorStop(0, '#050608');
      bg.addColorStop(0.32, '#131924');
      bg.addColorStop(0.56, '#2d394e');
      bg.addColorStop(0.82, '#10141c');
      bg.addColorStop(1, '#040507');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Sculpted titanium-style volumetric light ribbons
    const orb1 = ctx.createRadialGradient(w * 0.5, h * 0.45, 30, w * 0.5, h * 0.49, w * 0.72);
    orb1.addColorStop(0, finishName.includes('Desert') ? 'rgba(242, 186, 134, 0.58)' : 'rgba(170, 200, 245, 0.48)');
    orb1.addColorStop(0.45, 'rgba(95, 84, 118, 0.16)');
    orb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 245, 232, 0.2)';
    ctx.lineWidth = 48;
    ctx.beginPath();
    ctx.arc(w * 0.1, h * 0.56, w * 0.94, -0.72, 0.78);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 245, 232, 0.11)';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.arc(w * 0.88, h * 0.46, w * 0.82, 2.35, 3.85);
    ctx.stroke();
    ctx.restore();

    // Status bar (9:41 left, 5G + signal + battery right)
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '600 31px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('9:41', 86, 84);
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(w - 236 + i * 11, 82 - i * 4, 7, 8 + i * 4);
    }
    ctx.font = '700 22px -apple-system, sans-serif';
    ctx.fillText('5G', w - 185, 84);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(w - 134, 64, 52, 26, 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.roundRect(w - 130, 68, 40, 18, 4);
    ctx.fill();

    // Subtle lock icon above date
    ctx.strokeStyle = 'rgba(255,255,255,0.84)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, 186, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 14, 186, 28, 22, 5);
    ctx.fill();

    // Lockscreen date & time
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '600 42px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Wednesday, September 18', w / 2, 272);
    ctx.font = '700 224px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fillText('9:41', w / 2, 472);

    // Quick-action glass circles (flashlight & camera) + home bar
    for (const cx of [140, w - 140]) {
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.arc(cx, h - 178, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Flashlight glyph
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(134, h - 196, 12, 34);
    ctx.fillRect(130, h - 202, 20, 8);
    // Camera glyph
    ctx.beginPath();
    ctx.roundRect(w - 162, h - 192, 44, 30, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,30,36,0.8)';
    ctx.beginPath();
    ctx.arc(w - 140, h - 177, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.84)';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 175, h - 54, 350, 12, 6);
    ctx.fill();
  });
}

function drawQrMatrix(ctx, x0, y0, size, color = '#9da3ac', seed = 17) {
  const n = 9;
  const cell = size / n;
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  ctx.fillStyle = color;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const finder = (r === 0 || c === 0) || (r === n - 1 && c % 2 === 0) || (c === n - 1 && r % 2 === 0);
      if (finder || next() > 0.45) {
        ctx.fillRect(x0 + c * cell, y0 + r * cell, cell * 0.88, cell * 0.88);
      }
    }
  }
}

function makeIcTexture(key, title, sub, sub2 = '', { apple = true, qr = true } = {}) {
  return canvasTex(key, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#14161a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(216, 204, 184, 0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    // Pin-1 bevel dot
    ctx.fillStyle = '#d4d6dc';
    ctx.beginPath();
    ctx.arc(26, 26, 5.5, 0, Math.PI * 2);
    ctx.fill();
    if (apple) drawAppleMark(ctx, w / 2, h * 0.27, 0.72, '#b6b4ae');
    if (qr) drawQrMatrix(ctx, w - 58, 20, 36, 'rgba(215,218,224,0.68)', title.length * 37);
    ctx.fillStyle = '#d0d2d8';
    ctx.textAlign = 'center';
    ctx.font = '700 28px -apple-system, sans-serif';
    ctx.fillText(title, w / 2, h * 0.56);
    ctx.font = '600 17px monospace';
    ctx.fillStyle = '#9aa0a8';
    ctx.fillText(sub, w / 2, h * 0.72);
    if (sub2) ctx.fillText(sub2, w / 2, h * 0.85);
  });
}

/** Build Display + Ceramic Shield + Dynamic Island + Copper/Graphite Thermal Plate + Dual DDICs. */
export function buildDisplay(M, { W, H, D, R }) {
  const B = new Builder();
  const zFront = D / 2;
  const glassT = 0.72;
  const bezel = 1.32;

  B.extrudeZ(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), glassT, M.frontGlass, 0, 0, zFront - glassT, { bevel: 0.14, seg: 20 });

  const sw = W - 2 * bezel;
  const sh = H - 2 * bezel;
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture(M.finish.name),
    roughness: 0.12,
    metalness: 0.04,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: screenTexture(M.finish.name),
    emissiveIntensity: 0.44,
  });
  const screenShape = rrShape(sw, sh, R - bezel);
  const screenGeo = new THREE.ShapeGeometry(screenShape, 20);
  const pos = screenGeo.attributes.position;
  const uv = screenGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + sw / 2) / sw, (pos.getY(i) + sh / 2) / sh);
  }
  B.geo(screenGeo, screenMat, 0, 0, zFront + 0.015);

  // Dynamic Island + Front TrueDepth optical lenses + coaxial bezels
  const diY = H / 2 - 7.1;
  B.extrudeZ(stadiumShape(21.4, 6.2), 0.06, M.cavity, 0, diY, zFront - 0.01, { seg: 16 });
  B.cyl(1.78, 0.05, M.steelDark, 6.4, diY, zFront + 0.005, { seg: 24 });
  B.cyl(1.42, 0.09, M.lensGlass, 6.4, diY, zFront + 0.03, { seg: 24 });
  B.cyl(1.32, 0.05, M.steelDark, -5.8, diY, zFront + 0.01, { seg: 20 });
  B.cyl(1.05, 0.08, M.sapphireCap, -5.8, diY, zFront + 0.025, { seg: 20 });
  B.cyl(0.95, 0.07, M.lensGlass, -0.4, diY, zFront + 0.02, { seg: 18 });
  // Earpiece micro-slit with fine laser-perforated stainless mesh
  B.extrudeZ(stadiumShape(14.5, 0.8), 0.25, M.cavity, 0, H / 2 - 1.12, zFront - 0.2, { seg: 10 });
  B.rbox(13.6, 0.55, 0.08, 0.2, M.acousticMesh, 0, H / 2 - 1.12, zFront - 0.04);

  // Rear Display Service Backplate: IP68 perimeter seal + copper/graphite thermal plate + service sticker + Dual DDICs
  const zBackPlate = zFront - glassT - 0.14;
  const gask = rrShape(sw - 0.4, sh - 0.4, R - bezel);
  gask.holes.push(rrShape(sw - 2.6, sh - 2.6, R - bezel - 1.1));
  B.extrudeZ(gask, 0.24, M.foamPad, 0, 0, zBackPlate - 0.05, { seg: 14 });
  B.rbox(sw - 3.2, sh - 4.2, 0.18, 5, M.copper, 0, 0, zBackPlate);
  B.rbox(sw - 5.2, sh - 7.5, 0.24, 4.5, M.graphiteSheet, 0, 0, zBackPlate - 0.14);

  // White QR & part serial decal on back of OLED shield
  const oledLabelTex = canvasTex('oled-rear-sticker', 512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#e8e8e2';
    ctx.fillRect(0, 0, w, h);
    drawQrMatrix(ctx, 16, 16, 96, '#14161a', 73);
    ctx.fillStyle = '#1b1d22';
    ctx.font = '700 26px monospace';
    ctx.fillText('DISPLAY 6.9" XDR', 132, 48);
    ctx.font = '600 18px monospace';
    ctx.fillStyle = '#4e545c';
    ctx.fillText('821-04682-A  LGD-COF  REV04', 132, 82);
  });
  B.planeZ(28, 7.0, new THREE.MeshStandardMaterial({ map: oledLabelTex, roughness: 0.65 }), 10, 26, zBackPlate - 0.28, { back: true });

  // Grounding copper EMI shield patch + lower COF Display Driver IC + SMD decoupling caps + twin FPC flexes
  B.rbox(18, 30, 0.2, 1.0, M.copper, -18, 8, zBackPlate - 0.22);
  B.rbox(20.0, 4.4, 0.35, 0.4, M.kapton, 0, -sh / 2 + 6.0, zBackPlate - 0.24);
  B.rbox(16.8, 2.8, 0.52, 0.35, M.epoxy, 0, -sh / 2 + 6.0, zBackPlate - 0.34);
  for (let i = 0; i < 6; i++) {
    B.rbox(1.1, 0.55, 0.28, 0.08, M.ceramicCap, -6.5 + i * 2.6, -sh / 2 + 8.6, zBackPlate - 0.28);
  }
  // Display data flex & Touch/ALS flex ribbons with gold B2B headers
  B.rbox(4.8, 15.0, 0.22, 0.4, M.copper, -21.5, -5.0, zBackPlate - 0.36);
  B.rbox(4.2, 1.9, 0.45, 0.2, M.darkHousing, -21.5, -12.0, zBackPlate - 0.44);
  B.box(3.4, 1.3, 0.52, M.gold, -21.5, -12.0, zBackPlate - 0.46);
  B.rbox(3.8, 11.5, 0.22, 0.4, M.kapton, -14.0, 22.0, zBackPlate - 0.36);
  B.rbox(3.2, 1.6, 0.45, 0.2, M.darkHousing, -14.0, 17.0, zBackPlate - 0.44);
  B.box(2.5, 1.1, 0.52, M.gold, -14.0, 17.0, zBackPlate - 0.46);

  const grp = B.build('display', { partId: 'display' });
  grp.userData.explodeZ = 30;
  return grp;
}

/** Build Grade 5 Titanium perimeter midframe, CNC aluminum pocketed substructure, brass standoffs, EMI springs & SIM slot. */
export function buildMidframe(M, { W, H, D, R }) {
  const B = new Builder();
  const railW = 2.6;
  const frameD = D - 0.9;

  const outer = rrShape(W, H, R);
  const inner = rrShape(W - 2 * railW, H - 2 * railW, R - railW);
  outer.holes.push(inner);
  const innerD = D - 1.5;
  B.extrudeZ(outer, innerD, M.titanium, 0, 0, -innerD / 2, { bevel: 0.28, seg: 24 });
  // Outer flush perimeter bezel lip framing front & back glass without overlapping glass
  const rimOuter = rrShape(W, H, R);
  rimOuter.holes.push(rrShape(W - 1.5, H - 1.5, Math.max(2, R - 0.75)));
  B.extrudeZ(rimOuter, frameD, M.titanium, 0, 0, -frameD / 2, { bevel: 0.18, seg: 24 });

  // CNC-machined 6061 aluminum internal structural midplate (+1.78 mm) & sculpted component basin ribs
  const midplate = rrShape(W - 2 * railW + 0.4, H - 2 * railW + 0.4, R - railW);
  B.extrudeZ(midplate, 0.68, M.aluminumSub, 0, 0, 1.78, { seg: 16 });
  // Graphite heat diffuser laminated onto inner aluminum cavity wall
  B.rbox(W - 14, H - 48, 0.14, 3, M.graphiteSheet, 2, -6, 1.70);
  // Copper thermal spreader pad behind A18 Pro SoC pocket
  B.rbox(19, 34, 0.16, 1.2, M.copper, -20.5, 22, 1.64);

  // CNC machined dividing walls isolating Camera bay, Battery bay, Logic board, Taptic & Speaker
  B.rbox(W - 2 * railW, 1.4, 2.0, 0.4, M.aluminumSub, 0, -49.5, 0.75);
  B.rbox(1.4, 58.0, 2.0, 0.4, M.aluminumSub, -8.2, 5.0, 0.75);
  B.rbox(36.0, 1.4, 2.0, 0.4, M.aluminumSub, 17.0, 36.2, 0.75);
  B.rbox(1.4, 24.0, 1.4, 0.4, M.aluminumSub, -1.2, 50.0, 0.95);

  // 16 gold-plated perimeter grounding EMI spring fingers around inner rail
  for (let i = 0; i < 6; i++) {
    const gy = -56 + i * 22;
    B.rbox(0.6, 2.6, 0.7, 0.2, M.gold, -W / 2 + 2.7, gy, 0.6);
    B.rbox(0.6, 2.6, 0.7, 0.2, M.gold, W / 2 - 2.7, gy, 0.6);
  }
  for (const gx of [-18, 18]) {
    B.rbox(2.8, 0.6, 0.7, 0.2, M.gold, gx, H / 2 - 2.7, 0.6);
    B.rbox(2.8, 0.6, 0.7, 0.2, M.gold, gx, -H / 2 + 2.7, 0.6);
  }

  // Brass & stainless CNC threaded screw standoffs (placed in clear structural pockets)
  const standoffs = [
    [-W / 2 + 4.2, 66], [W / 2 - 4.2, 75.5],
    [-W / 2 + 4.2, 2], [W / 2 - 4.2, 30],
    [-W / 2 + 4.2, -52], [W / 2 - 4.2, -52],
    [-W / 2 + 4.2, -70], [W / 2 - 4.2, -70],
    [-20.5, 50.5], [-20.5, -9.8], [18, 34.5],
  ];
  for (const [sx, sy] of standoffs) {
    B.cyl(1.0, 1.8, M.brass, sx, sy, 0.8, { seg: 14 });
    B.cyl(0.42, 1.9, M.cavity, sx, sy, 0.8, { seg: 10 });
  }

  // Antenna bands around titanium rail
  const bandT = 1.45;
  const bandD = frameD - 0.4;
  for (const sx of [-1, 1]) {
    B.box(railW * 0.45, bandT, bandD, M.antennaBand, sx * (W / 2 - railW * 0.22), H / 2 - 17.5, 0);
    B.box(railW * 0.45, bandT, bandD, M.antennaBand, sx * (W / 2 - railW * 0.22), -H / 2 + 17.5, 0);
  }
  B.box(bandT, railW * 0.45, bandD, M.antennaBand, W / 2 - 18.5, H / 2 - railW * 0.22, 0);
  B.box(bandT, railW * 0.45, bandD, M.antennaBand, -W / 2 + 18.5, -H / 2 + railW * 0.22, 0);

  // Left-rail SIM tray flush seam + pinhole
  B.rbox(0.25, 16.2, 2.5, 0.8, M.antennaBand, -W / 2 - 0.01, -18.0, 0);
  B.cyl(0.42, 0.5, M.cavity, -W / 2 + 0.1, -24.0, 0, { axis: 'x', seg: 12 });

  // Recessed bottom speaker/mic grilles with steel mesh depth
  const yBot = -H / 2 + 0.1;
  for (let i = 0; i < 3; i++) B.cyl(0.55, 1.4, M.cavity, -13.5 - i * 2.2, yBot + 0.5, 0, { axis: 'y', seg: 14 });
  for (let i = 0; i < 5; i++) B.cyl(0.55, 1.4, M.cavity, 13.5 + i * 2.2, yBot + 0.5, 0, { axis: 'y', seg: 14 });

  const frame = B.build('midframe', { partId: 'frame' });
  frame.userData.explodeZ = 0;
  return frame;
}

/** Build the two bottom 0.8 mm P2 Pentalobe security screws with chamfered countersink collar & threads. */
export function buildPentalobeScrews(M, { H }) {
  const B = new Builder();
  const yBot = -H / 2 + 0.04;
  for (const sx of [-1, 1]) {
    const x = sx * 7.6;
    B.cyl(1.02, 0.18, M.steelDark, x, yBot + 0.08, 0, { axis: 'y', seg: 20 });
    B.cyl(0.84, 0.36, M.steel, x, yBot + 0.16, 0, { axis: 'y', seg: 20 });
    B.cyl(0.42, 2.4, M.steelDark, x, yBot + 1.2, 0, { axis: 'y', seg: 14 });
    for (let t = 0; t < 4; t++) {
      B.cyl(0.52, 0.14, M.steel, x, yBot + 0.65 + t * 0.42, 0, { axis: 'y', seg: 14 });
    }
    B.cyl(0.38, 0.28, M.cavity, x, yBot - 0.03, 0, { axis: 'y', seg: 5 });
  }
  const screws = B.build('pentalobe-screws', { partId: 'pentalobe_screws' });
  screws.userData.explodeZ = 0;
  return screws;
}

/** Build Left & Right exterior titanium buttons + sapphire Camera Control. */
export function buildButtons(M, { W, H }) {
  const mkPill = (name, partId, x, y, len, thick, proj, mat) => {
    const B = new Builder();
    B.rbox(proj, len, thick, 0.6, mat, x, y, 0);
    const g = B.build(name, { partId });
    g.userData.explodeZ = 0;
    return g;
  };

  const xL = -W / 2 - 0.28;
  const xR = W / 2 + 0.28;

  const action = mkPill('btn-action', 'action_btn', xL, H / 2 - 36.5, 8.2, 2.5, 0.85, M.titanium);

  const volB = new Builder();
  volB.rbox(0.85, 13.5, 2.5, 0.6, M.titanium, xL, H / 2 - 51.5, 0);
  volB.rbox(0.85, 13.5, 2.5, 0.6, M.titanium, xL, H / 2 - 68.5, 0);
  const volume = volB.build('btn-volume', { partId: 'volume_btns' });
  volume.userData.explodeZ = 0;

  const power = mkPill('btn-power', 'side_btn', xR, H / 2 - 55.0, 19.5, 2.6, 0.85, M.titanium);

  const camCtrlB = new Builder();
  camCtrlB.rbox(0.55, 15.8, 3.3, 1.1, M.ringMetal, W / 2 - 0.05, -H / 2 + 44.5, 0);
  camCtrlB.rbox(0.45, 14.8, 2.6, 0.9, M.sapphireCap, W / 2 + 0.06, -H / 2 + 44.5, 0);
  const cameraCtrl = camCtrlB.build('btn-cam-ctrl', { partId: 'camera_control' });
  cameraCtrl.userData.explodeZ = 0;

  return [action, volume, power, cameraCtrl];
}

/**
 * Build ALL internal hardware subsystems inside the iPhone 16 Pro Max:
 *   1. Top Earpiece Speaker & Sensor Flex
 *   2. TrueDepth / Face ID Sensor Array
 *   3. Triple Camera & 5x Tetraprism Sensor Array
 *   4. LiDAR VCSEL & True Tone Flash Flex Module
 *   5. Stacked Dual-Layer Logic Board (A18 Pro, NAND/LPDDR5X, SDX71M 5G, UWB2/Wi-Fi 7, PMICs, SMDs)
 *   6. SIM Reader / eSIM Daughterboard Shield
 *   7. 5G mmWave & Sub-6 Antenna Array + Coax RF Cables
 *   8. Right-Rail Side & Camera Control Sensor Flex
 *   9. Left-Rail Action & Volume Tactile Flex
 *  10. Steel-Cased L-Shaped Battery (4,685 mAh)
 *  11. Taptic Engine (Coils, Magnet, Mass)
 *  12. Bottom Acoustic Loudspeaker Box
 *  13. USB-C Port & Lower Charging / Mic Flex
 *  14. Lower Diversity Antenna & Barometric Vent Module
 */
export function buildInternals(M, { W, H }) {
  const modules = [];

  // 1. Top Earpiece Speaker & ALS/Proximity Sensor Flex
  const earB = new Builder();
  earB.rbox(21.4, 4.8, 2.2, 0.9, M.darkHousing, -1.5, H / 2 - 4.8, 0.3);
  earB.rbox(15.2, 2.6, 2.3, 0.5, M.steel, -1.5, H / 2 - 4.8, 0.3);
  earB.rbox(13.6, 1.8, 2.36, 0.3, M.acousticMesh, -1.5, H / 2 - 4.8, 0.3);
  earB.cyl(0.85, 2.35, M.whiteMembrane, 7.6, H / 2 - 4.8, 0.3);
  earB.rbox(3.8, 5.2, 0.28, 0.3, M.kapton, -14.2, H / 2 - 7.8, -0.35);
  earB.rbox(2.0, 1.6, 0.45, 0.2, M.epoxy, -14.2, H / 2 - 6.8, -0.42);
  earB.rbox(1.0, 0.6, 0.26, 0.08, M.ceramicCap, -14.2, H / 2 - 8.6, -0.4);
  earB.rbox(3.4, 1.4, 0.44, 0.2, M.darkHousing, -14.2, H / 2 - 10.6, -0.42);
  earB.box(2.8, 1.0, 0.5, M.gold, -14.2, H / 2 - 10.6, -0.44);
  const earpiece = earB.build('earpiece', { partId: 'earpiece' });
  earpiece.userData.explodeZ = -5.5;
  modules.push(earpiece);

  // 2. TrueDepth / Face ID Sensor Array (Welded Steel EMI Cage + Flood + 12MP VCM + VCSEL Prism)
  const tdB = new Builder();
  const tdY = H / 2 - 12.2;
  tdB.rbox(20.0, 7.6, 1.8, 0.9, M.steel, -1.5, tdY, 0.55);
  tdB.rbox(18.6, 6.4, 1.9, 0.6, M.steelDark, -1.5, tdY, 0.55);
  // IR Flood Illuminator + copper VCM ring + 12MP AF Selfie + Dot Projector optical block
  tdB.rbox(5.6, 5.6, 2.0, 0.6, M.darkHousing, -7.2, tdY, 0.5);
  tdB.cyl(2.1, 2.08, M.copper, -7.2, tdY, 0.5);
  tdB.cyl(1.6, 2.14, M.lensGlass, -7.2, tdY, 0.5);
  tdB.rbox(5.2, 5.2, 2.0, 0.5, M.darkHousing, -1.2, tdY, 0.5);
  tdB.cyl(1.55, 2.06, M.steelDark, -1.2, tdY, 0.5);
  tdB.cyl(1.3, 2.12, M.sapphireCap, -1.2, tdY, 0.5);
  tdB.rbox(5.6, 5.6, 2.05, 0.6, M.darkHousing, 4.8, tdY, 0.5);
  tdB.cyl(2.05, 2.12, M.copper, 4.8, tdY, 0.5);
  tdB.cyl(1.6, 2.18, M.prismGlass, 4.8, tdY, 0.5);
  // Stamped laser QR sticker + twin FPC flexes routed cleanly left of camera bay
  const tdTag = makeIcTexture('td-tag-hd', 'FACE ID', 'VCSEL · 12MP', '3D ARRAY', { apple: false });
  tdB.planeZ(5.2, 5.2, new THREE.MeshStandardMaterial({ map: tdTag, roughness: 0.45 }), -7.2, tdY, -0.58, { back: true });
  tdB.rbox(4.2, 11.5, 0.25, 0.4, M.copper, -8.5, tdY - 9.0, 0.2);
  tdB.rbox(3.8, 1.8, 0.42, 0.2, M.darkHousing, -8.5, tdY - 14.2, 0.18);
  tdB.box(3.2, 1.3, 0.48, M.gold, -8.5, tdY - 14.2, 0.16);
  tdB.rbox(3.6, 10.5, 0.25, 0.4, M.kapton, -2.5, tdY - 8.5, 0.2);
  tdB.box(2.8, 1.3, 0.46, M.gold, -2.5, tdY - 13.2, 0.16);
  const truedepth = tdB.build('truedepth', { partId: 'truedepth' });
  truedepth.userData.explodeZ = -7.5;
  modules.push(truedepth);

  // 3. Internal Triple-Camera Uni-Body Bracket + Quad OIS Coils + 5x Folded Tetraprism Block
  // Positioned cleanly in the upper-right camera bay (clear of TrueDepth & wall)
  const camModB = new Builder();
  const cmX = 22.8;
  const cmY = 56.5;
  // Right dual-sensor bracket (Main + Ultra Wide)
  camModB.rbox(20.0, 34.0, 2.7, 3.0, M.steel, cmX + 1.5, cmY, -0.35);
  camModB.rbox(18.6, 32.6, 2.8, 2.6, M.steelDark, cmX + 1.5, cmY, -0.4);
  // Left Telephoto wing cleanly below TrueDepth (y <= 64.5)
  camModB.rbox(15.0, 21.0, 2.7, 2.4, M.steel, cmX - 15.0, cmY - 3.5, -0.35);
  camModB.rbox(13.6, 19.6, 2.8, 2.0, M.steelDark, cmX - 15.0, cmY - 3.5, -0.4);
  // Spot-weld dimples on bracket corners
  for (const [wx, wy] of [[9.5, 13.5], [9.5, -13.5], [-19.5, -11.5], [-19.5, 4.5]]) {
    camModB.cyl(0.85, 2.85, M.steel, cmX + wx, cmY + wy, -0.4);
    camModB.cyl(0.4, 2.9, M.cavity, cmX + wx, cmY + wy, -0.4);
  }
  // 48MP Fusion Main sensor-shift OIS canister
  camModB.rbox(14.4, 14.4, 3.1, 1.4, M.darkHousing, cmX + 2.0, cmY + 8.4, -0.5);
  for (const [ox, oy] of [[-4.8, 0], [4.8, 0], [0, -4.8], [0, 4.8]]) {
    camModB.rbox(ox ? 1.8 : 5.2, oy ? 1.8 : 5.2, 3.18, 0.3, M.copper, cmX + 2.0 + ox, cmY + 8.4 + oy, -0.51);
  }
  camModB.cyl(5.0, 3.25, M.steel, cmX + 2.0, cmY + 8.4, -0.5);
  camModB.cyl(3.8, 3.36, M.lensGlass, cmX + 2.0, cmY + 8.4, -0.5);
  // 48MP Ultra Wide AF canister with copper coil collar
  camModB.rbox(13.0, 13.0, 2.95, 1.2, M.darkHousing, cmX + 2.0, cmY - 8.4, -0.45);
  camModB.cyl(4.8, 3.05, M.copper, cmX + 2.0, cmY - 8.4, -0.45);
  camModB.cyl(4.2, 3.15, M.steel, cmX + 2.0, cmY - 8.4, -0.45);
  camModB.cyl(3.1, 3.22, M.lensGlass, cmX + 2.0, cmY - 8.4, -0.45);
  // 12MP 5x Tetraprism Folded Telephoto chamber
  camModB.rbox(12.4, 18.0, 3.0, 1.2, M.steel, cmX - 15.0, cmY - 3.5, -0.48);
  camModB.rbox(6.8, 6.8, 3.15, 0.5, M.darkHousing, cmX - 15.0, cmY - 1.0, -0.48);
  camModB.rbox(4.8, 4.8, 3.25, 0.3, M.prismGlass, cmX - 15.0, cmY - 1.0, -0.48);
  camModB.rbox(2.0, 7.5, 3.1, 0.3, M.copper, cmX - 19.2, cmY - 6.0, -0.48);
  const camTag = makeIcTexture('cam-mod-tag', '48MP · 5×', 'TETRAPRISM', 'SENSOR-SHIFT', { apple: false });
  camModB.planeZ(8.8, 8.8, new THREE.MeshStandardMaterial({ map: camTag, roughness: 0.4 }), cmX - 15.0, cmY - 8.2, -2.02, { back: true });
  // Triple curved FPC flexes with gold connectors routing left toward logic board
  for (let i = 0; i < 3; i++) {
    camModB.rbox(10.0, 3.2, 0.28, 0.3, M.kapton, cmX - 27.2, cmY - 10 + i * 6.5, -0.6);
    camModB.rbox(4.0, 3.0, 0.38, 0.3, M.copper, cmX - 25.0, cmY - 10 + i * 6.5, -0.62);
    camModB.rbox(2.2, 3.4, 0.46, 0.2, M.darkHousing, cmX - 31.8, cmY - 10 + i * 6.5, -0.62);
    camModB.box(1.6, 2.9, 0.52, M.gold, cmX - 31.8, cmY - 10 + i * 6.5, -0.64);
  }
  const camModule = camModB.build('camera-modules', { partId: 'camera_modules' });
  camModule.userData.explodeZ = -14.0;
  modules.push(camModule);

  // 4. LiDAR VCSEL & True Tone Flash Internal Flex Module (sits cleanly behind camera/optics in rear layer)
  const lidarB = new Builder();
  const ldX = 5.6;
  const ldZ = -2.65;
  lidarB.rbox(6.2, 27.5, 0.85, 0.8, M.darkHousing, ldX, 56.9, ldZ);
  lidarB.cyl(2.5, 0.92, M.steel, ldX, 44.7, ldZ);
  lidarB.cyl(2.2, 0.98, M.lidar, ldX, 44.7, ldZ);
  lidarB.cyl(2.5, 0.92, M.steel, ldX, 69.1, ldZ);
  lidarB.cyl(2.2, 0.98, M.flash, ldX, 69.1, ldZ);
  lidarB.rbox(2.6, 3.0, 0.92, 0.3, M.epoxy, ldX, 56.9, ldZ);
  for (let i = 0; i < 3; i++) lidarB.rbox(1.0, 0.55, 0.95, 0.08, M.ceramicCap, ldX, 52.5 + i * 4.4, ldZ);
  lidarB.rbox(10.5, 2.6, 0.25, 0.3, M.kapton, ldX - 8.5, 44.7, ldZ + 0.15);
  lidarB.rbox(2.0, 2.6, 0.42, 0.2, M.darkHousing, ldX - 13.5, 44.7, ldZ + 0.15);
  lidarB.box(1.5, 2.2, 0.48, M.gold, ldX - 13.5, 44.7, ldZ + 0.15);
  const lidarFlex = lidarB.build('lidar-flex', { partId: 'lidar_flex' });
  lidarFlex.userData.explodeZ = -17.5;
  modules.push(lidarFlex);

  // 5. Stacked Dual-Layer Logic Board (ENIG BGA PCB, Gold Sandwich Interposer, A18 Pro, Kioxia, SDX71M, U2, SMDs)
  const logicB = new Builder();
  const lbX = -20.5;
  const lbY = 20.0;
  const lbW = 21.0;
  const lbH = 56.0;
  const pcbTex = canvasTex('logic-pcb-uhd', 1024, 2048, (ctx, w, h) => {
    ctx.fillStyle = '#0c1318';
    ctx.fillRect(0, 0, w, h);
    // Fine copper internal differential trace routing lines
    ctx.strokeStyle = '#18303b';
    ctx.lineWidth = 3.5;
    for (let i = 48; i < w - 48; i += 22) {
      ctx.beginPath();
      ctx.moveTo(i, 40);
      ctx.lineTo(i + ((i % 44) - 22) * 0.4, h * 0.48);
      ctx.lineTo(i, h - 40);
      ctx.stroke();
    }
    // Micro-via grid arrays
    ctx.fillStyle = '#254a57';
    for (let y = 80; y < h - 80; y += 34) {
      for (let x = 70; x < w - 70; x += 38) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Perimeter ENIG gold sandwich solder pads & ground fiducials
    ctx.fillStyle = '#d6b058';
    for (let y = 44; y < h - 44; y += 28) {
      ctx.fillRect(16, y, 16, 14);
      ctx.fillRect(w - 32, y, 16, 14);
    }
    for (let x = 44; x < w - 44; x += 32) {
      ctx.fillRect(x, 16, 16, 14);
      ctx.fillRect(x, h - 30, 16, 14);
    }
    // Component silkscreen designations + Apple PCB serial + DataMatrix QR
    ctx.fillStyle = 'rgba(226, 232, 238, 0.62)';
    ctx.font = '700 28px monospace';
    ctx.fillText('820-03188-A', 64, 72);
    ctx.font = '600 18px monospace';
    ctx.fillText('U1000 · J4100 · L2200', 64, 102);
    drawQrMatrix(ctx, w - 160, 44, 96, 'rgba(226, 232, 238, 0.72)', 91);
  });
  const pcbTopMat = new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.32, metalness: 0.25 });

  logicB.rbox(lbW, lbH, 2.25, 1.5, M.pcb, lbX, lbY, -0.15);
  // Visible gold/tin-silver sandwich interposer seam along the PCB perimeter
  const interShape = rrShape(lbW + 0.2, lbH + 0.2, 1.5);
  interShape.holes.push(rrShape(lbW - 1.4, lbH - 1.4, 1.1));
  logicB.extrudeZ(interShape, 0.42, M.gold, lbX, lbY, -0.35, { seg: 12 });
  logicB.planeZ(lbW - 0.8, lbH - 1.4, pcbTopMat, lbX, lbY, -1.29, { back: true });
  logicB.planeZ(lbW - 0.8, lbH - 1.4, pcbTopMat, lbX, lbY, 0.99);

  // Apple A18 Pro SoC (silicon/package die + chamfer + gold decoupling cap ring)
  const socW = 13.0;
  const socH = 13.0;
  const socY = lbY + 10.0;
  logicB.rbox(socW + 0.8, socH + 0.8, 0.35, 0.3, M.graphite, lbX + 0.4, socY, -1.35);
  logicB.rbox(socW, socH, 0.95, 0.4, M.epoxy, lbX + 0.4, socY, -1.62);
  const socTex = makeIcTexture('ic-a18pro-uhd', 'A18 PRO', '3NM · APL1V07', '6C CPU · 16C NPU');
  logicB.planeZ(socW - 0.6, socH - 0.6, new THREE.MeshStandardMaterial({ map: socTex, roughness: 0.36 }), lbX + 0.4, socY, -2.11, { back: true });
  // 0201 tan ceramic MLCC decoupling capacitors ringing A18 Pro
  for (let i = 0; i < 6; i++) {
    logicB.rbox(0.85, 0.48, 0.34, 0.06, M.ceramicCap, lbX - 7.0, socY - 5.2 + i * 2.1, -1.4);
    logicB.rbox(0.85, 0.48, 0.34, 0.06, M.ceramicCap, lbX + 7.8, socY - 5.2 + i * 2.1, -1.4);
  }

  // 8GB LPDDR5X + Kioxia 3D TLC NVMe NAND IC
  const nandY = lbY - 4.0;
  logicB.rbox(11.6, 10.8, 0.85, 0.35, M.epoxy, lbX - 0.4, nandY, -1.55);
  const nandTex = makeIcTexture('ic-nand-uhd', 'KIOXIA NAND', 'LPDDR5X 8GB', '3D TLC NVMe');
  logicB.planeZ(10.8, 10.0, new THREE.MeshStandardMaterial({ map: nandTex, roughness: 0.4 }), lbX - 0.4, nandY, -1.99, { back: true });

  // Broadcom BCM4399 Wi-Fi 7 / BT + Apple U2 Ultra-Wideband IC inside stainless EMI shield frame
  const uwbY = lbY + 21.5;
  logicB.rbox(9.4, 7.6, 0.84, 0.3, M.steel, lbX - 1.2, uwbY, -1.5);
  const uwbTex = makeIcTexture('ic-bcm4399-uhd', 'BCM4399 · U2', 'WIFI 7 · BT 5.3', 'UWB · THREAD');
  logicB.planeZ(8.4, 6.6, new THREE.MeshStandardMaterial({ map: uwbTex, roughness: 0.32, metalness: 0.45 }), lbX - 1.2, uwbY, -1.94, { back: true });

  // Qualcomm SDX71M-000 5G Modem + Skyworks SKY58440 RF under brushed RF EMI shield can
  const rfY = lbY - 17.5;
  logicB.rbox(16.0, 12.6, 0.98, 0.5, M.steel, lbX + 0.2, rfY, -1.6);
  const rfTex = makeIcTexture('ic-sdx71m-uhd', 'SDX71M-000', 'QUALCOMM 5G', 'SKY58440 RF');
  logicB.planeZ(12.2, 9.6, new THREE.MeshStandardMaterial({ map: rfTex, roughness: 0.34, metalness: 0.45 }), lbX + 0.2, rfY, -2.11, { back: true });

  // Wire-wound Ferrite Power Inductors (with silver end caps!), PMIC die & Brass U.FL Coax Jacks
  for (let i = 0; i < 6; i++) {
    const py = lbY - 10 + i * 4.8;
    logicB.rbox(2.0, 1.3, 0.58, 0.14, M.ferrite, lbX - 8.2, py, -1.44);
    logicB.box(0.3, 1.3, 0.58, M.steel, lbX - 9.0, py, -1.44);
    logicB.box(0.3, 1.3, 0.58, M.steel, lbX - 7.4, py, -1.44);
    logicB.rbox(1.4, 0.85, 0.42, 0.1, M.ceramicCap, lbX + 7.6, py, -1.38);
  }
  // Apple/STMicro PMIC dies on lower edge
  logicB.rbox(4.2, 4.2, 0.56, 0.2, M.epoxy, lbX + 6.4, lbY + 16.0, -1.44);
  logicB.rbox(3.2, 3.2, 0.52, 0.2, M.epoxy, lbX - 7.0, lbY + 21.5, -1.42);
  // Twin brass U.FL coaxial RF sockets
  for (const [ux, uy] of [[lbX + 8.0, lbY - 18.0], [lbX + 8.0, lbY - 21.5]]) {
    logicB.cyl(0.85, 0.65, M.brass, ux, uy, -1.46);
    logicB.cyl(0.3, 0.72, M.gold, ux, uy, -1.46);
  }
  // Detailed B2B mezzanine connectors (dark insulator housing + recessed gold spring pins)
  for (let i = 0; i < 4; i++) {
    const cx = lbX - 5.4 + i * 3.8;
    logicB.rbox(3.5, 1.85, 0.58, 0.15, M.darkHousing, cx, lbY - 25.4, -1.42);
    logicB.box(3.0, 1.25, 0.64, M.gold, cx, lbY - 25.4, -1.44);
  }
  for (let i = 0; i < 2; i++) {
    logicB.rbox(1.85, 4.0, 0.58, 0.15, M.darkHousing, lbX + 8.8, lbY + 2.5 + i * 6.0, -1.42);
    logicB.box(1.25, 3.4, 0.64, M.gold, lbX + 8.8, lbY + 2.5 + i * 6.0, -1.44);
  }
  const logicBoard = logicB.build('logic-board', { partId: 'logic_board' });
  logicBoard.userData.explodeZ = -9.5;
  modules.push(logicBoard);

  // 6. SIM Card Reader / eSIM Shielded Cage Module (cleanly seated below logic board at y=-18)
  const simB = new Builder();
  const simX = -25.0;
  const simY = -18.0;
  simB.rbox(12.6, 15.6, 2.0, 0.8, M.steel, simX, simY, -0.35);
  simB.rbox(9.8, 12.8, 2.1, 0.4, M.darkHousing, simX, simY, -0.35);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      simB.rbox(1.1, 2.4, 2.18, 0.15, M.gold, simX - 2.0 + r * 4.0, simY - 3.0 + c * 3.0, -0.35);
    }
  }
  simB.rbox(2.2, 2.2, 2.22, 0.2, M.epoxy, simX + 3.2, simY + 3.6, -0.35);
  simB.rbox(3.8, 6.2, 0.28, 0.3, M.copper, simX + 3.6, simY + 7.2, -0.8);
  simB.rbox(2.6, 1.6, 0.42, 0.2, M.darkHousing, simX + 3.6, simY + 9.4, -0.82);
  simB.box(2.0, 1.1, 0.48, M.gold, simX + 3.6, simY + 9.4, -0.84);
  const simReader = simB.build('sim-esim', { partId: 'sim_esim' });
  simReader.userData.explodeZ = -7.5;
  modules.push(simReader);

  // 7. 5G mmWave Phased-Array Antenna (4 Gold Dipole Patches) + Twin Coax Lines & Brass U.FL Plugs
  const antB = new Builder();
  antB.rbox(2.6, 20.0, 2.0, 0.6, M.pcb, -W / 2 + 4.4, -38.0, -0.2);
  for (let i = 0; i < 4; i++) {
    antB.rbox(1.8, 3.4, 2.16, 0.3, M.gold, -W / 2 + 4.4, -44.8 + i * 4.5, -0.2);
  }
  antB.cyl(0.6, 2.18, M.brass, -W / 2 + 4.4, -29.2, -0.3);
  const coaxCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-W / 2 + 4.8, -28.0, -1.55),
    new THREE.Vector3(-W / 2 + 4.5, -10.0, -1.55),
    new THREE.Vector3(-W / 2 + 6.8, -5.5, -1.45),
  ]);
  antB.geo(new THREE.TubeGeometry(coaxCurve, 22, 0.42, 8, false), M.coax);
  const coax2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-W / 2 + 4.2, -28.2, -1.85),
    new THREE.Vector3(-W / 2 + 4.0, -12.0, -1.85),
    new THREE.Vector3(-W / 2 + 6.2, -6.5, -1.65),
  ]);
  antB.geo(new THREE.TubeGeometry(coax2Curve, 22, 0.38, 8, false), M.ribbonBlue);
  antB.cyl(0.68, 0.5, M.brass, -W / 2 + 6.8, -5.5, -1.45);
  antB.cyl(0.65, 0.5, M.brass, -W / 2 + 6.2, -6.5, -1.65);
  const antenna5g = antB.build('antenna-5g', { partId: 'antenna_5g' });
  antenna5g.userData.explodeZ = -6.0;
  modules.push(antenna5g);

  // 8. Right-Rail Side & Camera Control Flex (Force IC, Stiffener, Snaptron Dome, SMDs)
  const rFlexB = new Builder();
  rFlexB.rbox(2.2, 68.5, 0.35, 0.3, M.kapton, W / 2 - 4.0, -4.0, -0.4);
  rFlexB.rbox(2.5, 14.5, 1.45, 0.4, M.steel, W / 2 - 4.0, -H / 2 + 44.5, -0.2);
  rFlexB.rbox(1.8, 4.2, 1.62, 0.25, M.epoxy, W / 2 - 4.0, -H / 2 + 44.5, -0.22);
  rFlexB.cyl(1.1, 1.32, M.steel, W / 2 - 4.0, H / 2 - 55.0, -0.2);
  rFlexB.rbox(2.4, 1.4, 0.48, 0.2, M.gold, W / 2 - 4.4, 24.0, -0.45);
  const btnFlex = rFlexB.build('btn-flex', { partId: 'btn_flex' });
  btnFlex.userData.explodeZ = -5.0;
  modules.push(btnFlex);

  // 9. Left-Rail Action & Volume Tactile Dome Switch Flex
  const lFlexB = new Builder();
  lFlexB.rbox(2.2, 44.5, 0.35, 0.3, M.kapton, -W / 2 + 4.0, H / 2 - 52.5, -0.4);
  for (const by of [H / 2 - 36.5, H / 2 - 51.5, H / 2 - 68.5]) {
    lFlexB.rbox(2.1, 5.2, 1.0, 0.3, M.steelDark, -W / 2 + 4.0, by, -0.2);
    lFlexB.cyl(1.0, 1.25, M.steel, -W / 2 + 4.0, by, -0.2);
  }
  const volFlex = lFlexB.build('vol-flex', { partId: 'vol_flex' });
  volFlex.userData.explodeZ = -5.0;
  modules.push(volFlex);

  // 10. Crimped Foil-Pouch L-Shaped Li-Ion Battery (4,685 mAh · 18.17 Wh · Kapton BMS PCB · Stretch Tabs)
  const batB = new Builder();
  const batW = 39.0;
  const batH = 77.0;
  const batX = 13.0;
  const batY = -7.0;
  // Heat-sealed crimped pouch perimeter flange + metallic-sheen black pouch body
  batB.rbox(batW + 1.4, batH + 1.4, 0.55, 2.6, M.batteryFoil, batX, batY, -0.1);
  batB.rbox(batW, batH, 4.15, 2.4, M.batteryFoil, batX, batY, -0.1);
  batB.rbox(12.8, 19.8, 0.55, 2.4, M.batteryFoil, -13.2, -37.2, -0.1);
  batB.rbox(12.0, 19.0, 4.15, 2.2, M.batteryFoil, -13.2, -37.2, -0.1);
  // Top BMS protection PCB strip wrapped in translucent amber Kapton with MOSFET ICs
  batB.rbox(batW - 4.0, 5.8, 1.1, 0.5, M.kapton, batX, batY + batH / 2 - 2.6, -1.9);
  for (let i = 0; i < 4; i++) {
    batB.rbox(2.4, 1.8, 0.5, 0.15, M.epoxy, batX - 10 + i * 6.5, batY + batH / 2 - 2.6, -2.35);
  }
  // Twin pleated white stretch-release adhesive pull tabs folding cleanly inside battery bay
  const pullMat = new THREE.MeshStandardMaterial({ color: 0xeae8e1, roughness: 0.65 });
  batB.rbox(5.0, 6.2, 0.25, 0.3, pullMat, batX - 9.0, batY - batH / 2 - 1.4, -2.0);
  batB.rbox(5.0, 6.2, 0.25, 0.3, pullMat, batX + 9.0, batY - batH / 2 - 1.4, -2.0);
  batB.rbox(4.6, 11.5, 0.3, 0.4, M.kapton, -9.8, -22.0, -1.8);
  batB.rbox(4.0, 1.8, 0.44, 0.2, M.darkHousing, -9.8, -17.0, -1.82);
  batB.box(3.4, 1.2, 0.5, M.gold, -9.8, -17.0, -1.84);

  const batTex = canvasTex('battery-label-uhd', 1024, 2048, (ctx, w, h) => {
    ctx.fillStyle = '#15171b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    drawAppleMark(ctx, w / 2, 240, 2.2, '#9297a0');
    drawQrMatrix(ctx, w - 196, 84, 120, 'rgba(216,220,226,0.7)', 41);
    ctx.fillStyle = '#d6dae0';
    ctx.textAlign = 'center';
    ctx.font = '700 54px -apple-system, sans-serif';
    ctx.fillText('Li-ion Polymer Battery', w / 2, 460);
    ctx.font = '600 44px monospace';
    ctx.fillStyle = '#a8aeb8';
    ctx.fillText('3.88V ⎓ 18.17Wh', w / 2, 555);
    ctx.fillText('4,685 mAh', w / 2, 622);
    ctx.font = '500 30px monospace';
    ctx.fillStyle = '#858b94';
    ctx.fillText('MODEL A3295 · STRETCH-RELEASE ADHESIVE', w / 2, 740);
    ctx.fillText('AUTHORIZED SERVICE PROVIDER ONLY', w / 2, 792);
    // Caution flame/puncture triangle + CE / Recycling marks
    ctx.strokeStyle = '#d6a84c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w / 2, 980);
    ctx.lineTo(w / 2 + 76, 1110);
    ctx.lineTo(w / 2 - 76, 1110);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#d6a84c';
    ctx.font = '800 64px sans-serif';
    ctx.fillText('!', w / 2, 1085);
    ctx.fillStyle = '#858b94';
    ctx.font = '700 42px sans-serif';
    ctx.fillText('CE   UKCA   UL   ♻   Li-ion', w / 2, 1260);
  });
  batB.planeZ(batW - 4, batH - 8, new THREE.MeshStandardMaterial({ map: batTex, roughness: 0.42, metalness: 0.16 }), batX, batY - 1.5, -2.19, { back: true });
  batB.planeZ(batW - 4, batH - 8, new THREE.MeshStandardMaterial({ map: batTex, roughness: 0.42, metalness: 0.16 }), batX, batY - 1.5, 1.99);
  const battery = batB.build('battery', { partId: 'battery' });
  battery.userData.explodeZ = -11.5;
  modules.push(battery);

  // 11. Taptic Engine (CNC Anodized Housing + Dual Copper Coils + Neodymium Magnet + Tungsten Mass + Shock Bumpers)
  const tapB = new Builder();
  tapB.rbox(27.0, 12.4, 3.55, 1.0, M.darkHousing, -17.5, -61.5, -0.1);
  tapB.rbox(22.0, 9.2, 3.65, 0.6, M.steelDark, -17.5, -61.5, -0.1);
  // Dual wound copper coils + central tungsten inertial weight + corner elastomer bumpers
  for (const cx of [-22.4, -12.6]) {
    tapB.rbox(6.6, 4.6, 3.74, 0.4, M.copper, cx, -61.5, -0.1);
  }
  tapB.rbox(4.2, 5.4, 3.78, 0.3, M.steel, -17.5, -61.5, -0.1);
  for (const sx of [-1, 1]) tapB.rbox(1.4, 8.6, 3.68, 0.3, M.foamPad, -17.5 + sx * 12.4, -61.5, -0.1);
  tapB.rbox(4.0, 6.0, 0.3, 0.3, M.kapton, -27.5, -56.0, -0.4);
  tapB.box(2.8, 1.2, 0.42, M.gold, -27.5, -53.2, -0.44);
  const taptic = tapB.build('taptic-engine', { partId: 'taptic' });
  taptic.userData.explodeZ = -7.5;
  modules.push(taptic);

  // 12. Bottom Acoustic Loudspeaker Box (Cone Diaphragm + Voice Coil + Gore Barometric Vent + Pogo Pins)
  const spkB = new Builder();
  spkB.rbox(27.0, 13.8, 3.65, 1.2, M.darkHousing, 19.5, -62.0, -0.1);
  spkB.cyl(4.8, 3.72, M.steel, 18.0, -62.0, -0.1);
  spkB.cyl(3.9, 3.78, M.cavity, 18.0, -62.0, -0.1);
  spkB.cyl(1.8, 3.84, M.copper, 18.0, -62.0, -0.1);
  // White acoustic pressure relief mesh window + IP68 port gasket + spring pogo contacts
  spkB.rbox(4.2, 2.2, 3.72, 0.4, M.whiteMembrane, 27.5, -61.5, -0.1);
  spkB.rbox(5.4, 2.0, 0.42, 0.2, M.foamPad, 22.0, -68.0, -0.5);
  for (const gx of [-1.2, 1.2]) spkB.cyl(0.55, 0.45, M.gold, 11.0 + gx, -56.0, -1.9);
  const speaker = spkB.build('speaker-box', { partId: 'speaker' });
  speaker.userData.explodeZ = -7.5;
  modules.push(speaker);

  // 13. USB-C Receptacle (24 Gold Pins + Orange IP68 O-Ring Seal + Twin MEMS Mics + Charging Controller)
  const usbB = new Builder();
  const yBot = -H / 2 + 0.1;
  const usbShell = stadiumShape(9.2, 3.3);
  const usbMouth = stadiumShape(8.3, 2.5);
  usbShell.holes.push(usbMouth);
  const shellGeo = new THREE.ExtrudeGeometry(usbShell, { depth: 1.8, bevelEnabled: false, curveSegments: 16 });
  shellGeo.rotateX(Math.PI / 2);
  usbB.geo(shellGeo, M.titanium, 0, yBot + 1.6, 0);

  // Waterproof bright orange silicone O-ring collar around USB-C neck
  const sealShape = stadiumShape(9.8, 3.9);
  sealShape.holes.push(stadiumShape(9.0, 3.1));
  const sealGeo = new THREE.ExtrudeGeometry(sealShape, { depth: 0.7, bevelEnabled: false, curveSegments: 16 });
  sealGeo.rotateX(Math.PI / 2);
  usbB.geo(sealGeo, M.orangeSilicone, 0, yBot + 2.4, 0);

  const cavGeo = new THREE.ExtrudeGeometry(usbMouth, { depth: 5.5, bevelEnabled: false, curveSegments: 16 });
  cavGeo.rotateX(Math.PI / 2);
  usbB.geo(cavGeo, M.cavity, 0, yBot + 5.3, 0);

  usbB.rbox(6.4, 4.4, 0.72, 0.25, M.darkHousing, 0, yBot + 2.6, 0);
  for (let i = -5; i <= 5; i++) usbB.box(0.24, 2.4, 0.82, M.gold, i * 0.5, yBot + 2.2, 0);
  usbB.rbox(11.5, 7.2, 2.85, 0.8, M.darkHousing, 0, yBot + 4.8, 0);
  // Dual screw-mount ears + MEMS microphone cans + Kapton flex & gold header routed cleanly between taptic and speaker
  for (const sx of [-1, 1]) {
    usbB.rbox(2.4, 2.2, 1.4, 0.4, M.steel, sx * 6.8, yBot + 3.6, -0.2);
    usbB.rbox(2.2, 2.2, 1.2, 0.3, M.steel, sx * 10.2, yBot + 3.2, -0.2);
  }
  usbB.rbox(5.0, 19.5, 0.3, 0.4, M.kapton, 0.5, yBot + 15.0, -0.5);
  usbB.rbox(2.6, 2.6, 0.55, 0.2, M.epoxy, 0.5, yBot + 13.0, -0.58);
  usbB.rbox(4.0, 1.8, 0.44, 0.2, M.darkHousing, 0.5, yBot + 23.5, -0.52);
  usbB.box(3.4, 1.3, 0.5, M.gold, 0.5, yBot + 23.5, -0.54);
  const usbc = usbB.build('usbc-flex', { partId: 'usbc' });
  usbc.userData.explodeZ = -5.5;
  modules.push(usbc);

  // 14. Lower Diversity Antenna & White Barometric Pressure Vent Membrane
  const lowAntB = new Builder();
  lowAntB.rbox(14.0, 4.6, 2.45, 0.8, M.darkHousing, -21.5, -H / 2 + 6.8, -0.2);
  lowAntB.rbox(6.2, 2.6, 2.55, 0.4, M.steel, -24.8, -H / 2 + 6.8, -0.2);
  lowAntB.cyl(1.1, 2.6, M.whiteMembrane, -17.5, -H / 2 + 6.8, -0.2);
  lowAntB.rbox(3.2, 1.2, 2.52, 0.2, M.gold, -20.5, -H / 2 + 8.0, -0.2);
  const lowerAnt = lowAntB.build('lower-antenna', { partId: 'lower_antenna' });
  lowerAnt.userData.explodeZ = -6.0;
  modules.push(lowerAnt);

  return modules;
}

/**
 * Build a photoreal Pro Camera lens barrel with stepped baffles, aperture blades ring,
 * folded prism block (5× Tetraprism), iridescent AR-coated optical element & sapphire cover glass.
 */
function addProLens(B, M, cx, cy, zBase, outerR = 8.2, height = 2.45, { prism = false } = {}) {
  const bezelPts = [
    [outerR + 0.42, 0],
    [outerR + 0.42, height * 0.45],
    [outerR, height * 0.92],
    [outerR - 0.5, height],
    [outerR - 1.05, height],
    [outerR - 1.05, height * 0.25],
  ];
  B.latheZ(bezelPts, M.ringMetal, cx, cy, zBase - height, 48);

  const bafflePts = [
    [outerR - 1.05, height * 0.25],
    [outerR - 1.05, height * 0.9],
    [outerR - 1.9, height * 0.72],
    [outerR - 2.6, height * 0.5],
    [outerR - 3.6, height * 0.3],
    [outerR - 4.4, height * 0.28],
    [0.01, height * 0.25],
  ];
  B.latheZ(bafflePts, M.cavity, cx, cy, zBase - height, 40);

  if (prism) {
    // 5x Tetraprism distinctive rectangular optical entrance window + angled internal prism block
    const maskOuter = rrShape((outerR - 1.3) * 2, (outerR - 1.3) * 2, outerR - 1.3);
    maskOuter.holes.push(rrShape(5.2, 4.4, 0.55));
    B.extrudeBack(maskOuter, 0.28, M.cavity, cx, cy, zBase - height * 0.52, { seg: 20 });
    B.rbox(4.8, 4.0, 0.32, 0.3, M.prismGlass, cx, cy, zBase - height * 0.65);
    B.rbox(4.0, 1.2, 0.14, 0.2, M.steelDark, cx, cy + 1.4, zBase - height * 0.72);
  } else {
    // Chamfered stainless optical diaphragm collar + iridescent glass optical element
    B.cyl(outerR - 2.9, 0.18, M.steelDark, cx, cy, zBase - height * 0.68, { seg: 36 });
    B.cyl(outerR - 3.55, 0.22, M.cavity, cx, cy, zBase - height * 0.72, { seg: 32 });
    B.lensDome(outerR - 2.2, 0.55, M.lensGlass, cx, cy, zBase - height * 0.62, { back: true, seg: 32 });
  }

  // Outer clear curved sapphire lens cover for dual parallax reflections
  B.lensDome(outerR - 1.12, 0.45, M.sapphireCover, cx, cy, zBase - height + 0.14, { back: true, seg: 32 });
}

/** Build Back Glass (with Graphite Sheet + Service QR Label), Bifilar MagSafe Array, and Pro Camera Plateau. */
export function buildBackAndCameras(M, { W, H, D, R }) {
  const zBack = -D / 2;
  const glassT = 0.7;

  // 1. Matte Back Glass + Apple Logo + Crinkled Graphite Thermal Sheet + Inner Service Sticker
  const backB = new Builder();
  backB.extrudeBack(rrShape(W - 1.6, H - 1.6, Math.max(2, R - 0.8)), glassT, M.backGlass, 0, 0, zBack + glassT, { bevel: 0.14, seg: 20 });
  backB.rbox(W - 9.0, H - 56.0, 0.14, 4, M.graphiteSheet, 0, -14.0, zBack + glassT + 0.08);
  // Perimeter IP68 black adhesive lip + copper EMI grounding finger tabs on inner glass edge
  const bgGask = rrShape(W - 1.6, H - 1.6, R - 0.8);
  bgGask.holes.push(rrShape(W - 3.6, H - 3.6, R - 1.8));
  backB.extrudeZ(bgGask, 0.16, M.foamPad, 0, 0, zBack + glassT + 0.01, { seg: 14 });
  for (const gy of [-48, -10, 28]) {
    backB.rbox(1.6, 5.0, 0.18, 0.2, M.copper, -W / 2 + 2.4, gy, zBack + glassT + 0.12);
  }
  const bgTag = canvasTex('back-glass-sticker', 512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#e6e5df';
    ctx.fillRect(0, 0, w, h);
    drawQrMatrix(ctx, 16, 16, 96, '#14161a', 55);
    ctx.fillStyle = '#181a1f';
    ctx.font = '700 26px monospace';
    ctx.fillText('BACK GLASS ASSY', 132, 48);
    ctx.font = '600 18px monospace';
    ctx.fillStyle = '#4e545c';
    ctx.fillText('821-04691-A  IP68  COIL READY', 132, 82);
  });
  backB.planeZ(26, 6.5, new THREE.MeshStandardMaterial({ map: bgTag, roughness: 0.6 }), 0, -54, zBack + glassT + 0.17, {});

  const logoTex = canvasTex(`apple-logo-hd|${M.finish.name}`, 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    drawAppleMark(ctx, w / 2, h / 2 + 6, 2.2, M.finish.logo);
  });
  const logoMat = new THREE.MeshStandardMaterial({
    map: logoTex,
    transparent: true,
    roughness: 0.14,
    metalness: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  logoMat.userData.noShadow = true;
  backB.planeZ(22, 22, logoMat, 0, 6, zBack - 0.02, { back: true });

  const backGlass = backB.build('back-glass', { partId: 'back_glass' });
  backGlass.userData.explodeZ = -26;

  // 2. MagSafe Bifilar Etched Copper Coil + 18 Chamfered NdFeB Magnet Blocks + Grounding Bridge
  const magB = new Builder();
  const magTex = canvasTex('magsafe-coil-uhd', 1024, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    // Ultra-fine radial etched copper spiral windings
    for (let r = 204; r <= 398; r += 8) {
      ctx.strokeStyle = r % 16 === 0 ? '#e3965b' : '#b86d36';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(240, 195, 130, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 408, 0, Math.PI * 2);
    ctx.stroke();
  });
  const magMat = new THREE.MeshStandardMaterial({
    map: magTex,
    transparent: true,
    roughness: 0.25,
    metalness: 0.9,
    side: THREE.DoubleSide,
  });
  const magCenterY = 2.0;
  magB.planeZ(56, 56, magMat, 0, magCenterY, zBack + glassT + 0.16, { back: true });
  magB.planeZ(56, 56, magMat, 0, magCenterY, zBack + glassT + 0.22);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    if (Math.abs(a - Math.PI * 1.5) < 0.28) continue;
    const r = 24.5;
    magB.rbox(5.6, 3.2, 0.48, 0.45, M.magnet, Math.cos(a) * r, magCenterY + Math.sin(a) * r, zBack + glassT + 0.2, (a * 180) / Math.PI + 90);
  }
  magB.rbox(3.4, 7.8, 0.48, 0.8, M.magnet, 0, magCenterY - 31.5, zBack + glassT + 0.2);
  magB.rbox(6.0, 14.5, 0.24, 0.3, M.kapton, -22.0, magCenterY + 14.0, zBack + glassT + 0.22);
  magB.rbox(3.4, 1.6, 0.36, 0.2, M.gold, -22.0, magCenterY + 7.5, zBack + glassT + 0.26);

  const magsafe = magB.build('magsafe-coil', { partId: 'magsafe' });
  magsafe.userData.explodeZ = -20;

  // 3. Exterior Camera Plateau + 3 Pro Lenses (with 5x Tetraprism!) + Flash + LiDAR + Acoustic Rear Mic Mesh
  const camB = new Builder();
  const platW = 39.2;
  const platH = 40.4;
  const platR = 8.4;
  const camPlatX = W / 2 - 4.4 - platW / 2;
  const camPlatY = H / 2 - 4.4 - platH / 2;
  const platD = 1.65;

  camB.extrudeBack(rrShape(platW, platH, platR), platD, M.plateauGlass, camPlatX, camPlatY, zBack, { bevel: 0.45, seg: 20 });

  const zPlat = zBack - platD;
  const leftColX = camPlatX + 9.8;
  const rightColX = camPlatX - 9.2;
  const topRowY = camPlatY + 9.8;
  const botRowY = camPlatY - 9.8;

  addProLens(camB, M, leftColX, topRowY, zPlat, 8.2, 2.45);
  addProLens(camB, M, leftColX, botRowY, zPlat, 8.2, 2.45);
  addProLens(camB, M, rightColX, camPlatY, zPlat, 8.2, 2.45, { prism: true });

  camB.cyl(3.0, 0.22, M.ringMetal, rightColX, topRowY + 2.4, zPlat - 0.05, { seg: 28 });
  camB.cyl(2.65, 0.26, M.flash, rightColX, topRowY + 2.4, zPlat - 0.08, { seg: 28 });
  camB.cyl(3.0, 0.22, M.ringMetal, rightColX, botRowY - 2.4, zPlat - 0.05, { seg: 28 });
  camB.cyl(2.65, 0.26, M.lidar, rightColX, botRowY - 2.4, zPlat - 0.08, { seg: 28 });
  camB.cyl(0.88, 0.22, M.steelDark, rightColX - 4.8, botRowY - 5.2, zPlat - 0.06, { seg: 16 });
  camB.cyl(0.6, 0.3, M.acousticMesh, rightColX - 4.8, botRowY - 5.2, zPlat - 0.08, { seg: 16 });

  const cameraIsland = camB.build('camera-island', { partId: 'camera_island' });
  cameraIsland.userData.explodeZ = -32;

  return { backGlass, magsafe, cameraIsland };
}
