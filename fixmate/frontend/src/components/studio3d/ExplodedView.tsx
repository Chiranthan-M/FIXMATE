import React from 'react';
import { Play, Pause, RotateCcw, Box, Compass, Sparkles, Layers } from 'lucide-react';
import { audioEngine } from '../../renderer/audio';

interface Props {
  progress01: number;
  setProgress01: (val: number) => void;
  isAutoPlaying: boolean;
  setIsAutoPlaying: (val: boolean) => void;
  onReset: () => void;
  activeMode?: 'cinema' | 'orbit' | 'simulation';
  onChangeMode?: (mode: 'cinema' | 'orbit' | 'simulation') => void;
}

export const STAGES = [
  { progress: 0.0, label: 'Assembled Device', description: 'Seated structural chassis with factory torque stackup' },
  { progress: 0.20, label: 'Exterior Inspection', description: 'Perimeter fasteners and glass debonding seams' },
  { progress: 0.40, label: 'Back Cover Separation', description: 'Thermal adhesive yield and rear panel extraction' },
  { progress: 0.60, label: 'Internal Component Reveal', description: 'Logic board shielding and battery isolation' },
  { progress: 0.80, label: 'Hardware Expansion', description: 'Cameras, charging port, and acoustic drivers separated' },
  { progress: 1.0, label: 'Full Exploded Architecture', description: '100% continuous multi-axial component displacement' }
];

export const ExplodedView: React.FC<Props> = ({
  progress01,
  setProgress01,
  isAutoPlaying,
  setIsAutoPlaying,
  onReset,
  activeMode = 'cinema',
  onChangeMode
}) => {
  const currentPct = Math.round(progress01 * 100);

  // Determine current active milestone
  const activeStage = STAGES.reduce((prev, curr) => {
    return Math.abs(curr.progress - progress01) < Math.abs(prev.progress - progress01) ? curr : prev;
  });

  const handleStageClick = (targetProgress: number) => {
    audioEngine.playPrecisionClick();
    setProgress01(targetProgress);
  };

  const toggleAutoPlay = () => {
    audioEngine.playPrecisionClick();
    setIsAutoPlaying(!isAutoPlaying);
  };

  return (
    <div className="bg-white border border-studio-border rounded-2xl p-4 shadow-xs select-none font-ui">
      {/* Header with Title and Current Milestone */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-studio-accent/10 border border-studio-accent/30 flex items-center justify-center text-studio-accent shadow-xs">
            <Box className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-studio-text uppercase tracking-wider">Cinematic Exploded Hardware Scrubber</h4>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 font-medium">
                Smoothstep Kinematics
              </span>
            </div>
            <p className="text-[11px] text-studio-muted">
              {activeStage.label} â€” <span className="text-studio-text">{activeStage.description}</span>
            </p>
          </div>
        </div>

        {/* Playback & Reset Controls */}
        <div className="flex items-center gap-1.5 bg-studio-surface p-1 border border-studio-border rounded-xl">
          <button
            onClick={toggleAutoPlay}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs ${
              isAutoPlaying
                ? 'bg-studio-warning text-white'
                : 'bg-studio-accent text-white hover:bg-studio-accentHover'
            }`}
          >
            {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoPlaying ? 'Pause' : 'Auto Play'}</span>
          </button>

          <button
            onClick={() => {
              audioEngine.playPrecisionClick();
              onReset();
            }}
            title="Reset to 0% Seated Stackup"
            className="p-1.5 rounded-lg text-studio-muted hover:text-studio-text hover:bg-studio-surfaceSecondary transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Continuous Progress Range Slider */}
      <div className="relative mb-3">
        <input
          type="range"
          min="0"
          max="1"
          step="0.005"
          value={progress01}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            setProgress01(val);
          }}
          className="w-full h-2 bg-studio-surface rounded-lg appearance-none cursor-pointer accent-studio-accent border border-studio-border"
        />

        {/* Milestone Tick Marks */}
        <div className="flex justify-between items-center mt-2 px-1">
          {STAGES.map((s, idx) => {
            const isPassed = progress01 >= s.progress;
            const isCurrent = Math.abs(progress01 - s.progress) < 0.08;
            return (
              <button
                key={idx}
                onClick={() => handleStageClick(s.progress)}
                className="group flex flex-col items-center focus:outline-none"
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    isCurrent
                      ? 'bg-studio-accent ring-4 ring-studio-accent/20 scale-125'
                      : isPassed
                      ? 'bg-studio-accent'
                      : 'bg-studio-border group-hover:bg-studio-muted'
                  }`}
                />
                <span className={`text-[10px] font-mono mt-1 ${isCurrent ? 'text-studio-accent font-bold' : 'text-studio-muted'}`}>
                  {Math.round(s.progress * 100)}%
                </span>
                <span className="hidden sm:block text-[9px] text-studio-muted truncate max-w-[80px]">
                  {s.label.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Telemetry Indicator */}
      <div className="flex items-center justify-between text-xs text-studio-muted pt-2 border-t border-studio-border">
        <div className="flex items-center gap-2">
          <span className="font-mono text-studio-text font-bold">{currentPct}%</span>
          <span>Kinematic Disassembly Displacement</span>
        </div>
        <span className="text-[11px] font-mono text-studio-accent font-medium">
          Z-Stackup Î” = {(progress01 * 48.0).toFixed(1)} mm
        </span>
      </div>
    </div>
  );
};
