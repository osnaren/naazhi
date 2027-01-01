# `@naazhi/ai`

Privacy-first AI foundation for **Naazhi (`naazhi.now`)** across Web, iOS and Android.

## Non-negotiable invariant

**`@naazhi/core` is always ground truth.** An AI model never computes a Rahu Kalam interval,
Nakshatra, planetary longitude, Dasa date or Porutham factor. Instead:

1. `routeCalendarQuery()` parses Tamil, Tanglish and English questions locally into deterministic
   `@naazhi/core` parameters.
2. `buildDailyFactGraph()` / `buildDasaFactGraph()` emit a strict, PII-free **Fact Graph** carrying
   exact intervals, sources and traditions.
3. A pluggable `AIProvider` renders calm, respectful bilingual explanations grounded strictly in
   that Fact Graph:
   - **Tier 0 (`DeterministicProvider`)**: Always available, 0 MB download, instant offline.
   - **Tier 1 (`BrowserPromptApiProvider`)**: On-device model in desktop Chrome. Never a default:
     pass it to `resolveBestProvider()` only after the reader turns it on, and call it on a button
     press, not on every letter. Chrome's model had no Tamil in January 2027, so the browser is
     asked about the language first. Any failure falls back to Tier 0.
   - **Tier 2 (cloud)**: Not built.

## Answering a question

`answerCalendarQuestion()` is the one call a search box needs. It finds the city, the date and the
next Ekadasi, Pradosham, Amavasai or Pournami, and returns one of three results:

- `answer`: a sentence for one day in one city, with its Fact Graph.
- `open-tool`: the question belongs to a tool such as the dasa or kolam page.
- `no-answer`: an unknown place, a date that does not exist, or a question it cannot read. Show that
  plainly. Never show today's reading in its place.

`assertNoPii()` reads field names only. It cannot tell whether the reader typed a name or a birth
date into the question, which is why a model never sees a question without the reader's choice.
