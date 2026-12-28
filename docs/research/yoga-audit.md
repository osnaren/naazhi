# Why the Vasan yoga clock differs

<!-- cspell:words Vasan Thanigai Aippasi Sringeri vinadi ayanamsa Moshier pyswisseph Prohithar -->

The 2026–27 [Vasan comparison](vasan.md) found a 35–43 minute difference in first yoga endings. **The printed elapsed durations agree closely with the astronomical calculation. The conversion to clock time accounts for the gap.** We can explain the numbers without knowing the editor's intent. Keep the existing astronomical calculation.

## Audit of October 18 through November 16, 2026

Read [Vasan page 36](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083e.webp) at original resolution. Keep the two fields under நா வி separate. The first is worth 24 minutes and the second 24 seconds. Compare against [Sri Thanigai PDF page 9](https://prohithar.com/panchangasadas/thanigai/parabhava-srithanigai-panchangam2026-2027.pdf#page=9). A time such as 24:35 belongs to the following morning.

1. Subtract the star duration from the star clock, modulo 24 hours. On November 8 the star has no ending, so use tithi there. This estimates the time origin used by the neighbouring columns, about 06:05–06:13 IST. This is an inference from the same row. Do not assume an exact sunrise definition.
2. Independently subtract the yoga duration from the yoga clock. On 28 of 29 timed first rows the implied origin is within one minute of **05:30 IST**. The exception on November 10 reads 52 and 28, with 02:27 printed, implying 05:27:48. November 14 is marked 60 with no end.
3. Add the neighbouring origin to the yoga duration. All 29 results fall within one minute of Thanigai. On October 18 the star ends at 12:50 after 16 and 52 units, giving 06:05:12. The yoga duration of 44 and 39 is 17:51:36. Adding it gives 23:56:48, compared with Thanigai 23:56. Using 05:30 yields 23:21:36, alongside the printed 23:21.
4. For another check, use Swiss Ephemeris via pyswisseph 2.10.3.2, Moshier, Lahiri sidereal, geocentric apparent positions. Around each Thanigai end, bracket ±120 minutes and bisect the signed difference of the longitude sum from the nearest multiple of 800 arcminutes. All 29 roots are within 0.55 minutes of Thanigai. Keep the local audit and output in `scratch/almanacs/yoga.py` and `yoga.csv`. The comparison library is outside the application.

The [IMD definition](https://packolkata.imd.gov.in/panchang/en/explanation) and [Zürich Tamil glossary, PDF page 6](https://www.murugantemple.ch/wp-content/uploads/2025/04/Panchangam_2025-2026.pdf#page=6) support the 800 arcminute division. On October 23 at 05:30 IST, the independent reference gives Sun 185.36685° and Moon 324.72625°, agreeing to printed precision with [Vasan page 56](https://cdn.exoticindia.com/images/products/original/book-03-2026/hcf083g.webp). A global ayanamsa adjustment of about 11 arcminutes suggested by Google AI Mode would also move the star timings by roughly twenty minutes. The observed star agreement rules that out as a common correction. 05:30 IST coincides with midnight UTC. The data do not establish why this origin appears.

## Two additional endings and sunrise boundaries

| Reading date | Vasan second clock | Rebuilt from duration | Thanigai | Independent rounded IST |
| ------------ | ------------------ | --------------------- | -------- | ----------------------- |
| October 28   | 03:29              | 03:41                 | 03:41    | 03:41                   |
| November 5   | 02:30              | 03:09                 | 05:10    | 05:10                   |

Both events occur the following morning. The second row's 52 and 32 units still disagree after reconstruction. On November 5 and 15 the first printed clocks of 05:48 and 05:40 even precede the implied day start. Preserve the printed row and interval until conversion. Clock ordering alone can introduce a 24-hour error. Do not implement a constant minute shift, assume all clocks use 05:30 or turn this inference into a publisher mode.

## Older editions

[2021–22](https://routemybook.com/products_details/pilava-varushathiya-vasan-sutha-thirukkanidha-panchangam-2021-2022-10666), [2024–25](https://routemybook.com/products_details/kurodhi-varushathiya-vasan-sutha-thirukkanidha-panchangam-20242025-16251) and [2025–26](https://routemybook.com/products_details/visuvavasu-varushathiya-vasan-sutha-thirukkanidha-panchangam-20252026-16941) Vasan catalogue records establish the titles. I found no readable equivalent yoga spread there. The persistence of this pattern across Vasan years remains open.

A separate check uses **October 18** on PDF page 9 of [2023](https://prohithar.com/panchangasadas/thanigai/sobakiritu-srithangai-panchangam-2023-2024.pdf#page=9), [2024](https://prohithar.com/panchangasadas/thanigai/krothi-srithanigai-panchangam-2024-2025.pdf#page=9) and [2025](https://prohithar.com/panchangasadas/thanigai/visvavasu-sri-thanigai-panchangam-2025-2026.pdf#page=9) Thanigai. The respective yoga endings 08:18, 21:34 and 25:48 match Naazhi to the minute. [Zürich page 54](https://www.murugantemple.ch/wp-content/uploads/2025/04/Panchangam_2025-2026.pdf#page=54) shows 22:18 local on October 18, 2025, the same instant as 01:48 IST next day.

Thanigai prints October 18 as Aippasi 1 in all three years. Naazhi gives day 2 in 2024 and 2025. The preceding Thanigai pages record October 17 entries around 07:43 and 13:46 IST, both before sunset. Zürich also prints October 17 as day 1 in 2025. Investigate the edition's day assignment before adopting any alternative cutoff. A matching yoga does not guarantee a matching Tamil date.
