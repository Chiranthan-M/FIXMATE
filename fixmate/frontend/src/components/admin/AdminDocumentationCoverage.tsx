import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Filter,
  ImageOff,
  Search,
  ShieldAlert,
  Wrench
} from 'lucide-react';
import {
  DOCUMENTATION_STATUS_LABELS,
  documentationStatusClass,
  filterCoverageRows,
  getCatalogueCoverage,
  type CoverageRow,
  type DocumentationStatus
} from '../../data/repairDocumentation';

const STATUS_ORDER: DocumentationStatus[] = [
  'published',
  'verified',
  'under_review',
  'draft',
  'content_discovery',
  'not_documented'
];

const percent = (part: number, total: number) =>
  total > 0 ? `${Math.round((part / total) * 100)}%` : '0%';

const Metric: React.FC<{ label: string; value: React.ReactNode; hint: string; bar?: string }> = ({
  label,
  value,
  hint,
  bar = 'bg-studio-accent/60'
}) => (
  <div className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-studio-muted">{label}</span>
    <p className="mt-2 text-2xl font-extrabold text-studio-text">{value}</p>
    <p className="mt-1 text-[10.5px] leading-snug text-studio-muted">{hint}</p>
    <span className={`mt-3 block h-1 rounded-full ${bar}`} />
  </div>
);

const CoverageTable: React.FC<{ rows: CoverageRow[] }> = ({ rows }) => (
  <div className="overflow-x-auto rounded-2xl border border-studio-border bg-white shadow-xs">
    <table className="w-full min-w-[880px] border-collapse text-left">
      <thead>
        <tr className="border-b border-studio-border bg-studio-surface text-[9px] font-mono uppercase tracking-wider text-studio-muted">
          <th className="px-3 py-2.5 font-bold">Device</th>
          <th className="px-3 py-2.5 font-bold">Manufacturer</th>
          <th className="px-3 py-2.5 font-bold">Category</th>
          <th className="px-3 py-2.5 font-bold">Status</th>
          <th className="px-3 py-2.5 text-right font-bold">Guides</th>
          <th className="px-3 py-2.5 text-right font-bold">Authored</th>
          <th className="px-3 py-2.5 text-right font-bold">Photos</th>
          <th className="px-3 py-2.5 text-right font-bold">Component photos</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.deviceId} className="border-b border-studio-border/60 text-[11px] last:border-0 hover:bg-studio-surface/60">
            <td className="px-3 py-2">
              <span className="font-semibold text-studio-text">{row.deviceName}</span>
              <span className="ml-2 font-mono text-[9px] text-studio-muted">{row.deviceId}</span>
            </td>
            <td className="px-3 py-2 text-studio-muted">{row.brand}</td>
            <td className="px-3 py-2 text-studio-muted">{row.category}</td>
            <td className="px-3 py-2">
              <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-semibold ${documentationStatusClass(row.status)}`}>
                {DOCUMENTATION_STATUS_LABELS[row.status]}
              </span>
            </td>
            <td className="px-3 py-2 text-right font-mono">{row.guideCount}</td>
            <td className="px-3 py-2 text-right font-mono">{row.publishedGuides}</td>
            <td className="px-3 py-2 text-right font-mono">{row.photoCount}</td>
            <td className="px-3 py-2 text-right font-mono">
              {row.componentPhotoGuides > 0 ? row.componentPhotoGuides : <span className="text-studio-muted">0</span>}
            </td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={8} className="px-3 py-8 text-center text-[11px] text-studio-muted">
              No catalogue device matches these filters.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

/**
 * Documentation coverage for the whole catalogue. Every number is calculated
 * from the catalogue and its generated repair profiles, not from a stored
 * dashboard snapshot or a hardcoded device list.
 */
export const AdminDocumentationCoverage: React.FC = () => {
  const report = useMemo(() => getCatalogueCoverage(), []);
  const [category, setCategory] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [status, setStatus] = useState<DocumentationStatus | ''>('');
  const [query, setQuery] = useState('');

  const rows = useMemo(
    () =>
      filterCoverageRows(report.rows, { category, manufacturer, query }).filter(
        (row) => !status || row.status === status
      ),
    [report.rows, category, manufacturer, query, status]
  );
  const visibleRows = rows.slice(0, 80);
  const documentedDevices = report.totals.devices - report.statusCounts.not_documented;
  const totalGuides = report.totals.guides;

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <Metric label="Catalogue devices" value={report.totals.devices} hint={`${report.totals.categories} categories · ${report.totals.manufacturers} manufacturers`} />
        <Metric label="Documented devices" value={documentedDevices} hint={`${percent(documentedDevices, report.totals.devices)} of the catalogue`} bar="bg-emerald-400" />
        <Metric label="Published guides" value={report.totals.publishedGuides} hint="Authored catalogue procedures" bar="bg-sky-400" />
        <Metric label="Draft guides" value={report.totals.draftGuides} hint="Generated from teardown notes, awaiting verification" bar="bg-amber-400" />
        <Metric label="Devices with component photos" value={report.totals.devicesWithComponentPhotos} hint={`${report.totals.guidesWithComponentPhotos} of ${totalGuides} guides`} bar="bg-violet-400" />
        <Metric label="Undocumented devices" value={report.statusCounts.not_documented} hint="Discovery-only records with an unavailable state" bar="bg-rose-400" />
      </section>

      <section className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-studio-text">Guide lifecycle</h3>
            <p className="text-[10.5px] text-studio-muted">Device status is the strongest status among its guides.</p>
          </div>
          <span className="font-mono text-[10px] text-studio-muted">Source: {report.generatedFrom}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {STATUS_ORDER.map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => setStatus(status === entry ? '' : entry)}
              className={`rounded-xl border p-3 text-left transition-colors ${status === entry ? 'ring-2 ring-studio-accent/40' : ''} ${documentationStatusClass(entry)}`}
            >
              <span className="block text-[9px] font-mono font-bold uppercase tracking-wider">{DOCUMENTATION_STATUS_LABELS[entry]}</span>
              <span className="mt-1 block text-xl font-extrabold">{report.statusCounts[entry]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-studio-accent" />
            <h3 className="text-sm font-bold text-studio-text">Repair categories with incomplete documentation</h3>
          </div>
          <p className="mt-1 text-[10.5px] text-studio-muted">
            Categories are derived from the guides that actually exist for each device; a category with no component photography is flagged.
          </p>
          <div className="mt-3 space-y-2">
            {report.repairCategories.map((entry) => {
              const gap = entry.guides - entry.withComponentPhotos;
              return (
                <div key={entry.key} className="flex items-center justify-between gap-3 rounded-lg border border-studio-border bg-studio-surface px-2.5 py-2">
                  <span className="text-[11px] font-semibold text-studio-text">{entry.label}</span>
                  <span className="font-mono text-[9.5px] text-studio-muted">
                    {entry.guides} guides · {entry.published} published · {gap} without component photos
                  </span>
                  {gap > 0 ? <ImageOff className="h-3.5 w-3.5 shrink-0 text-studio-warning" /> : <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-studio-success" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-studio-accent" />
            <h3 className="text-sm font-bold text-studio-text">Category coverage</h3>
          </div>
          <p className="mt-1 text-[10.5px] text-studio-muted">Calculated from every catalogue record in that category.</p>
          <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto pr-1">
            {report.categories.map((entry) => (
              <div key={entry.key} className="rounded-lg border border-studio-border bg-studio-surface px-2.5 py-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold capitalize text-studio-text">{entry.key.replace(/-/g, ' ')}</span>
                  <span className="font-mono text-[9.5px] text-studio-muted">{entry.devices} devices</span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-white">
                  <div className="h-full rounded-full bg-studio-accent" style={{ width: percent(entry.documented, entry.devices) }} />
                </div>
                <div className="mt-1 flex justify-between font-mono text-[9px] text-studio-muted">
                  <span>{entry.documented} documented</span>
                  <span>{entry.withComponentPhotos} with component photos</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-studio-accent" />
            <h3 className="text-sm font-bold text-studio-text">Catalogue coverage</h3>
            <span className="rounded-md border border-studio-border bg-studio-surface px-2 py-0.5 font-mono text-[9px] text-studio-muted">
              {rows.length} of {report.rows.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-studio-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Model or device id"
                aria-label="Filter documentation by model"
                className="h-8 w-48 rounded-lg border border-studio-border bg-studio-surface pl-8 pr-2.5 text-[11px] text-studio-text outline-none focus:border-studio-accent"
              />
            </label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter documentation by category"
              className="h-8 rounded-lg border border-studio-border bg-studio-surface px-2 text-[11px] font-medium text-studio-text"
            >
              <option value="">All categories</option>
              {report.categories.map((entry) => (
                <option key={entry.key} value={entry.key}>{entry.key}</option>
              ))}
            </select>
            <select
              value={manufacturer}
              onChange={(event) => setManufacturer(event.target.value)}
              aria-label="Filter documentation by manufacturer"
              className="h-8 max-w-[11rem] rounded-lg border border-studio-border bg-studio-surface px-2 text-[11px] font-medium text-studio-text"
            >
              <option value="">All manufacturers</option>
              {report.manufacturers.map((entry) => (
                <option key={entry.key} value={entry.key}>{entry.key}</option>
              ))}
            </select>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as DocumentationStatus | '')}
              aria-label="Filter documentation by status"
              className="h-8 rounded-lg border border-studio-border bg-studio-surface px-2 text-[11px] font-medium text-studio-text"
            >
              <option value="">All statuses</option>
              {STATUS_ORDER.map((entry) => (
                <option key={entry} value={entry}>{DOCUMENTATION_STATUS_LABELS[entry]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <CoverageTable rows={visibleRows} />
        </div>
        {rows.length > visibleRows.length && (
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-studio-muted">
            <ShieldAlert className="h-3 w-3" />
            Showing the first {visibleRows.length} devices. Narrow the filters to inspect the rest.
          </p>
        )}
      </section>

      <p className="flex items-start gap-2 rounded-xl border border-studio-border bg-studio-surface p-3 text-[10.5px] leading-relaxed text-studio-muted">
        <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-studio-accent" />
        Photography counts only use model-specific files from each device's own public folder. Cross-model stock images and generated illustrations are excluded, and guides without model-specific photos show an unavailable-reference state instead of borrowed imagery.
      </p>
    </div>
  );
};
