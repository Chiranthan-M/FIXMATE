import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Layers,
  Maximize2,
  Printer,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
  X
} from 'lucide-react';
import type {
  DeviceDetail,
  RepairGuideDetail,
  RepairStepData
} from '../../services/api';
import type { DeviceRepairProfile, MasterRepairGuide } from '../../data/repairMasterDatabase';
import type { DeviceRepairDocumentation } from '../../data/repairDocumentation';
import { DOCUMENTATION_STATUS_LABELS, documentationStatusClass } from '../../data/repairDocumentation';
import { ComponentReferenceImage } from './ComponentReferenceImage';
import { StepProcedureDiagram, stepDiagramVariant } from './StepProcedureDiagram';
import { componentImageCandidates, ComponentImageTarget } from '../../utils/componentMedia';

export interface ReplacementPartSummary {
  id: string;
  name: string;
  cost: number | null;
  partNumber?: string;
  subsystem?: string;
  image: ComponentImageTarget;
}

export interface RelatedGuideSummary {
  id: string;
  title: string;
  target: string;
  minutes: number;
  difficulty: string;
  stepsCount: number;
}

interface ArticleManualViewProps {
  guide: RepairGuideDetail;
  targetDeviceId: string;
  deviceDetail: DeviceDetail | null;
  masterProfile: DeviceRepairProfile;
  masterGuide?: MasterRepairGuide;
  documentationGuide: DeviceRepairDocumentation['guides'][number] | null;
  overviewTools: string[];
  replacementParts: ReplacementPartSummary[];
  allComponentGuides: RelatedGuideSummary[];
  completedSteps: Set<number>;
  onToggleStepCompleted: (stepNumber: number) => void;
  onCompleteGuide: () => void;
  onSelectStepForBench: (stepIndex: number) => void;
  onOpenGuide?: (guideId: string) => void;
  onBackToHub: () => void;
  onOpenSourcing: () => void;
  onOpenComponentsGrid: () => void;
  onOpenIn3DLab?: (deviceId: string, progress: number, componentKey?: string) => void;
  onOpenAIForStep: (step: RepairStepData) => void;
  componentForStep: (step: RepairStepData) => ComponentImageTarget;
  relatedGuideImage: (title: string) => ComponentImageTarget;
}

const splitInstructions = (text: string): string[] => {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
  const parts = (sentences || [cleaned]).map((s) => s.trim()).filter((s) => s.length > 3);
  return parts.length > 0 ? parts : [cleaned];
};

export const ArticleManualView: React.FC<ArticleManualViewProps> = ({
  guide,
  targetDeviceId,
  deviceDetail,
  masterProfile,
  masterGuide,
  documentationGuide,
  overviewTools,
  replacementParts,
  allComponentGuides,
  completedSteps,
  onToggleStepCompleted,
  onCompleteGuide,
  onSelectStepForBench,
  onOpenGuide,
  onBackToHub,
  onOpenSourcing,
  onOpenComponentsGrid,
  onOpenIn3DLab,
  onOpenAIForStep,
  componentForStep,
  relatedGuideImage
}) => {
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [diagramSteps, setDiagramSteps] = useState<Set<number>>(new Set());
  const [lightbox, setLightbox] = useState<{ src: string; title: string; subtitle: string; step: RepairStepData } | null>(null);

  const currentIdx = allComponentGuides.findIndex((g) => g.id === guide.id);
  const previousGuide = currentIdx > 0 ? allComponentGuides[currentIdx - 1] : null;
  const nextGuide = currentIdx >= 0 && currentIdx < allComponentGuides.length - 1 ? allComponentGuides[currentIdx + 1] : null;

  const progressPercent = guide.steps.length > 0 ? Math.round((completedSteps.size / guide.steps.length) * 100) : 0;

  const filteredSidebarGuides = allComponentGuides.filter((entry) => {
    const q = sidebarQuery.trim().toLowerCase();
    if (!q) return true;
    return entry.title.toLowerCase().includes(q) || entry.target.toLowerCase().includes(q);
  });

  const toggleDiagram = (stepNumber: number) => {
    setDiagramSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepNumber)) next.delete(stepNumber);
      else next.add(stepNumber);
      return next;
    });
  };

  const scrollToStep = (stepNumber: number) => {
    const el = document.getElementById(`manual-step-${stepNumber}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-studio-bg">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        {/* LEFT MAIN EDITORIAL COLUMN (MyFixGuide readable flow) */}
        <article className="bg-white border border-studio-border rounded-2xl p-5 sm:p-8 shadow-xs space-y-7 min-w-0">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2 text-xs text-studio-muted">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onBackToHub}
                className="text-studio-accent hover:underline font-medium cursor-pointer"
              >
                {guide.manufacturer_name} Repair
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={onBackToHub}
                className="text-studio-accent hover:underline font-medium cursor-pointer"
              >
                {guide.device_name}
              </button>
              <span>/</span>
              <span className="text-studio-text font-medium truncate max-w-[260px]">
                {masterGuide?.targetComponent || guide.target_component_key || 'Repair Guide'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-studio-border bg-studio-surface hover:bg-studio-surfaceSecondary text-[11px] font-medium text-studio-text cursor-pointer"
              title="Print disassembly manual"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print Manual</span>
            </button>
          </nav>

          {/* Article Heading & Meta */}
          <header className="space-y-3 pb-5 border-b border-studio-border">
            <h1 className="text-2xl sm:text-[30px] font-bold text-studio-text tracking-tight leading-[1.2]">
              {guide.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-studio-muted">
              <span className="uppercase tracking-wide">
                VERIFIED {guide.last_verified_date || '2026-11-20'}
              </span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/25 font-bold uppercase">
                {guide.difficulty}
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-studio-surface border border-studio-border text-studio-text">
                <Clock className="w-3 h-3 text-studio-accent" />
                {guide.estimated_time_minutes > 0 ? `${guide.estimated_time_minutes} min` : 'Duration N/A'}
              </span>
              <span className="px-2 py-0.5 rounded bg-studio-surface border border-studio-border text-studio-text">
                {guide.steps.length} Numbered Steps
              </span>
              {documentationGuide && (
                <span className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${documentationStatusClass(documentationGuide.status)}`}>
                  {DOCUMENTATION_STATUS_LABELS[documentationGuide.status]}
                </span>
              )}
            </div>

            {/* Introduction & Teardown Cross-Link */}
            <div className="pt-2 space-y-2 text-[14.5px] leading-[1.68] text-studio-text/90">
              <p>
                In this step-by-step guide, we walk through how to safely disassemble and service the{' '}
                <strong className="font-semibold text-studio-text">
                  {masterGuide?.targetComponent || guide.target_component_key || 'hardware assembly'}
                </strong>{' '}
                on the <strong className="font-semibold text-studio-text">{guide.device_name}</strong>.{' '}
                {guide.summary}
              </p>
              {deviceDetail?.teardown_notes && (
                <p className="text-[13px] text-studio-muted leading-relaxed">
                  {deviceDetail.teardown_notes}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold">
                {onOpenIn3DLab && (
                  <button
                    type="button"
                    onClick={() => onOpenIn3DLab(guide.device, 0.75, guide.target_component_key)}
                    className="inline-flex items-center gap-1.5 text-studio-accent hover:underline cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Open complete {guide.device_name} 3D teardown →
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenComponentsGrid}
                  className="inline-flex items-center gap-1.5 text-studio-accent hover:underline cursor-pointer"
                >
                  Browse all {allComponentGuides.length} component guides →
                </button>
              </div>
            </div>
          </header>

          {/* Repair Tools Needed (MyFixGuide signature pre-step list) */}
          <section className="rounded-xl bg-studio-surface border border-studio-border p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-studio-text flex items-center gap-2">
                <Wrench className="w-4 h-4 text-studio-accent" />
                <span>Repair Tools Needed</span>
              </h2>
              <button
                type="button"
                onClick={onOpenSourcing}
                className="text-xs font-semibold text-studio-accent hover:underline cursor-pointer"
              >
                Buy tools &amp; parts →
              </button>
            </div>
            {overviewTools.length === 0 ? (
              <p className="text-xs text-studio-muted">Standard precision phone/electronics toolkit recommended.</p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[13.5px] text-studio-text">
                {overviewTools.map((tool) => (
                  <li key={tool} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-studio-accent shrink-0" />
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Safety Caution Block */}
          {guide.safety_instructions.length > 0 && (
            <section className="rounded-xl border-l-4 border-l-amber-500 border border-amber-200 bg-amber-50/70 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wide font-mono">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Pre-Disassembly Safety Advisory</span>
              </div>
              <ul className="space-y-1 text-[13px] text-amber-950 leading-relaxed list-disc pl-5">
                {guide.safety_instructions.slice(0, 3).map((s) => (
                  <li key={s.id}>{s.content}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Sequential Numbered Steps (MyFixGuide Editorial Layout) */}
          <div className="space-y-9 divide-y divide-studio-border/80">
            {guide.steps.map((step, index) => {
              const stepComp = componentForStep(step);
              const isDone = completedSteps.has(step.step_number);
              const isDiagram = diagramSteps.has(step.step_number);
              const sentences = splitInstructions(step.instructions);
              const candidates = step.image_url
                ? [step.image_url, ...componentImageCandidates(targetDeviceId, stepComp)]
                : componentImageCandidates(targetDeviceId, stepComp);
              const primaryImage = candidates[0] || '';
              const stepFasteners = (masterGuide?.fasteners || []).filter((f) => f.stepNumber === step.step_number);

              return (
                <section
                  key={step.id || step.step_number}
                  id={`manual-step-${step.step_number}`}
                  className={index === 0 ? 'space-y-3.5' : 'pt-8 space-y-3.5'}
                >
                  {/* Numbered Step Heading */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="text-lg sm:text-[21px] font-bold text-studio-text leading-snug">
                      {index + 1}. {step.title}
                    </h2>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleDiagram(step.step_number)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                          isDiagram
                            ? 'bg-studio-accent text-white border-studio-accent'
                            : 'bg-studio-surface text-studio-text border-studio-border hover:border-studio-accent'
                        }`}
                      >
                        {isDiagram ? 'Show Photo' : 'Diagram'}
                      </button>

                      {onOpenIn3DLab && (
                        <button
                          type="button"
                          onClick={() => onOpenIn3DLab(guide.device, step.teardown_progress_sync, step.target_component_key)}
                          className="px-2.5 py-1 rounded-lg border border-studio-border bg-studio-surface hover:border-studio-accent text-[11px] font-semibold text-studio-accent flex items-center gap-1 cursor-pointer"
                          title="Sync 3D Teardown to this step"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>3D</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleStepCompleted(step.step_number)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                          isDone
                            ? 'bg-studio-success text-white border-studio-success'
                            : 'bg-studio-surface text-studio-text border-studio-border hover:border-studio-success'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isDone ? 'Done' : 'Check'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Concise Tool / Fastener Strip */}
                  {(step.tool_hint || stepFasteners.length > 0) && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      {step.tool_hint && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/25 font-semibold">
                          <Wrench className="w-3 h-3" />
                          {step.tool_hint}
                        </span>
                      )}
                      {stepFasteners.map((f) => (
                        <span
                          key={f.id}
                          className="px-2 py-0.5 rounded bg-studio-surface border border-studio-border text-studio-muted"
                        >
                          {f.bitSize}{f.torqueCnm > 0 ? ` · ${f.torqueCnm} cN·m` : ''}
                        </span>
                      ))}
                      <button
                        type="button"
                        onClick={() => onSelectStepForBench(index)}
                        className="text-studio-accent hover:underline font-sans font-semibold ml-auto cursor-pointer"
                      >
                        Open focused bench card →
                      </button>
                    </div>
                  )}

                  {/* Step Instructions (MyFixGuide clear prose right above the photo) */}
                  <div className="space-y-1.5 text-[14.5px] leading-[1.68] text-studio-text">
                    {sentences.length === 1 ? (
                      <p>{sentences[0]}</p>
                    ) : (
                      <ul className="space-y-1.5 list-disc pl-5">
                        {sentences.map((s, sIdx) => (
                          <li key={sIdx}>{s}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Critical Step Caution */}
                  {step.warning_text && (
                    <div className="rounded-lg border-l-4 border-l-rose-600 border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 flex items-start gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      <p className="text-xs text-rose-950 font-medium leading-relaxed">
                        <strong className="font-bold">Caution:</strong> {step.warning_text}
                      </p>
                    </div>
                  )}

                  {/* Large Clear Disassembly Hardware Visual */}
                  <div className="max-w-[700px] rounded-xl overflow-hidden border border-studio-border bg-studio-dark shadow-xs group relative">
                    <div className="relative aspect-[16/10] w-full">
                      {isDiagram ? (
                        <StepProcedureDiagram
                          stepNumber={index + 1}
                          totalSteps={guide.steps.length}
                          title={step.title}
                          deviceName={`${guide.manufacturer_name} ${guide.device_name}`}
                          componentName={stepComp.name}
                          variant={stepDiagramVariant(step.title, step.instructions)}
                          fastenerCount={stepFasteners.length || masterProfile.fasteners.length}
                          fastenerBit={stepFasteners[0]?.bitSize}
                          thermalTempC={masterGuide?.thermalProfile.targetTempC}
                          toolHint={step.tool_hint}
                        />
                      ) : (
                        <ComponentReferenceImage
                          deviceId={targetDeviceId}
                          component={stepComp}
                          srcOverride={step.image_url || undefined}
                          alt={`${guide.device_name} — Step ${index + 1}: ${step.title}`}
                          className="w-full h-full cursor-zoom-in"
                          imageClassName="w-full h-full object-contain bg-[#202736]"
                        />
                      )}

                      {!isDiagram && primaryImage && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              src: primaryImage,
                              title: `${index + 1}. ${step.title}`,
                              subtitle: `${guide.device_name} · ${stepComp.name}`,
                              step
                            })
                          }
                          aria-label={`Zoom photo for step ${index + 1}`}
                          className="absolute top-2.5 right-2.5 h-8 px-2.5 rounded-lg bg-studio-dark/75 backdrop-blur border border-white/20 text-white text-[11px] font-semibold flex items-center gap-1 opacity-90 hover:opacity-100 cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Enlarge</span>
                        </button>
                      )}
                    </div>

                    <div className="px-3.5 py-2 bg-studio-dark/95 border-t border-white/10 flex items-center justify-between gap-3 text-[11px] text-white/80 font-mono">
                      <span className="truncate">
                        Step {index + 1}: {stepComp.name} — {guide.device_name}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenAIForStep(step)}
                        className="text-sky-300 hover:text-sky-200 font-sans font-semibold shrink-0 flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Ask AI</span>
                      </button>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          {/* Reassembly & Testing Notes */}
          {documentationGuide && (
            <section className="pt-6 border-t border-studio-border space-y-4">
              <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-2">
                <h2 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Reassembly &amp; Post-Repair Verification</span>
                </h2>
                <p className="text-[13px] text-emerald-950/90 leading-relaxed">
                  {documentationGuide.reassembly.summary}
                </p>
                {documentationGuide.testing.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1 text-[13px] text-emerald-950/90">
                    {documentationGuide.testing.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}

          {/* Author & Previous / Next Guide Footer Bar (MyFixGuide style) */}
          <footer className="pt-5 border-t border-studio-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-studio-muted">
              <span>
                By <strong className="text-studio-text">{guide.author || 'FixMate Engineering'}</strong> ·{' '}
                Category: <strong className="text-studio-text">{guide.manufacturer_name} {guide.device_name}</strong>
              </span>
              <button
                type="button"
                onClick={onCompleteGuide}
                disabled={progressPercent === 100}
                className="px-4 py-2 rounded-lg bg-studio-success hover:opacity-95 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{progressPercent === 100 ? 'Manual Completed' : 'Mark Entire Guide Done'}</span>
              </button>
            </div>

            {(previousGuide || nextGuide) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-studio-surface border border-studio-border p-4">
                <div>
                  {previousGuide && (
                    <button
                      type="button"
                      onClick={() => onOpenGuide?.(previousGuide.id)}
                      className="text-left group cursor-pointer"
                    >
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-studio-muted">
                        ← Previous Guide
                      </span>
                      <span className="block text-sm font-semibold text-studio-accent group-hover:underline mt-0.5 line-clamp-1">
                        {previousGuide.title}
                      </span>
                    </button>
                  )}
                </div>
                <div className="sm:text-right">
                  {nextGuide && (
                    <button
                      type="button"
                      onClick={() => onOpenGuide?.(nextGuide.id)}
                      className="text-left sm:text-right group ml-auto cursor-pointer"
                    >
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-studio-muted">
                        Next Guide →
                      </span>
                      <span className="block text-sm font-semibold text-studio-accent group-hover:underline mt-0.5 line-clamp-1">
                        {nextGuide.title}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </footer>
        </article>

        {/* RIGHT STICKY SIDEBAR (#secondary style: Quick Steps, Parts & Other Component Guides) */}
        <aside className="space-y-5 lg:sticky lg:top-4">
          {/* Quick Step Jump Index */}
          <section className="bg-white border border-studio-border rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wide text-studio-text">
                Step Index
              </h3>
              <span className="text-xs font-mono font-bold text-studio-accent">
                {completedSteps.size}/{guide.steps.length} done
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-studio-surface overflow-hidden">
              <div
                className="h-full rounded-full bg-studio-success transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <ol className="space-y-1 max-h-60 overflow-y-auto pr-1">
              {guide.steps.map((step, idx) => {
                const isDone = completedSteps.has(step.step_number);
                return (
                  <li key={step.id || step.step_number}>
                    <button
                      type="button"
                      onClick={() => scrollToStep(step.step_number)}
                      className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-studio-surface flex items-start gap-2 text-xs transition-colors cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                          isDone
                            ? 'bg-studio-success text-white'
                            : 'bg-studio-surface border border-studio-border text-studio-muted'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </span>
                      <span className={`leading-snug line-clamp-2 ${isDone ? 'line-through text-studio-muted' : 'text-studio-text font-medium'}`}>
                        {step.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Replacement Parts */}
          <section className="bg-white border border-studio-border rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wide text-studio-text">
                Replacement Parts
              </h3>
              <button
                type="button"
                onClick={onOpenSourcing}
                className="text-[11px] font-semibold text-studio-accent hover:underline cursor-pointer"
              >
                Source all
              </button>
            </div>
            <div className="space-y-2.5">
              {replacementParts.length === 0 ? (
                <p className="text-xs text-studio-muted">Standard OEM part lookup available in Parts &amp; Tools.</p>
              ) : (
                replacementParts.map((part) => (
                  <div key={part.id} className="flex items-center gap-2.5 p-2 rounded-xl border border-studio-border bg-studio-surface/60">
                    <span className="w-11 h-11 rounded-lg overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                      <ComponentReferenceImage
                        deviceId={targetDeviceId}
                        component={part.image}
                        className="w-full h-full"
                        imageClassName="w-full h-full object-cover"
                        compact
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-studio-text leading-snug line-clamp-1">{part.name}</p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[11px] font-mono font-bold text-studio-muted">
                          {part.cost ? `$${part.cost.toFixed(0)}` : 'Check price'}
                        </span>
                        <a
                          href={`https://www.amazon.com/s?k=${encodeURIComponent(`${guide.manufacturer_name} ${guide.device_name} ${part.name} replacement`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] font-bold text-studio-accent hover:underline inline-flex items-center gap-0.5"
                        >
                          Buy <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Recommend / Component Teardown Directory Sidebar */}
          {allComponentGuides.length > 0 && (
            <section className="bg-white border border-studio-border rounded-2xl p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-studio-text">
                  Component Guides ({allComponentGuides.length})
                </h3>
                <button
                  type="button"
                  onClick={onOpenComponentsGrid}
                  className="text-[11px] font-semibold text-studio-accent hover:underline cursor-pointer"
                >
                  Grid
                </button>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-studio-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={sidebarQuery}
                  onChange={(e) => setSidebarQuery(e.target.value)}
                  placeholder="Find guide..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-studio-border bg-studio-surface text-xs text-studio-text focus:outline-none focus:border-studio-accent"
                />
              </div>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {filteredSidebarGuides.map((entry) => {
                  const isCurrent = entry.id === guide.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onOpenGuide?.(entry.id)}
                      className={`w-full text-left p-2 rounded-xl border flex items-center gap-2 transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-studio-accent/10 border-studio-accent'
                          : 'bg-studio-surface/40 border-studio-border hover:border-studio-accent/40'
                      }`}
                    >
                      <span className="w-9 h-9 rounded-lg overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                        <ComponentReferenceImage
                          deviceId={targetDeviceId}
                          component={relatedGuideImage(`${entry.target} ${entry.title}`)}
                          className="w-full h-full"
                          imageClassName="w-full h-full object-cover"
                          compact
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-studio-accent line-clamp-1">
                          {entry.target}
                        </span>
                        <span className="block text-[10px] font-mono text-studio-muted">
                          {entry.difficulty} · {entry.stepsCount} steps
                        </span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-studio-muted shrink-0" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </aside>
      </div>

      {/* Full-Size Hardware Image Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-4xl w-full bg-studio-dark border border-white/15 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate">{lightbox.title}</h4>
                <p className="text-xs font-mono text-white/65 truncate">{lightbox.subtitle}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onOpenIn3DLab && (
                  <button
                    type="button"
                    onClick={() => {
                      const s = lightbox.step;
                      setLightbox(null);
                      onOpenIn3DLab(guide.device, s.teardown_progress_sync, s.target_component_key);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-studio-accent text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Inspect in 3D</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  aria-label="Close lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 flex items-center justify-center bg-[#181e29]">
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[75vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
