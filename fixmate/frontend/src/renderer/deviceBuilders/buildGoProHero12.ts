import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createScreenTexture,
  createDetailedMotherboardTexture,
  createBatteryLabelTexture
} from '../proceduralHardwareModel';

export function buildGoProHero12(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;
  const cornerR = 6.0;

  // =========================================================================
  // LAYER 1: DUAL DISPLAYS (1.4" FRONT SELFIE LCD & 2.27" REAR TOUCHSCREEN)
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf + 0.45, exploded: 65 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  // Front 1.4" Color LCD Selfie Framing Display
  const frontLcdGeom = new THREE.BoxGeometry(24, 24, 0.8);
  const frontLcdMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.25,
    metalness: 0.4,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.2
  });
  const frontLcd = new THREE.Mesh(frontLcdGeom, frontLcdMat);
  frontLcd.position.set(-wHalf + 16, 0, 0);
  ctx.displayLayer.add(frontLcd);
  ctx.registerMesh(frontLcd, 'gopro-front-selfie-display', 'display');

  // Rear 2.27" Responsive Touch Display (on back face)
  const rearLcdGeom = new THREE.BoxGeometry(width * 0.78, height * 0.82, 0.8);
  const rearLcdMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.2,
    metalness: 0.3,
    emissive: new THREE.Color(0x2563eb),
    emissiveIntensity: 0.15
  });
  const rearLcd = new THREE.Mesh(rearLcdGeom, rearLcdMat);
  rearLcd.position.set(2, 0, -thickness * 0.75);
  ctx.displayLayer.add(rearLcd);
  ctx.registerMesh(rearLcd, 'gopro-rear-touch-display', 'display');

  // =========================================================================
  // LAYER 2: HYDROPHOBIC LENS PROTECTOR & 1/1.9" CMOS SENSOR
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.35, exploded: 32 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Replaceable Hydrophobic Water-Repellent Flat Glass Lens Cover
  const lensBezelRadius = 14.5;
  const lensX = wHalf - lensBezelRadius - 3.5;
  const lensY = 0;

  const lensBezelGeom = new THREE.CylinderGeometry(lensBezelRadius, lensBezelRadius, 4.5, 36);
  const lensBezelMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.9, roughness: 0.35 });
  const lensBezel = new THREE.Mesh(lensBezelGeom, lensBezelMat);
  lensBezel.rotation.x = Math.PI / 2;
  lensBezel.position.set(lensX, lensY, 2.5);
  ctx.midplateLayer.add(lensBezel);
  ctx.registerMesh(lensBezel, 'gopro-hydrophobic-lens-cover', 'midplate');

  // Front Optical Glass Element
  const glassGeom = new THREE.CylinderGeometry(lensBezelRadius - 1.2, lensBezelRadius - 1.2, 0.6, 32);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x050811, transmission: 0.95, roughness: 0.04, ior: 1.62 });
  const glass = new THREE.Mesh(glassGeom, glassMat);
  glass.rotation.x = Math.PI / 2;
  glass.position.set(lensX, lensY, 4.8);
  ctx.midplateLayer.add(glass);

  // 1/1.9" 8:7 CMOS Sensor Element
  const sensorGeom = new THREE.BoxGeometry(10, 8.5, 1.2);
  const sensorMat = new THREE.MeshStandardMaterial({ color: 0x0a101f, metalness: 0.85, roughness: 0.25 });
  const sensor = new THREE.Mesh(sensorGeom, sensorMat);
  sensor.position.set(lensX, lensY, -1.0);
  ctx.midplateLayer.add(sensor);
  ctx.registerMesh(sensor, 'gopro-cmos-sensor', 'midplate');

  // =========================================================================
  // LAYER 3: GP2 PROCESSOR MAINBOARD & ALUMINUM HEAT-SINK SPREADER
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.50;
  const boardH = height * 0.78;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.4);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'GOPRO GP2 ENGINE • 5.3K 60FPS', 'obsidian');
  const boardMesh = new THREE.Mesh(boardGeom, new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.4 }));
  boardMesh.position.set(-wHalf + boardW / 2 + 4, 0, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'gopro-gp2-motherboard', 'motherboard');

  // Front Aluminum Heat-Spreader Plate
  const heatSpreader = new THREE.Mesh(
    new THREE.BoxGeometry(boardW * 0.85, boardH * 0.75, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9, roughness: 0.35 })
  );
  heatSpreader.position.set(-wHalf + boardW / 2 + 4, 0, 1.2);
  ctx.motherboardLayer.add(heatSpreader);

  // =========================================================================
  // LAYER 4: COLD-WEATHER ENDURO 1,720 mAh LITHIUM-ION BATTERY
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.25, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = width * 0.40;
  const batH = height * 0.75;
  const batD = thickness * 0.55;
  const batGeom = new THREE.BoxGeometry(batW, batH, batD);
  const batTex = createBatteryLabelTexture('GoPro Enduro (1,720 mAh Cold-Weather)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(wHalf - batW / 2 - 4, 0, 0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'gopro-enduro-battery', 'battery');

  // Blue Pull-Tab Ribbon
  const ribbonGeom = new THREE.BoxGeometry(batW * 0.6, 4, 0.4);
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 });
  const ribbon = new THREE.Mesh(ribbonGeom, ribbonMat);
  ribbon.position.set(wHalf - batW / 2 - 4, batH / 2 + 2, 0);
  ctx.batteryLayer.add(ribbon);

  // =========================================================================
  // LAYER 5: WATERTIGHT SIDE BATTERY DOOR WITH SILICONE SEAL LATCH
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.45, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  const doorGeom = new THREE.BoxGeometry(3.5, height * 0.82, thickness * 0.65);
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x111622, roughness: 0.6, metalness: 0.3 });
  const doorMesh = new THREE.Mesh(doorGeom, doorMat);
  doorMesh.position.set(wHalf + 1.2, 0, 0);
  ctx.cameraLayer.add(doorMesh);
  ctx.registerMesh(doorMesh, 'gopro-watertight-door', 'camera');

  // Silicone Rubber Waterproof Gasket Seal
  const gasketGeom = new THREE.BoxGeometry(1.5, height * 0.78, thickness * 0.60);
  const gasketMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.9 });
  const gasket = new THREE.Mesh(gasketGeom, gasketMat);
  gasket.position.set(wHalf - 0.5, 0, 0);
  ctx.cameraLayer.add(gasket);

  // =========================================================================
  // LAYER 6: RIBBED RUBBER WATERPROOF HOUSING & FOLDING MOUNTING FINGERS
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.5, exploded: -95 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  // Ruggedized Soft-Touch Ribbed Outer Shell
  const caseShape = ctx.makeRoundedShape(width, height, cornerR);
  const caseGeom = new THREE.ExtrudeGeometry(caseShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  caseGeom.center();
  const caseMat = new THREE.MeshStandardMaterial({ color: 0x0f131a, roughness: 0.75, metalness: 0.15 });
  const caseMesh = new THREE.Mesh(caseGeom, caseMat);
  caseMesh.castShadow = true;
  ctx.chassisLayer.add(caseMesh);
  ctx.registerMesh(caseMesh, 'gopro-ribbed-housing', 'frame');

  // INTEGRATED FOLDING MOUNTING FINGERS AT BASE (with 1/4-20 Tripod Thread)
  [-8, 8].forEach((fx, idx) => {
    const fingerGeom = new THREE.BoxGeometry(4.5, 12, 10);
    const fingerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.35 });
    const finger = new THREE.Mesh(fingerGeom, fingerMat);
    finger.position.set(fx, -hHalf - 5, 0);
    ctx.chassisLayer.add(finger);
    ctx.registerMesh(finger, `gopro-folding-finger-${idx + 1}`, 'frame');
  });
}
