# 11. The Garden of Eclipses

[All levels](../LEVELS.md) · [How to write a plan](../README.md)

> Two gardeners tend the same flower. They have never seen each other.

One garden, two suns, two paths that cross. One goes over the glass roof and the other goes under it, by the water. Each starts under one sun and ends under the other.

**Look.** Kew Gardens under two eclipsed suns. Glasshouses with bronze ribs, pale stone, black pools, white roots and lilies. Two eclipsed suns hang in the sky: an amber one on the left and a pearl one with a lilac edge on the right.

**Chosen painting.** Both: `11_garden_of_eclipses/option_a_twin_sun_botanical.jpg` and `option_c_inverted_canopy.jpg`.

**When the realm is won.** The shadows touch. Only one pair of shears falls.

## The route

- Two Shadows is on the middle terrace, 6 m above the water.
- **West, over the roof (+12 m):** The Hothouse, Keep It Dark, then The Heliotrope.
- **East, by the water (0 m):** The Cuttings, High Water, then The Grafter.
- They meet at The Sundial (+6 m), where the two shadows touch. The Two Gardeners are next to it.
- Saint Umbel is on an upper spur (+12 m). The Root Above is under the floor of the Gardeners, 24 m further down.

## Shapes and skylines

Each level has a floor plan that no other level in the game has, and one kind of giant of its own behind it. There are no broken arches or broken roofs here. Broken arches had turned up in so many realms that they made them look alike. Glass stands whole, and lath houses, trained trees and bronze petals take the other places. Where a painting shows broken glass, this table wins.

| Level | The floor plan is | On the skyline |
| --- | --- | --- |
| 1. Two Shadows | A figure of eight | The Temperate House, and pairs of suns on masts |
| 2. The Hothouse | One 206 m glasshouse with rooms like leaves on a stalk | The Palm House with its brick chimney tower, and boiler stacks |
| 3. Keep It Dark | A cut flower on a bent stem | The Hive, and metal flowers |
| 4. The Sun Trap | A lens: two curved walks that bulge apart and meet at the Heliotrope | The Alpine House, and lenses in forks |
| 5. The Cuttings | A root that splits and splits again | The Princess of Wales Conservatory, and stepped falls |
| 6. High Water | Two basins joined at the waist | The Waterlily House with giant pads, and water towers shaped like cups |
| 7. Grafting Beds | Open shears, turned 45° | The Treetop Walkway, and trees bound at the neck |
| 8. The Sundial | Half a clock face round the court | A giant gnomon, and the Temple of Aeolus beside the court |
| 9. The Citadel | A pinwheel of three bent arms | The Great Pagoda, and ringed spheres |
| 10. The Warrant | One tall flower: a 118 m stem and a cap | Bell glasses |
| 11. Three Signs | A three-pronged fork on a 216 m hall | Stacked plant cases |
| 12. Behind the Veil | A honeycomb of wet cells | Hanging roots |

## Kew Gardens

The realm borrows its great buildings from Kew. Eight of them stand on the skylines above, each at its real proportions, and they are drawn in `js/halls/garden/kew.js`. The long hall in The Hothouse is the Palm House from the inside.

Every walk is planted along the outside of its balustrade with palms, tree ferns, bananas and flower borders, so the plants never take floor from a fight. Each main court also has one or two small houses beside it, and no two courts have the same view. Keep both when a level is finished.

## Worth knowing

- The place where the paths cross is one spot seen twice: a root 24 m wide with a split bronze collar, a missing glass pane beside it and a violet wick threaded through. From above the player sees the bronze repair. From below, the knot and its reflection.
- The editor has only one floor at each spot, so one path cannot cross over another. Draw the crossing twice, once in The Hothouse and once in The Cuttings, with the other path as scenery.
- The suns stay on their own sides of the world however the camera turns. Everything throws two shadows.
- One piece exists: the twin-sun flower (4 × 4.1 × 3.6 m). The garden also has trellises, trees, wisteria, large instruments and glass roofs.
- The file names of paintings 03 and 06 can mislead. Go by the number: 03 is Keep It Dark, 04 is The Sun Trap, 06 is High Water and 07 is Grafting Beds.

## Who lives here

These four are designed but not made. Until they are, the game fills this realm with its shared enemies.

| Enemy | Role | What it does |
| --- | --- | --- |
| Sunblind Moth | Swarm | Folds its wings in shade, then rushes towards the first bright patch it can see. |
| Prism Lily | Beam caster | Turns a narrow beam through three petals. Each petal opens just before the next change of direction. |
| Shade Grazer | Hazard eater | Swallows a patch of shadow and inflates. It releases the stolen shade behind itself when startled. |
| Sundial Mantis | Ambusher | Holds one sickle upright. Its shadow lengthens across the floor before the other sickle cuts along it. |

**The Hothouse pack.** A Lily draws a cloud of Moths into its beam. A Grazer eats your nearest refuge. Move the shadow behind the Lily and turn its beam back through the swarm.

## The twelve levels

| Level | Kind | Boss | Threat | Twist |
| --- | --- | --- | --- | --- |
| 1. Two Shadows | Landing | – | 10 | Full Choir |
| 2. The Hothouse | Vanquish | – | 10 | Glare |
| 3. Keep It Dark | Altar | – | 10 | Shrapnel Saints |
| 4. The Sun Trap | First duel | The Heliotrope | 10 | Shrapnel Saints |
| 5. The Cuttings | Procession | – | 10 | Glare |
| 6. High Water | The Tide | – | 10 | Shrapnel Saints |
| 7. Grafting Beds | Second duel | The Grafter | 10 | Second Verse |
| 8. The Sundial | Honour guard | – | 11 | Glare |
| 9. The Citadel | Ruler | The Two Gardeners | 11 | Falling Candles |
| 10. The Warrant | Bounty | Saint Umbel | 11 | Full Choir, Glare |
| 11. Three Signs | Riddle | – | 10 | Glare |
| 12. Behind the Veil | Secret | The Root Above | 11 | Shrapnel Saints, Full Choir |

**Full Choir:** 40% more enemies. **Glare:** enemies hit 25% harder. **Shrapnel Saints:** the slain throw sparks where they fall. **Second Verse:** one in four of the slain rises again at half life. **Falling Candles:** now and then, light falls where you stand.

## Not decided yet

- Whether Keep It Dark, High Water and Three Signs get names of their own.
- Whether the light changes during a level or only between levels.

## 1. Two Shadows

Landing · no boss · `garden.arrival` · opens The Hothouse and The Cuttings

**One branch, two shadows.**

- **Job:** Clear the landing party.
- **The painting shows:** A round floor over black pools, between a whole glasshouse on the left and a broken one on the right. Both suns are in the sky.
- **Landmark:** A divided gate 20 m high with a 12 m gap, a forked white branch across it and the twin-sun flower beneath.
- One shadow falls on glass, the other in water. Each points out a path.
- **Sizes:** final room about 60 × 58 m. Landmark 36 × 20 × 8 m (width × height × depth). Floor at +6 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/01_two_shadows.jpg`

## 2. The Hothouse

Vanquish · no boss · `garden.west` · after Two Shadows · opens Keep It Dark

**Over the top of the hot glass.**

- **Job:** Survive two waves.
- **The painting shows:** A steaming glasshouse full of golden light, with a great white tree on the left and lilies in the pools.
- **Landmark:** Three roof vents, each a glass leaf 10 × 5 m, open to 62°.
- The path in crosses the root from above. The Cuttings can be seen passing beneath.
- **Sizes:** final room about 56 × 56 m. Landmark 12 × 11 × 7 m (width × height × depth). Floor at +12 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/02_the_hothouse.jpg`

## 3. Keep It Dark

Altar · no boss · `garden.watch` · after The Hothouse · opens The Sun Trap

**A gold flower that collects sunlight.**

- **Job:** Wake the altar and guard it for 28 seconds.
- **The painting shows:** A golden metal flower on a stand in the middle of a round floor, under a broken glass roof wrapped in roots.
- **Landmark:** A flower of beaten gold, 10 m across, with one of its twelve petals missing its tip.
- The painted flower is in the middle. The altar goes there, so the flower moves to the far edge.
- **Sizes:** final room about 54 × 62 m. Landmark 14 × 16 × 10 m (width × height × depth). Floor at +12 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/03_the_sun_trap.jpg`

## 4. The Sun Trap: The Heliotrope

First duel · boss · `garden.a` · after Keep It Dark · opens The Sundial and The Warrant

**Make it burn its own root.**

- **Fight:** Rotate its flower head by moving, then aim its beam into its roots. In the game now: “Aim the beam back through the root.”
- **The painting shows:** A round floor with tall pointed blades of glass standing round the back like an open crown. Both suns shine through.
- **Landmark:** Two fans of pointed glass, 20 m high, with one blade cut short.
- The root is a gold spot 2 m in radius, 2 m from the middle. The player lines it up with a beam 30 m long and 3.3 m wide.
- Keep strong lines of light off the floor.
- **Sizes:** final room about 58 × 64 m. Landmark 14 × 20 × 12 m (width × height × depth). Floor at +12 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/04_heliotrope_court.jpg`, the boss in `bosses/roster/11_garden_of_eclipses/46_the_heliotrope.jpg`

## 5. The Cuttings

Procession · no boss · `garden.east` · after Two Shadows · opens High Water

**Under the root, through hanging flowers.**

- **Job:** Intercept the procession. Let none escape.
- **The painting shows:** A long glass tunnel full of glowing plants leads to a round terrace beyond. Waterfalls drop from the rocks.
- **Landmark:** Glasshouse bays 18 m high with a trough and a bench of cuttings, three in a row.
- The path starts under the crossing. The player looks up through the missing pane.
- One bay is dark.
- **Sizes:** final room about 60 × 56 m. Landmark 12 × 18 × 8 m (width × height × depth). Floor at 0 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/05_the_cuttings.jpg`

## 6. High Water

The Tide · no boss · `garden.tide` · after The Cuttings · opens Grafting Beds

**Two flowers being joined into one.**

- **Job:** Hold the ground until the Tide goes out.
- **The painting shows:** Curved beds of water full of roots, stepping down round a small round floor. A broken glass dome stands behind.
- **Landmark:** Two round stone basins, one with a pale plant and one with a violet plant, joined by a fresh white cutting.
- Keep roots and spilled water off the fighting floor.
- **Sizes:** final room about 56 × 62 m. Landmark 18 × 6 × 8 m (width × height × depth). Floor at 0 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/06_grafting_beds.jpg`

## 7. Grafting Beds: The Grafter

Second duel · boss · `garden.b` · after High Water · opens The Sundial and The Warrant

**Two trees held like a pair of shears.**

- **Fight:** Sever borrowed limbs before they flower into different attacks. In the game now: “Cut the new growth before it flowers.”
- **The painting shows:** A round floor with large shears standing on plinths beside it. Broken glass arches curve in from both sides.
- **Landmark:** Two whole trees leaning together, 22 m high, held by an iron bar with two handles.
- Two guards grow 5 m out, and any left alive bring one more. The circle round the boss widens from 3 to 6 m with each guard.
- The deepest final room of any realm.
- **Sizes:** final room about 58 × 82 m. Landmark 42 × 22 × 20 m (width × height × depth). Floor at 0 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/07_grafter_court.jpg`, the boss in `bosses/roster/11_garden_of_eclipses/47_the_grafter.jpg`

## 8. The Sundial

Honour guard · no boss · `garden.gate` · after The Sun Trap or Grafting Beds · opens The Citadel

**The moment the two shadows touch.**

- **Job:** Defeat the two champions guarding the way.
- **The painting shows:** A huge bronze sundial fills a round terrace, its pointer leaning up from the middle. A warm glasshouse stands on the left and a cold chapel on the right.
- **Landmark:** A pair of sundial pointers 8 m high on the far side, with the twin-sun flower between them.
- The painting has one great pointer in the middle. Here it becomes two, so the champions have room.
- Seen from the way in, the two shadows make one point.
- **Sizes:** final room about 56 × 58 m. Landmark 24 × 8 × 8 m (width × height × depth). Floor at +6 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/08_the_sundial.jpg`

## 9. The Citadel: The Two Gardeners

Ruler · boss · `garden.ruler` · after The Sundial · opens Three Signs

**One shadow between two suns.**

- **Fight:** Swap a single shadow between rival suns to expose each gardener in turn. In the game now: “The safe shadow switches sides between the two suns.”
- **The painting shows:** A round floor inside a great glass dome with roots hanging through its top. One sun is on each side.
- **Landmark:** Two large instruments on cradles, 16 m high, one with an amber ring and one with a violet ring.
- The safe shadow is 4 m in radius and jumps between two spots, 4 m left and 4 m right of the middle. Keep permanent light off both.
- The floor is an iris of twelve leaves of dark glass and pale stone. One hinge near the front left has a broken pin.
- **Sizes:** final room about 56 × 62 m. Landmark 12 × 16 × 10 m (width × height × depth). Floor at +6 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/09_two_gardeners_court.jpg`, the boss in `bosses/roster/11_garden_of_eclipses/50_the_two_gardeners_ruler.jpg`

## 10. The Warrant: Saint Umbel

Bounty · boss · `garden.hunt` · after The Sun Trap and Grafting Beds

**A flower that has outgrown its glass.**

- **Fight:** Stand in a petal's shadow to survive the pulse, then flee the falling petal. In the game now: “Shelter beneath the petal, then flee its fall.”
- **The painting shows:** Enormous pale flowers rise over a ruined glasshouse, seen from below, above a round floor.
- **Landmark:** A flower 26 m high whose canopy is 20 m wide, bursting out of a glass bell.
- The player shelters under a petal 4.2 m in radius, 6 m out, then runs before it falls. Eight shots follow in a half circle.
- Paint no flower shapes on the floor. They would look safe.
- **Sizes:** final room about 62 × 74 m. Landmark 22 × 26 × 14 m (width × height × depth). Floor at +12 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/10_saint_umbel_court.jpg`, the boss in `bosses/roster/11_garden_of_eclipses/48_saint_umbel.jpg`

## 11. Three Signs

Riddle · no boss · `garden.clue` · after The Citadel · opens Behind the Veil

**Three plants under glass.**

- **Job:** Clear the wardens and follow the three signs in order.
- **The painting shows:** Three glass lanterns with glowing flowers stand round a round floor, among glasshouses and roots.
- **Landmark:** Three glass cases 10 m high, with a sprout, a bound graft and a flower.
- In the rear case a root goes down through the floor. That is the way to the secret.
- **Sizes:** final room about 54 × 56 m. Landmark 6 × 10 × 6 m (width × height × depth). Floor at +6 m.
- **Signs:** the order is 3, 2, 1, counted clockwise from the far side.
- **Pictures:** `realms/11_garden_of_eclipses/stages/11_three_signs_garden.jpg`

## 12. Behind the Veil: The Root Above

Secret · boss · `garden.secret` · after Three Signs

**Beneath the floor you fought on.**

- **Fight:** Watch the canopy's reflection to predict strikes from below. In the game now: “The roots close from the outside in.”
- **The painting shows:** A round floor under a glass dome that has been taken over by hanging roots. Dark arches frame the view.
- **Landmark:** The underside of the Gardeners’ iris, 24 m overhead, with roots reaching down to the water.
- Seven strikes, each 2.5 m in radius, walk in from 14 m out to the middle, along a line towards the player.
- The hinge with the broken pin is overhead, in the same place as above.
- **Sizes:** final room about 56 × 66 m. Landmark 30 × 25 × 12 m (width × height × depth). Floor at −18 m.
- **Pictures:** `realms/11_garden_of_eclipses/stages/12_root_above_court.jpg`, the boss in `bosses/roster/11_garden_of_eclipses/49_the_root_above.jpg`
