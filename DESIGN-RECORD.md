# Design Record — Darian Spicer Personal Hub (Phase 2 Step 1, PM-35)

Date: Tue Dec 22, 2026 · Builder: Forge · Builder · Inputs: BRIEF.md (Atlas), UX-SPEC.md (Iris) · Local only, no repo/push/deploy.

## 5-Whys (from BRIEF §1, PASS)
1. Why this: Phase 2 approved by Darian Dec 22, 2026 (Verified, BRIEF §1).
2. Why now: hub root 404 on Dec 22, 2026 (Verified, BRIEF §1).
3. Why this way: starter + warm-editorial reuse beats résumé PDF or dark console (Inferred).
4. Why believe: all proof traced P1–P12; conversion lift is a Gap.
5. Why stop: Thu Dec 24 kill gate, <=2 build passes, 9/9 evaluator gates.

## Architecture
- Stack: copy of /workspace/templates/vite-react-shadcn-starter (Vite + React 19 + TS strict + Tailwind v4 + Base UI Collapsible + Motion + lucide). base "/".
- src/index.css = '@import "tailwindcss";' + warm-editorial/theme.css verbatim (parity script compares :root/@theme tokens only).
- Fonts: @fontsource-variable/{newsreader,geist,geist-mono} + src/styles/font-aliases.css registering "Newsreader", "Geist", "Geist Mono".
- Single App.tsx, 5 sections, exact UX-SPEC §5 copy. Page uses no localStorage; dirty-state test seeds corrupt storage to prove no crash.
- Rejected: plain <details> (spec names Base UI Collapsible); Motion height animation on panel (Base UI height var + CSS transition keeps reduced-motion simple and avoids layout jank).

## Data flow & secrets
Static page. No storage, no network calls besides the 2 verified links, no secrets, no PII.

## Target device & dirty state
WebKit iPhone 390x844 (+ viewport-fit=cover safe area), 360x640, 320x568, desktop 1280x800. Corrupt/stale localStorage + offline context tested. Physical iPhone Safari check: Gap for Darian.

## Media
No imagery/portrait/video by brief. Fonts self-hosted woff2.

## Failure modes
| Flow | Failure mode | Likelihood | Impact | Detection | Expected |
|---|---|---|---|---|---|
| Fonts | alias mismatch -> fallback | M | craft fail | fonts.check e2e | aliases load exact family names |
| Disclosure | keyboard can't toggle | L | a11y fail | e2e Enter/Space | aria-expanded toggles |
| Small screens | header nav overflow | M | layout fail | overflow e2e at 4 sizes | compact "AI" label < sm |
| Storage | corrupt localStorage | L | crash | dirty-state e2e | page renders |
| Copy lint | starter lint bans employer name + flags sourced outcome % | H | eval fail | eval:smoke | hub-local lint allows sourced company name; sourced % must carry "baseline"/"company-reported" label |

## Test plan
vitest (5 sections, links, disclosure, hygiene), Playwright 4 projects (sections, header <=56px & <=20%, fonts >=3, taps >=44, disclosure, overflow 4 sizes, dirty/offline, axe default+expanded, screenshots), eval:smoke copy lint, parity, copy-craft, banned rg.

## Budget
$0 runtime; static build. Call: Build static warm-editorial hub from starter. Rejected: vanilla HTML, because starter gate. Stops if: parity or verify cannot pass after 2 fix rounds.
