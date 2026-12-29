import * as THREE from 'three';
import { studioEnv } from './viewer.js';

const THUMB_W = 228;
const THUMB_H = 128;

class ThumbRenderer {
  constructor() {
    this.cache = new Map();
    this.pending = new Map();
    this.queue = [];
    this.running = false;
    this._renderer = null;
    this._scene = null;
    this._camera = null;
  }

  _ensureRenderer() {
    if (this._renderer) return;
    const canvas = document.createElement('canvas');
    canvas.width = THUMB_W;
    canvas.height = THUMB_H;
    const r = (this._renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    }));
    r.setSize(THUMB_W, THUMB_H, false);
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.04;

    const scene = (this._scene = new THREE.Scene());
    scene.environment = studioEnv(r);
    scene.environmentIntensity = 0.72;

    const key = new THREE.DirectionalLight(0xfff5e8, 2.3);
    key.position.set(-140, 210, 190);
    const rim = new THREE.DirectionalLight(0xd9e8ff, 0.9);
    rim.position.set(160, 110, -180);
    const fill = new THREE.HemisphereLight(0xffffff, 0x3b4252, 0.35);
    scene.add(key, rim, fill);

    this._camera = new THREE.PerspectiveCamera(25, THUMB_W / THUMB_H, 0.5, 4000);
  }

  request(device) {
    if (!device) return Promise.resolve('');
    const key = device.id;
    if (this.cache.has(key)) return Promise.resolve(this.cache.get(key));
    if (this.pending.has(key)) return this.pending.get(key);

    const p = new Promise((resolve) => {
      this.queue.push({ device, resolve });
      this._kick();
    });
    this.pending.set(key, p);
    return p;
  }

  prioritize(devices = []) {
    const ids = new Set(devices.map((d) => d.id));
    if (!ids.size || this.queue.length < 2) return;
    const front = [];
    const rest = [];
    for (const item of this.queue) {
      if (ids.has(item.device.id)) front.push(item);
      else rest.push(item);
    }
    this.queue = [...front, ...rest];
  }

  _kick() {
    if (this.running) return;
    this.running = true;
    const step = () => {
      const budget = 3;
      let count = 0;
      while (count < budget && this.queue.length > 0) {
        const job = this.queue.shift();
        const url = this._renderOne(job.device);
        this.pending.delete(job.device.id);
        job.resolve(url);
        count++;
      }
      if (this.queue.length > 0) {
        requestAnimationFrame(step);
      } else {
        this.running = false;
      }
    };
    requestAnimationFrame(step);
  }

  _renderOne(device) {
    if (this.cache.has(device.id)) return this.cache.get(device.id);
    this._ensureRenderer();

    const finish = device.defaultFinish || Object.keys(device.finishes || {})[0] || 'primary';
    let built;
    try {
      built = device.build({ finish });
    } catch {
      return '';
    }

    const pivot = new THREE.Group();
    const isSlabPhone = device.category === 'Smartphones' && !built.parts?.keypad && !built.parts?.hinge;
    if (isSlabPhone) {
      // Showcase sculpted chassis rails + rear camera module in a Robotics Lab isometric diagonal hero pose
      built.group.rotation.y = Math.PI - 0.34;
      pivot.rotation.order = 'ZYX';
      pivot.rotation.z = -0.62;
      pivot.rotation.x = -0.66;
    }
    pivot.add(built.group);
    this._scene.add(pivot);
    pivot.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(pivot);
    const center = box.getCenter(new THREE.Vector3());
    const min = box.min;
    const max = box.max;
    const corners = [
      new THREE.Vector3(min.x, min.y, min.z),
      new THREE.Vector3(min.x, min.y, max.z),
      new THREE.Vector3(min.x, max.y, min.z),
      new THREE.Vector3(min.x, max.y, max.z),
      new THREE.Vector3(max.x, min.y, min.z),
      new THREE.Vector3(max.x, min.y, max.z),
      new THREE.Vector3(max.x, max.y, min.z),
      new THREE.Vector3(max.x, max.y, max.z),
    ];

    const viewVec = isSlabPhone
      ? new THREE.Vector3(0.18, 0.42, 0.90).normalize()
      : new THREE.Vector3(0.66, 0.38, 0.86).normalize();

    const cam = this._camera;
    const distInit = Math.max(40, box.getSize(new THREE.Vector3()).length() * 1.4);
    cam.position.copy(center).addScaledVector(viewVec, distInit);
    cam.lookAt(center);
    cam.updateMatrixWorld(true);

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const camUp = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).normalize();
    const camFwd = new THREE.Vector3().subVectors(center, cam.position).normalize();

    let halfW = 1;
    let halfH = 1;
    let halfD = 1;
    for (const c of corners) {
      const rel = c.clone().sub(center);
      halfW = Math.max(halfW, Math.abs(rel.dot(camRight)));
      halfH = Math.max(halfH, Math.abs(rel.dot(camUp)));
      halfD = Math.max(halfD, Math.abs(rel.dot(camFwd)));
    }

    const fovV = THREE.MathUtils.degToRad(cam.fov);
    const tanHalfV = Math.tan(fovV / 2);
    const tanHalfH = tanHalfV * cam.aspect;
    const distV = halfH / (tanHalfV * 0.80);
    const distH = halfW / (tanHalfH * 0.84);
    const dist = Math.max(distV, distH) + halfD * 0.55;

    cam.position.copy(center).addScaledVector(viewVec, dist);
    cam.near = Math.max(0.5, dist - halfD * 3);
    cam.far = dist + halfD * 6 + 200;
    cam.updateProjectionMatrix();
    cam.lookAt(center);

    this._renderer.render(this._scene, cam);
    const dataUrl = this._renderer.domElement.toDataURL('image/png');

    this._scene.remove(pivot);
    built.dispose?.();
    this.cache.set(device.id, dataUrl);
    return dataUrl;
  }
}

export const thumbRenderer = new ThumbRenderer();
