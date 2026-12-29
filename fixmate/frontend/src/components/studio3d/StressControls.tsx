import React from 'react';
import { AlertTriangle, ShieldAlert, Cpu, HelpCircle } from 'lucide-react';
import type { FixMateFrame } from '@fixmate/model';

interface Props {
  bendLoad: number;
  setBendLoad: (load: number) => void;
  currentFrame: FixMateFrame;
  onFocusFailingPart?: (partId: string) => void;
}

export const StressControls: React.FC<Props> = ({
  bendLoad,
  setBendLoad,
  currentFrame,
  onFocusFailingPart
}) => {
  const stress = currentFrame.stress;

  return (
    <div className="bg-studio-card border border-studio-border rounded-xl p-3.5 shadow-sm select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-studio-text">
          <AlertTriangle className="w-3.5 h-3.5 text-studio-warning" />
          <span>3-Point Bending Stress Test</span>
        </div>
        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-studio-surface text-studio-muted border border-studio-border">
          Calibrated Estimate (±12%)
        </span>
      </div>

      {/* Applied Load Slider */}
      <div className="mb-3">
        <div className="flex items-baseline justify-between mb-1">
          <span className="text-xs text-studio-muted">Applied Load (F):</span>
          <span className="text-base font-mono font-bold text-studio-text">
            {bendLoad.toFixed(0)} <span className="text-xs font-normal text-studio-muted">Newtons (N)</span>
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="500"
          step="5"
          value={bendLoad}
          onChange={(e) => setBendLoad(Number(e.target.value))}
          className="w-full h-1.5 bg-studio-surface rounded-lg appearance-none cursor-pointer accent-studio-accent"
        />
        <div className="flex justify-between text-[9px] font-mono text-studio-muted mt-1">
          <span>0 N (Rest)</span>
          <span>150 N (Pocket)</span>
          <span className="text-studio-warning font-semibold">320 N (Yield)</span>
          <span className="text-rose-600 font-semibold">480 N (Buckle)</span>
        </div>
      </div>

      {/* Live Physical Diagnostics */}
      <div className="grid grid-cols-3 gap-2 mb-3 text-[10px] font-mono">
        <div className="p-2 rounded bg-studio-surface border border-studio-border text-center">
          <span className="text-studio-muted block">Deflection (w)</span>
          <span className="font-bold text-studio-text text-xs">{stress.deflectionMm} mm</span>
        </div>
        <div className="p-2 rounded bg-studio-surface border border-studio-border text-center">
          <span className="text-studio-muted block">Peak Stress (σ)</span>
          <span className={`font-bold text-xs ${stress.isYielded ? 'text-studio-warning' : 'text-studio-text'}`}>
            {stress.maxStressMpa} MPa
          </span>
        </div>
        <div className="p-2 rounded bg-studio-surface border border-studio-border text-center">
          <span className="text-studio-muted block">Safety Factor</span>
          <span className={`font-bold text-xs ${
            stress.safetyFactor < 1.0 ? 'text-rose-600' : stress.safetyFactor < 1.5 ? 'text-studio-warning' : 'text-studio-success'
          }`}>
            {stress.safetyFactor}x
          </span>
        </div>
      </div>

      {/* Failure Diagnostic Alert Banner */}
      <div className={`p-2.5 rounded-lg border text-xs transition-colors ${
        stress.isCriticalFailure
          ? 'bg-rose-50 border-rose-200 text-rose-900'
          : stress.isYielded
          ? 'bg-studio-warning/10 border-studio-warning/30 text-studio-warning'
          : 'bg-studio-surface border-studio-border text-studio-muted'
      }`}>
        <div className="flex items-start gap-2">
          <ShieldAlert className={`w-4 h-4 shrink-0 mt-0.5 ${
            stress.isCriticalFailure ? 'text-rose-600' : stress.isYielded ? 'text-studio-warning' : 'text-studio-success'
          }`} />
          <div>
            <div className="font-semibold text-studio-text">{stress.failureWarning}</div>
            {stress.isYielded && (
              <button
                onClick={() => onFocusFailingPart?.(stress.failingComponentId)}
                className="mt-1 text-[11px] font-mono text-studio-warning underline hover:text-studio-accent flex items-center gap-1 font-medium"
              >
                Inspect failing component: {stress.failingComponentName}
              </button>
            )}
            <div className="text-[10px] text-studio-muted mt-1">
              Method: {stress.method} ({stress.uncertainty})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
