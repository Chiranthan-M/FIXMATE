import React from 'react';
import { Camera, Smartphone, MoveRight, ArrowUp, ArrowDown, FlipHorizontal, Eye, Box } from 'lucide-react';
import { audioEngine } from '../../renderer/audio';

export type CameraPresetType = 'hero' | 'front' | 'rear' | 'side' | 'top' | 'bottom' | 'internal' | 'exploded' | 'component';

interface Props {
  cameraPreset: CameraPresetType;
  setCameraPreset: (preset: CameraPresetType) => void;
}

export const CameraControls: React.FC<Props> = ({ cameraPreset, setCameraPreset }) => {
  const presets: { id: CameraPresetType; label: string; key: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'hero', label: '3/4', key: '1', icon: Camera },
    { id: 'front', label: 'Front', key: '2', icon: Smartphone },
    { id: 'rear', label: 'Back', key: '3', icon: FlipHorizontal },
    { id: 'side', label: 'Side', key: '4', icon: MoveRight },
    { id: 'top', label: 'Top', key: '5', icon: ArrowUp },
    { id: 'bottom', label: 'Bottom', key: '6', icon: ArrowDown },
    { id: 'internal', label: 'Internal', key: '7', icon: Eye },
    { id: 'exploded', label: 'Exploded', key: '8', icon: Box },
  ];

  const handleSelect = (id: CameraPresetType) => {
    audioEngine.playPrecisionClick();
    setCameraPreset(id);
  };

  return (
    <div className="flex shrink-0 items-center gap-1 p-1 bg-white/95 border border-studio-border rounded-xl select-none backdrop-blur-md shadow-sm">
      {presets.map(({ id, label, key, icon: Icon }) => {
        const isActive = cameraPreset === id;
        return (
          <button
            key={id}
            onClick={() => handleSelect(id)}
            title={`Select ${label} camera view (Hotkey: ${key})`}
            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-studio-accent text-white shadow-sm'
                : 'text-studio-text hover:bg-studio-surface'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{label}</span>
            <span className={`text-[10px] font-mono px-1 rounded ${
              isActive ? 'bg-white/25 text-white' : 'bg-studio-surface text-studio-muted border border-studio-border'
            }`}>
              {key}
            </span>
          </button>
        );
      })}
    </div>
  );
};
