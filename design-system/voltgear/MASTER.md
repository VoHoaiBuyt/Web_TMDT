# VOLTGEAR VN — Design System MASTER

> Generated via `ui-ux-pro-max` skill workflow (`HUD / Dark-Tech Precision + Frosted Glassmorphic Bento`), adapted for full Vietnamese diacritic clarity and VND tabular precision.

## Design Dials
- **Variance:** `6/10` — Balanced / Modern asymmetric Bento layout
- **Motion:** `7/10` — Standard GPU-composited choreography with `prefers-reduced-motion` support
- **Density:** `5/10` — Standard breathable spacing (`4px` → `64px`)

## Style Direction
- **Primary Style:** HUD / Dark-Tech Precision fused with Frosted Glassmorphic Bento cards
- **Mode Support:** OLED Obsidian Dark (default) & Crisp Porcelain Light
- **Anti-Patterns Avoided:**
  - No AI purple/pink gradients
  - No Unicode emoji or broken Windows `` glyphs as UI icons (use Lucide & inline SVG logos)
  - No layout-thrashing animations (`width`/`height`/`top`/`left` avoided)
  - No unlabelled icon-only controls or missing focus rings

## Semantic Color Tokens

| Token | Light Mode (Porcelain) | Dark Mode (OLED Obsidian) | Usage |
| :--- | :--- | :--- | :--- |
| `--vg-bg` | `#f4f6fa` | `#06080d` | App canvas background |
| `--vg-surface` | `#ffffff` | `#0d111a` | Primary cards, modals, tables |
| `--vg-surface-elevated` | `#f8fafc` | `#131926` | Elevated panels & controls |
| `--vg-surface-muted` | `#eef2f6` | `#171f2e` | Subtle chips, pill tracks, wells |
| `--vg-border` | `rgba(15, 23, 42, 0.09)` | `rgba(148, 163, 184, 0.14)` | Hairline borders |
| `--vg-border-strong` | `rgba(15, 23, 42, 0.16)` | `rgba(148, 163, 184, 0.24)` | Active/interactive borders |
| `--vg-text` | `#0b1120` | `#f8fafc` | Primary foreground text (WCAG AAA) |
| `--vg-text-muted` | `#475569` | `#94a3b8` | Secondary copy (WCAG AA 4.5:1+) |
| `--vg-accent` | `#0284c7` | `#22d3ee` | Electric Cyan primary accent |
| `--vg-accent-glow` | `rgba(2, 132, 199, 0.18)` | `rgba(34, 211, 238, 0.22)` | Subtle ambient hover glow |

## Typography Stack (Vietnamese-Ready)
- **Display / Headings:** `Space Grotesk` + `Be Vietnam Pro` fallback (`500–700`, tight tracking, `text-wrap: balance`)
- **UI / Body:** `Be Vietnam Pro` (`400–700`, native Vietnamese diacritics & sharp legibility)
- **Specs / Prices / Telemetry:** `JetBrains Mono` (`400–700`, `font-variant-numeric: tabular-nums`)

## Motion System
- **Shared Easing:**
  - `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)` (entrances, reveals, tabs)
  - `--ease-in-expo: cubic-bezier(0.7, 0, 0.84, 0)` (exits)
  - `--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1)` (badges, sliding pills, tactile pops)
- **Shared Durations:** `--dur-fast: 160ms`, `--dur-base: 260ms`, `--dur-slow: 420ms`
- **Choreography:**
  - Staggered card entrances (`vg-fade-up`, `40ms` step capped at 8 items)
  - Pointer-tracked `SpotlightCard` radial cyan sheen on desktop hover
  - `SlidingPillNav` spring indicator (`transform: translateX`)
  - Animated SVG Power & Data Flow Chain (`vg-energy-flow` / `vg-energy-throttled`)
  - Biometric radar ring & scan laser (`vg-radar-ring`, `vg-scan-line`) + SVG checkmark draw (`vg-check-draw`)
  - Global `@media (prefers-reduced-motion: reduce)` override + JS motion-preference checks

## Accessibility Checklist
- [x] Contrast ≥ 4.5:1 on light & dark themes
- [x] Visible `:focus-visible` ring on all controls
- [x] `useDialogA11y` focus trap, Escape close, body scroll lock, and opener focus return for all modals & drawers
- [x] Skip-to-content link & semantic landmark structure
- [x] `role="tablist"` / `role="tab"` / `aria-selected` on sliding navs
- [x] `role="status"` + `aria-live="polite"` on toast notifications
- [x] `cursor-pointer` on all clickable elements
- [x] Full `prefers-reduced-motion: reduce` compliance
- [x] Responsive across `375px`, `768px`, `1024px`, `1440px`
