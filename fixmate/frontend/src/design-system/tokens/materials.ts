/**
 * FixMate Clean Product Studio — 3D Material Presets & Physical Shading Rules
 * Consistent PBR material system consumed across every device category and component.
 */

import * as THREE from 'three';
import { studioColors } from './colors';
import { palette } from './palette';

export interface StudioMaterialConfig {
  roughness: number;
  metalness: number;
  color?: number | string;
  transmission?: number;
  ior?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  opacity?: number;
  transparent?: boolean;
}

export const studio3DPresets = {
  // 1. Studio Lighting Configuration
  lighting: {
    ambientColor: 0xffffff,
    ambientIntensity: 1.4,
    keyLightColor: 0xffffff,
    keyLightIntensity: 2.0,
    keyLightPosition: new THREE.Vector3(120, 220, 180),
    fillLightColor: 0xf4f6f8,
    fillLightIntensity: 1.1,
    fillLightPosition: new THREE.Vector3(-140, 90, 160),
    rimLightColor: 0xf8fafc,
    rimLightIntensity: 0.9,
    rimLightPosition: new THREE.Vector3(-160, 100, -150),
    backlightColor: 0xedf1f5,
    backlightIntensity: 0.8,
    backlightPosition: new THREE.Vector3(140, -60, -160),
    toneMappingExposure: 1.05
  },

  // 2. Invisible Studio Floor & Soft Contact Shadow
  floor: {
    backgroundColor: parseInt(palette.background.slice(1), 16), // Clean studio warm-grey
    shadowOpacity: 0.18,        // Soft realistic directional shadow
    aoOpacity: 0.35,            // Natural ambient occlusion shadow
    shadowColor: 0x202321       // Dark charcoal shadow (no blue tint)
  },

  // 3. Physical Material Presets
  materials: {
    // Dark Components: natural dark graphite/charcoal, glossy where real, no glowing
    darkComponent: {
      color: 0x1A1D20,
      metalness: 0.20,
      roughness: 0.50,
      clearcoat: 0.15,
      clearcoatRoughness: 0.35
    } satisfies StudioMaterialConfig,

    // Transparent Components: realistic glass, transmission, natural refraction, no blue tint
    glassComponent: {
      color: 0xffffff,
      transmission: 0.88,
      roughness: 0.46, // Minimum roughness clamp to avoid mirror reflection
      metalness: 0.05,
      ior: 1.52,
      clearcoat: 0.25,
      clearcoatRoughness: 0.15,
      transparent: true
    } satisfies StudioMaterialConfig,

    // Metal Components: aluminum, steel, satin finish. Roughness strictly clamped >= 0.45
    metalComponent: {
      color: 0xB5BAC2,
      metalness: 0.82,
      roughness: 0.46, // Clamped >= 0.45, avoids mirror chrome
      clearcoat: 0.10
    } satisfies StudioMaterialConfig,

    // Plastic Components: realistic matte/satin plastic
    plasticComponent: {
      color: 0x2C3036,
      metalness: 0.08,
      roughness: 0.58
    } satisfies StudioMaterialConfig,

    // Rubber Components: natural dark rubber, soft, non-metallic
    rubberComponent: {
      color: 0x1E2024,
      metalness: 0.0,
      roughness: 0.85
    } satisfies StudioMaterialConfig,

    // Circuit Boards: authentic dark matte PCB (deep dark green or charcoal), preserved traces
    pcbComponent: {
      color: 0x1E2B25,
      metalness: 0.30,
      roughness: 0.52
    } satisfies StudioMaterialConfig,

    // Selected Component: highlighted exclusively with the single global accent color
    selectedAccent: {
      color: studioColors.accent,
      emissive: studioColors.accent,
      emissiveIntensity: 0.50,
      opacity: 1.0
    },

    // Nearly-White Outline: thin subtle dark silhouette outline for components with luminance > 0.85
    whiteOutline: {
      color: 0x303437,
      opacity: 0.65,
      thresholdLuminance: 0.85
    }
  }
} as const;
