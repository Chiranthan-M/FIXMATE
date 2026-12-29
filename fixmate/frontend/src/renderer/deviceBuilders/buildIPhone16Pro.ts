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

// Singleton texture loader with caching
const textureLoader = new THREE.TextureLoader();
const textureCache: Record<string, THREE.Texture> = {};

function getTexture(url: string, fallbackTexture?: THREE.Texture): THREE.Texture {
  if (textureCache[url]) {
    return textureCache[url];
  }
  const tex = textureLoader.load(
    url,
    (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.generateMipmaps = true;
      loaded.minFilter = THREE.LinearMipmapLinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      loaded.needsUpdate = true;
    },
    undefined,
    () => {
      if (fallbackTexture) {
        textureCache[url] = fallbackTexture;
      }
    }
  );
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache[url] = tex;
  return tex;
}

// Utility to normalize planar UV coordinates on custom shapes
function normalizePlanarUVs(geom: THREE.BufferGeometry) {
  geom.computeBoundingBox();
  const bbox = geom.boundingBox;
  if (!bbox) return;
  const sizeX = bbox.max.x - bbox.min.x || 1;
  const sizeY = bbox.max.y - bbox.min.y || 1;
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x - bbox.min.x) / sizeX;
    uvs[i * 2 + 1] = (y - bbox.min.y) / sizeY;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * FIXMATE 3D STUDIO — APPLE IPHONE 16 PRO (A3297)
 * Authentic White Titanium Industrial CAD Reconstruction
 * Precision modeled to match official Apple marketing renders & physical teardown benchmarks.
 */
export function buildIPhone16Pro(ctx: DeviceBuilderContext) {
  const { width, height, thickness } = ctx.profile.nominalDimensions;
  const wHalf = width / 2; // ~35.725 mm
  const hHalf = height / 2; // ~74.805 mm
  const tHalf = thickness / 2; // ~4.125 mm
  const cornerR = 9.2; // Calibrated iPhone 16 Pro corner radius (mm)

  // =========================================================================
  // AUTHENTIC SOURCED ASSET TEXTURES
  // =========================================================================
  const texDisplayReal = getTexture(
    '/devices/apple-iphone-16-pro/user_exact_screen_hd.png',
    createScreenTexture(ctx.profile)
  );
  const texBackGlassReal = getTexture(
    '/devices/apple-iphone-16-pro/white_titanium_back_satin_hd.png',
    createFrostedGlassBackTexture(ctx.profile)
  );
  const texCameraControlReal = getTexture(
    '/devices/apple-iphone-16-pro/user_exact_camera_control_button.png'
  );
  const texBatteryReal = getTexture(
    '/devices/apple-iphone-16-pro/steel_cased_battery_texture.png',
    createBatteryLabelTexture('Apple iPhone 16 Pro (3,582 mAh Steel Cased)')
  );
  const texMotherboardReal = getTexture(
    '/devices/apple-iphone-16-pro/a18_pro_logic_board_real.png',
    createDetailedMotherboardTexture(ctx.profile.name, 'APPLE A18 PRO 3nm', 'obsidian')
  );
  const texTetraprismReal = getTexture('/devices/apple-iphone-16-pro/tetraprism_optical_path_cutaway.png');
  const texMagsafeReal = getTexture(
    '/devices/apple-iphone-16-pro/detached_rear_glass_magsafe.png',
    createMagsafeCoilTexture()
  );
  const texUsbcReal = getTexture('/devices/apple-iphone-16-pro/modular_usbc_port_board.png');
  const texDisplayBackingReal = getTexture('/devices/apple-iphone-16-pro/display_backing_graphite_copper.png');
  const texChassisInternalReal = getTexture('/devices/apple-iphone-16-pro/teardown_internal_chassis_layout.png');
  const texTripleCamMacroReal = getTexture('/devices/apple-iphone-16-pro/triple_camera_module_macro.png');

  // =========================================================================
  // LAYER 1: DISPLAY ASSEMBLY & CERAMIC SHIELD 2
  // Z-Anchor: Sits seamlessly on front face of phone (+tHalf = +4.125 mm)
  // =========================================================================
  ctx.layerZOffsets.display = { home: 0, exploded: 68 };
  ctx.displayLayer.position.z = ctx.layerZOffsets.display.home;

  const oledW = width - 2.88;
  const oledH = height - 2.88;
  const oledCornerR = cornerR - 1.2;

  // 1. OLED Active Screen Plane (Rounded shape matching 1.44mm bezels)
  const oledShape = ctx.makeRoundedShape(oledW, oledH, oledCornerR);
  const oledGeom = new THREE.ShapeGeometry(oledShape);
  normalizePlanarUVs(oledGeom);

  const oledMat = new THREE.MeshStandardMaterial({
    map: texDisplayReal,
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.05,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: texDisplayReal,
    emissiveIntensity: 0.42, // Vibrant, glowing Super Retina XDR OLED display
    side: THREE.DoubleSide
  });
  const oledMesh = new THREE.Mesh(oledGeom, oledMat);
  oledMesh.position.set(0, 0, tHalf + 0.05);
  ctx.displayLayer.add(oledMesh);
  ctx.registerMesh(oledMesh, 'oled-panel', 'display');

  // 2. Bezel Border & Structural Display Bracket
  const bezelShape = ctx.makeRoundedShape(width - 0.2, height - 0.2, cornerR);
  const bezelHole = ctx.makeRoundedShape(oledW, oledH, oledCornerR);
  bezelShape.holes.push(bezelHole);
  const bezelGeom = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.35,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.22,
    bevelThickness: 0.22
  });
  bezelGeom.center();
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x030508, // Jet black OLED perimeter border
    roughness: 0.50,
    metalness: 0.85
  });
  const bezelMesh = new THREE.Mesh(bezelGeom, bezelMat);
  bezelMesh.position.set(0, 0, tHalf + 0.04);
  ctx.displayLayer.add(bezelMesh);
  ctx.registerMesh(bezelMesh, 'display-bracket', 'display');

  // 3. Clear Ceramic Shield 2 Glass Specular Overlay
  const glassShape = ctx.makeRoundedShape(width - 0.3, height - 0.3, cornerR);
  const glassGeom = new THREE.ExtrudeGeometry(glassShape, {
    depth: 0.20,
    bevelEnabled: true,
    bevelSegments: 5,
    bevelSize: 0.22,
    bevelThickness: 0.22
  });
  glassGeom.center();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.12,
    roughness: 0.02,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 0.95,
    depthWrite: false
  });
  const glassMesh = new THREE.Mesh(glassGeom, glassMat);
  glassMesh.position.set(0, 0, tHalf + 0.16);
  ctx.displayLayer.add(glassMesh);
  ctx.registerMesh(glassMesh, 'front-glass', 'display');

  // 4. Dynamic Island Pill Aperture (Selfie & FaceID Sensors)
  const pillW = 20.0;
  const pillH = 5.2;
  const pillShape = ctx.makeRoundedShape(pillW, pillH, 2.6);
  const pillGeom = new THREE.ShapeGeometry(pillShape);
  pillGeom.center();
  const pillMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const pillMesh = new THREE.Mesh(pillGeom, pillMat);
  pillMesh.position.set(0, hHalf - 11.5, tHalf + 0.06);
  ctx.displayLayer.add(pillMesh);
  ctx.registerMesh(pillMesh, 'front-truedepth', 'display');

  // Micro selfie camera optical lens reflection
  const selfieLens = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 16),
    new THREE.MeshStandardMaterial({ color: 0x0c1e2f, roughness: 0.1, metalness: 0.9 })
  );
  selfieLens.position.set(5.2, hHalf - 11.5, tHalf + 0.07);
  ctx.displayLayer.add(selfieLens);

  // 5. Display Internal Aluminum Backing Plate & Pyrolytic Graphite Thermal Sheet
  const backPlateGeom = new THREE.PlaneGeometry(width - 4.5, height - 4.5);
  const backPlateMat = new THREE.MeshStandardMaterial({
    map: texDisplayBackingReal,
    color: 0xffffff,
    metalness: 0.65,
    roughness: 0.35,
    side: THREE.DoubleSide
  });
  const backPlateMesh = new THREE.Mesh(backPlateGeom, backPlateMat);
  backPlateMesh.position.set(0, 0, tHalf - 0.45);
  backPlateMesh.rotation.y = Math.PI; // Face rearward when separated
  ctx.displayLayer.add(backPlateMesh);
  ctx.registerMesh(backPlateMesh, 'display-backing-plate', 'display');

  // 6. Touch Digitizer Layer & COF Flex Cable
  const touchDigitizer = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 6.0, height - 6.0),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, transparent: true, opacity: 0.4 })
  );
  touchDigitizer.position.set(0, 0, tHalf - 0.20);
  ctx.displayLayer.add(touchDigitizer);
  ctx.registerMesh(touchDigitizer, 'touch-digitizer', 'display');

  const flexGeom = new THREE.BoxGeometry(16, 26, 0.18);
  const flexMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.35, metalness: 0.75 });
  const displayFlex = new THREE.Mesh(flexGeom, flexMat);
  displayFlex.position.set(16, -hHalf + 28, tHalf - 0.65);
  ctx.displayLayer.add(displayFlex);
  ctx.registerMesh(displayFlex, 'display-flex', 'display');

  // =========================================================================
  // LAYER 2: MIDPLATE & MAGSAFE QI2 CHARGING COIL
  // =========================================================================
  ctx.layerZOffsets.midplate = { home: 0, exploded: 26 };
  ctx.midplateLayer.position.z = ctx.layerZOffsets.midplate.home;

  const midplateShape = ctx.makeRoundedShape(width - 3.6, height - 3.6, cornerR - 1.5);
  const midplateGeom = new THREE.ShapeGeometry(midplateShape);
  normalizePlanarUVs(midplateGeom);
  const midplateMat = new THREE.MeshStandardMaterial({
    map: texChassisInternalReal,
    color: 0xffffff,
    metalness: 0.75,
    roughness: 0.35,
    side: THREE.DoubleSide
  });
  const midframePlate = new THREE.Mesh(midplateGeom, midplateMat);
  midframePlate.position.set(0, 0, 1.2);
  ctx.midplateLayer.add(midframePlate);
  ctx.registerMesh(midframePlate, 'midframe-plate', 'midplate');

  // MagSafe Qi2 18-Magnet Circular Array + Copper Induction Ring
  const magsafeGeom = new THREE.CylinderGeometry(23.5, 23.5, 0.45, 36);
  magsafeGeom.rotateX(Math.PI / 2);
  const magsafeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texMagsafeReal,
    metalness: 0.78,
    roughness: 0.38
  });
  const wirelessCoil = new THREE.Mesh(magsafeGeom, magsafeMat);
  wirelessCoil.position.set(0, -6.0, 1.6);
  ctx.midplateLayer.add(wirelessCoil);
  ctx.registerMesh(wirelessCoil, 'wireless-coil', 'midplate');

  // Rear Thermal Pyrolytic Graphite Spreader Sheet
  const graphiteGeom = new THREE.BoxGeometry(width * 0.46, height * 0.44, 0.12);
  const graphiteMat = new THREE.MeshStandardMaterial({ color: 0x0d0f14, roughness: 0.88, metalness: 0.15 });
  const rearGraphite = new THREE.Mesh(graphiteGeom, graphiteMat);
  rearGraphite.position.set(wHalf * 0.45, 8.0, 0.85);
  ctx.midplateLayer.add(rearGraphite);
  ctx.registerMesh(rearGraphite, 'rear-graphite', 'midplate');

  // =========================================================================
  // LAYER 3: LOGIC BOARD (Apple A18 Pro 3nm Silicon & RF Shielding)
  // =========================================================================
  ctx.layerZOffsets.motherboard = { home: 0, exploded: -28 };
  ctx.motherboardLayer.position.z = ctx.layerZOffsets.motherboard.home;

  const boardW = width * 0.45;
  const boardH = height * 0.52;
  const boardGeom = new THREE.BoxGeometry(boardW, boardH, 0.95);
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.50, metalness: 0.30 });
  const motherboard = new THREE.Mesh(boardGeom, boardMat);
  const mbX = wHalf - boardW / 2 - 1.8;
  const mbY = 8.0;
  motherboard.position.set(mbX, mbY, -0.5);
  ctx.motherboardLayer.add(motherboard);
  ctx.registerMesh(motherboard, 'motherboard', 'motherboard');

  // De-Shielded High-Density SMT Component Layer
  const mbFaceGeom = new THREE.PlaneGeometry(boardW - 0.4, boardH - 0.4);
  const mbFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texMotherboardReal,
    metalness: 0.60,
    roughness: 0.35
  });
  const mbFace = new THREE.Mesh(mbFaceGeom, mbFaceMat);
  mbFace.position.set(mbX, mbY, 0.05);
  ctx.motherboardLayer.add(mbFace);

  // Apple A18 Pro 3nm SoC Package
  const a18Geom = new THREE.BoxGeometry(13.5, 13.5, 0.55);
  const a18Mat = new THREE.MeshStandardMaterial({ color: 0x0b0e14, metalness: 0.92, roughness: 0.28 });
  const socA18Pro = new THREE.Mesh(a18Geom, a18Mat);
  socA18Pro.position.set(mbX, mbY + 14.0, 0.35);
  ctx.motherboardLayer.add(socA18Pro);
  ctx.registerMesh(socA18Pro, 'soc-a18-pro', 'motherboard');

  // Micron / SK Hynix LPDDR5X DRAM Package
  const ramGeom = new THREE.BoxGeometry(11.5, 11.5, 0.45);
  const ramMat = new THREE.MeshStandardMaterial({ color: 0x151921, metalness: 0.85, roughness: 0.35 });
  const ramPackage = new THREE.Mesh(ramGeom, ramMat);
  ramPackage.position.set(mbX, mbY - 2.0, 0.30);
  ctx.motherboardLayer.add(ramPackage);
  ctx.registerMesh(ramPackage, 'ram-package', 'motherboard');

  // Kioxia 3D NAND Flash Memory Package
  const nandGeom = new THREE.BoxGeometry(12.0, 14.5, 0.45);
  const nandMat = new THREE.MeshStandardMaterial({ color: 0x11141a, metalness: 0.80, roughness: 0.38 });
  const nandStorage = new THREE.Mesh(nandGeom, nandMat);
  nandStorage.position.set(mbX, mbY - 18.0, 0.30);
  ctx.motherboardLayer.add(nandStorage);
  ctx.registerMesh(nandStorage, 'nand-storage', 'motherboard');

  // Laser-Welded Nickel-Silver RF/EMI Shielding Cans
  const rfGeom = new THREE.BoxGeometry(boardW - 2.0, boardH - 2.0, 0.35);
  const rfMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.90, roughness: 0.28 });
  const rfShields = new THREE.Mesh(rfGeom, rfMat);
  rfShields.position.set(mbX, mbY, -1.05);
  ctx.motherboardLayer.add(rfShields);
  ctx.registerMesh(rfShields, 'rf-shields', 'motherboard');

  // =========================================================================
  // LAYER 4: STEEL-JACKETED BATTERY PACK (3,582 mAh / 13.94 Wh)
  // =========================================================================
  ctx.layerZOffsets.battery = { home: 0, exploded: -52 };
  ctx.batteryLayer.position.z = ctx.layerZOffsets.battery.home;

  const battW = width * 0.46;
  const battH = height * 0.68;
  const battThickness = 4.2;
  const battX = -wHalf + battW / 2 + 2.4;
  const battY = -3.0;

  const battGeom = new THREE.BoxGeometry(battW, battH, battThickness);
  const battMat = new THREE.MeshStandardMaterial({
    color: 0xdfe3ea, // Laser-welded stainless steel pouch
    metalness: 0.88,
    roughness: 0.25
  });
  const battery = new THREE.Mesh(battGeom, battMat);
  battery.position.set(battX, battY, -0.6);
  ctx.batteryLayer.add(battery);
  ctx.registerMesh(battery, 'battery', 'battery');

  // OEM Laser-Etched Apple Battery Markings
  const labelGeom = new THREE.PlaneGeometry(battW - 1.2, battH - 2.0);
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texBatteryReal,
    roughness: 0.25,
    metalness: 0.82
  });
  const battLabel = new THREE.Mesh(labelGeom, labelMat);
  battLabel.position.set(battX, battY, -0.6 + battThickness / 2 + 0.05);
  ctx.batteryLayer.add(battLabel);

  // Battery B2B Dual Interconnect Cowling & Flex
  const b2bGeom = new THREE.BoxGeometry(10.5, 7.5, 0.45);
  const b2bMat = new THREE.MeshStandardMaterial({ color: 0x22262e, metalness: 0.85, roughness: 0.35 });
  const batteryConnector = new THREE.Mesh(b2bGeom, b2bMat);
  batteryConnector.position.set(battX + battW / 2 - 2.5, battY + battH / 2 - 12.0, 1.4);
  ctx.batteryLayer.add(batteryConnector);
  ctx.registerMesh(batteryConnector, 'battery-connector', 'battery');

  // =========================================================================
  // LAYER 5: CAMERA MODULE ARRAY, TETRAPRISM & SENSORS
  // Z-Anchor: When assembled, the sculpted bump and lenses sit PROUD on the rear!
  // =========================================================================
  ctx.layerZOffsets.camera = { home: 0, exploded: -74 };
  ctx.cameraLayer.position.z = ctx.layerZOffsets.camera.home;

  const camPlateauW = 36.5;
  const camPlateauH = 38.0;
  const camPosX = wHalf - camPlateauW / 2 - 2.2; // Top-left when looking from rear (+X, +Y)
  const camPosY = hHalf - camPlateauH / 2 - 4.5;

  // 1. SOFT AMBIENT DROP SHADOW UNDER CAMERA PLATEAU (3D Physical Depth)
  const shadowShape = ctx.makeRoundedShape(camPlateauW + 2.5, camPlateauH + 2.5, 9.2);
  const shadowGeom = new THREE.ShapeGeometry(shadowShape);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
  const plateauShadow = new THREE.Mesh(shadowGeom, shadowMat);
  plateauShadow.position.set(camPosX, camPosY, -tHalf - 0.06);
  plateauShadow.rotation.y = Math.PI;
  ctx.cameraLayer.add(plateauShadow);

  // 2. SCULPTED WHITE TITANIUM CAMERA PLATEAU (BUMP)
  // Extends from z = -tHalf (-4.125) down to z = -6.475 mm
  const camPlateauShape = ctx.makeRoundedShape(camPlateauW, camPlateauH, 8.2);
  const camPlateauGeom = new THREE.ExtrudeGeometry(camPlateauShape, {
    depth: 2.0,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.35,
    bevelThickness: 0.35
  });
  camPlateauGeom.center();
  normalizePlanarUVs(camPlateauGeom);

  const camMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0xf3f5f8, // Pure White Titanium molded frosted satin finish
    metalness: 0.40,
    roughness: 0.20,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08
  });
  const camPlateauMesh = new THREE.Mesh(camPlateauGeom, camMetalMat);
  camPlateauMesh.position.set(camPosX, camPosY, -tHalf - 1.0);
  ctx.cameraLayer.add(camPlateauMesh);
  ctx.registerMesh(camPlateauMesh, 'camera-module', 'camera');

  // Exact outer face position of the camera plateau (where flash, LiDAR, mic and lens rings sit)
  const plateauFrontZ = -tHalf - 1.0 - 1.36; // ~ -6.485 mm

  // Camera Array Internal Retaining Optical Bracket
  const camBracketGeom = new THREE.PlaneGeometry(camPlateauW - 2.0, camPlateauH - 2.0);
  const camBracketMat = new THREE.MeshStandardMaterial({
    map: texTripleCamMacroReal,
    color: 0xffffff,
    metalness: 0.70,
    roughness: 0.30,
    side: THREE.DoubleSide
  });
  const cameraBracket = new THREE.Mesh(camBracketGeom, camBracketMat);
  cameraBracket.position.set(camPosX, camPosY, -tHalf + 0.6);
  cameraBracket.rotation.y = Math.PI; // Face rearward
  ctx.cameraLayer.add(cameraBracket);
  ctx.registerMesh(cameraBracket, 'camera-bracket', 'camera');

  // 3. TRIPLE RAISED TITANIUM CAMERA LENS RINGS (PROTRUDING FROM -6.485 TO -8.285 mm)
  const lensCollarMat = new THREE.MeshStandardMaterial({
    color: 0xdce2eb, // Polished White Titanium knurled collar
    metalness: 0.95,
    roughness: 0.16
  });
  const lensMirrorChamferMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, // Mirror silver chamfer ring
    metalness: 0.98,
    roughness: 0.05
  });
  const lensBaffleMat = new THREE.MeshStandardMaterial({
    color: 0x080a10, // Optical matte black step ring
    metalness: 0.85,
    roughness: 0.40
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x020306, // Deep anti-reflective optical glass
    roughness: 0.04,
    metalness: 0.0,
    transmission: 0.88,
    ior: 1.55,
    clearcoat: 1.0,
    reflectivity: 0.5
  });
  const sensorTex = createCameraSensorTexture();
  const sensorMat = new THREE.MeshStandardMaterial({
    map: sensorTex,
    roughness: 0.25,
    metalness: 0.85,
    emissive: new THREE.Color(0x38183c),
    emissiveIntensity: 0.15 // Anti-reflective multi-layer violet/magenta sheen
  });

  // Triple camera arrangement matching iPhone 16 Pro signature triangular layout:
  const lenses = [
    { x: camPosX - 5.5, y: camPosY + 7.5, r: 6.85, isPeriscope: false },
    { x: camPosX - 5.5, y: camPosY - 8.5, r: 6.55, isPeriscope: false },
    { x: camPosX + 7.5, y: camPosY - 0.5, r: 6.85, isPeriscope: true }
  ];

  lenses.forEach((lens) => {
    // 1) Outer Hollow Grade 5 Titanium Collar (openEnded: true creates a REAL hollow tube!)
    const ringGeom = new THREE.CylinderGeometry(lens.r, lens.r, 1.8, 48, 1, true);
    ringGeom.rotateX(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeom, lensCollarMat);
    ringMesh.position.set(lens.x, lens.y, plateauFrontZ - 0.9);
    ctx.cameraLayer.add(ringMesh);

    // 2) Mirror Polished Outer Chamfer Ring Cap (Front-facing bezel edge)
    const rimCapGeom = new THREE.RingGeometry(lens.r - 0.95, lens.r + 0.15, 48);
    const rimCap = new THREE.Mesh(rimCapGeom, lensMirrorChamferMat);
    rimCap.position.set(lens.x, lens.y, plateauFrontZ - 1.81);
    rimCap.rotation.y = Math.PI; // Face rearwards (-Z)
    ctx.cameraLayer.add(rimCap);

    // 3) Concentric Stepped Dark Baffle Ring
    const baffleGeom = new THREE.RingGeometry(lens.r - 1.8, lens.r - 0.95, 48);
    const baffleMesh = new THREE.Mesh(baffleGeom, lensBaffleMat);
    baffleMesh.position.set(lens.x, lens.y, plateauFrontZ - 1.76);
    baffleMesh.rotation.y = Math.PI;
    ctx.cameraLayer.add(baffleMesh);

    // 4) Deep Multi-Coated Sapphire Optical Glass Lens Disc
    const glassDiscGeom = new THREE.CircleGeometry(lens.r - 0.95, 36);
    const glassDisc = new THREE.Mesh(glassDiscGeom, lensGlassMat);
    glassDisc.position.set(lens.x, lens.y, plateauFrontZ - 1.62);
    glassDisc.rotation.y = Math.PI;
    ctx.cameraLayer.add(glassDisc);

    // 5) Internal Camera Aperture Diaphragm & Sensor
    const diaphragmGeom = new THREE.CircleGeometry(lens.r - 1.6, 28);
    const diaphragm = new THREE.Mesh(diaphragmGeom, sensorMat);
    diaphragm.position.set(lens.x, lens.y, plateauFrontZ - 0.70);
    diaphragm.rotation.y = Math.PI;
    ctx.cameraLayer.add(diaphragm);

    // 6) Characteristic 5x Tetraprism Periscope Rectangular Aperture for Telephoto Lens
    if (lens.isPeriscope) {
      const periscopeOpening = new THREE.Mesh(
        new THREE.PlaneGeometry(4.8, 3.8),
        new THREE.MeshBasicMaterial({ color: 0x010204 })
      );
      periscopeOpening.position.set(lens.x, lens.y, plateauFrontZ - 0.72);
      periscopeOpening.rotation.y = Math.PI;
      ctx.cameraLayer.add(periscopeOpening);
    }
  });

  // 4. True Tone Dual-LED Flash (Top-Right on Plateau)
  const flashBezel = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.1, 32),
    lensMirrorChamferMat
  );
  flashBezel.position.set(camPosX + 7.5, camPosY + 9.5, plateauFrontZ - 0.03);
  flashBezel.rotation.y = Math.PI;
  ctx.cameraLayer.add(flashBezel);

  const flashGeom = new THREE.CircleGeometry(2.6, 32);
  const flashMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    roughness: 0.15,
    metalness: 0.25,
    emissive: new THREE.Color(0xfef3c7),
    emissiveIntensity: 0.35
  });
  const flashMesh = new THREE.Mesh(flashGeom, flashMat);
  flashMesh.position.set(camPosX + 7.5, camPosY + 9.5, plateauFrontZ - 0.02);
  flashMesh.rotation.y = Math.PI;
  ctx.cameraLayer.add(flashMesh);

  // 5. LiDAR Optical Scanner (Bottom-Right on Plateau)
  const lidarBezel = new THREE.Mesh(
    new THREE.RingGeometry(2.4, 2.85, 32),
    lensMirrorChamferMat
  );
  lidarBezel.position.set(camPosX + 7.5, camPosY - 11.5, plateauFrontZ - 0.03);
  lidarBezel.rotation.y = Math.PI;
  ctx.cameraLayer.add(lidarBezel);

  const lidarGeom = new THREE.CircleGeometry(2.4, 32);
  const lidarMat = new THREE.MeshPhysicalMaterial({
    color: 0x06080d, // Deep pitch-black time-of-flight optical window
    roughness: 0.04,
    metalness: 0.40,
    clearcoat: 1.0
  });
  const lidarMesh = new THREE.Mesh(lidarGeom, lidarMat);
  lidarMesh.position.set(camPosX + 7.5, camPosY - 11.5, plateauFrontZ - 0.02);
  lidarMesh.rotation.y = Math.PI;
  ctx.cameraLayer.add(lidarMesh);
  ctx.registerMesh(lidarMesh, 'lidar-scanner', 'camera');

  // 6. Rear Acoustic Microphone Pinhole
  const micGeom = new THREE.CircleGeometry(0.65, 16);
  const micMat = new THREE.MeshBasicMaterial({ color: 0x080a10 });
  const micMesh = new THREE.Mesh(micGeom, micMat);
  micMesh.position.set(camPosX - 12.5, camPosY - 0.5, plateauFrontZ - 0.02);
  micMesh.rotation.y = Math.PI;
  ctx.cameraLayer.add(micMesh);

  // 7. 5x Tetraprism Periscope Cutaway (Internal Hardware Inspection)
  const tetraGeom = new THREE.BoxGeometry(11.5, 9.5, 4.2);
  const tetraMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transmission: 0.90,
    ior: 1.55,
    roughness: 0.05,
    metalness: 0.10,
    map: texTetraprismReal
  });
  const tetraprismMesh = new THREE.Mesh(tetraGeom, tetraMat);
  tetraprismMesh.position.set(camPosX + 7.5, camPosY - 0.5, 0.4);
  ctx.cameraLayer.add(tetraprismMesh);

  // =========================================================================
  // LAYER 6: GRADE 5 TITANIUM CHASSIS FRAME & FROSTED BACK GLASS
  // Z-Anchor: Center frame at z = 0, spanning from -tHalf to +tHalf
  // =========================================================================
  ctx.layerZOffsets.chassis = { home: 0, exploded: -96 };
  ctx.chassisLayer.position.z = ctx.layerZOffsets.chassis.home;

  // 1. Grade 5 Titanium Outer Unibody Rail (Ti-6Al-4V) - BRUSHED WHITE TITANIUM
  const frameShape = ctx.makeRoundedShape(width, height, cornerR);
  const frameHole = ctx.makeRoundedShape(width - 3.2, height - 3.2, cornerR - 1.2);
  frameShape.holes.push(frameHole);

  const frameGeom = new THREE.ExtrudeGeometry(frameShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 5,
    bevelSize: 0.35,
    bevelThickness: 0.35
  });
  frameGeom.center();

  // AUTHENTIC WHITE TITANIUM FINISH (Brushed satin aerospace titanium)
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xd6dbe4, // Silvery-white brushed titanium tone
    metalness: 0.88,
    roughness: 0.28
  });
  const frameMesh = new THREE.Mesh(frameGeom, titaniumMat);
  frameMesh.position.set(0, 0, 0); // Centered spanning -tHalf to +tHalf
  frameMesh.castShadow = true;
  ctx.chassisLayer.add(frameMesh);
  ctx.registerMesh(frameMesh, 'frame', 'frame');

  // 2. SIGNATURE HARDWARE: Capacitive Camera Control Sapphire Switch (Lower Right Rail)
  const camCtrlW = 1.2;
  const camCtrlH = 14.8;
  const camCtrlD = 3.2;
  const camCtrlGeom = new THREE.BoxGeometry(camCtrlW, camCtrlH, camCtrlD);
  const camCtrlMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: texCameraControlReal,
    metalness: 0.85,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03
  });
  const camCtrlMesh = new THREE.Mesh(camCtrlGeom, camCtrlMat);
  camCtrlMesh.position.set(wHalf - 0.2, -26.0, 0);
  ctx.chassisLayer.add(camCtrlMesh);
  ctx.registerMesh(camCtrlMesh, 'camera-control-flex', 'frame');

  // 3. Side Buttons (Grade 5 Titanium)
  const btnMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.90, roughness: 0.30 });

  // Power Button (Upper Right Rail)
  const pwrBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 15.5, 2.5), btnMat);
  pwrBtn.position.set(wHalf + 0.35, 28.0, 0);
  ctx.chassisLayer.add(pwrBtn);

  // Action Button (Upper Left Rail)
  const actionBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8.8, 2.5), btnMat);
  actionBtn.position.set(-wHalf - 0.35, 38.0, 0);
  ctx.chassisLayer.add(actionBtn);

  // Volume Up Button
  const volUpBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 10.5, 2.5), btnMat);
  volUpBtn.position.set(-wHalf - 0.35, 22.0, 0);
  ctx.chassisLayer.add(volUpBtn);

  // Volume Down Button
  const volDownBtn = new THREE.Mesh(new THREE.BoxGeometry(1.2, 10.5, 2.5), btnMat);
  volDownBtn.position.set(-wHalf - 0.35, 6.0, 0);
  ctx.chassisLayer.add(volDownBtn);

  // SIM Tray slot with ejection pinhole (Left Rail)
  const simTray = new THREE.Mesh(new THREE.BoxGeometry(1.0, 16.0, 2.4), btnMat);
  simTray.position.set(-wHalf + 0.2, -22.0, 0);
  ctx.chassisLayer.add(simTray);
  ctx.registerMesh(simTray, 'sim-tray', 'frame');

  // 4. FROSTED MATTE BACK GLASS PANEL WITH MIRROR SILVER APPLE LOGO
  // Sits at z = -tHalf facing directly rearwards (-Z)
  const backShape = ctx.makeRoundedShape(width - 0.4, height - 0.4, cornerR - 0.2);
  const backPlaneGeom = new THREE.ShapeGeometry(backShape);
  normalizePlanarUVs(backPlaneGeom);

  const backPlaneMat = new THREE.MeshStandardMaterial({
    map: texBackGlassReal,
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.12,
    side: THREE.DoubleSide,
    transparent: false
  });
  const backPlaneMesh = new THREE.Mesh(backPlaneGeom, backPlaneMat);
  backPlaneMesh.position.set(0, 0, -tHalf - 0.05);
  backPlaneMesh.rotation.y = Math.PI; // Face towards -Z (rear view)
  ctx.chassisLayer.add(backPlaneMesh);
  ctx.registerMesh(backPlaneMesh, 'back-glass', 'frame');

  // 5. Modular Independent USB-C Port Board & Acoustic Enclosure
  const usbcGeom = new THREE.BoxGeometry(11.0, 4.0, 3.2);
  const usbcMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texUsbcReal,
    metalness: 0.85,
    roughness: 0.28
  });
  const usbcAssembly = new THREE.Mesh(usbcGeom, usbcMat);
  usbcAssembly.position.set(0, -hHalf + 4.5, 0);
  ctx.chassisLayer.add(usbcAssembly);
  ctx.registerMesh(usbcAssembly, 'usbc-assembly', 'frame');

  // Taptic Engine Linear Resonant Actuator
  const tapticGeom = new THREE.BoxGeometry(19.0, 12.0, 3.4);
  const tapticMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.32 });
  const tapticEngine = new THREE.Mesh(tapticGeom, tapticMat);
  tapticEngine.position.set(13.5, -hHalf + 11.5, 0);
  ctx.chassisLayer.add(tapticEngine);
  ctx.registerMesh(tapticEngine, 'taptic-engine', 'frame');

  // Acoustic Loudspeaker Enclosure
  const spkGeom = new THREE.BoxGeometry(17.0, 14.0, 3.4);
  const spkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.60, roughness: 0.45 });
  const loudspeaker = new THREE.Mesh(spkGeom, spkMat);
  loudspeaker.position.set(-13.5, -hHalf + 11.5, 0);
  ctx.chassisLayer.add(loudspeaker);
  ctx.registerMesh(loudspeaker, 'loudspeaker', 'frame');

  // Top Stereo Earpiece Speaker
  const earpiece = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 3.2, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.40 })
  );
  earpiece.position.set(0, hHalf - 4.5, 0);
  ctx.chassisLayer.add(earpiece);
  ctx.registerMesh(earpiece, 'earpiece-speaker', 'frame');

  // 5G mmWave Antenna Module
  const antenna5G = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 18.0, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xce9723, roughness: 0.50, metalness: 0.45 })
  );
  antenna5G.position.set(wHalf - 0.4, -4.0, 0);
  ctx.chassisLayer.add(antenna5G);
  ctx.registerMesh(antenna5G, 'antenna-5g', 'frame');

  // Dual Fasteners: Bottom P2 Pentalobe Screws (x2)
  [-7.2, 7.2].forEach((sx, idx) => {
    const p2 = ctx.createScrewMesh(0.72, 1.25);
    p2.position.set(sx, -hHalf + 0.4, 0);
    p2.rotation.x = Math.PI / 2;
    ctx.chassisLayer.add(p2);
    if (idx === 0) {
      ctx.registerMesh(p2, 'p2-screws', 'frame');
    }
  });
}
