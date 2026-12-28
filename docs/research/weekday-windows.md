# Two weekday schedules in All India Calendar

<!-- cspell:words Dinamalar Vasan Pambu Aani -->

This extends the [three-publisher comparison](astrology-sources.md). It is a research hypothesis for one publisher in 2026–27. No production behaviour changes.

## Observed rule

Choose ordinary நல்ல நேரம் and கௌரி நல்ல நேரம் independently by weekday. Each listed start lasts 60 minutes. Read the first pair of columns through June 26 and the second pair from June 27 through December 31. These are civil clocks as published, interpreted in IST. The publisher uses broad Tamil period labels, including காலை for Friday's midday Gowri. Preserve the original strings for review.

| Weekday | Early ordinary | Early Gowri  | Late ordinary | Late Gowri   |
| ------- | -------------- | ------------ | ------------- | ------------ |
| Mon     | 06:30, 16:30   | 09:30, 19:30 | 06:15, 16:45  | 09:15, 19:30 |
| Tue     | 07:30, 16:30   | 10:30, 19:30 | 07:45, 16:45  | 10:45, 19:30 |
| Wed     | 09:30, 16:30   | 10:30, 18:30 | 09:15, 16:45  | 10:45, 18:30 |
| Thu     | 10:30, 12:30   | 18:30        | 10:45, 12:15  | 18:30        |
| Fri     | 09:30, 16:30   | 12:30, 18:30 | 09:15, 16:45  | 12:15, 18:30 |
| Sat     | 07:30, 16:30   | 10:30, 21:30 | 07:45, 16:45  | 10:45, 21:30 |
| Sun     | 07:30, 15:30   | 10:30, 13:30 | 07:45, 15:15  | 10:45, 13:30 |

The seven ordinary start values all move to centre a one-hour window inside a fixed 90-minute block counted from 06:00. For example, the 07:30–09:00 block gives 07:45–08:45. In the early table the hour touches one edge of its block. The first daytime Gowri entries share the same shift where present. The second Gowri entries and Thursday evening stay put. This describes a pattern and cannot establish which rule the editor used to select each block.

## Evidence and disconfirmation

- Check [June 26](https://www.allindiacalendar.com/tamil-daily-calendar/2026-06-26) and [June 27](https://www.allindiacalendar.com/tamil-daily-calendar/2026-06-27) in 2026, then [June 26](https://www.allindiacalendar.com/tamil-daily-calendar/2027-06-26) and [June 27](https://www.allindiacalendar.com/tamil-daily-calendar/2027-06-27) in 2027. The switch falls inside Aani in both years. Compare [December 31](https://www.allindiacalendar.com/tamil-daily-calendar/2026-12-31) with [January 1](https://www.allindiacalendar.com/tamil-daily-calendar/2027-01-01).
- In the local library, edges.csv covers three 14-day boundary spans. The monthly file mondays.csv adds first Mondays. The holdout.csv file adds six complete weeks starting February 8, June 15 and August 9 in 2026, April 11, June 15 and October 10 in 2027. After deduplication there are 105 dates. Run `python check-windows.py` in `scratch/almanacs`. Both lists matched all 105, comparing every printed start and end in order on the publisher's 12-hour clock. This test does not independently establish AM or PM. No usable comparison came from the 2025 and 2028 probes.
- Changing only the switch to June 21 misses eight ordinary and six Gowri lists. July 1 misses eight of each. June 26 or 28 misses two of each. Opposite movements on the same day rule out adding a common sunrise offset. No exact solar, climatic or traditional cause was established. A change in the publisher's data source could also explain this.
- [Dinamalar](https://www.dinamalar.com/templenews/117727) distinguishes ordinary good times from the eight day and eight night Gowri periods. [Drik Panchang](https://www.drikpanchang.com/tamil/tamil-gowri-panchangam.html) attributes its table to Pambu. Neither establishes this cutoff. Do not transfer it to Vasan or [AstroTamil](https://astrotamil.in/nalla-neram/). Even in the late table AstroTamil gives 15:00 for Monday's second ordinary start.

Before adding a profile, verify the same weekday pairs in a printed edition, check a leap year, identify midday labels, and document whether the publisher applies place corrections, event exclusions or exceptions.
