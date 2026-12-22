# Frontier Starter (`vite-react-shadcn-starter`)

Default zero-cold-start web starter for all new prototypes and interactive demos.

## Stack
- **Runtime & Build:** Vite + React 19 + strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling & Design System:** Tailwind CSS v4 (`@tailwindcss/vite`) + `DESIGN.md` + local `@fontsource-variable/geist`
- **UI Primitives:** `shadcn/ui` (`Button`, `Card`, `Badge`) + `@base-ui/react` (`cosscom/ui` Base UI `Switch`) + `motion` + `lucide-react`
- **Quality & Verification:** `@biomejs/biome` + `vitest` (`@testing-library/react`, `jsdom`) + `@playwright/test` (Chromium + WebKit) + `@axe-core/playwright` (WCAG 2.2 AA)
- **AI Eval Harness:** `promptfoo` (`promptfooconfig.yaml` + deterministic `$0` local smoke provider)

## Quick Start (Clone / Copy)
```bash
cp -R /workspace/templates/vite-react-shadcn-starter /workspace/career/builds/<project-name>
cd /workspace/career/builds/<project-name>
pnpm install
pnpm verify
pnpm build
pnpm eval:smoke
```

## Commands
| Command | What It Runs |
|---|---|
| `pnpm dev` | Local Vite dev server |
| `pnpm build` | Production Vite bundle (`dist/`) |
| `pnpm verify` | `tsc --noEmit && biome check . && vitest run && playwright test` |
| `pnpm test:e2e:webkit` | WebKit-only Playwright + `axe-core` suite |
| `pnpm eval:smoke` | Local `$0` deterministic `promptfoo eval` smoke run |
