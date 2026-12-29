import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { THEME_STORAGE_KEY, type Theme } from '../design-system/theme';

export type { Theme } from '../design-system/theme';

type ThemeListener = (theme: Theme) => void;

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => {
    finished: Promise<void>;
  };
};

const listeners = new Set<ThemeListener>();
let themeTransitionInFlight = false;

const BURN_PALETTES: Record<Theme, { hot: string; char: string }> = {
  light: { hot: '255, 211, 184', char: '24, 10, 7' },
  dark: { hot: '233, 213, 255', char: '20, 11, 34' }
};

const FALLBACK_ACCENT: Record<Theme, string> = {
  light: '200, 50, 39',
  dark: '139, 92, 246'
};

function normalizeTheme(value: string | null | undefined): Theme {
  return value === 'dark' ? 'dark' : 'light';
}

export function readTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return normalizeTheme(document.documentElement.getAttribute('data-theme'));
}

export function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable in private browsing; the DOM theme still works.
  }
  listeners.forEach((listener) => listener(theme));
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * The organic edge needs both mask compositing and animatable custom
 * properties. Browsers that lack either get a clean circular reveal instead.
 */
function supportsOrganicBurn() {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return false;
  return (
    CSS.supports('mask-composite', 'intersect') &&
    typeof CSS.registerProperty === 'function'
  );
}

function accentRgb(theme: Theme) {
  if (typeof document === 'undefined') return FALLBACK_ACCENT[theme];
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--studio-accent')
    .trim();
  return raw ? raw.replace(/\s+/g, ', ') : FALLBACK_ACCENT[theme];
}

function resolveOrigin(origin?: ThemeTransitionOrigin) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const x = origin && Number.isFinite(origin.x) && origin.x > 0 ? origin.x : width / 2;
  const y = origin && Number.isFinite(origin.y) && origin.y > 0 ? origin.y : height / 2;
  return {
    x: Math.round(Math.min(width, Math.max(0, x))),
    y: Math.round(Math.min(height, Math.max(0, y)))
  };
}

function transitionTheme(nextTheme: Theme, origin?: ThemeTransitionOrigin) {
  if (themeTransitionInFlight) return;

  const root = document.documentElement;
  const currentTheme = readTheme();
  const doc = document as ViewTransitionDocument;
  const canTransition =
    typeof doc.startViewTransition === 'function' &&
    !prefersReducedMotion() &&
    !document.hidden;

  if (!canTransition) {
    applyTheme(nextTheme);
    return;
  }

  const point = resolveOrigin(origin);
  const palette = BURN_PALETTES[currentTheme];
  const organic = supportsOrganicBurn();
  let glow: HTMLDivElement | null = null;

  if (organic) {
    glow = document.createElement('div');
    glow.setAttribute('aria-hidden', 'true');
    glow.className = 'theme-burn-glow';
    glow.style.cssText =
      'position:fixed;inset:0;pointer-events:none;contain:strict;view-transition-name:theme-burn-glow;background:transparent;';
    document.body.appendChild(glow);
  }

  root.style.setProperty('--theme-burn-x', `${point.x}px`);
  root.style.setProperty('--theme-burn-y', `${point.y}px`);
  root.style.setProperty('--theme-burn-accent-rgb', accentRgb(currentTheme));
  root.style.setProperty('--theme-burn-hot-rgb', palette.hot);
  root.style.setProperty('--theme-burn-char-rgb', palette.char);
  root.classList.toggle('theme-burn-fallback', !organic);
  root.classList.add('theme-transitioning');
  themeTransitionInFlight = true;

  let transition: { finished: Promise<void> } | undefined;

  const cleanup = () => {
    root.classList.remove('theme-transitioning', 'theme-burn-fallback');
    root.style.removeProperty('--theme-burn-x');
    root.style.removeProperty('--theme-burn-y');
    root.style.removeProperty('--theme-burn-accent-rgb');
    root.style.removeProperty('--theme-burn-hot-rgb');
    root.style.removeProperty('--theme-burn-char-rgb');
    glow?.remove();
    themeTransitionInFlight = false;
  };

  try {
    transition = doc.startViewTransition(() => {
      // React must paint the new toggle state and colors before the browser
      // takes the incoming snapshot.
      flushSync(() => applyTheme(nextTheme));
    });
  } catch {
    cleanup();
    applyTheme(nextTheme);
    return;
  }

  void transition.finished.then(cleanup, cleanup);
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => readTheme());

  useEffect(() => {
    const sync = (next: Theme) => setThemeState(next);
    listeners.add(sync);
    setThemeState(readTheme());

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const next = normalizeTheme(event.newValue);
      document.documentElement.setAttribute('data-theme', next);
      setThemeState(next);
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      listeners.delete(sync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const toggleTheme = useCallback((origin?: ThemeTransitionOrigin) => {
    if (themeTransitionInFlight) return;
    const next = readTheme() === 'dark' ? 'light' : 'dark';
    transitionTheme(next, origin);
  }, []);

  return { theme, toggleTheme };
}
