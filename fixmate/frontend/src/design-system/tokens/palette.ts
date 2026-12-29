/**
 * FixMate — single source of truth for the light theme's static colours.
 *
 * Consumed by:
 *   - tailwind.config.js        -> `studio.*` utilities (via CSS variables)
 *   - src/index.css             -> light and dark theme custom properties
 *   - design-system/tokens/colors.ts -> static 3D material colours
 *
 * The light palette is linen / espresso / poppy. The dark palette is
 * graphite / pearl / ultraviolet and is declared with the CSS custom
 * properties in index.css so it can switch at runtime.
 */

export const palette = {
  // Surfaces
  background: '#F4EFE6',
  backgroundRaised: '#FBF7F0',
  backgroundSecondary: '#E9DFD2',
  surface: '#FBF7F0',
  surfaceMuted: '#F6F0E7',

  // Typography
  textPrimary: '#2B211B',
  textSecondary: '#6F5E51',
  textMuted: '#9A8879',
  textInverted: '#FFF9F1',

  // Lines
  border: '#D9CCBE',
  borderHover: '#C3B09E',
  divider: '#E2D7CA',

  // Accent
  accent: '#C83227',
  accentBright: '#E3584B', // poppy highlight
  accentHover: '#A6271E',
  accentSubtle: 'rgba(200, 50, 39, 0.10)',
  accentBorder: 'rgba(200, 50, 39, 0.35)',

  // Status
  success: '#4F7A5A',
  successBright: '#3DDC97',
  successSubtle: 'rgba(79, 122, 90, 0.12)',
  warning: '#A96B1F',
  warningBright: '#F0B45B',
  warningSubtle: 'rgba(169, 107, 31, 0.12)',
  danger: '#B92A20',
  dangerSubtle: 'rgba(185, 42, 32, 0.12)',
  neutral: '#7A6A5D',
  neutralSubtle: 'rgba(122, 106, 93, 0.10)',

  // Scrollbars (studio chrome)
  scrollbarTrack: '#E9DFD2',
  scrollbarThumb: '#BFAF9D',
  scrollbarThumbHover: '#967F6C',

  // Categorical scale — identity, not severity.
  category: {
    display: '#B6493F',
    battery: '#A96B1F',
    liquid: '#47757A',
    port: '#93752A',
    camera: '#6C55A8',
    thermal: '#A44A62'
  },

  // Dark / espresso surfaces kept for existing token consumers.
  dark: '#2B211B',
  darkSurface: '#3A2C23',
  darkBorder: '#594639'
} as const;

export type Palette = typeof palette;
