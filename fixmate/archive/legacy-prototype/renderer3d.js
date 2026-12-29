/**
 * FixMate 3D WebGL Renderer & Procedural Geometry Generator
 * Real-unit millimeter coordinate system (1 unit = 1 mm)
 * Reads transforms and kinematics exclusively from the pure kinematics engine.
 */

export class TeardownRenderer3D {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.meshes = {};
    this.selectedComponentId = null;
    this.hoveredComponentId = null;
    this.xRayMode = false;
    this.explodedMultiAxis = false;
    this.caliperLines = [];

    this.initScene();
    this.initLights();
    this.initControls();
    this.initRaycaster();
    this.initProceduralTextures();

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e1117);

    // Camera with 45 degree FOV, millimeter near/far planes
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(40, aspect, 0.5, 2000);
    this.camera.position.set(0, -60, 240); // Initial 3/4 perspective view

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    // Subtle workbench millimeter grid floor
    const grid = new THREE.GridHelper(400, 40, 0x242b35, 0x161a22);
    grid.position.y = -100;
    grid.rotation.x = 0;
    this.scene.add(grid);
  }

  initLights() {
    // Ambient fill
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambientLight);

    // Primary studio key light
    this.keyLight = new THREE.DirectionalLight(0xfff7ea, 1.4);
    this.keyLight.position.set(120, 150, 200);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 10;
    this.keyLight.shadow.camera.far = 600;
    this.keyLight.shadow.camera.left = -120;
    this.keyLight.shadow.camera.right = 120;
    this.keyLight.shadow.camera.top = 150;
    this.keyLight.shadow.camera.bottom = -150;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    // Cool rim light for metal edges & glass bevel highlights
    const rimLight = new THREE.DirectionalLight(0x76a5ff, 1.1);
    rimLight.position.set(-140, 80, -180);
    this.scene.add(rimLight);

    // Bottom soft bounce light
    const bounceLight = new THREE.DirectionalLight(0xffffff, 0.4);
    bounceLight.position.set(0, -150, 50);
    this.scene.add(bounceLight);
  }

  initControls() {
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 30; // mm macro inspection
    this.controls.maxDistance = 600;
    this.controls.target.set(0, 0, 0);
  }

  initRaycaster() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.renderer.domElement.addEventListener('pointermove', (e) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.checkHover();
    });

    this.renderer.domElement.addEventListener('click', (e) => {
      this.checkClick();
    });
  }

  initProceduralTextures() {
    // 1. Procedural OLED Screen Texture (Matches user reference: black bezel, Dynamic Island, gold/blue dual curved gradient)
    const oledCanvas = document.createElement('canvas');
    oledCanvas.width = 1024;
    oledCanvas.height = 2048;
    const ctx = oledCanvas.getContext('2d');

    // Deep OLED black background
    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, 1024, 2048);

    // Dual curved organic wallpaper gradients matching user reference
    const grad1 = ctx.createRadialGradient(420, 1020, 80, 500, 1020, 680);
    grad1.addColorStop(0, '#c7803e');
    grad1.addColorStop(0.35, '#85471d');
    grad1.addColorStop(0.7, '#24140a');
    grad1.addColorStop(1, '#06070a');
    ctx.fillStyle = grad1;
    ctx.beginPath();
    ctx.arc(380, 1050, 620, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.fill();

    const grad2 = ctx.createRadialGradient(720, 1100, 40, 700, 1100, 560);
    grad2.addColorStop(0, '#668fa6');
    grad2.addColorStop(0.4, '#244158');
    grad2.addColorStop(0.85, '#0d1822');
    grad2.addColorStop(1, '#06070a');
    ctx.fillStyle = grad2;
    ctx.beginPath();
    ctx.arc(760, 1050, 580, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();

    // Top Dynamic Island pill cutout indicator
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(420, 70, 184, 52, 26);
    ctx.fill();

    // Top camera lens glint inside Dynamic Island
    ctx.fillStyle = '#101726';
    ctx.beginPath();
    ctx.arc(460, 96, 12, 0, Math.PI * 2);
    ctx.fill();

    this.oledTexture = new THREE.CanvasTexture(oledCanvas);
    this.oledTexture.anisotropy = 8;

    // 2. Procedural Brushed Titanium Texture
    const tiCanvas = document.createElement('canvas');
    tiCanvas.width = 512;
    tiCanvas.height = 512;
    const tiCtx = tiCanvas.getContext('2d');
    tiCtx.fillStyle = '#2a2b2e';
    tiCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2000; i++) {
      tiCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
      tiCtx.fillRect(0, Math.random() * 512, 512, 1);
    }
    this.titaniumTexture = new THREE.CanvasTexture(tiCanvas);
    this.titaniumTexture.wrapS = THREE.RepeatWrapping;
    this.titaniumTexture.wrapT = THREE.RepeatWrapping;

    // 3. Procedural Logic Board PCB Circuit Texture
    const pcbCanvas = document.createElement('canvas');
    pcbCanvas.width = 512;
    pcbCanvas.height = 1024;
    const pcbCtx = pcbCanvas.getContext('2d');
    pcbCtx.fillStyle = '#181b1e'; // Matte stealth black PCB
    pcbCtx.fillRect(0, 0, 512, 1024);

    // Gold test points and micro-traces
    pcbCtx.strokeStyle = '#d4af37';
    pcbCtx.lineWidth = 1.5;
    for (let i = 0; i < 60; i++) {
      pcbCtx.beginPath();
      const x1 = Math.random() * 480 + 16;
      const y1 = Math.random() * 980 + 20;
      pcbCtx.moveTo(x1, y1);
      pcbCtx.lineTo(x1 + (Math.random() - 0.5) * 80, y1 + (Math.random() - 0.5) * 80);
      pcbCtx.stroke();

      pcbCtx.fillStyle = '#d4af37';
      pcbCtx.beginPath();
      pcbCtx.arc(x1, y1, 2.5, 0, Math.PI * 2);
      pcbCtx.fill();
    }
    this.pcbTexture = new THREE.CanvasTexture(pcbCanvas);

    // 4. Procedural Battery Label Texture
    const battCanvas = document.createElement('canvas');
    battCanvas.width = 512;
    battCanvas.height = 1024;
    const bCtx = battCanvas.getContext('2d');
    bCtx.fillStyle = '#22252a'; // Brushed steel battery casing
    bCtx.fillRect(0, 0, 512, 1024);
    bCtx.fillStyle = '#e0e0e0';
    bCtx.font = 'bold 26px sans-serif';
    bCtx.fillText('FixMate Certified Cell', 40, 120);
    bCtx.font = '20px sans-serif';
    bCtx.fillStyle = '#aaaaaa';
    bCtx.fillText('Li-ion Polymer Battery 3.89V', 40, 160);
    bCtx.fillText('Nominal: 3582 mAh / 13.94 Wh', 40, 195);
    bCtx.fillText('Model: A3297 | Secondary Li-ion', 40, 230);
    bCtx.fillText('WARNING: Do not puncture, crush,', 40, 300);
    bCtx.fillText('or expose to fire. Recycle properly.', 40, 330);
    bCtx.strokeStyle = '#666666';
    bCtx.strokeRect(30, 80, 452, 320);

    this.batteryTexture = new THREE.CanvasTexture(battCanvas);
  }

  /**
   * Builds the entire smartphone 3D assembly from real component dimensions
   */
  buildDeviceModel(device) {
    // Clear any existing components
    Object.values(this.meshes).forEach(mesh => {
      this.scene.remove(mesh);
    });
    this.meshes = {};

    device.components.forEach(comp => {
      const mesh = this.createComponentMesh(comp, device);
      if (mesh) {
        mesh.userData = {
          componentId: comp.id,
          name: comp.name,
          category: comp.category,
          dimensions: comp.dimensions,
          assembledPos: { ...comp.assembledPos },
          explodedPos: { ...comp.explodedPos }
        };
        this.meshes[comp.id] = mesh;
        this.scene.add(mesh);
      }
    });
  }

  /**
   * Procedurally generates geometrically accurate meshes for every part
   */
  createComponentMesh(comp, device) {
    const { w, h, d } = comp.dimensions;
    let geometry;
    let material;

    switch (comp.id) {
      case 'frame': {
        // Rounded outer perimeter titanium frame
        const frameShape = this.createRoundedRectShape(w, h, 8.5);
        const holeShape = this.createRoundedRectShape(w - 3.2, h - 3.2, 7.0);
        frameShape.holes.push(holeShape);

        const extrudeSettings = {
          depth: d,
          bevelEnabled: true,
          bevelSegments: 4,
          steps: 1,
          bevelSize: 0.6,
          bevelThickness: 0.6
        };
        geometry = new THREE.ExtrudeGeometry(frameShape, extrudeSettings);
        geometry.center();

        material = new THREE.MeshStandardMaterial({
          color: 0x1d1e21,
          metalness: 0.88,
          roughness: 0.32,
          map: this.titaniumTexture
        });
        break;
      }

      case 'front-glass': {
        const shape = this.createRoundedRectShape(w, h, 8.0);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3 });
        geometry.center();
        material = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transmission: 0.88,
          opacity: 0.95,
          transparent: true,
          roughness: 0.05,
          ior: 1.52,
          reflectivity: 0.7
        });
        break;
      }

      case 'touch-digitizer': {
        const shape = this.createRoundedRectShape(w, h, 7.5);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
        geometry.center();
        material = new THREE.MeshStandardMaterial({
          color: 0x152238,
          metalness: 0.6,
          roughness: 0.2,
          transparent: true,
          opacity: 0.75,
          wireframe: false
        });
        break;
      }

      case 'oled-panel': {
        const shape = this.createRoundedRectShape(w, h, 7.2);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
        geometry.center();

        // OLED panel face with wallpaper texture
        material = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.oledTexture,
          roughness: 0.15,
          metalness: 0.1
        });
        break;
      }

      case 'display-backing-plate': {
        const shape = this.createRoundedRectShape(w, h, 6.8);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
        geometry.center();
        material = new THREE.MeshStandardMaterial({
          color: 0xb87333, // Copper & graphite shield
          metalness: 0.9,
          roughness: 0.35
        });
        break;
      }

      case 'back-glass': {
        const shape = this.createRoundedRectShape(w, h, 8.0);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4 });
        geometry.center();
        material = new THREE.MeshPhysicalMaterial({
          color: 0x1f2124,
          roughness: 0.55, // Frosted matte finish
          metalness: 0.2,
          transmission: 0.2,
          transparent: true
        });

        // Add the camera plateau bevel as child
        const bumpGeom = new THREE.CylinderGeometry(19, 19, 1.8, 32);
        const bumpMat = new THREE.MeshStandardMaterial({ color: 0x191a1c, roughness: 0.4, metalness: 0.5 });
        const bumpMesh = new THREE.Mesh(bumpGeom, bumpMat);
        bumpMesh.rotation.x = Math.PI / 2;
        bumpMesh.position.set(-15.5, 52.5, -d / 2 - 0.9);
        const group = new THREE.Group();
        const baseMesh = new THREE.Mesh(geometry, material);
        group.add(baseMesh);
        group.add(bumpMesh);
        return group;
      }

      case 'wireless-coil': {
        geometry = new THREE.RingGeometry(19, 27, 48);
        material = new THREE.MeshStandardMaterial({
          color: 0xb86524, // Pure copper Litz induction coil
          metalness: 0.85,
          roughness: 0.3,
          side: THREE.DoubleSide
        });
        break;
      }

      case 'rear-graphite': {
        const shape = this.createRoundedRectShape(w, h, 5);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
        geometry.center();
        material = new THREE.MeshStandardMaterial({
          color: 0x111315, // Dark graphite
          metalness: 0.4,
          roughness: 0.8
        });
        break;
      }

      case 'battery': {
        const shape = this.createRoundedRectShape(w, h, 4.5);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4 });
        geometry.center();
        material = new THREE.MeshStandardMaterial({
          color: 0x3a3f47,
          metalness: 0.8,
          roughness: 0.28,
          map: this.batteryTexture
        });
        break;
      }

      case 'motherboard': {
        // L-shaped double stacked logic board
        const shape = new THREE.Shape();
        shape.moveTo(-w / 2, -h / 2);
        shape.lineTo(w / 2, -h / 2);
        shape.lineTo(w / 2, h / 2);
        shape.lineTo(-w / 2 + 8, h / 2);
        shape.lineTo(-w / 2 + 8, 10);
        shape.lineTo(-w / 2, 10);
        shape.closePath();

        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
        geometry.center();
        material = new THREE.MeshStandardMaterial({
          color: 0x16181b,
          map: this.pcbTexture,
          metalness: 0.5,
          roughness: 0.4
        });
        break;
      }

      case 'soc-a18-pro': {
        geometry = new THREE.BoxGeometry(w, h, d);
        material = new THREE.MeshStandardMaterial({
          color: 0x0f1114, // Mirror silicon die with silver markings
          metalness: 0.95,
          roughness: 0.1
        });
        break;
      }

      case 'ram-package': {
        geometry = new THREE.BoxGeometry(w, h, d);
        material = new THREE.MeshStandardMaterial({
          color: 0x1c1e22,
          metalness: 0.6,
          roughness: 0.3
        });
        break;
      }

      case 'nand-storage': {
        geometry = new THREE.BoxGeometry(w, h, d);
        material = new THREE.MeshStandardMaterial({
          color: 0x141518,
          metalness: 0.5,
          roughness: 0.4
        });
        break;
      }

      case 'rf-shields': {
        geometry = new THREE.BoxGeometry(w, h, d);
        material = new THREE.MeshStandardMaterial({
          color: 0xd0d5dd, // Stainless steel shield cans
          metalness: 0.92,
          roughness: 0.25
        });
        break;
      }

      case 'camera-module': {
        // High-precision Triple-camera unified housing
        const camGroup = new THREE.Group();

        // Magnesium bracket housing
        const housingGeom = new THREE.BoxGeometry(w, h, d - 1.5);
        const housingMat = new THREE.MeshStandardMaterial({ color: 0x222428, metalness: 0.8, roughness: 0.4 });
        const housing = new THREE.Mesh(housingGeom, housingMat);
        camGroup.add(housing);

        // Three distinct camera lens barrels
        const lenses = [
          { x: -7.5, y: 7.5, r: 6.8, name: '48MP Fusion Main' },
          { x: 7.5, y: 3.5, r: 6.0, name: '48MP Ultra Wide' },
          { x: -7.5, y: -7.5, r: 6.2, name: '12MP 5x Tetraprism' }
        ];

        lenses.forEach(l => {
          const barrelGeom = new THREE.CylinderGeometry(l.r, l.r, 2.5, 32);
          const barrelMat = new THREE.MeshStandardMaterial({ color: 0x111214, metalness: 0.9, roughness: 0.2 });
          const barrel = new THREE.Mesh(barrelGeom, barrelMat);
          barrel.rotation.x = Math.PI / 2;
          barrel.position.set(l.x, l.y, -d / 2 - 0.5);
          camGroup.add(barrel);

          // Sapphire optical element inside
          const lensElemGeom = new THREE.SphereGeometry(l.r - 0.8, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
          const lensElemMat = new THREE.MeshPhysicalMaterial({
            color: 0x0f2b38,
            roughness: 0.05,
            metalness: 0.1,
            transmission: 0.8,
            transparent: true
          });
          const lensElem = new THREE.Mesh(lensElemGeom, lensElemMat);
          lensElem.rotation.x = -Math.PI / 2;
          lensElem.position.set(l.x, l.y, -d / 2 - 1.2);
          camGroup.add(lensElem);
        });

        // LiDAR sensor & True Tone Flash
        const lidarGeom = new THREE.CylinderGeometry(2.2, 2.2, 1.2, 24);
        const lidarMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1, metalness: 0.9 });
        const lidar = new THREE.Mesh(lidarGeom, lidarMat);
        lidar.rotation.x = Math.PI / 2;
        lidar.position.set(7.5, -8.0, -d / 2 - 0.2);
        camGroup.add(lidar);

        const flashGeom = new THREE.CylinderGeometry(2.4, 2.4, 1.2, 24);
        const flashMat = new THREE.MeshStandardMaterial({ color: 0xfff0c2, roughness: 0.3, emissive: 0x443311 });
        const flash = new THREE.Mesh(flashGeom, flashMat);
        flash.rotation.x = Math.PI / 2;
        flash.position.set(7.5, 11.5, -d / 2 - 0.2);
        camGroup.add(flash);

        return camGroup;
      }

      case 'p2-screws': {
        const screwGroup = new THREE.Group();
        const screwPositions = [-8.2, 8.2]; // Flanking USB-C port
        screwPositions.forEach(xPos => {
          const shankGeom = new THREE.CylinderGeometry(0.5, 0.5, 3.5, 16);
          const headGeom = new THREE.CylinderGeometry(0.9, 0.6, 0.6, 16);
          const mat = new THREE.MeshStandardMaterial({ color: 0x666b75, metalness: 0.95, roughness: 0.2 });

          const shank = new THREE.Mesh(shankGeom, mat);
          const head = new THREE.Mesh(headGeom, mat);
          head.position.y = 1.8;

          const singleScrew = new THREE.Group();
          singleScrew.add(shank);
          singleScrew.add(head);
          singleScrew.position.x = xPos;
          singleScrew.rotation.x = Math.PI / 2;
          screwGroup.add(singleScrew);
        });
        return screwGroup;
      }

      case 'taptic-engine': {
        geometry = new THREE.BoxGeometry(w, h, d);
        material = new THREE.MeshStandardMaterial({
          color: 0x4a4d52,
          metalness: 0.85,
          roughness: 0.3
        });
        break;
      }

      case 'loudspeaker': {
        const shape = this.createRoundedRectShape(w, h, 3.0);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
        geometry.center();
        material = new THREE.MeshStandardMaterial({
          color: 0x1f2329,
          metalness: 0.4,
          roughness: 0.6
        });
        break;
      }

      case 'usb-c-assembly': {
        const usbGroup = new THREE.Group();
        // Outer titanium bracket
        const bodyGeom = new THREE.BoxGeometry(w, h, d);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x5a5e66, metalness: 0.9, roughness: 0.25 });
        const body = new THREE.Mesh(bodyGeom, bodyMat);
        usbGroup.add(body);

        // Center oval socket cutout
        const tongueGeom = new THREE.BoxGeometry(8.2, 1.2, 6.0);
        const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.3 }); // Gold contacts
        const tongue = new THREE.Mesh(tongueGeom, tongueMat);
        tongue.position.z = -1.0;
        usbGroup.add(tongue);
        return usbGroup;
      }

      default: {
        // Generic rectangular component with rounded bevel
        geometry = new THREE.BoxGeometry(w, h, d);
        material = new THREE.MeshStandardMaterial({
          color: 0x47515c,
          metalness: 0.6,
          roughness: 0.4
        });
        break;
      }
    }

    return new THREE.Mesh(geometry, material);
  }

  createRoundedRectShape(width, height, radius) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
  }

  /**
   * Applies the pure kinematic teardown state to the 3D scene
   * Strictly reads from the pure function output. Zero hand animations.
   */
  renderState(teardownState) {
    const { components, progress } = teardownState;

    Object.entries(components).forEach(([id, compState]) => {
      const mesh = this.meshes[id];
      if (!mesh) return;

      // Pure kinematic translation
      mesh.position.set(compState.position.x, compState.position.y, compState.position.z);

      // Pure kinematic rotation
      mesh.rotation.set(compState.rotation.x, compState.rotation.y, compState.rotation.z);

      // Visibility & highlight styling
      const isSelected = this.selectedComponentId === id;
      const isHovered = this.hoveredComponentId === id;

      this.applyMeshStyle(mesh, isSelected, isHovered, this.xRayMode);
    });

    // Update 3D caliper measurement callouts for selected part
    this.updateCaliperMeasurement(this.selectedComponentId);
  }

  applyMeshStyle(mesh, isSelected, isHovered, xRay) {
    mesh.traverse(child => {
      if (child.isMesh && child.material) {
        if (isSelected) {
          child.material.emissive = new THREE.Color(0x3b82f6);
          child.material.emissiveIntensity = 0.55;
        } else if (isHovered) {
          child.material.emissive = new THREE.Color(0x60a5fa);
          child.material.emissiveIntensity = 0.25;
        } else {
          child.material.emissive = new THREE.Color(0x000000);
          child.material.emissiveIntensity = 0.0;
        }

        if (xRay) {
          child.material.transparent = true;
          child.material.opacity = isSelected ? 0.95 : 0.22;
          child.material.wireframe = !isSelected && Math.random() > 0.6;
        } else {
          if (child.userData.originalOpacity !== undefined) {
            child.material.opacity = child.userData.originalOpacity;
          }
          child.material.wireframe = false;
        }
      }
    });
  }

  updateCaliperMeasurement(componentId) {
    // Clear previous caliper lines
    this.caliperLines.forEach(line => this.scene.remove(line));
    this.caliperLines = [];

    if (!componentId || !this.meshes[componentId]) return;
    const mesh = this.meshes[componentId];
    const bbox = new THREE.Box3().setFromObject(mesh);
    const size = new THREE.Vector3();
    bbox.getSize(size);

    // Create 3D bounding box wireframe highlight around selected component
    const boxHelper = new THREE.Box3Helper(bbox, 0x3b82f6);
    this.scene.add(boxHelper);
    this.caliperLines.push(boxHelper);
  }

  checkHover() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshList = Object.values(this.meshes);
    const intersects = this.raycaster.intersectObjects(meshList, true);

    if (intersects.length > 0) {
      let topMesh = intersects[0].object;
      while (topMesh.parent && topMesh.parent !== this.scene) {
        if (topMesh.userData && topMesh.userData.componentId) break;
        topMesh = topMesh.parent;
      }
      const compId = topMesh.userData ? topMesh.userData.componentId : null;
      if (this.hoveredComponentId !== compId) {
        this.hoveredComponentId = compId;
        this.container.style.cursor = compId ? 'pointer' : 'default';
        if (window.onComponentHover) window.onComponentHover(compId);
      }
    } else {
      if (this.hoveredComponentId !== null) {
        this.hoveredComponentId = null;
        this.container.style.cursor = 'default';
        if (window.onComponentHover) window.onComponentHover(null);
      }
    }
  }

  checkClick() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshList = Object.values(this.meshes);
    const intersects = this.raycaster.intersectObjects(meshList, true);

    if (intersects.length > 0) {
      let topMesh = intersects[0].object;
      while (topMesh.parent && topMesh.parent !== this.scene) {
        if (topMesh.userData && topMesh.userData.componentId) break;
        topMesh = topMesh.parent;
      }
      const compId = topMesh.userData ? topMesh.userData.componentId : null;
      this.selectedComponentId = compId;
      if (window.onComponentSelect) window.onComponentSelect(compId);
    } else {
      this.selectedComponentId = null;
      if (window.onComponentSelect) window.onComponentSelect(null);
    }
  }

  focusOnComponent(componentId) {
    const mesh = this.meshes[componentId];
    if (!mesh) return;
    const targetPos = new THREE.Vector3();
    mesh.getWorldPosition(targetPos);

    this.controls.target.copy(targetPos);
    this.camera.position.set(targetPos.x, targetPos.y - 40, targetPos.z + 120);
    this.controls.update();
  }

  resetCamera() {
    this.camera.position.set(0, -60, 240);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  onWindowResize() {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

