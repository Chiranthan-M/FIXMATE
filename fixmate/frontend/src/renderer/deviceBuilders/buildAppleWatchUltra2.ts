import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createWatchFaceTexture,
  createDetailedMotherboardTexture,
  createBatteryLabelTexture
} from '../proceduralHardwareModel';

export function buildAppleWatchUltra2(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;
  const cornerR = 12.0;

  // =========================================================================
  // LAYER 1: FLAT SAPPHIRE CRYSTAL DISPLAY (3000 NITS) WITH RAISED TITANIUM BEZEL
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf + 0.6, exploded: 60 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  // Completely Flat Sapphire Crystal Glass
  const screenShape = ctx.makeRoundedShape(width - 4.5, height - 4.5, cornerR - 2);
  const screenGeom = new THREE.ExtrudeGeometry(screenShape, { depth: 1.2, bevelEnabled: false });
  screenGeom.center();
  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0x05070c,
    metalness: 0.15,
    roughness: 0.04,
    clearcoat: 1.0,
    reflectivity: 0.95
  });
  const displayMesh = new THREE.Mesh(screenGeom, sapphireMat);
  displayMesh.castShadow = true;
  ctx.displayLayer.add(displayMesh);
  ctx.registerMesh(displayMesh, 'watch-sapphire-crystal', 'display');

  // Modular Ultra OLED Watch Face
  const faceTex = createWatchFaceTexture(ctx.profile);
  const faceGeom = new THREE.PlaneGeometry(width - 7, height - 7);
  const faceMesh = new THREE.Mesh(faceGeom, new THREE.MeshBasicMaterial({ map: faceTex }));
  faceMesh.position.z = 0.62;
  ctx.displayLayer.add(faceMesh);
  ctx.registerMesh(faceMesh, 'watch-oled-screen', 'display');

  // =========================================================================
  // LAYER 2: 49mm RAISED TITANIUM BEZEL LIP & TACTILE CONTROLS
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.45, exploded: 30 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Raised Protective Bezel Lip (Guards sapphire glass against side impacts)
  const bezelShape = ctx.makeRoundedShape(width, height, cornerR);
  const bezelHole = ctx.makeRoundedShape(width - 4.2, height - 4.2, cornerR - 2);
  bezelShape.holes.push(bezelHole);
  const bezelGeom = new THREE.ExtrudeGeometry(bezelShape, { depth: 2.2, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  bezelGeom.center();
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x474b53, metalness: 0.88, roughness: 0.46 });
  const bezelMesh = new THREE.Mesh(bezelGeom, titaniumMat);
  ctx.midplateLayer.add(bezelMesh);
  ctx.registerMesh(bezelMesh, 'watch-raised-titanium-bezel', 'midplate');

  // DIGITAL CROWN WITH ORANGE KNURLED ACCENT RING & CROWN GUARD (Right Rail)
  const crownGeom = new THREE.CylinderGeometry(5.2, 5.2, 3.8, 32);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.92, roughness: 0.35 });
  const crown = new THREE.Mesh(crownGeom, crownMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(wHalf + 1.2, 6.0, 0);

  const orangeRing = new THREE.Mesh(
    new THREE.CylinderGeometry(5.3, 5.3, 1.2, 32),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4, metalness: 0.6 }) // International Orange
  );
  orangeRing.rotation.z = Math.PI / 2;
  orangeRing.position.set(wHalf + 1.2, 6.0, 0);
  ctx.midplateLayer.add(crown);
  ctx.midplateLayer.add(orangeRing);
  ctx.registerMesh(crown, 'watch-digital-crown', 'midplate');

  // Crown Guard Housing
  const guardGeom = new THREE.BoxGeometry(3.5, 18, 6.5);
  const guard = new THREE.Mesh(guardGeom, titaniumMat);
  guard.position.set(wHalf - 1.2, 3.0, 0);
  ctx.midplateLayer.add(guard);

  // INTERNATIONAL ORANGE ACTION BUTTON (Left Rail)
  const actionBtnGeom = new THREE.BoxGeometry(3.2, 14.0, 4.5);
  const actionBtnMat = new THREE.MeshStandardMaterial({ color: 0xea580c, metalness: 0.75, roughness: 0.35 });
  const actionBtn = new THREE.Mesh(actionBtnGeom, actionBtnMat);
  actionBtn.position.set(-wHalf - 0.8, 0, 0);
  ctx.midplateLayer.add(actionBtn);
  ctx.registerMesh(actionBtn, 'watch-orange-action-button', 'midplate');

  // Dual Speakers with 86dB Emergency Siren Acoustic Chamber
  const spkGeom = new THREE.BoxGeometry(2.5, 12.0, 3.5);
  const spk = new THREE.Mesh(spkGeom, new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.8 }));
  spk.position.set(-wHalf + 1.5, 14, 0);
  ctx.midplateLayer.add(spk);
  ctx.registerMesh(spk, 'watch-siren-speaker', 'midplate');

  // =========================================================================
  // LAYER 3: APPLE S9 SiP (System in Package) & TAPTIC ENGINE
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const s9Geom = new THREE.BoxGeometry(28, 28, 1.8);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'APPLE S9 SiP • 4-CORE NEURAL ENGINE', 'obsidian');
  const s9Mesh = new THREE.Mesh(s9Geom, new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.4 }));
  s9Mesh.position.set(0, 4, 0);
  ctx.motherboardLayer.add(s9Mesh);
  ctx.registerMesh(s9Mesh, 'watch-s9-sip', 'motherboard');

  // Precision Taptic Engine Linear Actuator
  const tapticGeom = new THREE.BoxGeometry(24, 8, 2.8);
  const tapticMesh = new THREE.Mesh(tapticGeom, new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.4 }));
  tapticMesh.position.set(0, -16, 0);
  ctx.motherboardLayer.add(tapticMesh);
  ctx.registerMesh(tapticMesh, 'watch-taptic-engine', 'motherboard');

  // =========================================================================
  // LAYER 4: 564 mAh HIGH-DENSITY LITHIUM-ION BATTERY
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.35, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batGeom = new THREE.BoxGeometry(26, 24, 3.8);
  const batTex = createBatteryLabelTexture('Apple Watch Ultra 2 (564 mAh Li-Ion)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(0, 0, 0);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'watch-battery', 'battery');

  // =========================================================================
  // LAYER 5: CERAMIC & SAPPHIRE BIOMETRIC SENSOR ARRAY (PPG & SpO2)
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.6, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  const sensorDiscGeom = new THREE.CylinderGeometry(15, 15, 1.2, 36);
  const sensorDiscMat = new THREE.MeshPhysicalMaterial({ color: 0x060911, roughness: 0.15, transmission: 0.85, ior: 1.62 });
  const sensorDisc = new THREE.Mesh(sensorDiscGeom, sensorDiscMat);
  sensorDisc.rotation.x = Math.PI / 2;
  sensorDisc.position.set(0, 0, 0);
  ctx.cameraLayer.add(sensorDisc);
  ctx.registerMesh(sensorDisc, 'watch-biometric-sensor-array', 'camera');

  // 4 Photoplethysmography (PPG) Green & Infrared Optical Sensor LEDs
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const ledMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 0.6, 16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: new THREE.Color(0x10b981), emissiveIntensity: 0.6 })
    );
    ledMesh.rotation.x = Math.PI / 2;
    ledMesh.position.set(Math.cos(angle) * 7.5, Math.sin(angle) * 7.5, -0.4);
    ctx.cameraLayer.add(ledMesh);
  }

  // =========================================================================
  // LAYER 6: 49mm TITANIUM UNIBODY CASE WITH P2 PENTALOBE BACK SCREWS
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.5, exploded: -95 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const caseShape = ctx.makeRoundedShape(width, height, cornerR);
  const caseGeom = new THREE.ExtrudeGeometry(caseShape, { depth: thickness * 0.7, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.4, bevelThickness: 0.4 });
  caseGeom.center();
  const caseMesh = new THREE.Mesh(caseGeom, titaniumMat);
  caseMesh.castShadow = true;
  ctx.chassisLayer.add(caseMesh);
  ctx.registerMesh(caseMesh, 'watch-titanium-case', 'frame');

  // 4 Corner P2 Pentalobe Back Retention Screws
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], idx) => {
    const screw = ctx.createScrewMesh(0.7, 1.2);
    screw.position.set(sx * (width / 2 - 4.5), sy * (height / 2 - 4.5), -thickness * 0.35);
    ctx.chassisLayer.add(screw);
    ctx.registerMesh(screw, `watch-back-screw-${idx + 1}`, 'frame');
  });
}
