# Design system

**Status:** Built · **Updated:** 2027-01-01 · **Decisions:** [0005](../decisions/0005-light-through-paper.md), [0006](../decisions/0006-four-grounds.md), [0008](../decisions/0008-sacred-things-are-not-signs.md)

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

## The river

- `river/scene.ts` decides where everything stands, and both painters use it: `river.ts` moves it with WebGL,
  `still.ts` shows the same paintings standing still where WebGL is missing. Change a place there, never twice.
- The scene gives way to the controls. They are at the bottom on a phone, on the left on a wide or low screen,
  and nobody's feet, face or lamp goes behind them.
- Every lamp the visitor lights is seen and counted, also when nothing moves.
- The kolam is the day's own, drawn line by line into the stone's perspective at the screen's sharpness, never as
  a picture laid flat. Stone round it stays darker, so white flour reads at any hour.
- A river at rest is always as sharp as the screen. A slow phone may soften it while something moves, and never
  below one painted pixel for one CSS pixel.
- Light lies in streaks on water only. On stone it is a faint warmth, in the paintings too.
- Controls at the side stand in dusk that fades out into the picture. No panel, no edge.
- Its slider is the day told flat: a stroke for each hour, light for good time, hatched ink for Rahu Kalam. The
  sun is what you drag, or a lamp after dark.
- The keyboard stays inside while it is open, then goes back to what opened it.

## Controls

| Control                 | Looks like                                       | Use                                     |
| ----------------------- | ------------------------------------------------ | --------------------------------------- |
| `Button` primary        | Lamp light, with an edge that sinks when pressed | One per screen, the thing they came for |
| `Button` outline        | A slot pressed into the ground                   | Anything else worth a button            |
| `Segmented`             | A tray with one lit piece                        | Two to four ways to see the same thing  |
| `Switch`, native select | The material of the ground                       | Settings, cities                        |
| Link                    | Underlined words                                 | Going somewhere                         |
| The four places         | A stroke of ink under the open one               | The bar at the bottom of a phone        |

No pills, no cards with hairline borders, no glass, no small capitals above a heading, no rows of identical
tiles. If a group needs a box to be understood, lay it out better first.

## Type

- **Anek** for both languages. Headings are narrow and heavy, body text is regular width.
- Body text is 16 px or more. Nothing a reader needs is under 14 px.
- Tamil runs about a third wider than English. Set `lang-ta:` sizes for large headings.
- Never letter-space Tamil. Never split a Tamil word: a column too narrow for a word is a layout to fix.
- Readers set their letters larger, up to double. `html[data-letters]` is then `large` or `huge`: stack what
  stood side by side, let it scroll, and keep spacing in pixels. A single word that is still wider than the
  screen is set a little smaller by `fitLongWords`, never cut.
- Keep a number with its unit (`\u00a0`), and give both parts of the day when a window crosses noon.

## Movement

Every movement uses a verb from `VERBS` in `@naazhi/design`: **tear**, **draw**, **settle**, **press**,
**breathe**, **drift** or **pass**. With reduced motion each becomes a short fade and nothing loops. Text is
never hidden until it scrolls into view.

## Kolam

`kolamForDate` and `makeKolam` in `@naazhi/kolam` return dots and curves, and `DateKolam` in `@naazhi/ui`
draws them. The same date or name always gives the same drawing. A kolam is drawn on the floor in flour, pricked through paper, or shown while
something loads. It is never a pattern filling an empty space behind text.

## Drawings

- **Palm-leaf drawings** open the twelve lessons and lead from each tool to its lesson (`LessonPlate`,
  `LessonDoor`). They are drawn in code with the parts in `components/illustrations/ink/kit.tsx`: one lamp-black
  line, hatching, and four mineral colours a hair out of place. A new lesson needs one.
- **Stars are where they are.** `star-figures.ts` holds the real positions of the 27 star groups. Draw a
  nakshatra from it, never from imagination.
- **Shared pages have a picture each**, in both languages, printed from the page itself by
  `pnpm --filter @naazhi/web cards`. Run it after changing a title, a description or a drawing, and add a new
  page to `lib/seo/cards.json`.

## Sacred things

- A sacred figure is shown whole, with nothing in front of it, or not at all. Ranganatha appears only in the
  river on Ekadasi and in the picture under that day's sheet, never in the cut-out date.
- No thali, thread, kungumam or vibhuti as a sign for anything. No lit lamp, bell or deity on a control, a
  loader or a share button. Grahas are shown as planets.
- No tool gives a verdict on a person or a marriage. Say what the tradition looks at, and leave the choice to
  the family.

## Before you say a page is done

1. Open it in Tamil first, at 360 pixels wide.
2. Run `pnpm test:e2e -g "fits"`. It reads every page in both languages at 320, 360, 390 and 1440 pixels, and
   again with letters at 130% and 200%. Add a new page to `PAGES` in `e2e/fit.ts`.
3. Run `pnpm --filter @naazhi/web weight` after a build. It fails when a page's scripts pass their limit.
4. Walk it with the keyboard, then with reduced motion on.
5. Read the words aloud. Cut any that a neighbour would not say.

What the earlier looks were, and why they went: [redesign history](redesign-history.md).

<!-- cspell:words Anek Ranganatha grahas -->
