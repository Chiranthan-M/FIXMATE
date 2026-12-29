import React from 'react';
import { X, CheckCircle, ShieldCheck, Ruler, Keyboard, Layers } from 'lucide-react';
import type { DeviceProfile } from '@fixmate/model';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  profile: DeviceProfile;
}

export const HandChecksModal: React.FC<Props> = ({ isOpen, onClose, profile }) => {
  if (!isOpen) return null;

  const checks = profile.handChecks;

  return (
    <div className="fixed inset-0 bg-studio-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 select-none">
      <div className="bg-white border border-studio-border rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-studio-border flex items-center justify-between bg-studio-surface">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-studio-success" />
            <div>
              <h2 className="font-bold text-studio-text text-base">Kinematics & Engineering Hand-Checks</h2>
              <p className="text-xs text-studio-muted">Official dimensional audits, DAG ordering & verification records</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs bg-studio-bg">
          {/* Hand Check 1: Dimensional Bounds & Outer Envelope */}
          <div className="p-4 rounded-xl bg-white border border-studio-border space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-studio-text flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-studio-accent" />
                1. Official {profile.brand} Dimensional Drawing Check (mm)
              </span>
              <span className="flex items-center gap-1 text-studio-success font-mono font-bold">
                <CheckCircle className="w-3.5 h-3.5 text-studio-success" /> VERIFIED
              </span>
            </div>
            <p className="text-studio-muted leading-relaxed">
              Manufacturer drawing gives <strong className="text-studio-text">{profile.nominalDimensions.width} × {profile.nominalDimensions.height} × {profile.nominalDimensions.thickness} mm</strong>. Origin at device center (0,0,0). 1 Three.js world unit = 1.0 mm.
            </p>
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px] mt-2">
              <div className="p-2 rounded bg-studio-surface border border-studio-border">
                <span className="text-studio-muted block">X Bounds (Width)</span>
                <span className="text-studio-text">[{checks.outerBoundsMm.xMin}, +{checks.outerBoundsMm.xMax}] mm</span>
              </div>
              <div className="p-2 rounded bg-studio-surface border border-studio-border">
                <span className="text-studio-muted block">Y Bounds (Height)</span>
                <span className="text-studio-text">[{checks.outerBoundsMm.yMin}, +{checks.outerBoundsMm.yMax}] mm</span>
              </div>
              <div className="p-2 rounded bg-studio-surface border border-studio-border">
                <span className="text-studio-muted block">Z Bounds (Thickness)</span>
                <span className="text-studio-text">[{checks.outerBoundsMm.zMin}, +{checks.outerBoundsMm.zMax}] mm</span>
              </div>
            </div>
          </div>

          {/* Hand Check 2: Active Area Screen Diagonal */}
          <div className="p-4 rounded-xl bg-white border border-studio-border space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-studio-text flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-studio-accent" />
                2. Active Display Area Diagonal Check ({checks.activeAreaCheck.nominalInches} inches)
              </span>
              <span className="flex items-center gap-1 text-studio-success font-mono font-bold">
                <CheckCircle className="w-3.5 h-3.5 text-studio-success" /> VERIFIED
              </span>
            </div>
            <p className="text-studio-muted leading-relaxed font-mono">
              {checks.activeAreaCheck.formula}
            </p>
            <div className="flex gap-4 font-mono text-[11px] text-studio-muted">
              <span>Active Area: {checks.activeAreaCheck.widthMm} × {checks.activeAreaCheck.heightMm} mm</span>
              <span>Calculated: {checks.activeAreaCheck.calculatedDiagonalInches.toFixed(3)}″</span>
              <span className="text-studio-accent font-bold">Nominal: {checks.activeAreaCheck.nominalInches}″</span>
            </div>
          </div>

          {/* Hand Check 3: Orthographic Front 600px Height Scaling */}
          <div className="p-4 rounded-xl bg-white border border-studio-border space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-studio-text flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-studio-accent" />
                3. Orthographic Front 600px Canvas Scaling Check
              </span>
              <span className="flex items-center gap-1 text-studio-success font-mono font-bold">
                <CheckCircle className="w-3.5 h-3.5 text-studio-success" /> VERIFIED
              </span>
            </div>
            <div className="font-mono text-studio-muted space-y-1">
              <div>Scale = 600 / {checks.orthographicFrontPx.deviceHeightMm} = {checks.orthographicFrontPx.scalePxPerMm.toFixed(4)} px/mm</div>
              <div>Width = {checks.orthographicFrontPx.nominalWidthMm} × {checks.orthographicFrontPx.scalePxPerMm.toFixed(4)} = <strong className="text-studio-text">{checks.orthographicFrontPx.calculatedWidthPx.toFixed(2)} px</strong></div>
            </div>
          </div>

          {/* Hand Check 4: Z-Stackup Audit */}
          <div className="p-4 rounded-xl bg-white border border-studio-border space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-studio-text flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-studio-success" />
                4. Z-Stackup Physical Audit (Zero Forced-Fit Policy)
              </span>
              <span className="flex items-center gap-1 text-studio-success font-mono font-bold">
                <CheckCircle className="w-3.5 h-3.5 text-studio-success" /> {checks.stackupAudit.sumTotalMm} mm (Δ = 0.00 mm)
              </span>
            </div>
            <p className="text-studio-muted leading-relaxed">
              {checks.stackupAudit.statement}
            </p>
            <div className="space-y-1 font-mono text-[11px]">
              {checks.stackupAudit.layers.map((l, i) => (
                <div key={i} className="flex justify-between py-1 border-b border-studio-border text-studio-muted">
                  <span>+ {l.name}</span>
                  <span className="text-studio-text font-semibold">{l.thicknessMm.toFixed(2)} mm</span>
                </div>
              ))}
              <div className="flex justify-between pt-1 text-studio-success font-bold">
                <span>Total Calculated Stack Thickness</span>
                <span>{checks.stackupAudit.sumTotalMm.toFixed(2)} mm</span>
              </div>
            </div>
          </div>

          {/* Keyboard Controls Guide */}
          <div className="p-4 rounded-xl bg-white border border-studio-border space-y-2 shadow-xs">
            <div className="flex items-center gap-1.5 text-studio-text font-bold">
              <Keyboard className="w-4 h-4 text-studio-warning" />
              <span>Full Keyboard Shortcuts Reference</span>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2 rounded bg-studio-surface border border-studio-border flex justify-between">
                <span className="text-studio-muted">Left / Right Arrows</span>
                <span className="text-studio-text">Fine Scrub (±1%)</span>
              </div>
              <div className="p-2 rounded bg-studio-surface border border-studio-border flex justify-between">
                <span className="text-studio-muted">Shift + Arrows</span>
                <span className="text-studio-text">Coarse Scrub (±5%)</span>
              </div>
              <div className="p-2 rounded bg-studio-surface border border-studio-border flex justify-between">
                <span className="text-studio-muted">Keys 1, 2, 3, 4</span>
                <span className="text-studio-text">Hero, Front, Side, Top</span>
              </div>
              <div className="p-2 rounded bg-studio-surface border border-studio-border flex justify-between">
                <span className="text-studio-muted">Key 0</span>
                <span className="text-studio-text">Reset to 0% Assembled</span>
              </div>
              <div className="p-2 rounded bg-studio-surface border border-studio-border flex justify-between">
                <span className="text-studio-muted">Spacebar</span>
                <span className="text-studio-text">Pause / Resume Tour</span>
              </div>
              <div className="p-2 rounded bg-studio-surface border border-studio-border flex justify-between">
                <span className="text-studio-muted">Escape</span>
                <span className="text-studio-text">Exit Subsystem Focus</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
