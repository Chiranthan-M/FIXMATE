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

export function buildGalaxyS24Ultra(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;
  const cornerR = 1.6; // Iconic sharp 90-degree corners for Galaxy Ultra

  // =========================================================================
  // LAYER 1: CORNING GORILLA ARMOR DISPLAY (75% Anti-Reflective Low-Glare)
  // =========================================================================
  ctx.layerZOffsets.display = { home: 0, exploded: 68 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const screenShape = ctx.makeRoundedShape(width - 0.4, height - 0.4, cornerR);
  const screenGeom = new THREE.ExtrudeGeometry(screenShape, {
    depth: 1.1,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.25,
    bevelThickness: 0.25
  });
  screenGeom.center();

  // Corning Gorilla Armor: deep optical absorbing anti-reflective finish
  const armorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x030509,
    metalness: 0.20,
    roughness: 0.05,
    clearcoat: 0.90,
    clearcoatRoughness: 0.04,
    reflectivity: 0.70
  });
  const displayMesh = new THREE.Mesh(screenGeom, armorGlassMat);
  displayMesh.position.z = tHalf - 0.85;
  displayMesh.castShadow = true;
  ctx.displayLayer.add(displayMesh);
  ctx.registerMesh(displayMesh, 's24-front-display', 'display');

  // Dynamic AMOLED 2X Screen Surface with Centered Punch Hole
  const oledTex = createScreenTexture(ctx.profile);
  const oledGeom = new THREE.PlaneGeometry(width - 2.4, height - 2.4);
  const oledMat = new THREE.MeshBasicMaterial({ map: oledTex });
  const oledMesh = new THREE.Mesh(oledGeom, oledMat);
  oledMesh.position.z = tHalf + 0.12;
  ctx.displayLayer.add(oledMesh);
  ctx.registerMesh(oledMesh, 's24-front-display', 'display');

  // Digitizer Flex Cable with Wacom EMR Stylus Sensor Grid
  const emrGridGeom = new THREE.BoxGeometry(width - 4.0, height - 4.0, 0.2);
  const emrMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.6 });
  const emrMesh = new THREE.Mesh(emrGridGeom, emrMat);
  emrMesh.position.z = tHalf - 1.05;
  ctx.displayLayer.add(emrMesh);
  ctx.registerMesh(emrMesh, 's24-front-display', 'display');

  // =========================================================================
  // LAYER 2: EXPANDED COPPER VAPOR CHAMBER (1.9x Enlarged Thermal Plate)
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: 0, exploded: 28 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Massive S-shaped copper vapor chamber plate
  const vcGeom = new THREE.BoxGeometry(width * 0.75, height * 0.55, 0.7);
  const vcMat = new THREE.MeshStandardMaterial({
    color: 0xd97706, // High-conductivity sintered copper
    metalness: 0.92,
    roughness: 0.32
  });
  const vcMesh = new THREE.Mesh(vcGeom, vcMat);
  vcMesh.position.set(2.0, 12.0, 0.4);
  ctx.midplateLayer.add(vcMesh);
  ctx.registerMesh(vcMesh, 's24-vapor-chamber', 'midplate');

  // Fast Qi Wireless Charging Coil with NFC Antenna
  const coilTex = createMagsafeCoilTexture();
  const coilGeom = new THREE.CylinderGeometry(26, 26, 0.4, 32);
  const coilMat = new THREE.MeshStandardMaterial({ map: coilTex, roughness: 0.45, metalness: 0.7 });
  const coilMesh = new THREE.Mesh(coilGeom, coilMat);
  coilMesh.rotation.x = Math.PI / 2;
  coilMesh.position.set(0, -10, -0.4);
  ctx.midplateLayer.add(coilMesh);
  ctx.registerMesh(coilMesh, 's24-wireless-coil', 'midplate');

  // =========================================================================
  // LAYER 3: SNAPDRAGON 8 GEN 3 FOR GALAXY LOGIC BOARD
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -30 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.45;
  const boardH = height * 0.65;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.3);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'QUALCOMM SNAPDRAGON 8 GEN 3 FOR GALAXY', 'obsidian');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.45 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(wHalf - boardW / 2 - 3.5, 14, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 's24-motherboard', 'motherboard');

  // Qualcomm Snapdragon 8 Gen 3 SoC
  const socGeom = new THREE.BoxGeometry(16, 16, 0.8);
  const socMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.88, roughness: 0.35 });
  const socMesh = new THREE.Mesh(socGeom, socMat);
  socMesh.position.set(wHalf - boardW / 2 - 3.5, 24, 0.8);
  ctx.motherboardLayer.add(socMesh);
  ctx.registerMesh(socMesh, 's24-motherboard', 'motherboard');

  // Sub-Board / Daughterboard with USB-C Port & Dual Nano-SIM Socket
  const subBoardGeom = new THREE.BoxGeometry(width * 0.65, 22, 1.2);
  const subMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 });
  const subBoard = new THREE.Mesh(subBoardGeom, subMat);
  subBoard.position.set(6, -hHalf + 16, 0);
  ctx.motherboardLayer.add(subBoard);
  ctx.registerMesh(subBoard, 's24-charging-port', 'motherboard');

  // =========================================================================
  // LAYER 4: 5,000 mAh LITHIUM-POLYMER BATTERY PACK WITH GREEN PULL POUCH
  // =========================================================================
  ctx.layerZOffsets.battery = { home: 0, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = width * 0.48;
  const batH = height * 0.62;
  const batGeom = new THREE.BoxGeometry(batW, batH, 4.4);
  const batTex = createBatteryLabelTexture('Samsung Galaxy S24 Ultra (5,000 mAh)');
  const batMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.45,
    metalness: 0.65,
    map: batTex
  });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(-wHalf + batW / 2 + 3.0, -2, -1.0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 's24-battery', 'battery');

  // Green Plastic Battery Release Pouch Pull Tab
  const pullTabGeom = new THREE.BoxGeometry(batW * 0.6, 5, 0.4);
  const pullTabMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
  const pullTab = new THREE.Mesh(pullTabGeom, pullTabMat);
  pullTab.position.set(-wHalf + batW / 2 + 3.0, batH / 2 + 2, 1.85);
  ctx.batteryLayer.add(pullTab);

  // =========================================================================
  // LAYER 5: FIVE INDIVIDUAL FLOATING CAMERA RINGS & S-PEN STYLUS SILO
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -2.8, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // Dedicated Titanium Lens Rings (No Shared Island! S24 Ultra Signature)
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.92, roughness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x05070d, roughness: 0.05, transmission: 0.95, ior: 1.62 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.7 });

  const cameraRings = [
    // Column 1: Main cameras
    { x: -wHalf + 16, y: hHalf - 22, r: 6.2, d: 2.4, isPeriscope: false, id: 's24-cam-200mp-wide' },
    { x: -wHalf + 16, y: hHalf - 38, r: 5.6, d: 2.2, isPeriscope: false, id: 's24-cam-12mp-ultrawide' },
    { x: -wHalf + 16, y: hHalf - 54, r: 6.0, d: 2.4, isPeriscope: true, id: 's24-cam-50mp-periscope' }, // 5x Periscope
    // Column 2: Auxiliary sensors
    { x: -wHalf + 30, y: hHalf - 22, r: 3.4, d: 1.6, isPeriscope: false, id: 's24-laser-af-sensor' },
    { x: -wHalf + 30, y: hHalf - 38, r: 5.2, d: 2.0, isPeriscope: false, id: 's24-cam-10mp-telephoto' }
  ];

  cameraRings.forEach(cr => {
    // Outer titanium ring
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(cr.r, cr.r, cr.d, 32), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cr.x, cr.y, -1.8);
    ctx.cameraLayer.add(ring);

    if (cr.isPeriscope) {
      // Periscope rectangular folded optical prism aperture
      const prism = new THREE.Mesh(new THREE.BoxGeometry(cr.r * 1.1, cr.r * 0.75, 0.4), irisMat);
      prism.position.set(cr.x, cr.y, -2.6);
      ctx.cameraLayer.add(prism);
    } else {
      const iris = new THREE.Mesh(new THREE.CylinderGeometry(cr.r - 0.9, cr.r - 0.9, 0.2, 24), irisMat);
      iris.rotation.x = Math.PI / 2;
      iris.position.set(cr.x, cr.y, -2.4);
      ctx.cameraLayer.add(iris);

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(cr.r - 0.5, cr.r - 0.5, 0.3, 24), glassMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(cr.x, cr.y, -2.7);
      ctx.cameraLayer.add(glass);
    }
    ctx.registerMesh(ring, 's24-camera-module', 'camera');
  });

  // LED Flash Window
  const flashMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.4, 0.5, 20),
    new THREE.MeshStandardMaterial({ color: 0xfff0d0, metalness: 0.2, roughness: 0.4 })
  );
  flashMesh.rotation.x = Math.PI / 2;
  flashMesh.position.set(-wHalf + 30, hHalf - 46, -1.8);
  ctx.cameraLayer.add(flashMesh);

  // S-PEN HOUSING SILO & STYLUS (Bottom-Left Corner)
  const siloGeom = new THREE.CylinderGeometry(3.2, 3.2, height * 0.65, 16);
  const siloMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.8, roughness: 0.5 });
  const silo = new THREE.Mesh(siloGeom, siloMat);
  silo.position.set(-wHalf + 5.5, -hHalf + (height * 0.65) / 2 + 2, 1.8);
  ctx.cameraLayer.add(silo);

  // S-Pen Stylus with Clicker Button and Conical Tip
  const spenGeom = new THREE.CylinderGeometry(2.2, 2.2, height * 0.62, 16);
  const spenMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.4 });
  const spen = new THREE.Mesh(spenGeom, spenMat);
  spen.position.set(-wHalf + 5.5, -hHalf + (height * 0.62) / 2 + 1, 1.8);

  const spenTip = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6.0, 16), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 }));
  spenTip.rotation.x = Math.PI;
  spenTip.position.set(0, -(height * 0.62) / 2 - 3, 0);
  spen.add(spenTip);
  ctx.cameraLayer.add(spen);
  ctx.registerMesh(spen, 's24-spen', 'camera');

  // =========================================================================
  // LAYER 6: TITANIUM GRAY CHASSIS FRAME & CORNING GORILLA GLASS VICTUS 2 BACK
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: 0, exploded: -96 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  // Grade 2 Titanium Frame Rails with Flat Perimeter
  const frameShape = ctx.makeRoundedShape(width, height, cornerR);
  const frameHole = ctx.makeRoundedShape(width - 3.2, height - 3.2, cornerR);
  frameShape.holes.push(frameHole);

  const frameGeom = new THREE.ExtrudeGeometry(frameShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.35,
    bevelThickness: 0.35
  });
  frameGeom.center();

  const titaniumGrayMat = new THREE.MeshStandardMaterial({
    color: 0x3f444e, // Signature Titanium Gray satin finish
    metalness: 0.90,
    roughness: 0.46
  });
  const frameMesh = new THREE.Mesh(frameGeom, titaniumGrayMat);
  frameMesh.castShadow = true;
  ctx.chassisLayer.add(frameMesh);
  ctx.registerMesh(frameMesh, 's24-frame', 'frame');

  // Satin Corning Gorilla Glass Victus 2 Back Panel
  const backShape = ctx.makeRoundedShape(width - 0.6, height - 0.6, cornerR);
  const backGeom = new THREE.ExtrudeGeometry(backShape, { depth: 0.85, bevelEnabled: false });
  backGeom.center();
  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0x272c36,
    roughness: 0.42,
    metalness: 0.35,
    clearcoat: 0.8
  });
  const backMesh = new THREE.Mesh(backGeom, backMat);
  backMesh.position.z = -3.8;
  ctx.chassisLayer.add(backMesh);
  ctx.registerMesh(backMesh, 's24-back-glass', 'frame');

  // Silk-Screen Samsung Wordmark Back Plane
  const backTex = createFrostedGlassBackTexture(ctx.profile);
  const activeBackGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
  const activeBackMat = new THREE.MeshStandardMaterial({ map: backTex, metalness: 0.3, roughness: 0.4 });
  const activeBackMesh = new THREE.Mesh(activeBackGeom, activeBackMat);
  activeBackMesh.rotation.y = Math.PI;
  activeBackMesh.position.z = -4.32;
  ctx.chassisLayer.add(activeBackMesh);
  ctx.registerMesh(activeBackMesh, 's24-back-glass', 'frame');

  // Shared hardware lab exterior kit: USB-C port, speaker grille, keys and screws
  addPhoneExteriorKit(ctx, {
    metalColor: '#4a4d52',
    chargingComponentId: 's24-charging-port',
    includeChargingModule: false,
    speakerComponentId: 's24-speaker',
    speakerSide: 'left',
    usbcOffsetX: 0,
    buttons: [
      { side: 'right', y: 30, length: 16, type: 'power' },
      { side: 'right', y: 6, length: 20, type: 'volume' }
    ],
    screws: [-26, 26]
  });
}
