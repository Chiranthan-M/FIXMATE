import {
  DEVICE_ASSET_SCHEMA_VERSION,
  type DeviceAssetAvailability,
  type DeviceAssetComponent,
  type DeviceAssetFormat,
  type DeviceAssetManifest,
  type DeviceAssetModel,
  type DeviceAssetRole,
  type DeviceAssetSource,
  type DeviceAssetStatus,
  type DeviceAssetSubsystem
} from './types';

export const REQUIRED_COMPONENT_KEYS = [
  'display',
  'battery',
  'motherboard',
  'cameras',
  'speakers',
  'frame'
] as const;

export type RequiredComponentKey = (typeof REQUIRED_COMPONENT_KEYS)[number];

export const REQUIRED_COMPONENT_LABELS: Record<RequiredComponentKey, string> = {
  display: 'Display assembly',
  battery: 'Battery',
  motherboard: 'Motherboard',
  cameras: 'Camera modules',
  speakers: 'Speakers',
  frame: 'Frame / chassis'
};

const STATUSES: DeviceAssetStatus[] = ['missing', 'unverified', 'verified'];
const ROLES: DeviceAssetRole[] = ['none', 'placeholder', 'real'];
const FORMATS: DeviceAssetFormat[] = ['glb', 'gltf'];
const SUBSYSTEMS: DeviceAssetSubsystem[] = [
  'display',
  'battery',
  'camera',
  'motherboard',
  'charging',
  'speaker',
  'sensors',
  'frame'
];

const COMPONENT_KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class DeviceAssetManifestError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Invalid device asset manifest:\n- ${issues.join('\n- ')}`);
    this.name = 'DeviceAssetManifestError';
    this.issues = issues;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === 'string';

const isNullableString = (value: unknown): value is string | null =>
  value === null || isString(value);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isString);

const isStatus = (value: unknown): value is DeviceAssetStatus =>
  isString(value) && STATUSES.includes(value as DeviceAssetStatus);

const isRole = (value: unknown): value is DeviceAssetRole =>
  isString(value) && ROLES.includes(value as DeviceAssetRole);

const isFormat = (value: unknown): value is DeviceAssetFormat =>
  isString(value) && FORMATS.includes(value as DeviceAssetFormat);

const isSubsystem = (value: unknown): value is DeviceAssetSubsystem =>
  isString(value) && SUBSYSTEMS.includes(value as DeviceAssetSubsystem);

const isIsoDate = (value: unknown): value is string =>
  isString(value) && !Number.isNaN(Date.parse(value));

const hasLicense = (source: DeviceAssetSource): boolean =>
  Boolean(source.license && source.license.trim().length > 0);

const formatMatchesUrl = (url: string, format: DeviceAssetFormat): boolean => {
  const extension = url.split('?')[0].split('#')[0].toLowerCase().split('.').pop();
  return extension === format;
};

const validateSource = (
  source: unknown,
  path: string,
  issues: string[]
): source is DeviceAssetSource => {
  if (!isRecord(source)) {
    issues.push(`${path} must be an object`);
    return false;
  }
  for (const field of ['label', 'url', 'author', 'license', 'retrievedAt'] as const) {
    if (!(field in source) || !isNullableString(source[field])) {
      issues.push(`${path}.${field} must be a string or null`);
    }
  }
  return true;
};

const validateModel = (model: unknown, issues: string[]): model is DeviceAssetModel => {
  if (!isRecord(model)) {
    issues.push('model must be an object');
    return false;
  }

  if (!isNullableString(model.url)) issues.push('model.url must be a string or null');
  if (model.format !== null && !isFormat(model.format)) {
    issues.push('model.format must be "glb", "gltf" or null');
  }
  if (!isRole(model.role)) issues.push('model.role must be "none", "placeholder" or "real"');
  if (!isStatus(model.status)) {
    issues.push('model.status must be "missing", "unverified" or "verified"');
  }
  if (typeof model.unitScale !== 'number' || !Number.isFinite(model.unitScale) || model.unitScale <= 0) {
    issues.push('model.unitScale must be a positive number of millimetres per scene unit');
  }
  if (
    !Array.isArray(model.rotationDeg) ||
    model.rotationDeg.length !== 3 ||
    !model.rotationDeg.every((value) => typeof value === 'number' && Number.isFinite(value))
  ) {
    issues.push('model.rotationDeg must be an array of three finite numbers');
  }
  if (typeof model.center !== 'boolean') issues.push('model.center must be a boolean');
  if (typeof model.ground !== 'boolean') issues.push('model.ground must be a boolean');
  validateSource(model.source, 'model.source', issues);
  if (!isString(model.notes)) issues.push('model.notes must be a string');

  if (!isString(model.url) || !isFormat(model.format) || !isRole(model.role) || !isStatus(model.status)) {
    return false;
  }

  const source = isRecord(model.source)
    ? (model.source as unknown as DeviceAssetSource)
    : null;

  if (model.role === 'none') {
    if (model.url !== null) issues.push('model.url must be null when model.role is "none"');
    if (model.status !== 'missing') issues.push('model.status must be "missing" when model.role is "none"');
  }

  if (model.role === 'placeholder' && model.status === 'verified') {
    issues.push('placeholder models can never be marked verified');
  }

  if (model.status === 'missing' && model.url !== null) {
    issues.push('model.url must be null when model.status is "missing"');
  }

  if (model.status !== 'missing') {
    if (model.url === null) {
      issues.push('model.url is required when a model is present');
    } else if (!formatMatchesUrl(model.url, model.format)) {
      issues.push(`model.url "${model.url}" does not match format "${model.format}"`);
    }
  }

  if (model.status === 'verified' && (!source || !hasLicense(source))) {
    issues.push('verified models require model.source.license');
  }

  return true;
};

const validateComponent = (
  component: unknown,
  index: number,
  issues: string[]
): component is DeviceAssetComponent => {
  const path = `components[${index}]`;
  if (!isRecord(component)) {
    issues.push(`${path} must be an object`);
    return false;
  }

  if (!isString(component.key) || !COMPONENT_KEY_PATTERN.test(component.key)) {
    issues.push(`${path}.key must be lower-kebab-case`);
  }
  if (!isString(component.label) || component.label.trim().length === 0) {
    issues.push(`${path}.label must be a non-empty string`);
  }
  if (typeof component.required !== 'boolean') issues.push(`${path}.required must be a boolean`);
  if (!isStatus(component.status)) {
    issues.push(`${path}.status must be "missing", "unverified" or "verified"`);
  }
  if (!isStringArray(component.nodes)) issues.push(`${path}.nodes must be an array of strings`);
  if (component.subsystem !== null && !isSubsystem(component.subsystem)) {
    issues.push(`${path}.subsystem must be a known subsystem or null`);
  }
  if (!isStringArray(component.aliases)) issues.push(`${path}.aliases must be an array of strings`);
  validateSource(component.source, `${path}.source`, issues);
  if (!isString(component.notes)) issues.push(`${path}.notes must be a string`);

  if (!isString(component.key) || !isStatus(component.status) || !isStringArray(component.nodes)) {
    return false;
  }

  const uniqueNodes = new Set(component.nodes);
  if (uniqueNodes.size !== component.nodes.length) {
    issues.push(`${path}.nodes contains duplicate node names`);
  }

  const source = isRecord(component.source)
    ? (component.source as unknown as DeviceAssetSource)
    : null;

  if (component.status === 'missing' && component.nodes.length > 0) {
    issues.push(`${path}.nodes must be empty when status is "missing"`);
  }

  if (component.status === 'unverified' && component.nodes.length === 0) {
    issues.push(`${path}.nodes is required when status is "unverified"`);
  }

  if (component.status === 'verified') {
    if (component.nodes.length === 0) issues.push(`${path}.nodes is required when status is "verified"`);
    if (!source || !hasLicense(source)) {
      issues.push(`${path}.source.license is required when status is "verified"`);
    }
  }

  return true;
};

/**
 * Structural validation. This does not read the model file; the runtime loader
 * checks that every declared node actually exists.
 */
export function validateDeviceAssetManifest(value: unknown): string[] {
  const issues: string[] = [];

  if (!isRecord(value)) {
    return ['manifest root must be an object'];
  }

  if (value.schemaVersion !== DEVICE_ASSET_SCHEMA_VERSION) {
    issues.push(`schemaVersion must be ${DEVICE_ASSET_SCHEMA_VERSION}`);
  }
  for (const field of ['deviceId', 'deviceName', 'brand'] as const) {
    if (!isString(value[field]) || value[field].trim().length === 0) {
      issues.push(`${field} must be a non-empty string`);
    }
  }
  if (!isNullableString(value.modelNumber)) issues.push('modelNumber must be a string or null');

  validateModel(value.model, issues);

  if (!Array.isArray(value.components)) {
    issues.push('components must be an array');
  } else {
    value.components.forEach((component, index) => validateComponent(component, index, issues));

    const keys = new Set<string>();
    const nodeOwners = new Map<string, string>();
    value.components.forEach((component, index) => {
      if (!isRecord(component) || !isString(component.key)) return;
      if (keys.has(component.key)) {
        issues.push(`components[${index}].key "${component.key}" is duplicated`);
      }
      keys.add(component.key);

      if (isStringArray(component.nodes)) {
        for (const node of component.nodes) {
          const owner = nodeOwners.get(node);
          if (owner && owner !== component.key) {
            issues.push(`node "${node}" is claimed by both "${owner}" and "${component.key}"`);
          }
          nodeOwners.set(node, component.key);
        }
      }
    });

    // Aliases resolve to canonical keys at runtime, so they must not collide
    // with a component key or with each other.
    const aliases = new Map<string, string>();
    value.components.forEach((component, index) => {
      if (!isRecord(component) || !isString(component.key) || !isStringArray(component.aliases)) {
        return;
      }
      for (const alias of component.aliases) {
        if (!COMPONENT_KEY_PATTERN.test(alias)) {
          issues.push(`components[${index}].aliases contains invalid alias "${alias}"`);
        }
        if (keys.has(alias)) {
          issues.push(`alias "${alias}" collides with a component key`);
        }
        const owner = aliases.get(alias);
        if (owner && owner !== component.key) {
          issues.push(`alias "${alias}" is claimed by both "${owner}" and "${component.key}"`);
        }
        aliases.set(alias, component.key);
      }
    });

    for (const requiredKey of REQUIRED_COMPONENT_KEYS) {
      const component = value.components.find(
        (entry): entry is Record<string, unknown> =>
          isRecord(entry) && entry.key === requiredKey
      );
      if (!component) {
        issues.push(`missing required component "${requiredKey}"`);
      } else if (component.required !== true) {
        issues.push(`component "${requiredKey}" must have required: true`);
      }
    }
  }

  if (!isRecord(value.metadata)) {
    issues.push('metadata must be an object');
  } else {
    if (!isIsoDate(value.metadata.createdAt)) issues.push('metadata.createdAt must be an ISO date string');
    if (!isIsoDate(value.metadata.updatedAt)) issues.push('metadata.updatedAt must be an ISO date string');
    if (!isString(value.metadata.notes)) issues.push('metadata.notes must be a string');
  }

  return issues;
}

export function assertDeviceAssetManifest(value: unknown): asserts value is DeviceAssetManifest {
  const issues = validateDeviceAssetManifest(value);
  if (issues.length > 0) {
    throw new DeviceAssetManifestError(issues);
  }
}

export function parseDeviceAssetManifest(value: unknown): DeviceAssetManifest {
  assertDeviceAssetManifest(value);
  return value;
}

export async function fetchDeviceAssetManifest(url: string): Promise<DeviceAssetManifest> {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Could not load device asset manifest (${response.status} ${response.statusText}): ${url}`);
  }
  const json: unknown = await response.json();
  return parseDeviceAssetManifest(json);
}

export function summarizeDeviceAssetAvailability(
  manifest: DeviceAssetManifest
): DeviceAssetAvailability {
  const required = manifest.components.filter((component) => component.required);
  const verifiedRequired = required.filter((component) => component.status === 'verified').length;
  const unverifiedRequired = required.filter((component) => component.status === 'unverified').length;
  const missingRequired = required.filter((component) => component.status === 'missing').length;

  return {
    requiredTotal: required.length,
    verifiedRequired,
    unverifiedRequired,
    missingRequired,
    optionalTotal: manifest.components.length - required.length,
    complete:
      manifest.model.status === 'verified' &&
      manifest.model.role === 'real' &&
      required.length > 0 &&
      verifiedRequired === required.length
  };
}
