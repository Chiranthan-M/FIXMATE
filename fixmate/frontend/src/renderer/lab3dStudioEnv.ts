import * as THREE from 'three';

const LAB3D_DEVICE_ALIASES: Record<string, string> = {
  'apple-iphone-16-pro': 'apple-iphone-16-pro-max',
  'iphone-16-pro-provisional': 'apple-iphone-16-pro-max',
  'iphone-16-pro-us-esim': 'apple-iphone-16-pro-max',
  's24-ultra': 'samsung-galaxy-s24-ultra',
  'pixel-9-pro': 'google-pixel-9-pro',
  'sony-playstation-5-slim': 'sony-ps5-slim',
  'gopro-hero-12-black': 'gopro-hero12-black',
};

/** Resolve catalog / profile IDs into registered hardware-lab-3d device keys. */
export function resolveLab3DDeviceId(deviceId: string): string {
  return LAB3D_DEVICE_ALIASES[deviceId] || deviceId;
}

/** Photo-studio softbox + dark contrast cards matching Hardware Lab 3D Studio. */
export function createLab3DStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const sc = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(60, 40, 60),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.96, 1.0), side: THREE.BackSide })
  );
  sc.add(room);

  const panel = (w: number, h: number, x: number, y: number, z: number, k: number, tint: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(tint[0] * k, tint[1] * k, tint[2] * k),
        side: THREE.DoubleSide,
      })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sc.add(m);
  };

  panel(24, 14, 0, 26, 6, 4.0, [1.0, 0.98, 0.95]);
  panel(14, 22, -22, 10, 14, 5.2, [1.0, 0.96, 0.9]);
  panel(12, 24, 22, 8, -16, 4.2, [0.88, 0.94, 1.0]);
  panel(16, 14, 0, -24, 12, 2.0, [0.92, 0.95, 1.0]);

  const darkCard = (w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.06, 0.08), side: THREE.DoubleSide })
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
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
      else o.material.dispose();
    }
  });
  return tex;
}
