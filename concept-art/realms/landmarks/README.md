# Realm landmarks

Twelve props for eight realms, drawn from the paintings in [REALMS.md](../REALMS.md). Each realm has a bundle of its own. None is placed or registered: the game does not load them yet.

| Realm | Bundle (`js/mesh/`, `art/prop/`) | Prop | Width × height × depth, m | Triangles | Moves by itself |
|---|---|---|---|---|---|
| Silent Sea | `sea` | `seaProw`, a wrecked bow and its figurehead | 7.3 × 6.7 × 8.3 | 16,276 | nothing |
| Silent Sea | `sea` | `seaBuoy`, a bell buoy run aground | 4.6 × 6.0 × 3.9 | 9,914 | `bell` |
| Silent Sea | `sea` | `seaPearl`, the pearl divers' shrine | 5.5 × 3.4 × 4.2 | 15,535 | `lid` |
| Court of Hours | `hours` | `hoursClock`, a clock with noon torn out | 3.7 × 8.8 × 3.1 | 18,624 | `pendulum`, `hour`, `minute` |
| Court of Hours | `hours` | `hoursGlass`, a burst hourglass | 4.0 × 7.0 × 5.3 | 13,402 | nothing |
| Court of Hours | `hours` | `hoursGnomon`, the first dial and its broken hand | 6.4 × 4.3 × 5.4 | 6,817 | `wheel` |
| Archive of Names | `archive` | `archivePress` | 5.4 × 6.6 × 5.1 | 21,800 | `platen`, `wheel`, `pinion` |
| Ivory Throne | `ivory` | `ivoryKnight` | 3.5 × 3.7 × 3.9 | 24,210 | nothing |
| Foundry of Wings | `foundry` | `foundryCrucible` | 6.5 × 3.5 × 3.6 | 21,429 | `crucible`, `melt` |
| Winter Basilica | `winter` | `winterReliquary` | 4.4 × 5.2 × 3.9 | 16,978 | `ember` |
| Garden of Eclipses | `garden` | `gardenTwinSun` | 4.0 × 4.1 × 3.6 | 13,136 | `sun`, `moon` |
| The Unsetting | `unsetting` | `unsettingRing` | 8.5 × 8.5 × 3.0 | 14,131 | `inner` |

Metres, from the middle of the base, +z towards the middle of the court. Roots, ice and rubble go up to 20 cm below the ground on purpose, and the keel of the prow 48 cm.

## To put one in the game

1. Add its line to `FETCH` in `js/realmprops.js`, for example `archive: () => import('./mesh/props_archive.js')`. The sheet `art/prop/archive.webp` is then found by name.
2. Run `node tools/preload.mjs`.
3. `await fetchProps('archive')`, then `prop('archivePress')`. The moving parts are children by name, about their own pivots.

Pivots, axes, ranges and the places for light, steam and embers are in `tools/propsockets_<bundle>.json`.

- **Buoy.** `bell` swings about z by up to 0.24 rad either way. Its lamp is the socket `lamp`.
- **Pearl.** `lid` closes about x, from 0 (open) to 0.75 rad. It does not shut on the pearl.
- **Clock.** `pendulum` swings about z by up to 0.2 rad. `hour` and `minute` turn about z (a falling angle is clockwise) and are built standing at ten to twelve.
- **Dial.** `wheel` turns about y with the small sun on its rim.
- **Press.** `platen` slides on y from -0.52 (down on the bed) to 0.3. `wheel` and `pinion` turn about x: give the pinion -18/7 of the wheel's turn so that the teeth keep together.
- **Crucible.** Give `crucible` and `melt` the same turn about x, 0 to 0.95 rad. The metal poured between spout and mould is an effect, from the socket `pour`.
- **Twin suns.** `sun` and `moon` nod about y by up to 0.45 rad either way.
- **Ring.** `inner` turns about x like a gimbal, all the way round.

## Pictures

`review/` was taken in the running game on a ruler's floor, with its camera, light and film, on a wide screen and on a phone (`-phone`). The props are at their built size and only stood there for the picture. The ruler and its opening blows are hidden.

    python3 tools/skin_realms.py                        # the sheets
    node tools/props.mjs sea hours archive ivory foundry winter garden unsetting
    node tools/realm-props-game.mjs concept-art/realms/landmarks/review
    node tools/props-review.mjs moves foundry foundryCrucible out.jpg
