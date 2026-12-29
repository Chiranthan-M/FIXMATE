import React, { useState, useEffect } from 'react';
import { ThermalProfile } from '../../data/repairMasterDatabase';
import { audioEngine } from '../../renderer/audio';
import { Flame, Play, Pause, RotateCcw, AlertTriangle, ShieldCheck, Thermometer, Clock } from 'lucide-react';

interface Props {
  profile: ThermalProfile;
}

export const ThermalSeparationAssistant: React.FC<Props> = ({ profile }) => {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(profile.durationSec);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [simulatedTemp, setSimulatedTemp] = useState<number>(25);

  useEffect(() => {
    setSecondsRemaining(profile.durationSec);
    setIsRunning(false);
    setSimulatedTemp(25);
  }, [profile]);

  useEffect(() => {
    let interval: any = null;
    if (isRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            audioEngine.playBreakawayThump();
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });

        // Simulate heating ramp-up
        setSimulatedTemp((prev) => {
          if (prev < profile.targetTempC) {
            return Math.min(profile.targetTempC, prev + 1.5);
          }
          return profile.targetTempC;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsRemaining, profile.targetTempC]);

  const toggleTimer = () => {
    audioEngine.playPrecisionClick();
    setIsRunning((prev) => !prev);
  };

  const resetTimer = () => {
    audioEngine.playPrecisionClick();
    setIsRunning(false);
    setSecondsRemaining(profile.durationSec);
    setSimulatedTemp(25);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isTempOptimal = simulatedTemp >= profile.minTempC && simulatedTemp <= profile.maxSafeTempC;
  const isFinished = secondsRemaining === 0 && profile.durationSec > 0;

  return (
    <div className="w-full flex flex-col gap-4 bg-white border border-studio-border rounded-2xl p-5 shadow-xs">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-studio-border pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-studio-warning/10 border border-studio-warning/30 flex items-center justify-center text-studio-warning shadow-xs">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-studio-text tracking-wide">OEM Thermal Separation & Debonding Assistant</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-warning/10 text-studio-warning border border-studio-warning/30 font-semibold">
                ACTIVE THERMAL MONITOR
              </span>
            </div>
            <p className="text-xs text-studio-muted">
              Precise thermal calibration softens pressure-sensitive adhesives without degrading OLED polarizers or causing battery runaway.
            </p>
          </div>
        </div>

        {profile.durationSec > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTimer}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-all ${
                isRunning
                  ? 'bg-studio-warning text-studio-text hover:bg-studio-warning ring-2 ring-studio-warning/40'
                  : 'bg-studio-accent text-white hover:bg-studio-accentHover'
              }`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRunning ? 'Pause Soak' : 'Start Thermal Soak'}</span>
            </button>
            <button
              onClick={resetTimer}
              className="p-1.5 rounded-lg bg-studio-surface border border-studio-border text-studio-text hover:bg-studio-surfaceSecondary transition-colors shadow-xs"
              title="Reset Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Grid: Live Gauge & Pick Insertion Depth Guard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Thermal Telemetry Card */}
        <div className="bg-studio-surface border border-studio-border rounded-xl p-4 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-studio-text flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-studio-warning" />
              Thermal Soak Telemetry
            </span>
            <span className="font-mono text-xs font-bold text-studio-muted">
              METHOD: {profile.method.toUpperCase()}
            </span>
          </div>

          {/* Temperature Readout */}
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-3xl font-mono font-bold text-studio-text">
                {simulatedTemp.toFixed(1)}Â°C
              </span>
              <span className="text-xs text-studio-muted ml-2 font-mono">
                ({((simulatedTemp * 9) / 5 + 32).toFixed(1)}Â°F)
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono text-studio-muted block">TARGET RANGE</span>
              <span className="text-sm font-mono font-bold text-studio-warning">
                {profile.minTempC}Â°C &ndash; {profile.maxSafeTempC}Â°C
              </span>
            </div>
          </div>

          {/* Progress Thermal Bar */}
          <div className="w-full bg-studio-border/60 rounded-full h-3 relative overflow-hidden border border-studio-border mb-2">
            <div
              className={`h-full transition-all duration-500 ${
                isTempOptimal ? 'bg-gradient-to-r from-studio-warning to-studio-success' : 'bg-studio-accent'
              }`}
              style={{ width: `${Math.min(100, (simulatedTemp / profile.maxSafeTempC) * 100)}%` }}
            />
          </div>

          {/* Timer Display */}
          {profile.durationSec > 0 ? (
            <div className="flex items-center justify-between pt-2 border-t border-studio-border text-xs">
              <div className="flex items-center gap-1.5 text-studio-text">
                <Clock className="w-3.5 h-3.5 text-studio-accent" />
                <span>Soak Duration Timer:</span>
              </div>
              <span className={`font-mono text-base font-bold ${isFinished ? 'text-studio-success animate-pulse' : 'text-studio-accent'}`}>
                {formatTime(secondsRemaining)}
              </span>
            </div>
          ) : (
            <div className="text-xs text-studio-success font-mono pt-2 border-t border-studio-border font-medium">
              &bull; Zero adhesive applied. No heating required.
            </div>
          )}
        </div>

        {/* Right: Pick Insertion Depth Guard & Flex Warning */}
        <div className="bg-studio-surface border border-studio-border rounded-xl p-4 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-studio-text flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-studio-success" />
              Pick Insertion Depth Limiter
            </span>
            <span className="font-mono text-xs font-bold text-studio-warning">
              MAX: {profile.maxPickDepthMm > 0 ? `${profile.maxPickDepthMm} mm` : 'N/A'}
            </span>
          </div>

          {/* Visual Cross-Section Diagram */}
          <div className="bg-white border border-studio-border rounded-lg p-3 my-2 flex flex-col gap-2 shadow-xs">
            <div className="flex items-center justify-between text-[10px] font-mono text-studio-muted">
              <span>0.0mm (Surface)</span>
              <span className="text-studio-success font-semibold">Safe Cutting Zone</span>
              <span className="text-rose-700 font-bold">&gt; {profile.maxPickDepthMm}mm (Danger)</span>
            </div>

            {/* Depth Visual Bar */}
            <div className="w-full h-5 bg-studio-surface rounded relative overflow-hidden flex border border-studio-border">
              <div
                className="bg-studio-success/15 border-r-2 border-studio-success h-full flex items-center justify-center text-[9px] font-mono text-studio-success font-bold"
                style={{ width: `${Math.min(100, (profile.maxPickDepthMm / 5.0) * 100)}%` }}
              >
                &le; {profile.maxPickDepthMm}mm SAFE
              </div>
              <div className="flex-1 bg-rose-50 h-full flex items-center justify-center text-[9px] font-mono text-rose-700 font-medium">
                FLEX CABLE COLLISION ZONE
              </div>
            </div>

            <span className="text-[10px] text-studio-muted">
              Critical Flex Edge: <strong className="text-studio-warning">{profile.criticalFlexEdge}</strong>
            </span>
          </div>

          {/* Warning Notice Box */}
          <div className="flex items-start gap-2 bg-studio-warning/10 border border-studio-warning/30 rounded-lg p-2 text-xs text-studio-warning shadow-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 text-studio-warning mt-0.5" />
            <p className="text-[11px] leading-tight">{profile.warningNotice}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
