# Architecture

Naazhi is a pnpm workspace orchestrated by Turborepo. Every package is TypeScript source consumed directly by the app (`transpilePackages`), so there is no build step between packages and types always match.

## Principles

1. **Calculation is pure.** `@naazhi/numerology` (and the future `ephemeris`, `panchangam`, `jathagam`, `porutham`) have no React and no browser APIs. They run in the browser, on the server, in a worker or in tests, and are fully unit tested.
2. **Systems are plugins.** `createRegistry` in `@naazhi/core` holds interchangeable systems: numerology letter tables today, panchangam traditions (Thirukanitha, Vakya) and ayanamsas tomorrow. Adding one is a new object in a registry; the UI lists and switches them automatically.
3. **Content is data.** Meanings, lessons and facts live in `@naazhi/content` as typed objects with a `Localized` value for every language. A missing translation is a type error, and tests check every field is filled.
4. **One registry for tools.** `apps/web/src/registry/tools.ts` lists every tool, live or planned. Navigation, the home grid, the roadmap page and the sitemap read from it.
5. **Pages stay server components.** Interactivity lives in small client islands (`features/*`), so content pages ship as static HTML.

## Packages

| Package              | Role                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `@naazhi/core`       | Ids for grahas, rasis, nakshatras; locales and `Localized`; the plugin registry                 |
| `@naazhi/numerology` | Chaldean and Pythagorean tables, `analyzeName`, birth and destiny numbers, Tamil to Latin       |
| `@naazhi/content`    | Grahas, numbers, rasis, nakshatras and lessons in English and Tamil                             |
| `@naazhi/i18n`       | Interface messages (Tamil typed against English), Tamil numerals                                |
| `@naazhi/ui`         | Theme variables, Tailwind v4 tokens, accessible components, kolam ornaments                     |
| `@naazhi/motion`     | GSAP setup, Lenis smooth scroll, `SplitText` (grapheme-safe for Tamil), haptics, reduced motion |
| `@naazhi/three`      | The R3F sky: shader planets, Sun, starfield, nebula, zodiac ring, camera rig, shared store      |
| `@naazhi/audio`      | Procedural Web Audio: tanpura drone, pads, temple bells, interface cues                         |
| `@naazhi/config`     | Shared `tsconfig` presets and ESLint configs                                                    |

## The web app

```
apps/web/src
  app/[locale]/        routes, metadata, Open Graph images (all statically generated)
  app/sitemap.ts       every page in every language with hreflang alternates
  components/          layout, cosmos background, shared pieces, providers
  features/<tool>/     client islands per tool (numerology, home chapters)
  i18n/                next-intl routing, request config, navigation helpers
  lib/seo, lib/og      metadata builder, JSON-LD, Open Graph card and fonts
  lib/settings         persisted preferences and the sound + haptic feedback hook
  registry/            the tool registry and roadmap phases
  proxy.ts             locale negotiation (Next 16's middleware)
```

## Languages

Routes are always prefixed (`/en`, `/ta`). The proxy picks a language on the first visit and a cookie remembers the choice; the switch keeps the current page. Fonts: Fraunces and Inter for Latin, Noto Serif Tamil and Noto Sans Tamil for Tamil, with the Tamil family first on Tamil pages. Tamil text is never letter-spaced, and text animations split by grapheme so syllables never break.

## Themes

Themes are blocks of CSS variables on `data-theme` (`packages/ui/src/styles/themes.css`) mapped to Tailwind colours in `tokens.css`. Night, Dawn and Temple ship today; a new theme is one block of variables and one entry in `themes.ts`.

## Motion, 3D, sound and haptics

- The sky is one `<Canvas>` fixed behind every page, loaded after the page is idle. Pages frame it with `<CosmosShot shot="..." focus="..." />`; the home page drives it from scroll with `data-shot` sections. It steps down resolution and drops post effects on slow devices, and falls back to a painted sky without WebGL.
- Every surface is generated on the GPU from noise, so nothing is a low-resolution texture.
- `useFeedback()` pairs a sound cue with a haptic pattern. Sound is off until the person turns it on; haptics use the Vibration API (Android).
- Reduced motion (system or in-app) turns off smooth scrolling and text animations and slows the sky almost to a stop.

## SEO

`buildMetadata()` gives each page its title, description, canonical URL, hreflang alternates (`en-IN`, `ta-IN`, `x-default`), OpenGraph and Twitter tags. Pages add JSON-LD (WebSite, WebApplication, BreadcrumbList, Article, FAQPage). Open Graph images are generated at build time in the page's own script.
