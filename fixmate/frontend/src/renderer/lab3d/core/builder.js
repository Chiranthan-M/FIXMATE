import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const DEG = Math.PI / 180;
const KEEP = ['position', 'normal', 'uv'];
const _m = new THREE.Matrix4();

/** Create a rounded-rectangle 2D THREE.Shape centered at (0, 0). */
export function rrShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const q = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  s.moveTo(x + q, y);
  s.lineTo(x + w - q, y);
  s.absarc(x + w - q, y + q, q, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - q);
  s.absarc(x + w - q, y + h - q, q, 0, Math.PI / 2);
  s.lineTo(x + q, y + h);
  s.absarc(x + q, y + h - q, q, Math.PI / 2, Math.PI);
  s.lineTo(x, y + q);
  s.absarc(x + q, y + q, q, Math.PI, Math.PI * 1.5);
  return s;
}

/** Create a stadium (pill) 2D THREE.Shape centered at (0, 0), oriented along X. */
export function stadiumShape(w, h) {
  return rrShape(w, h, Math.min(w, h) / 2);
}

/**
 * Procedural geometry builder in phone coordinates (millimetres):
 *   x: right (+x) / left (-x)
 *   y: top (+y) / bottom (-y)
 *   z: front display (+z) / rear camera (-z)
 * Groups geometries by material and merges them into one draw call per material.
 */
export class Builder {
  constructor() {
    this.byMat = new Map();
    this.extras = [];
  }

  geo(geometry, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const k of Object.keys(g.attributes)) {
      if (!KEEP.includes(k)) g.deleteAttribute(k);
    }
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (rx) g.applyMatrix4(_m.makeRotationX(rx * DEG));
    if (ry) g.applyMatrix4(_m.makeRotationY(ry * DEG));
    if (rz) g.applyMatrix4(_m.makeRotationZ(rz * DEG));
    if (x || y || z) g.applyMatrix4(_m.makeTranslation(x, y, z));

    if (!this.byMat.has(mat)) this.byMat.set(mat, []);
    this.byMat.get(mat).push(g);
    return this;
  }

  box(sx, sy, sz, mat, x = 0, y = 0, z = 0, rz = 0) {
    return this.geo(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z, 0, 0, rz);
  }

  rbox(sx, sy, sz, r, mat, x = 0, y = 0, z = 0, rz = 0) {
    const cr = Math.min(r, sx / 2 - 1e-3, sy / 2 - 1e-3, sz / 2 - 1e-3);
    return this.geo(new RoundedBoxGeometry(sx, sy, sz, 3, Math.max(0.01, cr)), mat, x, y, z, 0, 0, rz);
  }

  /** Cylinder oriented along 'z' (front-back), 'y' (vertical), or 'x' (horizontal). */
  cyl(r, len, mat, x = 0, y = 0, z = 0, { seg = 28, rTop, axis = 'z', open = false } = {}) {
    const g = new THREE.CylinderGeometry(rTop ?? r, r, len, seg, 1, open);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    else if (axis === 'x') g.rotateZ(Math.PI / 2);
    return this.geo(g, mat, x, y, z);
  }

  /** Sphere/ellipsoid primitive with independent axis scaling. */
  sphere(r, mat, x = 0, y = 0, z = 0, { sx = 1, sy = 1, sz = 1, seg = 28 } = {}) {
    const g = new THREE.SphereGeometry(r, seg, Math.max(12, Math.round(seg * 0.65)));
    if (sx !== 1 || sy !== 1 || sz !== 1) g.scale(sx, sy, sz);
    return this.geo(g, mat, x, y, z);
  }

  /** Extrude a 2D shape in XY along +Z starting at z0 (depth = dz). */
  extrudeZ(shape, dz, mat, x = 0, y = 0, z0 = 0, { bevel = 0, seg = 18 } = {}) {
    const g = new THREE.ExtrudeGeometry(
      shape,
      bevel
        ? {
            depth: Math.max(0.01, dz - 2 * bevel),
            bevelEnabled: true,
            bevelSize: bevel,
            bevelOffset: -bevel,
            bevelThickness: bevel,
            bevelSegments: 3,
            curveSegments: seg,
          }
        : { depth: dz, bevelEnabled: false, curveSegments: seg },
    );
    if (bevel) g.translate(0, 0, bevel);
    return this.geo(g, mat, x, y, z0);
  }

  /** Extrude a 2D shape along -Z (facing the rear of the phone) starting at z0. */
  extrudeBack(shape, dz, mat, x = 0, y = 0, z0 = 0, opts = {}) {
    return this.extrudeZ(shape, dz, mat, x, y, z0 - dz, opts);
  }

  /** Lathe revolved around the Z axis (pts = [[radius, zOffset], ...]). */
  latheZ(pts, mat, x = 0, y = 0, z0 = 0, seg = 40) {
    const g = new THREE.LatheGeometry(
      pts.map(([r, z]) => new THREE.Vector2(Math.max(r, 1e-4), z)),
      seg,
    );
    g.rotateX(Math.PI / 2);
    return this.geo(g, mat, x, y, z0);
  }

  /** Plane in XY facing +Z (front) or -Z (back). */
  planeZ(w, h, mat, x = 0, y = 0, z = 0, { back = false } = {}) {
    const g = new THREE.PlaneGeometry(w, h);
    if (back) g.rotateY(Math.PI);
    return this.geo(g, mat, x, y, z);
  }

  /** Shallow spherical dome facing +Z or -Z (camera lens element). */
  lensDome(r, height, mat, x = 0, y = 0, z = 0, { back = false, seg = 28 } = {}) {
    const g = new THREE.SphereGeometry(r, seg, 14, 0, Math.PI * 2, 0, Math.PI * 0.35);
    g.scale(1, height / r, 1);
    g.rotateX(back ? -Math.PI / 2 : Math.PI / 2);
    return this.geo(g, mat, x, y, z);
  }

  add(obj) {
    this.extras.push(obj);
    return this;
  }

  build(name = 'part', { partId = null, castShadow = true, receiveShadow = true } = {}) {
    const grp = new THREE.Group();
    grp.name = name;
    if (partId) grp.userData.partId = partId;
    for (const [mat, list] of this.byMat) {
      const merged = list.length === 1 ? list[0] : mergeGeometries(list, false);
      if (list.length > 1) list.forEach((item) => item.dispose());
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = castShadow && !mat.userData.noShadow;
      mesh.receiveShadow = receiveShadow;
      grp.add(mesh);
    }
    for (const ex of this.extras) grp.add(ex);
    return grp;
  }
}
