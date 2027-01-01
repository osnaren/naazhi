# 0007. Five pillars, 8-family kolam engine, expanded motion and local AI

**Status:** Decided · **Date:** 2027-01-01 · Builds on [0005](0005-light-through-paper.md) and [0006](0006-four-grounds.md)

## Context

After moving every page into the four-ground Tamil house, a full review uncovered four structural bottlenecks:

1. **Overlapping navigation & crowded hubs:** `/` and `/today` blurred together, `/tools` embedded whole calculators alongside a long "planned" list, `/learn` mixed twelve lessons with six cosmic atlas cards, and desktop rendered a narrow phone column floating over a split river with a mobile bottom bar across every wide monitor.
2. **Large Tamil concepts deserve their own rooms:** Vimshottari Dasa & Bhukti (the 120-year life cycle) is deep enough that both families and practicing Tamil astrologers rely on it daily; burying it at the bottom of `/tools` hid its real value.
3. **Visual medium clash & single-kolam monotony:** Programmer-drawn flat vector clipart (`DayArc`, `objects.tsx`, Wall shelf, flat Moon SVG) clashed with the near-photographic 3D planets and painterly WebGL Kaveri river, while a single square-grid sikku kolam repeated across the hero, river, tools header, and footer.
4. **Scale to millions on `naazhi.now` across Web, iOS, Android and future Local AI:** Official launch domain `naazhi.now`, Expo mobile readiness, and privacy-first on-device AI needed explicit architectural boundaries before expanding further.

## Decision

1. **Official domain:** `https://naazhi.now` (with mobile bundle ID `now.naazhi.app` and universal link manifests).
2. **Five clear pillars (`Today · Calendar · Tools · Sky · Learn`):**
   - **Today** (`/` daily sheet, wall & river + `/today` full almanac & 7-day planner)
   - **Calendar** (`/calendar` month grid, observances, festivals & Tamil months)
   - **Tools** (`/tools` clean directory → dedicated workspaces: `/dasa` 120-year Vimshottari workbench, `/numerology`, `/lagnam`, `/kolam`, plus future `/jathagam`, `/porutham`, `/muhurtham`, `/naming`)
   - **Sky** (`/sky` live 3D sidereal sky orrery + `/journey`, `/grahas`, `/rasis`, `/nakshatras`, `/numbers`)
   - **Learn** (`/learn` palm-leaf chuvadi academy, interactive labs, `/glossary`, `/sources`, `/privacy`, `/roadmap`)
3. **Desktop Wall & Verandah Spread + Unified Chrome:** Desktop (`>= 900px`) uses one persistent top navigation bar across all pages (including `/`) and hides the mobile bottom tab bar. The desktop daily home presents the tear-off paper pad cleanly on the lime-plaster wall beside an interactive framed Kaveri verandah window (scrubbed live when hovering timings) and a two-column panchangam ledger.
4. **Replace flat clipart with tactile craft & live instruments:** Replace the wireframe `DayArc` semicircle with a die-cut 8-yaamam **Solar Ribbon** (expanding into the interactive _Stretch the Daylight_ lab), replace the flat Moon SVG with a photographic phase-lit lunar aperture, and replace clipart tool icons with live miniature instruments paired with painterly cutout prompts in `docs/prompts`.
5. **Eight-family `@naazhi/kolam` v2 engine with zero-repetition context rules:** Support `ner-pulli-sikku`, `oodu-pulli-sikku`, `koor-munai-kambi`, `padi-kolam` (+ red `kaavi` borders), `chuzhi-kolam`, `thamarai-hridaya`, `oram-frieze` (6 tileable horizontal threshold borders with clean finials), and `thiruvizha-vasal` festival motifs. The doorstep footer uses a dedicated top `oram-frieze` clear of navigation links.
6. **Expanded 12-motion expressive language:** Keep the 7 original verbs (`tear`, `draw`, `settle`, `press`, `breathe`, `drift`, `pass`) and add `peel`, `scrub`, `unfold`, `orbit`, and `sprinkle` for tactile 2D, 2.5D, and 3D interaction while preserving strict `prefers-reduced-motion` fallbacks.
7. **Privacy-first `@naazhi/ai` architecture:** Deterministic `@naazhi/core` math always produces the ground-truth **Fact Graph**; AI layers (Tier 0 deterministic templates, Tier 1 on-device WebGPU / Chrome Prompt API / Apple CoreML / Android ExecuTorch, Tier 2 optional anonymized cloud) only translate, parse natural-language Tamil/Tanglish/English queries, and explain sourced tradition — never inventing astronomy or leaking birth records.

## Consequences

- **Easier:** Every instrument scales cleanly to practitioner depth without crowding hubs; web and mobile share 100% of calculation, kolam, design, content, and AI Fact-Graph packages.
- **Harder:** More routes require strict zero-404 preservation (`/tools#dasa` → `/dasa`, `/tools#lagnam` → `/lagnam`) and coverage in `e2e/fit.ts` and `sitemap.ts`.
