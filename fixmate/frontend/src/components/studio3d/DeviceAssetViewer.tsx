import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  Box,
  Boxes,
  CheckCircle2,
  Compass,
  Loader2,
  RefreshCw,
  RotateCcw,
  Upload,
  Wrench,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import {
  fetchDeviceAssetManifest,
  loadDeviceAsset,
  loadGltfFromFile,
  type DeviceAssetReport,
  type LoadedDeviceAsset
} from '../../renderer/deviceAssets';

type ViewerStatus = 'idle' | 'loading' | 'ready' | 'missing' | 'error';

interface DeviceAssetViewerProps {
  deviceId: string;
  deviceName: string;
  manifestUrl: string | null;
  onExit: () => void;
  onOpenRepairHub?: () => void;
  className?: string;
}

interface CameraView {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const disposeObject3D = (root: THREE.Object3D | null): void => {
  if (!root) return;

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;

    if (mesh.geometry) geometries.add(mesh.geometry);
    const meshMaterials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    for (const material of meshMaterials) {
      if (!material) continue;
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) textures.add(value);
      }
    }
  });

  root.removeFromParent();
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
};

const applyModelShadows = (root: THREE.Object3D): void => {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    for (const material of materials) {
      if (!material) continue;
      if ('envMapIntensity' in material) {
        (material as THREE.MeshStandardMaterial).envMapIntensity = 1;
      }
    }
  });
};

const statusBadgeClass = (status: ViewerStatus): string => {
  if (status === 'ready') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  if (status === 'error') return 'border-rose-200 bg-rose-50 text-rose-700';
  if (status === 'missing') return 'border-amber-200 bg-amber-50 text-amber-700';
  return 'border-studio-border bg-studio-surface text-studio-muted';
};

const componentBadgeClass = (runtimeStatus: string): string => {
  if (runtimeStatus === 'verified') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  if (runtimeStatus === 'unverified') return 'border-amber-200 bg-amber-50 text-amber-700';
  if (runtimeStatus === 'unbound') return 'border-rose-200 bg-rose-50 text-rose-700';
  return 'border-studio-border bg-studio-surface text-studio-muted';
};

export const DeviceAssetViewer: React.FC<DeviceAssetViewerProps> = ({
  deviceId,
  deviceName,
  manifestUrl,
  onExit,
  onOpenRepairHub,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const shadowPlaneRef = useRef<THREE.Mesh | null>(null);
  const environmentTextureRef = useRef<THREE.Texture | null>(null);
  const environmentTargetRef = useRef<THREE.WebGLRenderTarget | null>(null);
  const pmremRef = useRef<THREE.PMREMGenerator | null>(null);
  const assetRef = useRef<LoadedDeviceAsset | null>(null);
  const localRootRef = useRef<THREE.Group | null>(null);
  const initialViewRef = useRef<CameraView | null>(null);
  const autoRotateRef = useRef(false);
  const mountedRef = useRef(true);
  const loadTokenRef = useRef(0);
  // Set on the first orbit/zoom/pan. Until then a container resize reframes
  // the asset so it stays fitted at every panel width.
  const userAdjustedCameraRef = useRef(false);

  const [status, setStatus] = useState<ViewerStatus>('idle');
  const [message, setMessage] = useState('Preparing the device asset viewer…');
  const [progress, setProgress] = useState<number | null>(null);
  const [report, setReport] = useState<DeviceAssetReport | null>(null);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isLocalPreview, setIsLocalPreview] = useState(false);
  const [localName, setLocalName] = useState<string | null>(null);
  const [canvasError, setCanvasError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  const clearCurrentAsset = useCallback(() => {
    if (assetRef.current) {
      assetRef.current.dispose();
      assetRef.current = null;
    }
    if (localRootRef.current) {
      disposeObject3D(localRootRef.current);
      localRootRef.current = null;
    }
    initialViewRef.current = null;
    userAdjustedCameraRef.current = false;
    setReport(null);
    setIsLocalPreview(false);
    setLocalName(null);
  }, []);

  const frameObject = useCallback((root: THREE.Object3D) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const scene = sceneRef.current;
    if (!camera || !controls || !scene) {
      throw new Error('The 3D viewer is not ready yet.');
    }

    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    if (box.isEmpty()) {
      throw new Error('This model contains no visible geometry to frame.');
    }

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
      throw new Error('This model has invalid bounds and cannot be framed.');
    }

    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const fitHeightDistance = maxDimension / (2 * Math.tan(verticalFov / 2));
    const fitWidthDistance = fitHeightDistance / Math.max(camera.aspect, 0.2);
    const distance = Math.max(fitHeightDistance, fitWidthDistance) * 1.55;
    const viewDirection = new THREE.Vector3(1, 0.55, 1.2).normalize();

    camera.position.copy(center).addScaledVector(viewDirection, distance);
    camera.near = Math.max(distance / 200, 0.001);
    camera.far = Math.max(distance * 200, 100);
    camera.updateProjectionMatrix();

    controls.target.copy(center);
    controls.minDistance = distance * 0.18;
    controls.maxDistance = distance * 6;
    controls.update();

    initialViewRef.current = {
      position: camera.position.clone(),
      target: center.clone()
    };

    const keyLight = keyLightRef.current;
    if (keyLight) {
      keyLight.position.copy(center).add(
        new THREE.Vector3(maxDimension * 1.5, maxDimension * 2.2, maxDimension * 1.8)
      );
      keyLight.target.position.copy(center);
      keyLight.target.updateMatrixWorld(true);
      keyLight.shadow.camera.left = -maxDimension * 2;
      keyLight.shadow.camera.right = maxDimension * 2;
      keyLight.shadow.camera.top = maxDimension * 2;
      keyLight.shadow.camera.bottom = -maxDimension * 2;
      keyLight.shadow.camera.near = Math.max(maxDimension * 0.01, 0.001);
      keyLight.shadow.camera.far = maxDimension * 8;
      keyLight.shadow.normalBias = Math.max(maxDimension * 0.0008, 0.0001);
      keyLight.shadow.camera.updateProjectionMatrix();
      keyLight.shadow.needsUpdate = true;
    }

    const fillLight = fillLightRef.current;
    if (fillLight) {
      fillLight.position.copy(center).add(
        new THREE.Vector3(-maxDimension * 1.8, maxDimension * 0.9, maxDimension * 1.3)
      );
      fillLight.target.position.copy(center);
      fillLight.target.updateMatrixWorld(true);
    }

    const rimLight = rimLightRef.current;
    if (rimLight) {
      rimLight.position.copy(center).add(
        new THREE.Vector3(-maxDimension * 1.4, maxDimension * 1.1, -maxDimension * 1.8)
      );
      rimLight.target.position.copy(center);
      rimLight.target.updateMatrixWorld(true);
    }

    const shadowPlane = shadowPlaneRef.current;
    if (shadowPlane) {
      shadowPlane.position.set(
        center.x,
        box.min.y - maxDimension * 0.002,
        center.z
      );
      shadowPlane.scale.setScalar(maxDimension * 2.8);
      shadowPlane.visible = true;
    }
  }, []);

  // The renderer, studio lighting and camera controls live for the lifetime of
  // the panel. Loading is handled separately so a device switch never rebuilds
  // the WebGL context.
  useEffect(() => {
    mountedRef.current = true;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (error) {
      const text =
        error instanceof Error ? error.message : 'WebGL could not be initialized.';
      setCanvasError(text);
      setStatus('error');
      setMessage(text);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-label', `${deviceName} 3D asset viewer`);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.01,
      10000
    );
    camera.position.set(3, 2, 4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = true;
    controls.autoRotateSpeed = 0.7;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI - 0.08;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    // OrbitControls only starts after a user gesture, so this is the point the
    // viewer stops overriding the camera on resize.
    const markCameraAdjusted = () => {
      userAdjustedCameraRef.current = true;
    };
    controls.addEventListener('start', markCameraAdjusted);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x18202a, 1.1));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(180, 260, 220);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.00005;
    scene.add(keyLight);
    scene.add(keyLight.target);
    keyLightRef.current = keyLight;

    const fillLight = new THREE.DirectionalLight(0xdce6ff, 0.95);
    fillLight.position.set(-160, 80, 180);
    scene.add(fillLight);
    scene.add(fillLight.target);
    fillLightRef.current = fillLight;

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
    rimLight.position.set(-180, 120, -180);
    scene.add(rimLight);
    scene.add(rimLight.target);
    rimLightRef.current = rimLight;

    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const environmentTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = environmentTarget.texture;
      environmentTextureRef.current = environmentTarget.texture;
      environmentTargetRef.current = environmentTarget;
      pmremRef.current = pmrem;
    } catch (error) {
      console.warn('Device asset environment setup fallback:', error);
    }

    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(1, 64),
      new THREE.ShadowMaterial({
        color: 0x0f172a,
        opacity: 0.24,
        transparent: true,
        depthWrite: false
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    shadowPlane.visible = false;
    scene.add(shadowPlane);
    shadowPlaneRef.current = shadowPlane;

    let animationFrame = 0;
    const render = () => {
      controls.autoRotate = autoRotateRef.current;
      controls.update();
      renderer.render(scene, camera);
      animationFrame = requestAnimationFrame(render);
    };
    render();

    // A model is framed for the aspect ratio that was current when it loaded.
    // Until the user takes over, refit it after the panel changes width so the
    // asset is not cropped on narrow layouts. The frame is deferred so a drag
    // that emits many resize events only frames once.
    let reframeTimer: number | null = null;
    const reframeForContainer = () => {
      const root = assetRef.current?.root ?? localRootRef.current;
      if (!root || userAdjustedCameraRef.current) return;
      try {
        frameObject(root);
      } catch (error) {
        console.warn('Device asset reframe skipped:', error);
      }
    };

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);

      if (reframeTimer !== null) window.clearTimeout(reframeTimer);
      reframeTimer = window.setTimeout(() => {
        reframeTimer = null;
        reframeForContainer();
      }, 120);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    return () => {
      mountedRef.current = false;
      loadTokenRef.current += 1;
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      if (reframeTimer !== null) window.clearTimeout(reframeTimer);
      controls.removeEventListener('start', markCameraAdjusted);
      controls.dispose();

      if (assetRef.current) {
        assetRef.current.dispose();
        assetRef.current = null;
      }
      if (localRootRef.current) {
        disposeObject3D(localRootRef.current);
        localRootRef.current = null;
      }

      scene.environment = null;
      environmentTextureRef.current?.dispose();
      environmentTargetRef.current?.dispose();
      pmremRef.current?.dispose();
      environmentTextureRef.current = null;
      environmentTargetRef.current = null;
      pmremRef.current = null;

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      keyLightRef.current = null;
      fillLightRef.current = null;
      rimLightRef.current = null;
      shadowPlaneRef.current = null;
      initialViewRef.current = null;
    };
  }, [frameObject]);

  useEffect(() => {
    rendererRef.current?.domElement.setAttribute(
      'aria-label',
      `${deviceName} 3D asset viewer`
    );
  }, [deviceName]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Load the manifest-described asset. The loader reports missing files and
  // failed downloads instead of substituting geometry.
  useEffect(() => {
    if (!rendererRef.current) return;

    const requestToken = ++loadTokenRef.current;
    let cancelled = false;

    const run = async () => {
      clearCurrentAsset();
      setProgress(null);
      setStatus('loading');

      if (!manifestUrl) {
        setStatus('missing');
        setMessage(
          `No GLB/GLTF asset manifest is registered for ${deviceName}. The procedural 3D twin remains available.`
        );
        return;
      }

      setMessage('Reading device asset manifest…');
      try {
        const manifest = await fetchDeviceAssetManifest(manifestUrl);
        if (cancelled || requestToken !== loadTokenRef.current) return;

        setMessage(`Loading ${manifest.deviceName} model…`);
        const loaded = await loadDeviceAsset(manifest, manifestUrl, {
          onProgress: (event) => {
            if (cancelled || requestToken !== loadTokenRef.current) return;
            if (event.lengthComputable && event.total > 0) {
              setProgress(
                Math.min(99, Math.round((event.loaded / event.total) * 100))
              );
            } else {
              setProgress(null);
            }
          }
        });

        if (cancelled || requestToken !== loadTokenRef.current) {
          loaded.dispose();
          return;
        }

        if (!loaded.root) {
          const failed = loaded.report.issues.find(
            (issue) => issue.code === 'MODEL_LOAD_FAILED'
          );
          const missing = loaded.report.issues.find(
            (issue) => issue.code === 'MODEL_MISSING'
          );
          setReport(loaded.report);
          setProgress(null);
          setStatus(failed ? 'error' : 'missing');
          setMessage(
            failed?.message ??
              missing?.message ??
              `No verified GLB/GLTF model is installed for ${manifest.deviceName}.`
          );
          return;
        }

        const scene = sceneRef.current;
        if (!scene) {
          loaded.dispose();
          throw new Error('The 3D scene is not ready.');
        }

        applyModelShadows(loaded.root);
        scene.add(loaded.root);
        try {
          frameObject(loaded.root);
        } catch (error) {
          loaded.dispose();
          throw error;
        }

        assetRef.current = loaded;
        setReport(loaded.report);
        setProgress(100);
        setStatus('ready');
        setMessage(
          `${loaded.report.components.filter((component) => component.meshCount > 0).length} of ${loaded.report.components.length} components bound.`
        );
      } catch (error) {
        if (cancelled || requestToken !== loadTokenRef.current) return;
        setReport(null);
        setProgress(null);
        setStatus('error');
        setMessage(error instanceof Error ? error.message : String(error));
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [manifestUrl, retryNonce, clearCurrentAsset, frameObject, deviceName]);

  const resetCamera = useCallback(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const initial = initialViewRef.current;
    if (!camera || !controls || !initial) return;

    // Back on the framed view, so later resizes may refit it again.
    userAdjustedCameraRef.current = false;
    setAutoRotate(false);
    camera.position.copy(initial.position);
    controls.target.copy(initial.target);
    controls.update();
  }, []);

  const zoomBy = useCallback((factor: number) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const offset = camera.position.clone().sub(controls.target);
    const distance = THREE.MathUtils.clamp(
      offset.length() * factor,
      controls.minDistance,
      controls.maxDistance
    );
    offset.setLength(distance);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    userAdjustedCameraRef.current = true;
  }, []);

  const handleLocalFile = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (!file) return;

      if (!/\.glb$/i.test(file.name)) {
        setStatus('error');
        setMessage('Local preview accepts self-contained .glb files only.');
        return;
      }
      if (file.size > 80 * 1024 * 1024) {
        setStatus('error');
        setMessage('That GLB is larger than the 80 MB local preview limit.');
        return;
      }

      const requestToken = ++loadTokenRef.current;
      clearCurrentAsset();
      setStatus('loading');
      setProgress(0);
      setMessage(`Reading ${file.name}…`);
      let localRoot: THREE.Group | null = null;

      try {
        const gltf = await loadGltfFromFile(file, {
          onProgress: (progressEvent) => {
            if (requestToken !== loadTokenRef.current) return;
            if (progressEvent.lengthComputable && progressEvent.total > 0) {
              setProgress(
                Math.min(95, Math.round((progressEvent.loaded / progressEvent.total) * 100))
              );
            }
          }
        });

        if (requestToken !== loadTokenRef.current) {
          disposeObject3D(gltf.scene);
          return;
        }

        const scene = sceneRef.current;
        if (!scene) {
          disposeObject3D(gltf.scene);
          throw new Error('The 3D scene is not ready.');
        }

        localRoot = gltf.scene;
        localRoot.name = `local-preview:${file.name}`;
        applyModelShadows(localRoot);
        scene.add(localRoot);
        localRootRef.current = localRoot;
        frameObject(localRoot);

        setProgress(100);
        setStatus('ready');
        setReport(null);
        setIsLocalPreview(true);
        setLocalName(file.name);
        setMessage('Local preview only — this model is not registered or verified.');
      } catch (error) {
        if (localRootRef.current === localRoot) {
          localRootRef.current = null;
        }
        disposeObject3D(localRoot);
        if (requestToken !== loadTokenRef.current) return;
        setProgress(null);
        setStatus('error');
        setMessage(error instanceof Error ? error.message : String(error));
      }
    },
    [clearCurrentAsset, frameObject]
  );

  const badgeLabel = isLocalPreview
    ? 'LOCAL PREVIEW'
    : report?.modelRole === 'placeholder'
      ? 'PLACEHOLDER'
      : report?.modelStatus === 'verified'
        ? 'VERIFIED ASSET'
        : report?.modelStatus === 'unverified'
          ? 'UNVERIFIED ASSET'
          : 'GLB/GLTF ASSET';

  const showOverlay = status !== 'ready';
  const boundComponents = report
    ? report.components.filter((component) => component.meshCount > 0).length
    : 0;
  const missingLabels = report
    ? report.components
        .filter((component) => component.runtimeStatus === 'missing')
        .map((component) => component.label)
    : [];

  return (
    <div
      data-device-id={deviceId}
      className={`relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-studio-bg ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(125%_100%_at_50%_26%,#ffffff_0%,#f8fafc_36%,#e8eef4_72%,#d6dfe8_100%)]" />
      <div ref={containerRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(115%_90%_at_50%_46%,rgba(255,255,255,0)_55%,rgba(15,23,42,0.10)_100%)]" />

      {/* Viewer header */}
      <div className="pointer-events-auto absolute inset-x-3 top-3 z-30 flex flex-wrap items-center gap-2 rounded-2xl border border-studio-border bg-white/95 p-2 shadow-md backdrop-blur-md sm:inset-x-4 sm:top-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-studio-accent/25 bg-studio-accent/10 text-studio-accent">
            <Boxes className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-xs font-bold text-studio-text">{deviceName}</span>
              <span className="hidden shrink-0 rounded-md border border-studio-border bg-studio-surface px-1.5 py-0.5 text-[9px] font-mono font-bold tracking-wider text-studio-muted sm:inline">
                {badgeLabel}
              </span>
            </div>
            <div className="truncate text-[10px] text-studio-muted">
              {status === 'ready'
                ? isLocalPreview
                  ? `Local preview — ${localName ?? 'unregistered GLB'} (not registered or verified)`
                  : 'Orbit · zoom · reset · 3D asset viewer'
                : message}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => zoomBy(0.8)}
            disabled={status !== 'ready'}
            title="Zoom in"
            aria-label="Zoom in"
            className="rounded-lg border border-studio-border bg-white p-1.5 text-studio-text shadow-xs transition-colors hover:bg-studio-surface disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.25)}
            disabled={status !== 'ready'}
            title="Zoom out"
            aria-label="Zoom out"
            className="rounded-lg border border-studio-border bg-white p-1.5 text-studio-text shadow-xs transition-colors hover:bg-studio-surface disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            disabled={status !== 'ready'}
            title="Reset camera"
            aria-label="Reset camera"
            className="rounded-lg border border-studio-border bg-white p-1.5 text-studio-text shadow-xs transition-colors hover:bg-studio-surface disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((value) => !value)}
            disabled={status !== 'ready'}
            title={autoRotate ? 'Pause auto-rotation' : 'Start auto-rotation'}
            aria-label={autoRotate ? 'Pause auto-rotation' : 'Start auto-rotation'}
            aria-pressed={autoRotate}
            className={`rounded-lg border p-1.5 shadow-xs transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
              autoRotate
                ? 'border-studio-accent/40 bg-studio-accent/10 text-studio-accent'
                : 'border-studio-border bg-white text-studio-text hover:bg-studio-surface'
            }`}
          >
            <Compass className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '7s' }} />
          </button>

          {isLocalPreview && (
            <button
              type="button"
              onClick={() => setRetryNonce((value) => value + 1)}
              title="Clear the local preview and return to the manifest asset"
              className="rounded-lg border border-studio-border bg-white px-2 py-1.5 text-[11px] font-semibold text-studio-text shadow-xs transition-colors hover:bg-studio-surface"
            >
              Clear preview
            </button>
          )}

          <span className="mx-0.5 h-5 w-px bg-studio-border" />

          {onOpenRepairHub && (
            <button
              type="button"
              onClick={onOpenRepairHub}
              title="Open the repair hub for this device"
              className="flex items-center gap-1.5 rounded-lg border border-studio-border bg-white px-2 py-1.5 text-[11px] font-semibold text-studio-text shadow-xs transition-colors hover:bg-studio-surface"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Repair hub</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExit}
            title="Return to the procedural 3D twin"
            className="flex items-center gap-1.5 rounded-lg bg-studio-accent px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            <Box className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">3D twin</span>
          </button>
        </div>
      </div>

      {/* Asset binding report */}
      {status === 'ready' && report && !isLocalPreview && (
        <div className="pointer-events-none absolute right-3 top-20 z-20 hidden w-[248px] rounded-xl border border-studio-border bg-white/95 p-2.5 shadow-md backdrop-blur-md lg:block">
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-studio-border pb-1.5">
            <span className="text-[9px] font-mono font-bold tracking-wider text-studio-muted">
              COMPONENT BINDING
            </span>
            <span className="text-[9px] font-mono font-bold text-studio-accent">
              {boundComponents}/{report.components.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {report.components.map((component) => (
              <span
                key={component.key}
                title={`${component.label}: ${component.runtimeStatus} (${component.meshCount} meshes)`}
                className={`rounded-md border px-1.5 py-0.5 text-[9px] font-semibold ${componentBadgeClass(component.runtimeStatus)}`}
              >
                {component.label}
              </span>
            ))}
          </div>
          {report.modelStatus !== 'verified' && (
            <p className="mt-1.5 text-[9px] leading-snug text-studio-muted">
              Asset accuracy and licence are not marked verified.
            </p>
          )}
        </div>
      )}

      {/* Interaction hint */}
      {status === 'ready' && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-studio-border bg-white/90 px-3 py-1.5 text-[10px] font-medium text-studio-muted shadow-sm backdrop-blur-md sm:flex">
          <span>Drag to orbit</span>
          <span className="text-studio-border">·</span>
          <span>Scroll to zoom</span>
          <span className="text-studio-border">·</span>
          <span>Right-drag to pan</span>
          <span className="text-studio-border">·</span>
          <span className="text-studio-text">Pinch on touch</span>
        </div>
      )}

      {/* Loading */}
      {(status === 'idle' || status === 'loading') && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-studio-bg/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-studio-border bg-white p-5 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-studio-accent/25 bg-studio-accent/10 text-studio-accent">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-studio-text">Loading device model</h3>
                <p className="truncate text-[11px] text-studio-muted">{message}</p>
              </div>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-studio-surface">
              <div
                className={`h-full rounded-full bg-studio-accent transition-[width] duration-300 ${
                  progress === null ? 'animate-pulse' : ''
                }`}
                style={{ width: progress === null ? '38%' : `${Math.max(progress, 3)}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-studio-muted">
              <span>GLB / GLTF</span>
              <span>{progress === null ? 'Streaming…' : `${progress}%`}</span>
            </div>
          </div>
        </div>
      )}

      {/* Missing / error */}
      {showOverlay && status !== 'idle' && status !== 'loading' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-studio-bg/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-studio-border bg-white p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  status === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-amber-200 bg-amber-50 text-amber-600'
                }`}
              >
                {status === 'error' ? (
                  <AlertTriangle className="h-5 w-5" />
                ) : (
                  <Boxes className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-sm font-bold text-studio-text">
                    {status === 'error' ? 'Model could not be loaded' : 'No verified model installed'}
                  </h3>
                  <span className={`rounded-md border px-1.5 py-0.5 text-[9px] font-mono font-bold ${statusBadgeClass(status)}`}>
                    {status === 'error' ? 'LOAD ERROR' : 'ASSET MISSING'}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-studio-muted">{message}</p>
              </div>
            </div>

            {missingLabels.length > 0 && (
              <div className="mt-3 rounded-xl border border-studio-border bg-studio-surface p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[9px] font-mono font-bold tracking-wider text-studio-muted">
                  <span>NOT IN THIS ASSET</span>
                  <span>{missingLabels.length}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {missingLabels.map((label) => (
                    <span
                      key={label}
                      className="rounded-md border border-studio-border bg-white px-1.5 py-0.5 text-[9px] font-semibold text-studio-muted"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {manifestUrl && !canvasError && (
                <button
                  type="button"
                  onClick={() => setRetryNonce((value) => value + 1)}
                  className="flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                className="flex items-center gap-1.5 rounded-lg border border-studio-border bg-white px-3 py-2 text-[11px] font-semibold text-studio-text shadow-xs transition-colors hover:bg-studio-surface"
              >
                <Box className="h-3.5 w-3.5" />
                Open 3D twin
              </button>
              {onOpenRepairHub && (
                <button
                  type="button"
                  onClick={onOpenRepairHub}
                  className="flex items-center gap-1.5 rounded-lg border border-studio-border bg-white px-3 py-2 text-[11px] font-semibold text-studio-text shadow-xs transition-colors hover:bg-studio-surface"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Repair hub
                </button>
              )}
            </div>

            {!canvasError && (
              <div className="mt-4 border-t border-studio-border pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-studio-text">Preview a local GLB</div>
                    <p className="text-[10px] leading-snug text-studio-muted">
                      Inspect a candidate file without registering it. Not saved, mapped or verified.
                    </p>
                  </div>
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-2.5 py-2 text-[11px] font-semibold text-studio-text transition-colors hover:bg-studio-surfaceSecondary">
                    <Upload className="h-3.5 w-3.5" />
                    Choose GLB
                    <input
                      type="file"
                      accept=".glb,model/gltf-binary"
                      className="sr-only"
                      onChange={handleLocalFile}
                    />
                  </label>
                </div>
                {localName && (
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] font-mono text-studio-muted">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    <span className="truncate">{localName}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
