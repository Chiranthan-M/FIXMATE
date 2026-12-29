import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  ChevronRight,
  Search,
  Sparkles,
  Tag,
  Wrench,
  X
} from 'lucide-react';
import type { DeviceComponentData, RepairGuideSummary } from '../../services/api';
import { ComponentReferenceImage } from './ComponentReferenceImage';
import { componentTextMatches } from '../../utils/componentMedia';

interface Props {
  open: boolean;
  onClose: () => void;
  deviceId: string;
  deviceName: string;
  components: DeviceComponentData[];
  guides: RepairGuideSummary[];
  onOpenGuide?: (guideId: string) => void;
  onInspect3D?: (componentKey: string) => void;
  onAskAI?: (component: { name: string; key: string }) => void;
}

const humanize = (value: string): string =>
  value
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatCost = (cost: number | null): string =>
  typeof cost === 'number' && cost > 0 ? `$${cost.toLocaleString()}` : 'Estimate pending';

/**
 * Searchable index of every component recorded for the current device. Each
 * result can jump to its matching repair procedure, open the 3D lab or start
 * an AI conversation about the part.
 */
export const ComponentSearchPanel: React.FC<Props> = ({
  open,
  onClose,
  deviceId,
  deviceName,
  components,
  guides,
  onOpenGuide,
  onInspect3D,
  onAskAI
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const guideForComponent = useMemo(
    () => (component: DeviceComponentData) => {
      const text = `${component.name} ${component.subsystem} ${component.component_key}`;
      return guides.find((guide) => {
        const target = guide.target_component_key || '';
        if (target && (target.toLowerCase() === component.name.toLowerCase() || target.toLowerCase() === component.component_key.toLowerCase())) {
          return true;
        }
        return componentTextMatches(text, `${guide.title} ${target}`);
      });
    },
    [guides]
  );

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = components.filter((component) => {
      if (!normalized) return true;
      return [component.name, component.subsystem, component.component_key, component.oem_part_number]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalized));
    });

    return [...filtered].sort((a, b) => {
      if (a.is_serviceable !== b.is_serviceable) return a.is_serviceable ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [components, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/65 backdrop-blur-sm p-4 sm:p-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search device components"
        className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-studio-border bg-studio-panel shadow-2xl overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-studio-border">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-studio-text flex items-center gap-2">
              <Search className="w-4 h-4 text-studio-accent" />
              Find a component
            </h3>
            <p className="text-[11px] text-studio-muted mt-0.5 truncate">
              {deviceName} • {components.length} catalogued component{components.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close component search"
            className="p-2 rounded-lg text-studio-muted hover:text-studio-text hover:bg-studio-surface transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-studio-border">
          <div className="relative">
            <Search className="w-4 h-4 text-studio-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search battery, display, camera, part number…"
              className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-studio-surface border border-studio-border text-sm text-studio-text placeholder:text-studio-muted focus:outline-none focus:border-studio-accent/60"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-studio-muted hover:text-studio-text"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-[10px] font-mono uppercase tracking-wide text-studio-muted">
              {results.length} of {components.length} components
            </span>
            <span className="text-[10px] text-studio-muted hidden sm:inline">
              Click a component to open its guide or inspect it in 3D.
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-studio-border">
          {results.length === 0 && (
            <div className="px-6 py-12 text-center">
              <Search className="w-8 h-8 text-studio-muted mx-auto mb-2" />
              <p className="text-sm font-semibold text-studio-text">No components match “{query}”</p>
              <p className="text-xs text-studio-muted mt-1">Try a broader term such as battery, board or camera.</p>
            </div>
          )}

          {results.map((component) => {
            const matchedGuide = guideForComponent(component);
            const imageTarget = {
              component_key: component.component_key,
              name: component.name,
              subsystem: component.subsystem
            };
            const openPrimary = () => {
              if (matchedGuide && onOpenGuide) {
                onOpenGuide(matchedGuide.id);
              } else if (onAskAI) {
                onAskAI({ name: component.name, key: component.component_key });
              }
            };

            return (
              <div
                key={`${component.id}-${component.component_key}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-studio-surface/70 transition-colors"
              >
                <button
                  onClick={openPrimary}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  title={matchedGuide ? `Open ${matchedGuide.title}` : `Ask AI about ${component.name}`}
                >
                  <span className="w-14 h-14 rounded-lg overflow-hidden border border-studio-border bg-studio-bg shrink-0">
                    <ComponentReferenceImage
                      deviceId={deviceId}
                      component={imageTarget}
                      className="w-full h-full"
                      imageClassName="w-full h-full object-cover"
                      compact
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-studio-text truncate">{component.name}</span>
                      {!component.is_serviceable && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-studio-surface border border-studio-border text-studio-muted shrink-0">
                          Reference only
                        </span>
                      )}
                    </span>
                    <span className="block text-[10px] text-studio-muted truncate mt-0.5">
                      {component.subsystem || humanize(component.component_key)}
                      {component.oem_part_number ? ` • ${component.oem_part_number}` : ''}
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-studio-accent/10 text-studio-accent border border-studio-accent/25">
                        {humanize(component.replacement_difficulty)}
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-studio-success/10 text-studio-success border border-studio-success/25 flex items-center gap-1">
                        <Tag className="w-2.5 h-2.5" />
                        {formatCost(component.estimated_cost_usd)}
                      </span>
                      {matchedGuide && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-studio-warning/10 text-studio-warning border border-studio-warning/25 flex items-center gap-1 max-w-full truncate">
                          <Wrench className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{matchedGuide.estimated_time_minutes} min guide</span>
                        </span>
                      )}
                    </span>
                  </span>

                  <ChevronRight className="w-4 h-4 text-studio-muted shrink-0" />
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  {onAskAI && (
                    <button
                      onClick={() => onAskAI({ name: component.name, key: component.component_key })}
                      aria-label={`Ask AI about ${component.name}`}
                      title="Ask AI about this component"
                      className="p-2 rounded-lg text-studio-muted hover:text-studio-accent hover:bg-studio-accent/10 transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  )}
                  {onInspect3D && (
                    <button
                      onClick={() => onInspect3D(component.component_key)}
                      aria-label={`Inspect ${component.name} in 3D`}
                      title="Inspect in 3D"
                      className="p-2 rounded-lg text-studio-muted hover:text-studio-accent hover:bg-studio-accent/10 transition-colors"
                    >
                      <Box className="w-4 h-4" />
                    </button>
                  )}
                  {matchedGuide && onOpenGuide && (
                    <button
                      onClick={() => onOpenGuide(matchedGuide.id)}
                      aria-label={`Open guide for ${component.name}`}
                      title={matchedGuide.title}
                      className="p-2 rounded-lg text-studio-muted hover:text-studio-accent hover:bg-studio-accent/10 transition-colors"
                    >
                      <Wrench className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
