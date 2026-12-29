import React, { useState, useEffect } from 'react';
import {
  Wrench,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  ChevronLeft,
  AlertTriangle,
  Clock,
  Battery,
  HardDrive,
  FileText,
  DollarSign,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Maximize2,
  Camera,
  Disc,
  Flame,
  Award
} from 'lucide-react';
import { apiService, DeviceDetail, DeviceComponentData, RepairGuideSummary } from '../../services/api';
import { RepairGuideViewer } from './RepairGuideViewer';
import { getMasterRepairProfile } from '../../data/repairMasterDatabase';
import { canonicalComponentSlug } from '../../data/catalogRepairProfiles';
import {
  DOCUMENTATION_STATUS_LABELS,
  documentationStatusClass,
  getDeviceRepairDocumentation
} from '../../data/repairDocumentation';
import { MagneticScrewMat } from './MagneticScrewMat';
import { ThermalSeparationAssistant } from './ThermalSeparationAssistant';
import { OEMCalibrationGuide } from './OEMCalibrationGuide';
import { PreSealQualitySuite } from './PreSealQualitySuite';
import { TechnicianSuiteModal } from './TechnicianSuiteModal';
import { RepairProgressTracker } from './RepairProgressTracker';
import { GuideFilterPanel, DEFAULT_GUIDE_FILTERS, applyGuideFilters } from './GuideFilterPanel';
import { ComponentRepairConsole } from './ComponentRepairConsole';
import { RepairAIChatPanel } from './RepairAIChatPanel';
import { ComponentReferenceImage } from './ComponentReferenceImage';
import { buildComponentsFromMaster } from '../../utils/componentMedia';
import { DEVICE_IMAGE_MANIFEST } from '../../data/deviceImageManifest';
import { CROSS_MODEL_STOCK_PHOTOS } from '../../data/crossModelStockPhotos';
import { audioEngine } from '../../renderer/audio';
import { AssetStatusBadge } from '../catalog/AssetStatusBadge';
import { DevicePhotoAvailability } from '../catalog/DevicePhotoAvailability';
import { isStockPhotoUrl } from '../../services/photoPolicy';

interface Props {
  deviceId: string;
  initialGuideId?: string | null;
  onGuideSelect?: (guideId: string | null) => void;
  onBackToExplorer: () => void;
  onOpenIn3DLab: (deviceId: string, progress?: number, componentKey?: string) => void;
  onOpenAIDiagnosis: (deviceId: string, symptom?: string, componentKey?: string) => void;
}

export const DeviceRepairHub: React.FC<Props> = ({
  deviceId,
  initialGuideId,
  onGuideSelect,
  onBackToExplorer,
  onOpenIn3DLab,
  onOpenAIDiagnosis
}) => {
  const [device, setDevice] = useState<DeviceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(initialGuideId || null);
  const [activeTab, setActiveTab] = useState<'overview' | 'components' | 'problems' | 'guides' | 'suite'>('guides');
  const [isSuiteModalOpen, setIsSuiteModalOpen] = useState(false);
  const [guideFilters, setGuideFilters] = useState(DEFAULT_GUIDE_FILTERS);
  const [selectedComponent, setSelectedComponent] = useState<DeviceDetail['components'][number] | null>(null);
  const [isRepairAIOpen, setIsRepairAIOpen] = useState(false);
  const [repairAIContext, setRepairAIContext] = useState<{ componentName?: string; componentKey?: string }>({});

  const masterProfile = getMasterRepairProfile(deviceId);
  const repairDocumentation = React.useMemo(() => {
    try {
      return getDeviceRepairDocumentation(deviceId);
    } catch {
      return null;
    }
  }, [deviceId]);
  const documentationByGuideId = React.useMemo(
    () => new Map((repairDocumentation?.guides || []).map((guide) => [guide.id, guide])),
    [repairDocumentation]
  );

  useEffect(() => {
    if (initialGuideId !== undefined) {
      setActiveGuideId(initialGuideId);
    }
  }, [initialGuideId]);

  useEffect(() => {
    setGuideFilters(DEFAULT_GUIDE_FILTERS);
  }, [deviceId]);

  const handleSelectGuide = (guideId: string | null) => {
    setActiveGuideId(guideId);
    if (onGuideSelect) {
      onGuideSelect(guideId);
    }
  };

  useEffect(() => {
    async function loadDevice() {
      setLoading(true);
      try {
        const data = await apiService.getDeviceDetail(deviceId);
        setDevice(data);
      } catch (err) {
        console.error('Failed to load device details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDevice();
  }, [deviceId]);

  // Compute complete component inventory unconditionally (Rules of Hooks)
  const displayComponents: DeviceComponentData[] = React.useMemo(() => {
    const merged: DeviceComponentData[] = [...(device?.components || [])];
    const seenSlugs = new Set(merged.map((c) => canonicalComponentSlug(`${c.component_key} ${c.name}`)));
    for (const extra of buildComponentsFromMaster(masterProfile)) {
      const slug = canonicalComponentSlug(`${extra.component_key} ${extra.name}`);
      if (seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);
      merged.push(extra);
    }
    return merged;
  }, [device?.components, masterProfile]);

  if (activeGuideId) {
    return (
      <RepairGuideViewer
        guideId={activeGuideId}
        deviceId={deviceId}
        onClose={() => handleSelectGuide(null)}
        onOpenGuide={(guideId) => handleSelectGuide(guideId)}
        onOpenIn3DLab={(devId, progress, compKey) => onOpenIn3DLab(devId, progress, compKey)}
      />
    );
  }

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-studio-bg text-studio-muted">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-studio-accent border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-mono">Loading hardware specifications...</span>
        </div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-studio-bg text-studio-muted p-6">
        <AlertTriangle className="w-12 h-12 text-studio-warning mb-3" />
        <h3 className="text-lg font-bold text-white">Device Not Found</h3>
        <p className="text-sm mt-1">The requested device profile could not be retrieved from the catalog.</p>
        <button
          onClick={onBackToExplorer}
          className="mt-4 px-4 py-2 bg-studio-card border border-studio-border text-white text-xs font-semibold rounded-lg"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const verifiedHero = device.images.find(
    (img) => img.is_verified && Boolean(img.url) && !isStockPhotoUrl(img.url)
  );
  const conceptHero = device.images.find(
    (img) => (img.license || '').startsWith('CONCEPT_RENDER') && Boolean(img.url)
  );
  const manifestFiles = DEVICE_IMAGE_MANIFEST[device.id] || [];
  const manifestStock = new Set(CROSS_MODEL_STOCK_PHOTOS[device.id] || []);
  const localHeroFile = manifestFiles.find(
    (f) => !manifestStock.has(f) && (f === 'hero.jpg' || f === 'hero.png' || f === 'teardown.jpg')
  );
  const localHero = localHeroFile
    ? {
        id: -1,
        url: `/devices/${device.id}/${localHeroFile}`,
        image_type: localHeroFile.startsWith('teardown') ? ('teardown' as const) : ('hero' as const),
        caption: `${device.model_name} reference hardware image`,
        attribution: 'FixMate Local Archive',
        license: 'CATALOG_REFERENCE',
        original_source_url: '',
        is_verified: true,
        order: 0
      }
    : undefined;
  const heroImage = verifiedHero || conceptHero || localHero;
  const heroIsConcept = !verifiedHero && Boolean(conceptHero);
  const brandName = device.manufacturer?.name || '';
  const displayName = brandName && device.model_name.toLowerCase().startsWith(brandName.toLowerCase())
    ? device.model_name
    : `${brandName} ${device.model_name}`.trim();
  const guideCount = new Set([
    ...(device.repair_guides || []).map((guide) => guide.id),
    ...masterProfile.guides.map((guide) => guide.id)
  ]).size;

  const findGuideIdForComponent = (c: DeviceComponentData): string | null => {
    const apiMatch = (device.repair_guides || []).find(
      (g) =>
        g.target_component_key === c.component_key ||
        g.title.toLowerCase().includes(c.name.toLowerCase())
    );
    if (apiMatch) return apiMatch.id;
    const masterMatch =
      masterProfile.guides.find((g) => g.targetComponent.toLowerCase() === c.name.toLowerCase()) ||
      masterProfile.guides.find((g) => g.id.endsWith(`-${c.component_key}-service`)) ||
      masterProfile.guides.find((g) => g.targetComponent.toLowerCase().includes(c.name.toLowerCase()));
    return masterMatch?.id || masterProfile.guides[0]?.id || null;
  };

  return (
    <div className="w-full h-full flex flex-col bg-studio-bg font-ui text-studio-text overflow-y-auto">
      {/* Top Breadcrumb & Action Header */}
      <header className="h-16 bg-white/90 border-b border-studio-border px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 select-none sticky top-0 z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToExplorer}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-studio-surface border border-studio-border hover:bg-studio-surfaceSecondary text-xs font-medium text-studio-text transition-colors fm-variant-secondary"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Catalogue</span>
          </button>
          <div className="h-5 w-[1px] bg-studio-border" />
          <span className="text-xs font-mono text-studio-muted">{device.manufacturer?.name}</span>
          <span className="text-xs text-studio-muted">/</span>
          <span className="text-xs font-bold text-studio-text">{device.model_name}</span>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setRepairAIContext({});
              setIsRepairAIOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-studio-accent/40 bg-studio-accent/10 text-xs font-semibold text-studio-accent hover:bg-studio-accent/15 transition-colors shadow-xs fm-variant-outline"
            title="Open the FixMate AI repair assistant"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask AI</span>
          </button>

          {(device.has_internal_teardown_3d || device.category?.id === 'smartphones') && (
            <button
              onClick={() => onOpenIn3DLab(device.id, 0.0)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-xs font-semibold text-white transition-all shadow-xs fm-variant-primary"
            >
              <Layers className="w-4 h-4" />
              <span>{device.has_internal_teardown_3d ? '3D Teardown Lab' : '3D Hardware Lab (approx.)'}</span>
            </button>
          )}

          <button
            onClick={() => onOpenAIDiagnosis(device.id)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-xs font-semibold text-studio-text shadow-xs transition-all fm-variant-secondary"
          >
            <Camera className="w-4 h-4 text-studio-accent" />
            <span>AI Photo Diagnose</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto w-full p-6 space-y-8 pb-16">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Real Device Image Display (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-2">
            <div className="relative aspect-[4/3] rounded-2xl bg-white border border-studio-border overflow-hidden shadow-sm">
              {heroImage ? (
                <img
                  src={heroImage.url}
                  alt={heroIsConcept ? `${device.model_name} 2D concept render` : device.model_name}
                  className="w-full h-full object-contain p-4"
                />
              ) : (
                <DevicePhotoAvailability
                  deviceName={device.model_name}
                  has3D={device.has_internal_teardown_3d}
                  className="h-full w-full"
                  showBadge={false}
                />
              )}

              {/* Badges */}
              <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-md text-studio-success border border-studio-success/30 shadow-xs">
                  REPAIRABILITY: {device.repairability_score > 0 ? `${device.repairability_score}/10` : 'NOT ASSESSED'}
                </span>
                <span className="bg-white/95 backdrop-blur-md rounded-md shadow-xs">
                  <AssetStatusBadge status={device.asset_status_3d} />
                </span>
              </div>

              {heroIsConcept && (
                <span className="absolute top-3 right-3 text-[10px] font-mono font-bold px-2.5 py-1 rounded-md bg-studio-dark/85 backdrop-blur-md text-white/85 border border-white/20 shadow-xs">
                  2D CONCEPT
                </span>
              )}
            </div>

            {heroImage && (
              <div className="flex items-start justify-between gap-3 px-1 text-[10px] font-mono text-studio-muted leading-relaxed">
                <span className="min-w-0 truncate">{heroImage.caption || device.model_name}</span>
                <a
                  href={heroImage.original_source_url || undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-studio-accent hover:underline"
                  title={`${heroImage.license} · ${heroImage.attribution}`}
                >
                  {heroIsConcept ? 'Generated 2D concept - not a photograph' : heroImage.license} · {heroImage.attribution || 'Wikimedia Commons'}
                </a>
              </div>
            )}

            {/* D-8: no photograph is shown until provenance is verified. */}
            {!heroImage && (
              <div className="p-3 rounded-xl bg-studio-card border border-studio-border text-[11px] font-mono text-studio-muted leading-relaxed shadow-xs">
                <div className="flex items-center justify-between text-studio-text font-semibold mb-0.5">
                  <span>Photography:</span>
                  <span className="text-studio-warning">UNAVAILABLE</span>
                </div>
                <p>No verified photograph is on record for this device. The 3D model and diagrams are the reference.</p>
              </div>
            )}
          </div>

          {/* Device Summary & Quick Specs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-medium">
                  {device.category?.name}
                </span>
                <span className="text-xs font-mono text-studio-muted">
                  {device.release_year > 0 ? `Released ${device.release_year}` : 'Release year not recorded'}
                </span>
                {device.model_number && (
                  <span className="text-xs font-mono text-studio-muted">
                    • Model {device.model_number}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-extrabold text-studio-text tracking-tight">
                {displayName}
              </h1>

              <p className="text-sm text-studio-muted mt-3 leading-relaxed">
                {device.summary || 'Official hardware repair and component service directory maintained by FixMate Engineering.'}
              </p>
            </div>

            {/* Key Bench Readiness KPIs & Physical Envelope */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-5">
              <div className="p-3 rounded-xl bg-studio-card border border-studio-border shadow-xs">
                <span className="text-[10px] font-mono uppercase text-studio-muted block">Repairability</span>
                <span className="text-sm font-mono font-bold text-studio-success mt-0.5 block">
                  {device.repairability_score > 0 ? `${device.repairability_score}/10` : `${masterProfile.repairabilityScore}/10`}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-studio-card border border-studio-border shadow-xs">
                <span className="text-[10px] font-mono uppercase text-studio-muted block">Service Guides</span>
                <span className="text-sm font-mono font-bold text-studio-accent mt-0.5 block">{guideCount} guides</span>
              </div>
              <div className="p-3 rounded-xl bg-studio-card border border-studio-border shadow-xs">
                <span className="text-[10px] font-mono uppercase text-studio-muted block">Thermal Target</span>
                <span className="text-sm font-mono font-bold text-studio-text mt-0.5 block">
                  {masterProfile.thermalProfile.durationSec > 0 ? `${masterProfile.thermalProfile.targetTempC}°C Soak` : 'Cold Open'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-studio-card border border-studio-border shadow-xs">
                <span className="text-[10px] font-mono uppercase text-studio-muted block">
                  {device.dimensions_mm?.width && device.dimensions_mm?.thickness ? 'Dimensions' : 'Components'}
                </span>
                <span className="text-sm font-mono font-bold text-studio-text mt-0.5 block">
                  {device.dimensions_mm?.width && device.dimensions_mm?.thickness
                    ? `${device.dimensions_mm.width}×${device.dimensions_mm.thickness}mm`
                    : `${displayComponents.length} parts`}
                </span>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {(device.has_internal_teardown_3d || device.category?.id === 'smartphones') && (
                <button
                  onClick={() => onOpenIn3DLab(device.id, 0.0)}
                  data-fm-magnetic="true"
                  className="flex-1 py-3 px-4 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-xs font-bold text-white transition-all shadow-xs flex items-center justify-center gap-2 fm-variant-primary"
                >
                  <Layers className="w-4 h-4" />
                  <span>{device.has_internal_teardown_3d ? 'Launch 3D Teardown Lab' : 'Launch 3D Hardware Lab (approx.)'}</span>
                </button>
              )}

              {(device.repair_guides?.length || 0) > 0 && (
                <button
                  onClick={() => setIsSuiteModalOpen(true)}
                  className="py-3 px-5 rounded-xl bg-studio-success hover:bg-studio-success text-xs font-bold text-white transition-all shadow-xs flex items-center justify-center gap-2 fm-variant-primary"
                >
                  <Award className="w-4 h-4" />
                  <span>100% Technician Suite</span>
                </button>
              )}

              <button
                onClick={() => onOpenAIDiagnosis(device.id)}
                className="py-3 px-5 rounded-xl bg-studio-card hover:bg-studio-surface border border-studio-border text-xs font-bold text-studio-text transition-all flex items-center justify-center gap-2 shadow-xs fm-variant-secondary"
              >
                <Sparkles className="w-4 h-4 text-studio-accent" />
                <span>AI Symptom Diagnosis</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-studio-surface border border-studio-border overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            { id: 'guides', label: 'Repair Guides', count: guideCount },
            { id: 'components', label: 'Components', count: displayComponents.length },
            { id: 'overview', label: 'Hardware Specs', count: Object.keys(device.specifications || {}).length },
            { id: 'problems', label: 'Common Issues', count: device.problems?.length || 0 },
            { id: 'suite', label: 'Technician Suite', count: 4 },
          ].filter((tab) => tab.id !== 'suite' || guideCount > 0).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent ${
                activeTab === tab.id
                  ? 'bg-white text-studio-accent shadow-xs border border-studio-border'
                  : 'text-studio-muted hover:text-studio-text hover:bg-white/60 border border-transparent'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${activeTab === tab.id ? 'bg-studio-accent/10 text-studio-accent border border-studio-accent/25' : 'bg-white/80 text-studio-muted border border-studio-border'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* TAB 1: Hardware Specifications */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(device.specifications || {}).map(([key, val]) => (
                <div key={key} className="p-4 rounded-xl bg-studio-card border border-studio-border flex flex-col justify-between shadow-xs">
                  <span className="text-xs font-mono uppercase text-studio-muted tracking-wider">{key}</span>
                  <span className="text-sm font-semibold text-studio-text mt-1 leading-relaxed">{val}</span>
                </div>
              ))}
            </div>

            {device.teardown_notes && (
              <div className="p-5 rounded-2xl bg-studio-card border border-studio-border shadow-xs">
                <div className="flex items-center gap-2 mb-2 text-studio-accent">
                  <Wrench className="w-4 h-4" />
                  <h4 className="text-xs font-mono uppercase font-bold tracking-wide">
                    Engineering Teardown Architecture Notes
                  </h4>
                </div>
                <p className="text-xs text-studio-muted leading-relaxed font-mono">
                  {device.teardown_notes}
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Repair Guides */}
        {activeTab === 'guides' && (() => {
          const apiGuides = device.repair_guides || [];
          const referenceGuides = masterProfile.guides.filter((entry) =>
            !apiGuides.some((guide) => guide.id === entry.id)
          );
          const referenceGuideIds = new Set(referenceGuides.map((entry) => entry.id));
          const availableGuides: RepairGuideSummary[] = [
            ...apiGuides,
            ...referenceGuides.map((entry) => ({
              id: entry.id,
              title: entry.title,
              summary: /documentation unavailable/i.test(entry.title)
                ? 'No verified teardown procedure is published for this catalog record.'
                : `Model-specific procedure built from the ${device.model_name} catalog teardown record.`,
              difficulty: entry.difficulty.charAt(0) + entry.difficulty.slice(1).toLowerCase(),
              estimated_time_minutes: entry.estimatedMinutes,
              target_component_key: entry.targetComponent,
              step_count: entry.steps.length,
              author: /documentation unavailable/i.test(entry.title) ? 'FixMate Catalog Record' : 'FixMate Catalog / Teardown Notes',
              last_verified_date: '2026-11-20'
            }))
          ];

          if (availableGuides.length === 0) {
            return (
              <div className="py-10 px-6 rounded-2xl bg-studio-card border border-dashed border-studio-border text-center">
                <Wrench className="w-9 h-9 text-studio-muted mx-auto mb-3" />
                <h3 className="text-sm font-bold text-studio-text">No verified guide for this model yet</h3>
                <p className="text-xs text-studio-muted mt-1 max-w-md mx-auto">
                  FixMate has the hardware record and photography status for this device, but does not publish a step-by-step procedure until it has been technically verified.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setRepairAIContext({});
                      setIsRepairAIOpen(true);
                    }}
                    className="px-4 py-2 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-xs font-semibold text-white transition-colors flex items-center gap-1.5 fm-variant-primary"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Ask AI about this device
                  </button>
                  <button
                    onClick={() => onOpenAIDiagnosis(device.id)}
                    className="px-4 py-2 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-xs font-semibold text-studio-text transition-colors flex items-center gap-1.5 fm-variant-secondary"
                  >
                    <Camera className="w-3.5 h-3.5 text-studio-accent" />
                    AI Symptom Diagnosis
                  </button>
                </div>
              </div>
            );
          }

          const visibleGuides = applyGuideFilters(availableGuides, guideFilters);

          return (
            <div className="space-y-4">
              {repairDocumentation && (
                <div className="rounded-2xl border border-studio-border bg-studio-card p-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-studio-accent" />
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wide text-studio-text">
                        Documentation coverage
                      </h3>
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${documentationStatusClass(repairDocumentation.status)}`}>
                        {DOCUMENTATION_STATUS_LABELS[repairDocumentation.status]}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-studio-muted">
                      {repairDocumentation.category} · {repairDocumentation.modelCode}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-lg border border-studio-border bg-white px-2.5 py-2">
                      <span className="block text-[9px] font-mono uppercase text-studio-muted">Authored</span>
                      <span className="text-sm font-bold text-studio-text">{repairDocumentation.authoredGuideCount}</span>
                    </div>
                    <div className="rounded-lg border border-studio-border bg-white px-2.5 py-2">
                      <span className="block text-[9px] font-mono uppercase text-studio-muted">Draft procedures</span>
                      <span className="text-sm font-bold text-studio-text">{repairDocumentation.generatedGuideCount}</span>
                    </div>
                    <div className="rounded-lg border border-studio-border bg-white px-2.5 py-2">
                      <span className="block text-[9px] font-mono uppercase text-studio-muted">Not documented</span>
                      <span className="text-sm font-bold text-studio-text">{repairDocumentation.undocumentedGuideCount}</span>
                    </div>
                    <div className="rounded-lg border border-studio-border bg-white px-2.5 py-2">
                      <span className="block text-[9px] font-mono uppercase text-studio-muted">Component photos</span>
                      <span className="text-sm font-bold text-studio-text">{repairDocumentation.componentPhotoGuideCount}</span>
                    </div>
                  </div>
                  <p className="mt-2 text-[10px] leading-snug text-studio-muted">
                    {repairDocumentation.photoCount > 0
                      ? `${repairDocumentation.photoCount} model-specific catalogue reference photos are on record. Step-specific photographs are marked unavailable where none exist.`
                      : 'No model-specific photography is on record for this device. Guides show an unavailable-reference state instead of borrowed imagery.'}
                  </p>
                </div>
              )}

              <RepairProgressTracker
                deviceId={device.id}
                guides={availableGuides}
                onOpenGuide={(guideId) => handleSelectGuide(guideId)}
              />

              <GuideFilterPanel
                guides={availableGuides}
                filters={guideFilters}
                onChange={setGuideFilters}
                resultCount={visibleGuides.length}
              />

              {visibleGuides.length === 0 && (
                <div className="py-8 px-6 rounded-2xl bg-studio-card border border-dashed border-studio-border text-center">
                  <Wrench className="w-8 h-8 text-studio-muted mx-auto mb-2" />
                  <h3 className="text-sm font-bold text-studio-text">No guides match these filters</h3>
                  <p className="text-xs text-studio-muted mt-1">
                    Clear the filters to see all {availableGuides.length} guides for this device.
                  </p>
                  <button
                    onClick={() => setGuideFilters(DEFAULT_GUIDE_FILTERS)}
                    className="mt-3 px-4 py-2 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-xs font-semibold text-white transition-colors fm-variant-primary"
                  >
                    Clear filters
                  </button>
                </div>
              )}

              {visibleGuides.map((g) => {
                const unavailable = /documentation unavailable/i.test(g.title);
                const doc = documentationByGuideId.get(g.id);
                const targetImage = {
                  component_key: g.target_component_key || 'hardware',
                  name: `${g.target_component_key} ${g.title}`,
                  subsystem: g.target_component_key || ''
                };
                return (
                <div
                  key={g.id}
                  className="p-4 sm:p-5 rounded-2xl bg-studio-card hover:bg-white border border-studio-border hover:border-studio-accent/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs group"
                >
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleSelectGuide(g.id)}
                      className="hidden sm:block w-24 h-16 rounded-xl overflow-hidden border border-studio-border bg-studio-bg shrink-0 cursor-pointer"
                      aria-label={`Open ${g.title}`}
                    >
                      <ComponentReferenceImage
                        deviceId={device.id}
                        component={targetImage}
                        className="w-full h-full"
                        imageClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        compact
                      />
                    </button>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-medium">
                          {unavailable ? 'NOT DOCUMENTED' : g.difficulty}
                        </span>
                        <span className="text-xs font-mono text-studio-muted flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{g.estimated_time_minutes > 0 ? `${g.estimated_time_minutes} min` : 'Duration not documented'}</span>
                        </span>
                        <span className="text-xs font-mono text-studio-muted">
                          • {g.step_count} Steps
                        </span>
                        {doc && (
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-mono font-semibold ${documentationStatusClass(doc.status)}`}>
                            {DOCUMENTATION_STATUS_LABELS[doc.status].toUpperCase()}
                          </span>
                        )}
                        {unavailable ? (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-warning/10 text-studio-warning border border-studio-warning/30 font-medium">
                            DOCUMENTATION UNAVAILABLE
                          </span>
                        ) : referenceGuideIds.has(g.id) ? (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-warning/10 text-studio-warning border border-studio-warning/30 font-medium">
                            MODEL PROCEDURE
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-success/10 text-studio-success border border-studio-success/30 font-medium">
                            VERIFIED GUIDE
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectGuide(g.id)}
                        className="text-left block cursor-pointer"
                      >
                        <h3 className="text-base font-bold text-studio-accent group-hover:underline transition-colors leading-snug">
                          {g.title}
                        </h3>
                      </button>
                      <p className="text-xs text-studio-muted line-clamp-2">
                        {g.summary}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectGuide(g.id)}
                    data-fm-magnetic="true"
                    className="py-2.5 px-4 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-xs font-bold text-white transition-all flex items-center justify-center gap-1.5 shrink-0 shadow-xs fm-variant-primary cursor-pointer"
                  >
                    <span>Read Repair Manual</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                );
              })}
            </div>
          );
        })()}

        {/* TAB 2B: 100% Master Technician Hardware Tools Suite */}
        {activeTab === 'suite' && guideCount > 0 && (
          <div className="space-y-6">
            <MagneticScrewMat fasteners={masterProfile.fasteners} />
            <ThermalSeparationAssistant profile={masterProfile.thermalProfile} />
            <OEMCalibrationGuide traps={masterProfile.calibrationTraps} />
            <PreSealQualitySuite
              deviceId={masterProfile.deviceId}
              deviceName={masterProfile.deviceName}
              modelCode={masterProfile.modelCode}
            />
          </div>
        )}

        {/* TAB 3: Components Explorer */}
        {activeTab === 'components' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayComponents.map((c) => (
              <div
                key={c.component_key}
                className="rounded-xl bg-studio-card border border-studio-border hover:border-studio-accent/40 transition-colors overflow-hidden flex flex-col shadow-xs group"
              >
                <button
                  onClick={() => setSelectedComponent(c)}
                  className="relative h-36 w-full overflow-hidden bg-studio-bg text-left"
                  aria-label={`Open repair console for ${c.name}`}
                >
                  <ComponentReferenceImage
                    deviceId={device.id}
                    component={c}
                    className="w-full h-full"
                    imageClassName="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-studio-dark/70 to-transparent" />
                  <span className="absolute top-2 left-2 text-[9px] font-mono uppercase tracking-wide px-1.5 py-0.5 rounded bg-studio-dark/70 backdrop-blur text-white/85 border border-white/15">
                    {c.subsystem}
                  </span>
                  <span className={`absolute top-2 right-2 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded backdrop-blur border ${
                    c.is_serviceable
                      ? 'bg-studio-success/25 text-white border-studio-success/40'
                      : 'bg-studio-warning/25 text-white border-studio-warning/40'
                  }`}>
                    {c.is_serviceable ? 'SERVICEABLE' : 'INSPECT'}
                  </span>
                </button>

                <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                  <div>
                    <h4 className="text-sm font-bold text-studio-text leading-tight">{c.name}</h4>
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase text-studio-muted mt-1.5">
                      <span>Difficulty: <strong className="text-studio-text">{c.replacement_difficulty}</strong></span>
                      {c.estimated_cost_usd ? (
                        <span className="text-studio-success font-bold">${c.estimated_cost_usd}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {(() => {
                      const gId = findGuideIdForComponent(c);
                      return gId ? (
                        <button
                          onClick={() => handleSelectGuide(gId)}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-studio-accent hover:opacity-90 text-xs text-white font-semibold transition-opacity flex items-center justify-center gap-1.5 shadow-xs fm-variant-primary"
                          title="Open component step-by-step repair guide"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          <span>Repair Guide</span>
                        </button>
                      ) : null;
                    })()}
                    <button
                      onClick={() => setSelectedComponent(c)}
                      className="py-1.5 px-2.5 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-xs text-studio-text font-semibold transition-colors"
                      title="Open component console & parts"
                    >
                      Console
                    </button>
                    <button
                      onClick={() => onOpenIn3DLab(device.id, 0.5, c.component_key)}
                      title="Inspect in 3D Lab"
                      aria-label={`Inspect ${c.name} in 3D Lab`}
                      className="h-8 w-8 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-studio-text transition-colors flex items-center justify-center fm-variant-icon"
                    >
                      <Layers className="w-3.5 h-3.5 text-studio-accent" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: Problems & Failure Modes */}
        {activeTab === 'problems' && (
          <div className="space-y-4">
            {device.problems.map((p) => {
              const affectedCompKey = p.affected_components && p.affected_components.length > 0 ? p.affected_components[0] : undefined;
              return (
                <div key={p.id} className="p-5 rounded-2xl bg-studio-card border border-studio-border space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                        p.severity === 'critical' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        p.severity === 'high' ? 'bg-studio-warning/10 text-studio-warning border border-studio-warning/30' :
                        'bg-studio-accent/10 text-studio-accent border border-studio-accent/30'
                      }`}>
                        {p.severity} SEVERITY
                      </span>
                      <span className="text-xs font-mono text-studio-muted uppercase">{p.symptom_category}</span>
                    </div>

                    <button
                      onClick={() => onOpenAIDiagnosis(device.id, p.title, affectedCompKey)}
                      className="text-xs font-semibold text-studio-accent hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Run AI Diagnostics</span>
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-studio-text">{p.title}</h3>
                  <p className="text-xs text-studio-muted leading-relaxed">{p.description}</p>

                  {p.potential_causes && p.potential_causes.length > 0 && (
                    <div className="p-3 rounded-xl bg-studio-surface text-xs border border-studio-border">
                      <span className="text-[10px] font-mono uppercase text-studio-muted block mb-1">
                        Probable Failure Mechanisms
                      </span>
                      <ul className="list-disc list-inside space-y-1 text-studio-text font-mono">
                        {p.potential_causes.map((cause, i) => (
                          <li key={i}>{cause}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-studio-border">
                    {p.recommended_guide_id && (
                      <button
                        onClick={() => handleSelectGuide(p.recommended_guide_id!)}
                        className="py-1.5 px-3 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-xs font-semibold text-white transition-all flex items-center gap-1.5 shadow-xs fm-variant-primary"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>View Recommended Guide</span>
                      </button>
                    )}
                    {affectedCompKey && (
                      <button
                        onClick={() => onOpenIn3DLab(device.id, 0.5, affectedCompKey)}
                        className="py-1.5 px-3 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-xs text-studio-text transition-all flex items-center gap-1.5 shadow-xs fm-variant-secondary"
                      >
                        <Layers className="w-3.5 h-3.5 text-studio-accent" />
                        <span>Inspect Affected Component in 3D</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 100% Master Technician Suite Modal */}
      <TechnicianSuiteModal
        isOpen={isSuiteModalOpen}
        onClose={() => setIsSuiteModalOpen(false)}
        deviceId={device.id}
      />

      {selectedComponent && (
        <ComponentRepairConsole
          device={device}
          component={selectedComponent}
          onClose={() => setSelectedComponent(null)}
          onOpenGuide={(guideId) => {
            setSelectedComponent(null);
            handleSelectGuide(guideId);
          }}
          onOpenIn3DLab={onOpenIn3DLab}
          onAskAI={(context) => {
            setSelectedComponent(null);
            setRepairAIContext(context);
            setIsRepairAIOpen(true);
          }}
        />
      )}

      <button
        onClick={() => {
          setRepairAIContext({});
          setIsRepairAIOpen(true);
        }}
        className="fixed bottom-5 right-5 z-30 h-11 pl-4 pr-5 rounded-full bg-studio-accent text-white text-xs font-bold shadow-lg hover:opacity-90 transition-opacity flex items-center gap-2"
      >
        <Sparkles className="w-4 h-4" />
        <span>Ask FixMate AI</span>
      </button>

      <RepairAIChatPanel
        open={isRepairAIOpen}
        onClose={() => setIsRepairAIOpen(false)}
        deviceId={device.id}
        context={{
          deviceName: displayName,
          componentName: repairAIContext.componentName,
          componentKey: repairAIContext.componentKey
        }}
      />
    </div>
  );
};
