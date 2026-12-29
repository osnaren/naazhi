# Finished pictures

Put each picture here with the exact file name from [the 13 paintings](../daily-artwork.md), as it came
from the image tool. Do not crop, compress or convert. Then run:

```bash
pnpm --filter @naazhi/web art
```

It cuts out plain backgrounds, lines up the four lights of the river, writes small files to
`apps/web/public/art` and says what is still missing. Run it again after changing any picture. Commit
the pictures, `public/art` and `art.json` together.

If a painting did not keep to the prompt, add `place.json` here with where things really are, as shares
of the picture from its top left corner:

```json
{
  "tall": { "horizon": 0.54, "landing": 0.74 },
  "wide": { "horizon": 0.55, "landing": 0.8 },
  "hand": [0.12, 0.88]
}
```

`horizon` is the far waterline, `landing` is where the near stone begins, and `hand` is the woman's
fingertips in her own picture, after the empty space around her is cut away.
