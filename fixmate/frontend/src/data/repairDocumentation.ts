import {
  CATALOG_DEVICE_DATA,
  type CatalogDevice
} from './catalogRepairProfiles';
import {
  getMasterRepairProfile,
  type DeviceRepairProfile,
  type MasterRepairGuide
} from './repairMasterDatabase';
import {
  componentImageCandidates,
  devicePhotoGallery,
  type ComponentImageTarget
} from '../utils/componentMedia';

/**
 * Universal repair documentation layer.
 *
 * The catalogue is the only source of devices: nothing here hardcodes a model,
 * manufacturer or category. Each catalogue record already resolves to a
 * model-specific DeviceRepairProfile (authored master record or the generated
 * catalog profile), so this module derives the documentation status, repair
 * categories, photography coverage and guide structure for any device id the
 * catalogue can return.
 */

export type DocumentationStatus =
  | 'not_documented'
  | 'content_discovery'
  | 'draft'
  | 'under_review'
  | 'verified'
  | 'published';

export const DOCUMENTATION_STATUS_LABELS: Record<DocumentationStatus, string> = {
  not_documented: 'Not documented',
  content_discovery: 'Content discovery',
  draft: 'Draft',
  under_review: 'Under review',
  verified: 'Verified',
  published: 'Published'
};

const STATUS_RANK: Record<DocumentationStatus, number> = {
  not_documented: 0,
  content_discovery: 1,
  draft: 2,
  under_review: 3,
  verified: 4,
  published: 5
};

export type DocumentationPhotoKind = 'component_reference' | 'device_reference';

export interface DocumentationPhoto {
  src: string;
  file: string;
  label: string;
  kind: DocumentationPhotoKind;
  /** Catalog photographs are reference imagery; they are not annotated step photos. */
  stepSpecific: boolean;
  source: 'FixMate catalogue media library';
  sourceUrl: string;
  licence: string;
  verified: boolean;
  note: string;
}

export interface DocumentationStep {
  stepNumber: number;
  title: string;
  instructions: string;
  tool: string;
  warning: string | null;
  images: DocumentationPhoto[];
  imageNote: string;
}

export interface DocumentationPart {
  name: string;
  quantity: number;
  compatibility: string;
  partNumber: string | null;
  purchaseUrl: string | null;
  note: string;
}

export interface DeviceRepairDocumentation {
  deviceId: string;
  deviceName: string;
  brand: string;
  category: string;
  modelCode: string;
  status: DocumentationStatus;
  authoredGuideCount: number;
  generatedGuideCount: number;
  undocumentedGuideCount: number;
  photoCount: number;
  componentPhotoGuideCount: number;
  guides: Array<{
    id: string;
    title: string;
    repairCategory: string;
    targetComponent: string;
    status: DocumentationStatus;
    authored: boolean;
    difficulty: MasterRepairGuide['difficulty'];
    estimatedMinutes: number;
    tools: string[];
    safety: string[];
    beforeStarting: string[];
    steps: DocumentationStep[];
    photos: DocumentationPhoto[];
    reassembly: { summary: string; notes: string[] };
    testing: string[];
    parts: DocumentationPart[];
  }>;
}

export interface CoverageRow {
  deviceId: string;
  deviceName: string;
  brand: string;
  category: string;
  status: DocumentationStatus;
  guideCount: number;
  publishedGuides: number;
  draftGuides: number;
  undocumentedGuides: number;
  photoCount: number;
  componentPhotoGuides: number;
  componentRecordCount: number;
  authoredCatalogGuides: number;
  hasDocumentedNotes: boolean;
}

export interface CoverageBreakdown {
  key: string;
  label: string;
  devices: number;
  documented: number;
  withComponentPhotos: number;
  publishedGuides: number;
  draftGuides: number;
  undocumentedGuides: number;
}

export interface CatalogueCoverageReport {
  generatedFrom: string;
  totals: {
    devices: number;
    categories: number;
    manufacturers: number;
    documentedDevices: number;
    undocumentedDevices: number;
    devicesWithAuthoredGuides: number;
    devicesWithComponentPhotos: number;
    guides: number;
    publishedGuides: number;
    draftGuides: number;
    undocumentedGuides: number;
    guidesWithComponentPhotos: number;
  };
  statusCounts: Record<DocumentationStatus, number>;
  categories: CoverageBreakdown[];
  manufacturers: CoverageBreakdown[];
  repairCategories: Array<{
    key: string;
    label: string;
    guides: number;
    withComponentPhotos: number;
    published: number;
  }>;
  rows: CoverageRow[];
}

const DOCUMENTATION_CACHE = new Map<string, DeviceRepairDocumentation>();

const REPAIR_CATEGORY_LABELS: Record<string, string> = {
  display: 'Display & screen',
  battery: 'Battery & power',
  motherboard: 'Mainboard & logic',
  camera: 'Camera & optics',
  charging: 'Charging & ports',
  speaker: 'Audio & speakers',
  frame: 'Frame & enclosure',
  sensors: 'Sensors & biometrics',
  storage: 'Storage & drives'
};

const CATEGORY_KEYS = ['display', 'battery', 'motherboard', 'camera', 'charging', 'speaker', 'frame', 'sensors', 'storage'];

function repairCategoryKey(guide: MasterRepairGuide): string {
  const text = `${guide.targetComponent} ${guide.title}`.toLowerCase();
  if (/display|screen|oled|lcd|digitizer/.test(text)) return 'display';
  if (/battery|cell|power/.test(text)) return 'battery';
  if (/camera|lens|gimbal|optic|lidar/.test(text)) return 'camera';
  if (/charging|usb|port|jack/.test(text)) return 'charging';
  if (/speaker|audio|haptic|microphone/.test(text)) return 'speaker';
  if (/sensor|biometric|face id/.test(text)) return 'sensors';
  if (/ssd|storage|nvme|drive/.test(text)) return 'storage';
  if (/frame|chassis|housing|enclosure|shell/.test(text)) return 'frame';
  return 'motherboard';
}

function guideStatus(record: CatalogDevice, guide: MasterRepairGuide): DocumentationStatus {
  if (/documentation unavailable/i.test(guide.title) || guide.estimatedMinutes <= 0) {
    return 'not_documented';
  }
  const authored = record.guides.some((entry) => entry.id === guide.id);
  if (authored) return 'published';
  return 'draft';
}

function statusForGuides(statuses: DocumentationStatus[]): DocumentationStatus {
  if (statuses.length === 0) return 'not_documented';
  return statuses.reduce<DocumentationStatus>(
    (highest, status) => (STATUS_RANK[status] > STATUS_RANK[highest] ? status : highest),
    'not_documented'
  );
}

function targetForGuide(guide: MasterRepairGuide): ComponentImageTarget {
  const key = repairCategoryKey(guide);
  return {
    component_key: key,
    name: guide.targetComponent,
    subsystem: key
  };
}

function photosForTarget(record: CatalogDevice, target: ComponentImageTarget): DocumentationPhoto[] {
  const componentFiles = new Set(
    componentImageCandidates(record.id, target).map((src) => src.split('/').pop() || '')
  );

  return devicePhotoGallery(record.id, target).map((photo) => ({
    src: photo.src,
    file: photo.file,
    label: photo.label,
    kind: componentFiles.has(photo.file) ? 'component_reference' : 'device_reference',
    stepSpecific: false,
    source: 'FixMate catalogue media library',
    sourceUrl: photo.src,
    licence: 'Licence not recorded in the frontend manifest; confirm before republishing.',
    verified: false,
    note:
      componentFiles.has(photo.file)
        ? 'Model-specific catalogue photograph matched to this component. Not an annotated step image.'
        : 'Model-specific device reference photograph. Not an annotated step image.'
  }));
}

function distributeStepImages(steps: MasterRepairGuide['steps'], photos: DocumentationPhoto[]): DocumentationStep[] {
  const componentPhotos = photos.filter((photo) => photo.kind === 'component_reference').slice(0, 9);
  return steps.map((step, index) => {
    const images = componentPhotos.length
      ? [0, 1, 2]
          .map((offset) => componentPhotos[(index * 3 + offset) % componentPhotos.length])
          .filter((photo, photoIndex, all) => photo && all.indexOf(photo) === photoIndex)
          .slice(0, 3)
      : [];
    return {
      stepNumber: step.stepNumber,
      title: step.title,
      instructions: step.instructions,
      tool: step.toolUsed,
      warning: step.warningAlert || step.thermalNotice || null,
      images,
      imageNote: images.length
        ? 'Reference photographs for this component; they are not step-specific captures.'
        : 'No model-specific photograph is on record for this step.'
    };
  });
}

function buildTesting(guide: MasterRepairGuide): string[] {
  const lastStep = guide.steps[guide.steps.length - 1];
  const values = [
    lastStep ? `${lastStep.title} — ${lastStep.instructions}` : '',
    ...guide.calibrationTrap.stepByStepSolution
  ];
  return Array.from(new Set(values.filter(Boolean)));
}

function buildBeforeStarting(guide: MasterRepairGuide, profile: DeviceRepairProfile): string[] {
  return Array.from(
    new Set([
      guide.thermalProfile.warningNotice,
      `Power the device off completely and disconnect external power before opening it.`,
      ...guide.safetyAdvisories,
      guide.calibrationTrap.warningText,
      `Documented repairability for ${profile.deviceName}: ${profile.repairabilityScore}/10.`
    ].filter(Boolean))
  );
}

function buildParts(guide: MasterRepairGuide, profile: DeviceRepairProfile): DocumentationPart[] {
  if (/documentation unavailable/i.test(guide.title)) return [];
  return [
    {
      name: guide.targetComponent,
      quantity: 1,
      compatibility: `${profile.deviceName} (${profile.modelCode})`,
      partNumber: null,
      purchaseUrl: null,
      note: 'No OEM part number or purchase link is recorded in this catalogue entry.'
    }
  ];
}

function buildGuide(
  record: CatalogDevice,
  profile: DeviceRepairProfile,
  guide: MasterRepairGuide,
  status: DocumentationStatus
): DeviceRepairDocumentation['guides'][number] {
  const photos = status === 'not_documented' ? [] : photosForTarget(record, targetForGuide(guide));
  const authored = record.guides.some((entry) => entry.id === guide.id);
  return {
    id: guide.id,
    title: guide.title,
    repairCategory: repairCategoryKey(guide),
    targetComponent: guide.targetComponent,
    status,
    authored,
    difficulty: guide.difficulty,
    estimatedMinutes: guide.estimatedMinutes,
    tools: guide.toolsRequired,
    safety: guide.safetyAdvisories,
    beforeStarting: buildBeforeStarting(guide, profile),
    steps: distributeStepImages(guide.steps, photos),
    photos,
    reassembly: {
      summary:
        'Reassemble in the reverse order of the documented disassembly. Reconnect the battery last and run the verification checks before sealing the enclosure.',
      notes: [
        ...guide.fasteners.map((fastener) => `${fastener.label} — ${fastener.bitSize} (documented fastener)`),
        guide.thermalProfile.method === 'heat-mat'
          ? `Re-apply the documented adhesive and clamp for ${profile.gasketCureTimeMinutes || 0} minutes.`
          : 'Re-fit the documented seal or gasket; no heat-cure step is recorded.'
      ]
    },
    testing: buildTesting(guide),
    parts: buildParts(guide, profile)
  };
}

export function getDeviceRepairDocumentation(deviceId: string): DeviceRepairDocumentation {
  const cached = DOCUMENTATION_CACHE.get(deviceId);
  if (cached) return cached;

  const record = CATALOG_DEVICE_DATA[deviceId];
  if (!record) {
    throw new Error(`No catalogue device found for "${deviceId}".`);
  }

  const profile = getMasterRepairProfile(deviceId);
  const guides = profile.guides.map((guide) => buildGuide(record, profile, guide, guideStatus(record, guide)));
  const statuses = guides.map((guide) => guide.status);
  const documentation: DeviceRepairDocumentation = {
    deviceId,
    deviceName: record.name,
    brand: record.brand,
    category: record.category,
    modelCode: record.modelNumber || profile.modelCode,
    status: statusForGuides(statuses),
    authoredGuideCount: guides.filter((guide) => guide.authored).length,
    generatedGuideCount: guides.filter((guide) => guide.status === 'draft').length,
    undocumentedGuideCount: guides.filter((guide) => guide.status === 'not_documented').length,
    photoCount: guides.reduce((total, guide) => total + guide.photos.length, 0),
    componentPhotoGuideCount: guides.filter((guide) =>
      guide.photos.some((photo) => photo.kind === 'component_reference')
    ).length,
    guides
  };

  DOCUMENTATION_CACHE.set(deviceId, documentation);
  return documentation;
}

export function hasRepairDocumentation(deviceId: string): boolean {
  return Boolean(CATALOG_DEVICE_DATA[deviceId]);
}

let coverageCache: CatalogueCoverageReport | null = null;

function emptyBreakdown(key: string, label: string): CoverageBreakdown {
  return {
    key,
    label,
    devices: 0,
    documented: 0,
    withComponentPhotos: 0,
    publishedGuides: 0,
    draftGuides: 0,
    undocumentedGuides: 0
  };
}

function addToBreakdown(
  breakdown: CoverageBreakdown,
  documentation: DeviceRepairDocumentation
) {
  breakdown.devices += 1;
  if (documentation.status !== 'not_documented') breakdown.documented += 1;
  if (documentation.componentPhotoGuideCount > 0) breakdown.withComponentPhotos += 1;
  breakdown.publishedGuides += documentation.authoredGuideCount;
  breakdown.draftGuides += documentation.generatedGuideCount;
  breakdown.undocumentedGuides += documentation.undocumentedGuideCount;
}

/**
 * Coverage is calculated from the catalogue on each run, not from a stored
 * dashboard number. Rows cover every catalogue device so gaps are visible even
 * when a device has no authored guide.
 */
export function getCatalogueCoverage(): CatalogueCoverageReport {
  if (coverageCache) return coverageCache;

  const statusCounts: Record<DocumentationStatus, number> = {
    not_documented: 0,
    content_discovery: 0,
    draft: 0,
    under_review: 0,
    verified: 0,
    published: 0
  };
  const categories = new Map<string, CoverageBreakdown>();
  const manufacturers = new Map<string, CoverageBreakdown>();
  const repairCategories = new Map<string, { key: string; label: string; guides: number; withComponentPhotos: number; published: number }>();
  const rows: CoverageRow[] = [];

  let documentedDevices = 0;
  let devicesWithAuthoredGuides = 0;
  let devicesWithComponentPhotos = 0;
  let guides = 0;
  let publishedGuides = 0;
  let draftGuides = 0;
  let undocumentedGuides = 0;
  let guidesWithComponentPhotos = 0;

  for (const record of Object.values(CATALOG_DEVICE_DATA)) {
    const documentation = getDeviceRepairDocumentation(record.id);
    const documented = documentation.status !== 'not_documented';
    if (documented) documentedDevices += 1;
    if (documentation.authoredGuideCount > 0) devicesWithAuthoredGuides += 1;
    if (documentation.componentPhotoGuideCount > 0) devicesWithComponentPhotos += 1;

    statusCounts[documentation.status] += 1;
    guides += documentation.guides.length;
    publishedGuides += documentation.authoredGuideCount;
    draftGuides += documentation.generatedGuideCount;
    undocumentedGuides += documentation.undocumentedGuideCount;

    const categoryKey = record.category || 'other';
    const category = categories.get(categoryKey) ?? emptyBreakdown(categoryKey, categoryKey);
    addToBreakdown(category, documentation);
    categories.set(categoryKey, category);

    const manufacturerKey = record.brand || 'Unknown';
    const manufacturer = manufacturers.get(manufacturerKey) ?? emptyBreakdown(manufacturerKey, manufacturerKey);
    addToBreakdown(manufacturer, documentation);
    manufacturers.set(manufacturerKey, manufacturer);

    for (const guide of documentation.guides) {
      const entry = repairCategories.get(guide.repairCategory) ?? {
        key: guide.repairCategory,
        label: REPAIR_CATEGORY_LABELS[guide.repairCategory] || guide.repairCategory,
        guides: 0,
        withComponentPhotos: 0,
        published: 0
      };
      entry.guides += 1;
      if (guide.photos.some((photo) => photo.kind === 'component_reference')) {
        entry.withComponentPhotos += 1;
        guidesWithComponentPhotos += 1;
      }
      if (guide.status === 'published') entry.published += 1;
      repairCategories.set(guide.repairCategory, entry);
    }

    rows.push({
      deviceId: record.id,
      deviceName: record.name,
      brand: record.brand,
      category: record.category,
      status: documentation.status,
      guideCount: documentation.guides.length,
      publishedGuides: documentation.authoredGuideCount,
      draftGuides: documentation.generatedGuideCount,
      undocumentedGuides: documentation.undocumentedGuideCount,
      photoCount: documentation.photoCount,
      componentPhotoGuides: documentation.componentPhotoGuideCount,
      componentRecordCount: record.components.length,
      authoredCatalogGuides: record.guides.length,
      hasDocumentedNotes: documented
    });
  }

  rows.sort((a, b) => a.brand.localeCompare(b.brand) || a.deviceName.localeCompare(b.deviceName));

  coverageCache = {
    generatedFrom: 'frontend/src/data/catalogDeviceData.json',
    totals: {
      devices: rows.length,
      categories: categories.size,
      manufacturers: manufacturers.size,
      documentedDevices,
      undocumentedDevices: rows.length - documentedDevices,
      devicesWithAuthoredGuides,
      devicesWithComponentPhotos,
      guides,
      publishedGuides,
      draftGuides,
      undocumentedGuides,
      guidesWithComponentPhotos
    },
    statusCounts,
    categories: [...categories.values()].sort((a, b) => b.devices - a.devices),
    manufacturers: [...manufacturers.values()].sort((a, b) => b.devices - a.devices),
    repairCategories: [...repairCategories.values()].sort((a, b) => b.guides - a.guides),
    rows
  };
  return coverageCache;
}

export function filterCoverageRows(
  rows: CoverageRow[],
  filters: { category?: string; manufacturer?: string; query?: string }
): CoverageRow[] {
  const query = (filters.query || '').trim().toLowerCase();
  return rows.filter((row) => {
    if (filters.category && row.category !== filters.category) return false;
    if (filters.manufacturer && row.brand !== filters.manufacturer) return false;
    if (!query) return true;
    return `${row.deviceName} ${row.brand} ${row.deviceId} ${row.category}`.toLowerCase().includes(query);
  });
}

export function documentationStatusClass(status: DocumentationStatus): string {
  switch (status) {
    case 'published':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'verified':
      return 'border-teal-200 bg-teal-50 text-teal-700';
    case 'under_review':
      return 'border-sky-200 bg-sky-50 text-sky-700';
    case 'draft':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    case 'content_discovery':
      return 'border-violet-200 bg-violet-50 text-violet-700';
    default:
      return 'border-studio-border bg-studio-surface text-studio-muted';
  }
}

export const REPAIR_CATEGORY_ORDER = CATEGORY_KEYS;
