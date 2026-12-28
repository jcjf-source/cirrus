# Cirrus | Scenery for The Thousand Lamps and The Choir Stair

**73 models · 43 for the Thousand Lamps and 30 for the Choir Stair**

The original brief covers batches A–D. The later Lamps additions are listed in E–G. References to paintings and review captures use paths inside the private `concept-art/` archive.

Work in `jcjf-source/cirrus`. Build the environments for realms 3 and 4 in the existing scenery pipeline. Start with A, render both sets from the play camera, refine them, then continue through B, C and D in separately reviewable commits. If the session only fits one batch, finish A end to end and identify the next unbuilt IDs. A pivot, a palette swap or a mirrored copy never counts as another model.

The eight local enemy types and ten bosses already have models. Leave those rigs, character art, realm order, audio and gameplay alone. The game integration pass covers placement, lighting, active effects, floor rendering, collisions and encounter code.

## Look first

Both realms use **Option A** in the [realm art index](../REALMS.md). Look at the [current game beside the paintings](REFERENCE.md) before starting. The [model checklist](models.csv) has one row per prop.

| Realm | Approved painting | Secondary reference |
| --- | --- | --- |
| 3 · The Thousand Lamps | Cloister of Wax (`realms/03_thousand_lamps/option_a_candle_cloister.jpg`) | Cloister of Candles (`zones/zone_02_cloister_of_candles.png`) |
| 4 · The Choir Stair | Rose-Window Reliquary (`realms/04_choir_stair/option_a_rose_window_nave.jpg`) | Rose Window Reliquary (`zones/zone_03_rose_window_reliquary.png`) |

On the current build the approaches hint at these places. In combat the white stone, wheel inlay, stair, statues and braziers repeat. Frame a fight on a narrow phone and most of what remains is the floor and the foot of the scenery. Give each realm three legible distances.

| What survives the crop | The Thousand Lamps | The Choir Stair |
| --- | --- | --- |
| At your feet | Broad uneven dark umber flags, dull brass wick channels, cooled ivory wax folded over the edge | Long blue-black stone courses, narrow brass lines like organ keys, small angular chips of coloured glass |
| Just behind the boss | Heavy rounded niches, nested rows of candles, drooping chains, deep scallops of tallow | Open pointed arches, steps of pipes, slotted screens, crisply cut ribs and exposed bell frames |
| Against the sky | A low, wide silhouette with one leaning mass of wax climbing above it | A pierced ruby wheel held high between very thin uneven spires |

**Lamps** should feel warm, laden and continually tended. Mix newly cut pale candle ends, abandoned pools hardened in layers, charred wick tips, soot climbing old stone and polished patches where hands have worn the bronze. Let gravity drive every drip. Leave some fittings empty. Keep bright orange for live flames.

**Stair** should feel tall, airy and playable like an instrument. Alternate clustered verticals with deep open air. Show real pipe mouths, channels cut into stone, chipped gold ribs and lead holding panes together. Let one rose dominate. A few trailing lilac flowers can soften a high corner. Keep the saturated red in the high glass and leave the ground quiet for attack warnings.

## A · Establish both places | 12 models

Suggested envelopes are **width × height × depth in metres**. Each ID is a standalone, reusable prop. Record the dimensions you actually build. Fit each row independently into the scene. For instance, the bank of candles can hug the shrine, stand against a wall or run along a bridge.

| ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- |
| `lampShrine` | The thousand-wick shrine | 6 × 5.8 × 1.55 | Three recessed round bays. One has almost disappeared under a leaning tower of fused votives. Chisel steps, recesses and bronze ladders into the lower third. Mark the primary wick tips. |
| `lampBank` | Votive bank | 2 × 1.15 × 0.85 | A dense stepped bank with one low end, uneven collars, visible hollow tops and a joined skirt of cooled wax. Mark three wick tips. |
| `lampArcade` | Cloister bay | 4 × 3.6 × 1.2 | Low semicircular arch, thick joints, soot beneath the crown and a sagging chain. Keep the central opening clear. Repeatable span. |
| `lampRail` | Wax-buried parapet | 2 × 0.65 × 0.44 | Bronze loops half lost in a broken wave of ivory wax. Model both sides and its top. Expose both join planes. |
| `lampApron` | Overflowing stair lip | 2 × 0.55 × 0.48 | Edge mount. Rounded lobes spill down the vertical face, leaving the dark step visible between trails. One heavy drip hangs clear. |
| `lampChandelier` | Processional corona | 3.31 × 2.42 × 3.31 | Top mount. Four chains hold a level ring with scrolls on its band. Eight cups stand outside it on spikes, one candle burnt out. Mark the cups. |
| `stairRose` | Freestanding rose window | 7.2 × 8.8 × 1.45 | Stand on two pierced feet. A ruby wheel with deep radial tracery, nested petals, real holes and a damaged outer sector. Separate `panes` from stone for later lighting. |
| `stairPipes` | Stepped organ rank | 3 × 6 × 1.15 | Graduated flues with bevelled mouths, cutaways, braces and a carved wind chest. Keep the rise visibly asymmetric so two banks can frame the rose. |
| `stairLancet` | Open nave bay | 4 × 6.4 × 1.1 | Narrow clustered ribs split into two pointed openings under an open trefoil. A slim finial breaks the skyline. Repeatable span. |
| `stairRail` | Choir screen rail | 2 × 0.68 × 0.36 | Slotted black stone with brass uprights and a thin stepped cap. Leave air between the uprights. Show the rhythm from above. |
| `stairApron` | Glass stair lip | 2 × 0.5 × 0.4 | Edge mount. Long dark flutes alternate with recessed leaded lozenges. Chips expose the pale stone core. No light band across the tread. |
| `stairWreck` | Fallen pipe bundle | 2.15 × 0.56 × 0.8 | Three crushed pipes in a loose strap. Open bells, torn metal and dark hollow ends point different ways. Strong diagonal in plan view. |

**Also in A**, provide one quiet, tileable floor study per realm, separate from the 60 models. A square top-down material sample with its intended metres per repeat is enough. Include an edge detail in the preview using the matching apron. Use large value shapes, broken seams and muted wear. Keep the centre free of bright circles, arrows, glowing cracks, red shards or lines resembling attack warnings. The game integration pass will adapt these studies to `js/court_floor.js`. Leave the walkable plane flat.

**First check**. Assemble two small scenes using those six models per side, including repeated bays, an apron and the ground study. Show the same elevated view in landscape and portrait, with a character for scale. Crop out the skyline and check the lower portion in greyscale. Wax should still look heavy and pooled, the Stair thin and fluted. Fix the shapes before scaling up production.

## B · Build the route | 16 models

Make these snap into short sequences. Use 2 m rail lengths and 4 m architectural spans. Each realm should have its own arrival, crossing and threshold even when the camera is looking down.

| ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- |
| `lampGate` | Processional gate | 5.66 × 4.51 × 1.56 | Round arch under a sooty keystone, a carved ring round its opening. Votive ledges, an urn and a curved shoulder on either side. Leave at least 3 m of clear width and 3 m of headroom between the wax. |
| `lampPier` | Corner pier | 0.85 × 2.4 × 0.85 | Square courses cap a swollen bronze waist. Eyelets on two faces take chains. Use at arcade ends. |
| `lampAlcove` | Hooded lamp niche | 2 × 2.8 × 0.9 | Deep shell-shaped reflector in masonry. Make the articulated hood `lid` pivot over a single wick. |
| `lampBridge` | Bridge undercarriage | 4 × 1.65 × 1.5 | Edge mount. Shallow corbelled arch with bronze braces, old chain eyes and wax stalactites. Joins under either side of the deck. |
| `lampAnchor` | Chain bollard | 0.7 × 0.67 × 0.7 | Squat worn bronze cleat sunk in tallow. Two large opposing holes, a broken chain link and a broad readable top. |
| `lampCascade` | Hanging wax shelf | 2.5 × 3.1 × 1.1 | Edge mount. A dislodged slab trapped in a deep curtain of cooled wax, threads breaking into detached-looking tips. Readable from below. |
| `lampWheel` | Chain hoist | 2.4 × 2.6 × 1.4 | Broad timber axle in iron cheeks, thick chain and a winding handle. Separate `wheel` at its horizontal axle. |
| `lampBowl` | Suspended oil bowl | 1.35 × 2.1 × 1.32 | Top mount. Copper bowl on four converging chains with three wicks afloat on dark oil. Mark the flames. |
| `stairPortal` | Divided choir door | 5.6 × 7.8 × 1.35 | Tapered archivolts peel apart above a 3 m wide and 3 m high clear opening. Recessed pinions at the shoulders. |
| `stairSpire` | Pinnacle pier | 1.2 × 8 × 1.2 | Open belfry needles around a much taller central dart. Deep undercuts throw narrow shadows down its shaft. |
| `stairButtress` | Flying buttress | 4 × 4.5 × 1.15 | One directional strut with a second thin support below. Leave a large cutout against the sky. Put the tall end on the left in front view. |
| `stairBridge` | Underslung organ bridge | 4 × 2.25 × 1.2 | Edge mount. Descending lengths of hollow resonator tube in a pointed truss. Give each bottom opening a lip and a dark interior. |
| `stairNewel` | Tuning fork post | 0.5 × 0.7 × 0.5 | Split brass tines caught in a lead clamp. Align with the screen rail and leave an obvious fork in plan view. |
| `stairBalcony` | Cantor balcony | 3.8 × 2.3 × 1.5 | Edge mount. A faceted underside converges on a long drop finial. Empty slots pick up the pattern in the rail above. |
| `stairPendulum` | Suspended metronome | 1.15 × 3.7 × 0.7 | Top mount. A thin rod ends in a pierced brass diamond. Keep `arm` separate, pivoted at its pin with room to swing. |
| `stairCenser` | Pierced incense tower | 0.8 × 2.1 × 0.8 | A tall narrow brazier with stepped vents, a cage and a pointed cap. Mark the upper smoke outlet. |

## C · Show who lived here | 12 models

Group these into little scenes. Give them distinctive top surfaces and large breaks in silhouette. Spend detail on the heavy wax at the rim of a melting pot or the splayed tools beside a missing pane. Keep the travel lane free.

| ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- |
| `lampMoulds` | Candle maker’s bench | 2.21 × 1.42 × 0.9 | Two racks of bronze moulds, a mould of two leaves lying open, tied tapers, a knife and pots on the shelf below. |
| `lampVat` | Melting cauldron | 1.51 × 1.44 × 1.39 | Copper pot on an iron ring with a pan for the fire below, pale wax over its rim and spout, and a ladle. |
| `lampTapers` | Bound tapers | 1.25 × 0.48 × 0.75 | A tied bundle split at one end. Several snapped lengths reveal dark cores. Broad wax paper band around the middle. |
| `lampLadder` | Keeper’s ladder | 1.1 × 3.1 × 1 | Bowed leaning rails, wax crust on the lower rungs, an iron hook and a tiny hanging tool bucket. Feet at the origin plane. |
| `lampLantern` | Hand lantern | 0.44 × 0.85 × 0.5 | Six frosted panes in pointed frames under a sooty dome, with a carrying loop. Mark its light. |
| `lampRemains` | Spent offering | 1.35 × 0.32 × 0.84 | A shallow cracked tray, blackened stumps, curled wick ends and a wax seal impressed into the cooled pool. |
| `stairPew` | Carved choir stall | 2 × 1.7 × 0.9 | Hinged-looking seat with an exposed underside, exaggerated end carving and a narrow void behind the backrest. Repeats in banks. |
| `stairFolio` | Unbound choir book | 0.95 × 0.22 × 0.68 | Fat split binding, stepped parchment and a ribbon over one corner. Abstract ruled marks only. |
| `stairTools` | Glazier’s tray | 1.1 × 0.23 × 0.7 | Fan of blue, violet and pearl glass offcuts beside lead strips and running pliers. Chips sit inside a dark tray. |
| `stairShard` | Broken tracery | 1.65 × 0.62 × 0.92 | A fallen curved stone rib holding a few teeth of lead and one intact petal of glass. The missing sector matters. |
| `stairBellows` | Organ bellows | 1.9 × 1.12 × 1.1 | Leather folds in a wedge between boards. A broad bronze duct at the low end gives it a direction. |
| `stairFlowers` | Hanging wallflowers | 1.2 × 1.8 × 0.62 | Edge mount. A narrow asymmetrical fall of lilac flowers rooted in cracked stone. Clumps and trailing gaps keep the silhouette fine. |

## D · Give every boss a place | 20 models

Two pieces per court. These are scenery proposals based on the existing encounters. Keep them recognisable while dormant. Movement, puzzle states, damage, highlighted targets and cast shadows belong to the game. Keep decoration visually distinct from an active target.

Use the [Lamps boss paintings](../../bosses/roster/03_thousand_lamps/), Ignace turnaround (`bosses/turnaround_ignace_open.png`), [Stair boss paintings](../../bosses/roster/04_choir_stair/) and Evensong turnaround (`bosses/turnaround_evensong_shattered_unison.png`) to echo one detail from each character in its court.

| Boss and game ID | Model ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- | --- |
| Sister Wick · `wick` | `lampSpindle` | Wick winder | 2.63 × 1.84 × 1.47 | A wooden drum between iron wheels, cream rope over black wick, one end trailing on the floor. Separate spool and crank on its axle. |
| Sister Wick · `wick` | `lampBraids` | Drying frame | 3.8 × 3.3 × 1.1 | An uneven curtain of dipped wicks in bundles. Half have burned short, leaving an arch of absence. |
| The Wax Bailiff · `bailiff` | `lampPress` | Judgement press | 4.06 × 3.93 × 1.88 | A screw press between two stone piers: handwheel, screw and plate over a bed of wax. Separate stamp for vertical travel. |
| The Wax Bailiff · `bailiff` | `lampCasting` | Armour casting trough | 2.5 × 0.95 × 1.35 | A half-extracted wax pauldron in a cracked two-part mould. Turn the concave half towards the camera. |
| The Snuffer · `snuffer` | `lampHood` | Extinguisher gantry | 3.4 × 4 × 1.5 | A black conical snuffer on a short lift chain. Keep the sliding `hood` separate, with a blackened hollow mouth. |
| The Snuffer · `snuffer` | `lampCradle` | Sheltered wick | 0.9 × 0.95 × 0.85 | A tiny pale cup inside two shielding hands of brass. Mark the wick for a carried flame. Supply it unlit. |
| The Uncounted Soul · `uncounted` | `lampProjector` | Shuttered lantern | 1.38 × 2.28 × 1.39 | A brass searchlight in a yoke on a stone plinth. Pivot head at the trunnions. Mark the lens centre and forward axis. |
| The Uncounted Soul · `uncounted` | `lampScreen` | Wax shadow screen | 4.19 × 3.37 × 0.93 | A pale cloth drawn between two crooked posts on a long stone base. A smooth empty centre receives live shadows. |
| Ignace · `lamp` | `lampHalo` | Keeper’s halo | 6.56 × 4.42 × 2.88 | A half rose of bronze ribs and tracery with spear points, hung with lanterns, on a stone dais with steps. Mark a small set of principal lights. |
| Ignace · `lamp` | `lampFurnace` | Last-light furnace | 3.2 × 2.6 × 1.55 | A spent-ash catchment under heavy jaws. Recess a cold firebox and mark its centre. Keep the hinged `grille` separate. |
| The Precentor · `precentor` | `stairLectern` | Conductor’s rostrum | 2.6 × 2.3 × 1.5 | Two flared desks at different angles, open folios and a brass baton rest. Striking silhouette from above. |
| The Precentor · `precentor` | `stairBeat` | Beat indicator | 1.55 × 3.8 × 0.9 | A brass fan with a broad ivory `needle` turning at the bottom of the scale. Leave beat marks unlit. |
| The Bell Without a Tongue · `clapper` | `stairBell` | Empty belfry | 3.6 × 4.8 × 1.55 | Side frame and a hollow cracked bell with a conspicuously empty throat. Separate `bell` on the transverse axle. |
| The Bell Without a Tongue · `clapper` | `stairTongue` | Retired clapper | 2.3 × 1.15 × 1.1 | The weight lies diagonally on worn trestles with a snapped shackle and a few heavy links. This stays in the gallery. |
| The Glass Soloist · `soloist` | `stairMirror` | Solo pane | 1.55 × 3.2 × 0.65 | A tall, two-sided faceted mirror on a narrow foot. Separate `pane` about its vertical axis. Leave the reflection and shadow to the renderer. |
| The Glass Soloist · `soloist` | `stairFrames` | Vacant triptych | 4.5 × 4.25 × 1.1 | Three empty splintered surrounds with lead curls gripping the corners. Leave open sky behind the middle frame. |
| The Rest · `rest` | `stairDrum` | Pinned music cylinder | 3.6 × 2.1 × 1.55 | Short pins arranged in interrupted rows, a large winding key and a toothed comb. Separate `drum` on its horizontal axle. |
| The Rest · `rest` | `stairKeys` | Silent keyboard | 2.6 × 1.15 × 1.05 | A broken keyboard carved as steps, dark gaps where keys are gone. Separate one `key` hinged at the back. |
| Evensong · `choir` | `stairVoices` | Three speaking mouths | 6.9 × 7.2 × 1.5 | Three offset organ towers open into flared acoustic horns of different lengths. Mark each throat. Keep the three profiles legible in silhouette. |
| Evensong · `choir` | `stairThrones` | Choir of empty seats | 4.8 × 3.1 × 1.4 | Three high stalls share one plinth. The centre back has split down the middle and the outer two lean away. Echo the broken triad above. |

## E and F · Light the Lamps courts | 7 models

Added for the candle cloister keyframe. Wax gathers on the steps, the rail and the central stair. The floor stays bare so warnings read clearly.

| ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- |
| `lampDrift` | Candle rail | 2 × 0.75 × 0.47 | A thin bronze rail with one stout candle after another drowned in its own wax. Small candles between. The wax reaches both ends at one height. |
| `lampVigil` | Lights on the step | 0.99 × 0.35 × 0.4 | Seven small candles in one low pool for the lowest step of a court. |
| `lampWeep` | Wax down a riser | 1.46 × 0.48 × 0.34 | Edge mount. Two spills of wax under the heaps of the candle rail, spread out on the step below. |
| `lampSpill` | Wax on the stair | 0.88 × 1.83 × 2.31 | Six treads of .24 by .36 m under one run of wax, a few candles standing in it. Going up is -z. |
| `lampSconce` | Arcade end | 1.59 × 3.76 × 1.16 | A half pier with an arm of stone and a lantern hung from it. |
| `lampBell` | Passing bell | 4.39 × 3.23 × 2.02 | Two carved piers and an iron beam. A bronze bell hangs over a low table with candles. |
| `lampVotive` | Votive steps | 2.5 × 1.76 × 1.58 | Three tiers of stone with pointed arches on their fronts, candles lit and burnt out. |

## G · Raise the Lamps skyline | 6 models

Added for the bold promenade mockup (`realms/03_thousand_lamps/mockup_promenade_bold.jpg`). All of it stands out over open air. Nothing here casts a shadow on the walk or takes room from a fight.

| ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- |
| `lampTower` | Tower of candles | 14.76 × 24.49 × 14.76 | Built at about a third of its size. A ledge of wax winds up a dark drum of deep pointed niches, stone ribs and bronze gallery rings to a crown of tall candles. No two storeys match and the whole of it leans. Thin strands of ivory wax hang in layers between the niches, and small bronze lanterns off the upper ledges. |
| `lampRuin` | Broken cloister wall | 18.4 × 29.61 × 2.8 | Three pointed arches on slender columns 10 m high, under a blind gallery whose far end has fallen. Large blocks, stepped cornices over bands of bronze, and soot under the crowns. The sky shows through them. Stands 12 m below the walk on two piers. Votives on the sill. Never within reach. |
| `lampFlyer` | Broken buttress | 13.55 × 16.74 × 4 | Half an arch that comes down from the tower to a broken pier, with candles all the way up its coping. The high end is at -x. |
| `lampCrane` | Builder’s hoist | 10.56 × 7.06 × 1.7 | An iron jib of lattice on a turntable, with a hook on its cable. On top of a wall or out over the drop. |
| `lampArm` | Wall arm | 4.7 × 3.59 × 0.5 | An iron arm on a curved brace. What hangs from it has its top 4.2 m out, level with the foot of the model. |
| `lampNiche` | Saint’s shrine | 6.04 × 26.05 × 4.05 | A pier with a hooded saint in a gabled niche, cornices banded in bronze, half an arch broken off its head, and a shelf of candles under wax with soot above it. Stands 8 m below the walk. |

## Build and delivery

### Fit the existing camera and court

- Author in metres, Y up, +Z towards the viewer when placed on the back walk, X along the span. Default origin at the centre of the base. Top mounts hang from the origin. For an edge mount place the origin at the middle of the upper attachment edge, ornament descending below Y = 0, visible face towards +Z. Document exceptions.
- The final island has a 16.5 m radius. The back walk is centred near radius 21.85 m, 1.44 m above the floor. Set large landmarks back there. In a mock-up keep the front open, keep forward details below 0.7 m and leave bridge and boarding lanes clear. Hang the corona from a high side support, away from the player.
- Give the eye somewhere to rest. For instance, try shrine, two short banks and one empty arch for Wick, then replace the shrine with the press and flank it with casting troughs for the Bailiff. Try a single rose over a broken line of pipes for the Precentor, then let the great empty bell occupy that gap for the Bell. Save the halo and the three mouths for the rulers.
- Test each repeatable bay end to end. Rails use ends at X = ±1 m and 4 m bays at ±2 m. Make tops and visible backs convincing. Show real depth in the wax, pipe rims and tracery at grazing angles. No painted-on openings, coplanar overlays, baked flames, particles, light shafts, cast shadows or combat effects.

### Match the scenery pipeline

1. Read [the existing loader](../../../js/realmprops.js), [prop kit](../../../tools/propkit.mjs), [builder](../../../tools/props.mjs), [Shelf example](../../../tools/props_shelf3.mjs), [Orchards example](../../../tools/props_orchards3.mjs) and [skin builder](../../../tools/skin_props.py). For placement context see [the court layouts](../../../js/arena_plans.js), [gallery](../../../js/court_gallery.js), [citadel](../../../js/citadel.js) and [floor](../../../js/court_floor.js). The approach already has smaller procedural props in `js/cloister.js` and `js/reliquary.js`.
2. Add reproducible modelling source in `tools/props_lamps.mjs` and `tools/props_stair.mjs` or related modules. Register both sets in `SET` and `BUILD` in `tools/props.mjs`. Extend `tools/skin_props.py` and `tools/propmaps.json` with one shared atlas per realm. Keep existing packs intact. The two new realm keys are `lamps` and `stair`. All prop IDs share one namespace.
3. Keep fixed detail in `main`. For a moving part supply its actual hinge in `at` and author its vertices relative to that hinge. Name parts exactly as listed. Record local [x, y, z] sockets for wicks, lamps and other effects, including the parent part and rotation axis where relevant. Provide data beside the source, with no invisible geometry for markers.
4. Use the existing packed mesh format. Stay below 65,536 vertices in any one part and take care with UV gutters. One part costs one draw per instanced group. A useful starting range is 200–1,000 triangles for small scatter, 1,000–4,000 for bays and 4,000–10,000 for singular landmarks. Preserve silhouettes first. Report actual counts and compressed sizes.
5. The shared material uses an alpha cutout at 0.5. Give glass a readable painted colour at rest with clear gaps in the leadwork. Isolate any requested pane group for future lighting. Rely on the game for glow, reflections and animation.
6. Supply `js/mesh/props_lamps.js`, `js/mesh/props_stair.js`, `art/prop/lamps.webp` and `art/prop/stair.webp` plus the source needed to regenerate them. Keep the floor studies and review renders out of the runtime atlases. Integration will register the new packs in `js/realmprops.js` and place the pieces. Leave the loader, combat, navigation and realm progression unchanged.

### Verify each batch

The first two commands require adding the new builder entries above. Run from the repository root with Node, Python, NumPy and Pillow. Include only the generated versioning changes from the preload step in `index.html`.

```sh
python tools/skin_props.py lamps stair
node tools/props.mjs lamps stair
node tools/preload.mjs
node --test "tests/*.test.js"
```

- Rebuild twice with the same inputs and verify repeatable output. Import both new packs beside the two old ones, check unique IDs, finite bounds, UVs, indices, moving parts and socket positions. The existing [scenery tests](../../../tests/realmprops.test.js) illustrate the format.
- Include a labelled sheet of every model in the batch, plus a small scene from each realm. Show the A views at 1366 × 768 and 390 × 844 with the same scale and framing. Show the active range of moving parts separately. Flag any views that could not be rendered.
- Return the IDs built, actual bounds, triangle and part counts, pivots, sockets, atlas sizes and test results with the PR. List remaining IDs explicitly if the batch is incomplete. The [CSV checklist](models.csv) follows exactly the order above.
