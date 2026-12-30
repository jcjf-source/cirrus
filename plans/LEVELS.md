# The levels of the game

Every realm has twelve levels in the same pattern: **five with a boss and seven without**. Put a **Boss** marker only in the five. The names and jobs here come from the game's own chart, [atlas.js](../js/atlas.js).

## Notes on each level

The ten realms from The Thousand Lamps on have a page each. It gives the realm's story, look, route and enemies. Then it takes the twelve levels one by one: the idea, the job or the fight, what the painting shows, the landmark and the sizes. Anything still open is marked **Not decided**.

| Realm | The idea |
| --- | --- |
| [3. The Thousand Lamps](realms/03-thousand-lamps.md) | Reach the middle of a cathedral |
| [4. The Choir Stair](realms/04-choir-stair.md) | Climb one enormous organ |
| [5. The Silent Sea](realms/05-silent-sea.md) | The water has gone and the ships are still at anchor |
| [6. The Court of Hours](realms/06-court-of-hours.md) | The city is a clock |
| [7. The Ivory Throne](realms/07-ivory-throne.md) | Walk to the wrong end of the hall |
| [8. The Foundry of Wings](realms/08-foundry-of-wings.md) | Follow one wing across a factory |
| [9. The Archive of Names](realms/09-archive-of-names.md) | Wind into a square spiral |
| [10. The Winter Basilica](realms/10-winter-basilica.md) | Go down through a broken church |
| [11. The Garden of Eclipses](realms/11-garden-of-eclipses.md) | One garden, two suns, two paths that cross |
| [12. The Unsetting](realms/12-the-unsetting.md) | Go through a broken sun |

- **Sizes are a guide.** In realms 5 to 11 they come from an earlier, shorter version of the levels. Use them for the last room and its landmark, not for the length of the whole level.
- **Pictures** are in the `concept-art/` folder, which is only on James's computer. A level's own folder in `plans/` may hold some too.

## How much room each kind needs

| Level | Room |
| --- | --- |
| Any boss | A flat, clear circle 33 m across. Tall things stand at least 18.5 m from its centre, and anything on the side near the camera stays under 0.7 m. |
| Altar | The altar is about 3.5 m wide, with a clear way all round it. |
| Procession | A clear crossing 30 m long, from either side. |
| Honour guard | The two champions start 4 m to the left and right of the middle. |
| Riddle | The three signs stand about 6 m from the middle: one at the far side, one near right and one near left. |

## How a realm runs

1. **Landing**, where every visit begins.
2. The way splits in two. One side is **Vanquish**, **Altar**, then the first **duel**. The other is **Procession**, **The Tide**, then the second **duel**.
3. Winning either duel opens the **Honour guard**, which leads to the realm's **ruler**. Winning both also opens the **bounty**.
4. Beating the ruler opens the **Riddle**, and that opens the **secret** boss.

## Levels with a boss

Each cell has the level first, then who waits there.

| Realm | First duel | Second duel | Ruler | Bounty | Secret |
| --- | --- | --- | --- | --- | --- |
| 1. The Halcyon Shelf | The Empty Basin: **Pascal, Keeper of the Steps** | The Aviary: **The Nine Doves** | The Citadel: **Aurelienne, the Kindly Light** | The Warrant: **Dame Parasol** | Behind the Veil: **The Other Guest** |
| 2. The Painted Orchards | The Offering Tree: **The Orchard Widow** | Seedbed: **Pippin, the Last Seed** | The Citadel: **Florimond, the Well Fed** | The Warrant: **The Gleaner** | Behind the Veil: **The Guest Beneath the Table** |
| 3. The Thousand Lamps | The Last Wick: **Sister Wick** | The Processional: **The Wax Bailiff** | The Citadel: **Ignace, the Lamplighter** | The Warrant: **The Snuffer** | Behind the Veil: **The Uncounted Soul** |
| 4. The Choir Stair | Choir Loft: **The Precentor** | The Belfry: **The Bell Without a Tongue** | The Citadel: **Evensong, the Voice of All** | The Warrant: **The Glass Soloist** | Behind the Veil: **The Rest** |
| 5. The Silent Sea | Anchor Watch: **The Anchorite** | The Breakwater: **Mother of Pearls** | The Citadel: **Admiral Vesper, the Last Ashore** | The Warrant: **The Undertow** | Behind the Veil: **The Drowned Lighthouse** |
| 6. The Court of Hours | The Loan Office: **The Borrower** | The Long Swing: **The Pendulum Twins** | The Citadel: **Meridian, the Stolen Noon** | The Warrant: **The Late Courier** | Behind the Veil: **Yesterday’s Champion** |
| 7. The Ivory Throne | Regimental Chapel: **The Standard Bearer** | The Lists: **The King’s Measure** | The Citadel: **Sorrel, the First to Kneel** | The Warrant: **The Last Juror** | Behind the Veil: **The Empty Armour** |
| 8. The Foundry of Wings | The Die: **The Riveter** | Cooling Ponds: **The Quench** | The Citadel: **Oria, Who Taught Iron to Fly** | The Warrant: **The Flight Test** | Behind the Veil: **The First Feather** |
| 9. The Archive of Names | The Catalogue: **The Index** | The Bindery: **The Bookbinder** | The Citadel: **The Redactor** | The Warrant: **Saint Errata** | Behind the Veil: **The Unwritten Child** |
| 10. The Winter Basilica | Burial Ground: **The Snow Sexton** | The Ice House: **The Reliquary Bear** | The Citadel: **Yselle, the Last Thaw** | The Warrant: **The Skater** | Behind the Veil: **The Warm Stranger** |
| 11. The Garden of Eclipses | The Sun Trap: **The Heliotrope** | Grafting Beds: **The Grafter** | The Citadel: **The Two Gardeners** | The Warrant: **Saint Umbel** | Behind the Veil: **The Root Above** |
| 12. The Unsetting | The Skyline: **The Horizon** | The Feast: **The Sun Eater’s Herald** | The Citadel: **Haemuri, the Almost Dragon** | The Warrant: **The Golden Minute** | Behind the Veil: **Evening, At Last** |

What each boss does is in [BOSSES.md](../BOSSES.md). Six more bosses wait in trials outside the realms. They borrow arenas and need no level of their own.

## Levels without a boss

| Realm | Landing | Vanquish | Altar | Procession | The Tide | Honour guard | Riddle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1. The Halcyon Shelf | Halcyon Steps | Fountain Court | The Last Fountain | Honour Guard | The Spillway | The Stair of Guests | Still Water |
| 2. The Painted Orchards | First Harvest | The Trellis | The Grafting Stone | Ripe Avenue | Windfall | The Long Table | A Place for Three |
| 3. The Thousand Lamps | The Tithe Door | Waxworks | The Last Taper | The Vigil | The Spindle | The Unlit Nave | The Shadow Play |
| 4. The Choir Stair | First Breath | The Rehearsal | The Open Book | The Bell Walk | The Pendulum | Final Refrain | The Silent Keys |
| 5. The Silent Sea | Salt Harbour | The Mooring | Keep It Dark | Pearl Divers | High Water | Admiralty Pier | Three Signs |
| 6. The Court of Hours | The First Dial | Borrowed Time | Keep It Dark | Clock Street | High Water | Noon Gate | Three Signs |
| 7. The Ivory Throne | The Causeway | The Parade | Keep It Dark | The Sword Rack | High Water | Audience Court | Three Signs |
| 8. The Foundry of Wings | Iron Apron | The Hammer | Keep It Dark | Hot Metal | High Water | The Launch Rails | Three Signs |
| 9. The Archive of Names | Admissions | The Stacks | Keep It Dark | The Reading Room | High Water | The Margins | Three Signs |
| 10. The Winter Basilica | Fresh Snow | The Footpath | Keep It Dark | The Pilgrimage | High Water | The Last Aisle | Three Signs |
| 11. The Garden of Eclipses | Two Shadows | The Hothouse | Keep It Dark | The Cuttings | High Water | The Sundial | Three Signs |
| 12. The Unsetting | The Last Port | Daybreak | Keep It Dark | The Golden Road | High Water | The Last Bell | Three Signs |

What the player does there:

| Level | Job |
| --- | --- |
| Landing | Clear the landing party in the citadel. |
| Vanquish | Survive two waves in the citadel. |
| Altar | Wake the altar and guard it for 28 seconds. |
| Procession | Intercept the procession in the citadel. Let none escape. |
| The Tide | Hold the citadel until the Tide goes out. |
| Honour guard | Defeat the two champions guarding the way. |
| Riddle | Clear the wardens and follow the three signs in order. |

These have a job of their own:

| Realm | Level | Job |
| --- | --- | --- |
| The Halcyon Shelf | Halcyon Steps | Break both blue urns and clear the guard. |
| The Halcyon Shelf | Fountain Court | Survive two watches. Smash the spouts to stop the jets. |
| The Halcyon Shelf | The Last Fountain | Guard the altar. Break the spouts before the jets hit it. |
| The Halcyon Shelf | Honour Guard | Intercept the crowned Runner and its escort. Let none pass. |
| The Halcyon Shelf | The Spillway | Draw the Tide into the jets. Step out before they fire. |
| The Halcyon Shelf | The Stair of Guests | Break the Mason’s cover. Defeat both champions. |
| The Halcyon Shelf | Still Water | Defeat the wardens. Find the reflection that draws first. |
| The Painted Orchards | First Harvest | Cut both fruit boughs, take the pears and clear the guard. |
| The Painted Orchards | The Trellis | Survive two waves. Turn the Maws against the Gardeners. |
| The Painted Orchards | The Grafting Stone | Guard the altar. Cut the boughs and take pears to mend it. |
| The Painted Orchards | Ripe Avenue | Stop the harvest procession. Lead a pear into the escort. |
| The Painted Orchards | Windfall | Draw the Tide under falling pears. Collect the fruit. |
| The Painted Orchards | The Long Table | Deny the Hart its graft. Defeat both champions. |
| The Painted Orchards | A Place for Three | Defeat the wardens. Leave a pear on every plate. |
| The Thousand Lamps | The Tithe Door | Carry a flame from the centre to each lamp. Clear the guard. |
| The Thousand Lamps | Waxworks | Survive two waves. Draw the Knights into hot wax to soften their shields. |
| The Thousand Lamps | The Last Taper | Guard the altar. Carry fire from the side lamps to mend it. |
| The Thousand Lamps | The Vigil | Stop the procession. Light a lamp to stun the escort. |
| The Thousand Lamps | The Spindle | Lure the Tide across the burning wick. Step off the red line. |
| The Thousand Lamps | The Unlit Nave | Light a lamp to soften the Wax Knight. Defeat both champions. |
| The Thousand Lamps | The Shadow Play | Clear the wardens. Strike each projector as its light hits the screen. |
| The Choir Stair | First Breath | Strike both bells and clear the guard. |
| The Choir Stair | The Rehearsal | Survive two waves. Strike a bell to interrupt the Choir Prefect. |
| The Choir Stair | The Open Book | Guard the altar. Strike the bells to drive back the choir. |
| The Choir Stair | The Bell Walk | Stop the procession. Strike a bell to stun the escort. |
| The Choir Stair | The Pendulum | Draw the Tide into the pendulum’s sweep. Step out before it swings. |
| The Choir Stair | Final Refrain | Topple the Stall with a bell. Defeat both champions. |
| The Choir Stair | The Silent Keys | Clear the wardens. Watch the keys, then walk the same sequence. |
