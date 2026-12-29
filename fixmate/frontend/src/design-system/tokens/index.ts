/**
 * FixMate Clean Product Studio — Shadows, Typography, Borders & Motion Tokens
 */

export const studioShadows = {
  sm: '0 1px 2px 0 rgba(32, 35, 33, 0.04)',
  md: '0 4px 6px -1px rgba(32, 35, 33, 0.06), 0 2px 4px -2px rgba(32, 35, 33, 0.04)',
  lg: '0 10px 15px -3px rgba(32, 35, 33, 0.08), 0 4px 6px -4px rgba(32, 35, 33, 0.03)',
  xl: '0 20px 25px -5px rgba(32, 35, 33, 0.10), 0 8px 10px -6px rgba(32, 35, 33, 0.04)',
  panel: '0 8px 24px -4px rgba(32, 35, 33, 0.08)',
  accentGlow: '0 4px 14px 0 rgba(52, 120, 246, 0.25)'
} as const;

export const studioTypography = {
  fontSans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  fontSize: {
    micro: '10px',
    xs: '12px',
    sm: '13px',
    base: '14px',
    md: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px'
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800'
  }
} as const;

export const studioBorders = {
  radius: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '18px',
    full: '9999px'
  },
  width: {
    thin: '1px',
    medium: '1.5px',
    thick: '2px'
  }
} as const;

export const studioMotion = {
  duration: {
    fast: '150ms',
    normal: '250ms',
    slow: '400ms'
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0.0, 0, 1.0)',
    smooth: 'cubic-bezier(0.4, 0.0, 0.2, 1)'
  }
} as const;
