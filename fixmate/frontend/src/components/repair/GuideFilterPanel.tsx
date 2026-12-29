import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { RepairGuideSummary } from '../../services/api';

export interface GuideFilterState {
  query: string;
  difficulty: string;
  maxMinutes: number;
  sort: 'recommended' | 'fastest' | 'easiest';
}

export const DEFAULT_GUIDE_FILTERS: GuideFilterState = {
  query: '',
  difficulty: 'all',
  maxMinutes: 0,
  sort: 'recommended'
};

const DIFFICULTY_ORDER = ['Beginner', 'Moderate', 'Difficult', 'Master Technician'];

const TIME_OPTIONS = [
  { value: 0, label: 'Any duration' },
  { value: 20, label: 'Up to 20 min' },
  { value: 30, label: 'Up to 30 min' },
  { value: 45, label: 'Up to 45 min' },
  { value: 60, label: 'Up to 60 min' }
];

const difficultyRank = (difficulty: string): number => {
  const index = DIFFICULTY_ORDER.findIndex((entry) => entry.toLowerCase() === difficulty.toLowerCase());
  return index === -1 ? DIFFICULTY_ORDER.length : index;
};

export function applyGuideFilters(
  guides: RepairGuideSummary[],
  filters: GuideFilterState
): RepairGuideSummary[] {
  const query = filters.query.trim().toLowerCase();

  const filtered = guides.filter((guide) => {
    if (query) {
      const haystack = `${guide.title} ${guide.summary} ${guide.target_component_key}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (filters.difficulty !== 'all' && guide.difficulty !== filters.difficulty) return false;
    if (filters.maxMinutes > 0 && guide.estimated_time_minutes > filters.maxMinutes) return false;
    return true;
  });

  if (filters.sort === 'fastest') {
    return [...filtered].sort((a, b) => a.estimated_time_minutes - b.estimated_time_minutes);
  }
  if (filters.sort === 'easiest') {
    return [...filtered].sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty));
  }
  return filtered;
}

export function isGuideFilterActive(filters: GuideFilterState): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.difficulty !== 'all' ||
    filters.maxMinutes > 0 ||
    filters.sort !== 'recommended'
  );
}

interface Props {
  guides: RepairGuideSummary[];
  filters: GuideFilterState;
  resultCount: number;
  onChange: (next: GuideFilterState) => void;
}

export const GuideFilterPanel: React.FC<Props> = ({ guides, filters, resultCount, onChange }) => {
  const difficulties = Array.from(new Set(guides.map((guide) => guide.difficulty))).sort(
    (a, b) => difficultyRank(a) - difficultyRank(b)
  );

  const selectClass =
    'h-9 rounded-lg bg-studio-surface border border-studio-border px-2.5 text-xs font-medium text-studio-text hover:border-studio-borderHover focus:outline-none focus:border-studio-accent transition-colors';

  return (
    <div className="p-3 rounded-xl bg-studio-card border border-studio-border shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[12rem]">
          <Search className="w-3.5 h-3.5 text-studio-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
            placeholder="Search guides, components, symptoms..."
            aria-label="Search repair guides"
            className="w-full h-9 pl-8 pr-3 rounded-lg bg-studio-surface border border-studio-border text-xs text-studio-text placeholder:text-studio-muted focus:outline-none focus:border-studio-accent transition-colors"
          />
        </div>

        <select
          aria-label="Filter guides by difficulty"
          className={selectClass}
          value={filters.difficulty}
          onChange={(event) => onChange({ ...filters, difficulty: event.target.value })}
        >
          <option value="all">All difficulties</option>
          {difficulties.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {difficulty}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter guides by duration"
          className={selectClass}
          value={filters.maxMinutes}
          onChange={(event) => onChange({ ...filters, maxMinutes: Number(event.target.value) })}
        >
          {TIME_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort repair guides"
          className={selectClass}
          value={filters.sort}
          onChange={(event) =>
            onChange({ ...filters, sort: event.target.value as GuideFilterState['sort'] })
          }
        >
          <option value="recommended">Recommended order</option>
          <option value="fastest">Fastest first</option>
          <option value="easiest">Easiest first</option>
        </select>

        {isGuideFilterActive(filters) && (
          <button
            onClick={() => onChange(DEFAULT_GUIDE_FILTERS)}
            className="h-9 px-2.5 rounded-lg border border-studio-border bg-studio-surface hover:bg-studio-surfaceSecondary text-xs font-medium text-studio-muted hover:text-studio-text transition-colors flex items-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 mt-2 text-[10px] font-mono uppercase tracking-wide text-studio-muted">
        <SlidersHorizontal className="w-3 h-3" />
        <span>
          {resultCount} of {guides.length} guides shown
        </span>
      </div>
    </div>
  );
};
