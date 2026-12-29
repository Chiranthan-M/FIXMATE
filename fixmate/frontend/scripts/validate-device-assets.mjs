#!/usr/bin/env node
/**
 * Validates every `public/device-assets/<deviceId>/manifest.json`.
 *
 * Structural errors always fail. Missing/unverified hardware only fails with
 * `--strict`; by default it is reported so the slot can exist honestly while a
 * licensed model is being sourced. No primitive fallback is ever accepted.
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(SCRIPT_DIR, '..');
const ASSETS_DIR = path.join(FRONTEND_DIR, 'public', 'device-assets');
const STRICT = process.argv.includes('--strict');

const REQUIRED_COMPONENT_KEYS = [
  'display',
  'battery',
  'motherboard',
  'cameras',
  'speakers',
  'frame'
];
const STATUSES = new Set(['missing', 'unverified', 'verified']);
const ROLES = new Set(['none', 'placeholder', 'real']);
const FORMATS = new Set(['glb', 'gltf']);
const COMPONENT_KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isRecord = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isString = (value) => typeof value === 'string';
const isNullableString = (value) => value === null || isString(value);
const isStringArray = (value) =>
  Array.isArray(value) && value.every((entry) => isString(entry));
const isIsoDate = (value) => isString(value) && !Number.isNaN(Date.parse(value));
const hasLicense = (source) =>
  isRecord(source) && isString(source.license) && source.license.trim().length > 0;

function validateManifestShape(manifest) {
  const errors = [];
  const warnings = [];

  if (!isRecord(manifest)) {
    return { errors: ['manifest root must be an object'], warnings };
  }

  if (manifest.schemaVersion !== 1) errors.push('schemaVersion must be 1');
  for (const field of ['deviceId', 'deviceName', 'brand']) {
    if (!isString(manifest[field]) || manifest[field].trim().length === 0) {
      errors.push(`${field} must be a non-empty string`);
    }
  }
  if (!isNullableString(manifest.modelNumber)) {
    errors.push('modelNumber must be a string or null');
  }

  const model = manifest.model;
  if (!isRecord(model)) {
    errors.push('model must be an object');
  } else {
    if (!isNullableString(model.url)) errors.push('model.url must be a string or null');
    if (model.format !== null && !FORMATS.has(model.format)) {
      errors.push('model.format must be "glb", "gltf" or null');
    }
    if (!ROLES.has(model.role)) errors.push('model.role must be "none", "placeholder" or "real"');
    if (!STATUSES.has(model.status)) {
      errors.push('model.status must be "missing", "unverified" or "verified"');
    }
    if (typeof model.unitScale !== 'number' || !Number.isFinite(model.unitScale) || model.unitScale <= 0) {
      errors.push('model.unitScale must be a positive number');
    }
    if (
      !Array.isArray(model.rotationDeg) ||
      model.rotationDeg.length !== 3 ||
      !model.rotationDeg.every((value) => typeof value === 'number' && Number.isFinite(value))
    ) {
      errors.push('model.rotationDeg must contain three finite numbers');
    }
    if (typeof model.center !== 'boolean') errors.push('model.center must be a boolean');
    if (typeof model.ground !== 'boolean') errors.push('model.ground must be a boolean');
    if (!isString(model.notes)) errors.push('model.notes must be a string');

    if (model.role === 'none') {
      if (model.url !== null) errors.push('model.url must be null when model.role is "none"');
      if (model.status !== 'missing') errors.push('model.status must be "missing" when model.role is "none"');
    }
    if (model.role === 'placeholder' && model.status === 'verified') {
      errors.push('placeholder models can never be verified');
    }
    if (model.status === 'missing' && model.url !== null) {
      errors.push('model.url must be null when model.status is "missing"');
    }
    if (model.status !== 'missing') {
      if (model.url === null) {
        errors.push('model.url is required when a model is present');
      } else if (isString(model.format)) {
        const extension = model.url.split('?')[0].split('#')[0].split('.').pop().toLowerCase();
        if (extension !== model.format) {
          errors.push(`model.url extension ".${extension}" does not match format "${model.format}"`);
        }
      }
    }
    if (model.status === 'verified' && !hasLicense(model.source)) {
      errors.push('verified models require model.source.license');
    }
    if (model.role === 'placeholder') {
      warnings.push('model is a placeholder, not a production hardware asset');
    }
    if (model.status === 'unverified') {
      warnings.push('model source/accuracy is unverified');
    }
  }

  const components = manifest.components;
  if (!Array.isArray(components)) {
    errors.push('components must be an array');
  } else {
    const keys = new Set();
    const seenKeys = new Set();
    for (const component of components) {
      if (isRecord(component) && isString(component.key)) keys.add(component.key);
    }
    const nodeOwner = new Map();
    const aliases = new Map();

    components.forEach((component, index) => {
      const at = `components[${index}]`;
      if (!isRecord(component)) {
        errors.push(`${at} must be an object`);
        return;
      }
      if (!isString(component.key) || !COMPONENT_KEY_PATTERN.test(component.key)) {
        errors.push(`${at}.key must be lower-kebab-case`);
      } else if (seenKeys.has(component.key)) {
        errors.push(`${at}.key "${component.key}" is duplicated`);
      } else {
        seenKeys.add(component.key);
      }
      if (!isString(component.label) || component.label.trim().length === 0) {
        errors.push(`${at}.label must be a non-empty string`);
      }
      if (typeof component.required !== 'boolean') errors.push(`${at}.required must be a boolean`);
      if (!STATUSES.has(component.status)) {
        errors.push(`${at}.status must be "missing", "unverified" or "verified"`);
      }
      if (!isStringArray(component.nodes)) {
        errors.push(`${at}.nodes must be an array of strings`);
      } else {
        if (new Set(component.nodes).size !== component.nodes.length) {
          errors.push(`${at}.nodes contains duplicates`);
        }
        for (const node of component.nodes) {
          const owner = nodeOwner.get(node);
          if (owner && owner !== component.key) {
            errors.push(`node "${node}" is claimed by both "${owner}" and "${component.key}"`);
          }
          nodeOwner.set(node, component.key);
        }
        if (component.status === 'missing' && component.nodes.length > 0) {
          errors.push(`${at}.nodes must be empty when status is "missing"`);
        }
        if (component.status !== 'missing' && component.nodes.length === 0) {
          errors.push(`${at}.nodes is required when status is "${component.status}"`);
        }
      }
      if (!isStringArray(component.aliases)) {
        errors.push(`${at}.aliases must be an array of strings`);
      } else {
        for (const alias of component.aliases) {
          if (!COMPONENT_KEY_PATTERN.test(alias)) {
            errors.push(`${at}.aliases contains invalid alias "${alias}"`);
          }
          if (keys.has(alias)) errors.push(`alias "${alias}" collides with a component key`);
          const owner = aliases.get(alias);
          if (owner && owner !== component.key) {
            errors.push(`alias "${alias}" is claimed by both "${owner}" and "${component.key}"`);
          }
          aliases.set(alias, component.key);
        }
      }
      if (!isString(component.notes)) errors.push(`${at}.notes must be a string`);
      if (component.status === 'verified' && !hasLicense(component.source)) {
        errors.push(`${at}.source.license is required when status is "verified"`);
      }
      if (component.status === 'unverified') {
        warnings.push(`component "${component.key}" is unverified`);
      }
      if (component.status === 'missing') {
        warnings.push(`component "${component.key}" is missing`);
      }
    });

    for (const key of REQUIRED_COMPONENT_KEYS) {
      const component = components.find((entry) => isRecord(entry) && entry.key === key);
      if (!component) {
        errors.push(`missing required component "${key}"`);
      } else if (component.required !== true) {
        errors.push(`component "${key}" must have required: true`);
      }
    }
  }

  if (!isRecord(manifest.metadata)) {
    errors.push('metadata must be an object');
  } else {
    if (!isIsoDate(manifest.metadata.createdAt)) errors.push('metadata.createdAt must be an ISO date');
    if (!isIsoDate(manifest.metadata.updatedAt)) errors.push('metadata.updatedAt must be an ISO date');
    if (!isString(manifest.metadata.notes)) errors.push('metadata.notes must be a string');
  }

  return { errors, warnings };
}

function parseGlbJson(buffer) {
  if (buffer.length < 20 || buffer.toString('ascii', 0, 4) !== 'glTF') {
    throw new Error('not a binary glTF (missing glTF magic)');
  }
  const version = buffer.readUInt32LE(4);
  if (version !== 2) throw new Error(`unsupported GLB version ${version}`);
  const declaredLength = buffer.readUInt32LE(8);
  if (declaredLength > buffer.length) throw new Error('GLB length header exceeds file size');

  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const chunkLength = buffer.readUInt32LE(offset);
    const chunkType = buffer.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    const chunkEnd = chunkStart + chunkLength;
    if (chunkEnd > buffer.length) throw new Error('GLB chunk exceeds file size');
    if (chunkType === 0x4e4f534a) {
      return JSON.parse(buffer.subarray(chunkStart, chunkEnd).toString('utf8').trim());
    }
    offset = chunkEnd;
  }
  throw new Error('GLB has no JSON chunk');
}

async function loadGltfJson(modelPath, format) {
  const buffer = await readFile(modelPath);
  if (format === 'glb') return parseGlbJson(buffer);
  return JSON.parse(buffer.toString('utf8'));
}

const sanitizeNodeName = (name) =>
  name.replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, '');

async function validateModelFile(manifest, manifestPath, errors, warnings) {
  const model = manifest.model;
  if (!isRecord(model) || !isString(model.url) || !isString(model.format)) {
    return null;
  }

  const manifestDir = path.dirname(manifestPath);
  const modelPath = path.resolve(manifestDir, model.url);
  const relative = path.relative(manifestDir, modelPath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    errors.push(`model.url escapes the device asset directory: ${model.url}`);
    return null;
  }

  let fileInfo;
  try {
    fileInfo = await stat(modelPath);
  } catch {
    errors.push(`model file not found: ${model.url}`);
    return null;
  }
  if (!fileInfo.isFile() || fileInfo.size === 0) {
    errors.push(`model file is empty or not a file: ${model.url}`);
    return null;
  }

  let gltf;
  try {
    gltf = await loadGltfJson(modelPath, model.format);
  } catch (error) {
    errors.push(`could not parse ${model.url}: ${error.message}`);
    return null;
  }

  const nodeNameCounts = new Map();
  (Array.isArray(gltf.nodes) ? gltf.nodes : []).forEach((node) => {
    if (!isRecord(node) || !isString(node.name) || node.name.length === 0) return;
    nodeNameCounts.set(node.name, (nodeNameCounts.get(node.name) || 0) + 1);
  });
  const declaredNodes = new Set(nodeNameCounts.keys());
  const sanitizedNodes = new Set([...declaredNodes].map(sanitizeNodeName));

  if (declaredNodes.size === 0) {
    errors.push('model contains no named glTF nodes, so no component can be selected');
  }
  for (const [name, count] of nodeNameCounts) {
    if (count > 1) {
      errors.push(`glTF node name "${name}" appears ${count} times; names must be unique for selection`);
    }
  }

  // A mapped node nested inside another mapped node would make isolation
  // ambiguous. Check the glTF hierarchy itself, before Three.js reparenting.
  const nodeList = Array.isArray(gltf.nodes) ? gltf.nodes : [];
  const parents = new Map();
  nodeList.forEach((node, index) => {
    if (!isRecord(node) || !Array.isArray(node.children)) return;
    for (const child of node.children) {
      if (Number.isInteger(child)) parents.set(child, index);
    }
  });
  const indexByName = new Map();
  nodeList.forEach((node, index) => {
    if (isRecord(node) && isString(node.name)) indexByName.set(node.name, index);
  });
  const mappedIndices = [];
  for (const component of Array.isArray(manifest.components) ? manifest.components : []) {
    if (!isRecord(component) || !isStringArray(component.nodes)) continue;
    for (const nodeName of component.nodes) {
      const index = indexByName.get(nodeName) ?? indexByName.get(sanitizeNodeName(nodeName));
      if (index !== undefined) mappedIndices.push({ index, componentKey: component.key });
    }
  }
  const isAncestor = (ancestor, descendant) => {
    let current = parents.get(descendant);
    while (current !== undefined) {
      if (current === ancestor) return true;
      current = parents.get(current);
    }
    return false;
  };
  for (let i = 0; i < mappedIndices.length; i += 1) {
    for (let j = i + 1; j < mappedIndices.length; j += 1) {
      const a = mappedIndices[i];
      const b = mappedIndices[j];
      if (a.componentKey === b.componentKey) continue;
      if (isAncestor(a.index, b.index) || isAncestor(b.index, a.index)) {
        errors.push(
          `components "${a.componentKey}" and "${b.componentKey}" map to nested nodes; mapped nodes must not contain one another`
        );
      }
    }
  }

  for (const component of Array.isArray(manifest.components) ? manifest.components : []) {
    if (!isRecord(component) || !isString(component.key) || !isStringArray(component.nodes)) continue;
    for (const nodeName of component.nodes) {
      if (!declaredNodes.has(nodeName) && !sanitizedNodes.has(sanitizeNodeName(nodeName))) {
        errors.push(
          `component "${component.key}" maps to node "${nodeName}", which is absent from ${model.url}`
        );
      }
    }
  }

  const manifestDirForResources = path.dirname(modelPath);
  for (const [kind, entries] of [
    ['buffer', gltf.buffers],
    ['image', gltf.images]
  ]) {
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      if (!isRecord(entry) || !isString(entry.uri) || entry.uri.startsWith('data:')) continue;
      if (/^https?:\/\//i.test(entry.uri)) {
        warnings.push(`${kind} "${entry.uri}" is external; ship it with the device for offline use`);
        continue;
      }
      let decodedUri;
      try {
        decodedUri = decodeURIComponent(entry.uri);
      } catch {
        errors.push(`${kind} URI is not valid URL encoding: ${entry.uri}`);
        continue;
      }
      const resourcePath = path.resolve(manifestDirForResources, decodedUri);
      try {
        const info = await stat(resourcePath);
        if (!info.isFile()) throw new Error('not a file');
      } catch {
        errors.push(`${kind} resource not found: ${entry.uri}`);
      }
    }
  }

  return { nodes: declaredNodes.size };
}

async function validateDeviceDirectory(deviceDir) {
  const manifestPath = path.join(deviceDir, 'manifest.json');
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch (error) {
    return {
      deviceId: path.basename(deviceDir),
      manifest,
      errors: [`could not read manifest.json: ${error.message}`],
      warnings: []
    };
  }

  const { errors, warnings } = validateManifestShape(manifest);
  const modelInfo = await validateModelFile(manifest, manifestPath, errors, warnings);

  return {
    deviceId: isString(manifest.deviceId) ? manifest.deviceId : path.basename(deviceDir),
    deviceName: isString(manifest.deviceName) ? manifest.deviceName : path.basename(deviceDir),
    manifest,
    modelInfo,
    errors,
    warnings
  };
}

async function main() {
  let entries;
  try {
    entries = await readdir(ASSETS_DIR, { withFileTypes: true });
  } catch {
    console.error(`Device asset directory not found: ${ASSETS_DIR}`);
    process.exit(1);
  }

  const deviceDirs = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(ASSETS_DIR, entry.name);
    try {
      const info = await stat(path.join(dir, 'manifest.json'));
      if (info.isFile()) deviceDirs.push(dir);
    } catch {
      // A directory without a manifest is not a registered device asset.
    }
  }

  if (deviceDirs.length === 0) {
    console.error('No device asset manifests found.');
    process.exit(1);
  }

  console.log('Device asset validation\n');
  let hasErrors = false;
  let hasIncomplete = false;

  for (const deviceDir of deviceDirs) {
    const result = await validateDeviceDirectory(deviceDir);
    const { manifest, errors, warnings } = result;
    const components = Array.isArray(manifest?.components) ? manifest.components : [];
    const required = components.filter((component) => component?.required === true);
    const verified = required.filter((component) => component?.status === 'verified').length;
    const unverified = required.filter((component) => component?.status === 'unverified').length;
    const missing = required.filter((component) => component?.status === 'missing').length;
    const modelStatus = manifest?.model?.status ?? 'missing';
    const complete = modelStatus === 'verified' && required.length > 0 && verified === required.length;

    if (errors.length > 0) hasErrors = true;
    if (!complete) hasIncomplete = true;

    const label = errors.length > 0 ? 'FAIL' : complete ? 'PASS' : 'INCOMPLETE';
    console.log(`[${label}] ${result.deviceId}${result.deviceName ? ` (${result.deviceName})` : ''}`);
    console.log(`  manifest: ${path.relative(FRONTEND_DIR, path.join(deviceDir, 'manifest.json'))}`);
    console.log(
      `  model: ${modelStatus}${result.modelInfo ? ` (${result.modelInfo.nodes} named nodes)` : ''}`
    );
    console.log(
      `  required: ${verified}/${required.length} verified, ${unverified} unverified, ${missing} missing`
    );
    if (missing > 0) {
      console.log(
        `  missing components: ${required
          .filter((component) => component.status === 'missing')
          .map((component) => component.key)
          .join(', ')}`
      );
    }
    for (const error of errors) console.log(`  ERROR ${error}`);
    for (const warning of warnings) console.log(`  WARN  ${warning}`);
    console.log('');
  }

  if (hasErrors) {
    console.error('Validation failed: fix the structural errors above.');
    process.exit(1);
  }

  if (STRICT && hasIncomplete) {
    console.error('Strict validation failed: a model or required component is missing/unverified.');
    process.exit(1);
  }

  if (hasIncomplete) {
    console.log('Manifests are structurally valid. Missing/unverified assets are declared explicitly.');
    console.log('Run `npm run assets:validate:strict` to make incomplete assets fail.');
  } else {
    console.log('All registered device assets are verified and complete.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
