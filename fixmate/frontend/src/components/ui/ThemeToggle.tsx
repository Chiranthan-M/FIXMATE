import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

interface Props {
  showLabel?: boolean;
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<Props> = ({ showLabel = false, compact = false, className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const hasPointerOrigin = event.clientX > 0 || event.clientY > 0;
    toggleTheme({
      x: hasPointerOrigin ? event.clientX : rect.left + rect.width / 2,
      y: hasPointerOrigin ? event.clientY : rect.top + rect.height / 2
    });
  };
  const nextTheme = isDark ? 'linen white' : 'graphite black';
  const label = isDark ? 'Graphite' : 'Linen';

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-label={`Switch to ${nextTheme} theme`}
        title={`Switch to ${nextTheme} theme`}
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-studio-border bg-studio-surface text-studio-accent transition-colors hover:border-studio-accent/50 hover:bg-studio-border/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent/40 ${className}`}
      >
        {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      className={`group inline-flex h-9 items-center gap-2 rounded-full border border-studio-border bg-studio-surface/90 px-1.5 text-studio-text shadow-sm backdrop-blur-md transition-all hover:border-studio-accent/50 hover:bg-studio-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent/40 ${className}`}
    >
      <span
        className={`relative flex h-6 w-11 items-center rounded-full border border-studio-border/80 bg-studio-surfaceSecondary transition-colors ${
          isDark ? 'justify-end' : 'justify-start'
        }`}
      >
        <span className="mx-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-studio-accent text-white shadow-sm transition-all duration-300">
          {isDark ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
        </span>
      </span>
      {showLabel && (
        <span className="hidden pr-2 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] xl:inline">
          {label}
        </span>
      )}
    </button>
  );
};
