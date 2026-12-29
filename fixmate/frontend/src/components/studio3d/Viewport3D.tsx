import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { FixMateStudioScene } from '../../renderer/scene';
import type { DeviceProfile, FixMateFrame, ComponentDefinition } from '@fixmate/model';
import {
  Compass,
  Play,
  Pause,
  RotateCw,
  RotateCcw,
  FastForward,
  Film,
  Eye,
  EyeOff,
  Layers,
  Wrench,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Maximize2,
  Minimize2,
  Camera,
  ZoomIn,
  Volume2,
  VolumeX,
  BookOpen,
  ShieldAlert,
  Info,
  FileText,
  ImageOff,
  Cpu,
  Battery as BatteryIcon,
  Sliders,
  Box
} from 'lucide-react';
import { getDeviceMedia } from '../../services/deviceMedia';
import { getDraftlySequenceForDevice, getFrameForProgress, DraftlySequence, DraftlyFrame } from '../../services/draftlyScrubber';
import { CameraPresetType } from './CameraControls';
import { studioColors } from '../../design-system';
import { readStudioThemeColor } from '../../design-system/theme';

interface Props {
  profile: DeviceProfile;
  currentFrame: FixMateFrame;
  cameraPreset: CameraPresetType;
  selectedComponentId: string | null;
  onSelectComponent: (id: string | null) => void;
  onHoverComponent: (id: string | null) => void;
  accentColor: string;
  isTourPlaying: boolean;
  diagnosticStatuses?: Record<string, string>;
  isolatedComponentId?: string | null;
  /** Hides orbit/view/photo chrome for embedded presentations. */
  showChrome?: boolean;
  /** Hides projected component labels for clean product presentation. */
  showLabels?: boolean;
  /** Uses the landing-only right-to-left exploded assembly. */
  presentationMode?: boolean;
  /** Renders the studio on a dark stage for the teardown section. */
  darkStage?: boolean;
  /** Horizontal sign that keeps presentation separation moving screen-left. */
  presentationDirection?: number;
  /** Fitted scale for the presentation assembly. */
  presentationScale?: number;
  /** Multiplier for the horizontal layer fan in presentation mode. */
  presentationSpread?: number;
  /** Screen-space nudge that keeps the exploded fan clear of the copy. */
  presentationOffsetX?: number;
  /** Turns the twin toward the pointer for a full-page product stage. */
  pointerTurn?: boolean;
  /** Enables the automatic 360Â° turntable. Defaults to true. */
  autoRotate?: boolean;
  /** Draws the 3D stage over the page instead of a solid studio background. */
  transparentStage?: boolean;
  /** Pulls the camera back for extra presentation breathing room. */
  cameraDistanceScale?: number;
  /** Vertical framing offset as a fraction of camera distance. */
  cameraTargetOffsetFactor?: number;
  /** Shows the legacy bottom part HUD; the studio uses its own repair panel. */
  showPartHud?: boolean;
}

interface ScreenLabel {
  id: string;
  label: string;
  anchorX: number;
  anchorY: number;
  pillX: number;
  pillY: number;
  isVisible: boolean;
  isFocused: boolean;
  isAnchorPointVisible: boolean;
}

export const Viewport3D: React.FC<Props> = ({
  profile,
  currentFrame,
  cameraPreset,
  selectedComponentId,
  onSelectComponent,
  onHoverComponent,
  accentColor,
  isTourPlaying,
  diagnosticStatuses,
  isolatedComponentId,
  showChrome = true,
  showLabels = true,
  presentationMode = false,
  darkStage = false,
  presentationDirection = -1,
  presentationScale = 0.5,
  presentationSpread = 1,
  presentationOffsetX = 0,
  pointerTurn = false,
  autoRotate,
  transparentStage = false,
  cameraDistanceScale = 1,
  cameraTargetOffsetFactor = 0,
  showPartHud = true
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneInstanceRef = useRef<FixMateStudioScene | null>(null);
  const [screenLabels, setScreenLabels] = useState<ScreenLabel[]>([]);
  const lastLabelsRef = useRef<ScreenLabel[]>([]);
  const explodePausedRef = useRef(false);

  // 360Â° Turntable Mode State
  const [isTurntableActive, setIsTurntableActive] = useState<boolean>(autoRotate ?? true);
  const [turntableSpeed, setTurntableSpeed] = useState<number>(1.0);
  const [turntableDir, setTurntableDir] = useState<number>(1); // 1 = CW, -1 = CCW
  const [isPartIsolated, setIsPartIsolated] = useState<boolean>(false);
  const [isPhotoExpanded, setIsPhotoExpanded] = useState<boolean>(false);
  const [showPhotoRef, setShowPhotoRef] = useState<boolean>(false);
  const [showBottomPhotoRef, setShowBottomPhotoRef] = useState<boolean>(true);
  const [isVoiceNarratorActive, setIsVoiceNarratorActive] = useState<boolean>(false);
  const [showExplanationPanel, setShowExplanationPanel] = useState<boolean>(true);
  const [isExplanationCollapsed, setIsExplanationCollapsed] = useState<boolean>(false);
  const [isPhotoPresenterCollapsed, setIsPhotoPresenterCollapsed] = useState<boolean>(false);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);

  // ESC key listener to exit expanded photo reference modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isPhotoExpanded) {
        setIsPhotoExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPhotoExpanded]);

  // Draftly-Style Frame Scrubbing Mode (https://www.draftly.space/)
  const [draftlyMode, setDraftlyMode] = useState<'3d' | 'hybrid' | 'draftly'>('3d');
  const modeIs = (mode: '3d' | 'hybrid' | 'draftly') => draftlyMode === mode;
  const showOrbitControls = modeIs('3d');
  const draftlySequence = useMemo(() => getDraftlySequenceForDevice(profile.id), [profile.id]);
  const activeDraftlyFrame = useMemo(() => {
    return getFrameForProgress(draftlySequence, currentFrame.progress01);
  }, [draftlySequence, currentFrame.progress01]);

  // Active tour explanation reference
  const tourExplanation = currentFrame.tour.explanation;

  // Web Speech API Voiceover commentary
  const lastSpokenStageRef = useRef<number | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (!isTourPlaying || !isVoiceNarratorActive) {
      window.speechSynthesis.cancel();
      lastSpokenStageRef.current = null;
      return;
    }

    const stageNumber = currentFrame.tour.stageNumber || currentFrame.tour.explanation?.stageNumber;
    if (stageNumber && stageNumber !== lastSpokenStageRef.current) {
      window.speechSynthesis.cancel();
      lastSpokenStageRef.current = stageNumber;

      const expl = currentFrame.tour.explanation;
      if (expl) {
        const textToSpeak = `${expl.headline}. ${expl.fullExplanation}. Note: ${expl.serviceGuidelines}`;
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.rate = 1.05;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [isTourPlaying, isVoiceNarratorActive, currentFrame.tour.stageNumber, currentFrame.tour.explanation]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const deviceMedia = useMemo(() => getDeviceMedia(profile.id), [profile.id]);

  // Prefer the device's own verified catalog photograph. The local manifest
  // returns undefined only when no image exists, which keeps the honest
  // placeholder instead of borrowing another model's picture.
  const activeDevicePhoto = useMemo(() => {
    const hero = deviceMedia?.directions.hero;
    return {
      name: deviceMedia?.name || profile.name,
      brand: profile.brand || 'Hardware',
      url: hero?.url || '',
      fallbackUrl: hero?.fallbackUrl || hero?.url || '',
      caption: hero?.caption || `No verified photograph on record for ${profile.name}.`
    };
  }, [deviceMedia, profile]);

  const PHOTO_UI_AVAILABLE = Boolean(activeDevicePhoto.url);
  const PHOTO_MODES_AVAILABLE = PHOTO_UI_AVAILABLE && !deviceMedia?.catalogOnly;

  // Multi-Angle & Hardware Component Live Photo Explorer State
  const [activePhotoCategory, setActivePhotoCategory] = useState<'directions' | 'components'>('directions');
  const [activePhotoKey, setActivePhotoKey] = useState<string>('hero');
  const [userSelectedPhotoKey, setUserSelectedPhotoKey] = useState<string | null>(null);

  // Synchronize photo with tour stage automatically unless overridden by user
  useEffect(() => {
    if (!isTourPlaying) {
      setUserSelectedPhotoKey(null);
      return;
    }
    if (userSelectedPhotoKey) return; // User manually chose a photo

    const stage = currentFrame.tour.stageNumber || 1;
    if (stage === 1) {
      setActivePhotoCategory('directions');
      setActivePhotoKey('front');
    } else if (stage === 2) {
      setActivePhotoCategory('components');
      setActivePhotoKey('battery');
    } else if (stage === 3) {
      setActivePhotoCategory('components');
      setActivePhotoKey('motherboard');
    } else if (stage === 4) {
      setActivePhotoCategory('components');
      setActivePhotoKey('camera');
    }
  }, [isTourPlaying, currentFrame.tour.stageNumber, userSelectedPhotoKey]);

  // Current active photo object resolved from verified local assets and fallbacks
  const currentDisplayedPhoto = useMemo(() => {
    if (!deviceMedia) {
      return {
        url: activeDevicePhoto.url,
        fallbackUrl: activeDevicePhoto.url,
        caption: activeDevicePhoto.caption,
        title: activeDevicePhoto.name
      };
    }

    if (deviceMedia.catalogOnly && !(deviceMedia.hasComponentPhotos && activePhotoCategory === 'components')) {
      return {
        url: deviceMedia.directions.hero.url,
        fallbackUrl: deviceMedia.directions.hero.fallbackUrl,
        caption: deviceMedia.directions.hero.caption,
        title: deviceMedia.name
      };
    }

    if (activePhotoCategory === 'directions') {
      const dir = (activePhotoKey in deviceMedia.directions ? activePhotoKey : 'hero') as 'hero' | 'front' | 'rear' | 'side';
      const item = deviceMedia.directions[dir] || deviceMedia.directions['hero'];
      return {
        url: item.url,
        fallbackUrl: item.fallbackUrl,
        caption: item.caption,
        title: `${deviceMedia.name} (${dir.toUpperCase()} VIEW)`
      };
    } else {
      const comp = (activePhotoKey in deviceMedia.components ? activePhotoKey : 'display') as 'display' | 'battery' | 'motherboard' | 'camera' | 'teardown';
      const item = deviceMedia.components[comp] || deviceMedia.components['display'];
      return {
        url: item.url,
        fallbackUrl: item.fallbackUrl,
        caption: item.caption,
        title: `${deviceMedia.name} (${comp.toUpperCase()} COMPONENT)`
      };
    }
  }, [deviceMedia, activePhotoCategory, activePhotoKey, activeDevicePhoto]);

  // Active selected component metadata
  const selectedComponent = useMemo<ComponentDefinition | undefined>(() => {
    if (!selectedComponentId) return undefined;
    return profile.components.find(c => c.id === selectedComponentId);
  }, [profile, selectedComponentId]);

  // Selected component index for prev/next cycling
  const selectedIndex = useMemo(() => {
    if (!selectedComponentId) return -1;
    return profile.components.findIndex(c => c.id === selectedComponentId);
  }, [profile, selectedComponentId]);

  // Dynamically select top service parts for screen leader line projection
  const labeledComponentIds = useMemo(() => {
    const serviceParts = profile.components.filter(c => c.classification === 'service-part');
    if (serviceParts.length <= 8) return serviceParts.map(c => c.id);
    // Pick well-distributed service parts
    return serviceParts.slice(0, 8).map(c => c.id);
  }, [profile]);

  // Initialize Three.js studio scene
  useEffect(() => {
    if (!containerRef.current) return;

    // Remove any leftover canvas from prior StrictMode mount
    while (containerRef.current.firstChild) {
      containerRef.current.removeChild(containerRef.current.firstChild);
    }

    const studio = new FixMateStudioScene(containerRef.current);
    studio.loadProfile(profile);
    studio.setPointerTurn(pointerTurn);
    studio.setTurntable(
      autoRotate === undefined ? isTurntableActive : autoRotate && !pointerTurn,
      turntableSpeed,
      turntableDir
    );
    studio.setTransparentBackground(transparentStage);
    studio.setCameraDistanceScale(cameraDistanceScale);
    studio.setCameraTargetOffsetFactor(cameraTargetOffsetFactor);
    studio.onComponentClick = (id) => onSelectComponent(id);
    studio.onComponentHover = onHoverComponent;
    studio.onTurntableChange = (active) => setIsTurntableActive(active);

    sceneInstanceRef.current = studio;
    if (typeof window !== 'undefined') {
      (window as any).__studio = studio;
      (window as any).THREE = THREE;
    }

    let animId: number;
    const animate = () => {
      studio.render();
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    // The studio column changes width when the copilot opens or collapses.
    const resizeObserver = new ResizeObserver(() => studio.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      studio.dispose();
      sceneInstanceRef.current = null;
    };
  }, []);

  // Update profile meshes when profile changes
  useEffect(() => {
    if (sceneInstanceRef.current) {
      sceneInstanceRef.current.loadProfile(profile);
      // Selecting a part highlights it in the exploded assembly; the camera
      // stays framed on the whole device instead of jumping into a macro shot.
      sceneInstanceRef.current.setPointerTurn(pointerTurn);
      if (autoRotate !== undefined) {
        sceneInstanceRef.current.setTurntable(autoRotate && !pointerTurn, turntableSpeed, turntableDir);
      } else if (!pointerTurn) {
        sceneInstanceRef.current.setTurntable(isTurntableActive, turntableSpeed, turntableDir);
      }
    }
  }, [profile]);

  // Update camera preset
  useEffect(() => {
    if (sceneInstanceRef.current && !isTourPlaying && !selectedComponentId) {
      sceneInstanceRef.current.setCameraPreset(cameraPreset);
    }
  }, [cameraPreset, isTourPlaying, selectedComponentId]);

  // Keep the landing stage in pointer-led mode without restarting the scene.
  useEffect(() => {
    const studio = sceneInstanceRef.current;
    if (!studio) return;
    studio.setPointerTurn(pointerTurn);
    if (autoRotate !== undefined) {
      const rotating = autoRotate && !pointerTurn;
      studio.setTurntable(rotating, turntableSpeed, turntableDir);
      setIsTurntableActive(rotating);
    }
  }, [pointerTurn, autoRotate, turntableSpeed, turntableDir]);

  useEffect(() => {
    sceneInstanceRef.current?.setCameraDistanceScale(cameraDistanceScale);
    sceneInstanceRef.current?.setCameraTargetOffsetFactor(cameraTargetOffsetFactor);
  }, [cameraDistanceScale, cameraTargetOffsetFactor]);

  // Synchronize 360Â° Turntable Mode toggles with Scene
  const handleToggleTurntable = useCallback(() => {
    if (!sceneInstanceRef.current) return;
    const nextState = !isTurntableActive;
    setIsTurntableActive(nextState);
    sceneInstanceRef.current.setTurntable(nextState, turntableSpeed, turntableDir);
  }, [isTurntableActive, turntableSpeed, turntableDir]);

  const handleChangeSpeed = useCallback((speed: number) => {
    setTurntableSpeed(speed);
    if (sceneInstanceRef.current) {
      sceneInstanceRef.current.setTurntable(isTurntableActive, speed, turntableDir);
    }
  }, [isTurntableActive, turntableDir]);

  const handleToggleDirection = useCallback(() => {
    const nextDir = turntableDir === 1 ? -1 : 1;
    setTurntableDir(nextDir);
    if (sceneInstanceRef.current) {
      sceneInstanceRef.current.setTurntable(isTurntableActive, turntableSpeed, nextDir);
    }
  }, [isTurntableActive, turntableSpeed, turntableDir]);

  // Keep the exploded assembly framed when the selected part changes.
  useEffect(() => {
    if (!sceneInstanceRef.current) return;
    sceneInstanceRef.current.exitPartVideoTurntable();
    sceneInstanceRef.current.setFocusComponent(selectedComponentId);
    setIsPartIsolated(false);
  }, [selectedComponentId]);

  const handleCyclePart = useCallback((direction: 1 | -1) => {
    if (profile.components.length === 0) return;
    if (selectedIndex === -1) {
      onSelectComponent(profile.components[0].id);
      return;
    }
    const nextIdx = (selectedIndex + direction + profile.components.length) % profile.components.length;
    onSelectComponent(profile.components[nextIdx].id);
  }, [profile, selectedIndex, onSelectComponent]);

  const handleExitPartVideo = useCallback(() => {
    onSelectComponent(null);
    if (sceneInstanceRef.current) {
      sceneInstanceRef.current.exitPartVideoTurntable();
    }
    setIsPartIsolated(false);
  }, [onSelectComponent]);

  // Sync evaluated frame transforms and project labels with collision avoidance
  useEffect(() => {
    if (!sceneInstanceRef.current || !containerRef.current) return;

    const studio = sceneInstanceRef.current;
    studio.isTourPlaying = isTourPlaying;

    // Labels must stay still long enough to click. Pause the turntable once per
    // explosion; the user can restart the 360Â° orbit manually afterwards.
    if (!isTourPlaying && currentFrame.progress01 > 0.08 && !explodePausedRef.current) {
      explodePausedRef.current = true;
      studio.setTurntable(false);
    } else if (currentFrame.progress01 < 0.02) {
      explodePausedRef.current = false;
    }

    if (isTourPlaying) {
      studio.setTourCameraPose(currentFrame.tour.cameraPosition, currentFrame.tour.cameraTarget);
    }

    const effectiveIsolation = (!isTourPlaying && isPartIsolated) ? selectedComponentId : (!isTourPlaying ? (isolatedComponentId || null) : null);
    studio.updateFromFrame(currentFrame, accentColor, diagnosticStatuses, effectiveIsolation, presentationMode, presentationDirection, presentationScale, presentationSpread, presentationOffsetX);

    const containerRect = containerRef.current.getBoundingClientRect();
    const midX = containerRect.width / 2;

    const rawLabels: {
      id: string;
      label: string;
      anchorX: number;
      anchorY: number;
      isRight: boolean;
      evalComp: any;
    }[] = [];

    const shouldShowLabels = currentFrame.progress01 > 0.05 || selectedComponentId !== null;
    if (shouldShowLabels) {
      labeledComponentIds.forEach(id => {
        const evalComp = currentFrame.components[id];
        if (!evalComp || !evalComp.isVisible) return;

        const anchorWorld = new THREE.Vector3(
          evalComp.labelAnchorWorld.x,
          evalComp.labelAnchorWorld.y,
          evalComp.labelAnchorWorld.z
        );

        const projected = studio.projectToScreen(anchorWorld);

        const isInViewport =
          projected.inFront &&
          projected.x >= 30 &&
          projected.x <= containerRect.width - 30 &&
          projected.y >= 30 &&
          projected.y <= containerRect.height - 30;

        if (isInViewport && (!currentFrame.focusedSubsystem || evalComp.subsystem === currentFrame.focusedSubsystem)) {
          rawLabels.push({
            id,
            label: evalComp.label,
            anchorX: projected.x,
            anchorY: projected.y,
            isRight: projected.x > midX,
            evalComp
          });
        }
      });
    }

    // Collision Avoidance: separate left & right columns and enforce min 28px vertical separation
    const leftCol = rawLabels.filter(l => !l.isRight).sort((a, b) => a.anchorY - b.anchorY);
    const rightCol = rawLabels.filter(l => l.isRight).sort((a, b) => a.anchorY - b.anchorY);

    const resolveY = (items: typeof rawLabels, isRightSide: boolean) => {
      let lastY = 40;
      return items.map(item => {
        let pillY = Math.max(lastY + 26, item.anchorY);
        pillY = Math.min(containerRect.height - 50, pillY);
        lastY = pillY;
        const pillX = isRightSide ? item.anchorX + 55 : item.anchorX - 130;

        return {
          id: item.id,
          label: item.label,
          anchorX: item.anchorX,
          anchorY: item.anchorY,
          pillX,
          pillY,
          isVisible: true,
          isFocused: item.evalComp.isFocused || selectedComponentId === item.id,
          isAnchorPointVisible: true
        };
      });
    };

    const resolvedLabels = [...resolveY(leftCol, false), ...resolveY(rightCol, true)];
    
    // Guard against Maximum update depth exceeded: only update if label positions or count changed
    const prev = lastLabelsRef.current;
    let changed = !prev || prev.length !== resolvedLabels.length;
    if (!changed && prev) {
      for (let i = 0; i < resolvedLabels.length; i++) {
        const a = resolvedLabels[i];
        const b = prev[i];
        if (a.id !== b.id || Math.abs(a.pillX - b.pillX) > 3 || Math.abs(a.pillY - b.pillY) > 3 || a.isFocused !== b.isFocused) {
          changed = true;
          break;
        }
      }
    }
    if (changed) {
      lastLabelsRef.current = resolvedLabels;
      setScreenLabels(resolvedLabels);
    }
  }, [currentFrame, accentColor, isTourPlaying, selectedComponentId, isPartIsolated, isolatedComponentId, labeledComponentIds, presentationMode, presentationDirection, presentationScale, presentationSpread, presentationOffsetX]);

  useEffect(() => {
    const studio = sceneInstanceRef.current;
    if (!studio) return;

    const applyThemeBackground = () => {
      if (transparentStage) {
        studio.setTransparentBackground(true);
        return;
      }
      studio.setTransparentBackground(false);
      studio.setBackgroundColor(darkStage ? '#050407' : readStudioThemeColor('bg', studioColors.bg));
    };

    applyThemeBackground();
    const observer = new MutationObserver(applyThemeBackground);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, [darkStage, transparentStage]);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating 360Â° Turntable Controller Bar â€” below the top toolbar and
          out of the photo/hybrid modes that have their own right-side controls. */}
      {!isTourPlaying && showChrome && showOrbitControls && (
        <div className="absolute top-20 right-4 z-30 flex max-w-[calc(100%-2rem)] items-center gap-1.5 overflow-x-auto bg-white/95 border border-studio-border px-2.5 py-1.5 rounded-xl backdrop-blur-md shadow-md text-studio-text [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center gap-1.5 pr-2 border-r border-studio-border">
            <Compass className={`w-4 h-4 text-studio-accent ${isTurntableActive ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
            <span className="text-[11px] font-bold text-studio-text hidden sm:inline">360Â° Orbit</span>
          </div>

          {/* Play / Pause 360 Turntable */}
          <button
            onClick={handleToggleTurntable}
            title={isTurntableActive ? 'Pause 360Â° Rotation' : 'Start 360Â° Turntable'}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              isTurntableActive
                ? 'bg-studio-accent/10 text-studio-accent border border-studio-accent/30'
                : 'bg-studio-surface text-studio-text border border-studio-border hover:bg-studio-surfaceSecondary'
            }`}
          >
            {isTurntableActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="text-[11px]">{isTurntableActive ? 'Pause' : 'Play 360Â°'}</span>
          </button>

          {/* Speed Controls: 0.5x, 1x, 2x */}
          <div className="flex items-center bg-studio-surface rounded-lg p-0.5 border border-studio-border">
            {[0.5, 1.0, 2.0].map((s) => (
              <button
                key={s}
                onClick={() => handleChangeSpeed(s)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                  turntableSpeed === s
                    ? 'bg-studio-accent text-white shadow-xs'
                    : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Direction Flip: CW / CCW */}
          <button
            onClick={handleToggleDirection}
            title={turntableDir === 1 ? 'Reverse Orbit (Counter-Clockwise)' : 'Reverse Orbit (Clockwise)'}
            className="p-1.5 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary text-studio-text border border-studio-border transition-all"
          >
            {turntableDir === 1 ? <RotateCw className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5 text-studio-accent" />}
          </button>

          {/* Viewport Visualization Mode: 3D Mesh vs Dual Hybrid vs Real Model Photography */}
          <div className={`items-center bg-studio-surface rounded-xl p-0.5 border border-studio-border pl-2 ml-1 ${PHOTO_MODES_AVAILABLE ? 'flex' : 'hidden'}`}>
            <span className="text-[10px] font-mono font-bold text-studio-muted pr-1.5 hidden md:inline">View Mode:</span>
            <button
              onClick={() => setDraftlyMode('3d')}
              title="3D Interactive Procedural Hardware Model"
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1 ${
                modeIs('3d')
                  ? 'bg-studio-accent text-white shadow-xs'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
            >
              <Box className="w-3 h-3" />
              <span>3D Mesh</span>
            </button>
            <button
              onClick={() => setDraftlyMode('hybrid')}
              title="Hybrid: 3D Exploded Mesh + Real Model Photograph PIP"
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1 ${
                modeIs('hybrid')
                  ? 'bg-studio-accent text-white shadow-xs'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>Dual Hybrid</span>
            </button>
            <button
              onClick={() => setDraftlyMode('draftly')}
              title="Real Hardware Model Photography & Teardown Frame Scrubber"
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1 ${
                modeIs('draftly')
                  ? 'bg-studio-accent text-white shadow-xs'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
            >
              <Camera className="w-3 h-3" />
              <span>Real Model Pics</span>
            </button>
          </div>
        </div>
      )}

      {/* When 360Â° Tour is playing: Top-Center View Mode Switcher Pill */}
      {isTourPlaying && (
        <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-30 items-center bg-white/95 border border-studio-border rounded-xl p-1 shadow-md backdrop-blur-md ${PHOTO_MODES_AVAILABLE ? 'flex' : 'hidden'}`}>
          <button
            onClick={() => setDraftlyMode('3d')}
            title="3D Hardware Mesh View"
            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1 ${
              draftlyMode === '3d' ? 'bg-studio-accent text-white shadow-xs' : 'text-studio-muted hover:text-studio-text'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D Model</span>
          </button>
          <button
            onClick={() => setDraftlyMode('hybrid')}
            title="Dual Hybrid: 3D Model + Real Photo PIP"
            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1 ${
              draftlyMode === 'hybrid' ? 'bg-studio-accent text-white shadow-xs' : 'text-studio-muted hover:text-studio-text'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Dual Hybrid</span>
          </button>
          <button
            onClick={() => setDraftlyMode('draftly')}
            title="Real Photo Teardown Scrubber"
            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center gap-1 ${
              draftlyMode === 'draftly' ? 'bg-studio-accent text-white shadow-xs' : 'text-studio-muted hover:text-studio-text'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Real Pics</span>
          </button>
        </div>
      )}

      {/* Full Draftly Real Model Photography Backdrop Mode (https://www.draftly.space/) */}
      {draftlyMode === 'draftly' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-studio-dark select-none">
          <img
            src={activeDraftlyFrame.url}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = activeDraftlyFrame.fallbackUrl;
            }}
            alt={activeDraftlyFrame.stageName}
            className="w-full h-full object-contain max-h-[92vh] animate-in fade-in duration-100"
          />

          {/* Top-Right Return to 3D Mesh Button */}
          <div className="absolute top-16 right-4 z-20 flex items-center gap-2">
            <button
              onClick={() => setDraftlyMode('3d')}
              className="px-3 py-1.5 rounded-xl bg-studio-dark/90 hover:bg-studio-accent text-white/80 hover:text-white border border-studio-darkBorder/80 text-xs font-mono font-bold backdrop-blur-md transition-all shadow-xl flex items-center gap-1.5"
              title="Return to 3D WebGL Mesh View"
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Mesh View</span>
            </button>
            <button
              onClick={() => setDraftlyMode('hybrid')}
              className="px-3 py-1.5 rounded-xl bg-studio-dark/90 hover:bg-studio-accent text-white/80 hover:text-white border border-studio-darkBorder/80 text-xs font-mono font-bold backdrop-blur-md transition-all shadow-xl flex items-center gap-1.5"
              title="Dual 3D + Photo Hybrid View"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Dual Hybrid</span>
            </button>
          </div>

          <div className="absolute bottom-6 left-6 z-20 bg-studio-dark/95 backdrop-blur-md border border-studio-accent/40 px-4 py-2.5 rounded-2xl text-xs text-white shadow-2xl flex items-center gap-3 max-w-md">
            <span className="w-2.5 h-2.5 rounded-full bg-studio-accent-bright animate-ping shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold text-studio-accent-bright uppercase tracking-wider">
                  Real Model Frame {activeDraftlyFrame.index + 1}/{draftlySequence.totalFrames} â€¢ {(currentFrame.progress01 * 100).toFixed(0)}%
                </span>
                <span className="text-[10px] font-mono text-studio-success-bright bg-studio-success/60 px-1.5 py-0.5 rounded border border-studio-success/50">
                  +{activeDraftlyFrame.separationMm} mm Z-Travel
                </span>
              </div>
              <h4 className="font-bold text-sm text-white">{activeDraftlyFrame.stageName}</h4>
              <p className="text-xs text-white/75 font-sans mt-0.5 line-clamp-2">{activeDraftlyFrame.commentary}</p>
            </div>
          </div>
        </div>
      )}

      {/* Hybrid 3D + Draftly Picture-in-Picture Card */}
      {draftlyMode === 'hybrid' && (
        <div className="absolute top-16 right-4 z-30 w-72 bg-white/95 border border-studio-border rounded-2xl p-2.5 backdrop-blur-md shadow-lg animate-in fade-in duration-150">
          <div className="flex items-center justify-between gap-2 border-b border-studio-border pb-1.5 mb-2">
            <div className="flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-studio-accent" />
              <span className="text-[11px] font-bold text-studio-text">Draftly Teardown Sync</span>
            </div>
            <span className="text-[10px] font-mono text-studio-accent bg-studio-accent/10 px-1.5 py-0.5 rounded border border-studio-accent/30">
              Frame {activeDraftlyFrame.index + 1}/{draftlySequence.totalFrames} ({Math.round(currentFrame.progress01 * 100)}%)
            </span>
          </div>
          <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-studio-dark border border-studio-border mb-2 group">
            <img
              src={activeDraftlyFrame.url}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = activeDraftlyFrame.fallbackUrl;
              }}
              alt={activeDraftlyFrame.stageName}
              className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
            <div className="absolute bottom-1 left-1 right-1 bg-black/80 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-white font-mono truncate">
              {activeDraftlyFrame.stageName}
            </div>
          </div>
          <div className="text-[10px] text-studio-text font-mono flex items-center justify-between">
            <span className="text-studio-muted">Separation Travel:</span>
            <span className="text-studio-accent font-bold">+{activeDraftlyFrame.separationMm} mm</span>
          </div>
          <p className="text-[10px] text-studio-muted mt-1 line-clamp-2 leading-relaxed">
            {activeDraftlyFrame.commentary}
          </p>
        </div>
      )}

      {/* Part 3D Video Inspector Card (Bottom-Center HUD overlay when a part is selected) */}
      {selectedComponent && showPartHud && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-xl bg-white/95 border border-studio-border p-3.5 rounded-2xl backdrop-blur-md shadow-xl animate-in fade-in slide-in-from-bottom-3 duration-200 text-studio-text">
          <div className="flex items-center justify-between gap-3 border-b border-studio-border pb-2.5 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-studio-accent/10 text-studio-accent border border-studio-accent/30 shadow-xs">
                <Film className="w-4 h-4 animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-studio-accent bg-studio-accent/10 px-1.5 py-0.5 rounded border border-studio-accent/30">
                    3D Part Video Inspector
                  </span>
                  <span className="text-[10px] font-mono text-studio-muted">
                    Part {selectedIndex + 1} of {profile.components.length}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-studio-text truncate">{selectedComponent.name}</h4>
              </div>
            </div>

            <button
              onClick={handleExitPartVideo}
              title="Exit Part Inspection & View Whole Model"
              className="p-1.5 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary text-studio-text border border-studio-border transition-all flex-shrink-0 shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Part Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 text-xs">
            <div className="bg-studio-surface border border-studio-border p-2 rounded-lg">
              <span className="text-[10px] text-studio-muted block font-mono">Dimensions (WxHxT)</span>
              <span className="font-mono font-semibold text-studio-text">
                {selectedComponent.dimensions.width.toFixed(1)} Ã— {selectedComponent.dimensions.height.toFixed(1)} Ã— {selectedComponent.dimensions.thickness.toFixed(1)} mm
              </span>
            </div>

            <div className="bg-studio-surface border border-studio-border p-2 rounded-lg">
              <span className="text-[10px] text-studio-muted block font-mono">Subsystem</span>
              <span className="font-semibold text-studio-accent capitalize">
                {selectedComponent.subsystem}
              </span>
            </div>

            <div className="bg-studio-surface border border-studio-border p-2 rounded-lg">
              <span className="text-[10px] text-studio-muted block font-mono">Material Finish</span>
              <span className="font-semibold text-studio-text capitalize">
                {selectedComponent.material.type} ({Math.round(selectedComponent.material.roughness * 100)}% rough)
              </span>
            </div>

            <div className="bg-studio-surface border border-studio-border p-2 rounded-lg">
              <span className="text-[10px] text-studio-muted block font-mono">Status</span>
              {diagnosticStatuses?.[selectedComponent.id] === 'CONFIRMED_FAILED' ? (
                <span className="font-bold text-rose-700 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 text-rose-600" /> Confirmed Fault
                </span>
              ) : diagnosticStatuses?.[selectedComponent.id] === 'SUSPECTED' ? (
                <span className="font-bold text-studio-warning flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-studio-warning" /> Suspected
                </span>
              ) : diagnosticStatuses?.[selectedComponent.id] === 'HEALTHY_PASSED' ? (
                <span className="font-bold text-studio-success flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-studio-success" /> Healthy Verified
                </span>
              ) : (
                <span className="text-studio-muted font-mono">Tested / Untested</span>
              )}
            </div>
          </div>

          {/* Part 3D Video Controls Bar */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-studio-border">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleCyclePart(-1)}
                title="Previous Part"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-xs font-semibold text-studio-text transition-all shadow-xs"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Prev Part</span>
              </button>

              <button
                onClick={() => handleCyclePart(1)}
                title="Next Part"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-studio-surface hover:bg-studio-surfaceSecondary border border-studio-border text-xs font-semibold text-studio-text transition-all shadow-xs"
              >
                <span className="hidden sm:inline">Next Part</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Isolate / Ghost toggle */}
              <button
                onClick={() => setIsPartIsolated(!isPartIsolated)}
                title={isPartIsolated ? 'Show Other Parts' : 'Isolate Part in Spotlight'}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs ${
                  isPartIsolated
                    ? 'bg-studio-warning/10 text-studio-warning border border-studio-warning/40'
                    : 'bg-studio-surface text-studio-text hover:bg-studio-surfaceSecondary border border-studio-border'
                }`}
              >
                {isPartIsolated ? <EyeOff className="w-3.5 h-3.5 text-studio-warning" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{isPartIsolated ? 'Isolated' : 'Isolate'}</span>
              </button>

              {/* Exit Part View Button */}
              <button
                onClick={handleExitPartVideo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-studio-accent hover:bg-studio-accentHover text-white text-xs font-semibold shadow-xs transition-all"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Whole Model</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thin-Line Screen Projected Leader Lines */}
      <svg className="absolute inset-0 pointer-events-none w-full h-full z-20">
        {showLabels && screenLabels.filter(l => l.isVisible).map(label => {
          const isSelected = selectedComponentId === label.id;
          const strokeColor = isSelected ? studioColors.textPrimary : label.isFocused ? accentColor : 'rgba(71, 85, 105, 0.7)';
          const doglegX = label.pillX > label.anchorX ? label.anchorX + 25 : label.anchorX - 25;

          return (
            <g key={label.id} className="transition-all duration-150">
              <circle
                cx={label.anchorX}
                cy={label.anchorY}
                r="3"
                fill={isSelected ? studioColors.textPrimary : accentColor}
                stroke={studioColors.surfaceWhite}
                strokeWidth="1.5"
              />

              <polyline
                points={`${label.anchorX},${label.anchorY} ${doglegX},${label.pillY} ${label.pillX},${label.pillY}`}
                fill="none"
                stroke={strokeColor}
                strokeWidth={isSelected ? '2.0' : '1.2'}
                strokeDasharray={isSelected ? 'none' : '3 1.5'}
              />
            </g>
          );
        })}
      </svg>

      {/* Screen Label Pills with Collision-Avoided Coordinates */}
      {showLabels && screenLabels.filter(l => l.isVisible).map(label => {
        const isSelected = selectedComponentId === label.id;

        return (
          <div
            key={label.id}
            onClick={() => onSelectComponent(label.id)}
            style={{
              left: `${label.pillX}px`,
              top: `${label.pillY - 12}px`
            }}
            className={`absolute z-20 cursor-pointer pointer-events-auto px-2 py-0.5 rounded text-[10px] font-mono tracking-tight transition-all backdrop-blur-md shadow-md ${
              isSelected
                ? 'bg-studio-accent text-white font-bold ring-2 ring-studio-accent/40 shadow-xl'
                : label.isFocused
                ? 'bg-studio-dark text-studio-accent-bright border border-studio-accent/50'
                : 'bg-studio-dark/90 text-white/80 border border-studio-darkBorder hover:bg-studio-darkSurface hover:text-white'
            }`}
          >
            {label.label}
          </div>
        );
      })}

      {/* 360Â° Video Tour Picture & Model HUD Presenter Card (Top-Left) */}
      {PHOTO_UI_AVAILABLE && isTourPlaying && showPhotoRef && (
        <div className="absolute top-4 left-4 z-30 flex flex-col gap-1.5 pointer-events-auto w-64 sm:w-72 max-w-[280px] animate-fade-in select-none">
          {isPhotoPresenterCollapsed ? (
            <button
              onClick={() => setIsPhotoPresenterCollapsed(false)}
              className="bg-studio-dark/[0.92] backdrop-blur-xl border border-studio-accent/40 px-3 py-2 rounded-xl text-xs font-mono text-white flex items-center justify-between shadow-2xl hover:bg-studio-dark transition-all"
            >
              <div className="flex items-center gap-2 truncate">
                <Camera className="w-3.5 h-3.5 text-studio-accent-bright shrink-0" />
                <span className="font-bold text-white truncate">{profile.name}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-studio-subtle shrink-0" />
            </button>
          ) : (
            <div className="bg-studio-dark/[0.92] backdrop-blur-xl border border-studio-accent/40 rounded-2xl p-3 shadow-2xl flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                {/* Clickable Model Thumbnail */}
                <div
                  onClick={() => setIsPhotoExpanded(true)}
                  className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-studio-accent/50 cursor-pointer group shadow-lg"
                  title="Click to view full photo gallery"
                >
                  <img
                    src={currentDisplayedPhoto.url}
                    alt={currentDisplayedPhoto.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = currentDisplayedPhoto.fallbackUrl;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <ZoomIn className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="absolute bottom-0 inset-x-0 bg-studio-accent/95 text-[7px] font-mono text-center text-white py-0.5 tracking-tighter uppercase font-bold truncate">
                    {activePhotoKey.toUpperCase()}
                  </span>
                </div>

                {/* Device Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block shrink-0" />
                    <span className="text-[9px] font-mono font-bold tracking-wider text-red-400 uppercase">
                      360Â° Tour
                    </span>
                    <span className="text-studio-muted">â€¢</span>
                    <span className="text-[9px] font-mono text-studio-accent-bright font-semibold">
                      Stage {currentFrame.tour.stageNumber || 1}/4
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate" title={currentDisplayedPhoto.title}>
                    {profile.name}
                  </h4>
                  <p className="text-[9px] text-studio-accent-bright font-mono truncate mt-0.5">
                    {currentDisplayedPhoto.caption}
                  </p>
                </div>

                {/* Collapse / Close */}
                <div className="flex flex-col gap-1 shrink-0 self-start">
                  <button
                    onClick={() => setIsPhotoPresenterCollapsed(true)}
                    title="Collapse HUD"
                    className="p-1 rounded hover:bg-studio-darkSurface text-studio-subtle hover:text-white"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowPhotoRef(false)}
                    title="Hide Tour HUD"
                    className="p-1 rounded hover:bg-red-500/20 text-studio-subtle hover:text-red-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Angle & Component Quick Switcher */}
              {!deviceMedia?.catalogOnly && (
              <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-studio-darkBorder/80">
                {(['hero', 'front', 'rear', 'side'] as const).map((dir) => (
                  <button
                    key={dir}
                    onClick={() => { setActivePhotoCategory('directions'); setActivePhotoKey(dir); setUserSelectedPhotoKey(dir); }}
                    className={`px-1.5 py-0.5 rounded text-[8px] font-mono transition-all capitalize ${
                      activePhotoCategory === 'directions' && activePhotoKey === dir
                        ? 'bg-studio-accent text-white font-bold ring-1 ring-studio-accent/40'
                        : 'bg-studio-dark text-studio-subtle hover:text-white'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
                <span className="text-studio-muted text-[9px]">|</span>
                {(['display', 'battery', 'motherboard', 'camera'] as const).map((comp) => (
                  <button
                    key={comp}
                    onClick={() => { setActivePhotoCategory('components'); setActivePhotoKey(comp); setUserSelectedPhotoKey(comp); }}
                    className={`px-1.5 py-0.5 rounded text-[8px] font-mono transition-all capitalize ${
                      activePhotoCategory === 'components' && activePhotoKey === comp
                        ? 'bg-studio-success text-white font-bold ring-1 ring-studio-success/40'
                        : 'bg-studio-dark text-studio-success-bright/80 hover:text-studio-success-bright'
                    }`}
                  >
                    {comp === 'motherboard' ? 'Board' : comp}
                  </button>
                ))}
              </div>
              )}

              {/* Actions: Audio Voiceover + Subtitles */}
              <div className="flex items-center justify-between gap-1 pt-1 border-t border-studio-darkBorder/80">
                <button
                  onClick={() => setIsVoiceNarratorActive(prev => !prev)}
                  className={`px-2 py-0.5 rounded text-[9px] font-mono flex items-center gap-1 transition-all border ${
                    isVoiceNarratorActive
                      ? 'bg-studio-success/80 text-white border-studio-success/50'
                      : 'bg-studio-dark text-studio-subtle border-studio-darkBorder hover:text-white'
                  }`}
                >
                  {isVoiceNarratorActive ? <Volume2 className="w-2.5 h-2.5" /> : <VolumeX className="w-2.5 h-2.5" />}
                  <span>{isVoiceNarratorActive ? 'Voice ON' : 'Voice Guide'}</span>
                </button>

                <button
                  onClick={() => setShowSubtitles(prev => !prev)}
                  className={`px-2 py-0.5 rounded text-[9px] font-mono flex items-center gap-1 transition-all border ${
                    showSubtitles ? 'bg-studio-accent/80 text-white border-studio-accent-bright' : 'bg-studio-dark text-studio-subtle border-studio-darkBorder hover:text-white'
                  }`}
                >
                  <FileText className="w-2.5 h-2.5" />
                  <span>Subtitles</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3D Hardware Explanation Panel (Docked at Top-Right, sleek w-72 sm:w-80 max-w-[320px]) */}
      {isTourPlaying && showExplanationPanel && tourExplanation && (
        <div className="absolute top-4 right-4 z-30 w-72 sm:w-80 max-w-[320px] pointer-events-auto select-none animate-fade-in">
          {isExplanationCollapsed ? (
            <button
              onClick={() => setIsExplanationCollapsed(false)}
              className="w-full bg-studio-dark/[0.92] backdrop-blur-xl border border-studio-accent/50 px-3 py-2 rounded-xl text-xs font-mono text-white flex items-center justify-between shadow-2xl hover:bg-studio-dark transition-all"
            >
              <div className="flex items-center gap-2 truncate">
                <BookOpen className="w-3.5 h-3.5 text-studio-accent-bright shrink-0" />
                <span className="font-bold text-studio-accent-bright truncate">
                  Stage {tourExplanation.stageNumber}: {tourExplanation.phaseName}
                </span>
              </div>
              <span className="text-[10px] text-studio-subtle bg-studio-darkSurface/80 px-1.5 py-0.5 rounded ml-1 shrink-0">
                Guide â–¾
              </span>
            </button>
          ) : (
            <div className="bg-studio-dark/[0.94] backdrop-blur-xl border border-studio-accent/40 rounded-2xl shadow-2xl p-3 max-h-[82vh] overflow-y-auto flex flex-col gap-2">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-studio-darkBorder pb-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-studio-accent-bright animate-pulse shrink-0" />
                  <span className="text-[10px] font-mono font-bold text-studio-accent-bright uppercase tracking-wider truncate">
                    Stage {tourExplanation.stageNumber}/{tourExplanation.stageCount}: {tourExplanation.phaseName}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-studio-accent/10 text-studio-accent-bright border border-studio-accent/40 uppercase">
                    {tourExplanation.focusSubsystem}
                  </span>
                  <button
                    onClick={() => setIsExplanationCollapsed(true)}
                    title="Minimize Guide to Pill"
                    className="p-1 rounded hover:bg-studio-darkSurface text-studio-subtle hover:text-white"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowExplanationPanel(false)}
                    title="Close Guide"
                    className="p-1 rounded hover:bg-studio-darkSurface text-studio-subtle hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Headline */}
              <h3 className="text-xs font-bold text-white leading-snug">
                {tourExplanation.headline}
              </h3>

              {/* 3D Hardware Full Explanation */}
              <div className="text-[11px] text-white/80 font-sans leading-relaxed bg-studio-dark/80 border border-studio-darkBorder p-2.5 rounded-xl">
                <p>{tourExplanation.fullExplanation}</p>
              </div>

              {/* Service & Disassembly Procedure */}
              <div className="bg-studio-accent/10 border border-studio-accent/30 rounded-xl p-2">
                <div className="flex items-center gap-1.5 text-studio-accent-bright text-[10px] font-mono font-bold mb-1">
                  <Wrench className="w-3 h-3 text-studio-accent-bright shrink-0" />
                  <span>SERVICE & DISASSEMBLY PROCEDURE</span>
                </div>
                <p className="text-[10px] text-white/85 font-sans leading-relaxed">
                  {tourExplanation.serviceGuidelines}
                </p>
              </div>

              {/* Torque & Thermal Specs */}
              <div className="flex items-center gap-1.5 bg-studio-dark/90 border border-studio-darkBorder/80 px-2 py-1.5 rounded-xl text-[10px] font-mono text-studio-accent-bright">
                <Info className="w-3 h-3 text-studio-accent-bright shrink-0" />
                <span className="truncate"><strong>Spec:</strong> {tourExplanation.torqueOrThermalSpec}</span>
              </div>

              {/* Safety Alert */}
              <div className="bg-studio-warning/40 border border-studio-warning/40 rounded-xl p-2 flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-studio-warning-bright shrink-0 mt-0.5" />
                <div className="text-[10px]">
                  <span className="text-studio-warning-bright font-mono font-bold block uppercase">Safety Advisory</span>
                  <p className="text-studio-warning-bright/90 font-sans leading-tight mt-0.5">{tourExplanation.safetyAlert}</p>
                </div>
              </div>

              {/* Required Workshop Tools */}
              <div>
                <span className="text-[9px] font-mono text-white/60 uppercase font-semibold block mb-1">
                  Required Workshop Tools:
                </span>
                <div className="flex flex-wrap gap-1">
                  {tourExplanation.requiredTools.map((tool, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 rounded bg-studio-darkSurface text-white/80 text-[9px] font-mono border border-studio-darkBorder"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              {/* Active 3D Layer Glowing Parts */}
              {tourExplanation.keyPartsInView && tourExplanation.keyPartsInView.length > 0 && (
                <div>
                  <span className="text-[9px] font-mono text-studio-accent-bright uppercase font-semibold block mb-1">
                    3D Glowing Stage Components:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {tourExplanation.keyPartsInView.map((part, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.5 rounded bg-studio-accent/10 text-studio-accent-bright text-[9px] font-mono border border-studio-accent/40"
                      >
                        {part}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Minimized Pill if dismissed during tour */}
      {isTourPlaying && !showExplanationPanel && tourExplanation && (
        <button
          onClick={() => { setShowExplanationPanel(true); setIsExplanationCollapsed(false); }}
          className="absolute top-4 right-4 z-30 bg-studio-dark/90 border border-studio-accent/50 px-3 py-1.5 rounded-xl text-xs font-mono text-white flex items-center gap-1.5 hover:bg-studio-dark transition-all shadow-xl backdrop-blur-md"
        >
          <BookOpen className="w-3.5 h-3.5 text-studio-accent-bright" />
          <span>Show 3D Explanation Guide</span>
        </button>
      )}

      {/* Cinematic Closed-Caption Subtitle Bar (Bottom Center of Viewport) */}
      {isTourPlaying && showSubtitles && tourExplanation && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-2xl w-[92%] bg-black/85 backdrop-blur-md border border-studio-accent/40 px-4 py-2.5 rounded-2xl shadow-2xl flex items-center justify-between gap-3 text-center pointer-events-auto select-none animate-fade-in">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-studio-accent-bright animate-ping" />
            <span className="text-[10px] font-mono font-bold text-studio-accent-bright uppercase tracking-wider">
              Stage {tourExplanation.stageNumber}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-white/90 font-sans font-medium line-clamp-2 text-left flex-1">
            {tourExplanation.fullExplanation}
          </p>
          <button
            onClick={() => setShowSubtitles(false)}
            title="Hide Subtitles"
            className="p-1 rounded-md text-studio-subtle hover:text-white shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Minimized Pill if dismissed during tour */}
      {PHOTO_UI_AVAILABLE && isTourPlaying && !showPhotoRef && (
        <button
          onClick={() => setShowPhotoRef(true)}
          className="absolute top-4 left-4 z-30 bg-studio-dark/85 backdrop-blur-md border border-studio-accent/30 px-3 py-1.5 rounded-xl text-xs font-mono text-white flex items-center gap-2 hover:bg-studio-dark transition-all pointer-events-auto shadow-xl"
        >
          <Camera className="w-3.5 h-3.5 text-studio-accent-bright" />
          <span>Show Model Photo & Tour HUD</span>
        </button>
      )}

      {/* Bottom Floating Reference Button when Tour is Idle */}
      {PHOTO_UI_AVAILABLE && !isTourPlaying && showChrome && showBottomPhotoRef && (
        <div className="absolute bottom-4 left-4 z-20 flex items-center bg-white/95 hover:bg-white border border-studio-border hover:border-studio-accent/40 backdrop-blur-md rounded-xl shadow-md transition-all pointer-events-auto">
          <button
            onClick={() => setIsPhotoExpanded(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-studio-text hover:text-studio-accent transition-colors"
            title="Inspect verified real hardware photograph of this model"
          >
            <div className="w-4 h-4 rounded-full overflow-hidden border border-studio-border shrink-0">
              <img src={activeDevicePhoto.url} alt="" className="w-full h-full object-cover" />
            </div>
            <span className="font-medium">Real Model Photo Reference</span>
          </button>
          <div className="h-4 w-[1px] bg-studio-border" />
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowBottomPhotoRef(false);
            }}
            className="p-1.5 text-studio-muted hover:text-red-500 hover:bg-red-50 rounded-r-xl transition-colors"
            title="Exit / Hide Photo Reference pill"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Minimized toggle button if dismissed */}
      {PHOTO_UI_AVAILABLE && !isTourPlaying && showChrome && !showBottomPhotoRef && (
        <button
          onClick={() => setShowBottomPhotoRef(true)}
          className="absolute bottom-4 left-4 z-20 bg-white/95 hover:bg-white border border-studio-border backdrop-blur-md p-2 rounded-xl text-xs font-mono text-studio-text hover:text-studio-accent transition-all shadow-md pointer-events-auto flex items-center gap-1.5"
          title="Show Real Model Photo Reference"
        >
          <Camera className="w-3.5 h-3.5 text-studio-accent" />
          <span className="text-[10px] hidden sm:inline font-mono">Photo Ref</span>
        </button>
      )}

      {showChrome && !PHOTO_UI_AVAILABLE && !selectedComponent && (
        <div className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-studio-dark/90 px-3 py-2 text-white shadow-md backdrop-blur-md">
          <ImageOff className="h-3.5 w-3.5 text-white/55" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">Photo unavailable</span>
          <span className="hidden font-mono text-[10px] text-white/45 sm:inline">No verified image</span>
        </div>
      )}

      {/* Picture-in-Picture (PiP) Multi-Angle & Hardware Component Studio Gallery Modal */}
      {PHOTO_UI_AVAILABLE && isPhotoExpanded && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsPhotoExpanded(false);
            }
          }}
          className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in pointer-events-auto select-none cursor-pointer"
          title="Click outside to exit photo reference"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-studio-border rounded-2xl overflow-hidden max-w-4xl w-full shadow-2xl flex flex-col max-h-[92vh] cursor-default text-studio-text"
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-studio-surface border-b border-studio-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <Camera className="w-5 h-5 text-studio-accent" />
                <div>
                  <h3 className="text-sm font-bold text-studio-text flex items-center gap-2">
                    <span>{deviceMedia?.catalogOnly ? deviceMedia.name || profile.name : profile.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/30 uppercase font-semibold">
                      {deviceMedia?.catalogOnly
                        ? activePhotoCategory === 'components'
                          ? `Component: ${activePhotoKey}`
                          : 'Catalog photograph'
                        : activePhotoCategory === 'directions'
                          ? `Direction: ${activePhotoKey}`
                          : `Hardware: ${activePhotoKey}`}
                    </span>
                  </h3>
                  <p className="text-[11px] text-studio-muted font-mono">
                    {deviceMedia?.catalogOnly
                      ? activePhotoCategory === 'components'
                        ? 'Verified component photograph on record for this model'
                        : 'Verified catalog photograph on record for this model'
                      : 'Verified Multi-Angle Photography & Physical Component Teardown Archive'}
                  </p>
                </div>
              </div>

              {/* Prominent Exit Button in Header */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPhotoExpanded(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-studio-surface hover:bg-studio-surfaceSecondary text-studio-text border border-studio-border text-xs font-bold font-mono transition-all shadow-xs group cursor-pointer"
                  title="Exit Photo Reference (Press ESC)"
                >
                  <X className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                  <span>EXIT</span>
                  <span className="hidden sm:inline-block ml-1 px-1.5 py-0.5 bg-studio-surfaceSecondary text-[9px] rounded border border-studio-border text-studio-muted">
                    ESC
                  </span>
                </button>
              </div>
            </div>

            {/* Main High-Resolution Image Preview */}
            <div className="relative aspect-[16/9] sm:aspect-[21/9] bg-studio-bg overflow-hidden flex items-center justify-center shrink-0 border-b border-studio-border">
              <img
                src={currentDisplayedPhoto.url}
                alt={currentDisplayedPhoto.caption}
                className="max-h-full max-w-full object-contain transition-all duration-300"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = currentDisplayedPhoto.fallbackUrl;
                }}
              />
              <div className="absolute top-3 left-3 bg-studio-success/10 text-studio-success border border-studio-success/30 px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold backdrop-blur-md flex items-center gap-1.5 shadow-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-studio-success" />
                <span>Verified Physical Hardware OEM Record</span>
              </div>

              {/* Floating Exit Button Overlaid Directly on Image Preview */}
              <button
                onClick={() => setIsPhotoExpanded(false)}
                className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1.5 bg-white/95 hover:bg-studio-surface text-studio-text rounded-xl text-xs font-mono font-bold backdrop-blur-md border border-studio-border transition-all shadow-xs cursor-pointer"
                title="Exit Photo Reference (ESC)"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit</span>
              </button>

              <div className="absolute bottom-2 inset-x-4 bg-white/90 backdrop-blur-sm border border-studio-border px-3 py-1.5 rounded-xl text-center text-xs text-studio-text font-sans shadow-xs">
                {currentDisplayedPhoto.caption}
              </div>
            </div>

            {/* Multi-Angle & Hardware Component Thumbnails Grid */}
            {!deviceMedia?.catalogOnly ? (
            <div className="p-4 bg-studio-bg flex-1 overflow-y-auto space-y-3">
              {/* Row 1: Directional Angles */}
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-studio-muted tracking-wider block mb-1.5">
                  1. Multi-Angle Perspectives (All Directions):
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {(['hero', 'front', 'rear', 'side'] as const).map(dirKey => {
                    const item = deviceMedia?.directions?.[dirKey];
                    const isSelected = activePhotoCategory === 'directions' && activePhotoKey === dirKey;
                    return (
                      <button
                        key={dirKey}
                        onClick={() => {
                          setActivePhotoCategory('directions');
                          setActivePhotoKey(dirKey);
                          setUserSelectedPhotoKey(dirKey);
                        }}
                        className={`p-1.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                          isSelected
                            ? 'bg-studio-accent/10 border-studio-accent ring-1 ring-studio-accent shadow-xs'
                            : 'bg-white border-studio-border hover:border-studio-accent/40 shadow-xs'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-studio-border bg-studio-surfaceSecondary">
                          <img
                            src={item?.url || activeDevicePhoto.url}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.onerror = null;
                              target.src = item?.fallbackUrl || activeDevicePhoto.url;
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <span className={`text-[10px] font-mono font-bold uppercase block truncate ${isSelected ? 'text-studio-accent' : 'text-studio-text'}`}>
                            {dirKey}
                          </span>
                          <span className="text-[9px] text-studio-muted font-mono block truncate">
                            {dirKey === 'hero' ? 'Perspective' : dirKey === 'front' ? 'Display Face' : dirKey === 'rear' ? 'Back Plate' : 'Lateral Frame'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: Hardware Components */}
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-studio-muted tracking-wider block mb-1.5">
                  2. Disassembled Hardware Components:
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {(['display', 'battery', 'motherboard', 'camera', 'teardown'] as const).map(compKey => {
                    const item = deviceMedia?.components?.[compKey];
                    const isSelected = activePhotoCategory === 'components' && activePhotoKey === compKey;
                    return (
                      <button
                        key={compKey}
                        onClick={() => {
                          setActivePhotoCategory('components');
                          setActivePhotoKey(compKey);
                          setUserSelectedPhotoKey(compKey);
                        }}
                        className={`p-1.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                          isSelected
                            ? 'bg-studio-accent/10 border-studio-accent ring-1 ring-studio-accent shadow-xs'
                            : 'bg-white border-studio-border hover:border-studio-accent/40 shadow-xs'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-studio-border bg-studio-surfaceSecondary">
                          <img
                            src={item?.url || activeDevicePhoto.url}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.onerror = null;
                              target.src = item?.fallbackUrl || activeDevicePhoto.url;
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <span className={`text-[10px] font-mono font-bold uppercase block truncate ${isSelected ? 'text-studio-accent' : 'text-studio-text'}`}>
                            {compKey}
                          </span>
                          <span className="text-[9px] text-studio-muted font-mono block truncate">
                            {compKey === 'display' ? 'OLED Panel' : compKey === 'battery' ? 'Power Cell' : compKey === 'motherboard' ? 'Main SoC' : compKey === 'camera' ? 'Optics' : 'Chassis'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            ) : (
              <div className="flex-1 overflow-y-auto bg-studio-bg p-5 space-y-4">
                <p className="text-xs leading-relaxed text-studio-muted">
                  Separate front, rear and side views are not on record for this model, so this reference does
                  not repeat the catalog photograph as if it were four angles.
                </p>
                {deviceMedia?.hasComponentPhotos && (
                  <div>
                    <span className="mb-1.5 block text-[10px] font-mono font-bold uppercase tracking-wider text-studio-muted">
                      Verified component photographs:
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {(['display', 'battery', 'motherboard', 'camera', 'teardown'] as const).map((compKey) => {
                        const item = deviceMedia.components[compKey];
                        const isSelected = activePhotoCategory === 'components' && activePhotoKey === compKey;
                        return (
                          <button
                            key={compKey}
                            onClick={() => {
                              setActivePhotoCategory('components');
                              setActivePhotoKey(compKey);
                              setUserSelectedPhotoKey(compKey);
                            }}
                            className={`flex items-center gap-2 rounded-xl border p-1.5 text-left transition-all ${
                              isSelected
                                ? 'border-studio-accent bg-studio-accent/10 ring-1 ring-studio-accent shadow-xs'
                                : 'border-studio-border bg-white shadow-xs hover:border-studio-accent/40'
                            }`}
                          >
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-studio-border bg-studio-surfaceSecondary">
                              <img
                                src={item.url}
                                alt=""
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  target.onerror = null;
                                  target.src = item.fallbackUrl;
                                }}
                              />
                            </div>
                            <div className="min-w-0">
                              <span className={`block truncate font-mono text-[10px] font-bold uppercase ${isSelected ? 'text-studio-accent' : 'text-studio-text'}`}>
                                {compKey}
                              </span>
                              <span className="block truncate font-mono text-[9px] text-studio-muted">
                                {compKey === 'display' ? 'OLED Panel' : compKey === 'battery' ? 'Power Cell' : compKey === 'motherboard' ? 'Main SoC' : compKey === 'camera' ? 'Optics' : 'Chassis'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Modal Footer */}
            <div className="p-3 bg-studio-surface border-t border-studio-border flex items-center justify-between shrink-0 text-xs font-mono">
              <div className="flex items-center gap-3 text-studio-muted text-[11px]">
                <span>Brand: <strong className="text-studio-text">{profile.brand}</strong></span>
                <span>â€¢</span>
                <span>Variant: <strong className="text-studio-text">{profile.regionalVariantLabel || 'Provisional Global'}</strong></span>
                <span>â€¢</span>
                <span>Profile ID: <code className="text-studio-accent font-mono">{profile.id}</code></span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPhotoExpanded(false)}
                  className="px-3.5 py-1.5 bg-white hover:bg-studio-surfaceSecondary text-studio-text rounded-xl text-xs font-mono font-semibold transition-all border border-studio-border flex items-center gap-1.5 cursor-pointer shadow-xs"
                  title="Exit Photo Reference"
                >
                  <X className="w-3.5 h-3.5 text-red-500" />
                  <span>Exit Reference</span>
                </button>
                <button
                  onClick={() => setIsPhotoExpanded(false)}
                  className="px-4 py-1.5 bg-studio-accent hover:bg-studio-accent/90 text-white rounded-xl text-xs font-semibold transition-all shrink-0 shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Return to 3D Viewport</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
