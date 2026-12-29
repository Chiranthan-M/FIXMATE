import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createLaptopScreenTexture,
  createDetailedMotherboardTexture,
  createBatteryLabelTexture
} from '../proceduralHardwareModel';

export function buildMacBookAirM3(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;

  // =========================================================================
  // LAYER 1: DISPLAY LID ASSEMBLY (13.6" Liquid Retina with Camera Notch)
  // =========================================================================
  ctx.layerZOffsets.display = { home: 1.5, exploded: 75 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const lidShape = ctx.makeRoundedShape(width - 2, height - 2, 6.0);
  const lidGeom = new THREE.ExtrudeGeometry(lidShape, { depth: 2.2, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  lidGeom.center();
  const lidTex = createLaptopScreenTexture(ctx.profile);
  const lidMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: lidTex,
    roughness: 0.46,
    metalness: 0.2,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.15
  });
  const lidMesh = new THREE.Mesh(lidGeom, lidMat);
  lidMesh.castShadow = true;
  ctx.displayLayer.add(lidMesh);
  ctx.registerMesh(lidMesh, 'mba13-display-lid', 'display');

  // Camera Notch at Top Bezel (1080p FaceTime HD Camera)
  const notchGeom = new THREE.BoxGeometry(26, 4.2, 0.4);
  const notchMat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.6 });
  const notchMesh = new THREE.Mesh(notchGeom, notchMat);
  notchMesh.position.set(0, hHalf - 5, 1.2);
  ctx.displayLayer.add(notchMesh);

  // =========================================================================
  // LAYER 2: KEYBOARD & FORCE TOUCH GLASS TRACKPAD (Top Case Deck)
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: 0.5, exploded: 30 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Recessed Magic Keyboard Well
  const kbW = width * 0.86;
  const kbH = height * 0.46;
  const kbGeom = new THREE.BoxGeometry(kbW, kbH, 0.8);
  const kbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
  const kbMesh = new THREE.Mesh(kbGeom, kbMat);
  kbMesh.position.set(0, height * 0.18, 0);
  ctx.midplateLayer.add(kbMesh);

  // 78 Scissor-Mechanism Keycaps
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x0a0f18, roughness: 0.65 });
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      const kw = (kbW - 28) / 14;
      const kh = (kbH - 18) / 5;
      const key = new THREE.Mesh(new THREE.BoxGeometry(kw - 1.4, kh - 1.4, 0.5), keyMat);
      key.position.set(-kbW / 2 + 14 + c * kw + kw / 2, kbH / 2 - 9 - r * kh - kh / 2 + height * 0.18, 0.5);
      ctx.midplateLayer.add(key);
    }
  }

  // Force Touch Haptic Glass Trackpad (with 4 Strain Gauge Sensors)
  const padW = width * 0.42;
  const padH = height * 0.34;
  const padGeom = new THREE.BoxGeometry(padW, padH, 0.6);
  const padMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.40 });
  const padMesh = new THREE.Mesh(padGeom, padMat);
  padMesh.position.set(0, -height * 0.26, 0);
  ctx.midplateLayer.add(padMesh);
  ctx.registerMesh(padMesh, 'mba13-trackpad', 'midplate');

  // =========================================================================
  // LAYER 3: 100% FANLESS PASSIVE THERMAL ARCHITECTURE & APPLE M3 LOGIC BOARD
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: -0.8, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.68;
  const boardH = height * 0.35;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.2);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'APPLE M3 UNIFIED SILICON (FANLESS)', 'obsidian');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.35 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(0, height * 0.22, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'mba13-m3-logic-board', 'motherboard');

  // CRITICAL REQUIREMENT: SOLID ANODIZED ALUMINUM PASSIVE HEAT SPREADER
  // Strictly NO fans, NO copper heat pipes!
  const heatSpreaderGeom = new THREE.BoxGeometry(boardW * 0.70, boardH * 0.60, 1.2);
  const heatSpreaderMat = new THREE.MeshStandardMaterial({
    color: 0x334155, // Solid anodized aluminum passive heat spreader
    metalness: 0.90,
    roughness: 0.40
  });
  const heatSpreaderMesh = new THREE.Mesh(heatSpreaderGeom, heatSpreaderMat);
  heatSpreaderMesh.position.set(0, height * 0.22, 0.8);
  ctx.motherboardLayer.add(heatSpreaderMesh);
  ctx.registerMesh(heatSpreaderMesh, 'mba13-passive-heat-spreader', 'motherboard');

  // Apple M3 Unified Silicon Package (8-core CPU, 10-core GPU, 16-core NPU)
  const socGeom = new THREE.BoxGeometry(26, 26, 0.8);
  const socMat = new THREE.MeshStandardMaterial({ color: 0x090b10, metalness: 0.92, roughness: 0.30 });
  const socMesh = new THREE.Mesh(socGeom, socMat);
  socMesh.position.set(0, height * 0.22, 1.5);
  ctx.motherboardLayer.add(socMesh);
  ctx.registerMesh(socMesh, 'mba13-m3-soc', 'motherboard');

  // =========================================================================
  // LAYER 4: 52.6 Wh 4-CELL TERRACED LITHIUM-POLYMER BATTERY POUCH
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -1.6, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = width * 0.84;
  const batH = height * 0.44;
  const batGeom = new THREE.BoxGeometry(batW, batH, 3.5);
  const batTex = createBatteryLabelTexture('Apple MacBook Air 13 (52.6 Wh 4-Cell Terraced Battery)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(0, -height * 0.20, 0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'mba13-battery', 'battery');

  // 4 Terraced Individual Cell Cavities
  for (let i = 0; i < 4; i++) {
    const cellW = (batW - 20) / 4;
    const cellGeom = new THREE.BoxGeometry(cellW - 3, batH - 8, 0.8);
    const cellMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.7 });
    const cell = new THREE.Mesh(cellGeom, cellMat);
    cell.position.set(-batW / 2 + 10 + i * cellW + cellW / 2, -height * 0.20, 1.8);
    ctx.batteryLayer.add(cell);
  }

  // =========================================================================
  // LAYER 5: I/O PORTS (MagSafe 3, Thunderbolt 4, 3.5mm Jack) & 4-SPEAKER SOUND
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -2.0, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // MagSafe 3 Port & Dual Thunderbolt 4 / USB-C Ports (Left Rail)
  const magSafeGeom = new THREE.BoxGeometry(3.5, 9.5, 4.0);
  const magSafeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.3 });
  const magSafe = new THREE.Mesh(magSafeGeom, magSafeMat);
  magSafe.position.set(-wHalf + 2.0, height * 0.34, 0);
  ctx.cameraLayer.add(magSafe);
  ctx.registerMesh(magSafe, 'mba13-magsafe-port', 'camera');

  const tbGeom = new THREE.BoxGeometry(3.5, 18.0, 4.0);
  const tbMesh = new THREE.Mesh(tbGeom, magSafeMat);
  tbMesh.position.set(-wHalf + 2.0, height * 0.22, 0);
  ctx.cameraLayer.add(tbMesh);
  ctx.registerMesh(tbMesh, 'mba13-thunderbolt-ports', 'camera');

  // 3.5mm Headphone Jack (Right Rail)
  const jackGeom = new THREE.CylinderGeometry(2.0, 2.0, 5.0, 16);
  const jack = new THREE.Mesh(jackGeom, magSafeMat);
  jack.rotation.z = Math.PI / 2;
  jack.position.set(wHalf - 2.0, height * 0.32, 0);
  ctx.cameraLayer.add(jack);
  ctx.registerMesh(jack, 'mba13-audio-jack', 'camera');

  // 4-Speaker Sound System Integrated behind Hinge
  [-wHalf * 0.65, wHalf * 0.65].forEach((spx, idx) => {
    const spkGeom = new THREE.BoxGeometry(42, 14, 4.5);
    const spkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.5 });
    const spk = new THREE.Mesh(spkGeom, spkMat);
    spk.position.set(spx, height * 0.38, 0);
    ctx.cameraLayer.add(spk);
    ctx.registerMesh(spk, `mba13-speaker-${idx + 1}`, 'camera');
  });

  // =========================================================================
  // LAYER 6: ANODIZED ALUMINUM BOTTOM CASE & RUBBER FEET
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -3.0, exploded: -95 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const botShape = ctx.makeRoundedShape(width - 2, height - 2, 6.0);
  const botGeom = new THREE.ExtrudeGeometry(botShape, { depth: 1.8, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  botGeom.center();
  const botMat = new THREE.MeshStandardMaterial({
    color: 0x171d28, // Midnight anodized aluminum unibody tone
    metalness: 0.88,
    roughness: 0.48
  });
  const botMesh = new THREE.Mesh(botGeom, botMat);
  botMesh.castShadow = true;
  ctx.chassisLayer.add(botMesh);
  ctx.registerMesh(botMesh, 'mba13-bottom-plate', 'frame');

  // 4 Molded Black Rubber Feet
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], idx) => {
    const footGeom = new THREE.CylinderGeometry(6.5, 6.5, 1.0, 24);
    const footMat = new THREE.MeshStandardMaterial({ color: 0x080b10, roughness: 0.9 });
    const foot = new THREE.Mesh(footGeom, footMat);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(sx * (width / 2 - 24), sy * (height / 2 - 24), -1.2);
    ctx.chassisLayer.add(foot);
  });
}
