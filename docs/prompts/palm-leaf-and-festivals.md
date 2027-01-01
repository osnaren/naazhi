# Palm-leaf drawings and festival days

**Status:** Ready to run · **Updated:** 2027-01

Two sets. The first matches the drawings that open the twelve lessons, which are made in code. The
second is for the big days of the year, in the painted style of the [first paintings](daily-artwork.md).

Save each file in [finished](finished/) under the exact name given, and run
`pnpm --filter @naazhi/web art`. Any file called `rasi-…` or `day-…` is picked up by its name. A rasi's
drawing shows on that rasi's page as soon as it is there. A day's painting also needs one `art:` entry
in that day's file, as in `packages/content/content/days/ekadasi.yaml`.

## What no picture may do

- No god or goddess is cropped, cut by a number, set behind words or used as a button. A sacred figure is
  painted whole, calm and above everything else, or left out.
- No thali, kungumam, vibhuti or sacred thread as an ornament or a symbol for "yes" and "no".
- No lamp, kolam or idol broken, put out, thrown or stepped on.
- People are dressed as they would be for that day in a Tamil home, and nobody is a caricature.

## The palm-leaf style

Paste this first, then one of the lines below it.

```text
A single drawing in the manner of old Tamil palm-leaf manuscripts: lines cut with an iron stylus and
rubbed with lamp black. Even dark brown-black line (#2b1408) with the slight wobble of a steady hand,
parallel hatching for shade, never cross-hatching. Flat fills in only four mineral colours: red earth
#a8402a, turmeric #e3a524, indigo #31407c and leaf green #64793a, with unpainted cream #fff4d3. Each
fill sits a hair out of place from its line, like a two-block print. No gradients, no glow, no texture
in the background, no border, no text, no letters, no numbers.
One subject, centred, seen from the side, filling 80% of the frame. Square, largest size, on a plain
flat white background.
```

| File                  | Subject                                                                             |
| --------------------- | ----------------------------------------------------------------------------------- |
| `rasi-mesham.png`     | A ram standing, its horn one tight spiral, a single bell-less cord round its neck   |
| `rasi-rishabam.png`   | A Kangayam bull, strong hump, sweeping horns, standing in profile                   |
| `rasi-mithunam.png`   | A woman and a man sitting back to back, she with a veena and he with a wooden staff |
| `rasi-kadagam.png`    | A river crab from above, claws raised evenly, water lines under it                  |
| `rasi-simmam.png`     | A lion walking, mane drawn as rows of small curls as on temple stone lions          |
| `rasi-kanni.png`      | A young woman in a small boat, a lamp in one hand and a sheaf of paddy in the other |
| `rasi-thulam.png`     | An old brass pair of scales held level from a beam, both pans empty                 |
| `rasi-viruchigam.png` | A scorpion from above, tail curved over, legs even                                  |
| `rasi-dhanusu.png`    | A drawn bow with its arrow, nobody holding it                                       |
| `rasi-magaram.png`    | A makara as on temple brackets: crocodile jaws, curling tail of leaves              |
| `rasi-kumbam.png`     | A round clay pot tilted, water pouring out in even lines                            |
| `rasi-meenam.png`     | Two carp, one over the other, heads to opposite sides                               |

Check the ids in the app before saving: the name after `rasi-` is the last part of the page's address.

## Festival days

Use the exact master style of [picture 1](daily-artwork.md), on a plain flat green background
(#00b140) for cutting out, landscape 3:2, so each can stand on the river's stone landing.

- **`day-deepavali.png`**: Dawn. A grandmother oiling a small boy's hair on a low wooden plank, his sister
  in a new pavadai waiting beside them, one flowerpot firework sparkling far to the side.
- **`day-karthigai-deepam.png`**: Dusk. Two sisters setting rows of small clay agal lamps along a stone
  step, faces lit from below, nobody looking at us.
- **`day-ayudha-pooja.png`**: A carpenter's tools, a sewing machine, school books and a bicycle washed and
  set in a row on plantain leaves, each with one marigold. No people and no idol.
- **`day-thai-poosam.png`**: A family of walkers from behind on a country road in green, one carrying a
  simple paal kudam on his head. No piercing.
- **`day-tamil-new-year.png`**: A brass plate with mango, jackfruit, banana, a mirror, betel leaves, gold
  and a printed panchangam, seen from above at a slight angle.
- **`day-muhurtham-doorway.png`**: A house front on a wedding morning: two fruiting plantain trees tied to
  the door posts, a mango-leaf thoranam over the door, a big white kolam on the wet ground, and nobody in
  the picture. This can take the place of the wedding scene, which shows the thali being tied.
