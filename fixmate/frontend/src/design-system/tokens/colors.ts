/**
 * FixMate Clean Product Studio — Global Colour Tokens
 *
 * Semantic names over the single palette. Do not add literal colours here;
 * extend `palette.ts` instead so Tailwind and the 3D materials stay in sync.
 */

import { palette } from './palette';

export const studioColors = {
  // Studio surfaces
  bg: palette.background,
  surfaceSecondary: palette.backgroundSecondary,
  surfaceWhite: palette.surface,
  surfaceCard: palette.surface,
  surfaceMuted: palette.surfaceMuted,

  // Typography
  textPrimary: palette.textPrimary,
  textSecondary: palette.textSecondary,
  textMuted: palette.textMuted,
  textInverted: palette.textInverted,

  // Dividers & borders
  divider: palette.divider,
  border: palette.border,
  borderHover: palette.borderHover,

  // Universal accent
  accent: palette.accent,
  accentHover: palette.accentHover,
  accentSubtle: palette.accentSubtle,
  accentBorder: palette.accentBorder,

  // Verification & diagnostic statuses
  success: palette.success,
  successSubtle: palette.successSubtle,
  warning: palette.warning,
  warningSubtle: palette.warningSubtle,
  danger: palette.danger,
  dangerSubtle: palette.dangerSubtle,
  neutralBadge: palette.neutral,
  neutralSubtle: palette.neutralSubtle
} as const;

export type StudioColors = typeof studioColors;

/** Categorical hues for diagnosis categories. Identity only, not severity. */
export const categoryColors = palette.category;

/** Ordered chart series: accent first, then categorical hues. */
export const chartSeries = [
  palette.accent,
  palette.warning,
  palette.success,
  palette.category.camera
] as const;
