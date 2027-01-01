# Calculations, 2027-01

<!-- cspell:words Muhurtham Lahiri Moshier Chaturdasi Karthigai Deepam Pournami Amavasai Ekadasi Pradosham Margazhi Aadi Porutham Lagnam navamsa Kalam Yamagandam Gazette Jayanthi Vaikunta Panguni Uthiram Navaratri Ayudha Dasa Sankatahara Chaturthi Krithigai Mahalaya Kalaprakasika -->

**Status:** Review (point in time) · **Build:** `develop` at 80d924f · **Updated:** 2027-01

**The astronomy is excellent. The calendar built on it has two errors anyone would notice, and the wedding dates are
not safe to publish.** Positions were compared with a second ephemeris, and days with published lists.

## Astronomy against a second ephemeris

1,200 random moments and places between 1900 and 2100 were compared with Swiss Ephemeris (Moshier, Lahiri ayanamsa).

| Value                        | Largest difference | Signs or stars that differed |
| ---------------------------- | ------------------ | ---------------------------- |
| Sun                          | 4.9″               | None                         |
| Moon                         | 69.7″              | None                         |
| Mercury to Saturn            | 19.4″              | None                         |
| Rahu and Ketu (mean node)    | 0″                 | None                         |
| Lagnam                       | 25.2″              | None in 1,200                |
| Navamsa for all nine planets |                    | 1 in 9,600                   |

A Moon error of 70″ moves the end of a thithi by about two minutes, which is less than printed calendars differ from
each other. All 44 cities gave a sunrise before sunset in every week of 2027.

## Days against published lists, Chennai 2027

| Day       | Result                                                                                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pradosham | 24 of 25 match [one Tamil list](https://myiyer.com/tamil-calendar-2027). It has 3 May, and Naazhi and [another](https://panchang.com/chennai/festivals/2027) have 4 May |
| Amavasai  | 13 of 13 match the [lists that go by sunrise](https://tamilurl.com/apps/nalla-neram/amavasai-2027/)                                                                     |
| Pournami  | 11 of 12, and one counted twice. See C2                                                                                                                                 |
| Ekadasi   | 25 days. Calendars do not agree with each other on a few, such as 18 or 19 January. Naazhi follows the household rule and says so                                       |
| Festivals | Eight of ten match. See C1                                                                                                                                              |

## Findings

### C1 · Blocker · Two festivals are on the wrong day

Proven against published dates. Fixed in [pull request 4](https://github.com/osnaren/naazhi/pull/4).

| Festival              | In the code | Published       | Evidence                                                                                                                                                                                                                  |
| --------------------- | ----------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deepavali 2027        | 29 October  | **28 October**  | [Tamil Nadu Government Gazette 437](https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf). Naazhi's own engine agrees: Chaturdasi holds at dawn on the 28th and has ended by dawn on the 29th |
| Karthigai Deepam 2027 | 13 December | **11 December** | [ePanchang](https://www.epanchang.com/tamil-festivals) and [panchang.com](https://panchang.com/chennai/festivals/2027). The Karthigai star holds at dusk on the 11th and not on the 12th or 13th                          |

Both files were marked `review: confirmed` with "computed by local ephemeris" as the source, so each was its own
evidence. The fix adds a test that compares festivals with published dates. Make an outside source a condition for
`confirmed`.

### C2 · Blocker · A full moon is missing

Proven. Fixed in [pull request 4](https://github.com/osnaren/naazhi/pull/4). Naazhi names the day by the thithi at sunrise. The full moon thithi of February 2027 runs from 07:59
on the 20th to 04:52 on the 21st, so no sunrise falls inside it and the month has no Pournami. In June it covers two
sunrises, so the 18th and the 19th both show it. Every published list has 20 February and 18 June. The same gap can hit
Amavasai in other years. The fix gives a short thithi to the day it runs through, and keeps the first of two.

### C3 · Blocker · Muhurtham offers days a family would refuse

Proven in the browser and in `core`. The wedding screen offers 14 January 2027, which is Margazhi 30, and many days in
Aadi. It also offers windows that run through Rahu Kalam and Yamagandam, such as 6 August 2027 from 08:47 to 12:56.
The rules come from one chapter of a 1917 book, and `CEREMONY_SCREENS` in `ceremony-timing.ts` has no month rule and no
daily exclusions.

- **Settled on 1 January 2027:** wedding days leave out Aadi, Purattasi and Margazhi, Rahu Kalam and Yamagandam. The
  months are a custom, so a switch on the page brings them back, each with its note.
- **Needed Naren first:** which months, daily periods and stars to leave out, and on whose authority.
- **What published calendars do:** the Tamil wedding lists found for 2027 have no date in **Aadi, Purattasi or Margazhi**.
  [One](https://itsmy.wedding) counts 74 dates in the other nine months, and [another](https://www.theweddingcompany.com)
  says the same in words. Panguni is used. Their hours also keep clear of Rahu Kalam. The advice is to leave out those
  three months, Rahu Kalam and Yamagandam.
- **Until then:** hide the tool, or show it as a study of one book's rules with the months and periods marked. Do not
  call the results wedding dates.

### C4 · High · Festivals stop at the end of 2027

Fixed in [pull request 4](https://github.com/osnaren/naazhi/pull/4) for ten festivals, each tested against the government's holidays or published lists. Navaratri's first day
and the named Amavasais are still to come. At the time of the audit, five festivals were typed in for 2027 only, so in 2028 there was no Deepavali, Karthigai Deepam, Mahashivaratri, Thai
Poosam or Vinayagar Chaturthi. Ayudha Pooja, Krishna Jayanthi, Vaikunta Ekadasi, Panguni Uthiram, Navaratri and the
named Amavasais of Thai, Aadi and Mahalaya were missing in every year.

Write each as a rule in `core`: a Tamil month, a thithi or star, and the time of day it must hold (dawn, midday, dusk or
midnight). Test the rule against several published years. The engine already has every part this needs. Until then, a
test should fail when the current year has no Deepavali.

### C5 · Medium · One rule for Amavasai hides the day people keep

Naazhi and several lists name Amavasai by sunrise. For offerings to ancestors, families go by the afternoon, which
gives 7 March, 3 July, 29 September and 27 November 2027 instead of the day after. 29 September is Mahalaya Amavasai,
the most important of the year. Show that day too, with a word on the difference.

### C6 · Medium · Star birthdays can vanish

The shared rule is in [pull request 4](https://github.com/osnaren/naazhi/pull/4). The page keeps its own copy of it until both are merged.

A star that begins after one sunrise and ends before the next is dropped, as in C2. Across a year, 16 pairs of Tamil
month and star have no date at all. A Margazhi search also ignores January. Use the same rule as C2 and search the whole
Tamil month. See [web W3](web-2027-01.md).

### C7 · Low · Not settled, and labelled as such

Printed and computed Rahu Kalam, the length of a year in Dasa, and several split-star cases in Porutham stay open in
[the research notes](../research/observance-review.md). The code keeps them apart and names its source, which is the
right way to hold them.

## What the tests miss

202 tests cover `core`, and they are good at instants: transits, sunrise to two seconds, and Pradosham. None compared a
**festival or a year of full moons** with a published list, which is why C1 and C2 passed.
