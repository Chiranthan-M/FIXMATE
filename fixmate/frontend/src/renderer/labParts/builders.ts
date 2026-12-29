import * as THREE from 'three';
import type { LabPartMesh } from '../../data/lab/manifestSchema';
import type { PhonePartBuild, PhonePartSpec } from './types';
import {
  labCopper,
  labDark,
  labFlex,
  labGlass,
  labGold,
  labMetal,
  labPcb,
  labPlastic,
  labSilicon
} from './materials';

function roundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const w = Math.max(0.4, width);
  const h = Math.max(0.4, height);
  const r = Math.max(0.05, Math.min(radius, Math.min(w, h) / 2 - 0.02));
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function roundedSlabGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel = 0.16
): THREE.ExtrudeGeometry {
  const safeDepth = Math.max(0.12, depth);
  const safeBevel = Math.max(0, Math.min(bevel, safeDepth / 2 - 0.02, radius));
  const geometry = new THREE.ExtrudeGeometry(roundedRectShape(width, height, radius), {
    depth: safeDepth,
    bevelEnabled: safeBevel > 0.01,
    bevelSegments: 2,
    bevelSize: safeBevel,
    bevelThickness: safeBevel
  });
  geometry.center();
  return geometry;
}

function solid(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function place(
  parent: THREE.Object3D,
  mesh: THREE.Mesh,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.Mesh {
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

function lens(
  parent: THREE.Group,
  x: number,
  y: number,
  radius: number,
  depth: number,
  ringMaterial: THREE.Material,
  glassMaterial: THREE.Material
): void {
  const ring = solid(new THREE.CylinderGeometry(radius, radius, Math.max(0.5, depth), 24), ringMaterial);
  place(parent, ring, x, y, 0, Math.PI / 2);
  const barrel = solid(new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.3, 20), labDark(0.5));
  place(parent, barrel, x, y, depth * 0.26, Math.PI / 2);
  const glass = solid(new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, 0.32, 20), glassMaterial);
  place(parent, glass, x, y, depth * 0.42, Math.PI / 2);
}

function grilleDots(
  parent: THREE.Group,
  width: number,
  height: number,
  z: number,
  columns: number,
  rows: number
): void {
  const holeMat = labDark(0.7);
  const holeW = Math.max(0.4, (width * 0.72) / columns * 0.55);
  const holeH = Math.max(0.4, (height * 0.62) / rows * 0.55);
  for (let col = 0; col < columns; col += 1) {
    for (let row = 0; row < rows; row += 1) {
      const x = -width * 0.36 + (col / Math.max(1, columns - 1)) * width * 0.72;
      const y = -height * 0.3 + (row / Math.max(1, rows - 1)) * height * 0.6;
      const hole = solid(new THREE.BoxGeometry(holeW, holeH, 0.12), holeMat);
      place(parent, hole, x, y, z);
    }
  }
}

function defaultColor(mesh: LabPartMesh): string {
  switch (mesh) {
    case 'battery':
      return '#1b2028';
    case 'logic-board':
      return '#14532d';
    case 'camera-module':
    case 'visor-bar':
      return '#1a1e26';
    case 'charging-port':
      return '#14532d';
    case 'loudspeaker':
    case 'earpiece-speaker':
      return '#242a33';
    case 'haptic-motor':
      return '#8b929c';
    case 'sim-tray':
      return '#8b929c';
    case 'screw':
      return '#7c8490';
    case 'stylus':
      return '#3a4250';
    default:
      return '#222831';
  }
}

/**
 * Build a reusable phone part group. The main mesh is large and front-facing
 * enough to be picked by the studio raycaster; smaller detail meshes are
 * decorative children unless listed in `pickMeshes`.
 */
export function buildPhonePart(spec: PhonePartSpec): PhonePartBuild {
  const w = Math.max(0.8, spec.width);
  const h = Math.max(0.8, spec.height);
  const t = Math.max(0.25, spec.thickness);
  const color = spec.color ?? defaultColor(spec.mesh);
  const accent = spec.accentColor ?? '#64748b';
  const r = Math.min(w, h) * 0.08;

  const group = new THREE.Group();
  group.name = `lab-part-${spec.mesh}`;
  const pickMeshes: THREE.Mesh[] = [];
  let mainMesh: THREE.Mesh | null = null;

  const setMain = (mesh: THREE.Mesh): THREE.Mesh => {
    if (!mainMesh) {
      mainMesh = mesh;
      pickMeshes.push(mesh);
    }
    return mesh;
  };

  switch (spec.mesh) {
    case 'frame': {
      const outer = roundedRectShape(w, h, Math.min(w, h) * 0.12);
      const hole = roundedRectShape(Math.max(1, w - Math.max(2.4, w * 0.05)), Math.max(1, h - Math.max(2.4, w * 0.05)), Math.min(w, h) * 0.1);
      outer.holes.push(hole);
      const geometry = new THREE.ExtrudeGeometry(outer, {
        depth: t,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.25,
        bevelThickness: 0.25
      });
      geometry.center();
      const mesh = solid(geometry, labMetal(color, 0.46));
      group.add(mesh);
      setMain(mesh);
      break;
    }
    case 'rear-cover': {
      const mesh = solid(roundedSlabGeometry(w, h, t, r, 0.25), labPlastic(color, 0.48));
      group.add(mesh);
      setMain(mesh);
      break;
    }
    case 'back-glass':
    case 'front-glass': {
      const mesh = solid(roundedSlabGeometry(w, h, t, r, 0.2), labGlass(color, spec.mesh === 'front-glass' ? 0.05 : 0.22, 0.94));
      group.add(mesh);
      setMain(mesh);
      if (spec.mesh === 'back-glass') {
        const logo = solid(new THREE.CylinderGeometry(Math.min(w, h) * 0.07, Math.min(w, h) * 0.07, 0.08, 20), labMetal(accent, 0.5));
        place(group, logo, 0, 0, -t / 2 - 0.06, Math.PI / 2);
      }
      break;
    }
    case 'display-panel':
    case 'display-layer': {
      const mesh = solid(roundedSlabGeometry(w, h, t, r, 0.18), labGlass(color, 0.1, 0.96));
      group.add(mesh);
      setMain(mesh);
      const bezel = solid(roundedSlabGeometry(Math.max(1, w - w * 0.06), Math.max(1, h - h * 0.05), 0.12, r * 0.8, 0.04), labDark(0.42));
      place(group, bezel, 0, 0, t / 2 + 0.08);
      break;
    }
    case 'battery': {
      const pouch = solid(roundedSlabGeometry(w, h, t, Math.min(w, h) * 0.07, 0.28), labMetal(color, 0.48, 0.55));
      group.add(pouch);
      setMain(pouch);
      const label = solid(roundedSlabGeometry(w * 0.72, h * 0.46, 0.1, 1.6, 0.02), labPlastic('#334155', 0.65));
      place(group, label, 0, -h * 0.08, t / 2 + 0.07);
      const flex = solid(new THREE.BoxGeometry(w * 0.26, h * 0.045, 0.22), labFlex());
      place(group, flex, w * 0.2, h / 2 - 1.4, t * 0.32);
      const tab = solid(new THREE.BoxGeometry(w * 0.42, Math.max(2.4, h * 0.035), 0.25), labPlastic(spec.accentColor ?? '#2563eb', 0.56));
      place(group, tab, -w * 0.16, -h / 2 - 0.5, t * 0.2);
      break;
    }
    case 'battery-connector': {
      const base = solid(roundedSlabGeometry(w, h, t, 0.8, 0.08), labPlastic(color, 0.55));
      group.add(base);
      setMain(base);
      for (let i = 0; i < 5; i += 1) {
        const pin = solid(new THREE.BoxGeometry(0.35, h * 0.5, 0.12), labGold());
        place(group, pin, -w * 0.32 + (i / 4) * w * 0.64, 0, t / 2 + 0.08);
      }
      break;
    }
    case 'logic-board': {
      const board = solid(roundedSlabGeometry(w, h, t, Math.min(w, h) * 0.04, 0.08), labPcb(color));
      group.add(board);
      setMain(board);
      const chipSpecs = [
        { x: w * 0.2, y: h * 0.26, cw: Math.min(w * 0.36, 14), ch: Math.min(h * 0.16, 14), mat: labMetal('#3f4652', 0.46) },
        { x: w * 0.18, y: h * 0.08, cw: Math.min(w * 0.26, 9), ch: Math.min(h * 0.08, 8), mat: labSilicon() },
        { x: w * 0.16, y: -h * 0.06, cw: Math.min(w * 0.24, 10), ch: Math.min(h * 0.07, 7), mat: labMetal('#7d8590', 0.48) },
        { x: -w * 0.16, y: h * 0.3, cw: Math.min(w * 0.3, 11), ch: Math.min(h * 0.12, 9), mat: labMetal('#8b929c', 0.5) },
        { x: -w * 0.18, y: -h * 0.28, cw: Math.min(w * 0.36, 12), ch: Math.min(h * 0.14, 10), mat: labDark(0.55) }
      ];
      chipSpecs.forEach((chip) => {
        const body = solid(new THREE.BoxGeometry(chip.cw, chip.ch, Math.max(0.5, t * 0.55)), chip.mat);
        place(group, body, chip.x, chip.y, t / 2 + 0.22);
      });
      for (let i = 0; i < 4; i += 1) {
        const connector = solid(new THREE.BoxGeometry(Math.min(w * 0.22, 8), 1.2, 0.9), labPlastic('#d9c9a5', 0.6));
        place(group, connector, -w * 0.36, -h * 0.34 + i * h * 0.12, t / 2 + 0.24);
      }
      const label = solid(new THREE.BoxGeometry(Math.min(w * 0.44, 18), 1.1, 0.08), labPlastic('#e2e8f0', 0.7));
      place(group, label, -w * 0.16, h * 0.04, t / 2 + 0.5);
      break;
    }
    case 'chip': {
      const body = solid(roundedSlabGeometry(w, h, t, 0.5, 0.05), labSilicon());
      group.add(body);
      setMain(body);
      const lid = solid(roundedSlabGeometry(w * 0.66, h * 0.66, 0.14, 0.4, 0.02), labMetal('#6b7280', 0.48));
      place(group, lid, 0, 0, t / 2 + 0.1);
      break;
    }
    case 'shield-can': {
      const can = solid(roundedSlabGeometry(w, h, t, 0.4, 0.06), labMetal(color === '#222831' ? '#9ca3af' : color, 0.5));
      group.add(can);
      setMain(can);
      const vent = solid(new THREE.BoxGeometry(w * 0.7, h * 0.08, 0.08), labDark(0.65));
      place(group, vent, 0, h * 0.22, t / 2 + 0.05);
      break;
    }
    case 'camera-module': {
      const plateau = solid(roundedSlabGeometry(w, h, t, Math.min(w, h) * 0.12, 0.3), labMetal(color, 0.48, 0.8));
      group.add(plateau);
      setMain(plateau);
      const ringMat = labMetal('#6b7280', 0.46);
      const glassMat = labGlass('#05070d', 0.06);
      const radius = Math.min(w, h) * 0.2;
      const positions = w > h * 1.25
        ? [
            { x: -w * 0.28, y: 0 },
            { x: 0, y: 0 },
            { x: w * 0.28, y: 0 }
          ]
        : [
            { x: -w * 0.2, y: h * 0.2 },
            { x: w * 0.2, y: h * 0.2 },
            { x: -w * 0.2, y: -h * 0.2 },
            { x: w * 0.2, y: -h * 0.2 }
          ];
      positions.forEach((pos) => {
        lens(group, pos.x, pos.y, radius, Math.max(1.4, t * 0.5), ringMat, glassMat);
      });
      const flash = solid(new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, 0.3, 16), labPlastic('#f4e6c3', 0.35));
      place(group, flash, positions.length === 3 ? w * 0.38 : w * 0.3, positions.length === 3 ? h * 0.24 : 0, t / 2 + 0.3, Math.PI / 2);
      break;
    }
    case 'visor-bar': {
      const bar = solid(roundedSlabGeometry(w, h, t, h * 0.42, 0.28), labMetal(color, 0.48, 0.8));
      group.add(bar);
      setMain(bar);
      const ringMat = labMetal('#5f6672', 0.46);
      const glassMat = labGlass('#04070c', 0.05);
      const radius = Math.min(h * 0.32, 5.2);
      const xs = [-w * 0.3, -w * 0.12, w * 0.06];
      xs.forEach((x) => lens(group, x, 0.4, radius, Math.max(1.2, t * 0.42), ringMat, glassMat));
      const flash = solid(new THREE.CylinderGeometry(radius * 0.4, radius * 0.4, 0.3, 16), labPlastic('#fff0d4', 0.4));
      place(group, flash, w * 0.34, 0, t / 2 + 0.32, Math.PI / 2);
      break;
    }
    case 'sensor-array': {
      const module = solid(roundedSlabGeometry(w, h, t, 1.8, 0.12), labMetal('#161a22', 0.5, 0.4));
      group.add(module);
      setMain(module);
      const glassMat = labGlass('#050914', 0.06);
      const radius = Math.min(w, h) * 0.14;
      lens(group, -w * 0.2, 0, radius, 0.7, labMetal('#4b5563', 0.46), glassMat);
      lens(group, w * 0.16, h * 0.16, radius * 0.7, 0.7, labMetal('#4b5563', 0.46), glassMat);
      const ir = solid(new THREE.CylinderGeometry(radius * 0.3, radius * 0.3, 0.2, 12), labDark(0.4));
      place(group, ir, w * 0.16, -h * 0.18, t / 2 + 0.15, Math.PI / 2);
      break;
    }
    case 'sensor-flex': {
      const strip = solid(new THREE.BoxGeometry(w, h * 0.42, t), labFlex('#b45309'));
      group.add(strip);
      setMain(strip);
      const pad = solid(roundedSlabGeometry(w * 0.72, h * 0.46, t * 0.9, 0.8, 0.06), labMetal('#334155', 0.5, 0.45));
      place(group, pad, 0, h * 0.24, 0.12);
      break;
    }
    case 'charging-port': {
      const board = solid(roundedSlabGeometry(w, h, t, 1.4, 0.12), labPcb(color));
      group.add(board);
      setMain(board);
      const shell = solid(new THREE.BoxGeometry(Math.min(w * 0.44, 10.5), h * 0.28, t * 0.88), labMetal('#8b929c', 0.46));
      place(group, shell, 0, -h * 0.34, 0.2);
      const slot = solid(new THREE.BoxGeometry(Math.min(w * 0.34, 8.2), h * 0.16, t * 0.92), labDark(0.55));
      place(group, slot, 0, -h * 0.37, 0.3);
      const tongue = solid(new THREE.BoxGeometry(Math.min(w * 0.24, 5.6), h * 0.06, 0.5), labGold());
      place(group, tongue, 0, -h * 0.37, 0.35);
      for (let i = 0; i < 3; i += 1) {
        const pad = solid(new THREE.BoxGeometry(Math.min(w * 0.16, 3.4), 1.2, 0.25), labGold());
        place(group, pad, -w * 0.3 + i * w * 0.3, h * 0.3, t / 2 + 0.18);
      }
      break;
    }
    case 'loudspeaker':
    case 'earpiece-speaker': {
      const isEarpiece = spec.mesh === 'earpiece-speaker';
      const body = solid(roundedSlabGeometry(w, h, t, Math.min(w, h) * 0.14, 0.18), labPlastic(color, 0.56));
      group.add(body);
      setMain(body);
      const frame = solid(roundedSlabGeometry(w * 0.84, h * 0.78, 0.12, 1.0, 0.02), labMetal('#4b5563', 0.5, 0.5));
      place(group, frame, 0, 0, t / 2 + 0.08);
      grilleDots(group, w * 0.72, h * 0.62, t / 2 + 0.17, isEarpiece ? 5 : 7, isEarpiece ? 2 : 3);
      const pad = solid(new THREE.BoxGeometry(w * 0.18, h * 0.16, 0.16), labGold());
      place(group, pad, -w * 0.34, h * 0.34, t / 2 + 0.12);
      break;
    }
    case 'haptic-motor': {
      const can = solid(roundedSlabGeometry(w, h, t, 1.4, 0.2), labMetal(color, 0.48));
      group.add(can);
      setMain(can);
      const weight = solid(new THREE.CylinderGeometry(Math.min(w, h) * 0.24, Math.min(w, h) * 0.24, t * 0.35, 20), labCopper('#b87333'));
      place(group, weight, w * 0.12, 0, t / 2 + 0.22, Math.PI / 2);
      const flex = solid(new THREE.BoxGeometry(w * 0.26, h * 0.18, 0.2), labFlex());
      place(group, flex, -w * 0.34, h * 0.28, t * 0.3);
      break;
    }
    case 'flex-cable': {
      const strip = solid(new THREE.BoxGeometry(w, Math.max(1.4, h * 0.38), t), labFlex(spec.color ?? '#b45309'));
      group.add(strip);
      setMain(strip);
      const endW = Math.max(2.4, w * 0.14);
      [ -w / 2 + endW / 2, w / 2 - endW / 2 ].forEach((x) => {
        const connector = solid(new THREE.BoxGeometry(endW, Math.max(1.8, h * 0.52), t * 1.15), labPlastic('#cbd5e1', 0.62));
        place(group, connector, x, 0, 0.08);
        const pin = solid(new THREE.BoxGeometry(endW * 0.7, 0.3, t * 1.2), labGold());
        place(group, pin, x, 0, 0.12);
      });
      for (let i = 0; i < 4; i += 1) {
        const trace = solid(new THREE.BoxGeometry(w * 0.42, 0.22, 0.08), labGold());
        place(group, trace, 0, -h * 0.1 + i * h * 0.065, t / 2 + 0.05);
      }
      break;
    }
    case 'wireless-coil': {
      const radius = Math.min(w, h) / 2;
      const base = solid(new THREE.CylinderGeometry(radius, radius, Math.max(0.25, t * 0.6), 40), labDark(0.58));
      place(group, base, 0, 0, 0, Math.PI / 2);
      group.add(base);
      setMain(base);
      for (let i = 0; i < 4; i += 1) {
        const ring = solid(
          new THREE.TorusGeometry(radius * (0.86 - i * 0.16), Math.max(0.35, t * 0.22), 8, 48),
          labCopper(i % 2 === 0 ? '#c76e39' : '#a85a2d')
        );
        place(group, ring, 0, 0, t * 0.34 + i * 0.12);
      }
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2;
        const magnet = solid(new THREE.BoxGeometry(radius * 0.18, radius * 0.08, 0.25), labMetal('#cbd5e1', 0.5, 0.45));
        place(group, magnet, Math.cos(angle) * radius * 0.72, Math.sin(angle) * radius * 0.72, -t * 0.1, 0, 0, angle);
      }
      break;
    }
    case 'thermal-sheet': {
      const sheet = solid(roundedSlabGeometry(w, h, t, r, 0.06), labDark(0.72));
      group.add(sheet);
      setMain(sheet);
      const edge = solid(new THREE.BoxGeometry(w * 0.92, Math.max(0.4, h * 0.03), t * 0.8), labMetal('#6b7280', 0.55, 0.45));
      place(group, edge, 0, -h * 0.46, 0.12);
      break;
    }
    case 'vapor-chamber': {
      const plate = solid(roundedSlabGeometry(w, h, t, r, 0.1), labCopper(color === '#222831' ? '#c76e39' : color));
      group.add(plate);
      setMain(plate);
      const channel = solid(roundedSlabGeometry(w * 0.72, h * 0.82, Math.max(0.18, t * 0.5), r * 0.7, 0.05), labCopper('#a85a2d'));
      place(group, channel, 0, 0, t / 2 + 0.08);
      break;
    }
    case 'antenna-array': {
      const substrate = solid(roundedSlabGeometry(w, h, t, r * 0.6, 0.04), labFlex('#78350f'));
      group.add(substrate);
      setMain(substrate);
      for (let i = 0; i < 5; i += 1) {
        const trace = solid(new THREE.BoxGeometry(w * 0.78, Math.max(0.35, h * 0.035), 0.08), labGold());
        place(group, trace, 0, -h * 0.3 + i * h * 0.15, t / 2 + 0.06);
      }
      break;
    }
    case 'bracket': {
      const plate = solid(roundedSlabGeometry(w, h, t, r, 0.08), labMetal(color === '#222831' ? '#9ca3af' : color, 0.5, 0.72));
      group.add(plate);
      setMain(plate);
      [-1, 1].forEach((dir) => {
        const tab = solid(new THREE.BoxGeometry(w * 0.18, h * 0.14, t * 0.9), labMetal('#6b7280', 0.5, 0.72));
        place(group, tab, dir * w * 0.44, 0, 0);
      });
      for (let i = 0; i < 3; i += 1) {
        const hole = solid(new THREE.CylinderGeometry(Math.max(0.5, Math.min(w, h) * 0.035), Math.max(0.5, Math.min(w, h) * 0.035), t * 1.1, 12), labDark(0.7));
        place(group, hole, -w * 0.28 + i * w * 0.28, h * 0.24, 0, Math.PI / 2);
      }
      break;
    }
    case 'screw': {
      const radius = Math.min(w, h) * 0.36;
      const head = solid(new THREE.CylinderGeometry(radius, radius, t * 0.45, 18), labMetal(color, 0.46));
      place(group, head, 0, 0, 0, Math.PI / 2);
      group.add(head);
      setMain(head);
      const shank = solid(new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, t * 1.15, 12), labMetal('#9ca3af', 0.5));
      place(group, shank, 0, 0, -t * 0.26, Math.PI / 2);
      const slot = solid(new THREE.BoxGeometry(radius * 1.35, radius * 0.24, 0.08), labDark(0.55));
      place(group, slot, 0, 0, t * 0.24 + 0.03);
      break;
    }
    case 'sim-tray': {
      const tray = solid(roundedSlabGeometry(w, h, t, Math.min(w, h) * 0.12, 0.14), labMetal(color, 0.46));
      group.add(tray);
      setMain(tray);
      const cutout = solid(roundedSlabGeometry(w * 0.74, h * 0.56, 0.08, 0.8, 0.02), labDark(0.65));
      place(group, cutout, 0, 0, t / 2 + 0.05);
      const pin = solid(new THREE.CylinderGeometry(Math.max(0.3, Math.min(w, h) * 0.05), Math.max(0.3, Math.min(w, h) * 0.05), 0.2, 10), labDark(0.5));
      place(group, pin, w * 0.34, -h * 0.34, t / 2 + 0.1, Math.PI / 2);
      break;
    }
    case 'stylus': {
      const radius = Math.min(w, t) * 0.42;
      const shaft = solid(new THREE.CylinderGeometry(radius, radius, h * 0.8, 18), labMetal(color, 0.46));
      group.add(shaft);
      setMain(shaft);
      const tip = solid(new THREE.ConeGeometry(radius, h * 0.12, 18), labPlastic('#111827', 0.6));
      place(group, tip, 0, -h * 0.46, 0, Math.PI);
      const clicker = solid(new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, h * 0.08, 18), labMetal('#94a3b8', 0.46));
      place(group, clicker, 0, h * 0.44, 0);
      const button = solid(new THREE.BoxGeometry(0.5, h * 0.1, 0.6), labDark(0.55));
      place(group, button, radius * 0.9, h * 0.2, 0);
      break;
    }
    case 'generic-part':
    default: {
      const part = solid(roundedSlabGeometry(w, h, t, r, 0.12), labPlastic(color, 0.55));
      group.add(part);
      setMain(part);
      break;
    }
  }

  if (!mainMesh) {
    const fallback = solid(new THREE.BoxGeometry(w, h, t), labPlastic(color));
    group.add(fallback);
    mainMesh = fallback;
    pickMeshes.push(fallback);
  }

  const seed = Math.abs(Math.round(w * 13 + h * 7 + t * 3));
  group.userData = { labPartMesh: spec.mesh, seed };
  return { group, mainMesh, pickMeshes };
}
