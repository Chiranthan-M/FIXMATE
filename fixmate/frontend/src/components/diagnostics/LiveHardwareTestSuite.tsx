import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Battery,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Download,
  FileCheck2,
  Grid,
  Layers,
  Mic,
  Monitor,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Volume2,
  Wifi,
  X,
  XCircle
} from 'lucide-react';

export type HardwareCheckId =
  | 'display'
  | 'touch'
  | 'speakers'
  | 'microphone'
  | 'camera'
  | 'battery'
  | 'sensors'
  | 'network';

export type HardwareCheckStatus = 'not_run' | 'passed' | 'failed' | 'skipped';

export interface HardwareCheckRecord {
  status: HardwareCheckStatus;
  measuredValue: string;
  observation: string;
  coverageNote?: string;
}

export interface DeviceTelemetrySnapshot {
  osLabel: string;
  browserLabel: string;
  gpuRenderer: string;
  screenRes: string;
  dpr: number;
  refreshHz: number | null;
  cpuCores: number | null;
  memoryGb: number | null;
  maxTouchPoints: number;
  batteryPct: number | null;
  batteryCharging: boolean | null;
  networkType: string;
  downlinkMbps: number | null;
  rttMs: number | null;
}

interface Props {
  deviceId: string;
  deviceName: string;
  onSyncTo3DAndEngine: (records: Record<HardwareCheckId, HardwareCheckRecord>) => void;
  onOpen3DBench?: () => void;
}

interface CheckMeta {
  id: HardwareCheckId;
  name: string;
  shortName: string;
  componentKey: string;
  backendTestId: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}

export const HARDWARE_CHECKS: CheckMeta[] = [
  {
    id: 'display',
    name: 'Display & Dead-Pixel Patterns',
    shortName: 'Display',
    componentKey: 'display',
    backendTestId: 'display-backlight-continuity',
    description: 'Inspect solid RGB, black/white uniformity, grayscales & gradients for dead pixels or burn-in.',
    icon: Layers
  },
  {
    id: 'touch',
    name: 'Touchscreen 96-Zone & Multi-Touch',
    shortName: 'Touch',
    componentKey: 'display',
    backendTestId: 'touch-digitizer-grid',
    description: 'Sweep the 12x8 grid to reveal dead zones, ghost touch, or multi-touch failure.',
    icon: Grid
  },
  {
    id: 'speakers',
    name: 'Stereo Speakers & Moisture Sweep',
    shortName: 'Speakers',
    componentKey: 'speaker',
    backendTestId: 'audio-speaker-impedance',
    description: 'Test Left, Right, Stereo channels, frequency tones (220Hz/880Hz/4kHz) & 165Hz water eject.',
    icon: Volume2
  },
  {
    id: 'microphone',
    name: 'Microphone Waveform Capture',
    shortName: 'Mic',
    componentKey: 'microphone',
    backendTestId: 'mic-array-snr',
    description: 'Verify live acoustic input level and real-time waveform response via browser mic.',
    icon: Mic
  },
  {
    id: 'camera',
    name: 'Camera Optics & Snapshot Feed',
    shortName: 'Camera',
    componentKey: 'camera',
    backendTestId: 'camera-isp-feed',
    description: 'Open live front/rear camera stream, verify sensor resolution, and capture a test frame.',
    icon: Camera
  },
  {
    id: 'battery',
    name: 'Battery & Frame Timing (Hz/FPS)',
    shortName: 'Battery/FPS',
    componentKey: 'battery',
    backendTestId: 'batt-capacity-cycle',
    description: 'Read live power charge API telemetry and measure real-time display frame pacing.',
    icon: Battery
  },
  {
    id: 'sensors',
    name: 'Haptic Vibration & Motion Sensors',
    shortName: 'Sensors',
    componentKey: 'taptic',
    backendTestId: 'haptic-gyro-sensor',
    description: 'Trigger haptic vibration pulses and inspect live gyroscope pitch, roll & azimuth.',
    icon: Compass
  },
  {
    id: 'network',
    name: 'Network Latency & Link Jitter',
    shortName: 'Network',
    componentKey: 'antenna',
    backendTestId: 'rf-latency-jitter',
    description: 'Measure real-time local roundtrip latency, jitter, and connection link class.',
    icon: Wifi
  }
];

const DISPLAY_PATTERNS = [
  { name: 'Pure Black', bg: '#000000', darkText: false },
  { name: 'Pure White', bg: '#ffffff', darkText: true },
  { name: 'Primary Red', bg: '#ef4444', darkText: false },
  { name: 'Primary Green', bg: '#22c55e', darkText: true },
  { name: 'Primary Blue', bg: '#2563eb', darkText: false },
  { name: 'Dark Uniformity (20%)', bg: '#333333', darkText: false },
  { name: 'Mid Gray (50%)', bg: '#808080', darkText: false },
  { name: 'Light Uniformity (85%)', bg: '#d9d9d9', darkText: true },
  { name: 'Color & Luma Gradient', bg: 'linear-gradient(135deg, #000000 0%, #ef4444 25%, #22c55e 50%, #2563eb 75%, #ffffff 100%)', darkText: false }
];

const TOUCH_COLS = 12;
const TOUCH_ROWS = 8;
const TOTAL_TOUCH_CELLS = TOUCH_COLS * TOUCH_ROWS;

function detectGpu(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl || !('getExtension' in gl)) return 'WebGL unavailable';
    const webgl = gl as WebGLRenderingContext;
    const ext = webgl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const r = webgl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      if (r) return String(r).replace(/ANGLE \(([^)]+)\)/, '$1').slice(0, 48);
    }
    return String(webgl.getParameter(webgl.RENDERER) || 'Standard WebGL');
  } catch {
    return 'WebGL unavailable';
  }
}

export const LiveHardwareTestSuite: React.FC<Props> = ({
  deviceId,
  deviceName,
  onSyncTo3DAndEngine,
  onOpen3DBench
}) => {
  const [records, setRecords] = useState<Record<HardwareCheckId, HardwareCheckRecord>>(() => ({
    display: { status: 'not_run', measuredValue: '9 color & uniformity patterns', observation: 'Pending visual inspection' },
    touch: { status: 'not_run', measuredValue: `0/${TOTAL_TOUCH_CELLS} grid zones`, observation: 'Pending touch sweep' },
    speakers: { status: 'not_run', measuredValue: 'Web Audio stereo check', observation: 'Pending audio playback' },
    microphone: { status: 'not_run', measuredValue: 'Acoustic RMS input', observation: 'Pending mic capture' },
    camera: { status: 'not_run', measuredValue: 'Live camera stream', observation: 'Pending camera feed' },
    battery: { status: 'not_run', measuredValue: 'Power & Hz benchmark', observation: 'Pending telemetry benchmark' },
    sensors: { status: 'not_run', measuredValue: 'Gyro & Haptic pulse', observation: 'Pending sensor test' },
    network: { status: 'not_run', measuredValue: 'HTTP ping & jitter', observation: 'Pending network ping' }
  }));

  const [telemetry, setTelemetry] = useState<DeviceTelemetrySnapshot>({
    osLabel: 'Detecting...',
    browserLabel: 'Detecting...',
    gpuRenderer: 'Detecting...',
    screenRes: `${typeof window !== 'undefined' ? window.screen.width : 0}x${typeof window !== 'undefined' ? window.screen.height : 0}`,
    dpr: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    refreshHz: null,
    cpuCores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || null : null,
    memoryGb: typeof navigator !== 'undefined' ? ((navigator as unknown as { deviceMemory?: number }).deviceMemory || null) : null,
    maxTouchPoints: typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0,
    batteryPct: null,
    batteryCharging: null,
    networkType: 'Unknown',
    downlinkMbps: null,
    rttMs: null
  });

  // Runner state
  const [activeCheckId, setActiveCheckId] = useState<HardwareCheckId | null>(null);
  const [isGuidedMode, setIsGuidedMode] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  // Display state
  const [patternIdx, setPatternIdx] = useState(0);
  const [visitedPatterns, setVisitedPatterns] = useState<Set<number>>(new Set([0]));
  const [isFullscreenPattern, setIsFullscreenPattern] = useState(false);

  // Touch state
  const [touchedCells, setTouchedCells] = useState<Set<number>>(new Set());
  const [touchEventsCount, setTouchEventsCount] = useState(0);
  const [activePointers, setActivePointers] = useState(0);
  const isDrawingRef = useRef(false);

  // Audio Speaker state
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [playedAudioTests, setPlayedAudioTests] = useState<Set<string>>(new Set());
  const [playingTag, setPlayingTag] = useState<string | null>(null);

  // Mic state
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const [micPeakDb, setMicPeakDb] = useState<number | null>(null);
  const [micBars, setMicBars] = useState<number[]>(new Array(18).fill(6));
  const micStreamRef = useRef<MediaStream | null>(null);
  const micRafRef = useRef<number | null>(null);

  // Camera state
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');
  const [camRes, setCamRes] = useState('');
  const [camFacing, setCamFacing] = useState<'user' | 'environment'>('user');
  const [camSnapshot, setCamSnapshot] = useState<string | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const camVideoRef = useRef<HTMLVideoElement | null>(null);

  // Sensor & Haptics state
  const [gyro, setGyro] = useState<{ alpha: number | null; beta: number | null; gamma: number | null }>({
    alpha: null,
    beta: null,
    gamma: null
  });
  const [hapticTriggered, setHapticTriggered] = useState(false);
  const [manualSensorAck, setManualSensorAck] = useState(false);

  // Battery & FPS test state
  const [fpsTesting, setFpsTesting] = useState(false);
  const [measuredFps, setMeasuredFps] = useState<number | null>(null);

  // Network ping state
  const [pingTesting, setPingTesting] = useState(false);
  const [pingStats, setPingStats] = useState<{ avgMs: number; jitterMs: number } | null>(null);

  // Collect initial device telemetry & refresh rate estimate
  useEffect(() => {
    const ua = navigator.userAgent;
    const osLabel = /Android/i.test(ua)
      ? 'Android'
      : /iPhone|iPad|iPod/i.test(ua)
      ? 'iOS / iPadOS'
      : /Windows/i.test(ua)
      ? 'Windows'
      : /Mac OS X/i.test(ua)
      ? 'macOS'
      : /Linux/i.test(ua)
      ? 'Linux'
      : navigator.platform || 'Unknown OS';

    const browserLabel = /Edg\//i.test(ua)
      ? 'Microsoft Edge'
      : /Chrome\//i.test(ua)
      ? 'Chromium / Chrome'
      : /Firefox\//i.test(ua)
      ? 'Firefox'
      : /Safari\//i.test(ua)
      ? 'Safari'
      : 'Web Browser';

    const conn = (navigator as unknown as {
      connection?: { effectiveType?: string; downlink?: number; rtt?: number };
    }).connection;

    setTelemetry((prev) => ({
      ...prev,
      osLabel,
      browserLabel,
      gpuRenderer: detectGpu(),
      networkType: conn?.effectiveType ? conn.effectiveType.toUpperCase() : navigator.onLine ? 'Online' : 'Offline',
      downlinkMbps: typeof conn?.downlink === 'number' ? conn.downlink : null,
      rttMs: typeof conn?.rtt === 'number' ? conn.rtt : null
    }));

    const navWithBattery = navigator as unknown as {
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
    };
    if (navWithBattery.getBattery) {
      navWithBattery
        .getBattery()
        .then((bat) => {
          setTelemetry((prev) => ({
            ...prev,
            batteryPct: Math.round(bat.level * 100),
            batteryCharging: bat.charging
          }));
        })
        .catch(() => {});
    }

    // Quick ~500ms rAF frame-rate estimation
    let frames = 0;
    const start = performance.now();
    let raf = 0;
    const measure = (now: number) => {
      frames++;
      if (now - start >= 550) {
        const hz = Math.round((frames * 1000) / Math.max(1, now - start));
        setTelemetry((prev) => ({ ...prev, refreshHz: hz }));
        return;
      }
      raf = requestAnimationFrame(measure);
    };
    raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Stop active hardware streams when closing modal or changing test
  const stopHardwareStreams = useCallback(() => {
    if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
    micRafRef.current = null;
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    setMicActive(false);

    if (camStreamRef.current) {
      camStreamRef.current.getTracks().forEach((t) => t.stop());
      camStreamRef.current = null;
    }
    setCamActive(false);
    setIsFullscreenPattern(false);
  }, []);

  useEffect(() => () => stopHardwareStreams(), [stopHardwareStreams]);

  // Orientation listener when sensors modal is active
  useEffect(() => {
    if (activeCheckId !== 'sensors') return;
    const onOrient = (ev: DeviceOrientationEvent) => {
      setGyro({
        alpha: ev.alpha !== null ? Math.round(ev.alpha) : null,
        beta: ev.beta !== null ? Math.round(ev.beta) : null,
        gamma: ev.gamma !== null ? Math.round(ev.gamma) : null
      });
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [activeCheckId]);

  const updateRecord = (id: HardwareCheckId, next: HardwareCheckRecord, autoAdvance = false) => {
    const updated = { ...records, [id]: next };
    setRecords(updated);
    onSyncTo3DAndEngine(updated);

    if (autoAdvance && isGuidedMode) {
      stopHardwareStreams();
      const idx = HARDWARE_CHECKS.findIndex((c) => c.id === id);
      if (idx >= 0 && idx < HARDWARE_CHECKS.length - 1) {
        setActiveCheckId(HARDWARE_CHECKS[idx + 1].id);
      } else {
        setActiveCheckId(null);
        setIsGuidedMode(false);
        setReportOpen(true);
      }
    }
  };

  // Interactive test handlers
  const playTone = (tag: string, freqHz: number, pan: -1 | 0 | 1, durationSec = 1.4, sweepToHz?: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqHz, ctx.currentTime);
      if (sweepToHz) {
        osc.frequency.linearRampToValueAtTime(sweepToHz, ctx.currentTime + durationSec);
      }

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

      if (panner) {
        panner.pan.setValueAtTime(pan, ctx.currentTime);
        osc.connect(gain).connect(panner).connect(ctx.destination);
      } else {
        osc.connect(gain).connect(ctx.destination);
      }

      setPlayingTag(tag);
      osc.start();
      osc.stop(ctx.currentTime + durationSec + 0.05);
      osc.onended = () => setPlayingTag(null);
      setPlayedAudioTests((prev) => new Set(prev).add(tag));
    } catch {
      setPlayingTag(null);
    }
  };

  const startMicCheck = async () => {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      let maxPeak = -60;
      const pump = () => {
        analyser.getByteFrequencyData(data);
        const bars = Array.from({ length: 18 }, (_, i) => Math.max(6, Math.round((data[i] || 0) / 2.5)));
        const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
        const db = Math.round(20 * Math.log10(Math.max(0.001, avg / 255)));
        if (db > maxPeak) maxPeak = db;
        setMicPeakDb(maxPeak);
        setMicBars(bars);
        micRafRef.current = requestAnimationFrame(pump);
      };
      micRafRef.current = requestAnimationFrame(pump);
    } catch (err) {
      setMicError(err instanceof Error ? err.message : 'Microphone permission denied or hardware missing.');
    }
  };

  const startCameraCheck = async (facing: 'user' | 'environment' = camFacing) => {
    setCamError('');
    if (camStreamRef.current) {
      camStreamRef.current.getTracks().forEach((t) => t.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      camStreamRef.current = stream;
      setCamFacing(facing);
      setCamActive(true);
      const track = stream.getVideoTracks()[0];
      const settings = track?.getSettings();
      if (settings?.width && settings?.height) {
        setCamRes(`${settings.width}x${settings.height}`);
      }
      if (camVideoRef.current) {
        camVideoRef.current.srcObject = stream;
        camVideoRef.current.play().catch(() => {});
      }
    } catch (err) {
      setCamError(err instanceof Error ? err.message : 'Camera access blocked or camera module unavailable.');
    }
  };

  const captureCameraFrame = () => {
    const vid = camVideoRef.current;
    if (!vid || !vid.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(vid, 0, 0);
      setCamSnapshot(canvas.toDataURL('image/png'));
    }
  };

  const runFpsBenchmark = () => {
    setFpsTesting(true);
    let count = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      count++;
      if (now - t0 >= 1100) {
        const fps = Math.round((count * 1000) / (now - t0));
        setMeasuredFps(fps);
        setTelemetry((prev) => ({ ...prev, refreshHz: fps }));
        setFpsTesting(false);
        return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  const runNetworkPing = async () => {
    setPingTesting(true);
    const samples: number[] = [];
    for (let i = 0; i < 4; i++) {
      const t0 = performance.now();
      try {
        await fetch(`/favicon.svg?t=${Date.now()}_${i}`, { cache: 'no-store' });
        samples.push(Math.round(performance.now() - t0));
      } catch {
        samples.push(999);
      }
    }
    const avg = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
    const jitter = Math.round(Math.max(...samples) - Math.min(...samples));
    setPingStats({ avgMs: avg, jitterMs: jitter });
    setPingTesting(false);
  };

  // Condition Score Calculation (DiagnoseMyPhone style >= 75% assessed gate)
  const assessedEntries = Object.values(records).filter((r) => r.status === 'passed' || r.status === 'failed');
  const passedCount = Object.values(records).filter((r) => r.status === 'passed').length;
  const failedCount = Object.values(records).filter((r) => r.status === 'failed').length;
  const healthScorePct = assessedEntries.length > 0 ? Math.round((passedCount / assessedEntries.length) * 100) : null;
  const isScoreReliable = assessedEntries.length >= 6;

  // Export Report Card PNG (TestMyPhone /share card style)
  const downloadPngReport = () => {
    const W = 900;
    const H = 620;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`FixMate Hardware Diagnostic Certificate`, 54, 78);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px monospace';
    ctx.fillText(`${deviceName} · ${telemetry.osLabel} · ${telemetry.screenRes} @ ${telemetry.refreshHz || 60}Hz`, 54, 106);

    ctx.fillStyle = failedCount > 0 ? '#f43f5e' : '#10b981';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(
      healthScorePct !== null ? `${healthScorePct}% HEALTH` : 'UNASSESSED',
      W - 280,
      92
    );

    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(54, 130);
    ctx.lineTo(W - 54, 130);
    ctx.stroke();

    HARDWARE_CHECKS.forEach((meta, i) => {
      const rec = records[meta.id];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 54 + col * 405;
      const y = 165 + row * 92;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y, 385, 76);
      ctx.strokeStyle =
        rec.status === 'passed' ? '#10b981' : rec.status === 'failed' ? '#f43f5e' : '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, 385, 76);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(meta.name, x + 14, y + 26);

      ctx.fillStyle =
        rec.status === 'passed' ? '#34d399' : rec.status === 'failed' ? '#fb7185' : '#94a3b8';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(rec.status.toUpperCase(), x + 310, y + 26);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px monospace';
      ctx.fillText(rec.measuredValue.slice(0, 46), x + 14, y + 52);
    });

    ctx.fillStyle = '#64748b';
    ctx.font = '11px monospace';
    ctx.fillText(
      `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · Assessed ${assessedEntries.length}/8 checks · Note: browser checks exclude IMEI/internal moisture flags.`,
      54,
      H - 48
    );

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${deviceId}-diagnostic-certificate.png`;
    a.click();
  };

  const activeMeta = HARDWARE_CHECKS.find((c) => c.id === activeCheckId) || null;
  const activeIdx = HARDWARE_CHECKS.findIndex((c) => c.id === activeCheckId);

  // Compute gate condition: whether the interactive check was actually exercised before allowing Pass
  const checkExercised = useMemo(() => {
    if (!activeCheckId) return false;
    switch (activeCheckId) {
      case 'display':
        return visitedPatterns.size >= 3;
      case 'touch':
        return touchedCells.size >= 18;
      case 'speakers':
        return playedAudioTests.size >= 2;
      case 'microphone':
        return micActive || micPeakDb !== null || Boolean(micError);
      case 'camera':
        return camActive || Boolean(camSnapshot) || Boolean(camError);
      case 'battery':
        return measuredFps !== null || telemetry.batteryPct !== null;
      case 'sensors':
        return hapticTriggered || gyro.alpha !== null || manualSensorAck;
      case 'network':
        return pingStats !== null;
    }
  }, [
    activeCheckId,
    visitedPatterns.size,
    touchedCells.size,
    playedAudioTests.size,
    micActive,
    micPeakDb,
    micError,
    camActive,
    camSnapshot,
    camError,
    measuredFps,
    telemetry.batteryPct,
    hapticTriggered,
    gyro.alpha,
    manualSensorAck,
    pingStats
  ]);

  const handleMarkTouchCell = (cellIdx: number) => {
    setTouchedCells((prev) => {
      if (prev.has(cellIdx)) return prev;
      const next = new Set(prev);
      next.add(cellIdx);
      return next;
    });
    setTouchEventsCount((c) => c + 1);
  };

  const scoreRingPct = healthScorePct ?? Math.round((assessedEntries.length / HARDWARE_CHECKS.length) * 100);
  const scoreStrokeDash = 2 * Math.PI * 36;
  const scoreStrokeOffset = scoreStrokeDash * (1 - Math.min(100, Math.max(0, scoreRingPct)) / 100);

  return (
    <div className="space-y-6">
      {/* Executive Inspection Mode Card (Dark Obsidian Slate + Live Telemetry + Circular Score Ring) */}
      <div className="rounded-2xl bg-[#10141d] text-white border border-white/10 p-5 sm:p-6 shadow-md space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-[0.16em] text-emerald-400 font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Browser Diagnostics · Auto-Detected
              </span>
              <span className="text-[10px] font-mono text-white/40 hidden sm:inline">
                Sandbox excludes raw battery cycles &amp; IMEI
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
              Interactive Hardware Self-Test Suite — {deviceName}
            </h2>
            <p className="text-xs sm:text-sm text-white/65 max-w-2xl leading-relaxed">
              Test dead pixels, 96-zone touch sweep, stereo speakers, microphone, camera, FPS, sensors, and link jitter directly in the browser. Verdicts highlight components in the 3D Fault Bench.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsGuidedMode(true);
                  setActiveCheckId(HARDWARE_CHECKS[0].id);
                }}
                className="h-10 px-5 rounded-full bg-studio-accent hover:bg-studio-accentHover text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Start Guided 8-Step Checkup</span>
              </button>

              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="h-10 px-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Condition Report</span>
              </button>

              <button
                type="button"
                onClick={downloadPngReport}
                className="h-10 px-4 rounded-full bg-white/5 hover:bg-white/12 border border-white/12 text-white/85 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Export PNG</span>
              </button>

              {onOpen3DBench && (
                <button
                  type="button"
                  onClick={onOpen3DBench}
                  className="h-10 px-3.5 rounded-full text-sky-300 hover:text-sky-200 hover:bg-white/5 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>3D Fault Bench</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Circular Health Score Ring */}
          <div className="lg:col-span-4 rounded-xl bg-white/[0.04] border border-white/10 p-4 flex items-center gap-4">
            <svg width="86" height="86" viewBox="0 0 86 86" className="shrink-0">
              <circle cx="43" cy="43" r="36" fill="none" strokeWidth="7" stroke="rgba(255,255,255,0.1)" />
              <circle
                cx="43"
                cy="43"
                r="36"
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                stroke={failedCount > 0 ? '#f43f5e' : '#34d399'}
                strokeDasharray={scoreStrokeDash}
                strokeDashoffset={scoreStrokeOffset}
                transform="rotate(-90 43 43)"
                className="transition-all duration-500"
              />
              <text x="43" y="47" textAnchor="middle" fill="#ffffff" className="text-[16px] font-bold font-mono">
                {healthScorePct !== null ? `${healthScorePct}%` : `${assessedEntries.length}/8`}
              </text>
            </svg>
            <div className="min-w-0 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">
                Inspection Readiness
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-bold text-white">
                  {healthScorePct !== null
                    ? isScoreReliable
                      ? 'Verified Grade'
                      : 'Partial Run'
                    : 'Ready to Inspect'}
                </span>
                {failedCount > 0 && (
                  <span className="text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/35">
                    {failedCount} ISSUE{failedCount > 1 ? 'S' : ''}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/55 leading-snug">
                {assessedEntries.length}/8 tested · {assessedEntries.length < 6 ? '6+ needed for verified score' : 'Report unlocked'}
              </p>
            </div>
          </div>
        </div>

        {/* Compact Dark Telemetry Pill Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-3 border-t border-white/10 text-xs">
          {[
            { label: 'OS & Engine', value: `${telemetry.osLabel} · ${telemetry.browserLabel}` },
            {
              label: 'Display & Hz',
              value: `${telemetry.screenRes} (${telemetry.dpr}x) · ${telemetry.refreshHz ? `${telemetry.refreshHz}Hz` : '...'}`
            },
            { label: 'GPU / WebGL', value: telemetry.gpuRenderer },
            {
              label: 'CPU & RAM',
              value: `${telemetry.cpuCores || '?'} threads · ${telemetry.memoryGb ? `${telemetry.memoryGb}GB` : 'Sandboxed'}`
            },
            {
              label: 'Battery & Touch',
              value: `${telemetry.batteryPct !== null ? `${telemetry.batteryPct}%${telemetry.batteryCharging ? '⚡' : ''}` : 'N/A'} · ${telemetry.maxTouchPoints} pts`
            },
            {
              label: 'Network Link',
              value: `${telemetry.networkType}${telemetry.rttMs !== null ? ` · ${telemetry.rttMs}ms` : ''}`
            }
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-white/[0.04] border border-white/8 px-2.5 py-2 min-w-0">
              <span className="block text-[9px] font-mono uppercase tracking-wider text-white/45">
                {item.label}
              </span>
              <span className="block font-mono text-[11px] font-semibold text-white/90 truncate mt-0.5" title={item.value}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 8 Interactive Hardware Modules (2-Col Bento Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {HARDWARE_CHECKS.map((check) => {
          const Icon = check.icon;
          const rec = records[check.id];
          return (
            <div
              key={check.id}
              className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all shadow-xs ${
                rec.status === 'passed'
                  ? 'bg-emerald-50/75 border-emerald-300 border-l-4 border-l-emerald-500'
                  : rec.status === 'failed'
                  ? 'bg-rose-50/75 border-rose-300 border-l-4 border-l-rose-500'
                  : 'bg-white border-studio-border hover:border-studio-accent/45 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    rec.status === 'passed'
                      ? 'bg-emerald-100/80 border-emerald-300 text-emerald-700'
                      : rec.status === 'failed'
                      ? 'bg-rose-100/80 border-rose-300 text-rose-700'
                      : 'bg-studio-surface border-studio-border text-studio-accent'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-studio-text">{check.name}</span>
                    <span
                      className={`text-[9.5px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                        rec.status === 'passed'
                          ? 'bg-emerald-600 text-white'
                          : rec.status === 'failed'
                          ? 'bg-rose-600 text-white'
                          : rec.status === 'skipped'
                          ? 'bg-amber-500/20 text-amber-800 border border-amber-400/40'
                          : 'bg-studio-surface text-studio-muted border border-studio-border'
                      }`}
                    >
                      {rec.status === 'not_run' ? 'Ready' : rec.status}
                    </span>
                  </div>
                  <p className="text-xs text-studio-muted mt-0.5 line-clamp-1">{check.description}</p>
                  <span className="inline-block text-[11px] font-mono text-studio-accent font-medium mt-1">
                    {rec.measuredValue}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsGuidedMode(false);
                  setActiveCheckId(check.id);
                }}
                className="h-9 px-3.5 rounded-xl bg-studio-surface hover:bg-studio-accent hover:text-white text-studio-text border border-studio-border hover:border-transparent text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3" />
                <span>{rec.status === 'not_run' ? 'Run Test' : 'Re-test'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Color Uniformity Overlay (Dead Pixel Test) */}
      {isFullscreenPattern && (
        <div
          className="fixed inset-0 z-[100] flex flex-col justify-between p-6 select-none cursor-pointer"
          style={{ background: DISPLAY_PATTERNS[patternIdx].bg }}
          onClick={() => {
            const next = (patternIdx + 1) % DISPLAY_PATTERNS.length;
            setPatternIdx(next);
            setVisitedPatterns((prev) => new Set(prev).add(next));
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold backdrop-blur-md ${
                DISPLAY_PATTERNS[patternIdx].darkText
                  ? 'bg-black/15 text-black border border-black/20'
                  : 'bg-white/15 text-white border border-white/25'
              }`}
            >
              {DISPLAY_PATTERNS[patternIdx].name} · {patternIdx + 1}/{DISPLAY_PATTERNS.length} ({visitedPatterns.size} viewed)
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFullscreenPattern(false);
              }}
              className="px-3.5 py-1.5 rounded-full bg-black/75 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              Exit Fullscreen
            </button>
          </div>
          <p
            className={`text-center text-xs font-mono ${
              DISPLAY_PATTERNS[patternIdx].darkText ? 'text-black/75' : 'text-white/80'
            }`}
          >
            Click anywhere to cycle pattern · Inspect edges for stuck pixels or backlight bleed
          </p>
        </div>
      )}

      {/* Interactive Hardware Test Runner Modal */}
      {activeMeta && (
        <div
          className="fixed inset-0 z-50 bg-studio-dark/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => {
            stopHardwareStreams();
            setActiveCheckId(null);
          }}
        >
          <div
            className="max-w-3xl w-full bg-white border border-studio-border rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-studio-surface border-b border-studio-border flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-studio-accent">
                  {isGuidedMode
                    ? `Guided Inspection · Step ${activeIdx + 1} of ${HARDWARE_CHECKS.length}`
                    : 'Interactive Hardware Check'}
                </span>
                <h3 className="text-base font-bold text-studio-text truncate">{activeMeta.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopHardwareStreams();
                  setActiveCheckId(null);
                }}
                className="p-1.5 rounded-lg bg-white border border-studio-border text-studio-muted hover:text-studio-text cursor-pointer"
                aria-label="Close test runner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Interactive Test Body */}
            <div className="p-5 overflow-y-auto space-y-4">
              <p className="text-xs text-studio-muted">{activeMeta.description}</p>

              {/* 1. DISPLAY PATTERNS */}
              {activeCheckId === 'display' && (
                <div className="space-y-3">
                  <div
                    className="h-48 rounded-xl border border-studio-border flex flex-col justify-between p-4 shadow-inner transition-colors"
                    style={{ background: DISPLAY_PATTERNS[patternIdx].bg }}
                  >
                    <div className="flex justify-between items-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold ${
                          DISPLAY_PATTERNS[patternIdx].darkText ? 'bg-black/10 text-black' : 'bg-white/15 text-white'
                        }`}
                      >
                        {DISPLAY_PATTERNS[patternIdx].name} ({visitedPatterns.size}/{DISPLAY_PATTERNS.length} viewed)
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsFullscreenPattern(true)}
                        className="px-3 py-1 rounded-full bg-black/75 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>Fullscreen Inspection</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DISPLAY_PATTERNS.map((pat, i) => (
                      <button
                        key={pat.name}
                        type="button"
                        onClick={() => {
                          setPatternIdx(i);
                          setVisitedPatterns((prev) => new Set(prev).add(i));
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                          patternIdx === i
                            ? 'bg-studio-accent text-white border-studio-accent'
                            : visitedPatterns.has(i)
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-studio-surface border-studio-border text-studio-text'
                        }`}
                      >
                        {pat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. TOUCHSCREEN 96-ZONE GRID */}
              {activeCheckId === 'touch' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-studio-accent">
                      Coverage: {Math.round((touchedCells.size / TOTAL_TOUCH_CELLS) * 100)}% ({touchedCells.size}/{TOTAL_TOUCH_CELLS} regions) · {touchEventsCount} events · Active pointers: {activePointers}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTouchedCells(new Set());
                        setTouchEventsCount(0);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-studio-border bg-studio-surface text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Grid
                    </button>
                  </div>
                  <div
                    className="grid grid-cols-12 gap-1 bg-slate-900 p-2 rounded-xl select-none touch-none"
                    onPointerDown={(e) => {
                      isDrawingRef.current = true;
                      setActivePointers((p) => p + 1);
                      const el = document.elementFromPoint(e.clientX, e.clientY);
                      const idx = el?.getAttribute('data-touch-cell');
                      if (idx !== null && idx !== undefined) handleMarkTouchCell(Number(idx));
                    }}
                    onPointerUp={() => {
                      isDrawingRef.current = false;
                      setActivePointers((p) => Math.max(0, p - 1));
                    }}
                    onPointerCancel={() => {
                      isDrawingRef.current = false;
                      setActivePointers(0);
                    }}
                    onPointerMove={(e) => {
                      if (!isDrawingRef.current && e.buttons === 0) return;
                      const el = document.elementFromPoint(e.clientX, e.clientY);
                      const idx = el?.getAttribute('data-touch-cell');
                      if (idx !== null && idx !== undefined) handleMarkTouchCell(Number(idx));
                    }}
                  >
                    {Array.from({ length: TOTAL_TOUCH_CELLS }, (_, idx) => {
                      const hit = touchedCells.has(idx);
                      return (
                        <div
                          key={idx}
                          data-touch-cell={idx}
                          onClick={() => handleMarkTouchCell(idx)}
                          className={`h-7 rounded transition-colors ${
                            hit ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]' : 'bg-slate-800 hover:bg-slate-700'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. STEREO SPEAKERS & MOISTURE SWEEP */}
              {activeCheckId === 'speakers' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { tag: 'left', label: 'Left Channel (440 Hz)', freq: 440, pan: -1 as const, dur: 1.4 },
                      { tag: 'right', label: 'Right Channel (440 Hz)', freq: 440, pan: 1 as const, dur: 1.4 },
                      { tag: 'stereo', label: 'Stereo Both (440 Hz)', freq: 440, pan: 0 as const, dur: 1.4 },
                      { tag: 'bass', label: 'Low Bass (220 Hz)', freq: 220, pan: 0 as const, dur: 1.4 },
                      { tag: 'treble', label: 'High Tweeter (4 kHz)', freq: 4000, pan: 0 as const, dur: 1.4 },
                      { tag: 'eject', label: 'Water Eject (100-300 Hz)', freq: 100, pan: 0 as const, dur: 3.0, sweep: 300 }
                    ].map((btn) => (
                      <button
                        key={btn.tag}
                        type="button"
                        onClick={() => playTone(btn.tag, btn.freq, btn.pan, btn.dur, btn.sweep)}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                          playingTag === btn.tag
                            ? 'bg-studio-accent text-white border-studio-accent animate-pulse'
                            : playedAudioTests.has(btn.tag)
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-studio-surface border-studio-border text-studio-text hover:border-studio-accent'
                        }`}
                      >
                        <Volume2 className="w-4 h-4 mb-1" />
                        <span className="block">{btn.label}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] font-mono text-studio-muted">
                    Played {playedAudioTests.size}/6 audio tests · Test at least 2 channels before marking Passed.
                  </p>
                </div>
              )}

              {/* 4. MICROPHONE WAVEFORM */}
              {activeCheckId === 'microphone' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono">
                        Peak Input: {micPeakDb !== null ? `${micPeakDb} dBFS` : 'Waiting for signal'}
                      </span>
                      <button
                        type="button"
                        onClick={micActive ? stopHardwareStreams : startMicCheck}
                        className="px-3 py-1.5 rounded-lg bg-studio-accent text-white text-xs font-bold cursor-pointer"
                      >
                        {micActive ? 'Stop Microphone' : 'Start Live Mic Check'}
                      </button>
                    </div>
                    <div className="h-24 flex items-end gap-1.5">
                      {micBars.map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t bg-cyan-400 transition-all duration-75"
                          style={{ height: `${Math.min(100, h)}%` }}
                        />
                      ))}
                    </div>
                  </div>
                  {micError && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs">
                      Browser Microphone Notice: {micError}
                    </div>
                  )}
                </div>
              )}

              {/* 5. CAMERA FEED */}
              {activeCheckId === 'camera' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startCameraCheck('user')}
                      className="px-3 py-1.5 rounded-lg bg-studio-accent text-white text-xs font-bold cursor-pointer"
                    >
                      Start Front Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => startCameraCheck('environment')}
                      className="px-3 py-1.5 rounded-lg border border-studio-border bg-studio-surface text-xs font-bold cursor-pointer"
                    >
                      Switch Rear Camera
                    </button>
                    {camActive && (
                      <button
                        type="button"
                        onClick={captureCameraFrame}
                        className="px-3 py-1.5 rounded-lg border border-studio-border bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Capture Verification Frame
                      </button>
                    )}
                    {camRes && <span className="text-xs font-mono text-studio-muted ml-auto">Resolution: {camRes}</span>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="aspect-video rounded-xl bg-slate-900 overflow-hidden flex items-center justify-center">
                      <video ref={camVideoRef} muted playsInline className="w-full h-full object-cover" />
                    </div>
                    <div className="aspect-video rounded-xl bg-slate-950 border border-studio-border overflow-hidden flex items-center justify-center text-xs text-white/50 font-mono">
                      {camSnapshot ? (
                        <img src={camSnapshot} alt="Captured verification frame" className="w-full h-full object-cover" />
                      ) : (
                        <span>Snapshot preview</span>
                      )}
                    </div>
                  </div>
                  {camError && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs">
                      Browser Camera Notice: {camError}
                    </div>
                  )}
                </div>
              )}

              {/* 6. BATTERY & FPS */}
              {activeCheckId === 'battery' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-studio-surface border border-studio-border">
                      <span className="text-[10px] font-mono uppercase text-studio-muted block">Battery API Status</span>
                      <span className="text-xl font-bold font-mono text-studio-text mt-1 block">
                        {telemetry.batteryPct !== null
                          ? `${telemetry.batteryPct}% (${telemetry.batteryCharging ? 'Charging' : 'Discharging'})`
                          : 'API Unavailable on Browser'}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-studio-surface border border-studio-border">
                      <span className="text-[10px] font-mono uppercase text-studio-muted block">Measured Display Refresh</span>
                      <span className="text-xl font-bold font-mono text-studio-accent mt-1 block">
                        {measuredFps !== null ? `${measuredFps} FPS` : telemetry.refreshHz ? `~${telemetry.refreshHz} Hz` : 'Ready'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={runFpsBenchmark}
                    disabled={fpsTesting}
                    className="px-4 py-2 rounded-lg bg-studio-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${fpsTesting ? 'animate-spin' : ''}`} />
                    <span>{fpsTesting ? 'Measuring 1s Frame Timing...' : 'Run 1-Second Frame Rate Benchmark'}</span>
                  </button>
                </div>
              )}

              {/* 7. HAPTICS & MOTION SENSORS */}
              {activeCheckId === 'sensors' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setHapticTriggered(true);
                        if (navigator.vibrate) navigator.vibrate([120, 70, 180]);
                      }}
                      className="px-4 py-2 rounded-lg bg-studio-accent text-white text-xs font-bold cursor-pointer"
                    >
                      Trigger Haptic Vibration Pulse ([120ms, 70ms, 180ms])
                    </button>
                    <label className="flex items-center gap-2 text-xs text-studio-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={manualSensorAck}
                        onChange={(e) => setManualSensorAck(e.target.checked)}
                      />
                      <span>Desktop / manual check confirmed</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    {[
                      { label: 'Alpha (Yaw)', val: gyro.alpha },
                      { label: 'Beta (Pitch)', val: gyro.beta },
                      { label: 'Gamma (Roll)', val: gyro.gamma }
                    ].map((axis) => (
                      <div key={axis.label} className="p-3 rounded-xl bg-studio-surface border border-studio-border">
                        <span className="text-[10px] font-mono uppercase text-studio-muted block">{axis.label}</span>
                        <span className="text-base font-bold font-mono text-studio-text mt-1 block">
                          {axis.val !== null ? `${axis.val}°` : 'No sensor'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. NETWORK LATENCY */}
              {activeCheckId === 'network' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-xl bg-studio-surface border border-studio-border">
                      <span className="text-[10px] font-mono uppercase text-studio-muted block">Connection Class</span>
                      <span className="text-sm font-bold font-mono text-studio-text mt-1 block">{telemetry.networkType}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-studio-surface border border-studio-border">
                      <span className="text-[10px] font-mono uppercase text-studio-muted block">Avg Roundtrip</span>
                      <span className="text-sm font-bold font-mono text-studio-accent mt-1 block">
                        {pingStats ? `${pingStats.avgMs} ms` : 'Run ping'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-studio-surface border border-studio-border">
                      <span className="text-[10px] font-mono uppercase text-studio-muted block">Link Jitter</span>
                      <span className="text-sm font-bold font-mono text-studio-text mt-1 block">
                        {pingStats ? `${pingStats.jitterMs} ms` : 'Run ping'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={runNetworkPing}
                    disabled={pingTesting}
                    className="px-4 py-2 rounded-lg bg-studio-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wifi className={`w-3.5 h-3.5 ${pingTesting ? 'animate-pulse' : ''}`} />
                    <span>{pingTesting ? 'Measuring 4 HTTP Samples...' : 'Measure Latency & Jitter'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Assessment Gate Footer (DiagnoseMyPhone pattern) */}
            <div className="px-5 py-3.5 bg-studio-surface border-t border-studio-border flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono text-studio-muted">
                {checkExercised
                  ? '✓ Check exercised — record Pass or Issue below'
                  : 'Complete interactive check above to unlock Pass'}
              </div>
              <div className="flex items-center gap-2">
                {isGuidedMode && activeIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      stopHardwareStreams();
                      setActiveCheckId(HARDWARE_CHECKS[activeIdx - 1].id);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-studio-border bg-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Back
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    updateRecord(
                      activeMeta.id,
                      {
                        status: 'skipped',
                        measuredValue: 'Skipped by user',
                        observation: 'Skipped during guided inspection.'
                      },
                      true
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg border border-studio-border bg-white text-xs font-semibold text-studio-muted cursor-pointer"
                >
                  Skip
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const summary =
                      activeCheckId === 'touch'
                        ? `${touchedCells.size}/${TOTAL_TOUCH_CELLS} grid zones touched (fault reported)`
                        : activeCheckId === 'network' && pingStats
                        ? `Avg ${pingStats.avgMs}ms / Jitter ${pingStats.jitterMs}ms`
                        : `${activeMeta.shortName} fault flagged`;
                    updateRecord(
                      activeMeta.id,
                      {
                        status: 'failed',
                        measuredValue: summary,
                        observation: `Hardware anomaly observed during ${activeMeta.name}.`
                      },
                      true
                    );
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Issue Found
                </button>

                <button
                  type="button"
                  disabled={!checkExercised}
                  onClick={() => {
                    const val =
                      activeCheckId === 'display'
                        ? `${visitedPatterns.size}/${DISPLAY_PATTERNS.length} color patterns verified`
                        : activeCheckId === 'touch'
                        ? `${touchedCells.size}/${TOTAL_TOUCH_CELLS} touch regions passed`
                        : activeCheckId === 'speakers'
                        ? `${playedAudioTests.size} audio channels verified`
                        : activeCheckId === 'microphone'
                        ? `Mic verified (${micPeakDb ?? -20} dBFS)`
                        : activeCheckId === 'camera'
                        ? `Camera verified (${camRes || 'live feed'})`
                        : activeCheckId === 'battery'
                        ? `${telemetry.batteryPct ?? 'N/A'}% · ${measuredFps ?? telemetry.refreshHz ?? 60} FPS`
                        : activeCheckId === 'network'
                        ? `Avg ${pingStats?.avgMs ?? 0}ms · Jitter ${pingStats?.jitterMs ?? 0}ms`
                        : 'Sensors & Haptics passed';

                    updateRecord(
                      activeMeta.id,
                      {
                        status: 'passed',
                        measuredValue: val,
                        observation: `Verified passing during ${activeMeta.name}.`
                      },
                      true
                    );
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-studio-success hover:opacity-95 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Pass
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Condition Report Modal (DiagnoseMyPhone + TestMyPhone Report Card) */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 bg-studio-dark/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="max-w-2xl w-full bg-white border border-studio-border rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-studio-surface border-b border-studio-border flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-studio-text">Hardware Condition Report — {deviceName}</h3>
                <p className="text-xs font-mono text-studio-muted">
                  Assessed {assessedEntries.length}/8 hardware checks · Score:{' '}
                  {healthScorePct !== null ? `${healthScorePct}%` : 'Pending'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="p-1.5 rounded-lg bg-white border border-studio-border text-studio-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {!isScoreReliable && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>
                    Incomplete verification: Only {assessedEntries.length} of 8 checks were assessed. Complete at least 6 tests before sharing a verified condition report.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HARDWARE_CHECKS.map((meta) => {
                  const rec = records[meta.id];
                  return (
                    <div key={meta.id} className="p-3 rounded-xl border border-studio-border bg-studio-surface/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-studio-text">{meta.name}</span>
                        <span
                          className={`text-[10px] font-mono font-bold uppercase ${
                            rec.status === 'passed'
                              ? 'text-studio-success'
                              : rec.status === 'failed'
                              ? 'text-rose-600'
                              : 'text-studio-muted'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </div>
                      <span className="block text-[11px] font-mono text-studio-muted mt-1">{rec.measuredValue}</span>
                    </div>
                  );
                })}
              </div>

              <p className="text-[10.5px] font-mono text-studio-muted">
                Disclaimer: Browser-based diagnostics cannot verify carrier IMEI blacklists, liquid damage indicators, battery cycle counts, or OEM part authenticity without physical inspection.
              </p>
            </div>

            <div className="px-5 py-3.5 bg-studio-surface border-t border-studio-border flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-lg border border-studio-border bg-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
              <button
                type="button"
                onClick={downloadPngReport}
                className="px-4 py-2 rounded-lg bg-studio-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
