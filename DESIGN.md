# DESIGN.md — Warm Editorial (Frontier Anchor)

> **Provenance:** Curated and adapted from `claude/DESIGN.md` and `cal/DESIGN.md` in [`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md) (MIT, verified 2026-12-22), hardened for WCAG 2.2 AA contrast (48/48 pairs computed via `verify-contrast.py`).
> **Companion token stylesheet:** `/workspace/templates/design-system/warm-editorial/theme.css`

## 1. Visual Theme & Atmosphere
- **Character:** Tactile warm paper, crisp editorial ink, calm human warmth. Inspired by Claude's warm alabaster surfaces and terracotta accents paired with Cal.com's disciplined typographic clarity.
- **Best for:** Human-centered consumer apps, coaching and learning tools, education platforms, writing/reading workspaces, executive decks, and trust-sensitive family or health flows.
- **Emotional register:** Grounded, attentive, unhurried. Warm paper surfaces (`#faf9f5`) replace sterile pure-white wireframes so users feel invited into a calm, finished product on the very first second.

## 2. Color Palette & Semantic Roles (WCAG 2.2 AA Computed)
| Role | Token | Hex | Verified Contrast | Usage |
|---|---|---|---|---|
| Canvas | `--background` | `#faf9f5` | — | Warm paper root viewport background |
| Card surface | `--surface` / `--card` | `#ffffff` | — | Crisp elevated paper cards, modals, primary input areas |
| Inset / Secondary surface | `--surface-elevated` | `#f3efe6` | — | Warm sand containers, active tab tracks, secondary panels |
| Primary ink | `--foreground` | `#141413` | 17.50:1 on canvas · 18.43:1 on card | Headlines, body prose, primary controls |
| Secondary ink | `--muted-foreground` | `#5c5a54` | 6.55:1 on canvas · 6.90:1 on card | Supporting copy, descriptions, subtitles |
| Tertiary ink | `--subtle-foreground` | `#6b6861` | 5.28:1 on canvas · 5.56:1 on card | Captions, timestamps, helper hints |
| Primary CTA | `--primary` / `--primary-foreground` | `#141413` / `#faf9f5` | 17.50:1 | Single highest-priority action per screen |
| Brand accent | `--accent` / `--accent-foreground` | `#a64d32` / `#ffffff` | 5.63:1 | Accessible warm terracotta (hardened from Claude `#cc785c` for AA text) |
| Accent link text | `--accent-text` | `#9a442a` | 6.16:1 on canvas · 6.49:1 on card | Inline links, active step accents |
| Hairline divider | `--border` | `#e5dfd5` | Decorative | Soft warm 1px borders and section hairlines |
| Interactive border | `--input` | `#858077` | 3.72:1 on canvas · 3.92:1 on card | Form inputs, checkboxes, switches (WCAG 1.4.11) |
| Focus ring | `--ring` | `#a64d32` | 5.35:1 on canvas · 5.63:1 on card | Keyboard `:focus-visible` outlines (2px solid, 2px offset) |
| Success | `--success` / `--success-surface` / `--success-foreground` | `#166534` / `#e8f5ec` / `#14532d` | 6.77:1 · 8.11:1 | Completed rounds, verified evidence, saved states |
| Warning | `--warning` / `--warning-surface` / `--warning-foreground` | `#92400e` / `#fef3c7` / `#78350f` | 6.73:1 · 8.15:1 | Gentle cautions, low-confidence AI drafts |
| Destructive | `--destructive` / `--destructive-bg` / `--destructive-foreground` | `#b91c1c` / `#b91c1c` / `#ffffff` | 6.14:1 · 6.47:1 | Validation errors, destructive confirmations |

## 3. Typography Rules
- **Font families:** Optional editorial display serif (`Newsreader` or `Instrument Serif`) for H1/hero headlines paired with `Geist` (`Geist Sans`) or `Inter` for all UI controls, body copy, and navigation, plus `Geist Mono` for metrics and timers. Load via npm (`geist`) or verified `@font-face` and assert `document.fonts` non-empty (zero system-font fallback).
- **Scale & tracking:**
  - **Editorial Hero H1:** `clamp(2rem, 4.5vw, 3.25rem)`, weight `500–600`, line-height `1.1`, letter-spacing `-0.025em`.
  - **Page H1 / Section Head:** `1.5rem–1.75rem`, weight `600`, line-height `1.2`, letter-spacing `-0.02em`.
  - **Card Title / H2:** `1.0625rem–1.125rem`, weight `600`, line-height `1.3`, letter-spacing `-0.01em`.
  - **Body:** `0.9375rem–1rem` (15–16px), weight `400`, line-height `1.55`, max measure `62ch`.
  - **Caption / Meta:** `0.8125rem` (13px), weight `400–500`, line-height `1.4`.
- **Numeric hygiene:** Apply `.tabular-nums` on timers, progress indicators, and quantitative cards.

## 4. Layered Surface & Elevation Rules
- **Warm paper stratification (no sterile wireframe boxes):**
  1. `--background` (`#faf9f5`) — warm canvas floor.
  2. `--surface` (`#ffffff`) + `1px solid var(--border)` + `--shadow-sm` — primary reading/action cards that lift gently off the paper floor.
  3. `--surface-elevated` (`#f3efe6`) — inset trays, segmented controls, and quiet context strips that recede rather than shout.
- **Shadow restraint:** Keep shadows warm-tinted (`rgba(20, 20, 19, 0.05–0.07)`) and shallow. Rely on surface tone contrast and `1px` borders first.

## 5. Component Stylings & Required States
Build with `cosscom/ui` (`Base UI`) or `shadcn/ui` primitives styled by `theme.css`, `Lucide` icons (`1.75px` stroke, `16px`–`20px`), and `vercel/ai-elements` for AI surfaces.
- **Primary button:** `bg-primary text-primary-foreground rounded-lg font-medium h-11 px-5` (or `bg-accent text-accent-foreground` for a warm brand hero action). Must be visually unmistakable as the primary next step.
- **Secondary button:** `bg-surface border border-border text-foreground hover:bg-surface-elevated`.
- **Inputs & controls:** `bg-surface border border-input rounded-lg px-3.5 h-11`; focus shows `--ring` + `--shadow-glow`.
- **AI Review / Edit / Undo / Failure states (mandatory for any AI output):**
  - AI drafts carry an explicit draft indicator and source/observation grounding.
  - One-click `Approve`, `Edit`, and `Undo` actions sit directly on the draft surface; never silently commit AI output.
  - Failure states explain what happened in plain human language with a direct retry or manual entry path.

## 6. Spacing & Layout Grid
- **Rhythm:** `4px` base unit, `8px` grid (`8 / 12 / 16 / 24 / 32 / 48px`). Generous whitespace is a feature, not wasted space.
- **Header discipline:** **Maximum 1 clean header bar (`48–56px` height).** Zero triple-header chrome, zero stacked status banners pushing the primary task below the fold.
- **Mobile viewport contract (`390×600` + `34px` iOS safe area):** `padding-bottom: max(16px, env(safe-area-inset-bottom))`, `≥44×44px` touch targets, `0px` unintended overflow or dock overlap.
- **Desktop container:** Focused editorial measure `max-w-3xl` to `max-w-5xl` (`768–1024px`).

## 7. Motion Physics
- Powered by `Motion` (`motion/react`).
- **Gentle tactile transitions:** `180–240ms` ease-out (`[0.22, 1, 0.36, 1]`) for card reveals, accordion collapses, and state swaps; soft spring (`stiffness: 340, damping: 30`) for bottom sheets and progress transitions.
- **Accessibility:** Always wrap in `MotionConfig reducedMotion="user"`.

## 8. Explicit Do's
- Copy this file to project-root `DESIGN.md` and import `warm-editorial/theme.css` before writing feature CSS.
- Verify loaded webfonts via `document.fonts` and run `@axe-core/playwright` (`0` critical/serious violations) on every core state.
- Ensure a first-time user grasps the goal, flow, and primary CTA in ≤5 seconds on mobile and desktop.

## 9. Explicit Don'ts (Hard Bans)
- **NEVER** put `(Concept Prototype)`, `Demo`, or `v0.x` labels in `<title>` or visible product headers.
- **NEVER** render internal QA, rubric, or demo harnesses (`Demo controls`, `6-Gate Eval & Process`, eval badges) in visible product UI — any eval/demo harness MUST live behind `?eval=1` or a collapsed subtle dev drawer.
- **NEVER** ship sterile flat-gray wireframes, unverified low-contrast coral-on-white buttons, unstyled system fonts, or competing CTAs.
