# Realm landmarks

Explore the twelve landmarks in realms 5–12. Each walk loads its own models and textures. The [realm guide](../REALMS.md) lists the original paintings in the separate concept archive.

## Where to find them

With the [local game running](../../../README.md#run-it), open a link below or pick the named stop on the map. Use Look to walk around a model at ground level.

| Realm | Stops in Explore |
| --- | --- |
| Silent Sea | [Wrecked bow at The broken keel](http://localhost:8000/?explore=sea&at=3), [bell buoy at The shallows](http://localhost:8000/?explore=sea&at=4), [pearl shrine in The vault](http://localhost:8000/?explore=sea&at=7) |
| Court of Hours | [Clock in The galleria](http://localhost:8000/?explore=hours&at=4), [broken hand at The sundial](http://localhost:8000/?explore=hours&at=5), [hourglass in The vault](http://localhost:8000/?explore=hours&at=8) |
| Ivory Throne | [The kneeling guard](http://localhost:8000/?explore=ivory&at=2) |
| Foundry of Wings | [The first pour](http://localhost:8000/?explore=foundry&at=2) |
| Archive of Names | [The great press](http://localhost:8000/?explore=archive&at=5) |
| Winter Basilica | [The glacier crypt](http://localhost:8000/?explore=winter&at=5) |
| Garden of Eclipses | [Twin suns](http://localhost:8000/?explore=garden&at=2) |
| The Unsetting | [The broken crown](http://localhost:8000/?explore=unsetting&at=5) |

## Model dimensions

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

## How the game loads them

`js/realmprops.js` registers the bundles. Each realm builder chooses the position and collision footprint, then calls `landmark` in `js/landmarks.js`. If a bundle fails to load, the builder keeps the original scenery. The landmarks only appear on Explore walks, outside the fighting circles. Run `node tools/preload.mjs` after a change. [The browser playtest](../../../tools/realm-playtest.mjs) checks the models, routes and arena rims.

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

The separate archive contains wide and phone views under `concept-art/realms/landmarks/review/`. The review tool temporarily puts each model at full scale on a ruler’s floor, with combat hidden. Use the walk links above to see the final placements.

    python3 tools/skin_realms.py                        # the sheets
    node tools/props.mjs sea hours archive ivory foundry winter garden unsetting
    node tools/realm-props-game.mjs concept-art/realms/landmarks/review
    node tools/props-review.mjs moves foundry foundryCrucible out.jpg
