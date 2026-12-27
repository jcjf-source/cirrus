# Cirrus · Enemy concepts

**Sixteen regional enemies are playable and 32 more are proposed.** The [shared roster](#shared-roster-in-the-game) brings the current total to **29 non-boss types**. Four locals per realm would bring it to 61. The [66 boss encounters](BOSSES.md), elite variants and summoned hazards are counted separately.

All sixteen regional enemies have painted models, and so do the thirteen older ones, who may turn up on any voyage. The nine big ones among those are fetched like the regional enemies; the Lumen Wisp ([wisp.js](js/wisp.js)) and the Tide's Porcelain Hound, Candle Pilgrim and Fledgling ([horde.js](js/horde.js)) come by the dozen and are drawn as crowds. The Thousand Lamps and Choir Stair are only open in practice for now. The [Orchard Maw](js/local_maw.js) emerges from the floor to bite and keeps chewing while its mouth is full. A failed painting falls back to the original body for that voyage. Keep the combat IDs in [shelf.js](js/shelf.js), [orchard.js](js/orchard.js), [lamplit.js](js/lamplit.js) and [stairway.js](js/stairway.js) when changing the artwork. The enemies in realms 5–12 are concepts.

## Where to start

Use the [practice links](README.md#practice-and-artwork) to isolate a move, then try [Fountain Court](http://localhost:8000/?dev=fountain) or [the Trellis](http://localhost:8000/?dev=trellis). Each pack gives you a chance to turn one enemy’s attack against another.

On longer voyages, breaking three blue urns or golden boughs on the first approach island calls in a hidden pack. The Night Watch brings a Keeper, Mason and Usher. The Second Picking brings a Hart, Gardener and Maw. The guardians can drop loot. The props themselves give no kill credit.

## 1. Halcyon Shelf

The Usher greets the Gladiator on the opening voyage. Fountain Court teaches the Keeper’s rush before Pascal. The Runner marches in Honour Guard before the Nine Doves. A Mason and Keeper guard the Stair of Guests as champions.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Marble Usher** | Melee guard | Bows, then sweeps a long staff in a half-circle across the path. | Walk behind the bow and strike while the staff is low. |
| **Basin Keeper** | Charger | Lowers a basin like a shield. A straight strip marks its rush. | Step aside near a wall. The basin shatters on impact and leaves the Keeper staggered. |
| **Dovecote Runner** | Support | Raises a little crown. Nearby Wisps wheel around it and intercept sword blows. | Pull the Runner away or stun every Wisp. The crown fades while the Runner has no active guard. |
| **Fountain Mason** | Terrain control | Raises a short marble partition, then sends a jet of water along one side. | Cross the open middle or break a panel to reach the Mason. |

**Fountain Court practice** — One Mason, one Basin Keeper and two Gilded Votaries. Bait the rush into the partition to knock down the Keeper and open the route to the Mason. The basin reforms after the stagger. Killing the Keeper while it is broken leaves it broken.

## 2. Painted Orchards

Everything wants the fruit. Pears that survive a Cherub’s attack restore 10 Umbra on pickup. A Maw prefers a pear to another enemy, and a Gardener to an empty bite at the player. The Grafting Hart can uproot a live hedge as well as take a fallen pear.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Rotten Cherub** | Bomber | Struggles under a swollen pear. Its shadow stops moving just before the drop. | Lead the drop over another enemy, then leave the shadow. |
| **Thornbound Gardener** | Terrain control | Drives two stakes into the ground. A thorn hedge grows between them. | Cut either gold stake early to interrupt, roll through the thorns or force the Gardener across them. |
| **Orchard Maw** | Ambusher | Fallen petals slide towards a buried mouth before it bites. It will swallow fruit or enemies. | Step out of the moving petals. A full mouth cannot bite again until it finishes chewing. |
| **Grafting Hart** | Bruiser | Hooks a hedge or fallen fruit with its antlers and swings the prize around its body. | Break the graft while it feeds or stay close beneath the antlers during the wide swing. |

**The Trellis pack** — A Gardener funnels you towards a Maw while two Cherubs drop fruit. Feed the Maw a pear to open a safe crossing, or lure the Gardener into the bite.

The [Orchard checks](tools/orchard-enemies-playtest.mjs) cover friendly fire, single-use fruit, planting, cutting, graft theft, a Gardener caught on its own hedge and the Maw swallowing a Gardener. Practice `graft` also brings a Cherub so the Hart has a source of fruit.

## 3. Thousand Lamps

Fire passes from hand to hand. A flame on the floor is a resource for whoever reaches it first.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Tallow Porter** | Hazard carrier | Tips a vat, spilling a widening fan of cold wax that slows movement. | Circle behind the vat. A stagger tips the wax back over the Porter. |
| **Wick Runner** | Skirmisher | Trails a black wick as it runs past you, then strikes a spark at the far end. | Cross the wick before it lights or interrupt the spark. |
| **Wax Knight** | Armoured guard | Dips a cracked shield into cold wax to rebuild its outer layer. | Drive it through a burning trail to soften the shield, then land a heavy blow. |
| **Lamp Thief** | Support | Scoops up a loose flame and runs to light the weapon of the nearest champion. | Intercept the handoff. Walk over the dropped flame to empower your next strike. |

**Waxworks pack** — A Porter lays wax ahead of a Wax Knight. Keep the Wick Runner alive long enough to set the pool alight and strip the Knight’s guard.

The [Lamps and Stair checks](tools/lamps-stair-playtest.mjs) stage every signature move and its answer in both realms, one enemy at a time.

## 4. Choir Stair

The choir fights on a visible count. Every cue works with the sound muted.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Choir Prefect** | Commander | Lifts three fingers in turn. On the third count nearby Choirlings fire together. | Stagger the Prefect during the count or step across the volley after the last finger rises. |
| **Echo Page** | Ranged support | Unfolds a sheet bearing the outline of an ally’s last attack. The outline flashes once before repeating. | Move through the spent attack, then double back after the copy lands. |
| **Clapper Imp** | Disruptor | Swings a brass weight on a cord. Each turn carries it further from the Imp. | Move inside the widening circle or make the weight collide with a larger enemy. |
| **Choir Stall** | Mobile cover | A walking pew plants its feet, shelters the choir behind it and advances one row at a time. | Flank it while planted or strike its exposed legs as it steps. |

**The Rehearsal pack** — A Prefect directs three Choirlings behind a Stall. A Clapper Imp can knock over the Stall if you lead its swing across the front row.

## 5. Silent Sea

The sea has gone. Its currents still pull at anything left on the deck.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Drowned Knight** | Duellist | Drags a blade through a dry wake. A second cut travels back along that wake. | Cross the trail behind the returning cut and attack the Knight’s open side. |
| **Anchor Carrier** | Displacement | Throws an anchor past you. The chain straightens before it reels everything along the line towards the Carrier. | Step across the slack chain or use the pull to get inside its guard. |
| **Pearl Widow** | Artillery | Opens one shell at a time and rolls heavy pearls down the deck. Each pearl banks once. | Watch the rebound line. Hit a pearl back into an open shell to crack it. |
| **Keel Crab** | Flanker | Scuttles sideways behind a broad shell, then snaps both claws across its open flank. | Bait the snap and cross to the exposed belly while the claws are closed. |

**The Mooring pack** — One Carrier and two Pearl Widows. Reel a pearl back along the anchor chain to bowl over the Carrier.

## 6. Court of Hours

The court borrows seconds from its own soldiers. Watch where a blow is going to finish.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Second Hand** | Skirmisher | Makes two short stabs and freezes mid-lunge before the third. A dial fills around its wrist. | Walk past the locked spear point and punish the delayed lunge. |
| **Clockwork Confessor** | Support | Winds a key in an ally’s back, letting it repeat its next attack immediately. | Interrupt the winding or dodge the first attack towards the Confessor so the repeat hits it. |
| **Hourglass Wraith** | Ambusher | Leaves a pile of falling sand where it vanished. At the last grain it snaps back to that exact spot. | Leave the pile clear, then time an area attack for its return. |
| **Time Leech** | Parasite | Attaches a visible thread that slows the recovery of one skill. The stolen seconds swell its body. | Break the thread by moving away or kill the swollen Leech to recover the stolen time. |

**Clock Street pack** — A Leech pressures you to move away while two Wraiths leave return points. Break the thread by circling the piles, then catch both Wraiths as they return.

## 7. Ivory Throne

The guard has drilled every formation except what to do when a soldier leaves the line.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Ivory Paviser** | Shield wall | Locks shields with its neighbour. An unbroken rim deflects frontal blows. | Pull one guard out of formation or walk around the end of the line. |
| **Crown Lancer** | Reach | Rests its lance on an ally’s shoulder. The tip settles on a narrow lane before the thrust. | Cross the lane once the tip stops tracking. A missed thrust leaves the lance lodged in the floor. |
| **Mirror Squire** | Counterattacker | Raises a polished buckler that returns the next frontal strike as a short flash. | Let the glint fade or circle behind the buckler and strike the Squire’s back. |
| **Oath Surgeon** | Support | Kneels beside a wounded guard to rivet its armour shut. Pins appear one by one. | Interrupt before the last pin goes in. The unfinished repair briefly locks the guard in place. |

**The Parade pack** — Two Pavisers, a Lancer and an Oath Surgeon. Pull the outside shield away and the Lancer loses its rest, giving you a path to the Surgeon.

## 8. Foundry of Wings

Wings come off the line in pairs. Half the workforce is still waiting for the other one.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Wingless Smith** | Weaponsmith | Heats a blank on an anvil, then fits a nearby ally with a blade that sheds sparks. | Hit the blank while it is glowing to send it skidding through the pack. |
| **Furnace Golem** | Siege brute | Opens its chest doors to draw in loose metal, then fires the scrap in a cone. | Strike the exposed furnace during the intake or move behind the doors as they close. |
| **Molten Seraph** | Diver | Folds its wings into a narrow dive. The landing leaves a pool of liquid metal. | Sidestep the dive and attack while its wings cool. Lure heavy enemies into the hardening pool. |
| **Rivet Saint** | Pinning fire | Nails two glowing bolts to the floor and stretches a hot wire between them. | Smash a bolt to release the wire. Loose bolts can be sucked into a furnace. |

**Hot Metal pack** — A Seraph dives ahead of a Furnace Golem while a Rivet Saint cuts off one side. Trap the Golem in cooling metal and break a bolt before its next intake.

## 9. Archive of Names

The archivists decide who belongs on each page. A misplaced name can turn a punishment against its author.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Ink Hound** | Tracker | Follows your last few footprints exactly, then pounces along the final straight stretch. | Double back around a pillar or leave a trail through a hostile hazard. |
| **Margin Scribe** | Terrain control | Draws a box around the fight. When the pen returns to its first corner, the border cuts anything crossing it. | Leave through the unfinished side or stagger the Scribe to blot out a corner. |
| **Name Collector** | Debuffer | Hangs a paper label over you. The next attack from an archivist follows that label. | Brush past an enemy to transfer the label before the attack is released. |
| **Palimpsest** | Shapeshifter | Peels off a written layer to copy the last ordinary enemy slain nearby. The discarded page holds the borrowed form together. | Tear up the page to end the disguise or choose which enemy it copies by controlling the kill order. |

**The Reading Room pack** — A Name Collector marks you while two Ink Hounds pursue you through a Scribe’s unfinished box. Brush past a Hound to transfer the label and let the next marked strike catch it.

## 10. Winter Basilica

The congregation is frozen mid-service. A single crack can wake an entire pew.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Cathedral Wolf** | Pack hunter | The lead wolf presses low and leaves paw prints. A second wolf pounces at the end of the trail. | Step across the prints to draw both wolves into the same swing. |
| **Frostbound Nun** | Support | Draws a frosted halo around a wounded ally. The halo seals into a protective shell if she completes the blessing. | Strike the Nun during the blessing or shatter the completed shell with a heavy finisher. |
| **Ice Penitent** | Bruiser | Drags a block of ice on a chain. After a wide swing, the block slides on without it. | Let the block pass and strike while the Penitent hauls it back. |
| **Thaw Bearer** | Summoner | Carries a coal towards a frozen worshipper. Cracks spread from the feet upwards as the figure wakes. | Intercept the coal and use its warmth to melt a protective shell. |

**The Last Aisle pack** — A Nun seals an Ice Penitent while two Wolves circle. Draw the sliding block through the Wolves, then shatter the shell during the recovery.

## 11. Garden of Eclipses

The plants turn towards whatever steals their light. Shadows give the player a way to steer the garden.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Sunblind Moth** | Swarm | Folds its wings in shade, then rushes towards the first bright patch it can see. | Step into shade and let the swarm gather around a brighter target. |
| **Prism Lily** | Beam caster | Turns a narrow beam through three petals. Each petal opens just before the next change of direction. | Move behind the open petal and strike the stem to turn the beam into the pack. |
| **Shade Grazer** | Hazard eater | Swallows a patch of shadow and inflates. It releases the stolen shade behind itself when startled. | Hit the swollen Grazer from the side that puts the new shadow where you need it. |
| **Sundial Mantis** | Ambusher | Holds one sickle upright. Its shadow lengthens across the floor before the other sickle cuts along it. | Cross the shadow near its narrow base and attack the raised arm. |

**The Hothouse pack** — A Lily draws a cloud of Moths into its beam. A Grazer eats your nearest refuge. Move the shadow behind the Lily and turn its beam back through the swarm.

## 12. The Unsetting

The same minute of daylight keeps trying to finish. Every enemy here carries a piece of the sunset away with it.

| Enemy | Role | Signature move | Player response |
|---|---|---|---|
| **Dawn Herald** | Artillery | Unfurls a strip of daylight across the floor. The strip burns from the far end back towards the Herald. | Cross the spent end or close the distance and interrupt the unfurling. |
| **Horizon Cutter** | Duellist | Draws a bright seam with its sword. Sheathing the blade makes the seam split open. | Cross while the sword is out. Stagger the Cutter before it can sheathe the blade to cancel the cut. |
| **Sun Eater** | Scavenger | Swallows sparks left by fallen enemies. Its belly shines through its ribs before it spits them back in a spiral. | Take the sparks first or strike its full belly to spill them harmlessly. |
| **Vesper Ferryman** | Escort | Rows wounded soldiers towards a second sunrise that restores them. Its moving shadow shelters passengers from daylight. | Board the shadow to cross burning ground and attack the Ferryman, or cut off the passengers before they embark. |

**The Golden Road pack** — A Herald burns the ground while a Ferryman crosses it and a Sun Eater follows. Ride the moving shade to reach the Herald, then collect its sparks before the Sun Eater does.

## Shared roster in the game

These names come from [the enemy definitions](js/data.js). The [realm tables](js/realms.js) mix regular enemies into packs, and [the Tide](js/tide.js) brings in its own crowd.

| Group | Current enemies |
|---|---|
| Regular enemies | Lumen Wisp, Choirling, Gilded Votary, Dawnhart, Candlemother, Halo Weaver, Weeping Sentinel, Solarius Champion, Stained Seraph, Bellbearer |
| Tide creatures | Porcelain Hound, Candle Pilgrim, Fledgling |

## First playtest

Use the existing bodies while testing each move. Give each threat a visible warning and a response available to a level-one Gladiator. Let Black Chain, Eclipse Leap and a well-timed finisher offer faster alternatives. Check that a missed interruption still leaves room to escape on a narrow bridge.

Start with one local enemy in a familiar pack. Add a second local once players recognise the first cue. Test the combination on touch, with sound off and under the Tailwind and Full Choir omens. Keep the combinations that change who players attack first or where they choose to stand.
