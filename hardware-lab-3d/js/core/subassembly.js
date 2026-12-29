import * as THREE from 'three';
import { rrShape } from './builder.js';
import { createMaterialSet } from './materials.js';
import { buildSubAssemblyKit } from './parts-subassembly.js';

const ORANGE = 0xff6a2b;
const HOLD_SEC = 0.72;
const PROUD = 1.4;
const CLEAR = 9.0;
const TOL = 8.0;
const TRAY_GAP = 14.0;
const SLOT_PAD = 5.0;
const SLOT_MIN = 11.0;
const FOAM_PAD = 4.5;
const CAM_DIR = new THREE.Vector3(-0.16, 0.94, 0.78).normalize();
const ISO_DIR = new THREE.Vector3(-0.48, 0.68, 0.78).normalize();

const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _t = new THREE.Vector3();
const _bx = new THREE.Box3();
const _m = new THREE.Matrix4();

const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeBack = (t) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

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

  size(w, d, lw = 0.6) {
    if (Math.abs(w - this.w) < 1e-3 && Math.abs(d - this.d) < 1e-3) return;
    this.w = w;
    this.d = d;
    const r = Math.min(1.6, w * 0.25, d * 0.25);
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

function buildToolMesh(kind = 'solder') {
  const grp = new THREE.Group();
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xd9d4c8,
    metalness: 0.96,
    roughness: 0.22,
    emissive: kind === 'solder' ? 0xff4a12 : 0x000000,
    emissiveIntensity: kind === 'solder' ? 0.35 : 0,
  });
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.28 });
  const gripMat = new THREE.MeshStandardMaterial({ color: kind === 'solder' ? 0x2261c4 : 0x22252b, roughness: 0.45 });
  const collarMat = new THREE.MeshStandardMaterial({ color: kind === 'solder' ? 0xc39a67 : ORANGE, roughness: 0.55 });

  const lathe = (pts, mat) => {
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), 22);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    grp.add(m);
  };
  lathe([[0.18, 0], [0.5, 1.4], [1.1, 9], [1.1, 20], [0.01, 20]], tipMat);
  lathe([[0.01, 20], [2.0, 20], [2.0, 34], [0.01, 34]], barrelMat);
  lathe([[0.01, 34], [3.6, 36], [3.6, 48], [0.01, 48]], collarMat);
  lathe([[0.01, 48], [3.8, 50], [3.5, 80], [2.0, 86], [0.01, 86]], gripMat);
  grp.scale.setScalar(0.8);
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

/**
 * Component-level Fix & Micro-Assembly Workbench.
 * Launches when the user clicks "Fix / Assemble Module" on ANY selected part of the iPhone 16 Pro Max.
 */
export class ModuleWorkbench {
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

  start(partId, partInfo, finishKeyOrObj = 'desert', deviceDef = null) {
    const v = this.viewer;
    if (this._active) this.stop();
    if (!v.model) throw new Error('ModuleWorkbench.start: mount phone first');

    this.partId = partId;
    this.partInfo = partInfo;
    this.finishKey = finishKeyOrObj;
    this.deviceDef = deviceDef;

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
      modelVisible: v.model.group.visible,
    };

    v.model.group.visible = false;
    v.locked = true;
    v.autoRotate = false;
    v.focusId = null;
    v.highlight(null);
    v.hoverBox.visible = false;
    v.ground.position.y = 0;
    c.maxPolarAngle = Math.PI * 0.47;
    c.minDistance = 40;

    this.phase = 'intro';
    this.challenge = false;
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
    this.smokeAcc = 0;
    this.glintAcc = 0;
    this.ndc = new THREE.Vector2();
    this.ptrPx = { x: 0, y: 0 };
    this.ptrIn = false;
    this.rayOk = this.bpOk = this.gpOk = false;
    this.ray = new THREE.Raycaster();
    this.bp = new THREE.Vector3();
    this.gp = new THREE.Vector3();
    this.toolPos = new THREE.Vector3();

    const finishArg = this.deviceDef?.finishes?.[this.finishKey] || this.finishKey;
    const M = createMaterialSet(finishArg);
    this.kit = buildSubAssemblyKit(partId, M, this.deviceDef, this.partInfo);
    this._buildStage();
    this._buildUi();
    this._active = true;
    this._measure();
    this._layout(true);
    v.env?.setMode?.('assembly');
    v.env?.setBoard?.({
      w: Math.max(this.boardBox.max.x - this.boardBox.min.x, 70),
      h: Math.max(this.boardBox.max.z - this.boardBox.min.z, 50),
    });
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

    this._flyCamera(850);
    this._takeApart(false);
    this._refresh();
    this._emit('start', { partId });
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

    for (const m of this.ghosts.values()) m.dispose();
    this.ghosts.clear();

    v.scene.remove(this.fx);
    this.fx.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    this.own.forEach((x) => x.dispose());
    this.foot.dispose();
    this.nextMark.dispose();
    this.ui.root.remove();

    v.model.group.visible = s.modelVisible;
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
    v.dirty = true;

    this.pieces = [];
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
    this.solderIron.visible = false;
    this.driverTool.visible = false;
    this._ring(null);
    this.phase = 'intro';
    this._measure();
    this._flyCamera(750);
    this._takeApart(false);
    this._refresh();
  }

  _buildStage() {
    const fx = (this.fx = new THREE.Group());
    fx.name = 'subassembly-fx';
    const own = (this.own = []);
    const keep = (x) => { own.push(x); return x; };

    const { base, steps } = this.kit;
    this.topY = base.t + 0.6;
    base.group.position.set(0, this.topY, 0);
    fx.add(base.group);

    const hw = base.w / 2 + FOAM_PAD;
    const hd = base.h / 2 + FOAM_PAD;
    this.boardBox = new THREE.Box3(new THREE.Vector3(-hw, 0, -hd), new THREE.Vector3(hw, this.topY + 6, hd));

    const fg = new THREE.ExtrudeGeometry(rrShape(base.w + 2 * FOAM_PAD, base.h + 2 * FOAM_PAD, 4.5), {
      depth: 0.55,
      bevelEnabled: true,
      bevelSize: 0.2,
      bevelThickness: 0.2,
      bevelSegments: 2,
      curveSegments: 12,
    });
    fg.rotateX(-Math.PI / 2);
    this.foam = new THREE.Mesh(fg, keep(new THREE.MeshStandardMaterial({ color: 0x1a1e25, roughness: 0.96 })));
    this.foam.receiveShadow = true;
    fx.add(this.foam);

    this.trayG = new THREE.Group();
    fx.add(this.trayG);
    this.trayMat = keep(new THREE.MeshStandardMaterial({ color: 0x262932, roughness: 0.9 }));
    this.rimMat = keep(new THREE.MeshStandardMaterial({ color: 0x373c48, roughness: 0.75 }));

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

    const lg = new THREE.CylinderGeometry(0.2, 0.2, 1, 8);
    lg.translate(0, 0.5, 0);
    this.guide = new THREE.Mesh(lg, basic(0.55));
    this.guide.visible = false;
    fx.add(this.guide);

    const rg = new THREE.RingGeometry(1.2, 1.8, 28);
    rg.rotateX(-Math.PI / 2);
    this.land = new THREE.Mesh(rg, basic(0.85));
    this.land.visible = false;
    this.land.renderOrder = 4;
    fx.add(this.land);

    this.solderIron = buildToolMesh('solder');
    this.solderIron.visible = false;
    this.driverTool = buildToolMesh('driver');
    this.driverTool.visible = false;
    fx.add(this.solderIron, this.driverTool);

    const smokeTex = keep(
      softTex((g) => {
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(250,250,252,0.88)');
        gr.addColorStop(0.4, 'rgba(220,226,238,0.45)');
        gr.addColorStop(1, 'rgba(140,150,172,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
      }),
    );
    this.smoke = Array.from({ length: 12 }, () => {
      const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0, depthWrite: false })));
      s.visible = false;
      s.renderOrder = 6;
      fx.add(s);
      return { s, life: 0, max: 1, vx: 0, vy: 0, vz: 0, size: 3.5 };
    });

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
      return { s, life: 0, max: 0.25, size: 3.5 };
    });

    this.ghosts = new Map();
    this.pieces = steps.map((st, idx) => {
      const homePos = new THREE.Vector3(st.homeLocal[0], this.topY + st.homeLocal[1], st.homeLocal[2]);
      const obj = st.obj;
      obj.position.copy(homePos);
      fx.add(obj);
      const lbox = localBox([obj], obj);
      const wbox = poseBox(lbox, homePos, obj.quaternion, new THREE.Box3());
      const sz = wbox.getSize(new THREE.Vector3());
      const ctr = wbox.getCenter(new THREE.Vector3());
      const ph = {
        obj,
        lbox,
        pos: homePos.clone(),
        quat: obj.quaternion.clone(),
        queue: [],
        wbox,
        tray: { pos: new THREE.Vector3(), quat: obj.quaternion.clone(), x: 0, z: 0, w: 0, d: 0 },
        ghost: false,
      };
      const piece = {
        id: st.id,
        order: idx + 1,
        label: st.label,
        text: st.desc,
        tool: st.tool,
        home: {
          pos: homePos,
          quat: obj.quaternion.clone(),
          off: ctr.clone().sub(homePos),
          hx: Math.max(sz.x / 2, 3.5),
          hz: Math.max(sz.z / 2, 3.5),
          c: new THREE.Vector3(ctr.x, this.topY, ctr.z),
          topY: wbox.max.y,
        },
        ph,
        state: 'tray',
        row: null,
        pin: null,
        shake: 0,
      };
      ph.piece = piece;
      return piece;
    });

    this.planeTop = new THREE.Plane(UP, -this.topY);
    this.planeGround = new THREE.Plane(UP, -0.5);
    this.viewer.scene.add(fx);
  }

  _next() {
    return this.pieces.find((p) => p.state === 'tray') || null;
  }

  _apply(ph) {
    ph.obj.position.copy(ph.pos);
    ph.obj.quaternion.copy(ph.quat);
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
        o.userData.subMat = o.material;
        let g = this.ghosts.get(o.material);
        if (!g) {
          g = o.material.clone();
          g.transparent = true;
          g.opacity = (o.material.opacity ?? 1) * 0.72;
          g.depthWrite = true;
          this.ghosts.set(o.material, g);
        }
        o.material = g;
      } else if (o.userData.subMat) {
        o.material = o.userData.subMat;
        delete o.userData.subMat;
      }
    });
  }

  _tween(ph, pos, quat, o = {}) {
    ph.queue.push({
      pos: pos.clone(),
      quat: quat.clone(),
      dur: o.dur ?? 0.45,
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
    const rightW = v.W < 1020 ? 265 : 320;
    const f = compact ? { top: 20, left: 0, right: 0, bottom: 220 } : { top: 20, left: 0, right: rightW, bottom: 20 };
    Object.assign(v.frame, f);
    v._applyFrame();
    v.dirty = true;
  }

  _resized() {
    if (!this._active) return;
    this._measure();
    this._layout(false);
    if (!this.camTouched) this._flyCamera(400);
  }

  _layout(first) {
    const bb = this.boardBox;
    const bw = bb.max.x - bb.min.x;

    for (const p of this.pieces) {
      const ph = p.ph;
      const t = ph.tray;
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

    const maxRowW = Math.max(bw * 1.9, 130);
    const rows = [];
    let curRow = null;
    for (const p of this.pieces) {
      const ph = p.ph;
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
        t.pos.set(t.x - t.ox, 0.7 - t.oy, t.z - t.oz);
        maxH = Math.max(maxH, t.h);
        x += t.sw;
      }
      z += r.d;
    }

    const pad = 5;
    this.trayBox = new THREE.Box3(
      new THREE.Vector3(-trayW / 2 - pad, 0, z0 - pad),
      new THREE.Vector3(trayW / 2 + pad, maxH + 2, z + pad),
    );
    this.allBox = this.boardBox.clone().union(this.trayBox);
    this._buildTray();

    if (!first) {
      for (const p of this.pieces) {
        if (p.state === 'tray' && !p.ph.queue.length) {
          p.ph.pos.copy(p.ph.tray.pos);
          p.ph.quat.copy(p.ph.tray.quat);
          this._rest(p.ph);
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
    const flat = new THREE.ShapeGeometry(rrShape(w, d, 5), 10);
    flat.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(flat, this.trayMat);
    mesh.receiveShadow = true;
    mesh.position.y = 0.2;

    const lip = rrShape(w + 2.6, d + 2.6, 6.2);
    lip.holes.push(rrShape(w, d, 5));
    const lg = new THREE.ExtrudeGeometry(lip, { depth: 1.8, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 2, curveSegments: 10 });
    lg.rotateX(-Math.PI / 2);
    const rim = new THREE.Mesh(lg, this.rimMat);
    rim.castShadow = rim.receiveShadow = true;
    rim.position.y = 0.4;
    g.add(mesh, rim);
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
    const lx = tanV * (v.W / v.H) * (fw / v.W) * 0.9;
    const ly = tanV * (fh / v.H) * 0.86;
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
    let lo = 30;
    let hi = 3500;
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
    const raw = Math.max(Math.abs(bx.min.x), Math.abs(bx.max.x), Math.abs(bx.min.z), Math.abs(bx.max.z)) * 1.25;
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
    };
    if (instant) {
      for (const p of this.pieces) {
        p.ph.pos.copy(p.ph.tray.pos);
        p.ph.quat.copy(p.ph.tray.quat);
        this._rest(p.ph);
      }
      begin();
      return;
    }
    let last = 0;
    this.pieces.slice().reverse().forEach((p, i) => {
      const ph = p.ph;
      ph.queue.length = 0;
      const wait = i * 0.06;
      const lift = ph.pos.clone();
      lift.y += 12;
      this._tween(ph, lift, ph.quat, { wait, dur: 0.3, ease: easeOut });
      this._tween(ph, ph.tray.pos, ph.tray.quat, { wait: 0, dur: 0.6, arc: 12 });
      last = Math.max(last, wait + 0.3 + 0.6);
    });
    this._after(last + 0.1, begin);
  }

  _inFoot(h, p, tol) {
    return Math.abs(p.x - h.c.x) <= h.hx + tol && Math.abs(p.z - h.c.z) <= h.hz + tol
      ? Math.hypot(p.x - h.c.x, p.z - h.c.z)
      : Infinity;
  }

  _onBase(p, m = 0) {
    return Math.abs(p.x) <= this.kit.base.w / 2 + m && Math.abs(p.z) <= this.kit.base.h / 2 + m;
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
      _bx.copy(p.ph.wbox).expandByScalar(1.8);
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
      _bx.copy(p.ph.wbox).expandByScalar(2.0);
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
    if (this.carried) g = { type: 'drop' };
    else {
      const tp = this._trayHit();
      if (tp) { this._pick(tp); g = { type: 'pick' }; }
      else {
        const sp = this._tackedHit();
        if (sp) { g = { type: 'hold' }; this.hold = { piece: sp, t: 0 }; }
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
    if (this.carried || this.hold || this.solderIron.visible || this.driverTool.visible || this.anyTacked) {
      this.viewer.dirty = true;
    }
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
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 20) this._tryDrop(true);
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
    this._tween(piece.ph, piece.ph.tray.pos, piece.ph.tray.quat, { dur: 0.4, arc: 5 });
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
    if (this.gpOk && this._onTray(this.gp, 4) && !this._onBase(p, 4)) {
      this._return(c);
      return;
    }
    if (!this._onBase(p, 8)) {
      if (!dragged) this._toast('Move the sub-component over the module substrate and click its footprint.');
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
      dur: 0.28,
      ease: easeBack,
      done: () => {
        if (piece.state !== 'flying') return;
        piece.state = 'tacked';
        this._refresh();
      },
    });
    this._refresh();
  }

  _fixed(piece) {
    const ph = piece.ph;
    const h = piece.home;
    piece.state = 'done';
    this.lastPiece = piece;
    ph.queue.length = 0;
    this._tween(ph, h.pos, h.quat, { dur: 0.16, ease: easeOut });
    for (let i = 0; i < 6; i++) {
      this._glint(
        h.c.x + (Math.random() - 0.5) * h.hx * 1.4,
        h.topY + 1.2,
        h.c.z + (Math.random() - 0.5) * h.hz * 1.4,
        3.2 + Math.random() * 2,
        0.3 + Math.random() * 0.15,
      );
    }
    this._refresh();
    if (this.pieces.every((p) => p.state === 'done')) {
      this._after(0.42, () => this._finish());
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
    const fix = () => {
      if (p.state !== 'tacked' && p.state !== 'flying') return;
      p.state = 'fixing';
      if (p.tool === 'solder') {
        for (let i = 0; i < 3; i++) this._puff(p.home.c.x, p.home.topY + 1, p.home.c.z);
      }
      this._after(0.28, () => {
        if (p.state === 'fixing') this._fixed(p);
      });
      this._refresh();
    };
    if (p.state === 'tacked') {
      fix();
      return;
    }
    p.state = 'flying';
    p.ph.queue.length = 0;
    const target = p.home.pos.clone();
    target.y += PROUD;
    this._tween(p.ph, target, p.home.quat, { dur: 0.5, arc: 12, done: fix });
    this._refresh();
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
    this.solderIron.visible = false;
    this.driverTool.visible = false;
    this.trayG.visible = false;
    this.foam.visible = false;
    this._setHover(null);
    this.ui.timer.textContent = mmss(this.seconds);
    this._refresh();

    const u = this.ui;
    u.doneTitle.textContent = `${this.partInfo.name} Repaired · ${mmss(this.seconds)}`;
    const bits = [`All ${this.pieces.length} sub-components assembled & fixed`];
    if (this.hints) bits.push(`${this.hints} hint${this.hints === 1 ? '' : 's'}`);
    if (this.misses) bits.push(`${this.misses} misplaced drop${this.misses === 1 ? '' : 's'}`);
    u.doneText.textContent = bits.join(' · ') + '.';
    u.done.hidden = false;

    this.viewer._goto(this._pose(this.boardBox, ISO_DIR), 1000);
    this.viewer.dirty = true;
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

    for (const p of this.pieces) {
      if (p.ph.queue.length) {
        this._stepTween(p.ph, dt);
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
      if (this._toolTick(dt, now)) dirty = true;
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

    const activeToolVis = this.solderIron.visible || this.driverTool.visible;
    const cur = this.carried ? 'grabbing' : activeToolVis ? 'none' : this.hoverPiece ? 'pointer' : 'grab';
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
        _t.y += 4.0;
      } else {
        _t.set(this.bp.x - h.off.x, this.topY + CLEAR - ph.lbox.min.y, this.bp.z - h.off.z);
      }
    } else {
      _t.copy(ph.tray.pos);
      _t.y += 12;
    }
    if (c.shake > 0) {
      c.shake = Math.max(0, c.shake - dt);
      _t.x += Math.sin(c.shake * 46) * 2.2 * c.shake;
    }
    ph.pos.lerp(_t, 1 - Math.exp(-dt * 16));
    ph.quat.slerp(h.quat, 1 - Math.exp(-dt * 12));
    this._apply(ph);

    this.guide.visible = this.land.visible = this.bpOk;
    if (this.bpOk) {
      _a.copy(h.off).add(ph.pos);
      const surf = this._onBase(_a, 0) ? this.topY : 0.4;
      const y0 = Math.max(surf + 0.4, ph.pos.y - 1.2);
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

  _toolTick(dt, now) {
    const h = this.hold;
    const over = this._tackedHit();
    const show = !this.carried && this.bpOk && !this.hoverPiece && (h ? true : this.anyTacked && this._onBase(this.bp, 10));
    if (!show) {
      const had = this.solderIron.visible || this.driverTool.visible;
      this.solderIron.visible = false;
      this.driverTool.visible = false;
      this._ring(null);
      return had;
    }

    const activeKind = (over || this.pieces.find((q) => q.state === 'tacked'))?.tool || 'solder';
    const toolObj = activeKind === 'solder' ? this.solderIron : this.driverTool;
    const otherObj = activeKind === 'solder' ? this.driverTool : this.solderIron;
    otherObj.visible = false;

    if (h) {
      if (over !== h.piece) { h.piece = over; h.t = 0; }
      if (over) h.t += dt;
    }
    const touching = !!(h && over);
    if (over) _t.set(over.home.c.x, over.home.topY + (touching ? 0.4 : 2.2), over.home.c.z);
    else _t.set(this.bp.x, this.topY + 5, this.bp.z);

    if (!toolObj.visible) {
      toolObj.visible = true;
      this.toolPos.copy(_t);
    } else {
      this.toolPos.lerp(_t, 1 - Math.exp(-dt * 24));
    }

    const cam = this.viewer.camera;
    _a.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
    _b.setFromMatrixColumn(cam.matrixWorld, 2).setY(0).normalize();
    _c.set(0, 0.88, 0).addScaledVector(_a, 0.36).addScaledVector(_b, 0.32).normalize();
    toolObj.quaternion.setFromUnitVectors(UP, _c);
    toolObj.position.copy(this.toolPos);

    if (touching) {
      if (activeKind === 'solder') {
        toolObj.position.x += Math.sin(now * 0.05) * 0.12;
        toolObj.position.z += Math.cos(now * 0.043) * 0.12;
        this.smokeAcc += dt;
        if (this.smokeAcc > 0.09) {
          this.smokeAcc = 0;
          this._puff(this.toolPos.x, this.toolPos.y + 0.8, this.toolPos.z);
        }
      } else {
        toolObj.rotateY(now * 0.015);
      }
      this.glintAcc += dt;
      if (this.glintAcc > 0.14) {
        this.glintAcc = 0;
        this._glint(this.toolPos.x + (Math.random() - 0.5) * 2, this.toolPos.y + 0.5, this.toolPos.z + (Math.random() - 0.5) * 2, 3.0, 0.2);
      }
      this._ring(over, Math.min(1, h.t / HOLD_SEC));
      if (h.t >= HOLD_SEC) {
        h.piece = null;
        h.t = 0;
        this._ring(null);
        this._fixed(over);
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
      f.size(h.hx * 2 + 1.5, h.hz * 2 + 1.5, 0.7);
      f.group.position.set(h.c.x, this.topY + 0.15, h.c.z);
      f.fade(flash ? 1 : 0.45 + 0.55 * pulse);
    }
    this.nextMark.group.visible = !!np;
    if (np) {
      const t = np.ph.tray;
      this.nextMark.size(t.w + 2.2, t.d + 2.2, 0.6);
      this.nextMark.group.position.set(t.x, 0.35, t.z);
      this.nextMark.fade(0.45 + 0.55 * pulse);
    }
    return !!(fp || np || was);
  }

  _puff(x, y, z) {
    const s = this.smoke.find((q) => q.life <= 0);
    if (!s) return;
    s.life = s.max = 0.8 + Math.random() * 0.35;
    s.vx = (Math.random() - 0.5) * 3;
    s.vy = 6 + Math.random() * 4;
    s.vz = (Math.random() - 0.5) * 3;
    s.size = 3 + Math.random() * 2;
    s.s.position.set(x, y, z);
    s.s.scale.setScalar(1.2);
    s.s.material.opacity = 0.6;
    s.s.visible = true;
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
    for (const s of this.smoke) {
      if (s.life <= 0) continue;
      any = true;
      s.life -= dt;
      if (s.life <= 0) { s.s.visible = false; continue; }
      const u = 1 - s.life / s.max;
      s.s.position.x += s.vx * dt;
      s.s.position.y += s.vy * dt;
      s.s.position.z += s.vz * dt;
      s.s.scale.setScalar(s.size * (0.4 + 1.2 * u));
      s.s.material.opacity = 0.55 * (1 - u);
    }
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
            <div class="eyebrow">MODULE BENCH · ${this.kit.toolName.toUpperCase()}</div>
            <h2 class="asm-title">${this.partInfo.name}</h2>
          </div>
          <span class="asm-timer">0:00</span>
        </div>
        <div class="asm-progress-row">
          <div class="asm-bar"><div class="asm-bar-fill"></div></div>
          <span class="asm-count">0 / 0</span>
        </div>
        <div class="asm-step-card">
          <div class="asm-step-label">Preparing sub-components…</div>
          <div class="asm-step-desc"></div>
        </div>
        <div class="asm-actions">
          <button type="button" class="tool-btn asm-btn-hint">Hint</button>
          <button type="button" class="tool-btn asm-btn-auto">Auto-fix next</button>
          <button type="button" class="tool-btn asm-btn-challenge">Challenge</button>
        </div>
        <ol class="asm-list"></ol>
        <div class="asm-footer">
          <button type="button" class="tool-btn asm-btn-restart">Restart</button>
          <button type="button" class="tool-btn active asm-btn-exit">Back to Device</button>
        </div>
      </aside>
      <div class="asm-done card" hidden>
        <h3 class="asm-done-title"></h3>
        <p class="asm-done-text"></p>
        <div class="asm-done-btns">
          <button type="button" class="tool-btn asm-btn-again">Fix again</button>
          <button type="button" class="tool-btn active asm-btn-close">Back to iPhone</button>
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
      ringText: q('.asm-ring span'),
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
      if (this.phase === 'done' || p.state === 'done' || p.state === 'fixing') {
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
      if (p.state === 'done') done++;
      if (p.state === 'tacked' && !tacked) tacked = p;
      const isNext = !this.carried && !tacked && p === next;
      const actionLabel = p.tool === 'solder' ? 'Solder' : 'Fasten';
      const st = p.state === 'done' ? 'Fixed' : p.state === 'tacked' || p.state === 'fixing' ? actionLabel : p.state === 'carried' ? 'Carried' : isNext ? 'Next' : 'Tray';
      p.row.querySelector('.asm-row-state').textContent = st;
      p.row.classList.toggle('is-done', p.state === 'done');
      p.row.classList.toggle('is-tacked', p.state === 'tacked' || p.state === 'fixing');
      p.row.classList.toggle('is-carried', p.state === 'carried');
      p.row.classList.toggle('is-next', isNext);
    }
    this.anyTacked = !!tacked;
    this.ui.count.textContent = `${done} / ${this.pieces.length}`;
    this.ui.barFill.style.width = `${Math.round((done / Math.max(1, this.pieces.length)) * 100)}%`;

    const cur = this.carried || tacked || next;
    if (this.phase === 'done') {
      this.ui.stepLabel.textContent = 'Module repair complete!';
      this.ui.stepDesc.textContent = `${this.kit.subtitle} — all sub-components fixed.`;
    } else if (this.phase === 'intro') {
      this.ui.stepLabel.textContent = `Opening ${this.partInfo.name}…`;
      this.ui.stepDesc.textContent = `Laying out all ${this.pieces.length} numbered sub-components onto the repair tray.`;
    } else if (this.carried) {
      this.ui.stepLabel.textContent = `Step #${this.carried.order} of ${this.pieces.length} · Place ${this.carried.label}`;
      this.ui.stepDesc.textContent = `Move over the substrate and click footprint #${this.carried.order}.`;
    } else if (tacked) {
      const verb = tacked.tool === 'solder' ? 'Solder' : 'Fasten';
      this.ui.stepLabel.textContent = `Step #${tacked.order} of ${this.pieces.length} · ${verb} ${tacked.label}`;
      this.ui.stepDesc.textContent = `Hover over the seated part and press & hold with the ${tacked.tool === 'solder' ? 'soldering iron' : 'precision driver'}.`;
      this.ui.ringText.textContent = verb;
    } else if (cur) {
      this.ui.stepLabel.textContent = `Step #${cur.order} of ${this.pieces.length} (Place First) · ${cur.label}`;
      this.ui.stepDesc.textContent = cur.text;
    }
    this._updatePins();
  }
}
