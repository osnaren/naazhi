# Chennai calendar methods and the two good-time rows

Historical comparison. See [native implementation](native-vakya.md) for current coverage and the removal of the publisher widget.

<!-- cspell:words Rashtriya karana -->

Reviewed 28 December 2026 in Chrome. All comparison times use IST. See the [first comparison](daily-publisher-review.md) for the daylight and solar checks.

## Which method does each publisher use?

[AstroTamil](https://astrotamil.in/tamil-daily-calendar/) identifies Chennai, Thirukanitham and Lahiri in its FAQ. See its [method comparison](https://astrotamil.in/blog/thirukanitha-vakya-panchangam-veruppadu/). The [Tamil Daily Calendar sheet](https://www.tamildailycalendar.com/tamil_daily_calendar.php) and [about page](https://www.tamildailycalendar.com/aboutus.php) did not identify a method. Its printed Maha Calendar times are consistent with **Vakya**. The publisher would need to confirm the edition and basis. The two publishers of similar times may share upstream data.

The first column of times comes from the [printed viewer](https://www.tamildailycalendar.com/tamil_daywise_calendar.php?year=2026&&month=01&&msg=Tamil%20Daily%20Calendar%202026). Each date links to the corresponding Namma Calendar page. Compare its labelled Vakya row. The last column is Naazhi's own calculation.

| 2026 tithi end                                                     | Tamil Daily Calendar | Namma Vakya | Naazhi Thirukanitham |
| ------------------------------------------------------------------ | -------------------- | ----------- | -------------------- |
| [Jan 5](https://nammacalendar.com/panchangam/chennai/2026-01-05/)  | 13:24                | 13:24       | 09:56                |
| [Jan 12](https://nammacalendar.com/panchangam/chennai/2026-01-12/) | 15:35                | 15:37       | 12:43                |
| [Jan 14](https://nammacalendar.com/panchangam/chennai/2026-01-14/) | 19:43                | 19:44       | 17:53                |
| [Jan 15](https://nammacalendar.com/panchangam/chennai/2026-01-15/) | 21:45                | 21:49       | 20:16                |
| [Dec 28](https://nammacalendar.com/panchangam/chennai/2026-12-28/) | 21:31                | 21:32       | 14:58                |

The print and Vakya star endings also agree within two minutes for Poosam on January 5, Swathi on January 12 and Magam on December 28. Thai 1 falls on January 15 in print and January 14 in Naazhi. A constant time shift would fail across these dates.

Check the first tithi and star transitions against AstroTamil on [Jan 14](https://astrotamil.in/panchangam/14-january-2026/), [Jan 15](https://astrotamil.in/panchangam/15-january-2026/), [Nov 14](https://astrotamil.in/panchangam/14-november-2026/), [Dec 21](https://astrotamil.in/panchangam/21-december-2026/) and [Dec 24](https://astrotamil.in/panchangam/24-december-2026/). Tests allow two minutes and preserve next-day dates. December 24 also has a second tithi ending before next sunrise. The current summary returns the first end only.

## Independent government comparison

The [IMD Rashtriya Panchang](https://packolkata.imd.gov.in/panchang/ta) displayed 28 December 2026 in Chrome. Check the displayed date before using a cached result. Naazhi matched all four first transition times to within 90 seconds of IMD's minute in IST. Panchami and the corresponding karana ended at 14:59, Magha at 16:33 and yoga at 17:55 in IMD. The web summary in Naazhi drops seconds, so Panchami displays 14:58.

Use the [Sun transits](https://packolkata.imd.gov.in/panchang/en/transist_rasis) for the instant and the Tamil Nadu tab of [Regional Calendars](https://packolkata.imd.gov.in/panchang/en/regional-calendars) for the date. All twelve crossings from April 2026 to March 2027 fell within the existing 90-second bracket. All twelve Chennai day-one dates matched. The July, October, November and January crossings precede the regional month start by one civil day. In particular, Makara at 21:10 IST on January 14 precedes Thai 1 on January 15, 2027. This edition cannot settle the April 2028 residual.

The [IMD explanation](https://packolkata.imd.gov.in/panchang/en/explanation) confirms 12° lunar elongation steps for tithi, 6° for karana and 27 equal divisions for the sidereal Moon and the sum of sidereal Sun and Moon longitudes. It distinguishes variable ayanamsa for sign transits from other calendars. The national and uniform solar date columns are unsuitable for Tamil day numbers. The daily rise and set refer to India's central station, with upper-limb visibility. Use city-specific tables for horizon events. We found no rule for either good-time row in these sections.

## Verification

The workspace check passed with 145 tests before the 13 IMD cases. The expanded core suite passed 81 tests each with UTC and America/Los_Angeles as host zones. The production rebuild generated 234 pages and all 44 desktop and phone tests passed. An additional live 390-pixel Chromium check caught a blocked widget data request that the test double missed. Retaining the publisher's own origin inside the cross-origin sandbox restored its city lookup. The live card then showed Chennai and December 28 in both languages. The ordinary row was visible in both.

## Read the labels independently

| Printed row                       | Dec 28, Monday              | Jan 15, Thursday            |
| --------------------------------- | --------------------------- | --------------------------- |
| நல்ல நேரம் · Nalla Neram            | 06:15–07:15 and 16:45–17:45 | 10:30–11:00 and 13:00–13:30 |
| கௌரி நல்ல நேரம் · Gowri Nalla Neram | 09:15–10:15 and 19:30–20:30 | 18:30–19:30 only            |

On January 5 and 12, also Mondays, the printed morning windows start at 06:30 and 09:30 respectively for ordinary and Gowri. [AstroTamil's weekday table](https://astrotamil.in/nalla-neram/) gives Monday afternoon 15:00–16:00 for ordinary Nalla Neram. Its December 28 Gowri pair agrees with print. Matching one row cannot validate the other. The [full Gowri schedule](https://astrotamil.in/gowri-panchangam/) divides day and night into eight parts each. Neither printed row is interchangeable with that schedule or with Abhijit.

## Implementation and review boundary

Today keeps local Thirukanitham (solar-3) as the only calculation and export provider. Selecting Vakya (namma-1) opens an attributed Chennai reference. The URL retains method, city, view and pin. The revision describes the integration, as the publisher may update its values. Dated links cover 2026 and 2027, sampled through [Jan 1](https://nammacalendar.com/panchangam/chennai/2027-01-01/), [Apr 14](https://nammacalendar.com/panchangam/chennai/2027-04-14/) and [Dec 31](https://nammacalendar.com/panchangam/chennai/2027-12-31/). Availability depends on the publisher.

Only an explicit request on Chennai today loads the [official widget](https://nammacalendar.com/panchangam-widget/). It receives city and language and can see the network address. Check its own date. The card shows ordinary Nalla Neram. Use the full page for the separate Gowri row and check the method heading there. See the [publisher's comparison](https://nammacalendar.com/vakya-vs-thirukanitham/) and [terms](https://nammacalendar.com/terms/). No bulk import or redistribution.

Q06 remains blocked for calculated times. For each row, obtain a named edition, reuse rights, weekday and seasonal rules, exclusions, treatment of missing windows, locality and rounding, then independently validate examples including a single evening entry. For native Vakya also require reviewed epoch, correction tables, solar month boundary and lunar transition fixtures. A [Vakya chart project](https://github.com/coderganesh/tamil-astrology-rasi-chart) needs scope and license review before reuse. A planetary chart alone cannot establish either printed row.
