# Growth plan

<!-- cspell:words Nalla Neram Kalam Puthandu Deepavali Karthigai Deepam Thaipusam Vakya Pambu Muhurtham Porutham Jathagam thaali Sivakasi naazhigai Setups lakh lakhs crore TWA Hamro Patro Patro's StartupTN TANSEED DPDP DABUS -->

**Status:** Proposed · **Updated:** 2027-01-01

What is missing between Naazhi today and the goals in the [strategy](strategy.md), what to do about it in
order, and what it will cost. Sizes and sources for the audience are in
[audience and reach](../research/audience-and-reach-2027-01.md). Our own sums are marked **Estimate**.

## What is missing

This is how things stood on 1 January 2027, in the code on `develop` at 80d924f and in the technical audit of the
same build. Several fixes were written the same day, and they are named below. Check a line before starting on it.

| Area           | What is there                                                                                                   | What is missing                                                                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Right answers  | Star and planet positions match a reference ephemeris                                                           | The printed calendar's hours beside our own. Some live tools give wrong answers. Nobody from the tradition has reviewed the rules                                                                    |
| Content        | 19 special days, 12 lessons, 18 tools. Ten festivals now have a rule for every year, in the fixes that followed | The other festivals need the same rules. No temple days and no named printed edition                                                                                                                 |
| Daily habit    | A new sheet each day, offline use                                                                               | No reminder, no widget, no store app                                                                                                                                                                 |
| Passing it on  | The home sheet sends a picture with both timings. Today sends text and a link                                   | The picture does not show `naazhi.now`, so a forwarded one leads nowhere. Nothing tells us how often people share                                                                                    |
| Older people   | Both timings are on the first screen                                                                            | No large-letter setting, and no voice reading out the day. No test yet with older readers on their own phones                                                                                        |
| Cheap phones   | Calculations run on the phone                                                                                   | The first visit downloaded 7.7 MB in 244 files, and every page carried about 460 KB of script. The design round reports about a tenth of that download. Nobody has measured it on a real cheap phone |
| Being found    | Pages in both languages, sitemap, structured data                                                               | No page per town, per day's timing or per festival year. Link preview pictures have English words only. The site is not live                                                                         |
| Knowing        | Visitor counts                                                                                                  | No way to see return visits, shares or errors. The signs in this plan need that, without following anyone                                                                                            |
| Trust on paper | A privacy page and a source page                                                                                | The privacy page left out the visitor counts, which the design round corrects. No page says who checks the calendar, and there is no log of corrections                                              |
| People         | One builder                                                                                                     | A Tamil editor, a reader who keeps the tradition and, later, someone for shops and temples. Nepal's Hamro Patro has about 100 staff                                                                  |

## Ranked tasks

S is days, M is weeks and L is months of one person's work. **Estimate.**

### Phase 1. Right

**Sign it is working:** 8 of 10 people find both timings in 10 seconds, no gap with a printed calendar goes
unexplained, and 3 of 5 regular users come back in week two without being asked. These are the
[pilot thresholds](prd.md#how-we-decide-whether-this-is-working).

1. Close the audit's blockers, and run every browser test before each merge, on our own computer. (M)
2. Show the printed calendar's hours and the town's own together, with one line on why they differ. Name the
   edition. Use the same pair in the sheet, the week, the picture and the lesson. (M, after Naren's first decision)
3. Keep the first visit under 1 MB, and check it on a real cheap phone. Fetch the rest only when it is opened. (S)
4. Give the remaining festivals a rule instead of a typed date, and check all of them against at least two printed
   calendars. (M)
5. Have a reader who keeps the tradition go through every picture, word and sacred object before release. Ask
   one question of each: would a grandparent be comfortable seeing this? (S)
6. Sit with ten people for the pilot. Include three over 60, on their own phones. (S)
7. Keep the privacy page true, and add a corrections page that says what was wrong and when it was fixed. (S)
8. Settle the name, the hosting and the licence. (S, Naren)

### Phase 2. Every morning

**Sign it is working:** 1 in 10 people who install the app still open it on day 30. The usual figure for
lifestyle apps on Android is about 1 in 43.

1. Put `naazhi.now` and the town on the day's picture, and make the two timings readable in a small WhatsApp
   thumbnail. (S)
2. Add a large-letters setting that stays on, and a button that reads the day aloud in Tamil. (M)
3. Put the site on Google Play in its own shell, then add a home-screen widget with the two timings. The
   widget is the reason to install, so do not launch the app without it. (M)
4. Offer one quiet morning reminder, off until asked for. Festivals and Ekadasi can be chosen one by one. (M)
5. Count returns, shares and failures without names or birth details. (S)

### Phase 3. Passed on

**Sign it is working:** 1 lakh people a month, with a tenth of visits coming from shared links or printed codes.

1. Make pages for what people search for: today's timings by town, each festival by year, each Tamil month.
   Write each in both languages, and only where the page answers something of its own. (M)
2. Open a WhatsApp channel with the day's picture every evening for the next day. Channels are one-way, so
   nobody's number is needed. (S, Naren opens it)
3. Try **a shop's Naazhi** with 10 shops: their name on a printed calendar and on the day's picture, with a
   code that opens Naazhi. Shops already give calendars, so this grows Naazhi and can pay for it. (M)
4. Make one deep page and picture set for each big day: Pongal, Puthandu on 14 April, Aadi, Deepavali and
   Karthigai Deepam. Have each ready three weeks early. (M)
5. Work with a few Tamil teachers, temple historians and kolam artists. Pay them or credit them, and let them
   correct us in public. (M)

### Phase 4. Leading in Tamil

**Sign it is working:** 10 lakh people a month, with 1 in 7 of them opening it on any given day. Hamro Patro's
figures come to 15 to 18%.

1. Support named printed editions, Vakya included, with the publisher's agreement. (L)
2. Add temple days with each temple's permission, starting with ten. (L)
3. An iPhone app with a widget, for families abroad. (M)
4. Family days: star birthdays and remembrance days, kept on the phone. (M)
5. Bring in the first paid help: a Tamil editor and a tradition reviewer. (Naren)

### Phase 5. A second language

**Sign it is working:** the new language passes what Tamil had reached at the same age.

Malayalam needs the least new calculation, because it also follows the sun. Telugu has the most people. Start only
with an editor and a reviewer from that tradition. It should have its own name, colours and festivals, not a
translation of Tamil ones.

## Channels, ranked

| Channel                        | Why                                                                                                                  | Watch out for                                                                                                            |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1. Family WhatsApp groups      | 88% of Indian internet users are there, and families already forward sheets                                          | A picture without an address earns nothing                                                                               |
| 2. Search                      | Brings 61% of visits to one daily-sheet site                                                                         | Google now answers simple questions itself, and that cut clicks by about 40% in one experiment. Never depend on it alone |
| 3. Widget and reminder         | The only channel nobody else controls                                                                                | Needs the app. iPhones allow web reminders only after the site is added to the home screen                               |
| 4. Shops and printed calendars | 4.5 crore calendars a year already travel this way from Sivakasi                                                     | Printing, delivery and mistakes on paper cannot be undone                                                                |
| 5. Festivals                   | Crowds in the lakhs, and everyone checks a date                                                                      | One wrong festival date would be remembered for years                                                                    |
| 6. Temples                     | [43,631 temples](https://spiritofchennai.com/tamil-nadu-temples-hrce-numbers-income) under the Tamil Nadu department | Permission, and staying clear of any suggestion that a temple endorses us                                                |
| 7. Creators                    | Good for lessons and kolam                                                                                           | Avoid anyone who sells fear or remedies                                                                                  |
| 8. Play Store listing          | Where people look for a calendar                                                                                     | 515 rivals. It confirms a choice more than it creates one                                                                |

Paid advertising is left out on purpose. It brings people who do not stay, and there is no income to pay for it.

## What it costs to run

**Estimate**, at 100 file requests per person per month. It holds only while the first visit stays light.
In the audit one first visit alone made 244.

| People a month | Requests | Vercel                                                                                         | Cloudflare |
| -------------: | -------: | ---------------------------------------------------------------------------------------------- | ---------- |
|         10,000 |       1M | The free plan's limit, and it [does not allow earning](https://vercel.com/docs/plans/hobby)    | Free       |
|         1 lakh |      10M | About $40                                                                                      | Free       |
|        10 lakh |     100M | About $320                                                                                     | Free       |
|        30 lakh |     300M | Above its [fixed-price plans](https://vercel.com/docs/pricing/flat-rate-cdn), so billed by use | Free       |

Cloudflare [does not charge for static files](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
Naazhi suits that, because the phone does the calculating. Moving needs work first: the language redirect runs
code on page visits, and so do the link preview pictures. Test it on a preview address before choosing.

Costs that do grow:

- **Messages.** Sending everyone a daily WhatsApp message costs [₹0.115 each](https://websync.in/reference/whatsapp-business-message-rates-inr/)
  before tax at the lowest rate. For 10 lakh people that is about ₹35 lakh a month. A channel or the app's own
  reminder costs nothing per message, so use those.
- **Stores.** Google Play asks for $25 once, and a new personal account needs
  [12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465). Apple asks
  for $99 a year.
- **People.** From phase 4 this is the largest cost by far.

## Income that keeps the promise

Most rivals live on ads. Naazhi has said no to ads, fear and paid remedies, so money has to come from elsewhere.

| Way                                          | Fits the promise?                              | Our view                                                                                                                       |
| -------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| A shop's Naazhi, printed and digital         | Yes, if the shop's name stays small and honest | **Try first.** 500 shops at ₹2,000 a year would be ₹10 lakh. Both numbers are guesses to test                                  |
| A yearly printed Naazhi calendar for homes   | Yes                                            | Try one small run for a new year. Count printing, delivery and returns                                                         |
| Supporters who give what they like           | Yes                                            | Add once people return. Say what it pays for                                                                                   |
| Grants                                       | Yes                                            | Worth one look: the [Tamil software fund](http://www.tamilvu.org/en/tsdf-html-cwtamcaten-341368). Some others need open source |
| Tools for working astrologers, such as print | Partly                                         | Later. Sell neat printing, never predictions                                                                                   |
| Ads                                          | No                                             | Also poor: pages in India earn little, and one wrong ad beside a deity would undo years of trust                               |
| Selling birth details or leads               | No                                             | Never                                                                                                                          |

The timings, the festivals and the lessons stay free for everyone, always.

## Law, name and protection

Not legal advice. Anything marked **lawyer** needs one.

**Birth details.** India's data protection rules were [notified in November 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf),
and the main duties begin in May 2027. Names and birth details that never leave the phone keep this simple. The
day Naazhi adds accounts, backup or sync, it takes on notice, consent, deletion and breach duties, and a parent's
checked consent for children. Parents enter their children's births, so this is not a corner case. **Lawyer**
before any account feature.

**The name.** A notes app with a calendar, made in Tamil Nadu, is
[already called Naazhi](https://play.google.com/store/apps/details?id=com.setupsworks.naazhi). `naazhigai.in` sends a daily Tamil
calendar on WhatsApp. We have not searched the trademark register. Search it, then ask a **lawyer** whether the
name can be used and filed. Filing online costs an individual or a new company
[₹4,500 for each class](https://www.ipindia.gov.in/form-and-fees-tm.htm), and class 9, for apps, comes first. Do this before
printing anything or opening a store page. Changing a name is cheap now and painful later. Say "Naazhi, Tamil
daily calendar" everywhere until then.

**The code.**

- A private repository stops easy copying. Copies already made stay with whoever made them.
- The calculations run in the visitor's browser, so a determined person can still read them on the live site.
- The code is protected as written work in India, but the facts and methods of a calendar belong to everyone.
- Add a clear "all rights reserved" notice, whether the repository is public or private.

**The pictures.** In August 2026 India's copyright office said that AI cannot be an author. How far a
person who directs the AI is protected is still unsettled. Treat the paintings as copyable. Kolam drawn by our own code and work
by a named artist stand on firmer ground. **Lawyer** before relying on any of them.

**What really protects Naazhi** is hard to copy: a record of being right, a tradition reviewer with a name,
publishers and temples who agreed, and families who open it every morning.

## Search, as built

- Routes for each language with `hreflang`, canonical addresses, a sitemap and robots file made from the
  tool list and content.
- Structured data for the site, tools, articles, questions and breadcrumbs.
- Static pages for all content, and link preview pictures with English text, because the renderer cannot shape
  Tamil letters.

Still to do: keyword research in both languages, starting from what people type today, such as "tamil calendar" and
"nalla neram today". The long list of useful pages is nakshatras, rasis, grahas, months, the 60 Tamil years,
festivals and daily timings by town.

## What would change this plan

- **The pilot says people prefer the town's own hours.** Then lead with them everywhere.
- **Nobody returns after phase 2.** Stop adding reach, and go back to the ten people.
- **A large rival copies the explanation.** Lean on trust and the reviewer, not on features.
- **The name cannot be kept.** Choose again before phase 3.
