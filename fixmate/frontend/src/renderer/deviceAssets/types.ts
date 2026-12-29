/**
 * Device asset pipeline types.
 *
 * One manifest belongs to exactly one device and lives beside that device's
 * model file under `public/device-assets/<deviceId>/`. A manifest never
 * describes geometry that is not present: missing components stay explicitly
 * `missing` instead of being replaced by primitive stand-ins.
 */

export const DEVICE_ASSET_SCHEMA_VERSION = 1 as const;

export type DeviceAssetSchemaVersion = typeof DEVICE_ASSET_SCHEMA_VERSION;

export type DeviceAssetFormat = 'glb' | 'gltf';

/**
 * - `missing`    no geometry is mapped for this component
 * - `unverified` geometry exists but its source/accuracy has not been checked
 * - `verified`   geometry exists and its source, licence and node mapping are recorded
 */
export type DeviceAssetStatus = 'missing' | 'unverified' | 'verified';

/**
 * `placeholder` is allowed for work-in-progress imports only. It can never be
 * marked verified, and the runtime reports it as a placeholder. No placeholder
 * geometry is shipped with this repository.
 */
export type DeviceAssetRole = 'none' | 'placeholder' | 'real';

export type DeviceAssetSubsystem =
  | 'display'
  | 'battery'
  | 'camera'
  | 'motherboard'
  | 'charging'
  | 'speaker'
  | 'sensors'
  | 'frame';

export interface DeviceAssetSource {
  label: string | null;
  url: string | null;
  author: string | null;
  license: string | null;
  retrievedAt: string | null;
}

export interface DeviceAssetModel {
  /** Relative to this manifest, or an absolute URL. `null` when no model exists. */
  url: string | null;
  format: DeviceAssetFormat | null;
  role: DeviceAssetRole;
  status: DeviceAssetStatus;
  /** Millimetres per glTF scene unit. 1 means the file is already authored in mm. */
  unitScale: number;
  /** Applied to the imported scene before centring, in degrees. */
  rotationDeg: [number, number, number];
  center: boolean;
  ground: boolean;
  source: DeviceAssetSource;
  notes: string;
}

export interface DeviceAssetComponent {
  /** Canonical key used by selection, the manifest and repair-guide mapping. */
  key: string;
  label: string;
  required: boolean;
  status: DeviceAssetStatus;
  /** glTF node names that belong to this component. Exact, case-sensitive. */
  nodes: string[];
  /** Existing FixMate subsystem vocabulary, when known. */
  subsystem: DeviceAssetSubsystem | null;
  /** Optional profile/guide keys that should resolve to this asset component. */
  aliases: string[];
  source: DeviceAssetSource;
  notes: string;
}

export interface DeviceAssetManifest {
  schemaVersion: DeviceAssetSchemaVersion;
  deviceId: string;
  deviceName: string;
  brand: string;
  modelNumber: string | null;
  model: DeviceAssetModel;
  components: DeviceAssetComponent[];
  metadata: {
    createdAt: string;
    updatedAt: string;
    notes: string;
  };
}

export interface DeviceAssetAvailability {
  requiredTotal: number;
  verifiedRequired: number;
  unverifiedRequired: number;
  missingRequired: number;
  optionalTotal: number;
  complete: boolean;
}

export type DeviceAssetIssueSeverity = 'info' | 'warning' | 'error';

export interface DeviceAssetIssue {
  code: string;
  severity: DeviceAssetIssueSeverity;
  message: string;
  componentKey?: string;
}

export type ComponentRuntimeStatus = 'verified' | 'unverified' | 'missing' | 'unbound';

export interface DeviceAssetComponentState {
  key: string;
  label: string;
  required: boolean;
  manifestStatus: DeviceAssetStatus;
  runtimeStatus: ComponentRuntimeStatus;
  boundNodeNames: string[];
  meshCount: number;
}

export interface DeviceAssetReport {
  deviceId: string;
  deviceName: string;
  modelStatus: DeviceAssetStatus;
  modelRole: DeviceAssetRole;
  loaded: boolean;
  components: DeviceAssetComponentState[];
  missingComponents: string[];
  unverifiedComponents: string[];
  unboundComponents: string[];
  issues: DeviceAssetIssue[];
}
