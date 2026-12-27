# Calendar evidence · Conflicting timings and local dates

**Status:** Research and reproduction notes · **Updated:** 2026-12-28 · **Baseline:** [7946019](https://github.com/osnaren/naazhi/tree/794601944eb0c4d14e1b0af11f6545ae346ee995)

Three distinct issues need different evidence. A calendar can disagree with itself, it can use the wrong civil date, or it can follow a different convention from a printed almanac. Fix each at its source.

## Foundation follow-up

See [independent checks and remaining evidence](../guides/foundation-handover.md). The timings below document the old defect. Neither Nalla Neram path is approved for use.

## What was checked

The [desktop review](../product/review-discussion-2026-12.md) compared English and Tamil on the development preview. A separate local probe ran copies of the core TypeScript functions with explicit file extensions for Node, fixed instants and weekday overrides. No application code was modified. The probe checks behaviour on selected dates. It is not an astronomical certification.

## One label, two definitions

Chennai, Sunday 27 December 2026. The displayed windows were as follows.

| Surface and source                                                                                                                       | Morning     | Afternoon   |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------- |
| [Time wheel](../../apps/web/src/features/today/time-wheel-24h.tsx) using [weekday logic](../../packages/core/src/panchangam.ts)          | 07:53–09:19 | 13:34–14:59 |
| [Dashboard](../../apps/web/src/features/today/today-dashboard.tsx) and sheet using [weekday table](../../packages/core/src/ephemeris.ts) | 07:45–08:45 | 15:15–16:15 |

The wheel consumes `computeWeekdayKalams`. It removes Rahu, Yamagandam and Gulikai from the eight daylight sections, then chooses available sections in priority order `2, 3, 1, 4` and `6, 7, 5, 8`. The other path uses `TRADITIONAL_NALLA_NERAM`. The [lesson](../../packages/content/content/lessons/five-limbs-of-panchangam/en.md) currently teaches a remaining-windows interpretation. A distinct Gowri implementation also exists. Code comments alone do not establish the tradition behind a table.

**Recommendation.** Hide the unverified selection from the public Nalla Neram row. Verify a named table and its geographical scope before using it in the primary position. A documented daylight demonstration can still teach which sections remain. Do not rename the selection Gowri. Make all views and the lesson consume the same definition.

For comparison, [Namma Tamil Calendar's methodology](https://nammatamilcalendar.com/methodology/) distinguishes local daylight calculations from weekday tables. Its [1 January example](https://nammatamilcalendar.com/tamil-calendar/2027/01/01/) lists Nalla Neram and Gowri Nalla Neram separately. [Drik Panchang's Gowri page](https://www.drikpanchang.com/tamil/tamil-gowri-panchangam.html?geoname-id=1264527) identifies a Pambu Panchangam table for its own timings. These are leads for review. None authenticates our hard-coded table.

## A worked daylight comparison

[Drik Panchang's Rahu explanation](https://www.drikpanchang.com/tutorials/panchang-utilities/rahu-kalam.html?lang=en) describes local daylight and weekday selection. For the Chennai sample, the current engine estimated sunrise at 06:28:48 and sunset at 17:50:15 local, to displayed seconds. The final eighth began around 16:25:04. A twelve-hour example with 06:00 sunrise and 18:00 sunset yields 16:30–18:00. The different inputs explain this difference. They do not resolve the Nalla Neram issue.

## Reference dates

The current [year calculation](../../packages/core/src/ephemeris.ts) subtracts a year for some early Gregorian months only when `sunRasiIdx >= 9`. Early January's Margazhi falls outside that condition. Reproduce with `computeDailyPanchangam`, Chennai coordinates 13.0827 N, 80.2707 E, at 06:00 UTC on each date.

| Civil date                                                                                | Reference Tamil date and year | Observed year in core |
| ----------------------------------------------------------------------------------------- | ----------------------------- | --------------------- |
| [31 Dec 2026](https://www.prokerala.com/astrology/tamil-panchangam/2026-december-31.html) | Margazhi 16 · பராபவ           | பராபவ                 |
| [1 Jan 2027](https://www.prokerala.com/astrology/tamil-panchangam/2027-january-01.html)   | Margazhi 17 · பராபவ           | பிலவங்க                |
| [15 Jan 2027](https://www.prokerala.com/astrology/tamil-panchangam/2027-january-15.html)  | Thai 1 · பராபவ                | பராபவ                 |
| [13 Apr 2027](https://www.prokerala.com/astrology/tamil-panchangam/2027-april-13.html)    | Panguni 30 · பராபவ            | பராபவ                 |
| [14 Apr 2027](https://www.prokerala.com/astrology/tamil-panchangam/2027-april-14.html)    | Chithirai 1 · பிலவங்க          | பிலவங்க                |

Check [January independently](https://nammatamilcalendar.com/tamil-calendar/2027/01/01/) and [Puthandu for Chennai](https://www.drikpanchang.com/festivals/puthandu/tamil-newyear-date-time.html?geoname-id=1264527&year=2027). A second boundary candidate is [13 April 2028](https://www.prokerala.com/astrology/tamil-panchangam/2028-april-13.html) to [14 April 2028](https://www.prokerala.com/astrology/tamil-panchangam/2028-april-14.html), from Panguni 31 to Chithirai 1. Compare cycle IDs across spelling variants.

## The civil day and the solar clock

With coordinates 40.7128 N, 74.0060 W and Sunday passed explicitly, the same New York local date produced two results.

- `2026-12-27T16:00Z` equals 11:00 local. The engine returned Margazhi 12 and sunrise on 27 December UTC.
- `2026-12-28T02:30Z` equals 21:30 on 27 December local. It returned Margazhi 13 and sunrise on 28 December UTC.

[The solar helper](../../packages/core/src/naazhigai.ts) uses the UTC date of its input. Overriding only the weekday leaves the solar day vulnerable. The weekly function steps by 86,400,000 milliseconds. New York's [clock changes](https://www.timeanddate.com/time/change/usa/new-york?year=2027) illustrate why an elapsed day can repeat or skip a local date. The [sheet](../../apps/web/src/features/today/tamil-daily-sheet.tsx) also derives filenames from UTC. Use the [selected local day](../architecture/calendar-contract.md) throughout.

## What counts as evidence

1. **Astronomical quantities.** Compare compatible definitions, coordinates, time zones, units and tolerances. The [India Meteorological Department's Rashtriya Panchang](https://mausam.imd.gov.in/responsive/rashtriyPanchang.php) is a lead for published calendar and celestial data. Obtain the relevant edition before asserting agreement. The existing [astronomy notes](in-house-astronomy.md) explain the in-house approach.
2. **Calendar methods and weekday conventions.** Thirukanitham and Vakya are alternative calculation traditions. A Gowri schedule is another question. Keep the choices separate. The existing [decision log](../decisions/README.md) starts with Thirukanitham. [One publisher's comparison](https://www.drikpanchang.com/tamil/info/thiruganita-versus-vakyam-panchangam.html?lang=en) represents that publisher's position.
3. **Teaching models.** The [International Astronomical Union colloquium article on asterisms](https://www.cambridge.org/core/journals/international-astronomical-union-colloquium/article/asterisms/999C82CB30A46B5B7DA52730B7CD04ED) describes the 27 equal divisions. A diagram can demonstrate that convention. A clock time needs a separate lunar calculation.
4. **Belief, folklore and testimony.** Identify the text, edition or consenting speaker, language, locality and known variants. Distinguish a historical account from claims about an individual's future. This applies to lizard lore, Naadi accounts, matching and rituals. No predictive accuracy is established by these checks.

## Small review request

Send a willing reader or practitioner one comparison with a place, date, two windows and the relevant page reference. Ask which publication and edition they use, what each label means, whether it varies by locality and which dates would expose a wrong rule. Ask a native Tamil reader separately whether the labels are natural and unambiguous.

Record the rule, provenance, scope, review date and outcome as pending, reviewed, disputed or withdrawn. Ask permission before attributing or publishing contributions. Offer anonymity and a way to correct or withdraw them. Keep private contact details and unpublished scans out of the repository. Review reuse rights before reproducing tables or illustrations.

If evidence conflicts, first check place, day boundary, method, precision and edition. Publish a named difference when it is understood. Withhold the disputed field otherwise. Add resolved cases to [verification](../guides/calendar-verification.md) and retain a dated correction note.

<!-- cspell:words Yamagandam Panchangam Naadi Panguni Pambu Namma Prokerala Rashtriya Panchang Drik Puthandu Chennai -->
