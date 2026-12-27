# Discussion 1 · What would make a family switch to Naazhi?

**Status:** Review and discussion notes · **Review:** 27 December 2026 · **Build:** [7946019](https://github.com/osnaren/naazhi/tree/794601944eb0c4d14e1b0af11f6545ae346ee995)

Edited record of the initial product discussion and walkthrough. It preserves the reasoning, observations and open questions. It is a summary, and contains no private preview credentials.

## Where the project started

A Tamil family already has a daily calendar habit. Someone checks நல்ல நேரம் or ராகு காலம், tells another person when a window starts, then puts the phone down. A younger relative knows the words and has little idea how a calendar gets its numbers. Can the same site work for both of them?

The founder wants to preserve Tamil knowledge, make calculations and matching understandable worldwide and build something visually exceptional. The immediate questions were whether people could find what they came for, which audience to win first and whether news of rapid astrology app growth justified building an app.

## The argument for a daily calendar

- **The strongest evidence so far is behaviour in a family.** Existing calendar users have a reason to come back. One family's habit is a promising interview lead. Its prevalence and willingness to switch still need testing.
- **Density can be useful.** A familiar sheet puts several related facts in predictable places. Preserve the ability to scan and compare. Remove competing promotions, tiny labels and unnecessary detours. Check this with regular calendar readers before simplifying further.
- **Give an explanation exactly where the question arises.** Someone who has just seen two different Rahu Kalam times has a reason to explore sunrise, sunset and the weekday rule. A general introduction to astronomy can wait.
- **Start with the mobile web.** It handles family messaging links, Tamil and English reference pages and experiments on one codebase. Test a saved home-screen shortcut and useful offline access. Revisit Android if repeat users demonstrate a need for widgets or dependable device integration.
- **Keep the ambition.** Build towards an extensive Tamil reference, with the daily experience as its easiest entrance. Paid chats, prediction feeds and alarming remedies conflict with the founding purpose.

[Market evidence and its limits](../research/market-and-name-2026-12.md) cover the headlines, Nithra, Om and a web alternative.

## What the review found

The review used the development preview in English and Tamil at 1353 × 936 CSS pixels, then inspected source on `develop`. The older default branch showed a different product. Phone findings were inferred from layout and source. No physical phone, screen reader study or installed competitor app was part of this walkthrough.

1. **Home.** The sun, dial, kolam, bilingual details and warm material palette are memorable. The main invitations emphasise live Tamil time and the name calculation. A visitor looking for a specific daily interval has to infer where it lives. The phone layout places the sun first and access to language sits in the menu. Keep the art and put the two daily answers within it.
2. **Today.** A large title, introduction and city choices occupy most of the first view. The first Nalla Neram and Rahu Kalam values began at approximately 1,607 and 1,672 px in English, 1,520 and 1,582 px in Tamil. Some timing labels were about 10.4 px. The ivory daily sheet is recognisable. Move the primary intervals above secondary calendars and charts.
3. **Two answers to one question.** On Sunday 27 December in Chennai, the afternoon dial showed 1:34–2:59 PM and the nearby Nalla Neram card showed 3:15–4:15 PM. The legend highlighted only the first window. Both languages had the discrepancy. Source inspection found a selection of free daylight segments and a separate weekday table. Their provenance matters more than a cosmetic fix.
4. **Planning a week.** The table was wide, some red text was hard to read, and the two Nalla Neram windows were absent from the comparison. The Tamil year also changed on 1 January. Small screens need a date-by-date comparison with readable values.
5. **Context.** Switching from English, Coimbatore, Week to Tamil returned to Chennai and the full view. In that example Rahu Kalam moved from 16:41 to 16:25. Advancing twice from 27 December reached the 29th while a tomorrow label and live state could still appear. Changing presentation must preserve the question.
6. **Learning and matching.** The grouped lessons, including the ten poruthams, are a useful start. Link a result directly to the relevant worked example. Present traditional matching criteria without a compatibility verdict.

The [calendar evidence](../research/calendar-evidence-2026-12.md) separates symptoms, source inspection and reference checks. These are point-in-time findings. The application has not been changed by these notes.

## Questions carried forward

Who funds a free reference if traffic grows? Which regional conventions should a first release support? How can a beginner work with specialists who have little time? How much of the existing cinematic homepage should change? What would count as success before installs or revenue?

Continue with [Discussion 2](direction-discussion-2026-12.md).

<!-- cspell:words Nithra Coimbatore kolam Chennai -->
