import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Wrench,
  Layers,
  Thermometer,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  AlertTriangle,
  FileText,
  Ruler
} from 'lucide-react';
import type { FixMateFrame, ComponentDefinition } from '@fixmate/model';
import { getComponentRepairInfo } from '../../data/componentRepairInfo';

interface Props {
  selectedComponentId: string | null;
  onClose: () => void;
  currentFrame: FixMateFrame;
  components: ComponentDefinition[];
  onDiagnosePart?: (componentId: string) => void;
  deviceId?: string;
  onOpenTechnicianTool?: (toolKey: 'screw-mat' | 'thermal' | 'oem' | 'qa') => void;
  onOpenGuide?: (guideId: string) => void;
  onIsolateComponent?: (compKey: string | null) => void;
  onAskAI?: (query: string) => void;
  isIsolated?: boolean;
}

export const ComponentInspector: React.FC<Props> = ({
  selectedComponentId,
  onClose,
  currentFrame,
  components,
  deviceId = 'apple-iphone-16-pro',
  onOpenGuide,
  onIsolateComponent,
  onAskAI,
  isIsolated
}) => {
  const [showAllSteps, setShowAllSteps] = useState(false);

  const compDef = useMemo(
    () => components.find((component) => component.id === selectedComponentId),
    [components, selectedComponentId]
  );
  const evalComp = selectedComponentId ? currentFrame.components[selectedComponentId] : undefined;

  if (!selectedComponentId || !compDef) return null;

  const info = getComponentRepairInfo(deviceId, compDef);
  const guideId = info.authoredGuide?.id;
  const visibleSteps = showAllSteps ? info.steps : info.steps.slice(0, 3);

  return (
    <motion.div
      key={selectedComponentId}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ type: 'spring', stiffness: 280, damping: 30 }}
      className="absolute left-4 bottom-4 w-[398px] max-w-[calc(100%-2rem)] max-h-[calc(100%-7.5rem)] z-30 select-none flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-studio-dark/[0.97] text-white shadow-2xl backdrop-blur-xl"
    >
      {/* Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-white/10 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.16em] text-studio-accent-bright">
              <span className="w-1.5 h-1.5 rounded-full bg-studio-accent-bright" />
              Category {info.categoryNumber} · {info.categoryName}
            </div>
            <h3 className="mt-1 text-[15px] font-bold leading-snug text-white">{compDef.name}</h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono uppercase tracking-wider text-white/75">
                {compDef.classification === 'service-part' ? 'Service part' : 'Inspection layer'}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-white/75">
                {info.estimatedMinutes} min · {info.difficulty.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/55 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            title="Close component info"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5 text-[11px] leading-relaxed">
        {/* Role */}
        <p className="text-white/70">{info.componentRole}</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-1.5">
          <div className="rounded-lg bg-white/[0.06] border border-white/10 px-2 py-1.5">
            <span className="block text-[8px] font-mono uppercase tracking-wider text-white/45">Width</span>
            <span className="font-mono font-bold text-[11px]">{compDef.dimensions.width.toFixed(1)} mm</span>
          </div>
          <div className="rounded-lg bg-white/[0.06] border border-white/10 px-2 py-1.5">
            <span className="block text-[8px] font-mono uppercase tracking-wider text-white/45">Height</span>
            <span className="font-mono font-bold text-[11px]">{compDef.dimensions.height.toFixed(1)} mm</span>
          </div>
          <div className="rounded-lg bg-white/[0.06] border border-white/10 px-2 py-1.5">
            <span className="block text-[8px] font-mono uppercase tracking-wider text-white/45">Depth</span>
            <span className="font-mono font-bold text-[11px]">{compDef.dimensions.thickness.toFixed(2)} mm</span>
          </div>
        </div>

        {/* Thermal / disassembly spec */}
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-[10px] font-mono text-white/65">
          <Thermometer className="w-3.5 h-3.5 text-studio-accent-bright shrink-0" />
          <span className="truncate">{info.thermalNote}</span>
        </div>

        {/* Tools */}
        <section className="space-y-1.5">
          <h4 className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.16em] text-white/45">
            <Wrench className="w-3 h-3" /> Required tools
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {info.tools.map((tool) => (
              <span
                key={tool}
                className="px-2 py-0.5 rounded-md border border-white/10 bg-white/[0.07] text-[10px] text-white/80"
              >
                {tool}
              </span>
            ))}
          </div>
        </section>

        {/* Procedure */}
        <section className="space-y-2">
          <h4 className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.16em] text-white/45">
            <FileText className="w-3 h-3" /> Repair procedure
            {info.authoredGuide && (
              <span className="ml-auto normal-case tracking-normal text-[9px] text-studio-accent-bright">
                authored guide
              </span>
            )}
          </h4>
          <div className="space-y-2">
            {visibleSteps.map((step, index) => (
              <div key={`${step.title}-${index}`} className="flex gap-2.5">
                <span className="w-5 h-5 rounded-md bg-studio-accent/20 border border-studio-accent/40 text-studio-accent-bright text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-white/90 text-[11px]">{step.title}</p>
                  <p className="text-white/60 text-[10.5px] mt-0.5">{step.detail}</p>
                  {step.tool && (
                    <p className="mt-1 text-[9px] font-mono uppercase tracking-wider text-studio-accent-bright/80">
                      {step.tool}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          {info.steps.length > 3 && (
            <button
              onClick={() => setShowAllSteps((prev) => !prev)}
              className="flex items-center gap-1 text-[10px] font-semibold text-studio-accent-bright hover:text-white transition-colors"
            >
              {showAllSteps ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              {showAllSteps ? 'Show fewer steps' : `Show all ${info.steps.length} steps`}
            </button>
          )}
        </section>

        {/* Safety */}
        {!!info.safety.length && (
          <section className="rounded-lg border border-studio-warning/30 bg-studio-warning/10 px-2.5 py-2 space-y-1">
            <h4 className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.16em] text-studio-warning-bright">
              <AlertTriangle className="w-3 h-3" /> Safety advisories
            </h4>
            {info.safety.slice(0, 3).map((advisory) => (
              <p key={advisory} className="text-[10.5px] text-white/70 flex gap-1.5">
                <span className="text-studio-warning-bright">•</span>
                {advisory}
              </p>
            ))}
          </section>
        )}

        {/* Fasteners */}
        {info.fastenerSummary && (
          <section className="space-y-1">
            <h4 className="text-[9px] font-mono uppercase tracking-[0.16em] text-white/45">Fasteners & torque</h4>
            {info.fastenerSummary.split('\n').map((line) => (
              <p key={line} className="text-[10px] font-mono text-white/65 flex gap-1.5">
                <Ruler className="w-3 h-3 shrink-0 mt-0.5 text-white/35" />
                {line}
              </p>
            ))}
          </section>
        )}

        {/* Calibration */}
        {info.calibration && (
          <section className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-2 space-y-1">
            <h4 className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.16em] text-white/45">
              <ShieldCheck className="w-3 h-3 text-studio-success-bright" /> {info.calibration.policy}
            </h4>
            <p className="text-[10.5px] text-white/70">{info.calibration.solution[0]}</p>
            <p className="text-[9px] font-mono text-studio-success-bright">{info.calibration.tool}</p>
          </section>
        )}

        {/* Provenance */}
        <p className="text-[9px] font-mono text-white/35 leading-relaxed">
          {compDef.provenance.status.toUpperCase()} · {compDef.provenance.source}
        </p>
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t border-white/10 shrink-0 grid grid-cols-3 gap-1.5 text-[10px] font-semibold">
        <button
          onClick={() => guideId && onOpenGuide?.(guideId)}
          disabled={!guideId}
          title={guideId ? 'Open the matching authored guide' : 'No separate authored guide for this part — the procedure below is the service record'}
          className={`py-2 rounded-lg flex items-center justify-center gap-1 transition-colors ${guideId ? 'bg-studio-accent text-white hover:bg-studio-accentHover' : 'bg-white/5 text-white/35 border border-white/10 cursor-not-allowed'}`}
        >
          <Wrench className="w-3 h-3" /> Guide
        </button>
        <button
          onClick={() => onAskAI?.(`Explain how to replace the ${compDef.name} and list the tools and steps.`)}
          className="py-2 rounded-lg bg-white/10 border border-white/15 text-white hover:bg-white/15 transition-colors flex items-center justify-center gap-1"
        >
          <Sparkles className="w-3 h-3" /> Ask AI
        </button>
        <button
          onClick={() => onIsolateComponent?.(isIsolated ? null : compDef.id)}
          className={`py-2 rounded-lg border transition-colors flex items-center justify-center gap-1 ${
            isIsolated
              ? 'bg-studio-warning text-white border-studio-warning'
              : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
          }`}
        >
          <Layers className="w-3 h-3" /> {isIsolated ? 'All' : 'Isolate'}
        </button>
      </div>

      <div className="px-4 pb-2 -mt-1 flex items-center justify-between text-[9px] font-mono text-white/35 shrink-0">
        <span className="flex items-center gap-1">
          <ArrowUpRight className="w-3 h-3" />
          {(evalComp?.displacementMm ?? 0).toFixed(1)} mm separation
        </span>
        <span>{evalComp ? (evalComp.isExtracted ? 'Extracted' : evalComp.isSeated ? 'Seated' : 'Extracting') : 'Assembly layer'}</span>
      </div>
    </motion.div>
  );
};
