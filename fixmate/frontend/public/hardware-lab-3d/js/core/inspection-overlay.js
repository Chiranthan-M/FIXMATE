import * as THREE from 'three';

const SHELL_PART_IDS = new Set([
  'frame', 'back_glass', 'display', 'top_shell', 'dust_bin', 'stand',
  'keyboard', 'trackpad', 'camera_island', 'headband', 'earpads', 'controls',
  'kickstand', 'strap', 'build_plate', 'front_lens',
]);

const HAZARD_RULES = {
  battery: { level: 'critical', tag: 'NO PRY · CELL', color: 0xef4444, note: 'Do not pry with metal or bend pouch — thermal runaway risk.' },
  truedepth: { level: 'critical', tag: 'FRAGILE FLEX', color: 0xf43f5e, note: 'Serialized Face ID / IR flex; tearing disables biometrics permanently.' },
  display: { level: 'warn', tag: 'MAX PICK 2mm', color: 0xf59e0b, note: 'Thin OLED / glass border; keep opening pick ≤ 2.0 mm along flex edge.' },
  lidar_flex: { level: 'warn', tag: 'FLEX ZONE', color: 0xf97316, note: 'Delicate under-plate LiDAR & flash ribbon cable.' },
  vol_flex: { level: 'warn', tag: 'SIDE RIBBON', color: 0xf97316, note: 'Side volume flex glued to rail — pry gently after 65°C heat.' },
  btn_flex: { level: 'warn', tag: 'SIDE RIBBON', color: 0xf97316, note: 'Power button flex under frame lip — avoid deep pick insertion.' },
  earpiece: { level: 'warn', tag: 'TOP FLEX', color: 0xf97316, note: 'Top acoustic/ambient sensor flex glued near upper bezel.' },
  camera_modules: { level: 'warn', tag: 'OPTICS / OIS', color: 0xf59e0b, note: 'Floating OIS lens & sensor — never touch glass or force connectors.' },
  magsafe: { level: 'warn', tag: 'THIN COIL', color: 0xf59e0b, note: 'Copper induction foil easily creases during rear-glass separation.' },
  lower_antenna: { level: 'warn', tag: 'COAX CABLE', color: 0xf59e0b, note: 'Fine U.FL RF coaxial plug snaps vertically — lift straight up.' },
  gimbal: { level: 'critical', tag: '3-AXIS FLEX', color: 0xef4444, note: 'Micro-ribbon inside gimbal arm — handle at zero tension.' },
  motor_core: { level: 'warn', tag: 'HV / ROTOR', color: 0xf59e0b, note: 'High-speed brushless assembly — discharge pack before servicing.' },
  psu: { level: 'critical', tag: 'HV MAINS · CAPS', color: 0xef4444, note: 'High-voltage bulk capacitors inside PSU — unplug AC and discharge before handling.' },
  cooling: { level: 'warn', tag: 'THERMAL / LM', color: 0xf97316, note: 'Delicate heatsink fins or liquid-metal TIM — avoid conductive spill onto PCB.' },
  optics: { level: 'critical', tag: 'LENS / FLEX', color: 0xf43f5e, note: 'Precision pancake/Fresnel optical stack — avoid fingerprints & ribbon tears.' },
};

const _v = new THREE.Vector3();
const _box = new THREE.Box3();

function partBox(model, partId) {
  const part = model?.parts?.[partId];
  if (!part || !part.objects?.length) return null;
  _box.makeEmpty();
  for (const obj of part.objects) {
    _box.union(new THREE.Box3().setFromObject(obj));
  }
  return _box.isEmpty() ? null : _box.clone();
}

function worldToScreen(pt, viewer) {
  const projected = pt.clone().project(viewer.camera);
  const inFront = projected.z < 1 && Math.abs(projected.x) <= 0.96 && Math.abs(projected.y) <= 0.96;
  return {
    x: (projected.x * 0.5 + 0.5) * viewer.W,
    y: (-projected.y * 0.5 + 0.5) * viewer.H,
    visible: inFront,
  };
}

/**
 * Manages X-Ray ghost shading, 3D pry-hazard envelopes, spatial screw-length pins,
 * and dynamic thermal / power-rail / short-fault overlays on the active 3D device.
 */
export class LabInspectionOverlay {
  constructor(viewer) {
    this.viewer = viewer;
    this.xray = false;
    this.hazards = false;
    this.screws = false;
    this.faultSim = 'off'; // 'off' | 'thermal' | 'power-rail' | 'short-fault'

    this.origMatState = new WeakMap();
    this.clonedMats = new Set();

    this.hazardGroup = new THREE.Group();
    this.hazardBoxes = [];
    this.simGroup = new THREE.Group();
    this.simPulses = [];
    viewer.scene.add(this.hazardGroup, this.simGroup);
  }

  setXray(on) {
    this.xray = Boolean(on);
    this.applyMaterialOverrides();
    this.viewer.dirty = true;
  }

  setHazards(on) {
    this.hazards = Boolean(on);
    this.rebuildHazards();
    this.viewer.dirty = true;
  }

  setScrewPins(on) {
    this.screws = Boolean(on);
    this.viewer.dirty = true;
  }

  setFaultSim(mode) {
    this.faultSim = mode || 'off';
    this.applyMaterialOverrides();
    this.rebuildSimPulses();
    this.viewer.dirty = true;
  }

  onModelMounted() {
    this.origMatState = new WeakMap();
    this.clearSimGroup();
    this.clearHazardGroup();
    if (this.xray || this.faultSim !== 'off') this.applyMaterialOverrides();
    if (this.hazards) this.rebuildHazards();
    if (this.faultSim !== 'off') this.rebuildSimPulses();
  }

  dispose() {
    this.clearHazardGroup();
    this.clearSimGroup();
    this.clonedMats.forEach((m) => m.dispose?.());
    this.clonedMats.clear();
  }

  _ensureUniqueMaterial(mesh) {
    if (!mesh.material) return null;
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map((m) => this._cloneAndTrack(m));
      return mesh.material;
    }
    mesh.material = this._cloneAndTrack(mesh.material);
    return [mesh.material];
  }

  _cloneAndTrack(mat) {
    if (this.origMatState.has(mat)) return mat;
    const clone = mat.clone();
    this.clonedMats.add(clone);
    this.origMatState.set(clone, {
      transparent: clone.transparent,
      opacity: clone.opacity,
      depthWrite: clone.depthWrite,
      color: clone.color ? clone.color.clone() : null,
      emissive: clone.emissive ? clone.emissive.clone() : null,
      emissiveIntensity: clone.emissiveIntensity ?? 0,
    });
    return clone;
  }

  applyMaterialOverrides() {
    const model = this.viewer.model;
    if (!model) return;

    for (const [partId, part] of Object.entries(model.parts || {})) {
      const isShell = SHELL_PART_IDS.has(partId) || part.side === 'front' || part.side === 'back' || part.side === 'edge';
      const thermalSpec = this._partFaultTint(partId);

      for (const root of part.objects || []) {
        root.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const mats = this._ensureUniqueMaterial(obj) || [];
          for (const mat of mats) {
            const orig = this.origMatState.get(mat);
            if (!orig) continue;

            // Restore baseline first
            mat.transparent = orig.transparent;
            mat.opacity = orig.opacity;
            mat.depthWrite = orig.depthWrite;
            if (orig.color && mat.color) mat.color.copy(orig.color);
            if (orig.emissive && mat.emissive) mat.emissive.copy(orig.emissive);
            if ('emissiveIntensity' in mat) mat.emissiveIntensity = orig.emissiveIntensity;

            if (this.xray && isShell && partId !== 'camera_modules') {
              mat.transparent = true;
              mat.opacity = partId === 'frame' ? 0.22 : 0.14;
              mat.depthWrite = false;
            }

            if (thermalSpec && mat.emissive) {
              mat.emissive.setHex(thermalSpec.emissive);
              mat.emissiveIntensity = thermalSpec.intensity;
              if (mat.color && thermalSpec.tint) {
                mat.color.lerp(new THREE.Color(thermalSpec.tint), 0.35);
              }
            }
          }
        });
      }
    }
  }

  _partFaultTint(partId) {
    if (this.faultSim === 'off') return null;
    if (this.faultSim === 'thermal') {
      if (partId === 'logic_board' || partId === 'motor_core') return { emissive: 0xdc2626, intensity: 0.72, tint: 0xff5a36 };
      if (partId === 'vapor_chamber' || partId === 'cooling') return { emissive: 0xf97316, intensity: 0.55, tint: 0xfb923c };
      if (partId === 'battery') return { emissive: 0xd97706, intensity: 0.38, tint: 0xfbbf24 };
      if (partId === 'frame' || partId === 'back_glass') return { emissive: 0x0284c7, intensity: 0.14 };
      return null;
    }
    if (this.faultSim === 'power-rail') {
      if (partId === 'usbc' || partId === 'psu' || partId === 'magsafe') return { emissive: 0x06b6d4, intensity: 0.65, tint: 0x38bdf8 };
      if (partId === 'battery') return { emissive: 0x10b981, intensity: 0.5, tint: 0x34d399 };
      if (partId === 'logic_board') return { emissive: 0x3b82f6, intensity: 0.58, tint: 0x60a5fa };
      if (partId === 'display' || partId === 'motor_core') return { emissive: 0x6366f1, intensity: 0.35 };
      return null;
    }
    if (this.faultSim === 'short-fault') {
      if (partId === 'logic_board' || partId === 'usbc') return { emissive: 0xef4444, intensity: 0.85, tint: 0xff3b30 };
      if (partId === 'battery') return { emissive: 0xf59e0b, intensity: 0.52, tint: 0xf59e0b };
      return null;
    }
    return null;
  }

  clearHazardGroup() {
    while (this.hazardGroup.children.length) {
      const ch = this.hazardGroup.children.pop();
      ch.geometry?.dispose?.();
      ch.material?.dispose?.();
    }
    this.hazardBoxes = [];
  }

  rebuildHazards() {
    this.clearHazardGroup();
    const model = this.viewer.model;
    if (!this.hazards || !model) return;

    this.viewer.holder.updateMatrixWorld(true);
    for (const [partId, rule] of Object.entries(HAZARD_RULES)) {
      const bx = partBox(model, partId);
      if (!bx) continue;
      const center = bx.getCenter(new THREE.Vector3());
      const size = bx.getSize(new THREE.Vector3()).addScalar(0.9);
      const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x, size.y, size.z));
      const wireMat = new THREE.LineBasicMaterial({
        color: rule.color,
        transparent: true,
        opacity: 0.88,
      });
      const wire = new THREE.LineSegments(wireGeo, wireMat);
      wire.position.copy(center);
      wire.renderOrder = 6;
      this.hazardGroup.add(wire);
      this.hazardBoxes.push({ partId, rule, mesh: wire, center });
    }
  }

  syncHazardPositions() {
    if (!this.hazards || !this.viewer.model) return;
    this.viewer.holder.updateMatrixWorld(true);
    for (const entry of this.hazardBoxes) {
      const bx = partBox(this.viewer.model, entry.partId);
      if (!bx) {
        entry.mesh.visible = false;
        continue;
      }
      entry.mesh.visible = true;
      const center = bx.getCenter(entry.center);
      entry.mesh.position.copy(center);
    }
  }

  clearSimGroup() {
    while (this.simGroup.children.length) {
      const ch = this.simGroup.children.pop();
      ch.geometry?.dispose?.();
      ch.material?.dispose?.();
    }
    this.simPulses = [];
  }

  rebuildSimPulses() {
    this.clearSimGroup();
    const model = this.viewer.model;
    if (this.faultSim === 'off' || !model) return;

    this.viewer.holder.updateMatrixWorld(true);
    const waypoints = [];
    const order = this.faultSim === 'thermal'
      ? ['logic_board', 'vapor_chamber', 'cooling', 'battery']
      : ['usbc', 'psu', 'magsafe', 'battery', 'logic_board', 'display', 'motor_core'];

    for (const id of order) {
      const bx = partBox(model, id);
      if (bx) waypoints.push(bx.getCenter(new THREE.Vector3()));
    }
    if (waypoints.length < 2) return;

    const lineColor = this.faultSim === 'power-rail' ? 0x38bdf8 : this.faultSim === 'short-fault' ? 0xef4444 : 0xf97316;
    const curve = new THREE.CatmullRomCurve3(waypoints);
    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.55, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: 0.65,
      depthTest: false,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.renderOrder = 7;
    this.simGroup.add(tube);

    const orbGeo = new THREE.SphereGeometry(1.45, 14, 14);
    for (let i = 0; i < 3; i++) {
      const orbMat = new THREE.MeshBasicMaterial({
        color: this.faultSim === 'power-rail' ? 0x7dd3fc : 0xfca5a5,
        depthTest: false,
      });
      const orb = new THREE.Mesh(orbGeo.clone(), orbMat);
      orb.renderOrder = 8;
      this.simGroup.add(orb);
      this.simPulses.push({ mesh: orb, curve, offset: i / 3 });
    }
    orbGeo.dispose();
  }

  tick(now) {
    if (this.hazards && this.hazardBoxes.length) {
      const pulse = 0.52 + 0.45 * Math.abs(Math.sin(now * 0.004));
      for (const entry of this.hazardBoxes) {
        entry.mesh.material.opacity = pulse;
      }
      this.viewer.dirty = true;
    }

    if (this.faultSim !== 'off' && this.simPulses.length) {
      const speed = this.faultSim === 'short-fault' ? 0.00075 : 0.00038;
      for (const p of this.simPulses) {
        const u = (now * speed + p.offset) % 1;
        p.curve.getPointAt(u, _v);
        p.mesh.position.copy(_v);
      }
      if (this.faultSim === 'short-fault') {
        const flash = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.01));
        this.applyFaultPulse(flash);
      }
      this.viewer.dirty = true;
    }
  }

  applyFaultPulse(strength) {
    const model = this.viewer.model;
    if (!model) return;
    for (const partId of ['logic_board', 'usbc']) {
      const part = model.parts?.[partId];
      if (!part) continue;
      for (const root of part.objects || []) {
        root.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if (mat.emissive) mat.emissiveIntensity = 0.35 + strength * 0.85;
          }
        });
      }
    }
  }

  getProjectedHazards() {
    const model = this.viewer.model;
    if (!this.hazards || !model) return [];
    const out = [];
    for (const entry of this.hazardBoxes) {
      const bx = partBox(model, entry.partId);
      if (!bx) continue;
      const pt = bx.getCenter(new THREE.Vector3());
      const scr = worldToScreen(pt, this.viewer);
      if (scr.visible) {
        out.push({
          partId: entry.partId,
          tag: entry.rule.tag,
          level: entry.rule.level,
          note: entry.rule.note,
          x: scr.x,
          y: scr.y,
        });
      }
    }
    return out;
  }

  getProjectedScrewPins() {
    const model = this.viewer.model;
    if (!this.screws || !model) return [];
    this.viewer.holder.updateMatrixWorld(true);

    const specList = [];
    const parts = model.parts || {};
    const maker = String(model.group?.name || '');
    const isApple = maker.includes('apple-');

    const pushCorners = (partId, entries) => {
      const bx = partBox(model, partId);
      if (!bx) return;
      const size = bx.getSize(new THREE.Vector3());
      const center = bx.getCenter(new THREE.Vector3());
      for (const e of entries) {
        const pt = new THREE.Vector3(
          center.x + e.rx * size.x * 0.42,
          center.y + e.ry * size.y * 0.42,
          center.z + e.rz * size.z * 0.45,
        );
        specList.push({ ...e, pt });
      }
    };

    if (parts.pentalobe_screws) {
      pushCorners('pentalobe_screws', [
        { id: 'sc-p2-l', label: 'P2 · 6.8mm', warn: false, note: 'Bottom security Pentalobe (Left)', rx: -0.65, ry: 0, rz: 0 },
        { id: 'sc-p2-r', label: 'P2 · 6.8mm', warn: false, note: 'Bottom security Pentalobe (Right)', rx: 0.65, ry: 0, rz: 0 },
      ]);
    }
    if (parts.logic_board) {
      pushCorners('logic_board', [
        { id: 'sc-pcb-1', label: isApple ? 'Y000 · 1.2mm ⚠' : 'PH00 · 1.4mm ⚠', warn: true, note: 'Long-screw damage risk: do NOT swap with 1.8mm bracket screw.', rx: -0.7, ry: 0.7, rz: -0.5 },
        { id: 'sc-pcb-2', label: isApple ? 'Y000 · 1.4mm' : 'PH00 · 1.6mm', warn: false, note: 'Upper shield standoff screw.', rx: 0.7, ry: -0.6, rz: -0.5 },
      ]);
    }
    if (parts.battery) {
      pushCorners('battery', [
        { id: 'sc-bat-1', label: isApple ? '3IP · 1.1mm' : 'PH00 · 1.5mm', warn: false, note: 'Battery B2B cowling retainer screw.', rx: -0.6, ry: 0.6, rz: -0.5 },
      ]);
    }
    if (parts.display) {
      pushCorners('display', [
        { id: 'sc-disp-1', label: isApple ? '3IP · 1.3mm' : 'PH00 · 1.6mm', warn: false, note: 'Display flex bracket screw.', rx: -0.55, ry: -0.35, rz: 0.5 },
      ]);
    } else if (parts.frame) {
      pushCorners('frame', [
        { id: 'sc-frm-1', label: 'T5 · 3.2mm', warn: false, note: 'Primary enclosure fastener.', rx: -0.7, ry: 0.7, rz: -0.5 },
        { id: 'sc-frm-2', label: 'T5 · 3.2mm', warn: false, note: 'Primary enclosure fastener.', rx: 0.7, ry: -0.7, rz: -0.5 },
      ]);
    }

    const projected = [];
    for (const item of specList) {
      const scr = worldToScreen(item.pt, this.viewer);
      if (scr.visible) {
        projected.push({
          id: item.id,
          label: item.label,
          warn: item.warn,
          note: item.note,
          x: scr.x,
          y: scr.y,
        });
      }
    }
    return projected;
  }
}
