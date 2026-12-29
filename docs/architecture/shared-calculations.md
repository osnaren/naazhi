# Shared calculations for web and mobile

<!-- cspell:words Muhurtham Vakya Pambu Vasan Panchangam Mahendra Porutham Jathagam Dasa Vimshottari bhukti nakshatra pada Chandrashtamam Expo Hermes iCalendar Jothida Ragasiyam Astrosimply Karanam ephemeris Dvadashi Thirukanitham USNO -->

The backend for a daily reading, chart or name calculation runs inside the application process. Keep the existing pnpm workspace as the package source. A future `apps/mobile` can use `workspace:*` dependencies and Expo's monorepo-aware Metro configuration. Keep birth chart inputs and calculations on the device. Data delivery, backup and cross-device sync can be optional. [Offline calculations and data protection](offline-data-protection.md)

## Package entry points

| Need                              | Import from                                                                           | Contract                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resolve a birth timestamp         | `resolveLocalTime`, `natalChartAtLocalTime` from `@naazhi/core`                       | Input Gregorian date, clock time and IANA zone. Results distinguish gaps, an unambiguous instant and repeated times. An ambiguous chart requires choosing the earlier or later instant.                                                                                                                                                               |
| Day, month and annual readings    | `computeDailyPanchangam`, `calendarRange` from `@naazhi/core`                         | A bounded, inclusive range of up to 366 civil days. Range dates, sunlight and observance instants are JSON-friendly. Unavailable solar events identify the required date. Vakya has a separate solar-only result and preserves its edition scope.                                                                                                     |
| Selected observance export        | `exportObservanceCalendar` from `@naazhi/core`                                        | Accept a Thirukanitham range and explicit observance IDs. Produce all-day iCalendar events in the chosen language. The app owns saving, sharing or serving the file. [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545)                                                                                                                               |
| Panchangam transitions and timing | `panchangamTimeline`, `muhurthamCandidates`, `eligibleWindows` from `@naazhi/core`    | Half-open instant intervals through the next sunrise. All limb transitions, including multiple karanam changes, can drive a caller-supplied profile. Profiles specify their ID, source, allowed values, exclusions and duration. Event-specific traditional profiles require separate source validation.                                              |
| Birth chart and periods           | `natalChart`, `vimshottari`, `datedVimshottari` from `@naazhi/core`                   | Reuse the same nine-planet order. Relative periods remain available. For dated periods the caller supplies a named fixed-length year convention in days.                                                                                                                                                                                              |
| Moon and sky                      | `lunarPhases`, `moonHorizonEvents`, `nextEclipses`, `signChanges` from `@naazhi/core` | Return astronomical instants. Horizon results use a sea-level observer. Keep lunar phases separate from observance dates and visible conditions. [USNO phases](https://aa.usno.navy.mil/calculated/moon/phases?year=2026) · [Chennai Moon events](https://www.timeanddate.com/moon/india/chennai?month=12&year=2026)                                  |
| Matching                          | `inclusiveStarCount`, `mahendraPorutham` from `@naazhi/core`                          | Mahendra counts from bride to groom, including both ends. The result is one traditional factor under a named rule. [Tamil rule and examples](https://navapanchangam.com/ta/learn/matching/mahendram-porutham) · [Tamil Porutham](https://www.tamilporutham.in/porutham/mahendra-porutham)                                                             |
| Naming                            | `tamilNamingLetters` from `@naazhi/core`                                              | Gives both publisher readings for a star and quarter, with source links. Both cover 108 quarters and agree exactly on 79 Tamil forms. The differing forms are available as variants. [Jothida Ragasiyam table](https://www.jothidaragasiyam.com/ta/baby-names) · [Astrosimply table](https://astrosimply.com/ta/blog/baby-name-by-nakshatra-letters/) |
| Content and numerology            | `@naazhi/content`, `@naazhi/i18n`, `@naazhi/numerology`                               | Reuse prebuilt lesson data, Tamil and English dictionaries, identifiers, transliteration and numerology outputs. Run content generation on the build machine.                                                                                                                                                                                         |

A future client can get a month and export it with the package functions.

```ts
import { calendarRange, exportObservanceCalendar } from '@naazhi/core';

const month = calendarRange({
  method: 'thirukanitham',
  place: { coords: { lat: 13.0827, lon: 80.2707 }, timeZone: 'Asia/Kolkata' },
  start: '2026-10-01',
  end: '2026-10-31',
});
if (month.method === 'thirukanitham') {
  const contents = exportObservanceCalendar(month, {
    locale: 'ta',
    observanceIds: ['pradosham'],
    generatedAt: new Date(),
  });
  // Pass contents to the platform's file or sharing adapter.
}
```

`classicalPorutham` returns sourced factor outcomes for the supplied ordered birth stars and optional quarters or signs. It includes the alternate threshold and waiver interpretation on explicit selection. `ceremonyCandidates` supplies separately named classical wedding, classical house-opening and Drik house-entry screens. At a chosen moment, `classicalCeremonyChecksAt` and `classicalWeddingStarCheck` supply additional checks locally. See the [calculation checklist](../guides/calculation-and-security-checklist.md) for remaining source decisions.

## Expo compatibility

The same package also supplies `lagnamTimeline` for ascendant intervals up to 60° north or south and `chandrashtamamWindows` for the portions of a sunrise day when the Moon is eighth from a birth sign. Caller-supplied timing profiles can filter by Lagnam. The December 29, 2026 Chennai fixture checks the Sagittarius interval against two independently published tables. [Drik Panchang](https://www.drikpanchang.com/muhurat/lagna.html?date=29/12/2026&geoname-id=1264527) · [ePanchang](https://www.epanchang.com/lagnam)

| Share directly                                                                                                                            | Integrate with a platform adapter                                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astronomy, lunar and calendar rules, dates and charts, matching factors, naming sound tables, numerology, generated data and translations | Browser history and local storage, native notifications and widgets, file storage and share sheets, localization and system permissions, payment and sync, any rendering or audio layers |

The isolated probe under `scratch/naazhi-native-probe` uses the same `apps/*` and `packages/*` layout as this repository. Its headless entry imports the four shared packages and calls their public APIs. It uses Expo 58.1.5 and React Native 0.88.2 from the Expo blank template. `pnpm exec expo export --platform all --max-workers 2` produced Android and iOS Hermes bytecode from one entry. The output and logs stay in scratch. [Expo monorepo documentation](https://docs.expo.dev/guides/monorepos/) · [Expo CLI export](https://docs.expo.dev/more/expo-cli/#exporting)

For a reproducible local run, copy the four package source directories and package manifests to the probe workspace. Include generated content and the i18n messages. Install the workspace and run the export from its app directory. The probe's `apps/mobile/index.ts` uses synthetic place and date inputs. It mounts an empty root and logs one result. A native device run should assert that result, particularly IANA zones, DST folds, Tamil strings and serializable cache output. Bundling proves workspace and dependency resolution. Device execution remains a separate milestone.

Use cache keys that include method, source revision, exact coordinates, time zone and civil date. Keep astronomical instants in UTC. Store user date choices as local civil dates. Native and web may ship different time-zone databases, especially for historical dates, so include known fold, gap and changed-offset fixtures in device checks.

A desktop Node run of the Chennai range took 112 ms for 31 days and 730 ms for 365 days. Device performance needs measurement. A caller can prepare month-sized chunks and cache them for larger calendar views.

## Remaining source work

- Complete printed Vakya and Pambu coverage with scoped lunar rules and exact edition evidence. Investigate Vasan yogam differences and withheld household timing variants separately.
- Add festival-specific selection rules, Vaishnava fasting and breaking times, temple calendars and independent astronomy checks. Use published observance rules for these dates.
- Review the unresolved cases within the ten Tamil matching factors before applying any combined judgement. Keep regional methods independent. Naming data supplies attributed starting letters. Published name meanings and pronunciation need their own reviewed dataset.
- Verify remaining wedding and house-entry checks, including planetary exceptions, minimum usable overlap and regional variants. Candidate screens and instant checks expose their source and purpose.
- Validate the exact supported civil year and time-zone range on devices. Daylight intervals can be unavailable at polar locations. The birth-time inverse uses sampled offsets in a 72-hour window and confirms results by round-trip through the runtime's time-zone data.
