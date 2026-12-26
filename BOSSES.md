# Cirrus · Boss concepts

**66 encounters are available in [practice](README.md#practice-and-artwork).** All ten bosses in the first two realms have their own fights, portraits, models and arena layouts. Across the full roster, 14 encounters have original rigs and 52 borrow one. The other realms still include [prototype patterns](js/court_patterns.js). The tables below also cover planned mechanics. A pair or flock fought together counts once.

Use `?dev=` with any ID in the [roster](js/roster.js), then click **Practice**. The five columns in the roster are branch A, branch B, hunt, secret and ruler. Each early court has a [layout](js/arena_plans.js), [floor](js/court_floor.js) and [landmarks](js/court_props.js) built around the citadel’s existing walkable circle. The [upper terrace](js/court_gallery.js) carries the dovecote towers, pavilions, flowering arches and trees. Inspect it in [Wide view](http://localhost:8000/?dev=parasol&wide) or press **O** in Practice. Rim scenery is decorative. Combat objects such as the fountain, trellises and closing jaws have their own interactions.

## How a realm plays

Each realm has 12 permanent nodes. One arrival splits into two branches of three nodes each. Each branch ends in a different boss. Either victory opens a shared approach and the ruler. The last three nodes are a bounty board hunt, a clue site and a hidden fight. Win both duels for the hunt. Defeat the ruler to reveal a riddle. Solve Still Water on the Shelf, fill the plates in the Orchards or follow Three Signs in the later realms.

- **Fast route** — Fight one branch boss and the ruler per realm, giving 24 distinct campaign fights. Leave the other branch open for later.
- **Collectors** — Return for the other branch, hunt and secret. Show discovered encounters, best clears and missing rewards in a shipboard bestiary. Give defeated bosses a direct rematch at selectable difficulty.
- **Rewards** — Branches target different sets. Hunts currently award 100 shards. Named crafting components are planned. Secrets unlock a fragment’s Eclipse face. Rulers unlock patrons. Keep essential progression available on either branch.
- **First comparison** — Pascal guards The Condemned. The Nine Doves guard Regalia of the Storm. Compare a single charging opponent with a distributed flock. Both routes lead to Aurelienne.

## Roster

### 1. Halcyon Shelf

| Role | Boss | Fight idea |
|---|---|---|
| Route A | Pascal, Keeper of the Steps | Bait his descending shield rush into a stair landing to tip him over. |
| Route B | The Nine Doves | Scatter the flock to isolate the bird carrying the crown. |
| Hunt | Dame Parasol | Fight inside her moving shade, then step out when she snaps it shut. |
| Secret | The Other Guest | He replays your last three moves. At half life he vaults out of the quicksilver and pursues you on foot. |
| Ruler | Aurelienne, the Kindly Light | Break her halo before the prayer engulfs the arena. Survive the unmasking. |

**Secret clue** — The empty fountain reflects somebody else.

### Playing the Shelf

All five Shelf bosses use their own rigs. Pascal fights by stair landings, the Doves above a ring of perches and Parasol beside screens and an orrery. Cascades frame the Guest’s basin. Aurelienne has standards and a flame gate. Click **Practice** after opening a link. Switch off **Invulnerable** to check damage.

In [Still Water](http://localhost:8000/?dev=shelf.clue), defeat the wardens and stand still. One reflection will draw its sword before you do. Strike it before it sinks. A wrong choice marks the pool for a delayed blast and moves the answer.

| Fight | What to watch for |
|---|---|
| [Pascal](http://localhost:8000/?dev=pascal) | A shield hit ends in a skid. Sidestep his marked lane to send him to the rim and put him on his back. Watch for the advancing rows of steps. Once his shield breaks, he can redirect the second mace blow. |
| [The Nine Doves](http://localhost:8000/?dev=doves) | Follow the travelling crown and the gold marker. Killing the carrier exposes the queen. Cut individual wires by killing or displacing their birds. The last bird brings her down. The flock can reform once in phase two. |
| [Dame Parasol](http://localhost:8000/?dev=parasol) | Stay under the projected canopy shadow while she glides. When the ribs tremble and the shade turns red, get out. Roll or leap to break a grasping tendril. |
| [The Other Guest](http://localhost:8000/?dev=guest) | Your last three committed moves supply the chrome doubles. A copied roll is harmless. Evade the sequence to earn an opening. At half life he breaks off the current attack and vaults to a fixed mark. Dodge his landing, then kite him around the fountain while the doubles attack. |
| [Aurelienne](http://localhost:8000/?dev=aurelienne) | Break the gold halo while she prays to leave her exposed. If she finishes, she heals and the blast reaches the wall. After she unmasks, watch for a second prayer. |

The [Shelf fights](js/court_fights.js) own targeting, movement, hits and recovery. The [rig](js/boss_shelf.js) reads `M.court = { move, progress, phase, crowned }` and poses the body and props. Contact is at progress `0.6`. The Guest's new `vault` uses the existing left-handed body. The game moves his root and keeps the basin in place. Let the death cues finish so detached armour and props can settle.

### 2. Painted Orchards

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Orchard Widow | Cut the trellises she travels along to force her down. |
| Route B | Pippin, the Last Seed | Catch the bouncing seed before it grows a fresh body. |
| Hunt | The Gleaner | Race it to fallen fruit or face the attacks each variety grants. |
| Secret | The Guest Beneath the Table | See the floor lift before a mouth swallows an entire row. |
| Ruler | Florimond, the Well Fed | Read the charge as blossom gives way to bare hands. |

**Secret clue** — Leave the fruit on every offering plate.

### Playing the Orchard branches

| Fight | What to watch for |
|---|---|
| [The Orchard Widow](http://localhost:8000/?dev=widow) | She hangs out of reach. Cut the gold knot at either end of her strand with a swing or a shockwave. This interrupts her attack. Dodge the impact when she falls, then punish her on the ground. Below half life she weaves two crossing strands. Cut one knot on each before she can drop. |
| [Pippin](http://localhost:8000/?dev=pippin) | Dodge his hop, prayer fan and split. Stand in the gold circle when the seed lands. Catch it and the open husk is vulnerable. Miss a bounce and thorns spray behind the seed. Miss all three and he grows a new body at the last mark and heals. The second phase adds a fourth bounce. |
| [The Gleaner](http://localhost:8000/?dev=gleaner) | Follow the current fruit marker. Reach a pear first to deny its thorn, honey or frost attack. Steal every pear to expose the Gleaner. Two windfalls become three at half life. Watch for the returning scythe. |
| [The Guest Beneath the Table](http://localhost:8000/?dev=banquet) | The raised red row is about to close. Break the gold lid and stand in the blue gap to wedge the jaws, or flee the whole row. Below half life the next bite comes across the first unless you wedge it. |
| [Florimond](http://localhost:8000/?dev=stag) | Read the charge against the blossom grove. Follow the gold studs in the floor to the antlers on the far rim to keep your bearings as he changes form. |

[The trellises](js/trellis.js) supply the anchors for the [Widow's movement](js/fight_widow.js). [Pippin's fight](js/fight_pippin.js) uses one world position for the visible seed, landing checks and regrowth. Both encounters have [scripted counter and cleanup checks](tools/orchard-playtest.mjs).

The [Gleaner](js/fight_gleaner.js) races across the basket court. The [Guest Beneath the Table](js/fight_banquet.js) cuts across the banquet hall. The floor and both attacks share [court dimensions](js/arena_plans.js). Their [counter checks](tools/harvest-playtest.mjs) cover theft, full attack sequences, a missed counter, touch targeting and death during a hazard. The [Gleaner’s rig](js/boss_gleaner.js) shows the fruit in its hand and the remaining harvest in the basket. Stealing the fruit leaves the hand empty. The [Guest’s jaws](js/boss_banquet.js) open during the warning and close on the bite. Both read `M.court`.

In [A Place for Three](http://localhost:8000/?dev=orchards.clue), clear the wardens, take one pear from the centre and carry it to an empty plate. Return for the other two. The third offering opens the secret court.

### 3. Thousand Lamps

| Role | Boss | Fight idea |
|---|---|---|
| Route A | Sister Wick | Her burning trail follows the route you took a moment ago. |
| Route B | The Wax Bailiff | When it hardens, lure it back through its own molten footprints. |
| Hunt | The Snuffer | Carry a flame between braziers while a giant bell tries to cage you. |
| Secret | The Uncounted Soul | Only its shadow can be struck. Move the lamp to draw it within reach. |
| Ruler | Ignace, the Lamplighter | Steal safe ground as the lantern coat opens. |

**Secret clue** — Extinguish every numbered lamp and leave the extra one burning.

### 4. Choir Stair

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Precentor | Interrupt a conducting gesture to change which choir attacks next. |
| Route B | The Bell Without a Tongue | Aim its swinging clapper at the bell to stun it. |
| Hunt | The Glass Soloist | Find the reflection that casts a shadow before the panes fire. |
| Secret | The Rest | Every attack you make fills a bar of music it plays back as hazards. Leave gaps. |
| Ruler | Evensong, the Voice of All | Follow the beat as the faces split into canon. |

**Secret clue** — Cross the final stair without sounding its bells.

### 5. Silent Sea

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Anchorite | Wind its dragging chain around a bollard to shorten its reach. |
| Route B | Mother of Pearls | Close shells in the right order to redirect a rolling pearl. |
| Hunt | The Undertow | Ride alternating currents across the deck to reach its breathing vents. |
| Secret | The Drowned Lighthouse | A rotating beam leaves a solid bridge in its wake. Chase it to the lens. |
| Ruler | Admiral Vesper, the Last Ashore | Turn a stranded flagship broadside to board its exposed heart. |

**Secret clue** — Ring a buoy from below the waterline.

### 6. Court of Hours

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Borrower | It steals your next dodge and uses it to evade a blow. Bait it with a quick strike. |
| Route B | The Pendulum Twins | Cross their swing paths to make them collide. |
| Hunt | The Late Courier | Intercept parcels before they deliver delayed versions of earlier attacks. |
| Secret | Yesterday's Champion | Duel the route you recorded on the way into the arena. |
| Ruler | Meridian, the Stolen Noon | A clock hand restores terrain and old attacks as it sweeps past. |

**Secret clue** — Return to the first dial after the last has stopped.

### 7. Ivory Throne

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Standard Bearer | Topple each standard to open a gap in the advancing ranks. |
| Route B | The King's Measure | A lance marks a distance. Cross the mark before the thrust locks in. |
| Hunt | The Last Juror | Stand on a verdict tile to choose which of two sentences to face. |
| Secret | The Empty Armour | Separate the sword from the suit before either can reassemble. |
| Ruler | Sorrel, the First to Kneel | Recognise the open palm and hold your strike through the counter. |

**Secret clue** — Kneel before the seat after clearing both courts.

### 8. Foundry of Wings

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Riveter | Pull its tethered rivets across the hammer's path. |
| Route B | The Quench | Alternate steam and cold vents to crack its casing. |
| Hunt | The Flight Test | Dodge a diving prototype so it crashes through its own launch rails. |
| Secret | The First Feather | One blade splits with every hit until you herd the pieces into a furnace. |
| Ruler | Oria, Who Taught Iron to Fly | Ground a flying forge by overloading one wing at a time. |

**Secret clue** — Finish a casting cycle without losing a mould.

### 9. Archive of Names

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Index | Follow the numbered tabs as shelves rearrange the arena. |
| Route B | The Bookbinder | Break the spine linking two enemies before damage transfers back to you. |
| Hunt | Saint Errata | Its corrections turn yesterday's safe marks into the next attack. |
| Secret | The Unwritten Child | Lead ink across a blank floor to reveal where the giant is standing. |
| Ruler | The Redactor | Rescue erased skill names from the margins to restore your loadout. |

**Secret clue** — Recover three pages bearing your own name.

### 10. Winter Basilica

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Snow Sexton | Read the footprints circling you in a blizzard. |
| Route B | The Reliquary Bear | Bait a paw strike to split the icy shrine on its back. |
| Hunt | The Skater | Score lines in the ice to deflect its next sweeping pass. |
| Secret | The Warm Stranger | Its welcoming fire slowly shrinks the island. Push it back towards the rim. |
| Ruler | Yselle, the Last Thaw | Choose which frozen aisle to thaw and which buried guardian to release. |

**Secret clue** — Carry a living ember to the crypt.

### 11. Garden of Eclipses

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Heliotrope | Rotate its flower head by moving, then aim its beam into its roots. |
| Route B | The Grafter | Sever borrowed limbs before they flower into different attacks. |
| Hunt | Saint Umbel | Stand in a petal's shadow to survive the pulse, then flee the falling petal. |
| Secret | The Root Above | Watch the canopy's reflection to predict strikes from below. |
| Ruler | The Two Gardeners | Swap a single shadow between rival suns to expose each gardener in turn. |

**Secret clue** — Align three shadows on the sundial.

### 12. The Unsetting

| Role | Boss | Fight idea |
|---|---|---|
| Route A | The Horizon | A wall of daylight folds the arena. Escape through the breaks you cut in it. |
| Route B | The Sun Eater's Herald | Knock fragments of the sun away before it swallows them. |
| Hunt | The Golden Minute | Choose one hazard to freeze in place while the others accelerate. |
| Secret | Evening, At Last | Protect a moving patch of twilight from a star trying to relight itself. |
| Ruler | Haemuri, the Almost Dragon | Attack reachable coils and track where the serpent will re-enter. |

**Secret clue** — Let the evening bell ring after Haemuri falls.

## Six endgame encounters

These optional fights sit outside the 144 campaign nodes. Each unlock is permanent and costs nothing to retry.

| Encounter | Discovery | Fight idea |
|---|---|---|
| The Collector of Suns | Carry the stolen sun to victory in three realms | It mounts your borrowed miracles in a rotating crown. Break a socket to reclaim that power mid-fight. |
| The Shipbreaker | Complete three retaliation hunts | Fight along your own galleon. Sever boarding lines to change where its hands can grip the hull. |
| The Choir Below | Bind a miracle in the Descent | The creature sings through cracks beneath the floor. Seal vents to choose where it will surface. |
| The Thirteenth Seat | Recruit all twelve rulers | An unseen host exchanges your arena with rooms at a banquet. Track the sole place setting that travels with you. |
| The Cartographer | Discover all twelve secret bosses | The map folds into a moving labyrinth. Tear out a bridge to strand its maker on your island. |
| The First Night | Defeat the other five endgame bosses | Your shadow carries the only light. Separate from it to expose the creature, then reunite before darkness closes in. |

## Production checks

Prototype the defining action before commissioning a full model. Test melee reach, ranged targeting, summon behaviour and touch controls. Give every tell a visible shape, including musical cues. Protect basic movement and a reliable attack when experimenting with stolen abilities. A secret should leave a discoverable clue and allow a quick retry.

Track implementation separately from concept selection. Use the [existing art index](ART_DIRECTION.md) for the six current rulers and [roadmap](ROADMAP.md) for rollout.
