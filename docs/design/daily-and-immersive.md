# Design brief · The day as an instrument

**Status:** Proposed experience · **Updated:** 2026-12-28 · **Foundation:** [Sacred Observatory Cinema](../decisions/0001-sacred-observatory-direction.md)

Design for a reader holding a phone in one hand while someone waits for an answer. Then give that same reader a reason to turn the instrument and learn. Keep [the visual system](design-system.md) and [cinematic journey](landing-storyboard.md) available from the first screen.

## One home with two depths

**First choice to prototype — a daily sheet with a moving sun.** Place a small engraved sun on a shallow brass arc above an ivory ledger. Its position follows the selected city's daylight on the live day. A pinned date shows an unambiguous static day arc. The geometry becomes the lesson when a reader opens Rahu Kalam. Keep every time as selectable text in normal document flow.

**Alternative to test — a dial with an attached ledger.** Crop the current solar dial into the upper third of the phone. Align two timing rows directly beneath its horizon. Retain the same controls and data. Test whether the larger instrument improves discovery without delaying the lookup. Reject either composition if readers mistake the dial for a mandatory control.

## Screen order

| Region       | Proposed content                                                                      | Behaviour                                                                  |
| ------------ | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Header       | நாழி, named city and தமிழ் / English                                                   | Direct access without opening the full menu                                |
| Day          | Previous, weekday and local date, next. Tamil year, month and day                     | Date opens picker. A visible Today action returns from another date        |
| Instrument   | Sun, sunrise and sunset labels, eight divisions                                       | Highlight only the selected interval. Make a static diagram available      |
| Ledger       | நல்ல நேரம் with morning and afternoon rows, ராகு காலம் with its range                    | Put readable numbers first. One tap opens the source or worked example     |
| Actions      | Full day, week, share and a clear invitation into the observatory                     | Primary actions remain visible as text. Restore scroll and focus on return |
| Further down | Yamagandam, Gulikai, five limbs, today's explanation, full sheet and continuing story | Preserve links to all existing tools. Avoid a wall of identical tiles      |

On desktop pair the ledger with the working sun. On a phone keep the art shallow enough for both timing rows at default size. Never put a planet behind text. Use the brass and kolam controls, palm-leaf surfaces and granite palette already in the code. Avoid sacred figures as controls or throwaway decoration. Keep the familiar layout stable across themes.

Trial copy, pending Tamil review, includes “இன்றைய நேரங்கள்” (Today's timings), “எப்படிக் கணக்கிடப்படுகிறது?” (How is this calculated?), “மாதிரி” (Example) and “இன்றைக்குத் திரும்பு” (Back to today). Preserve native script alongside an English gloss where useful. Support alternative spellings in search without crowding the ledger.

## Exhibit one · Stretch the daylight

1. **Start with an actual question.** The reader taps Rahu Kalam on the selected date. The row stays visible. Its underline opens into the horizon. Sunrise and sunset become handles on a fixed clock axis. Eight equal sections appear, including a patterned section for the weekday.
2. **Show the arithmetic.** For a labelled Sunday example, 06:00 to 18:00 gives 720 minutes, 90 minutes per section, section 8 from 16:30 to 18:00. Pull sunset to 17:20. The span becomes 680 minutes, the eighth lasts 85 minutes and the answer becomes 15:55 to 17:20.
3. **Change just the weekday.** With the same shortened day, Monday selects section 2 from 07:25 to 08:50. The spacing stays put. This is the point at which a learner can distinguish the weekday rule from the daylight calculation.
4. **Show both explanations.** Offer the fixed twelve-hour illustration and the selected city's actual daylight. Say which numbers are measured or estimated and which selection is a traditional rule. Keep a visible simulation label after any edit.
5. **Return safely.** Reset restores the exact source inputs, including seconds hidden in the display. Close returns focus to the original row. Changes to the example never enter the real calendar, link, clipboard or image.

Provide directly editable time fields, step controls, keyboard operation, a text table of all segments and a plain-language result. No compulsory drag, scroll capture or audio. Keep the daily instrument usable without WebGL. The journey may reuse the shared canvas after the reader chooses to explore.

## Exhibit two · A Moon crossing a boundary

Start with a clearly labelled teaching model. Show a sidereal ring split into [27 equal sectors](../research/calendar-evidence-2026-12.md#what-counts-as-evidence) of 13°20′ and four quarters of 3°20′ within a selected sector. Step forward and backward across a marked boundary, including the wrap at 360°. Highlight the active Tamil name and give an English explanation alongside it. Offer a list and step buttons.

A manually moved angle is a geometry demonstration. For “When does this happen in my city?” call a reviewed time-based calculation with a named reference system, then display the local transition with its date and zone. Uniform playback must not imply constant lunar speed. Keep the lesson useful while that model is under review.

## Exhibit three · பல்லி விழும் பலன்

A small illustrated gecko walks across a wooden beam. The reader chooses a region from an accessible list or taps the same region on a fully clothed illustrated adult. An optional short animation lands gently on a shoulder or sleeve. The gecko pauses, blinks and points to the relevant passage. Put the humour in the gecko's movement.

- Begin with a specific edition, region and permission to describe it. Keep source language separate from the editor's explanation. Start with one benign example. Never invent a meaning to complete the map.
- Present variants as recorded folklore. Use “In this edition…” and explain where accounts differ. Avoid direct personal forecasts, alarming outcomes, ominous sounds or remedies. Allow readers to skip the animation entirely.
- With reduced motion, show a still and the passage immediately. No photograph, camera, personal profile or body data is required. If the source cannot be checked, keep the prototype private.

## Design acceptance

- Start with 16 px or larger functional text, prominent numeric intervals, generous line height and roughly 44 px touch targets. Check at 320, 360 and 390 CSS px, 200% text scaling and desktop. Allow scrolling under magnification. Verify contrast and reflow against [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Use Tiro Tamil or Noto Serif Tamil for display and Noto Sans Tamil for controls. Avoid tracking Tamil letters. Split animated strings by grapheme only. Check long dates, both windows, both scripts and switch languages mid-task.
- Quiet by default. Respect reduced motion, retain keyboard focus, avoid automatic loops, keep graphics off the critical path and provide equivalent HTML. Test an ordinary Android device with a cold cache.
- Ask one reader for tomorrow's time and another how the section is chosen. Watch where each taps before giving hints. Choose a design on both speed and teachability. See [the pilot](../product/prd.md#how-we-decide-whether-this-is-working) and [media plan](../research/media-and-hosting-2026-12.md).

<!-- cspell:words Yamagandam Tiro kolam -->

<!-- cspell:words WCAG -->
