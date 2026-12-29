# Cirrus | Scenery for The Thousand Lamps and The Choir Stair

**76 models · 46 for the Thousand Lamps and 30 for the Choir Stair**

The original brief covers batches A–D. The later Lamps additions are listed in E–H. References to paintings and review captures use paths inside the private `concept-art/` archive.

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

## G · Raise the Lamps skyline | 7 models

Added for the bold promenade mockup (`realms/03_thousand_lamps/mockup_promenade_bold.jpg`). All of it stands out over open air. Nothing here casts a shadow on the walk or takes room from a fight.

| ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- |
| `lampTower` | Tower of candles | 18.8 × 28.6 × 18.6 | Built at a little under half its size, after `props/turnaround_candle_tower.jpg`. A ledge under thick wax winds three and a half turns up a stone tower of deep blind arches, each with a panel, a sill, two orders of moulding and a column with a carved head, under stepped bands; a few hold saints and a few are open and dark. It ends in an eight-sided top storey, an open belfry and one great candle. A shrine of three arches at its foot (+z), and a fall of wax on either side of it. Its buttresses are lampFlank. Its ground is 4 m above the foot of the model. In three parts: `main`, `stone`, `wax`. |
| `lampFlank` | Tower buttress | 12.64 × 14.77 × 4.8 | After `props/turnaround_tower_buttress.jpg`, at the tower’s scale. A half arch climbs from a tall broken pier (+x) to the tower (-x), with candles and wax along its coping, ringed iron plates and chains on the pier, and an iron stand under the arch. Stands on both sides of the tower. The game hangs a small `lampChandelier` from the stand. |
| `lampRuin` | Broken cloister | 23.69 × 27.56 × 4.33 | After `props/turnaround_cloister_arcade.jpg`. Three pointed arches of two rounds on drum pillars with carved capitals, under a blind gallery. One end pier is whole (-x). The other has come down in steps, with the foot of a fourth arch. A saint in a gabled niche over an altar of candles on each face of both end piers. Stands 12 m below the walk on two piers and an arch. In two parts: `main`, `over`. |
| `lampCrane` | Builder’s hoist | 10.56 × 7.06 × 1.7 | An iron jib of lattice on a turntable, with a hook on its cable. On top of a wall or out over the drop. |
| `lampArm` | Wall arm | 4.7 × 3.59 × 0.5 | An iron arm on a curved brace. What hangs from it has its top 4.2 m out, level with the foot of the model. |
| `lampNiche` | Saint’s niche | 5.3 × 8.21 × 4.3 | After `props/turnaround_saint_niche.jpg`. A hooded saint with a dove in a round-headed niche under a gable, on an altar with a deep moulding, candles and long tongues of wax. Stands level with the walk, on the ledge of `lampButtress`. |
| `lampButtress` | Framing pier | 7.27 × 26.95 × 6.81 | A pier of the cloister’s masonry, 18 m above the walk, with corner pillars, a blind lancet and the feet of two arches broken off its head. The ledge in front of it (+z) carries `lampNiche`. Stands 8 m below the walk. |

## H · Rebuild the foot of the stair | 3 models

The chancel, the last hall before the great stair. The hall’s pedestals and wax banks and the row of small arches gave way to these.

| ID | Model | W × H × D | Form and function |
| --- | --- | --- | --- |
| `lampPortal` | Flying gate | 16.2 × 14.34 × 3.55 | After `props/turnaround_lamps_flying_gate.jpg`. One pointed arch of two rounds, 4.5 m wide and 11.5 m high, with what is left of its cusped tracery, under a ruined gable. A saint in a niche over each main pier (+z only, the niches behind are empty). A half arch with four pinnacles flies from each to an outer pier. The spire on one of those is whole (-x), the other is broken and its shaft has lost a corner. Candles on the plinths, at the foot and on iron brackets, front and back. Stands across the foot of the great stair. In two parts: `main`, `wax`. |
| `lampCandle` | Great candle | 1.89 × 2.69 × 1.89 | After `props/turnaround_lamps_giant_candle.jpg`. A candle as thick as a pillar, burnt down in the middle, higher at the back, on a chipped block of two courses. Wax hangs from its rim, stands in ropes at its foot and runs over the block to the floor. One large flame. |
| `lampCandelabra` | Bronze candelabrum | 1.02 × 2.81 × 1.02 | After `props/turnaround_lamps_candelabra.jpg`. Three lion-footed legs with scrolls, a fluted and twisted stem, eight arms below, four above and one candle over them all. Takes the place of the black iron one in this realm. |

## I · The eleven painted stages

Every painting in `concept-art/realms/03_thousand_lamps/stages` can be walked in Explore. Go to The Thousand Lamps and choose one from the stage list at the top of the screen, or from the Map. A stage also has an address of its own, such as `?explore=lamps&stage=waxworks`. Missions and boss fights still use the realm's usual walk and courts, and Ignace's walk is unchanged.

A visit starts at the camera the stage was painted from, so that the game can be laid over its painting. The other rooms continue it in the same style.

| Stage | Address | Rooms |
| --- | --- | --- |
| The Tithe Door | `tithe-door` | pilgrim walk, offering floor, shut gate, terrace of the counted, two aisles with their ledges, chapel of small sums, treasury of wicks |
| The Waxworks | `waxworks` | tallow door, the works, split stair, upper turn, candle store, gallery of first lights, mould room, cooling terrace |
| The Last Taper | `last-taper` | pilgrims' porch, the taper's court, the choir that went out, chandlers' loft, broken walk |
| Sister Wick's Court | `sister-wick` | stair foot, court, rope gallery, wick gallery, winding loft, rope yard |
| The Vigil | `vigil` | first lamp, lantern walk, weeping saint, unspoken names, wax chapel, thousand flames |
| The Spindle | `spindle` | rope landing, the crossing, spinners' yard, wax terrace, shrine of the last thread |
| Wax-Bailiff's Court | `wax-bailiff` | debtors' landing, court, foot of the press, counting house, weighing hall, mould cellar |
| The Unlit Nave | `unlit-nave` | sunken porch, nave, veiled saint, kept light, tower's foot, aisle of the unlit |
| The Snuffer's Court | `snuffer` | silent bridgehead, court, last fire, aisle of saints, store of dead candles, further terrace |
| The Shadow Play | `shadow-play` | latecomers' landing, stage floor, behind the cloth, cutting room, lamp hoist, empty benches |
| The Uncounted Soul's Court | `uncounted-soul` | uncounted door, court, reading aisles, crane yard, store of unnamed lamps, hoisting loft |

The four new boss courts have a round floor with the architecture round its edge. The Uncounted Soul's Court keeps the painted lantern in the middle. It is one marked block in [uncounted-soul.js](../../../js/halls/uncounted-soul.js) and can be taken out if a fight needs the whole circle.

- **Files.** [painted_stages.js](../../../js/painted_stages.js) lists the stages. Each has its plan and dressing in `js/halls/<address>.js`. [hall_plan.js](../../../js/hall_plan.js) has the rooms, stairs, heights and the painted camera, [hall_mason.js](../../../js/hall_mason.js) the helpers, [hall_floor.js](../../../js/hall_floor.js) the paving.
- **Heights.** Raised rooms and stairs can be walked in Explore only. Combat still runs on one level.
- **Light.** The painted halls have their own grade (`PALETTES.hall`), and a stage may set its exposure in `view.tone`.
- **Models.** Shared ones are in `tools/props_halls1.mjs` to `4`, [fittings.mjs](../../../tools/halls/fittings.mjs) (rails, lights, candle tower) and [wax.mjs](../../../tools/halls/wax.mjs) (poured wax). A stage's own are in `tools/halls/<address>.mjs`. They use the lamps texture sheet and are not in [models.csv](models.csv), which covers batches A to H.
- **Rebuild a few models at a time.** Name them, or every other model is dropped: `ONLY=hallFlowRailA,hallFlowPost node tools/props.mjs halls`, then `node tools/dress_night.mjs` and `node tools/preload.mjs`.
- **Downloads.** [halls_parts.mjs](../../../tools/halls_parts.mjs) shares the models out: `js/mesh/halls/common.js` for what several stages use and one file for each stage. A visit fetches those two. Run `node tools/halls_parts.mjs` when a stage starts to use a model it did not use before.
- **Taken from the paintings.** The Last Taper's court floor and sky, and the Shadow Play's sky and the shadows on its cloth, are made from their concept paintings. Everything else is modelled or drawn by code.

## J · The twelve stages of the Choir Stair

In **Explore**, choose **The Choir Stair**. First Breath opens onto a single walk with 28 stops and 29 crossings. Turn left to enter the choir or right to follow the hanging bells. Both approaches climb to Final Refrain. Choose a stage from the selector or the Map. Use **Map → Landings → All 28** to jump to the other side of a crossing, see the rear galleries or look back down the viaduct. The long point on each of the 13 [threshold seals](../../../js/choir/inlay.js) faces along the route. Drag to turn the camera and zoom in to see the machinery.

Open `?explore=stair&stage=first-breath` to start at the foot. Replace the last value with any address below. The original walk remains available in the selector or at `?explore=stair`. The arenas listed separately on the Map are the originals. Campaign encounters and Practice still use their flat arenas.

| Stage | Address | Floor | Look for |
| --- | --- | --- | --- |
| 01 · First Breath | `first-breath` | 0 m | A split wind chest and two rising ducts beneath a glimpse of the rose |
| 02 · The Rehearsal | `rehearsal` | +4 to +8 m | Staggered banks of pews, three terraces and a turn behind the bellows |
| 03 · The Open Book | `open-book` | +8 to +12 m | Two ways around the gilded spine, with the paper turning up at either edge |
| 04 · The Precentor | `precentor` | +12 m | Graduated metal rays above the conductor’s needle |
| 05 · The Bell Walk | `bell-walk` | +4 to +8 m | Three hanging frames, one empty, on an exposed diagonal viaduct |
| 06 · The Pendulum | `pendulum` | +8 to +12 m | A suspended weight with a through axle and counterwheels |
| 07 · Bell Without a Tongue | `belfry` | +12 m | A cracked bell swinging above a detached clapper |
| 08 · Final Refrain | `final-refrain` | +16 to +20 m | A shared apron, a spreading curved flight and two voices of the instrument meeting overhead |
| 09 · Evensong | `evensong` | +20 m | The shattered rose, unequal horns and an aisle behind the cradle |
| 10 · The Glass Soloist | `glass-soloist` | +16 to +18 m | A westward spur from the apron to a broken triptych |
| 11 · The Silent Keys | `silent-keys` | +18 to +20 m | A service gallery, ivory steps and the exposed backs of three manuals |
| 12 · The Rest | `rest` | +20 m | A winding key on the drum shaft and the missing run of teeth against empty sky |

The [plan](../../../js/choir/route.js) fixes the footprint, entry and camera of every landing in metres. The two branches share five four-metre rises. Each full flight has 24 steps in 8.33 m. A half flight has 12 in 4.17 m. The visible treads straddle a smooth walking surface. The curved steps at the crest use the [same profile](../../../js/choir/edges.js) for the map, movement and nosings. The five courts have a clear 33 m disc and a rear gallery 1.44 m higher.

Select **Overlook** beside a stage to step outside the organ. Drag to orbit, scroll or use the zoom button, and press the eye to restore the opening angle. Switching stages keeps this view. Moving, rolling, picking a landing or choosing **Return** takes you back on foot. Add `&look=overlook` to a stage address to open it directly. Each [camera arc](../../../js/choir/overlook.js) is relative to the stage’s first view and follows the open side of its gallery.

Look across the drop at the [court vaults](../../../js/choir/court-vaults.js). Each has a different silhouette below its arcade. Two banks of pipes hang under the Precentor. The Belfry opens into a hollow bell. Twelve pairs of ribs hold a ruby lantern below Evensong. The Soloist has an uneven cluster of cut glass and The Rest has a stationary gear with open spokes. The joint between each vault and the stone above it sits 7.9 m below the walking surface.

[choir_stair.js](../../../js/choir_stair.js) builds the landings from the modules in [js/choir](../../../js/choir). The new masonry, instrument parts, leaded glass and brass inlays are generated in the game. Existing props still use the [stair sockets](../../../js/mesh/sockets_stair.js). Four windows cast their own [tracery](../../../js/choir/projection.js) onto the paving. The glass and the colour on each step come from the same triangles. Only nearby rows of masonry need full detail. The [distance settings](../../../js/choir/distance.js) preserve the silhouette of the instrument on approach.

Run `node tools/preload.mjs` after changing the plan or dressing. Use `node --test tests/choir*.test.js` to check the routes, pivots, sightlines, clearances and light projections. For a full traversal, open First Breath in Explore and run `await (await import('./tools/choir-playtest.mjs')).choirPlaytest()` in the browser console. It walks both ways, including the branches, and checks the active stage, camera, footing and campaign save.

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
