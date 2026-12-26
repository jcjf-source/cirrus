# Cirrus development roadmap

**Survive a celestial omen, steal it from the ruler and turn it against the next island.** The first external playtest target is **0.6**, when a Gladiator can progress from a new save to a repeatable endgame.

These versions are planning milestones. Checkboxes track work still to verify or deliver. Levels, counts, reward rates and realm assignments are design targets open to playtesting. See the [zone and boss concepts](ART_DIRECTION.md) for existing artwork and open choices.

## Where we are

The [playable prototype](README.md#try-the-campaign) has the full chart, 144 sites, six Beyond trials and one repeatable Descent. Twelve bosses have their original bodies and fights, including all five on the [Halcyon Shelf](BOSSES.md#playing-the-shelf) and both [Orchard branches](BOSSES.md#playing-the-orchard-branches). The other 54 have individual attack scripts on existing rigs. The shared scenery, placeholder models and provisional rewards let us play through the route while art is in production.

The [four Shelf enemies](ENEMIES.md#1-halcyon-shelf) have playable attacks on temporary bodies. [Practice](README.md#practice-and-artwork) offers each encounter and the mixed Fountain Court pack. The [browser check](tools/shelf-playtest.mjs) covers their counters, the four new Shelf fights and the [Orchard Widow and Pippin](tools/orchard-playtest.mjs).

The Gladiator is the only playable class. The first three fragments share one socket. All 12 rulers can lend a miracle. The forge, four sets, mythics, passive stars and six skills are available for build tests. The [browser smoke test](tools/playtest.mjs) covers encounter logic with scripted damage. Difficulty and pacing still need human playtesting.

### Difficulty and equipment

**Favour punishing combat.** Expect first attempts to fail when players ignore a tell, stand in a hazard or bring a weak build. Test whether the player can describe the mistake and recover by learning the fight. If both outcomes seem plausible, tune towards the harder fight. Keep warnings legible and the counter reliable at low frame rates and on touch.

The [equipment plan](LOOT.md) uses 36 bases and four Gladiator sets. The Armoury previews complete looks on the current rig. Practice links to the first four equipment turnarounds. Six boss medallions and seven item paintings are in use. Bellringer and The Condemned have their own models. Headsman’s Argument and Moonhook still use shared blades. Each realm raises the baseline threat. Relighting a court stakes a specific rare with a permanent drawback on a deathless clear.

## Next sprint

1. Play the Shelf from a fresh save on mouse and touch. Time the opening voyage and both branches. Check whether players find the Reliquary and understand carrying the sun and relighting a destination.
2. Compare Pascal, the Nine Doves, Dame Parasol, the Other Guest and Aurelienne. Test telegraphs, arena spacing, deaths and rematches. Check the Guest’s transition out of the basin at half life, including a hit during a replay. Use the [practice links](README.md#practice-and-artwork).
3. Try five Gladiator builds against a dense pack and a mobile ruler. Log damage by source and check whether both faces of each fragment have a useful role.
4. Compare the two paths through the Descent with ordinary gear. Tune the provisional six-minute target, the altar cost and the reward for finishing late.
5. Check that players recognise the Keeper’s rush and Runner’s guards in the branch duels. In the Orchards, test whether players can spot one cuttable knot on each strand and catch Pippin’s seed on a phone. Pair the [Thornbound Gardener and Orchard Maw](ENEMIES.md#2-painted-orchards) on the approach.
6. Give the next realms their own objectives, loot and scenery. Verify four polished realms before recruiting a second class.

**Before expanding**, check whether players can explain where a power came from, predict how it behaves and find a reason to swap it. If one face wins every encounter, change its targeting or timing before adding sockets.

## 0.1 · Foundations

- [x] Version saves, preserve the existing hero, support multiple characters and separate shared unlocks from individual builds.
- [x] Track persistent node IDs, completed realms, equipment level, mission difficulty and Descent depth independently.
- [x] Define the Gladiator, weapon type, skill tags and fragment compatibility.
- [ ] Identify class-specific nodes on the existing star chart.
- [x] Add practice controls for bosses, gear, tiers and invulnerability.
- [x] Add practice controls for individual Shelf enemies and the mixed Fountain Court pack.
- [ ] Add level controls, damage breakdown and horde performance measurements.

**Ready when** an old save survives a round trip, a second character can start cleanly and replaying an earlier realm leaves campaign progress intact.

## 0.2 · Stolen Divinity

- [x] Add the Reliquary, guaranteed first acquisition from marked voyages, free reassignment at the ship and visible compatibility. Keep innate skill specialisations.
- [x] Start with one equipped fragment. Expose both faces for testing. In the campaign, unlock Light on acquisition and earn Eclipse through the Descent.
- [x] Trigger once per manual cast. Test echoes, channelled skills and the four Earthsplitters generated by The Condemned for runaway effects.

| Fragment | Light | Eclipse |
|---|---|---|
| Second Verse | Repeat Leap on landing or echo Earthsplitter | Blast at takeoff or reverse Earthsplitter |
| Falling Candles | Bombard the struck enemy | Mark the caster's position for a delayed blast |
| Shrapnel Saints | Scatter sparks across a pack on kill | Direct the sparks into a surviving champion |

Expand towards twelve fragments across six skills if the prototype passes. Trial milestones are introduction at level 3, sockets at 5 and 15, more choices at 10, Eclipse eligibility around 25 and a third socket through mastery around 35. Start with one equipped Eclipse face. Skip separate gem XP.

**Ready when** five Gladiator builds demonstrate different combat decisions. Try timed finishers, Leap and Earthsplitter, Whirlwind, bleeding chains and Nightfall.

## 0.3 · The Firmament

- [x] Replace the three random offers with a persistent branching map. Keep procedural encounters within nodes, selectable difficulty, visible loot, boss shortcuts and realm completion rewards.
- [x] Prototype the Shelf on the branching chart. After the tutorial, choose Pascal for The Condemned or the Nine Doves for Regalia of the Storm. Either branch reaches the finale. Clear both for repeat hunts.
- [x] Introduce the stolen sun. Carry it for a borrowed miracle or relight the destination for an extra omen and guaranteed featured set piece. Choose again on the next departure.
- [ ] Support extermination, champion hunts, Tide survival, altar defence, procession interception, relic recovery, assassinations and eclipse missions.

### Full campaign target

**12 realms × 12 nodes = 144 destinations.** Each realm has two branch bosses, an optional hunt, a secret boss and a ruler. Six additional endgame fights bring the prototype roster to **66 unique encounters**. See [all boss concepts and their mechanics](BOSSES.md).

| Order | Realm | Home ruler | Status of fight |
|---:|---|---|---|
| 1 | Halcyon Shelf | Aurelienne, the Kindly Light | Existing fight |
| 2 | Painted Orchards | Florimond, the Well Fed | Existing fight |
| 3 | Thousand Lamps | Ignace, the Lamplighter | Existing fight |
| 4 | Choir Stair | Evensong, the Voice of All | Existing fight |
| 5 | Silent Sea | Admiral Vesper, the Last Ashore | Borrowed rig |
| 6 | Court of Hours | Meridian, the Stolen Noon | Borrowed rig |
| 7 | Ivory Throne | Sorrel, the First to Kneel | Existing fight |
| 8 | Foundry of Wings | Oria, Who Taught Iron to Fly | Borrowed rig |
| 9 | Archive of Names | The Redactor | Borrowed rig |
| 10 | Winter Basilica | Yselle, the Last Thaw | Borrowed rig |
| 11 | Garden of Eclipses | The Two Gardeners | Borrowed rig |
| 12 | The Unsetting | Haemuri, the Almost Dragon | Existing fight |

### Content rollout alongside system milestones

- **0.3 prototype** — Tune the Shelf’s five playable encounters, first rewards and return visits. Keep the existing IDs when assets change.
- **0.6 playtest** — Target four complete realms using the active environments, with 20 regional encounters and the Choir Below as the first endgame test. Use a shortened campaign order.
- **0.7–0.9** — Polish the Orchards and Ivory Throne, then the Silent Sea and the Court of Hours. Target 40 regional encounters and three endgame fights with unlocks available in those realms.
- **1.0 goal** — Complete the remaining four realms, 60 regional encounters and six endgame fights. Reassess scope after timing production of the first five fights. Existing ruler models and alternate difficulties count only once.

## 0.4 · Spoils of Heaven

- [ ] Trial a level 50 character and ordinary gear cap. Keep rare affix combinations valuable alongside legendary powers, sets and mythics.
- [x] Give each of the 66 bosses an identifiable trophy base, bonus and drawback. Let players find it in Gear, preview its court and earn it on a deathless Relight.
- [x] Add a higher threat baseline to each realm and independently scaling tiers. Link enemy strength, encounter pressure and gear level.
- [x] Preview gear, weapon silhouettes and complete sets on the Gladiator. Document the [shared assets](LOOT.md).
- [ ] Compare regional loot and ruler pools while preserving the preference for missing set pieces and undiscovered mythics.
- [ ] Expand the forge with affix rerolls, extraction, imprinting, tempering, level upgrades, optional corruption and salvage. Review existing operations before adding currencies.
- [ ] Improve comparisons, locks, filters, automatic salvage options, shared stash, saved loadouts and appearance collection.

Keep the four Gladiator sets for the current campaign. Grow variety through bases, affixes, trophies and mythic powers. Add a set only when it supports a distinct playstyle that the existing pieces cannot deliver. Defer Divine rarity.

**Ready when** a capped character can pursue a specific upgrade and retain a favourite build while improving its gear.

## 0.5 · The Empty Throne

- [x] Recruit defeated rulers and choose one patron’s miracle on the chart.
- [ ] Reflect the active patron in the ship’s appearance.
- [ ] Trial five mastery ranks per patron, a passive benefit, rival faction, exclusive relic and cosmetic reward.
- [ ] Start with Ignace and one named retaliation bounty. Expand to rival champions, reclamations, empowered rulers and paired fights. Keep hunts optional, without expiry or lost territory.

**Ready when** switching patrons changes both combat and the next desirable loot hunt.

## 0.6 · The Descent

- [x] Prototype one route through the Lamps. Ambush the procession for fire, survive the Tide, then decide whether to spend 28 seconds binding the flame at the altar. At half health Ignace reclaims unbound fire.
- [x] Use the same total [Tide population](js/tide.js) across graphics settings and time active play independently of frame rate.
- [ ] Measure both routes on real devices before committing to the current six-minute target.
- [x] Add independent depth selection, procedural islands and personal times. Victory pays out. Beating the clock opens deeper runs.
- [ ] Add elite progress, more guardians and a final chest.
- [ ] Trial depth rewards at 1 (entry), 5 (first Eclipse face), 10 (empowered guardians), 15 (altar choices), 20 (paired guardians), 30 (advanced corruption) and 40/50/75/100 (cosmetics and prestige).

**Before external playtesting**, complete a fresh Gladiator campaign, target a set, change patrons and push the Descent. Check whether different builds take different routes and whether a missed timer still feels worthwhile.

## 0.7–1.0 · Classes, ship and release

| Version | Deliverable | Acceptance check |
|---|---|---|
| 0.7 The Huntsman | Prototype bow, Recall and Phantom Step early. Expand to six skills, eighteen modifiers, a tree, signature gear, weapons, rig and animations. | Repositioning changes arrow return paths. Ranged targeting works on touch and mouse. |
| 0.8 The Black Galleon | Helm, forge, Reliquary, armoury, throne, observatory, archive, anchor and character hall. Start with menus. Add Dominion Rank and Book of Heresies challenges. | Shared discoveries survive character swaps and each hero keeps its loadout. |
| 0.9 The Penitent | Collect souls to summon, heal, curse or detonate. Add life sacrifice, six skills, eighteen modifiers, a tree and signature gear. | Summons remain readable and performant during the Tide. |
| 1.0 The Unsetting | Finish twelve realms and the 66-encounter roster, campaign ending, secrets, three classes, post-campaign difficulty, audio, accessibility, controllers, mobile optimisation and balance. | Regression-test saves, controls, all campaign routes and endgame on each class. |

## Parallel work and later ideas

Core systems owns save and progression contracts. Combat owns skill triggers and fragments. World owns mission definitions and encounters. UI owns presentation and input. Agree on IDs and example data before parallel implementation.

Keep moving eclipses, playable boss forms, Endless Night survival, a fourth class and larger territory wars for later evaluation. Multiplayer, trading, seasons and online rankings are outside this release plan.
