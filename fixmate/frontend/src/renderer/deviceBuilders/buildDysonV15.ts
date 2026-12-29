import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import { createDetailedMotherboardTexture, createBatteryLabelTexture } from '../proceduralHardwareModel';

export function buildDysonV15(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2;

  // =========================================================================
  // LAYER 1: CLEAR POLYCARBONATE DUSTBIN & RED SQUEEGEE COLLAR
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf * 0.45, exploded: 75 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  // Transparent Polycarbonate Dustbin Cylinder
  const binRadius = 55.0;
  const binHeight = 150.0;
  const binGeom = new THREE.CylinderGeometry(binRadius, binRadius, binHeight, 36);
  const clearBinMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 0.92,
    roughness: 0.12,
    ior: 1.58,
    thickness: 2.2,
    clearcoat: 1.0
  });
  const binMesh = new THREE.Mesh(binGeom, clearBinMat);
  binMesh.position.set(0, 30, 0);
  ctx.displayLayer.add(binMesh);
  ctx.registerMesh(binMesh, 'dyson-clear-dustbin', 'display');

  // Red Silicone Rubber Squeegee Ejection Collar & Drop-Door Latch
  const squeegeeGeom = new THREE.TorusGeometry(binRadius - 2, 4.5, 16, 36);
  const squeegeeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45, metalness: 0.1 });
  const squeegee = new THREE.Mesh(squeegeeGeom, squeegeeMat);
  squeegee.rotation.x = Math.PI / 2;
  squeegee.position.set(0, -35, 0);
  ctx.displayLayer.add(squeegee);
  ctx.registerMesh(squeegee, 'dyson-squeegee-collar', 'display');

  // =========================================================================
  // LAYER 2: ROOT CYCLONE ASSEMBLY (14 CONCENTRIC DUAL-TIER SCROLL CYCLONES)
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.25, exploded: 35 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  // Central Stainless Steel Fine-Mesh Filter Shroud
  const shroudGeom = new THREE.CylinderGeometry(34, 34, 110, 32);
  const shroudMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.92, roughness: 0.35 });
  const shroud = new THREE.Mesh(shroudGeom, shroudMat);
  shroud.position.set(0, 35, 0);
  ctx.midplateLayer.add(shroud);
  ctx.registerMesh(shroud, 'dyson-steel-shroud-filter', 'midplate');

  // 14 Concentric Dual-Tier Glass-Filled Nylon Scroll Cyclones
  const cycloneMat = new THREE.MeshStandardMaterial({
    color: 0x475569, // Iron metallic composite
    metalness: 0.85,
    roughness: 0.4
  });
  const yellowConeMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.2 }); // Signature Dyson Yellow

  for (let c = 0; c < 14; c++) {
    const angle = (c / 14) * Math.PI * 2;
    const cx = Math.cos(angle) * 44;
    const cz = Math.sin(angle) * 44;

    const coneGeom = new THREE.ConeGeometry(9.5, 55, 16);
    const cone = new THREE.Mesh(coneGeom, yellowConeMat);
    cone.position.set(cx, 45, cz);
    ctx.midplateLayer.add(cone);
    ctx.registerMesh(cone, `dyson-root-cyclone-${c + 1}`, 'midplate');
  }

  // =========================================================================
  // LAYER 3: 125,000 RPM HYPERDYMIUM MOTOR CORE & PIEZO ACOUSTIC SENSOR
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  // Dyson Hyperdymium Digital Motor Core (Neodymium Magnet Rotor)
  const motorGeom = new THREE.CylinderGeometry(28, 28, 65, 32);
  const motorMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.9, roughness: 0.35 });
  const motorMesh = new THREE.Mesh(motorGeom, motorMat);
  motorMesh.position.set(0, 115, 0);
  ctx.motherboardLayer.add(motorMesh);
  ctx.registerMesh(motorMesh, 'dyson-hyperdymium-motor', 'motherboard');

  // Integrated Acoustic Piezo Dust Particle Sensor Chamber
  const piezoGeom = new THREE.BoxGeometry(26, 18, 16);
  const piezoMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.3 });
  const piezo = new THREE.Mesh(piezoGeom, piezoMat);
  piezo.position.set(0, -25, -20);
  ctx.motherboardLayer.add(piezo);
  ctx.registerMesh(piezo, 'dyson-piezo-particle-sensor', 'motherboard');

  // Top Circular LCD Display Screen (Real-Time Particle Sizing Bar Graph)
  const lcdGeom = new THREE.CylinderGeometry(22, 22, 2.5, 36);
  const lcdMat = new THREE.MeshStandardMaterial({
    color: 0x05070a,
    emissive: new THREE.Color(0xa855f7), // Purple telemetry halo
    emissiveIntensity: 0.35,
    roughness: 0.2
  });
  const lcd = new THREE.Mesh(lcdGeom, lcdMat);
  lcd.rotation.x = Math.PI / 2;
  lcd.position.set(0, 155, 0);
  ctx.motherboardLayer.add(lcd);
  ctx.registerMesh(lcd, 'dyson-particle-lcd-display', 'motherboard');

  // =========================================================================
  // LAYER 4: CLICK-IN 7-CELL 25.2V HIGH-ENERGY LITHIUM-ION BATTERY PACK
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.35, exploded: -55 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batGeom = new THREE.BoxGeometry(75, 110, 48);
  const batTex = createBatteryLabelTexture('Dyson V15 Click-In (25.2V 7-Cell High-Energy)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.6, map: batTex });
  const batMesh = new THREE.Mesh(batGeom, batMat);
  batMesh.position.set(0, -110, -35);
  ctx.batteryLayer.add(batMesh);
  ctx.registerMesh(batMesh, 'dyson-clickin-battery-pack', 'battery');

  // Red Quick-Release Battery Ejection Latch
  const batLatch = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 4), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }));
  batLatch.position.set(0, -50, -35);
  ctx.batteryLayer.add(batLatch);

  // =========================================================================
  // LAYER 5: ERGONOMIC PISTOL HANDLE & RED PRECISION TRIGGER SWITCH
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.55, exploded: -75 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // Ergonomic Pistol Handle Housing
  const handleGeom = new THREE.BoxGeometry(36, 120, 42);
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.3 });
  const handle = new THREE.Mesh(handleGeom, handleMat);
  handle.position.set(0, -35, -45);
  ctx.cameraLayer.add(handle);
  ctx.registerMesh(handle, 'dyson-ergonomic-handle', 'camera');

  // Red Precision Spring Trigger Switch
  const triggerGeom = new THREE.BoxGeometry(10, 18, 14);
  const triggerMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  const trigger = new THREE.Mesh(triggerGeom, triggerMat);
  trigger.position.set(0, 10, -28);
  ctx.cameraLayer.add(trigger);
  ctx.registerMesh(trigger, 'dyson-trigger-switch', 'camera');

  // =========================================================================
  // LAYER 6: REAR PURPLE TWIST-LOCK HEPA POST-MOTOR FILTER
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.5, exploded: -95 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  // Signature Purple Twist-Off Post-Motor HEPA Filter (Traps 99.99% of particles down to 0.3 microns)
  const filterGeom = new THREE.CylinderGeometry(36, 32, 45, 36);
  const filterMat = new THREE.MeshStandardMaterial({
    color: 0x7e22ce, // Signature Dyson Purple
    roughness: 0.55,
    metalness: 0.35
  });
  const filterMesh = new THREE.Mesh(filterGeom, filterMat);
  filterMesh.position.set(0, 148, 0);
  filterMesh.castShadow = true;
  ctx.chassisLayer.add(filterMesh);
  ctx.registerMesh(filterMesh, 'dyson-hepa-filter', 'frame');
}
