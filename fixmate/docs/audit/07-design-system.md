# 07 — Design System Inventory

**Files:** `frontend/tailwind.config.js`, `frontend/src/index.css`,
`frontend/src/design-system/tokens/{colors,materials,index}.ts`.

---

## 1. Two competing palettes

The project defines the same concepts twice, with different values. This is the single biggest styling risk for a "consistent design tokens" requirement.

| Role | `tokens/colors.ts` (`studioColors`) | `tailwind.config.js` (`studio.*`) | Brief target |
|---|---|---|---|
| Background | `#F3F3F0` | `#F3F4F6` | `#F5F5F2` |
| Secondary surface | `#EAEAE6` | `#F8FAFC` | `#ECEDE9` |
| White surface | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` |
| Text primary | `#202321` | `#17191D` | `#202321` |
| Text secondary | `#777B78` | `#727985` | `#727873` |
| Border | `#DADCD7` | `#E1E5EB` | `#DCDDDA` |
| Accent | `#3478F6` | `#3478F6` | `#3478F6` |
| Success | `#10B981` | — (Tailwind emerald used inline) | `#0B9872` |
| Warning | `#F59E0B` | — (amber inline) | `#D99025` |
| Danger | `#EF4444` | — (red inline) | `#D94C4C` |

Classes in JSX compile from `tailwind.config.js`; the TypeScript token object is a separate literal. Changing one does not change the other.

**Verified import graph:** `studioColors` is imported **only** by `design-system/tokens/materials.ts` (used for the Three.js emissive accent, `materials.ts:103-104`). No React component imports it. So the practical source of truth for the UI is `tailwind.config.js`, while `colors.ts` is a parallel literal that currently affects only 3D materials — and the two disagree on background, text, border and secondary-surface values.

## 2. Usage weight

Class-token occurrences across `frontend/src`:

| Token | Uses |
|---|---|
| `studio-border` | 606 |
| `studio-muted` | 539 |
| `studio-text` | 510 |
| `studio-accent` | 460 |
| `studio-surface` | 229 |
| `studio-surfaceSecondary` | 63 |
| `studio-bg` | 55 |
| `studio-card` | 53 |
| `studio-panel` | 22 |
| `studio-workbench` | 1 |

Total ≈ **2,538** token-class usages. A palette change is therefore a broad but mechanical sweep — feasible only if one palette is declared the source of truth first.

## 3. Colour leakage

Components bypass tokens with literal hex values. Most frequent:

```
#ffffff (17)   #38bdf8 (15)   #22c55e (9)   #020617 (9)
#000000 (9)    #0f172a (8)    #94a3b8 (6)   #f59e0b (5)
#cbd5e1 (5)    #DADCD7 (5)    #3478F6 (5)   #1e293b (5)
#1e1b4b (5)    #06080b (5)    #64748b (4)
```

`#020617`, `#0f172a`, `#1e293b`, `#38bdf8`, `#22c55e` are a **dark slate/sky theme** that survives in some panels, alongside the light studio palette. A light-studio redesign must find and neutralise these per component, not just change tokens.

## 4. Typography

- `tailwind.config.js`: `font-ui` = Inter stack; `font-mono` = JetBrains Mono.
- `tokens/index.ts` declares `fontSans: 'Inter, -apple-system, …'`.
- Headings and body currently share the UI stack; monospace is used for measurements and badges.

This already matches the brief (modern sans + technical mono). No new font dependency is needed; the work is hierarchy, not family.

## 5. Iconography and motion

- `lucide-react@0.469` is the only icon set in use — consistent with the brief's "don't mix icon styles".
- `motion@14.13` (`motion/react`) is used in several components, including `AIAssistantView`.
- No `shadcn/ui`, no `21st.dev`, no Radix packages installed. Adopting shadcn primitives would mean adding dependencies and a component layer; nothing in the current UI depends on it.

## 6. Existing layout personality

Landing page already contains 9 sections (`LandingPage.tsx`), alternating `bg-white` and `bg-studio-bg`, all `py-16` with a `border-b`. That repetition is exactly the "row of identical cards" pattern the brief asks to avoid. The redesign should re-compose these sections rather than restyle each one identically.

## 7. What a token migration must decide

1. **Source of truth:** `tailwind.config.js` is what the UI actually compiles; `colors.ts` is read only by `materials.ts`. Recommendation: declare Tailwind authoritative, align `colors.ts` to it (or generate Tailwind from it), and stop maintaining two literals.
2. **Dark-slate leftovers:** inventory `#020617/#0f172a/#38bdf8` usages and convert them to semantic tokens.
3. **Status colours:** success/warning/danger currently come from Tailwind defaults in JSX; the brief's palette is different. Map to `success`, `warning`, `danger` tokens.
4. **Contrast:** the brief's secondary text `#727873` on `#F5F5F2` is ~4.4:1 — verify each pairing before shipping, especially small mono labels.

No token file was modified during this audit.

---

## 8. Resolution — single source of truth (Phase 2 start)

Implemented on 2026-11-14, after the audit above.

| Piece | Change |
|---|---|
| `src/design-system/tokens/palette.ts` | **New.** The only place colour literals are defined, using the brief's light-studio palette (`#F5F5F2`, `#ECEDE9`, `#202321`, `#727873`, `#DCDDDA`, `#3478F6`, `#0B9872`, `#D99025`, `#D94C4C`). Includes scrollbar and legacy dark tokens. |
| `tailwind.config.js` | Imports `palette.ts` and maps every `studio.*` key from it. Verified: Tailwind's loader transpiles the TS import during a production build. |
| `tokens/colors.ts` | Now a semantic mapping over `palette`; no literals remain. Existing keys preserved, so `materials.ts` and any future consumer compile unchanged. |
| `src/index.css` | Workbench background and scrollbars use `theme('colors.studio.*')` instead of hex values. |
| Component literals | Palette duplicates removed from `DashboardHeader`, `LandingPage`, `MetricsCharts`, `RepairGuideViewer`, `Viewport2DFallback`, `MagneticScrewMat`, `AIDiagnosisModal`, `useTeardownState`, `renderer/scene.ts`, `materials.ts`. |

Verification:

- `npm run build` → exit 0 (14.6 s); `tsc` clean.
- Compiled CSS contains `#f5f5f2` and `#fafaf7`; `studio-workbench-bg` resolves to the palette values.
- Text/border utilities emit `rgb(32 35 33 / …)` and `rgb(220 221 218 / …)` — the new palette, with opacity variables intact.
- A grep for the previous values (`#F3F3F0`, `#EAEAE6`, `#DADCD7`, `#3478F6`, `#F3F4F6`, `#17191D`, `#E1E5EB`) outside `palette.ts` returns nothing.

### 8.1 Semantic status migration

Completed immediately after the palette consolidation:

- **377 class replacements across 29 files.** `emerald-*` → `studio-success*`, `amber-*` → `studio-warning*`, preserving intent: `50/100` become `/10–/15` tints, `200–400` borders become `/30–/50`, `400` text on dark surfaces uses the new `studio-success-bright` / `studio-warning-bright` tokens, and solid `500–900` become the base token.
- **UI hex literals removed.** Leader lines and 2D diagram strokes now use `studioColors.textPrimary` / `surfaceWhite` / `border`; 29 screw-marker colours in `repairMasterDatabase.ts` use `studioColors.accent`.
- Palette additions: `successBright` `#3DDC97` and `warningBright` `#F0B45B`, used only where status text sits on a dark console surface.

Verification:

- Zero `emerald-*` / `amber-*` utilities remain in `src`.
- Compiled CSS exposes `.bg-studio-success\/10`, `.border-studio-success\/30`, `.text-studio-success-bright`, `.placeholder-studio-warning\/60`, `.shadow-studio-warning\/20` — all resolved, not silently dropped.
- `npm run build` → exit 0 (14.8 s, `tsc` clean); CSS 62.42 kB (down from 64.20 kB as duplicate shades collapsed).

Intentionally **not** migrated: the 68 hex values in `renderer/phoneMeshes.ts` and `renderer/proceduralHardwareModel.ts`. Those paint the *simulated device* — wallpaper gradients, on-screen signal/battery icons, PCB and thermal textures — and are hardware content, not FixMate chrome. Mapping them to the site palette would misrepresent the rendered device.

### 8.2 Accent and neutral migration

Completed next:

- **405 replacements across 29 files** — 282 `blue-*`, 123 `slate-*`.
- `blue-*` → `studio-accent` with intent preserved: `50/100` tints become `/5–/15`, `200–400` borders `/30–/50`, `600` fills the solid accent, and `200–400` text on dark panels uses the new `accentBright` token (`#5B9BFF`).
- `slate-*` → neutral tokens on light surfaces (`studio-border`, `studio-muted`, `studio-subtle`, `studio-surfaceSecondary`) and `studio-dark` / `darkSurface` / `darkBorder` for the console panels, keeping existing background alpha.
- `bg-slate-950/92` and `/94` were not valid Tailwind opacities (the default scale has no 92/94 step) and silently produced nothing. They are now `bg-studio-dark/[0.92]` and `/[0.94]`, which compile.

Verification:

- Zero `blue-*` / `slate-*` utilities remain in `src`.
- `npm run build` → exit 0 (11.4 s, `tsc` clean); CSS 60.17 kB.
- Compiled CSS confirms `.bg-studio-accent`, `.text-studio-accent-bright`, `.bg-studio-dark`, `.bg-studio-darkSurface`, `.text-studio-subtle`, `.border-studio-darkBorder`, plus the bracket-opacity rules.

### 8.3 Decorative and marker colours

Completed next:

- **50 utility replacements across 6 files** — 44 `purple-*`, 6 `indigo-*`. Purple carried no status meaning (it marked guide/admin AI panels), so it maps to `studio-accent` / `studio-accent-bright` rather than gaining a new hue.
- **34 screw-marker hex values** in `repairMasterDatabase.ts` now use tokens: `#f59e0b` ×14 → `warning`, `#10b981` ×11 → `success`, `#3b82f6` ×8 → `accent`, `#a855f7` ×1 → `accent`. The file no longer contains a colour literal.

Verification:

- Zero `purple-*` / `indigo-*` utilities and zero hex values in `repairMasterDatabase.ts` remain.
- `npm run build` → exit 0 (11.3 s, `tsc` clean); CSS 58.69 kB.

### 8.4 Category scale and chart series

Categorical hues are now defined in `palette.category` and exported as `categoryColors`; chart order is exported as `chartSeries`.

| Token | Value | Used for |
|---|---|---|
| `display` | `#C24545` | cracked screen / glass |
| `battery` | `#C07A18` | swollen or venting battery |
| `liquid` | `#0E7F93` | liquid corrosion |
| `port` | `#A8820F` | port and electrical damage |
| `camera` | `#6C55C8` | camera / optical damage |
| `thermal` | `#B83E63` | thermal choke / fan blockage |

Rules:

- These hues encode **identity, not severity**. Pass / warning / fail states keep using `success`, `warning`, `danger`.
- `chartSeries` is ordered `accent → warning → success → camera`; multi-series charts consume it by index so series colours stay stable as charts are added.
- New categorical hues belong in `palette.category`, not in components.

Migration:

- `AIDiagnosisModal`'s six sample-failure accents now read `categoryColors.*`.
- `MetricsCharts` series 1 and 2 use `chartSeries[0]` and `chartSeries[1]`.
- Remaining UI hex values removed: graphite preset → `neutralBadge`, diagnostic accent → `accent`, landing dark panels → `studio-dark`, 3D loading backdrop → `studio-dark`, screw-mat fallback → `textMuted`.

Verification:

- **Zero** six-digit hex literals remain outside `palette.ts` and `renderer/`.
- `npm run build` → exit 0 (11.1 s, `tsc` clean); CSS 58.29 kB.
- `npm test` → pass.

### 8.5 Visual review (running app)

Reviewed at 1600×900 against Vite `:5173` and Django `:8000`: the 3D studio's Kinematic Stackup and Digital Twin tabs, the AI diagnosis modal's six quick-test cards, and the repair hub's magnetic fastener mat.

Rendered correctly:

- Chart strokes compute to `rgb(52, 120, 246)` (accent) and `rgb(217, 144, 37)` (warning); page background is `rgb(245, 245, 242)`.
- All six category tiles render with distinct icons and hues.
- Screw-mat slots resolve to accent, warning and success at 12.5% tints; the unbinned fallback is `textMuted` `rgb(154, 158, 155)`.
- No colour-related layout breakage; the only console error is a 404 for `favicon.ico`.

Contrast findings, not fixed here:

| Token | On white | On `#F5F5F2` | AA normal text (4.5) |
|---|---|---|---|
| `accent` | 4.07 | 3.72 | fails — 318 `text-studio-accent` usages |
| `success` | 3.65 | 3.34 | fails for small text |
| `warning` | 2.64 | 2.41 | fails even the 3:1 graphics threshold |
| `muted` | 4.52 | 4.13 | marginal on the page background |

A darker text variant is needed for small accent/status text; changing the palette values themselves would deviate from the brief. On the screw mat, the standoff marker now shares the accent blue with P2 fasteners — labels still distinguish it, but the old purple cue is gone.

Screenshots: `_logs/phase2-charts-digital-twin.png`, `_logs/phase2-diagnosis-crop.png`, `_logs/phase2-screw-mat-crop.png`.
