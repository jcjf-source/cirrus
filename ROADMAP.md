# Cirrus development roadmap

**Survive a celestial omen, steal it from the ruler and turn it against the next island.** The first external playtest target is **0.6**, when a Gladiator can progress from a new save to a repeatable endgame.

These versions are planning milestones. Checkboxes track work still to verify or deliver. Levels, counts, reward rates and realm assignments are design targets open to playtesting. See the [zone and boss concepts](ART_DIRECTION.md) for existing artwork and open choices.

## Where we are

The [player campaign](README.md#try-the-campaign) ends at Florimond in the Painted Orchards. Players can revisit all 24 sites and ten bosses. [Practice](README.md#practice-and-artwork) keeps all 144 sites, six Beyond trials and the repeatable Descent available for development. All ten encounters on the [Halcyon Shelf](BOSSES.md#playing-the-shelf) and in the [Painted Orchards](BOSSES.md#playing-the-orchard-branches) have individual fights, models, medallions and arena plans. Across the full roster, 22 bosses have original models and 44 borrow rigs.

The [sixteen regional enemies](ENEMIES.md#where-to-start) bring the regular roster to 29. All have painted models. Those of the Thousand Lamps and Choir Stair are open in practice only. [Practice](README.md#practice-and-artwork) includes each enemy, five mixed packs, direct links to all 14 early missions and an optional full view of the court.

The [Gladiator](README.md#the-gladiator), [Huntsman](README.md#the-huntsman) and [Penitent](README.md#the-penitent) are playable. Each class has three [subclass paths](PATHS.md), six skills, eighteen regular forms, eight replacement techniques, a 312-star chart and one fragment socket. Heroes can reach level 40. The planner can preview builds at level 200. Aurelienne and Florimond can lend a miracle in the campaign.

Practice includes the three-round Proving Ring, all 12 rulers, the forge, realm and path sets and mythics. [Sandbox](SANDBOX.md) lets players tune a build and spawn every boss and enemy. The [path benchmark](tools/path-benchmark.mjs) runs all nine paths with the same equipment or their suggested outfits. The [browser smoke test](tools/playtest.mjs) covers encounter logic with scripted damage. The [Huntsman playtest](tools/huntsman-playtest.mjs) uses combat inputs and checks projectile paths, saved crews and report totals. The [Penitent playtest](tools/penitent-playtest.mjs) checks the three masks, Fourth Voice echoes and combat reports against bosses and packs. Difficulty and pacing still need human playtesting.

### Difficulty and equipment

**Favour punishing combat.** Expect first attempts to fail when players ignore a tell, stand in a hazard or bring a weak build. Test whether the player can describe the mistake and recover by learning the fight. If both outcomes seem plausible, tune towards the harder fight. Keep warnings legible and the counter reliable at low frame rates and on touch.

The [equipment plan](LOOT.md) uses 36 bases per class, four realm sets and [18 path sets](PATH_SETS.md). The Armoury previews complete looks on the current rig. Seven turnarounds, 14 boss medallions and 54 item icons are in use. All six blade bases have distinct models. All four realm sets have their own painted pieces, which can mix on one Gladiator. Each realm raises the baseline threat. Relighting a court stakes a specific rare with a permanent drawback on a deathless clear.

## Shelf and Orchards sprint

- [x] Show progress on the title while game files, scenery, characters and graphics load. Offer a retry if startup fails.
- [x] Offer [Crown Runs](README.md#crown-runs) within the campaign. Rematch three or ten cleared bosses in one life. Track Carry and Relight records separately and save completed stops. [Exercise both ten-boss routes](tools/crown-playtest.mjs).
- [x] End player voyages after the first two realms. Keep side paths and rematches open, preserve crews saved farther ahead and check [campaign boundaries](tests/campaign_limit.test.js).
- [x] Equip the painted blades and chains on the player and the Armoury mannequin. Keep the saved base and set IDs stable.
- [x] Connect the [Orchard pack](tools/orchard-enemies-playtest.mjs). Let Cherubs hit other enemies, Maws eat Gardeners and Harts steal fruit or uproot hedges.
- [x] Build the eight enemies of the [Thousand Lamps and Choir Stair](ENEMIES.md#3-thousand-lamps) with their signature moves, the Waxworks and the Rehearsal.
- [x] Give [both Orchard optional bosses](tools/harvest-playtest.mjs) distinct counters, half-life changes, interrupted attacks and death cleanup.
- [x] Give each realm seven [local missions](js/sites.js). Add breakables, hidden packs, hazards, harvests and two separate riddles.
- [x] Fit the reflection pools, offering dishes, urns, breakable cloche and toothed floor. Check the [two riddles](tools/site-playtest.mjs) and the [safe gap](tools/harvest-playtest.mjs) in desktop and emulated touch play. Animate the orrery and cut breakable pieces from their painted meshes.
- [x] Connect the Maw, Gleaner and Guest Beneath the Table to their attack cues. Check the chew pose, stolen fruit and jaw timing. Place [painted scenery](js/realmprops.js) in both realms, including the Shelf railings and flowing fountains.
- [x] Fit the quicksilver basin, the Fountain Mason’s breakable walls and the circular bite shared by the Maw and the Guest Beneath the Table. Keep the lip visible until the teeth retract.
- [x] Fit Vigil and the Butcher’s Due. Check the [seven inventory icons and two turnarounds](ART_DIRECTION.md#art-agent-checklist-for-vigil-and-the-butcher) in Gear, Try On and Inspect. Mix pieces from all four sets on the hero.
- [x] Add moving standards, lit braziers, seed pods and Florimond’s antlers. Keep the landmark to one side of the boss bar and mark its direction on the floor.
- [x] Give all ten courts distinct [landmarks and floor markings](js/arena_plans.js) within the existing walkable ring. Keep attachment positions available for future scenery models.
- [x] Show attack names and timing for the eight new fights. Tie the impact cues, stagger feedback, camera and death effects to combat. Let sword taps target the nearby counter.
- [x] Exercise [combat and cleanup](tools/shelf-playtest.mjs), [missions](tools/site-playtest.mjs), both reward modes and save restoration. These checks use scripted movement and damage.

## Next sprint

1. Have players follow both paths without hints on desktop and phone. Check whether they can find the Reliquary, follow a crown pass, interrupt a Gardener, catch Pippin’s seed and wedge the jaws. Record the first point of confusion, especially with sound off.
2. Playtest the [Carry rewards and regional pools](LOOT.md#carry-rewards). Compare actual attempts and time per drop with the [rematch simulation](LOOT.md#measuring-rematch-rewards). Check whether the restored rare roll after dying makes players prefer a failed trophy attempt. Check that players can find a target, explain the difference between the two sun choices and identify a useful affix to graft.
3. Test pack density, horde frame time, loading and warning visibility on physical phones. Keep numerical balance changes for a separate pass.
4. Compare five Gladiator builds and a gear-only control against packs and mobile rulers, then test both Descent routes with ordinary gear. Use **Combat report** to compare sources and export attempts. Open the files in [Court records](README.md#reviewing-playtests) to separate boss time from approaches and compare rematch costs. The [scripted input check](tools/trial-playtest.mjs) covers both fragment faces against Fountain Court and the Nine Doves. The [no-dodge comparison](README.md#fighting-without-a-dodge) measures both a held sword and skill use without forced damage. Check how players choose which Widow strand to cut and whether the Doves are still unusually fast with their own gear. Player trials still need to establish whether both fragment faces earn a place.
5. Take the lessons into the Thousand Lamps and Choir Stair. Check all three classes against the new enemies and objectives.

**Before expanding**, check whether players can explain where a power came from, predict how it behaves and find a reason to swap it. If one face wins every encounter, change its targeting or timing before adding sockets.

## 0.1 · Foundations

- [x] Version saves, preserve the existing hero, support multiple characters and separate shared unlocks from individual builds.
- [x] Protect the crew from stale autosaves, keep a local recovery copy before reset and preview individual characters before importing. [Storage checks](tests/save_store.test.js) cover legacy keys, conflicting tabs and failed writes.
- [x] Track persistent node IDs, completed realms, equipment level, mission difficulty and Descent depth independently.
- [x] Define the Gladiator, weapon type, skill tags and fragment compatibility.
- [x] Identify class-specific nodes on the existing star chart. The Huntsman can take False Home and Deep Quiver.
- [x] Add practice controls for bosses, gear, tiers and invulnerability.
- [x] Add practice controls for the eight regional enemies, Fountain Court, the Trellis and individual mission links.
- [x] Add level controls, six [repeatable Practice kits](README.md#practice-and-artwork), damage breakdowns and horde performance measurements.

**Ready when** an old save survives a round trip, a second character can start cleanly and replaying an earlier realm leaves campaign progress intact.

## 0.2 · Stolen Divinity

- [x] Add the Reliquary, guaranteed first acquisition from marked voyages, free reassignment at the ship and visible compatibility. Keep innate skill specialisations.
- [x] Start with one equipped fragment. Expose both faces for testing. In the campaign, unlock Light on acquisition and earn Eclipse through secret courts or the Descent.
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
- [x] Introduce the stolen sun. Carry it for a borrowed miracle or relight the destination for an extra omen and a 60% chance at a featured set piece. First branch duel wins guarantee a piece either way. Choose again on the next departure.
- [x] Add regional landing parties, champion duos, Tide survival, altar defence, procession interception and two clue puzzles to the first two realms.
- [ ] Prototype new objective types such as relic recovery, assassination and eclipse missions in later realms.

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

- **0.3 prototype** — Play through both early realms, including return visits. Review attack readability and first rewards. Keep the existing IDs when assets change.
- **0.6 playtest** — Target four complete realms using the active environments, with 20 regional encounters and the Choir Below as the first endgame test. Use a shortened campaign order.
- **0.7–0.9** — Polish the Silent Sea, Court of Hours, Ivory Throne and Foundry of Wings. Target 40 regional encounters and three endgame fights with unlocks available in those realms.
- **1.0 goal** — Complete the remaining four realms, 60 regional encounters and six endgame fights. Reassess scope after timing production of the first ten fights. Existing ruler models and alternate difficulties count only once.

## 0.4 · Spoils of Heaven

- [ ] Trial a level 50 character and ordinary gear cap. Keep rare affix combinations valuable alongside legendary powers, sets and mythics.
- [x] Give each of the 66 bosses an identifiable trophy base, bonus and drawback. Let players find it in Gear, preview its court and earn it on a deathless Relight.
- [x] Add a higher threat baseline to each realm and independently scaling tiers. Link enemy strength, encounter pressure and gear level.
- [x] Preview gear, weapon silhouettes and complete sets on the Gladiator. Document the [shared assets](LOOT.md).
- [x] Give all ten campaign bosses a signature rare and favoured mythic. Add regional pools, Carry progress, a source guide, equipment locks, bag filters and one affix transfer between rares.
- [ ] Compare regional loot and ruler pools with playtesters. Check how long it takes to find a missing set piece and an undiscovered mythic.
- [x] Support affix swaps, extraction through salvage, imprinting, tempering, level upgrades and grafting at the forge.
- [ ] Evaluate optional corruption after the existing shard costs have been playtested.
- [x] Compare stat changes and set thresholds, lock items, filter the bag, protect automatic salvage and save three builds per character.
- [ ] Add a shared stash and appearance collection.

Keep the four realm sets and the signature and alternate set for each of the nine paths. Grow variety through bases, affixes, trophies and mythic powers. Add a set only when it supports a distinct playstyle that the existing pieces cannot deliver. Defer Divine rarity.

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
| 0.7 The Huntsman | Playable from Characters with a rigged archer, signature gear, six skills, eighteen regular forms, eight techniques and three paths. Dedicated paintings and bow and chain recordings are pending. | Moving tightens chains and changes return paths. The Chain Yard shows off pulls, guard breaks and grappling on touch and mouse. |
| 0.8 The Black Galleon | Helm, forge, Reliquary, armoury, throne, observatory, archive, anchor and character hall. Start with menus. Add Dominion Rank and Book of Heresies challenges. | Shared discoveries survive character swaps and each hero keeps its loadout. |
| 0.9 The Penitent | Playable from Characters with a chained bell, three masks, six skills, eighteen forms, class stars and signature gear. | Check shade visibility and frame rate during the Tide on phones. Tune the life cost and echo damage against lone bosses. |
| 1.0 The Unsetting | Finish twelve realms and the 66-encounter roster, campaign ending, secrets, three classes, post-campaign difficulty, audio, accessibility, controllers, mobile optimisation and balance. | Regression-test saves, controls, all campaign routes and endgame on each class. |

## Parallel work and later ideas

Core systems owns save and progression contracts. Combat owns skill triggers and fragments. World owns mission definitions and encounters. UI owns presentation and input. Agree on IDs and example data before parallel implementation.

Keep moving eclipses, playable boss forms, Endless Night survival, a fourth class and larger territory wars for later evaluation. Multiplayer, trading and seasons are outside this release plan. Online rankings cover Crown Runs only.
