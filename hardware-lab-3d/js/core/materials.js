import * as THREE from 'three';

export const FINISHES = {
  desert: {
    name: 'Desert Titanium',
    swatch: '#bfa387',
    rail: '#b5997d',
    backGlass: '#d8c4b0',
    bumpTint: '#ccb69f',
    ring: '#c2a68a',
    logo: '#b59779',
    antenna: '#8c7762',
  },
  natural: {
    name: 'Natural Titanium',
    swatch: '#9c9890',
    rail: '#9b978f',
    backGlass: '#b6b1a8',
    bumpTint: '#a6a198',
    ring: '#a19d95',
    logo: '#86827a',
    antenna: '#75716b',
  },
  white: {
    name: 'White Titanium',
    swatch: '#e0e0db',
    rail: '#d2d3ce',
    backGlass: '#ebeae5',
    bumpTint: '#deddd7',
    ring: '#d7d8d3',
    logo: '#b9b9b3',
    antenna: '#b5b5af',
  },
  black: {
    name: 'Black Titanium',
    swatch: '#303135',
    rail: '#2e3034',
    backGlass: '#1c1d20',
    bumpTint: '#25262a',
    ring: '#2c2d31',
    logo: '#3d3f44',
    antenna: '#17181b',
  },
};

const _cache = new Map();

export function seededRng(seed = 42) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Procedural ultra-fine brushed-metal roughness & micro-bump canvas texture. */
export function brushedMetalTex(w = 1024, h = 1024) {
  const k = `brushed-uhd|${w}|${h}`;
  if (_cache.has(k)) return _cache.get(k);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const rnd = seededRng(107);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y++) {
    const streak = 112 + Math.floor(Math.sin(y * 1.37) * 11 + Math.cos(y * 0.31) * 9 + (rnd() - 0.5) * 28);
    g.fillStyle = `rgb(${streak},${streak},${streak})`;
    g.fillRect(0, y, w, 1);
  }
  for (let i = 0; i < 650; i++) {
    const y = rnd() * h;
    const x = rnd() * w;
    const l = 60 + rnd() * 260;
    const v = 90 + Math.floor(rnd() * 65);
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    g.fillRect(x, y, l, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  t.anisotropy = 8;
  _cache.set(k, t);
  return t;
}

/** Woven carbon fiber pattern texture for drones, 3D printers, & chassis reinforcement. */
export function carbonWeaveTex(size = 256) {
  const k = `carbon-weave|${size}`;
  if (_cache.has(k)) return _cache.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const alt = ((x / cell + y / cell) | 0) % 2 === 0;
      g.fillStyle = alt ? '#1b1d22' : '#2a2d35';
      g.fillRect(x, y, cell, cell);
      g.fillStyle = alt ? '#23262e' : '#15171b';
      g.fillRect(x + 2, y + 2, cell - 4, cell - 4);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  t.anisotropy = 8;
  _cache.set(k, t);
  return t;
}

/** Fine pebble leather bump/roughness texture for cameras, Xiaomi Ultra, Oppo/Vivo flagships. */
export function leatherTex(size = 256) {
  const k = `leather|${size}`;
  if (_cache.has(k)) return _cache.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rnd = seededRng(517);
  g.fillStyle = '#7c7c7c';
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 650; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = 2.5 + rnd() * 5.0;
    const gr = g.createRadialGradient(x, y, 0.5, x, y, r);
    const hi = 138 + Math.floor(rnd() * 34);
    gr.addColorStop(0, `rgb(${hi},${hi},${hi})`);
    gr.addColorStop(1, 'rgb(96,96,96)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 7);
  t.anisotropy = 8;
  _cache.set(k, t);
  return t;
}

/** Subtle foil / graphite micro-crease normal & roughness texture. */
export function foilMicroTex(size = 512) {
  const k = `foil-micro|${size}`;
  if (_cache.has(k)) return _cache.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rnd = seededRng(311);
  g.fillStyle = '#7e7e7e';
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = 18 + rnd() * 75;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const v = rnd() < 0.5 ? 156 : 102;
    gr.addColorStop(0, `rgba(${v},${v},${v},0.16)`);
    gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 3);
  t.anisotropy = 8;
  _cache.set(k, t);
  return t;
}

/** Fine laser-perforated stainless steel acoustic speaker mesh texture. */
export function acousticMeshTex(size = 256) {
  const k = `acoustic-mesh|${size}`;
  if (_cache.has(k)) return _cache.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#5c6168';
  g.fillRect(0, 0, size, size);
  const step = 12;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const ox = (Math.round(y / step) % 2) * (step / 2);
      g.fillStyle = '#090a0c';
      g.beginPath();
      g.arc((x + ox) % size, y, 3.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1.5);
  t.anisotropy = 8;
  _cache.set(k, t);
  return t;
}

/** Subtle frosted micro-texture for color-infused matte back glass. */
export function frostedNoiseTex(size = 256) {
  const k = `frost-hd|${size}`;
  if (_cache.has(k)) return _cache.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rnd = seededRng(701);
  const id = g.createImageData(size, size);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = 108 + Math.floor(rnd() * 42);
    id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
    id.data[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 16);
  _cache.set(k, t);
  return t;
}

/** Cached CanvasTexture for crisp text labels, screens, battery decals, or optical textures. */
export function canvasTex(key, w, h, drawFn, { srgb = true, anisotropy = 8 } = {}) {
  if (_cache.has(key)) return _cache.get(key);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  _cache.set(key, tex);
  return tex;
}

/** Build full material set from either a FINISHES key or a custom finish descriptor object. */
export function createMaterialSet(finishKeyOrObj = 'desert') {
  const f = typeof finishKeyOrObj === 'object' && finishKeyOrObj
    ? finishKeyOrObj
    : (FINISHES[finishKeyOrObj] || FINISHES.desert);

  const brush = brushedMetalTex();
  const frost = frostedNoiseTex();
  const foil = foilMicroTex();
  const meshTex = acousticMeshTex();
  const carbon = carbonWeaveTex();
  const leather = leatherTex();

  const frameMetal = f.frameMetal ?? 0.96;
  const frameRough = f.frameRough ?? 0.22;
  const titanium = new THREE.MeshStandardMaterial({
    color: new THREE.Color(f.rail || '#9b978f').multiplyScalar(frameMetal > 0.5 ? 1.14 : 1.0),
    metalness: frameMetal,
    roughness: frameRough,
    roughnessMap: frameMetal > 0.4 ? brush : null,
    bumpMap: frameMetal > 0.4 ? brush : null,
    bumpScale: 0.016,
  });

  const ringMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color(f.ring || f.rail || '#a19d95').multiplyScalar(1.2),
    metalness: 0.95,
    roughness: 0.14,
  });

  const aluminumSub = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x9ea4ac).multiplyScalar(1.18),
    metalness: 0.92,
    roughness: 0.34,
    roughnessMap: brush,
    bumpMap: brush,
    bumpScale: 0.012,
  });

  const isLeather = f.backStyle === 'leather';
  const isCarbon = f.backStyle === 'carbon';
  const isGloss = f.backStyle === 'gloss';
  const isPlastic = f.backStyle === 'plastic';
  const backGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(f.backGlass || '#2c2f36'),
    map: isCarbon ? carbon : null,
    roughness: f.backRough ?? (isLeather ? 0.72 : isGloss ? 0.08 : isPlastic ? 0.55 : 0.36),
    roughnessMap: isLeather ? leather : isGloss || isPlastic ? null : frost,
    bumpMap: isLeather ? leather : isGloss || isPlastic ? null : frost,
    bumpScale: isLeather ? 0.06 : 0.007,
    metalness: f.backMetal ?? (isCarbon ? 0.22 : 0.03),
    clearcoat: isLeather || isPlastic ? 0.05 : (isGloss ? 1.0 : 0.78),
    clearcoatRoughness: isGloss ? 0.03 : 0.2,
  });

  const plateauGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(f.bumpTint || '#181a1f'),
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });

  const antennaBand = new THREE.MeshStandardMaterial({
    color: new THREE.Color(f.antenna || '#6b6f76'),
    roughness: 0.62,
    metalness: 0.04,
  });

  const logoMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color(f.logo || '#a2a7b0').multiplyScalar(1.22),
    metalness: 0.88,
    roughness: 0.14,
  });

  const frontGlass = new THREE.MeshPhysicalMaterial({
    color: 0x07080b,
    roughness: 0.04,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
  });

  const lensGlass = new THREE.MeshPhysicalMaterial({
    color: 0x05091c,
    roughness: 0.025,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 1.0,
    iridescenceIOR: 1.44,
    iridescenceThicknessRange: [190, 520],
  });

  const sapphireCover = new THREE.MeshPhysicalMaterial({
    color: 0x0b101d,
    roughness: 0.02,
    metalness: 0.05,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    depthWrite: false,
  });

  const sapphireCap = new THREE.MeshPhysicalMaterial({
    color: 0x151821,
    roughness: 0.06,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });

  const clearGlass = new THREE.MeshPhysicalMaterial({
    color: 0xcfe2f5,
    roughness: 0.05,
    metalness: 0.02,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const cavity = new THREE.MeshStandardMaterial({ color: 0x040406, roughness: 0.92, metalness: 0.0 });
  const darkHousing = new THREE.MeshStandardMaterial({ color: 0x131418, roughness: 0.44, metalness: 0.1 });
  const mattePlastic = new THREE.MeshStandardMaterial({ color: 0x24272e, roughness: 0.58, metalness: 0.06 });
  const lightPlastic = new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.34, metalness: 0.04 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.52, metalness: 0.28 });
  const foamPad = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.95, metalness: 0.0 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.85, metalness: 0.02 });
  const steel = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xcbd0d6).multiplyScalar(1.26), metalness: 0.95, roughness: 0.22 });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x62676f, metalness: 0.88, roughness: 0.32 });
  const copper = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xc87d46).multiplyScalar(1.28), metalness: 0.92, roughness: 0.26 });
  const kapton = new THREE.MeshPhysicalMaterial({ color: 0xc97b18, roughness: 0.26, metalness: 0.2, clearcoat: 0.7 });
  const gold = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xe3b857).multiplyScalar(1.32), metalness: 0.95, roughness: 0.2 });
  const epoxy = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.5, metalness: 0.04 });
  const pcb = new THREE.MeshPhysicalMaterial({ color: f.pcbColor || 0x0d151b, roughness: 0.34, metalness: 0.18, clearcoat: 0.38, clearcoatRoughness: 0.32 });
  const pcbGreen = new THREE.MeshPhysicalMaterial({ color: 0x0f3b26, roughness: 0.36, metalness: 0.16, clearcoat: 0.35 });
  const pcbRed = new THREE.MeshPhysicalMaterial({ color: 0x5c1118, roughness: 0.36, metalness: 0.16, clearcoat: 0.35 });
  const magnet = new THREE.MeshStandardMaterial({ color: 0x3b3e46, metalness: 0.84, roughness: 0.24 });
  const coax = new THREE.MeshStandardMaterial({ color: 0x1d1f24, roughness: 0.68, metalness: 0.05 });
  const ribbonBlue = new THREE.MeshStandardMaterial({ color: 0x2455a4, roughness: 0.35, metalness: 0.15 });
  const ceramicCap = new THREE.MeshStandardMaterial({ color: 0xc29864, roughness: 0.42, metalness: 0.08 });
  const ferrite = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.56, metalness: 0.22 });
  const orangeSilicone = new THREE.MeshStandardMaterial({ color: 0xe25824, roughness: 0.58, metalness: 0.02 });
  const whiteMembrane = new THREE.MeshStandardMaterial({ color: 0xecece6, roughness: 0.84, metalness: 0.0 });
  const brass = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xcfa54c).multiplyScalar(1.25), metalness: 0.94, roughness: 0.22 });
  const acousticMesh = new THREE.MeshStandardMaterial({ map: meshTex, bumpMap: meshTex, bumpScale: 0.06, metalness: 0.72, roughness: 0.38 });
  const carbonMat = new THREE.MeshPhysicalMaterial({ map: carbon, roughness: 0.36, metalness: 0.22, clearcoat: 0.55 });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(f.backGlass || '#26221e'),
    roughness: 0.72,
    roughnessMap: leather,
    bumpMap: leather,
    bumpScale: 0.07,
    metalness: 0.04,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: new THREE.Color(f.accent || '#ff6a2b'),
    roughness: 0.32,
    metalness: 0.45,
  });
  const ledEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color(f.ledColor || '#38bdf8'),
    emissive: new THREE.Color(f.ledColor || '#38bdf8'),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const batteryFoil = new THREE.MeshPhysicalMaterial({
    color: 0x17191e,
    roughness: 0.44,
    roughnessMap: foil,
    bumpMap: foil,
    bumpScale: 0.035,
    metalness: 0.26,
    clearcoat: 0.18,
    clearcoatRoughness: 0.42,
  });
  const graphiteSheet = new THREE.MeshStandardMaterial({
    color: 0x1d2026,
    roughness: 0.46,
    roughnessMap: foil,
    bumpMap: foil,
    bumpScale: 0.028,
    metalness: 0.36,
  });
  const prismGlass = new THREE.MeshPhysicalMaterial({
    color: 0x112038,
    roughness: 0.02,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 1.0,
    iridescenceIOR: 1.52,
    iridescenceThicknessRange: [220, 560],
  });

  const lidarTex = canvasTex('lidar-matrix-hd', 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0c0710';
    ctx.fillRect(0, 0, w, h);
    const rad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.45);
    rad.addColorStop(0, 'rgba(65, 22, 58, 0.75)');
    rad.addColorStop(0.65, 'rgba(26, 12, 32, 0.45)');
    rad.addColorStop(1, 'rgba(8, 6, 12, 0.95)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(140, 95, 165, 0.28)';
    for (let y = 26; y < h - 24; y += 8) {
      for (let x = 26; x < w - 24; x += 8) {
        if (Math.hypot(x - w / 2, y - h / 2) < w * 0.34) ctx.fillRect(x, y, 2, 2);
      }
    }
  });
  const lidar = new THREE.MeshPhysicalMaterial({
    map: lidarTex,
    roughness: 0.08,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const flashTex = canvasTex('flash-fresnel-hd', 256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.48);
    grad.addColorStop(0, '#fffaf0');
    grad.addColorStop(0.35, '#fae4af');
    grad.addColorStop(0.7, '#e2be76');
    grad.addColorStop(1, '#a2834a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 240, 200, 0.72)';
    ctx.fillRect(cx - 28, cy - 26, 24, 52);
    ctx.fillStyle = 'rgba(255, 205, 120, 0.75)';
    ctx.fillRect(cx + 4, cy - 26, 24, 52);
    ctx.strokeStyle = 'rgba(110, 78, 25, 0.32)';
    ctx.lineWidth = 2.5;
    for (let r = 16; r < w * 0.46; r += 12) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  const flash = new THREE.MeshPhysicalMaterial({
    map: flashTex,
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  return {
    finish: f,
    titanium,
    ringMetal,
    aluminumSub,
    backGlass,
    plateauGlass,
    antennaBand,
    logoMetal,
    frontGlass,
    lensGlass,
    sapphireCover,
    sapphireCap,
    clearGlass,
    cavity,
    darkHousing,
    mattePlastic,
    lightPlastic,
    graphite,
    graphiteSheet,
    foamPad,
    rubber,
    steel,
    steelDark,
    copper,
    kapton,
    gold,
    brass,
    epoxy,
    pcb,
    pcbGreen,
    pcbRed,
    magnet,
    coax,
    ribbonBlue,
    ceramicCap,
    ferrite,
    orangeSilicone,
    whiteMembrane,
    acousticMesh,
    carbonMat,
    leatherMat,
    accent,
    ledEmissive,
    batteryFoil,
    prismGlass,
    lidar,
    flash,
  };
}
