import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import { createDetailedMotherboardTexture, createBatteryLabelTexture } from '../proceduralHardwareModel';

export function buildAirPodsPro2(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;

  // =========================================================================
  // LAYER 1: ACOUSTIC EAR POD HEAD & SILICONE EAR TIP (MESH FILTER)
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf * 0.45, exploded: 65 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  // Soft Silicone Ear Tip with Internal Black Micro-Mesh Filter
  const tipGeom = new THREE.ConeGeometry(7.5, 9.0, 24);
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8, transparent: true, opacity: 0.85 });
  const tip = new THREE.Mesh(tipGeom, tipMat);
  tip.rotation.z = Math.PI / 4;
  tip.position.set(-14, 18, 0);
  ctx.displayLayer.add(tip);
  ctx.registerMesh(tip, 'airpods-silicone-ear-tip', 'display');

  // Ergonomic Acoustic Pod Head Enclosure (High-Gloss White Polycarbonate)
  const podGeom = new THREE.SphereGeometry(10.5, 32, 24);
  const podMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03
  });
  const podHead = new THREE.Mesh(podGeom, podMat);
  podHead.position.set(-8, 12, 0);
  ctx.displayLayer.add(podHead);
  ctx.registerMesh(podHead, 'airpods-acoustic-pod-head', 'display');

  // Pressure Equalization Outward Acoustic Mesh Vent
  const ventGeom = new THREE.BoxGeometry(4.5, 2.2, 0.4);
  const ventMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  const vent = new THREE.Mesh(ventGeom, ventMat);
  vent.position.set(-8, 16, 8.5);
  ctx.displayLayer.add(vent);

  // =========================================================================
  // LAYER 2: DOWNWARD CYLINDRICAL STEM WITH CAPACITIVE TOUCH CONTROL GROOVE
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.25, exploded: 32 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Downward Cylindrical Stem
  const stemGeom = new THREE.CylinderGeometry(2.8, 2.8, 24, 24);
  const stem = new THREE.Mesh(stemGeom, podMat);
  stem.position.set(-8, -4, 0);
  ctx.midplateLayer.add(stem);
  ctx.registerMesh(stem, 'airpods-stem-housing', 'midplate');

  // SIGNATURE HARDWARE: Capacitive Touch Control Indentation Groove (Swipe / Squeeze)
  const grooveGeom = new THREE.BoxGeometry(0.8, 10.0, 1.8);
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.4, metalness: 0.3 });
  const groove = new THREE.Mesh(grooveGeom, grooveMat);
  groove.position.set(-10.2, -4, 0);
  ctx.midplateLayer.add(groove);
  ctx.registerMesh(groove, 'airpods-touch-control-groove', 'midplate');

  // Bottom Chrome Charging Contacts & Microphone Grille
  const contactGeom = new THREE.CylinderGeometry(2.8, 2.8, 2.0, 24);
  const contactMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.95, roughness: 0.2 });
  const contact = new THREE.Mesh(contactGeom, contactMat);
  contact.position.set(-8, -16, 0);
  ctx.midplateLayer.add(contact);
  ctx.registerMesh(contact, 'airpods-charging-contacts', 'midplate');

  // =========================================================================
  // LAYER 3: CUSTOM HIGH-EXCURSION APPLE DRIVER & AMPLIFIER
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -26 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  // Custom 11mm High-Excursion Acoustic Driver
  const driverGeom = new THREE.CylinderGeometry(5.5, 5.5, 2.2, 24);
  const driverMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.3 });
  const driver = new THREE.Mesh(driverGeom, driverMat);
  driver.rotation.z = Math.PI / 4;
  driver.position.set(-10, 14, 0);
  ctx.motherboardLayer.add(driver);
  ctx.registerMesh(driver, 'airpods-high-excursion-driver', 'motherboard');

  // Apple H2 SoC System-in-Package (SiP) Flexible Logic Assembly
  const h2Geom = new THREE.BoxGeometry(4.2, 14.0, 1.2);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'APPLE H2 SiP • COMPUTATIONAL AUDIO', 'obsidian');
  const h2Mesh = new THREE.Mesh(h2Geom, new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.4, metalness: 0.4 }));
  h2Mesh.position.set(-8, -4, 0);
  ctx.motherboardLayer.add(h2Mesh);
  ctx.registerMesh(h2Mesh, 'airpods-h2-sip', 'motherboard');

  // =========================================================================
  // LAYER 4: MICRO BUTTON CELL COIN BATTERY (Varta CP1154)
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.35, exploded: -52 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  // Micro Coin-Cell Battery in Earbud Head
  const coinGeom = new THREE.CylinderGeometry(5.2, 5.2, 3.2, 24);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.95, roughness: 0.3 });
  const coinBattery = new THREE.Mesh(coinGeom, coinMat);
  coinBattery.rotation.x = Math.PI / 2;
  coinBattery.position.set(-6, 12, 0);
  ctx.batteryLayer.add(coinBattery);
  ctx.registerMesh(coinBattery, 'airpods-coin-cell-battery', 'battery');

  // =========================================================================
  // LAYER 5: MAGSAFE CASE WITH LANYARD LOOP & FIND MY ACOUSTIC SPEAKER
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.55, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // High-Gloss White MagSafe Charging Case Shell ($60.6 \times 45.2 \times 21.7 mm$)
  const caseShape = ctx.makeRoundedShape(width * 0.72, height * 0.75, 12.0);
  const caseGeom = new THREE.ExtrudeGeometry(caseShape, { depth: thickness * 0.75, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  caseGeom.center();
  const caseMesh = new THREE.Mesh(caseGeom, podMat);
  caseMesh.position.set(12, 0, 0);
  ctx.cameraLayer.add(caseMesh);
  ctx.registerMesh(caseMesh, 'airpods-magsafe-charging-case', 'camera');

  // ANODIZED ALUMINUM LANYARD LOOP (Right Edge, doubles as antenna)
  const loopGeom = new THREE.TorusGeometry(3.5, 1.2, 12, 24);
  const loopMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.25 });
  const loop = new THREE.Mesh(loopGeom, loopMat);
  loop.rotation.y = Math.PI / 2;
  loop.position.set(12 + (width * 0.72) / 2 + 1.2, 0, 0);
  ctx.cameraLayer.add(loop);
  ctx.registerMesh(loop, 'airpods-lanyard-loop-antenna', 'camera');

  // Built-in Bottom Acoustic Speaker Grilles for Find My Chime Alerts
  const spkGeom = new THREE.BoxGeometry(10, 1.8, 1.2);
  const spkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  const spk = new THREE.Mesh(spkGeom, spkMat);
  spk.position.set(12 - 6, -(height * 0.75) / 2 - 1, 0);
  ctx.cameraLayer.add(spk);
  ctx.registerMesh(spk, 'airpods-case-findmy-speaker', 'camera');

  // USB-C Charging Port on Bottom
  const usb = new THREE.Mesh(new THREE.BoxGeometry(8, 2.5, 3), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.35 }));
  usb.position.set(12 + 6, -(height * 0.75) / 2 - 1, 0);
  ctx.cameraLayer.add(usb);
  ctx.registerMesh(usb, 'airpods-usbc-case-port', 'camera');

  // =========================================================================
  // LAYER 6: PRECISION ENCLOSURE SEAMS & QI INDUCTIVE CHARGING COIL
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.5, exploded: -95 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const coilGeom = new THREE.CylinderGeometry(14, 14, 0.4, 32);
  const coilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.35 });
  const coil = new THREE.Mesh(coilGeom, coilMat);
  coil.rotation.x = Math.PI / 2;
  coil.position.set(12, 0, -thickness * 0.35);
  ctx.chassisLayer.add(coil);
  ctx.registerMesh(coil, 'airpods-case-qi-coil', 'frame');
}
