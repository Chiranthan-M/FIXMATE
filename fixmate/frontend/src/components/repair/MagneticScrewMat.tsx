import React, { useState } from 'react';
import { PrecisionFastener } from '../../data/repairMasterDatabase';
import { audioEngine } from '../../renderer/audio';
import { studioColors } from '../../design-system';
import { ShieldAlert, CheckCircle2, RotateCcw, Wrench, AlertTriangle, Disc } from 'lucide-react';

interface Props {
  fasteners: PrecisionFastener[];
  activeStep?: number;
}

export const MagneticScrewMat: React.FC<Props> = ({ fasteners, activeStep }) => {
  const [binnedScrews, setBinnedScrews] = useState<Set<string>>(new Set());
  const [torquedScrews, setTorquedScrews] = useState<Set<string>>(new Set());
  const [selectedFastener, setSelectedFastener] = useState<PrecisionFastener | null>(null);

  const toggleBinScrew = (f: PrecisionFastener) => {
    audioEngine.playPrecisionClick();
    setBinnedScrews((prev) => {
      const next = new Set(prev);
      if (next.has(f.id)) {
        next.delete(f.id);
      } else {
        next.add(f.id);
      }
      return next;
    });
    setSelectedFastener(f);
  };

  const toggleTorqueScrew = (f: PrecisionFastener, e: React.MouseEvent) => {
    e.stopPropagation();
    audioEngine.playPrecisionClick();
    setTorquedScrews((prev) => {
      const next = new Set(prev);
      if (next.has(f.id)) {
        next.delete(f.id);
      } else {
        next.add(f.id);
      }
      return next;
    });
  };

  const resetMat = () => {
    audioEngine.playPrecisionClick();
    setBinnedScrews(new Set());
    setTorquedScrews(new Set());
    setSelectedFastener(null);
  };

  const allBinned = fasteners.length > 0 && fasteners.every((f) => binnedScrews.has(f.id));

  return (
    <div className="w-full flex flex-col gap-4 bg-white border border-studio-border rounded-2xl p-5 shadow-xs">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-studio-border pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-studio-accent/10 border border-studio-accent/30 flex items-center justify-center text-studio-accent shadow-xs">
            <Disc className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-studio-text tracking-wide">Interactive Magnetic Fastener Sorting Mat</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-success/10 text-studio-success border border-studio-success/30 font-semibold">
                ANTI-LONG-SCREW RADAR ACTIVE
              </span>
            </div>
            <p className="text-xs text-studio-muted">
              Long-screw damage is the #1 cause of punctured motherboard traces. Bin each screw to its numbered magnetic slot.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetMat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-studio-surface border border-studio-border text-xs text-studio-text hover:bg-studio-surfaceSecondary transition-colors shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Mat</span>
          </button>
        </div>
      </div>

      {/* Grid of Magnetic Screw Bins */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {fasteners.map((f, idx) => {
          const isBinned = binnedScrews.has(f.id);
          const isTorqued = torquedScrews.has(f.id);
          const isCurrentStep = activeStep !== undefined && f.stepNumber === activeStep;

          return (
            <div
              key={f.id}
              onClick={() => toggleBinScrew(f)}
              className={`relative cursor-pointer rounded-xl p-3 border transition-all flex flex-col justify-between min-h-[140px] select-none ${
                isBinned
                  ? 'bg-studio-accent/10 border-studio-accent shadow-xs'
                  : 'bg-studio-surface border-studio-border hover:bg-studio-surfaceSecondary'
              } ${isCurrentStep ? 'ring-2 ring-studio-warning/40' : ''}`}
            >
              {/* Top Slot Header */}
              <div className="flex items-start justify-between gap-1">
                <span className="text-[10px] font-mono font-bold text-studio-muted">
                  SLOT #{idx + 1}
                </span>
                <span
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase"
                  style={{ backgroundColor: `${f.color}20`, color: f.color, border: `1px solid ${f.color}40` }}
                >
                  {f.bitSize}
                </span>
              </div>

              {/* Graphic Representation of Screw Head */}
              <div className="my-2 flex flex-col items-center justify-center">
                <div
                  className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-transform ${
                    isBinned ? 'scale-110 shadow-xs' : 'opacity-80'
                  }`}
                  style={{
                    borderColor: f.color,
                    backgroundColor: isBinned ? `${f.color}25` : studioColors.surfaceSecondary
                  }}
                >
                  <div
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: isBinned ? f.color : studioColors.textMuted }}
                  />
                </div>
                <span className="text-[11px] font-mono font-bold text-studio-text mt-1">
                  {f.lengthMm.toFixed(1)} mm
                </span>
              </div>

              {/* Bottom Spec Details */}
              <div className="text-[10px] flex flex-col gap-0.5">
                <span className="text-studio-text font-semibold truncate" title={f.label}>
                  {f.label}
                </span>
                <div className="flex items-center justify-between font-mono text-[9px] text-studio-muted">
                  <span>{f.torqueCnm > 0 ? `${f.torqueCnm} cN·m` : 'torque not published'}</span>
                  <span className={isBinned ? 'text-studio-accent font-bold' : 'text-studio-muted'}>
                    {isBinned ? 'BINNED' : 'IN DEVICE'}
                  </span>
                </div>
              </div>

              {/* Reinstallation Torque Checkbox */}
              {isBinned && (
                <button
                  onClick={(e) => toggleTorqueScrew(f, e)}
                  className={`mt-2 py-1 px-1.5 rounded text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition-all shadow-xs ${
                    isTorqued
                      ? 'bg-studio-success text-white shadow-xs'
                      : 'bg-white text-studio-text hover:bg-studio-surface border border-studio-border'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{isTorqued ? 'Torqued' : 'Check Torque'}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Fastener Intel & Warning Radar */}
      {selectedFastener && (
        <div className="bg-studio-surface border border-studio-border rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-studio-accent/10 border border-studio-accent/30 flex items-center justify-center text-studio-accent shrink-0">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-studio-text">{selectedFastener.label}</span>
                <span className="font-mono text-[10px] text-studio-accent bg-studio-accent/10 px-1.5 py-0.5 rounded border border-studio-accent/30 font-semibold">
                  {selectedFastener.bitSize} &bull; {selectedFastener.lengthMm > 0 && selectedFastener.diameterMm > 0 ? `${selectedFastener.lengthMm}mm × ${selectedFastener.diameterMm}mm` : 'dimensions not published'}
                </span>
                <span className="font-mono text-[10px] text-studio-success bg-studio-success/10 px-1.5 py-0.5 rounded border border-studio-success/30 font-semibold">
                  Target Torque: {selectedFastener.torqueCnm > 0 ? `${selectedFastener.torqueCnm} cN·m` : 'not published'}
                </span>
              </div>
              {selectedFastener.dangerNote ? (
                <div className="flex items-center gap-1.5 text-studio-warning font-semibold mt-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-studio-warning" />
                  <span>{selectedFastener.dangerNote}</span>
                </div>
              ) : (
                <p className="text-studio-muted mt-0.5">
                  Assigned Subsystem: <span className="text-studio-text font-semibold">{selectedFastener.subsystem}</span>. Torque to calibrated spec during reassembly.
                </p>
              )}
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <span className="text-studio-muted font-mono text-[11px]">
              {binnedScrews.size} / {fasteners.length} Binned
            </span>
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="flex items-center justify-between text-xs font-mono text-studio-muted pt-1">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${allBinned ? 'bg-studio-success' : 'bg-studio-accent animate-pulse'}`} />
          <span>
            {allBinned
              ? 'All fasteners safely binned on magnetic mat. Safe to proceed.'
              : `${fasteners.length - binnedScrews.size} screws remaining inside device.`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-studio-muted">Torque Reinstalled: {torquedScrews.size}/{fasteners.length}</span>
        </div>
      </div>
    </div>
  );
};
