# 0006. Four grounds in one house

**Status:** Built, waiting for the founder's review · **Date:** 2026-12-30 · Builds on [0005](0005-light-through-paper.md)

## Context

[Decision 0005](0005-light-through-paper.md) gave the daily sheet its own look and left granite, brass and
gold on every other page. Seen side by side they read as two products. The founder asked for one direction
across the whole app: every page, the controls, the kolams, the colours and the movement.

## Decision

**The app is one Tamil house, and every page stands on one of four grounds in it.**

| Ground | Made of                           | What happens there                | Pages                                          |
| ------ | --------------------------------- | --------------------------------- | ---------------------------------------------- |
| Wall   | Lime plaster                      | Things hang: the sheet, the month | Home, calendar, full panchangam                |
| Floor  | Polished red oxide and rice flour | You work something out            | Tools, numbers, name numerology                |
| Leaf   | Palm leaf                         | You read                          | Lessons, glossary, roadmap                     |
| Night  | The open sky                      | You look up                       | Planets, rasis, stars, the flight past planets |

- **A page picks its ground by what the reader is doing**, never by which section it belongs to.
- **Each ground has a day and a lamp light.** The night sky has one. The reader chooses, or the phone does.
- **Controls are made of the ground they lie on.** A button is lamp light through a slot. A choice is pressed
  into the material. The four places are printed on the folded edge of today's pad, on every page.
- **Kolam is drawn by code, never painted.** One date, one name or one number always gives the same kolam.
- **Seven verbs move everything:** tear, draw, settle, press, breathe, drift and pass. A movement with no verb
  is left out.
- **One typeface family for both languages** (Anek), so Tamil and English weigh the same on a page. Tiro Tamil
  is kept for long reading.
- **Nothing is cut and no word is broken in two**, in either language, from 320 pixels up. A test reads every
  page to hold this.

## Options considered

| Option                                         | For                      | Against                                          |
| ---------------------------------------------- | ------------------------ | ------------------------------------------------ |
| Keep granite and brass outside the daily sheet | No more work             | Two products, and dark pages for daily tasks     |
| Coloured paper on every page                   | Simple to build          | The day loses its meaning when everything is one |
| **Four grounds from one house**                | One home, clear purposes | Four sets of colours to keep readable            |

## Consequences

- **Easier:** a new page has a ground, its colours, its controls and its movement decided before it is drawn.
- **Harder:** every colour must be readable on four grounds in two lights. The tests in `@naazhi/design` check it.
- **Replaces:** the granite, brass and gold materials of [0001](0001-sacred-observatory-direction.md), and the
  line in 0005 that kept them for Explore, tools and lessons. The care for sacred images, the planets' own
  colours and the Tamil typography rules stay.
- **Revisit if:** readers cannot tell where they are, or the review asks for fewer materials.

<!-- cspell:words Anek Tiro kolams rasis -->
