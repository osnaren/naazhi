---
name: special-day
description: Add or change a festival, fast, wedding day or any special day in Naazhi's daily calendar. Use when a date should look, sound or read differently.
---

# Add a special day

A special day is one YAML file in `packages/content/content/days`. The fields and an example are in that
folder's `README.md`. Never add a condition for a day in a component.

1. **Find when it falls.** Prefer a rule (a thithi, a Tamil month and day, a festival id from
   `packages/core/src/festivals.ts`) over a list of dates. If the rule is
   not certain, use dates with a source and say so in the pull request. Do not change how a date is calculated;
   that belongs to `packages/core`.
2. **Choose what changes.** Name, one short line in Tamil and English, pigment, picture, light, sound. Leave
   out what does not need to change. Two days can fall together, so keep to what belongs to yours.
3. **Pictures.** Reuse a painting, or add a prompt to `docs/prompts/daily-artwork.md`. A sacred figure appears
   as a scene, never on a control.
4. Run `pnpm content:check` and `pnpm --filter @naazhi/design test`, because a new pigment must keep its ink
   readable.
5. Look at it: `/ta?date=YYYY-MM-DD`, the river with `&view=river`, and the wall with `&view=wall`.
