import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  DeviceProfile,
  FixMateFrame,
  SubsystemGroup,
  evaluateFrame,
  ALL_DEVICE_PROFILES
} from '@fixmate/model';
import { getLabProfile } from '../data/hardwareLab';
import { audioEngine } from '../renderer/audio';
import { getThemeAccent } from '../design-system/theme';
import { useTheme } from './useTheme';
import { CameraPresetType } from '../components/studio3d/CameraControls';

export const PROFILES: Record<string, DeviceProfile> = ALL_DEVICE_PROFILES;

export function useTeardownState(options: { idleTour?: boolean } = {}) {
  const idleTourEnabled = options.idleTour !== false;
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const initialProfile = urlParams.get('profile') || 'iphone-16-pro-provisional';
  const initialProgress = urlParams.has('progress') ? Number(urlParams.get('progress')) : 0.0;
  const initialPreset = (urlParams.get('preset') as CameraPresetType) || 'hero';
  const initialSubsystem = (urlParams.get('subsystem') as SubsystemGroup) || null;
  const initialCutaway = urlParams.get('cutaway') === 'true';
  const initialLoad = urlParams.has('load') ? Number(urlParams.get('load')) : 0;

  const [profileId, setProfileId] = useState<string>(initialProfile);
  const [progress01, setProgress01] = useState<number>(initialProgress);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetType>(initialPreset);
  const [focusedSubsystem, setFocusedSubsystem] = useState<SubsystemGroup | null>(initialSubsystem);
  const [cutaway, setCutaway] = useState<boolean>(initialCutaway);
  const [bendLoad, setBendLoad] = useState<number>(initialLoad);
  const [tourTime, setTourTime] = useState<number>(0);
  const [isTourPlaying, setIsTourPlaying] = useState<boolean>(false);
  const [tourSpeed, setTourSpeed] = useState<number>(1.0);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [hoveredComponentId, setHoveredComponentId] = useState<string | null>(null);
  const [accentOverride, setAccentOverride] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const { theme } = useTheme();

  // A custom picker choice wins over the theme default and survives theme changes.
  const accentColor = accentOverride ?? getThemeAccent(theme);
  const setAccentColor = useCallback((color: string | null) => setAccentOverride(color), []);

  // Profile resolution: authored profile, or an honest approximate profile for
  // any smartphone in the existing catalogue.
  const profile = useMemo(() => getLabProfile(profileId), [profileId]);

  // Pure Deterministic Frame Evaluation
  const currentFrame: FixMateFrame = useMemo(() => {
    const modelPreset: 'hero' | 'front' | 'rear' | 'side' | 'top' = (
      cameraPreset === 'front' || cameraPreset === 'rear' || cameraPreset === 'side' || cameraPreset === 'top'
        ? cameraPreset
        : cameraPreset === 'bottom'
          ? 'top'
          : 'hero'
    );
    return evaluateFrame({
      profile,
      progress01,
      cameraPreset: modelPreset,
      focusedSubsystem,
      cutaway,
      bendLoad,
      tourTime
    });
  }, [profile, progress01, cameraPreset, focusedSubsystem, cutaway, bendLoad, tourTime]);

  // Audio thump on major power strokes (fastener removal, back glass debond, display disconnect)
  const prevDisplacedRef = useRef<number>(0);
  useEffect(() => {
    const delta = currentFrame.metrics.partsDisplacedCount - prevDisplacedRef.current;
    if (Math.abs(delta) >= 1) {
      audioEngine.playMechanicalThump(1.0);
    }
    prevDisplacedRef.current = currentFrame.metrics.partsDisplacedCount;
  }, [currentFrame.metrics.partsDisplacedCount]);

  // 25-Second Idle Tour Auto-Resume (never interrupts part inspection)
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedPartRef = useRef<string | null>(selectedComponentId);
  useEffect(() => {
    selectedPartRef.current = selectedComponentId;
  }, [selectedComponentId]);

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (!idleTourEnabled) return;
    idleTimerRef.current = setTimeout(() => {
      if (!selectedPartRef.current) setIsTourPlaying(true);
    }, 25000); // Exactly 25 seconds idle
  }, [idleTourEnabled]);

  // A new selection restarts the idle window, so the tour waits until the
  // technician closes the component card.
  useEffect(() => {
    resetIdleTimer();
  }, [selectedComponentId, resetIdleTimer]);

  useEffect(() => {
    const handleUserActivity = () => {
      resetIdleTimer();
    };

    window.addEventListener('pointerdown', handleUserActivity);
    window.addEventListener('pointermove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('wheel', handleUserActivity);

    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('pointermove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('wheel', handleUserActivity);
    };
  }, [resetIdleTimer]);

  // Tour Animation Loop
  const tourRafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    if (!isTourPlaying) {
      if (tourRafRef.current) cancelAnimationFrame(tourRafRef.current);
      return;
    }

    lastTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastTimeRef.current) / 1000.0;
      lastTimeRef.current = now;

      setTourTime(t => t + dt * tourSpeed);

      // In tour mode, gently advance progress between 0 and 100%
      setProgress01(p => {
        const next = p + (0.015 * tourSpeed * dt);
        return next > 1.0 ? 0 : next;
      });

      tourRafRef.current = requestAnimationFrame(tick);
    };

    tourRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (tourRafRef.current) cancelAnimationFrame(tourRafRef.current);
    };
  }, [isTourPlaying, tourSpeed]);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when focusing text inputs
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      setIsTourPlaying(false); // Any key hands control back to user

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const step = e.shiftKey ? 0.05 : 0.01;
        setProgress01(p => Math.min(1.0, Number((p + step).toFixed(3))));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const step = e.shiftKey ? 0.05 : 0.01;
        setProgress01(p => Math.max(0.0, Number((p - step).toFixed(3))));
      } else if (e.key === '1') {
        setCameraPreset('hero');
        audioEngine.playPrecisionClick();
      } else if (e.key === '2') {
        setCameraPreset('front');
        audioEngine.playPrecisionClick();
      } else if (e.key === '3') {
        setCameraPreset('rear');
        audioEngine.playPrecisionClick();
      } else if (e.key === '4') {
        setCameraPreset('side');
        audioEngine.playPrecisionClick();
      } else if (e.key === '5') {
        setCameraPreset('top');
        audioEngine.playPrecisionClick();
      } else if (e.key === '6') {
        setCameraPreset('bottom');
        audioEngine.playPrecisionClick();
      } else if (e.key === '7') {
        setCameraPreset('internal');
        audioEngine.playPrecisionClick();
      } else if (e.key === '8') {
        setCameraPreset('exploded');
        audioEngine.playPrecisionClick();
      } else if (e.key === '0') {
        setProgress01(0);
        setCameraPreset('hero');
        setFocusedSubsystem(null);
        setSelectedComponentId(null);
        audioEngine.playPrecisionClick();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsTourPlaying(prev => !prev);
        audioEngine.playPrecisionClick();
      } else if (e.key === 'Escape') {
        setFocusedSubsystem(null);
        setSelectedComponentId(null);
        audioEngine.playPrecisionClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleMute = useCallback(() => {
    const muted = audioEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  return {
    profile,
    profileId,
    setProfileId,
    progress01,
    setProgress01,
    cameraPreset,
    setCameraPreset,
    focusedSubsystem,
    setFocusedSubsystem,
    cutaway,
    setCutaway,
    bendLoad,
    setBendLoad,
    tourTime,
    isTourPlaying,
    setIsTourPlaying,
    tourSpeed,
    setTourSpeed,
    selectedComponentId,
    setSelectedComponentId,
    hoveredComponentId,
    setHoveredComponentId,
    accentColor,
    setAccentColor,
    currentFrame,
    isMuted,
    handleToggleMute
  };
}
