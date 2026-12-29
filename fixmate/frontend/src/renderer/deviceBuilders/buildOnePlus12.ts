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

export function buildOnePlus12(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;
  const cornerR = 10.0;

  // =========================================================================
  // LAYER 1: 2K ProXDR CURVED AMOLED DISPLAY (Corning Gorilla Glass Victus 2)
  // =========================================================================
  ctx.layerZOffsets.display = { home: 0, exploded: 68 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const screenShape = ctx.makeRoundedShape(width - 0.4, height - 0.4, cornerR);
  const screenGeom = new THREE.ExtrudeGeometry(screenShape, { depth: 1.1, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.35, bevelThickness: 0.35 });
  screenGeom.center();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x050a10,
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
  ctx.registerMesh(displayMesh, 'op12-display', 'display');

  // Active 2K Display Screen (Flowy Emerald theme)
  const oledTex = createScreenTexture(ctx.profile);
  const oledGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
  const oledMat = new THREE.MeshBasicMaterial({ map: oledTex });
  const oledMesh = new THREE.Mesh(oledGeom, oledMat);
  oledMesh.position.z = tHalf + 0.12;
  ctx.displayLayer.add(oledMesh);
  ctx.registerMesh(oledMesh, 'op12-display', 'display');

  // =========================================================================
  // LAYER 2: DUAL CRYO-VELOCITY VC COOLING CHAMBERS (9,140 mm² Thermal Area)
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: 0, exploded: 28 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  const vcGeom = new THREE.BoxGeometry(width * 0.82, height * 0.52, 0.75);
  const vcMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.92, roughness: 0.32 });
  const vcMesh = new THREE.Mesh(vcGeom, vcMat);
  vcMesh.position.set(0, 8, 0.4);
  ctx.midplateLayer.add(vcMesh);
  ctx.registerMesh(vcMesh, 'op12-vapor-chamber', 'midplate');

  // 50W AIRVOOC Wireless Charging Induction Coil
  const coilTex = createMagsafeCoilTexture();
  const coilMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(26, 26, 0.4, 32),
    new THREE.MeshStandardMaterial({ map: coilTex, roughness: 0.45, metalness: 0.72 })
  );
  coilMesh.rotation.x = Math.PI / 2;
  coilMesh.position.set(0, -10, -0.2);
  ctx.midplateLayer.add(coilMesh);
  ctx.registerMesh(coilMesh, 'op12-wireless-coil', 'midplate');

  // =========================================================================
  // LAYER 3: SNAPDRAGON 8 GEN 3 & PIXELWORKS X7 LOGIC BOARD (Emerald Mask)
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -30 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.44;
  const boardH = height * 0.65;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.3);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'SNAPDRAGON 8 GEN 3 • PIXELWORKS X7', 'emerald');
  const boardMat = new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.45 });
  const boardMesh = new THREE.Mesh(boardGeom, boardMat);
  boardMesh.position.set(wHalf - boardW / 2 - 3.2, 12, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'op12-motherboard', 'motherboard');

  // =========================================================================
  // LAYER 4: DUAL-CELL 5,400 mAh SUPERVOOC BATTERY PACK
  // =========================================================================
  ctx.layerZOffsets.battery = { home: 0, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = width * 0.48;
  const batH = height * 0.64;
  const batGeom = new THREE.BoxGeometry(batW, batH, 4.4);
  const batTex = createBatteryLabelTexture('OnePlus 12 (5,400 mAh Dual-Cell 100W SuperVOOC)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(-wHalf + batW / 2 + 2.8, -4, -0.8);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'op12-dual-battery', 'battery');

  // Red & Black High-Density Dual-Cell Balance Cable
  const cableGeom = new THREE.BoxGeometry(batW * 0.7, 4, 0.4);
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
  const cableMesh = new THREE.Mesh(cableGeom, cableMat);
  cableMesh.position.set(-wHalf + batW / 2 + 2.8, batH / 2 + 2, 1.85);
  ctx.batteryLayer.add(cableMesh);

  // =========================================================================
  // LAYER 5: ICONIC ASYMMETRICAL CIRCULAR HASSELBLAD CAMERA DIAL
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -3.4, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // Massive circular watch-inspired camera island (R = 23 mm) offset to top left
  const dialRadius = 23.0;
  const dialX = -wHalf + dialRadius + 5.0;
  const dialY = hHalf - dialRadius - 8.0;

  // Polished chrome bezel flowing into left rail
  const bezelGeom = new THREE.CylinderGeometry(dialRadius, dialRadius + 1.2, 3.2, 48);
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.95, roughness: 0.25 });
  const bezelMesh = new THREE.Mesh(bezelGeom, bezelMat);
  bezelMesh.rotation.x = Math.PI / 2;
  bezelMesh.position.set(dialX, dialY, -1.6);
  ctx.cameraLayer.add(bezelMesh);
  ctx.registerMesh(bezelMesh, 'op12-camera-island', 'camera');

  // Dark Starlight Dial Face with Hasselblad Insignia
  const dialFaceGeom = new THREE.CylinderGeometry(dialRadius - 1.5, dialRadius - 1.5, 0.4, 48);
  const dialFaceMat = new THREE.MeshStandardMaterial({ color: 0x061118, roughness: 0.35, metalness: 0.75 });
  const dialFaceMesh = new THREE.Mesh(dialFaceGeom, dialFaceMat);
  dialFaceMesh.rotation.x = Math.PI / 2;
  dialFaceMesh.position.set(dialX, dialY, -3.2);
  ctx.cameraLayer.add(dialFaceMesh);

  // Quad Lens & Sensor Elements inside Dial:
  // 1. 50MP Sony LYT-808 Main
  // 2. 64MP OV64B 3x Periscope Telephoto with rectangular prism
  // 3. 48MP Sony IMX581 Ultrawide
  // 4. 13-channel multispectral sensor
  const lensRimMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.92, roughness: 0.35 });
  const dialLenses = [
    { dx: -7.5, dy: 7.5, r: 5.6, isPeri: false, id: 'op12-cam-50mp-main' },
    { dx: 7.5, dy: 7.5, r: 5.2, isPeri: false, id: 'op12-cam-48mp-ultrawide' },
    { dx: -7.5, dy: -7.5, r: 5.8, isPeri: true, id: 'op12-cam-64mp-periscope' },
    { dx: 7.5, dy: -7.5, r: 3.2, isPeri: false, id: 'op12-multispectral-sensor' }
  ];

  dialLenses.forEach(dl => {
    const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(dl.r, dl.r, 1.2, 24), lensRimMat);
    lMesh.rotation.x = Math.PI / 2;
    lMesh.position.set(dialX + dl.dx, dialY + dl.dy, -3.8);
    ctx.cameraLayer.add(lMesh);
    ctx.registerMesh(lMesh, 'op12-camera-island', 'camera');
  });

  // =========================================================================
  // LAYER 6: FLOWY EMERALD GLASS BACK & POLISHED FRAME WITH ALERT SLIDER
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: 0, exploded: -96 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const frameShape = ctx.makeRoundedShape(width, height, cornerR);
  const frameHole = ctx.makeRoundedShape(width - 3.2, height - 3.2, cornerR - 1.2);
  frameShape.holes.push(frameHole);

  const frameGeom = new THREE.ExtrudeGeometry(frameShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  frameGeom.center();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2e4238, metalness: 0.88, roughness: 0.42 });
  const frameMesh = new THREE.Mesh(frameGeom, frameMat);
  frameMesh.castShadow = true;
  ctx.chassisLayer.add(frameMesh);
  ctx.registerMesh(frameMesh, 'op12-frame', 'frame');

  // SIGNATURE HARDWARE: 3-Position Alert Slider on Left Rail
  const sliderGeom = new THREE.BoxGeometry(1.2, 12.0, 2.6);
  const sliderMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.95, roughness: 0.25 });
  const sliderMesh = new THREE.Mesh(sliderGeom, sliderMat);
  sliderMesh.position.set(-wHalf + 0.4, hHalf - 42, 0);
  ctx.chassisLayer.add(sliderMesh);
  ctx.registerMesh(sliderMesh, 'op12-frame', 'frame');

  // Flowy Emerald Silk-Textured Curved Back Glass
  const backShape = ctx.makeRoundedShape(width - 0.8, height - 0.8, cornerR - 0.4);
  const backGeom = new THREE.ExtrudeGeometry(backShape, { depth: 0.85, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.35, bevelThickness: 0.35 });
  backGeom.center();
  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0x063e2e, // Flowy Emerald dark green tone
    roughness: 0.35,
    metalness: 0.45,
    clearcoat: 0.90
  });
  const backMesh = new THREE.Mesh(backGeom, backMat);
  backMesh.position.z = -3.6;
  ctx.chassisLayer.add(backMesh);
  ctx.registerMesh(backMesh, 'op12-back-glass', 'frame');

  // Silk-Screen Logo Plane
  const backTex = createFrostedGlassBackTexture(ctx.profile);
  const activeBackGeom = new THREE.PlaneGeometry(width - 2.8, height - 2.8);
  const activeBackMat = new THREE.MeshStandardMaterial({ map: backTex, metalness: 0.35, roughness: 0.35 });
  const activeBackMesh = new THREE.Mesh(activeBackGeom, activeBackMat);
  activeBackMesh.rotation.y = Math.PI;
  activeBackMesh.position.z = -4.39;
  ctx.chassisLayer.add(activeBackMesh);
  ctx.registerMesh(activeBackMesh, 'op12-back-glass', 'frame');

  // Shared hardware lab exterior kit: USB-C port, speaker grille, keys and screws
  addPhoneExteriorKit(ctx, {
    metalColor: '#2e4238',
    chargingComponentId: 'op12-charging-port',
    speakerComponentId: 'op12-loudspeaker',
    speakerSide: 'right',
    usbcOffsetX: 0,
    buttons: [
      { side: 'right', y: 24, length: 16, type: 'power' },
      { side: 'left', y: 16, length: 20, type: 'volume' }
    ],
    screws: [-26, 26]
  });
}
