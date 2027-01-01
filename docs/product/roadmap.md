# Roadmap

**Status:** Living document · **Updated:** 2027-01 · **Domain:** `https://naazhi.now`

The same phases appear on the site's `/roadmap` page, which reads them from
[`packages/content/content/roadmap/`](../../packages/content/content/roadmap). Change both together.

| Phase | Status   | What                                                                                                                                                              |
| ----- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Live     | Bilingual daily sheet, Kaveri river & wall, full panchangam, month grid, 8-family kolam studio, name numerology, 3D planet flight, 12 lessons, glossary, audio    |
| 2     | Live     | Local sidereal astronomy engine (`@naazhi/core`), live 3D sidereal sky orrery synced to 2D Rasi chart, interactive Rahu daylight lab, 120-year Dasa & Bhukti tool |
| 3     | Building | Full Jathagam chart workbench (Rasi + Navamsam + local encrypted profiles), Thirumana Porutham (10 classical factors), Muhurtham finder, Nakshatra naming letters |
| 4     | Planned  | 50+ festival & vratham year, Star Birthday & Thithi finder, 80+ cities, Vakya alongside Thirukanitham, Tamil-script WhatsApp & OG cards, offline PWA              |
| 5     | Planned  | iOS & Android apps (`now.naazhi.app`) with home-screen Glance widgets, local reminders, and privacy-first on-device local AI tutor (`@naazhi/ai`)                 |

## Tool ideas by phase

- **Phase 1–2 (Live):** daily sheet with solar yaamam ribbon & photographic moon; `/today` full almanac & 7-day compare; `/calendar` month sheets; `/dasa` 120-year Vimshottari Mahadasa, Bhukti & Antharam workbench (with direct dasa balance mode for astrologers); `/lagnam` interactive chart; `/kolam` 8-family studio & daily pulli guide; `/sky` live 3D sidereal orrery + Peyarchi & eclipses; interactive Rahu Kalam _Stretch the Daylight_ lab.
- **Phase 3 (Building — engines already in `@naazhi/core`):** `/jathagam` Rasi & Navamsam generator with encrypted local client vault; `/porutham` ten classical Tamil poruthams explained without scary scores; `/muhurtham` wedding & grihapravesam window finder; `/naming` 108 nakshatra padam syllables handed off into numerology.
- **Phase 4 (Planned):** 50+ Tamil festival YAML days, family Star Birthday & Thithi date finder, 80+ TN & diaspora cities, printed Vakya edition toggle, Tamil-script OG previews, A4 consultation prints.
- **Phase 5 (Planned):** Expo iOS & Android apps with native Skia kolams, home-screen widgets, local reminders, and opt-in on-device local AI (WebGPU / CoreML / ExecuTorch) grounded strictly in `@naazhi/core`.
