import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, Play, RotateCcw } from 'lucide-react';
import type { RepairGuideSummary } from '../../services/api';
import { clearAccountStorage, readAccountStorage, writeAccountStorage } from '../../utils/guestSession';

const STORAGE_PREFIX = 'fixmate.repair-progress.';

function readStoredProgress(deviceId: string): string[] {
  try {
    const raw = readAccountStorage(`${STORAGE_PREFIX}${deviceId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
  } catch {
    return [];
  }
}

export function useRepairProgress(deviceId: string) {
  const [completed, setCompleted] = useState<string[]>(() => readStoredProgress(deviceId));

  useEffect(() => {
    setCompleted(readStoredProgress(deviceId));
  }, [deviceId]);

  const toggle = useCallback(
    (guideId: string) => {
      setCompleted((previous) => {
        const next = previous.includes(guideId)
          ? previous.filter((id) => id !== guideId)
          : [...previous, guideId];
        writeAccountStorage(`${STORAGE_PREFIX}${deviceId}`, JSON.stringify(next));
        return next;
      });
    },
    [deviceId]
  );

  const reset = useCallback(() => {
    setCompleted([]);
    clearAccountStorage(`${STORAGE_PREFIX}${deviceId}`);
  }, [deviceId]);

  return { completed, toggle, reset };
}

interface Props {
  deviceId: string;
  guides: RepairGuideSummary[];
  onOpenGuide: (guideId: string) => void;
}

export const RepairProgressTracker: React.FC<Props> = ({ deviceId, guides, onOpenGuide }) => {
  const { completed, toggle, reset } = useRepairProgress(deviceId);

  const completedCount = useMemo(
    () => guides.filter((guide) => completed.includes(guide.id)).length,
    [guides, completed]
  );

  if (guides.length === 0) return null;

  const percentage = Math.round((completedCount / guides.length) * 100);
  const resumeGuide = guides.find((guide) => !completed.includes(guide.id));

  return (
    <div className="p-4 rounded-2xl bg-studio-card border border-studio-border shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-studio-muted">
            Repair progress
          </span>
          <div className="text-sm font-bold text-studio-text">
            {completedCount} of {guides.length} guides complete
          </div>
        </div>

        <div className="flex items-center gap-2">
          {resumeGuide ? (
            <button
              onClick={() => onOpenGuide(resumeGuide.id)}
              className="h-9 px-3 rounded-lg bg-studio-accent text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition-opacity shadow-xs"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{completedCount > 0 ? 'Resume repair' : 'Start repair'}</span>
            </button>
          ) : (
            <span className="h-9 px-3 rounded-lg bg-studio-success/10 border border-studio-success/40 text-studio-success text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>All complete</span>
            </span>
          )}

          {completedCount > 0 && (
            <button
              onClick={reset}
              title="Reset repair progress"
              aria-label="Reset repair progress"
              className="h-9 w-9 rounded-lg border border-studio-border bg-studio-surface text-studio-muted hover:text-studio-text hover:bg-studio-surfaceSecondary flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-studio-surface border border-studio-border overflow-hidden">
        <div
          className="h-full rounded-full bg-studio-accent transition-[width] duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {guides.map((guide) => {
          const isDone = completed.includes(guide.id);
          return (
            <button
              key={guide.id}
              onClick={() => toggle(guide.id)}
              aria-pressed={isDone}
              title={`${isDone ? 'Mark incomplete' : 'Mark complete'}: ${guide.title}`}
              className={`flex items-center gap-1.5 pl-2 pr-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                isDone
                  ? 'bg-studio-success/10 border-studio-success/40 text-studio-success'
                  : 'bg-studio-surface border-studio-border text-studio-muted hover:text-studio-text hover:border-studio-borderHover'
              }`}
            >
              {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
              <span className="max-w-[13rem] truncate">{guide.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
