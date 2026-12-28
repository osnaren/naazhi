# Reading Vasan alongside other Tamil almanacs

<!-- cspell:words Vasan Aippasi Manohar Sringeri Pambu ayanamsa shraddha vinadi Sukarma Siddhanta ahargana Chithirai Karthigai -->

## Which book is this?

The [cover](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083.webp) and [title page](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083b.webp) identify the 2026–27 edition as **வாசன் சுத்த திருக்கணித பஞ்சாங்கம்**. The cover credits N. S. Manohar, names Chennai as the reference and mentions place corrections. [Vasan Book House, Chennai](https://www.exoticindiaart.com/book/details/parabava-varushathiya-vasan-sutha-thirukkanidha-panchangam-2026-2027-tamil-hcf083/) is the publisher. [The previous year's listing](https://www.udumalai.com/vasan-suththa-thirukkanitha-panjaaggam.htm) has the same method in its title. Confirm the year and format before attributing any specific table to another copy.

Google AI Mode in Tamil and English led to the retailer. Its follow-up missed the page previews. The printed evidence above takes precedence. Searches for a publisher or library PDF did not establish a public full copy. The linked previews are sufficient for a limited comparison. No scans are bundled.

## What varies between panchangams?

- **திருக்கணிதம் (Drik)** uses astronomical positions. The [IMD explanation](https://packolkata.imd.gov.in/panchang/en/explanation) defines a reproducible reference for the five limbs. The national almanac has its own day and regional calendar conventions. Vasan is a particular publication in this family.
- **வாக்கியம் (Vakya)** uses traditional tabulated rules. A solar method can accumulate prescribed month durations from a year start. Lunar work also needs the epoch, lunar sequence and corrections. Compare the [Sringeri Tamil PDF](https://www.sringeri.net/assets/documents/panchangam/2026-27_Paraabhava_Tamil_Panchangam_1774851084472.pdf) and the [Pambu collection](https://giri.in/products/shuddha-vakya-panchangam-pambu-vol-iii-1997-2022-tamil). Each edition needs independent checks. See [native calculation evidence](native-vakya.md).
- **சூரிய சித்தாந்தம் (Surya Siddhanta)** is a classical astronomical source. [Basics of Panchanga, page 9](https://multifaiths.com/pdf/Panchang.pdf#page=9) distinguishes its solar durations from the Vakya values. Require a specific text, parameters and worked examples before offering another method.
- **Observance rules** select which day to mark for a purpose. Vasan [page 37](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083f.webp) gives separate Drik and Vakya shraddha tithi columns alongside festivals. The main table remains Drik. A shraddha entry alone cannot supply the lunar transition time.
- **Household schedules** are a separate choice. The samples do not establish Vasan's ordinary நல்ல நேரம் or கௌரி நல்ல நேரம். Keep [AstroTamil's two lists](https://astrotamil.in/nalla-neram/) attributed separately from the full Gowri cycle. Do not infer either list from the book's title.

## How to read the five limbs

Use the local sunrise for the starting reading. Let S and M be the sidereal Sun and Moon longitudes in degrees at the same instant. Wrap each expression into [0°, 360°) before dividing. Take the integer part for a zero-based index and find the next boundary in time by advancing both bodies.

| Limb     | Rule                                              |
| -------- | ------------------------------------------------- |
| வாரம்     | Weekday of the sunrise that starts the reading    |
| திதி     | (M − S) / 12°                                     |
| கரணம்     | (M − S) / 6°, then apply the karana name sequence |
| நட்சத்திரம் | M / 13°20′                                        |
| யோகம்     | (M + S) / 13°20′                                  |

A common ayanamsa cancels in the difference, enters the star once and the yoga twice. Changing it to fit one column also affects solar ingress. On [page 56](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083g.webp), October 23 gives 209°36′ and 185°22′ for the Sun, 348°59′ and 324°45′ for the Moon. Both tropical minus sidereal differences are 24°14′ at printed precision. This cannot identify the exact ayanamsa model.

## Aippasi 2026 comparison

The [follow-up audit](yoga-audit.md) explains the first yoga discrepancy through clock conversion and checks two additional endings.

At revision 8a3f34c, call `computeDailyPanchangam` with each ISO date from October 18 through November 16 using the default Chennai coordinates. Round each first `endsAt` to the nearest minute in Asia/Kolkata. Compare to [page 36](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083e.webp) in sunrise order, carrying post-midnight events to the next civil date. Differences below are engine minus print. This checks the core result before UI formatting.

| Field      | Result over 30 rows                                                                                                                                                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tamil date | All 30 match Aippasi 1–30. [Page 56](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083g.webp) also puts Karthigai 1 on November 17. [Page 69](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083h.webp) puts Thai 1 on January 15 and Chithirai 1 on April 14 in 2027. |
| Tithi      | 29 within one minute. November 7 is nine minutes later.                                                                                                                                                                                                                                                             |
| Star       | All 29 timed rows within one minute. Both have no end on November 8 before next sunrise.                                                                                                                                                                                                                            |
| Yoga       | All 29 timed rows are 35–43 minutes later. Both have no end on November 14 before next sunrise.                                                                                                                                                                                                                     |

Three checks explain why the differences need separate treatment.

1. October 18 gives 08:29 for tithi in both, 12:50 against 12:49 for the star and 23:21 against 23:56 for Sukarma yoga. [Anugraham](https://anugrahamdaily.com/en/panchangam/2026-10-18) also gives 23:56. Check another Vasan year and the publisher's yoga instructions before attributing the systematic difference to any formula.
2. November 7 prints 10:39 but also 11 naazhigai and 39 vinadi. At 06:08 sunrise, adding 11 × 24 minutes and 39 × 24 seconds yields 10:47:36. [A second calendar](https://www.tamil.panchangam.org/dailypanchangam.php?date=2026-11-07) gives that sunrise and a 10:48 end, matching the engine. Flag a possible misprint for review.
3. October 27 has tithi endings at 07:03 and 04:08 the following morning. October 31 has star endings at 07:13 and 05:40 the following morning. The comparison covers only the first. A complete edition view needs ordered transitions through next sunrise, including empty and multiple results.

## Before offering a Vasan option

Request the matching calculation notes, place correction table, yoga example and both good-time headings if present. Compare a second year, local sunrise boundaries and month changes. Record edition, reference city, time units, astronomical model, observance and schedule sources independently. Keep unresolved fields explicit. Do not apply a fitted minute correction or label the current engine as matching the entire book.
