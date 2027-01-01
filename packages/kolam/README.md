# @naazhi/kolam

Sikku kolam as numbers: dots, and closed curves that go round every one of them. No React and no drawing
library, so the same kolam can be an SVG, a canvas, a WebGL texture or a view in a phone app.

```ts
import { kolamForDate, makeKolam, strandPath, hashText } from '@naazhi/kolam';

const today = kolamForDate('2027-01-15', true); // true for a special day: larger, flower-shaped
const named = makeKolam({ shape: 'diamond', rings: 4, seed: hashText('murugan') });
const d = named.strands.map((s) => strandPath(s, 10)); // SVG path data, 10 units to a dot
```

- The same date, name or seed always gives the same kolam.
- `drawingAt(kolam, progress)` gives the part drawn so far and where the hand is, for drawing it live.
- `pointOn(strand, share)` finds a place along a line, to carry a light or a fingertip.

Every kolam is checked in the tests: curves close, no dot is missed, and the pattern keeps its symmetry.
