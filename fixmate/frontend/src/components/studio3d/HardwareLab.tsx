import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Layers,
  Search,
  Wrench,
  Hammer,
  Plug,
  ArrowLeftRight,
  Eye,
  EyeOff,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  ShieldAlert,
  Info,
  RefreshCw,
  ListChecks,
  Battery,
  Cpu,
  Smartphone
} from 'lucide-react';
import type { DeviceProfile, SubsystemGroup } from '@fixmate/model';
import type { LabComponent, LabDevice, LabStep } from '../../data/hardwareLab';
import {
  LAB_BENCH_TOOLS,
  type LabAssemblyFastenMethod,
  type LabBenchMission,
  type LabBenchWire,
  type LabFastener,
  type LabMissionOutcome,
  type LabTestPoint
} from '../../data/lab/manifestSchema';
import {
  COMPARE_ROWS,
  SMARTPHONE_CATALOG,
  getCompareSubsystems,
  getCompareValue,
  isReferenceProfile
} from '../../data/hardwareLab';

export type LabMode =
  | 'explore'
  | 'exploded'
  | 'find-part'
  | 'disassembly'
  | 'assembly'
  | 'workbench'
  | 'compare';

interface ModeDef {
  id: LabMode;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

const MODES: ModeDef[] = [
  { id: 'explore', label: 'Component Explorer', shortLabel: 'Explore', icon: Compass },
  { id: 'exploded', label: 'Exploded View', shortLabel: 'Exploded', icon: Layers },
  { id: 'find-part', label: 'Find the Part', shortLabel: 'Find the Part', icon: Search },
  { id: 'disassembly', label: 'Disassembly', shortLabel: 'Disassembly', icon: Wrench },
  { id: 'assembly', label: 'Assembly', shortLabel: 'Assembly', icon: Hammer },
  { id: 'workbench', label: 'Connection Workbench', shortLabel: 'Workbench', icon: Plug },
  { id: 'compare', label: 'Compare Devices', shortLabel: 'Compare', icon: ArrowLeftRight }
];

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function animateProgress(
  from: number,
  to: number,
  setProgress: React.Dispatch<React.SetStateAction<number>>,
  rafRef: React.MutableRefObject<number | null>
) {
  if (rafRef.current) cancelAnimationFrame(rafRef.current);
  if (prefersReducedMotion() || Math.abs(to - from) < 0.002) {
    setProgress(to);
    return;
  }
  const start = performance.now();
  const duration = 520;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = t * t * (3 - 2 * t);
    setProgress(from + (to - from) * eased);
    if (t < 1) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
      setProgress(to);
    }
  };
  rafRef.current = requestAnimationFrame(tick);
}

const panelShell =
  'absolute right-4 top-32 sm:top-36 z-30 max-w-[calc(100%-2rem)] max-h-[calc(100%-15rem)] flex flex-col overflow-hidden rounded-2xl border border-studio-border bg-studio-surface/95 text-studio-text shadow-xl backdrop-blur-md pointer-events-auto';

const PanelHeader: React.FC<{
  icon: React.FC<{ className?: string }>;
  title: string;
  subtitle?: string;
  onClose?: () => void;
}> = ({ icon: Icon, title, subtitle, onClose }) => (
  <div className="flex items-start justify-between gap-2 border-b border-studio-border px-3.5 py-2.5 shrink-0">
    <div className="flex items-start gap-2 min-w-0">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-studio-accent" />
      <div className="min-w-0">
        <h3 className="text-xs font-bold tracking-wide text-studio-text">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[10px] font-mono text-studio-muted truncate">{subtitle}</p>}
      </div>
    </div>
    {onClose && (
      <button
        type="button"
        onClick={onClose}
        title="Close panel"
        aria-label="Close panel"
        className="rounded-md px-1.5 text-studio-muted hover:bg-studio-surfaceSecondary hover:text-studio-text"
      >
        ✕
      </button>
    )}
  </div>
);

const SafetyBox: React.FC<{ lines: string[]; title?: string }> = ({ lines, title = 'Safety' }) => {
  if (!lines.length) return null;
  return (
    <div className="rounded-lg border border-studio-warning/40 bg-studio-warning/10 px-2.5 py-2">
      <div className="mb-1 flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-wider text-studio-warning">
        <AlertTriangle className="h-3 w-3" /> {title}
      </div>
      <ul className="space-y-1">
        {lines.map((line, index) => (
          <li key={`${line}-${index}`} className="text-[10.5px] leading-snug text-studio-text">
            • {line}
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Bottom toolbar                                                      */
/* ------------------------------------------------------------------ */

export const HardwareLabToolbar: React.FC<{
  mode: LabMode;
  onModeChange: (mode: LabMode) => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  lab: LabDevice;
}> = ({ mode, onModeChange, showLabels, onToggleLabels, lab }) => (
  <div className="flex items-center justify-between gap-2 border-t border-studio-border bg-studio-surface px-3 py-1.5 shrink-0 z-30">
    <div
      role="tablist"
      aria-label="Hardware lab modes"
      className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {MODES.map(({ id, label, shortLabel, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            title={label}
            onClick={() => onModeChange(id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
              active
                ? 'bg-studio-accent text-white shadow-sm'
                : 'text-studio-text hover:bg-studio-surfaceSecondary border border-transparent'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{shortLabel}</span>
          </button>
        );
      })}
    </div>

    <div className="flex shrink-0 items-center gap-1.5">
      <span
        title={lab.accuracyNote}
        className={`hidden md:inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider ${
          lab.accuracy === 'reference-profile'
            ? 'border-studio-success/40 bg-studio-success/10 text-studio-success'
            : 'border-studio-warning/40 bg-studio-warning/10 text-studio-warning'
        }`}
      >
        {lab.accuracy === 'reference-profile' ? 'Reference profile' : 'Approx. model'}
      </span>
      <button
        type="button"
        onClick={onToggleLabels}
        aria-pressed={showLabels}
        title={showLabels ? 'Hide component labels' : 'Show component labels'}
        className="flex items-center gap-1 rounded-lg border border-studio-border bg-studio-surface px-2 py-1.5 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
      >
        {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        <span className="hidden sm:inline">Labels</span>
      </button>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Explore                                                             */
/* ------------------------------------------------------------------ */

const ExplorePanel: React.FC<{ lab: LabDevice; onModeChange: (mode: LabMode) => void }> = ({ lab, onModeChange }) => {
  const [collapsed, setCollapsed] = useState(false);
  const parts = lab.components.filter((component) => component.classification === 'service-part').length;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className={`${panelShell} w-auto flex-row items-center gap-2 px-3 py-2 text-[11px] font-semibold`}
        title="Open device dossier"
      >
        <Smartphone className="h-3.5 w-3.5 text-studio-accent" />
        {lab.displayName}
      </button>
    );
  }

  return (
    <aside className={`${panelShell} w-[20rem]`} aria-label="Device dossier">
      <PanelHeader
        icon={Smartphone}
        title={lab.displayName}
        subtitle={`${lab.brand} · ${lab.category}`}
        onClose={() => setCollapsed(true)}
      />
      <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
        <div
          className={`rounded-lg border px-2.5 py-2 text-[10px] leading-relaxed ${
            lab.accuracy === 'reference-profile'
              ? 'border-studio-success/40 bg-studio-success/10'
              : 'border-studio-warning/40 bg-studio-warning/10'
          }`}
        >
          <div className="mb-0.5 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider">
            <Info className="h-3 w-3" /> {lab.accuracyLabel}
          </div>
          <p className="text-studio-text/85">{lab.accuracyNote}</p>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 px-2 py-1.5">
            <span className="block font-mono text-[13px] font-bold">{parts}</span>
            <span className="text-[9px] font-mono uppercase text-studio-muted">Parts</span>
          </div>
          <div className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 px-2 py-1.5">
            <span className="block font-mono text-[13px] font-bold">{lab.connections.length}</span>
            <span className="text-[9px] font-mono uppercase text-studio-muted">Links</span>
          </div>
          <div className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 px-2 py-1.5">
            <span className="block font-mono text-[13px] font-bold">{lab.disassembly.length}</span>
            <span className="text-[9px] font-mono uppercase text-studio-muted">Steps</span>
          </div>
        </div>

        {lab.specs.length > 0 && (
          <section className="space-y-1.5">
            <h4 className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
              <Cpu className="h-3 w-3" /> Catalogue specifications
            </h4>
            <dl className="space-y-1.5">
              {lab.specs.slice(0, 8).map((spec, index) => (
                <div key={`${spec.label}-${index}`} className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/30 px-2.5 py-1.5">
                  <dt className="font-mono text-[9px] uppercase tracking-wider text-studio-muted">{spec.label}</dt>
                  <dd className="mt-0.5 text-[10.5px] leading-snug text-studio-text">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <SafetyBox lines={lab.safety} title="Safety before you open the device" />

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onModeChange('exploded')}
            className="flex items-center gap-1.5 rounded-lg bg-studio-accent px-2.5 py-1.5 text-[11px] font-semibold text-white"
          >
            <Layers className="h-3.5 w-3.5" /> Exploded view
          </button>
          <button
            type="button"
            onClick={() => onModeChange('find-part')}
            className="flex items-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-2.5 py-1.5 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
          >
            <Search className="h-3.5 w-3.5" /> Find the Part
          </button>
        </div>

        <p className="text-[10px] leading-relaxed text-studio-muted">
          Click any component in the 3D model or use the Components panel to see its function, faults, related parts and repair guide.
        </p>
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Exploded view                                                       */
/* ------------------------------------------------------------------ */

const EXPLODE_STAGES = [
  { at: 0, label: 'Fully assembled' },
  { at: 0.25, label: 'Exterior separated' },
  { at: 0.5, label: 'Major internals exposed' },
  { at: 0.75, label: 'Hardware components separated' },
  { at: 1, label: 'Fully exploded' }
];

const ExplodedPanel: React.FC<{
  progress01: number;
  setProgress01: React.Dispatch<React.SetStateAction<number>>;
  isTourPlaying: boolean;
  setIsTourPlaying: (value: boolean) => void;
  lab: LabDevice;
}> = ({ progress01, setProgress01, isTourPlaying, setIsTourPlaying, lab }) => {
  const rafRef = useRef<number | null>(null);
  const percent = Math.round(progress01 * 100);
  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);
  const activeStage = [...EXPLODE_STAGES].reverse().find((stage) => progress01 + 0.06 >= stage.at) || EXPLODE_STAGES[0];

  const nudge = (delta: number) => {
    setIsTourPlaying(false);
    const next = Math.max(0, Math.min(1, Number((progress01 + delta).toFixed(2))));
    animateProgress(progress01, next, setProgress01, rafRef);
  };

  return (
    <aside className={`${panelShell} w-[20rem]`} aria-label="Exploded view controls">
      <PanelHeader icon={Layers} title="Exploded View" subtitle={activeStage.label} />
      <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
        <div>
          <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-studio-muted">
            <span>Explosion intensity</span>
            <span className="font-bold text-studio-accent">{percent}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={progress01}
            aria-label="Explosion intensity"
            onChange={(event) => {
              setIsTourPlaying(false);
              setProgress01(Number(event.target.value));
            }}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg border border-studio-border bg-studio-surfaceSecondary accent-studio-accent"
          />
          <div className="mt-2 grid grid-cols-5 gap-1">
            {EXPLODE_STAGES.map((stage) => (
              <button
                key={stage.label}
                type="button"
                onClick={() => {
                  setIsTourPlaying(false);
                  setProgress01(stage.at);
                }}
                title={`${Math.round(stage.at * 100)}% — ${stage.label}`}
                className={`rounded-md py-1 text-[9px] font-mono font-bold transition-colors ${
                  Math.abs(progress01 - stage.at) < 0.07
                    ? 'bg-studio-accent text-white'
                    : 'border border-studio-border bg-studio-surface text-studio-muted hover:text-studio-text'
                }`}
              >
                {Math.round(stage.at * 100)}%
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => nudge(-0.05)}
            title="Step back"
            aria-label="Step back"
            className="rounded-lg border border-studio-border bg-studio-surface p-1.5 text-studio-text hover:bg-studio-surfaceSecondary"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsTourPlaying(!isTourPlaying)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-studio-accent px-2.5 py-1.5 text-[11px] font-semibold text-white"
          >
            {isTourPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isTourPlaying ? 'Pause' : 'Play timeline'}
          </button>
          <button
            type="button"
            onClick={() => nudge(0.05)}
            title="Step forward"
            aria-label="Step forward"
            className="rounded-lg border border-studio-border bg-studio-surface p-1.5 text-studio-text hover:bg-studio-surfaceSecondary"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsTourPlaying(false);
              setProgress01(0);
            }}
            title="Reset assembly"
            aria-label="Reset assembly"
            className="rounded-lg border border-studio-border bg-studio-surface p-1.5 text-studio-text hover:bg-studio-surfaceSecondary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <ol className="space-y-1">
          {EXPLODE_STAGES.map((stage) => (
            <li
              key={stage.label}
              className={`flex items-center justify-between rounded-md px-2 py-1 text-[10.5px] ${
                stage.at === activeStage.at ? 'bg-studio-accent/10 font-semibold text-studio-accent' : 'text-studio-muted'
              }`}
            >
              <span>{stage.label}</span>
              <span className="font-mono text-[9px]">{Math.round(stage.at * 100)}%</span>
            </li>
          ))}
        </ol>

        <p className="text-[10px] leading-relaxed text-studio-muted">
          Layer separation follows the device profile extraction transforms. Use the Components panel to isolate or hide parts while the assembly is open.
        </p>
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Find the Part quiz                                                  */
/* ------------------------------------------------------------------ */

function shuffle<T>(items: T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FindPartQuiz: React.FC<{
  lab: LabDevice;
  pickHandlerRef: { current: ((id: string) => boolean) | null };
  onModeChange: (mode: LabMode) => void;
}> = ({ lab, pickHandlerRef, onModeChange }) => {
  const [quizKey, setQuizKey] = useState(0);
  const isAuthoredQuiz = lab.quizSource === 'manifest';
  const questions = useMemo(() => {
    const pool = shuffle(lab.quiz);
    // Practice quizzes stay at six questions; authored quizzes use every entry.
    return isAuthoredQuiz ? pool : pool.slice(0, 6);
  }, [lab, quizKey, isAuthoredQuiz]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'correct' | 'wrong' | 'skip'; text: string } | null>(null);
  const [hintShown, setHintShown] = useState(false);
  const [finished, setFinished] = useState(false);
  const advanceTimer = useRef<number | null>(null);
  const lockRef = useRef(false);

  const clearTimer = () => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  };
  useEffect(() => clearTimer, []);

  const question = questions[index];

  const advance = useCallback(() => {
    clearTimer();
    lockRef.current = false;
    setAttempts(0);
    setHintShown(false);
    setFeedback(null);
    setIndex((current) => {
      if (current + 1 >= questions.length) {
        setFinished(true);
        return current;
      }
      return current + 1;
    });
  }, [questions.length]);

  const restart = () => {
    clearTimer();
    lockRef.current = false;
    setQuizKey((key) => key + 1);
    setIndex(0);
    setScore(0);
    setFirstTry(0);
    setAttempts(0);
    setFeedback(null);
    setHintShown(false);
    setFinished(false);
  };

  const handlePick = useCallback(
    (componentId: string): boolean => {
      if (finished || !question || lockRef.current) return true;
      if (componentId === question.componentId) {
        const wasFirstTry = attempts === 0;
        lockRef.current = true;
        setScore((value) => value + 1);
        if (wasFirstTry) setFirstTry((value) => value + 1);
        const explanation = question.explanation ? ` ${question.explanation}` : '';
        setFeedback({
          kind: 'correct',
          text: `Correct — that is the ${question.label}.${explanation}`
        });
        advanceTimer.current = window.setTimeout(advance, question.explanation ? 2400 : 950);
      } else {
        setAttempts((value) => value + 1);
        setFeedback({ kind: 'wrong', text: 'That is not the part in the question. Rotate the model and try again.' });
      }
      return true;
    },
    [advance, attempts, finished, question]
  );

  useEffect(() => {
    pickHandlerRef.current = handlePick;
    return () => {
      if (pickHandlerRef.current === handlePick) pickHandlerRef.current = null;
    };
  }, [handlePick, pickHandlerRef]);

  if (!questions.length) {
    return (
      <aside className={`${panelShell} w-[20rem]`}>
        <PanelHeader icon={Search} title="Find the Part" />
        <div className="p-3.5 text-[11px] text-studio-muted">
          This device has no service components configured for the quiz yet.
        </div>
      </aside>
    );
  }

  if (finished) {
    const accuracy = questions.length ? Math.round((firstTry / questions.length) * 100) : 0;
    return (
      <aside className={`${panelShell} w-[20rem]`} aria-label="Quiz summary">
        <PanelHeader
          icon={ListChecks}
          title="Find the Part — Complete"
          subtitle={`${isAuthoredQuiz ? 'Authored quiz' : 'Practice quiz'} · ${lab.displayName}`}
        />
        <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 px-2.5 py-2 text-center">
              <span className="block font-mono text-lg font-bold text-studio-success">{score}/{questions.length}</span>
              <span className="text-[9px] font-mono uppercase text-studio-muted">Score</span>
            </div>
            <div className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 px-2.5 py-2 text-center">
              <span className="block font-mono text-lg font-bold text-studio-accent">{accuracy}%</span>
              <span className="text-[9px] font-mono uppercase text-studio-muted">First-try accuracy</span>
            </div>
          </div>
          <p className="text-[10.5px] leading-relaxed text-studio-muted">
            {accuracy >= 80
              ? 'Strong result. You can identify the main hardware groups on this model.'
              : 'Review the Component Explorer, then try again to improve your first-try accuracy.'}
          </p>
          <p className="text-[9.5px] leading-snug text-studio-muted">
            {isAuthoredQuiz
              ? 'Questions come from the authored device file for this phone.'
              : 'Practice questions are generated from the main hardware groups.'}
          </p>
          <button
            type="button"
            onClick={restart}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" /> New quiz
          </button>
          <button
            type="button"
            onClick={() => onModeChange('explore')}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-3 py-2 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
          >
            <Compass className="h-3.5 w-3.5" /> Back to Component Explorer
          </button>
        </div>
      </aside>
    );
  }

  const progress = Math.round(((index + (feedback?.kind === 'correct' ? 1 : 0)) / questions.length) * 100);

  return (
    <aside className={`${panelShell} w-[20rem]`} aria-label="Find the Part quiz">
      <PanelHeader
        icon={Search}
        title="Find the Part"
        subtitle={`${isAuthoredQuiz ? 'Authored' : 'Practice'} · Question ${index + 1} of ${questions.length}`}
      />
      <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
        <div className="h-1.5 overflow-hidden rounded-full bg-studio-surfaceSecondary">
          <div className="h-full rounded-full bg-studio-accent transition-all" style={{ width: `${progress}%` }} />
        </div>

        <div className="rounded-xl border border-studio-border bg-studio-surfaceSecondary/35 px-3 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">Question</span>
            {isAuthoredQuiz && (
              <span
                title="Question from the authored device file."
                className="rounded border border-studio-success/40 bg-studio-success/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-success"
              >
                Authored
              </span>
            )}
          </div>
          <p className="mt-1 text-sm font-bold leading-snug text-studio-text">{question.prompt}</p>
          <p className="mt-1.5 text-[10.5px] text-studio-muted">Rotate the 3D model, then click the component in the viewport.</p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-studio-muted">
          <span>Score: <strong className="text-studio-text">{score}</strong></span>
          <span>First-try: <strong className="text-studio-text">{firstTry}</strong></span>
        </div>

        {hintShown && (
          <div className="flex items-start gap-2 rounded-lg border border-studio-accent/30 bg-studio-accent/10 px-2.5 py-2 text-[10.5px] leading-snug">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-studio-accent" />
            <span>{question.hint}</span>
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[10.5px] leading-snug ${
              feedback.kind === 'correct'
                ? 'border-studio-success/40 bg-studio-success/10 text-studio-success'
                : feedback.kind === 'wrong'
                ? 'border-studio-danger/40 bg-studio-danger/10 text-studio-danger'
                : 'border-studio-border bg-studio-surfaceSecondary/40 text-studio-muted'
            }`}
          >
            {feedback.kind === 'correct' ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHintShown(true)}
            disabled={hintShown}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-2.5 py-1.5 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lightbulb className="h-3.5 w-3.5" /> Hint
          </button>
          <button
            type="button"
            onClick={() => {
              setFeedback({ kind: 'skip', text: `Skipped — the answer was the ${question.label}.` });
              advanceTimer.current = window.setTimeout(advance, 750);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-2.5 py-1.5 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
          >
            Skip <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Disassembly mode                                                    */
/* ------------------------------------------------------------------ */

const DisassemblyPanel: React.FC<{
  lab: LabDevice;
  progress01: number;
  setProgress01: React.Dispatch<React.SetStateAction<number>>;
  onSelectComponent: (id: string | null) => void;
  setIsTourPlaying: (value: boolean) => void;
  onModeChange: (mode: LabMode) => void;
}> = ({ lab, progress01, setProgress01, onSelectComponent, setIsTourPlaying, onModeChange }) => {
  const steps = lab.disassembly;
  const [index, setIndex] = useState(0);
  const [removed, setRemoved] = useState<LabStep[]>([]);
  const [level, setLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [status, setStatus] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(progress01);
  progressRef.current = progress01;

  useEffect(() => {
    setIsTourPlaying(false);
    setProgress01(0);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // Reset only when the device or mode instance changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lab.id]);

  const current = steps[index];
  const completed = index >= steps.length;
  const progressPercent = steps.length ? Math.round((removed.length / steps.length) * 100) : 100;

  const highlight = () => {
    if (current) onSelectComponent(current.componentId);
  };

  const removeNext = () => {
    if (!current) return;
    onSelectComponent(current.componentId);
    const target = Math.max(progressRef.current, current.progressEnd);
    animateProgress(progressRef.current, target, setProgress01, rafRef);
    setRemoved((list) => [...list, current]);
    setStatus(`Removed: ${current.componentLabel}`);
    setIndex((value) => value + 1);
  };

  const restart = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIndex(0);
    setRemoved([]);
    setStatus(null);
    setProgress01(0);
    onSelectComponent(null);
  };

  return (
    <aside className={`${panelShell} w-[21rem]`} aria-label="Disassembly mode">
      <PanelHeader icon={Wrench} title="Disassembly" subtitle={`Guided teardown · ${lab.displayName}`} />
      <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
        <p className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/35 px-2.5 py-1.5 text-[9.5px] leading-snug text-studio-muted">
          Training sequence follows this model&apos;s extraction order. It is not a substitute for the device repair guide for real work.
        </p>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 p-0.5">
            {(['beginner', 'advanced'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLevel(option)}
                className={`rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${
                  level === option ? 'bg-studio-accent text-white' : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <span className="font-mono text-[10px] text-studio-muted">
            {Math.min(index + 1, steps.length)}/{steps.length}
          </span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-studio-surfaceSecondary">
          <div className="h-full rounded-full bg-studio-success transition-all" style={{ width: `${progressPercent}%` }} />
        </div>

        {completed ? (
          <div className="space-y-2.5">
            <div className="flex items-start gap-2 rounded-lg border border-studio-success/40 bg-studio-success/10 px-2.5 py-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-studio-success" />
              <div>
                <p className="font-semibold text-studio-text">Teardown complete</p>
                <p className="mt-0.5 text-[10.5px] text-studio-muted">
                  {removed.length} parts moved to the parts tray. Switch to Assembly to rebuild the device.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onModeChange('assembly')}
                className="flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-semibold text-white"
              >
                <Hammer className="h-3.5 w-3.5" /> Start assembly
              </button>
              <button
                type="button"
                onClick={restart}
                className="flex items-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-3 py-2 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restart
              </button>
            </div>
          </div>
        ) : (
          current && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-studio-border bg-studio-surfaceSecondary/35 px-3 py-2.5">
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-accent">
                  Step {index + 1} · {lab.components.find((c) => c.id === current.componentId)?.subsystemLabel || 'Component'}
                </span>
                <h4 className="mt-1 text-sm font-bold leading-snug text-studio-text">{current.title}</h4>
                <p className="mt-1 text-[10.5px] leading-relaxed text-studio-text/80">
                  {level === 'beginner' ? current.instruction : `${current.instruction} ${current.detail}`}
                </p>
                {level === 'advanced' && current.tool && (
                  <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-wider text-studio-muted">
                    Tool: {current.tool}
                  </p>
                )}
              </div>

              {(current.safety || lab.safety[0]) && (
                <SafetyBox lines={[current.safety || lab.safety[0]]} title="Step safety" />
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={highlight}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-2.5 py-2 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
                >
                  <Search className="h-3.5 w-3.5" /> Highlight part
                </button>
                <button
                  type="button"
                  onClick={removeNext}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-studio-accent px-2.5 py-2 text-[11px] font-semibold text-white"
                >
                  <Wrench className="h-3.5 w-3.5" /> Remove part
                </button>
              </div>
              {status && (
                <p role="status" className="font-mono text-[10px] text-studio-success">{status}</p>
              )}
            </div>
          )
        )}

        <section>
          <h4 className="mb-1.5 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
            <Layers className="h-3 w-3" /> Parts tray ({removed.length})
          </h4>
          {removed.length === 0 ? (
            <p className="rounded-lg border border-dashed border-studio-border px-2.5 py-2 text-[10.5px] text-studio-muted">
              Removed parts will appear here.
            </p>
          ) : (
            <ul className="space-y-1">
              {removed.map((step, position) => (
                <li
                  key={`${step.componentId}-${position}`}
                  className="flex items-center justify-between rounded-md border border-studio-border bg-studio-surfaceSecondary/30 px-2.5 py-1.5 text-[10.5px]"
                >
                  <span className="truncate">{step.componentLabel}</span>
                  <button
                    type="button"
                    onClick={() => onSelectComponent(step.componentId)}
                    className="ml-2 shrink-0 rounded px-1 text-studio-accent hover:underline"
                  >
                    Inspect
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Assembly mode                                                       */
/* ------------------------------------------------------------------ */

const FASTEN_LABELS: Record<LabAssemblyFastenMethod, string> = {
  press: 'Press fit',
  screw: 'Screw',
  adhesive: 'Adhesive',
  solder: 'Solder',
  clip: 'Clip',
  slide: 'Slide'
};

const HOLD_VERBS: Record<LabAssemblyFastenMethod, string> = {
  press: 'press',
  screw: 'drive screw',
  adhesive: 'bond',
  solder: 'solder',
  clip: 'clip',
  slide: 'slide'
};

const FASTENER_KIND_LABELS: Record<LabFastener['kind'], string> = {
  screw: 'screw',
  clip: 'clip',
  adhesive: 'adhesive',
  'press-connector': 'press connector',
  solder: 'solder joint',
  slide: 'slide fit'
};

/** Press-and-hold install control for authored assembly steps. */
const HoldButton: React.FC<{
  label: string;
  holdMs: number;
  onComplete: () => void;
}> = ({ label, holdMs, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const holdingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);

  const stop = useCallback((complete: boolean) => {
    holdingRef.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (complete) {
      setProgress(1);
      onComplete();
    }
    setProgress(0);
  }, [onComplete]);

  useEffect(() => () => {
    holdingRef.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  const start = () => {
    if (holdingRef.current) return;
    holdingRef.current = true;
    startRef.current = performance.now();
    setProgress(0);
    const tick = (now: number) => {
      if (!holdingRef.current) return;
      const next = Math.min(1, (now - startRef.current) / holdMs);
      setProgress(next);
      if (next >= 1) {
        stop(true);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      onPointerDown={(event) => {
        event.preventDefault();
        start();
      }}
      onPointerUp={() => stop(false)}
      onPointerLeave={() => stop(false)}
      onPointerCancel={() => stop(false)}
      onKeyDown={(event) => {
        if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
          event.preventDefault();
          start();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === ' ' || event.key === 'Enter') stop(false);
      }}
      onBlur={() => stop(false)}
      title="Press and hold with the mouse, Space or Enter."
      className="relative w-full overflow-hidden rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-semibold text-white select-none touch-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-white/25 transition-[width] duration-75"
        style={{ width: `${Math.round(progress * 100)}%` }}
      />
      <span className="relative flex items-center justify-center gap-1.5">
        <Hammer className="h-3.5 w-3.5" /> {label}
      </span>
    </button>
  );
};

const FastenerList: React.FC<{
  fasteners: LabFastener[];
  title?: string;
  componentLabels?: Map<string, string>;
}> = ({ fasteners, title, componentLabels }) => (
  <section className="space-y-1">
    {title && (
      <h4 className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
        <Hammer className="h-3 w-3" /> {title}
      </h4>
    )}
    <ul className="space-y-1">
      {fasteners.map((fastener) => {
        const componentLabel = componentLabels?.get(fastener.componentId);
        return (
          <li
            key={fastener.id}
            className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/30 px-2.5 py-2 text-[10px] leading-snug"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-semibold text-studio-text">
                {fastener.count}× {FASTENER_KIND_LABELS[fastener.kind]}
                {componentLabel ? ` · ${componentLabel}` : ''}
              </span>
              <span
                title={fastener.verified ? 'Backed by the profile or a cited source.' : 'Training seed that still needs a check.'}
                className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider ${
                  fastener.verified
                    ? 'border-studio-success/40 bg-studio-success/10 text-studio-success'
                    : 'border-studio-warning/40 bg-studio-warning/10 text-studio-warning'
                }`}
              >
                {fastener.verified ? 'Verified' : 'Unverified'}
              </span>
            </div>
            {(fastener.tool || fastener.torqueCnm !== undefined) && (
              <p className="mt-0.5 font-mono text-[9px] text-studio-muted">
                {[fastener.tool, fastener.torqueCnm !== undefined ? `${fastener.torqueCnm} N·cm` : null]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            {fastener.notes && <p className="mt-0.5 text-studio-muted">{fastener.notes}</p>}
          </li>
        );
      })}
    </ul>
  </section>
);

const AssemblyPanel: React.FC<{
  lab: LabDevice;
  progress01: number;
  setProgress01: React.Dispatch<React.SetStateAction<number>>;
  onSelectComponent: (id: string | null) => void;
  setIsTourPlaying: (value: boolean) => void;
  pickHandlerRef: { current: ((id: string) => boolean) | null };
  onModeChange: (mode: LabMode) => void;
}> = ({ lab, progress01, setProgress01, onSelectComponent, setIsTourPlaying, pickHandlerRef, onModeChange }) => {
  const steps = lab.assembly;
  const isAuthored = lab.assemblySource === 'manifest' && steps.length > 0;
  const [stepIndex, setStepIndex] = useState(0);
  const [tray, setTray] = useState<LabStep[]>(steps);
  const [installed, setInstalled] = useState<LabStep[]>([]);
  const [selectedTrayId, setSelectedTrayId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'correct' | 'wrong' | 'info'; text: string } | null>(null);
  const [level, setLevel] = useState<'beginner' | 'advanced'>('beginner');
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(progress01);
  progressRef.current = progress01;

  const required = steps[stepIndex];
  const completed = stepIndex >= steps.length;
  const selectedTrayStep = selectedTrayId ? tray.find((step) => step.componentId === selectedTrayId) : undefined;
  const componentLabels = useMemo(
    () => new Map(lab.components.map((component) => [component.id, component.label || component.name])),
    [lab.components]
  );

  useEffect(() => {
    setIsTourPlaying(false);
    setProgress01(1);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // Reset only when the device or mode instance changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lab.id]);

  const installSelected = useCallback(
    (componentId?: string) => {
      const candidate = componentId || selectedTrayId;
      if (!candidate) {
        setFeedback({ kind: 'info', text: 'Select a part from the parts tray first.' });
        return;
      }
      if (!required) return;
      if (candidate !== required.componentId) {
        const isSelectedTrayPart = tray.some((step) => step.componentId === candidate);
        setFeedback({
          kind: 'wrong',
          text: isSelectedTrayPart
            ? `Incorrect placement. The ${required.componentLabel} must be seated first — later parts depend on it.`
            : 'That is not the installation location for the selected part.'
        });
        return;
      }
      const target = Math.min(progressRef.current, required.progressStart);
      animateProgress(progressRef.current, target, setProgress01, rafRef);
      setInstalled((list) => [...list, required]);
      setTray((list) => list.filter((step) => step.componentId !== required.componentId));
      setSelectedTrayId(null);
      onSelectComponent(null);
      setFeedback({ kind: 'correct', text: `Correct — ${required.componentLabel} is seated.` });
      setStepIndex((value) => value + 1);
    },
    [onSelectComponent, required, selectedTrayId, setProgress01, tray]
  );

  const handlePick = useCallback(
    (componentId: string): boolean => {
      // Authored hold steps must still use the press-and-hold control, so a
      // correct 3D pick selects the part and asks for the hold instead of
      // installing it at once.
      if (isAuthored && required?.holdMs && componentId === required.componentId) {
        setSelectedTrayId(componentId);
        onSelectComponent(componentId);
        setFeedback({
          kind: 'info',
          text: `Correct part. Hold the install button below to fit the ${required.componentLabel}.`
        });
        return true;
      }
      installSelected(componentId);
      return true;
    },
    [installSelected, isAuthored, onSelectComponent, required]
  );

  useEffect(() => {
    pickHandlerRef.current = handlePick;
    return () => {
      if (pickHandlerRef.current === handlePick) pickHandlerRef.current = null;
    };
  }, [handlePick, pickHandlerRef]);

  const selectTrayPart = (componentId: string) => {
    setSelectedTrayId(componentId);
    setFeedback(null);
    onSelectComponent(componentId);
  };

  const restart = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setStepIndex(0);
    setTray(steps);
    setInstalled([]);
    setSelectedTrayId(null);
    setFeedback(null);
    setProgress01(1);
    onSelectComponent(null);
  };

  const progressPercent = steps.length ? Math.round((installed.length / steps.length) * 100) : 100;

  return (
    <aside className={`${panelShell} w-[21rem]`} aria-label="Assembly mode">
      <PanelHeader
        icon={Hammer}
        title="Assembly"
        subtitle={`${isAuthored ? 'Authored rebuild' : 'Rebuild the device'} · ${lab.displayName}`}
      />
      <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
        <p className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/35 px-2.5 py-1.5 text-[9.5px] leading-snug text-studio-muted">
          {isAuthored
            ? 'Authored install order and fasteners from the device file for this phone. It is a training simulation, not a certified repair procedure.'
            : "Training simulator. Part order follows the model's extraction transforms, not a certified repair procedure."}
        </p>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 p-0.5">
            {(['beginner', 'advanced'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLevel(option)}
                className={`rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${
                  level === option ? 'bg-studio-accent text-white' : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <span className="font-mono text-[10px] text-studio-muted">
            {Math.min(installed.length + (completed ? 0 : 1), steps.length)}/{steps.length}
          </span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-studio-surfaceSecondary">
          <div className="h-full rounded-full bg-studio-success transition-all" style={{ width: `${progressPercent}%` }} />
        </div>

        {completed ? (
          <div className="space-y-2.5">
            <div className="flex items-start gap-2 rounded-lg border border-studio-success/40 bg-studio-success/10 px-2.5 py-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-studio-success" />
              <div>
                <p className="font-semibold text-studio-text">Device fully assembled</p>
                <p className="mt-0.5 text-[10.5px] text-studio-muted">
                  All parts are seated. Test power, display and touch before fitting the final adhesive.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onModeChange('find-part')}
                className="flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-semibold text-white"
              >
                <Search className="h-3.5 w-3.5" /> Test your knowledge
              </button>
              <button
                type="button"
                onClick={restart}
                className="flex items-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-3 py-2 text-[11px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Rebuild again
              </button>
            </div>
          </div>
        ) : (
          required && (
            <div className="space-y-2">
                            <div className="rounded-xl border border-studio-border bg-studio-surfaceSecondary/35 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-accent">
                    Step {stepIndex + 1} of {steps.length}
                  </span>
                  {isAuthored && (
                    <span
                      title="Assembly step from the authored device file."
                      className="rounded border border-studio-success/40 bg-studio-success/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-success"
                    >
                      Authored
                    </span>
                  )}
                </div>
                {isAuthored ? (
                  <>
                    <h4 className="mt-1 text-sm font-bold leading-snug text-studio-text">{required.title}</h4>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-studio-text/85">{required.instruction}</p>
                    {level === 'advanced' && required.detail && (
                      <p className="mt-1 text-[10px] leading-snug text-studio-muted">{required.detail}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-studio-muted">
                      {required.fasten && (
                        <span className="rounded border border-studio-border bg-studio-surface px-1.5 py-0.5">
                          {FASTEN_LABELS[required.fasten]}
                        </span>
                      )}
                      {required.holdMs !== undefined && <span>Hold {required.holdMs} ms</span>}
                      {required.verified === false && (
                        <span className="rounded border border-studio-warning/40 bg-studio-warning/10 px-1.5 py-0.5 text-studio-warning">
                          Unverified
                        </span>
                      )}
                    </div>
                    {required.tool && (
                      <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-wider text-studio-muted">
                        Tool: {required.tool}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-1 text-[10.5px] leading-relaxed text-studio-text/85">
                    {level === 'beginner'
                      ? 'Pick the part from the tray, check the highlighted location on the 3D model, then install it.'
                      : 'Install parts in reverse removal order: each part depends on the parts seated beneath it. The correct slot is highlighted in the 3D model.'}
                  </p>
                )}
              </div>
              {isAuthored && (required.fasteners?.length ?? 0) > 0 && (
                <FastenerList fasteners={required.fasteners || []} title="Fasteners for this step" />
              )}
              {selectedTrayId && selectedTrayStep && (isAuthored && selectedTrayStep.holdMs ? (
                <HoldButton
                  key={`${stepIndex}-${selectedTrayId}`}
                  label={`Hold to ${selectedTrayStep.fasten ? HOLD_VERBS[selectedTrayStep.fasten] : 'fit'} (${selectedTrayStep.holdMs} ms)`}
                  holdMs={selectedTrayStep.holdMs}
                  onComplete={() => installSelected()}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => installSelected()}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-semibold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Install {selectedTrayStep.componentLabel || 'selected part'}
                </button>
              ))}
            </div>
          )
        )}

        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[10.5px] leading-snug ${
              feedback.kind === 'correct'
                ? 'border-studio-success/40 bg-studio-success/10 text-studio-success'
                : feedback.kind === 'wrong'
                ? 'border-studio-danger/40 bg-studio-danger/10 text-studio-danger'
                : 'border-studio-border bg-studio-surfaceSecondary/40 text-studio-muted'
            }`}
          >
            {feedback.kind === 'wrong' ? <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <SafetyBox
          lines={isAuthored && required?.safety ? [required.safety] : [lab.safety[0]]}
          title="Assembly safety"
        />

        {isAuthored && lab.fasteners.length > 0 && (
          <details className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/25 px-2.5 py-2">
            <summary className="cursor-pointer font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
              Fastener schedule ({lab.fasteners.length})
            </summary>
            <div className="mt-2">
              <FastenerList fasteners={lab.fasteners} componentLabels={componentLabels} />
            </div>
          </details>
        )}

        <section>
          <h4 className="mb-1.5 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
            <Layers className="h-3 w-3" /> Parts tray ({tray.length})
          </h4>
          {tray.length === 0 ? (
            <p className="rounded-lg border border-dashed border-studio-border px-2.5 py-2 text-[10.5px] text-studio-muted">
              The tray is empty.
            </p>
          ) : (
            <ul className="space-y-1">
              {tray.map((step) => {
                const active = selectedTrayId === step.componentId;
                return (
                  <li key={step.componentId}>
                    <button
                      type="button"
                      onClick={() => selectTrayPart(step.componentId)}
                      className={`flex w-full items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-[10.5px] transition-colors ${
                        active
                          ? 'border-studio-accent/50 bg-studio-accent/10 font-semibold text-studio-accent'
                          : 'border-studio-border bg-studio-surfaceSecondary/30 text-studio-text hover:bg-studio-surfaceSecondary'
                      }`}
                    >
                      <span className="truncate">{step.componentLabel}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] text-studio-muted">
                        {active ? 'selected' : 'select'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {tray.length > 0 && (
          <button
            type="button"
            onClick={restart}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-studio-border bg-studio-surface px-2.5 py-1.5 text-[10.5px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset assembly
          </button>
        )}
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Workbench                                                           */
/* ------------------------------------------------------------------ */

const NODE_ANGLES: Partial<Record<SubsystemGroup, number>> = {
  display: -90,
  camera: -35,
  charging: 20,
  speaker: 70,
  frame: 110,
  sensors: 160,
  battery: 205
};

const TEST_POINT_KIND_LABELS: Record<LabTestPoint['kind'], string> = {
  power: 'Power',
  ground: 'Ground',
  data: 'Data',
  control: 'Control'
};

const OUTCOME_STYLES: Record<LabMissionOutcome, string> = {
  pass: 'border-studio-success/40 bg-studio-success/10 text-studio-success',
  warn: 'border-studio-warning/40 bg-studio-warning/10 text-studio-warning',
  fail: 'border-studio-danger/40 bg-studio-danger/10 text-studio-danger'
};

const OUTCOME_LABELS: Record<LabMissionOutcome, string> = {
  pass: 'Pass',
  warn: 'Check',
  fail: 'Fail'
};

const WORKBENCH_TAB_LABELS: Record<'guided' | 'bench' | 'free', string> = {
  guided: 'Guided',
  bench: 'Bench',
  free: 'Free'
};

const WORKBENCH_TAB_TITLES: Record<'guided' | 'bench' | 'free', string> = {
  guided: 'Guided hardware lessons',
  bench: 'Authored test points and bench missions',
  free: 'Free component exploration'
};

interface BenchWireParts {
  toolLabel: string;
  pin: string;
  pointLabel: string;
  componentId?: string;
}

/** Resolves one mission wire into a tool pin and a phone test point. */
function getWireParts(wire: LabBenchWire, testPointById: Map<string, LabTestPoint>): BenchWireParts | null {
  const endpoints = [wire.from, wire.to];
  const toolEnd = endpoints.find((end) => end.kind === 'tool-pin');
  const pointEnd = endpoints.find((end) => end.kind === 'test-point');
  if (!toolEnd || toolEnd.kind !== 'tool-pin' || !pointEnd || pointEnd.kind !== 'test-point') return null;
  const tool = LAB_BENCH_TOOLS[toolEnd.tool];
  const point = testPointById.get(pointEnd.testPointId);
  return {
    toolLabel: tool?.label || toolEnd.tool,
    pin: toolEnd.pin,
    pointLabel: point?.label || pointEnd.testPointId,
    componentId: point?.componentId
  };
}

const BenchTab: React.FC<{
  lab: LabDevice;
  onSelectComponent: (id: string) => void;
}> = ({ lab, onSelectComponent }) => {
  const testPointById = useMemo(
    () => new Map(lab.testPoints.map((testPoint) => [testPoint.id, testPoint])),
    [lab.testPoints]
  );
  const componentLabelById = useMemo(
    () => new Map(lab.components.map((component) => [component.id, component.label || component.name])),
    [lab.components]
  );
  const [activeMissionId, setActiveMissionId] = useState<string | null>(lab.missions[0]?.id || null);
  const [connectedWires, setConnectedWires] = useState<Set<string>>(new Set());
  const [simulatedRun, setSimulatedRun] = useState(false);
  const activeMission: LabBenchMission | null =
    lab.missions.find((mission) => mission.id === activeMissionId) || lab.missions[0] || null;

  useEffect(() => {
    setConnectedWires(new Set());
    setSimulatedRun(false);
  }, [activeMissionId, lab.id]);

  const toggleWire = (wireId: string) => {
    setSimulatedRun(false);
    setConnectedWires((current) => {
      const next = new Set(current);
      if (next.has(wireId)) next.delete(wireId);
      else next.add(wireId);
      return next;
    });
  };

  const connectAll = (mission: LabBenchMission) => {
    setSimulatedRun(false);
    setConnectedWires(new Set(mission.wires.map((wire) => wire.id)));
  };

  const disconnectAll = () => {
    setSimulatedRun(false);
    setConnectedWires(new Set());
  };

  const allConnected = Boolean(
    activeMission &&
      activeMission.wires.length > 0 &&
      activeMission.wires.every((wire) => connectedWires.has(wire.id))
  );

  return (
    <div className="space-y-3">
      <section className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
            Test points ({lab.testPoints.length})
          </h4>
          {lab.testPointSource === 'manifest' && (
            <span
              title="Test points from the authored device file."
              className="rounded border border-studio-success/40 bg-studio-success/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-success"
            >
              Authored
            </span>
          )}
        </div>
        {lab.testPoints.some((testPoint) => !testPoint.verified) && (
          <p className="rounded-md border border-studio-warning/40 bg-studio-warning/10 px-2 py-1.5 text-[9.5px] leading-snug text-studio-warning">
            Some test-point positions are unverified training seeds. Check them against service data before real work.
          </p>
        )}
        <ul className="space-y-1">
          {lab.testPoints.map((testPoint) => {
            const componentLabel = componentLabelById.get(testPoint.componentId) || testPoint.componentId;
            return (
              <li key={testPoint.id}>
                <button
                  type="button"
                  title={`Highlight ${componentLabel} in 3D`}
                  onClick={() => onSelectComponent(testPoint.componentId)}
                  className="w-full rounded-lg border border-studio-border bg-studio-surfaceSecondary/30 px-2.5 py-2 text-left text-[10px] leading-snug hover:bg-studio-surfaceSecondary"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-studio-text">{testPoint.label}</span>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider ${
                        testPoint.verified
                          ? 'border-studio-success/40 bg-studio-success/10 text-studio-success'
                          : 'border-studio-warning/40 bg-studio-warning/10 text-studio-warning'
                      }`}
                    >
                      {testPoint.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[9px] text-studio-muted">
                    {componentLabel} · {TEST_POINT_KIND_LABELS[testPoint.kind]} · {testPoint.polarity} ·{' '}
                    {testPoint.locationMm.map((value) => value.toFixed(1)).join(', ')} mm
                  </p>
                  {testPoint.trainingReading && (
                    <p className="mt-0.5 text-[9.5px] text-studio-muted">
                      Simulated training value: {testPoint.trainingReading.label} = {testPoint.trainingReading.value}
                    </p>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
            Bench missions ({lab.missions.length})
          </h4>
          {lab.missionSource === 'manifest' && (
            <span
              title="Missions from the authored device file."
              className="rounded border border-studio-success/40 bg-studio-success/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-success"
            >
              Authored
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {lab.missions.map((mission) => (
            <button
              key={mission.id}
              type="button"
              onClick={() => setActiveMissionId(mission.id)}
              className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors ${
                activeMission?.id === mission.id
                  ? 'border-studio-accent/50 bg-studio-accent/10 text-studio-accent'
                  : 'border-studio-border bg-studio-surface text-studio-muted hover:text-studio-text'
              }`}
            >
              {mission.title}
            </button>
          ))}
        </div>
        {activeMission && (
          <div className="space-y-2 rounded-lg border border-studio-border bg-studio-surfaceSecondary/30 px-2.5 py-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h5 className="text-[11px] font-bold leading-snug text-studio-text">{activeMission.title}</h5>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-studio-muted">
                  {activeMission.level}
                  {activeMission.estimatedMinutes !== undefined ? ` · ~${activeMission.estimatedMinutes} min` : ''}
                </p>
              </div>
              <span className="shrink-0 rounded border border-studio-border bg-studio-surface px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-muted">
                Training
              </span>
            </div>
            <p className="text-[10.5px] leading-relaxed text-studio-text/85">{activeMission.summary}</p>
            <div>
              <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
                Tools needed
              </span>
              <ul className="mt-1 space-y-0.5">
                {activeMission.tools.map((toolId) => {
                  const tool = LAB_BENCH_TOOLS[toolId];
                  return (
                    <li key={toolId} className="text-[10px] text-studio-text">
                      <span className="font-semibold">{tool?.label || toolId}</span>
                      <span className="font-mono text-[9px] text-studio-muted">
                        {' '}· pins {tool?.pins.join(', ') || 'none'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            {activeMission.safety && activeMission.safety.length > 0 && (
              <SafetyBox lines={activeMission.safety} title="Bench safety" />
            )}

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
                  Wires ({activeMission.wires.filter((wire) => connectedWires.has(wire.id)).length}/{activeMission.wires.length})
                </span>
                <button
                  type="button"
                  onClick={() => (allConnected ? disconnectAll() : connectAll(activeMission))}
                  className="rounded border border-studio-border bg-studio-surface px-1.5 py-0.5 text-[9px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
                >
                  {allConnected ? 'Disconnect all' : 'Connect all'}
                </button>
              </div>
              <ul className="space-y-1">
                {activeMission.wires.map((wire) => {
                  const parts = getWireParts(wire, testPointById);
                  const connected = connectedWires.has(wire.id);
                  if (!parts) return null;
                  return (
                    <li
                      key={wire.id}
                      className={`rounded-lg border px-2.5 py-2 text-[10px] leading-snug ${
                        connected
                          ? 'border-studio-success/40 bg-studio-success/10'
                          : 'border-studio-border bg-studio-surfaceSecondary/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-studio-text">
                            {parts.toolLabel} · {parts.pin} → {parts.pointLabel}
                          </p>
                          {parts.componentId && (
                            <button
                              type="button"
                              onClick={() => onSelectComponent(parts.componentId || '')}
                              className="font-mono text-[9px] text-studio-accent hover:underline"
                            >
                              Highlight {componentLabelById.get(parts.componentId) || parts.componentId}
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          aria-pressed={connected}
                          onClick={() => toggleWire(wire.id)}
                          className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-semibold ${
                            connected
                              ? 'border-studio-success/50 bg-studio-success/15 text-studio-success'
                              : 'border-studio-border bg-studio-surface text-studio-text hover:bg-studio-surfaceSecondary'
                          }`}
                        >
                          {connected ? 'Connected' : 'Connect'}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <button
              type="button"
              disabled={!allConnected}
              onClick={() => setSimulatedRun(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-studio-accent px-3 py-2 text-[11px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" /> Run training simulation
            </button>
            {!allConnected && (
              <p className="text-[9.5px] leading-snug text-studio-muted">
                Connect every wire before running the simulation.
              </p>
            )}

            {simulatedRun && (
              <div
                role="status"
                aria-label="Bench simulation result"
                className={`space-y-2 rounded-lg border px-2.5 py-2 ${OUTCOME_STYLES[activeMission.outcome]}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider">
                    Simulation result · {OUTCOME_LABELS[activeMission.outcome]}
                  </span>
                  <span className="rounded border border-current/40 bg-studio-surface/60 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider">
                    Simulated
                  </span>
                </div>
                <ul className="space-y-1">
                  {activeMission.readings.map((reading, index) => (
                    <li
                      key={`${reading.label}-${index}`}
                      className="flex items-center justify-between gap-2 rounded-md border border-studio-border bg-studio-surface/70 px-2 py-1 text-[10px] text-studio-text"
                    >
                      <span>{reading.label}</span>
                      <span className="flex items-center gap-1.5">
                        <strong>{reading.value}</strong>
                        <span className="rounded border border-studio-border px-1 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-muted">
                          Simulated
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-[10px] leading-snug">{activeMission.message}</p>
                <p className="text-[9px] leading-snug opacity-80">
                  Training simulation only. These fixed values are not real measurements.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

const WorkbenchPanel: React.FC<{
  lab: LabDevice;
  onSelectComponent: (id: string | null) => void;
  selectedComponentId: string | null;
}> = ({ lab, onSelectComponent, selectedComponentId }) => {
  const initialId =
    lab.primaryComponentBySubsystem.motherboard ||
    (Object.values(lab.primaryComponentBySubsystem).find(Boolean) as string | undefined) ||
    lab.components[0]?.id ||
    null;
  const [selectedId, setSelectedId] = useState<string | null>(initialId);
  const [showPaths, setShowPaths] = useState(true);
  const hasBench = lab.testPoints.length > 0 || lab.missions.length > 0;
  const workbenchTabs: Array<'guided' | 'bench' | 'free'> = hasBench ? ['guided', 'bench', 'free'] : ['guided', 'free'];
  const [tab, setTab] = useState<'guided' | 'bench' | 'free'>(lab.lessons.length ? 'guided' : 'free');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(lab.lessons[0]?.id || null);

  useEffect(() => {
    if (selectedComponentId) setSelectedId(selectedComponentId);
  }, [selectedComponentId]);

  const activeLesson = lab.lessons.find((lesson) => lesson.id === activeLessonId) || null;
  const activeLessonComponents = useMemo(() => {
    if (!activeLesson) return [];
    const ids = new Set(activeLesson.componentIds);
    return lab.components.filter((component) => ids.has(component.id));
  }, [activeLesson, lab.components]);
  const selectedComponent: LabComponent | undefined = lab.components.find((component) => component.id === selectedId);
  const connectedComponents = useMemo(() => {
    if (!selectedComponent) return [];
    const ids = new Set<string>();
    selectedComponent.connections.forEach((edge) => {
      ids.add(edge.from === selectedComponent.id ? edge.to : edge.from);
    });
    return lab.components.filter((component) => ids.has(component.id));
  }, [lab.components, selectedComponent]);

  // Layout connection nodes on an ellipse around the logic board hub.
  const nodePositions = useMemo(() => {
    const ids = new Set<string>();
    lab.connections.forEach((edge) => {
      ids.add(edge.from);
      ids.add(edge.to);
    });
    const hubId = lab.primaryComponentBySubsystem.motherboard;
    const positions = new Map<string, { x: number; y: number }>();
    const others = [...ids].filter((id) => id !== hubId);
    if (hubId) positions.set(hubId, { x: 150, y: 112 });
    // Spread parts that share a subsystem angle so authored connector nodes do
    // not stack on top of each other when one phone has several parts in a group.
    const groups = new Map<number, string[]>();
    others.forEach((id) => {
      const component = lab.components.find((item) => item.id === id);
      const baseAngle = (component ? NODE_ANGLES[component.subsystem] : undefined) ?? 180;
      const group = groups.get(baseAngle) || [];
      group.push(id);
      groups.set(baseAngle, group);
    });
    groups.forEach((group, baseAngle) => {
      group.forEach((id, index) => {
        const offset = group.length > 1 ? (index - (group.length - 1) / 2) * 24 : 0;
        const angle = ((baseAngle + offset) * Math.PI) / 180;
        positions.set(id, { x: 150 + Math.cos(angle) * 104, y: 112 + Math.sin(angle) * 72 });
      });
    });
    return positions;
  }, [lab]);

  const selectComponent = (id: string) => {
    setSelectedId(id);
    onSelectComponent(id);
  };

  const activeEdgeIds = useMemo(() => {
    if (tab === 'guided' && activeLesson) return new Set(activeLesson.connectionIds);
    return new Set<string>();
  }, [activeLesson, tab]);

  const isEdgeHighlighted = (edgeId: string, from: string, to: string) => {
    if (activeEdgeIds.has(edgeId)) return true;
    return Boolean(selectedId && (from === selectedId || to === selectedId));
  };

  const solveComponents = lab.components.filter((component) => component.connections.length > 0 || component.id === initialId);

  return (
    <aside className={`${panelShell} w-[22rem]`} aria-label="Hardware workbench">
      <PanelHeader icon={Plug} title="Connection Workbench" subtitle={lab.displayName} />
      <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-studio-border bg-studio-surfaceSecondary/40 p-0.5">
            {workbenchTabs.map((option) => (
              <button
                key={option}
                type="button"
                title={WORKBENCH_TAB_TITLES[option]}
                onClick={() => setTab(option)}
                className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                  tab === option ? 'bg-studio-accent text-white' : 'text-studio-muted hover:text-studio-text'
                }`}
              >
                {WORKBENCH_TAB_LABELS[option]}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowPaths((value) => !value)}
            aria-pressed={showPaths}
            className="flex items-center gap-1 rounded-lg border border-studio-border bg-studio-surface px-2 py-1 text-[10px] font-semibold text-studio-text hover:bg-studio-surfaceSecondary"
          >
            {showPaths ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showPaths ? 'Hide paths' : 'Show paths'}
          </button>
        </div>

        {/* Connection map */}
        <div className="rounded-xl border border-studio-border bg-studio-surfaceSecondary/30 p-1.5">
          <div className="flex items-center justify-between gap-2 px-1 pb-1">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
              Connection map ({lab.connections.length})
            </span>
            {lab.connectorSource === 'manifest' && (
              <span
                title="Connectors from the authored device file."
                className="rounded border border-studio-success/40 bg-studio-success/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-success"
              >
                Authored
              </span>
            )}
          </div>
          <svg viewBox="0 0 300 224" className="h-auto w-full" role="img" aria-label="Component connection map">
            {showPaths &&
              lab.connections.map((edge) => {
                const from = nodePositions.get(edge.from);
                const to = nodePositions.get(edge.to);
                if (!from || !to) return null;
                const highlighted = isEdgeHighlighted(edge.id, edge.from, edge.to);
                return (
                  <line
                    key={edge.id}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={highlighted ? 'rgb(var(--studio-accent))' : 'rgb(var(--studio-border-hover))'}
                    strokeWidth={highlighted ? 2.2 : 1.2}
                    strokeDasharray={edge.kind === 'mechanical' ? '4 3' : undefined}
                  />
                );
              })}
            {[...nodePositions.entries()].map(([id, pos]) => {
              const component = lab.components.find((item) => item.id === id);
              if (!component) return null;
              const active = id === selectedId;
              const dimmed = tab === 'guided' && activeLesson && showPaths && !activeLesson.componentIds.includes(id);
              return (
                <g
                  key={id}
                  onClick={() => selectComponent(id)}
                  className="cursor-pointer"
                  opacity={dimmed ? 0.4 : 1}
                >
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={active ? 15 : 12}
                    fill={active ? 'rgb(var(--studio-accent))' : 'rgb(var(--studio-surface))'}
                    stroke={active ? 'rgb(var(--studio-accent))' : 'rgb(var(--studio-border-hover))'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + (pos.y > 150 ? -18 : 26)}
                    textAnchor="middle"
                    fontSize="8"
                    fontFamily="monospace"
                    fill={active ? 'rgb(var(--studio-text))' : 'rgb(var(--studio-muted))'}
                  >
                    {component.label.length > 15 ? `${component.label.slice(0, 14)}…` : component.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="mt-1 px-1 text-[9px] font-mono leading-relaxed text-studio-muted">
            Educational connection map — not an electrical simulation. Tap a node to highlight that part in 3D.
          </p>
        </div>

        {tab === 'guided' && (
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">Guided hardware lessons</h4>
              {lab.lessonSource === 'manifest' && (
                <span
                  title="Chapters from the authored device file."
                  className="rounded border border-studio-success/40 bg-studio-success/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-studio-success"
                >
                  Authored
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {lab.lessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    setActiveLessonId(lesson.id);
                    setShowPaths(true);
                    if (lesson.componentIds[0]) selectComponent(lesson.componentIds[0]);
                  }}
                  className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors ${
                    activeLessonId === lesson.id
                      ? 'border-studio-accent/50 bg-studio-accent/10 text-studio-accent'
                      : 'border-studio-border bg-studio-surface text-studio-muted hover:text-studio-text'
                  }`}
                >
                  {lesson.title}
                </button>
              ))}
            </div>
            {activeLesson && (
              <div className="space-y-2 rounded-lg border border-studio-border bg-studio-surfaceSecondary/30 px-2.5 py-2">
                <p className="text-[10.5px] leading-relaxed text-studio-text/85">{activeLesson.summary}</p>
                {activeLesson.note && (
                  <p className="rounded-md border border-studio-border bg-studio-surface/60 px-2 py-1.5 text-[9.5px] leading-snug text-studio-muted">
                    {activeLesson.note}
                  </p>
                )}
                {activeLessonComponents.length > 0 && (
                  <div className="space-y-1">
                    <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
                      Parts in this chapter
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {activeLessonComponents.map((component) => {
                        const active = selectedId === component.id;
                        return (
                          <button
                            key={component.id}
                            type="button"
                            title={`Highlight ${component.label} in 3D`}
                            onClick={() => selectComponent(component.id)}
                            className={`rounded border px-1.5 py-0.5 text-[9.5px] font-semibold transition-colors ${
                              active
                                ? 'border-studio-accent/60 bg-studio-accent text-white'
                                : 'border-studio-border bg-studio-surface text-studio-text hover:bg-studio-surfaceSecondary'
                            }`}
                          >
                            {component.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {lab.connections
                  .filter((edge) => activeLesson.connectionIds.includes(edge.id))
                  .map((edge) => (
                    <p key={edge.id} className="text-[10px] leading-snug text-studio-muted">
                      <span className="font-semibold text-studio-text">{edge.label}.</span> {edge.detail}
                    </p>
                  ))}
              </div>
            )}
          </section>
        )}
        {tab === 'bench' && (
          <BenchTab lab={lab} onSelectComponent={selectComponent} />
        )}
        {tab === 'free' && (
          <section className="space-y-1.5">
            <label className="block font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted" htmlFor="workbench-component">
              Explore a component
            </label>
            <select
              id="workbench-component"
              value={selectedId || ''}
              onChange={(event) => selectComponent(event.target.value)}
              className="w-full rounded-lg border border-studio-border bg-studio-surface px-2.5 py-2 text-[11px] text-studio-text focus:outline-none"
            >
              {solveComponents.map((component) => (
                <option key={component.id} value={component.id} className="bg-white text-studio-text">
                  {component.label} — {component.subsystemLabel}
                </option>
              ))}
            </select>
          </section>
        )}

        {selectedComponent && (
          <section className="space-y-1.5">
            <h4 className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
              {selectedComponent.label} · connectors and links
            </h4>
            <p className="text-[10px] leading-relaxed text-studio-muted">{selectedComponent.role}</p>
            {selectedComponent.connections.length === 0 ? (
              <p className="rounded-lg border border-dashed border-studio-border px-2.5 py-2 text-[10.5px] text-studio-muted">
                No external connection is mapped for this part. It mounts to the frame or another part mechanically.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {selectedComponent.connections.map((edge) => {
                  const otherId = edge.from === selectedComponent.id ? edge.to : edge.from;
                  const other = lab.components.find((component) => component.id === otherId);
                  if (!other) return null;
                  return (
                    <li key={edge.id} className="rounded-lg border border-studio-border bg-studio-surfaceSecondary/30 px-2.5 py-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-studio-accent">
                            {edge.connectorKind || edge.kind}
                          </span>
                          {edge.pins !== undefined && (
                            <span className="font-mono text-[8px] uppercase tracking-wider text-studio-muted">
                              {edge.pins} pins
                            </span>
                          )}
                          {edge.source === 'manifest' && edge.verified !== undefined && (
                            <span
                              title={edge.verified ? 'Backed by the profile or a cited source.' : 'Training seed that still needs a check.'}
                              className={`rounded border px-1 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider ${
                                edge.verified
                                  ? 'border-studio-success/40 bg-studio-success/10 text-studio-success'
                                  : 'border-studio-warning/40 bg-studio-warning/10 text-studio-warning'
                              }`}
                            >
                              {edge.verified ? 'Verified' : 'Unverified'}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => selectComponent(other.id)}
                          className="shrink-0 text-[10px] font-semibold text-studio-accent hover:underline"
                        >
                          Highlight {other.label}
                        </button>
                      </div>
                      <p className="mt-0.5 text-[10.5px] font-semibold leading-snug text-studio-text">{edge.label}</p>
                      <p className="mt-0.5 text-[10px] leading-snug text-studio-muted">{edge.detail}</p>
                    </li>
                  );
                })}
              </ul>
            )}
            {connectedComponents.length > 0 && (
              <p className="font-mono text-[9px] text-studio-muted">
                Connected parts: {connectedComponents.map((component) => component.label).join(' · ')}
              </p>
            )}
          </section>
        )}
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Compare                                                             */
/* ------------------------------------------------------------------ */

const ComparePanel: React.FC<{
  lab: LabDevice;
  catalogDeviceId: string;
  onSelectComponent: (id: string | null) => void;
  onSwitchDevice: (deviceId: string) => void;
}> = ({ lab, catalogDeviceId, onSelectComponent, onSwitchDevice }) => {
  const smartphoneIds = useMemo(() => SMARTPHONE_CATALOG.map((device) => device.id), []);
  const smartphoneSet = useMemo(() => new Set(smartphoneIds), [smartphoneIds]);

  const defaultA = smartphoneSet.has(lab.catalogId)
    ? lab.catalogId
    : smartphoneSet.has(catalogDeviceId)
      ? catalogDeviceId
      : smartphoneIds[0];
  const [deviceA, setDeviceA] = useState(defaultA);
  const [deviceB, setDeviceB] = useState(() => {
    const preferred = ['apple-iphone-16-pro', 'samsung-galaxy-s24-ultra', 'google-pixel-9-pro', 'oneplus-12'];
    return preferred.find((id) => id !== defaultA && smartphoneSet.has(id)) || smartphoneIds.find((id) => id !== defaultA) || defaultA;
  });

  const recordA = SMARTPHONE_CATALOG.find((device) => device.id === deviceA);
  const recordB = SMARTPHONE_CATALOG.find((device) => device.id === deviceB);
  const corresponding = getCompareSubsystems(lab);
  const loadedIsA = lab.catalogId === deviceA;
  const loadedIsB = lab.catalogId === deviceB;

  const deviceSelect = (value: string, onChange: (next: string) => void, label: string) => (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-studio-border bg-studio-surface px-2 py-1.5 text-[11px] font-semibold text-studio-text focus:outline-none"
    >
      {SMARTPHONE_CATALOG.map((device) => (
        <option key={device.id} value={device.id} className="bg-white text-studio-text">
          {device.brand} {device.name}
        </option>
      ))}
    </select>
  );

  return (
    <aside className={`${panelShell} w-[26rem]`} aria-label="Compare devices">
      <PanelHeader icon={ArrowLeftRight} title="Compare Smartphones" subtitle="Specs and hardware from the existing catalogue" />
      <div className="overflow-y-auto px-3.5 py-3 space-y-3 text-[11px]">
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            {deviceSelect(deviceA, setDeviceA, 'Device A')}
            <button
              type="button"
              onClick={() => onSwitchDevice(deviceA)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[10.5px] font-semibold ${
                loadedIsA
                  ? 'border border-studio-success/40 bg-studio-success/10 text-studio-success'
                  : 'bg-studio-accent text-white'
              }`}
            >
              {loadedIsA ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
              {loadedIsA ? 'Shown in 3D' : 'Show A in 3D'}
            </button>
          </div>
          <div className="space-y-1.5">
            {deviceSelect(deviceB, setDeviceB, 'Device B')}
            <button
              type="button"
              onClick={() => onSwitchDevice(deviceB)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[10.5px] font-semibold ${
                loadedIsB
                  ? 'border border-studio-success/40 bg-studio-success/10 text-studio-success'
                  : 'bg-studio-accent text-white'
              }`}
            >
              {loadedIsB ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
              {loadedIsB ? 'Shown in 3D' : 'Show B in 3D'}
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-studio-border">
          <table className="w-full border-collapse text-left text-[10px]">
            <thead>
              <tr className="bg-studio-surfaceSecondary/50 font-mono text-[9px] uppercase tracking-wider text-studio-muted">
                <th className="w-[22%] px-2 py-1.5">Spec</th>
                <th className="w-[39%] px-2 py-1.5">{recordA ? `${recordA.brand} ${recordA.name}` : 'Device A'}</th>
                <th className="w-[39%] px-2 py-1.5">{recordB ? `${recordB.brand} ${recordB.name}` : 'Device B'}</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.key} className="border-t border-studio-border align-top">
                  <th className="px-2 py-1.5 font-semibold text-studio-muted">{row.label}</th>
                  <td className="px-2 py-1.5 leading-snug text-studio-text/90">{getCompareValue(deviceA, row)}</td>
                  <td className="px-2 py-1.5 leading-snug text-studio-text/90">{getCompareValue(deviceB, row)}</td>
                </tr>
              ))}
              <tr className="border-t border-studio-border align-top">
                <th className="px-2 py-1.5 font-semibold text-studio-muted">Repairability</th>
                <td className="px-2 py-1.5 font-mono">{recordA && recordA.repairability > 0 ? `${recordA.repairability}/10` : 'Not assessed'}</td>
                <td className="px-2 py-1.5 font-mono">{recordB && recordB.repairability > 0 ? `${recordB.repairability}/10` : 'Not assessed'}</td>
              </tr>
              <tr className="border-t border-studio-border align-top">
                <th className="px-2 py-1.5 font-semibold text-studio-muted">3D model</th>
                <td className="px-2 py-1.5">{isReferenceProfile(deviceA) ? 'Reference profile' : 'Approximate educational model'}</td>
                <td className="px-2 py-1.5">{isReferenceProfile(deviceB) ? 'Reference profile' : 'Approximate educational model'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-[9.5px] font-mono leading-relaxed text-studio-muted">
          Rows show only catalogue data. Missing values stay marked as not published.
        </p>

        <section className="space-y-1.5">
          <h4 className="font-mono text-[9px] font-bold uppercase tracking-wider text-studio-muted">
            Matching component in 3D · {lab.displayName}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {corresponding.map((item) => {
              const component = lab.components.find((entry) => entry.id === item.componentId);
              return (
                <button
                  key={item.subsystem}
                  type="button"
                  onClick={() => item.componentId && onSelectComponent(item.componentId)}
                  className="rounded-md border border-studio-border bg-studio-surface px-2 py-1 text-[10px] font-semibold text-studio-text hover:border-studio-accent/50 hover:bg-studio-accent/10"
                  title={component ? `Highlight ${component.label}` : item.label}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <p className="text-[9.5px] leading-relaxed text-studio-muted">
            Pick a component to highlight the same subsystem on the loaded model. Switch A or B to inspect the other phone.
          </p>
        </section>
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Panel switch                                                        */
/* ------------------------------------------------------------------ */

export interface HardwareLabPanelProps {
  mode: LabMode;
  lab: LabDevice;
  profile: DeviceProfile;
  selectedComponentId: string | null;
  onSelectComponent: (id: string | null) => void;
  pickHandlerRef: { current: ((id: string) => boolean) | null };
  progress01: number;
  setProgress01: React.Dispatch<React.SetStateAction<number>>;
  isTourPlaying: boolean;
  setIsTourPlaying: (value: boolean) => void;
  onSwitchDevice: (deviceId: string) => void;
  onModeChange: (mode: LabMode) => void;
  catalogDeviceId: string;
}

export const HardwareLabPanel: React.FC<HardwareLabPanelProps> = (props) => {
  const {
    mode,
    lab,
    selectedComponentId,
    onSelectComponent,
    pickHandlerRef,
    progress01,
    setProgress01,
    isTourPlaying,
    setIsTourPlaying,
    onSwitchDevice,
    onModeChange,
    catalogDeviceId
  } = props;

  // Clear a quiz/assembly pick handler when a non-picking mode is active.
  useEffect(() => {
    if (mode !== 'find-part' && mode !== 'assembly') {
      pickHandlerRef.current = null;
    }
  }, [mode, pickHandlerRef]);

  switch (mode) {
    case 'explore':
      return <ExplorePanel lab={lab} onModeChange={onModeChange} />;
    case 'exploded':
      return (
        <ExplodedPanel
          key={lab.id}
          progress01={progress01}
          setProgress01={setProgress01}
          isTourPlaying={isTourPlaying}
          setIsTourPlaying={setIsTourPlaying}
          lab={lab}
        />
      );
    case 'find-part':
      return (
        <FindPartQuiz
          key={lab.id}
          lab={lab}
          pickHandlerRef={pickHandlerRef}
          onModeChange={onModeChange}
        />
      );
    case 'disassembly':
      return (
        <DisassemblyPanel
          key={lab.id}
          lab={lab}
          progress01={progress01}
          setProgress01={setProgress01}
          onSelectComponent={onSelectComponent}
          setIsTourPlaying={setIsTourPlaying}
          onModeChange={onModeChange}
        />
      );
    case 'assembly':
      return (
        <AssemblyPanel
          key={lab.id}
          lab={lab}
          progress01={progress01}
          setProgress01={setProgress01}
          onSelectComponent={onSelectComponent}
          setIsTourPlaying={setIsTourPlaying}
          pickHandlerRef={pickHandlerRef}
          onModeChange={onModeChange}
        />
      );
    case 'workbench':
      return (
        <WorkbenchPanel
          key={lab.id}
          lab={lab}
          selectedComponentId={selectedComponentId}
          onSelectComponent={onSelectComponent}
        />
      );
    case 'compare':
      return (
        <ComparePanel
          lab={lab}
          catalogDeviceId={catalogDeviceId}
          onSelectComponent={onSelectComponent}
          onSwitchDevice={onSwitchDevice}
        />
      );
    default:
      return null;
  }
};
