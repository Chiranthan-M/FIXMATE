import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { fetchDeviceAssetManifest } from './manifest';
import type {
  ComponentRuntimeStatus,
  DeviceAssetComponent,
  DeviceAssetComponentState,
  DeviceAssetIssue,
  DeviceAssetManifest,
  DeviceAssetReport,
  DeviceAssetStatus
} from './types';

const DEFAULT_DRACO_DECODER_PATH =
  'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

export interface LoadDeviceAssetOptions {
  /** Set to null for uncompressed assets only. */
  dracoDecoderPath?: string | null;
  onProgress?: (event: ProgressEvent) => void;
}

interface InternalBinding {
  definition: DeviceAssetComponent;
  nodes: THREE.Object3D[];
  meshes: THREE.Mesh[];
  runtimeStatus: ComponentRuntimeStatus;
}

export interface DeviceAssetIntersection {
  componentKey: string;
  object: THREE.Object3D;
  point: THREE.Vector3;
  distance: number;
}

const isVisibleInTree = (object: THREE.Object3D): boolean => {
  let current: THREE.Object3D | null = object;
  while (current) {
    if (!current.visible) return false;
    current = current.parent;
  }
  return true;
};

const resolveModelUrl = (manifestUrl: string, modelUrl: string): string => {
  const baseHref =
    typeof window !== 'undefined' ? window.location.href : 'http://localhost/';
  return new URL(modelUrl, new URL(manifestUrl, baseHref)).toString();
};

/**
 * GLTFLoader sanitises authored node names (whitespace becomes `_`, reserved
 * characters are removed). Try the authored name first, then the sanitised
 * form so manifests stay readable.
 */
const findNodeByName = (
  root: THREE.Object3D,
  name: string
): THREE.Object3D | null => {
  const exact = root.getObjectByName(name);
  if (exact) return exact;

  const sanitized = name.replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, '');
  if (sanitized !== name) {
    return root.getObjectByName(sanitized) ?? null;
  }
  return null;
};

const emptyBinding = (definition: DeviceAssetComponent): InternalBinding => ({
  definition,
  nodes: [],
  meshes: [],
  runtimeStatus: definition.status === 'missing' ? 'missing' : 'unbound'
});

const tagComponentObject = (
  object: THREE.Object3D,
  component: DeviceAssetComponent
): void => {
  object.userData = {
    ...object.userData,
    componentId: component.key,
    componentKey: component.key,
    componentLabel: component.label,
    componentStatus: component.status,
    componentAliases: component.aliases,
    subsystem: component.subsystem,
    isDeviceAsset: true
  };
};

const collectMeshes = (node: THREE.Object3D): THREE.Mesh[] => {
  const meshes: THREE.Mesh[] = [];
  node.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      meshes.push(child as THREE.Mesh);
    }
  });
  return meshes;
};

const createGltfLoader = (
  options: LoadDeviceAssetOptions
): { loader: GLTFLoader; dracoLoader: DRACOLoader | null } => {
  const loader = new GLTFLoader();
  let dracoLoader: DRACOLoader | null = null;

  if (options.dracoDecoderPath !== null) {
    dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      options.dracoDecoderPath || DEFAULT_DRACO_DECODER_PATH
    );
    loader.setDRACOLoader(dracoLoader);
  }

  return { loader, dracoLoader };
};

async function loadGltf(
  url: string,
  options: LoadDeviceAssetOptions
): Promise<GLTF> {
  const { loader, dracoLoader } = createGltfLoader(options);

  try {
    return await new Promise<GLTF>((resolve, reject) => {
      loader.load(url, resolve, options.onProgress, reject);
    });
  } finally {
    dracoLoader?.dispose();
  }
}

const readFileAsArrayBuffer = (
  file: File,
  onProgress?: (event: ProgressEvent) => void
): Promise<ArrayBuffer> =>
  new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (event) => onProgress?.(event);
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
        return;
      }
      reject(new Error('The selected model could not be read as binary data.'));
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error('The selected model could not be read.'));
    reader.readAsArrayBuffer(file);
  });

/**
 * Reads a self-contained binary glTF from the user's disk. This is a preview
 * path for inspecting a candidate asset before it is registered in a manifest;
 * it deliberately does not create component bindings or claim provenance.
 */
export async function loadGltfFromFile(
  file: File,
  options: LoadDeviceAssetOptions = {}
): Promise<GLTF> {
  const data = await readFileAsArrayBuffer(file, options.onProgress);
  const { loader, dracoLoader } = createGltfLoader(options);

  try {
    return await new Promise<GLTF>((resolve, reject) => {
      loader.parse(data, '', resolve, reject);
    });
  } finally {
    dracoLoader?.dispose();
  }
}

const buildReport = (
  manifest: DeviceAssetManifest,
  bindings: Map<string, InternalBinding>,
  issues: DeviceAssetIssue[],
  loaded: boolean
): DeviceAssetReport => {
  const components: DeviceAssetComponentState[] = Array.from(bindings.values()).map(
    (binding) => ({
      key: binding.definition.key,
      label: binding.definition.label,
      required: binding.definition.required,
      manifestStatus: binding.definition.status,
      runtimeStatus: binding.runtimeStatus,
      boundNodeNames: binding.nodes.map((node) => node.name),
      meshCount: binding.meshes.length
    })
  );

  return {
    deviceId: manifest.deviceId,
    deviceName: manifest.deviceName,
    modelStatus: manifest.model.status,
    modelRole: manifest.model.role,
    loaded,
    components,
    missingComponents: components
      .filter((component) => component.runtimeStatus === 'missing')
      .map((component) => component.key),
    unverifiedComponents: components
      .filter((component) => component.runtimeStatus === 'unverified')
      .map((component) => component.key),
    unboundComponents: components
      .filter((component) => component.runtimeStatus === 'unbound')
      .map((component) => component.key),
    issues
  };
};

/**
 * A loaded, per-device GLB/GLTF asset with its component bindings intact.
 *
 * The runtime never synthesises geometry. When the manifest has no model, the
 * result has `root === null` and a report that names every missing component.
 */
export class LoadedDeviceAsset {
  readonly manifest: DeviceAssetManifest;
  readonly manifestUrl: string;
  readonly root: THREE.Group | null;
  readonly report: DeviceAssetReport;

  private readonly bindings: Map<string, InternalBinding>;
  private readonly aliases: Map<string, string>;
  private readonly allMeshes: THREE.Mesh[];

  constructor(
    manifest: DeviceAssetManifest,
    manifestUrl: string,
    root: THREE.Group | null,
    bindings: Map<string, InternalBinding>,
    issues: DeviceAssetIssue[]
  ) {
    this.manifest = manifest;
    this.manifestUrl = manifestUrl;
    this.root = root;
    this.bindings = bindings;
    this.report = buildReport(manifest, bindings, issues, root !== null);
    this.aliases = new Map<string, string>();

    const meshes = new Set<THREE.Mesh>();
    for (const binding of bindings.values()) {
      this.aliases.set(binding.definition.key, binding.definition.key);
      for (const alias of binding.definition.aliases) {
        this.aliases.set(alias, binding.definition.key);
      }
      for (const mesh of binding.meshes) {
        meshes.add(mesh);
      }
    }
    this.allMeshes = Array.from(meshes);
  }

  getComponentState(keyOrAlias: string): DeviceAssetComponentState | undefined {
    const key = this.resolveComponentKey(keyOrAlias);
    if (!key) return undefined;
    return this.report.components.find((component) => component.key === key);
  }

  resolveComponentKey(keyOrAlias: string): string | null {
    return this.aliases.get(keyOrAlias) ?? null;
  }

  getComponentKeyForObject(object: THREE.Object3D): string | null {
    let current: THREE.Object3D | null = object;
    while (current) {
      const key = current.userData?.componentKey;
      if (typeof key === 'string' && this.bindings.has(key)) {
        return key;
      }
      current = current.parent;
    }
    return null;
  }

  /** Bindings are the only source of selection; unmapped meshes stay unselectable. */
  getSelectableMeshes(): THREE.Mesh[] {
    return [...this.allMeshes];
  }

  intersect(raycaster: THREE.Raycaster): DeviceAssetIntersection[] {
    return raycaster
      .intersectObjects(this.allMeshes, false)
      .filter((hit) => isVisibleInTree(hit.object))
      .map((hit) => {
        const componentKey = this.getComponentKeyForObject(hit.object);
        if (!componentKey) return null;
        return {
          componentKey,
          object: hit.object,
          point: hit.point,
          distance: hit.distance
        };
      })
      .filter(
        (entry): entry is DeviceAssetIntersection => entry !== null
      );
  }

  setComponentVisible(keyOrAlias: string, visible: boolean): boolean {
    const key = this.resolveComponentKey(keyOrAlias);
    const binding = key ? this.bindings.get(key) : undefined;
    if (!binding || binding.nodes.length === 0) return false;
    for (const node of binding.nodes) {
      node.visible = visible;
    }
    return true;
  }

  isolateComponent(keyOrAlias: string): boolean {
    const key = this.resolveComponentKey(keyOrAlias);
    if (!key || !this.bindings.has(key)) return false;
    for (const binding of this.bindings.values()) {
      const visible = binding.definition.key === key;
      for (const node of binding.nodes) {
        node.visible = visible;
      }
    }
    return true;
  }

  showAll(): void {
    for (const binding of this.bindings.values()) {
      for (const node of binding.nodes) {
        node.visible = true;
      }
    }
  }

  dispose(): void {
    if (!this.root) return;

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    this.root.traverse((object) => {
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

    this.root.removeFromParent();
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
  }
}

/**
 * Loads a manifest-described device model and binds its glTF nodes to the
 * component manifest. Missing models and missing nodes are reported, never
 * substituted with generated boxes.
 */
export async function loadDeviceAsset(
  manifest: DeviceAssetManifest,
  manifestUrl: string,
  options: LoadDeviceAssetOptions = {}
): Promise<LoadedDeviceAsset> {
  const issues: DeviceAssetIssue[] = [];
  const bindings = new Map<string, InternalBinding>();

  for (const component of manifest.components) {
    bindings.set(component.key, emptyBinding(component));

    if (component.status === 'missing') {
      issues.push({
        code: 'COMPONENT_MISSING',
        severity: component.required ? 'warning' : 'info',
        componentKey: component.key,
        message: `${component.label} (${component.key}) has no mapped geometry in this device asset.`
      });
    } else if (component.status === 'unverified') {
      issues.push({
        code: 'COMPONENT_UNVERIFIED',
        severity: 'warning',
        componentKey: component.key,
        message: `${component.label} (${component.key}) is present but not verified.`
      });
    }
  }

  if (manifest.model.role === 'placeholder') {
    issues.push({
      code: 'PLACEHOLDER_ASSET',
      severity: 'warning',
      message: 'This device uses a placeholder asset. Replace it with a licensed real model before presentation.'
    });
  }

  if (manifest.model.status === 'unverified') {
    issues.push({
      code: 'MODEL_UNVERIFIED',
      severity: 'warning',
      message: 'The device model is present but its source or accuracy is not verified.'
    });
  }

  if (
    manifest.model.status === 'missing' ||
    manifest.model.role === 'none' ||
    manifest.model.url === null
  ) {
    issues.push({
      code: 'MODEL_MISSING',
      severity: 'warning',
      message: `No model file is registered for ${manifest.deviceName} (${manifest.deviceId}).`
    });
    return new LoadedDeviceAsset(manifest, manifestUrl, null, bindings, issues);
  }

  let gltf: GLTF;
  try {
    gltf = await loadGltf(
      resolveModelUrl(manifestUrl, manifest.model.url),
      options
    );
  } catch (error) {
    issues.push({
      code: 'MODEL_LOAD_FAILED',
      severity: 'error',
      message: `Failed to load ${manifest.model.url}: ${
        error instanceof Error ? error.message : String(error)
      }`
    });
    return new LoadedDeviceAsset(manifest, manifestUrl, null, bindings, issues);
  }

  const container = new THREE.Group();
  container.name = `device-asset:${manifest.deviceId}`;
  container.add(gltf.scene);

  gltf.scene.scale.setScalar(manifest.model.unitScale);
  gltf.scene.rotation.set(
    THREE.MathUtils.degToRad(manifest.model.rotationDeg[0]),
    THREE.MathUtils.degToRad(manifest.model.rotationDeg[1]),
    THREE.MathUtils.degToRad(manifest.model.rotationDeg[2])
  );
  container.updateMatrixWorld(true);

  let bounds = new THREE.Box3().setFromObject(container, true);
  if (manifest.model.center) {
    const center = bounds.getCenter(new THREE.Vector3());
    container.position.sub(center);
    container.updateMatrixWorld(true);
    bounds = new THREE.Box3().setFromObject(container, true);
  }
  if (manifest.model.ground) {
    container.position.y -= bounds.min.y;
    container.updateMatrixWorld(true);
  }

  for (const component of manifest.components) {
    const binding: InternalBinding = {
      definition: component,
      nodes: [],
      meshes: [],
      runtimeStatus: component.status === 'missing' ? 'missing' : 'unbound'
    };

    if (component.nodes.length === 0) {
      bindings.set(component.key, binding);
      continue;
    }

    const missingNodeNames: string[] = [];
    const emptyNodeNames: string[] = [];
    const meshSet = new Set<THREE.Mesh>();

    for (const nodeName of component.nodes) {
      const node = findNodeByName(container, nodeName);
      if (!node) {
        missingNodeNames.push(nodeName);
        continue;
      }

      tagComponentObject(node, component);
      binding.nodes.push(node);

      const nodeMeshes = collectMeshes(node);
      if (nodeMeshes.length === 0) {
        emptyNodeNames.push(nodeName);
      }

      for (const mesh of nodeMeshes) {
        tagComponentObject(mesh, component);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        meshSet.add(mesh);
      }
    }

    binding.meshes = [...meshSet];

    if (missingNodeNames.length > 0) {
      issues.push({
        code: 'COMPONENT_NODE_MISSING',
        severity: 'error',
        componentKey: component.key,
        message: `${component.label}: glTF node(s) not found: ${missingNodeNames.join(', ')}`
      });
    }
    if (emptyNodeNames.length > 0) {
      issues.push({
        code: 'COMPONENT_NODE_HAS_NO_MESH',
        severity: 'error',
        componentKey: component.key,
        message: `${component.label}: node(s) contain no mesh: ${emptyNodeNames.join(', ')}`
      });
    }
    if (binding.meshes.length === 0) {
      issues.push({
        code: 'COMPONENT_UNBOUND',
        severity: 'warning',
        componentKey: component.key,
        message: `${component.label} is declared in the manifest but no geometry was bound to it.`
      });
      binding.runtimeStatus = 'unbound';
    } else if (missingNodeNames.length > 0 || emptyNodeNames.length > 0) {
      binding.runtimeStatus = 'unverified';
    } else {
      binding.runtimeStatus = component.status;
    }

    bindings.set(component.key, binding);
  }

  return new LoadedDeviceAsset(manifest, manifestUrl, container, bindings, issues);
}

export async function loadDeviceAssetFromUrl(
  manifestUrl: string,
  options: LoadDeviceAssetOptions = {}
): Promise<LoadedDeviceAsset> {
  const manifest = await fetchDeviceAssetManifest(manifestUrl);
  return loadDeviceAsset(manifest, manifestUrl, options);
}
