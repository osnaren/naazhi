# Daily calendar comparison · 28 December 2026

**solar-3 · Chennai · Asia/Kolkata.** This updates the [solar-2 report](solar-review.md). Only the Gowri ordering changed in the calculation. The solar and lunar models remain unchanged. Nalla Neram is still withheld.

## Reading two calendars on the same day

Chrome showed Monday, Parabhava, Margazhi 13 on [Tamil Daily Calendar](https://www.tamildailycalendar.com/tamil_daily_calendar.php) and [AstroTamil](https://astrotamil.in/tamil-daily-calendar/). Naazhi agrees. The first publisher specifies Indian time. AstroTamil specifies Chennai and Lahiri. We did not infer a calculation method for the first publisher.

| Field on 28 December, IST | Tamil Daily Calendar | AstroTamil  | Naazhi      |
| ------------------------- | -------------------- | ----------- | ----------- |
| Sunrise                   | 06:28                | 06:29       | 06:29       |
| Rahu                      | 07:30–09:00          | 07:54–09:19 | 07:54–09:19 |
| Panchami ends             | 21:31                | 14:58       | 14:58       |
| Magam ends                | 22:58                | 16:33       | 16:33       |
| Household morning         | 06:15–07:15          | 06:15–07:15 | Withheld    |
| Household afternoon       | 16:45–17:45          | 15:00–16:00 | Withheld    |

Both show a separate Gowri row. The first publisher's weekday intervals resemble a nominal twelve-hour day. AstroTamil labels its household windows as fixed by weekday, while its explanatory text also mentions the star and lunar day. Monday afternoon differs by 105 minutes. Neither a common morning nor a separate Gowri row resolves the conflict. Do not combine the two windows, derive one from unoccupied segments or apply Indian wall times internationally.

## Seven Chennai dates

Using the previous and next buttons on AstroTamil, we checked 25–31 December 2026. The [regression suite](../../packages/core/src/__tests__/daily-publisher.test.ts) tests all seven sunrise stars, Tamil dates, tithi transitions and 21 starts for Rahu, Yamagandam and Gulikai. All the starts and tithi endings agree to the displayed minute. Six star endings agree exactly at minute resolution. On the 25th the site shows 22:49, Naazhi gives 22:50:12 and the independent Lahiri/Moshier calculation gives 22:50:18. The 90-second tolerance compares against a displayed minute only. No offset was applied.

All seven Soolam directions agree. Tuesday's remedy differs. The app retains the milk convention supported by the [weekday reference](https://pozhudhu.com/tamil/soolam-pariharam/). AstroTamil shows jaggery. The app reports a sunrise rasi for Chandrashtamam, whereas the two sites give different stars. The [tabular civil Hijri check](../guides/foundation-handover.md) gives Rajab 18 for the 28th, one day behind AstroTamil. Do not adjust the epoch to fit one publisher.

## Gowri decision

The previous daytime rotation matches [AstroTamil's daytime table](https://astrotamil.in/gowri-panchangam/). Its night offsets lacked supporting evidence. For one fully specified pair of tables we selected the [Astruza convention](https://astruza.com/gowri-panchangam/) and identified it in both languages. This is an engineering choice among variants. Confirm the preferred regional convention in the household review.

The seven recurring names advance from the weekday's starting name. Visham occupies its own position. The day positions coincide with the Rahu eighths in this table. At night the starting name advances four places among seven and Visham has its own weekday positions. These describe the selected rows only. Split at real sunset, retain the starting weekday through midnight and stop at the following local sunrise. Tests compare all 112 labels, classification and interval continuity.

[Drik's Chennai listing](https://www.drikpanchang.com/tamil/tamil-gowri-panchangam.html?geoname-id=1264527) and [Prokerala Monday](https://www.prokerala.com/astrology/tamil-panchangam/2026-december-28.html) corroborate the Monday order. Compared against the seven Prokerala pages, 111 of 112 labels agree after transliteration. [Saturday night](https://www.prokerala.com/astrology/tamil-panchangam/2026-december-26.html) repeats Soram at the end where Astruza lists Rogam. Both are caution slots. Do not treat a publication's exact start times as fixtures for a different horizon definition.

## Printed January sheets

The [2026 day viewer](https://www.tamildailycalendar.com/tamil_daywise_calendar.php?year=2026&&month=01&&msg=Tamil%20Daily%20Calendar%202026) displays Maha Calendar sheets dated 14 and 15 January. They mark Margazhi 30 and Thai 1 respectively. The [Tamil Nadu Gazette](https://stationeryprinting.tn.gov.in/gazette/2025/52_VI_1_2025.pdf#page=9) lists Pongal on 15 January. Naazhi gives Thai 1 and 2. [Prokerala's ingress](https://www.prokerala.com/astrology/tamil-panchangam/2026-january-14.html) and the independent Lahiri crossing both precede Chennai sunset on the 14th. Retain the astronomical sunset rule. Keep official holidays and printed editions separately sourced. The archive also shows a shortened morning window on the 15th, so a generic one-hour template would lose information.

## Verification and remaining review

The previous engine failed eight tests against the selected ordering and input guards. After the update, 63 core tests passed in each of UTC and America/Los_Angeles. The workspace passed 140 tests and the production build. All 40 Playwright tests passed on port 33908, including the bilingual Monday night label and the warning on solar-2 links. Existing Q01–Q05 and Q07–Q09 remain covered. Q06 is blocked pending a named edition, locality, exception policy, rights and practitioner review. The direct comparison does not resolve the residual 2028 Drik ingress difference.

<!-- cspell:words AstroTamil Astruza Moshier Margazhi Mahacalendar -->
