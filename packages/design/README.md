# @naazhi/design

The look of Naazhi as plain data: colours, papers, light through the day, movement and vibration. No React,
no DOM, no CSS files, so the website and a phone app read the same numbers.

| Export                                         | What it is                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `PAPERS`, `paperFor(weekday)`, `tonesOf()`     | The seven weekday pigments and the shades a sheet needs, worked out from one   |
| `GROUNDS`, `GROUND_TONES`, `groundCss()`       | Wall, floor, leaf and night, by day and by lamp, and the same as CSS variables |
| `LAMP`, `HOUSE`                                | Lamp light, rice flour, red oxide, palm leaf                                   |
| `solarHour()`, `riverLight()`, `skyGradient()` | The light of any minute, from that day's own sunrise and sunset                |
| `VERBS`, `cssEase()`                           | The seven movements, with their length and curve                               |
| `HAPTIC_PATTERNS`                              | Vibration as lists of milliseconds                                             |
| `contrast()`, `mixHex()`                       | Small colour sums                                                              |

```ts
import { paperFor, tonesOf } from '@naazhi/design';

const paper = paperFor(4); // Thursday, turmeric
const { ground, ink } = paper;
const tones = tonesOf(paper);
```

`groundCss()` writes the block in `packages/ui/src/styles/themes.css`; a test fails when the two differ. In
React Native, use `GROUND_TONES` directly as style values and `VERBS` with `Easing.bezier`.

Change a colour here and run `pnpm --filter @naazhi/design test`. It checks that ink is readable on every
paper and every ground.
