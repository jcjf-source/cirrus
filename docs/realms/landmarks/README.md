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

## The twelve stages of the Court of Hours

Each stage of this realm also has a landmark round its last floor, cut in code from `js/hours/` and not from a bundle.
`js/hours/stages.js` says what stands where, in metres from the middle of that floor. Nothing, however far it swings, comes
nearer than 18.5 m (16.5 m in Clock Street, whose props stand inside the railing); `tests/court_of_hours.test.js` measures it. `hoursGlass` and `hoursClock` are set into two of them in Explore.

![The twelve stages](court_of_hours.jpg)

| Stage | Landmark | Where it is cut |
| --- | --- | --- |
| [The First Dial](http://localhost:8000/?explore=hours&stage=first-dial) | the broken blade of the first sundial | `relics.js` |
| [Borrowed Time](http://localhost:8000/?explore=hours&stage=borrowed-time) | three arcades with a great sand-glass in each | `street.js` |
| [Keep It Dark](http://localhost:8000/?explore=hours&stage=keep-it-dark) | the counting house and its scales | `street.js` |
| [The Borrower](http://localhost:8000/?explore=hours&stage=loan-office) | the crown of stolen hands | `relics.js` |
| [Clock Street](http://localhost:8000/?explore=hours&stage=clock-street) | six clock houses, a ruined seventh, and the broken road between two arcades | `street.js`, `clock_street.js`, `town.js` |
| [High Water](http://localhost:8000/?explore=hours&stage=high-water) | the bridge whose road is a clock hand | `relics.js` |
| [The Pendulum Twins](http://localhost:8000/?explore=hours&stage=long-swing) | the beam of the Twins | `gates.js` |
| [Noon Gate](http://localhost:8000/?explore=hours&stage=noon-gate) | the gate with noon cut out of its sun | `gates.js` |
| [Meridian, the Stolen Noon](http://localhost:8000/?explore=hours&stage=citadel) | the solar armillary | `gates.js` |
| [The Late Courier](http://localhost:8000/?explore=hours&stage=warrant) | two late posts on wings | `relics.js` |
| [Three Signs](http://localhost:8000/?explore=hours&stage=three-signs) | three spheres that saw it | `relics.js` |
| [Yesterday’s Champion](http://localhost:8000/?explore=hours&stage=behind-the-veil) | the thirteenth hour | `relics.js` |

### Dressing a stage

Clock Street was the first stage to be filled in, after its painting, and is the pattern for the others.

![Clock Street](clock_street.jpg)

![Six of its courts](clock_street_courts.jpg)

- **The painting decides.** These places are dreams, not towns. Nobody lives here, nothing is for sale, and the largest things are held up by nothing.
- **Leave sky.** Whatever stands past the railing stands on its own torn-off rock, with cloud under it and between it and the next.
- **One great thing at the end of the view.** Here a sun of brass turns inside its rings. Everything else draws the eye to it.
- **Build large pieces from a kit.** `town.js` has the great arch and its pier, a domed gate, girders, steps, rock, weights and brass men.
  Repetition is right for arches; break it with a clock, a train of wheels, or an arch that stops half way.
- **Three sizes in every view.** An arcade, a brass man, and something a hand could pick up.
- **Leave the floor to the fight.** Groups of enemies come later. Broken stone, sand and fallen wheels lie against the railing, and the middle
  of every court is free.
- **Say what a thing is made of.** A colour in `carve.js` or `town.js` carries a surface (`lay`), and `surface.js` gives it grain, relief, joints, wear and
  shine. `python3 tools/hours_pbr.py` paints the eight surfaces into `art/prop/hours_*.webp`. A stage opts in with `surfaceMat`; so far only Clock Street does.
- **Make it long.** Clock Street runs about 420 m from the ship to the far rail: eight courts, streets between them and five side rooms, one of which is a loop.
  `route.js` holds the courts, their shapes and which joins which. `yard.js` makes the pieces, and `long_street.js` says what stands where.
- **Turn the street.** Each bend hides the next court until the player is nearly there. The camera always looks north, so nothing tall stands south of a floor.
- **Know each court by one thing.** A mainspring, pendulums, rings, hourglasses, a great bell, a broken dial. Its floor pattern belongs to it alone.
- **Draw what is near.** Every piece has three levels of detail and a distance past which it isn't drawn. `tests/clock_street.test.js` holds the budget for each court.
- **Give the stage its own sky.** `STAGE_SKIES` in `data.js` changes the light, haze and clouds of one stage and leaves the rest of the realm alone.
- **Let the distance go pale.** Detail near the railing, haze behind it, cloud in every gap. When a view feels thin, try taking something away first.
- **Slow things move.** Weights, wheels, rings and floating stone. Copies share one instanced mesh, and hold still for steady motion.
- **Pay for it once.** `reducedModel` cuts each kit only as fine as it will be seen. A phone also leaves out faces no camera can reach.
