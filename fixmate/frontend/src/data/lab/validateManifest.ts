import { ALL_DEVICE_PROFILES, type DeviceProfile } from '@fixmate/model';
import { CATALOG_DEVICE_DATA, type CatalogDevice } from '../catalogRepairProfiles';
import { LAB_MANIFESTS } from './manifests';
import {
  LAB_ASSEMBLY_FASTEN_METHODS,
  LAB_BENCH_TOOLS,
  LAB_CONNECTOR_KINDS,
  LAB_FASTENER_KINDS,
  LAB_MANIFEST_SCHEMA_VERSION,
  LAB_MATERIALS,
  LAB_MISSION_LEVELS,
  LAB_MISSION_OUTCOMES,
  LAB_PART_MESHES,
  LAB_POLARITIES,
  LAB_SOURCE_KINDS,
  LAB_TEST_POINT_KINDS,
  type LabBenchToolId,
  type LabDimensions,
  type LabManifest,
  type LabTestPoint,
  type Vec3Mm
} from './manifestSchema';

export interface LabManifestValidationContext {
  profileKeyExists: boolean;
  profile: DeviceProfile | undefined;
  catalogRecord: CatalogDevice | undefined;
}

export interface LabManifestValidationResult {
  errors: string[];
  warnings: string[];
}

export interface LabManifestValidationItem extends LabManifestValidationResult {
  deviceId: string;
  displayName: string;
  counts: {
    parts: number;
    assembly: number;
    lesson: number;
    quiz: number;
    testPoints: number;
    missions: number;
  };
}

export interface LabValidationReport {
  ok: boolean;
  strictOk: boolean;
  items: LabManifestValidationItem[];
  errors: string[];
  warnings: string[];
  summary: {
    manifests: number;
    errors: number;
    warnings: number;
  };
}

const isString = (value: unknown): value is string => typeof value === 'string';
const isNonEmptyString = (value: unknown): value is string =>
  isString(value) && value.trim().length > 0;
const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const isVec3 = (value: unknown): value is Vec3Mm =>
  Array.isArray(value) && value.length === 3 && value.every(isFiniteNumber);
const isPositiveVec3 = (value: unknown): value is Vec3Mm =>
  isVec3(value) && value.every((entry) => entry > 0);
const isPositiveInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0;

const CORE_SUBSYSTEMS = ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame'] as const;
/** Centre tolerance for parts that sit on the surface or in a recess. */
const MAX_CENTER_MARGIN_XY_MM = 0.5;
/** Extra Z allowance for camera bumps, visors and side controls that protrude. */
const MAX_CENTER_MARGIN_Z_MM = 2.0;
const MAX_SIZE_FACTOR = { width: 1.05, height: 1.05, thickness: 1.5 } as const;

function isInsideEnvelope(
  point: Vec3Mm,
  dims: LabDimensions,
  xyMargin = 0,
  zMargin = xyMargin
): boolean {
  return (
    Math.abs(point[0]) <= dims.width / 2 + xyMargin &&
    Math.abs(point[1]) <= dims.height / 2 + xyMargin &&
    Math.abs(point[2]) <= dims.thickness / 2 + zMargin
  );
}

function isWithinSizeLimits(size: Vec3Mm, dims: LabDimensions): boolean {
  return (
    size[0] <= dims.width * MAX_SIZE_FACTOR.width &&
    size[1] <= dims.height * MAX_SIZE_FACTOR.height &&
    size[2] <= dims.thickness * MAX_SIZE_FACTOR.thickness
  );
}

/* ------------------------------------------------------------------ */
/* Per-manifest validation                                             */
/* ------------------------------------------------------------------ */

export function validateLabManifest(
  manifest: LabManifest,
  ctx: LabManifestValidationContext
): LabManifestValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (message: string) => errors.push(message);
  const warn = (message: string) => warnings.push(message);

  if (manifest.schemaVersion !== LAB_MANIFEST_SCHEMA_VERSION) {
    err(`schemaVersion must be ${LAB_MANIFEST_SCHEMA_VERSION}.`);
  }
  if (manifest.tier !== 'authored') {
    err('tier must be "authored" for a manifest in the authored registry.');
  }
  for (const [field, value] of [
    ['deviceId', manifest.deviceId],
    ['profileKey', manifest.profileKey],
    ['profileId', manifest.profileId],
    ['brand', manifest.brand],
    ['displayName', manifest.displayName]
  ] as const) {
    if (!isNonEmptyString(value)) err(`${field} must be a non-empty string.`);
  }
  if (
    manifest.releaseYear !== undefined &&
    (!Number.isInteger(manifest.releaseYear) || manifest.releaseYear < 2000 || manifest.releaseYear > 2100)
  ) {
    err('releaseYear must be an integer between 2000 and 2100.');
  }

  /* Dimensions and profile / catalogue match ----------------------- */
  const dims = manifest.dimensionsMm;
  const dimsValid =
    Boolean(dims) &&
    ['width', 'height', 'thickness'].every((axis) => isFiniteNumber((dims as unknown as Record<string, unknown>)[axis]) && (dims as unknown as Record<string, number>)[axis] > 0);
  if (!dimsValid) {
    err('dimensionsMm.width, height and thickness must be positive numbers.');
  } else if (dims.massGrams !== undefined && (!isFiniteNumber(dims.massGrams) || dims.massGrams <= 0)) {
    err('dimensionsMm.massGrams must be a positive number when present.');
  }

  const { profile, catalogRecord } = ctx;
  if (!profile) {
    err(`Profile "${manifest.profileKey}" was not found in ALL_DEVICE_PROFILES.`);
  } else {
    if (profile.id !== manifest.profileId) {
      err(`profileId "${manifest.profileId}" does not match profile.id "${profile.id}".`);
    }
    if (profile.brand.trim().toLowerCase() !== manifest.brand.trim().toLowerCase()) {
      err(`brand "${manifest.brand}" does not match profile brand "${profile.brand}".`);
    }
    if (dimsValid) {
      const nominal = profile.nominalDimensions;
      for (const axis of ['width', 'height', 'thickness'] as const) {
        if (Math.abs(dims[axis] - nominal[axis]) > 0.3) {
          err(
            `dimensionsMm.${axis} (${dims[axis]}) differs from profile nominalDimensions.${axis} (${nominal[axis]}) by more than 0.3 mm.`
          );
        }
      }
      if (
        dims.massGrams !== undefined &&
        isFiniteNumber(nominal.massGrams) &&
        Math.abs(dims.massGrams - nominal.massGrams) > Math.max(2, nominal.massGrams * 0.05)
      ) {
        err(
          `dimensionsMm.massGrams (${dims.massGrams}) differs from profile massGrams (${nominal.massGrams}) by more than 5%.`
        );
      }
    }
  }

  if (!catalogRecord) {
    err(`Catalogue record "${manifest.deviceId}" was not found in CATALOG_DEVICE_DATA.`);
  } else {
    if (catalogRecord.brand.trim().toLowerCase() !== manifest.brand.trim().toLowerCase()) {
      err(`brand "${manifest.brand}" does not match catalogue brand "${catalogRecord.brand}".`);
    }
    const catalogName = String(catalogRecord.name || '').trim().toLowerCase();
    const displayName = manifest.displayName.trim().toLowerCase();
    if (catalogName && !displayName.includes(catalogName) && !catalogName.includes(displayName)) {
      err(
        `displayName "${manifest.displayName}" does not match catalogue name "${catalogRecord.name}".`
      );
    }
  }

  /* Sources and safety --------------------------------------------- */
  if (!Array.isArray(manifest.sources) || manifest.sources.length === 0) {
    err('sources must contain at least one source.');
  } else {
    manifest.sources.forEach((source, index) => {
      const where = `sources[${index}]`;
      if (!LAB_SOURCE_KINDS.includes(source.kind)) {
        err(`${where}.kind "${String(source.kind)}" is not valid.`);
      }
      if (!isNonEmptyString(source.title)) err(`${where}.title must be a non-empty string.`);
      if (source.url !== undefined && (!isNonEmptyString(source.url) || !/^https?:\/\//i.test(source.url))) {
        err(`${where}.url must start with http:// or https:// when present.`);
      }
      if (
        !Array.isArray(source.usedFor) ||
        source.usedFor.length === 0 ||
        !source.usedFor.every(isNonEmptyString)
      ) {
        err(`${where}.usedFor must list at least one non-empty use.`);
      }
    });
    if (
      !manifest.sources.some((source) =>
        ['manufacturer-spec', 'teardown-reference', 'catalogue-record'].includes(source.kind)
      )
    ) {
      err('sources must cite a manufacturer spec, a teardown reference or the catalogue record.');
    }
    if (
      !manifest.sources.some((source) => ['manufacturer-spec', 'teardown-reference'].includes(source.kind))
    ) {
      warn('No manufacturer spec or teardown reference is cited; only catalogue or profile data is used.');
    }
  }

  if (!Array.isArray(manifest.safety) || manifest.safety.length === 0) {
    err('safety must contain at least one device-specific safety line.');
  } else {
    manifest.safety.forEach((line, index) => {
      if (!isNonEmptyString(line)) err(`safety[${index}] must be a non-empty string.`);
    });
    if (manifest.safety.length < 2) {
      warn('Add at least two device-specific safety lines (battery, heat and glass risks).');
    }
  }

  /* Profile component lookup --------------------------------------- */
  const profileComponents = new Map<string, NonNullable<DeviceProfile>['components'][number]>();
  profile?.components.forEach((component) => profileComponents.set(component.id, component));
  if (profile) {
    const presentSubsystems = new Set(profile.components.map((component) => component.subsystem));
    const missingSubsystems = CORE_SUBSYSTEMS.filter((subsystem) => !presentSubsystems.has(subsystem));
    if (missingSubsystems.length > 0) {
      warn(
        `Profile "${manifest.profileKey}" has no components for: ${missingSubsystems.join(', ')}. Add them in Phase 1 before full lab content.`
      );
    }
  }

  /* Parts ---------------------------------------------------------- */
  const manifestPartIds = new Set<string>();
  if (!Array.isArray(manifest.parts) || manifest.parts.length === 0) {
    err('parts must be a non-empty array.');
  } else {
    manifest.parts.forEach((part, index) => {
      const where = `parts[${index}]${part && isNonEmptyString(part.componentId) ? ` (${part.componentId})` : ''}`;
      if (!part || !isNonEmptyString(part.componentId)) {
        err(`${where}: componentId must be a non-empty string.`);
        return;
      }
      if (manifestPartIds.has(part.componentId)) {
        err(`${where}: duplicate componentId.`);
      }
      manifestPartIds.add(part.componentId);

      const profileComponent = profileComponents.get(part.componentId);
      if (profile && !profileComponent) {
        err(`${where}: componentId is not in profile "${manifest.profileId}".`);
      }
      if (!(part.mesh in LAB_PART_MESHES)) {
        err(`${where}: mesh "${String(part.mesh)}" is not in LAB_PART_MESHES.`);
      }
      if (part.material !== undefined && !LAB_MATERIALS.includes(part.material)) {
        err(`${where}: material "${String(part.material)}" is not valid.`);
      }
      if (typeof part.verified !== 'boolean') {
        err(`${where}: verified must be true or false.`);
      } else if (
        profileComponent &&
        part.verified &&
        !['exact', 'measured', 'derived'].includes(profileComponent.provenance.status)
      ) {
        warn(
          `${where}: marked verified, but the profile provenance is "${profileComponent.provenance.status}".`
        );
      }

      const transform = part.transform;
      if (!transform || !isVec3(transform.positionMm)) {
        err(`${where}: transform.positionMm must be three finite numbers.`);
      } else if (
        dimsValid &&
        !isInsideEnvelope(transform.positionMm, dims, MAX_CENTER_MARGIN_XY_MM, MAX_CENTER_MARGIN_Z_MM)
      ) {
        err(`${where}: position is outside the phone envelope.`);
      }
      if (!transform || !isPositiveVec3(transform.sizeMm)) {
        err(`${where}: transform.sizeMm must be three positive numbers.`);
      } else if (dimsValid) {
        const rotated = Boolean(transform.rotationDeg && transform.rotationDeg.some((entry) => entry !== 0));
        if (!rotated && !isWithinSizeLimits(transform.sizeMm, dims)) {
          err(`${where}: size exceeds the allowed phone envelope.`);
        }
      }
      if (transform?.rotationDeg !== undefined && !isVec3(transform.rotationDeg)) {
        err(`${where}: transform.rotationDeg must be three finite numbers when present.`);
      }
      if (part.notes !== undefined && !isNonEmptyString(part.notes)) {
        err(`${where}: notes must be a non-empty string when present.`);
      }

      if (
        profileComponent &&
        transform &&
        isVec3(transform.positionMm) &&
        isPositiveVec3(transform.sizeMm)
      ) {
        const profilePos = profileComponent.homeTransform.position;
        const profileSize = profileComponent.dimensions;
        const drift = Math.max(
          Math.abs(transform.positionMm[0] - profilePos.x),
          Math.abs(transform.positionMm[1] - profilePos.y),
          Math.abs(transform.positionMm[2] - profilePos.z),
          Math.abs(transform.sizeMm[0] - profileSize.width),
          Math.abs(transform.sizeMm[1] - profileSize.height),
          Math.abs(transform.sizeMm[2] - profileSize.thickness)
        );
        if (drift > 0.51) {
          warn(
            `${where}: manifest geometry differs from the profile by ${drift.toFixed(1)} mm. Update the profile or record the override.`
          );
        }
      }
    });

    if (profile) {
      const missingParts = profile.components
        .filter((component) => !manifestPartIds.has(component.id))
        .map((component) => component.id);
      if (missingParts.length > 0) {
        err(`parts is missing profile components: ${missingParts.join(', ')}.`);
      }
    }
  }

  /* Fasteners ------------------------------------------------------ */
  const fastenerIds = new Set<string>();
  if (!Array.isArray(manifest.fasteners)) {
    err('fasteners must be an array.');
  } else {
    if (manifest.fasteners.length === 0) {
      warn('No fasteners declared (screws, clips, adhesive or connectors).');
    }
    manifest.fasteners.forEach((fastener, index) => {
      const where = `fasteners[${index}]${fastener && isNonEmptyString(fastener.id) ? ` (${fastener.id})` : ''}`;
      if (!fastener || !isNonEmptyString(fastener.id)) {
        err(`${where}: id must be a non-empty string.`);
      } else {
        if (fastenerIds.has(fastener.id)) err(`${where}: duplicate id.`);
        fastenerIds.add(fastener.id);
      }
      if (!fastener || !isNonEmptyString(fastener.componentId)) {
        err(`${where}: componentId must be a non-empty string.`);
      } else {
        if (profile && !profileComponents.has(fastener.componentId)) {
          err(`${where}: componentId "${fastener.componentId}" is not in the profile.`);
        }
        if (!manifestPartIds.has(fastener.componentId)) {
          err(`${where}: componentId "${fastener.componentId}" has no entry in parts.`);
        }
      }
      if (!fastener || !LAB_FASTENER_KINDS.includes(fastener.kind)) {
        err(`${where}: kind "${String(fastener?.kind)}" is not valid.`);
      }
      if (!fastener || !isPositiveInteger(fastener.count)) {
        err(`${where}: count must be a positive integer.`);
      }
      if (fastener?.tool !== undefined && !isNonEmptyString(fastener.tool)) {
        err(`${where}: tool must be a non-empty string when present.`);
      }
      if (fastener?.kind === 'screw' && fastener.verified && !isNonEmptyString(fastener.tool)) {
        err(`${where}: a verified screw needs a tool name.`);
      }
      if (
        fastener?.torqueCnm !== undefined &&
        (!isFiniteNumber(fastener.torqueCnm) || fastener.torqueCnm <= 0)
      ) {
        err(`${where}: torqueCnm must be a positive number when present.`);
      }
      if (typeof fastener?.verified !== 'boolean') {
        err(`${where}: verified must be true or false.`);
      }
      if (fastener?.notes !== undefined && !isNonEmptyString(fastener.notes)) {
        err(`${where}: notes must be a non-empty string when present.`);
      }
    });
  }

  /* Connectors ----------------------------------------------------- */
  const connectorIds = new Set<string>();
  if (!Array.isArray(manifest.connectors)) {
    err('connectors must be an array.');
  } else {
    if (manifest.connectors.length === 0) {
      warn('No connectors declared. Add electrical and flex connections before the workbench phase.');
    }
    manifest.connectors.forEach((connector, index) => {
      const where = `connectors[${index}]${connector && isNonEmptyString(connector.id) ? ` (${connector.id})` : ''}`;
      if (!connector || !isNonEmptyString(connector.id)) {
        err(`${where}: id must be a non-empty string.`);
      } else {
        if (connectorIds.has(connector.id)) err(`${where}: duplicate id.`);
        connectorIds.add(connector.id);
      }
      for (const field of ['fromComponentId', 'toComponentId'] as const) {
        const value = connector?.[field];
        if (!isNonEmptyString(value)) {
          err(`${where}: ${field} must be a non-empty string.`);
          continue;
        }
        if (profile && !profileComponents.has(value)) {
          err(`${where}: ${field} "${value}" is not in the profile.`);
        }
        if (!manifestPartIds.has(value)) {
          err(`${where}: ${field} "${value}" has no entry in parts.`);
        }
      }
      if (
        connector &&
        isNonEmptyString(connector.fromComponentId) &&
        connector.fromComponentId === connector.toComponentId
      ) {
        err(`${where}: fromComponentId and toComponentId must differ.`);
      }
      if (!connector || !LAB_CONNECTOR_KINDS.includes(connector.kind)) {
        err(`${where}: kind "${String(connector?.kind)}" is not valid.`);
      }
      if (!connector || !isNonEmptyString(connector.label)) {
        err(`${where}: label must be a non-empty string.`);
      }
      if (connector?.pins !== undefined && !isPositiveInteger(connector.pins)) {
        err(`${where}: pins must be a positive integer when present.`);
      }
      if (connector?.locationMm !== undefined) {
        if (!isVec3(connector.locationMm)) {
          err(`${where}: locationMm must be three finite numbers when present.`);
        } else if (dimsValid && !isInsideEnvelope(connector.locationMm, dims)) {
          err(`${where}: locationMm is outside the phone envelope.`);
        }
      }
      if (typeof connector?.verified !== 'boolean') {
        err(`${where}: verified must be true or false.`);
      }
      if (connector?.notes !== undefined && !isNonEmptyString(connector.notes)) {
        err(`${where}: notes must be a non-empty string when present.`);
      }
    });
  }

  /* Test points ---------------------------------------------------- */
  const testPointIds = new Map<string, LabTestPoint>();
  if (!Array.isArray(manifest.testPoints)) {
    err('testPoints must be an array.');
  } else {
    if (manifest.testPoints.length === 0) {
      warn('No test points declared. Bench missions cannot run for this phone yet.');
    }
    manifest.testPoints.forEach((testPoint, index) => {
      const where = `testPoints[${index}]${testPoint && isNonEmptyString(testPoint.id) ? ` (${testPoint.id})` : ''}`;
      if (!testPoint || !isNonEmptyString(testPoint.id)) {
        err(`${where}: id must be a non-empty string.`);
      } else {
        if (testPointIds.has(testPoint.id)) err(`${where}: duplicate id.`);
        testPointIds.set(testPoint.id, testPoint);
      }
      if (!testPoint || !isNonEmptyString(testPoint.componentId)) {
        err(`${where}: componentId must be a non-empty string.`);
      } else {
        if (profile && !profileComponents.has(testPoint.componentId)) {
          err(`${where}: componentId "${testPoint.componentId}" is not in the profile.`);
        }
        if (!manifestPartIds.has(testPoint.componentId)) {
          err(`${where}: componentId "${testPoint.componentId}" has no entry in parts.`);
        }
      }
      if (!testPoint || !isNonEmptyString(testPoint.label)) {
        err(`${where}: label must be a non-empty string.`);
      }
      if (!testPoint || !LAB_TEST_POINT_KINDS.includes(testPoint.kind)) {
        err(`${where}: kind "${String(testPoint?.kind)}" is not valid.`);
      }
      if (!testPoint || !LAB_POLARITIES.includes(testPoint.polarity)) {
        err(`${where}: polarity "${String(testPoint?.polarity)}" is not valid.`);
      }
      if (!testPoint || !isVec3(testPoint.locationMm)) {
        err(`${where}: locationMm must be three finite numbers.`);
      } else if (dimsValid && !isInsideEnvelope(testPoint.locationMm, dims)) {
        err(`${where}: locationMm is outside the phone envelope.`);
      }
      if (typeof testPoint?.verified !== 'boolean') {
        err(`${where}: verified must be true or false.`);
      }
      if (testPoint?.trainingReading !== undefined) {
        const reading = testPoint.trainingReading;
        if (!isNonEmptyString(reading?.label) || !isNonEmptyString(reading?.value)) {
          err(`${where}: trainingReading needs a label and a value.`);
        }
        if (reading?.simulated !== true) {
          err(`${where}: trainingReading.simulated must be true.`);
        }
      }
      if (testPoint?.notes !== undefined && !isNonEmptyString(testPoint.notes)) {
        err(`${where}: notes must be a non-empty string when present.`);
      }
    });
    if (
      manifest.testPoints.length > 0 &&
      manifest.testPoints.every((testPoint) => testPoint.verified === false)
    ) {
      warn(
        'All test points are unverified training seeds. Verify pad locations before using them for real-world work.'
      );
    }
  }

  /* Assembly steps ------------------------------------------------- */
  const assemblyIds = new Set<string>();
  const assemblyComponents = new Set<string>();
  if (!Array.isArray(manifest.assembly)) {
    err('assembly must be an array.');
  } else {
    manifest.assembly.forEach((step, index) => {
      const where = `assembly[${index}]${step && isNonEmptyString(step.id) ? ` (${step.id})` : ''}`;
      if (!step || !isNonEmptyString(step.id)) {
        err(`${where}: id must be a non-empty string.`);
      } else {
        if (assemblyIds.has(step.id)) err(`${where}: duplicate id.`);
        assemblyIds.add(step.id);
      }
      if (!step || !isNonEmptyString(step.componentId)) {
        err(`${where}: componentId must be a non-empty string.`);
      } else {
        if (profile && !profileComponents.has(step.componentId)) {
          err(`${where}: componentId "${step.componentId}" is not in the profile.`);
        }
        if (!manifestPartIds.has(step.componentId)) {
          err(`${where}: componentId "${step.componentId}" has no entry in parts.`);
        }
        if (assemblyComponents.has(step.componentId)) {
          err(`${where}: duplicate assembly step for component "${step.componentId}".`);
        }
        assemblyComponents.add(step.componentId);
      }
      if (!step || !isNonEmptyString(step.title)) {
        err(`${where}: title must be a non-empty string.`);
      }
      if (!step || !isNonEmptyString(step.instruction)) {
        err(`${where}: instruction must be a non-empty string.`);
      }
      for (const field of ['detail', 'tool', 'safety'] as const) {
        if (step?.[field] !== undefined && !isNonEmptyString(step[field])) {
          err(`${where}: ${field} must be a non-empty string when present.`);
        }
      }
      if (!step || !LAB_ASSEMBLY_FASTEN_METHODS.includes(step.fasten)) {
        err(`${where}: fasten "${String(step?.fasten)}" is not valid.`);
      }
      if (
        step?.holdMs !== undefined &&
        (!Number.isInteger(step.holdMs) || step.holdMs < 150 || step.holdMs > 5000)
      ) {
        err(`${where}: holdMs must be an integer between 150 and 5000 when present.`);
      }
      if (typeof step?.verified !== 'boolean') {
        err(`${where}: verified must be true or false.`);
      }
      const footprint = step?.footprint;
      if (!footprint || !isVec3(footprint.positionMm)) {
        err(`${where}: footprint.positionMm must be three finite numbers.`);
      } else if (
        dimsValid &&
        !isInsideEnvelope(footprint.positionMm, dims, MAX_CENTER_MARGIN_XY_MM, MAX_CENTER_MARGIN_Z_MM)
      ) {
        err(`${where}: footprint position is outside the phone envelope.`);
      }
      if (!footprint || !isPositiveVec3(footprint.sizeMm)) {
        err(`${where}: footprint.sizeMm must be three positive numbers.`);
      } else if (dimsValid && !isWithinSizeLimits(footprint.sizeMm, dims)) {
        err(`${where}: footprint size exceeds the allowed phone envelope.`);
      }
      if (footprint?.rotationDeg !== undefined && !isVec3(footprint.rotationDeg)) {
        err(`${where}: footprint.rotationDeg must be three finite numbers when present.`);
      }
    });

    if (profile) {
      const removable = profile.components.filter(
        (component) =>
          component.classification === 'service-part' &&
          component.stepInterval[1] > component.stepInterval[0] + 0.001
      );
      const removableIds = new Set(removable.map((component) => component.id));
      for (const component of removable) {
        if (!assemblyComponents.has(component.id)) {
          err(`assembly is missing removable service component "${component.id}".`);
        }
      }
      for (const componentId of assemblyComponents) {
        if (!removableIds.has(componentId)) {
          err(
            `assembly includes "${componentId}", which is not a removable service component in the profile.`
          );
        }
      }

      let previousStart = Number.POSITIVE_INFINITY;
      let orderMatches = true;
      for (const step of manifest.assembly) {
        const component = profileComponents.get(step.componentId);
        if (!component) continue;
        if (component.stepInterval[0] > previousStart + 1e-6) orderMatches = false;
        previousStart = component.stepInterval[0];
      }
      if (!orderMatches) {
        warn('Assembly order differs from the reverse profile extraction order.');
      }
    }
  }

  /* Lesson chapters ------------------------------------------------ */
  const chapterIds = new Set<string>();
  if (!Array.isArray(manifest.lesson) || manifest.lesson.length === 0) {
    err('lesson must contain at least one chapter.');
  } else {
    manifest.lesson.forEach((chapter, index) => {
      const where = `lesson[${index}]${chapter && isNonEmptyString(chapter.id) ? ` (${chapter.id})` : ''}`;
      if (!chapter || !isNonEmptyString(chapter.id)) {
        err(`${where}: id must be a non-empty string.`);
      } else {
        if (chapterIds.has(chapter.id)) err(`${where}: duplicate id.`);
        chapterIds.add(chapter.id);
      }
      if (!chapter || !isNonEmptyString(chapter.title)) {
        err(`${where}: title must be a non-empty string.`);
      }
      if (!chapter || !isNonEmptyString(chapter.body)) {
        err(`${where}: body must be a non-empty string.`);
      }
      if (chapter?.note !== undefined && !isNonEmptyString(chapter.note)) {
        err(`${where}: note must be a non-empty string when present.`);
      }
      if (!Array.isArray(chapter?.componentIds) || chapter.componentIds.length === 0) {
        err(`${where}: componentIds must contain at least one part highlight.`);
      } else {
        const seenInChapter = new Set<string>();
        for (const componentId of chapter.componentIds) {
          if (!isNonEmptyString(componentId)) {
            err(`${where}: componentIds must contain non-empty strings.`);
            continue;
          }
          if (seenInChapter.has(componentId)) {
            err(`${where}: componentId "${componentId}" is listed twice.`);
          }
          seenInChapter.add(componentId);
          if (profile && !profileComponents.has(componentId)) {
            err(`${where}: componentId "${componentId}" is not in the profile.`);
          }
          if (!manifestPartIds.has(componentId)) {
            err(`${where}: componentId "${componentId}" has no entry in parts.`);
          }
        }
      }
    });
    if (manifest.lesson.length < 4) {
      warn(`Lesson has ${manifest.lesson.length} chapter(s); at least 4 are recommended for an authored phone.`);
    }
  }

  /* Quiz ----------------------------------------------------------- */
  const quizAnswers = new Set<string>();
  if (!Array.isArray(manifest.quiz) || manifest.quiz.length === 0) {
    err('quiz must contain at least one question.');
  } else {
    manifest.quiz.forEach((question, index) => {
      const where = `quiz[${index}]${question && isNonEmptyString(question.componentId) ? ` (${question.componentId})` : ''}`;
      if (!question || !isNonEmptyString(question.componentId)) {
        err(`${where}: componentId must be a non-empty string.`);
      } else {
        if (quizAnswers.has(question.componentId)) {
          err(`${where}: duplicate quiz answer "${question.componentId}".`);
        }
        quizAnswers.add(question.componentId);
        if (profile && !profileComponents.has(question.componentId)) {
          err(`${where}: componentId "${question.componentId}" is not in the profile.`);
        }
        if (!manifestPartIds.has(question.componentId)) {
          err(`${where}: componentId "${question.componentId}" has no entry in parts.`);
        }
        const profileComponent = profileComponents.get(question.componentId);
        if (profileComponent && profileComponent.classification !== 'service-part') {
          err(`${where}: quiz answer "${question.componentId}" is an inspection layer, not a service part.`);
        }
      }
      if (!question || !isNonEmptyString(question.prompt)) {
        err(`${where}: prompt must be a non-empty string.`);
      }
      if (!question || !isNonEmptyString(question.hint)) {
        err(`${where}: hint must be a non-empty string.`);
      }
      if (question?.explanation !== undefined && !isNonEmptyString(question.explanation)) {
        err(`${where}: explanation must be a non-empty string when present.`);
      }
    });
    if (manifest.quiz.length < 4) {
      warn(`Quiz has ${manifest.quiz.length} question(s); at least 4 are recommended.`);
    }
  }

  /* Bench missions ------------------------------------------------- */
  if (!Array.isArray(manifest.missions)) {
    err('missions must be an array.');
  } else {
    if (manifest.missions.length === 0) {
      warn('No bench missions declared. Add diagnostic missions when test points exist.');
    }
    const missionIds = new Set<string>();
    manifest.missions.forEach((mission, index) => {
      const where = `missions[${index}]${mission && isNonEmptyString(mission.id) ? ` (${mission.id})` : ''}`;
      if (!mission || !isNonEmptyString(mission.id)) {
        err(`${where}: id must be a non-empty string.`);
      } else {
        if (missionIds.has(mission.id)) err(`${where}: duplicate id.`);
        missionIds.add(mission.id);
      }
      for (const field of ['title', 'summary', 'message'] as const) {
        if (!isNonEmptyString(mission?.[field])) {
          err(`${where}: ${field} must be a non-empty string.`);
        }
      }
      if (!mission || !LAB_MISSION_LEVELS.includes(mission.level)) {
        err(`${where}: level "${String(mission?.level)}" is not valid.`);
      }
      if (!mission || !LAB_MISSION_OUTCOMES.includes(mission.outcome)) {
        err(`${where}: outcome "${String(mission?.outcome)}" is not valid.`);
      }
      if (
        mission?.estimatedMinutes !== undefined &&
        (!isFiniteNumber(mission.estimatedMinutes) || mission.estimatedMinutes <= 0)
      ) {
        err(`${where}: estimatedMinutes must be a positive number when present.`);
      }
      if (mission?.safety !== undefined) {
        if (!Array.isArray(mission.safety) || !mission.safety.every(isNonEmptyString)) {
          err(`${where}: safety must be an array of non-empty strings when present.`);
        }
      }

      const tools = new Set<LabBenchToolId>();
      if (!Array.isArray(mission?.tools) || mission.tools.length === 0) {
        err(`${where}: tools must contain at least one bench tool.`);
      } else {
        for (const tool of mission.tools) {
          if (!(tool in LAB_BENCH_TOOLS)) {
            err(`${where}: tool "${String(tool)}" is not in LAB_BENCH_TOOLS.`);
            continue;
          }
          if (tools.has(tool)) err(`${where}: tool "${tool}" is listed twice.`);
          tools.add(tool);
        }
      }

      const usedTools = new Set<LabBenchToolId>();
      if (!Array.isArray(mission?.wires) || mission.wires.length === 0) {
        err(`${where}: wires must contain at least one connection.`);
      } else {
        const wireIds = new Set<string>();
        const endpointKeys = new Set<string>();
        mission.wires.forEach((wire, wireIndex) => {
          const wireWhere = `${where}.wires[${wireIndex}]${wire && isNonEmptyString(wire.id) ? ` (${wire.id})` : ''}`;
          if (!wire || !isNonEmptyString(wire.id)) {
            err(`${wireWhere}: id must be a non-empty string.`);
          } else {
            if (wireIds.has(wire.id)) err(`${wireWhere}: duplicate wire id.`);
            wireIds.add(wire.id);
          }
          if (wire?.label !== undefined && !isNonEmptyString(wire.label)) {
            err(`${wireWhere}: label must be a non-empty string when present.`);
          }
          if (!wire || !wire.from || !wire.to) {
            err(`${wireWhere}: from and to endpoints are required.`);
            return;
          }
          const ends = [wire.from, wire.to];
          let testPointEnds = 0;
          let toolPinEnds = 0;
          const localKeys: string[] = [];
          for (const endpoint of ends) {
            if (!endpoint || typeof endpoint !== 'object') {
              err(`${wireWhere}: invalid endpoint.`);
              continue;
            }
            if (endpoint.kind === 'test-point') {
              testPointEnds += 1;
              if (!isNonEmptyString(endpoint.testPointId)) {
                err(`${wireWhere}: test-point endpoint needs testPointId.`);
                continue;
              }
              if (!testPointIds.has(endpoint.testPointId)) {
                err(`${wireWhere}: testPointId "${endpoint.testPointId}" is not declared in testPoints.`);
              }
              localKeys.push(`tp:${endpoint.testPointId}`);
            } else if (endpoint.kind === 'tool-pin') {
              toolPinEnds += 1;
              if (!(endpoint.tool in LAB_BENCH_TOOLS)) {
                err(`${wireWhere}: tool "${String(endpoint.tool)}" is not in LAB_BENCH_TOOLS.`);
                continue;
              }
              if (!tools.has(endpoint.tool)) {
                err(`${wireWhere}: tool "${endpoint.tool}" must be listed in mission.tools.`);
              }
              usedTools.add(endpoint.tool);
              const pins = LAB_BENCH_TOOLS[endpoint.tool].pins as readonly string[];
              if (!isString(endpoint.pin) || !pins.includes(endpoint.pin)) {
                err(
                  `${wireWhere}: pin "${String(endpoint.pin)}" is not valid for tool "${endpoint.tool}" (${pins.join(', ')}).`
                );
              }
              localKeys.push(`tool:${endpoint.tool}:${String(endpoint.pin)}`);
            } else {
              err(`${wireWhere}: endpoint.kind must be "tool-pin" or "test-point".`);
            }
          }
          if (testPointEnds !== 1 || toolPinEnds !== 1) {
            err(`${wireWhere}: each wire must connect exactly one tool pin to one phone test point.`);
          }
          for (const key of localKeys) {
            if (endpointKeys.has(key)) {
              err(`${wireWhere}: endpoint ${key} is used more than once in this mission.`);
            }
            endpointKeys.add(key);
          }
        });
        for (const tool of tools) {
          if (!usedTools.has(tool)) {
            warn(`${where}: tool "${tool}" is listed but not connected by any wire.`);
          }
        }
      }

      if (!Array.isArray(mission?.readings) || mission.readings.length === 0) {
        err(`${where}: readings must contain at least one training reading.`);
      } else {
        mission.readings.forEach((reading, readingIndex) => {
          if (!isNonEmptyString(reading?.label) || !isNonEmptyString(reading?.value)) {
            err(`${where}.readings[${readingIndex}]: label and value must be non-empty strings.`);
          }
          if (reading?.simulated !== true) {
            err(`${where}.readings[${readingIndex}]: simulated must be true.`);
          }
        });
      }
    });
  }

  return { errors, warnings };
}

/* ------------------------------------------------------------------ */
/* Registry validation and report formatting                           */
/* ------------------------------------------------------------------ */

export function validateAllLabManifests(): LabValidationReport {
  const entries = Object.entries(LAB_MANIFESTS);
  const items: LabManifestValidationItem[] = [];
  const seenDeviceIds = new Set<string>();
  const seenProfileKeys = new Set<string>();
  const seenProfileIds = new Set<string>();

  for (const [key, manifest] of entries) {
    const result = validateLabManifest(manifest, {
      profileKeyExists: Object.prototype.hasOwnProperty.call(ALL_DEVICE_PROFILES, manifest.profileKey),
      profile: (ALL_DEVICE_PROFILES as Record<string, DeviceProfile>)[manifest.profileKey],
      catalogRecord: CATALOG_DEVICE_DATA[manifest.deviceId]
    });

    if (key !== manifest.deviceId) {
      result.errors.unshift(`Registry key "${key}" does not match deviceId "${manifest.deviceId}".`);
    }
    if (seenDeviceIds.has(manifest.deviceId)) {
      result.errors.unshift(`Duplicate deviceId "${manifest.deviceId}" in LAB_MANIFESTS.`);
    }
    seenDeviceIds.add(manifest.deviceId);
    if (seenProfileKeys.has(manifest.profileKey)) {
      result.errors.unshift(`Duplicate profileKey "${manifest.profileKey}" in LAB_MANIFESTS.`);
    }
    seenProfileKeys.add(manifest.profileKey);
    if (seenProfileIds.has(manifest.profileId)) {
      result.errors.unshift(`Duplicate profileId "${manifest.profileId}" in LAB_MANIFESTS.`);
    }
    seenProfileIds.add(manifest.profileId);

    items.push({
      deviceId: manifest.deviceId,
      displayName: manifest.displayName,
      errors: result.errors,
      warnings: result.warnings,
      counts: {
        parts: manifest.parts.length,
        assembly: manifest.assembly.length,
        lesson: manifest.lesson.length,
        quiz: manifest.quiz.length,
        testPoints: manifest.testPoints.length,
        missions: manifest.missions.length
      }
    });
  }

  const errors = items.flatMap((item) => item.errors.map((message) => `${item.deviceId}: ${message}`));
  const warnings = items.flatMap((item) => item.warnings.map((message) => `${item.deviceId}: ${message}`));
  if (entries.length === 0) {
    errors.unshift('LAB_MANIFESTS is empty. Add at least one authored phone manifest.');
  }

  return {
    ok: errors.length === 0,
    strictOk: errors.length === 0 && warnings.length === 0,
    items,
    errors,
    warnings,
    summary: {
      manifests: entries.length,
      errors: errors.length,
      warnings: warnings.length
    }
  };
}

export function formatLabValidationReport(report: LabValidationReport): string {
  const lines: string[] = [];
  lines.push('FixMate Hardware Lab manifest validation');
  lines.push(`Schema version ${LAB_MANIFEST_SCHEMA_VERSION} - ${report.summary.manifests} authored manifest(s)`);

  for (const item of report.items) {
    const status = item.errors.length > 0 ? 'FAIL' : item.warnings.length > 0 ? 'WARN' : 'PASS';
    const counts = item.counts;
    lines.push('');
    lines.push(
      `[${status}] ${item.deviceId} - ${item.displayName} (${counts.parts} parts, ${counts.assembly} assembly steps, ${counts.lesson} lesson chapters, ${counts.quiz} quiz questions, ${counts.testPoints} test points, ${counts.missions} missions)`
    );
    for (const error of item.errors) lines.push(`  ERROR: ${error}`);
    for (const warning of item.warnings) lines.push(`  WARN: ${warning}`);
  }

  lines.push('');
  lines.push(
    `Summary: ${report.summary.manifests} manifest(s), ${report.summary.errors} error(s), ${report.summary.warnings} warning(s).`
  );
  if (!report.ok) {
    lines.push('FAIL: fix the errors above.');
  } else if (!report.strictOk) {
    lines.push('PASS: no errors. Warnings remain. Use --strict to fail on warnings.');
  } else {
    lines.push('PASS: all manifests are complete.');
  }
  return lines.join('\n');
}
