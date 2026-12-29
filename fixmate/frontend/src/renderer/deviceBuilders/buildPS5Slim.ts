import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import { createDetailedMotherboardTexture } from '../proceduralHardwareModel';

export function buildPS5Slim(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;

  // =========================================================================
  // LAYER 1: SCULPTED WHITE WING FACEPLATES (TOP GLOSS / BOTTOM MATTE SPLIT)
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf * 0.7, exploded: 95 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  // Top Left Wing (High-Gloss Finish)
  const topWingGeom = new THREE.BoxGeometry(width * 0.45, height * 0.46, 3.5);
  const glossWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04
  });
  const topWing = new THREE.Mesh(topWingGeom, glossWhiteMat);
  topWing.position.set(-wHalf * 0.5, height * 0.24, 0);
  ctx.displayLayer.add(topWing);
  ctx.registerMesh(topWing, 'ps5-left-cover-plate', 'display');

  // Bottom Left Wing (Matte Textured Finish)
  const botWingGeom = new THREE.BoxGeometry(width * 0.45, height * 0.46, 3.5);
  const matteWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55, metalness: 0.1 });
  const botWing = new THREE.Mesh(botWingGeom, matteWhiteMat);
  botWing.position.set(-wHalf * 0.5, -height * 0.24, 0);
  ctx.displayLayer.add(botWing);
  ctx.registerMesh(botWing, 'ps5-matte-left-wing', 'display');

  // Right Side Upper & Lower Wing Faceplates
  const rTopWing = new THREE.Mesh(topWingGeom, glossWhiteMat);
  rTopWing.position.set(wHalf * 0.5, height * 0.24, 0);
  ctx.displayLayer.add(rTopWing);
  ctx.registerMesh(rTopWing, 'ps5-right-cover-plate', 'display');

  // =========================================================================
  // LAYER 2: DETACHABLE ULTRA HD BLU-RAY OPTICAL DISC DRIVE MODULE
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.35, exploded: 45 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  const driveW = width * 0.42;
  const driveH = height * 0.40;
  const driveD = thickness * 0.32;
  const driveGeom = new THREE.BoxGeometry(driveW, driveH, driveD);
  const driveMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.85, roughness: 0.4 });
  const driveMesh = new THREE.Mesh(driveGeom, driveMat);
  driveMesh.position.set(wHalf * 0.5, -height * 0.22, 0);
  ctx.midplateLayer.add(driveMesh);
  ctx.registerMesh(driveMesh, 'ps5-optical-drive', 'midplate');

  // Disc Insertion Slot (Black Glossy Bezel)
  const slotGeom = new THREE.BoxGeometry(2.5, driveH * 0.85, 1.2);
  const slotMat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.8 });
  const slot = new THREE.Mesh(slotGeom, slotMat);
  slot.position.set(wHalf * 0.5 + driveW / 2 - 1, -height * 0.22, driveD / 2);
  ctx.midplateLayer.add(slot);

  // Tool-Free Quick Release Latch
  const latchGeom = new THREE.BoxGeometry(8, 14, 2);
  const latchMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.4 });
  const latch = new THREE.Mesh(latchGeom, latchMat);
  latch.position.set(wHalf * 0.5 - driveW / 2 + 6, -height * 0.22 + driveH / 2 - 10, 0);
  ctx.midplateLayer.add(latch);

  // =========================================================================
  // LAYER 3: 120mm DOUBLE-SIDED INTAKE CENTRIFUGAL COOLING FAN
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -32 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  // 120mm Centrifugal Blower Fan Housing
  const fanRadius = Math.min(width, thickness) * 0.45;
  const fanGeom = new THREE.CylinderGeometry(fanRadius, fanRadius, 36, 36);
  const fanMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.4 });
  const fanMesh = new THREE.Mesh(fanGeom, fanMat);
  fanMesh.rotation.z = Math.PI / 2;
  fanMesh.position.set(0, height * 0.22, 0);
  ctx.motherboardLayer.add(fanMesh);
  ctx.registerMesh(fanMesh, 'ps5-cooling-fan', 'motherboard');

  // Aerofoil Impeller Fan Blades
  for (let b = 0; b < 18; b++) {
    const angle = (b / 18) * Math.PI * 2;
    const bladeGeom = new THREE.BoxGeometry(16, 2, 28);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const blade = new THREE.Mesh(bladeGeom, bladeMat);
    blade.position.set(0, height * 0.22 + Math.cos(angle) * (fanRadius * 0.6), Math.sin(angle) * (fanRadius * 0.6));
    blade.rotation.x = angle;
    ctx.motherboardLayer.add(blade);
  }

  // =========================================================================
  // LAYER 4: AMD OBERON APU MAINBOARD & 4-PIPE COPPER HEATSINK (LIQUID METAL)
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.35, exploded: -60 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const boardW = width * 0.85;
  const boardH = height * 0.70;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.8);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'SONY AMD OBERON APU (LIQUID METAL TIM)', 'obsidian');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.35 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(0, -height * 0.08, 0);
  ctx.batteryLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'ps5-mainboard', 'battery');

  // AMD Oberon Custom Processor (Zen 2 + RDNA 2)
  const apuGeom = new THREE.BoxGeometry(38, 38, 1.2);
  const apuMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.95, roughness: 0.25 }); // Liquid metal mirror block
  const apuMesh = new THREE.Mesh(apuGeom, apuMat);
  apuMesh.position.set(0, -height * 0.08, 1.5);
  ctx.batteryLayer.add(apuMesh);
  ctx.registerMesh(apuMesh, 'ps5-amd-apu', 'battery');

  // 4 Thick Copper Heat Pipes & Dense Aluminum Fin Radiator Stack
  const heatSinkGeom = new THREE.BoxGeometry(boardW * 0.80, 55, 24);
  const heatSinkMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.4 });
  const heatSink = new THREE.Mesh(heatSinkGeom, heatSinkMat);
  heatSink.position.set(0, height * 0.22, -14);
  ctx.batteryLayer.add(heatSink);
  ctx.registerMesh(heatSink, 'ps5-heatsink-assembly', 'battery');

  for (let p = 0; p < 4; p++) {
    const pipeGeom = new THREE.CylinderGeometry(3.5, 3.5, boardH * 0.55, 16);
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.95, roughness: 0.3 });
    const pipe = new THREE.Mesh(pipeGeom, pipeMat);
    pipe.position.set(-30 + p * 20, 0, 10);
    ctx.batteryLayer.add(pipe);
  }

  // =========================================================================
  // LAYER 5: INTERNAL 370W POWER SUPPLY UNIT (PSU) & HIGH-VOLTAGE CAGE
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.6, exploded: -80 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  const psuW = width * 0.75;
  const psuH = height * 0.32;
  const psuD = thickness * 0.45;
  const psuGeom = new THREE.BoxGeometry(psuW, psuH, psuD);
  const psuMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.45 });
  const psuMesh = new THREE.Mesh(psuGeom, psuMat);
  psuMesh.position.set(0, -hHalf + psuH / 2 + 10, 0);
  ctx.cameraLayer.add(psuMesh);
  ctx.registerMesh(psuMesh, 'ps5-power-supply', 'camera');

  // =========================================================================
  // LAYER 6: INNER BLACK CHASSIS SKELETON & REAR I/O PLATE
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.8, exploded: -105 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const chassisGeom = new THREE.BoxGeometry(width * 0.78, height * 0.92, thickness * 0.85);
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.65, metalness: 0.3 });
  const chassisMesh = new THREE.Mesh(chassisGeom, chassisMat);
  chassisMesh.castShadow = true;
  ctx.chassisLayer.add(chassisMesh);
  ctx.registerMesh(chassisMesh, 'ps5-inner-frame', 'frame');

  // Rear High-Speed I/O Port Plate (Dual USB 3.2 10Gbps, HDMI 2.1, Gigabit LAN, AC)
  const ioGeom = new THREE.BoxGeometry(28, height * 0.55, 3.5);
  const ioMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.9, roughness: 0.35 });
  const ioMesh = new THREE.Mesh(ioGeom, ioMat);
  ioMesh.position.set(0, 0, -thickness * 0.42);
  ctx.chassisLayer.add(ioMesh);
  ctx.registerMesh(ioMesh, 'ps5-rear-io-ports', 'frame');
}
