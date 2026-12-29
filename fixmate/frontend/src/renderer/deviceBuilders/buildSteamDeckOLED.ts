import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createHandheldScreenTexture,
  createDetailedMotherboardTexture,
  createBatteryLabelTexture
} from '../proceduralHardwareModel';

export function buildSteamDeckOLED(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;

  // =========================================================================
  // LAYER 1: 7.4" 90Hz SAMSUNG OLED DISPLAY (Etched Anti-Glare Glass)
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf * 0.45, exploded: 70 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const screenW = 168.0;
  const screenH = 106.0;
  const screenGeom = new THREE.BoxGeometry(screenW, screenH, 1.4);
  const screenTex = createHandheldScreenTexture(ctx.profile);
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: screenTex,
    roughness: 0.35,
    metalness: 0.2,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.12
  });
  const screenMesh = new THREE.Mesh(screenGeom, screenMat);
  screenMesh.castShadow = true;
  ctx.displayLayer.add(screenMesh);
  ctx.registerMesh(screenMesh, 'deck-oled-display-panel', 'display');

  // =========================================================================
  // LAYER 2: CONTROLS (DUAL THUMBSTICKS, DUAL HAPTIC TRACKPADS, ABXY, D-PAD)
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.25, exploded: 35 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Dual Concave Thumbsticks with Capacitive Touch Caps
  const stickMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.3 });
  const stickCapMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.1 });

  [-width * 0.38, width * 0.38].forEach((sx, idx) => {
    const stickBase = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.5, 5, 24), stickMat);
    stickBase.rotation.x = Math.PI / 2;
    stickBase.position.set(sx, height * 0.22, 2.5);

    const stickCap = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 7.5, 1.5, 24), stickCapMat);
    stickCap.rotation.x = Math.PI / 2;
    stickCap.position.set(sx, height * 0.22, 5.2);

    ctx.midplateLayer.add(stickBase);
    ctx.midplateLayer.add(stickCap);
    ctx.registerMesh(stickBase, `deck-thumbstick-${idx === 0 ? 'left' : 'right'}`, 'midplate');
  });

  // Dual Square Haptic Trackpads (32.5 x 32.5 mm) with Sub-Surface Linear Actuators
  const padMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.5 });
  [-width * 0.38, width * 0.38].forEach((px, idx) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(32.5, 32.5, 1.2), padMat);
    pad.position.set(px, -height * 0.14, 1.2);
    ctx.midplateLayer.add(pad);
    ctx.registerMesh(pad, `deck-haptic-trackpad-${idx === 0 ? 'left' : 'right'}`, 'midplate');
  });

  // D-Pad (Left Side) & ABXY Cluster (Right Side)
  const dpadGeom = new THREE.BoxGeometry(26, 26, 1.6);
  const dpadMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
  const dpad = new THREE.Mesh(dpadGeom, dpadMat);
  dpad.position.set(-width * 0.38, height * 0.02, 1.8);
  ctx.midplateLayer.add(dpad);
  ctx.registerMesh(dpad, 'deck-dpad', 'midplate');

  const abxyGeom = new THREE.BoxGeometry(26, 26, 1.6);
  const abxy = new THREE.Mesh(abxyGeom, dpadMat);
  abxy.position.set(width * 0.38, height * 0.02, 1.8);
  ctx.midplateLayer.add(abxy);
  ctx.registerMesh(abxy, 'deck-abxy-cluster', 'midplate');

  // =========================================================================
  // LAYER 3: AMD 6nm SEPHIROTH APU MAINBOARD & BLOWER FAN COOLING
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.52;
  const boardH = height * 0.65;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.4);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'AMD SEPHIROTH 6nm APU • 16GB LPDDR5', 'obsidian');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.35 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(0, 4, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'deck-mainboard', 'motherboard');

  // Centrifugal Blower Cooling Fan
  const fanRadius = 24.0;
  const fanGeom = new THREE.CylinderGeometry(fanRadius, fanRadius, 8.5, 32);
  const fanMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.4 });
  const fanMesh = new THREE.Mesh(fanGeom, fanMat);
  fanMesh.rotation.x = Math.PI / 2;
  fanMesh.position.set(boardW * 0.25, 14, 0);
  ctx.motherboardLayer.add(fanMesh);
  ctx.registerMesh(fanMesh, 'deck-cooling-fan', 'motherboard');

  // Copper Heat Pipe & Exhaust Radiator Fin Stack (Top Exhaust)
  const pipeGeom = new THREE.BoxGeometry(boardW * 0.65, 8, 2.5);
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.95, roughness: 0.3 });
  const pipe = new THREE.Mesh(pipeGeom, pipeMat);
  pipe.position.set(-6, 26, 1.2);
  ctx.motherboardLayer.add(pipe);

  const radGeom = new THREE.BoxGeometry(45, 14, 7);
  const rad = new THREE.Mesh(radGeom, pipeMat);
  rad.position.set(boardW * 0.25, hHalf - 8, 1.2);
  ctx.motherboardLayer.add(rad);
  ctx.registerMesh(rad, 'deck-copper-heatsink', 'motherboard');

  // Swappable M.2 2230 NVMe SSD with Thermal Sleeve
  const ssdGeom = new THREE.BoxGeometry(22, 30, 1.6);
  const ssdMat = new THREE.MeshStandardMaterial({ color: 0x166534, metalness: 0.6, roughness: 0.4 });
  const ssdMesh = new THREE.Mesh(ssdGeom, ssdMat);
  ssdMesh.position.set(-boardW * 0.24, -10, 1.0);
  ctx.motherboardLayer.add(ssdMesh);
  ctx.registerMesh(ssdMesh, 'deck-m2-ssd', 'motherboard');

  // =========================================================================
  // LAYER 4: 50 Wh 2-CELL LITHIUM-ION BATTERY PACK
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.35, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = width * 0.44;
  const batH = height * 0.52;
  const batGeom = new THREE.BoxGeometry(batW, batH, 5.2);
  const batTex = createBatteryLabelTexture('Steam Deck OLED (50 Wh 2-Cell Pack)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(-width * 0.05, -6, 0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'deck-battery', 'battery');

  // =========================================================================
  // LAYER 5: 4 REAR GRIP PADDLES (L4, L5, R4, R5) & STEREO SPEAKERS
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.55, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // 4 Ergonomic Grip Buttons on Back Case
  const paddleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });
  const paddles = [
    { x: -width * 0.36, y: 16, id: 'deck-paddle-l4' },
    { x: -width * 0.36, y: -16, id: 'deck-paddle-l5' },
    { x: width * 0.36, y: 16, id: 'deck-paddle-r4' },
    { x: width * 0.36, y: -16, id: 'deck-paddle-r5' }
  ];

  paddles.forEach(p => {
    const padMesh = new THREE.Mesh(new THREE.BoxGeometry(16, 26, 3), paddleMat);
    padMesh.position.set(p.x, p.y, -2.5);
    ctx.cameraLayer.add(padMesh);
    ctx.registerMesh(padMesh, p.id, 'camera');
  });

  // Stereo Speakers with Enclosed Resonance Chambers
  [-width * 0.28, width * 0.28].forEach((spx, idx) => {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(22, 14, 5), new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.7, roughness: 0.5 }));
    spk.position.set(spx, -height * 0.26, 0);
    ctx.cameraLayer.add(spk);
    ctx.registerMesh(spk, `deck-speaker-${idx === 0 ? 'left' : 'right'}`, 'camera');
  });

  // =========================================================================
  // LAYER 6: ERGONOMIC CONTOURED HANDHELD CHASSIS & BACK SHELL
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.5, exploded: -95 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const chassisGeom = new THREE.BoxGeometry(width, height, thickness);
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x111622, // Matte dark slate ergonomic handheld shell
    roughness: 0.65,
    metalness: 0.25
  });
  const chassisMesh = new THREE.Mesh(chassisGeom, chassisMat);
  chassisMesh.castShadow = true;
  ctx.chassisLayer.add(chassisMesh);
  ctx.registerMesh(chassisMesh, 'deck-chassis-shell', 'frame');
}
