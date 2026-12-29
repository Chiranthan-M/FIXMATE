import * as THREE from 'three';
import { DeviceBuilderContext } from './types';
import {
  createScreenTexture,
  createDetailedMotherboardTexture,
  createBatteryLabelTexture
} from '../proceduralHardwareModel';

export function buildIPadProM4(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2;
  const hHalf = height / 2;
  const tHalf = thickness / 2; // 2.55 mm! Ultra-thin 5.1mm device
  const cornerR = 14.0;

  // =========================================================================
  // LAYER 1: ULTRA RETINA XDR TANDEM OLED DISPLAY (5.1mm Ultra-Thin Profile)
  // =========================================================================
  ctx.layerZOffsets.display = { home: tHalf + 0.35, exploded: 65 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const screenShape = ctx.makeRoundedShape(width - 0.4, height - 0.4, cornerR);
  const screenGeom = new THREE.ExtrudeGeometry(screenShape, { depth: 0.85, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.25, bevelThickness: 0.25 });
  screenGeom.center();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x05070d, metalness: 0.15, roughness: 0.05, clearcoat: 1.0, reflectivity: 0.9 });
  const displayMesh = new THREE.Mesh(screenGeom, glassMat);
  displayMesh.castShadow = true;
  ctx.displayLayer.add(displayMesh);
  ctx.registerMesh(displayMesh, 'ipad-display-glass', 'display');

  // Active Tandem OLED Panel
  const oledTex = createScreenTexture(ctx.profile);
  const oledMesh = new THREE.Mesh(new THREE.PlaneGeometry(width - 4, height - 4), new THREE.MeshBasicMaterial({ map: oledTex }));
  oledMesh.position.z = 0.45;
  ctx.displayLayer.add(oledMesh);
  ctx.registerMesh(oledMesh, 'ipad-tandem-oled-panel', 'display');

  // Graphite Thermal Spreader Sheet on Back of Panel
  const graphMesh = new THREE.Mesh(new THREE.BoxGeometry(width - 8, height - 8, 0.1), new THREE.MeshStandardMaterial({ color: 0x090b0e, roughness: 0.85 }));
  graphMesh.position.z = -0.45;
  ctx.displayLayer.add(graphMesh);
  ctx.registerMesh(graphMesh, 'ipad-graphite-thermal-sheet', 'display');

  // =========================================================================
  // LAYER 2: MIDPLATE & APPLE PENCIL PRO INDUCTIVE CHARGING RAIL
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: tHalf * 0.25, exploded: 28 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  const midShape = ctx.makeRoundedShape(width - 4.0, height - 4.0, cornerR - 2.0);
  const midGeom = new THREE.ExtrudeGeometry(midShape, { depth: 0.45, bevelEnabled: false });
  midGeom.center();
  const midMesh = new THREE.Mesh(midGeom, new THREE.MeshStandardMaterial({ color: 0x242832, metalness: 0.85, roughness: 0.48 }));
  ctx.midplateLayer.add(midMesh);
  ctx.registerMesh(midMesh, 'ipad-midframe-plate', 'midplate');

  // Top Rail: Apple Pencil Pro Magnetic Charging Dock & Alignment Magnets
  const pencilDockGeom = new THREE.BoxGeometry(65, 4.5, 1.8);
  const pencilDockMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9, roughness: 0.35 });
  const pencilDock = new THREE.Mesh(pencilDockGeom, pencilDockMat);
  pencilDock.position.set(0, hHalf - 3, 0);
  ctx.midplateLayer.add(pencilDock);
  ctx.registerMesh(pencilDock, 'ipad-pencil-charging-dock', 'midplate');

  // =========================================================================
  // LAYER 3: APPLE M4 UNIFIED SILICON LOGIC BOARD & CENTRAL THERMAL CONDUIT
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -26 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = 38.0;
  const boardH = height * 0.75;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 1.1);
  const mbTex = createDetailedMotherboardTexture(ctx.profile.name, 'APPLE M4 UNIFIED SILICON (TANDEM OLED DRIVER)', 'obsidian');
  const boardMesh = new THREE.Mesh(boardGeom, new THREE.MeshStandardMaterial({ map: mbTex, roughness: 0.42, metalness: 0.4 }));
  boardMesh.position.set(0, 0, 0);
  ctx.motherboardLayer.add(boardMesh);
  ctx.registerMesh(boardMesh, 'ipad-m4-logic-board', 'motherboard');

  // Apple M4 Processor Chip (10-core CPU, 10-core GPU, Hardware Raytracing)
  const m4Geom = new THREE.BoxGeometry(22, 22, 0.7);
  const m4Mesh = new THREE.Mesh(m4Geom, new THREE.MeshStandardMaterial({ color: 0x090b10, metalness: 0.92, roughness: 0.3 }));
  m4Mesh.position.set(0, 15, 0.65);
  ctx.motherboardLayer.add(m4Mesh);
  ctx.registerMesh(m4Mesh, 'ipad-m4-chip', 'motherboard');

  // CRITICAL SIGNATURE FEATURE: CENTRAL COPPER APPLE LOGO THERMAL CONDUIT
  // Draws heat directly from M4 SoC to the exterior logo
  const copperConduitGeom = new THREE.BoxGeometry(28, 28, 0.8);
  const copperConduitMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.95, roughness: 0.3 });
  const copperConduit = new THREE.Mesh(copperConduitGeom, copperConduitMat);
  copperConduit.position.set(0, 15, -0.6);
  ctx.motherboardLayer.add(copperConduit);
  ctx.registerMesh(copperConduit, 'ipad-copper-logo-thermal-conduit', 'motherboard');

  // =========================================================================
  // LAYER 4: DUAL-CELL ULTRA-THIN 38.99 Wh BATTERY PACK
  // =========================================================================
  ctx.layerZOffsets.battery = { home: -tHalf * 0.25, exploded: -50 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const batW = (width - boardW - 18) / 2;
  const batH = height * 0.72;
  const batGeom = new THREE.BoxGeometry(batW, batH, 2.8);
  const batTex = createBatteryLabelTexture('Apple iPad Pro 13 (38.99 Wh Ultra-Thin)');
  const batMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65, map: batTex });

  // Left & Right Ultra-Thin Battery Cells
  [-wHalf + batW / 2 + 5, wHalf - batW / 2 - 5].forEach((bx, idx) => {
    const batCell = new THREE.Mesh(batGeom, batMat);
    batCell.position.set(bx, 0, 0);
    ctx.batteryLayer.add(batCell);
    ctx.registerMesh(batCell, `ipad-battery-cell-${idx === 0 ? 'left' : 'right'}`, 'battery');
  });

  // =========================================================================
  // LAYER 5: 12MP CAMERA MODULE WITH LiDAR & 4-CORNER QUAD ACOUSTIC PODS
  // =========================================================================
  ctx.layerZOffsets.camera = { home: -tHalf * 0.45, exploded: -72 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  // Rear Camera Bump with 12MP Wide & LiDAR Scanner
  const camBumpGeom = new THREE.BoxGeometry(26, 26, 2.2);
  const camBump = new THREE.Mesh(camBumpGeom, new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.88, roughness: 0.45 }));
  camBump.position.set(-wHalf + 18, hHalf - 18, 0);
  ctx.cameraLayer.add(camBump);
  ctx.registerMesh(camBump, 'ipad-camera-module', 'camera');

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 1.2, 24), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.3 }));
  lens.rotation.x = Math.PI / 2;
  lens.position.set(-wHalf + 14, hHalf - 14, -1.2);
  ctx.cameraLayer.add(lens);

  const lidar = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.8, 20), new THREE.MeshPhysicalMaterial({ color: 0x030408, transmission: 0.8 }));
  lidar.rotation.x = Math.PI / 2;
  lidar.position.set(-wHalf + 22, hHalf - 22, -1.2);
  ctx.cameraLayer.add(lidar);

  // 4-CORNER QUAD ACOUSTIC SPEAKER PODS (4 Woofers, 4 Tweeters)
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], idx) => {
    const spkGeom = new THREE.BoxGeometry(32, 14, 3.2);
    const spk = new THREE.Mesh(spkGeom, new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.5 }));
    spk.position.set(sx * (wHalf - 20), sy * (hHalf - 12), 0);
    ctx.cameraLayer.add(spk);
    ctx.registerMesh(spk, `ipad-quad-speaker-${idx + 1}`, 'camera');
  });

  // =========================================================================
  // LAYER 6: ULTRA-THIN 5.1mm ANODIZED ALUMINUM UNIBODY (SPACE BLACK)
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: -tHalf - 0.4, exploded: -92 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  const frameShape = ctx.makeRoundedShape(width, height, cornerR);
  const frameGeom = new THREE.ExtrudeGeometry(frameShape, { depth: thickness, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.35, bevelThickness: 0.35 });
  frameGeom.center();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f26, // Space Black 100% recycled aluminum enclosure
    metalness: 0.88,
    roughness: 0.46
  });
  const frameMesh = new THREE.Mesh(frameGeom, frameMat);
  frameMesh.castShadow = true;
  ctx.chassisLayer.add(frameMesh);
  ctx.registerMesh(frameMesh, 'ipad-chassis', 'frame');

  // Exterior Copper-Infused Apple Logo
  const logoGeom = new THREE.CylinderGeometry(14, 14, 0.4, 32);
  const logoMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.95, roughness: 0.25 });
  const logo = new THREE.Mesh(logoGeom, logoMat);
  logo.rotation.x = Math.PI / 2;
  logo.position.set(0, 15, -thickness / 2 - 0.2);
  ctx.chassisLayer.add(logo);
  ctx.registerMesh(logo, 'ipad-thermal-apple-logo', 'frame');
}
