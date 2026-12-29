import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getDevice, type Lab3DBuiltModel } from '../../renderer/lab3d/registry.js';
import { createLab3DStudioEnv, resolveLab3DDeviceId } from '../../renderer/lab3dStudioEnv';

interface Props {
  deviceId: string;
  explode?: number;
  cameraPreset?: 'hero' | 'front';
  pointerTurn?: boolean;
  autoRotate?: boolean;
  cameraDistanceScale?: number;
  cameraTargetOffsetX?: number;
  cameraTargetOffsetY?: number;
  presentationScale?: number;
  className?: string;
}

export const RealHardwareStage3D: React.FC<Props> = ({
  deviceId,
  explode = 0,
  cameraPreset = 'hero',
  pointerTurn = false,
  autoRotate = true,
  cameraDistanceScale = 1,
  cameraTargetOffsetX = 0,
  cameraTargetOffsetY = 0,
  presentationScale = 1,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<Lab3DBuiltModel | null>(null);
  const explodeRef = useRef(explode);
  const pointerTurnRef = useRef(pointerTurn);
  const autoRotateRef = useRef(autoRotate);
  const distScaleRef = useRef(cameraDistanceScale);
  const presetRef = useRef(cameraPreset);

  explodeRef.current = explode;
  pointerTurnRef.current = pointerTurn;
  autoRotateRef.current = autoRotate;
  distScaleRef.current = cameraDistanceScale;
  presetRef.current = cameraPreset;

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
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    Object.assign(renderer.domElement.style, {
      display: 'block',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
    });
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createLab3DStudioEnv(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(28, 1, 1, 4000);

    const key = new THREE.DirectionalLight(0xfff4e6, 2.5);
    key.position.set(-140, 180, 170);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd9e8ff, 0.85);
    rim.position.set(150, 90, -180);
    scene.add(rim);

    scene.add(new THREE.HemisphereLight(0xfff8ee, 0x20242c, 0.25));

    const pivot = new THREE.Group();
    scene.add(pivot);

    const resolvedId = resolveLab3DDeviceId(deviceId);
    const def = getDevice(resolvedId);
    const built = def.build({ finish: def.defaultFinish });
    built.setExplode(explodeRef.current);
    modelRef.current = built;

    built.group.scale.setScalar(presentationScale);
    pivot.add(built.group);

    const radius = 0.52 * Math.hypot(built.w, built.h, built.d) * presentationScale;

    let width = Math.max(2, container.clientWidth);
    let height = Math.max(2, container.clientHeight);
    const updateSize = () => {
      width = Math.max(2, container.clientWidth);
      height = Math.max(2, container.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (event: PointerEvent) => {
      if (!pointerTurnRef.current) return;
      pointerX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let yaw = presetRef.current === 'hero' ? 0.52 : 0.42;
    let pitch = presetRef.current === 'hero' ? -0.14 : -0.06;
    let currentExplode = explodeRef.current;
    let rafId = 0;
    let lastTime = 0;

    const fitDistance = () => {
      const vf = (camera.fov * Math.PI) / 180;
      const tanV = Math.tan(vf / 2);
      const tanH = tanV * (width / height);
      const dV = radius / Math.sin(Math.atan(tanV));
      const dH = radius / Math.sin(Math.atan(tanH));
      return Math.max(dV, dH) * 1.18 * distScaleRef.current;
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = lastTime ? Math.max(0, Math.min(0.05, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      // Smoothly interpolate explode factor
      const targetExp = explodeRef.current;
      if (Math.abs(targetExp - currentExplode) > 0.0005) {
        currentExplode += (targetExp - currentExplode) * (1 - Math.exp(-dt * 12));
        built.setExplode(currentExplode);
      } else if (currentExplode !== targetExp) {
        currentExplode = targetExp;
        built.setExplode(currentExplode);
      }

      if (presetRef.current === 'front') {
        // Scroll teardown: showcase depth and separated internal layers cleanly
        const targetYaw = 0.42 + currentExplode * 0.46;
        const targetPitch = -0.06 + Math.sin(currentExplode * Math.PI) * 0.08;
        yaw += (targetYaw - yaw) * (1 - Math.exp(-dt * 8));
        pitch += (targetPitch - pitch) * (1 - Math.exp(-dt * 8));
      } else if (pointerTurnRef.current) {
        const targetYaw = 0.52 + pointerX * 0.48 + currentExplode * 0.28;
        const targetPitch = -0.14 + pointerY * 0.16;
        yaw += (targetYaw - yaw) * (1 - Math.exp(-dt * 6.5));
        pitch += (targetPitch - pitch) * (1 - Math.exp(-dt * 6.5));
      } else if (autoRotateRef.current) {
        yaw += dt * 0.34;
        const targetPitch = -0.14;
        pitch += (targetPitch - pitch) * (1 - Math.exp(-dt * 5));
      }

      pivot.rotation.y = yaw;
      pivot.rotation.x = pitch;

      const dist = fitDistance() * (1 + currentExplode * 0.14);
      camera.position.set(cameraTargetOffsetX, cameraTargetOffsetY, dist);
      camera.lookAt(cameraTargetOffsetX, cameraTargetOffsetY, 0);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      built.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      modelRef.current = null;
    };
  }, [deviceId, presentationScale, cameraTargetOffsetX, cameraTargetOffsetY]);

  return <div ref={containerRef} className={`w-full h-full ${className}`} />;
};
