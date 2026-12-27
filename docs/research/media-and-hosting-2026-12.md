# Media and hosting · What the first lesson needs

**Status:** Research and proposed operating model · **Updated:** 2026-12-28

Keep the daily answer and its lesson interactive in the browser. Start with the existing Vercel deployment. Add a public media bucket when actual videos or textures justify one. No new infrastructure is required for the first lesson.

## Runtime and production

1. Build the lesson as accessible HTML, SVG and small React controls. Use the same pure calculation as the day view. Keep labels as text. Render a complete still state with the existing Tamil fonts.
2. Make the lesson replayable by defining an example with input instants, weekday, language, rule revision, intended changes and expected windows. Reuse that example in tests and in a short film. Never use a running clock for a pre-rendered demonstration.
3. For the first film, try a local React composition in [Remotion](https://www.remotion.dev/docs/). It fits the current TypeScript skills. Compare [HyperFrames](https://github.com/heygen-com/hyperframes) if an HTML and CSS timeline is easier to reuse. Choose one production workflow after a single 20-second trial. Keep video tooling out of the public page bundle.
4. Review the film in Tamil and English, including glyphs, colour contrast, arithmetic and rights for each asset. Follow the site's existing opt-in sound policy. Default to a silent clip with visible text. Provide a poster, equivalent text and captions for any spoken material.
5. Render locally and publish the approved, versioned output. Use explicit playback with `preload="none"`. A video outage must leave the daily sheet, the diagram and the explanation usable. Never render a video as part of answering a visitor's request.

### A twenty-second test

- **0–4 seconds.** Put a fixed Sunday example beside a local daylight example and ask why the starts differ.
- **4–10 seconds.** Mark sunrise and sunset, divide the axis into eight equal parts and highlight the last one.
- **10–16 seconds.** Shorten the example day and show the start moving from 16:30 to 15:55. Identify the changed sunset of 17:20. Label this as an illustration.
- **16–20 seconds.** Invite the viewer to try their city's own example. The linked lesson opens with the displayed source context.

If the site is clearer without video, use the clip for outreach only. See [the complete interaction](../design/daily-and-immersive.md).

## Licensing and hosting checks

- The [Remotion licence](https://raw.githubusercontent.com/remotion-dev/remotion/main/LICENSE.md) and [pricing](https://www.remotion.dev/docs/license/pricing) describe free use for individuals and qualifying organisations including for-profit teams of up to three employees. Check the installed version and the actual organisation again before adoption or team growth.
- The [HyperFrames repository](https://github.com/heygen-com/hyperframes) documents a local HTML, CSS and JavaScript renderer with an [Apache 2.0 licence](https://raw.githubusercontent.com/heygen-com/hyperframes/main/LICENSE). Review hosted services, fonts, media and third-party components separately.
- [Vercel terms](https://vercel.com/legal/terms) restrict Hobby to personal or non-commercial use. [Plan pricing](https://vercel.com/pricing) lists 100 GB of monthly fast data transfer on Hobby at review time. Check the actual project plan, request counts, compute, image usage and eligibility before a commercial launch.
- [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/) includes monthly allowances on Standard storage of 10 GB-month, one million Class A operations and ten million Class B operations. R2 internet egress is free. Additional operations are listed at $4.50 and $0.36 per million respectively. Standard storage changes from $0.015 to $0.0185 per GB-month for new pay-as-you-go subscriptions from 1 January 2027 and existing ones from 15 March 2027. Recheck current rates before deployment.

## Cost exercise

Suppose twenty short clips average 5 MB each. The initial collection uses roughly 0.1 GB. Twenty thousand full plays would transfer roughly 100 GB at decimal units, before repeat loads or byte-range requests. That can use an entire illustrative Hobby transfer allowance even with little stored data. Actual traffic remains unknown. Partial playback, retries, caches and request ranges change real costs.

Track monthly storage, requests by class, delivery bytes, failed starts and actual spend. Record annual domain renewal separately. Set an alert below the founder's chosen budget. Pause new uploads or fall back to posters if usage is unexpectedly high. A free allowance is no guarantee of zero total cost.

## When R2 becomes useful

- Serve only public, rights-cleared media from a dedicated bucket via a custom domain with explicit cache rules. [Cloudflare guidance](https://developers.cloudflare.com/r2/buckets/public-buckets/) reserves the rate-limited `r2.dev` endpoint for development. Keep development previews separate.
- Put a content version in filenames, retain source and rights records and test content types, range requests, playback, expiry and removal. Check that the page fetches large media only when requested. Test Tamil font loading and cross-origin export behaviour.
- Keep private drafts, unpublished oral histories, identity details, family data and generated personal sheets out of public storage. Generate household shares on the device. Keep upload credentials outside the browser.
- Before adding a second service, inspect actual production transfer. Avoid a bucket if ordinary page delivery still fits the budget and a few images meet the design goal.

<!-- cspell:words HyperFrames Remotion -->
