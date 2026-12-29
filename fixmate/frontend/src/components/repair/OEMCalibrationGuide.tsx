import React, { useState } from 'react';
import { OEMCalibrationTrap } from '../../data/repairMasterDatabase';
import { audioEngine } from '../../renderer/audio';
import { ShieldAlert, Copy, Check, Terminal, ExternalLink, Cpu, CheckCircle2 } from 'lucide-react';

interface Props {
  traps: OEMCalibrationTrap[];
}

export const OEMCalibrationGuide: React.FC<Props> = ({ traps }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCode = (code: string, idx: number) => {
    audioEngine.playPrecisionClick();
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getPolicyBadge = (policy: string) => {
    switch (policy) {
      case 'CRYPTOGRAPHIC_PAIRING':
        return { label: 'Cryptographic Hardware Binding', bg: 'bg-rose-50 text-rose-700 border-rose-200' };
      case 'FACTORY_CALIBRATION_REQUIRED':
        return { label: 'Sensor Calibration Required', bg: 'bg-studio-warning/10 text-studio-warning border-studio-warning/30' };
      case 'WARNING_NOTIFICATION_ONLY':
        return { label: 'Software Notification Only', bg: 'bg-studio-accent/10 text-studio-accent border-studio-accent/30' };
      case 'PLUG_AND_PLAY':
      default:
        return { label: 'Plug & Play (Open Modular)', bg: 'bg-studio-success/10 text-studio-success border-studio-success/30' };
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 bg-white border border-studio-border rounded-2xl p-5 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-studio-border pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-studio-accent/10 border border-studio-accent/30 flex items-center justify-center text-studio-accent shadow-xs">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-studio-text tracking-wide">OEM Calibration & Anti-Brick Serialization Advisor</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-semibold">
                OFFICIAL SERVICE PROTOCOL
              </span>
            </div>
            <p className="text-xs text-studio-muted">
              Bypass software lockouts, preserve True Tone, Battery Health, and in-display biometrics using verified OEM procedures.
            </p>
          </div>
        </div>
      </div>

      {/* Traps Cards */}
      <div className="flex flex-col gap-3">
        {traps.map((trap, idx) => {
          const badge = getPolicyBadge(trap.oemPolicy);
          return (
            <div key={idx} className="bg-studio-surface border border-studio-border rounded-xl p-4 flex flex-col gap-3 shadow-xs">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-studio-text flex items-center gap-2">
                    <span>{trap.componentName}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${badge.bg}`}>
                      {badge.label}
                    </span>
                  </h4>
                  <p className="text-xs text-studio-muted mt-1">{trap.warningText}</p>
                </div>

                {trap.factoryCodeOrTool && (
                  <button
                    onClick={() => handleCopyCode(trap.factoryCodeOrTool, idx)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-studio-surfaceSecondary border border-studio-border text-xs font-mono text-studio-text rounded-lg shrink-0 transition-colors shadow-xs"
                    title="Copy code or tool URL"
                  >
                    {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-studio-success" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIndex === idx ? 'Copied' : 'Copy Tool/Code'}</span>
                  </button>
                )}
              </div>

              {/* Code Box */}
              {trap.factoryCodeOrTool && (
                <div className="bg-white border border-studio-border rounded-lg p-2.5 flex items-center justify-between text-xs font-mono shadow-xs">
                  <div className="flex items-center gap-2 text-studio-text">
                    <Terminal className="w-3.5 h-3.5 text-studio-accent" />
                    <span className="text-studio-muted">Access Key / Protocol:</span>
                    <span className="text-studio-accent font-bold select-all">{trap.factoryCodeOrTool}</span>
                  </div>
                </div>
              )}

              {/* Step By Step Solution */}
              <div className="bg-white rounded-lg p-3 border border-studio-border shadow-xs">
                <span className="text-[11px] font-bold text-studio-muted uppercase tracking-wider block mb-2 font-medium">
                  Verified Calibration Procedure:
                </span>
                <ol className="list-decimal list-inside space-y-1 text-xs text-studio-text leading-relaxed">
                  {trap.stepByStepSolution.map((step, sIdx) => (
                    <li key={sIdx} className="pl-1">
                      <span className="text-studio-text">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
