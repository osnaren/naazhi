# 0003. Local calendar readings and the next design phase

**Decided · 28 December 2026** · Follows [0002](0002-daily-calendar-and-learning.md)

## Context

A rolling clock, a dated sheet and a printed convention have different inputs. Two implementations were giving different times under the same label. Gregorian January also caused a false Tamil year transition.

## Decision

Resolve the selected civil day in the city's IANA zone. Carry it as an ISO date through history, sharing and exports. Use the same local sunset test for the sidereal month and Chithirai start. Use actual neighbouring sunrises for the clock, night divisions and limb search. The static chart uses sunrise. A live clock is a separate display.

The initial method is an in-house Thirukanitham approximation. The versioned daylight rule selects local solar eighths. The [evidence report](../guides/foundation-handover.md) distinguishes external cross-checks from practitioner approval. Do not publish the old fixed windows or derive Nalla Neram by elimination. A regional fixed table, Vakya or a different solar definition needs its own reviewed method, coverage, disambiguation policy and fixtures. Revisions must change when source, coordinates or algorithms affect results.

Public links are allowlisted. Numerology keeps inputs out of automatic navigation. Only explicit sharing may disclose a name and custom spelling. Never include the birth date in a generated link.

## Design direction

For UX-01, combine **Living Panchangam** for daily retrieval with **Celestial Observatory** for the journey. Use **Digital Manuscript** to guide educational reading and worked examples. Keep the craft system, Tamil typography, opt-in sound and accessible still views. Retain the current homepage composition in foundation. The next phase owns layout trials, new interactions and immersive work.

## Consequences

An unreviewed field can remain unavailable while the rest of a date remains useful. A link to an older rule is recalculated with a warning. It does not recreate a withdrawn reading. Public pilot eligibility still depends on practitioner review and native-language review.
