# Sandbox

Open **Sandbox** on the title screen, or open **Characters → Test a copy** to bring your active character’s build. The editor pauses the fight while you change things. Spawn to apply your choices. Close the editor to discard them and resume.

Sandbox uses a temporary crew. It grants no campaign loot, XP, records, chart unlocks or achievements. **Exit practice** returns to the title. Controls, sound and picture settings still belong to this browser.

## Learn a set

Open **Build → Learn** on either set. Each of the 18 drills shows three steps with the current key bindings or touch controls. Reading the steps leaves your build untouched. **Use drill setup** replaces the draft, so save it first if you want to keep it. Press **Spawn** to start.

Each drill uses a level 40 hero, item level 23, the suggested stars, four set pieces and the original skill forms. The target and distance suit the move. Oath of the Sunkeep needs an attacking Votary to brace against. Bloodglass starts without souls so the first toll can earn a red one. The prompts follow your actions, including misses and interruptions. When you reach the goal, the counter shows the set name. Look in **Report** for the whole run.

Enable **Combat prompts** on a custom build to practise its path. Put on four matching pieces to practise that set. **Again** restarts the drill.

## Try a first comparison

1. Open the [Marksman against a dummy at ten metres](http://localhost:8000/?dev=lab&set=noonglass&enemy=dummy&distance=10&timer=30) with the [local game running](README.md#run-it). On a phone, **Sheet** holds the preview and save controls.
2. Save **A** with four pieces of Glass of the Meridian. Choose its **4 + 3** preset, then save **B**. Both builds have the same four-piece effect. B adds two smaller bonuses from The Fox’s Wedding.
3. Load **A** and press **Start 30s trial**. Stay beyond seven metres, shoot twice and release the third shot when the diamond turns gold. During the second half, move within five metres and tap three times. Release the third shot early to spend Foxfire sparks. Holding for gold clears them.
4. Press **G** or tap **Sandbox**. Load **B** and start again. Repeat the same sequence, including the close-range shots. Open **Report → Compare with** to see the damage and set counters.
5. Open **Timeline**, choose **Set triggers** and jump to the peak. Select an interval to see which shots and set effects landed. Try **Damage** over the same interval to see how much the extra triggers were worth.

Try [all nine paths and their paired sets](PATH_SETS.md). Another useful comparison is [a Castellan against Pascal](http://localhost:8000/?dev=lab&set=sunkeep&boss=pascal) with and without invulnerability. The first run lets you study the timing of a brace. The second shows the cost of getting it wrong.

## Edit a build

| Tab | Controls |
| --- | --- |
| **Build** | Switch class and path. The editor keeps a separate draft for each path while open. Choose hero level 1–200 and item level 1–200 independently. Campaign play caps at 40. Higher values simulate an extended build and can produce extremely large numbers. |
| **Build → Edit stars** | The chart has 312 purchasable stars and a free centre. Allocate up to one point per level, refund, search, trade or use **Suggest stars** to fill spare points. **Apply stars** returns the draft to the editor. **Suggested** restores the entire recommended route. **Clear** leaves the points unspent. |
| **Build → Equip a set** | Choose four pieces, a full set plus three pieces of its partner, plain rares or one of the four realm outfits. A preset replaces all seven slots at the selected item level and middle rolls. Save first if you want to keep manual adjustments. |
| **Gear** | Select a slot and item. Available choices include the starter weapon, ordinary bases, named sets, mythics, signatures and trophies. Empty any non-weapon slot. Ordinary bases can be Common, Enchanted or Rare. Pick distinct allowed affixes, a compatible imprint and temper where available. |
| **Gear → Piece quality** | Drag a slider or enter the actual value, including percentages. The game resolves it to the nearest legal roll. **Min**, **Mid** and **Max** affect the selected piece. The row under **Entire outfit** changes every slot. **All Lv** copies the selected item's level, respecting each base minimum. |
| **Skills** | Choose a form for each of the six skills. A diamond marks a replacement ability. Changing a position swaps its occupant. Choose a fragment, its compatible skill and Light or Eclipse. Level gates still apply. |
| **Sheet** | Check damage, life, armour, critical chance, speed, cooldown reduction and active thresholds. A path set from another school retains the item stats, with its special bonuses marked dormant. This pane is always visible on wider screens. |
| **Sheet → Full stats & compare** | Compare a draft against **In court**, **A** or **B** at the same threat. Inspect stat sources, skill unlocks, costs, cooldowns, powers and patron miracles. **Changes only** keeps the differences. Comparing classes gives each its own six skill entries. |
| **Sheet → Try on** | Choose the draft, the hero in the court or a saved build. Turn with the angle buttons, arrow keys or a horizontal swipe. Select the weapon view for a close look. Pick a draft piece to open its rolls or choose **Use as draft** on another outfit. |

**Test a copy** takes your level, worn items, chart, bar, path, forms and fragment. It starts a fresh fight. The editor rebuilds items from the game’s legal rolls. If an older or reforged item needs an adjustment, the opening notice names the affected slots. Your original gear is unchanged.

During practice you can also start from **Gear → Path sets**. Open a single piece in the editor, try a four-piece set or combine it with three partner pieces. The regular Gear screen can send worn or bag items to the same editor. Changing your native skill bar, star chart or gear carries those choices into your next draft.

## Choose a fight

- **Boss** searches 66 bosses by name, arena or realm. Each uses its own court, opening and attack patterns. Set boss life from 1× to 100×.
- **Enemy pack** combines up to five groups, with at most 20 bodies. Choose among 29 enemy types and the training dummy. The 23 eligible types can take a champion trait. Set life from 1× to 100× and the first row’s distance from 3 to 11 metres. Larger packs spread out to fit.
- **Training dummy** stays at the selected health percentage. Use 100% to test opening hits, 60% for neutral practice and 10% for finishers. With only dummies, choose free practice or 10, 30 or 60 seconds. The first hit starts the clock. It counts simulated frame time, excluding pauses and time lost to a stalled tab. A timed result freezes at the limit even if you keep attacking.
- **Empty court** gives you space to move. **Clear court** starts a fresh empty court with your current draft. **Add to fight** brings a new wave into a pack or empty court with room left. It preserves your current wounds, cooldowns, projectiles and surviving enemies. A new build, tier, gear reference, seed, timed wave or rule change needs a fresh spawn.

Tier runs from 1 to 13. Threat also depends on the court. Set starting life from 1% to 100%. **Start charged** fills Umbra and souls once. **Refill resources** keeps them full. Use **No cooldowns**, **Invulnerable** and **Wide camera** independently.

### Slow down a fight

In **Encounter**, set **Combat speed** to 25%, 50%, 75% or Normal. Enable **Frame controls** to add **Freeze** and **Step +1** in the court. Press **P** to freeze or resume and the period key to advance a frame. If you have already bound either key, the existing binding wins. You can always use the on-screen controls.

Freeze during a warning, queue a roll and step to see when it starts. Each step advances a single 1/60-second tick before hit-stop, regardless of the speed setting. To aim a shot, click the target before going to the Step button. Opening a menu clears pending input. The fight stays frozen when you close it. A fresh spawn starts running again. Cutscenes and the end of a fight release the freeze.

All Sandbox fights use combat time. Pauses, time spent frozen and excess time from a stalled tab do not inflate the timer or reduce measured DPS. Use the same speed and frame settings for a comparison.

### Try high-level equipment

Hero and item levels are independent. To test a 200-point chart against ordinary enemies, leave item level near 23. To try very high item levels, open **Encounter → Gear reference** and choose **Use weapon Lv** or enter an item level from 1 to 200. **Normal** or 0 restores the ordinary enemies.

The reference uses the drop level of the court at Tier 8 as its starting point. Above it, the ratio of equipment power raises enemy life, incoming damage and the armour needed to halve a blow. Scaling never lowers those values. You can still change the tier for an easier or harder fight. The life multiplier is separate. If a boss already has enough bite, use that multiplier to make a longer fight.

Switching weapons or loading **A** or **B** keeps the same reference. That way a better roll cannot quietly buff the opponent. The reference travels with the encounter in reports, files and links. This is a simulation for comparing builds, with the existing boss patterns and damage limits. The campaign still caps at 40.

### Isolate a gear change

Leave **Weapon damage** and **Critical hits** on **Roll normally** for ordinary combat. **Layout seed** repeats the island. **Repeat hit rolls** also restarts separate sequences for weapon damage, random criticals, bleed, echo, evasion, spinning blade angles, falling swords and the Wager mythic on every fresh spawn. Order still matters. An extra hit takes another roll and enemy behaviour can vary. Reinforcements continue the current sequence.

To measure a single modifier, use **Midpoint** damage and **Guaranteed only** criticals against one dummy. Your earned criticals still count. Try **Minimum** and **Maximum** to see the damage range. **All eligible hits** turns positive critical chances into certainties. It respects damage over time and effects that block random criticals. These controls apply during the fight and leave the build’s sheet DPS unchanged.

### Try a patron or an omen

**Patron only** gives your selected miracle on a perfect finisher, with Stolen light as the default. **No patron or omens** disables both. **Carry sun** uses the chosen court’s omens with your patron. **Relight** gives the court’s alternate omen list and disables the miracle. **Pick omens** lets you choose any combination of the ten combat omens with the patron on or off. Set pack size and champions directly in **Enemy pack**. These take the place of the two voyage omens that populate a stage.

## Repeat, save and share

**Again** restarts the encounter. **G** uses the current Firmament binding. In a short landscape window, open the menu for the combat report and use **Sandbox** to start again. After a defeat, choose **Try again** or edit the build first.

**Save A** and **Save B** store builds, leaving the selected opponent and rules alone. They survive reloads within the same tab when session storage is available. If the browser denies storage the slots last for this visit.

**Copy link** and **Save file** include the whole setup, with all seven recipes, rolls and the encounter. The link stores the setup after `#`. Someone opening it needs the same game build available at that address. For a local server, a file works across computers. **Open file** takes a setup or a Sandbox combat report. In a batch it takes the latest Sandbox attempt. Imports open for review before spawning. Crew saves and Sandbox files are separate formats.

**Report** keeps the six most recent attempts in this session across class changes. Compare the same opponent, distance, life, tier and combat rules. Inspect the starting gear, damage sources, path counters, keystones and damage taken. **Load setup** restores that attempt in the editor even after replacing A or B. Reinforcements start a new report and do not qualify as a repeat of a fresh encounter. Loading their setup spawns that group on a fresh court.

**Report → Timeline** plots damage, hits, set triggers, four-piece effects, life lost or active healing. Tap or drag on the chart, use the slider or step through the intervals. The two attempts share a time scale. Each interval shows its own totals and the last one may be shorter. For dummy trials, healing and dodges before the first hit appear separately under **Starting gear and rolls**. Tests up to 60 seconds keep one-second intervals. Longer fights group adjacent seconds. Exports include a compact table of these totals. If you change gear, skills or stars and resume after fighting has started, the report marks the change and keeps the opening setup for replay. Automatic comparisons skip these runs and interrupted timed tests. You can still choose them manually.

### Inspect a hit

Open **Report → Timeline** and choose **Four-piece effects**. **Peak** jumps to the interval with the most releases. The **Totals** view lists the named counters. A set can spend several charges to produce one effect. For instance, two sights power one second arrow. A projectile counts when it launches, and its damage counts when it hits.

Open **Hit log** for the order of events in that interval. Use **All intervals** to search the fight and filter for critical hits, incoming attacks or set effects. When comparing, the attempt label identifies each row. Targets receive numbers in order of first contact within each attempt. Wounds show life lost and damage prevented. The clock displays milliseconds.

**Save all · CSV** saves hits, wounds and set events from the selected attempt and its comparison, regardless of filters. Each attempt keeps its latest 2,048 events. A message tells you if the beginning has rolled off. Summary totals cover the entire attempt. Use **Export** for a JSON report with the setup and interval totals.

## Local shortcuts and checks

- [Martyr with four Burning Wake and three Bloodglass pieces against Pascal at five times life](http://localhost:8000/?dev=lab&set=pyre&mix=1&boss=pascal&hp=5)
- [Level 200 Marksman in a 4 + 3 outfit against Pascal, with item level and gear reference both set to 200](http://localhost:8000/?dev=lab&set=foxfire&mix=1&level=200&il=200&ref=200&boss=pascal&hp=5)
- [Level 200 Gaoler with item level 23 against six targets](http://localhost:8000/?dev=lab&set=turnkey&enemy=dummy&count=6&level=200&il=23&timer=10)
- [Three Hallowed Gilded Votaries at tier 4](http://localhost:8000/?dev=lab&path=revenant&enemy=votary&count=3&trait=aegis&tier=4)

```sh
node --test tests/lab_*.test.js
node tools/lab-playtest.mjs --verbose
node tools/lab-playtest.mjs --only lessons
node tools/lab-playtest.mjs --only scaling
node tools/lab-playtest.mjs --only clock
node tools/lab-playtest.mjs --only bosses --boss pascal
```

The playtest runs the game simulation with rendering and audio stubbed. It checks repeated changes of class and court, timers, enemy and boss entry, active combat, cleanup and crew isolation. The lesson checks follow the prompts with normal inputs. The roster checks accelerate defeats to cover every opponent. The [set benchmark](PATH_SETS.md#reproduce-a-comparison) uses combat inputs for timed comparisons.
