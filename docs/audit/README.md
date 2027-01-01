# Technical audit, 2027-01

<!-- cspell:words Muhurtham Porutham Jathagam Dasa Margazhi Pournami Karthigai Deepam Porkbun -->

**Status:** Review (point in time) · **Build:** `develop` at 80d924f · **Updated:** 2027-01

## Verdict

**Not ready to release.** The base is strong: star and planet positions match a reference ephemeris,
the packages are cleanly separated, and every check in `pnpm check` passes. But several live tools give wrong
answers or fail without saying so, and none of those checks catches it. Fix the eleven blockers below, run the browser
tests until they are green, and the web app can launch. The phone app is a tested engine with no screens yet, so it is
a later release.

## Blockers

| #   | What a visitor meets                                                                                                             | Where it is fixed         | Details                                        |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | ---------------------------------------------- |
| B1  | Saving a birth chart always fails, and nothing on the screen says so                                                             | Web                       | [Web W1](web-2027-01.md)                       |
| B2  | Clearing the date on Jathagam or Muhurtham, or one backspace in the year on star dates, drops the whole page to the error screen | Web                       | [Web W2](web-2027-01.md)                       |
| B3  | Names of saved people are kept in plain text, while the page says everything is encrypted                                        | Web                       | [Security S1](security-and-privacy-2027-01.md) |
| B4  | Star dates prints code names such as "rohini" on Tamil cards, and misses the January half of Margazhi                            | Web and core              | [Web W3](web-2027-01.md)                       |
| B5  | Muhurtham offers weddings in Margazhi and Aadi, and windows that overlap Rahu Kalam                                              | Web and core, needs Naren | [Calculations C3](calculations-2027-01.md)     |
| B6  | Ask Naazhi answers for the wrong city or day. "Weekly" means Kuala Lumpur, and "next Ekadasi" gives today                        | AI, pull request 4        | [AI A1](ai-2027-01.md)                         |
| B7  | The waiver switch on Porutham changes nothing that can be seen                                                                   | Web                       | [Web W4](web-2027-01.md)                       |
| B8  | Deepavali 2027 and Karthigai Deepam 2027 are on the wrong day                                                                    | Content, pull request 4   | [Calculations C1](calculations-2027-01.md)     |
| B9  | February 2027 has no Pournami, and June has two                                                                                  | Core, pull request 4      | [Calculations C2](calculations-2027-01.md)     |
| B10 | On small phones and with large letters, words break in two or run off the page. 14 browser tests fail                            | Web                       | [Web W5](web-2027-01.md)                       |
| B11 | `naazhi.now` does not point at the site, and there is no production deployment                                                   | Naren                     | [Release R1](release-2027-01.md)               |

[Pull request 4](https://github.com/osnaren/naazhi/pull/4) holds the calendar and Ask Naazhi fixes. [Pull request 5](https://github.com/osnaren/naazhi/pull/5) prepares the fault
reports.

## Fix list, in order

1. **The blockers above.** B1 to B4, B7 and B10 are web work. B6, B8 and B9 are in pull request 4.
2. **Run the browser tests before every merge.** Every step of `pnpm check` was green while these blockers were live. Naren
   chose to run nothing on GitHub, so this is done on a computer, by hand.
   [Release R2](release-2027-01.md)
3. **Stop downloading the whole site on the first visit.** At 244 files each, about 4,000 new visitors use up the hosting
   plan's monthly requests. [Web W6](web-2027-01.md)
4. **Get told when something breaks.** There is no error reporting today, so B1 would stay unseen in production.
   Pull request 5 has the part that can be built without an outside service.
   [Release R3](release-2027-01.md)
5. **Make the privacy page true.** It leaves out the visitor analytics and describes a phone app nobody can install.
   [Security S2](security-and-privacy-2027-01.md)
6. **Halve the script on every page.** 460 KB compressed, even on the privacy page. [Web W7](web-2027-01.md)
7. **Give festivals a rule, not a date typed by hand.** In 2028 there was no Deepavali at all. In
   pull request 4.
   [Calculations C4](calculations-2027-01.md)
8. **Choose a licence** for a public repository that has none. [Release R4](release-2027-01.md)
9. **Fix five accessibility faults** on Jathagam, Dasa, Porutham and the grahas page. [Web W8](web-2027-01.md)
10. **Move the phone app to real screens** in the order set out in the [mobile review](mobile-2027-01.md).

## Decisions only Naren can make

- **Wedding months:** settled on 1 January 2027. Aadi, Purattasi and Margazhi are left out by custom, and a switch brings
  them back. The two house ceremonies still show every month and mark Aadi and Margazhi.
- **Going live:** the DNS for `naazhi.now`, and merging `develop` into `main`.
- **Hosting plan:** Vercel Hobby is for personal, non-commercial use and has hard monthly limits.
- **Public or private:** see [what a private repository changes](release-2027-01.md).
- **Licence:** if it stays public, open source or all rights reserved. A private repository needs none.
- **An AI model at launch:** the advice here is no. The answers from the calendar itself are better in Tamil.

## The reviews

- [Architecture](architecture-2027-01.md): packages, boundaries, duplication, docs that have drifted
- [Calculations](calculations-2027-01.md): what was compared with what, and the results
- [Web](web-2027-01.md): broken flows, phones, speed, offline use, accessibility
- [Mobile app](mobile-2027-01.md): what exists, what is missing, and the order to build it in
- [AI](ai-2027-01.md): Ask Naazhi, on-device models, and the limits to keep
- [Security and privacy](security-and-privacy-2027-01.md): saved charts, headers, dependencies, promises
- [Release](release-2027-01.md): tests, hosting, domain, licences, rollback

## How it was done

Everything ran on the build above, on Linux with Node 22 and Chromium. A finding is **proven** when it was
reproduced, and each says how. **Suspected** findings say so. Severity reads as follows.

| Severity | Meaning                                                            |
| -------- | ------------------------------------------------------------------ |
| Blocker  | Wrong, broken or untrue for an ordinary visitor. Fix before launch |
| High     | Will hurt soon after launch, or hides other faults                 |
| Medium   | Worth fixing in the first month                                    |
| Low      | Tidying                                                            |

## What could not be checked

- **Real phones.** Every phone result is an emulated screen. Safari was not run at all.
- **The phone app on a device.** It was bundled for both systems, not installed.
- **The live site.** There is none yet, so caching, HTTPS settings and real speed are unknown.
- **Tradition.** Published tables and a second ephemeris were compared. No practitioner reviewed the rules.
- **Tamil copy.** Whether it reads well is for a native reader. Only missing and broken text was checked.
