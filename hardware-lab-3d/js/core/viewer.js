import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildLabScene } from './labscene.js';
import { LabInspectionOverlay } from './inspection-overlay.js';

export const VIEWS = {
  iso: [0.62, 0.26, 0.92],
  backIso: [-0.66, 0.24, -0.88],
  front: [0, 0.04, 1],
  back: [0, 0.04, -1],
  sideRight: [1, 0.08, 0.22],
  bottom: [0.08, -1, 0.28],
};

const HILITE = 0xff6a2b;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Photo-studio softbox + dark contrast cards baked into a PMREM environment map. */
export function studioEnv(renderer) {
  const sc = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(60, 40, 60),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.96, 1.0), side: THREE.BackSide }),
  );
  sc.add(room);

  const panel = (w, h, x, y, z, k, tint = [1, 1, 1]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(tint[0] * k, tint[1] * k, tint[2] * k),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sc.add(m);
  };

  panel(24, 14, 0, 26, 6, 4.0, [1.0, 0.98, 0.95]);     // overhead softbox
  panel(14, 22, -22, 10, 14, 5.2, [1.0, 0.96, 0.9]);   // front-left key strip
  panel(12, 24, 22, 8, -16, 4.2, [0.88, 0.94, 1.0]);   // cool back-right rim strip
  panel(16, 14, 0, -24, 12, 2.0, [0.92, 0.95, 1.0]);   // subtle bounce fill

  // Dark contrast cards make brushed titanium rails & camera rings read as crisp metal
  const darkCard = (w, h, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.06, 0.08), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sc.add(m);
  };
  darkCard(8, 28, 26, 4, 12);
  darkCard(8, 28, -26, -2, -10);
  darkCard(22, 6, 4, 8, 27);
  darkCard(22, 6, -4, 6, -27);

  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(sc, 0.025).texture;
  pm.dispose();
  sc.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return tex;
}

export class Viewer {
  constructor(container) {
    this.el = container;
    this.handlers = {};
    this.autoRotate = true;
    this.viewName = 'iso';
    this.focusId = null;
    this.locked = false;
    this.frame = { top: 0, right: 0, bottom: 0, left: 0 };

    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 0.98;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    Object.assign(r.domElement.style, { display: 'block', width: '100%', height: '100%', touchAction: 'none', outline: 'none' });
    container.appendChild(r.domElement);

    const scene = (this.scene = new THREE.Scene());
    scene.environment = studioEnv(r);
    scene.environmentIntensity = 0.6;
    this.camera = new THREE.PerspectiveCamera(28, 1, 1, 4000);

    const key = (this.key = new THREE.DirectionalLight(0xfff4e6, 2.4));
    key.castShadow = true;
    key.position.set(-140, 180, 170);
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.08;
    key.shadow.camera.left = key.shadow.camera.bottom = -130;
    key.shadow.camera.right = key.shadow.camera.top = 130;
    key.shadow.camera.near = 60;
    key.shadow.camera.far = 600;
    scene.add(key, key.target);

    const rim = (this.rim = new THREE.DirectionalLight(0xd9e8ff, 0.68));
    rim.position.set(150, 90, -180);
    scene.add(rim);

    scene.add(new THREE.HemisphereLight(0xfff8ee, 0x20242c, 0.18));

    // Studio floor shadow catcher below the phone (hidden when workbench env is active)
    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(900, 900),
      new THREE.ShadowMaterial({ opacity: 0.28, color: 0x05070c }),
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -95;
    this.ground.receiveShadow = true;
    scene.add(this.ground);

    this.holder = new THREE.Group();
    scene.add(this.holder);

    const mkBox = (fill, line) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshBasicMaterial({ color: HILITE, transparent: true, opacity: fill, depthWrite: false }),
      );
      const e = new THREE.LineSegments(
        new THREE.EdgesGeometry(m.geometry),
        new THREE.LineBasicMaterial({ color: HILITE, transparent: true, opacity: line }),
      );
      m.raycast = e.raycast = () => {};
      g.add(m, e);
      g.visible = false;
      g.renderOrder = 5;
      return g;
    };
    this.hoverBox = mkBox(0.08, 0.72);
    this.selBox = mkBox(0.16, 1.0);
    scene.add(this.hoverBox, this.selBox);
    this.overlay = new LabInspectionOverlay(this);

    const c = (this.controls = new OrbitControls(this.camera, r.domElement));
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.rotateSpeed = 0.82;
    c.zoomSpeed = 0.9;
    c.panSpeed = 0.8;
    c.minDistance = 85;
    c.maxDistance = 540;
    c.addEventListener('change', () => { this.dirty = true; });
    c.addEventListener('start', () => { this.dragging = true; this.anim = null; });
    c.addEventListener('end', () => { this.dragging = false; });

    this.env = buildLabScene(this);

    this.ray = new THREE.Raycaster();
    this.ptr = new THREE.Vector2();
    this.ptrPx = { x: 0, y: 0 };
    const dom = r.domElement;
    dom.addEventListener('pointermove', (e) => { this._setPtr(e); this.pickDirty = true; });
    dom.addEventListener('pointerleave', () => { this.pickDirty = false; this._setHover(null); });
    dom.addEventListener('pointerdown', (e) => { this.down = { x: e.clientX, y: e.clientY }; });
    dom.addEventListener('pointerup', (e) => {
      if (!this.down) return;
      const dist = Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y);
      this.down = null;
      if (dist > 6 || this.locked) return;
      this._setPtr(e);
      const hit = this._pick();
      this._emit('select', hit ? { id: hit.id } : null);
    });

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  on(name, fn) {
    (this.handlers[name] ||= []).push(fn);
    return this;
  }

  _emit(name, payload) {
    (this.handlers[name] || []).forEach((fn) => fn(payload));
  }

  _setPtr(e) {
    const b = this.renderer.domElement.getBoundingClientRect();
    this.ptrPx = { x: e.clientX - b.left, y: e.clientY - b.top };
    this.ptr.set((this.ptrPx.x / b.width) * 2 - 1, -(this.ptrPx.y / b.height) * 2 + 1);
  }

  resize() {
    const w = Math.max(2, this.el.clientWidth);
    const h = Math.max(2, this.el.clientHeight);
    this.W = w;
    this.H = h;
    this.renderer.setSize(w, h, false);
    this._applyFrame();
    this.dirty = true;
  }

  setFrame(f = {}) {
    Object.assign(this.frame, f);
    this._applyFrame();
    if (this.model) this._goto(this._viewPose(this.viewName), 0);
    this.dirty = true;
  }

  _applyFrame() {
    const { W, H, frame: f, camera } = this;
    camera.aspect = W / H;
    const dx = (f.left - f.right) / 2;
    const dy = (f.top - f.bottom) / 2;
    if (dx || dy) camera.setViewOffset(W, H, -dx, -dy, W, H);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  mount(model) {
    if (this.model) {
      this.holder.remove(this.model.group);
      this.model.dispose();
    }
    this.model = model;
    this.holder.add(model.group);
    // Rest upright phone just above the ESD workbench mat (y = 0)
    model.group.position.set(0, model.h / 2 + 1.5, 0);
    model.group.updateMatrixWorld(true);
    this.center = new THREE.Vector3(0, model.h * 0.48, 0);
    this.radius = 0.52 * Math.hypot(model.w, model.h, model.d);
    this.ground.position.y = -(model.h / 2 + 14);
    this.env?.setBoard?.({ w: Math.max(model.w + 4, 82), h: 32 });
    this.overlay.onModelMounted();
    this._goto(this._viewPose(this.viewName), 0);
    this.dirty = true;
  }

  setExplode(factor) {
    if (!this.model) return;
    this.model.setExplode(factor);
    if (this.focusId) this._setBox(this.selBox, this.focusId);
    this.overlay.syncHazardPositions();
    if (this.overlay.faultSim !== 'off') this.overlay.rebuildSimPulses();
    this.dirty = true;
  }

  _fitDistance(radius) {
    const f = this.frame;
    const cam = this.camera;
    const fw = Math.max(80, this.W - f.left - f.right);
    const fh = Math.max(80, this.H - f.top - f.bottom);
    const vf = (cam.fov * Math.PI) / 180;
    const tanV = Math.tan(vf / 2);
    const tanH = tanV * (this.W / this.H);
    const dV = radius / Math.sin(Math.atan((tanV * fh) / this.H));
    const dH = radius / Math.sin(Math.atan((tanH * fw) / this.W));
    return Math.max(dV, dH) * 1.12;
  }

  _viewPose(name) {
    const dir = new THREE.Vector3(...(VIEWS[name] || VIEWS.iso)).normalize();
    return {
      target: this.center.clone(),
      pos: this.center.clone().addScaledVector(dir, this._fitDistance(this.radius)),
    };
  }

  _goto(pose, dur = 750) {
    if (!dur) {
      this.camera.position.copy(pose.pos);
      this.controls.target.copy(pose.target);
      this.controls.update();
      this.anim = null;
      this.dirty = true;
      return;
    }
    const sph = (p, t) => new THREE.Spherical().setFromVector3(p.clone().sub(t));
    const a = sph(this.camera.position, this.controls.target);
    const b = sph(pose.pos, pose.target);
    let dth = b.theta - a.theta;
    dth = ((((dth + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    this.anim = {
      a,
      dth,
      b,
      t0: performance.now(),
      dur,
      ta: this.controls.target.clone(),
      tb: pose.target.clone(),
    };
  }

  setView(name, animate = true) {
    this.viewName = name;
    this.focusId = null;
    this.highlight(null);
    if (this.model) this._goto(this._viewPose(name), animate ? 750 : 0);
  }

  focus(id, animate = true) {
    this.focusId = id || null;
    this.highlight(id);
    if (!this.model) return;
    if (!id || !this.model.parts[id]) {
      this._goto(this._viewPose(this.viewName), animate ? 700 : 0);
      return;
    }
    const p = this.model.parts[id];
    const box = this._partBox(p);
    const target = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const pref = p.viewDir ? new THREE.Vector3(...p.viewDir).normalize() : this.camera.position.clone().sub(this.controls.target).normalize();
    const dist = Math.max(this._fitDistance(Math.max(size * 0.9, this.radius * 0.28)), this.controls.minDistance * 1.15);
    this._goto({ target, pos: target.clone().addScaledVector(pref, dist) }, animate ? 800 : 0);
  }

  _partBox(part) {
    this.holder.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const o of part.objects) box.union(new THREE.Box3().setFromObject(o));
    return box;
  }

  highlight(id) {
    this._setBox(this.selBox, id);
    this.dirty = true;
  }

  _setBox(boxMesh, id) {
    const p = id && this.model?.parts[id];
    if (!p) {
      boxMesh.visible = false;
      return;
    }
    const bx = this._partBox(p);
    const center = bx.getCenter(new THREE.Vector3());
    const size = bx.getSize(new THREE.Vector3()).addScalar(0.8);
    boxMesh.position.copy(center);
    boxMesh.scale.copy(size);
    boxMesh.visible = true;
  }

  project(id) {
    const p = this.model?.parts[id];
    if (!p) return { x: 0, y: 0, visible: false };
    const bx = this._partBox(p);
    const pt = bx.getCenter(new THREE.Vector3());
    if (p.pinOffset) pt.add(new THREE.Vector3(...p.pinOffset));
    const v = pt.clone().project(this.camera);
    const camToTarget = pt.clone().sub(this.camera.position).normalize();
    const visible = v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98;
    // Check approximate facing & hide covered internal labels while chassis is closed
    const exploded = this.model.explodeFactor > 0.15 || this.overlay.xray;
    let facingOk = true;
    if (!exploded && p.side === 'internal' && this.focusId !== id) facingOk = false;
    if (!exploded && p.side === 'front') facingOk = camToTarget.z < 0.15;
    if (!exploded && p.side === 'back') facingOk = camToTarget.z > -0.15;
    return {
      x: (v.x * 0.5 + 0.5) * this.W,
      y: (-v.y * 0.5 + 0.5) * this.H,
      visible: visible && facingOk,
    };
  }

  _pick() {
    if (!this.model) return null;
    this.ray.setFromCamera(this.ptr, this.camera);
    const hits = this.ray.intersectObject(this.model.group, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && o !== this.model.group) {
      if (o.userData.partId) return { id: o.userData.partId };
      o = o.parent;
    }
    return null;
  }

  _setHover(hit) {
    const key = hit ? hit.id : '';
    if (key !== this.hoverKey) {
      this.hoverKey = key;
      this._setBox(this.hoverBox, hit && hit.id !== this.focusId ? hit.id : null);
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      this.dirty = true;
    }
    this._emit('hover', hit ? { id: hit.id, x: this.ptrPx.x, y: this.ptrPx.y } : null);
  }

  _loop(now) {
    requestAnimationFrame(this._loop);
    const dt = Math.min(0.1, (now - (this._last || now)) / 1000);
    this._last = now;
    this.overlay.tick(now);
    this._emit('tick', { now, dt });

    if (this.anim) {
      const an = this.anim;
      const k = ease(Math.min(1, (now - an.t0) / an.dur));
      const s = new THREE.Spherical(
        an.a.radius + (an.b.radius - an.a.radius) * k,
        an.a.phi + (an.b.phi - an.a.phi) * k,
        an.a.theta + an.dth * k,
      );
      this.controls.target.lerpVectors(an.ta, an.tb, k);
      this.camera.position.setFromSpherical(s).add(this.controls.target);
      this.camera.lookAt(this.controls.target);
      if (k >= 1) this.anim = null;
      this.dirty = true;
    } else {
      this.controls.autoRotate = this.autoRotate && !this.dragging && !this.focusId;
      this.controls.autoRotateSpeed = 0.65;
      this.controls.update();
    }

    if (this.locked) this.pickDirty = false;
    if (this.pickDirty && !this.dragging && !this.anim) {
      this.pickDirty = false;
      this._setHover(this._pick());
    }

    if (this.dirty && this.model) {
      this.dirty = false;
      this.renderer.render(this.scene, this.camera);
      this._emit('frame');
    }
  }
}
