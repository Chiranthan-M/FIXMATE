import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity, AlertTriangle, ArrowLeft, ArrowUpRight, BarChart3, Bell, BookOpen, Boxes, Building2,
  CheckCircle2, ChevronRight, CircleDot, Clock, Cpu, Database, Flag, FolderTree,
  Gauge, LayoutDashboard, Library, Link2, ListOrdered, Loader2, LogOut, Menu,
  MessagesSquare, Package, Pencil, Plus, Radar, RefreshCw, ScanLine, ScrollText, Search, Server,
  Settings, ShieldAlert, ShieldCheck, Smartphone, Sparkles, Trash2, Truck, UserCog,
  Users, Wrench, X, BookOpenCheck,
} from 'lucide-react';
import { apiService, AuthUser } from '../../services/api';
import { BarList, ChartCard, ColumnChart, LineChart } from './AdminCharts';
import { AnimatedNumber, RiseIn, SpotlightCard, WordsReveal } from './AdminUI';
import { CategoryFormModal, DeviceFormModal, GuideFormModal, ManufacturerFormModal } from './AdminForms';
import { AdminBackupPage } from './AdminBackup';
import { AdminDocumentationCoverage } from './AdminDocumentationCoverage';
import {
  ComponentFormModal, DiagnosticFormModal, PartFormModal, ProblemFormModal,
  SafetyFormModal, StepFormModal, ToolFormModal,
} from './AdminPhase2Forms';

type Section =
  | 'overview' | 'analytics' | 'users' | 'roles' | 'admins'
  | 'categories' | 'manufacturers' | 'devices' | 'assets'
  | 'guides' | 'documentation' | 'components' | 'tools' | 'problems' | 'steps' | 'safety'
  | 'parts' | 'purchase-links' | 'suppliers'
  | 'ai-settings' | 'knowledge' | 'conversations' | 'ai-usage'
  | 'notifications' | 'reports' | 'activity' | 'settings' | 'backup';

type Overview = {
  generated_at: string;
  metrics: Record<string, any>;
  charts: Record<string, Array<{ label: string; value: number }>>;
  pending: { guides: number; photos: number };
  ai: { configured: boolean; model: string; interactions_last_7d: number };
  recent_activity: Array<{ id: number; action: string; entity_type: string; entity_id: string; actor: string; timestamp: string }>;
};

const ROLE_OPTIONS = ['Super Admin', 'Admin', 'Content Manager', 'Technical Editor', 'Analyst', 'User'];

const NAV_GROUPS: Array<{ label: string; items: Array<{ id: Section; label: string; icon: LucideIcon }> }> = [
  {
    label: 'Overview',
    items: [
      { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'User Management',
    items: [
      { id: 'users', label: 'Users Management', icon: Users },
      { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
      { id: 'admins', label: 'Admin Accounts', icon: UserCog },
    ],
  },
  {
    label: 'Device Management',
    items: [
      { id: 'categories', label: 'Device Categories', icon: FolderTree },
      { id: 'manufacturers', label: 'Manufacturers / Brands', icon: Building2 },
      { id: 'devices', label: 'Device Models & Variants', icon: Smartphone },
      { id: 'assets', label: '3D Device Assets', icon: Boxes },
    ],
  },
  {
    label: 'Repair Management',
    items: [
      { id: 'guides', label: 'Repair Guides', icon: BookOpen },
      { id: 'documentation', label: 'Documentation Coverage', icon: BookOpenCheck },
      { id: 'components', label: 'Components Management', icon: Cpu },
      { id: 'tools', label: 'Tools Management', icon: Wrench },
      { id: 'problems', label: 'Problems & Diagnostics', icon: Activity },
      { id: 'steps', label: 'Repair Steps', icon: ListOrdered },
      { id: 'safety', label: 'Safety Instructions', icon: ShieldAlert },
    ],
  },
  {
    label: 'Store Management',
    items: [
      { id: 'parts', label: 'Parts & Products', icon: Package },
      { id: 'purchase-links', label: 'Purchase Links', icon: Link2 },
      { id: 'suppliers', label: 'Brands & Suppliers', icon: Truck },
    ],
  },
  {
    label: 'AI Management',
    items: [
      { id: 'ai-settings', label: 'AI Assistant Settings', icon: Sparkles },
      { id: 'knowledge', label: 'Knowledge Base', icon: Library },
      { id: 'conversations', label: 'Chatbot Conversations', icon: MessagesSquare },
      { id: 'ai-usage', label: 'AI Usage & Token Analytics', icon: Gauge },
    ],
  },
  {
    label: 'Platform Management',
    items: [
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'reports', label: 'Reports & Feedback', icon: Flag },
      { id: 'activity', label: 'Activity Logs', icon: ScrollText },
      { id: 'backup', label: 'Backup & Restore', icon: Database },
      { id: 'settings', label: 'System Settings', icon: Settings },
    ],
  },
];

const ALL_SECTIONS: Section[] = NAV_GROUPS.flatMap((group) => group.items.map((item) => item.id));

const ROLE_SECTIONS: Record<string, Section[]> = {
  'Super Admin': ALL_SECTIONS,
  Admin: ALL_SECTIONS.filter((id) => !['admins', 'settings'].includes(id)),
  'Content Manager': [
    'overview', 'analytics', 'categories', 'manufacturers', 'guides', 'documentation', 'components', 'tools',
    'problems', 'steps', 'safety', 'parts', 'purchase-links', 'suppliers', 'knowledge',
  ],
  'Technical Editor': [
    'overview', 'analytics', 'guides', 'documentation', 'components', 'tools', 'problems', 'steps', 'safety', 'knowledge',
  ],
  Analyst: ['overview', 'analytics', 'reports'],
  User: [],
};

const SECTION_META: Record<Section, { title: string; description: string }> = {
  overview: { title: 'Dashboard', description: 'Live platform health, catalogue totals and activity.' },
  analytics: { title: 'Analytics & Reports', description: 'Growth, demand, repair trends and AI usage.' },
  users: { title: 'Users Management', description: 'Search accounts, change roles and manage access.' },
  roles: { title: 'Roles & Permissions', description: 'Role capabilities and access boundaries.' },
  admins: { title: 'Admin Accounts', description: 'Staff accounts with access to the console.' },
  categories: { title: 'Device Categories', description: 'Catalogue groups and category ordering.' },
  manufacturers: { title: 'Manufacturers / Brands', description: 'The brands represented in the catalogue.' },
  devices: { title: 'Device Models & Variants', description: 'Create, update and remove catalogue devices.' },
  assets: { title: '3D Device Assets', description: 'Registered GLB/GLTF and procedural assets.' },
  guides: { title: 'Repair Guides', description: 'Review, publish and author repair procedures.' },
  documentation: { title: 'Documentation Coverage', description: 'Device-by-device guide, photography and verification coverage for the whole catalogue.' },
  components: { title: 'Components Management', description: 'Serviceable parts and internal layers.' },
  tools: { title: 'Tools Management', description: 'Required tools across published guides.' },
  problems: { title: 'Problems & Diagnostics', description: 'Symptom records and probable causes.' },
  steps: { title: 'Repair Steps', description: 'Step instructions, tool hints and warnings.' },
  safety: { title: 'Safety Instructions', description: 'Hazards, severity and required PPE.' },
  parts: { title: 'Parts & Products', description: 'Parts, OEM references and price records.' },
  'purchase-links': { title: 'Purchase Links', description: 'Buying references used by the parts catalogue.' },
  suppliers: { title: 'Brands & Suppliers', description: 'Sourcing partners and reliability tiers.' },
  'ai-settings': { title: 'AI Assistant Settings', description: 'Model configuration and grounding status.' },
  knowledge: { title: 'Knowledge Base', description: 'Technical sources available to the assistant.' },
  conversations: { title: 'Chatbot Conversations', description: 'Recent assistant requests and inferred devices.' },
  'ai-usage': { title: 'AI Usage & Token Analytics', description: 'Request volume and estimated prompt tokens.' },
  notifications: { title: 'Notifications', description: 'Approvals and platform items needing attention.' },
  reports: { title: 'Reports & Feedback', description: 'Community reviews and repair reports.' },
  activity: { title: 'Activity Logs', description: 'Administrator and review actions.' },
  settings: { title: 'System Settings', description: 'Runtime, health and security configuration.' },
  backup: { title: 'Backup & Restore', description: 'Create downloadable snapshots and restore the live database.' },
};

const number = (value: any) => (typeof value === 'number' ? value.toLocaleString() : value ?? '—');

const humanize = (value: string) =>
  (value || '').replace(/_/g, ' ').replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

const StatusChip: React.FC<{ value: any }> = ({ value }) => {
  if (typeof value === 'boolean') {
    return (
      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${value ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-studio-border bg-studio-surface text-studio-muted'}`}>
        {value ? 'Yes' : 'No'}
      </span>
    );
  }
  const text = String(value ?? '—');
  const positive = /^(published|verified|active|operational|completed|resolved|yes|exact|beginner)$/i.test(text);
  const caution = /^(pending|unverified|draft|moderate|suspected|caution|partial)/i.test(text);
  const negative = /^(rejected|suspended|down|critical|danger|inactive|no|unavailable)/i.test(text);
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
      positive ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
        : caution ? 'border-amber-200 bg-amber-50 text-amber-700'
          : negative ? 'border-rose-200 bg-rose-50 text-rose-700'
            : 'border-studio-border bg-studio-surface text-studio-slate'
    }`}>
      {humanize(text)}
    </span>
  );
};

const Cell: React.FC<{ value: any }> = ({ value }) => {
  if (value === null || value === undefined || value === '') return <span className="text-studio-muted">—</span>;
  if (typeof value === 'boolean') return <StatusChip value={value} />;
  if (typeof value === 'number') return <span className="font-mono">{value.toLocaleString()}</span>;
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}T/.test(text)) {
    return <span className="whitespace-nowrap font-mono text-[10.5px]">{new Date(text).toLocaleString()}</span>;
  }
  if (/^(published|verified|active|operational|pending|unverified|draft|completed|resolved|rejected|suspended|down|inactive|beginner|moderate|difficult|master technician)$/i.test(text)) {
    return <StatusChip value={text} />;
  }
  return <span className="line-clamp-2 max-w-[280px]" title={text}>{text}</span>;
};

const MetricCard: React.FC<{
  label: string;
  value: React.ReactNode;
  hint: string;
  icon: LucideIcon;
  tone?: string;
}> = ({ label, value, hint, icon: Icon, tone }) => (
  <SpotlightCard className="admin-metric group relative h-full overflow-hidden p-4">
    <span className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-studio-accent/70 to-transparent opacity-70" />
    <Icon className="pointer-events-none absolute -bottom-3 -right-2 h-20 w-20 text-studio-text opacity-[0.035] transition-transform duration-700 group-hover:rotate-6 group-hover:scale-110" />
    <div className="relative z-10 flex items-center justify-between gap-2">
      <span className="flex items-center gap-1.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-studio-muted">
        <span className="h-1 w-1 rounded-full bg-studio-accent/60" />
        {label}
      </span>
      <span className={`admin-icon-badge flex h-8 w-8 items-center justify-center rounded-xl border ${tone || 'border-studio-accent/20 bg-studio-accent/10 text-studio-accent'}`}>
        <Icon className="h-3.5 w-3.5" />
      </span>
    </div>
    <div className="relative z-10 mt-4 flex items-end justify-between gap-2">
      <span className="admin-metric-value"><AnimatedNumber value={value} /></span>
      <span className="mb-1 font-mono text-[7.5px] uppercase tracking-[0.22em] text-studio-subtle">live</span>
    </div>
    <p className="relative z-10 mt-1.5 text-[10.5px] leading-snug text-studio-muted">{hint}</p>
    <div className="pointer-events-none absolute bottom-0 right-4 flex h-10 items-end gap-1 opacity-[0.065]">
      {[38, 62, 48, 82, 66, 100].map((height, index) => (
        <span key={index} className="w-1.5 rounded-t-sm bg-studio-accent" style={{ height: `${height}%` }} />
      ))}
    </div>
  </SpotlightCard>
);

const EmptyPanel: React.FC<{ text: string }> = ({ text }) => (
  <SpotlightCard className="flex min-h-44 flex-col items-center justify-center gap-3 border-dashed p-6 text-center">
    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-studio-border bg-studio-surface text-studio-muted">
      <CircleDot className="h-5 w-5" />
    </span>
    <p className="max-w-sm text-[11px] leading-relaxed text-studio-muted">{text}</p>
  </SpotlightCard>
);

/* ------------------------------------------------------------------ */
/* Shared table                                                        */
/* ------------------------------------------------------------------ */

interface Column {
  key: string;
  label: string;
  render?: (row: any) => React.ReactNode;
}

const ResourceTable: React.FC<{
  resource: string;
  columns: Column[];
  searchPlaceholder?: string;
  refreshKey?: number;
  actions?: (row: any) => React.ReactNode;
  emptyText?: string;
  toolbar?: React.ReactNode;
  note?: string;
  onRowsLoaded?: (rows: any[]) => void;
}> = ({ resource, columns, searchPlaceholder = 'Search…', refreshKey = 0, actions, emptyText, toolbar, note, onRowsLoaded }) => {
  const [rows, setRows] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const payload = await apiService.getAdminResource(resource, query);
        if (alive) {
          setRows(payload.rows);
          onRowsLoaded?.(payload.rows);
        }
      } catch (err: any) {
        if (alive) setError(err?.message || 'Could not load records.');
      } finally {
        if (alive) setLoading(false);
      }
    }, query ? 260 : 0);
    return () => { alive = false; clearTimeout(timer); };
  }, [resource, query, refreshKey]);

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="admin-search relative min-w-56 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-studio-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            className="admin-search-input w-full rounded-xl py-2 pl-9 pr-3 text-xs text-studio-text outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="admin-count-pill">
            <span className={`h-1.5 w-1.5 rounded-full ${loading ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'}`} />
            {loading ? 'Syncing' : `${rows.length} loaded`}
          </span>
          {toolbar}
        </div>
      </div>

      {note && <p className="admin-inline-note px-3 py-2 text-[10.5px] leading-relaxed">{note}</p>}
      {error && <p className="admin-inline-error px-3 py-2 text-[11px]">{error}</p>}

      <div className="admin-data-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-[11px]">
            <thead className="admin-table-head">
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className="whitespace-nowrap px-3 py-3 font-mono text-[8.5px] uppercase tracking-[0.14em] text-studio-muted">
                    {column.label}
                  </th>
                ))}
                {actions && <th className="px-3 py-3 text-right font-mono text-[8.5px] uppercase tracking-[0.14em] text-studio-muted">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-studio-border/60">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={`skeleton-${index}`}>
                    <td colSpan={columns.length + (actions ? 1 : 0)} className="px-3 py-2.5">
                      <div className="admin-skeleton h-5 w-full" />
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (actions ? 1 : 0)} className="px-3 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-studio-border bg-studio-surface text-studio-subtle">
                        <Search className="h-3.5 w-3.5" />
                      </span>
                      <p className="text-[11px] text-studio-muted">{emptyText || 'No records found.'}</p>
                    </div>
                  </td>
                </tr>
              ) : rows.map((row, index) => (
                <tr key={row.id ?? index} className="admin-table-row group">
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-2.5 align-top text-studio-text">
                      {column.render ? column.render(row) : <Cell value={row[column.key]} />}
                    </td>
                  ))}
                  {actions && <td className="px-3 py-2.5 text-right align-top">{actions(row)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Overview & analytics                                                */
/* ------------------------------------------------------------------ */

const HealthBadge: React.FC<{ status: string; inverted?: boolean }> = ({ status, inverted = false }) => {
  const ok = status === 'operational';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] ${
        inverted
          ? ok
            ? 'border-emerald-300/20 bg-emerald-400/10 text-emerald-300'
            : 'border-amber-300/20 bg-amber-400/10 text-amber-300'
          : ok
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-amber-200 bg-amber-50 text-amber-700'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />
      {humanize(status)}
    </span>
  );
};

const ChartsGrid: React.FC<{ overview: Overview }> = ({ overview }) => (
  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
    <RiseIn delay={0.02} className="min-w-0">
      <ChartCard title="User registration growth" subtitle="Accounts created over the last six months">
        <LineChart data={overview.charts.user_growth || []} />
      </ChartCard>
    </RiseIn>
    <RiseIn delay={0.07} className="min-w-0">
      <ChartCard title="Most searched devices" subtitle="Device searches with a catalogue match" empty={(overview.charts.searched_devices || []).length === 0} emptyText="No searches tracked yet. Device searches will appear here as users browse.">
        <BarList data={overview.charts.searched_devices || []} />
      </ChartCard>
    </RiseIn>
    <RiseIn delay={0.12} className="min-w-0">
      <ChartCard title="Most common repair problems" subtitle="Symptom categories in the diagnostic record">
        <BarList data={overview.charts.repair_problems || []} />
      </ChartCard>
    </RiseIn>
    <RiseIn delay={0.17} className="min-w-0">
      <ChartCard title="Most viewed repair guides" subtitle="Guide detail opens" empty={(overview.charts.viewed_guides || []).length === 0} emptyText="No guide views tracked yet.">
        <BarList data={overview.charts.viewed_guides || []} />
      </ChartCard>
    </RiseIn>
    <RiseIn delay={0.22} className="min-w-0">
      <ChartCard title="AI chatbot usage" subtitle="Requests per day, last seven days">
        <ColumnChart data={overview.charts.ai_usage || []} />
      </ChartCard>
    </RiseIn>
    <RiseIn delay={0.27} className="min-w-0">
      <ChartCard title="Popular component categories" subtitle="Component records by subsystem">
        <BarList data={overview.charts.component_categories || []} />
      </ChartCard>
    </RiseIn>
  </div>
);

const OverviewPage: React.FC<{ overview: Overview | null; loading: boolean; onSection: (section: Section) => void }> = ({ overview, loading, onSection }) => {
  if (!overview) {
    return <EmptyPanel text={loading ? 'Loading live platform data…' : 'Overview data is unavailable.'} />;
  }
  const metrics = overview.metrics;
  const health = metrics.system_health || { status: 'unknown', checks: [] };
  const healthChecks: any[] = health.checks || [];
  const operationalChecks = healthChecks.filter((check) => check.status === 'operational').length;
  const healthPercent = healthChecks.length ? Math.round((operationalChecks / healthChecks.length) * 100) : 100;
  const cards = [
    { label: 'Total users', value: number(metrics.total_users), hint: 'Registered accounts', icon: Users, tone: 'border-blue-200/70 bg-blue-50 text-blue-700' },
    { label: 'Active users', value: number(metrics.active_users), hint: 'Signed-in sessions right now', icon: Activity, tone: 'border-emerald-200/70 bg-emerald-50 text-emerald-700' },
    { label: 'Total devices', value: number(metrics.total_devices), hint: 'Devices available in FixMate', icon: Smartphone, tone: 'border-violet-200/70 bg-violet-50 text-violet-700' },
    { label: 'Repair guides', value: number(metrics.repair_guides), hint: `${metrics.published_guides} published`, icon: BookOpen, tone: 'border-amber-200/70 bg-amber-50 text-amber-700' },
    { label: 'Total components', value: number(metrics.total_components), hint: 'Components in the database', icon: Cpu, tone: 'border-cyan-200/70 bg-cyan-50 text-cyan-700' },
    { label: 'AI interactions', value: number(metrics.ai_interactions), hint: 'Tracked chatbot requests', icon: Sparkles, tone: 'border-rose-200/70 bg-rose-50 text-rose-700' },
    { label: 'Pending submissions', value: number(metrics.pending_submissions), hint: `${overview.pending.guides} guides · ${overview.pending.photos} photos`, icon: Clock, tone: 'border-orange-200/70 bg-orange-50 text-orange-700' },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="admin-hero relative overflow-hidden rounded-[26px] p-5 sm:p-7">
        <div className="admin-hero-grid" aria-hidden />
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" aria-hidden />
        <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-white/[0.07]" aria-hidden />

        <div className="relative z-10 grid items-center gap-7 lg:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <div className="admin-hero-kicker">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300/70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
              </span>
              Live platform pulse
              <span className="mx-1 text-white/20">/</span>
              <span className="text-white/40">Command center</span>
            </div>
            <h2 className="admin-display mt-3 text-[#f8f2e9]">
              <WordsReveal text="Every repair," />
              <span className="admin-display-accent mt-0.5 block">
                <WordsReveal text="in sharp focus." delay={0.16} />
              </span>
            </h2>
            <p className="mt-3 max-w-lg text-[11px] leading-relaxed text-white/55 sm:text-xs">
              One live read on your catalogue, workshop queue and the systems keeping FixMate online.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button onClick={() => onSection('analytics')} className="admin-hero-btn admin-hero-btn-primary fm-variant-primary">
                Open analytics
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onSection('notifications')} className="admin-hero-btn admin-hero-btn-ghost fm-variant-secondary">
                Review queue
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-white/70">{number(metrics.pending_submissions)}</span>
              </button>
            </div>
          </div>

          <div className="admin-health-dial mx-auto lg:mx-0">
            <div className="admin-orbit admin-orbit-a" aria-hidden />
            <div className="admin-orbit admin-orbit-b" aria-hidden />
            <div className="admin-health-ring" style={{ '--health-pct': `${healthPercent}%` } as React.CSSProperties}>
              <div className="admin-health-core">
                <span className="admin-health-number">{healthPercent}<small>%</small></span>
                <span className="admin-health-caption">systems live</span>
              </div>
            </div>
            <span className="admin-dial-label">Health index</span>
          </div>
        </div>
      </section>

      <div className="grid auto-rows-fr grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card, index) => (
          <RiseIn key={card.label} delay={0.04 + index * 0.035} className="h-full">
            <MetricCard {...card} />
          </RiseIn>
        ))}
        <RiseIn delay={0.29} className="h-full">
          <SpotlightCard className="admin-health-card group relative h-full overflow-hidden p-4 text-[#f8f2e9]">
            <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-emerald-400/10 blur-2xl" aria-hidden />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-white/45">
                <span className="h-1 w-1 rounded-full bg-emerald-300" />
                System health
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07] text-emerald-300">
                <Server className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="relative z-10 mt-4 flex items-center gap-3">
              <span className="admin-health-orb">
                <Server className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <HealthBadge status={health.status} inverted />
                <p className="mt-1.5 text-[10px] leading-snug text-white/45">
                  {healthChecks.length ? `${operationalChecks} of ${healthChecks.length} checks passing` : 'API, database, server and AI checks'}
                </p>
              </div>
            </div>
            <div className="relative z-10 mt-3.5 flex gap-1">
              {healthChecks.length > 0 ? healthChecks.map((check) => (
                <span
                  key={check.name}
                  title={`${check.name}: ${check.status}`}
                  className={`h-1.5 flex-1 rounded-full ${check.status === 'operational' ? 'bg-emerald-400/70' : 'bg-amber-400/80'}`}
                />
              )) : (
                <span className="h-1.5 flex-1 rounded-full bg-emerald-400/70" />
              )}
            </div>
          </SpotlightCard>
        </RiseIn>
      </div>

      <ChartsGrid overview={overview} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1fr]">
        <RiseIn delay={0.05} className="min-w-0">
          <section className="admin-panel h-full p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="h-px w-5 bg-studio-accent" />
                  <span className="font-mono text-[8px] font-bold uppercase tracking-[0.22em] text-studio-muted">Audit stream</span>
                </div>
                <h3 className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-studio-text">Recent admin activity</h3>
              </div>
              <button onClick={() => onSection('activity')} className="admin-text-link">
                View all <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
            {overview.recent_activity.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <ScrollText className="h-5 w-5 text-studio-subtle" />
                <p className="text-[11px] text-studio-muted">No admin actions recorded yet.</p>
              </div>
            ) : (
              <ul className="relative mt-2 space-y-0.5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-gradient-to-b before:from-studio-border before:via-studio-border before:to-transparent">
                {overview.recent_activity.map((entry) => (
                  <li key={entry.id} className="group relative flex items-start gap-3 rounded-xl px-1 py-2.5 transition-colors hover:bg-studio-surface/60">
                    <span className="relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition-all group-hover:border-studio-accent/30 group-hover:text-studio-accent">
                      <ScrollText className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold text-studio-text">{humanize(entry.action)} <span className="font-normal text-studio-muted">· {entry.entity_type}</span></p>
                      <p className="truncate text-[10px] text-studio-muted">{entry.entity_id} · {entry.actor}</p>
                    </div>
                    <span className="whitespace-nowrap rounded-md border border-studio-border/70 bg-studio-surface/60 px-1.5 py-0.5 font-mono text-[8.5px] text-studio-muted">
                      {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </RiseIn>

        <RiseIn delay={0.1} className="min-w-0">
          <section className="admin-panel h-full p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="h-px w-5 bg-emerald-500" />
                  <span className="font-mono text-[8px] font-bold uppercase tracking-[0.22em] text-studio-muted">Health matrix</span>
                </div>
                <h3 className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-studio-text">System checks</h3>
              </div>
              <span className="admin-live-dot">Live</span>
            </div>
            {healthChecks.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <Server className="h-5 w-5 text-studio-subtle" />
                <p className="text-[11px] text-studio-muted">No health checks reported.</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {healthChecks.map((check: any) => (
                  <li key={check.name} className="group flex items-center justify-between gap-3 rounded-xl border border-studio-border/70 bg-studio-surface/35 px-3 py-2.5 transition-all hover:border-studio-accent/25 hover:bg-studio-surface/70">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${check.status === 'operational' ? 'bg-emerald-500 shadow-[0_0_0_4px_rgb(16_185_129_/_0.1)]' : 'bg-amber-500 shadow-[0_0_0_4px_rgb(245_158_11_/_0.1)]'}`} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-studio-text">{check.name}</p>
                        <p className="truncate text-[10px] text-studio-muted">{check.detail}</p>
                      </div>
                    </div>
                    <HealthBadge status={check.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </RiseIn>
      </div>
    </div>
  );
};

const AnalyticsPage: React.FC<{ overview: Overview | null; loading: boolean; onSection: (section: Section) => void }> = ({ overview, loading, onSection }) => {
  if (!overview) return <EmptyPanel text={loading ? 'Loading analytics…' : 'Analytics are unavailable.'} />;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="New users (this month)" value={number(overview.charts.user_growth?.[overview.charts.user_growth.length - 1]?.value || 0)} hint="Registrations in the current month" icon={Users} />
        <MetricCard label="AI requests (7 days)" value={number(overview.ai.interactions_last_7d)} hint="Assistant messages with a prompt" icon={Sparkles} />
        <MetricCard label="Published guides" value={number(overview.metrics.published_guides)} hint={`${overview.pending.guides} awaiting publication`} icon={BookOpen} />
        <MetricCard label="Pending approvals" value={number(overview.metrics.pending_submissions)} hint="Guides and photos" icon={Clock} />
      </div>
      <ChartsGrid overview={overview} />
      <section className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Operational reports</h3>
            <p className="mt-0.5 text-[10.5px] text-studio-muted">Feedback and content records from the platform.</p>
          </div>
          <button onClick={() => onSection('reports')} className="inline-flex items-center gap-1 rounded-lg border border-studio-border bg-white px-3 py-1.5 text-[11px] font-semibold text-studio-text hover:bg-studio-surface">
            Open reports <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </section>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Users & roles                                                       */
/* ------------------------------------------------------------------ */

const RoleChip: React.FC<{ role?: string }> = ({ role = 'User' }) => {
  const style =
    role === 'Super Admin' ? 'border-violet-200 bg-violet-50 text-violet-700'
      : role === 'Admin' ? 'border-blue-200 bg-blue-50 text-blue-700'
        : role === 'Content Manager' ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : role === 'Technical Editor' ? 'border-amber-200 bg-amber-50 text-amber-700'
            : role === 'Analyst' ? 'border-cyan-200 bg-cyan-50 text-cyan-700'
              : 'border-studio-border bg-studio-surface text-studio-muted';
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${style}`}>{role}</span>;
};

const UsersPage: React.FC<{ mode: 'users' | 'admins'; currentUser: AuthUser; onChanged: () => void }> = ({ mode, currentUser, onChanged }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await apiService.getAuthUsers();
      setUsers(payload.users);
    } catch (err: any) {
      setError(err?.message || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [mode]);

  const visible = useMemo(() => {
    const scoped = mode === 'admins' ? users.filter((user) => user.is_staff) : users;
    const needle = query.trim().toLowerCase();
    if (!needle) return scoped;
    return scoped.filter((user) => `${user.name} ${user.email} ${user.username} ${user.role || ''}`.toLowerCase().includes(needle));
  }, [users, mode, query]);

  const changeRole = async (user: any, role: string) => {
    if (user.id === currentUser.id && !['Super Admin', 'Admin'].includes(role)) {
      window.alert('You cannot remove your own admin access.');
      return;
    }
    if (role === 'User' && user.is_staff && !window.confirm(`Remove admin access from ${user.name || user.email}?`)) return;
    setBusyId(user.id);
    try {
      await apiService.setUserRole(user.id, role);
      await load();
      onChanged();
    } catch (err: any) {
      window.alert(err?.message || 'Role could not be updated.');
    } finally {
      setBusyId(null);
    }
  };

  const toggleActive = async (user: any) => {
    if (user.id === currentUser.id) {
      window.alert('You cannot deactivate your own account.');
      return;
    }
    if (user.is_active && !window.confirm(`Suspend ${user.name || user.email}? They will be signed out and cannot sign in.`)) return;
    setBusyId(user.id);
    try {
      await apiService.setUserActive(user.id, !user.is_active);
      await load();
      onChanged();
    } catch (err: any) {
      window.alert(err?.message || 'Account could not be updated.');
    } finally {
      setBusyId(null);
    }
  };

  const staffCount = users.filter((user) => user.is_staff).length;
  const suspended = users.filter((user) => !user.is_active).length;
  const columns = ['User', 'Role', 'Access', 'Status', 'Joined', 'Actions'];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="Accounts" value={users.length} hint="Total registered users" icon={Users} />
        <MetricCard label="Staff" value={staffCount} hint="Admin console access" icon={ShieldCheck} />
        <MetricCard label="Suspended" value={suspended} hint="Blocked from signing in" icon={ShieldAlert} />
        <MetricCard label="Roles" value={new Set(users.map((user) => user.role || 'User')).size} hint="Distinct assigned roles" icon={UserCog} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-studio-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or role…"
            className="w-full rounded-lg border border-studio-border bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-studio-accent"
          />
        </div>
        <div className="flex items-center gap-2">
          {busyId !== null && <Loader2 className="h-3.5 w-3.5 animate-spin text-studio-muted" />}
          <button onClick={load} className="inline-flex items-center gap-1.5 rounded-lg border border-studio-border bg-white px-3 py-2 text-[11px] font-semibold text-studio-text hover:bg-studio-surface">
            <RefreshCw className="h-3 w-3" /> Refresh
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-studio-border bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-[11px]">
            <thead className="border-b border-studio-border bg-studio-surface/70">
              <tr>
                {columns.map((label) => (
                  <th key={label} className="whitespace-nowrap px-3 py-2.5 font-mono text-[9px] uppercase tracking-wider text-studio-muted">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-studio-border/70">
              {loading ? (
                <tr><td colSpan={columns.length} className="px-3 py-10 text-center"><Loader2 className="mx-auto h-4 w-4 animate-spin text-studio-muted" /></td></tr>
              ) : visible.length === 0 ? (
                <tr><td colSpan={columns.length} className="px-3 py-10 text-center text-[11px] text-studio-muted">No matching accounts.</td></tr>
              ) : visible.map((user) => {
                const locked = user.id === currentUser.id || (user.is_superuser && currentUser.role !== 'Super Admin');
                return (
                <tr key={user.id} className="hover:bg-studio-surface/50">
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-studio-text">{user.name || user.username}</p>
                    <p className="text-[10px] text-studio-muted">{user.email}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={user.role || 'User'}
                      disabled={busyId === user.id || locked}
                      onChange={(event) => changeRole(user, event.target.value)}
                      className="rounded-lg border border-studio-border bg-white px-2 py-1 text-[10.5px] text-studio-text disabled:opacity-60"
                    >
                      {ROLE_OPTIONS.filter((role) => role !== 'Super Admin' || currentUser.role === 'Super Admin').map((role) => <option key={role} value={role}>{role}</option>)}
                    </select>
                  </td>
                  <td className="px-3 py-2.5"><RoleChip role={user.role || 'User'} /></td>
                  <td className="px-3 py-2.5"><StatusChip value={user.is_active} /></td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[10px] text-studio-muted">{user.date_joined ? new Date(user.date_joined).toLocaleDateString() : '—'}</td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      onClick={() => toggleActive(user)}
                      disabled={busyId === user.id || locked}
                      className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold disabled:opacity-50 ${user.is_active ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}
                    >
                      {user.is_active ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ROLE_DETAILS = [
  { role: 'Super Admin', summary: 'Full platform control', permissions: ['Users, roles and admin accounts', 'Devices, content and store records', 'AI, analytics and system settings'] },
  { role: 'Admin', summary: 'Manage users, devices and content', permissions: ['User and role management', 'Device catalogue and repair content', 'Analytics and reports'] },
  { role: 'Content Manager', summary: 'Manage repair guides and components', permissions: ['Repair guides and steps', 'Components, tools and safety', 'Publish content'] },
  { role: 'Technical Editor', summary: 'Manage diagnostics and documentation', permissions: ['Diagnostics and repair steps', 'Components and safety instructions', 'Review technical accuracy'] },
  { role: 'Analyst', summary: 'View analytics and reports', permissions: ['Dashboard and analytics', 'Reports and feedback', 'Read-only platform activity'] },
];

const RolesPage: React.FC<{ currentUser: AuthUser }> = ({ currentUser }) => (
  <div className="space-y-5">
    <div className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Your access</h3>
          <p className="mt-0.5 text-[11px] text-studio-muted">Roles are backed by server-side groups; staff-only routes reject other accounts.</p>
        </div>
        <RoleChip role={currentUser.role || (currentUser.is_superuser ? 'Super Admin' : currentUser.is_staff ? 'Admin' : 'User')} />
      </div>
    </div>

    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
      {ROLE_DETAILS.map((role) => (
        <section key={role.role} className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <RoleChip role={role.role} />
            <ShieldCheck className="h-4 w-4 text-studio-muted" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-studio-text">{role.summary}</h3>
          <ul className="mt-2 space-y-1.5">
            {role.permissions.map((permission) => (
              <li key={permission} className="flex items-start gap-1.5 text-[10.5px] text-studio-muted">
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                {permission}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>

    <section className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Security controls</h3>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {[
          ['Server-side sessions', 'Session cookies with HTTP-only storage and server expiry.'],
          ['CSRF protection', 'Every mutating admin request requires the CSRF token.'],
          ['Staff-only APIs', 'Admin endpoints reject non-staff accounts with 403.'],
          ['Activity logs', 'Role changes, device edits and review decisions are audited.'],
          ['Deletion confirmation', 'Destructive actions ask for confirmation in the console.'],
          ['Permission-based navigation', 'Role determines the visible administrative scope.'],
        ].map(([title, detail]) => (
          <div key={title} className="flex items-start gap-2 rounded-xl border border-studio-border bg-studio-surface/40 p-3">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-[11px] font-semibold text-studio-text">{title}</p>
              <p className="text-[10px] leading-snug text-studio-muted">{detail}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[10px] text-studio-muted">Automated backup/restore is not configured in this build.</p>
    </section>
  </div>
);

/* ------------------------------------------------------------------ */
/* Device management                                                   */
/* ------------------------------------------------------------------ */

const DevicesPage: React.FC<{ refreshKey: number; onChanged: () => void }> = ({ refreshKey, onChanged }) => {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [localKey, setLocalKey] = useState(0);

  const openCreate = () => { setEditing(null); setShowForm(true); };
  const openEdit = (row: any) => { setEditing(row); setShowForm(true); };

  const remove = async (row: any) => {
    if (!window.confirm(`Delete ${row.brand} ${row.name}? This removes the device and its linked records.`)) return;
    try {
      await apiService.adminDeleteDevice(row.id);
      setLocalKey((value) => value + 1);
      onChanged();
    } catch (err: any) {
      window.alert(err?.message || 'Device could not be deleted.');
    }
  };

  return (
    <>
      <ResourceTable
        resource="devices"
        searchPlaceholder="Search model, brand or number…"
        refreshKey={refreshKey + localKey}
        toolbar={<button onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-bold text-white shadow-xs fm-variant-primary"><Plus className="h-3 w-3" /> Add device</button>}
        columns={[
          { key: 'name', label: 'Model', render: (row) => <div><p className="font-semibold">{row.name}</p><p className="font-mono text-[9.5px] text-studio-muted">{row.id}</p></div> },
          { key: 'brand', label: 'Brand' },
          { key: 'category', label: 'Category' },
          { key: 'year', label: 'Year' },
          { key: 'verification', label: 'Verification' },
          { key: 'asset', label: '3D asset' },
          { key: 'guides', label: 'Guides' },
          { key: 'components', label: 'Parts' },
        ]}
        actions={(row) => (
          <div className="flex justify-end gap-1">
            <button onClick={() => openEdit(row)} title="Edit device" className="rounded-md border border-studio-border p-1.5 text-studio-muted hover:text-studio-text"><Pencil className="h-3 w-3" /></button>
            <button onClick={() => remove(row)} title="Delete device" className="rounded-md border border-rose-200 bg-rose-50 p-1.5 text-rose-600 fm-variant-destructive"><Trash2 className="h-3 w-3" /></button>
          </div>
        )}
      />
      <DeviceFormModal
        open={showForm}
        initial={editing}
        onClose={() => setShowForm(false)}
        onSaved={() => { setLocalKey((value) => value + 1); onChanged(); }}
      />
    </>
  );
};

const ManufacturersPage: React.FC<{ refreshKey: number; canManage: boolean }> = ({ refreshKey, canManage }) => {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [localKey, setLocalKey] = useState(0);
  const openCreate = () => { setEditing(null); setShowForm(true); };
  const openEdit = (row: any) => { setEditing(row); setShowForm(true); };
  return (
    <>
      <ResourceTable
        resource="manufacturers"
        searchPlaceholder="Search manufacturers…"
        refreshKey={refreshKey + localKey}
        toolbar={canManage ? <button onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-bold text-white shadow-xs fm-variant-primary"><Plus className="h-3 w-3" /> Add brand</button> : undefined}
        columns={[
          { key: 'name', label: 'Brand' },
          { key: 'country', label: 'Country' },
          { key: 'devices', label: 'Devices' },
          { key: 'website', label: 'Website', render: (row) => row.website ? <a href={row.website} target="_blank" rel="noreferrer" className="text-studio-accent hover:underline">{row.website}</a> : <span className="text-studio-muted">—</span> },
        ]}
        actions={canManage ? (row) => (
          <button onClick={() => openEdit(row)} title="Edit manufacturer" className="rounded-md border border-studio-border p-1.5 text-studio-muted hover:text-studio-text"><Pencil className="h-3 w-3" /></button>
        ) : undefined}
      />
      {canManage && <ManufacturerFormModal open={showForm} initial={editing} onClose={() => setShowForm(false)} onSaved={() => setLocalKey((value) => value + 1)} />}
    </>
  );
};

const CategoriesPage: React.FC<{ refreshKey: number; canManage: boolean }> = ({ refreshKey, canManage }) => {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [localKey, setLocalKey] = useState(0);
  const openCreate = () => { setEditing(null); setShowForm(true); };
  const openEdit = (row: any) => { setEditing(row); setShowForm(true); };
  return (
    <>
      <ResourceTable
        resource="categories"
        searchPlaceholder="Search categories…"
        refreshKey={refreshKey + localKey}
        toolbar={canManage ? <button onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-bold text-white shadow-xs fm-variant-primary"><Plus className="h-3 w-3" /> Add category</button> : undefined}
        columns={[
          { key: 'name', label: 'Category' },
          { key: 'description', label: 'Description' },
          { key: 'devices', label: 'Devices' },
          { key: 'order', label: 'Order' },
        ]}
        actions={canManage ? (row) => (
          <button onClick={() => openEdit(row)} title="Edit category" className="rounded-md border border-studio-border p-1.5 text-studio-muted hover:text-studio-text"><Pencil className="h-3 w-3" /></button>
        ) : undefined}
      />
      {canManage && <CategoryFormModal open={showForm} initial={editing} onClose={() => setShowForm(false)} onSaved={() => setLocalKey((value) => value + 1)} />}
    </>
  );
};

type AdminFormComponent = React.FC<{
  open: boolean;
  initial: any | null;
  onClose: () => void;
  onSaved: () => void;
}>;

const ManagedResourcePage: React.FC<{
  resource: string;
  columns: Column[];
  form: AdminFormComponent;
  addLabel: string;
  searchPlaceholder: string;
  canWrite: boolean;
  refreshKey: number;
  onChanged?: () => void;
  note?: string;
  emptyText?: string;
  onRowsLoaded?: (rows: any[]) => void;
}> = ({ resource, columns, form: Form, addLabel, searchPlaceholder, canWrite, refreshKey, onChanged, note, emptyText, onRowsLoaded }) => {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [localKey, setLocalKey] = useState(0);
  const openCreate = () => { setEditing(null); setShowForm(true); };
  const openEdit = (row: any) => { setEditing(row); setShowForm(true); };
  return (
    <>
      <ResourceTable
        resource={resource}
        columns={columns}
        searchPlaceholder={searchPlaceholder}
        refreshKey={refreshKey + localKey}
        note={note}
        emptyText={emptyText}
        onRowsLoaded={onRowsLoaded}
        toolbar={canWrite ? (
          <button onClick={openCreate} className="admin-primary-btn fm-variant-primary">
            <Plus className="h-3 w-3" /> {addLabel}
          </button>
        ) : undefined}
        actions={canWrite ? (row) => (
          <button onClick={() => openEdit(row)} title={`Edit ${addLabel.replace(/^Add /, '')}`} className="rounded-md border border-studio-border p-1.5 text-studio-muted hover:text-studio-text">
            <Pencil className="h-3 w-3" />
          </button>
        ) : undefined}
      />
      {canWrite && (
        <Form
          open={showForm}
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => { setLocalKey((value) => value + 1); onChanged?.(); }}
        />
      )}
    </>
  );
};

const ComponentsPage: React.FC<{ refreshKey: number; canWrite: boolean; onChanged: () => void }> = ({ refreshKey, canWrite, onChanged }) => (
  <ManagedResourcePage
    resource="components"
    form={ComponentFormModal}
    addLabel="Add component"
    searchPlaceholder="Search components, devices or OEM numbers…"
    canWrite={canWrite}
    refreshKey={refreshKey}
    onChanged={onChanged}
    emptyText="No components registered yet."
    columns={[
      { key: 'device', label: 'Device' },
      { key: 'name', label: 'Component' },
      { key: 'key', label: 'Key', render: (row) => <span className="font-mono text-[10px]">{row.key}</span> },
      { key: 'subsystem', label: 'Subsystem' },
      { key: 'serviceable', label: 'Serviceable', render: (row) => row.serviceable ? 'Yes' : 'No' },
      { key: 'oem', label: 'OEM #' },
      { key: 'cost', label: 'Cost', render: (row) => row.cost != null ? `$${Number(row.cost).toFixed(2)}` : '—' },
      { key: 'difficulty', label: 'Replacement' },
    ]}
  />
);

const ToolsPage: React.FC<{ refreshKey: number; canWrite: boolean }> = ({ refreshKey, canWrite }) => (
  <ManagedResourcePage
    resource="tools"
    form={ToolFormModal}
    addLabel="Add tool"
    searchPlaceholder="Search repair tools…"
    canWrite={canWrite}
    refreshKey={refreshKey}
    emptyText="No repair tools registered yet."
    columns={[
      { key: 'name', label: 'Tool' },
      { key: 'category', label: 'Category' },
      { key: 'guides', label: 'Guides' },
      { key: 'description', label: 'Description' },
    ]}
  />
);

const ProblemsPage: React.FC<{ refreshKey: number; canWrite: boolean }> = ({ refreshKey, canWrite }) => {
  const [tab, setTab] = useState<'problems' | 'diagnostics'>('problems');
  const [rows, setRows] = useState<any[]>([]);
  const [rowsLoaded, setRowsLoaded] = useState(false);
  const isDiagnostics = tab === 'diagnostics';

  useEffect(() => {
    setRows([]);
    setRowsLoaded(false);
  }, [tab]);

  const handleRowsLoaded = (next: any[]) => {
    setRows(next);
    setRowsLoaded(true);
  };

  const visibleRows = rowsLoaded ? rows.length : '—';
  const causedProblems = rows.reduce((total, row) => total + (Array.isArray(row.causes) ? row.causes.length : 0), 0);
  const criticalProblems = rows.filter((row) => /high|critical/i.test(String(row.severity || ''))).length;
  const uniqueCategories = new Set(rows.map((row) => row.category).filter(Boolean)).size;
  const uniqueSubsystems = new Set(rows.map((row) => row.subsystem).filter(Boolean)).size;
  const technicianTests = rows.filter((row) => row.technician_only).length;
  const deviceSpecificTests = rows.filter((row) => (row.applicable || []).length > 0).length;

  const statTiles = isDiagnostics
    ? [
        { label: 'Protocols', value: visibleRows, hint: 'Diagnostic tests in view', icon: ScanLine },
        { label: 'Subsystems', value: rowsLoaded ? uniqueSubsystems : '—', hint: 'Hardware areas covered', icon: Cpu },
        { label: 'Pro tech only', value: rowsLoaded ? technicianTests : '—', hint: 'Restricted protocols', icon: ShieldAlert },
        { label: 'Device-specific', value: rowsLoaded ? deviceSpecificTests : '—', hint: 'Scoped to a model', icon: Smartphone },
      ]
    : [
        { label: 'Symptoms', value: visibleRows, hint: 'Problem records in view', icon: Activity },
        { label: 'Categories', value: rowsLoaded ? uniqueCategories : '—', hint: 'Distinct fault groups', icon: FolderTree },
        { label: 'Known causes', value: rowsLoaded ? causedProblems : '—', hint: 'Linked causal records', icon: ListOrdered },
        { label: 'High severity', value: rowsLoaded ? criticalProblems : '—', hint: 'Needs priority review', icon: AlertTriangle },
      ];

  return (
    <div className="space-y-4">
      <section className="admin-hero admin-lab-hero relative overflow-hidden rounded-[26px] p-5 sm:p-7">
        <div className="admin-hero-grid" aria-hidden />
        <div className="relative z-10 grid items-center gap-7 lg:grid-cols-[1fr_250px]">
          <div className="min-w-0">
            <div className="admin-hero-kicker">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-300/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-300" />
              </span>
              Diagnostic lab
              <span className="mx-1 text-white/20">/</span>
              <span className="text-white/40">Signal desk</span>
            </div>
            <h2 className="admin-display mt-3 text-[#f8f2e9]">
              <WordsReveal text="Read the signal." />
              <span className="admin-display-accent mt-0.5 block">
                <WordsReveal text="Find the fault." delay={0.16} />
              </span>
            </h2>
            <p className="mt-3 max-w-lg text-[11px] leading-relaxed text-white/55 sm:text-xs">
              Maintain the symptom library and test protocols that turn a vague complaint into a confident repair decision.
            </p>

            <div className="admin-lab-tabs mt-5">
              {([
                ['problems', 'Device problems', Activity],
                ['diagnostics', 'Diagnostic tests', ScanLine],
              ] as const).map(([value, label, Icon]) => (
                <button
                  key={value}
                  onClick={() => setTab(value)}
                  className={`admin-lab-tab ${tab === value ? 'is-active' : ''}`}
                >
                  {tab === value && (
                    <motion.span
                      layoutId="admin-lab-tab-pill"
                      className="admin-lab-tab-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="admin-radar-wrap">
            <div className="admin-radar">
              <div className="admin-radar-grid" aria-hidden />
              <div className="admin-radar-sweep" aria-hidden />
              <span className="admin-radar-blip admin-radar-blip-a" aria-hidden />
              <span className="admin-radar-blip admin-radar-blip-b" aria-hidden />
              <span className="admin-radar-blip admin-radar-blip-c" aria-hidden />
              <div className="admin-radar-center">
                <Radar className="h-5 w-5" />
                <span>Scanning</span>
              </div>
            </div>
            <span className="admin-radar-caption">Live protocol map</span>
          </div>
        </div>

        <div className="relative z-10 mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {statTiles.map((stat) => (
            <div key={stat.label} className="admin-lab-stat">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-white/40">{stat.label}</span>
                <stat.icon className="h-3 w-3 text-white/35" />
              </div>
              <span className="mt-2 block font-mono text-lg font-bold leading-none tracking-tight text-[#f8f2e9]">{stat.value}</span>
              <span className="mt-1 block text-[9.5px] leading-snug text-white/35">{stat.hint}</span>
            </div>
          ))}
        </div>
      </section>

      {tab === 'problems' ? (
        <ManagedResourcePage
          resource="problems"
          form={ProblemFormModal}
          addLabel="Add problem"
          searchPlaceholder="Search device problems…"
          canWrite={canWrite}
          refreshKey={refreshKey}
          emptyText="No device problems recorded yet."
          onRowsLoaded={handleRowsLoaded}
          columns={[
            { key: 'device', label: 'Device' },
            { key: 'title', label: 'Problem' },
            { key: 'category', label: 'Category' },
            { key: 'severity', label: 'Severity' },
            { key: 'causes', label: 'Known causes', render: (row) => (row.causes || []).length || '—' },
          ]}
        />
      ) : (
        <ManagedResourcePage
          resource="diagnostics"
          form={DiagnosticFormModal}
          addLabel="Add test"
          searchPlaceholder="Search diagnostic tests…"
          canWrite={canWrite}
          refreshKey={refreshKey}
          emptyText="No diagnostic tests recorded yet."
          onRowsLoaded={handleRowsLoaded}
          columns={[
            { key: 'name', label: 'Test', render: (row) => <div><p className="font-semibold">{row.name}</p><p className="font-mono text-[9.5px] text-studio-muted">{row.id}</p></div> },
            { key: 'subsystem', label: 'Subsystem' },
            { key: 'applicable', label: 'Applies to', render: (row) => (row.applicable || []).join(', ') || 'All' },
            { key: 'technician_only', label: 'Access', render: (row) => row.technician_only ? 'Technician' : 'Customer' },
          ]}
        />
      )}
    </div>
  );
};

const StepsPage: React.FC<{ refreshKey: number; canWrite: boolean }> = ({ refreshKey, canWrite }) => (
  <ManagedResourcePage
    resource="steps"
    form={StepFormModal}
    addLabel="Add step"
    searchPlaceholder="Search repair steps…"
    canWrite={canWrite}
    refreshKey={refreshKey}
    emptyText="No repair steps recorded yet."
    note="Steps are unique per guide and step number. To reorder, edit the step numbers."
    columns={[
      { key: 'guide', label: 'Guide' },
      { key: 'step', label: 'Step' },
      { key: 'title', label: 'Title' },
      { key: 'tool', label: 'Tool hint' },
      { key: 'warning', label: 'Warning', render: (row) => row.warning ? <span className="text-amber-700">{row.warning}</span> : '—' },
    ]}
  />
);

const SafetyPage: React.FC<{ refreshKey: number; canWrite: boolean }> = ({ refreshKey, canWrite }) => (
  <ManagedResourcePage
    resource="safety"
    form={SafetyFormModal}
    addLabel="Add instruction"
    searchPlaceholder="Search safety instructions…"
    canWrite={canWrite}
    refreshKey={refreshKey}
    emptyText="No safety instructions recorded yet."
    columns={[
      { key: 'title', label: 'Instruction' },
      { key: 'severity', label: 'Severity' },
      { key: 'hazard', label: 'Hazard' },
      { key: 'ppe', label: 'Required PPE', render: (row) => (row.ppe || []).join(', ') || '—' },
    ]}
  />
);

const PartsPage: React.FC<{ refreshKey: number; canWrite: boolean }> = ({ refreshKey, canWrite }) => (
  <ManagedResourcePage
    resource="parts"
    form={PartFormModal}
    addLabel="Add part"
    searchPlaceholder="Search parts or OEM numbers…"
    canWrite={canWrite}
    refreshKey={refreshKey}
    emptyText="No parts records yet."
    columns={[
      { key: 'name', label: 'Part' },
      { key: 'device', label: 'Device' },
      { key: 'component', label: 'Component' },
      { key: 'oem', label: 'OEM #' },
      { key: 'cost', label: 'Price', render: (row) => row.cost != null ? `$${Number(row.cost).toFixed(2)}` : '—' },
      { key: 'oem_part', label: 'OEM part', render: (row) => row.oem_part ? 'Yes' : 'Aftermarket' },
    ]}
  />
);

const GuidesPage: React.FC<{ refreshKey: number; onChanged: () => void; canWrite: boolean }> = ({ refreshKey, onChanged, canWrite }) => {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [localKey, setLocalKey] = useState(0);
  const openCreate = () => { setEditing(null); setShowForm(true); };
  const openEdit = (row: any) => { setEditing(row); setShowForm(true); };

  const toggle = async (row: any) => {
    try {
      await apiService.adminPublishGuide(row.id);
      setLocalKey((value) => value + 1);
      onChanged();
    } catch (err: any) {
      window.alert(err?.message || 'Guide could not be updated.');
    }
  };

  return (
    <>
      <ResourceTable
        resource="guides"
        searchPlaceholder="Search guides or devices…"
        refreshKey={refreshKey + localKey}
        toolbar={canWrite ? <button onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-bold text-white shadow-xs fm-variant-primary"><Plus className="h-3 w-3" /> New guide</button> : undefined}
        columns={[
          { key: 'title', label: 'Guide', render: (row) => <div><p className="font-semibold">{row.title}</p><p className="font-mono text-[9.5px] text-studio-muted">{row.id}</p></div> },
          { key: 'device', label: 'Device' },
          { key: 'difficulty', label: 'Difficulty' },
          { key: 'steps', label: 'Steps' },
          { key: 'minutes', label: 'Minutes' },
          { key: 'published', label: 'Published' },
          { key: 'updated', label: 'Updated' },
        ]}
        actions={canWrite ? (row) => (
          <div className="flex justify-end gap-1">
            <button onClick={() => openEdit(row)} title="Edit guide" className="rounded-md border border-studio-border p-1.5 text-studio-muted hover:text-studio-text"><Pencil className="h-3 w-3" /></button>
            <button onClick={() => toggle(row)} className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold ${row.published ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
              {row.published ? 'Unpublish' : 'Publish'}
            </button>
          </div>
        ) : undefined}
      />
      {canWrite && <GuideFormModal open={showForm} initial={editing} onClose={() => setShowForm(false)} onSaved={() => { setLocalKey((value) => value + 1); onChanged(); }} />}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Custom pages                                                        */
/* ------------------------------------------------------------------ */

const AI_BASE_COLUMNS: Column[] = [
  { key: 'prompt', label: 'Prompt' },
  { key: 'device', label: 'Device' },
  { key: 'tokens', label: 'Est. tokens' },
  { key: 'timestamp', label: 'Time' },
];

const AiSettingsPage: React.FC<{ overview: Overview | null }> = ({ overview }) => {
  if (!overview) return <EmptyPanel text="Loading AI configuration…" />;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="Assistant model" value={<span className="text-base">{overview.ai.model}</span>} hint="Configured Gemini model" icon={Sparkles} />
        <MetricCard label="API key" value={overview.ai.configured ? 'Connected' : 'Missing'} hint="GEMINI_API_KEY on the API server" icon={ShieldCheck} />
        <MetricCard label="Interactions" value={number(overview.metrics.ai_interactions)} hint="Tracked chat requests" icon={MessagesSquare} />
        <MetricCard label="Last 7 days" value={number(overview.ai.interactions_last_7d)} hint="Assistant requests" icon={Gauge} />
      </div>
      <section className="rounded-2xl border border-studio-border bg-white p-4 text-[11px] leading-relaxed text-studio-muted shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Configuration policy</h3>
        <p className="mt-2">The assistant key and model are managed by server environment variables, never stored in the browser. Knowledge grounding comes from device specifications, components and repair guides in this database.</p>
        <p className="mt-2">Model and provider credentials can be rotated on the API host without changing the storefront build.</p>
      </section>
    </div>
  );
};

const KnowledgePage: React.FC<{ overview: Overview | null }> = ({ overview }) => (
  <div className="space-y-5">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard label="Repair guides" value={number(overview?.metrics.repair_guides)} hint="Technical procedures" icon={BookOpen} />
      <MetricCard label="Published" value={number(overview?.metrics.published_guides)} hint="Available to the assistant" icon={CheckCircle2} />
      <MetricCard label="Components" value={number(overview?.metrics.total_components)} hint="Hardware records" icon={Cpu} />
      <MetricCard label="Pending" value={number(overview?.pending.guides)} hint="Guides awaiting publication" icon={Clock} />
    </div>
    <ResourceTable resource="guides" searchPlaceholder="Search knowledge sources…" columns={[
      { key: 'title', label: 'Source' },
      { key: 'device', label: 'Device' },
      { key: 'author', label: 'Owner' },
      { key: 'published', label: 'Approved' },
      { key: 'updated', label: 'Updated' },
    ]} />
    <ResourceTable resource="safety" searchPlaceholder="Search safety sources…" columns={[
      { key: 'title', label: 'Safety source' },
      { key: 'severity', label: 'Severity' },
      { key: 'ppe', label: 'Required PPE' },
    ]} />
  </div>
);

const ConversationsPage: React.FC<{ refreshKey: number }> = ({ refreshKey }) => (
  <ResourceTable
    resource="ai_conversations"
    refreshKey={refreshKey}
    searchPlaceholder="Search prompts or devices…"
    note="Prompts are stored as short labels only; full conversations are not persisted."
    emptyText="No chatbot conversations have been tracked yet."
    columns={AI_BASE_COLUMNS}
  />
);

const AiUsagePage: React.FC<{ overview: Overview | null; refreshKey: number }> = ({ overview, refreshKey }) => {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="Total AI requests" value={number(overview?.metrics.ai_interactions)} hint="All tracked interactions" icon={Sparkles} />
        <MetricCard label="Last 7 days" value={number(overview?.ai.interactions_last_7d)} hint="Recent assistant activity" icon={Activity} />
        <MetricCard label="Estimated prompt tokens" value="Tracked per request" hint="4 characters ≈ 1 token" icon={Gauge} />
        <MetricCard label="Configured" value={overview?.ai.configured ? 'Yes' : 'No'} hint="Server-side Gemini key" icon={ShieldCheck} />
      </div>
      {overview && (
        <ChartCard title="AI chatbot usage" subtitle="Requests per day, last seven days">
          <ColumnChart data={overview.charts.ai_usage || []} />
        </ChartCard>
      )}
      <ResourceTable resource="ai_conversations" refreshKey={refreshKey} columns={AI_BASE_COLUMNS} emptyText="No AI usage recorded yet." />
    </div>
  );
};

const NotificationsPage: React.FC<{ overview: Overview | null; onSection: (section: Section) => void }> = ({ overview, onSection }) => {
  if (!overview) return <EmptyPanel text="Loading notifications…" />;
  const items = [
    {
      title: `${overview.pending.guides} repair guides need publication review`,
      detail: 'Drafts are hidden from the Repair Hub until published.',
      action: 'Review guides' as Section,
      icon: BookOpen,
    },
    {
      title: `${overview.pending.photos} photos are awaiting provenance review`,
      detail: 'Unverified photography cannot be presented as verified hardware imagery.',
      action: 'activity' as Section,
      icon: Flag,
    },
  ];
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <section key={item.title} className="flex items-start gap-3 rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-studio-warning/10 text-studio-warning"><item.icon className="h-4 w-4" /></span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[12px] font-bold text-studio-text">{item.title}</h3>
            <p className="mt-0.5 text-[10.5px] text-studio-muted">{item.detail}</p>
          </div>
          <button onClick={() => onSection(item.action)} className="shrink-0 rounded-lg border border-studio-border px-2.5 py-1 text-[10px] font-semibold text-studio-text hover:bg-studio-surface">Open</button>
        </section>
      ))}
      <section className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Recent activity</h3>
          <button onClick={() => onSection('activity')} className="text-[10.5px] font-semibold text-studio-accent hover:underline">View all</button>
        </div>
        {overview.recent_activity.length === 0 ? <p className="py-6 text-center text-[11px] text-studio-muted">No admin activity recorded yet.</p> : (
          <ul className="mt-2 divide-y divide-studio-border/70">
            {overview.recent_activity.slice(0, 5).map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-2 text-[11px]">
                <span className="truncate"><span className="font-semibold">{humanize(entry.action)}</span> <span className="text-studio-muted">· {entry.entity_type}</span></span>
                <span className="whitespace-nowrap font-mono text-[9px] text-studio-muted">{new Date(entry.timestamp).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

const ReportsPage: React.FC<{ refreshKey: number }> = ({ refreshKey }) => {
  const [tab, setTab] = useState<'reviews' | 'posts'>('reviews');
  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-lg border border-studio-border bg-white p-1">
        {(['reviews', 'posts'] as const).map((id) => (
          <button key={id} onClick={() => setTab(id)} className={`rounded-md px-3 py-1.5 text-[11px] font-semibold ${tab === id ? 'bg-studio-accent text-white' : 'text-studio-muted hover:text-studio-text'}`}>
            {id === 'reviews' ? 'Community reviews' : 'Feedback & reports'}
          </button>
        ))}
      </div>
      {tab === 'reviews' ? (
        <ResourceTable
          resource="reviews"
          refreshKey={refreshKey}
          searchPlaceholder="Search reviews…"
          emptyText="No community reviews yet."
          columns={[
            { key: 'title', label: 'Review' },
            { key: 'device', label: 'Device' },
            { key: 'rating', label: 'Rating' },
            { key: 'author', label: 'Author' },
            { key: 'created', label: 'Created' },
          ]}
        />
      ) : (
        <ResourceTable
          resource="posts"
          refreshKey={refreshKey}
          searchPlaceholder="Search reports…"
          emptyText="No community reports yet."
          columns={[
            { key: 'title', label: 'Report' },
            { key: 'device', label: 'Device' },
            { key: 'author', label: 'Author' },
            { key: 'upvotes', label: 'Upvotes' },
            { key: 'resolved', label: 'Resolved' },
            { key: 'created', label: 'Created' },
          ]}
        />
      )}
    </div>
  );
};

const SettingsPage: React.FC<{ overview: Overview | null }> = ({ overview }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard label="API" value="Online" hint="Django REST application" icon={Server} />
      <MetricCard label="Database" value="SQLite" hint="Live catalogue and platform data" icon={Database} />
      <MetricCard label="Sessions" value="Server-side" hint="HTTP-only session cookies" icon={ShieldCheck} />
      <MetricCard label="AI service" value={overview?.ai.configured ? 'Connected' : 'Not configured'} hint="Gemini assistant" icon={Sparkles} />
    </div>
    <section className="rounded-2xl border border-studio-border bg-white p-4 shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Health checks</h3>
      <div className="mt-3 space-y-2">
        {(overview?.metrics.system_health?.checks || []).map((check: any) => (
          <div key={check.name} className="flex items-center justify-between gap-3 rounded-xl border border-studio-border px-3 py-2">
            <div>
              <p className="text-[11px] font-semibold text-studio-text">{check.name}</p>
              <p className="text-[10px] text-studio-muted">{check.detail}</p>
            </div>
            <HealthBadge status={check.status} />
          </div>
        ))}
      </div>
    </section>
    <section className="rounded-2xl border border-studio-border bg-white p-4 text-[11px] leading-relaxed text-studio-muted shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-studio-text">Platform configuration</h3>
      <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {[
          ['Admin endpoint', 'Staff-only Django REST APIs'],
          ['Authentication', 'Session authentication with CSRF'],
          ['Content source', 'Single SQLite catalogue shared with the storefront'],
          ['Last metric refresh', overview ? new Date(overview.generated_at).toLocaleString() : '—'],
        ].map(([term, detail]) => (
          <div key={term} className="rounded-xl border border-studio-border bg-studio-surface/40 px-3 py-2">
            <dt className="text-[9.5px] font-mono uppercase tracking-wider text-studio-muted">{term}</dt>
            <dd className="mt-0.5 text-[11px] text-studio-text">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3">Database snapshots and restores are managed from Backup &amp; Restore. Download a fresh snapshot before migrations or catalogue imports.</p>
    </section>
  </div>
);

/* ------------------------------------------------------------------ */
/* Console shell                                                       */
/* ------------------------------------------------------------------ */

export const AdminConsole: React.FC<{
  user: AuthUser;
  onExit: () => void;
  onSignedOut: () => void;
}> = ({ user, onExit, onSignedOut }) => {
  const [section, setSection] = useState<Section>('overview');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const allowedSections = ROLE_SECTIONS[user.role || 'User'] || [];
  const canWritePhase2 = ['Super Admin', 'Admin', 'Content Manager', 'Technical Editor'].includes(user.role || '');
  const visibleNavGroups = useMemo(
    () => NAV_GROUPS
      .map((group) => ({ ...group, items: group.items.filter((item) => allowedSections.includes(item.id)) }))
      .filter((group) => group.items.length > 0),
    [allowedSections],
  );

  const loadOverview = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const payload = await apiService.getAdminOverview();
      setOverview(payload);
      setLastUpdated(new Date());
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Live admin data is unavailable.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOverview();
    const timer = window.setInterval(() => loadOverview(), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
    setSidebarOpen(false);
  }, [section]);

  useEffect(() => {
    if (!allowedSections.includes(section)) setSection('overview');
  }, [allowedSections, section]);

  const navigate = (next: Section) => setSection(next);
  const refreshAll = () => { setRefreshKey((value) => value + 1); loadOverview(true); };
  const meta = SECTION_META[section];

  const resource = (name: string, columns: Column[], note?: string, emptyText?: string) => (
    <ResourceTable resource={name} columns={columns} note={note} refreshKey={refreshKey} emptyText={emptyText} />
  );

  const content = (() => {
    switch (section) {
      case 'overview':
        return <OverviewPage overview={overview} loading={loading} onSection={navigate} />;
      case 'analytics':
        return <AnalyticsPage overview={overview} loading={loading} onSection={navigate} />;
      case 'users':
        return <UsersPage mode="users" currentUser={user} onChanged={refreshAll} />;
      case 'admins':
        return <UsersPage mode="admins" currentUser={user} onChanged={refreshAll} />;
      case 'roles':
        return <RolesPage currentUser={user} />;
      case 'categories':
        return <CategoriesPage refreshKey={refreshKey} canManage={['Super Admin', 'Admin'].includes(user.role || '')} />;
      case 'manufacturers':
        return <ManufacturersPage refreshKey={refreshKey} canManage={['Super Admin', 'Admin'].includes(user.role || '')} />;
      case 'devices':
        return <DevicesPage refreshKey={refreshKey} onChanged={refreshAll} />;
      case 'assets':
        return resource('assets', [
          { key: 'device', label: 'Device' },
          { key: 'type', label: 'Asset type' },
          { key: 'format', label: 'Format' },
          { key: 'accuracy', label: 'Accuracy' },
          { key: 'verified', label: 'Verified' },
        ], undefined, 'No 3D assets registered yet.');
      case 'guides':
        return <GuidesPage refreshKey={refreshKey} onChanged={refreshAll} canWrite={['Super Admin', 'Admin', 'Content Manager'].includes(user.role || '')} />;
      case 'documentation':
        return <AdminDocumentationCoverage />;
      case 'components':
        return <ComponentsPage refreshKey={refreshKey} canWrite={canWritePhase2} onChanged={refreshAll} />;
      case 'tools':
        return <ToolsPage refreshKey={refreshKey} canWrite={canWritePhase2} />;
      case 'problems':
        return <ProblemsPage refreshKey={refreshKey} canWrite={canWritePhase2} />;
      case 'steps':
        return <StepsPage refreshKey={refreshKey} canWrite={canWritePhase2} />;
      case 'safety':
        return <SafetyPage refreshKey={refreshKey} canWrite={canWritePhase2} />;
      case 'parts':
        return <PartsPage refreshKey={refreshKey} canWrite={canWritePhase2} />;
      case 'purchase-links':
        return resource('parts', [
          { key: 'name', label: 'Part' },
          { key: 'device', label: 'Device' },
          { key: 'oem', label: 'OEM reference' },
          { key: 'cost', label: 'Price', render: (row) => row.cost != null ? `$${Number(row.cost).toFixed(2)}` : '—' },
        ], 'Purchase URLs are not stored in the current parts schema; OEM references and price records are shown instead of inventing links.', 'No purchase records yet.');
      case 'suppliers':
        return resource('suppliers', [
          { key: 'name', label: 'Supplier' },
          { key: 'organization', label: 'Organization' },
          { key: 'tier', label: 'Reliability tier' },
          { key: 'active', label: 'Active' },
          { key: 'website', label: 'Website', render: (row) => row.website ? <a href={row.website} target="_blank" rel="noreferrer" className="text-studio-accent hover:underline">Open</a> : '—' },
        ]);
      case 'ai-settings':
        return <AiSettingsPage overview={overview} />;
      case 'knowledge':
        return <KnowledgePage overview={overview} />;
      case 'conversations':
        return <ConversationsPage refreshKey={refreshKey} />;
      case 'ai-usage':
        return <AiUsagePage overview={overview} refreshKey={refreshKey} />;
      case 'notifications':
        return <NotificationsPage overview={overview} onSection={navigate} />;
      case 'reports':
        return <ReportsPage refreshKey={refreshKey} />;
      case 'activity':
        return resource('activity', [
          { key: 'timestamp', label: 'When' },
          { key: 'action', label: 'Action', render: (row) => humanize(row.action) },
          { key: 'entity', label: 'Entity' },
          { key: 'entity_id', label: 'Record' },
          { key: 'actor', label: 'Actor' },
        ], undefined, 'No administrator actions recorded yet.');
      case 'backup':
        return <AdminBackupPage onRestored={onSignedOut} />;
      case 'settings':
        return <SettingsPage overview={overview} />;
      default:
        return null;
    }
  })();

  return (
    <div className="admin-shell flex h-full w-full overflow-hidden font-ui text-studio-text">
      {sidebarOpen && (
        <button className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />
      )}

      <aside className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-white/[0.06] transition-transform duration-300 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="relative overflow-hidden border-b border-white/[0.07] px-4 py-5">
          <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-studio-accent/25 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="admin-logo-mark relative flex h-9 w-9 items-center justify-center rounded-xl text-[11px] font-black text-white">
                FX
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-[#241a14] bg-emerald-300" />
              </span>
              <div>
                <p className="font-mono text-[8.5px] uppercase tracking-[0.24em] text-white/40">FixMate</p>
                <p className="mt-0.5 text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#f8f2e9]">Admin Console</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-1.5 text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden" aria-label="Close sidebar"><X className="h-4 w-4" /></button>
          </div>
        </div>

        <nav className="admin-nav-scroll flex-1 overflow-y-auto px-3 py-5">
          {visibleNavGroups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="mb-2 flex items-center gap-2 px-2 font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-white/30">
                {group.label}
                <span className="h-px flex-1 bg-white/[0.06]" />
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      className={`admin-nav-item relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11px] font-semibold ${active ? 'is-active' : ''}`}
                    >
                      {active && (
                        <motion.span
                          layoutId="admin-nav-active"
                          className="admin-nav-active absolute inset-0 rounded-xl"
                          transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative z-10 flex w-full items-center gap-2.5">
                        <item.icon className={`h-3.5 w-3.5 shrink-0 transition-colors ${active ? 'text-studio-accent' : 'text-white/35'}`} />
                        <span className="truncate">{item.label}</span>
                        <ChevronRight className={`ml-auto h-3 w-3 transition-all ${active ? 'translate-x-0 text-studio-accent opacity-100' : '-translate-x-1 opacity-0'}`} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.07] p-3">
          <div className="admin-user-card rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-studio-accent to-studio-accent-hover text-[10px] font-black text-white shadow-[0_6px_18px_-8px_rgb(var(--studio-accent))]">
                {(user.name || user.email || 'A').slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold text-[#f8f2e9]">{user.name}</p>
                <p className="truncate text-[9px] uppercase tracking-[0.12em] text-white/35">{user.role || 'Administrator'}</p>
              </div>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgb(110_231_183)]" />
            </div>
            <div className="mt-3 flex gap-1.5">
              <button onClick={onExit} className="admin-sidebar-btn flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-semibold">
                <ArrowLeft className="h-3 w-3" /> App
              </button>
              <button onClick={onSignedOut} className="admin-sidebar-btn admin-sidebar-btn-danger flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-semibold">
                <LogOut className="h-3 w-3" /> Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="admin-header relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="admin-icon-btn rounded-lg p-2 lg:hidden" aria-label="Open navigation"><Menu className="h-4 w-4" /></button>
            <div className="min-w-0">
              <div className="admin-breadcrumb">
                <span>FixMate</span>
                <ChevronRight className="h-2.5 w-2.5" />
                <span>Control room</span>
              </div>
              <div className="mt-1 flex min-w-0 items-center">
                <motion.h1
                  key={section}
                  className="admin-page-title truncate"
                  initial={reduceMotion ? false : { opacity: 0, y: 6, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <WordsReveal text={meta.title} stagger={0.03} />
                </motion.h1>
              </div>
              <p className="mt-0.5 max-w-xl truncate text-[10.5px] text-studio-muted">{meta.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="admin-live-badge hidden sm:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Live
            </span>
            <span className="hidden font-mono text-[8.5px] uppercase tracking-[0.12em] text-studio-muted md:inline">
              {lastUpdated ? `Sync ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : 'Connecting…'}
            </span>
            <button onClick={refreshAll} className="admin-action">
              <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-error-bar flex items-center gap-2 px-4 py-2 text-[10.5px] sm:px-6">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {error}
          </div>
        )}

        <main ref={mainRef} className="admin-main relative flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6">
          <div className="admin-orb admin-orb-a" aria-hidden />
          <div className="admin-orb admin-orb-b" aria-hidden />
          <div className="relative z-10 mx-auto max-w-[1500px]">
            <motion.div
              key={section}
              initial={reduceMotion ? false : { opacity: 0, y: 10, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              {content}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};
