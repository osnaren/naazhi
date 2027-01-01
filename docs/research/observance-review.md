# Tamil calendar discovery and observance audit

<!-- cspell:words muhurtas Sarva Muhurtha Chinthamani Trayodashi Pradosham Aparahna Aippasi Karthigai Tharapalan Tarabalam Vasan naazhigai Dinamalar Vetri -->

<!-- cspell:words Dvadashi Dharmasindhu Mihira Vaishnava Srirangam -->

## Monthly fasts in solar-6

This supersedes the solar-5 sunrise labels below. Computation is local, with no runtime lookup. Date labels express one convention. They do not prescribe fasting, worship hours or breaking a fast.

| Calendar and comparison                                                                                       | Matched | City-years                                                       |
| ------------------------------------------------------------------------------------------------------------- | ------: | ---------------------------------------------------------------- |
| [Sankatahara](https://www.drikpanchang.com/vrats/sankashti-chaturthi-dates.html?geoname-id=1264527&year=2027) | 101/101 | Chennai, Delhi and New York 2026–27, London and Sydney 2026      |
| [Vinayaka](https://www.drikpanchang.com/vrats/vinayaka-chaturthi-dates.html?geoname-id=1264527&year=2027)     |   61/61 | Chennai 2026–27, New York, London and Sydney 2026                |
| [Skanda Sashti](https://www.drikpanchang.com/vrats/skanda-sashti-dates.html?geoname-id=1264527&year=2027)     |   48/48 | Chennai 2026–27, London and Sydney 2026                          |
| [Household Ekadasi](https://www.drikpanchang.com/vrats/ekadashidates.html?geoname-id=5128581&year=2028)       | 245/245 | Chennai, Delhi and London 2026–27, New York 2026–28, Sydney 2026 |

Compared every civil day, including non-events. No extra dates against the selected reference. The first 23 tables informed development. Delhi 2027 for Sankatahara and Ekadasi, London 2027 and New York 2028 for Ekadasi were additional checks. Local artifacts in scratch/almanacs include fast.json, fast.cjs and holdout.log. Run the script from packages/core using Node with --no-experimental-strip-types. The Ekadasi reference keeps the first of consecutive published alternatives.

- Sankatahara uses the first moonrise from sunrise up to the next sunrise, including after midnight. Compare the preceding day. When both moonrises qualify use the first, when neither qualifies use the second. Withhold if either rise is missing. [Dharmasindhu discussion](https://mihira.app/blog/moonrise-vrat-tithi) contradicts the Tamil Google AI Mode answer on the neither case. The text takes precedence.
- Vinayaka uses the middle fifth of daylight. Longer overlap, earlier tie and earlier day between windows are empirical choices requiring review. New York March 21, 2026 has no overlap, so the engine returns no puja window.
- Skanda selects the first daylight touching waxing Sashti, including the transition from Panchami. [Tamil Sashti list](https://freetamiljathagam.in/sashti) is a comparison lead. The monthly rule alone cannot identify the annual six-day festival.
- Household Ekadasi checks the next sunrise for Dvadashi. If that tithi is skipped at sunrise, use the day before the Ekadasi sunrise. This reconstructs a publisher convention. [Vaishnava practice](https://shastrapanchangam.com/en/ekadashi/) needs a separate predawn test and exceptions. The [Tamil 2027 list](https://nammatamilcalendar.com/festivals/2027/ekadashi/) shares only 23 of 25 dates. It includes January 19 and March 3 where our unmatched dates are January 18 and July 29. It lists both March 3 and 4. Do not silently combine lists. Treat [Srirangam temple events](https://srirangaminfo.com/Srirangam-Vaikunda-Ekadasi.php) separately.

## Yearly festivals

`packages/core/src/festivals.ts` finds ten festivals in any year. A day file matches them by id, so no festival is tied to a typed date. The lunar month is named by the rasi of the Sun at its opening new moon, and an extra month is skipped.

| Festival            | Rule                                                               | Checked against                                                                                |
| ------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Thai Poosam         | Poosam at sunrise, beside the full moon of Thai                    | Government holidays 2022 to 2027, all six                                                      |
| Mahashivaratri      | Waning Chaturdasi at midnight, before the Maasi new moon           | ePanchang 2026 to 2050, all 25                                                                 |
| Panguni Uthiram     | Uthiram at sunrise, beside the full moon of Panguni                | Palani 2022 and 2023, published calendars 2026 to 2028                                         |
| Krishna Jayanthi    | Waning Ashtami at dusk, after the Aadi new moon                    | Government holidays 2022 to 2027, all six                                                      |
| Vinayagar Chaturthi | Waxing Chaturthi at midday, after the Aavani new moon              | Government holidays 2022 to 2027, five of six, and ePanchang 2026 to 2050, all 25              |
| Ayudha Pooja        | Waxing Navami in the afternoon, after the Purattasi new moon       | Government holidays 2022 to 2027, all six                                                      |
| Vijayadasami        | The day after Ayudha Pooja                                         | Government holidays 2022 to 2027, all six                                                      |
| Deepavali           | Waning Chaturdasi at sunrise, before the Aippasi new moon          | Government holidays 2022 to 2027, all six, and ePanchang 2026 to 2050, all 25                  |
| Karthigai Deepam    | Karthigai half an hour after sunset, beside that month's full moon | The lamp at Tiruvannamalai in 2022, 2023, 2025 and 2026, published calendars for 2027 and 2028 |
| Vaikunta Ekadasi    | The waxing Ekadasi of Margazhi                                     | Published calendars for 2027 (none) and 2028 (two)                                             |

Three points need a person:

- **Vinayagar Chaturthi 2023:** the government first named 17 September and then the 18th. The thithi and ePanchang give the 19th. The rule keeps the 19th.
- **Ayudha Pooja 2028:** published calendars are split between 26 and 27 September. The rule gives the 26th. The government order for 2028 will settle it.
- **Thai Poosam and Krishna Jayanthi:** ePanchang looks at sunrise only and differs from the government in some years (Thai Poosam 2024 and 2027, Krishna Jayanthi 2023). The government's date wins.

Sources: the Tamil Nadu public holiday orders for [2024](https://www.tn.gov.in/sites/default/files/public_e_692_2023.pdf), [2025](https://cdnbbsr.s3waas.gov.in/s3b5f1e8fb36cd7fbeb7988e8639ac79e9/uploads/2025/01/2025010235.pdf) and [2026](https://www.tn.gov.in/sites/default/files/public_e_708_2025.pdf), Gazette Extraordinary 437 for 2027, and the year pages of [ePanchang](https://www.epanchang.com/deepavali-2028).

## Further calculation work

The core exposes birth placements, rising longitude and [D9 divisions](https://lotusastro.com/learn/how-to-calculate-navamsa-chart) using the existing sidereal model and mean nodes. The [starting dasa balance](https://tarashastra.com/learn/birth-nakshatra-vimshottari-dasha) comes from the fraction of the birth star remaining. Each [subperiod](https://antardasha.com/calculators/vedic-dasha/) uses the next lord's weight divided by 120, starting with the major lord. Results span nine major periods from the start of the birth period. Negative years precede birth. An edition must define year length before showing civil dates. Review ascendant accuracy near polar latitudes and sign boundaries before publication.

The eclipse query distinguishes a [local Madrid solar event](https://www.timeanddate.com/eclipse/in/spain/madrid?iso=20260812) from the [global March lunar maximum](https://www.timeanddate.com/eclipse/lunar/2026-march-03). Global peak says nothing about local visibility. Jupiter and Saturn sign changes use six-hour samples and one-second bisection over at most 366 days. A brief reversal inside one sample could be missed. Numerical resolution is not physical accuracy.

These are private-input, in-memory core functions without new screens or storage. Outstanding work includes independent ephemeris validation, civil birth-time ambiguity, reviewed porutham and naming tables, purpose-specific muhurtham exclusions, temple calendars, regional festivals, Vakya lunar data and edition-specific fasting exceptions. Do not derive interpretations or relationship scores from these astronomical tests.

## Implemented evening rule (solar-5)

The daily sheet uses `pradosham-evening-1`. Compare Trayodashi in either half with the first fifth of the actual local night, measured from sunset to next sunrise in elapsed milliseconds. Intervals exclude their end. Prefer the longer overlap among adjacent evenings, then the later evening on a tie. When Trayodashi fits entirely between windows, select the later day with a null overlap. Withhold when required solar events are unavailable. Never present the overlap as a prescribed worship time.

[Shastra Panchangam](https://shastrapanchangam.com/en/pradosham/) supports the neither-evening fallback and describes roughly 144 minutes. It does not establish our proportional window or a universal minimum overlap. The longer-overlap preference is an empirical choice. [AstroTamil in Tamil](https://astrotamil.in/blog/pradosham-viradham-vilakkam/) discusses worship **before** sunset. Do not mix that guidance into this date rule. Tamil Google AI Mode served only as a discovery aid. Obtain edition-specific review before attributing this method to Vasan or Vakya.

Compared every local civil date with Drik Panchang under UTC and America/Los_Angeles hosts. Both runs matched 224 of 224 with no extras across 3,286 days. The three dates recovered by the fallback were New York 2026-08-10 and 2028-02-08 and Sydney 2026-12-22. This checks one publisher's dates, without validating minute boundaries.

- [Chennai 2027](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=1264527&year=2027) matched 25 dates.
- [Chennai 2026](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=1264527&year=2026) matched 25 dates.
- [London 2026](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=2643743&year=2026) matched 25 dates.
- [New York 2028](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=5128581&year=2028) matched 25 dates.
- [New York 2026](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=5128581&year=2026) matched 24 dates.
- [New York 2027](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=5128581&year=2027) matched 25 dates.
- [Sydney 2026](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=2147714&year=2026) matched 25 dates.
- [Delhi 2027](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=1261481&year=2027) matched 25 dates.
- [Delhi 2026](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=1261481&year=2026) matched 25 dates.

Local audit artifacts under `scratch/almanacs` include `annual.cjs`, `final-UTC.log` and `final-annual.log`. The third sitemap pass attempted 198 pages and indexed 193 with headings across 12 hosts in `third-index.csv`. Of those, 138 had over 200 Tamil characters. Indexing does not imply editorial review.

### Other Chennai dates in 2026

Exact intersections below compare sunrise markers to publication dates. They measure the risk of substituting one for the other. Retain existing IDs for compatibility. The sheet now identifies the sunrise basis in both languages.

| Reference                                                                                                     | Sunrise markers | Published | Shared | Separate rule to investigate                                   |
| ------------------------------------------------------------------------------------------------------------- | --------------: | --------: | -----: | -------------------------------------------------------------- |
| [Sankatahara](https://www.drikpanchang.com/vrats/sankashti-chaturthi-dates.html?geoname-id=1264527&year=2026) |              14 |        13 |      5 | Local moonrise, including absent moonrise                      |
| [Vinayaka](https://www.drikpanchang.com/vrats/vinayaka-chaturthi-dates.html?geoname-id=1264527&year=2026)     |              10 |        12 |      9 | Midday coverage                                                |
| [Skanda](https://www.drikpanchang.com/vrats/skanda-sashti-dates.html?geoname-id=1264527&year=2026)            |              24 |        12 |      7 | Waxing half and Panchami conjunction                           |
| [Ekadasi](https://www.drikpanchang.com/vrats/ekadashidates.html?geoname-id=1264527&year=2026)                 |              24 |        28 |     23 | Separate community calendars and next-day breaking of the fast |

[Ganesh Chaturthi](https://www.drikpanchang.com/festivals/ganesh-chaturthi/ganesh-chaturthi-date-time.html?year=2026&geoname-id=1264527) provides a regression case. Chaturthi began at 07:06 IST on September 14. The midday festival fell that day while the sunrise marker appeared September 15. Keep annual festivals distinct from monthly fasts. For Tamil learning content compare [Sashti](https://astrotamil.in/blog/sashti-viradham-murai/) and [Ekadasi](https://astrotamil.in/blog/ekadasi-viradham-murai/) separately from astronomical date selection.

Verification included 110 core tests in each host zone, 26 workspace tasks, production build and 24 desktop and phone foundation checks including the October 23–24 sheet transition.

## Historical sunrise audit before solar-5

The daily sheet consumes the core observance list. At ce06af5 the core passes the sunrise tithi to detectSpecialObservances, which selects indices 12 and 27. [Drik Panchang Chennai 2026](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=1264527) describes a local evening criterion. The [2027 table](https://www.drikpanchang.com/vrats/pradoshdates.html?geoname-id=1264527&year=2027) provided a second year after selecting the candidate. Compare exact local dates, including both lunar halves.

| Chennai year | Reference dates | Current matches | Current omissions | Current extras | Longer overlap matches |
| ------------ | --------------: | --------------: | ----------------: | -------------: | ---------------------: |
| 2026         |              25 |              10 |                15 |             14 |                     25 |
| 2027         |              25 |              12 |                13 |             14 |                     25 |

A sunset snapshot matched 23 in 2026. Taking the first overlapping evening matched 24 but chose January 15 instead of January 16. Trayodashi starts late on the 15th. On June 12 it starts after sunset and ends before the next sunset. On April 28 it starts shortly after sunset and extends into the following evening. [Vetri](https://vetricalendar.com/events/sirappu-naatkal/pradosham) and [Namma Tamil Calendar](https://nammatamilcalendar.com/festivals/2026/pradosham/) list April 29. Drik gives April 28. Preserve that disagreement in tests.

**Candidate only.** Take the first fifth of the elapsed local night from sunset to next sunrise. Intersect it with Trayodashi. If both evenings qualify, choose the greater overlap, preferring the later evening on equality. [One published discussion](https://shastrapanchangam.com/en/pradosham/) describes three muhurtas and a qualification on unequal coverage. The experiment approximates that duration and omits the qualification. [Another tradition](https://navapanchangam.com/learn/nirnaya/maha-pradosham-step-by-step) gives different priorities. Agreement on dates cannot verify exact worship windows, ties or a universal rule.

The local script reads the existing core's sunset and next sunrise from the hora slots and bisects changes in lunar elongation to 100 ms. It assumes at most one crossing per short window. It includes the adjacent dates outside each year. Run `node --no-experimental-strip-types ../../scratch/almanacs/pradosham.cjs 2026` from `packages/core` with Node 24, then repeat for 2027. UTC and America/Los_Angeles host runs gave identical CSV hashes per year. Asia/Kolkata reproduced both matches. The prototype is limited to these years and Chennai.

Before changing behaviour, test an independently selected third year, contrasting latitudes, a clock change, repeated and missing sunsets, both evenings with similar overlap and alternate sunrise definitions. Ask a reviewer to confirm the minimum usable overlap, geographic scope and edition. For FR-04 show the actual tithi interval, local observation window, overlap and source. Distinguish a sunrise label from an observance decision in every export.

## Other gaps and proposed checks

- **திதி and family remembrance.** [Tamil guide](https://myiyer.com/ta/sraddham-tithi-calculation/) uses the Tamil month, lunar half and afternoon occupancy for one convention. Keep Aparahna, sunrise and evening decisions independent. Test two eligible afternoons and neither. Avoid storing names or dates by default.
- **தாராபலம் and event planning.** [Tamil worked method](https://thirukanithapanchangam.com/tharapalan-calculator-in-tamil/) counts inclusively from birth star to event star, wrapping after 27. For one-based stars use `((event - birth + 27) % 27) % 9 + 1`. Cases 27→1, 1→9 and 1→1 yield 2, 9 and 1. Keep the source's favourable classes 2, 4, 6, 8 and 9 separate from marriage compatibility and Moon sign checks. Recompute at a star change within a proposed event. Never combine two people's results into an unexplained score.
- **House construction.** [Vetri's Tamil guide](https://vetricalendar.com/muhurtham/vaasthu-naatkal) distinguishes the permitted start period from a preferred final 36 minutes. Ask whether the user needs to begin or complete an activity. Do not transfer construction rules to house entry or weddings.
- **Three clocks.** [Hora](https://www.jathakaporutham.com/hora) divides each day and night into twelve, consistent with core structure. Compare it with the eight Gowri divisions and [two weekday lists](weekday-windows.md) in a lesson. Google AI Mode in Tamil provided no printed evidence for the June 27 cutoff when asked to hold the weekday constant. The Vasan schedules remain unverified.
- **கரிநாள்.** [Dinamalar](https://temple.dinamalar.com/news_detail.php?id=45421) lists Aippasi 6 and mentions the first Monday in Karthigai. The core includes Aippasi 20 and has no weekday argument for this rule. Check the edition and possible transcription errors before changing the table. Record exceptions by source.
- **Tamil learning.** [Tamil Virtual Academy](https://www.tamilvu.org/ta/tdb-titles-cont-inscription-html-panchangam-280426) is a lead for a lesson on reading historical inscriptions. [Sarva Muhurtha Chinthamani](https://www.panuval.com/tamil-sarva-mugoortha-chinthamani-10000658) is a catalogue lead only. Obtain a page and edition before adopting any rule.

## Coverage

The second local index in `scratch/almanacs/second-index.csv` excludes the first 255 URLs. Of 324 additional requests, 319 returned headings or titles and over 400 text characters after filtering common error pages, across 13 hosts. Of those, 232 contained over 200 Tamil characters. This is an automated sample with selective close reading above. Repeated templates, multilingual pages and navigation still affect counts. The original [roadmap discovery](roadmap-discovery.md) remains the broader feature inventory.
