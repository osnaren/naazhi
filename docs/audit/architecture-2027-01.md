# Architecture, 2027-01

<!-- cspell:words Dasa Porutham THITHIS Pournami Jathagam thithis -->

**Status:** Review (point in time) · **Build:** `develop` at 80d924f · **Updated:** 2027-01

Checked by reading every package, mapping imports, and running the full gate. **The structure is sound and should be
kept.** The weak spots are at the edges: types that let a code name through as a name, rules copied into screens, and
docs that describe an older shape.

## What is good

- **Dependencies point one way.** `core` imports no other Naazhi package, and no cycle exists. The same engine runs in
  the browser, in Node and in the phone bundle.
- **Calculation is pure.** `core`, `numerology`, `kolam` and `design` have no React and no browser calls.
- **No escape hatches.** There is no `any`, no `@ts-ignore` and no `TODO` in the apps or packages.
- **Content is checked data.** Every build validates the YAML and Markdown, and Tamil and English must match.
- **Pages are static.** All public pages are built ahead of time, so a launch spike does not run code on a server.
- **One registry** drives the tools page, the navigation and the sitemap.

## Findings

| #   | Severity | Finding                                                                                                                                                                                                                                                                                                                      | Fix                                                                                                    |
| --- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| E1  | High     | **A field called `name` holds an id.** `nakshatram.name` in `packages/core/src/ephemeris.ts` is `{ en: 'rohini', ta: 'rohini' }`. The type says it is a translated name, so both callers printed it. Proven on the star dates page and in Ask Naazhi                                                                         | Remove `name` from that type, or move the 27 names into `core`. Either way a wrong use stops compiling |
| E2  | Medium   | **Screens carry their own copy of rules.** The 30 thithis are typed again in `star-dates-finder.tsx`, and a table of friendly planets in `dasa-workbench.tsx` repeats the one in `classical-porutham.ts`. A correction in `core` would not reach them                                                                        | Export both from `core` and import them                                                                |
| E3  | Medium   | **Long scans run on the main thread.** Star dates reads 60 days and Muhurtham 45 days on every change. A day costs 1 to 2.3 ms on a desktop, so a slow phone could freeze for around half a second. The desktop cost is measured, the phone cost is an estimate                                                              | Move the scan into a worker, or compute after the input settles and show progress                      |
| E4  | Medium   | **The result of a failed action is thrown away.** About 20 `catch` blocks in `apps/web` swallow the error. Most guard storage and are right. The one in Jathagam hid blocker B1, and the one in Ask Naazhi shows an empty answer                                                                                             | Give every user action a visible failure, and report the error (see [release R3](release-2027-01.md))  |
| E5  | Medium   | **The rule version did not move with the rules.** `solar-6` names the calendar rules in links and exports. Changing when Pournami falls should make it `solar-7`, but a browser test has the old text written into it                                                                                                        | Bump the version with the fix for [C2](calculations-2027-01.md), and read it from `core` in the test   |
| E6  | Low      | **Three very large files.** `panchangam.ts` (1,267 lines) and `ephemeris.ts` (1,141) mix data with calculation. `paper-home.tsx` (996) holds layout, gestures, sound and state                                                                                                                                               | Split the data tables out first. It is mechanical and safe                                             |
| E7  | Low      | **Docs have drifted.** The [overview](../architecture/overview.md) leaves out `ai`, `design` and `kolam` and speaks of packages that were never made. The [handover guide](../guides/handover.md) names a branch that is gone, a GitHub test file that had been removed, and previews that need a sign-in, which they do not | Correct them in the next docs change                                                                   |
| E8  | Low      | **The registry promises more than the tools do.** `tools.ts` says every limb and lagnam reason is shown. The Muhurtham screen does not show them                                                                                                                                                                             | Match the words to the screen                                                                          |

## Room to grow

The design can take many more readers without change, because the work happens on their device and the pages are files.
Three things will need attention as Naazhi grows, in this order: the size of the first visit
([web W6](web-2027-01.md)), the hosting plan ([release R1](release-2027-01.md)), and festivals beyond 2027
([calculations C4](calculations-2027-01.md)). No database, account system or server is needed for the current plan.
Adding one would weaken the privacy promise, which is one of Naazhi's best features.
