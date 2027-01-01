# Naazhi docs

<!-- cspell:words Vākyakaraṇa -->

Everything about how Naazhi is built, why it looks the way it does, and what is planned. Code-level
how-tos for content and translations live in [CONTRIBUTING.md](../CONTRIBUTING.md); this folder holds
the rest.

New here? Start with the [handover guide](guides/handover.md).

## Start here for the daily calendar

Read [the product requirements](product/prd.md) and [functional requirements](product/frd.md).
The [delivery plan](product/delivery-plan.md) starts with a reproducible Tamil year defect.
It tracks development work separately from the public roadmap. The new documents describe proposed
changes and dated observations. They do not certify the current calendar.

## Map

| Folder                         | What goes in it                                                         |
| ------------------------------ | ----------------------------------------------------------------------- |
| [product/](product/)           | Why Naazhi exists, who it is for, the roadmap and the story of the site |
| [research/](research/)         | Findings from outside the codebase, with sources                        |
| [design/](design/)             | Visual and interaction design: system, reviews, storyboards, images     |
| [architecture/](architecture/) | How the code fits together, and proposed changes to that                |
| [features/](features/)         | One doc per tool or feature: what it does and how it works              |
| [guides/](guides/)             | Step-by-step how-tos for people working on the repo                     |
| [prompts/](prompts/)           | Prompts for the paintings, and the folder for finished pictures         |
| [audit/](audit/)               | Technical audits: is it ready to release, and what to fix first         |
| [decisions/](decisions/)       | The decision log: what was decided, when and why                        |
| [\_templates/](_templates/)    | Starting points for new docs                                            |

## All docs

**Product**

- [Discussion 1 · Initial review and audience](product/review-discussion-2026-12.md)
- [Discussion 2 · Founder direction and creative ideas](product/direction-discussion-2026-12.md)
- [Product requirements (PRD)](product/prd.md)
- [Functional requirements (FRD)](product/frd.md)
- [Delivery plan and first coding task](product/delivery-plan.md)
- [Strategy](product/strategy.md): how many people Naazhi can reach, the promise, and what comes first _(proposed)_
- [Growth plan](product/growth-plan.md): gaps, ranked tasks, channels, costs, income, law and name _(proposed)_
- [Roadmap](product/roadmap.md): the phases, as also shown on `/roadmap`
- [Cinematic storyline](product/cinematic-storyline.md): one day told in naazhigai _(proposed)_

**Research**

- [Tamil calendar discovery and observance audit](research/observance-review.md)
- [Roadmap discovery and evidence gaps](research/roadmap-discovery.md)
- [Competitor audit and feature gaps](research/competitor-audit.md)
- [Shared calculations for web and mobile](architecture/shared-calculations.md)
- [Calculation, release and security checklist](guides/calculation-and-security-checklist.md)
- [Vākyakaraṇa lunar table verification](research/vakya-entry-verification.md)
- [Printed and computed Rahu Kalam](research/printed-and-computed-times.md) _(open question)_
- [Testing two weekday schedules across years](research/weekday-windows.md)
- [Tamil astrology sources, local collection and household schedules](research/astrology-sources.md)
- [Yoga clock audit across printed editions](research/yoga-audit.md)
- [வாசன், Tamil almanac methods and the Aippasi comparison](research/vasan.md)
- [Calendar evidence, local dates and source review](research/calendar-evidence-2026-12.md)
- [Audience and reach](research/audience-and-reach-2027-01.md): how many people there are, what they use and why
- [Market, distribution and naming](research/market-and-name-2026-12.md): the December snapshot
- [Code-rendered media, hosting and costs](research/media-and-hosting-2026-12.md)
- [Tamil traditions](research/tamil-traditions.md): navagraha layout, naazhigai, kolam, the square chart, crafts, sound, and what needs care
- [Reference sites](research/reference-sites.md): what the studied 3D showcase sites actually do
- [Solar calculations, package review and verification](research/solar-review.md) · [Branch decision](decisions/0004-local-astronomy.md)

**Design**

- [The day as an instrument · Phone layouts and three exhibits](design/daily-and-immersive.md)
- [Design system](design/design-system.md): the four grounds, the sheet, controls, type and movement
- [Redesign history](design/redesign-history.md): the first look, why it was rejected, and the redesign
- [Page review, Dec 2026](design/page-review-2026-12.md): every page, what is weak, what it could become
- [Landing storyboard](design/landing-storyboard.md): seven scenes, phones, reduced motion _(proposed)_
- [Hero directions](design/hero-directions.md): three sketches _(rejected)_
- [3D, 2.5D and illustration](design/media-strategy.md): where each medium belongs _(proposed)_

**Architecture**

- [Offline calculations and data protection](architecture/offline-data-protection.md)
- [Cold startup, record storage and dated lunar checks](guides/offline-handover.md)
- [Calendar contract · Shared dates, rules and readings](architecture/calendar-contract.md)
- [Overview](architecture/overview.md): packages, content pipeline, languages, themes, 3D, SEO
- [Scene system](architecture/scene-system.md): a director and scene registry for the landing journey _(proposed)_

**Features**

- [Name numerology](features/numerology.md)
- [Planets and portraits](features/planets.md)

**Audit**

- [Technical audit, 2027-01](audit/README.md): the verdict, the blockers and a ranked fix list, with a review of each area

**Guides**

- [Foundation handover and verification](guides/foundation-handover.md)
- [Calendar verification and pilot tasks](guides/calendar-verification.md)
- [Handover: working locally](guides/handover.md)
- [Adding a tool](guides/adding-a-tool.md)
- Editing content: [packages/content/content/README.md](../packages/content/content/README.md)
- Regenerating planet maps: [tools/planet-textures/README.md](../tools/planet-textures/README.md)

**Prompts**

- [The 13 paintings](prompts/daily-artwork.md): every painting the daily screens need, ready to run

**Decisions**

- [0006 · Four grounds in one house](decisions/0006-four-grounds.md) _(built, in review)_
- [0005 · Light through paper](decisions/0005-light-through-paper.md) _(built, in review)_
- [0003 · Calendar foundation and future design](decisions/0003-calendar-foundation.md) _(decided)_
- [Decision log](decisions/README.md)
- [0002 · A Tamil daily calendar that teaches through interaction](decisions/0002-daily-calendar-and-learning.md) _(decided)_
- [0001: Sacred Observatory Cinema direction](decisions/0001-sacred-observatory-direction.md) _(decided)_

## Status labels

Every doc that describes something not yet in the code says so near the top:

| Label          | Meaning                                                     |
| -------------- | ----------------------------------------------------------- |
| **Built**      | In the code on the branch the doc lives on                  |
| **Proposed**   | Written up but not agreed; nothing is built                 |
| **Decided**    | Agreed, not built yet                                       |
| **Rejected**   | Considered and turned down; kept so it isn't proposed again |
| **Superseded** | Replaced by a newer doc, which it links to                  |

## Adding a doc

1. Pick the folder from the map above. If two fit, choose where a reader would look first.
2. Name the file in lowercase kebab-case, by subject, not by date: `panchangam.md`, not `Panchangam_v2.md`.
   Add a year-month suffix only for point-in-time records such as reviews: `page-review-2026-12.md`.
3. Start from a template in [\_templates/](_templates/) and fill in the status line.
4. Put images in an `images/` folder next to the doc, named `<subject>-<view>.jpg` (for example
   `redesign-home-desktop.jpg`). Use JPEG or WebP, at most about 1500 px wide and 300 KB each.
5. Link the doc from this README, and record any decision in the [decision log](decisions/README.md).
6. A new folder is fine when a subject outgrows a single doc (for example `features/panchangam/`
   holding several files and an `images/` folder). Give it a `README.md` as its index.
