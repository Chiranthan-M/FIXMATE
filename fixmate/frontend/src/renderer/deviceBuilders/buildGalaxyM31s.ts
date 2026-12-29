import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createScreenTexture,
  createDetailedMotherboardTexture,
  createBatteryLabelTexture,
  createFrostedGlassBackTexture
} from '../proceduralHardwareModel';
import { addPhoneExteriorKit } from '../labParts';

export function buildGalaxyM31s(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;
  const cornerR = 8.5;

  // =========================================================================
  // LAYER 1: SUPER AMOLED INFINITY-O DISPLAY (Corning Gorilla Glass 3)
  // =========================================================================
  ctx.layerZOffsets.display = { home: 0, exploded: 68 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const screenShape = ctx.makeRoundedShape(width - 0.4, height - 0.4, cornerR);
  const screenGeom = new THREE.ExtrudeGeometry(screenShape, { depth: 1.1, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.35, bevelThickness: 0.35 });
  screenGeom.center();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x070b14, metalness: 0.1, roughness: 0.08, clearcoat: 0.85 });
  const displayMesh = new THREE.Mesh(screenGeom, glassMat);
  displayMesh.position.z = tHalf - 0.85;
  displayMesh.castShadow = true;
  ctx.displayLayer.add(displayMesh);
  ctx.registerMesh(displayMesh, 'm31s-display', 'display');

  // Active AMOLED Screen Plane
  const oledTex = createScreenTexture(ctx.profile);
  const oledGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
  const oledMat = new THREE.MeshBasicMaterial({ map: oledTex });
  const oledMesh = new THREE.Mesh(oledGeom, oledMat);
  oledMesh.position.z = tHalf + 0.12;
  ctx.displayLayer.add(oledMesh);
  ctx.registerMesh(oledMesh, 'm31s-display', 'display');

  // =========================================================================
  // LAYER 2: STRUCTURAL COMPOSITE MIDFRAME PLATE
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: 0, exploded: 28 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  const midShape = ctx.makeRoundedShape(width - 3.2, height - 3.2, cornerR - 1.2);
  const midGeom = new THREE.ExtrudeGeometry(midShape, { depth: 0.7, bevelEnabled: false });
  midGeom.center();
  const midMat = new THREE.MeshStandardMaterial({ color: 0x1f242e, metalness: 0.7, roughness: 0.55 });
  const midMesh = new THREE.Mesh(midGeom, midMat);
  midMesh.position.z = 0.7;
  ctx.midplateLayer.add(midMesh);
  ctx.registerMesh(midMesh, 'm31s-chassis', 'midplate');

  // =========================================================================
  // LAYER 3: EXYNOS 9611 OCTA-CORE MOTHERBOARD (Sapphire Mask)
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -30 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.44;
  const boardH = height * 0.60;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.3);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'SAMSUNG EXYNOS 9611 OCTA-CORE', 'sapphire');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.45 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(wHalf - boardW / 2 - 3.0, 16, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'm31s-motherboard', 'motherboard');

  // =========================================================================
  // LAYER 4: MONSTER 6,000 mAh HIGH-CAPACITY BATTERY PACK
  // =========================================================================
  ctx.layerZOffsets.battery = { home: 0, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  // Extra thick 6,000 mAh battery occupying 65% of interior cavity
  const batW = width * 0.52;
  const batH = height * 0.68;
  const batGeom = new THREE.BoxGeometry(batW, batH, 5.2);
  const batTex = createBatteryLabelTexture('Samsung Galaxy M31s (6,000 mAh Mega Battery)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(-wHalf + batW / 2 + 2.8, -4, -1.0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'm31s-battery', 'battery');

  // Adhesive Pull Tabs
  const pullTab = new THREE.Mesh(new THREE.BoxGeometry(batW * 0.6, 4, 0.4), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 }));
  pullTab.position.set(-wHalf + batW / 2 + 2.8, batH / 2 + 2, 1.85);
  ctx.batteryLayer.add(pullTab);

  // =========================================================================
  // LAYER 5: RECTANGULAR L-SHAPED 64MP INTELLI-CAM CLUSTER & 3.5mm AUDIO JACK
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -3.4, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // Glossy Black Rectangular L-Shaped Camera Bump
  const camBumpW = 24.0;
  const camBumpH = 34.0;
  const camBumpShape = ctx.makeRoundedShape(camBumpW, camBumpH, 4.5);
  const camBumpGeom = new THREE.ExtrudeGeometry(camBumpShape, { depth: 2.2, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.3, bevelThickness: 0.3 });
  camBumpGeom.center();
  const camBumpMat = new THREE.MeshPhysicalMaterial({ color: 0x060911, roughness: 0.25, metalness: 0.8, clearcoat: 0.9 });
  const camBumpMesh = new THREE.Mesh(camBumpGeom, camBumpMat);
  camBumpMesh.position.set(-wHalf + camBumpW / 2 + 5.0, hHalf - camBumpH / 2 - 8.0, -1.2);
  ctx.cameraLayer.add(camBumpMesh);
  ctx.registerMesh(camBumpMesh, 'm31s-camera-module', 'camera');

  // 4 Lenses in L-Layout (64MP Main, 12MP Ultrawide, 5MP Macro, 5MP Depth)
  const lensRimMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.90, roughness: 0.35 });
  const m31sLenses = [
    { dx: -5.5, dy: 9.0, r: 4.6, id: 'm31s-cam-64mp-main' },
    { dx: -5.5, dy: -0.5, r: 4.2, id: 'm31s-cam-12mp-ultrawide' },
    { dx: -5.5, dy: -9.5, r: 3.6, id: 'm31s-cam-5mp-depth' },
    { dx: 5.5, dy: 9.0, r: 3.6, id: 'm31s-cam-5mp-macro' }
  ];

  m31sLenses.forEach(l => {
    const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(l.r, l.r, 1.2, 20), lensRimMat);
    lMesh.rotation.x = Math.PI / 2;
    lMesh.position.set(-wHalf + camBumpW / 2 + 5.0 + l.dx, hHalf - camBumpH / 2 - 8.0 + l.dy, -2.2);
    ctx.cameraLayer.add(lMesh);
    ctx.registerMesh(lMesh, 'm31s-camera-module', 'camera');
  });

  // SIGNATURE HARDWARE: Dedicated 3.5mm Analog Audio Headphone Jack on Bottom Bezel
  const jackGeom = new THREE.CylinderGeometry(2.4, 2.4, 6.5, 16);
  const jackMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.35 });
  const jackMesh = new THREE.Mesh(jackGeom, jackMat);
  jackMesh.rotation.x = Math.PI / 2;
  jackMesh.position.set(-16.0, -hHalf + 4.5, 2.6);
  ctx.cameraLayer.add(jackMesh);
  ctx.registerMesh(jackMesh, 'm31s-charging-board', 'camera');

  // =========================================================================
  // LAYER 6: GLASSTIC GRADIENT POLYCARBONATE UNIBODY & SIDE FINGERPRINT SENSOR
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: 0, exploded: -96 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const frameShape = ctx.makeRoundedShape(width, height, cornerR);
  const frameHole = ctx.makeRoundedShape(width - 3.2, height - 3.2, cornerR - 1.2);
  frameShape.holes.push(frameHole);

  const frameGeom = new THREE.ExtrudeGeometry(frameShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  frameGeom.center();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.5, roughness: 0.35 });
  const frameMesh = new THREE.Mesh(frameGeom, frameMat);
  frameMesh.castShadow = true;
  ctx.chassisLayer.add(frameMesh);
  ctx.registerMesh(frameMesh, 'm31s-chassis', 'frame');

  // Side-Mounted Capacitive Fingerprint Sensor on Right Power Key
  const fpGeom = new THREE.BoxGeometry(1.2, 16.0, 2.4);
  const fpMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.6, roughness: 0.3 });
  const fpMesh = new THREE.Mesh(fpGeom, fpMat);
  fpMesh.position.set(wHalf - 0.4, hHalf - 46, 0);
  ctx.chassisLayer.add(fpMesh);
  ctx.registerMesh(fpMesh, 'm31s-fingerprint-sensor', 'frame');

  // Curved Glasstic Polycarbonate Back Cover
  const backShape = ctx.makeRoundedShape(width - 0.8, height - 0.8, cornerR - 0.4);
  const backGeom = new THREE.ExtrudeGeometry(backShape, { depth: 0.85, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.35, bevelThickness: 0.35 });
  backGeom.center();
  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f2942, // Mirage Blue glossy gradient
    roughness: 0.25,
    metalness: 0.35,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08
  });
  const backMesh = new THREE.Mesh(backGeom, backMat);
  backMesh.position.z = -3.6;
  ctx.chassisLayer.add(backMesh);
  ctx.registerMesh(backMesh, 'm31s-back-cover', 'frame');

  // Silk-Screen Back Logo Plane
  const backTex = createFrostedGlassBackTexture(ctx.profile);
  const activeBackGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
  const activeBackMat = new THREE.MeshStandardMaterial({ map: backTex, metalness: 0.3, roughness: 0.4 });
  const activeBackMesh = new THREE.Mesh(activeBackGeom, activeBackMat);
  activeBackMesh.rotation.y = Math.PI;
  activeBackMesh.position.z = -4.39;
  ctx.chassisLayer.add(activeBackMesh);
  ctx.registerMesh(activeBackMesh, 'm31s-back-cover', 'frame');

  // Shared hardware lab exterior kit: USB-C port, speaker grille, keys and screws
  addPhoneExteriorKit(ctx, {
    metalColor: '#1e3a5f',
    chargingComponentId: 'm31s-charging-board',
    speakerComponentId: 'm31s-speaker',
    speakerSide: 'right',
    usbcOffsetX: 0,
    buttons: [
      { side: 'left', y: 30, length: 20, type: 'volume' },
      { side: 'left', y: 8, length: 20, type: 'volume' }
    ],
    screws: [-22, 22]
  });
}
