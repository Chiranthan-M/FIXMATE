import type * as THREE from 'three';

export interface Lab3DPartInfo {
  id: string;
  name?: string;
  side?: string;
  viewDir?: [number, number, number];
  objects?: THREE.Object3D[];
}

export interface Lab3DBuiltModel {
  group: THREE.Group;
  parts?: Record<string, Lab3DPartInfo>;
  w: number;
  h: number;
  d: number;
  explodeFactor: number;
  setExplode: (factor: number) => void;
  dispose: () => void;
}

export interface Lab3DDeviceDef {
  id: string;
  name: string;
  maker?: string;
  year?: number;
  category?: string;
  defaultFinish?: string;
  partOrder?: string[];
  dismantleOrder?: string[];
  parts?: Record<string, { name?: string; side?: string; text?: string }>;
  build: (opts?: { finish?: string }) => Lab3DBuiltModel;
}

export const DEVICE_LIST: Lab3DDeviceDef[];
export const DEVICES_BY_ID: Record<string, Lab3DDeviceDef>;
export function getDevice(id?: string): Lab3DDeviceDef;
