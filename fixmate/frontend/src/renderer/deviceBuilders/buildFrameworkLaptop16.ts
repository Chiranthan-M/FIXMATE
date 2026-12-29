import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createLaptopScreenTexture,
  createDetailedMotherboardTexture,
  createBatteryLabelTexture
} from '../proceduralHardwareModel';

export function buildFrameworkLaptop16(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;

  // =========================================================================
  // LAYER 1: 16" 165Hz DISPLAY WITH MAGNETIC SNAP-FIT BEZEL & WEBCAM PRIVACY
  // =========================================================================
  ctx.layerZOffsets.display = { home: 1.8, exploded: 80 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const lidShape = ctx.makeRoundedShape(width - 2, height - 2, 4.0);
  const lidGeom = new THREE.ExtrudeGeometry(lidShape, { depth: 2.4, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.35, bevelThickness: 0.35 });
  lidGeom.center();
  const lidTex = createLaptopScreenTexture(ctx.profile);
  const lidMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: lidTex, roughness: 0.5, metalness: 0.25 });
  const lidMesh = new THREE.Mesh(lidGeom, lidMat);
  lidMesh.castShadow = true;
  ctx.displayLayer.add(lidMesh);
  ctx.registerMesh(lidMesh, 'fw16-display-lid', 'display');

  // Magnetic Snap-Fit Bezel (Signature Translucent Orange / Black)
  const bezelShape = ctx.makeRoundedShape(width - 1.5, height - 1.5, 3.8);
  const bezelHole = ctx.makeRoundedShape(width - 22, height - 22, 2.0);
  bezelShape.holes.push(bezelHole);
  const bezelGeom = new THREE.ExtrudeGeometry(bezelShape, { depth: 0.5, bevelEnabled: false });
  bezelGeom.center();
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0xea580c, metalness: 0.4, roughness: 0.45 }); // Framework signature orange
  const bezelMesh = new THREE.Mesh(bezelGeom, bezelMat);
  bezelMesh.position.z = 1.4;
  ctx.displayLayer.add(bezelMesh);
  ctx.registerMesh(bezelMesh, 'fw16-magnetic-bezel', 'display');

  // Modular Webcam & Microphone Module with Physical Privacy Switches
  const camModuleGeom = new THREE.BoxGeometry(36, 8, 0.8);
  const camModuleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  const camModule = new THREE.Mesh(camModuleGeom, camModuleMat);
  camModule.position.set(0, hHalf - 7, 1.4);
  ctx.displayLayer.add(camModule);
  ctx.registerMesh(camModule, 'fw16-modular-webcam', 'display');

  // =========================================================================
  // LAYER 2: MODULAR INPUT DECK & SWAPPABLE KEYBOARD MODULE (Midplate)
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: 0.6, exploded: 35 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Swappable Keyboard Module (Left/Center offset capable)
  const kbW = width * 0.62;
  const kbH = height * 0.48;
  const kbGeom = new THREE.BoxGeometry(kbW, kbH, 1.2);
  const kbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const kbMesh = new THREE.Mesh(kbGeom, kbMat);
  kbMesh.position.set(-width * 0.12, height * 0.18, 0);
  ctx.midplateLayer.add(kbMesh);
  ctx.registerMesh(kbMesh, 'fw16-modular-keyboard', 'midplate');

  // Modular Numpad / Spacer Module (Right Side)
  const numW = width * 0.22;
  const numGeom = new THREE.BoxGeometry(numW, kbH, 1.2);
  const numMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const numMesh = new THREE.Mesh(numGeom, numMat);
  numMesh.position.set(width * 0.32, height * 0.18, 0);
  ctx.midplateLayer.add(numMesh);
  ctx.registerMesh(numMesh, 'fw16-modular-numpad', 'midplate');

  // Centered Modular Glass Trackpad & Spacer System
  const padW = width * 0.38;
  const padH = height * 0.36;
  const padGeom = new THREE.BoxGeometry(padW, padH, 0.8);
  const padMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.38 });
  const padMesh = new THREE.Mesh(padGeom, padMat);
  padMesh.position.set(0, -height * 0.25, 0);
  ctx.midplateLayer.add(padMesh);
  ctx.registerMesh(padMesh, 'fw16-keyboard-deck', 'midplate');

  // =========================================================================
  // LAYER 3: FRAMEWORK 16 MAINBOARD (Removable SO-DIMM RAM & M.2 2280 NVMe)
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: -0.8, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.75;
  const boardH = height * 0.38;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.3);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'FRAMEWORK 16 AMD RYZEN 7040 OCTA-CORE', 'obsidian');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.35 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(0, height * 0.20, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'fw16-motherboard', 'motherboard');

  // TWO USER-ACCESSIBLE SO-DIMM DDR5 SLOTS (Removable RAM)
  [-16, 16].forEach((rx, idx) => {
    const ramGeom = new THREE.BoxGeometry(45, 14, 2.0);
    const ramMat = new THREE.MeshStandardMaterial({ color: 0x166534, metalness: 0.5, roughness: 0.45 });
    const ramMesh = new THREE.Mesh(ramGeom, ramMat);
    ramMesh.position.set(rx, height * 0.16, 1.2);
    ctx.motherboardLayer.add(ramMesh);
    ctx.registerMesh(ramMesh, `fw16-sodimm-ram-${idx + 1}`, 'motherboard');
  });

  // TWO M.2 2280 NVMe SSD SLOTS WITH COPPER HEAT SHIELDS
  [-width * 0.24, width * 0.24].forEach((sx, idx) => {
    const ssdGeom = new THREE.BoxGeometry(18, 48, 1.6);
    const ssdMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.88, roughness: 0.35 });
    const ssdMesh = new THREE.Mesh(ssdGeom, ssdMat);
    ssdMesh.position.set(sx, height * 0.20, 1.0);
    ctx.motherboardLayer.add(ssdMesh);
    ctx.registerMesh(ssdMesh, `fw16-m2-ssd-${idx + 1}`, 'motherboard');
  });

  // =========================================================================
  // LAYER 4: 85 Wh USER-REMOVABLE BATTERY PACK WITH CAPTIVE FASTENERS
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -1.8, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = width * 0.86;
  const batH = height * 0.42;
  const batGeom = new THREE.BoxGeometry(batW, batH, 4.5);
  const batTex = createBatteryLabelTexture('Framework Laptop 16 (85 Wh User-Replaceable Pack)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(0, -height * 0.22, 0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'fw16-battery', 'battery');

  // Captive Torx T5 Fastener Brackets on Battery Tabs
  [-batW / 2 + 15, 0, batW / 2 - 15].forEach((bx, idx) => {
    const screw = ctx.createScrewMesh(1.0, 1.4);
    screw.position.set(bx, -height * 0.22 + batH / 2 - 4, 2.5);
    ctx.batteryLayer.add(screw);
  });

  // =========================================================================
  // LAYER 5: 6 EXPANSION CARD MODULES & SWAPPABLE GRAPHICS MODULE (DUAL BLOWERS)
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -2.2, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // 6 HOT-SWAPPABLE EXPANSION CARDS (3 on Left, 3 on Right)
  const cardTypes = ['USB-C', 'USB-A', 'HDMI', 'DisplayPort', 'MicroSD', 'Audio'];
  [-1, 1].forEach((side, sIdx) => {
    for (let c = 0; c < 3; c++) {
      const cardGeom = new THREE.BoxGeometry(8, 28, 4.5);
      const cardMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.35 });
      const cardMesh = new THREE.Mesh(cardGeom, cardMat);
      cardMesh.position.set(side * (wHalf - 3), height * 0.32 - c * 34, 0);
      ctx.cameraLayer.add(cardMesh);
      ctx.registerMesh(cardMesh, `fw16-expansion-card-${sIdx * 3 + c + 1}`, 'camera');
    }
  });

  // SWAPPABLE REAR GRAPHICS MODULE BAY (AMD Radeon RX 7700S GPU with DUAL BLOWER FANS)
  const gpuBayW = width * 0.88;
  const gpuBayH = 48.0;
  const gpuBayGeom = new THREE.BoxGeometry(gpuBayW, gpuBayH, 9.0);
  const gpuBayMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.4 });
  const gpuBayMesh = new THREE.Mesh(gpuBayGeom, gpuBayMat);
  gpuBayMesh.position.set(0, hHalf + gpuBayH / 2 - 12, 0);
  ctx.cameraLayer.add(gpuBayMesh);
  ctx.registerMesh(gpuBayMesh, 'fw16-graphics-module-bay', 'camera');

  // Dual High-CFM Centrifugal Blower Fans inside Graphics Module
  [-gpuBayW * 0.3, gpuBayW * 0.3].forEach((fx, idx) => {
    const fanGeom = new THREE.CylinderGeometry(18, 18, 7.5, 32);
    const fanMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.5 });
    const fanMesh = new THREE.Mesh(fanGeom, fanMat);
    fanMesh.rotation.x = Math.PI / 2;
    fanMesh.position.set(fx, hHalf + gpuBayH / 2 - 12, 0);
    ctx.cameraLayer.add(fanMesh);
    ctx.registerMesh(fanMesh, `fw16-gpu-blower-fan-${idx + 1}`, 'camera');

    // Copper Heat Pipe & Radiator Fins
    const finGeom = new THREE.BoxGeometry(28, 12, 6);
    const finMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.92, roughness: 0.3 });
    const finMesh = new THREE.Mesh(finGeom, finMat);
    finMesh.position.set(fx + (idx === 0 ? -18 : 18), hHalf + gpuBayH / 2 - 12, 0);
    ctx.cameraLayer.add(finMesh);
  });

  // =========================================================================
  // LAYER 6: LOWER CHASSIS & REMOVABLE BOTTOM COVER WITH CAPTIVE FASTENERS
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -3.5, exploded: -98 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const botShape = ctx.makeRoundedShape(width - 2, height - 2, 4.0);
  const botGeom = new THREE.ExtrudeGeometry(botShape, { depth: 2.2, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.35, bevelThickness: 0.35 });
  botGeom.center();
  const botMat = new THREE.MeshStandardMaterial({ color: 0x333b47, metalness: 0.88, roughness: 0.45 });
  const botMesh = new THREE.Mesh(botGeom, botMat);
  botMesh.castShadow = true;
  ctx.chassisLayer.add(botMesh);
  ctx.registerMesh(botMesh, 'fw16-bottom-cover', 'frame');
}
