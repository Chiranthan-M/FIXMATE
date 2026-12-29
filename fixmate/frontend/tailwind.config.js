/** @type {import('tailwindcss').Config} */

// Theme values are RGB channel triplets in index.css. Keeping Tailwind colours
// on those variables means every existing `studio-*` utility updates when
// `data-theme` changes, with opacity modifiers still working.
const token = (name) => `rgb(var(--studio-${name}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: token('bg'),
          bgRaised: token('bg-raised'),
          panel: token('panel'),
          card: token('card'),
          surface: token('surface'),
          surfaceMuted: token('surface-muted'),
          surfaceSecondary: token('surface-secondary'),
          border: token('border'),
          borderHover: token('border-hover'),
          divider: token('divider'),
          accent: token('accent'),
          'accent-bright': token('accent-bright'),
          accentHover: token('accent-hover'),
          'accent-ink': token('accent-ink'),
          action: token('action'),
          success: token('success'),
          'success-bright': token('success-bright'),
          'success-ink': token('success-ink'),
          'success-solid': token('success-solid'),
          warning: token('warning'),
          'warning-bright': token('warning-bright'),
          'warning-ink': token('warning-ink'),
          danger: token('danger'),
          'danger-ink': token('danger-ink'),
          scrollbar: token('scrollbar'),
          scrollbarHover: token('scrollbar-hover'),
          text: token('text'),
          muted: token('muted'),
          subtle: token('subtle'),
          dark: token('dark'),
          darkSurface: token('dark-surface'),
          darkBorder: token('dark-border'),
        }
      },
      fontFamily: {
        ui: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        'card-hover': '0 12px 24px -4px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
        'glow-blue': '0 0 20px -3px rgb(var(--studio-accent) / 0.35)',
        'glow-blue-lg': '0 0 40px -5px rgb(var(--studio-accent) / 0.5)'
      }
    },
  },
  plugins: [],
}
