import type * as THREE from 'three';
import type { LabMaterial, LabPartMesh } from '../../data/lab/manifestSchema';

/**
 * Shared phone part library contract (Phase 1).
 *
 * `mesh` uses the same keys as the lab manifest `parts[].mesh` field, so a
 * manifest entry, a catalogue part and an authored phone builder all share one
 * vocabulary. All dimensions are millimetres unless a builder says otherwise.
 */
export interface PhonePartSpec {
  mesh: LabPartMesh;
  width: number;
  height: number;
  thickness: number;
  color?: string;
  accentColor?: string;
  material?: LabMaterial;
}

export interface PhonePartBuild {
  group: THREE.Group;
  /** Largest / main clickable mesh of the part. */
  mainMesh: THREE.Mesh;
  /** All meshes that should receive a raycast hit for this part. */
  pickMeshes: THREE.Mesh[];
}
