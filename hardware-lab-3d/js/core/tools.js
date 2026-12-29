import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Builder, DEG, rrShape } from './builder.js';

export const TOOL_META = {
  p2: { label: 'P2 Pentalobe Driver', color: '#ff6a2b', desc: '0.8 mm 5-lobe security screwdriver' },
  y000: { label: 'Y000 Tri-Point Driver', color: '#3b82f6', desc: '0.6 mm tri-wing internal bracket driver' },
  suction: { label: 'Suction Cup Lifter', color: '#38bdf8', desc: 'Silicone vacuum handle for glass panels' },
  pick: { label: 'ESD Opening Pick', color: '#2563eb', desc: 'Ultra-thin nylon pick for IP68 adhesive' },
  spudger: { label: 'Black Nylon Spudger', color: '#9ca3af', desc: 'Anti-static pry tool for FPC connectors' },
  heatgun: { label: 'Hot-Air Rework Nozzle', color: '#f59e0b', desc: '65–80°C localized perimeter adhesive heater' },
  tweezers: { label: 'ESD Curved Tweezers', color: '#e2e8f0', desc: 'Fine non-magnetic tips for tabs & coax' },
};

function makeMats() {
  const mat = (opts) => new THREE.MeshStandardMaterial(opts);
  return {
    chrome: mat({ color: 0xe3e6ea, metalness: 0.94, roughness: 0.16 }),
    steel: mat({ color: 0xaeb4bc, metalness: 0.9, roughness: 0.28 }),
    darkAlloy: mat({ color: 0x262930, metalness: 0.72, roughness: 0.34 }),
    blackRubber: mat({ color: 0x1d1f24, metalness: 0.06, roughness: 0.68 }),
    orangeAnod: mat({ color: 0xff6a2b, metalness: 0.55, roughness: 0.3 }),
    blueAnod: mat({ color: 0x2f74e8, metalness: 0.55, roughness: 0.3 }),
    amberGlow: mat({
      color: 0xff9b38,
      emissive: 0xff5a12,
      emissiveIntensity: 1.4,
      roughness: 0.25,
      metalness: 0.2,
    }),
    silicone: mat({
      color: 0xcbe8f6,
      roughness: 0.28,
      metalness: 0.02,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    }),
    bluePick: mat({ color: 0x2563eb, roughness: 0.42, metalness: 0.05 }),
    nylon: mat({ color: 0x1e2025, roughness: 0.62, metalness: 0.04 }),
    brass: mat({ color: 0xd8ac4a, metalness: 0.9, roughness: 0.28 }),
    screwSilver: mat({ color: 0xdce0e5, metalness: 0.96, roughness: 0.2 }),
    screwDark: mat({ color: 0x3b4048, metalness: 0.92, roughness: 0.26 }),
  };
}

function addLathe(grp, pts, mat, seg = 24) {
  const g = new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)),
    seg,
  );
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

/**
 * Create an active 3D precision repair tool whose working tip/contact face sits at local (0, 0, 0)
 * and whose shaft/handle points along +Y (so setFromUnitVectors(UP, normal) aligns it cleanly).
 */
export function createToolMesh(kind = 'p2') {
  const M = makeMats();
  const grp = new THREE.Group();
  grp.name = `repair-tool-${kind}`;

  if (kind === 'p2' || kind === 'y000') {
    const collarMat = kind === 'p2' ? M.orangeAnod : M.blueAnod;
    // Precision bit tip (5-lobe P2 or tri-wing Y000 fluted micro tip)
    addLathe(grp, [[0.14, 0], [0.42, 1.2], [0.68, 7], [0.72, 16], [1.28, 18.5], [1.28, 28], [0.01, 28]], M.chrome, 20);
    // Anodized collar & knurled barrel
    addLathe(grp, [[0.01, 28], [2.6, 30], [2.75, 42], [0.01, 42]], collarMat, 24);
    addLathe(grp, [[0.01, 42], [2.75, 42.5], [3.05, 46], [2.85, 58], [3.05, 68], [2.85, 76], [2.5, 80], [0.01, 80]], M.darkAlloy, 24);
    // Free-spinning hex/fluted cap
    addLathe(grp, [[0.01, 80], [2.4, 80.5], [2.75, 83], [2.45, 89], [1.3, 91.5], [0.01, 91.8]], collarMat, 12);
    grp.scale.setScalar(0.85);
    return grp;
  }

  if (kind === 'suction') {
    // Silicone suction cup rim at y = 0..6.5 pulling straight along +Y
    addLathe(
      grp,
      [
        [9.8, 0.05],
        [10.2, 0.45],
        [8.6, 2.2],
        [5.4, 4.6],
        [3.1, 6.4],
        [2.8, 8.8],
        [0.01, 8.8],
      ],
      M.silicone,
      36,
    );
    // Inner translucent dome backing
    addLathe(grp, [[0.01, 1.2], [4.6, 2.4], [3.2, 6.2], [0.01, 6.2]], M.silicone, 28);
    // Black locking stem + ergonomic D-pull ring
    addLathe(grp, [[0.01, 6.4], [3.6, 7.0], [3.6, 12.2], [2.6, 13.5], [0.01, 13.5]], M.blackRubber, 24);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(6.8, 1.65, 12, 28), M.blackRubber);
    torus.position.y = 19.8;
    torus.scale.set(1.25, 0.92, 1);
    torus.castShadow = true;
    grp.add(torus);
    return grp;
  }

  if (kind === 'pick') {
    // Thin guitar-pick triangular ESD opening tool; tip at (0, 0, 0), body up along +Y
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(8.2, 5.5, 9.0, 15.5);
    s.quadraticCurveTo(9.2, 22.0, 0, 22.5);
    s.quadraticCurveTo(-9.2, 22.0, -9.0, 15.5);
    s.quadraticCurveTo(-8.2, 5.5, 0, 0);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.75,
      bevelEnabled: true,
      bevelSize: 0.16,
      bevelThickness: 0.16,
      bevelSegments: 2,
      curveSegments: 18,
    });
    geo.translate(0, 0, -0.375);
    const pickMesh = new THREE.Mesh(geo, M.bluePick);
    pickMesh.castShadow = true;
    grp.add(pickMesh);
    // Anti-slip embossed center oval
    const grip = new THREE.Mesh(new RoundedBoxGeometry(7.2, 7.2, 1.25, 2, 0.5), M.darkAlloy);
    grip.position.set(0, 14.5, 0);
    grp.add(grip);
    return grp;
  }

  if (kind === 'spudger') {
    // Flat wedge blade tip at (0, 0, 0) -> octagonal ESD handle -> pointed hook tail
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.35, 13, 6), M.nylon);
    blade.scale.set(2.1, 1, 0.38);
    blade.position.y = 6.5;
    blade.castShadow = true;
    grp.add(blade);
    addLathe(grp, [[0.01, 12.5], [1.9, 14], [2.25, 18], [2.25, 70], [1.8, 74], [0.45, 86], [0.14, 90], [0.01, 90]], M.nylon, 12);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 3.2, 16), M.orangeAnod);
    band.position.y = 54;
    grp.add(band);
    return grp;
  }

  if (kind === 'heatgun') {
    // Compact precision hot-air rework nozzle; tip near y = 0, nozzle cone -> ceramic glow -> dark handle
    addLathe(
      grp,
      [
        [2.6, 0],
        [2.85, 0.6],
        [2.85, 8],
        [4.2, 18],
        [5.4, 24],
        [5.4, 28],
        [0.01, 28],
      ],
      M.steel,
      28,
    );
    // Glowing heating element visible inside nozzle mouth
    const core = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.9, 20), M.amberGlow);
    core.position.y = 0.6;
    grp.add(core);
    // Ergonomic grip & temperature control collar
    addLathe(grp, [[0.01, 27.5], [5.8, 29], [6.2, 34], [5.8, 74], [4.6, 80], [0.01, 80.5]], M.blackRubber, 26);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(6.35, 6.35, 4.0, 26), M.orangeAnod);
    ring.position.y = 33.5;
    grp.add(ring);
    grp.scale.setScalar(0.95);
    return grp;
  }

  // 'tweezers': curved precision ESD tweezers pinching at (0, 0, 0)
  const jaw = (dir) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.14, 0, 0),
      new THREE.Vector3(dir * 0.8, 8, 0.35),
      new THREE.Vector3(dir * 1.9, 24, 0.5),
      new THREE.Vector3(dir * 2.5, 48, 0),
      new THREE.Vector3(dir * 1.8, 76, 0),
      new THREE.Vector3(dir * 0.5, 86, 0),
    ]);
    const g = new THREE.TubeGeometry(curve, 24, 0.62, 8, false);
    const m = new THREE.Mesh(g, M.chrome);
    m.scale.set(0.75, 1, 2.2);
    m.castShadow = true;
    grp.add(m);

    const sleeve = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(dir * 2.25, 34, 0),
        new THREE.Vector3(dir * 2.55, 52, 0),
        new THREE.Vector3(dir * 1.85, 76, 0),
      ]),
      12,
      0.86,
      8,
      false,
    );
    const sm = new THREE.Mesh(sleeve, M.blackRubber);
    sm.scale.set(0.85, 1, 2.4);
    sm.castShadow = true;
    grp.add(sm);
  };
  jaw(-1);
  jaw(1);
  const weld = new THREE.Mesh(new RoundedBoxGeometry(2.6, 5.2, 3.6, 2, 0.4), M.blackRubber);
  weld.position.y = 85.5;
  grp.add(weld);
  return grp;
}

/**
 * Create a high-detail 3D machined micro-screw (shaft downward along -Y, head at y = 0..0.5).
 */
export function createMicroScrew(kind = 'y000') {
  const M = makeMats();
  const grp = new THREE.Group();
  const headMat = kind === 'p2' ? M.screwSilver : kind === 'standoff' ? M.brass : M.screwDark;
  const rHead = kind === 'p2' ? 0.92 : kind === 'standoff' ? 1.15 : 1.05;
  const shaftLen = kind === 'p2' ? 3.2 : 2.6;

  // Countersunk / pan head
  addLathe(
    grp,
    [
      [0.01, -shaftLen],
      [0.44, -shaftLen],
      [0.48, -0.35],
      [rHead, -0.05],
      [rHead, 0.35],
      [rHead * 0.72, 0.48],
      [0.01, 0.48],
    ],
    headMat,
    20,
  );
  // Subtle thread rings
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.08, 6, 14), M.steel);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.8 - i * 0.52;
    grp.add(ring);
  }
  // Star / tri-point socket recess on top face
  const pts = kind === 'p2' ? 5 : 3;
  const slot = new THREE.Mesh(new THREE.CylinderGeometry(rHead * 0.42, rHead * 0.25, 0.16, pts), M.blackRubber);
  slot.position.y = 0.45;
  grp.add(slot);

  return grp;
}

/**
 * Build the docked iPhone Precision Repair Tool Caddy + Magnetic Screw Pad that rests beside the phone on the ESD mat.
 * Returns { group, tools: Map<kind, Object3D> } so active tools can hide cleanly when picked up onto the phone.
 */
export function buildWorkbenchRepairKit() {
  const M = makeMats();
  const root = new THREE.Group();
  root.name = 'lab-repair-kit';

  // 1. Dark silicone ESD magnetic tool tray + recessed screw compartments (128 x 150 mm)
  const B = new Builder();
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.78, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x333944, roughness: 0.55, metalness: 0.15 });
  const pocketMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.88, metalness: 0.05 });

  B.extrudeZ(rrShape(128, 150, 8), 3.4, trayMat, 0, 0, 0, { bevel: 0.4, seg: 14 });
  const rimShape = rrShape(124, 146, 7);
  rimShape.holes.push(rrShape(116, 138, 5.5));
  B.extrudeZ(rimShape, 1.1, rimMat, 0, 0, 3.2, { bevel: 0.2, seg: 12 });
  // 4 top magnetic fastener trays (seated cleanly at z = -54 -> local y = +54)
  for (let i = 0; i < 4; i++) {
    B.rbox(22, 20, 0.8, 2.2, pocketMat, -39 + i * 26, 54, 3.65);
  }
  // 5 dedicated longitudinal tool cradle channels (local x = -44, -26, -9, +8, +25; local y = -12 -> z = +12)
  for (const cx of [-44, -26, -9, 8, 25]) {
    const w = cx === -44 ? 11.5 : 6.2;
    B.rbox(w, 72, 0.7, 0.9, pocketMat, cx, -12, 3.6);
  }
  // Dedicated suction pad dock & pick slot on the right column (cx = +45)
  B.cyl(10.8, 0.7, pocketMat, 45, 14, 3.6, { seg: 28 });
  B.rbox(18, 28, 0.7, 2.5, pocketMat, 45, -34, 3.6);
  // Orange accent nameplate bar
  B.rbox(108, 6.2, 0.75, 1.2, M.orangeAnod, 0, -64, 3.7);

  const trayMesh = B.build('repair-caddy-base');
  trayMesh.rotation.x = -Math.PI / 2;
  root.add(trayMesh);

  // Spare P2 & Y000 screws parked inside first two magnetic compartments
  for (const [sx, sk] of [[-41, 'p2'], [-37, 'p2'], [-15, 'y000'], [-11, 'y000'], [-13, 'y000']]) {
    const sc = createMicroScrew(sk);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(sx, 4.4, sk === 'p2' ? -55 : -52);
    root.add(sc);
  }

  // Park each repair tool cleanly in its own dedicated slot on the caddy with zero overlap
  const tools = new Map();
  const park = (kind, fn) => {
    const t = createToolMesh(kind);
    fn(t);
    root.add(t);
    tools.set(kind, t);
  };

  // Compact Hot-Air Rework Wand resting straight along -Z in left cradle (cx = -44)
  park('heatgun', (t) => {
    t.rotation.set(-Math.PI / 2, 0, 0);
    t.position.set(-44, 9.6, 48);
  });

  // P2 Pentalobe Driver (pointing away along -Z, slot cx = -26)
  park('p2', (t) => {
    t.rotation.set(-Math.PI / 2, 0, 0);
    t.position.set(-26, 6.2, 46);
  });

  // Y000 Tri-Point Driver (slot cx = -9)
  park('y000', (t) => {
    t.rotation.set(-Math.PI / 2, 0, 0);
    t.position.set(-9, 6.2, 46);
  });

  // Black Nylon Spudger (slot cx = +8)
  park('spudger', (t) => {
    t.rotation.set(-Math.PI / 2, 0, 0);
    t.position.set(8, 5.8, 50);
  });

  // ESD Curved Tweezers (slot cx = +25, ending cleanly before top screw compartments)
  park('tweezers', (t) => {
    t.rotation.set(-Math.PI / 2, 0, 0);
    t.position.set(25, 6.0, 50);
  });

  // Two Blue Opening Picks nested cleanly on front-right pocket (cx = +45, z = +36)
  park('pick', (t) => {
    t.rotation.set(-Math.PI / 2, 0, -14 * DEG);
    t.position.set(44, 4.4, 44);
    const second = createToolMesh('pick');
    second.rotation.set(0, 0, 22 * DEG);
    second.position.set(3, 6, 1.3);
    t.add(second);
  });

  // Suction Cup Panel Lifter standing upright in right-rear circular dock (cx = +45, z = -14)
  park('suction', (t) => {
    t.rotation.set(0, 24 * DEG, 0);
    t.position.set(45, 4.1, -14);
  });

  return { group: root, tools };
}
