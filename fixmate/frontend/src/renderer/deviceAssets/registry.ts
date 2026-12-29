/**
 * Device asset registry.
 *
 * Each entry points at a directory that holds one device's manifest and model.
 * Add a device by creating `public/device-assets/<deviceId>/manifest.json` and
 * registering its manifest URL here. An entry may be registered before its
 * model exists; the manifest must say `missing`, not point at placeholder
 * geometry.
 */

export interface DeviceAssetDescriptor {
  deviceId: string;
  deviceName: string;
  manifestUrl: string;
}

export const DEVICE_ASSET_REGISTRY: Readonly<Record<string, DeviceAssetDescriptor>> =
  Object.freeze({
    'apple-iphone-17-pro-max': {
      deviceId: 'apple-iphone-17-pro-max',
      deviceName: 'iPhone 17 Pro Max',
      manifestUrl: '/device-assets/apple-iphone-17-pro-max/manifest.json'
    }
  });

export function getDeviceAssetDescriptor(
  deviceId: string
): DeviceAssetDescriptor | undefined {
  return DEVICE_ASSET_REGISTRY[deviceId];
}

export function requireDeviceAssetDescriptor(
  deviceId: string
): DeviceAssetDescriptor {
  const descriptor = getDeviceAssetDescriptor(deviceId);
  if (!descriptor) {
    throw new Error(`No device asset manifest registered for "${deviceId}".`);
  }
  return descriptor;
}
