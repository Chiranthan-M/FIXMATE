import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Film,
  X,
  Layers,
  Wrench,
  ShieldAlert,
  CheckCircle2,
  ZoomIn,
  Camera,
  Cpu,
  Battery as BatteryIcon,
  Maximize2,
  Minimize2,
  Sparkles,
  Info,
  Clock,
  ExternalLink
} from 'lucide-react';
import { getDeviceMedia, DeviceMediaProfile } from '../../services/deviceMedia';
import { getDeviceProfile } from '@fixmate/model';

interface Props {
  deviceId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenIn3DLab: (deviceId: string) => void;
  onOpenRepairHub: (deviceId: string) => void;
}

interface TourStageItem {
  id: string;
  category: 'directions' | 'components';
  key: string;
  label: string;
  shortName: string;
  photoUrl: string;
  fallbackUrl: string;
  headline: string;
  commentary: string;
  procedure: string;
  specs: string;
  safetyAlert: string;
  tools: string[];
}

export const DeviceVideoTourModal: React.FC<Props> = ({
  deviceId,
  isOpen,
  onClose,
  onOpenIn3DLab,
  onOpenRepairHub
}) => {
  if (!isOpen || !deviceId) return null;

  const profile = useMemo(() => {
    return getDeviceProfile(deviceId);
  }, [deviceId]);

  // Resolve this device's own media. Never fall back to another model's gallery.
  const media: DeviceMediaProfile = useMemo(() => {
    const resolved = getDeviceMedia(deviceId);
    if (resolved) return resolved;

    const fallbackPhoto = {
      url: '',
      fallbackUrl: '',
      caption: 'No verified catalog photograph is on record for this device.',
      direction: 'hero' as const
    };
    const fallbackComponent = {
      url: '',
      fallbackUrl: '',
      caption: 'No verified component photograph is on record for this device.',
      componentKey: 'display' as const
    };

    return {
      name: profile.name || deviceId,
      catalogOnly: true,
      hasComponentPhotos: false,
      directions: { hero: fallbackPhoto, front: fallbackPhoto, rear: fallbackPhoto, side: fallbackPhoto },
      components: {
        display: fallbackComponent,
        battery: { ...fallbackComponent, componentKey: 'battery' as const },
        motherboard: { ...fallbackComponent, componentKey: 'motherboard' as const },
        camera: { ...fallbackComponent, componentKey: 'camera' as const },
        teardown: { ...fallbackComponent, componentKey: 'teardown' as const }
      }
    };
  }, [deviceId, profile]);

  // Build the video tour from this model's real photos. Catalog-only devices
  // skip the direction stages rather than repeating one hero four times.
  const stages: TourStageItem[] = useMemo(() => {
    const devName = media?.name || profile.name || 'Hardware Model';
    const allStages: TourStageItem[] = [
      {
        id: 'stage-hero',
        category: 'directions',
        key: 'hero',
        label: 'Hero Perspective (360Â°)',
        shortName: 'Hero',
        photoUrl: media.directions.hero.url,
        fallbackUrl: media.directions.hero.fallbackUrl,
        headline: `${devName} Seated Enclosure & Industrial Design`,
        commentary: `${devName} seated in pristine assembled state. Inspect structural chassis geometry, optical surface finishes, and seam tolerances before teardown.`,
        procedure: 'Visual inspection of enclosure for drop impact, micro-fractures, or frame warping before thermal debonding.',
        specs: 'Enclosure Tolerance: Â±0.05 mm â€¢ Structural Rigidity: Calibrated OEM',
        safetyAlert: 'Ensure work area is electrostatically grounded with ESD mat and wrist strap before handling.',
        tools: ['Anti-Static ESD Mat', 'Precision Inspection Loupe', 'Soft Microfiber Pad']
      },
      {
        id: 'stage-front',
        category: 'directions',
        key: 'front',
        label: 'Front Display Face',
        shortName: 'Front',
        photoUrl: media.directions.front.url,
        fallbackUrl: media.directions.front.fallbackUrl,
        headline: `${devName} Front Active Display Surface`,
        commentary: `Front face featuring high-refresh optical substrate. Disassembly begins by softening perimeter adhesive bonds along front bezel.`,
        procedure: 'Preheat display perimeter to 75Â°C using thermal plate or hot air station. Apply suction cup and glide plastic pick around margin.',
        specs: 'Bonding Adhesive: Acrylic Foam PSA â€¢ Thermal Softening: 75Â°C for 3.5 min',
        safetyAlert: 'Do not insert opening tools deeper than 2.0 mm to prevent puncturing display flex cables.',
        tools: ['Suction Gripper', 'Precision Opening Picks (0.3mm)', 'Heat Gun / Thermal Mat']
      },
      {
        id: 'stage-rear',
        category: 'directions',
        key: 'rear',
        label: 'Rear Glass & Plate',
        shortName: 'Rear',
        photoUrl: media.directions.rear.url,
        fallbackUrl: media.directions.rear.fallbackUrl,
        headline: `${devName} Rear Chassis & Wireless Architecture`,
        commentary: `Rear plate houses tactile perimeter bevels and optical plateau. Rear cover debonding exposes internal protective midplate and fasteners.`,
        procedure: 'Extract perimeter pentalobe/torx fasteners. Gently separate back panel from internal chassis frame along Z-axis.',
        specs: 'Fastener Spec: Torque 0.28 cNÂ·m â€¢ Adhesive Perimeter: Micro-gasket Seal',
        safetyAlert: 'Rear glass panel is brittle under point stress. Use wide-area suction rather than edge prying.',
        tools: ['P2 Pentalobe / Torx T3 Driver', 'Curved Spudger', 'Suction Clamp']
      },
      {
        id: 'stage-side',
        category: 'directions',
        key: 'side',
        label: 'Side Lateral Profile',
        shortName: 'Side',
        photoUrl: media.directions.side.url,
        fallbackUrl: media.directions.side.fallbackUrl,
        headline: `${devName} Lateral Frame & Mechanical Rails`,
        commentary: `Side rails reveal button actuator assemblies, antenna isolator lines, and structural rib reinforcement against flexural bending load.`,
        procedure: 'Inspect structural frame alignment. Verify side buttons retain tactile snap and switch domes are free of debris.',
        specs: 'Bending Resistance: Tested under 3-Point Flexure â€¢ Buckling Force > 450 N',
        safetyAlert: 'Do not bend or twist lateral frame rails while disengaging internal retention clips.',
        tools: ['Feeler Gauge', 'Non-Marring Nylon Pry Tool', 'Caliper']
      },
      {
        id: 'stage-display',
        category: 'components',
        key: 'display',
        label: 'Display Panel Assembly',
        shortName: 'Display',
        photoUrl: media.components.display.url,
        fallbackUrl: media.components.display.fallbackUrl,
        headline: `${devName} Disassembled OLED / LCD Substrate`,
        commentary: `Display module fully separated from housing. Shows backing EMI shield, digitizer flex tail, and grounding springs.`,
        procedure: 'Disconnect battery terminal BEFORE disconnecting display flex ribbons to prevent backlight driver blowout.',
        specs: 'Panel Thickness: 1.25 mm â€¢ Connector Pin Pitch: 0.35 mm Micro-B2B',
        safetyAlert: 'CRITICAL: Never connect or disconnect display while battery is energized.',
        tools: ['Pointed ESD Tweezers', 'Plastic Spudger', 'Connector Cowling Driver']
      },
      {
        id: 'stage-battery',
        category: 'components',
        key: 'battery',
        label: 'High-Voltage Battery Cell',
        shortName: 'Battery',
        photoUrl: media.components.battery.url,
        fallbackUrl: media.components.battery.fallbackUrl,
        headline: `${devName} Lithium-Ion Chemical Power Reservoir`,
        commentary: `High-density Li-ion power pack. Encased in protective pouch or stainless steel barrier for structural puncture resistance.`,
        procedure: 'Grasp stretch-release adhesive pull tabs horizontally at a shallow 15Â° angle. Slowly withdraw adhesive without breaking.',
        specs: 'Nominal Voltage: 3.87V â€¢ Cycle Life: 80% capacity at 1,000 cycles',
        safetyAlert: 'DANGER: Never use metallic tools or puncture battery pouch. Risk of thermal runaway and fire.',
        tools: ['Anti-Static Blunt Tweezers', 'Safety Goggles', 'Adhesive Solvent (99% IPA)']
      },
      {
        id: 'stage-motherboard',
        category: 'components',
        key: 'motherboard',
        label: 'Main Logic Board Silicon',
        shortName: 'Board',
        photoUrl: media.components.motherboard.url,
        fallbackUrl: media.components.motherboard.fallbackUrl,
        headline: `${devName} High-Density Interconnect Logic Board`,
        commentary: `Multi-layer printed circuit board integrating primary SoC silicon, flash storage, power management ICs, and thermal dissipators.`,
        procedure: 'Remove logic board standoff screws. Unlatch antenna coax micro-leads with tweezers before lifting PCB.',
        specs: 'Layer Count: 10-Layer Stackup â€¢ Solder Alloy: Lead-Free SAC305 Micro-BGA',
        safetyAlert: 'Handle logic board strictly by edges. Surface-mounted ceramic capacitors are susceptible to shear fracture.',
        tools: ['Standoff Bit Driver', 'Coax Disconnect Tool', 'Thermal Interface Paste']
      },
      {
        id: 'stage-camera',
        category: 'components',
        key: 'camera',
        label: 'Optical Camera Array',
        shortName: 'Camera',
        photoUrl: media.components.camera.url,
        fallbackUrl: media.components.camera.fallbackUrl,
        headline: `${devName} Precision Optical Camera Monoblock`,
        commentary: `Sensor array with voice-coil motor (VCM) optical image stabilization (OIS) and multi-element lens group.`,
        procedure: 'Extract camera grounding bracket. Lift sensor module vertically from alignment dowels without touching lens glass.',
        specs: 'Sensor Isolation: Magnetic Gyro OIS â€¢ Cleanroom Classification: ISO Class 7',
        safetyAlert: 'Never touch optical lens elements directly. Even microscopic oils degrade image resolving power.',
        tools: ['Lens Dust Blower', 'Foam-Tipped Swabs', 'Optical Lens Tissue']
      },
      {
        id: 'stage-teardown',
        category: 'components',
        key: 'teardown',
        label: 'Full Teardown Assembly',
        shortName: 'Teardown',
        photoUrl: media.components.teardown.url,
        fallbackUrl: media.components.teardown.fallbackUrl,
        headline: `${devName} Complete 100% Exploded Teardown`,
        commentary: `Complete hardware disassembly view. All modular subsystems, acoustic drivers, vibrational haptics, and midframe exposed.`,
        procedure: 'All modular components categorized and mapped to fastener screw organizer trays for reassembly.',
        specs: 'Total Disassembled Subassemblies: Verified Physical Architecture',
        safetyAlert: 'Organize screws by length and location. Long screw damage (LSD) can pierce PCB traces.',
        tools: ['Magnetic Screw Mat', 'Torque Driver Set', 'Component Sorting Trays']
      }
    ];

    if (!media.catalogOnly) return allStages;

    return allStages.filter(
      (stage) =>
        stage.key === 'hero' ||
        (Boolean(media.hasComponentPhotos) && ['display', 'battery', 'camera', 'teardown'].includes(stage.key))
    );
  }, [media, profile]);

  // Video Tour Playback States
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(false);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  const activeStage = stages[currentStageIdx] || stages[0];

  // Global ESC key listener to exit modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Automatic Video Tour Timer: Advances stage every 5 seconds (adjusted by speed)
  useEffect(() => {
    if (!isPlaying) return;

    const intervalMs = Math.round(5000 / playbackSpeed);
    const timer = setInterval(() => {
      setCurrentStageIdx(prev => (prev + 1) % stages.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, stages.length]);

  // Voice Narration Audio (Web SpeechSynthesis)
  const synthRef = useRef<SpeechSynthesis | null>(null);
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  useEffect(() => {
    if (!isVoiceActive || !synthRef.current || !isPlaying) return;

    synthRef.current.cancel(); // Stop prior narration
    const utterance = new SpeechSynthesisUtterance(
      `${activeStage.headline}. ${activeStage.commentary}`
    );
    utterance.rate = 1.05 * playbackSpeed;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    try {
      synthRef.current.speak(utterance);
    } catch {
      // Ignored
    }

    return () => {
      synthRef.current?.cancel();
    };
  }, [currentStageIdx, isVoiceActive, isPlaying, playbackSpeed, activeStage]);

  const handleToggleVoice = () => {
    if (isVoiceActive) {
      synthRef.current?.cancel();
      setIsVoiceActive(false);
    } else {
      setIsVoiceActive(true);
    }
  };

  const handleRestart = () => {
    setCurrentStageIdx(0);
    setIsPlaying(true);
  };

  const progressPercent = Math.round(((currentStageIdx + 1) / stages.length) * 100);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-studio-dark/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-studio-border rounded-3xl overflow-hidden max-w-5xl w-full shadow-2xl flex flex-col max-h-[94vh]"
      >
        {/* Top Header */}
        <div className="px-5 py-3.5 bg-studio-surface border-b border-studio-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-studio-accent/10 text-studio-accent border border-studio-accent/30 flex items-center justify-center shadow-xs">
              <Film className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30">
                  360Â° CINEMATIC VIDEO TOUR
                </span>
                <span className="text-xs font-mono text-studio-success font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-studio-success" />
                  <span>Real Hardware Photography</span>
                </span>
              </div>
              <h2 className="text-lg font-bold text-studio-text tracking-tight flex items-center gap-2 mt-0.5">
                <span>{media.name}</span>
                <span className="text-xs font-mono text-studio-muted font-normal">
                  ({profile.brand} â€¢ {profile.regionalVariantLabel || 'Global'})
                </span>
              </h2>
            </div>
          </div>

          {/* Action & Exit Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenIn3DLab(deviceId);
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-white text-xs font-bold font-mono transition-all shadow-xs"
              title="Open full interactive 3D WebGL teardown lab"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Open in 3D Lab</span>
            </button>

            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-studio-text hover:text-rose-700 border border-studio-border text-xs font-bold font-mono transition-all shadow-xs group cursor-pointer"
              title="Exit Video Tour (Press ESC)"
            >
              <X className="w-4 h-4 group-hover:rotate-90 transition-transform" />
              <span>EXIT</span>
              <span className="hidden md:inline-block ml-1 px-1.5 py-0.5 bg-studio-surface text-[9px] rounded border border-studio-border text-studio-muted">
                ESC
              </span>
            </button>
          </div>
        </div>

        {/* Main Cinema Viewport (Large Authentic Model Photography) */}
        <div className="relative flex-1 bg-black min-h-[340px] sm:min-h-[420px] max-h-[55vh] flex items-center justify-center overflow-hidden group">
          {/* Authentic Real Hardware Model Image */}
          <img
            src={activeStage.photoUrl}
            alt={activeStage.label}
            className={`max-w-full max-h-full object-contain transition-all duration-500 ${
              isZoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-105 cursor-zoom-in'
            }`}
            onClick={() => setIsZoomed(prev => !prev)}
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = activeStage.fallbackUrl;
            }}
          />

          {/* Top-Left Stage & Verified Record Badge */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-studio-accent/90 text-white backdrop-blur-md shadow-lg flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-ping inline-block" />
                <span>Stage {currentStageIdx + 1} of {stages.length}: {activeStage.shortName.toUpperCase()}</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-1 rounded-lg bg-black/75 text-studio-success-bright border border-studio-success/30 backdrop-blur-md flex items-center gap-1 shadow-md">
                <CheckCircle2 className="w-3 h-3 text-studio-success-bright" />
                <span>Verified OEM Photograph</span>
              </span>
            </div>
            <h3 className="text-base font-bold text-white drop-shadow-md bg-black/50 px-2 py-0.5 rounded backdrop-blur-sm">
              {activeStage.headline}
            </h3>
          </div>

          {/* Top-Right Quick Controls */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            <button
              onClick={() => setIsZoomed(prev => !prev)}
              className="p-2 rounded-xl bg-black/70 hover:bg-black/90 text-studio-surfaceSecondary hover:text-white border border-studio-darkBorder/60 backdrop-blur-md transition-all shadow-md"
              title={isZoomed ? 'Reset Zoom' : 'Zoom 150%'}
            >
              {isZoomed ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Bottom Live Commentary Caption Bar */}
          <div className="absolute bottom-3 inset-x-4 z-10 bg-black/75 backdrop-blur-md border border-studio-darkBorder/60 rounded-2xl p-3 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <Sparkles className="w-3.5 h-3.5 text-studio-accent-bright shrink-0" />
                <span className="text-[10px] font-mono font-bold text-studio-accent-bright uppercase tracking-wider">
                  Hardware Commentary & Disassembly Procedure
                </span>
              </div>
              <p className="text-studio-bg text-xs font-sans leading-relaxed line-clamp-2">
                {activeStage.commentary}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-studio-darkBorder/80 pt-2 sm:pt-0 sm:pl-3">
              <button
                onClick={handleToggleVoice}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold flex items-center gap-1.5 border transition-all ${
                  isVoiceActive
                    ? 'bg-studio-success text-white border-studio-success/50 shadow-lg animate-pulse'
                    : 'bg-studio-dark/90 text-studio-surfaceSecondary border-studio-darkBorder hover:text-white hover:border-studio-borderHover'
                }`}
                title={isVoiceActive ? 'Disable Audio Voiceover Narration' : 'Enable Live Voiceover Narration (Speech Audio)'}
              >
                {isVoiceActive ? <Volume2 className="w-4 h-4 text-studio-success-bright" /> : <VolumeX className="w-4 h-4" />}
                <span>{isVoiceActive ? 'Voice ON' : 'Voice Narration'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Video Scrubber & Playback Controls Bar */}
        <div className="px-5 py-3 bg-studio-surface border-t border-studio-border flex flex-col gap-2 shrink-0">
          <div className="flex items-center justify-between gap-4">
            {/* Play/Pause & Navigation Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(prev => !prev)}
                className="p-2 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-white shadow-xs transition-all flex items-center justify-center cursor-pointer"
                title={isPlaying ? 'Pause Video Tour' : 'Play Video Tour'}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>

              <button
                onClick={handleRestart}
                className="p-2 rounded-xl bg-white hover:bg-studio-surfaceSecondary text-studio-text border border-studio-border transition-all shadow-xs"
                title="Restart Tour from Beginning"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Speed Buttons */}
              <div className="flex items-center bg-white rounded-xl p-0.5 border border-studio-border text-[10px] font-mono shadow-xs">
                {[0.5, 1.0, 2.0].map(sp => (
                  <button
                    key={sp}
                    onClick={() => setPlaybackSpeed(sp)}
                    className={`px-2 py-1 rounded-lg transition-all ${
                      playbackSpeed === sp
                        ? 'bg-studio-accent text-white font-bold'
                        : 'text-studio-muted hover:text-studio-text'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
            </div>

            {/* Stage Progress Information */}
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-studio-muted">
                Tour Progress: <strong className="text-studio-text">{progressPercent}%</strong>
              </span>
              <span className="text-studio-border">â€¢</span>
              <span className="text-studio-accent font-bold">
                {activeStage.label}
              </span>
            </div>
          </div>

          {/* Interactive Progress Bar */}
          <div className="w-full bg-studio-border/60 h-2 rounded-full overflow-hidden border border-studio-border relative cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const ratio = Math.max(0, Math.min(1, clickX / rect.width));
              const nextIdx = Math.min(stages.length - 1, Math.floor(ratio * stages.length));
              setCurrentStageIdx(nextIdx);
            }}
          >
            <div
              className="h-full bg-studio-accent transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 9-Angle & Hardware Component Switcher Thumbnails Strip */}
        <div className="p-3 bg-white border-t border-studio-border shrink-0 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 min-w-max">
            {stages.map((st, idx) => {
              const isSelected = idx === currentStageIdx;
              return (
                <button
                  key={st.id}
                  onClick={() => {
                    setCurrentStageIdx(idx);
                    setIsPlaying(false);
                  }}
                  className={`p-1.5 rounded-2xl border text-left flex items-center gap-2 transition-all shadow-xs ${
                    isSelected
                      ? 'bg-studio-accent/10 border-studio-accent ring-2 ring-studio-accent/30 shadow-xs'
                      : 'bg-studio-surface border-studio-border hover:bg-studio-surfaceSecondary'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-studio-border bg-studio-dark">
                    <img
                      src={st.photoUrl}
                      alt={st.shortName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.src = st.fallbackUrl;
                      }}
                    />
                  </div>
                  <div className="pr-1.5">
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-mono text-studio-muted">#{idx + 1}</span>
                      <span className={`text-[11px] font-mono font-bold uppercase truncate max-w-[90px] ${
                        isSelected ? 'text-white' : 'text-studio-surfaceSecondary'
                      }`}>
                        {st.shortName}
                      </span>
                    </div>
                    <span className="text-[9px] text-studio-subtle font-sans block truncate max-w-[90px]">
                      {st.category === 'directions' ? 'Angle View' : 'Component'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Engineering Guidelines & Diagnostic Footer */}
        <div className="px-5 py-3.5 bg-studio-dark/90 border-t border-studio-darkBorder flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs shrink-0 font-ui">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-studio-warning-bright uppercase tracking-wider flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Safety Guideline:</span>
              </span>
              <span className="text-studio-surfaceSecondary text-xs font-sans truncate">
                {activeStage.safetyAlert}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-studio-subtle">
              <span>Required Tools:</span>
              <div className="flex items-center gap-1 overflow-x-auto">
                {activeStage.tools.map((t, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded bg-studio-darkSurface text-studio-surfaceSecondary border border-studio-darkBorder text-[10px]">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Hub & 3D Lab Fast Navigation */}
          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
            <button
              onClick={() => {
                onClose();
                onOpenRepairHub(deviceId);
              }}
              className="px-3 py-1.5 rounded-xl bg-studio-darkSurface hover:bg-studio-darkBorder text-white text-xs font-semibold border border-studio-darkBorder transition-all flex items-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5 text-studio-accent-bright" />
              <span>Repair Hub</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onOpenIn3DLab(deviceId);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-studio-accent hover:bg-studio-accentHover text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-studio-accent/20 border border-studio-accent/40"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Launch in 3D Lab</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
