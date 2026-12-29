import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { DeviceProfile, FixMateFrame } from '@fixmate/model';
import { createComponentMesh, updateMeshFromEvaluated } from './phoneMeshes';
import { ProceduralHardwareAssembly, createContactShadowTexture } from './proceduralHardwareModel';
import { studioColors } from '../design-system';
import { readStudioThemeColor } from '../design-system/theme';

  export type CameraPresetType = 'hero' | 'front' | 'rear' | 'side' | 'top' | 'bottom' | 'internal' | 'exploded' | 'component';

export interface CameraPreset {
  name: CameraPresetType;
  position: THREE.Vector3;
  target: THREE.Vector3;
}

export class FixMateStudioScene {
  container: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  
  // Studio Lights
  ambientLight: THREE.AmbientLight;
  keyLight: THREE.DirectionalLight;
  fillLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  rimLight2: THREE.DirectionalLight;
  bounceLight: THREE.DirectionalLight;
  contactShadowPlane: THREE.Mesh;
  contactAOMesh: THREE.Mesh;
  workbenchGrid: THREE.GridHelper | null = null;

  // Dedicated Procedural 6-Layer Hardware Assembly (Display, Midplate, Logic Board, Battery, Camera, Chassis)
  proceduralHardwareAssembly: ProceduralHardwareAssembly | null = null;
  loadedGLTFGroup: THREE.Group | null = null;

  // Component meshes map: id -> { group, mainMesh, outlineLines }
  componentMeshes: Record<string, { group: THREE.Group; mainMesh: THREE.Mesh; outlineLines?: THREE.LineSegments }> = {};

  // Maps procedural mesh ids back to the profile components used by the UI.
  profileComponentIds: Set<string> = new Set();
  layerFocusId: Record<string, string> = {};

  // Raycaster & interaction
  raycaster: THREE.Raycaster;
  mouse: THREE.Vector2;
  interactiveMeshes: THREE.Mesh[] = [];
  onComponentClick?: (componentId: string) => void;
  onComponentHover?: (componentId: string | null) => void;
  onTurntableChange?: (active: boolean) => void;

  // Default camera distance calibrated to device scale
  defaultRadius: number = 280;
  targetRadius: number = 280;
  cameraDistanceScale: number = 1;
  cameraTargetOffsetFactor: number = 0;
  // False while the studio owns framing; true once the user zooms manually.
  userZoomed: boolean = false;

  // Presets calibrated so device occupies ~2/3 of view
  presets: Record<CameraPresetType, CameraPreset> = {
    hero: {
      name: 'hero',
      position: new THREE.Vector3(145, 60, 230),
      target: new THREE.Vector3(0, 0, 0)
    },
    front: {
      name: 'front',
      position: new THREE.Vector3(0, 0, 260),
      target: new THREE.Vector3(0, 0, 0)
    },
    rear: {
      name: 'rear',
      position: new THREE.Vector3(0, 0, -260),
      target: new THREE.Vector3(0, 0, 0)
    },
    side: {
      name: 'side',
      position: new THREE.Vector3(260, 0, 0),
      target: new THREE.Vector3(0, 0, 0)
    },
    top: {
      name: 'top',
      position: new THREE.Vector3(0, 260, 34),
      target: new THREE.Vector3(0, 0, 0)
    },
    bottom: {
      name: 'bottom',
      position: new THREE.Vector3(0, -260, 34),
      target: new THREE.Vector3(0, 0, 0)
    },
    internal: {
      name: 'internal',
      position: new THREE.Vector3(60, 30, 160),
      target: new THREE.Vector3(0, 0, 0)
    },
    exploded: {
      name: 'exploded',
      position: new THREE.Vector3(200, 120, 240),
      target: new THREE.Vector3(0, 0, 0)
    },
    component: {
      name: 'component',
      position: new THREE.Vector3(0, 20, 140),
      target: new THREE.Vector3(0, 0, 0)
    }
  };

  targetCameraPos: THREE.Vector3;
  targetCameraLook: THREE.Vector3;
  orbitCenter: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  targetOrbitCenter: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  isOrbiting: boolean = false;
  orbitStart: { x: number; y: number } = { x: 0, y: 0 };
  spherical: { radius: number; theta: number; phi: number } = { radius: 280, theta: 0.65, phi: 1.25 };

  // Landing-hero pointer presentation: the twin turns under the cursor.
  isPointerTurnActive: boolean = false;
  pointerTurnX: number = 0;
  pointerTurnY: number = 0;
  pointerBaseTheta: number = 0.65;
  pointerBasePhi: number = 1.25;
  pointerTurnAmount: number = 0.42;

  // 360° Turntable and Part Video Mode State
  isTurntableActive: boolean = false;
  turntableSpeed: number = 1.0;
  turntableDirection: number = 1; // 1 = Clockwise, -1 = Counter-Clockwise
  isTourPlaying: boolean = false;
  isPartInspectionActive: boolean = false;
  selectedComponentId: string | null = null;
  focusComponentId: string | null = null;

  // Adaptive Quality Metrics
  currentQualityLevel: 'ultra' | 'high' | 'medium' | 'low' = 'high';
  frameCount: number = 0;
  lastFpsCheck: number = performance.now();
  currentFps: number = 60;

  constructor(container: HTMLElement) {
    this.container = container;
    this.targetCameraPos = this.presets.hero.position.clone();
    this.targetCameraLook = this.presets.hero.target.clone();

    this.scene = new THREE.Scene();
    
    // Clean Product Studio Background, matched to the active UI theme
    const studioBgValue = readStudioThemeColor('bg', studioColors.bg);
    const studioBg = new THREE.Color(studioBgValue);
    this.scene.background = studioBg;
    this.scene.fog = null;

    const aspect = container.clientWidth / container.clientHeight;
    // FOV 38deg ensures device occupies ~2/3 of viewing area
    this.camera = new THREE.PerspectiveCamera(38, aspect, 1.0, 3500);
    this.camera.position.copy(this.presets.hero.position);
    this.camera.lookAt(this.presets.hero.target);

    // High performance WebGL2 renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    this.renderer.setClearColor(studioBgValue, 1);
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06; // Clean studio exposure with readable chamfers

    this.renderer.domElement.style.position = 'absolute';
    this.renderer.domElement.style.top = '0';
    this.renderer.domElement.style.left = '0';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';

    // Clear any prior canvas to prevent duplicate canvas stacking in React StrictMode
    while (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild);
    }
    this.container.appendChild(this.renderer.domElement);

    // Studio Environment Map: guarantees metallic chamfers, titanium, aluminum, & glass reflect bright studio lights
    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      pmremGenerator.compileEquirectangularShader();
      const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environment = envTexture;
    } catch (e) {
      console.warn('RoomEnvironment setup fallback:', e);
    }

    // Soft large-area studio lighting
    // 1. Soft Ambient Illumination
    this.ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    this.scene.add(this.ambientLight);

    // 2. Gentle overhead key light with soft shadow
    this.keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    this.keyLight.position.set(130, 210, 190);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 10;
    this.keyLight.shadow.camera.far = 1200;
    this.keyLight.shadow.camera.left = -250;
    this.keyLight.shadow.camera.right = 250;
    this.keyLight.shadow.camera.top = 270;
    this.keyLight.shadow.camera.bottom = -270;
    this.keyLight.shadow.bias = -0.0003;
    this.scene.add(this.keyLight);

    // 3. Subtle front fill light
    this.fillLight = new THREE.DirectionalLight(0xf4f6f9, 1.1);
    this.fillLight.position.set(-140, 90, 170);
    this.scene.add(this.fillLight);

    // 4. Natural studio rim lighting for edge chamfers & clean silhouettes
    this.rimLight = new THREE.DirectionalLight(0xf8fafc, 0.95);
    this.rimLight.position.set(-160, 110, -160);
    this.scene.add(this.rimLight);

    // 5. Soft silver backlight
    this.rimLight2 = new THREE.DirectionalLight(0xe8ebf0, 0.8);
    this.rimLight2.position.set(160, -70, -160);
    this.scene.add(this.rimLight2);

    // Rear studio fill light
    const rearFillLight = new THREE.DirectionalLight(0xf2f4f7, 0.9);
    rearFillLight.position.set(140, 120, -190);
    this.scene.add(rearFillLight);

    // 6. Natural warm floor bounce light
    this.bounceLight = new THREE.DirectionalLight(0xeeefec, 0.6);
    this.bounceLight.position.set(0, -150, 50);
    this.scene.add(this.bounceLight);

    // Invisible seamless floor with soft contact shadow
    const shadowGeo = new THREE.PlaneGeometry(800, 800);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.16, color: 0x202321 });
    this.contactShadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    this.contactShadowPlane.position.y = -98;
    this.contactShadowPlane.rotation.x = -Math.PI / 2;
    this.contactShadowPlane.receiveShadow = true;
    this.scene.add(this.contactShadowPlane);

    // Realistic Soft Ambient Occlusion Contact Floor Shadow
    const aoTex = createContactShadowTexture();
    const aoMat = new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    });
    this.contactAOMesh = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), aoMat);
    this.contactAOMesh.position.y = -97.9;
    this.contactAOMesh.rotation.x = -Math.PI / 2;
    this.scene.add(this.contactAOMesh);

    // Raycaster
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.bindEvents();
  }

  loadProfile(profile: DeviceProfile) {
    // 0. Remove and dispose previous loaded GLTF model if present
    if (this.loadedGLTFGroup) {
      this.scene.remove(this.loadedGLTFGroup);
      this.loadedGLTFGroup = null;
    }

    // 1. Remove and dispose previous procedural hardware assembly
    if (this.proceduralHardwareAssembly) {
      this.scene.remove(this.proceduralHardwareAssembly.group);
      this.proceduralHardwareAssembly.dispose();
      this.proceduralHardwareAssembly = null;
    }

    for (const key of Object.keys(this.componentMeshes)) {
      this.scene.remove(this.componentMeshes[key].group);
    }
    this.componentMeshes = {};
    this.interactiveMeshes = [];

    // Resolve a clicked procedural layer to the profile component that owns
    // it, so a mesh click opens the same repair record as a label click.
    this.profileComponentIds = new Set(profile.components.map((comp) => comp.id));
    this.layerFocusId = {};
    for (const comp of profile.components) {
      const haystack = `${comp.name} ${comp.label}`.toLowerCase();
      if (comp.subsystem === 'display' && !this.layerFocusId.display) {
        this.layerFocusId.display = comp.id;
      } else if (comp.subsystem === 'battery' && !this.layerFocusId.battery) {
        this.layerFocusId.battery = comp.id;
      } else if (comp.subsystem === 'camera' && !this.layerFocusId.camera) {
        this.layerFocusId.camera = comp.id;
      } else if (comp.subsystem === 'motherboard' && !this.layerFocusId.motherboard) {
        // A discrete board part, not a thermal or sensor mesh that shares the subsystem.
        if (/board|mainboard|logic/.test(haystack)) this.layerFocusId.motherboard = comp.id;
      } else if (comp.subsystem === 'frame' && !this.layerFocusId.chassis) {
        if (/frame|chassis|back|housing|enclosure/.test(haystack)) this.layerFocusId.chassis = comp.id;
      }
    }

    // Calibrate camera distance and floor plane to fit device scale
    const maxDim = Math.max(
      profile.nominalDimensions.width,
      profile.nominalDimensions.height,
      profile.nominalDimensions.thickness
    );
    const baseRadius = Math.max(130, Math.min(850, maxDim * 1.85));
    this.defaultRadius = baseRadius;
    this.targetRadius = baseRadius * this.cameraDistanceScale;
    this.spherical.radius = this.targetRadius;

    // Dynamically adjust floor shadow plane to bottom of device
    const halfH = profile.nominalDimensions.height / 2;
    const floorY = Math.min(-98, -halfH - 25);
    this.contactShadowPlane.position.y = floorY;
    this.contactAOMesh.position.y = floorY + 0.1;
    this.contactAOMesh.scale.set(
      (profile.nominalDimensions.width * 1.8) / 300,
      (profile.nominalDimensions.height * 1.5) / 300,
      1
    );
    if (this.workbenchGrid) {
      this.workbenchGrid.position.y = floorY - 0.1;
    }

    // Update Presets proportionally
    this.presets.hero.position.set(baseRadius * 0.52, baseRadius * 0.22, baseRadius * 0.82);
    this.presets.front.position.set(0, 0, baseRadius * 0.93);
    this.presets.rear.position.set(0, 0, -baseRadius * 0.93);
    this.presets.side.position.set(baseRadius * 0.93, 0, 0);
    // Top and bottom keep a small +Z tilt so the orbit up-vector is never
    // collinear with the view direction (which would flip the camera).
    this.presets.top.position.set(0, baseRadius * 0.93, baseRadius * 0.12);
    this.presets.bottom.position.set(0, -baseRadius * 0.93, baseRadius * 0.12);
    this.presets.internal.position.set(baseRadius * 0.25, baseRadius * 0.15, baseRadius * 0.65);
    this.presets.exploded.position.set(baseRadius * 0.72, baseRadius * 0.45, baseRadius * 0.85);
    this.presets.component.position.set(0, baseRadius * 0.1, baseRadius * 0.55);

    // 2. GUARANTEED VISIBLE 3D HARDWARE MODEL:
    // Build and position the procedural multi-layer 3D mesh (Display Assembly, MagSafe Coil/Midplate,
    // Logic Board PCB, Battery Pack, Camera Array, and Chassis Frame).
    this.proceduralHardwareAssembly = new ProceduralHardwareAssembly(profile);
    this.scene.add(this.proceduralHardwareAssembly.group);
    for (const mesh of this.proceduralHardwareAssembly.interactiveMeshes) {
      this.interactiveMeshes.push(mesh);
    }

    // 3. Build detailed auxiliary component meshes (omitting duplicate base layers to prevent z-fighting)
    const DUPLICATE_LAYER_IDS = new Set([
      'frame', 'front-glass', 'back-glass', 'battery', 'motherboard',
      'camera-module', 'wireless-coil', 'p2-screws', 'display-bracket',
      'battery-connector', 'touch-digitizer', 'oled-panel', 'display-backing-plate',
      ...this.proceduralHardwareAssembly.handledComponentIds
    ]);

    for (const comp of profile.components) {
      if (DUPLICATE_LAYER_IDS.has(comp.id)) {
        continue;
      }
      // Approximate catalogue profiles describe the procedural layer itself.
      // A second mesh for that layer would z-fight with the builder geometry.
      if (comp.provenance.estimateRecord?.method === 'procedural-layer') {
        continue;
      }
      const meshObj = createComponentMesh(comp);
      meshObj.group.position.set(comp.homeTransform.position.x, comp.homeTransform.position.y, comp.homeTransform.position.z);
      meshObj.group.rotation.set(comp.homeTransform.rotation.x, comp.homeTransform.rotation.y, comp.homeTransform.rotation.z);
      meshObj.group.visible = true;
      this.componentMeshes[comp.id] = meshObj;
      meshObj.mainMesh.userData = { componentId: comp.id };
      this.interactiveMeshes.push(meshObj.mainMesh);
      this.scene.add(meshObj.group);
    }

    // Default to the scaled hero camera orientation immediately
    const targetY = this.defaultRadius * this.cameraTargetOffsetFactor;
    const heroDirection = this.presets.hero.position.clone().normalize();
    const heroRadius = this.defaultRadius * this.cameraDistanceScale;
    this.targetRadius = heroRadius;
    this.spherical.radius = heroRadius;
    this.spherical.phi = Math.acos(Math.max(-1, Math.min(1, heroDirection.y)));
    this.spherical.theta = Math.atan2(heroDirection.x, heroDirection.z);
    this.targetCameraPos.copy(heroDirection).multiplyScalar(heroRadius);
    this.camera.position.copy(this.targetCameraPos);
    this.targetCameraLook.set(0, targetY, 0);
    this.camera.lookAt(0, targetY, 0);
    this.targetOrbitCenter.set(0, targetY, 0);
    this.orbitCenter.set(0, targetY, 0);
  }

  async loadGLTFAsset(url: string, assetType: string = 'exterior_3d'): Promise<THREE.Group> {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        url,
        (gltf) => {
          if (this.loadedGLTFGroup) {
            this.scene.remove(this.loadedGLTFGroup);
            this.loadedGLTFGroup = null;
          }

          const model = gltf.scene;
          this.loadedGLTFGroup = model;

          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z);

          if (maxDim < 1.0) {
            model.scale.set(1000, 1000, 1000);
          } else if (maxDim > 1000) {
            const scale = 200 / maxDim;
            model.scale.set(scale, scale, scale);
          }

          model.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              
              if (mesh.material) {
                const mat = mesh.material as THREE.MeshStandardMaterial;
                if (mat.roughness !== undefined) {
                  mat.roughness = Math.max(0.45, mat.roughness);
                }
              }

              mesh.userData = {
                ...mesh.userData,
                componentId: mesh.name || 'exterior-shell',
                subsystem: 'frame',
                isExternalModel: true
              };
              this.interactiveMeshes.push(mesh);
            }
          });

          this.scene.add(model);
          resolve(model);
        },
        undefined,
        (err) => {
          console.warn(`[3D Asset Registry] Note: GLTF from ${url} not loaded; active procedural physical hardware model maintained.`, err);
          reject(err);
        }
      );
    });
  }

  updateFromFrame(
    frame: FixMateFrame,
    activeAccentColor: string = '#2563eb',
    diagnosticStatuses?: Record<string, string>,
    isolatedComponentId?: string | null,
    presentationMode: boolean = false,
    presentationDirection: number = -1,
    presentationScale: number = 0.5,
    presentationSpread: number = 1,
    presentationOffsetX: number = 0
  ) {
    const hasTargetComponent = isolatedComponentId ? frame.componentList.some(c => c.id === isolatedComponentId) : false;
    const effectiveIsolatedId = hasTargetComponent && !this.isTourPlaying ? isolatedComponentId : null;

    // 1. Physically explode the 6 hardware layers along Z in direct sync with the Universal Teardown Kinematic Scrubber
    if (this.proceduralHardwareAssembly) {
      this.proceduralHardwareAssembly.setPresentationMode(presentationMode);
      this.proceduralHardwareAssembly.setPresentationDirection(presentationDirection);
      this.proceduralHardwareAssembly.group.scale.setScalar(presentationMode ? presentationScale : 1);
      this.proceduralHardwareAssembly.group.position.x = presentationMode
        ? frame.progress01 * presentationOffsetX
        : 0;
      // A slow turn adds depth to the landing teardown without taking the
      // object away from the camera. Other views keep their authored pose.
      this.proceduralHardwareAssembly.group.rotation.y = presentationMode ? frame.progress01 * 0.22 : 0;
      this.proceduralHardwareAssembly.updateProgress(
        frame.progress01,
        frame,
        activeAccentColor,
        diagnosticStatuses,
        effectiveIsolatedId,
        presentationSpread
      );
    }

    // Pull the camera back as the stack opens so the layers that travel
    // toward the lens stay in frame. Manual zoom always wins.
    if (!this.isTourPlaying && !this.userZoomed) {
      const zoomEase = frame.progress01 * frame.progress01 * (3 - 2 * frame.progress01);
      const desiredRadius = this.defaultRadius * this.cameraDistanceScale * (1 + 0.85 * zoomEase);
      this.targetRadius = desiredRadius;
      this.spherical.radius = desiredRadius;
      const r = desiredRadius;
      this.targetCameraPos.set(
        this.orbitCenter.x + r * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta),
        this.orbitCenter.y + r * Math.cos(this.spherical.phi),
        this.orbitCenter.z + r * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta)
      );
    }

    // Lift the whole layer that contains the selected part so the current
    // component reads instantly in the exploded stack.
    const focusId = effectiveIsolatedId || this.focusComponentId;
    if (focusId && this.proceduralHardwareAssembly) {
      const focusedComp = frame.componentList.find(c => c.id === focusId);
      const layerKey = focusedComp ? this.layerKeyForSubsystem(focusedComp.subsystem) : null;
      if (layerKey) {
        for (const mesh of this.proceduralHardwareAssembly.interactiveMeshes) {
          if (mesh.userData.layerKey !== layerKey) continue;
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (!mat?.emissive) continue;
          mat.emissive.set(activeAccentColor);
          mat.emissiveIntensity = 0.22;
        }
      }
    }

    // Dynamic ground contact shadow dispersion
    if (this.contactAOMesh) {
      const p = frame.progress01;
      const ease = p * p * (3 - 2 * p);
      (this.contactAOMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0.18, 0.70 * (1.0 - ease * 0.55));
    }

    // 2. Synchronize all individual component meshes and evaluated kinematics
    for (const comp of frame.componentList) {
      const meshObj = this.componentMeshes[comp.id];
      if (meshObj) {
        // The teardown presentation uses the six procedural layers alone; the
        // per-component detail meshes would otherwise float outside the fan.
        meshObj.group.visible = !presentationMode;
        const status = diagnosticStatuses?.[comp.id] as any;
        const isOtherIsolated = Boolean(effectiveIsolatedId && effectiveIsolatedId !== comp.id);
        updateMeshFromEvaluated(
          meshObj.group,
          meshObj.mainMesh,
          comp,
          meshObj.outlineLines,
          activeAccentColor,
          status,
          isOtherIsolated
        );
      }
    }

    // Camera damping
    this.camera.position.lerp(this.targetCameraPos, 0.08);
    this.camera.lookAt(this.targetCameraLook);
  }

  // 360° Turntable Mode Controls
  setTurntable(enabled: boolean, speed: number = 1.0, direction: number = 1) {
    this.isTurntableActive = enabled;
    this.turntableSpeed = speed;
    this.turntableDirection = direction;
    this.onTurntableChange?.(enabled);
  }

  toggleTurntable() {
    this.setTurntable(!this.isTurntableActive, this.turntableSpeed, this.turntableDirection);
  }

  /**
   * Turns the camera toward the pointer, so the product reads as a physical
   * object being inspected rather than an auto-spinning render.
   */
  setPointerTurn(enabled: boolean) {
    this.isPointerTurnActive = enabled;
    if (!enabled) {
      this.pointerTurnX = 0;
      this.pointerTurnY = 0;
      return;
    }
    this.isTurntableActive = false;
    this.pointerBaseTheta = this.spherical.theta;
    this.pointerBasePhi = this.spherical.phi;
  }

  /** Lets the landing hero sit directly on the page instead of inside a panel. */
  setTransparentBackground(transparent: boolean) {
    if (transparent) {
      this.scene.background = null;
      this.renderer.setClearColor(0x000000, 0);
    } else {
      const themeBg = readStudioThemeColor('bg', studioColors.bg);
      this.scene.background = new THREE.Color(themeBg);
      this.renderer.setClearColor(themeBg, 1);
    }
  }

  /** Extra breathing room for the full-page landing stage. */
  setCameraDistanceScale(scale: number) {
    this.cameraDistanceScale = Math.max(0.8, Math.min(1.8, scale));
    this.targetRadius = this.defaultRadius * this.cameraDistanceScale;
    this.spherical.radius = this.targetRadius;
    const r = this.targetRadius;
    const x = this.orbitCenter.x + r * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
    const y = this.orbitCenter.y + r * Math.cos(this.spherical.phi);
    const z = this.orbitCenter.z + r * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);
    this.targetCameraPos.set(x, y, z);
  }

  /** Vertical framing for the landing stage, as a fraction of the camera radius. */
  setCameraTargetOffsetFactor(factor: number) {
    this.cameraTargetOffsetFactor = Math.max(-0.2, Math.min(0.2, factor));
    const targetY = this.defaultRadius * this.cameraTargetOffsetFactor;
    this.orbitCenter.y = targetY;
    this.targetOrbitCenter.y = targetY;
    this.targetCameraLook.y = targetY;
  }

  /** Highlights the procedural layer that contains the selected component. */
  setFocusComponent(componentId: string | null) {
    this.focusComponentId = componentId;
  }

  private layerKeyForSubsystem(subsystem: string): string {
    switch (subsystem) {
      case 'display':
      case 'sensors':
        return 'display';
      case 'battery':
        return 'battery';
      case 'camera':
        return 'camera';
      case 'motherboard':
        return 'motherboard';
      default:
        return 'chassis';
    }
  }

  // Part 3D Video Turntable Inspection Mode
  startPartVideoTurntable(componentId: string) {
    const meshObj = this.componentMeshes[componentId];
    if (meshObj) {
      const targetPos = meshObj.group.position.clone();
      this.targetOrbitCenter.copy(targetPos);
      this.selectedComponentId = componentId;
      this.isPartInspectionActive = true;

      // Calculate macro inspection zoom distance based on part bounds
      const box = new THREE.Box3().setFromObject(meshObj.group);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 25);
      this.targetRadius = Math.max(70, Math.min(220, maxDim * 2.4));
      this.spherical.phi = 1.35; // Hero angle elevation
      this.isTurntableActive = true;
      this.onTurntableChange?.(true);
    }
  }

  exitPartVideoTurntable() {
    this.targetOrbitCenter.set(0, this.defaultRadius * this.cameraTargetOffsetFactor, 0);
    this.targetRadius = this.defaultRadius * this.cameraDistanceScale;
    this.selectedComponentId = null;
    this.isPartInspectionActive = false;
  }

  focusOnComponent(componentId: string) {
    this.startPartVideoTurntable(componentId);
  }

  setBackgroundColor(color: string) {
    this.scene.background = new THREE.Color(color);
    this.renderer.setClearColor(color, 1);
  }

  setCameraPreset(preset: CameraPresetType) {
    const p = this.presets[preset];
    if (p) {
      this.isTourPlaying = false;
      this.isTurntableActive = false;
      const targetY = this.defaultRadius * this.cameraTargetOffsetFactor;
      this.targetOrbitCenter.set(0, targetY, 0);
      this.targetRadius = this.defaultRadius * this.cameraDistanceScale;
      this.userZoomed = false;
      const direction = p.position.clone().normalize();
      const phi = Math.acos(Math.max(-1, Math.min(1, direction.y)));
      const theta = Math.atan2(direction.x, direction.z);
      const scaledPosition = direction.multiplyScalar(this.targetRadius);
      this.targetCameraPos.copy(scaledPosition);
      this.targetCameraLook.copy(p.target);
      this.targetCameraLook.y += targetY;
      this.camera.position.copy(scaledPosition);
      this.camera.lookAt(this.targetCameraLook);
      this.spherical.radius = this.targetRadius;
      this.spherical.phi = phi;
      this.spherical.theta = theta;
      this.pointerBaseTheta = this.spherical.theta;
      this.pointerBasePhi = this.spherical.phi;
      this.isPartInspectionActive = false;
      this.selectedComponentId = null;
    }
  }

  setTourCameraPose(pos: { x: number; y: number; z: number }, target: { x: number; y: number; z: number }) {
    this.targetCameraPos.set(pos.x, pos.y, pos.z);
    this.targetCameraLook.set(target.x, target.y, target.z);
  }

  projectToScreen(pos3D: THREE.Vector3): { x: number; y: number; inFront: boolean } {
    const v = pos3D.clone();
    v.project(this.camera);

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    return {
      x: (v.x * 0.5 + 0.5) * width,
      y: (-(v.y * 0.5) + 0.5) * height,
      inFront: v.z < 1.0
    };
  }

  stepAdaptiveQuality(fps: number) {
    this.currentFps = fps;
    if (fps < 28 && this.currentQualityLevel !== 'low') {
      if (this.currentQualityLevel === 'ultra') this.setQualityLevel('high');
      else if (this.currentQualityLevel === 'high') this.setQualityLevel('medium');
      else if (this.currentQualityLevel === 'medium') this.setQualityLevel('low');
    }
  }

  setQualityLevel(level: 'ultra' | 'high' | 'medium' | 'low') {
    this.currentQualityLevel = level;
    if (level === 'ultra') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
      this.keyLight.shadow.mapSize.set(2048, 2048);
      this.renderer.shadowMap.enabled = true;
    } else if (level === 'high') {
      this.renderer.setPixelRatio(1.5);
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.renderer.shadowMap.enabled = true;
    } else if (level === 'medium') {
      this.renderer.setPixelRatio(1.0);
      this.keyLight.shadow.mapSize.set(512, 512);
      this.renderer.shadowMap.enabled = true;
    } else {
      this.renderer.setPixelRatio(0.85);
      this.renderer.shadowMap.enabled = false;
    }
    this.keyLight.shadow.map?.dispose();
    this.keyLight.shadow.map = null;
  }

  render() {
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFpsCheck >= 1000) {
      const fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsCheck));
      this.stepAdaptiveQuality(fps);
      this.frameCount = 0;
      this.lastFpsCheck = now;
    }

    if (!this.isTourPlaying) {
      // Smooth focal center transition (from device center to part, or vice versa)
      this.orbitCenter.lerp(this.targetOrbitCenter, 0.08);
      this.targetCameraLook.lerp(this.orbitCenter, 0.08);

      // Smooth radial zoom interpolation
      this.spherical.radius += (this.targetRadius - this.spherical.radius) * 0.08;

      // Continuous 360° Turntable Mode
      if (this.isTurntableActive && !this.isOrbiting) {
        this.spherical.theta += 0.009 * this.turntableSpeed * this.turntableDirection;
        const r = this.spherical.radius;
        const x = this.orbitCenter.x + r * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
        const y = this.orbitCenter.y + r * Math.cos(this.spherical.phi);
        const z = this.orbitCenter.z + r * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);
        this.targetCameraPos.set(x, y, z);
      }

      // Pointer-led hero rotation. The camera eases toward the cursor's angle,
      // keeping the model centered and its contact shadow grounded.
      if (this.isPointerTurnActive && !this.isOrbiting) {
        const targetTheta = this.pointerBaseTheta - this.pointerTurnX * this.pointerTurnAmount;
        const targetPhi = Math.max(
          0.35,
          Math.min(Math.PI - 0.35, this.pointerBasePhi + this.pointerTurnY * 0.14)
        );
        this.spherical.theta += (targetTheta - this.spherical.theta) * 0.09;
        this.spherical.phi += (targetPhi - this.spherical.phi) * 0.09;
        const r = this.spherical.radius;
        const x = this.orbitCenter.x + r * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
        const y = this.orbitCenter.y + r * Math.cos(this.spherical.phi);
        const z = this.orbitCenter.z + r * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);
        this.targetCameraPos.set(x, y, z);
      }
    }

    // Smooth camera damping interpolation
    this.camera.position.lerp(this.targetCameraPos, 0.08);
    this.camera.lookAt(this.targetCameraLook);

    this.renderer.render(this.scene, this.camera);
  }

  /** Re-fits the camera and drawing buffer when the studio column is resized. */
  resize() {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private resolveComponentId(object: THREE.Object3D): string {
    const rawId: string = object.userData.componentId || '';
    if (rawId && this.profileComponentIds.has(rawId)) return rawId;
    const layerKey: string = object.userData.layerKey || '';
    if (layerKey && this.layerFocusId[layerKey]) return this.layerFocusId[layerKey];
    return rawId;
  }

  bindEvents() {
    const dom = this.renderer.domElement;
    dom.style.touchAction = 'none';
    const activePointers = new Map<number, { x: number; y: number }>();
    let pinchDistance: number | null = null;

    dom.addEventListener('pointerdown', (e) => {
      this.isTourPlaying = false;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const [a, b] = [...activePointers.values()];
        pinchDistance = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        this.isOrbiting = false;
        return;
      }
      this.isOrbiting = true;
      this.orbitStart = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size === 2 && pinchDistance !== null) {
        const [a, b] = [...activePointers.values()];
        const nextDistance = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        this.userZoomed = true;
        this.targetRadius = Math.max(
          50,
          Math.min(1200, this.targetRadius * (pinchDistance / nextDistance))
        );
        pinchDistance = nextDistance;
        const r = this.targetRadius;
        const x = this.orbitCenter.x + r * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
        const y = this.orbitCenter.y + r * Math.cos(this.spherical.phi);
        const z = this.orbitCenter.z + r * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);
        this.targetCameraPos.set(x, y, z);
        return;
      }

      if (this.isPointerTurnActive) {
        this.pointerTurnX = Math.max(
          -1,
          Math.min(1, (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1)
        );
        this.pointerTurnY = Math.max(
          -1,
          Math.min(1, (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1)
        );
      }

      if (this.isOrbiting) {
        const dx = e.clientX - this.orbitStart.x;
        const dy = e.clientY - this.orbitStart.y;
        this.orbitStart = { x: e.clientX, y: e.clientY };

        this.spherical.theta -= dx * 0.008;
        this.spherical.phi = Math.max(0.15, Math.min(Math.PI - 0.15, this.spherical.phi + dy * 0.008));

        const r = this.spherical.radius;
        const x = this.orbitCenter.x + r * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
        const y = this.orbitCenter.y + r * Math.cos(this.spherical.phi);
        const z = this.orbitCenter.z + r * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);

        this.targetCameraPos.set(x, y, z);
      } else {
        const rect = dom.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.interactiveMeshes, false);
        if (intersects.length > 0) {
          this.onComponentHover?.(this.resolveComponentId(intersects[0].object));
        } else {
          this.onComponentHover?.(null);
        }
      }
    });

    const releasePointer = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchDistance = null;
      if (activePointers.size === 0) {
        this.isOrbiting = false;
      } else if (activePointers.size === 1) {
        const remaining = [...activePointers.values()][0];
        this.orbitStart = { x: remaining.x, y: remaining.y };
      }
    };
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);

    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.userZoomed = true;
      this.targetRadius = Math.max(50, Math.min(1200, this.targetRadius + e.deltaY * 0.35));
      const r = this.targetRadius;
      const x = this.orbitCenter.x + r * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
      const y = this.orbitCenter.y + r * Math.cos(this.spherical.phi);
      const z = this.orbitCenter.z + r * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);
      this.targetCameraPos.set(x, y, z);
    }, { passive: false });

    dom.addEventListener('click', (e) => {
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.interactiveMeshes, false);
      if (intersects.length > 0) {
        this.onComponentClick?.(this.resolveComponentId(intersects[0].object));
      }
    });

    window.addEventListener('resize', () => {
      if (!this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  dispose() {
    if (this.loadedGLTFGroup) {
      this.scene.remove(this.loadedGLTFGroup);
      this.loadedGLTFGroup = null;
    }
    if (this.proceduralHardwareAssembly) {
      this.proceduralHardwareAssembly.dispose();
      this.proceduralHardwareAssembly = null;
    }
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
