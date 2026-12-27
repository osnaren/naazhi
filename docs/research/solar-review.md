# Solar and daylight review · 28 December 2026

**Branch implementation, solar-2.** This updates the [original handover](../guides/foundation-handover.md). Q01–Q05 and Q07–Q09 pass. Q06 remains blocked on the household source, although the withholding test passes. No production approval is implied.

## The 2028 discrepancy

[Drik Panchang](https://www.drikpanchang.com/festivals/puthandu/tamil-newyear-date-time.html?time-format=12hour&year=2028) gives 21:47 IST on 13 April, or 16:17 UTC. We isolated the errors by changing one component at a time and bisecting the signed longitude around zero.

| Calculation                                       | UTC on 13 April |
| ------------------------------------------------- | --------------- |
| Previous solar-1                                  | 15:57:10        |
| New solar longitude with the old offset           | 16:02:33        |
| New solar longitude with consistent Lahiri offset | 16:14:15        |
| Independent Swiss Ephemeris, Lahiri with Moshier  | 16:14:16        |

The short solar series accounts for about 5 minutes of the change. Another 11 minutes 42 seconds come from the offset. The earlier implementation advanced a near-apparent J2000 value as if it were mean, then subtracted it from an apparent longitude. Nutation changes over time. The new mean J2000 anchor is 23.85709235° from the reference calculation below. We retain the existing quadratic precession approximation and add the longitude nutation of date to the offset when using true ecliptic coordinates. The mean lunar node and mean sidereal time calculation retain the mean offset. See the [Swiss Ephemeris description of Lahiri variants](https://www.astro.com/swisseph/swisseph.pdf#page=43) and [Astronomy Engine coordinate documentation](https://github.com/cosinekitty/astronomy/tree/master/source/js).

The remaining 2 minutes 45 seconds to the displayed Drik minute are unexplained. No correction was fitted. Both instants give 14 April in Chennai and 13 April in London and New York under the [Tamil sunset rule](https://packolkata.imd.gov.in/INDIAN_CALADAR_PAC.pdf#page=8). The change does matter elsewhere. Chennai now stays in Chithirai on [14 May 2028](https://nammacalendar.com/panchangam/chennai/2028-05-14/) and starts the next month on the 15th. [Prokerala](https://www.prokerala.com/astrology/tamil-panchangam/2028-may-14.html) also places the crossing after its sunset.

## Independent checks

The external calculator was run separately in a temporary Python 3.11 environment. No Swiss code or ephemeris files are distributed. Reproduce with pyswisseph 2.10.3.2 and the following parameters.

- Set SIDM_LAHIRI. Read get_ayanamsa_ut at JD 2451545 for the mean anchor. Use FLG_SIDEREAL and FLG_MOSEPH with solcross_ut for each month from January 2000 through December 2050. Start on the first at noon UT and target 30 times the month number minus 120 degrees, modulo 360. Use calc_ut with the same flags at midnight UTC on 27 December 2026, 2028 and 2035 for the seven visible bodies and the mean node. Kethu is opposite the node.
- Bracket each reference crossing by two hours on either side and bisect the Naazhi signed angular difference for 26 iterations. Across 612 crossings the middle absolute error (upper middle observation) fell from 522.5 to 9.5 seconds. The worst fell from 1423.8 to 60.0 seconds. These observations do not establish bounds for other dates or other bodies.
- For each of ten cities, take the local date of each reference crossing. Independently compute the sunset with rise_trans_true_hor, CALC_SET, BIT_DISC_CENTER, BIT_NO_REFRACTION and FLG_MOSEPH at sea level, with centre altitude −0.833°. Start six hours before the expected sunset. The threshold already includes nominal refraction and solar radius. Compare unrounded instants. All 6,120 decisions matched, with sunset differences below 0.26 seconds. Holding the new sunsets fixed, the two Naazhi longitude models disagree on 57 decisions.
- Twenty-five reference pairs are within three minutes. Singapore on 14 April 2035 has sunset just 2.37 seconds before ingress. The former NOAA approximation placed sunset after ingress. Watch these cases during any provider or horizon change. Physical weather, terrain, a different definition of sunrise and printed calendar practice can all affect comparisons. No minute-level guarantee applies.
- Independently iterated 5,180 daily readings from 1 December 2026 through 1 May 2028. Verified local sunrise dates, Tamil day continuity and adjacent night endings for both Hora and Gowri. Only the first transition of each limb is returned. There is no new certification of ritual rules, historical dates or the entire chart.

## Daylight and Nalla Neram

[Mahadasha's weekday table](https://mahadasha.com/yamaganda-kaal) and the [Tamilnad bilingual table](https://temples.tamilnad.com/rahukalam_yamagandam.shtml) agree on the daytime order. Starting at the weekday lord, advance in weekday order. Jupiter selects Yamagandam and Saturn selects Gulikai. This independently reproduces all seven existing assignments on a variable-length day. The printed 06:00–18:00 illustration only establishes the order. The app uses eight equal intervals of local daylight, includes the start and excludes the end. No night rule follows from this comparison.

[Personal selection criteria](https://www.shakthionline.com/news/must-read/6880-nalla-neram-kanakiduvadhu-eppadi-1.html) and [Gowri](https://www.drikpanchang.com/tamil/tamil-gowri-panchangam.html) do not authenticate the two household windows. Keep Nalla Neram withheld. Obtain a named regional edition, page, date coverage, both windows, exceptions, clock convention, reuse rights and a practitioner review of a conflicting example.

## Package decision

- Adopted [astronomy-engine 2.1.19](https://github.com/cosinekitty/astronomy) from [npm](https://www.npmjs.com/package/astronomy-engine/v/2.1.19). MIT, local JavaScript with types. The adapter uses Sun, Moon, planetary vectors, nutation and altitude searches. Its other capabilities include phases, eclipses and transits. No new tool is exposed.
- [@prisri/jyotish](https://github.com/prisriorg/jyotish) 1.1.15 declares ISC on npm and depends on Astronomy Engine. Its chart and Panchangam features merit separate rule tests. It shares our astronomy provider, so it cannot independently verify that provider.
- [@bidyashish/panchang](https://github.com/bidyashish/panchang) 1.2.0 offers Panchanga and timing calculations. Its npm manifest declares AGPL-3.0-or-later and depends on swisseph despite MIT language in the project description. Excluded pending licensing and runtime review. The two astrology wrappers were evaluated from documentation and package metadata only.

## Verification and UX-01 baseline

Before the fixes, 11 new frame, chart and provenance checks failed, followed by three independent horizon cases. Afterward pnpm check passed with 125 workspace tests and a production build. The core passed 48 tests in each of UTC and America/Los_Angeles. The rebuilt app passed 38 Playwright tests on port 33849, including older revision warnings and identical desktop and phone Tamil PNG bytes.

Q10 fails on the existing screens. With reduced motion and WebGL disabled, the home reading ends below the viewport at 360 × 800, 390 × 844 and 1353 × 936 in both languages. Seven rows render in a 680 px table on both phone widths. At 320 px and 200% root font size both pages overflow horizontally. Tamil home also measured 392 px at 360 px. Q11 is partial. The readings rendered without WebGL and no media requests were observed in this run. Reader comparisons, assistive technology, contrast, physical phones and full failure testing remain open. Keep the homepage intact until the separate UX-01 phase.

<!-- cspell:words pyswisseph Moshier solcross ayanamsa MOSEPH LAHIRI sidm mahadasha Tamilnad prisri jyotish bidyashish swisseph Kethu -->
