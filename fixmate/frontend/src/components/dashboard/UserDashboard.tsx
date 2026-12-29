import React, { useState, useEffect, useMemo } from 'react';
import '../../dashboard.css';
import {
  Wrench,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Search,
  Box,
  ChevronRight,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Activity,
  Settings,
  ArrowUpRight,
  ArrowRight,
  Bell,
  CalendarDays,
  LayoutGrid,
  Bookmark,
  ScanLine,
  TrendingUp,
  ChevronDown,
  Cpu,
  Layers,
  Zap
} from 'lucide-react';
import { ActiveAppView } from './DashboardHeader';
import { apiService, AuthUser, RepairCaseData } from '../../services/api';
import { DevicePhotoAvailability } from '../catalog/DevicePhotoAvailability';
import { avatarInitials, displayEmail, displayName } from '../../utils/userIdentity';
import { readAccountStorage, writeAccountStorage } from '../../utils/guestSession';
import { ActivityChart, ActivityHeatmap, CountUp, FleetDonut, QualityGauge } from './DashboardAnalytics';
import { ShopHandoverPanel } from '../repair/ShopHandoverPanel';

interface Props {
  onNavigate: (view: ActiveAppView, deviceId?: string, guideId?: string) => void;
  onOpenAIDiagnosis: (deviceId?: string) => void;
  user?: AuthUser | null;
  isGuest?: boolean;
}

export type DashboardTab = 'overview' | 'my-devices' | 'repair-sessions' | 'diagnoses' | 'saved-guides' | 'settings';

const DASH_TABS: Array<{ id: DashboardTab; label: string; Icon: typeof LayoutGrid }> = [
  { id: 'overview', label: 'Overview', Icon: LayoutGrid },
  { id: 'my-devices', label: 'Devices', Icon: Smartphone },
  { id: 'repair-sessions', label: 'Repairs', Icon: Wrench },
  { id: 'diagnoses', label: 'Diagnostics', Icon: Activity },
  { id: 'saved-guides', label: 'Saved', Icon: Bookmark },
  { id: 'settings', label: 'Settings', Icon: Settings }
];

const statusLabel = (status: string) => {
  if (status === 'HEALTHY') return 'Healthy';
  if (status.includes('BATTERY') || status.includes('SERVICE')) return 'Service due';
  if (status.includes('UPGRADE')) return 'Upgrade ready';
  return status.replaceAll('_', ' ').toLowerCase();
};

const statusTone = (status: string) => {
  if (status === 'HEALTHY') return 'is-good';
  if (status.includes('BATTERY') || status.includes('SERVICE')) return 'is-warn';
  return 'is-info';
};

const caseTone = (status: string) => (status === 'COMPLETED' ? 'is-good' : 'is-warn');

export const UserDashboard: React.FC<Props> = ({
  onNavigate,
  onOpenAIDiagnosis,
  user,
  isGuest = false
}) => {
  const accountName = isGuest ? 'Guest' : displayName(user);
  const accountEmail = isGuest ? 'Guest session — not saved' : displayEmail(user);
  const accountInitials = isGuest ? 'G' : avatarInitials(user);

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [repairCases, setRepairCases] = useState<RepairCaseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [insightIndex, setInsightIndex] = useState(0);

  // My Saved Devices Fleet
  const [myDevices, setMyDevices] = useState<Array<{ id: string; name: string; brand: string; serial: string; status: string; lastServiced: string }>>(() => {
    if (typeof window !== 'undefined') {
      const saved = readAccountStorage('fixmate_my_devices');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [
      { id: 'samsung-galaxy-m31s', name: 'Samsung Galaxy M31s (SM-M317F)', brand: 'Samsung', serial: 'R58N603K9LA', status: 'HEALTHY', lastServiced: '2026-10-15' },
      { id: 'apple-iphone-16-pro', name: 'iPhone 16 Pro (A3297)', brand: 'Apple', serial: 'F2LM8900Q1', status: 'BATTERY_SERVICE_RECOMMENDED', lastServiced: '2026-11-02' },
      { id: 'framework-laptop-16', name: 'Framework Laptop 16', brand: 'Framework', serial: 'FRWK-16-9902', status: 'MODULAR_UPGRADE_READY', lastServiced: '2026-09-20' }
    ];
  });

  // Load repair cases from the backend, with a seeded workbench fallback.
  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const casesRes = await apiService.getRepairCases().catch(() => []);
        if (casesRes && casesRes.length > 0) {
          setRepairCases(casesRes);
        } else {
          setRepairCases([
            {
              case_number: 'FM-CASE-2026-001',
              device: 'samsung-galaxy-m31s',
              device_name: 'Samsung Galaxy M31s (SM-M317F)',
              manufacturer_name: 'Samsung',
              variant_code: 'Global Dual-SIM',
              customer_issue: 'Rapid battery drain under camera load; device shuts down below 20% SoC.',
              target_component_key: 'm31s-battery',
              technician_name: 'Lead Hardware Engineer',
              status: 'IN_REPAIR',
              final_qa_passed: false,
              replaced_parts: [
                { component_key: 'm31s-battery', oem_number: 'EB-BM317ABY', serial: 'SAM-6000-BMS-2026' }
              ],
              created_at: '2026-11-10T14:30:00Z',
              technician_notes: 'Replaced 6000mAh battery cell. Performed 75C thermal soak. Pending pre-seal test suite.'
            },
            {
              case_number: 'FM-CASE-2026-002',
              device: 'apple-iphone-16-pro',
              device_name: 'Apple iPhone 16 Pro',
              manufacturer_name: 'Apple',
              variant_code: 'US eSIM (A3083)',
              customer_issue: 'Hairline front display fracture across optical true-depth sensor notch.',
              target_component_key: 'iphone-16-pro-display',
              technician_name: 'Certified Senior Technician',
              status: 'COMPLETED',
              final_qa_passed: true,
              replaced_parts: [
                { component_key: 'iphone-16-pro-display', oem_number: 'APL-OLED-6.3-A3297', serial: 'APL-DISP-8921-OK' }
              ],
              created_at: '2026-11-08T09:15:00Z',
              technician_notes: 'System configuration paired successfully. All touch digitizer grid boxes passed.'
            }
          ]);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  const activeRepairs = repairCases.filter((entry) => entry.status !== 'COMPLETED').length;
  const completedRepairs = repairCases.filter((entry) => entry.status === 'COMPLETED').length;
  const qaPassed = repairCases.filter((entry) => entry.status === 'COMPLETED' && entry.final_qa_passed).length;
  const successRate = completedRepairs > 0 ? Math.round((qaPassed / completedRepairs) * 100) : 95;

  const healthyDevices = myDevices.filter((device) => device.status === 'HEALTHY').length;
  const serviceDue = myDevices.filter((device) => device.status.includes('BATTERY') || device.status.includes('SERVICE')).length;
  const upgradeReady = myDevices.filter((device) => device.status.includes('UPGRADE')).length;
  const otherDevices = Math.max(0, myDevices.length - healthyDevices - serviceDue - upgradeReady);
  const fleetHealth = myDevices.length ? Math.round((healthyDevices / myDevices.length) * 100) : 0;
  const activeCase = repairCases.find((entry) => entry.status !== 'COMPLETED') ?? repairCases[0];

  const query = searchQuery.trim().toLowerCase();
  const visibleDevices = useMemo(
    () =>
      myDevices
        .map((device, index) => ({ device, index }))
        .filter(({ device }) =>
          !query ||
          device.name.toLowerCase().includes(query) ||
          device.brand.toLowerCase().includes(query) ||
          device.serial.toLowerCase().includes(query)
        ),
    [myDevices, query]
  );

  const today = new Date();
  const rangeStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29);
  const formatShortDate = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const dateRange = `${formatShortDate(rangeStart)} – ${formatShortDate(today)}`;

  const statusSummary = [
    { label: 'Healthy', value: healthyDevices, color: 'var(--fm-green-bright)' },
    { label: 'Service due', value: serviceDue, color: 'var(--fm-amber-bright)' },
    { label: 'Upgrade ready', value: upgradeReady, color: 'var(--fm-accent)' },
    ...(otherDevices > 0 ? [{ label: 'In review', value: otherDevices, color: 'var(--fm-muted)' }] : [])
  ];

  const insights = [
    {
      prefix: 'Battery capacity on your Galaxy M31s is down',
      value: '32%',
      suffix: 'since the last service. A fresh cell restores all-day runtime.',
      cta: 'Open diagnosis',
      action: () => onOpenAIDiagnosis('samsung-galaxy-m31s')
    },
    {
      prefix: 'Your last teardown is',
      value: '2h',
      suffix: 'old. Jump back into the 3D Studio and pick up at the exact fastener.',
      cta: 'Resume session',
      action: () => onNavigate('3d-studio', 'samsung-galaxy-m31s')
    },
    {
      prefix: 'There are',
      value: '4',
      suffix: 'new OEM procedures matched to devices in your fleet this week.',
      cta: 'Browse guides',
      action: () => onNavigate('repair-hub', 'samsung-galaxy-m31s')
    }
  ];
  const insight = insights[insightIndex];

  const kpis = [
    {
      label: 'Saved devices',
      Icon: Smartphone,
      value: myDevices.length,
      suffix: '',
      delta: 'Fleet synced',
      tone: 'is-up',
      tab: 'my-devices' as DashboardTab
    },
    {
      label: 'Active repairs',
      Icon: Wrench,
      value: activeRepairs,
      suffix: '',
      delta: activeRepairs ? `${activeRepairs} live` : 'All clear',
      tone: activeRepairs ? 'is-warn' : 'is-up',
      tab: 'repair-sessions' as DashboardTab
    },
    {
      label: 'Success rate',
      Icon: ShieldCheck,
      value: successRate,
      suffix: '%',
      delta: 'QA verified',
      tone: 'is-up',
      tab: 'repair-sessions' as DashboardTab
    }
  ];

  // New Device Registration Modal State
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [newDeviceModel, setNewDeviceModel] = useState('samsung-galaxy-m31s');
  const [newDeviceSerial, setNewDeviceSerial] = useState('');

  const handleAddDevice = () => {
    const modelNames: Record<string, string> = {
      'samsung-galaxy-m31s': 'Samsung Galaxy M31s (SM-M317F)',
      'apple-iphone-16-pro': 'iPhone 16 Pro (A3297)',
      'framework-laptop-16': 'Framework Laptop 16',
      'sony-playstation-5-slim': 'PlayStation 5 Slim',
      'valve-steam-deck-oled': 'Steam Deck OLED',
      'dyson-v15-detect': 'Dyson V15 Detect'
    };
    const device = {
      id: newDeviceModel,
      name: modelNames[newDeviceModel] || newDeviceModel,
      brand: newDeviceModel.split('-')[0].toUpperCase(),
      serial: newDeviceSerial.trim() || `SN-${Date.now().toString().slice(-6)}`,
      status: 'HEALTHY',
      lastServiced: new Date().toISOString().slice(0, 10)
    };
    const updated = [device, ...myDevices];
    setMyDevices(updated);
    writeAccountStorage('fixmate_my_devices', JSON.stringify(updated));
    setShowAddDevice(false);
    setNewDeviceSerial('');
  };

  const handleRemoveDevice = (index: number) => {
    const updated = myDevices.filter((_, i) => i !== index);
    setMyDevices(updated);
    writeAccountStorage('fixmate_my_devices', JSON.stringify(updated));
  };

  return (
    <div className="fm-dash-stage">
      <section className="fm-dash-shell">
        {/* Workspace toolbar */}
        <div className="fm-dash-toolbar">
          <div className="fm-dash-brand" title="FixMate Studio">
            <span className="fm-brand-mark">FX</span>
            <strong>FixMate</strong>
            <span>Studio</span>
          </div>

          <nav className="fm-tabs" aria-label="Dashboard sections">
            {DASH_TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={activeTab === id ? 'page' : undefined}
                className={`fm-tab ${activeTab === id ? 'is-active' : ''}`}
              >
                <Icon className="fm-tab-icon" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="fm-tools">
            <label className="fm-search">
              <Search className="fm-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search devices..."
                aria-label="Search devices"
              />
            </label>
            <button type="button" className="fm-icon-btn" title="Notifications">
              <Bell />
              <span className="fm-notify-dot" />
            </button>
            <span className="fm-avatar" title={`${accountName} · ${accountEmail}`} aria-label={accountName}>
              {accountInitials}
            </span>
          </div>
        </div>

        {/* Heading */}
        <div className="fm-dash-heading">
          <div className="fm-heading-copy">
            <p className="fm-eyebrow">
              <span className="fm-live-dot" />
              Live workspace
            </p>
            <h1>
              {isGuest ? (
                <>Welcome, <span>Guest</span></>
              ) : (
                <>Welcome back, <span>{accountName}</span></>
              )}
            </h1>
            <p className="fm-heading-sub">
              {isGuest
                ? 'Your repairs stay in this session. Sign in to save your fleet.'
                : 'Your repair workspace at a glance — devices, sessions and AI insights.'}
            </p>
          </div>

          <div className="fm-heading-actions">
            <span className="fm-date-pill">
              <CalendarDays />
              {dateRange}
            </span>
            <button
              type="button"
              className="fm-cta"
              onClick={() => onOpenAIDiagnosis(myDevices[0]?.id || 'samsung-galaxy-m31s')}
            >
              <ScanLine />
              <span>New diagnosis</span>
            </button>
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="fm-dash-view">
            <div className="fm-dash-top">
              <div className="fm-dash-main">
                <div className="fm-kpi-row">
                  {kpis.map(({ label, Icon, value, suffix, delta, tone, tab }, index) => (
                    <article
                      key={label}
                      className="fm-card fm-kpi"
                      style={{ '--i': index } as React.CSSProperties}
                    >
                      <div className="fm-kpi-top">
                        <span className="fm-kpi-label">
                          <Icon />
                          {label}
                        </span>
                        <button
                          type="button"
                          className="fm-kpi-arrow"
                          onClick={() => setActiveTab(tab)}
                          title={`Open ${label.toLowerCase()}`}
                        >
                          <ArrowUpRight />
                        </button>
                      </div>
                      <div className="fm-kpi-value">
                        <CountUp value={value} suffix={suffix} />
                        <span className={`fm-delta ${tone}`}>
                          <TrendingUp />
                          {delta}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="fm-dash-mid">
                  <article className="fm-card fm-chart-card" style={{ '--i': 3 } as React.CSSProperties}>
                    <div className="fm-card-head">
                      <div>
                        <h2>Repair activity</h2>
                        <p>Illustrative 30-day sample — not live records</p>
                      </div>
                      <span className="fm-badge-sample">Illustrative</span>
                    </div>
                    <div className="fm-chart-wrap">
                      <ActivityChart />
                    </div>
                    <div className="fm-chart-foot">
                      <span><i />Sample repairs</span>
                      <span>Illustrative data</span>
                    </div>
                  </article>

                  <article className="fm-card fm-compare" style={{ '--i': 4 } as React.CSSProperties}>
                    <div className="fm-card-head">
                      <div>
                        <h2>AI-derived comparison</h2>
                        <p>Repair quality vs. fleet health</p>
                      </div>
                      <Sparkles className="fm-head-spark" />
                    </div>

                    <div className="fm-compare-stats">
                      <div>
                        <strong>{successRate}%</strong>
                        <span>QA pass rate</span>
                      </div>
                      <div>
                        <strong>{fleetHealth}%</strong>
                        <span>Fleet health</span>
                      </div>
                    </div>

                    <div className="fm-compare-bars">
                      <div className="fm-bars" aria-hidden="true">
                        {Array.from({ length: 10 }).map((_, index) => (
                          <span key={index} className={index < Math.round(successRate / 10) ? 'is-on' : ''} />
                        ))}
                      </div>
                      <div className="fm-bars is-amber" aria-hidden="true">
                        {Array.from({ length: 10 }).map((_, index) => (
                          <span key={index} className={index < Math.round(fleetHealth / 10) ? 'is-on' : ''} />
                        ))}
                      </div>
                    </div>

                    <div className="fm-warning">
                      <AlertTriangle />
                      <p>
                        <strong>Service alert:</strong> battery replacement is recommended on{' '}
                        {myDevices.find((device) => device.status.includes('BATTERY'))?.name || 'one device'}.
                      </p>
                    </div>
                  </article>
                </div>
              </div>

              <article className="fm-card fm-heat-card" style={{ '--i': 5 } as React.CSSProperties}>
                <div className="fm-card-head">
                  <div>
                    <h2>Repair activity heatmap</h2>
                    <p>Illustrative weekly pattern — not live records</p>
                  </div>
                  <span className="fm-chip">Sample data</span>
                </div>
                <ActivityHeatmap />
              </article>
            </div>

            <div className="fm-dash-bottom">
              <article className="fm-insight" style={{ '--i': 6 } as React.CSSProperties}>
                <Sparkles className="fm-sparkle fm-sparkle-a" />
                <Sparkles className="fm-sparkle fm-sparkle-b" />
                <div className="fm-insight-top">
                  <span>FixMate AI</span>
                  <span className="fm-insight-pulse">
                    <i />
                    insight
                  </span>
                </div>
                <p className="fm-insight-copy" key={insightIndex}>
                  {insight.prefix}{' '}
                  <span className="fm-insight-mark">{insight.value}</span>{' '}
                  {insight.suffix}
                </p>
                <div className="fm-insight-foot">
                  <button type="button" onClick={insight.action}>
                    {insight.cta}
                    <ArrowRight />
                  </button>
                  <div className="fm-dots" role="tablist" aria-label="AI insights">
                    {insights.map((entry, index) => (
                      <button
                        key={entry.cta}
                        type="button"
                        role="tab"
                        aria-selected={index === insightIndex}
                        aria-label={`Show insight ${index + 1}: ${entry.cta}`}
                        className={index === insightIndex ? 'is-active' : ''}
                        onClick={() => setInsightIndex(index)}
                      />
                    ))}
                  </div>
                </div>
              </article>

              <article className="fm-card fm-bottom-card" style={{ '--i': 7 } as React.CSSProperties}>
                <div className="fm-card-head">
                  <div>
                    <h2>Fleet health</h2>
                    <p>Registered hardware status</p>
                  </div>
                  <span className="fm-chip">
                    All devices
                    <ChevronDown />
                  </span>
                </div>

                <div className="fm-donut-wrap">
                  <FleetDonut slices={statusSummary} total={myDevices.length} />
                </div>

                <div className="fm-legend-list">
                  {statusSummary.map((slice) => (
                    <div key={slice.label}>
                      <span className="fm-legend-name">
                        <i style={{ background: slice.color }} />
                        {slice.label}
                      </span>
                      <span className="fm-leader" />
                      <strong>{slice.value}</strong>
                      <em>{myDevices.length ? Math.round((slice.value / myDevices.length) * 100) : 0}%</em>
                    </div>
                  ))}
                </div>

                <div className="fm-ai-note">
                  <span className="fm-ai-note-icon">AI</span>
                  <p>
                    <strong>AI note:</strong> most of your fleet is healthy. One battery service is due
                    before the next load test.
                  </p>
                </div>
              </article>

              <article className="fm-card fm-bottom-card fm-gauge-card" style={{ '--i': 8 } as React.CSSProperties}>
                <div className="fm-card-head">
                  <div>
                    <h2>Quality score</h2>
                    <p>Pre-seal verification</p>
                  </div>
                  <button
                    type="button"
                    className="fm-icon-btn"
                    onClick={() => setActiveTab('repair-sessions')}
                    title="Open repair sessions"
                  >
                    <ArrowUpRight />
                  </button>
                </div>

                <div className="fm-gauge-wrap">
                  <QualityGauge value={successRate} />
                </div>

                <div className="fm-gauge-foot">
                  <strong>QA pass rate</strong>
                  <span>All completed repairs verified</span>
                </div>

                <div className="fm-ai-note">
                  <span className="fm-ai-note-icon">AI</span>
                  <p>
                    <strong>Quality note:</strong> no failed pre-seal checks this cycle. Keep thermal
                    soak times consistent.
                  </p>
                </div>
              </article>
            </div>

            <div className="fm-dash-lower">
              <article className="fm-card fm-recent" style={{ '--i': 9 } as React.CSSProperties}>
                <div className="fm-card-head">
                  <div>
                    <h2>Recent activity</h2>
                    <p>Jump back into your latest hardware</p>
                  </div>
                  <button type="button" className="fm-text-link" onClick={() => setActiveTab('my-devices')}>
                    View all
                    <ChevronRight />
                  </button>
                </div>

                <div className="fm-activity-list">
                  {visibleDevices.length === 0 && (
                    <p className="fm-empty-inline">No saved devices match “{searchQuery}”.</p>
                  )}
                  {visibleDevices.slice(0, 3).map(({ device }, index) => (
                    <button
                      key={`${device.id}-${device.serial}`}
                      type="button"
                      className="fm-activity-row"
                      onClick={() => onNavigate('3d-studio', device.id)}
                    >
                      <span className="fm-activity-thumb">
                        <DevicePhotoAvailability deviceName={device.name} src={`/devices/${device.id}/hero.jpg`} className="h-full w-full" compact />
                      </span>
                      <span className="fm-activity-copy">
                        <strong>{device.name}</strong>
                        <small>
                          {index === 0
                            ? 'Last viewed • 2h ago'
                            : `Last serviced • ${device.lastServiced}`}
                        </small>
                      </span>
                      <span className={`fm-status ${statusTone(device.status)}`}>{statusLabel(device.status)}</span>
                      <span className="fm-activity-go">
                        <ArrowRight />
                      </span>
                    </button>
                  ))}
                </div>
              </article>

              <article className="fm-card fm-case-card" style={{ '--i': 10 } as React.CSSProperties}>
                <div className="fm-card-head">
                  <div>
                    <h2>Active work order</h2>
                    <p>Live bench session</p>
                  </div>
                  <span className="fm-badge-live">
                    <i />
                    {loading ? 'Syncing' : 'Live case'}
                  </span>
                </div>

                {activeCase ? (
                  <div className="fm-case-inner">
                    <div className="fm-case-top">
                      <span className="fm-case-number">{activeCase.case_number}</span>
                      <span className={`fm-status ${caseTone(activeCase.status)}`}>
                        {activeCase.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <h3>{activeCase.device_name}</h3>
                    <p>{activeCase.customer_issue}</p>
                    <div className="fm-progress-track">
                      <span style={{ width: activeCase.status === 'COMPLETED' ? '100%' : '64%' }} />
                    </div>
                    <div className="fm-case-meta">
                      <span>Tech · {activeCase.technician_name}</span>
                      <span>{activeCase.created_at.slice(0, 10)}</span>
                    </div>
                    <button
                      type="button"
                      className="fm-btn-primary fm-case-cta fm-variant-primary"
                      onClick={() => onNavigate('repair-hub', activeCase.device)}
                    >
                      Open repair hub
                      <ArrowUpRight />
                    </button>
                  </div>
                ) : (
                  <div className="fm-empty-inline">No active work orders. Your bench is clear.</div>
                )}
              </article>
            </div>

            <article className="fm-card fm-fleet" style={{ '--i': 11 } as React.CSSProperties}>
              <div className="fm-card-head">
                <div>
                  <h2>My device fleet</h2>
                  <p>Quick access to 3D models, diagnostics and guides</p>
                </div>
                <button type="button" className="fm-btn-ghost fm-variant-ghost" onClick={() => setShowAddDevice(true)}>
                  <Plus />
                  Register device
                </button>
              </div>

              <div className="fm-fleet-grid">
                {visibleDevices.map(({ device }) => (
                  <div key={`${device.id}-${device.serial}`} className="fm-device-card">
                    <div className="fm-device-media">
                      <DevicePhotoAvailability deviceName={device.name} src={`/devices/${device.id}/hero.jpg`} className="h-full w-full" compact />
                      <span className={`fm-status ${statusTone(device.status)}`}>{statusLabel(device.status)}</span>
                    </div>
                    <div className="fm-device-body">
                      <span className="fm-device-brand">{device.brand}</span>
                      <h3>{device.name}</h3>
                      <p>S/N {device.serial}</p>
                      <div className="fm-device-actions">
                        <button
                          type="button"
                          className="fm-btn-ghost fm-variant-ghost"
                          onClick={() => onNavigate('3d-studio', device.id)}
                        >
                          <Box />
                          3D Studio
                        </button>
                        <button
                          type="button"
                          className="fm-btn-primary fm-variant-primary"
                          onClick={() => onNavigate('repair-hub', device.id)}
                        >
                          Repair hub
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {visibleDevices.length === 0 && (
                <p className="fm-empty-inline">No devices match “{searchQuery}”. Try another name or serial.</p>
              )}
            </article>
          </div>
        )}

        {activeTab === 'my-devices' && (
          <article className="fm-panel">
            <div className="fm-panel-head">
              <div>
                <p className="fm-eyebrow">Hardware</p>
                <h2>Registered fleet</h2>
                <p>Manage your personal devices, hardware revisions and service dates.</p>
              </div>
              <button type="button" className="fm-btn-primary fm-variant-primary" onClick={() => setShowAddDevice(true)}>
                <Plus />
                Add device
              </button>
            </div>

            <div className="fm-device-table">
              {visibleDevices.length === 0 && (
                <p className="fm-empty-inline">No devices match “{searchQuery}”.</p>
              )}
              {visibleDevices.map(({ device, index }) => (
                <div key={`${device.id}-${device.serial}`} className="fm-device-row">
                  <span className="fm-device-row-thumb">
                    <DevicePhotoAvailability deviceName={device.name} src={`/devices/${device.id}/hero.jpg`} className="h-full w-full" compact />
                  </span>
                  <div className="fm-device-row-copy">
                    <div>
                      <strong>{device.name}</strong>
                      <span className={`fm-status ${statusTone(device.status)}`}>{statusLabel(device.status)}</span>
                    </div>
                    <p>
                      <span>Serial {device.serial}</span>
                      <span>Last serviced {device.lastServiced}</span>
                    </p>
                  </div>
                  <div className="fm-device-row-actions">
                    <button
                      type="button"
                      className="fm-btn-ghost fm-variant-ghost"
                      onClick={() => onNavigate('3d-studio', device.id)}
                    >
                      <Box />
                      3D Studio
                    </button>
                    <button
                      type="button"
                      className="fm-btn-primary fm-variant-primary"
                      onClick={() => onNavigate('repair-hub', device.id)}
                    >
                      Repair guides
                    </button>
                    <button
                      type="button"
                      className="fm-icon-btn is-danger"
                      onClick={() => handleRemoveDevice(index)}
                      title="Remove device from fleet"
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}

        {activeTab === 'repair-sessions' && (
          <article className="fm-panel">
            <div className="fm-panel-head">
              <div>
                <p className="fm-eyebrow">Workbench</p>
                <h2>Repair work orders</h2>
                <p>Verified technician logs, dual-signature handovers, channel triage and QA sign-offs.</p>
              </div>
              <span className="fm-chip">{repairCases.length} cases</span>
            </div>

            <ShopHandoverPanel
              onCaseCreated={(created) => {
                setRepairCases((prev) => [created, ...prev]);
              }}
            />

            <div className="fm-case-list">
              {repairCases.map((rc) => (
                <div key={rc.case_number} className="fm-case-row">
                  <div className="fm-case-row-head">
                    <div>
                      <span className="fm-case-number">{rc.case_number}</span>
                      <span className="fm-case-device">{rc.device_name}</span>
                    </div>
                    <span className={`fm-status ${caseTone(rc.status)}`}>
                      {rc.status.replaceAll('_', ' ')}
                    </span>
                  </div>

                  <div className="fm-case-row-body">
                    <p><strong>Reported issue</strong>{rc.customer_issue}</p>
                    {rc.technician_notes && (
                      <p><strong>Technician notes</strong>{rc.technician_notes}</p>
                    )}
                  </div>

                  {rc.replaced_parts.length > 0 && (
                    <div className="fm-parts">
                      <span className="fm-parts-head"><Zap />Verified replaced parts</span>
                      {rc.replaced_parts.map((part: { component_key: string; oem_number?: string; serial?: string }, index: number) => (
                        <div key={`${part.component_key}-${index}`} className="fm-part-row">
                          <span>{part.component_key} ({part.oem_number || 'OEM standard'})</span>
                          <strong>{part.serial || 'Verified serial'}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="fm-case-row-foot">
                    <span>Logged {rc.created_at.replace('T', ' ').slice(0, 16)}</span>
                    <button
                      type="button"
                      className="fm-btn-primary fm-variant-primary"
                      onClick={() => onNavigate('repair-hub', rc.device)}
                    >
                      Launch 3D guide
                      <ArrowUpRight />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}

        {activeTab === 'diagnoses' && (
          <article className="fm-panel">
            <div className="fm-panel-head">
              <div>
                <p className="fm-eyebrow">Intelligence</p>
                <h2>Diagnostic telemetry</h2>
                <p>History of AI symptom evaluations and camera hardware checks.</p>
              </div>
              <span className="fm-chip">AI powered</span>
            </div>

            <div className="fm-diagnosis-grid">
              <div className="fm-diagnosis-card">
                <span className="fm-feature-icon"><ScanLine /></span>
                <h3>Visual inspection</h3>
                <p>Upload a photo of the board, battery or display and get an instant fault map.</p>
              </div>
              <div className="fm-diagnosis-card">
                <span className="fm-feature-icon"><Cpu /></span>
                <h3>Symptom triage</h3>
                <p>Describe the behavior and let FixMate rank the most likely hardware causes.</p>
              </div>
              <div className="fm-diagnosis-card">
                <span className="fm-feature-icon"><Layers /></span>
                <h3>Component check</h3>
                <p>Trace a suspected part into the 3D model and verify it before ordering.</p>
              </div>
            </div>

            <div className="fm-empty">
              <Sparkles />
              <h3>Ready for hardware inspection</h3>
              <p>
                Run a comprehensive diagnosis by entering symptoms or uploading an image of your
                device's motherboard or battery.
              </p>
              <button
                type="button"
                className="fm-btn-primary fm-variant-primary"
                onClick={() => onOpenAIDiagnosis(myDevices[0]?.id || 'samsung-galaxy-m31s')}
              >
                Launch AI diagnosis
                <ArrowUpRight />
              </button>
            </div>
          </article>
        )}

        {activeTab === 'saved-guides' && (
          <article className="fm-panel">
            <div className="fm-panel-head">
              <div>
                <p className="fm-eyebrow">Library</p>
                <h2>Saved guides & parts</h2>
                <p>Bookmarked OEM procedures and required precision repair toolkits.</p>
              </div>
            </div>

            <div className="fm-saved-grid">
              <button
                type="button"
                className="fm-saved-card"
                onClick={() => onNavigate('repair-hub', 'samsung-galaxy-m31s', 'samsung-galaxy-m31s-battery-replacement')}
              >
                <span className="fm-device-brand">Samsung Galaxy M31s</span>
                <h3>6,000 mAh Monster Battery Replacement</h3>
                <p>
                  Thermal softening procedure, fuel gauge recalibration (*#0228#) and safety
                  advisories.
                </p>
                <span className="fm-saved-foot">
                  <span>30 mins • Moderate</span>
                  <strong>Resume guide <ArrowRight /></strong>
                </span>
              </button>

              <button
                type="button"
                className="fm-saved-card is-dashed"
                onClick={() => onNavigate('parts-tools')}
              >
                <span className="fm-feature-icon"><Wrench /></span>
                <h3>Browse universal parts & tools</h3>
                <p>Find precision screwdrivers, spudgers and OEM batteries for any repair.</p>
                <span className="fm-saved-foot">
                  <span>Parts catalogue</span>
                  <strong>Open <ExternalLink /></strong>
                </span>
              </button>
            </div>
          </article>
        )}

        {activeTab === 'settings' && (
          <article className="fm-panel">
            <div className="fm-panel-head">
              <div>
                <p className="fm-eyebrow">Preferences</p>
                <h2>Workspace settings</h2>
                <p>Measurement units, torque standards and 3D rendering modes.</p>
              </div>
            </div>

            <div className="fm-settings-list">
              <div className="fm-setting-row">
                <div>
                  <strong>Measurement system</strong>
                  <span>Nominal physical dimensions and stackup bounds</span>
                </div>
                <span className="fm-setting-value">Metric (mm)</span>
              </div>
              <div className="fm-setting-row">
                <div>
                  <strong>Torque unit</strong>
                  <span>Fastener tightening specifications</span>
                </div>
                <span className="fm-setting-value">cN·m</span>
              </div>
              <div className="fm-setting-row">
                <div>
                  <strong>Thermal unit</strong>
                  <span>Adhesive heating pad temperature</span>
                </div>
                <span className="fm-setting-value">Celsius (°C)</span>
              </div>
            </div>

            <div className="fm-settings-note">
              <ShieldCheck />
              <p>
                Preferences are applied to guides, diagnostics and the 3D studio across this
                workspace.
              </p>
            </div>
          </article>
        )}
      </section>

      {/* Register Device Modal */}
      {showAddDevice && (
        <div className="fm-modal-backdrop" role="presentation" onClick={() => setShowAddDevice(false)}>
          <div
            className="fm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fm-register-device-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="fm-modal-head">
              <div>
                <p className="fm-eyebrow">Hardware</p>
                <h3 id="fm-register-device-title">Register a device</h3>
              </div>
              <button
                type="button"
                className="fm-icon-btn"
                onClick={() => setShowAddDevice(false)}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <div className="fm-modal-body">
              <label className="fm-field">
                <span>Device model</span>
                <select value={newDeviceModel} onChange={(event) => setNewDeviceModel(event.target.value)}>
                  <option value="samsung-galaxy-m31s">Samsung Galaxy M31s (SM-M317F)</option>
                  <option value="apple-iphone-16-pro">Apple iPhone 16 Pro (A3297)</option>
                  <option value="framework-laptop-16">Framework Laptop 16</option>
                  <option value="sony-playstation-5-slim">Sony PlayStation 5 Slim</option>
                  <option value="valve-steam-deck-oled">Valve Steam Deck OLED</option>
                  <option value="dyson-v15-detect">Dyson V15 Detect</option>
                </select>
              </label>

              <label className="fm-field">
                <span>Serial number / IMEI <em>optional</em></span>
                <input
                  type="text"
                  value={newDeviceSerial}
                  onChange={(event) => setNewDeviceSerial(event.target.value)}
                  placeholder="e.g. R58N603K9LA"
                />
              </label>
            </div>

            <div className="fm-modal-foot">
              <button type="button" className="fm-btn-ghost fm-variant-ghost" onClick={() => setShowAddDevice(false)}>
                Cancel
              </button>
              <button type="button" className="fm-btn-primary fm-variant-primary" onClick={handleAddDevice}>
                {isGuest ? 'Add for this session' : 'Save to fleet'}
                <CheckCircle2 />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
