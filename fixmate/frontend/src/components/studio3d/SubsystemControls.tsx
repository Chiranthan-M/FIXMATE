import React from 'react';
import {
  Layers,
  Battery,
  Camera,
  Cpu,
  Zap,
  Volume2,
  Activity,
  Box,
  Eye,
  Scissors
} from 'lucide-react';
import type { SubsystemGroup, FixMateFrame } from '@fixmate/model';
import { audioEngine } from '../../renderer/audio';

interface Props {
  focusedSubsystem: SubsystemGroup | null;
  setFocusedSubsystem: (group: SubsystemGroup | null) => void;
  cutaway: boolean;
  setCutaway: (cutaway: boolean) => void;
  currentFrame: FixMateFrame;
  accentColor: string;
}

export const SubsystemControls: React.FC<Props> = ({
  focusedSubsystem,
  setFocusedSubsystem,
  cutaway,
  setCutaway,
  currentFrame,
  accentColor
}) => {
  const subsystems: { id: SubsystemGroup; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'display', label: 'Display Assembly', icon: Layers },
    { id: 'battery', label: 'Battery System', icon: Battery },
    { id: 'camera', label: 'Camera Array', icon: Camera },
    { id: 'motherboard', label: 'Motherboard', icon: Cpu },
    { id: 'charging', label: 'Charging Port', icon: Zap },
    { id: 'speaker', label: 'Acoustics', icon: Volume2 },
    { id: 'sensors', label: 'Sensors & Haptics', icon: Activity },
    { id: 'frame', label: 'Chassis Frame', icon: Box }
  ];

  const handleSelect = (sub: SubsystemGroup) => {
    audioEngine.playPrecisionClick();
    if (focusedSubsystem === sub) {
      setFocusedSubsystem(null);
    } else {
      setFocusedSubsystem(sub);
    }
  };

  const handleReset = () => {
    audioEngine.playPrecisionClick();
    setFocusedSubsystem(null);
  };

  const handleToggleCutaway = () => {
    audioEngine.playPrecisionClick();
    setCutaway(!cutaway);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 select-none">
      <div className="flex items-center gap-1.5 p-1 bg-white/95 border border-studio-border rounded-xl backdrop-blur-md shadow-sm">
        {subsystems.filter(s => (currentFrame.subsystems[s.id]?.totalParts ?? 0) > 0).map(({ id, label, icon: Icon }) => {
          const isSelected = focusedSubsystem === id;
          const metric = currentFrame.subsystems[id];
          return (
            <button
              key={id}
              onClick={() => handleSelect(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isSelected
                  ? 'bg-studio-accent text-white shadow-sm'
                  : 'text-studio-text hover:bg-studio-surface'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
              {metric && metric.maxDisplacementMm > 0 && (
                <span className={`text-[10px] font-mono px-1 rounded ${
                  isSelected ? 'bg-white/25 text-white' : 'bg-studio-surface text-studio-muted border border-studio-border'
                }`}>
                  {metric.maxDisplacementMm.toFixed(0)}mm
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Show All / Reset Button */}
      {focusedSubsystem && (
        <button
          onClick={handleReset}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-studio-border text-studio-text hover:bg-studio-surface transition-colors shadow-sm"
        >
          <Eye className="w-3.5 h-3.5 text-studio-muted" />
          <span>Show All</span>
        </button>
      )}

      {/* Shell Cutaway Button */}
      <button
        onClick={handleToggleCutaway}
        title="Cutaway Mode: Only opens profile-defined enclosure shell pieces"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors shadow-sm ${
          cutaway
            ? 'bg-studio-warning text-white border-studio-warning'
            : 'bg-white border-studio-border text-studio-text hover:bg-studio-surface'
        }`}
      >
        <Scissors className="w-3.5 h-3.5" />
        <span>Cutaway {cutaway ? 'ON' : 'OFF'}</span>
      </button>
    </div>
  );
};
