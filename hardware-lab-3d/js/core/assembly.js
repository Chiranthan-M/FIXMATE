import * as THREE from 'three';
import { rrShape } from './builder.js';

const ORANGE = 0xff6a2b;
const HOLD_SEC = 0.72;     // hold time to fasten a seated module
const PROUD = 1.6;         // seated-but-unfastened height offset (mm)
const CLEAR = 11.0;        // hover clearance above phone cavity (mm)
const TOL = 8.5;           // drop tolerance around target footprint (mm)
const TRAY_GAP = 16.0;     // space between phone chassis and parts tray (mm)
const SLOT_PAD = 5.5;
const SLOT_MIN = 12.0;
const FOAM_PAD = 5.0;
const CAM_DIR = new THREE.Vector3(-0.14, 0.92, 0.78).normalize();
const ISO_DIR = new THREE.Vector3(-0.45, 0.68, 0.8).normalize();

const UP = new THREE.Vector3(0, 1, 0);
const XAX = new THREE.Vector3(1, 0, 0);
const ZAX = new THREE.Vector3(0, 0, 1);

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _t = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _bx = new THREE.Box3();

const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeBack = (t) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Proper real-world assembly order inside the rear cavity -> sealed by MagSafe & Back Glass
const ASSEMBLY_ORDER = [
  'lower_antenna',
  'speaker',
  'taptic',
  'usbc',
  'vol_flex',
  'btn_flex',
  'earpiece',
  'truedepth',
  'sim_esim',
  'antenna_5g',
  'logic_board',
  'camera_modules',
  'lidar_flex',
  'battery',
  'magsafe',
  'back_glass',
  'camera_island',
];

const FIXED_BASE = new Set(['frame', 'pentalobe_screws', 'display', 'action_btn', 'volume_btns', 'side_btn', 'camera_control']);

function localBox(objs, ref, out = new THREE.Box3()) {
  out.makeEmpty();
  ref.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(ref.matrixWorld).invert();
  const walk = (o) => {
    if (!o.visible) return;
    if (o.isMesh && o.geometry) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      _m.multiplyMatrices(inv, o.matrixWorld);
      _bx.copy(o.geometry.boundingBox).applyMatrix4(_m);
      out.union(_bx);
    }
    for (const c of o.children) walk(c);
  };
  objs.forEach(walk);
  return out;
}

function poseBox(lbox, pos, quat, out) {
  out.makeEmpty();
  for (let i = 0; i < 8; i++) {
    _c.set(
      i & 1 ? lbox.max.x : lbox.min.x,
      i & 2 ? lbox.max.y : lbox.min.y,
      i & 4 ? lbox.max.z : lbox.min.z,
    )
      .applyQuaternion(quat)
      .add(pos);
    out.expandByPoint(_c);
  }
  return out;
}

function firstSentence(text = '') {
  const m = /[.!?…](?=\s+[A-Z“"'(]|\s*$)/.exec(text.length > 24 ? text.slice(24) : text);
  return m ? text.slice(0, (text.length > 24 ? 24 : 0) + m.index + 1) : text;
}

/** Glowing footprint marker lying flat on a horizontal plane. */
class Marker {
  constructor(slabOp, lineOp) {
    const mk = (opacity) =>
      new THREE.MeshBasicMaterial({
        color: ORANGE,
        transparent: true,
        opacity,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      });
    this.slabOp = slabOp;
    this.lineOp = lineOp;
    this.slab = new THREE.Mesh(new THREE.BufferGeometry(), mk(slabOp));
    this.line = new THREE.Mesh(new THREE.BufferGeometry(), mk(lineOp));
    this.group = new THREE.Group();
    this.group.add(this.slab, this.line);
    this.group.visible = false;
    this.group.renderOrder = 4;
    this.w = this.d = -1;
  }

  size(w, d, lw = 0.65) {
    if (Math.abs(w - this.w) < 1e-3 && Math.abs(d - this.d) < 1e-3) return;
    this.w = w;
    this.d = d;
    const r = Math.min(2.0, w * 0.25, d * 0.25);
    const flat = (shape) => {
      const g = new THREE.ShapeGeometry(shape, 10);
      g.rotateX(-Math.PI / 2);
      return g;
    };
    const ring = rrShape(w + 2 * lw, d + 2 * lw, r + lw);
    ring.holes.push(rrShape(w, d, r));
    this.slab.geometry.dispose();
    this.line.geometry.dispose();
    this.slab.geometry = flat(rrShape(w, d, r));
    this.line.geometry = flat(ring);
  }

  fade(k) {
    this.slab.material.opacity = this.slabOp * k;
    this.line.material.opacity = this.lineOp * (0.45 + 0.55 * k);
  }

  dispose() {
    for (const m of [this.slab, this.line]) {
      m.geometry.dispose();
      m.material.dispose();
    }
  }
}

/** Precision electric torque driver (tip at origin, handle along +Y). */
function buildDriver() {
  const grp = new THREE.Group();
  grp.name = 'precision-driver';

  const tipMat = new THREE.MeshStandardMaterial({ color: 0xd6dadf, metalness: 0.95, roughness: 0.22 });
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x454950, metalness: 0.85, roughness: 0.35 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x202226, metalness: 0.3, roughness: 0.55 });
  const collarMat = new THREE.MeshStandardMaterial({ color: ORANGE, metalness: 0.4, roughness: 0.35 });

  const addLathe = (pts, mat, seg = 24) => {
    const g = new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)),
      seg,
    );
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    grp.add(m);
  };

  addLathe([[0.25, 0], [0.5, 1.5], [1.1, 12], [1.1, 24], [0.01, 24]], tipMat);
  addLathe([[0.01, 24], [2.4, 24], [3.2, 28], [3.2, 36], [0.01, 36]], shaftMat);
  addLathe([[0.01, 36], [3.5, 36], [3.5, 40], [0.01, 40]], collarMat);
  addLathe([[0.01, 40], [4.2, 42], [4.5, 84], [3.9, 94], [2.2, 98], [0.01, 98]], gripMat);

  return grp;
}

function softTex(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class PhoneAssembly {
  constructor(viewer) {
    this.viewer = viewer;
    this.handlers = {};
    this._active = false;
    for (const k of ['_tick', '_down', '_move', '_up', '_leave', '_key', '_menu', '_camStart']) {
      this[k] = this[k].bind(this);
    }
  }

  get active() {
    return this._active;
  }

  on(name, fn) {
    (this.handlers[name] ||= []).push(fn);
    return this;
  }

  _emit(name, payload) {
    (this.handlers[name] || []).forEach((fn) => fn(payload));
  }

  start(def, { instant = false, challenge = false } = {}) {
    const v = this.viewer;
    if (this._active) this.stop();
    if (!v.model) throw new Error('PhoneAssembly.start: mount a model first');

    this.def = def;
    this.model = v.model;
    this.root = v.model.group;
    const dom = (this.dom = v.renderer.domElement);
    const c = v.controls;
    const sc = v.key.shadow.camera;

    this.saved = {
      locked: v.locked,
      autoRotate: v.autoRotate,
      frame: { ...v.frame },
      enabled: c.enabled,
      maxPolar: c.maxPolarAngle,
      minDist: c.minDistance,
      maxDist: c.maxDistance,
      groundY: v.ground.position.y,
      cursor: dom.style.cursor,
      shadow: [sc.left, sc.right, sc.top, sc.bottom, sc.far],
      rootPos: this.root.position.clone(),
      rootQuat: this.root.quaternion.clone(),
      explode: this.model.explodeFactor,
    };

    // Reset explode and lay phone flat in landscape (rear cavity facing +Y up)
    this.model.setExplode(0);
    const q1 = new THREE.Quaternion().setFromAxisAngle(ZAX, Math.PI / 2);
    const q2 = new THREE.Quaternion().setFromAxisAngle(XAX, Math.PI / 2);
    this.root.quaternion.copy(q2.multiply(q1));
    this.root.position.set(0, this.model.d / 2 + 0.6, 0);
    this.root.updateMatrixWorld(true);

    v.locked = true;
    v.autoRotate = false;
    v.focusId = null;
    v.highlight(null);
    v.hoverBox.visible = false;
    v.ground.position.y = 0;
    c.maxPolarAngle = Math.PI * 0.47;
    c.minDistance = 70;

    this.phase = 'intro';
    this.challenge = !!challenge;
    this.carried = null;
    this.hold = null;
    this.gesture = null;
    this.ptrId = null;
    this.hoverPiece = null;
    this.lastPiece = null;
    this.flashPiece = null;
    this.flashUntil = 0;
    this.timers = [];
    this.clock = 0;
    this.t0 = 0;
    this.timing = false;
    this.seconds = 0;
    this.shownSec = -1;
    this.hints = 0;
    this.misses = 0;
    this.camTouched = false;
    this.anyTacked = false;
    this.glintAcc = 0;
    this.ndc = new THREE.Vector2();
    this.ptrPx = { x: 0, y: 0 };
    this.ptrIn = false;
    this.rayOk = this.bpOk = this.gpOk = false;
    this.ray = new THREE.Raycaster();
    this.bp = new THREE.Vector3();
    this.gp = new THREE.Vector3();
    this.driverPos = new THREE.Vector3();

    this._collect();
    this._buildFx();
    this._buildUi();
    this._active = true;
    this._measure();
    this._layout(true);
    v.env?.setMode?.('assembly');
    v.env?.setBoard?.({ w: this.model.h, h: this.model.w });
    this._fitShadows();

    dom.addEventListener('pointerdown', this._down, true);
    dom.addEventListener('pointermove', this._move);
    dom.addEventListener('pointerup', this._up);
    dom.addEventListener('pointercancel', this._up);
    dom.addEventListener('pointerleave', this._leave);
    dom.addEventListener('contextmenu', this._menu, true);
    window.addEventListener('keydown', this._key);
    c.addEventListener('start', this._camStart);
    v.on('tick', this._tick);
    this._onFrame = () => this._updatePins();
    v.on('frame', this._onFrame);
    this.ro = new ResizeObserver(() => this._resized());
    this.ro.observe(v.el);

    this._flyCamera(instant ? 0 : 1000);
    this._takeApart(instant);
    this._refresh();
    this._emit('start', { total: this.pieces.length });
    v.dirty = true;
  }

  stop() {
    if (!this._active) return;
    this._active = false;
    const v = this.viewer;
    const s = this.saved;
    const dom = this.dom;
    const c = v.controls;

    dom.removeEventListener('pointerdown', this._down, true);
    dom.removeEventListener('pointermove', this._move);
    dom.removeEventListener('pointerup', this._up);
    dom.removeEventListener('pointercancel', this._up);
    dom.removeEventListener('pointerleave', this._leave);
    dom.removeEventListener('contextmenu', this._menu, true);
    window.removeEventListener('keydown', this._key);
    c.removeEventListener('start', this._camStart);
    const th = v.handlers?.tick;
    const ti = th ? th.indexOf(this._tick) : -1;
    if (ti >= 0) th.splice(ti, 1);
    const fh = v.handlers?.frame;
    const fi = fh ? fh.indexOf(this._onFrame) : -1;
    if (fi >= 0) fh.splice(fi, 1);
    this.ro?.disconnect();
    this.ro = null;
    if (this.ptrId != null) {
      try { dom.releasePointerCapture(this.ptrId); } catch {}
    }
    clearTimeout(this.toastTimer);

    for (const ph of this.phys) {
      this._ghost(ph, false);
      ph.obj.position.copy(ph.origPos);
      ph.obj.quaternion.copy(ph.origQuat);
      ph.obj.scale.copy(ph.origScale);
    }
    for (const m of this.ghosts.values()) m.dispose();
    this.ghosts.clear();

    this.root.position.copy(s.rootPos);
    this.root.quaternion.copy(s.rootQuat);
    this.model.setExplode(s.explode);
    this.root.updateMatrixWorld(true);

    v.scene.remove(this.fx);
    this.fx.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    this.own.forEach((x) => x.dispose());
    this.foot.dispose();
    this.nextMark.dispose();
    this.ui.root.remove();

    v.locked = s.locked;
    v.autoRotate = s.autoRotate;
    c.enabled = s.enabled;
    c.maxPolarAngle = s.maxPolar;
    c.minDistance = s.minDist;
    c.maxDistance = s.maxDist;
    v.ground.position.y = s.groundY;
    dom.style.cursor = s.cursor;
    const sc = v.key.shadow.camera;
    [sc.left, sc.right, sc.top, sc.bottom, sc.far] = s.shadow;
    sc.updateProjectionMatrix();
    Object.assign(v.frame, s.frame);
    v._applyFrame();
    v.env?.setMode?.('showcase');
    v.env?.setBoard?.({ w: Math.max(v.model.w + 4, 82), h: 32 });
    v.setView(v.viewName, true);
    v.dirty = true;

    this.pieces = [];
    this.phys = [];
    this.carried = null;
    this.hold = null;
    this.timers = [];
    this._emit('stop');
  }

  restart() {
    if (!this._active) return;
    this._drop();
    this.timers.length = 0;
    this.hold = null;
    for (const p of this.pieces) {
      p.state = 'tray';
      this._ghost(p.ph, false);
    }
    this.trayG.visible = true;
    this.foam.visible = true;
    this.ui.done.hidden = true;
    this.timing = false;
    this.seconds = 0;
    this.shownSec = -1;
    this.hints = 0;
    this.misses = 0;
    this.lastPiece = null;
    this.flashPiece = null;
    this.camTouched = false;
    this.driver.visible = false;
    this._ring(null);
    this.phase = 'intro';
    this._measure();
    this._flyCamera(800);
    this._takeApart(false);
    this._refresh();
  }

  _collect() {
    const { model, root, def } = this;
    root.updateMatrixWorld(true);
    // Phone lies landscape: world width = model.h (163 mm), depth = model.w (77.6 mm), top of rear pocket ≈ +D/2 + 0.6
    this.chassisW = model.h;
    this.chassisD = model.w;
    this.topY = this.root.position.y + model.d * 0.15;

    const hw = this.chassisW / 2 + FOAM_PAD;
    const hd = this.chassisD / 2 + FOAM_PAD;
    this.boardBox = new THREE.Box3(
      new THREE.Vector3(-hw, 0, -hd),
      new THREE.Vector3(hw, model.d + 3, hd),
    );

    const list = [];
    const order = def.assemblyOrder || ASSEMBLY_ORDER;
    const fixed = def.fixedBase ? new Set(def.fixedBase) : FIXED_BASE;
    const seen = new Set();
    for (const id of order) {
      const part = model.parts[id];
      if (!part || fixed.has(id)) continue;
      seen.add(id);
      part.objects.forEach((obj, i) => {
        if (obj) list.push({ id, i, obj });
      });
    }
    for (const [id, part] of Object.entries(model.parts)) {
      if (seen.has(id) || fixed.has(id)) continue;
      part.objects.forEach((obj, i) => {
        if (obj) list.push({ id, i, obj });
      });
    }

    this.phys = list.map(({ id, i, obj }) => {
      const pos = obj.getWorldPosition(new THREE.Vector3());
      const quat = obj.getWorldQuaternion(new THREE.Quaternion());
      return {
        id,
        i,
        obj,
        lbox: localBox([obj], obj),
        origPos: obj.position.clone(),
        origQuat: obj.quaternion.clone(),
        origScale: obj.scale.clone(),
        pos,
        quat,
        queue: [],
        wbox: new THREE.Box3(),
        tray: { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), x: 0, z: 0, w: 0, d: 0 },
        ghost: false,
      };
    });

    this.pieces = this.phys.map((ph, idx) => {
      const info = def.parts[ph.id] || {};
      const wbox = poseBox(ph.lbox, ph.pos, ph.quat, new THREE.Box3());
      const sz = wbox.getSize(new THREE.Vector3());
      const ctr = wbox.getCenter(new THREE.Vector3());
      const home = {
        pos: ph.pos.clone(),
        quat: ph.quat.clone(),
        off: ctr.clone().sub(ph.pos),
        hx: Math.max(sz.x / 2, 4),
        hz: Math.max(sz.z / 2, 4),
        c: new THREE.Vector3(ctr.x, this.topY, ctr.z),
        topY: wbox.max.y,
      };
      const piece = {
        id: ph.id,
        order: idx + 1,
        label: info.name || ph.id,
        text: firstSentence(info.text),
        home,
        ph,
        state: 'tray',
        row: null,
        pin: null,
        shake: 0,
      };
      ph.piece = piece;
      return piece;
    });
    this.ghosts = new Map();
  }

  _next() {
    return this.pieces.find((p) => p.state === 'tray') || null;
  }

  _apply(ph) {
    const o = ph.obj;
    // Transform world position & quaternion into parent (root) local space
    this.root.updateMatrixWorld(true);
    o.position.copy(ph.pos);
    this.root.worldToLocal(o.position);
    const invParentQ = this.root.getWorldQuaternion(_q).invert();
    o.quaternion.copy(invParentQ).multiply(ph.quat);
  }

  _rest(ph) {
    ph.queue.length = 0;
    this._apply(ph);
    poseBox(ph.lbox, ph.pos, ph.quat, ph.wbox);
  }

  _ghost(ph, on) {
    if (ph.ghost === on) return;
    ph.ghost = on;
    ph.obj.traverse((o) => {
      if (!o.isMesh) return;
      if (on) {
        o.userData.asmMat = o.material;
        let g = this.ghosts.get(o.material);
        if (!g) {
          g = o.material.clone();
          g.transparent = true;
          g.opacity = (o.material.opacity ?? 1) * 0.72;
          g.depthWrite = true;
          this.ghosts.set(o.material, g);
        }
        o.material = g;
      } else if (o.userData.asmMat) {
        o.material = o.userData.asmMat;
        delete o.userData.asmMat;
      }
    });
  }

  _tween(ph, pos, quat, o = {}) {
    ph.queue.push({
      pos: pos.clone(),
      quat: quat.clone(),
      dur: o.dur ?? 0.5,
      wait: o.wait ?? 0,
      arc: o.arc ?? 0,
      ease: o.ease || easeIO,
      done: o.done,
      on: false,
      t: 0,
      p0: new THREE.Vector3(),
      q0: new THREE.Quaternion(),
    });
  }

  _stepTween(ph, dt) {
    const a = ph.queue[0];
    if (!a.on) {
      a.wait -= dt;
      if (a.wait > 0) return;
      a.on = true;
      a.p0.copy(ph.pos);
      a.q0.copy(ph.quat);
    }
    a.t += dt;
    const k = Math.min(1, a.t / a.dur);
    const e = a.ease(k);
    ph.pos.lerpVectors(a.p0, a.pos, e);
    ph.pos.y += a.arc * Math.sin(Math.PI * k);
    ph.quat.slerpQuaternions(a.q0, a.quat, clamp(e, 0, 1));
    this._apply(ph);
    if (k >= 1) {
      ph.queue.shift();
      poseBox(ph.lbox, ph.pos, ph.quat, ph.wbox);
      a.done?.();
    }
  }

  _after(sec, fn) {
    this.timers.push({ at: this.clock + sec, fn });
  }

  _measure() {
    const v = this.viewer;
    const compact = v.W < 820;
    const rightW = v.W < 1020 ? 275 : 325;
    const f = compact ? { top: 20, left: 0, right: 0, bottom: 220 } : { top: 20, left: 0, right: rightW, bottom: 20 };
    Object.assign(v.frame, f);
    v._applyFrame();
    v.dirty = true;
    this.aspect = Math.max(80, v.W - f.left - f.right) / Math.max(80, v.H - f.top - f.bottom);
  }

  _resized() {
    if (!this._active) return;
    this._measure();
    this._layout(false);
    if (!this.camTouched) this._flyCamera(450);
  }

  _layout(first) {
    const bb = this.boardBox;
    const bw = bb.max.x - bb.min.x;

    // Orient parts cleanly in 3x4 tray grid in front of phone (+Z)
    for (const ph of this.phys) {
      const t = ph.tray;
      t.quat.copy(ph.quat);
      // Scale oversized full-back-glass pieces slightly only? No, keep 1:1 true scale!
      poseBox(ph.lbox, _a.set(0, 0, 0), t.quat, _bx);
      t.w = _bx.max.x - _bx.min.x;
      t.d = _bx.max.z - _bx.min.z;
      t.h = _bx.max.y - _bx.min.y;
      t.ox = (_bx.max.x + _bx.min.x) / 2;
      t.oz = (_bx.max.z + _bx.min.z) / 2;
      t.oy = _bx.min.y;
      t.sw = Math.max(t.w + SLOT_PAD, SLOT_MIN);
      t.sd = Math.max(t.d + SLOT_PAD, SLOT_MIN);
    }

    // Pack into neat rows below the phone (smallest parts in front, large back_glass / battery in rear row)
    const maxRowW = Math.max(bw * 1.25, 210);
    const sorted = this.phys.slice().sort((a, b) => (b.tray.w * b.tray.d) - (a.tray.w * a.tray.d));
    const rows = [];
    let curRow = null;
    for (const ph of sorted) {
      if (!curRow || curRow.w + ph.tray.sw > maxRowW) {
        curRow = { w: 0, d: 0, items: [] };
        rows.push(curRow);
      }
      curRow.items.push(ph);
      curRow.w += ph.tray.sw;
      curRow.d = Math.max(curRow.d, ph.tray.sd);
    }

    const trayW = Math.max(...rows.map((r) => r.w), bw);
    const z0 = bb.max.z + TRAY_GAP;
    let z = z0;
    let maxH = 0;
    for (const r of rows) {
      let x = -r.w / 2;
      for (const ph of r.items) {
        const t = ph.tray;
        t.x = x + t.sw / 2;
        t.z = z + r.d / 2;
        t.pos.set(t.x - t.ox, 0.8 - t.oy, t.z - t.oz);
        maxH = Math.max(maxH, t.h);
        x += t.sw;
      }
      z += r.d;
    }

    const pad = 6;
    this.trayBox = new THREE.Box3(
      new THREE.Vector3(-trayW / 2 - pad, 0, z0 - pad),
      new THREE.Vector3(trayW / 2 + pad, maxH + 2, z + pad),
    );
    this.allBox = this.boardBox.clone().union(this.trayBox);
    this._buildTray();

    if (!first) {
      for (const ph of this.phys) {
        if (ph.piece.state === 'tray' && !ph.queue.length) {
          ph.pos.copy(ph.tray.pos);
          ph.quat.copy(ph.tray.quat);
          this._rest(ph);
        }
      }
    }
    this.viewer.dirty = true;
  }

  _buildTray() {
    const g = this.trayG;
    const tb = this.trayBox;
    const w = tb.max.x - tb.min.x;
    const d = tb.max.z - tb.min.z;
    for (const o of g.children.slice()) {
      g.remove(o);
      o.geometry.dispose();
    }
    const flat = new THREE.ShapeGeometry(rrShape(w, d, 6), 12);
    flat.rotateX(-Math.PI / 2);
    const trayMesh = new THREE.Mesh(flat, this.trayMat);
    trayMesh.receiveShadow = true;
    trayMesh.position.y = 0.2;

    const lip = rrShape(w + 3, d + 3, 7.5);
    lip.holes.push(rrShape(w, d, 6));
    const lg = new THREE.ExtrudeGeometry(lip, { depth: 2.0, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 2, curveSegments: 12 });
    lg.rotateX(-Math.PI / 2);
    const rim = new THREE.Mesh(lg, this.rimMat);
    rim.castShadow = rim.receiveShadow = true;
    rim.position.y = 0.5;
    g.add(trayMesh, rim);
    g.position.set((tb.min.x + tb.max.x) / 2, 0, (tb.min.z + tb.max.z) / 2);
  }

  _pose(bx = this.allBox, dir = CAM_DIR) {
    const v = this.viewer;
    const f = v.frame;
    const cam = v.camera;
    const target = new THREE.Vector3((bx.min.x + bx.max.x) / 2, 2, (bx.min.z + bx.max.z) / 2);
    const fw = Math.max(80, v.W - f.left - f.right);
    const fh = Math.max(80, v.H - f.top - f.bottom);
    const tanV = Math.tan((cam.fov * Math.PI) / 360);
    const lx = tanV * (v.W / v.H) * (fw / v.W) * 0.92;
    const ly = tanV * (fh / v.H) * 0.88;
    const fwd = _a.copy(dir).negate();
    const right = _b.crossVectors(fwd, UP).normalize();
    const up = _c.crossVectors(right, fwd);
    const fits = (dist) => {
      for (let i = 0; i < 8; i++) {
        _t.set(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z)
          .sub(target)
          .addScaledVector(dir, -dist);
        const zc = _t.dot(fwd);
        if (zc <= 1 || Math.abs(_t.dot(right)) > zc * lx || Math.abs(_t.dot(up)) > zc * ly) return false;
      }
      return true;
    };
    let lo = 40;
    let hi = 4000;
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid;
      else lo = mid;
    }
    return { target, pos: target.clone().addScaledVector(dir, hi) };
  }

  _flyCamera(ms) {
    const v = this.viewer;
    const pose = this._pose();
    v.controls.maxDistance = Math.max(this.saved.maxDist, pose.pos.distanceTo(pose.target) * 1.8);
    v._goto(pose, ms);
  }

  _fitShadows() {
    const sc = this.viewer.key.shadow.camera;
    const bx = this.allBox;
    const raw = Math.max(Math.abs(bx.min.x), Math.abs(bx.max.x), Math.abs(bx.min.z), Math.abs(bx.max.z)) * 1.15;
    const e = this.viewer.env ? Math.max(sc.right || 0, raw) : raw;
    sc.left = sc.bottom = -e;
    sc.right = sc.top = e;
    sc.far = Math.max(sc.far, e * 5);
    sc.updateProjectionMatrix();
  }

  _takeApart(instant) {
    this.phase = 'intro';
    this.timing = false;
    const begin = () => {
      if (!this._active) return;
      this.phase = 'play';
      this.timing = true;
      this.t0 = performance.now();
      this._refresh();
      this._progress();
    };
    if (instant) {
      for (const ph of this.phys) {
        ph.pos.copy(ph.tray.pos);
        ph.quat.copy(ph.tray.quat);
        this._rest(ph);
      }
      begin();
      return;
    }
    const n = this.phys.length;
    let last = 0;
    // Lift off top layers first (camera_island -> speaker)
    const rev = this.phys.slice().reverse();
    rev.forEach((ph, i) => {
      ph.queue.length = 0;
      const wait = i * 0.065;
      const lift = ph.pos.clone();
      lift.y += 16;
      this._tween(ph, lift, ph.quat, { wait, dur: 0.35, ease: easeOut });
      this._tween(ph, ph.tray.pos, ph.tray.quat, { wait: 0, dur: 0.72, arc: 16 });
      last = Math.max(last, wait + 0.35 + 0.72);
    });
    this._after(last + 0.1, begin);
  }

  _buildFx() {
    const fx = (this.fx = new THREE.Group());
    fx.name = 'assembly-fx';
    const own = (this.own = []);
    const keep = (x) => { own.push(x); return x; };

    this.trayG = new THREE.Group();
    fx.add(this.trayG);
    this.trayMat = keep(new THREE.MeshStandardMaterial({ color: 0x262932, roughness: 0.9 }));
    this.rimMat = keep(new THREE.MeshStandardMaterial({ color: 0x373c48, roughness: 0.75 }));

    // ESD Repair Mat beneath the phone chassis
    const fg = new THREE.ExtrudeGeometry(rrShape(this.chassisW + 2 * FOAM_PAD, this.chassisD + 2 * FOAM_PAD, 13), {
      depth: 0.55,
      bevelEnabled: true,
      bevelSize: 0.2,
      bevelThickness: 0.2,
      bevelSegments: 2,
      curveSegments: 16,
    });
    fg.rotateX(-Math.PI / 2);
    this.foam = new THREE.Mesh(fg, keep(new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.95 })));
    this.foam.receiveShadow = true;
    fx.add(this.foam);

    this.foot = new Marker(0.28, 0.95);
    this.nextMark = new Marker(0.12, 0.85);
    fx.add(this.foot.group, this.nextMark.group);

    const basic = (opacity) => keep(new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity, depthWrite: false, toneMapped: false }));
    const hov = new THREE.PlaneGeometry(1, 1);
    hov.rotateX(-Math.PI / 2);
    this.hoverMark = new THREE.Mesh(hov, basic(0.18));
    this.hoverMark.visible = false;
    this.hoverMark.renderOrder = 3;
    fx.add(this.hoverMark);

    const lg = new THREE.CylinderGeometry(0.22, 0.22, 1, 8);
    lg.translate(0, 0.5, 0);
    this.guide = new THREE.Mesh(lg, basic(0.55));
    this.guide.visible = false;
    fx.add(this.guide);

    const rg = new THREE.RingGeometry(1.4, 2.0, 28);
    rg.rotateX(-Math.PI / 2);
    this.land = new THREE.Mesh(rg, basic(0.85));
    this.land.visible = false;
    this.land.renderOrder = 4;
    fx.add(this.land);

    this.driver = buildDriver();
    this.driver.visible = false;
    fx.add(this.driver);

    const glintTex = keep(
      softTex((g) => {
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
        gr.addColorStop(0, 'rgba(255,255,255,1)');
        gr.addColorStop(0.2, 'rgba(255,220,160,0.85)');
        gr.addColorStop(1, 'rgba(255,140,40,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
        g.strokeStyle = 'rgba(255,255,255,0.9)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(4, 32);
        g.lineTo(60, 32);
        g.moveTo(32, 4);
        g.lineTo(32, 60);
        g.stroke();
      }),
    );
    this.glints = Array.from({ length: 8 }, () => {
      const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: glintTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })));
      s.visible = false;
      s.renderOrder = 7;
      fx.add(s);
      return { s, life: 0, max: 0.25, size: 4 };
    });

    this.planeTop = new THREE.Plane(UP, -this.topY);
    this.planeGround = new THREE.Plane(UP, -0.5);
    this.viewer.scene.add(fx);
  }

  _inFoot(h, p, tol) {
    return Math.abs(p.x - h.c.x) <= h.hx + tol && Math.abs(p.z - h.c.z) <= h.hz + tol
      ? Math.hypot(p.x - h.c.x, p.z - h.c.z)
      : Infinity;
  }

  _onPhone(p, m = 0) {
    return Math.abs(p.x) <= this.chassisW / 2 + m && Math.abs(p.z) <= this.chassisD / 2 + m;
  }

  _onTray(p, m = 0) {
    const t = this.trayBox;
    return p.x >= t.min.x - m && p.x <= t.max.x + m && p.z >= t.min.z - m && p.z <= t.max.z + m;
  }

  _trayHit() {
    if (!this.rayOk) return null;
    let best = null;
    let bd = Infinity;
    for (const p of this.pieces) {
      if (p.state !== 'tray') continue;
      _bx.copy(p.ph.wbox).expandByScalar(2.0);
      const hit = this.ray.ray.intersectBox(_bx, _t);
      if (hit) {
        const d = hit.distanceToSquared(this.ray.ray.origin);
        if (d < bd) { bd = d; best = p; }
      }
    }
    return best;
  }

  _tackedHit() {
    if (!this.rayOk) return null;
    let best = null;
    let bd = Infinity;
    for (const p of this.pieces) {
      if (p.state !== 'tacked') continue;
      _bx.copy(p.ph.wbox).expandByScalar(2.2);
      const hit = this.ray.ray.intersectBox(_bx, _t);
      if (hit) {
        const d = hit.distanceToSquared(this.ray.ray.origin);
        if (d < bd) { bd = d; best = p; }
      }
    }
    if (best || !this.bpOk) return best;
    for (const p of this.pieces) {
      if (p.state === 'tacked') {
        const d = this._inFoot(p.home, this.bp, 4);
        if (d < bd) { bd = d; best = p; }
      }
    }
    return best;
  }

  _setPtr(e) {
    const r = this.dom.getBoundingClientRect();
    this.ptrPx.x = e.clientX - r.left;
    this.ptrPx.y = e.clientY - r.top;
    this.ndc.set((this.ptrPx.x / r.width) * 2 - 1, -(this.ptrPx.y / r.height) * 2 + 1);
    this.ptrIn = true;
  }

  _cast() {
    this.rayOk = this.bpOk = this.gpOk = false;
    if (!this.ptrIn) return;
    this.ray.setFromCamera(this.ndc, this.viewer.camera);
    const r = this.ray.ray;
    this.rayOk = true;
    this.bpOk = !!r.intersectPlane(this.planeTop, this.bp) && this.bp.distanceToSquared(r.origin) < 4e7;
    this.gpOk = !!r.intersectPlane(this.planeGround, this.gp) && this.gp.distanceToSquared(r.origin) < 4e7;
  }

  _down(e) {
    if (!this._active || this.phase !== 'play' || e.button !== 0 || this.ptrId != null) return;
    this._setPtr(e);
    this._cast();
    let g = null;
    if (this.carried) {
      g = { type: 'drop' };
    } else {
      const tp = this._trayHit();
      if (tp) {
        this._pick(tp);
        g = { type: 'pick' };
      } else {
        const sp = this._tackedHit();
        if (sp) {
          g = { type: 'hold' };
          this.hold = { piece: sp, t: 0 };
        }
      }
    }
    if (!g) return;
    g.x = e.clientX;
    g.y = e.clientY;
    this.gesture = g;
    this.ptrId = e.pointerId;
    this.viewer.controls.enabled = false;
    try { this.dom.setPointerCapture(e.pointerId); } catch {}
    this.viewer.dirty = true;
  }

  _move(e) {
    if (!this._active) return;
    if (this.ptrId != null && e.pointerId !== this.ptrId) return;
    this._setPtr(e);
    if (this.carried || this.hold || this.driver.visible || this.anyTacked) this.viewer.dirty = true;
  }

  _up(e) {
    if (!this._active || this.ptrId == null || e.pointerId !== this.ptrId) return;
    const g = this.gesture;
    this.gesture = null;
    this.ptrId = null;
    try { this.dom.releasePointerCapture(e.pointerId); } catch {}
    this.viewer.controls.enabled = true;
    this._setPtr(e);
    this._cast();
    if (g.type === 'drop') this._tryDrop(false);
    else if (g.type === 'pick') {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 22) this._tryDrop(true);
    } else if (g.type === 'hold') {
      this.hold = null;
      this._ring(null);
    }
    this.viewer.dirty = true;
  }

  _leave() {
    if (this.ptrId == null) {
      this.ptrIn = false;
      if (this._active) this.viewer.dirty = true;
    }
  }

  _menu(e) {
    if (this.carried) {
      e.preventDefault();
      e.stopPropagation();
      this._return(this.carried);
    }
  }

  _key(e) {
    if (!this._active || e.defaultPrevented) return;
    if (e.key === 'Escape' && this.carried) {
      this._return(this.carried);
      e.preventDefault();
    }
  }

  _camStart() {
    this.camTouched = true;
  }

  _pick(piece) {
    if (this.phase !== 'play' || piece.state !== 'tray') return false;
    if (this.carried) this._return(this.carried);
    piece.ph.queue.length = 0;
    this._ghost(piece.ph, true);
    piece.state = 'carried';
    piece.shake = 0;
    this.carried = this.lastPiece = piece;
    this.hold = null;
    this.flashUntil = 0;
    this._setHover(null);
    this._refresh();
    return true;
  }

  _return(piece) {
    if (this.carried === piece) this.carried = null;
    this._ghost(piece.ph, false);
    piece.state = 'tray';
    piece.ph.queue.length = 0;
    this._tween(piece.ph, piece.ph.tray.pos, piece.ph.tray.quat, { dur: 0.42, arc: 6 });
    this.guide.visible = this.land.visible = false;
    this._refresh();
  }

  _drop() {
    if (this.carried) {
      const p = this.carried;
      this.carried = null;
      this._ghost(p.ph, false);
      p.state = 'tray';
      this.guide.visible = this.land.visible = false;
    }
  }

  _tryDrop(dragged) {
    const c = this.carried;
    if (!c) return;
    if (!this.bpOk) return;
    const p = this.bp;
    if (c.snap || this._inFoot(c.home, p, TOL) < Infinity) {
      this._place(c);
      return;
    }
    if (this.gpOk && this._onTray(this.gp, 4) && !this._onPhone(p, 4)) {
      this._return(c);
      return;
    }
    if (!this._onPhone(p, 10)) {
      if (!dragged) this._toast('Move the part over the iPhone chassis and click its outline.');
      return;
    }
    this.misses++;
    c.shake = 0.4;
    this._toast(this.challenge ? `Not there — try Hint to locate the ${c.label}.` : 'Almost — drop it on the pulsing orange outline.', true);
  }

  _place(piece) {
    const ph = piece.ph;
    const h = piece.home;
    this.carried = null;
    this._ghost(ph, false);
    piece.state = 'flying';
    ph.queue.length = 0;
    this.guide.visible = this.land.visible = false;
    const target = h.pos.clone();
    target.y += PROUD;
    this._tween(ph, target, h.quat, {
      dur: 0.3,
      ease: easeBack,
      done: () => {
        if (piece.state !== 'flying') return;
        piece.state = 'tacked';
        this._refresh();
        this._progress();
      },
    });
    this._refresh();
  }

  _fastened(piece) {
    const ph = piece.ph;
    const h = piece.home;
    piece.state = 'fastened';
    this.lastPiece = piece;
    ph.queue.length = 0;
    this._tween(ph, h.pos, h.quat, { dur: 0.16, ease: easeOut });
    for (let i = 0; i < 6; i++) {
      const rx = h.c.x + (Math.random() - 0.5) * h.hx * 1.4;
      const rz = h.c.z + (Math.random() - 0.5) * h.hz * 1.4;
      this._glint(rx, h.topY + 1.5, rz, 3.5 + Math.random() * 2.5, 0.32 + Math.random() * 0.18);
    }
    this._refresh();
    this._progress();
    if (this.pieces.every((p) => p.state === 'fastened')) {
      this._after(0.45, () => this._finish());
    }
  }

  auto() {
    if (!this._active || this.phase !== 'play') return;
    let p = this.carried;
    if (p) {
      this.carried = null;
      this._ghost(p.ph, false);
      this.guide.visible = this.land.visible = false;
    } else {
      p = this.pieces.find((q) => q.state === 'tacked') || this._next();
    }
    if (!p) return;
    this.lastPiece = p;
    const fasten = () => {
      if (p.state !== 'tacked' && p.state !== 'flying') return;
      p.state = 'fastening';
      this._after(0.28, () => {
        if (p.state === 'fastening') this._fastened(p);
      });
      this._refresh();
    };
    if (p.state === 'tacked') {
      fasten();
      return;
    }
    p.state = 'flying';
    p.ph.queue.length = 0;
    const target = p.home.pos.clone();
    target.y += PROUD;
    this._tween(p.ph, target, p.home.quat, { dur: 0.55, arc: 15, done: fasten });
    this._refresh();
    this._progress();
  }

  hint() {
    if (!this._active || this.phase !== 'play') return;
    const p = this.carried || this.pieces.find((q) => q.state === 'tacked') || this._next();
    if (!p) return;
    this.hints++;
    this.flashPiece = p;
    this.flashUntil = performance.now() + 2600;
    this.lastPiece = p;
    this._refresh();
    this.viewer.dirty = true;
  }

  _finish() {
    if (!this._active || this.phase === 'done') return;
    this.phase = 'done';
    this.timing = false;
    this.seconds = Math.max(0, Math.round((performance.now() - this.t0) / 1000));
    this.hold = null;
    this._ring(null);
    this.driver.visible = false;
    this.trayG.visible = false;
    this.foam.visible = false;
    this._setHover(null);
    this.ui.timer.textContent = mmss(this.seconds);
    this._refresh();

    const u = this.ui;
    u.doneTitle.textContent = `${this.def?.name || 'Device'} Assembled · ${mmss(this.seconds)}`;
    const bits = [`All ${this.pieces.length} internal & rear modules installed`];
    if (this.hints) bits.push(`${this.hints} hint${this.hints === 1 ? '' : 's'}`);
    if (this.misses) bits.push(`${this.misses} misplaced drop${this.misses === 1 ? '' : 's'}`);
    u.doneText.textContent = bits.join(' · ') + '.';
    u.done.hidden = false;

    this.viewer._goto(this._pose(this.boardBox, ISO_DIR), 1200);
    this.viewer.dirty = true;
    this._emit('done', { seconds: this.seconds, hints: this.hints, misses: this.misses });
  }

  _progress() {
    let placed = 0;
    let fastened = 0;
    for (const p of this.pieces) {
      if (p.state === 'fastened') { fastened++; placed++; }
      else if (p.state === 'tacked' || p.state === 'fastening') placed++;
    }
    this._emit('progress', { placed, fastened, total: this.pieces.length });
  }

  _tick({ now, dt }) {
    if (!this._active) return;
    const v = this.viewer;
    let dirty = false;
    this.clock += dt;

    for (let i = 0; i < this.timers.length; i++) {
      if (this.timers[i].at <= this.clock) {
        const t = this.timers.splice(i--, 1)[0];
        t.fn();
        if (!this._active) return;
      }
    }

    for (const ph of this.phys) {
      if (ph.queue.length) {
        this._stepTween(ph, dt);
        dirty = true;
      }
    }

    this._cast();
    if (this.phase === 'play') {
      if (this.carried) {
        this._follow(dt);
        dirty = true;
      } else {
        this._hover();
      }
      if (this._driverTick(dt, now)) dirty = true;
    }

    if (this._marks(now)) dirty = true;
    if (this._particles(dt)) dirty = true;

    if (this.timing) {
      const s = Math.floor((performance.now() - this.t0) / 1000);
      if (s !== this.shownSec) {
        this.shownSec = s;
        this.ui.timer.textContent = mmss(s);
      }
    }

    const cur = this.carried ? 'grabbing' : this.driver.visible ? 'none' : this.hoverPiece ? 'pointer' : 'grab';
    if (cur !== this.cursor) {
      this.cursor = cur;
      this.dom.style.cursor = cur;
    }

    if (dirty) {
      v.dirty = true;
      this._updatePins();
    }
  }

  _follow(dt) {
    const c = this.carried;
    const ph = c.ph;
    const h = c.home;
    c.snap = false;
    if (this.bpOk) {
      c.snap = !this.challenge && this._inFoot(h, this.bp, TOL) < Infinity;
      if (c.snap) {
        _t.copy(h.pos);
        _t.y += 4.5;
      } else {
        _t.set(this.bp.x - h.off.x, this.topY + CLEAR - ph.lbox.min.y, this.bp.z - h.off.z);
      }
    } else {
      _t.copy(ph.tray.pos);
      _t.y += 14;
    }
    if (c.shake > 0) {
      c.shake = Math.max(0, c.shake - dt);
      _t.x += Math.sin(c.shake * 46) * 2.4 * c.shake;
    }
    ph.pos.lerp(_t, 1 - Math.exp(-dt * 16));
    ph.quat.slerp(this.bpOk ? h.quat : ph.tray.quat, 1 - Math.exp(-dt * 12));
    this._apply(ph);

    this.guide.visible = this.land.visible = this.bpOk;
    if (this.bpOk) {
      _a.copy(h.off).add(ph.pos);
      const surf = this._onPhone(_a, 0) ? this.topY : 0.4;
      const y0 = Math.max(surf + 0.5, ph.pos.y - 1.5);
      this.guide.position.set(_a.x, surf, _a.z);
      this.guide.scale.set(1, Math.max(0.01, y0 - surf), 1);
      this.land.position.set(_a.x, surf + 0.2, _a.z);
    }
  }

  _setHover(p) {
    if (p === this.hoverPiece) return;
    this.hoverPiece?.row?.classList.remove('is-hover');
    this.hoverPiece = p;
    const tip = this.ui.tip;
    if (p) {
      const t = p.ph.tray;
      this.hoverMark.visible = true;
      this.hoverMark.position.set(t.x, 0.35, t.z);
      this.hoverMark.scale.set(t.sw - 1.5, 1, t.sd - 1.5);
      p.row?.classList.add('is-hover');
      tip.textContent = p.label;
      tip.classList.add('is-on');
    } else {
      this.hoverMark.visible = false;
      tip.classList.remove('is-on');
    }
    this.viewer.dirty = true;
  }

  _hover() {
    this._setHover(this.gesture ? null : this._trayHit());
    if (this.hoverPiece) {
      this.ui.tip.style.transform = `translate(${Math.round(this.ptrPx.x + 14)}px, ${Math.round(this.ptrPx.y + 16)}px)`;
    }
  }

  _driverTick(dt, now) {
    const drv = this.driver;
    const h = this.hold;
    const show = !this.carried && this.bpOk && !this.hoverPiece && (h ? true : this.anyTacked && this._onPhone(this.bp, 12));
    if (!show) {
      if (drv.visible) {
        drv.visible = false;
        this._ring(null);
        return true;
      }
      return false;
    }
    const over = this._tackedHit();
    if (h) {
      if (over !== h.piece) { h.piece = over; h.t = 0; }
      if (over) h.t += dt;
    }
    const touching = !!(h && over);
    if (over) _t.set(over.home.c.x, over.home.topY + (touching ? 0.5 : 2.5), over.home.c.z);
    else _t.set(this.bp.x, this.topY + 6, this.bp.z);

    if (!drv.visible) {
      drv.visible = true;
      this.driverPos.copy(_t);
    } else {
      this.driverPos.lerp(_t, 1 - Math.exp(-dt * 24));
    }

    const cam = this.viewer.camera;
    _a.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
    _b.setFromMatrixColumn(cam.matrixWorld, 2).setY(0).normalize();
    _c.set(0, 0.88, 0).addScaledVector(_a, 0.34).addScaledVector(_b, 0.32).normalize();
    drv.quaternion.setFromUnitVectors(UP, _c);
    drv.position.copy(this.driverPos);

    if (touching) {
      drv.rotateY(now * 0.015);
      this.glintAcc += dt;
      if (this.glintAcc > 0.14) {
        this.glintAcc = 0;
        this._glint(this.driverPos.x + (Math.random() - 0.5) * 2, this.driverPos.y + 0.5, this.driverPos.z + (Math.random() - 0.5) * 2, 3.2, 0.2);
      }
      this._ring(over, Math.min(1, h.t / HOLD_SEC));
      if (h.t >= HOLD_SEC) {
        h.piece = null;
        h.t = 0;
        this._ring(null);
        this._fastened(over);
      }
    } else {
      this._ring(null);
    }
    return true;
  }

  _ring(piece, frac = 0) {
    const r = this.ui.ring;
    if (!piece) {
      if (this.ringOn) { this.ringOn = false; r.classList.remove('is-on'); }
      return;
    }
    const v = this.viewer;
    _a.set(piece.home.c.x, piece.home.topY + 2, piece.home.c.z).project(v.camera);
    const x = (_a.x * 0.5 + 0.5) * v.W;
    const y = (-_a.y * 0.5 + 0.5) * v.H;
    r.style.transform = `translate(${Math.round(x)}px, ${Math.round(Math.max(40, y - 34))}px)`;
    this.ui.ringFg.style.strokeDashoffset = String(138.23 * (1 - frac));
    if (!this.ringOn) { this.ringOn = true; r.classList.add('is-on'); }
  }

  _marks(now) {
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.0068);
    const flash = now < this.flashUntil;
    let fp = null;
    let np = null;
    if (this.phase === 'play') {
      if (this.carried) {
        if (!this.challenge || flash) fp = this.carried;
      } else {
        if (flash && this.flashPiece && (this.flashPiece.state === 'tray' || this.flashPiece.state === 'tacked')) {
          fp = this.flashPiece;
        }
        const n = this._next();
        if (n && !n.ph.queue.length && (flash ? this.flashPiece === n : !this.anyTacked && !this.challenge)) {
          np = n;
        }
      }
    }

    const f = this.foot;
    const was = f.group.visible || this.nextMark.group.visible;
    f.group.visible = !!fp;
    if (fp) {
      const h = fp.home;
      f.size(h.hx * 2 + 1.5, h.hz * 2 + 1.5, 0.75);
      f.group.position.set(h.c.x, this.topY + 0.15, h.c.z);
      f.fade(flash ? 1 : 0.45 + 0.55 * pulse);
    }
    this.nextMark.group.visible = !!np;
    if (np) {
      const t = np.ph.tray;
      this.nextMark.size(t.w + 2.5, t.d + 2.5, 0.65);
      this.nextMark.group.position.set(t.x, 0.35, t.z);
      this.nextMark.fade(0.45 + 0.55 * pulse);
    }
    return !!(fp || np || was);
  }

  _glint(x, y, z, size = 3, max = 0.25) {
    const g = this.glints.find((q) => q.life <= 0);
    if (!g) return;
    g.life = g.max = max;
    g.size = size;
    g.s.position.set(x, y, z);
    g.s.scale.setScalar(size);
    g.s.material.opacity = 0.9;
    g.s.visible = true;
  }

  _particles(dt) {
    let any = false;
    for (const g of this.glints) {
      if (g.life <= 0) continue;
      any = true;
      g.life -= dt;
      if (g.life <= 0) { g.s.visible = false; continue; }
      const u = 1 - g.life / g.max;
      g.s.scale.setScalar(g.size * (0.4 + 0.8 * Math.sin(u * Math.PI)));
      g.s.material.opacity = 0.95 * (1 - u);
    }
    return any;
  }

  _toast(msg, warn = false) {
    clearTimeout(this.toastTimer);
    this.ui.toast.textContent = msg;
    this.ui.toast.classList.toggle('is-warn', warn);
    this.ui.toast.classList.add('is-on');
    this.toastTimer = setTimeout(() => this.ui.toast.classList.remove('is-on'), 2600);
  }

  _buildUi() {
    const root = document.createElement('div');
    root.className = 'asm-root';
    root.innerHTML = `
      <aside class="card asm-panel">
        <div class="asm-head">
          <div>
            <div class="eyebrow">TEARDOWN ASSEMBLY</div>
            <h2 class="asm-title">Assemble ${this.def.name}</h2>
          </div>
          <span class="asm-timer">0:00</span>
        </div>
        <div class="asm-progress-row">
          <div class="asm-bar"><div class="asm-bar-fill"></div></div>
          <span class="asm-count">0 / 0</span>
        </div>
        <div class="asm-step-card">
          <div class="asm-step-label">Preparing parts tray…</div>
          <div class="asm-step-desc"></div>
        </div>
        <div class="asm-actions">
          <button type="button" class="tool-btn asm-btn-hint">Hint</button>
          <button type="button" class="tool-btn asm-btn-auto">Auto-place next</button>
          <button type="button" class="tool-btn asm-btn-challenge">Challenge</button>
        </div>
        <ol class="asm-list"></ol>
        <div class="asm-footer">
          <button type="button" class="tool-btn asm-btn-restart">Restart</button>
          <button type="button" class="tool-btn active asm-btn-exit">Exit assembly</button>
        </div>
      </aside>
      <div class="asm-done card" hidden>
        <h3 class="asm-done-title"></h3>
        <p class="asm-done-text"></p>
        <div class="asm-done-btns">
          <button type="button" class="tool-btn asm-btn-again">Assemble again</button>
          <button type="button" class="tool-btn active asm-btn-close">Back to viewer</button>
        </div>
      </div>
      <div class="asm-pins"></div>
      <div class="asm-target-pin" hidden></div>
      <div class="asm-tip"></div>
      <div class="asm-toast"></div>
      <div class="asm-ring">
        <svg viewBox="0 0 52 52"><circle class="asm-ring-bg" cx="26" cy="26" r="22"/><circle class="asm-ring-fg" cx="26" cy="26" r="22"/></svg>
        <span>Hold</span>
      </div>
    `;

    const q = (s) => root.querySelector(s);
    this.ui = {
      root,
      panel: q('.asm-panel'),
      timer: q('.asm-timer'),
      barFill: q('.asm-bar-fill'),
      count: q('.asm-count'),
      stepLabel: q('.asm-step-label'),
      stepDesc: q('.asm-step-desc'),
      list: q('.asm-list'),
      pins: q('.asm-pins'),
      targetPin: q('.asm-target-pin'),
      tip: q('.asm-tip'),
      toast: q('.asm-toast'),
      ring: q('.asm-ring'),
      ringFg: q('.asm-ring-fg'),
      done: q('.asm-done'),
      doneTitle: q('.asm-done-title'),
      doneText: q('.asm-done-text'),
      btnChallenge: q('.asm-btn-challenge'),
    };

    q('.asm-btn-hint').addEventListener('click', () => this.hint());
    q('.asm-btn-auto').addEventListener('click', () => this.auto());
    this.ui.btnChallenge.addEventListener('click', () => {
      this.challenge = !this.challenge;
      this.ui.btnChallenge.classList.toggle('active', this.challenge);
      this._refresh();
      this.viewer.dirty = true;
    });
    q('.asm-btn-restart').addEventListener('click', () => this.restart());
    q('.asm-btn-exit').addEventListener('click', () => this.stop());
    q('.asm-btn-again').addEventListener('click', () => this.restart());
    q('.asm-btn-close').addEventListener('click', () => this.stop());

    this.pieces.forEach((p, idx) => {
      const li = document.createElement('li');
      li.className = 'asm-row';
      li.innerHTML = `<span class="asm-row-num">${idx + 1}</span><span class="asm-row-name">${p.label}</span><span class="asm-row-state">Tray</span>`;
      li.addEventListener('click', () => {
        if (p.state === 'tray') this._pick(p);
      });
      this.ui.list.appendChild(li);
      p.row = li;

      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'asm-pin';
      pin.textContent = String(idx + 1);
      pin.title = `#${idx + 1}: ${p.label}`;
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        if (p.state === 'tray') this._pick(p);
      });
      this.ui.pins.appendChild(pin);
      p.pin = pin;
    });

    this.viewer.el.parentElement.appendChild(root);
  }

  _updatePins() {
    if (!this._active || !this.ui) return;
    const v = this.viewer;
    const next = this._next();
    const proj = (wx, wy, wz) => {
      _a.set(wx, wy, wz).project(v.camera);
      return {
        x: (_a.x * 0.5 + 0.5) * v.W,
        y: (-_a.y * 0.5 + 0.5) * v.H,
        visible: _a.z < 1 && Math.abs(_a.x) < 0.99 && Math.abs(_a.y) < 0.99,
      };
    };

    for (const p of this.pieces) {
      if (!p.pin) continue;
      if (this.phase === 'done' || p.state === 'fastened' || p.state === 'fastening') {
        p.pin.hidden = true;
        continue;
      }
      const bx = p.ph.wbox;
      const cx = (bx.min.x + bx.max.x) / 2;
      const cy = bx.max.y + 1.5;
      const cz = (bx.min.z + bx.max.z) / 2;
      const pt = proj(cx, cy, cz);
      if (!pt.visible) {
        p.pin.hidden = true;
        continue;
      }
      p.pin.hidden = false;
      p.pin.style.left = `${pt.x}px`;
      p.pin.style.top = `${pt.y}px`;
      p.pin.classList.toggle('is-next', p === next && !this.carried && this.phase === 'play');
      p.pin.classList.toggle('is-tacked', p.state === 'tacked');
      p.pin.classList.toggle('is-carried', p.state === 'carried');
    }

    const tp = this.ui.targetPin;
    const showTarget = this.phase === 'play' && !this.challenge && (this.carried || (next && !this.anyTacked));
    const targetPiece = this.carried || next;
    if (showTarget && targetPiece) {
      const h = targetPiece.home;
      const pt = proj(h.c.x, this.topY + 1.5, h.c.z);
      if (pt.visible) {
        tp.hidden = false;
        tp.textContent = `#${targetPiece.order}`;
        tp.style.left = `${pt.x}px`;
        tp.style.top = `${pt.y}px`;
      } else {
        tp.hidden = true;
      }
    } else {
      tp.hidden = true;
    }
  }

  _refresh() {
    if (!this._active) return;
    let done = 0;
    let tacked = null;
    const next = this._next();
    for (const p of this.pieces) {
      if (p.state === 'fastened') done++;
      if (p.state === 'tacked' && !tacked) tacked = p;
      const isNext = !this.carried && !tacked && p === next;
      const st = p.state === 'fastened' ? 'Done' : p.state === 'tacked' || p.state === 'fastening' ? 'Fasten' : p.state === 'carried' ? 'Carried' : isNext ? 'Next' : 'Tray';
      p.row.querySelector('.asm-row-state').textContent = st;
      p.row.classList.toggle('is-done', p.state === 'fastened');
      p.row.classList.toggle('is-tacked', p.state === 'tacked' || p.state === 'fastening');
      p.row.classList.toggle('is-carried', p.state === 'carried');
      p.row.classList.toggle('is-next', isNext);
    }
    this.anyTacked = !!tacked;
    this.ui.count.textContent = `${done} / ${this.pieces.length}`;
    this.ui.barFill.style.width = `${Math.round((done / Math.max(1, this.pieces.length)) * 100)}%`;

    const cur = this.carried || tacked || next;
    if (this.phase === 'done') {
      this.ui.stepLabel.textContent = 'Assembly complete!';
      this.ui.stepDesc.textContent = 'All internal and rear modules are seated and fastened.';
    } else if (this.phase === 'intro') {
      this.ui.stepLabel.textContent = `Disassembling ${this.def.name}…`;
      this.ui.stepDesc.textContent = `Laying out all ${this.pieces.length} numbered modules onto the parts tray.`;
    } else if (this.carried) {
      this.ui.stepLabel.textContent = `Step #${this.carried.order} of ${this.pieces.length} · Place ${this.carried.label}`;
      this.ui.stepDesc.textContent = `Move over the ${this.def.name} chassis and click footprint #${this.carried.order}.`;
    } else if (tacked) {
      this.ui.stepLabel.textContent = `Step #${tacked.order} of ${this.pieces.length} · Fasten ${tacked.label}`;
      this.ui.stepDesc.textContent = 'Hover over the seated module and press & hold with the precision driver to lock it in.';
    } else if (cur) {
      this.ui.stepLabel.textContent = `Step #${cur.order} of ${this.pieces.length} (Place First) · ${cur.label}`;
      this.ui.stepDesc.textContent = cur.text || `Click numbered part #${cur.order} on the tray to pick it up.`;
    }
    this._updatePins();
  }
}
