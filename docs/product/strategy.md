# Strategy

**Status:** Decided, partly built · **Updated:** 2026-12

Naazhi helps people read a Tamil calendar and discover how it works. A family can find a local time
quickly. A curious reader can explore the same result through a bilingual, interactive explanation.

## The gap

Tamil households already have useful calendars. The opportunity is to make it easy to check a time,
see which convention produced it and learn why another calendar might differ. Read the
[market observations](../research/market-and-name-2026-12.md) and the
[product decision](../decisions/0002-daily-calendar-and-learning.md).

## Every result is a doorway

A timing row can become a working model of daylight. A name result can lead to the graha behind a
number. A nakshatra can open a lesson on lunar motion. The [delivery plan](delivery-plan.md) starts
with the accuracy of the daily calendar.

| Pillar    | What it means                                                                                       | Status            |
| --------- | --------------------------------------------------------------------------------------------------- | ----------------- |
| Explore   | The grahas, rasis and nakshatras, shown well enough to be worth looking at                          | Partly built      |
| Learn     | Short lessons, a glossary and a worked explanation for each tool                                    | Partly built      |
| Calculate | The tools Tamil families use (name number, panchangam, jathagam, porutham), with answers that teach | Partly built      |
| Today     | A city-based daily sheet, timing wheel and week view with one source for each answer                | Partly built      |

## Positioning

**Read the sky the way our elders did.** Shown, not sold: the sky as Tamil elders read it, measured as
they measured it, explained so anyone can follow.

## Tone

- Rooted in Tamil tradition, calm and respectful.
- No predictions on the landing page, no fear, no dosham scares, no paid remedies.
- Meanings are worded as what tradition holds, not as fact.
- A short note that the content is cultural and educational.

## Audience

- Tamil families who already use panchangams and jathagams and want them explained.
- Tamil speakers abroad who grew up with the terms but never learnt the system.
- Curious non-Tamil readers who want a clear, well-made introduction.

## Search

The long-term moat is hundreds of genuinely useful static pages in both languages: 27 nakshatras, 12
rasis, 9 grahas, numbers 1 to 9 and compound numbers, 12 Tamil months, the 60 Tamil years, festivals,
and daily panchangam per city. What is built:

- Locale-prefixed routes (`/en`, `/ta`) with hreflang and `x-default`, canonical URLs.
- Sitemap and robots generated from the tool registry and content.
- JSON-LD: WebSite, WebApplication, BreadcrumbList, Article, FAQPage.
- Generated Open Graph images with the real planet portraits (English text; the image renderer can't
  shape Tamil script).
- Static generation for every content page.

Still to do: keyword research in both languages before writing new content (for example பெயர் எண்
கணிதம், நட்சத்திரம், ராசி), and a custom domain.

## Related

- [Roadmap](roadmap.md)
- [Cinematic storyline](cinematic-storyline.md) _(proposed)_
- [Decision log](../decisions/README.md)
