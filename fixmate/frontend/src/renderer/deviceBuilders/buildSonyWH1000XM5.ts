import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import { createDetailedMotherboardTexture, createBatteryLabelTexture } from '../proceduralHardwareModel';

export function buildSonyWH1000XM5(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;

  // =========================================================================
  // LAYER 1: STEPLESS HEADBAND SLIDER & ERGONOMIC SYNTHETIC LEATHER CUSHION
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf * 0.45, exploded: 75 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  // Curved Headband Arc (Torus Geometry)
  const bandGeom = new THREE.TorusGeometry(wHalf * 0.85, 9.0, 16, 48, Math.PI);
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x111622, roughness: 0.85, metalness: 0.1 });
  const bandMesh = new THREE.Mesh(bandGeom, leatherMat);
  bandMesh.rotation.z = 0;
  bandMesh.position.set(0, hHalf * 0.35, 0);
  ctx.displayLayer.add(bandMesh);
  ctx.registerMesh(bandMesh, 'xm5-stepless-headband', 'display');

  // Internal Stainless Steel Slider Arms
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.25 });
  [-wHalf * 0.82, wHalf * 0.82].forEach((sx, idx) => {
    const slider = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 45, 16), steelMat);
    slider.position.set(sx, hHalf * 0.35 - 20, 0);
    ctx.displayLayer.add(slider);
    ctx.registerMesh(slider, `xm5-steel-slider-${idx === 0 ? 'left' : 'right'}`, 'display');
  });

  // =========================================================================
  // LAYER 2: SILENT INTEGRATED SWIVEL YOKES & EARPAD MEMORY FOAM CUSHIONS
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.25, exploded: 35 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Silent Swivel Yokes (Allowing earcups to rotate completely flat)
  const yokeMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.8, roughness: 0.4 });
  [-wHalf * 0.65, wHalf * 0.65].forEach((yx, idx) => {
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(22, 4.5, 12, 24, Math.PI), yokeMat);
    yoke.rotation.x = Math.PI / 2;
    yoke.position.set(yx, -hHalf * 0.15, 0);
    ctx.midplateLayer.add(yoke);
    ctx.registerMesh(yoke, `xm5-swivel-yoke-${idx === 0 ? 'left' : 'right'}`, 'midplate');
  });

  // Memory Foam Earpad Cushions (Soft-fit synthetic leather)
  [-wHalf * 0.65, wHalf * 0.65].forEach((ex, idx) => {
    const pad = new THREE.Mesh(new THREE.TorusGeometry(32, 14, 16, 32), leatherMat);
    pad.position.set(ex, -hHalf * 0.25, 12);
    ctx.midplateLayer.add(pad);
    ctx.registerMesh(pad, `xm5-memory-foam-earpad-${idx === 0 ? 'left' : 'right'}`, 'midplate');
  });

  // =========================================================================
  // LAYER 3: 30mm CARBON FIBER COMPOSITE DOME ACOUSTIC DRIVERS
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const driverRimMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9, roughness: 0.3 });
  const carbonDomeMat = new THREE.MeshStandardMaterial({ color: 0x090c12, roughness: 0.4, metalness: 0.6 }); // Carbon fiber texture

  [-wHalf * 0.65, wHalf * 0.65].forEach((dx, idx) => {
    // 30mm Driver Outer Baffle Housing
    const baffle = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 4, 32), driverRimMat);
    baffle.rotation.x = Math.PI / 2;
    baffle.position.set(dx, -hHalf * 0.25, 0);
    ctx.motherboardLayer.add(baffle);

    // Carbon Fiber Composite Dome with Polyurethane Edge
    const dome = new THREE.Mesh(new THREE.SphereGeometry(15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.35), carbonDomeMat);
    dome.rotation.x = -Math.PI / 2;
    dome.position.set(dx, -hHalf * 0.25, 2);
    ctx.motherboardLayer.add(dome);

    // Neodymium High-Flux Magnet Core
    const magnet = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 6, 24), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.95, roughness: 0.25 }));
    magnet.rotation.x = Math.PI / 2;
    magnet.position.set(dx, -hHalf * 0.25, -4);
    ctx.motherboardLayer.add(magnet);

    ctx.registerMesh(baffle, `xm5-30mm-carbon-driver-${idx === 0 ? 'left' : 'right'}`, 'motherboard');
  });

  // =========================================================================
  // LAYER 4: DUAL-CHIP NOISE CANCELLING PROCESSORS (V1 + QN1) & BATTERY
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.35, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  // Dual Processing Mainboard (Integrated Processor V1 + HD QN1 Processor)
  const boardGeom = new THREE.BoxGeometry(45, 35, 1.4);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'SONY V1 + QN1 DUAL NOISE PROCESSORS', 'obsidian');
  const boardMesh = new THREE.Mesh(boardGeom, new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.4 }));
  boardMesh.position.set(wHalf * 0.65, -hHalf * 0.25, 0);
  ctx.batteryLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'xm5-dual-processor-board', 'battery');

  // Rechargeable Lithium-Ion Pouch Battery (Left Earcup, 1,200 mAh)
  const batGeom = new THREE.BoxGeometry(42, 32, 4.5);
  const batTex = createBatteryLabelTexture('Sony WH-1000XM5 (3.8V 1,200 mAh Li-Ion)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(-wHalf * 0.65, -hHalf * 0.25, 0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'xm5-rechargeable-battery', 'battery');

  // =========================================================================
  // LAYER 5: 8 BEAMFORMING NC MICROPHONES & CAPACITIVE TOUCH SENSOR MATRIX
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.55, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // Capacitive Touch Sensor Panel on Right Earcup Face
  const touchGeom = new THREE.CylinderGeometry(28, 28, 0.8, 32);
  const touchMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.7, roughness: 0.4 });
  const touchMesh = new THREE.Mesh(touchGeom, touchMat);
  touchMesh.rotation.x = Math.PI / 2;
  touchMesh.position.set(wHalf * 0.65, -hHalf * 0.25, -12);
  ctx.cameraLayer.add(touchMesh);
  ctx.registerMesh(touchMesh, 'xm5-touch-sensor-matrix', 'camera');

  // 8 Beamforming Microphones for Auto NC Optimizer
  for (let m = 0; m < 8; m++) {
    const isLeft = m < 4;
    const angle = (m % 4 / 4) * Math.PI * 2;
    const micMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 0.8, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.3 })
    );
    micMesh.rotation.x = Math.PI / 2;
    micMesh.position.set((isLeft ? -wHalf * 0.65 : wHalf * 0.65) + Math.cos(angle) * 22, -hHalf * 0.25 + Math.sin(angle) * 22, -14);
    ctx.cameraLayer.add(micMesh);
  }

  // =========================================================================
  // LAYER 6: MATTE BLACK EARCUPS & REAR HOUSINGS
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.5, exploded: -95 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const cupMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f141d, // Signature XM5 matte dark slate finish
    roughness: 0.45,
    metalness: 0.3,
    clearcoat: 0.3
  });

  [-wHalf * 0.65, wHalf * 0.65].forEach((cx, idx) => {
    const cupGeom = new THREE.CylinderGeometry(34, 36, 16, 36);
    const cupMesh = new THREE.Mesh(cupGeom, cupMat);
    cupMesh.rotation.x = Math.PI / 2;
    cupMesh.position.set(cx, -hHalf * 0.25, -8);
    cupMesh.castShadow = true;
    ctx.chassisLayer.add(cupMesh);
    ctx.registerMesh(cupMesh, `xm5-earcup-housing-${idx === 0 ? 'left' : 'right'}`, 'frame');
  });
}
