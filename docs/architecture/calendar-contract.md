# Calendar contract · One reading per date, place and method

**Status:** Foundation implemented in part · [Decision and limits](../decisions/0003-calendar-foundation.md) · **Updated:** 2026-12-28 · **Related:** [Architecture today](overview.md) and [FRD](../product/frd.md)

## The boundary to introduce

Keep the astronomy and interval functions pure in `packages/core`. A web adapter resolves a validated selection and an injected current instant. Every view reads the same immutable result. Date arithmetic and rule lookup should be independent of UI labels, the browser's local zone and the rendering medium.

| Value         | Fields and meaning                                                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Place         | Stable ID, localised name, coordinates, IANA time zone, supported rules and coverage                                                               |
| Selection     | Place ID, rolling today or pinned local ISO calendar date, view and method ID. Locale changes formatting only                                      |
| Rule set      | Versioned IDs for astronomical basis, sunrise definition, day boundary, weekday map, table or other convention, display precision                  |
| Day reading   | Resolved civil date and weekday, place, Tamil date and cycle, sunrise and sunset instants, named fields, source revisions, notes and availability  |
| Interval      | Stable ID, method ID, start inclusive and end exclusive in UTC, local day offset, source ID and status                                             |
| Source record | Edition or URL, page or field, scope, derivation, reviewer role, review date, status, known disagreements and usage permission                     |
| Live overlay  | Current instant, whether this is today's civil date in the chosen place, active interval and next boundary. Never becomes part of a cached reading |
| Simulation    | A private copy of lesson inputs plus changed controls. Cannot write into the daily reading, public URL or export                                   |

## Resolution rules

1. Validate incoming public parameters against the location and method registries. The shared city wins over a saved choice. Unsupported IDs show a useful recovery option. An absent date tracks today. An explicit date stays pinned across midnight and changes of language. Changing city on a pinned date keeps the civil date, while rolling Today resolves anew.
2. Resolve the local Gregorian calendar date and weekday in the selected IANA zone. Add dates in calendar units. For each day choose the sunrise and sunset belonging to that local date. Account for UTC dates either side of it. Use the next actual sunrise for night segments where required. Allow an explicit unavailable result for impossible, missing or unsupported solar events.
3. Keep the ordinary sheet's midnight date distinct from a sunrise-based traditional clock. Before sunrise a clock may refer to the previous sunrise. Label that basis. Civil dates, weekday rows, share titles and filenames still use the selected day. Define the boundary used by each observance separately.
4. Determine the Tamil month, day and 60-year cycle using the same documented ingress and day-assignment rule. The year changes once at the assigned Chithirai start. A Gregorian year boundary alone changes no cycle. Validate near local sunset and year edges.
5. Compute segment boundaries from full-precision instants. For adjacent intervals use one shared boundary. Compare instants before formatting. Format consistently to the declared display minute across text, SVG and export. Preserve an explicit next-day indicator across midnight. Include a zone or offset where a repeated local time would be ambiguous.
6. Resolve a documented fixed table as local wall-clock values in its stated region. Record its source separately from the astronomical model and the Gowri schedule. If a local wall time is missing or ambiguous, apply a documented disambiguation or mark unavailable. A model must never silently substitute a different tradition.
7. Recompute the live overlay on foreground, date or place change and at boundaries. Avoid recomputing seven ephemerides every clock tick. Suppress live text until the actual city date has resolved. A static shell may show a dated example only when explicitly identified.

## Public state and privacy

Example proposed link for a pinned date in Tamil, with the supported method ID to be confirmed from the registry.

`/ta/today?city=chennai&date=2026-12-27&view=day&method=thirukanitham`

Use a single parse and serialise pair for the router, language picker, share action and clipboard. Share a canonical selection with a rule revision when available. Disclose a recalculation if a historical revision can no longer be reproduced. The recipient may switch city only by choice. In the week view retain its starting date for Back.

Keep public URLs restricted to public values. Do not forward arbitrary query strings, precise user coordinates, names, birth data, family profiles or simulation inputs. Name-calculator sharing requires a separate deliberate disclosure. Do not add personal information to analytics, logs, generated images in public storage or cache keys.

A reusable cache key includes the place dataset revision, city ID, local date, rule and source versions, and engine version. Add locale only for formatted output. Retire a wrong revision and explain the correction on the affected field. Keep static content and the actual daily answer independently refreshable.

## Existing integration points

- [Solar calculations](../../packages/core/src/naazhigai.ts), [weekday windows](../../packages/core/src/panchangam.ts) and [daily and weekly ephemeris](../../packages/core/src/ephemeris.ts) own the calculation changes. Extract a pure daylight divider for the lesson and daily rule.
- [Today dashboard](../../apps/web/src/features/today/today-dashboard.tsx) resolves route state. [Wheel](../../apps/web/src/features/today/time-wheel-24h.tsx), [sheet](../../apps/web/src/features/today/tamil-daily-sheet.tsx) and [image export](../../apps/web/src/lib/export/daily-sheet-image.ts) consume the same field IDs. Use one shared summary on Home and Today.
- [Tool registry](../../apps/web/src/registry/tools.ts) controls catalogue status. Reconcile Today and the separate planned Panchangam label before public release. Keep working links.
- Place learning prose in the existing bilingual content pipeline, with UI controls in `packages/i18n/messages`. Validate both locales. Review the existing [English](../../packages/content/content/lessons/five-limbs-of-panchangam/en.md) and [Tamil](../../packages/content/content/lessons/five-limbs-of-panchangam/ta.md) explanations in the same change as the rule labels.
- Keep server-renderable content outside interactive islands. The [existing journey](../../apps/web/src/features/home/celestial-scroll-journey.tsx) and the global stage should incur no blocking dependency for daily text. Measure scripts and requests before choosing a loading strategy.

## Decisions still needed

A practitioner and the maintainer must agree which fixed table, if any, is publishable for each region. Record the chosen sunrise convention, rounding rule, scope, source rights and tolerances per field. Do not assume all fields share an acceptable timing error. See [calendar evidence](../research/calendar-evidence-2026-12.md).

<!-- cspell:words Panchangam Chennai -->
