import { studioColors } from './tokens/colors';

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'fixmate.theme';

/** Mirrors the dark theme's `--studio-accent` for Three.js material colors. */
export const DARK_THEME_ACCENT = '#8B5CF6';

export function getThemeAccent(theme: Theme): string {
  return theme === 'dark' ? DARK_THEME_ACCENT : studioColors.accent;
}

/**
 * Reads a runtime theme token for APIs that only accept a concrete color
 * string, such as Three.js. Keeps the comma-separated rgb() form they expect.
 */
export function readStudioThemeColor(token: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(`--studio-${token}`).trim();
  return raw ? `rgb(${raw.replace(/\s+/g, ', ')})` : fallback;
}
