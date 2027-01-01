# Printed and computed Rahu Kalam · Note for the calculation work

**Status:** Open question · **Updated:** 2026-12-29

## What was compared

The founder shared photos of two printed daily calendars for **Friday 1 January 2027**. Parts of the text
in the photos are unclear, so only times that read the same in both are used here.

| Row               | Both printed calendars      | Naazhi, Tiruchirappalli     | Naazhi, Chennai             |
| ----------------- | --------------------------- | --------------------------- | --------------------------- |
| Rahu Kalam        | 10:30 to 12:00              | 10:52 to 12:18              | 10:46 to 12:12              |
| Gulikai           | 7:30 to 9:00                | 7:59 to 9:25                | 7:56 to 9:21                |
| Yamagandam        | 3:00 to 4:30                | 3:11 to 4:37                | 3:02 to 4:28                |
| Nalla Neram       | 9:30 to 10:30, 4:30 to 5:30 | 9:15 to 10:15, 4:45 to 5:45 | 9:15 to 10:15, 4:45 to 5:45 |
| Gowri Nalla Neram | 12:30 to 1:30, 6:30 to 7:30 | 12:15 to 1:15, 6:30 to 7:30 | 12:15 to 1:15, 6:30 to 7:30 |

Naazhi's values come from `computeDailyPanchangam` at `98c3c03`.

## Why they differ

- The printed Rahu Kalam, Gulikai and Yamagandam match a fixed day from 6:00 to 18:00 cut into eight
  parts of 90 minutes. Naazhi cuts the real daylight of the city. On this date the difference is about 15
  to 30 minutes.
- Nalla Neram and the first Gowri time are not based on daylight. They come from a weekday table, and the
  printed table is not the one Naazhi uses.

## What needs deciding

The founder left this to the calculation work. The daily sheet shows whatever that work decides.

1. Which Rahu Kalam is the main one, and is the other shown beside it with a short reason?
2. Is there a printed edition whose weekday table for Nalla Neram and Gowri should be offered?
3. If both are kept, the reading needs the method for each value, so the sheet, week, share text and
   lesson all say the same thing. See the [calendar contract](../architecture/calendar-contract.md).

Until then the sheet shows Naazhi's current reading and says that printed calendars can differ.

## Also for the calculation work

- **Ekadasi can be named a day early.** On 18 January 2027 in Chennai the thithi at sunrise is Dasami and
  Ekadasi begins at 10:27, yet the household rule names that day. The sheet therefore says "Ekadasi from
  10:27". Many families keep the day whose sunrise falls in Ekadasi, the 19th.
- **The sheet shows the thithi and star of this minute**, and changes them when they end. A date other than
  today shows those at sunrise. If the reading should offer both, both need names.

<!-- cspell:words Dasami thithi Gulikai Yamagandam Gowri Tiruchirappalli -->
