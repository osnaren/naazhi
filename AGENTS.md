# Naazhi — Repository & Design Guardrails (`AGENTS.md`)

Naazhi (`நாழி`) is a bilingual (Tamil & English) daily calendar with Tamil astronomy, numerology and
cultural learning around it, built as a pnpm + Turborepo monorepo with Next.js App Router, Tailwind CSS v4,
React Three Fiber, GSAP + Lenis, and procedural Web Audio.

## Architectural Principles

1. **Calculation is pure.** Engines in `packages/core`, `packages/numerology`, and future astronomy
   packages must have zero React and zero browser DOM dependencies, and must be unit tested with Vitest.
2. **Content is data.** Learning copy lives in `packages/content/content/` (YAML/Markdown) validated
   by `pnpm content:check`; UI strings live in `packages/i18n/messages/{en,ta}.json` with strict
   parity between locales.
3. **One tool registry.** `apps/web/src/registry/tools.ts` is the single source of truth for live
   and planned instruments.
4. **Server components first.** Pages stay Server Components; interactivity lives in focused client
   islands under `apps/web/src/features/` or `apps/web/src/components/`.

## Visual & Cultural Guardrails (ADR 0005 and 0006)

Read [the design system](docs/design/design-system.md) before changing a screen. In short:

- **One house, four grounds (ADR 0006):** `wall` (plaster, things that hang), `floor` (red oxide, things you
  work out), `leaf` (palm leaf, things you read), `night` (sky). A page picks its ground by what the reader is
  doing. Colours come only from `@naazhi/design`.
- **The day is coloured paper with light coming through it (ADR 0005):** one pigment per weekday. Good time is
  a lit slot, Rahu Kalam is solid ink. Both main timings are readable on the sheet without scrolling at
  320×640 and up, in both languages, and never only in the river. Use ordinary numbers, with Tamil numerals
  only as a small companion.
- **Days are data:** a festival or special day is a content file, never a condition in a component.
- **No generic UI:** use `Button`, `Segmented`, `Switch`, `DateKolam`, `SouthIndianChart` and `AdhishthanaRule`
  from `@naazhi/ui`. No pills, glass, hairline cards, small capitals above headings or rows of equal tiles.
- **Kolam is drawn by code** from `@naazhi/kolam`, never painted and never a filler behind text.
- **Movement:** use a verb from `VERBS`: tear, draw, settle, press, breathe, drift, pass.
- **Tamil opens first.** Never apply `letter-spacing` to Tamil text and never let a word break in two or be
  cut. `e2e/fit.spec.ts` reads every page at 320, 360, 390 and 1440 pixels; do not hide overflow to pass it.
- **Cultural respect:** never place deity imagery on buttons, loaders or throwaway decorative surfaces, and
  never set text over a sacred figure. Express grahas through astronomy, light and colour. Frame traditional
  interpretations respectfully as what Tamil tradition holds.
- **3D & motion quality:** one shared WebGL `<Canvas>` (`StageCanvas`), and never at the same time as the
  river. Never read DOM layout inside `useFrame`. Always provide stills, reduced-motion fallbacks, keyboard
  controls and upright-phone layouts.
- **Audio:** 100% procedural Web Audio in `@naazhi/audio` (no audio files), always off until opted in.
- **Pictures:** paintings are made from the prompts in `docs/prompts` and processed by
  `pnpm --filter @naazhi/web art`. Never edit `public/art` by hand.

## Validation Commands

- `pnpm typecheck` — TypeScript strict check across all packages and `apps/web`
- `pnpm lint` — ESLint across workspace
- `pnpm test` — Vitest unit suites across packages
- `pnpm build` — Full content generation + Next.js production build
- `pnpm test:e2e` — Playwright against the production build, including the check that every word fits
