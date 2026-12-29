import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getDevice, type Lab3DBuiltModel } from '../../renderer/lab3d/registry.js';
import { createLab3DStudioEnv, resolveLab3DDeviceId } from '../../renderer/lab3dStudioEnv';

export type DiagnosticCameraPreset = 'hero' | 'front' | 'side' | 'top';

interface Props {
  deviceId: string;
  explode?: number;
  cameraPreset?: DiagnosticCameraPreset;
  selectedComponentKey?: string;
  isolatedComponentKey?: string | null;
  statusOverlayMap?: Record<string, string>;
  candidateKeys?: string[];
  focusNonce?: number;
  resetNonce?: number;
  onSelectComponent?: (componentKey: string) => void;
}

/**
 * Canonical mapping between FixMate diagnostic keys (subsystems / BOM IDs)
 * and hardware-lab-3d part IDs across phones, laptops, consoles, and audio.
 */
const DIAG_TO_LAB_PARTS: Array<{ match: RegExp; labIds: string[] }> = [
  { match: /batt|cell|bms|power/, labIds: ['battery', 'bms'] },
  { match: /magsafe|wireless|qi|inductive|coil/, labIds: ['magsafe', 'back_glass'] },
  { match: /charg|usbc|usb-c|usb|port|lightning/, labIds: ['usbc', 'lower_antenna'] },
  { match: /motherboard|logic|pcb|mainboard|soc|nand|board|motor_core/, labIds: ['logic_board', 'sim_esim', 'motor_core'] },
  { match: /display|screen|oled|lcd|panel|digitizer/, labIds: ['display'] },
  { match: /truedepth|faceid|front[-_]?cam|earpiece/, labIds: ['truedepth', 'earpiece'] },
  { match: /lidar|flash/, labIds: ['lidar_flex', 'camera_island'] },
  { match: /camera|lens|telephoto|periscope|sensor[-_]?array/, labIds: ['camera_modules', 'camera_island'] },
  { match: /speaker|audio|mic|sound|earpad/, labIds: ['speaker', 'earpiece', 'earbuds', 'earpads'] },
  { match: /taptic|haptic|vibrat/, labIds: ['taptic'] },
  { match: /cool|thermal|fan|vapor|heatsink|hepa|cyclone/, labIds: ['cooling', 'vapor_chamber', 'hepa_filter', 'cyclones'] },
  { match: /ssd|storage|nvme/, labIds: ['ssd'] },
  { match: /keyboard|keycap/, labIds: ['keyboard'] },
  { match: /trackpad|touchpad/, labIds: ['trackpad'] },
  { match: /hinge/, labIds: ['hinge'] },
  { match: /control|stick|trigger|button|vol|side[-_]?btn|action/, labIds: ['controls', 'side_btn', 'volume_btns', 'action_btn', 'camera_control'] },
  { match: /antenna|5g|rf|wifi/, labIds: ['antenna_5g', 'lower_antenna'] },
  { match: /back[-_]?glass|rear|cover|housing|bin/, labIds: ['back_glass', 'dust_bin'] },
  { match: /frame|midplate|chassis|enclosure|bezel|rail|screw/, labIds: ['frame', 'pentalobe_screws'] },
];

const LAB_TO_DEFAULT_DIAG: Record<string, string> = {
  battery: 'battery',
  logic_board: 'motherboard',
  display: 'display',
  usbc: 'charging-port',
  camera_modules: 'camera',
  camera_island: 'camera',
  truedepth: 'truedepth',
  frame: 'frame',
  back_glass: 'back-glass',
  magsafe: 'wireless-charging',
  speaker: 'speaker',
  earpiece: 'earpiece',
  taptic: 'taptic',
  cooling: 'cooling',
  vapor_chamber: 'cooling',
  ssd: 'ssd',
  keyboard: 'keyboard',
  trackpad: 'trackpad',
  hinge: 'hinge',
  controls: 'controls',
};

function resolveMatchingLabIds(diagKey: string, availablePartIds: string[]): Set<string> {
  const normalized = diagKey.toLowerCase().trim();
  const matched = new Set<string>();
  if (availablePartIds.includes(normalized)) matched.add(normalized);
  const underscore = normalized.replace(/-/g, '_');
  if (availablePartIds.includes(underscore)) matched.add(underscore);

  for (const rule of DIAG_TO_LAB_PARTS) {
    if (rule.match.test(normalized)) {
      for (const lid of rule.labIds) {
        if (availablePartIds.includes(lid)) matched.add(lid);
      }
    }
  }
  return matched;
}

function mapLabPartToDiagKey(partId: string, candidateKeys: string[]): string {
  const direct = candidateKeys.find((k) => k === partId || k.replace(/-/g, '_') === partId);
  if (direct) return direct;

  for (const rule of DIAG_TO_LAB_PARTS) {
    if (rule.labIds.includes(partId)) {
      const candidate = candidateKeys.find((k) => rule.match.test(k.toLowerCase()));
      if (candidate) return candidate;
    }
  }
  return LAB_TO_DEFAULT_DIAG[partId] || partId.replace(/_/g, '-');
}

function getCameraDirectionForPreset(preset: DiagnosticCameraPreset): THREE.Vector3 {
  switch (preset) {
    case 'front':
      return new THREE.Vector3(0.08, 0.04, 1.0).normalize();
    case 'side':
      return new THREE.Vector3(0.98, 0.08, 0.22).normalize();
    case 'top':
      return new THREE.Vector3(0.14, 0.96, 0.26).normalize();
    case 'hero':
    default:
      return new THREE.Vector3(0.46, 0.16, 0.87).normalize();
  }
}

const STATUS_TINT_COLORS: Record<string, { color: number; intensity: number }> = {
  CONFIRMED_FAILED: { color: 0xe11d48, intensity: 0.45 },
  SUSPECTED: { color: 0xd97706, intensity: 0.36 },
  HEALTHY_PASSED: { color: 0x059669, intensity: 0.22 },
};

interface MeshRecord {
  mesh: THREE.Mesh;
  partId: string;
  origMat: THREE.Material | THREE.Material[];
  clonedMats: THREE.Material[];
}

export const DiagnosticHardwareStage3D: React.FC<Props> = ({
  deviceId,
  explode = 0.35,
  cameraPreset = 'hero',
  selectedComponentKey = 'battery',
  isolatedComponentKey = null,
  statusOverlayMap = {},
  candidateKeys = [],
  focusNonce = 0,
  resetNonce = 0,
  onSelectComponent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredPart, setHoveredPart] = useState<{ id: string; label: string } | null>(null);

  const builtRef = useRef<Lab3DBuiltModel | null>(null);
  const meshRecordsRef = useRef<MeshRecord[]>([]);
  const candidateKeysRef = useRef<string[]>(candidateKeys);
  const onSelectRef = useRef(onSelectComponent);
  const explodeRef = useRef(explode);
  const fitDistRef = useRef(360);
  const cameraTargetGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  candidateKeysRef.current = candidateKeys;
  onSelectRef.current = onSelectComponent;
  explodeRef.current = explode;

  // Build & manage WebGL scene whenever deviceId changes
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    Object.assign(renderer.domElement.style, {
      display: 'block',
      width: '100%',
      height: '100%',
      outline: 'none',
    });
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createLab3DStudioEnv(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.78;

    const camera = new THREE.PerspectiveCamera(28, 1, 1, 4000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.minDistance = 85;
    controls.maxDistance = 900;

    // Cancel auto-glide cleanly if user grabs controls
    const cancelGlide = () => {
      cameraTargetGoalRef.current = null;
    };
    controls.addEventListener('start', cancelGlide);

    const key = new THREE.DirectionalLight(0xfff4e6, 2.5);
    key.position.set(-140, 180, 170);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd9e8ff, 0.9);
    rim.position.set(150, 90, -180);
    scene.add(rim);
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0x20242c, 0.28));

    const resolvedId = resolveLab3DDeviceId(deviceId);
    const def = getDevice(resolvedId);
    const built = def.build({ finish: def.defaultFinish });
    built.setExplode(explodeRef.current);
    builtRef.current = built;
    scene.add(built.group);

    // Subtle soft studio contact disc below the hardware stackup
    const groundY = -Math.max(built.h, built.w) * 0.56 - 10;
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(Math.max(built.w, built.d) * 0.95, 48),
      new THREE.MeshBasicMaterial({
        color: 0x18181b,
        transparent: true,
        opacity: 0.075,
        depthWrite: false,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = groundY;
    scene.add(shadowDisc);

    // Index all part meshes & clone materials once for non-destructive diagnostic overlay
    const records: MeshRecord[] = [];
    const cloneMat = (m: THREE.Material) => m.clone();

    built.group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      let cur: THREE.Object3D | null = obj;
      let partId = '';
      while (cur && cur !== built.group) {
        if (cur.userData?.partId) {
          partId = String(cur.userData.partId);
          break;
        }
        cur = cur.parent;
      }
      if (!partId) partId = 'frame';

      const origMat = obj.material;
      const clonedList = Array.isArray(origMat) ? origMat.map(cloneMat) : [cloneMat(origMat)];
      obj.material = Array.isArray(origMat) ? clonedList : clonedList[0];
      obj.userData.__labPartId = partId;
      records.push({ mesh: obj, partId, origMat, clonedMats: clonedList });
    });

    meshRecordsRef.current = records;

    const radius = 0.52 * Math.hypot(built.w, built.h, built.d);

    let width = Math.max(2, container.clientWidth);
    let height = Math.max(2, container.clientHeight);
    const fitDistance = () => {
      const vf = (camera.fov * Math.PI) / 180;
      const tanV = Math.tan(vf / 2);
      const tanH = tanV * (width / height);
      const dV = radius / Math.sin(Math.atan(tanV));
      const dH = radius / Math.sin(Math.atan(tanH));
      return Math.max(dV, dH) * 1.24;
    };

    const updateSize = () => {
      width = Math.max(2, container.clientWidth);
      height = Math.max(2, container.clientHeight);
      fitDistRef.current = fitDistance();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    updateSize();

    const dir = getCameraDirectionForPreset(cameraPreset);
    camera.position.copy(dir.multiplyScalar(fitDistance()));
    controls.target.set(0, 0, 0);
    controls.update();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    // Raycaster for hover tooltip & click-to-select component
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downPos: { x: number; y: number } | null = null;

    const pickPartId = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(
        records.filter((r) => r.mesh.visible).map((r) => r.mesh),
        false
      );
      if (hits.length === 0) return null;
      return (hits[0].object.userData.__labPartId as string) || null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (moved > 5) return; // Was an orbit drag, not a click
      const hitPartId = pickPartId(e.clientX, e.clientY);
      if (hitPartId && onSelectRef.current) {
        onSelectRef.current(mapLabPartToDiagKey(hitPartId, candidateKeysRef.current));
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const hitPartId = pickPartId(e.clientX, e.clientY);
      if (!hitPartId) {
        setHoveredPart((prev) => (prev ? null : prev));
        renderer.domElement.style.cursor = 'grab';
        return;
      }
      renderer.domElement.style.cursor = 'pointer';
      const meta = built.parts?.[hitPartId];
      const label = meta?.name || hitPartId.replace(/_/g, ' ');
      setHoveredPart((prev) => (prev?.id === hitPartId ? prev : { id: hitPartId, label }));
    };

    const onPointerLeave = () => {
      setHoveredPart(null);
      renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    let currentExplode = explodeRef.current;
    let rafId = 0;
    let lastTime = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = lastTime ? Math.max(0, Math.min(0.05, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      const targetExp = explodeRef.current;
      if (Math.abs(targetExp - currentExplode) > 0.0005) {
        currentExplode += (targetExp - currentExplode) * (1 - Math.exp(-dt * 12));
        built.setExplode(currentExplode);
      } else if (currentExplode !== targetExp) {
        currentExplode = targetExp;
        built.setExplode(currentExplode);
      }

      if (cameraTargetGoalRef.current) {
        const lerpAlpha = 1 - Math.exp(-dt * 8);
        camera.position.lerp(cameraTargetGoalRef.current.pos, lerpAlpha);
        controls.target.lerp(cameraTargetGoalRef.current.target, lerpAlpha);
        if (camera.position.distanceTo(cameraTargetGoalRef.current.pos) < 0.8) {
          cameraTargetGoalRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', cancelGlide);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);

      for (const rec of records) {
        rec.clonedMats.forEach((m) => m.dispose());
      }
      shadowDisc.geometry.dispose();
      (shadowDisc.material as THREE.Material).dispose();
      built.dispose();
      envTex.dispose();
      renderer.dispose();
      meshRecordsRef.current = [];
      builtRef.current = null;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [deviceId]);

  // Apply diagnostic status highlights + selection glow + isolation transparency
  useEffect(() => {
    const built = builtRef.current;
    const records = meshRecordsRef.current;
    if (!built || records.length === 0) return;

    const availablePartIds = Array.from(new Set(records.map((r) => r.partId)));

    // Build labPartId -> highest-priority diagnostic status map
    const partStatus: Record<string, string> = {};
    const priority = { CONFIRMED_FAILED: 3, SUSPECTED: 2, HEALTHY_PASSED: 1 };
    for (const [diagKey, status] of Object.entries(statusOverlayMap)) {
      const rank = priority[status as keyof typeof priority] || 0;
      if (!rank) continue;
      for (const pid of resolveMatchingLabIds(diagKey, availablePartIds)) {
        const curRank = priority[partStatus[pid] as keyof typeof priority] || 0;
        if (rank > curRank) partStatus[pid] = status;
      }
    }

    const selectedLabIds = selectedComponentKey
      ? resolveMatchingLabIds(selectedComponentKey, availablePartIds)
      : new Set<string>();
    const isolatedLabIds = isolatedComponentKey
      ? resolveMatchingLabIds(isolatedComponentKey, availablePartIds)
      : null;

    for (const rec of records) {
      const isSelected = selectedLabIds.has(rec.partId);
      const isIsolatedMatch = !isolatedLabIds || isolatedLabIds.size === 0 || isolatedLabIds.has(rec.partId);
      const status = partStatus[rec.partId];
      const tint = status ? STATUS_TINT_COLORS[status] : null;

      const origList = Array.isArray(rec.origMat) ? rec.origMat : [rec.origMat];
      rec.clonedMats.forEach((mat, idx) => {
        const orig = origList[idx] || origList[0];
        const m = mat as THREE.MeshStandardMaterial;
        const o = orig as THREE.MeshStandardMaterial;

        if ('emissive' in m && m.emissive && 'emissive' in o && o.emissive) {
          if (tint) {
            m.emissive.setHex(tint.color);
            m.emissiveIntensity = isSelected ? Math.min(0.65, tint.intensity + 0.18) : tint.intensity;
          } else if (isSelected) {
            m.emissive.setHex(0x3b82f6);
            m.emissiveIntensity = 0.28;
          } else {
            m.emissive.copy(o.emissive);
            m.emissiveIntensity = o.emissiveIntensity ?? 1;
          }
        }

        if (isolatedLabIds && isolatedLabIds.size > 0) {
          if (isIsolatedMatch) {
            m.transparent = o.transparent;
            m.opacity = o.opacity;
            m.depthWrite = o.depthWrite;
          } else {
            m.transparent = true;
            m.opacity = 0.1;
            m.depthWrite = false;
          }
        } else {
          m.transparent = o.transparent;
          m.opacity = o.opacity;
          m.depthWrite = o.depthWrite;
        }
        m.needsUpdate = true;
      });
    }
  }, [deviceId, selectedComponentKey, isolatedComponentKey, statusOverlayMap]);

  // Smoothly fly camera to preset when cameraPreset or resetNonce changes
  useEffect(() => {
    const built = builtRef.current;
    if (!built) return;
    const dir = getCameraDirectionForPreset(cameraPreset);
    const dist = fitDistRef.current * (1 + explodeRef.current * 0.14);
    cameraTargetGoalRef.current = {
      pos: dir.multiplyScalar(dist),
      target: new THREE.Vector3(0, 0, 0),
    };
  }, [cameraPreset, resetNonce]);

  // Smoothly aim toward focused component when focusNonce increments
  useEffect(() => {
    if (!focusNonce) return;
    const built = builtRef.current;
    const records = meshRecordsRef.current;
    if (!built || records.length === 0) return;

    const availablePartIds = Array.from(new Set(records.map((r) => r.partId)));
    const matched = resolveMatchingLabIds(selectedComponentKey, availablePartIds);
    const primaryId = Array.from(matched)[0];
    if (!primaryId) return;

    const box = new THREE.Box3();
    for (const r of records) {
      if (r.partId === primaryId) box.expandByObject(r.mesh);
    }
    const center = box.isEmpty() ? new THREE.Vector3(0, 0, 0) : box.getCenter(new THREE.Vector3());

    const meta = built.parts?.[primaryId];
    const rawDir = meta?.viewDir
      ? new THREE.Vector3(meta.viewDir[0], meta.viewDir[1], meta.viewDir[2]).normalize()
      : getCameraDirectionForPreset('hero');
    // Keep at least an oblique side angle so internal exploded layers remain clearly visible
    const dirVec = new THREE.Vector3(
      Math.abs(rawDir.x) < 0.45 ? (rawDir.x >= 0 ? 0.52 : -0.52) : rawDir.x,
      rawDir.y * 0.7 + 0.12,
      Math.abs(rawDir.z) < 0.55 ? (rawDir.z >= 0 ? 0.72 : -0.72) : rawDir.z
    ).normalize();
    const dist = fitDistRef.current * 1.06;
    cameraTargetGoalRef.current = {
      pos: center.clone().add(dirVec.multiplyScalar(dist)),
      target: center,
    };
  }, [focusNonce, selectedComponentKey]);

  return (
    <div className="relative w-full h-full select-none">
      <div ref={containerRef} className="w-full h-full" />

      {hoveredPart && (
        <div className="pointer-events-none absolute bottom-20 left-4 z-20 rounded-full border border-studio-border bg-white/95 px-3 py-1 text-[11px] font-medium text-studio-text shadow-sm backdrop-blur-md">
          <span className="font-mono text-[10px] uppercase text-studio-accent mr-1.5">Part</span>
          <span>{hoveredPart.label}</span>
        </div>
      )}
    </div>
  );
};
