# Design system

**Status:** Built · **Updated:** 2026-12-30 · **Decisions:** [0005](../decisions/0005-light-through-paper.md), [0006](../decisions/0006-four-grounds.md)

Naazhi is one Tamil house. The day hangs on its wall, tools are laid out on its floor, lessons are read from
palm leaf, and planets are outside in the night sky. This page says how to build something that belongs in it.

## Where things live

| What                                                         | Where                                                | Used by           |
| ------------------------------------------------------------ | ---------------------------------------------------- | ----------------- |
| Colours, papers, light, movement and vibration as plain data | [`packages/design`](../../packages/design/README.md) | Web and phone app |
| Kolam geometry: strands, dots and curves as numbers          | [`packages/kolam`](../../packages/kolam/README.md)   | Web and phone app |
| Buttons, choices, switches, the square chart, the page rule  | `packages/ui`                                        | Web               |
| Ground materials and the parts pages share (`.nz-*`)         | `apps/web/src/app/globals.css`                       | Web               |
| The sheet, the wall and the river                            | `apps/web/src/features/paper`                        | Web               |
| Paintings                                                    | [`docs/prompts`](../prompts/README.md)               | Web               |

`packages/design` is the only place a colour is decided. `pnpm --filter @naazhi/design test` fails when ink
cannot be read on its ground.

## Choose a ground

Ask what the reader is doing, then set `data-ground` through `PageHeader` or the page's wrapper.

- **`wall`** when something hangs or is looked up for a date.
- **`floor`** when they enter something and get an answer.
- **`leaf`** when they read more than a few lines.
- **`night`** when the subject is in the sky.

Take colours from the tokens (`bg`, `ink`, `ink-soft`, `gold-bright`, `line`, `kolam`). They change with the
ground and with the light, so a component never asks where it is.

## The daily sheet

- Each weekday has a pigment, in `PAPERS`. Sunday is hibiscus, then pearl, pomegranate, banana leaf, turmeric,
  lotus and jamun.
- The date is cut through the paper and the river shows behind it, lit for the minute.
- **Good time is light.** A slot cut in the paper with lamp light behind it. **Rahu Kalam is ink.** Solid and
  hatched, so it reads without colour.
- The day is the sun's path: an arch from sunrise to sunset with both kinds of time laid on it.
- Both main timings stand above the fold at 320×640 and up, in both languages. They are never only in the river.
- Ordinary numbers. A Tamil numeral may stand beside one, small.
- A special day is a file in `packages/content/content/days`. It can change the pigment, words, picture and
  light. Never write a condition for a festival in a component.

## Controls

| Control                 | Looks like                                       | Use                                     |
| ----------------------- | ------------------------------------------------ | --------------------------------------- |
| `Button` primary        | Lamp light, with an edge that sinks when pressed | One per screen, the thing they came for |
| `Button` outline        | A slot pressed into the ground                   | Anything else worth a button            |
| `Segmented`             | A tray with one lit piece                        | Two to four ways to see the same thing  |
| `Switch`, native select | The material of the ground                       | Settings, cities                        |
| Link                    | Underlined words                                 | Going somewhere                         |

No pills, no cards with hairline borders, no glass, no small capitals above a heading, no rows of identical
tiles. If a group needs a box to be understood, lay it out better first.

## Type

- **Anek** for both languages. Headings are narrow and heavy, body text is regular width.
- Body text is 16 px or more. Nothing a reader needs is under 14 px.
- Tamil runs about a third wider than English. Set `lang-ta:` sizes for large headings.
- Never letter-space Tamil. Never split a Tamil word: a column too narrow for a word is a layout to fix.
- Keep a number with its unit (`\u00a0`), and give both parts of the day when a window crosses noon.

## Movement

Every movement uses a verb from `VERBS` in `@naazhi/design`: **tear**, **draw**, **settle**, **press**,
**breathe**, **drift** or **pass**. With reduced motion each becomes a short fade and nothing loops. Text is
never hidden until it scrolls into view.

## Kolam

`kolamForDate` and `makeKolam` in `@naazhi/kolam` return dots and curves, and `DateKolam` in `@naazhi/ui`
draws them. The same date or name always gives the same drawing. A kolam is drawn on the floor in flour, pricked through paper, or shown while
something loads. It is never a pattern filling an empty space behind text.

## Sacred images

Ranganatha appears only in the river on Ekadasi, as a scene and never on a control, a loader or a share
button. Text never covers the figure. Grahas are shown as planets.

## Before you say a page is done

1. Open it in Tamil first, at 360 pixels wide.
2. Run `pnpm test:e2e -g "fits"`. It reads every page in both languages at 320, 360, 390 and 1440 pixels.
3. Walk it with the keyboard, then with reduced motion on.
4. Read the words aloud. Cut any that a neighbour would not say.

What the earlier looks were, and why they went: [redesign history](redesign-history.md).

<!-- cspell:words Anek Ranganatha grahas -->
