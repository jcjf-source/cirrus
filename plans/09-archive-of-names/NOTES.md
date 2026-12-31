# The Archive of Names: where the finished art stands

[The realm](../realms/09-archive-of-names.md) · [Rules for building](../../docs/BUILDING_LEVELS.md) · [The shared kit](../../js/halls/archive/made/README.md)

All twelve levels went from greybox to finished models, materials and light, and were merged into main on 31 December 2026 (PR 96). The goal is PBR and AAA hero-asset quality, judged by critics. **That goal is not reached yet.** The levels scored 6 to 7 out of 10 in the first round of critics. Most of those points were then worked through, but nobody has scored the result.

## Start here

1. Run the second round of critics on main (brief below). It was stopped before it reported.
2. Fix what they find, the "must" points first.
3. Photograph the changed rooms again, and test what has never been tested: frame rate, phones, and the five boss fights from start to finish.

**The paintings are not in this repository, but a cloud session can read them from the owner's Google Drive.** Fetch those of the levels you work on before you judge or change anything: 01 key view, 02 mood, 03 arena, 04 the hero from all sides. Put them in the level's own folder here, `plans/09-archive-of-names/<level>/`, where Git ignores them. They are private, and this repository is public: never commit or upload them, a sheet that shows them, or a link to them. Check `git status` before every commit. If you cannot reach them, say so, and do not claim to have compared with them.

## Open decisions for the owner

- **The Citadel:** from the game camera the great press is out of the picture when you arrive. A short tilt of the camera would show it, but changes how the game plays.
- **Depth:** the paintings of Admissions, The Stacks, The Margins and High Water have deep pools, high causeways and terraces at several heights. The rooms are flat, because the plans were kept. More depth needs new plans.
- **The Unwritten Child's lure:** the notes say dark ink, the game draws it in ochre. It is in combat code that the campaign shares.
- **Furniture at the edges of rooms is solid.** Of about 190,000 m² of floor, some 4,060 m² can no longer be stood on and 570 m² have opened up. None of it lies inside a fighting circle.

## Known gaps

**In many levels**
- From the game camera many rooms are still mostly plain floor. The Stacks, the Index court, the Errata court, `turn-se` in The Citadel and all of Behind the Veil are the plainest. Fighting circles must stay calm, so work on the floor's own design, its edge and what reaches into the picture.
- The paintings are denser: more machinery, closer shelves. Small ink puddles can look like flat black ovals.
- A beam can still throw its shadow after its post has been cut away before the camera (`slip-sorting-hall`).

**By level**

| Level | First score | Still short |
| --- | --- | --- |
| Admissions | 6 | Rows of candles may read as one burning strip. The slip's creeping movement was not checked again. |
| The Stacks | 6.5 | Several rooms are nearly all boards. Rows of candles as in Admissions. |
| Keep It Dark | 7 | The rotunda has fewer cranes and hanging sheets than its painting. Big sheets on the camera side of the vault. |
| The Catalogue | 6 | The Index court is only boards. Its floor has to stay unruled. |
| The Reading Room | 6.5 | No long channel of ink and no long rows of green lamps in the nave. Soft dark patches on the floor can look like cloud shadows; the shared light is darker now, so try without them. |
| High Water | 6 | Little sense of flooded terraces. Fewer sewing frames in view than in the painting. The same dark patches. |
| The Bindery | 6.5 | Less crowded than its painting. Tan and orange book covers a little loud. |
| The Margins | 6 | The rollers read darker and calmer than the tall stacks of bare, dripping steel in the painting. |
| The Citadel | 7 | The press is out of the picture in play. `turn-se` is large and empty. The hall is cooler than the painted timber dome. |
| The Warrant | 6.5 | The well is smaller and the gears more modest than painted. The iron of the proof press is too dark to read. |
| Three Signs | 7 | Too bright in play. |
| Behind the Veil | 6.5 | Much brighter and whiter than its paintings, which are softer and warmer. Empty floors, plain bridges, folds a little too even. |

## Targets measured from the paintings

Whole pictures, average of paintings 01 to 03. Ours are the standard views of all rooms on the merged levels: scenic / game camera. Median and darkest tenth are brightness from 0 to 255.

| Level | Median | Darkest tenth | Red to green | Green to blue | Ours: median | Ours: darkest tenth |
| --- | --- | --- | --- | --- | --- | --- |
| Admissions | 41 | 15 | 1.17 | 1.27 | 41 / 44 | 18 / 16 |
| The Stacks | 44 | 19 | 1.17 | 1.26 | 41 / 45 | 17 / 15 |
| Keep It Dark | 44 | 19 | 1.18 | 1.28 | 43 / 47 | 22 / 18 |
| The Catalogue | 43 | 16 | 1.17 | 1.28 | 41 / 45 | 20 / 20 |
| The Reading Room | 42 | 18 | 1.16 | 1.27 | 40 / 41 | 19 / 15 |
| High Water | 41 | 14 | 1.15 | 1.24 | 42 / 43 | 19 / 14 |
| The Bindery | 41 | 15 | 1.16 | 1.25 | 42 / 45 | 17 / 19 |
| The Margins | 45 | 17 | 1.06 | 1.15 | 45 / 43 | 18 / 17 |
| The Citadel | 41 | 18 | 1.16 | 1.25 | 41 / 47 | 17 / 19 |
| The Warrant | 47 | 20 | 1.14 | 1.20 | 42 / 47 | 18 / 18 |
| Three Signs | 43 | 15 | 1.15 | 1.24 | 49 / 56 | 22 / 20 |
| Behind the Veil | 124 | 36 | 1.04 | 1.11 | 176 / 196 | 125 / 118 |

To measure: shrink a picture to 320 × 180. Brightness is .2126 R + .7152 G + .0722 B. The two ratios divide the averages of the channels.

## Limits

- Under 300 draws and 1.5 million triangles in a view, under 150 MiB of static geometry for a level. In the standard views of all rooms the most is 277 draws (The Citadel), 1.16 million triangles (The Reading Room) and 131 MiB (The Citadel).
- Plans, routes, room shapes and fighting circles stay. On the camera's side of a boss court nothing is over 0.7 m.
- Shared code outside the Archive only changes behind a switch that a level asks for.

## Who draws what

Each pair of levels has a grey module in `js/halls/archive/` and finished ones in `js/halls/archive/made/` whose names begin the same way. Collision comes from the grey module alone.

| Module | Levels (`--stage`) |
| --- | --- |
| `arrival` | `admissions`, `stacks` |
| `catalogue` | `keep-it-dark`, `catalogue` |
| `reading` | `reading-room`, `high-water` |
| `bindery` | `bindery`, `margins` |
| `press` | `citadel`, `warrant` |
| `unwritten` | `three-signs`, `behind-the-veil` |

## Pictures and tests

- `CAPTURE_WIDTH=1600 CAPTURE_DIR=<folder> node tools/hall-review.mjs --realm=archive --stage=<slug> --pair` photographs every room, scenic and from the game camera, in about 20 seconds. It needs Playwright and Chrome, or `CHROME_PATH` with another Chromium. `--route` walks the bridges, `--grid` looks for places where the player is hidden, `--bench` shows a hero from all sides, `--times=0,.4,.8` shows what moves, `--profile` measures cost.
- `node --test tests/archive_made.test.js`, `node --test --test-name-pattern="^archive/" tests/realm_greyboxes.test.js` and `node --test tests/halls_fit.test.js` cover the Archive. Run `node tools/preload.mjs` once at the end, then the whole suite with `node --test`.

## Brief for the second round of critics

You did not build this, and you change nothing. Take fresh pictures of your own from main and judge them at full size. Look at every painting of a level first, and put your view of its main room beside 01 and 03, and its hero beside 04. Score each level out of 10 against its paintings, the targets above and `docs/BUILDING_LEVELS.md`. A score may go down. Do not reward effort.

For each level, report:
1. Whether these faults of the first round are gone, each with a new picture.
2. At most eight new faults, marked must, should or nice, and whether they belong to the kit or the level.
3. The three things that stand between the level and a 9, and which of them need a new plan.
4. What is good and must not be lost.

**Faults of the first round to check again**
- **All levels:** see-through holes in stairs, a glow or a shadow left by something that has vanished, bookcases cut into black slabs, blotchy candlelight, speckled metal, outer walls without stonework, bridges that all look the same.
- **Admissions:** the bare north bridge, empty `ledger-well` and `pigeon-north`, a flat court, stonework inside the paper slot.
- **The Stacks:** two bare spans (`p-a2-4`, `p-a2-6`), the truss's shadow across the fight, a crossing that is nearly all boards.
- **Keep It Dark:** pools that were only black paving, sheets over the player, a drum that sinks into its wall and cannot be seen from its overlook.
- **The Catalogue:** letter plates like gilt letters on black, shackles that hold nothing, two halls that look the same.
- **The Reading Room:** scrolls cutting through tabletops, a nave open to the water, hard black wedges on the floor.
- **High Water:** see-through glue vats, a court of bare planks.
- **The Bindery:** cords ending in mid-air, a court too bright, closed books like open troughs.
- **The Margins:** ink spills like holes, the red line running into a trough, a roller like a black void, paper in pieces.
- **The Citadel:** shafts through the press's own ram, the gold page lying over attack warnings, a press too small for its hall, three turns alike.
- **The Warrant:** nibs like clawed hands, thin quills, flat ink, an open side to the court.
- **Three Signs:** an octagon open to black water, candles that must count 1, 2 and 3.
- **Behind the Veil:** attack warnings nearly invisible on white, porcelain like stains, a doorway that looks blocked, an empty court. Nothing may lie across bridge `p-a12-8`.

**Also look for:** loose papers floating over wells, the red line breaking on steps, things popping in or out on a slow walk along the longest bridge, and whether enemies and real attack warnings read on every boss floor.
