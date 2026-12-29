import React from 'react';
import { Play, Pause, RotateCcw, FastForward, Rewind, Sparkles, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { audioEngine } from '../../renderer/audio';

interface Props {
  progress01: number;
  setProgress01: (val: number | ((prev: number) => number)) => void;
  isTourPlaying: boolean;
  setIsTourPlaying: (playing: boolean | ((prev: boolean) => boolean)) => void;
  tourSpeed: number;
  setTourSpeed: (speed: number) => void;
  onReset: () => void;
}

export const TransportBar: React.FC<Props> = ({
  progress01,
  setProgress01,
  isTourPlaying,
  setIsTourPlaying,
  tourSpeed,
  setTourSpeed,
  onReset
}) => {
  const percent = Number((progress01 * 100).toFixed(1));

  const handleTogglePlay = () => {
    audioEngine.playPrecisionClick();
    setIsTourPlaying(prev => !prev);
  };

  const handleStepBack = () => {
    audioEngine.playPrecisionClick();
    setIsTourPlaying(false);
    setProgress01(p => Math.max(0, Number((p - 0.05).toFixed(2))));
  };

  const handleStepForward = () => {
    audioEngine.playPrecisionClick();
    setIsTourPlaying(false);
    setProgress01(p => Math.min(1.0, Number((p + 0.05).toFixed(2))));
  };

  return (
    <div className="bg-white border-t border-studio-border px-6 py-3 select-none flex items-center justify-between gap-6 z-30 shadow-sm overflow-x-auto">
      {/* Playback Transport Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleTogglePlay}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-xs transition-colors shadow-sm ${
            isTourPlaying
              ? 'bg-studio-warning text-white shadow-studio-warning/20'
              : 'bg-studio-accent text-white hover:bg-studio-accentHover'
          }`}
        >
          {isTourPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{isTourPlaying ? 'Pause Tour' : 'Start Tour'}</span>
        </button>

        <button
          onClick={handleStepBack}
          title="Step back 5% (Shift + Left Arrow)"
          className="p-2 rounded-lg bg-studio-surface hover:bg-studio-border/50 border border-studio-border text-studio-text transition-colors"
        >
          <Rewind className="w-4 h-4" />
        </button>

        <button
          onClick={handleStepForward}
          title="Step forward 5% (Shift + Right Arrow)"
          className="p-2 rounded-lg bg-studio-surface hover:bg-studio-border/50 border border-studio-border text-studio-text transition-colors"
        >
          <FastForward className="w-4 h-4" />
        </button>

        <button
          onClick={onReset}
          title="Reset assembly to 0% (Key 0)"
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-studio-surface hover:bg-studio-border/50 border border-studio-border text-studio-text text-xs font-medium transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-studio-muted" />
          <span>Reset</span>
        </button>

        {/* Tour Speed Selector */}
        <div className="flex items-center gap-1 bg-studio-surface border border-studio-border p-1 rounded-lg text-xs font-mono">
          {[0.5, 1.0, 2.0].map(speed => (
            <button
              key={speed}
              onClick={() => {
                audioEngine.playPrecisionClick();
                setTourSpeed(speed);
              }}
              className={`px-2 py-0.5 rounded transition-colors ${
                tourSpeed === speed
                  ? 'bg-white text-studio-text font-bold shadow-sm'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
            >
              {speed}Ã—
            </button>
          ))}
        </div>
      </div>

      {/* Master Kinematic Scrubber Slider */}
      <div className="flex-1 flex flex-col gap-1 max-w-2xl">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-studio-text flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-studio-accent" />
            <span>Exploded Assembly Timeline</span>
          </span>
          <span className="font-mono font-bold text-studio-accent text-sm">
            {percent.toFixed(1)}%
          </span>
        </div>
        <input
          data-testid="kinematic-scrubber"
          id="kinematic-scrubber"
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={progress01}
          onChange={(e) => {
            setIsTourPlaying(false);
            setProgress01(Number(e.target.value));
          }}
          className="w-full h-2 bg-studio-surface border border-studio-border rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between items-center gap-1.5 pt-1">
          {[
            { label: '0% Assembled', progress: 0.0 },
            { label: '25% Exterior', progress: 0.25 },
            { label: '50% Chassis', progress: 0.50 },
            { label: '75% Subsystems', progress: 0.75 },
            { label: '100% Exploded', progress: 1.0 }
          ].map(lvl => {
            const isActive = Math.abs(progress01 - lvl.progress) < 0.08;
            return (
              <button
                key={lvl.label}
                onClick={() => {
                  audioEngine.playPrecisionClick();
                  setIsTourPlaying(false);
                  setProgress01(lvl.progress);
                }}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all ${
                  isActive
                    ? 'bg-studio-accent text-white font-medium shadow-sm'
                    : 'text-studio-muted hover:text-studio-text hover:bg-studio-surface'
                }`}
              >
                {lvl.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Indicator & Fullscreen Button matching moodboard */}
      <div className="flex items-center gap-3">
        {/* Step Indicator Pill (- 1/10 >) */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-studio-surface border border-studio-border text-xs font-mono font-semibold text-studio-text">
          <button
            onClick={handleStepBack}
            className="hover:text-studio-accent transition-colors"
            title="Previous step"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span>{Math.max(1, Math.round(progress01 * 10))}/10</span>
          <button
            onClick={handleStepForward}
            className="hover:text-studio-accent transition-colors"
            title="Next step"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Fullscreen Button */}
        <button
          onClick={() => {
            if (document.fullscreenElement) {
              document.exitFullscreen();
            } else {
              document.documentElement.requestFullscreen();
            }
          }}
          title="Toggle Fullscreen"
          className="p-2 rounded-xl bg-studio-surface hover:bg-studio-border/50 border border-studio-border text-studio-muted hover:text-studio-text transition-colors"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
