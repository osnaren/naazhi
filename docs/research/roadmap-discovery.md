# Roadmap discovery and evidence gaps

<!-- cspell:words Hosur Bhogi Varjyam Navamsa Vimshottari Bhukti Nadi Dina Gana Mahendra Stree Dheergam Yoni Vasya Rajju Vedha padam Chandrashtamam Lahiri Vetri ayanamsa -->

Read with the [roadmap](../product/roadmap.md), [delivery gates](../product/delivery-plan.md), [source inventory](astrology-sources.md) and [weekday experiment](weekday-windows.md). These are discovery notes. The release order stays unchanged.

## Page sample

The local `scratch/almanacs/page-index.csv` records 255 HTML pages from 14 hosts with URL, search expression, text length and headings. Candidates came from sitemap paths across 22 topic expressions, prioritising short paths and limiting repeated topics. Require a heading and over 400 characters of extracted text. These are automated observations, not 255 source endorsements. Some pages are multilingual or unrelated, for example Dashami matches a period search. Hosur yielded no qualifying headings in this pass. See the earlier direct review for Hosur and Prokerala. No personal details were entered. The deeper reading below focuses on pages that resolve a product decision or suggest a test.

## Phase 1 and the learning pilot

- [Tamil numerology](https://srirangaminfo.com/tamil-numerology.php) and [birth syllables](https://astrotamil.in/free-baby-name-by-date-of-birth-tamil/) motivate separate lessons. Record alphabet, transliteration, initial expansion, reduction and compound totals. Test Tamil grapheme clusters, initials and spaces. Keep names local.
- Teach one graha through observed motion, then label traditional meanings separately. Reuse the same bilingual identifiers in the sky, number pages, chart and lessons. Test sound off, still views, touch, keyboard and Tamil text at phone widths. Link indexable explanations to anonymous examples. Keep reader-specific URLs out of search.
- Pilot the eight daylight divisions with a draggable time and a reset. Ask readers to explain why a local eighth moves while a publisher's household window can stay fixed. Record completion on device. A later Moon lesson should distinguish phase angle, tithi and local visibility.

## Phase 2 and the live sky

- Use [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html) to check candidate VSOP87 and ELP series. Archive observer, target, time scale, frame, epoch, aberration, nutation, units and corrections before comparing. Test longitude wrap, retrograde stations, polar rise failures and near-boundary dates. Apply Lahiri only after matching the astronomical frame.
- [Tamil ascendant lesson](https://www.tamilporutham.in/jathagam-katturai/lagnam-enral-enna) suggests a three-way comparison. Use Moon longitude for birth sign and star, local eastern horizon for ascendant. Divide the sidereal circle into 12 signs, 27 stars and 108 quarters. Test every 3°20′ boundary from either side. If birth time is uncertain, show possible changes across the supplied interval.

## Phase 3 and calendar extensions

- Keep the five limbs and all ends through next sunrise separate from civil dates. Include empty and double transitions, sunrise and sunset, local Rahu, Yamagandam and Gulikai, the two household lists, full Gowri, solar month, 60-year transitions and alternate Vakya coverage. See the [printed comparison](yoga-audit.md).
- [New Moon dates](https://allindiacalendar.com/amavasai/2026), [full Moon observances](https://astrotamil.in/blog/pournami-viradham-palangal/) and [Bhogi](https://allindiacalendar.com/tamil-festival/bhogi) suggest separate records for instant, observance interval, tradition, temple, location and published date. Attach one reviewed ritual and one consented folklore variant before scaling. Keep [sign readings](https://vetricalendar.com/astrology/rasi-palan) editorial and dated.
- Month grid, printable month, offline reading and eventual Android widget must agree on city, date, source revision and freshness. Test a midnight rollover, travel, offline expiry and a corrected festival. Keep corrections attributable. Measure repeat demand before building native services.

## Phase 4 and personal charts

- [Navamsa lesson](https://www.tamilporutham.in/jathagam-katturai/navamsa-kattam-palan) gives nine 3°20′ divisions per sign. Test the same 108 boundaries as star quarters. Validate the destination sign mapping separately. For the South Indian chart keep sign cells fixed and mark the ascendant. Compare degree, sign, star, quarter, node convention and motion for every planet against a second calculation.
- [Vimshottari explanation](https://astrotamil.in/blog/dasa-bukthi-vilakkam/) ties the starting lord to the Moon's birth star. Verify the 120-year sequence, remaining first period, proportional subperiods and exact year length against worked examples. A birth partway through a major period needs the existing subperiod at birth. Do not restart the sequence there. Require adjacent intervals to meet without overlap. Compare across leap days and timezone changes.
- Use synthetic cases in share and PDF tests. Keep identity, exact birthplace and time out of default cards, filenames, analytics and link previews. Require explicit inclusion for each recipient.

## Phase 5 and family tools

**Marriage matching.** [The Tamil ten](https://astrotamil.in/blog/thirumana-poruthham-10-vagai/) cover Dina, Gana, Mahendra, Stree Dheergam, Yoni, Rasi, Rasi lord, Vasya, Rajju and Vedha. [The same site's calculator](https://astrotamil.in/free-thirumana-porutham/) adds Nadi. [SrirangamInfo](https://srirangaminfo.com/porutham.php) advertises 10 and 32. Keep each scheme independently named. Avoid converting totals between them.

For each factor capture source version, ordered inputs, counting direction, inclusive endpoints, allowed pairs, exceptions and worked examples. [Rajju](https://astrotamil.in/blog/rajju-porutham-natchathiram/) groups stars into five categories. Verify all 27 memberships and competing exceptions. Exercise 729 ordered star pairs and 11,664 ordered quarter pairs including reversed roles, same star and stars spanning signs. Show unavailable factors explicitly. A tradition-based interpretation cannot determine safety, health, fertility or whether people should marry.

**Baby names.** [The naming table](https://astrotamil.in/free-baby-name-by-date-of-birth-tamil/) links star and quarter to starting sounds. Collect each sound in Tamil with spelling variants, phonetic transcription and reviewed examples. Verify all 108 cells, including empty results. Keep pronunciation, name meaning, family preference and optional numerology distinct.

**Muhurtham.** [The Tamil selection guide](https://astrotamil.in/blog/muhurtham-nalla-naal-theriyum-eppadi/) considers month, weekday, tithi, star and ascendant. [Vetri's house entry page](https://vetricalendar.com/muhurtham/graha-pravesam) explicitly allows exceptional Sundays. [Another finder](https://www.jothidaragasiyam.com/ta/muhurtham) filters by personal star. Keep wedding, house entry and routine starts separate.

Build a reviewed example as an interval intersection. Start with a city and event, split at each relevant change, apply only the selected tradition's required conditions, subtract its documented exclusions, then check minimum duration. Record every rejection and exception. [Varjyam and related exclusions](https://astrotamil.in/blog/varjyam-dur-muhurtham-vilakkam/) need their own source rules. A daily good-time list alone cannot establish a wedding time. Test midnight, an ascendant change inside a window, a partial exclusion, an exception and no surviving time. Obtain separate privacy and editorial review before accepting two people's birth data.

## Later topics

- [Chandrashtamam](https://vetricalendar.com/blogs/what-is-chandrashtamam-and-how-it-is-calculated) uses the eighth sign counted inclusively from the birth sign. Verify wraparound and exact lunar ingress before offering opt-in alerts.
- [Guru](https://astrotamil.in/blog/guru-peyarchi-vilakkam/) and [Sani](https://astrotamil.in/blog/sani-peyarchi-vilakkam/) need direct and retrograde crossings, including repeat entries. Separate the transit instant from temple ceremonies and commentary.
- [NASA eclipse paths](https://eclipse.gsfc.nasa.gov/SEatlas/SEatlas.html) distinguish global solar events from local visibility. Validate local contacts and horizon separately. For a birth-night sky card, label reconstruction time and location precision and omit identifying fields by default.
