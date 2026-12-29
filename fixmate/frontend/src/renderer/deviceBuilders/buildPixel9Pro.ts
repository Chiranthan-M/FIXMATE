import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createScreenTexture,
  createDetailedMotherboardTexture,
  createMagsafeCoilTexture,
  createCameraSensorTexture,
  createBatteryLabelTexture,
  createFrostedGlassBackTexture
} from '../proceduralHardwareModel';
import { addPhoneExteriorKit } from '../labParts';

export function buildPixel9Pro(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;
  const cornerR = 12.0; // Iconic rounded pill corners for Pixel 9 Pro

  // =========================================================================
  // LAYER 1: SUPER ACTUA OLED DISPLAY (Corning Gorilla Glass Victus 2)
  // =========================================================================
  ctx.layerZOffsets.display = { home: 0, exploded: 68 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const screenShape = ctx.makeRoundedShape(width - 0.4, height - 0.4, cornerR);
  const screenGeom = new THREE.ExtrudeGeometry(screenShape, {
    depth: 1.1,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.35,
    bevelThickness: 0.35
  });
  screenGeom.center();

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x060911,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 0.88
  });
  const displayMesh = new THREE.Mesh(screenGeom, glassMat);
  displayMesh.position.z = tHalf - 0.85;
  displayMesh.castShadow = true;
  ctx.displayLayer.add(displayMesh);
  ctx.registerMesh(displayMesh, 'pixel-display', 'display');

  // Active Super Actua Display Screen Plane (with centered punch-hole camera)
  const oledTex = createScreenTexture(ctx.profile);
  const oledGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
  const oledMat = new THREE.MeshBasicMaterial({ map: oledTex });
  const oledMesh = new THREE.Mesh(oledGeom, oledMat);
  oledMesh.position.z = tHalf + 0.12;
  ctx.displayLayer.add(oledMesh);
  ctx.registerMesh(oledMesh, 'pixel-display', 'display');

  // =========================================================================
  // LAYER 2: MIDPLATE & WIRELESS CHARGING COIL
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: 0, exploded: 28 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  const midShape = ctx.makeRoundedShape(width - 3.2, height - 3.2, cornerR - 1.5);
  const midGeom = new THREE.ExtrudeGeometry(midShape, { depth: 0.65, bevelEnabled: false });
  midGeom.center();
  const midMat = new THREE.MeshStandardMaterial({ color: 0x242831, metalness: 0.85, roughness: 0.48 });
  const midMesh = new THREE.Mesh(midGeom, midMat);
  midMesh.position.z = 0.7;
  ctx.midplateLayer.add(midMesh);
  ctx.registerMesh(midMesh, 'pixel-frame', 'midplate');

  // Wireless Charging Coil with G-Logo Center Magnet Array
  const coilTex = createMagsafeCoilTexture();
  const coilGeom = new THREE.CylinderGeometry(25, 25, 0.4, 32);
  const coilMat = new THREE.MeshStandardMaterial({ map: coilTex, roughness: 0.45, metalness: 0.72 });
  const coilMesh = new THREE.Mesh(coilGeom, coilMat);
  coilMesh.rotation.x = Math.PI / 2;
  coilMesh.position.set(0, -8, -0.2);
  ctx.midplateLayer.add(coilMesh);
  ctx.registerMesh(coilMesh, 'pixel-wireless-coil', 'midplate');

  // =========================================================================
  // LAYER 3: GOOGLE TENSOR G4 MOTHERBOARD & TITAN M2 SECURITY CHIP
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -30 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.42;
  const boardH = height * 0.68;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.3);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'GOOGLE TENSOR G4 • TITAN M2', 'sapphire');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.45 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(wHalf - boardW / 2 - 3.0, 10, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'pixel-motherboard', 'motherboard');

  // Google Tensor G4 SoC Laser Heat Spreader Package
  const socGeom = new THREE.BoxGeometry(15, 15, 0.8);
  const socMat = new THREE.MeshStandardMaterial({ color: 0x090b10, metalness: 0.92, roughness: 0.35 });
  const socMesh = new THREE.Mesh(socGeom, socMat);
  socMesh.position.set(wHalf - boardW / 2 - 3.0, 20, 0.8);
  ctx.motherboardLayer.add(socMesh);
  ctx.registerMesh(socMesh, 'tensor-g4', 'motherboard');

  // Titan M2 Hardware Security Micro-controller
  const titanGeom = new THREE.BoxGeometry(5.5, 5.5, 0.6);
  const titanMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.3 });
  const titanMesh = new THREE.Mesh(titanGeom, titanMat);
  titanMesh.position.set(wHalf - boardW / 2 - 3.0 - 6, 8, 0.8);
  ctx.motherboardLayer.add(titanMesh);
  ctx.registerMesh(titanMesh, 'pixel-motherboard', 'motherboard');

  // =========================================================================
  // LAYER 4: 4,700 mAh LITHIUM-POLYMER BATTERY PACK
  // =========================================================================
  ctx.layerZOffsets.battery = { home: 0, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = width * 0.50;
  const batH = height * 0.64;
  const batGeom = new THREE.BoxGeometry(batW, batH, 4.2);
  const batTex = createBatteryLabelTexture('Google Pixel 9 Pro (4,700 mAh)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(-wHalf + batW / 2 + 2.8, -4, -0.8);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'pixel-battery', 'battery');

  // =========================================================================
  // LAYER 5: SIGNATURE PROTRUDING ALUMINUM CAMERA VISOR BAR (50MP + 48MP + 48MP)
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -3.9, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // Iconic Full-Width Protruding Aluminum Camera Visor Bar ($72 \times 24 \times 3.4 mm$)
  const visorW = width - 1.0;
  const visorH = 24.0;
  const visorShape = ctx.makeRoundedShape(visorW, visorH, 11.5);
  const visorGeom = new THREE.ExtrudeGeometry(visorShape, { depth: 3.4, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  visorGeom.center();
  const visorMetalMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3a, // Polished Aerospace Aluminum
    metalness: 0.88,
    roughness: 0.42
  });
  const visorMesh = new THREE.Mesh(visorGeom, visorMetalMat);
  visorMesh.position.set(0, hHalf - 26, 0);
  ctx.cameraLayer.add(visorMesh);
  ctx.registerMesh(visorMesh, 'pixel-visor-bar', 'camera');

  // Dark Oval Camera Pill Window
  const pillW = 46.0;
  const pillH = 17.0;
  const pillShape = ctx.makeRoundedShape(pillW, pillH, 8.5);
  const pillGeom = new THREE.ExtrudeGeometry(pillShape, { depth: 0.6, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.2, bevelThickness: 0.2 });
  pillGeom.center();
  const pillGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x05070c, roughness: 0.08, transmission: 0.88, ior: 1.62 });
  const pillMesh = new THREE.Mesh(pillGeom, pillGlassMat);
  pillMesh.position.set(-6.0, hHalf - 26, -1.9);
  ctx.cameraLayer.add(pillMesh);
  ctx.registerMesh(pillMesh, 'pixel-visor-bar', 'camera');

  // Triple Cameras inside the Pill Window:
  // 1. 50MP Octa PD Main (x = -19)
  // 2. 48MP Ultrawide (x = -7)
  // 3. 48MP 5x Periscope Telephoto with folded rectangular prism (x = 5)
  const lensRimMat = new THREE.MeshStandardMaterial({ color: 0x1f242d, metalness: 0.90, roughness: 0.35 });
  const pixelLenses = [
    { x: -18.0, r: 4.8, isPeri: false, id: 'pixel-cam-50mp-main' },
    { x: -6.5, r: 4.4, isPeri: false, id: 'pixel-cam-48mp-ultrawide' },
    { x: 5.5, r: 4.6, isPeri: true, id: 'pixel-cam-48mp-telephoto' }
  ];

  pixelLenses.forEach(pl => {
    const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(pl.r, pl.r, 1.4, 24), lensRimMat);
    lMesh.rotation.x = Math.PI / 2;
    lMesh.position.set(pl.x, hHalf - 26, -2.1);
    ctx.cameraLayer.add(lMesh);
    ctx.registerMesh(lMesh, 'pixel-visor-bar', 'camera');
  });

  // Right Side of Visor Bar: Infrared Medical Thermometer Sensor & LED Flash
  const thermoMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.6, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.3, roughness: 0.4 })
  );
  thermoMesh.rotation.x = Math.PI / 2;
  thermoMesh.position.set(23.0, hHalf - 22, -1.9);
  ctx.cameraLayer.add(thermoMesh);
  ctx.registerMesh(thermoMesh, 'pixel-visor-bar', 'camera');

  const flashMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.4, 0.6, 20),
    new THREE.MeshStandardMaterial({ color: 0xfff0d4, metalness: 0.2, roughness: 0.4 })
  );
  flashMesh.rotation.x = Math.PI / 2;
  flashMesh.position.set(23.0, hHalf - 30, -1.9);
  ctx.cameraLayer.add(flashMesh);

  // =========================================================================
  // LAYER 6: POLISHED ALUMINUM FRAME & OBSIDIAN MATTE BACK GLASS
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: 0, exploded: -96 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const frameShape = ctx.makeRoundedShape(width, height, cornerR);
  const frameHole = ctx.makeRoundedShape(width - 3.2, height - 3.2, cornerR - 1.5);
  frameShape.holes.push(frameHole);

  const frameGeom = new THREE.ExtrudeGeometry(frameShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  frameGeom.center();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x333842, metalness: 0.88, roughness: 0.44 });
  const frameMesh = new THREE.Mesh(frameGeom, frameMat);
  frameMesh.castShadow = true;
  ctx.chassisLayer.add(frameMesh);
  ctx.registerMesh(frameMesh, 'pixel-frame', 'frame');

  // Obsidian Satin Matte Back Glass Panel
  const backShape = ctx.makeRoundedShape(width - 0.8, height - 0.8, cornerR - 0.4);
  const backGeom = new THREE.ExtrudeGeometry(backShape, { depth: 0.85, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.35, bevelThickness: 0.35 });
  backGeom.center();
  const backMat = new THREE.MeshPhysicalMaterial({ color: 0x161a22, roughness: 0.48, metalness: 0.32, clearcoat: 0.8 });
  const backMesh = new THREE.Mesh(backGeom, backMat);
  backMesh.position.z = -3.55;
  ctx.chassisLayer.add(backMesh);
  ctx.registerMesh(backMesh, 'pixel-back-glass', 'frame');

  // G Logo Silk-Screen Plane
  const backTex = createFrostedGlassBackTexture(ctx.profile);
  const activeBackGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
  const activeBackMat = new THREE.MeshStandardMaterial({ map: backTex, metalness: 0.35, roughness: 0.35 });
  const activeBackMesh = new THREE.Mesh(activeBackGeom, activeBackMat);
  activeBackMesh.rotation.y = Math.PI;
  activeBackMesh.position.z = -4.36;
  ctx.chassisLayer.add(activeBackMesh);
  ctx.registerMesh(activeBackMesh, 'pixel-back-glass', 'frame');

  // Shared hardware lab exterior kit: USB-C port, speaker grille, SIM tray, keys
  addPhoneExteriorKit(ctx, {
    metalColor: '#333842',
    chargingComponentId: 'pixel-charging-port',
    speakerComponentId: 'pixel-speaker',
    simTrayComponentId: 'pixel-sim-tray',
    speakerSide: 'right',
    simTray: { side: 'bottom', x: -24 },
    buttons: [
      { side: 'right', y: 28, length: 15, type: 'power' },
      { side: 'right', y: 8, length: 20, type: 'volume' }
    ],
    screws: [-27, 27]
  });
}
