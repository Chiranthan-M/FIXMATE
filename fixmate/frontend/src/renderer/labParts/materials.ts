import * as THREE from 'three';

/**
 * Shared material helpers for the phone part library.
 * Studio rule: metallic surfaces keep roughness >= 0.45 so the hardware reads
 * as satin moulded metal, not a mirror or neon finish.
 */

function clampRoughness(value: number, metalness: number): number {
  return metalness > 0.6 ? Math.max(0.45, value) : value;
}

export function labMetal(color: string, roughness = 0.46, metalness = 0.86): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness: clampRoughness(roughness, metalness)
  });
}

export function labCopper(color = '#c76e39', roughness = 0.45): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.88, roughness: clampRoughness(roughness, 0.88) });
}

export function labPcb(color = '#14532d', roughness = 0.56): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.28, roughness });
}

export function labPlastic(color = '#1f2937', roughness = 0.58): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.18, roughness });
}

export function labGlass(color = '#0b0d12', roughness = 0.08, opacity = 1): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.08,
    roughness,
    clearcoat: 0.8,
    clearcoatRoughness: 0.08,
    transparent: opacity < 1,
    opacity
  });
}

export function labFlex(color = '#b45309'): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.32, roughness: 0.52 });
}

export function labGold(roughness = 0.46): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: '#d4a437', metalness: 0.82, roughness: clampRoughness(roughness, 0.82) });
}

export function labDark(roughness = 0.62): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: '#0b0d11', metalness: 0.12, roughness });
}

export function labSilicon(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.42, roughness: 0.5 });
}
