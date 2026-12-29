import * as THREE from 'three';
import type { DeviceProfile } from '@fixmate/model';

export interface DeviceBuilderContext {
  profile: DeviceProfile;
  displayLayer: THREE.Group;
  midplateLayer: THREE.Group;
  motherboardLayer: THREE.Group;
  batteryLayer: THREE.Group;
  cameraLayer: THREE.Group;
  chassisLayer: THREE.Group;
  layerZOffsets: {
    display: { home: number; exploded: number };
    midplate: { home: number; exploded: number };
    motherboard: { home: number; exploded: number };
    battery: { home: number; exploded: number };
    camera: { home: number; exploded: number };
    chassis: { home: number; exploded: number };
  };
  registerMesh: (mesh: THREE.Mesh, componentId: string, layerKey: string) => void;
  makeRoundedShape: (w: number, h: number, r: number) => THREE.Shape;
  createScrewMesh: (radius?: number, depth?: number) => THREE.Mesh;
}
