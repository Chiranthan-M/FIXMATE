/**
 * Generates docs/CATALOGUE_COVERAGE_REPORT.md from the same documentation
 * engine the app uses, so the report cannot drift from the runtime coverage.
 *
 * Usage: npm run docs:coverage
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(scriptDir, '..');
const projectRoot = path.resolve(frontendRoot, '..');
const outputPath = path.join(projectRoot, 'docs', 'CATALOGUE_COVERAGE_REPORT.md');
const bundlePath = path.join(os.tmpdir(), `fixmate-coverage-${process.pid}.mjs`);

const entry = `
import fs from 'node:fs';
import path from 'node:path';
import { getCatalogueCoverage, DOCUMENTATION_STATUS_LABELS } from './src/data/repairDocumentation';

const outputPath = ${JSON.stringify(outputPath)};
const report = getCatalogueCoverage();
const esc = (value) => String(value == null ? '' : value).replace(/\\|/g, '\\\\|');
const pct = (part, total) => (total ? Math.round((part / total) * 100) + '%' : '0%');
const row = (cells) => '| ' + cells.map(esc).join(' | ') + ' |';
const md = [];

md.push('# FixMate Catalogue Documentation Coverage');
md.push('');
md.push('**Generated:** ' + new Date().toISOString().slice(0, 10));
md.push('**Source:** ' + report.generatedFrom + ' — every catalogue record, resolved through the generated DeviceRepairProfile engine.');
md.push('**Regenerate:** \`npm run docs:coverage\` from \`frontend/\`.');
md.push('');

md.push('## 1. Snapshot');
md.push('');
md.push('| Metric | Value |');
md.push('|---|---:|');
const t = report.totals;
md.push(row(['Catalogue devices', t.devices]));
md.push(row(['Categories', t.categories]));
md.push(row(['Manufacturers / brands', t.manufacturers]));
md.push(row(['Documented devices', t.documentedDevices]));
md.push(row(['Devices with authored catalogue guides', t.devicesWithAuthoredGuides]));
md.push(row(['Devices with component-specific photography', t.devicesWithComponentPhotos]));
md.push(row(['Guides exposed by the engine', t.guides]));
md.push(row(['Published (authored) guides', t.publishedGuides]));
md.push(row(['Draft (generated, unverified) guides', t.draftGuides]));
md.push(row(['Undocumented / unavailable guides', t.undocumentedGuides]));
md.push(row(['Guides with component-specific photography', t.guidesWithComponentPhotos]));
md.push('');

md.push('## 2. Documentation lifecycle');
md.push('');
md.push('| Status | Devices | Share |');
md.push('|---|---:|---:|');
for (const [status, count] of Object.entries(report.statusCounts)) {
  md.push(row([DOCUMENTATION_STATUS_LABELS[status], count, pct(count, t.devices)]));
}
md.push('');
md.push('Device status is the strongest status among its guides. Authored catalogue guides are published; procedures generated from teardown notes stay draft until an editor verifies them; records with no published teardown stay not documented.');
md.push('');

md.push('## 3. Coverage by category');
md.push('');
md.push('| Category | Devices | Documented | With component photos | Published guides | Draft guides | Undocumented guides |');
md.push('|---|---:|---:|---:|---:|---:|---:|');
for (const entry of report.categories) {
  md.push(row([entry.key, entry.devices, entry.documented, entry.withComponentPhotos, entry.publishedGuides, entry.draftGuides, entry.undocumentedGuides]));
}
md.push('');

md.push('## 4. Coverage by manufacturer');
md.push('');
md.push('| Manufacturer | Devices | Documented | With component photos | Published guides | Draft guides |');
md.push('|---|---:|---:|---:|---:|---:|');
const topManufacturers = report.manufacturers.slice(0, 25);
for (const entry of topManufacturers) {
  md.push(row([entry.key, entry.devices, entry.documented, entry.withComponentPhotos, entry.publishedGuides, entry.draftGuides]));
}
md.push('');
if (report.manufacturers.length > topManufacturers.length) {
  md.push('The remaining ' + (report.manufacturers.length - topManufacturers.length) + ' manufacturers are included in the engine and admin dashboard; this table lists the largest 25 by catalogue size.');
  md.push('');
}

md.push('## 5. Repair categories');
md.push('');
md.push('| Repair category | Guides | Published | With component photos | Missing component photos |');
md.push('|---|---:|---:|---:|---:|');
for (const entry of report.repairCategories) {
  md.push(row([entry.label, entry.guides, entry.published, entry.withComponentPhotos, entry.guides - entry.withComponentPhotos]));
}
md.push('');
md.push('Repair categories are derived from the guides that actually exist for each device. A category is not listed for a device unless its profile contains a matching guide.');
md.push('');

md.push('## 6. Photography coverage');
md.push('');
const withAnyPhoto = report.rows.filter((entry) => entry.photoCount > 0).length;
const withoutPhotos = report.rows.filter((entry) => entry.photoCount === 0).length;
md.push('- Devices with at least one model-specific catalogue photograph: **' + withAnyPhoto + ' / ' + t.devices + '** (' + pct(withAnyPhoto, t.devices) + ').');
md.push('- Devices with no photography on record: **' + withoutPhotos + '**. Their guides show the unavailable-reference state; no cross-model or generated image is substituted.');
md.push('- Guides with component-specific photography: **' + t.guidesWithComponentPhotos + ' / ' + t.guides + '** (' + pct(t.guidesWithComponentPhotos, t.guides) + ').');
md.push('- Step-specific photographs and annotations are not present in the current media library; the engine marks them unavailable per step instead of presenting reference photos as step captures.');
md.push('');

md.push('## 7. Devices without an authored guide');
md.push('');
const noAuthored = report.rows.filter((entry) => entry.publishedGuides === 0);
md.push(noAuthored.length + ' of ' + t.devices + ' devices have no authored catalogue guide. They remain discoverable with generated draft procedures or a documentation-unavailable state.');
md.push('');
md.push('| Device | Brand | Category | Status | Guides | Photos |');
md.push('|---|---|---|---|---:|---:|');
for (const entry of noAuthored.slice(0, 40)) {
  md.push(row([entry.deviceName + ' (' + entry.deviceId + ')', entry.brand, entry.category, DOCUMENTATION_STATUS_LABELS[entry.status], entry.guideCount, entry.photoCount]));
}
md.push('');
if (noAuthored.length > 40) {
  md.push('The first 40 are listed; all ' + noAuthored.length + ' rows are available in the admin coverage table with category, manufacturer, status and model filters.');
  md.push('');
}

md.push('## 8. Devices with guides but no component photography');
md.push('');
const noComponentPhotos = report.rows.filter((entry) => entry.guideCount > 0 && entry.componentPhotoGuides === 0);
md.push('| Device | Brand | Guides | Status |');
md.push('|---|---|---:|---|');
for (const entry of noComponentPhotos.slice(0, 40)) {
  md.push(row([entry.deviceName + ' (' + entry.deviceId + ')', entry.brand, entry.guideCount, DOCUMENTATION_STATUS_LABELS[entry.status]]));
}
md.push('');
if (noComponentPhotos.length > 40) {
  md.push('The first 40 are listed; the full set is filterable in the admin coverage table.');
  md.push('');
}

md.push('## 9. Existing systems inspected');
md.push('');
md.push('- **Catalogue:** ' + t.devices + ' records in \`frontend/src/data/catalogDeviceData.json\`, ' + t.categories + ' categories, ' + t.manufacturers + ' brands, with model numbers, specs, teardown notes, components and inline guides. This remains the single source of device records; no catalogue was duplicated.');
md.push('- **Guide data today:** 34 records carry inline step guides and component rows. The remaining records are resolved through \`buildCatalogRepairProfile\` / \`getMasterRepairProfile\`, which generate model-specific service profiles, guides, fasteners, safety notes and calibration traps.');
md.push('- **Backend schema:** Django models already include \`DeviceCategory\`, \`Manufacturer\`, \`Device\`, \`DeviceVariant\`, \`DeviceAlias\`, \`DeviceImage\`, \`DeviceAsset\`, \`DeviceComponent\`, \`RepairGuide\`, \`RepairStep\`, \`RepairTool\`, \`RepairPart\`, \`SafetyInstruction\`, \`RepairProgress\`, \`AssetSource\`, \`AssetLicense\` and \`AssetVerification\`. There is no step-image annotation table and no documentation-status column yet.');
md.push('- **Guide APIs:** \`/api/repair-guides/\` (summary + detail), \`/api/devices/:id/repair_guides/\`, \`/api/progress/\` and admin endpoints for creating guides and toggling publish. Guides relate to devices by foreign key; components, tools and safety records are separate tables.');
md.push('- **Images:** model-specific files live under \`frontend/public/devices/<deviceId>/\` with a generated manifest. Licence, attribution and verification metadata live in the backend \`DeviceImage\` records; the frontend manifest does not carry those fields, so the documentation engine marks catalogue photos as reference imagery with licence unconfirmed rather than claiming verification.');
md.push('- **External sources:** no iFixit API client or other repair-content integration exists in the repository. No external guide was imported, scraped or auto-published in this change.');
md.push('');
md.push('## 10. Gaps and next actions');
md.push('');
md.push('1. Add a documentation-status field (or review workflow table) and step-image/annotation tables to the backend before enabling editorial promotion from draft to verified.');
md.push('2. Add model-specific step photography and licence records for the ' + noComponentPhotos.length + ' guide devices without component photography; do not fill gaps with cross-model images.');
md.push('3. Add iFixit or licensed-provider integration only with an explicit API agreement, attribution fields and a review queue. Nothing is imported automatically today.');
md.push('4. Add per-step image annotation and prerequisite repairs once step-level assets exist.');
md.push('');

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, md.join('\\n'));
console.log('Wrote ' + outputPath);
console.log(JSON.stringify({
  devices: t.devices,
  categories: t.categories,
  manufacturers: t.manufacturers,
  guides: t.guides,
  published: t.publishedGuides,
  draft: t.draftGuides,
  undocumented: t.undocumentedGuides,
  devicesWithComponentPhotos: t.devicesWithComponentPhotos,
  statuses: report.statusCounts
}, null, 2));
`;

await build({
  stdin: {
    contents: entry,
    resolveDir: frontendRoot,
    sourcefile: 'coverage-report-entry.ts',
    loader: 'ts'
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: bundlePath,
  logLevel: 'silent'
});

try {
  await import(pathToFileURL(bundlePath).href);
} finally {
  fs.rmSync(bundlePath, { force: true });
}
