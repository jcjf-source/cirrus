# The eighteen path sets

Each path has one set that makes its signature action stronger and a second that changes the way you play. Bonuses stack at **two, three and four pieces**. Each pair shares one equipment slot. A **4 + 3** outfit takes the full four-piece effect from the first set and both smaller bonuses from its partner. The shared slot decides which one wins.

Select a set name below to open its four-piece preset in [Sandbox](SANDBOX.md) on the [local server](README.md#run-it). Try the move in its column, then check **Report** to see how often it worked. The sheet damage estimate cannot predict where you stand, when you release or how often enemies cross a chain.

For guided practice, choose **Build → Learn** on a set and load its drill. The prompts follow the fight, and the counter gives you a goal to reach. Use **Report → Timeline → Set triggers** to see how fast you build charges and **Four-piece effects** to see when you spend them. **Hit log** lists the release and damage as separate events.

## Gladiator

| Path | Signature | Alternate |
| --- | --- | --- |
| Castellan | [Oath of the Sunkeep](http://localhost:8000/?dev=lab&set=sunkeep&enemy=votary&count=4) · Reprisal builds a refuge. Brace inside it with your early swings, then line up your next counter to fire a piercing bolt. | [The Breach Company](http://localhost:8000/?dev=lab&set=breach&enemy=votary&count=4) · Swings hold your seals. Roll and aim Earthsplitter down a line within three seconds. After learning Paired Keys, carry a seal into the roll so the lance can spend two. |
| Bloodletter | [Roseglass Garden](http://localhost:8000/?dev=lab&set=roseglass&enemy=keeper&count=3) · Harvest at least two notches and hit the bearer with your sword to burst the rose. Three notches grow a second bloom at the same spot. | [The Red Loom](http://localhost:8000/?dev=lab&set=loom&enemy=votary&count=6) · Spin or hook to stitch notches across a group. Swing through a stitched enemy to pull the line together and harvest it. |
| Revenant | [The Twin Moons](http://localhost:8000/?dev=lab&set=parallax&enemy=dummy&count=3) · Each striking shade calls a crescent. Bring two down within four seconds to eclipse the second hit. | [The Drowned Procession](http://localhost:8000/?dev=lab&set=wake&enemy=votary&count=6) · Only a Whirlwind hit sends your shades. Take the lanterns with you into the next cluster before they burst. |

## Huntsman

| Path | Signature | Alternate |
| --- | --- | --- |
| Gaoler | [The Turnkey’s Oath](http://localhost:8000/?dev=lab&set=turnkey&enemy=keeper&count=4) · Stretch multiple tethers through the front rank. Bring the arrows back through one foe with at least two keys to crack the guard of the group. | [The Falling Gate](http://localhost:8000/?dev=lab&set=portcullis&enemy=votary&count=5) · Plant two ordinary arrows, then aim Recall at the pack to close the gate there. One arrow still comes home. An active feather takes priority. |
| Marksman | [Glass of the Meridian](http://localhost:8000/?dev=lab&set=noonglass&enemy=dummy&distance=10&timer=30) · Earn both sights beyond seven metres. Release a full draw on gold and watch for the second shot piercing the same line. | [The Fox’s Wedding](http://localhost:8000/?dev=lab&set=foxfire&enemy=dummy&distance=4&timer=30) · Get within five metres and tap three times. The early third shot spends both sparks for a critical hit and a fan of damage. Holding it to full draw wastes the sparks. |
| Falconer | [The High Eyrie](http://localhost:8000/?dev=lab&set=eyrie&enemy=keeper&count=3) · Leave three ordinary arrows planted for the familiar’s first hit. Two more birds can launch from the oldest pins. | [The Royal Mews](http://localhost:8000/?dev=lab&set=mews&enemy=keeper&count=3) · Recall a pair of arrows and stand in the perch. The first two basic shots there call the familiar. Recall again to reposition. |

## Penitent

| Path | Signature | Alternate |
| --- | --- | --- |
| Cantor | [Belfry of Dawn](http://localhost:8000/?dev=lab&set=belfry&enemy=dummy&count=4) · Spend souls together, then swing to send singers through the pack. Every third chord rings two bells over the target. | [The Wandering Choir](http://localhost:8000/?dev=lab&set=wayfarer&enemy=dummy&count=4) · Spend souls, then move three metres from the compass rose. Keep circling an enemy to send the rest of the singers as the rose follows. |
| Martyr | [Bloodglass Reliquary](http://localhost:8000/?dev=lab&set=bloodglass&enemy=keeper&count=3) · Break a red relic among enemies. Land the next bell hit on a foe across the pack within four seconds to pull shards through the line. | [The Burning Wake](http://localhost:8000/?dev=lab&set=pyre&enemy=votary&count=5) · Only a roll breaks the relic. Roll through the circle and finish in the crowd to erupt beneath it. |
| Inquisitor | [The Court of Censure](http://localhost:8000/?dev=lab&set=censure&enemy=keeper&count=3) · Gather proofs and pass sentence on the witness. Spend the third proof in a crowd to call down a greatsword. Leftover proofs count toward the next blade. | [Letters of Blackmail](http://localhost:8000/?dev=lab&set=blackmail&enemy=keeper&count=3) · Name a witness with Pallbearer, write proofs with bell swings, then collect at range with a rite once you have three. |

## Take a set into the campaign

1. Open **Gear → Path sets**. Select a path to compare the two suits or preview the full outfit with **Try on**.
2. Choose **Pin missing → Show route**. Every marked stop awards its piece when cleared. The hunt works on the Shelf or in the Orchards, with either sun. Normal unlock requirements still apply.
3. Collect all four across your gear, bag and hold. The pin clears when the set is complete. Select an individual piece to keep the route pinned for better rolls.
4. Use **Wear owned** to check the exact copies, affected bonuses and stat changes before confirming. Changing paths leaves the items equipped. Their stats still count, and the path bonuses wake up again when you switch back.

See [equipment and set rewards](LOOT.md#path-sets) for drop chances. The four original realm sets and their regular rewards are still available.

## Reproduce a comparison

Run from the checkout. Replace `single,pack` with `rounds` for the Proving Ring, or `pascal` for a moving boss. The script prints one result for each path, outfit, level, target and seed.

```sh
node tools/path-benchmark.mjs --levels 8,40 --seeds 3 --targets single,pack --seconds 24 --sets standard,signature,alternate,signature+3,alternate+3
node tools/path-benchmark.mjs --levels 8,40 --seeds 3 --targets rounds --seconds 72 --sets standard,signature,alternate,signature+3,alternate+3
node tools/path-benchmark.mjs --levels 8,40 --seeds 3 --targets pascal --seconds 55 --dodge --sets standard,signature,alternate,signature+3,alternate+3 --json
node tools/path-benchmark.mjs --levels 8 --seeds 3 --targets pascal --seconds 120 --dodge --paths bloodletter,revenant,falconer,cantor,martyr,inquisitor --sets standard,signature,alternate,signature+3,alternate+3
node tools/path-benchmark.mjs --levels 40 --seeds 3 --targets pascal --seconds 55 --dodge --mortal --sets signature,alternate,signature+3,alternate+3
```

The default protects the player. Add `--mortal` to let the boss kill the hero. Each rotation uses a fixed loadout and accounts for what triggers its set. **Activations** count a suit’s named event. The separate **four-piece** count records releases of its highest bonus. The JSON output includes the time of the first such effect in seconds. **Set damage** measures hits attributed directly to that set. Damage from a changed basic attack, additional resources or a better angle can still appear under the original action. Judge the whole run, including survival and time to clear.

### What the reference runs showed

The five commands above cover 1,278 scripted runs. The first three commands give 1,080 protected trials across nine paths, five outfits, four encounters, two levels and three seeds. Every one of the 864 equipped runs activated a set bonus. The four-piece effect fired in 835 of those runs, with 7,485 releases in total. A counter can stay at zero in a short fight. Oath of the Sunkeep accounted for 25 of the 29 runs without a four-piece release. Its **Learn** drill supplies a Votary to counter.

| Test | Result |
| --- | --- |
| Proving Ring, protected | All 270 fights cleared within 72 seconds. |
| Pascal, protected, level 40 | All 135 fights cleared within 55 seconds. |
| Pascal, protected, level 8 | 108 of 135 fights cleared within 55 seconds. All 27 timeouts cleared with the same seeds and a longer timer. The slowest took 70.03 seconds. |
| Pascal, damage enabled, level 40 | 104 of 108 equipped fights cleared. Two Revenant and two Martyr runs ended in defeat. Every four-piece and 4 + 3 configuration won at least once. |

Treat the outcomes as reference rotations for finding regressions. The target changes the value of a set. In the level 40 Cantor runs, for example, The Wandering Choir averaged about 2.57 times the ordinary outfit’s damage per second on a stationary pack and 0.71 times its damage per second against Pascal. Try both fights before deciding how to gear a moving singer.
