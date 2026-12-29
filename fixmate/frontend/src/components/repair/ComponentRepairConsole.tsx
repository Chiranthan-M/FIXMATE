import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Layers,
  Sparkles,
  Wrench,
  Clock,
  ShieldAlert,
  ChevronLeft,
  ShoppingCart,
  Activity,
  DollarSign,
  Tag,
  ListChecks,
  Circle,
  Loader2
} from 'lucide-react';
import type { DeviceComponentData, DeviceDetail, RepairGuideDetail } from '../../services/api';
import { apiService } from '../../services/api';
import { getMasterRepairProfile } from '../../data/repairMasterDatabase';
import { componentTextMatches, deviceReferenceGallery } from '../../utils/componentMedia';
import { ComponentReferenceImage } from './ComponentReferenceImage';
import { PartSourcingPanel } from './PartSourcingPanel';

interface Props {
  device: DeviceDetail;
  component: DeviceComponentData;
  onClose: () => void;
  onOpenGuide: (guideId: string) => void;
  onOpenIn3DLab: (deviceId: string, progress?: number, componentKey?: string) => void;
  onAskAI: (context: { componentName: string; componentKey: string }) => void;
}

/**
 * Full-screen component repair console. Opens when a technician selects a
 * component and consolidates: hardware reference imagery, verified procedure,
 * purchase links and the tools required before touching the device.
 */
export const ComponentRepairConsole: React.FC<Props> = ({
  device,
  component,
  onClose,
  onOpenGuide,
  onOpenIn3DLab,
  onAskAI
}) => {
  const profile = useMemo(() => getMasterRepairProfile(device.id), [device.id]);
  const componentText = `${component.name} ${component.subsystem} ${component.component_key}`;
  const gallery = useMemo(() => deviceReferenceGallery(device.id), [device.id]);

  const [tab, setTab] = useState<'overview' | 'sourcing'>('overview');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [guideDetail, setGuideDetail] = useState<RepairGuideDetail | null>(null);
  const [isLoadingGuide, setIsLoadingGuide] = useState(false);

  const matchedSummary = useMemo(
    () =>
      device.repair_guides.find(
        (guide) =>
          guide.target_component_key === component.component_key ||
          componentTextMatches(componentText, `${guide.title} ${guide.target_component_key || ''}`)
      ),
    [device.repair_guides, component.component_key, componentText]
  );

  const masterGuide = useMemo(() => {
    const byId = profile.guides.find((guide) => guide.id === matchedSummary?.id);
    if (byId) return byId;
    const byComponent = profile.guides.find((guide) =>
      componentTextMatches(componentText, `${guide.title} ${guide.targetComponent}`)
    );
    if (byComponent) return byComponent;
    // A single guide is a device-level procedure (or a documentation stub).
    // Do not fall back to the first of several guides: that shows an unrelated
    // subsystem's procedure for the selected component.
    return profile.guides.length === 1 ? profile.guides[0] : undefined;
  }, [profile.guides, matchedSummary, componentText]);

  const isDeviceLevelProcedure = !matchedSummary && Boolean(masterGuide);

  const guideId = matchedSummary?.id || masterGuide?.id || null;

  useEffect(() => {
    let cancelled = false;
    if (!matchedSummary) {
      setGuideDetail(null);
      return;
    }
    setIsLoadingGuide(true);
    apiService
      .getRepairGuide(matchedSummary.id)
      .then((detail) => {
        if (!cancelled) setGuideDetail(detail);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingGuide(false);
      });
    return () => {
      cancelled = true;
    };
  }, [matchedSummary?.id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const procedureSteps = useMemo(() => {
    if (guideDetail?.steps?.length) {
      return guideDetail.steps.map((step) => ({
        number: step.step_number,
        title: step.title,
        tool: step.tool_hint
      }));
    }
    if (masterGuide) {
      return masterGuide.steps.map((step) => ({
        number: step.stepNumber,
        title: step.title,
        tool: step.toolUsed
      }));
    }
    return [];
  }, [guideDetail, masterGuide]);

  const tools = useMemo(
    () =>
      Array.from(
        new Set([
          ...(guideDetail?.tools_required || []).map((tool) => tool.name),
          ...(masterGuide?.toolsRequired || [])
        ])
      ),
    [guideDetail, masterGuide]
  );

  const fasteners = useMemo(() => {
    const source =
      masterGuide && masterGuide.fasteners.length > 0
        ? masterGuide.fasteners
        : profile.fasteners.filter((fastener) =>
            component.subsystem
              ? fastener.subsystem.toLowerCase().includes(component.subsystem.toLowerCase().replace(' & ', ' ')) ||
                fastener.subsystem.toLowerCase().includes(component.subsystem.split(' ')[0])
              : false
          );
    return Array.from(new Map(source.map((fastener) => [fastener.id, fastener])).values());
  }, [masterGuide, profile.fasteners, component.subsystem]);

  const fastenerBits = useMemo(
    () => Array.from(new Set(fasteners.map((fastener) => fastener.bitSize))),
    [fasteners]
  );

  const difficulty = component.replacement_difficulty || masterGuide?.difficulty || 'Moderate';
  const partNumber = component.oem_part_number || '';

  const identity = [
    { label: 'Serviceability', value: component.is_serviceable ? 'Serviceable' : 'Inspection only' },
    { label: 'Replacement difficulty', value: difficulty },
    {
      label: 'Estimated part cost',
      value:
        typeof component.estimated_cost_usd === 'number' && component.estimated_cost_usd > 0
          ? `$${component.estimated_cost_usd.toFixed(0)}`
          : 'Not assessed'
    },
    { label: 'Subsystem', value: component.subsystem || 'Unclassified' }
  ];

  const startRepair = () => setTab('sourcing');

  return (
    <div
      className="fixed inset-0 z-50 bg-studio-dark/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${component.name} repair console`}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden rounded-2xl border border-studio-accent/30 bg-studio-panel shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HUD corner brackets */}
        <span className="pointer-events-none absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-studio-accent/60" />
        <span className="pointer-events-none absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-studio-accent/60" />
        <span className="pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-studio-accent/60" />
        <span className="pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-studio-accent/60" />

        <header className="shrink-0 border-b border-studio-border bg-studio-surface/70 px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-studio-accent/10 border border-studio-accent/30 text-studio-accent flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-studio-accent">
                    Component repair console
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-studio-border bg-studio-card text-studio-muted">
                    {component.component_key}
                  </span>
                </div>
                <h2 className="text-base font-bold text-studio-text leading-tight truncate">
                  {component.name}
                </h2>
                <p className="text-[11px] font-mono text-studio-muted">
                  {device.manufacturer?.name} {device.model_name}
                  {device.model_number ? ` · ${device.model_number}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-studio-card border border-studio-border">
                <button
                  onClick={() => setTab('overview')}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                    tab === 'overview'
                      ? 'bg-studio-accent text-white shadow-xs'
                      : 'text-studio-muted hover:text-studio-text'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setTab('sourcing')}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                    tab === 'sourcing'
                      ? 'bg-studio-accent text-white shadow-xs'
                      : 'text-studio-muted hover:text-studio-text'
                  }`}
                >
                  Sourcing
                </button>
              </div>

              <button
                onClick={onClose}
                aria-label="Close component console"
                className="p-2 rounded-lg border border-studio-border bg-studio-card hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {tab === 'overview' ? (
            <div className="p-5 grid grid-cols-1 lg:grid-cols-[1.02fr_1fr] gap-5">
              {/* Reference imagery */}
              <div className="space-y-3">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-studio-accent/20 bg-studio-bg">
                  <ComponentReferenceImage
                    deviceId={device.id}
                    component={component}
                    srcOverride={selectedImage}
                    className="w-full h-full"
                    imageClassName="w-full h-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 4px)'
                    }}
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-1 rounded bg-studio-dark/70 backdrop-blur text-white/85 border border-white/15">
                      Hardware reference
                    </span>
                  </div>
                  {partNumber && (
                    <span className="absolute top-2 right-2 text-[9px] font-mono px-2 py-1 rounded bg-studio-dark/70 backdrop-blur text-white/85 border border-white/15 flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5" />
                      {partNumber}
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 px-3 py-2 bg-gradient-to-t from-studio-dark/80 to-transparent">
                    <p className="text-[11px] font-mono text-white/85 truncate">
                      {component.subsystem} · {difficulty} replacement
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setSelectedImage(null)}
                    className={`text-[10px] font-mono px-2 py-1 rounded border transition-colors ${
                      selectedImage === null
                        ? 'border-studio-accent text-studio-accent bg-studio-accent/10'
                        : 'border-studio-border text-studio-muted hover:text-studio-text'
                    }`}
                  >
                    AUTO MATCH
                  </button>
                  {gallery.map((image) => (
                    <button
                      key={image.label}
                      onClick={() => setSelectedImage(image.src)}
                      className={`text-[10px] font-mono px-2 py-1 rounded border transition-colors ${
                        selectedImage === image.src
                          ? 'border-studio-accent text-studio-accent bg-studio-accent/10'
                          : 'border-studio-border text-studio-muted hover:text-studio-text'
                      }`}
                    >
                      {image.label}
                    </button>
                  ))}
                </div>

                <p className="text-[10px] text-studio-muted leading-relaxed font-mono">
                  Reference photography from the FixMate hardware library. Use the 3D model for exact connector
                  and fastener geometry.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {identity.map((item) => (
                    <div key={item.label} className="p-2.5 rounded-lg bg-studio-card border border-studio-border">
                      <span className="text-[9px] font-mono uppercase tracking-wide text-studio-muted block">
                        {item.label}
                      </span>
                      <span className="text-xs font-semibold text-studio-text block mt-0.5">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Procedure + intel */}
              <div className="space-y-3">
                {matchedSummary || procedureSteps.length > 0 ? (
                  <div className="rounded-xl bg-studio-card border border-studio-border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className={`text-[9px] font-mono uppercase tracking-wider font-semibold ${isDeviceLevelProcedure ? 'text-studio-warning' : 'text-studio-success'}`}>
                          {isDeviceLevelProcedure ? 'Device-level procedure' : 'Verified procedure'}
                        </span>
                        <h3 className="text-sm font-bold text-studio-text leading-snug mt-0.5">
                          {matchedSummary?.title || masterGuide?.title || 'Component service procedure'}
                        </h3>
                        <div className="flex items-center gap-3 mt-1 text-[10px] font-mono text-studio-muted">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {matchedSummary?.estimated_time_minutes ||
                              masterGuide?.estimatedMinutes ||
                              35}{' '}
                            min
                          </span>
                          <span className="flex items-center gap-1">
                            <ListChecks className="w-3 h-3" />
                            {procedureSteps.length} steps
                          </span>
                          <span>{matchedSummary?.difficulty || masterGuide?.difficulty || difficulty}</span>
                        </div>
                      </div>
                    </div>

                    {isLoadingGuide && procedureSteps.length === 0 ? (
                      <div className="mt-3 flex items-center gap-2 text-[11px] font-mono text-studio-muted">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Loading synchronized steps...
                      </div>
                    ) : (
                      <ol className="mt-3 space-y-1.5 max-h-56 overflow-y-auto pr-1">
                        {procedureSteps.map((step) => (
                          <li
                            key={step.number}
                            className="flex items-start gap-2 text-[11px] text-studio-text leading-snug"
                          >
                            <span className="w-4 h-4 rounded-full bg-studio-accent/10 border border-studio-accent/30 text-studio-accent font-mono text-[9px] flex items-center justify-center shrink-0 mt-0.5">
                              {step.number}
                            </span>
                            <span className="flex-1">
                              {step.title}
                              {step.tool && (
                                <span className="block text-[9px] font-mono text-studio-muted mt-0.5">
                                  {step.tool}
                                </span>
                              )}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}

                    <div className="flex flex-wrap gap-2 mt-4">
                      <button
                        onClick={startRepair}
                        className="flex-1 min-w-[9rem] h-9 px-3 rounded-lg bg-studio-accent text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity shadow-xs"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Start repair</span>
                      </button>
                      {guideId && (
                        <button
                          onClick={() => onOpenGuide(guideId)}
                          className="h-9 px-3 rounded-lg border border-studio-border bg-studio-surface text-xs font-semibold text-studio-text hover:bg-studio-surfaceSecondary transition-colors"
                        >
                          Open full guide
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-studio-card border border-dashed border-studio-border p-4">
                    <div className="flex items-center gap-2 text-studio-warning">
                      <Wrench className="w-4 h-4" />
                      <h3 className="text-xs font-bold">No component-specific guide yet</h3>
                    </div>
                    <p className="text-[11px] text-studio-muted mt-1 leading-relaxed">
                      FixMate has verified hardware records for this part but no published step-by-step procedure
                      for the component alone. The device-level guide, 3D model and AI assistant can still walk
                      you through it.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button
                        onClick={startRepair}
                        className="h-9 px-3 rounded-lg bg-studio-accent text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-90"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Start repair
                      </button>
                      {device.repair_guides.length > 0 && (
                        <button
                          onClick={() => onOpenGuide(device.repair_guides[0].id)}
                          className="h-9 px-3 rounded-lg border border-studio-border bg-studio-surface text-xs font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
                        >
                          Open device guide
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Symptoms */}
                {component.common_failure_symptoms && component.common_failure_symptoms.length > 0 && (
                  <div className="rounded-xl bg-studio-card border border-studio-border p-4">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-studio-muted font-semibold">
                      Failure symptoms
                    </span>
                    <ul className="mt-2 space-y-1">
                      {component.common_failure_symptoms.map((symptom) => (
                        <li key={symptom} className="flex items-start gap-1.5 text-[11px] text-studio-text">
                          <Circle className="w-2.5 h-2.5 text-studio-warning shrink-0 mt-1" />
                          <span>{symptom}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Safety */}
                {component.safety_warnings && component.safety_warnings.length > 0 && (
                  <div className="rounded-xl bg-studio-warning/10 border border-studio-warning/30 p-4">
                    <div className="flex items-center gap-1.5 text-studio-warning">
                      <ShieldAlert className="w-4 h-4" />
                      <span className="text-[9px] font-mono uppercase tracking-wider font-bold">Safety warnings</span>
                    </div>
                    <ul className="mt-2 space-y-1">
                      {component.safety_warnings.map((warning) => (
                        <li key={warning} className="text-[11px] text-studio-warning leading-relaxed">
                          {warning}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Fasteners */}
                {fasteners.length > 0 && (
                  <div className="rounded-xl bg-studio-card border border-studio-border p-4">
                    <div className="flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-studio-accent" />
                      <span className="text-[9px] font-mono uppercase tracking-wider text-studio-muted font-semibold">
                        Fasteners in this procedure
                      </span>
                    </div>
                    <div className="mt-2 space-y-1">
                      {fasteners.map((fastener) => (
                        <div
                          key={fastener.id}
                          className="flex items-center justify-between gap-2 text-[10px] font-mono"
                        >
                          <span className="text-studio-text truncate">{fastener.label}</span>
                          <span className="text-studio-muted shrink-0">
                            {fastener.bitSize} · {fastener.torqueCnm > 0 ? `${fastener.torqueCnm} cN·m` : 'torque not published'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setTab('overview')}
                  className="h-8 px-2.5 rounded-lg border border-studio-border bg-studio-surface text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Overview
                </button>
                {guideId && (
                  <button
                    onClick={() => onOpenGuide(guideId)}
                    className="h-8 px-2.5 rounded-lg bg-studio-accent text-white text-[11px] font-bold hover:opacity-90"
                  >
                    Open full guide
                  </button>
                )}
              </div>

              <PartSourcingPanel
                deviceName={device.model_name}
                brand={device.manufacturer?.name}
                modelCode={device.model_number || profile.modelCode}
                componentName={component.name}
                partNumber={partNumber || undefined}
                estimatedCostUsd={component.estimated_cost_usd}
                tools={tools}
                fastenerBits={fastenerBits}
              />

              <div className="rounded-xl bg-studio-card border border-studio-border p-4">
                <div className="flex items-center gap-1.5 text-studio-accent">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-mono uppercase tracking-wider font-semibold">
                    Before you buy
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-[11px] text-studio-muted leading-relaxed list-disc list-inside">
                  <li>Match the exact model number and region variant shown above.</li>
                  <li>Check whether the part includes adhesive, brackets or flex cables.</li>
                  <li>Prefer sellers with OEM part numbers listed in the title.</li>
                  <li>Keep the original part until the replacement is verified working.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <footer className="shrink-0 border-t border-studio-border bg-studio-surface/60 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => onOpenIn3DLab(device.id, 0.5, component.component_key)}
            className="h-9 px-3 rounded-lg border border-studio-border bg-studio-card text-xs font-semibold text-studio-text hover:bg-studio-surfaceSecondary flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5 text-studio-accent" />
            Inspect in 3D Lab
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onAskAI({ componentName: component.name, componentKey: component.component_key })}
              className="h-9 px-3 rounded-lg border border-studio-accent/40 bg-studio-accent/10 text-xs font-semibold text-studio-accent hover:bg-studio-accent/15 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask AI about this part
            </button>
            {tab === 'overview' && (
              <button
                onClick={startRepair}
                className="h-9 px-4 rounded-lg bg-studio-accent text-white text-xs font-bold hover:opacity-90 flex items-center gap-1.5 shadow-xs"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                Start repair
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
};
