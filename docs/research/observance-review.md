# Tamil calendar discovery and observance audit

<!-- cspell:words muhurtas Sarva Muhurtha Chinthamani Trayodashi Pradosham Aparahna Aippasi Karthigai Tharapalan Tarabalam Vasan naazhigai Dinamalar Vetri -->

## Which evening is பிரதோஷம்?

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
