import type { LabManifest } from '../manifestSchema';
import { APPLE_IPHONE_16_PRO_MANIFEST } from './apple-iphone-16-pro';
import { SAMSUNG_GALAXY_S24_ULTRA_MANIFEST } from './samsung-galaxy-s24-ultra';
import { GOOGLE_PIXEL_9_PRO_MANIFEST } from './google-pixel-9-pro';
import { SAMSUNG_GALAXY_M31S_MANIFEST } from './samsung-galaxy-m31s';
import { ONEPLUS_12_MANIFEST } from './oneplus-12';

/** Authored phone manifests, keyed by catalogue device id. */
export const LAB_MANIFESTS: Record<string, LabManifest> = {
  [APPLE_IPHONE_16_PRO_MANIFEST.deviceId]: APPLE_IPHONE_16_PRO_MANIFEST,
  [SAMSUNG_GALAXY_S24_ULTRA_MANIFEST.deviceId]: SAMSUNG_GALAXY_S24_ULTRA_MANIFEST,
  [GOOGLE_PIXEL_9_PRO_MANIFEST.deviceId]: GOOGLE_PIXEL_9_PRO_MANIFEST,
  [SAMSUNG_GALAXY_M31S_MANIFEST.deviceId]: SAMSUNG_GALAXY_M31S_MANIFEST,
  [ONEPLUS_12_MANIFEST.deviceId]: ONEPLUS_12_MANIFEST
};

export const AUTHORED_LAB_MANIFEST_IDS = Object.keys(LAB_MANIFESTS);

/** Resolves a manifest by catalogue device id, profile key or profile id. */
export function getLabManifest(idOrKey: string): LabManifest | undefined {
  if (LAB_MANIFESTS[idOrKey]) return LAB_MANIFESTS[idOrKey];
  return Object.values(LAB_MANIFESTS).find(
    (manifest) => manifest.profileKey === idOrKey || manifest.profileId === idOrKey
  );
}

export {
  APPLE_IPHONE_16_PRO_MANIFEST,
  SAMSUNG_GALAXY_S24_ULTRA_MANIFEST,
  GOOGLE_PIXEL_9_PRO_MANIFEST,
  SAMSUNG_GALAXY_M31S_MANIFEST,
  ONEPLUS_12_MANIFEST
};
