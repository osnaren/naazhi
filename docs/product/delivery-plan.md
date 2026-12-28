# Delivery plan · From a reliable date to a living calendar

**Status:** Proposed engineering sequence · **Updated:** 2026-12-28 · **Baseline:** [7946019](https://github.com/osnaren/naazhi/tree/794601944eb0c4d14e1b0af11f6545ae346ee995)

Use this for upcoming work on `develop`. The [roadmap](roadmap.md) mirrors the public site. Update that page and its content files together when release scope is confirmed. This plan introduces no release dates or public promises.

## Foundation implementation

CAL-01, CAL-02, CAL-03, WEB-01 and WEB-02 are implemented on the foundation branch. The [handover](../guides/foundation-handover.md) records verification and limits. Nalla Neram remains withheld pending source review. [Decision 0003](../decisions/0003-calendar-foundation.md) records the UX-01 direction. The sequence below retains the original acceptance criteria.

The [solar-2 review](../research/solar-review.md) verifies daytime mappings and corrects sidereal and horizon calculations. Q06 still needs a reviewed household source. UX-01 baseline testing found first-screen and narrow week failures. No new homepage or lesson has shipped.

The [solar-3 review](../research/daily-publisher-review.md) records the selected Gowri convention and a conflicting Monday afternoon household window.

**CAL-03 update · solar-4.** [Native methods and verification](../research/native-vakya.md) record two distinct India weekday tables, the Chennai Vakya solar comparison for three editions and removal of the external card. Q06 uses the named AstroTamil convention. Other regional tables and Vakya lunar calculations remain withheld. Homepage redesign stays with UX-01.

## Original first coding change

**CAL-01 — Keep the Tamil year stable across January.** Scope the first change to the core and its tests. It needs no design approval, hosting changes or new services.

1. In [the ephemeris tests](../../packages/core/src/__tests__/ephemeris.test.ts), use fixed Chennai dates at 06:00 UTC and assert the Tamil month, day and year across 31 December 2026, 1 and 15 January 2027, and 13 and 14 April 2027. Capture the failing early January case before editing the implementation.
2. In [ephemeris.ts](../../packages/core/src/ephemeris.ts), resolve the annual cycle from the last applicable Chithirai boundary under the same rule as the month calculation. Do not hard-code 2027 or patch only the displayed text. Test a second year and a complete interval without extra year changes. A 2028 reference pair is included in the evidence notes.
3. Run `pnpm --filter @naazhi/core test`. Check the Dec–Jan and Apr weeks in both languages. Record sources and any unresolved boundary differences in the change description. See [evidence](../research/calendar-evidence-2026-12.md) and [Q01](../guides/calendar-verification.md#q01--year-and-date).
4. Leave the homepage, Nalla Neram policy, unrelated tools and renderer alone in this change. A correct annual cycle is independently reviewable.

## Work that can begin in parallel

- **Founder and reviewer.** Obtain the edition and scope of one calendar a household actually uses. Select a weekday example and a date where two sources differ. Ask whether each row is fixed, calculated from sunrise or part of Gowri. Use the [review checklist](../research/calendar-evidence-2026-12.md#small-review-request). The product can be prototyped with labelled samples while that answer is pending.
- **Design.** Sketch the [two phone compositions](../design/daily-and-immersive.md) in both languages using the longest labels and two real-looking, explicitly illustrative windows. Test where a reader looks first.
- **Engineering.** Keep a list of reviewed places and rule revisions. No account, database, video platform or new domain is needed to start.

## Proposed change sets

| Order    | Deliverable                                                                        | Depends on                  | Done when                                                                       |
| -------- | ---------------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------- |
| CAL-01   | Tamil year regression and fix                                                      | Existing core               | Q01 passes with one annual transition                                           |
| CAL-02   | Civil date, city zone, weekday, rolling and pinned days, seven-day iteration       | CAL-01                      | Q02–Q04 pass across midnight and both clock changes                             |
| CAL-03   | Named rule outputs and shared readings for wheel, sheet, week, lesson and export   | CAL-02 and reviewed example | Q05–Q06 pass. Unsupported methods are labelled and withheld                     |
| WEB-01   | Preserve city, day and view across locale, history, reload, share and PNG          | CAL-02, CAL-03              | Q07–Q08 pass on a recipient device in another zone                              |
| WEB-02   | Remove automatic private name parameters and update the existing smoke expectation | Independent                 | Q09 passes for ordinary use and intentional sharing                             |
| UX-01    | Compact daily home and Today, phone week, full journey entry, Tamil copy           | CAL-03, WEB-01              | Q10–Q11 pass. Compare both phone compositions with readers                      |
| LAB-01   | Interactive eight-part day, explanation, reset and return                          | CAL-03, UX-01               | Q12–Q13 pass with normal and reduced motion                                     |
| PILOT-01 | Bilingual trial, corrections, release review and public roadmap alignment          | All preceding P0 work       | Q14 and [pilot measures](prd.md#how-we-decide-whether-this-is-working) recorded |

Planning IDs refer to this document. They are not GitHub issues. Each change should have focused tests and a small reviewable diff. Use the existing [handover](../guides/handover.md) for local setup.

## Release and recovery

Keep the current experience reachable during staging. Validate source revisions before enabling a new place or method. If a calendar discrepancy appears, suspend the affected field or coverage, keep other verified values available and invalidate matching exports or caches under our control. Correct the shared reading and add the reproduction to the suite. Revert a broken visual entry independently of the core.

Before promoting a build, run the [verification guide](../guides/calendar-verification.md), check both languages and replace stale planned versus live entries in the tool registry and paired roadmap content. Log unresolved limits publicly. A pilot does not authorise a production deployment.

## After the pilot

1. If retrieval and return use are strong, test a month grid, saved offline readings and one printable month. Compare the print cost with actual interest.
2. If learners understand the first exhibit, prototype the Moon. If an elder and a source are available, document one folklore variant with permission. Add one ritual linked to a documented observance and temple.
3. If common unanswered requests require native capabilities, prototype a single Android widget and test it on regular readers' devices. Otherwise keep improving the web.
4. Expand contribution tools, private family services or marriage research only after writing separate privacy, editorial and operating plans. No broad catalogue or recurring service cost is required for the first pilot.

<!-- cspell:words Chennai -->
