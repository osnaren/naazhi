# Adding a tool

Say we are adding the daily panchangam.

1. **Calculation package.** Create `packages/panchangam` (copy `packages/numerology`'s `package.json`, `tsconfig.json` and `eslint.config.js`). Keep it pure TypeScript with unit tests. If there are competing traditions, register each as a plugin with `createRegistry` from `@naazhi/core`.
2. **Content.** Add any meanings or explanations to `@naazhi/content` as `Localized` data, and a lesson if the tool needs one.
3. **Messages.** Add interface text to `packages/i18n/src/messages/en.ts`, then `ta.ts`. The type check fails until Tamil has every key.
4. **Feature.** Build the interactive part in `apps/web/src/features/panchangam/` as client components.
5. **Route.** Add `apps/web/src/app/[locale]/panchangam/page.tsx`: a server component with `generateMetadata` (via `buildMetadata`), JSON-LD, a `<CosmosShot />` and the feature.
6. **Registry.** In `apps/web/src/registry/tools.ts`, give the tool an `href` and set `status: 'live'`. Navigation, the home grid, the roadmap and the sitemap pick it up.
7. **Tests.** Unit tests in the package, and a Playwright check in `apps/web/e2e`.
