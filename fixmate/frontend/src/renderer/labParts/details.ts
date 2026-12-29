import * as THREE from 'three';
import type { DeviceBuilderContext } from '../deviceBuilders/types';
import { buildPhonePart } from './builders';
import { labDark, labGold, labMetal } from './materials';

export interface ExteriorButtonSpec {
  side: 'left' | 'right';
  /** Centre position along the phone height in mm. */
  y: number;
  length?: number;
  type?: 'power' | 'volume' | 'action';
}

export interface ExteriorSimTraySpec {
  side: 'bottom' | 'left' | 'right';
  /** Bottom tray: centre X. Side tray: ignored. */
  x?: number;
  /** Side tray: centre Y. */
  y?: number;
  height?: number;
}

export interface PhoneExteriorKitOptions {
  metalColor?: string;
  chargingComponentId?: string;
  /** Add the internal charging sub-board. Set false when the builder already models it. */
  includeChargingModule?: boolean;
  speakerComponentId?: string;
  simTrayComponentId?: string;
  usbcOffsetX?: number;
  speakerSide?: 'left' | 'right';
  speakerGrilleWidth?: number;
  simTray?: ExteriorSimTraySpec;
  buttons?: ExteriorButtonSpec[];
  pogoPins?: boolean;
  screws?: number[];
}

function solid(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Adds the shared external hardware kit to a hand-authored phone builder:
 * USB-C port opening, bottom speaker grille, side keys, SIM tray and visible
 * bottom screws. New detail meshes are registered against the profile component
 * ids so a click opens the matching repair record, and the procedural assembly
 * skips duplicate auxiliary meshes for those ids.
 *
 * Coordinates are the chassis layer's local millimetres, matching how every
 * device builder constructs its frame geometry (centred on 0,0,0).
 */
export function addPhoneExteriorKit(ctx: DeviceBuilderContext, options: PhoneExteriorKitOptions = {}): void {
  const { width, height } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const layer = ctx.chassisLayer;
  const metalColor = options.metalColor ?? '#8b929c';
  const trimMetal = labMetal(metalColor, 0.46, 0.78);
  const darkMetal = labMetal('#4b5563', 0.5, 0.6);
  const dark = labDark(0.58);
  const gold = labGold();

  // -------------------------------------------------------------------------
  // USB-C port opening on the bottom edge + internal charging sub-board
  // -------------------------------------------------------------------------
  const usbcX = options.usbcOffsetX ?? 0;
  const usbcGroup = new THREE.Group();
  usbcGroup.name = 'exterior-usbc-port';
  const usbcCollar = solid(new THREE.BoxGeometry(8.8, 0.34, 2.65), trimMetal);
  usbcCollar.position.set(0, 0.14, 0);
  usbcGroup.add(usbcCollar);
  const usbcSlot = solid(new THREE.BoxGeometry(7.0, 0.5, 1.85), dark);
  usbcSlot.position.set(0, 0, 0);
  usbcGroup.add(usbcSlot);
  const usbcTongue = solid(new THREE.BoxGeometry(5.2, 0.22, 0.65), gold);
  usbcTongue.position.set(0, -0.28, 0);
  usbcGroup.add(usbcTongue);
  usbcGroup.position.set(usbcX, -hHalf + 0.02, 0);
  layer.add(usbcGroup);
  if (options.chargingComponentId) {
    ctx.registerMesh(usbcSlot, options.chargingComponentId, 'frame');
  }
  if (options.chargingComponentId && options.includeChargingModule !== false) {
    const chargingComp = ctx.profile.components.find((comp) => comp.id === options.chargingComponentId);
    const board = buildPhonePart({
      mesh: 'charging-port',
      width: chargingComp?.dimensions.width ?? 24,
      height: chargingComp?.dimensions.height ?? 11,
      thickness: chargingComp?.dimensions.thickness ?? 2.4,
      color: '#14532d'
    });
    board.group.position.set(
      chargingComp?.homeTransform.position.x ?? usbcX,
      chargingComp?.homeTransform.position.y ?? -hHalf + 13,
      0
    );
    ctx.motherboardLayer.add(board.group);
    ctx.registerMesh(board.mainMesh, options.chargingComponentId, 'motherboard');
  }

  // -------------------------------------------------------------------------
  // Bottom loudspeaker grille + internal loudspeaker module
  // -------------------------------------------------------------------------
  const speakerSign = options.speakerSide === 'left' ? -1 : 1;
  const grilleWidth = Math.max(10, options.speakerGrilleWidth ?? Math.min(18, width * 0.3));
  const grilleCenterX = speakerSign * (wHalf - grilleWidth / 2 - 6.0);
  const grilleGroup = new THREE.Group();
  grilleGroup.name = 'exterior-speaker-grille';
  const grilleBacker = solid(new THREE.BoxGeometry(grilleWidth, 0.42, 2.05), darkMetal);
  grilleBacker.position.set(0, 0.06, 0);
  grilleGroup.add(grilleBacker);
  const holeCount = 6;
  for (let i = 0; i < holeCount; i += 1) {
    const x = -grilleWidth * 0.4 + (i / (holeCount - 1)) * grilleWidth * 0.8;
    for (const z of [-0.46, 0.46]) {
      const hole = solid(new THREE.BoxGeometry(0.86, 0.16, 0.5), dark);
      hole.position.set(x, -0.17, z);
      grilleGroup.add(hole);
    }
  }
  grilleGroup.position.set(grilleCenterX, -hHalf + 0.02, 0);
  layer.add(grilleGroup);
  if (options.speakerComponentId) {
    ctx.registerMesh(grilleBacker, options.speakerComponentId, 'frame');
    const speakerComp = ctx.profile.components.find((comp) => comp.id === options.speakerComponentId);
    const speaker = buildPhonePart({
      mesh: 'loudspeaker',
      width: speakerComp?.dimensions.width ?? 22,
      height: speakerComp?.dimensions.height ?? 11,
      thickness: speakerComp?.dimensions.thickness ?? 3.4,
      color: '#242a33'
    });
    speaker.group.position.set(
      speakerComp?.homeTransform.position.x ?? grilleCenterX,
      speakerComp?.homeTransform.position.y ?? -hHalf + 10,
      0.8
    );
    ctx.motherboardLayer.add(speaker.group);
    ctx.registerMesh(speaker.mainMesh, options.speakerComponentId, 'motherboard');
  }

  // -------------------------------------------------------------------------
  // SIM tray (bottom or side edge)
  // -------------------------------------------------------------------------
  if (options.simTray && options.simTrayComponentId) {
    const spec = options.simTray;
    if (spec.side === 'bottom') {
      const tray = buildPhonePart({ mesh: 'sim-tray', width: 12, height: 2.0, thickness: 1.5 });
      tray.group.position.set(spec.x ?? -wHalf * 0.66, -hHalf + 0.04, 0);
      tray.group.rotation.x = Math.PI / 2;
      layer.add(tray.group);
      ctx.registerMesh(tray.mainMesh, options.simTrayComponentId, 'frame');
    } else {
      const trayHeight = spec.height ?? 14;
      const tray = buildPhonePart({ mesh: 'sim-tray', width: 2.0, height: trayHeight, thickness: 1.5 });
      const sign = spec.side === 'left' ? -1 : 1;
      tray.group.position.set(sign * (wHalf + 0.02), spec.y ?? 26, 0);
      tray.group.rotation.y = sign * (Math.PI / 2);
      layer.add(tray.group);
      ctx.registerMesh(tray.mainMesh, options.simTrayComponentId, 'frame');
    }
  }

  // -------------------------------------------------------------------------
  // Side keys (visual detail; the frame owns the click target)
  // -------------------------------------------------------------------------
  (options.buttons ?? []).forEach((button) => {
    const sideSign = button.side === 'left' ? -1 : 1;
    const length = Math.max(5, button.length ?? (button.type === 'volume' ? 16 : 12));
    const key = solid(new THREE.CylinderGeometry(1.0, 1.0, length, 12), trimMetal);
    key.scale.set(0.85, 1, 1);
    key.position.set(sideSign * (wHalf + 0.16), button.y, 0);
    layer.add(key);
  });

  // -------------------------------------------------------------------------
  // Bottom pentalobe / Phillips screws (visual detail)
  // -------------------------------------------------------------------------
  (options.screws ?? []).forEach((x) => {
    const head = solid(new THREE.CylinderGeometry(0.68, 0.68, 0.22, 12), trimMetal);
    head.position.set(x, -hHalf - 0.02, 0.55);
    layer.add(head);
    const slot = solid(new THREE.BoxGeometry(0.9, 0.08, 0.16), dark);
    slot.position.set(x, -hHalf - 0.15, 0.55);
    layer.add(slot);
  });

  if (options.pogoPins) {
    for (let i = 0; i < 3; i += 1) {
      const pin = solid(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 10), gold);
      pin.position.set(-wHalf * 0.25 + i * 2.2, -hHalf - 0.02, -0.45);
      layer.add(pin);
    }
  }
}
