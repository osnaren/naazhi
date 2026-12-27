# Product requirements · The daily Tamil calendar

**Status:** Proposed first release · **Updated:** 2026-12-28 · **Decision:** [0002](../decisions/0002-daily-calendar-and-learning.md)

## Promise

Open Naazhi in Tamil or English. See the times for the right place and date. Touch the time to discover how the sky, the arithmetic and a tradition each contributed to it.

A successful visit might last five seconds. A good second visit might last twenty minutes. The product should reward both.

## People and jobs

1. **First audience — Tamil households already checking a calendar.** A regular reader needs today's நல்ல நேரம் and ராகு காலம், tomorrow's times or a legible answer to send to a relative. The first trial is with households in Tamil Nadu, including readers who usually rely on an app or a printed sheet.
2. **Second audience — relatives and curious learners.** Someone recognises the word Rahu Kalam and wants to explain it in Tamil or English. The learner can inspect the actual inputs from a family member's example and reproduce the result.
3. **Geographic constraint from day one — families in different time zones.** A shared date for Chennai must remain a Chennai date when opened in New York. Visitors can deliberately change the city. Publish coverage only for places we have checked.

## What is already here

On [the reviewed revision](https://github.com/osnaren/naazhi/tree/794601944eb0c4d14e1b0af11f6545ae346ee995), the bilingual observatory already contains Today, a daily sheet, a time wheel, a seven-day view, a calendar explorer, lessons and other tools. Reuse them. The existing calendar explorer teaches concepts. A navigable month of daily values is a separate planning feature. The [public roadmap](roadmap.md) describes earlier phases and is not a reliable implementation checklist.

## First release boundary

| Priority | Outcome                  | Included                                                                                                                |
| -------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| P0       | I can trust the answer   | Selected local date, place and method, verified Tamil year, consistent windows across views, honest unavailable states  |
| P0       | I can read and send it   | Home and Today show priority timings, easy language and city changes, tomorrow, week, dated share and readable export   |
| P0       | I recognise Naazhi       | A crafted sun and daylight instrument, clear entry to the existing cinematic journey, still and large-text alternatives |
| P0       | I can explain one result | One complete bilingual Rahu Kalam lesson, with real inputs, simulated changes and reset                                 |
| P1       | I can plan further       | Month grid, selected dates, offline last-viewed sheets, home-screen shortcut and optional print sample after the pilot  |
| P2       | I want to explore        | Moon and nakshatra, sourced folklore, rituals and temple histories, reviewed additional conventions                     |

P0 means required for the proposed public pilot. An internal demonstration can show pending source review. A required timing without reviewed coverage keeps the affected place or method out of the public pilot. P1 and P2 describe options, with no release dates.

## The smallest complete journey

A reader opens the Tamil homepage, confirms the city and sees today's two primary rows. They move to tomorrow, share a dated link, and a relative opens it in English abroad. They see the same local intervals. The relative opens the Rahu lesson, shortens the daylight span, sees the eighths change, then returns to the original sheet unchanged.

The [functional requirements](frd.md) specify behaviour and the [design brief](../design/daily-and-immersive.md) shows how the interaction fits the art direction.

## What we will protect

- The ordinary lookup stays public, fast and account-free. It works with sound off and with no 3D. A name or birth date is unnecessary.
- Keep calculations, conventions and recorded beliefs distinguishable at the point of use. Explain discrepancies where they arise. Cite a particular edition or rule, avoid a claim of universal agreement and provide a correction route.
- Respect Tamil practice without asserting predictive certainty. Do not score a person's worth, sell anxiety relief or make a relationship decision for them.
- Keep monthly service spend near zero during the pilot. Treat the domain, asset delivery, editorial effort and printing as separate costs. Review actual spend before adding services.
- Preserve the existing tools and inbound links. Keep new accounts, family data storage, public submissions, native releases, a full festival database, video infrastructure and commerce outside P0.

## How we decide whether this is working

Use these provisional thresholds to decide the next experiment. The sample is too small for market benchmarks. Recruit ten people across households, including five regular calendar readers, three learners and two people checking another city. Include Tamil-first readers and an older phone. Record the denominator and failures. A short, successful lookup counts as success.

| Question                | Proposed signal                                                                                                     | If it misses                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Can people read it?     | At least 8 of 10 find both requested intervals for the correct place unaided within 10 seconds of opening           | Change hierarchy and language before adding features           |
| Can they trust a share? | 10 of 10 recipients see the intended place and date. No unexplained same-method mismatch in the release fixtures    | Stop expansion and correct state or calculation                |
| Does the lesson teach?  | At least 7 of 10 explain what changes with sunset and what stays fixed for the weekday                              | Simplify the demonstration and test again                      |
| Will it become a habit? | At least 3 of the 5 regular readers report choosing Naazhi on three separate days in week two without daily prompts | Interview them about the competing habit before funding an app |

Use consented observation and a short follow-up. Log only an anonymous participant code, task result, elapsed time and voluntarily shared friction. Avoid personal calendars and birth data. This pilot can guide a second test. It cannot estimate national demand.

## Beyond the pilot

After a useful month grid, test a Tamil annual print edition with one sample month. Cover printing, packaging, shipping, corrections and support in the unit cost before taking orders. A voluntary supporter model can be considered separately. Preserve free explanations and publish what contributions fund. Check hosting terms before commercial activity.

Reconsider Android once repeat readers can identify a specific unmet need and a prototype demonstrates an improvement over saved web access. A larger catalogue should follow source and review capacity. See [delivery gates](delivery-plan.md).

<!-- cspell:words nakshatra Chennai -->
