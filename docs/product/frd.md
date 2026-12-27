# Functional requirements · Daily calendar and first lesson

**Status:** Proposed · **Updated:** 2026-12-28 · **Scope:** [PRD](prd.md) P0 unless marked later

Each numbered requirement has a release check in the [verification guide](../guides/calendar-verification.md). The [calendar contract](../architecture/calendar-contract.md) defines the shared state. Labels below are working copy for native review.

## Date, place and evidence

### FR-01 · Select a place and language

- Support `/ta` and `/en`, with a visible language control and a compact city picker. Start with the shared city, otherwise a valid local preference, otherwise a visibly named default such as Chennai. Manual selection works without GPS or an account.
- Offer only supported places, with a city, region and time zone. Include Chennai and Coimbatore in the trial. Check Salem as the first expansion request. If a requested town is unavailable, explain the coverage and let the reader choose a nearby named city explicitly.
- Language changes preserve the city, selected date, method and view. Persist only a deliberately chosen default city locally. If storage fails, retain the selection for the visit.

### FR-02 · Control the day

- With no pinned date, use the selected city's current civil day. Show Gregorian day, weekday, Tamil day, month and year together. Give the previous date, next date, date picker and return to Today explicit names.
- Derive relative words from the selected city's date. Two forward steps from Today reach a dated day after tomorrow. Live badges, running markers and countdowns require that the selected day is current in that city.
- At local midnight refresh a rolling view. Preserve a pinned date and recompute its relative label. Return from sleep must recheck the clock. An invalid date gets a recovery choice. Never show a sample date as today's result during loading.

### FR-03 · Resolve the daily answer once

- Use one reading per place, civil date and rule revision. The home summary, Today, wheel, week, sheet, copied text, PNG and lesson entry use the same interval endpoints and rounding.
- Show every supported Nalla Neram interval with unambiguous parts of day and its reviewed table or method. Show Rahu Kalam with the local daylight basis. Tapping either period on the wheel identifies the corresponding interval. Offer an equivalent text list.
- A fallback that simply picks unblocked segments cannot receive a traditional label without evidence. Gowri has its own name and source. Missing or unreviewed values display a reason, never a made-up time. Keep independently supported fields visible.

### FR-04 · Explain a discrepancy

- A visible “How is this calculated?” control opens the field's Tamil and English names, meaning, inputs, calculation or table, source, region, review status and last review date. Use the selected example. Give a correction route with a copyable date, place, method ID and revision.
- Show alternatives only when independently documented. Where a familiar printed time differs from local daylight, name the assumptions side by side. Do not imply that a family using a different almanac is wrong.

## Reading and sharing

### FR-05 · Make the first screen useful and recognisable

- On the locale home and Today, put city, date, both priority timing rows and access to the immersive experience before secondary content. At 360 × 800 and 390 × 844 CSS px with default text size, reveal both rows without scrolling in each language. At enlarged text, prioritise complete, readable rows and allow scrolling.
- Show Yamagandam, Gulikai, sunrise, sunset and the five limbs next, then the fuller sheet, clock, charts and reference links. Let readers open the cinematic story independently and return with their context. Retain access to name numerology and the existing learning catalogue.
- Keep the day in usable text without waiting for a canvas, autoplay, location prompt or account. Still art must carry the same factual information.

### FR-06 · Compare a week

- Starting at the selected day, show seven consecutive local dates exactly once. Give every date both primary rows, weekday, Tamil date and the same method as the single-day view.
- Use a readable stacked phone layout. At desktop widths align intervals for scanning. Opening a row selects that day. Back restores the original week, city and focus.

### FR-07 · Share the selected answer

- Offer preview, share, copy link and save image. Pin the exact local day even when sharing Today. Include city, local zone, date, language, method and timing labels in the appropriate link or output. Name the file with the selected local ISO date and city.
- Recipients opening the link in another zone see the sender's intended place and date. A changed edition is disclosed. Unsupported share APIs fall back to copyable text. A cancelled share stays cancelled. Missing fonts or an export failure leave text sharing available.
- Use only approved public fields. On the separate name calculator, Reveal must keep names and custom spellings out of the address until explicit sharing. Explain what the link reveals and exclude dates of birth. Keep existing inbound links readable.

## Learning, accessibility and resilience

### FR-08 · Recreate Rahu Kalam

- Open from a day's Rahu row. Begin with the actual weekday, sunrise, sunset and highlighted eighth. Show a text calculation and the same time as the sheet. Keep full precision internally.
- The first edit enters a clearly labelled simulation. Let the learner change sunrise, sunset and weekday via drag, keyboard or direct input. Keep endpoints ordered. Every accepted edit updates eight segments, the named segment and text result together.
- A reset restores the selected day exactly. Back or close preserves the sheet and focus. The daily export and share always use real inputs. Explain why a 06:00–18:00 example can differ.

### FR-09 · Provide equivalent access

- All actions work with keyboard, touch and visible focus. Identify intervals through text and patterns as well as colour. Announce a settled change once. Tamil glyphs remain intact. Sound starts off. Respect reduced motion and provide a static view when WebGL fails.
- On stale data distinguish the last verified date and place from the live day. If computation fails, show a localised explanation with retry or change city. Keep unrelated content working. A disabled network must never create an invented time. Full offline support is P1.

## Explicitly deferred

- **P1 calendar.** A month grid opens a dated sheet, returns to the same month and preserves the existing calendar explorer. Test one printable, source-labelled month before a full edition.
- **P1 saved access.** Cache only scoped, dated public readings with a revision and expiry. Provide a clear-cache control. Show the saved date offline and refresh on reconnect.
- **P2 learning.** Prototype the [Moon and folklore exhibits](../design/daily-and-immersive.md) behind editorial review. Give every interaction a text route.
- **Separate proposal required.** Family profiles, submissions, personal chart storage and marriage services would introduce consent, privacy, review and deletion decisions. P0 collects none of those details.

<!-- cspell:words Yamagandam Coimbatore Chennai -->
