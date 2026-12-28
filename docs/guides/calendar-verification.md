# Calendar verification and pilot guide

**Status:** Proposed acceptance suite · **Updated:** 2026-12-28

These are tests to implement and run during delivery. The [review evidence](../research/calendar-evidence-2026-12.md) describes what was actually observed. Do not mark a proposed case as passed merely because it appears here.

## Reproduction protocol

Freeze the clock and specify the city, coordinates, IANA zone, local day, locale, source revision, calculation settings, expected result and its independent basis. Record observed values, difference, reviewer and disposition. For each defect keep a failing case first. An invariant can prove consistency without proving astronomical accuracy.

Start with [core tests](../../packages/core/src/__tests__/ephemeris.test.ts), [weekday tests](../../packages/core/src/__tests__/panchangam.test.ts) and [solar tests](../../packages/core/src/__tests__/naazhigai.test.ts). Exercise visible outcomes with [Playwright](../../apps/web/e2e/smoke.spec.ts). Run the same fixture under different host time zones.

### Daily publisher checks

1. Compare the visible date, month and year inside each sheet to the requested date. Reject stale results even when the URL changed. In the [December review](../research/daily-publisher-review.md), yesterday, next day and the explicit date form returned the same heading. The printed day viewer worked. AstroTamil disabled the next button at 31 December despite displaying a longer range.
2. Record the publisher, printed edition, location, zone and rule independently. Compare a full weekday cycle, a second example of the same weekday when available, and a month boundary. Keep government holidays separate from computed dates.
3. Separate household Nalla Neram, printed Gowri windows and computed eight-part Gowri. Compare both endpoints, the midnight date and the sequence of labels. Verify the arithmetic against an independent reference before attributing differences to rounding.
4. Preserve a conflicting example in the review log. Never infer a universal table from one matching interval. On a method change, run the [publisher regressions](../../packages/core/src/__tests__/daily-publisher.test.ts) and verify the old-link warning.

## Q01 · Year and date

**FR-02, FR-03.** Chennai at 06:00 UTC. Assert 31 December 2026 and 1 January 2027 stay in பராபவ, with மார்கழி 16 and 17. January 15 is தை 1 in the same year. April 13 is பங்குனி 30. April 14 is சித்திரை 1, பிலவங்க. Check the whole span for a single expected transition and repeat across the April 2028 boundary using the second reference pair. Use the [date references](../research/calendar-evidence-2026-12.md#reference-dates) before freezing expectations.

## Q02 · Before sunrise

**FR-01, FR-02.** At `2026-12-26T23:40:00Z`, Chennai is Sunday 27 December at 05:10. The civil sheet and filename show the 27th. A sunrise-based clock may still count from Saturday's sunrise and must say so. Check again at sunrise and just after local midnight.

## Q03 · Same city, same civil day

**FR-01, FR-02.** New York at `2026-12-27T16:00:00Z` and `2026-12-28T02:30:00Z` is Sunday 27 December at 11:00 and 21:30 local. With identical method and coordinates, compare date, weekday, sunrise, Tamil day and all static windows. Only time-dependent fields may change.

## Q04 · Seven local dates

**FR-02, FR-06.** Set New York to `2027-11-07T04:30:00Z`, just after local midnight. Expect 7–13 November once each. Also span the 14 March 2027 spring transition from a late evening start. Assert consecutive dates, correct weekdays and agreement with opening each sheet. See [New York clock changes](https://www.timeanddate.com/time/change/usa/new-york?year=2027).

## Q05 · Interval arithmetic

**FR-03, FR-08.** Use synthetic 06:00–18:00 daylight. For Sunday through Saturday the current one-based Rahu indices are `8, 2, 7, 5, 6, 4, 3`. Confirm the mapping with the reviewed source. Assert eight adjoining segments, no gaps or overlaps and exact total duration. Sunday gives 16:30–18:00. Check one instant before, at and after each edge. The end belongs to the next period. Also use uneven seconds, invalid order and unavailable solar events.

## Q06 · One answer across surfaces

With solar-4 use the [separate AstroTamil weekday tables](../research/native-vakya.md). Check the four dial IDs under ist-weekday-1/2026-12-27, the two differently labelled rows, the PNG footer and the lesson. Switch to Thursday and expect one Gowri entry. Switch to New York and expect no Indian household intervals. For the Chennai Vakya solar view verify Thai 1 on January 15, 2026, no lunar values and no remote calendar requests. An old namma-1 link must show a revision warning.

**FR-03, FR-04.** Recreate Chennai on 27 December 2026. Open each Nalla Neram window on Home, Today, dial, sheet and week, then copy text and inspect the exported image. All surfaces must match for a named method. Require both interval IDs, a visible source and matching lesson text. Withhold an unreviewed method. Test separate labels if a second documented convention is shown.

## Q07 · Keep the question intact

**FR-01, FR-02, FR-06.** Freeze 27 December. Choose Coimbatore, Week, 29 December, then switch English to Tamil and back. Reload and use Back. Check city, date, method, view and focus. No live marker, countdown or Tomorrow label on the 29th. Simulate suspended tab, resumed tab, midnight, denied storage and invalid city or date.

## Q08 · Share and export

**FR-07.** From the same selection, open the copied link on a device in another time zone with a different saved city. Verify local date, zone, city, language, intervals and basis. Check the filename before Indian sunrise. Test share cancellation, missing Web Share or clipboard, failed fonts and changed source revision. Visually inspect Tamil shaping in the actual PNG.

## Q09 · Personal data

**FR-07.** Use fictitious input for [numerology](../../apps/web/src/features/numerology/numerology-tool.tsx). Reveal must add no personal name, spelling or birth date to the URL or analytics. Update the existing smoke assertion that currently expects a name parameter. Test explicit link preview, cancellation and old inbound links separately. No calendar link inherits unrelated parameters.

## Q10 · First view and week

**FR-05, FR-06.** At 360 × 800 and 390 × 844 with default text size, both timing rows and access to the journey are visible in Tamil and English. Verify the paired desktop composition at 1353 × 936. Check 320 px width and 200% text size for clipping, unintended horizontal scrolling and unavailable controls. On the phone, check all seven dates without a sideways hunt.

## Q11 · Access and failure

**FR-05, FR-09.** Test keyboard traversal, screen reader names, return focus, contrast, dark and light palettes, sound off, slow network and no WebGL. Fail the calculator, media and export separately. No sample date may appear as Today. Distinguish unavailable, loading and stale readings. Verify the first answer requires no video request.

## Q12 · Learn by changing one input

**FR-04, FR-08.** Open the actual selected interval. Then run the [worked Sunday example](../design/daily-and-immersive.md) with sunset at 17:20. Expect eight 85-minute segments and 15:55–17:20. Monday selects 07:25–08:50. Check pointer, keyboard and direct input, invalid values, reset, close and share. Simulation cannot mutate the dated reading.

## Q13 · Motion parity

**FR-08, FR-09.** The [current browser config](../../apps/web/playwright.config.ts) uses reduced motion on both projects. Add a normal-motion run and compare its content and outcome against reduced motion. Test the real journey entrance, focus restoration and a failed canvas. On a physical phone check responsiveness while dragging and that normal scrolling still works.

## Q14 · Pilot and release

**FR-01 through FR-09.** Record each test's revision, pass or failure, language and device. Check source review, native Tamil review and the correction route. Conduct the [pilot tasks](../product/prd.md#how-we-decide-whether-this-is-working) with consent. Ask “Where did you expect to find tomorrow's time?”, “Which city is this for?” and “What would change if sunset moved?” after unaided attempts. Report missing evidence and known coverage limits.

## Commands for the implementation branch

Use the repository's pinned Node and pnpm setup from the [handover](handover.md). Run the focused suite while working. The full check includes a build. Browser tests run separately against that build.

```sh
pnpm --filter @naazhi/core test
pnpm check
pnpm test:e2e
```

A release needs both automated coverage and human checks. Browser assertions cannot establish source authority, Tamil idiom or ease of use.

<!-- cspell:words Panchangam Coimbatore Chennai -->
