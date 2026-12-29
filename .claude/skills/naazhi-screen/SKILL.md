---
name: naazhi-screen
description: Design or change any screen, control or illustration in Naazhi. Use before adding a page, restyling a component, writing interface words, or adding movement, sound or a kolam.
---

# Make a screen that belongs in the house

1. Read `docs/design/design-system.md`. It is short and it is the authority.
2. Say in one sentence what the reader is doing here. That sentence picks the ground: `wall`, `floor`, `leaf`
   or `night`.
3. Find the object. Every good Naazhi screen is a thing someone in Tamil Nadu has held: a pad of paper, a
   bundle of palm leaves, a red floor with flour on it, a barred window. If you are arranging boxes, you have
   not found it yet.
4. Put the answer first and make it the largest thing. Decoration never pushes an answer below the fold.
5. Build it in Tamil at 360 pixels first, then English, then desktop. On a desktop let the subject fill the
   space. Do not centre a phone column.
6. Use one movement that says what happened, from `VERBS` in `@naazhi/design`. Add its still version for
   reduced motion.
7. Words: say it as you would to a neighbour. No labels above headings, no slogans, no explaining the
   interface. Both `packages/i18n/messages/en.json` and `ta.json` must have the key, and new Tamil goes on the
   list for native review in the pull request.

## Check your work

- `pnpm test:e2e -g "fits"` after `pnpm build`.
- Open `?at=2027-01-18T08:05` (Rahu Kalam running) and `?at=2027-01-15T08:00` (Pongal) in development.
- Look at the screenshot and ask what would make someone show it to their mother. If nothing would, start
  again from step 3.

## Common mistakes

- A row of equal cards. Give things different sizes for a reason, or make a list.
- Text over a painting. Give it paper, or a dark foot.
- Fixing a long Tamil word with a smaller font. Give it more room first.
- Covering overflow with `overflow: hidden`. The check looks for that.
