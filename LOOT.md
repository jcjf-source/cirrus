# Equipment and set rewards

One base can support an ordinary drop, a rare, a mythic, a set piece and several boss trophies. Each class has **36 bases, four realm sets and six path sets**. Ten trophy sources are in the campaign. [Practice](README.md#practice-and-artwork) includes all 66 sources. The base supplies its name, silhouette and innate stats. The roll, forge and powers change how the item plays.

## Path sets

The [18 path sets](PATH_SETS.md) supply 72 named pieces. Each class sees the six belonging to its three paths. The thresholds are two, three and four pieces. Stats stay on the item after a path change. Its special effects sleep until you switch back. Every paired set shares exactly one slot with its partner, so a complete set can mix with the first two bonuses of its partner.

Use **Gear → Path sets** to see the exact slots, compare copies, preview an outfit or equip pieces you own. **Pin missing** tracks pieces in your worn gear, bag and hold. **Show route** opens the Firmament. Complete the marked stops on the Shelf or in the Orchards in any order, under either sun. Each matching clear awards the named piece in addition to the normal rewards. A whole set clears its pin on completion. Pin a single item to keep earning new rolls on repeat clears. Each hero has one pin.

The [normal drop table](js/drop_table.js) reserves 18% of its rare rolls for realm sets and the next 6% for the active path’s pair. When pieces are missing, the path roll draws from the missing pool 60% of the time and the whole pool otherwise. A fixed slot narrows both pools. The [guaranteed hunt](js/set_hunts.js) works independently of these rolls.

## Champion prizes

The crowned fighter in a pack drops two items and six piles of shards. Their prize is always Rare or better. Look for the champion crest above it. The prize lands first and you can collect it from a little farther away. If you leave it behind, it goes to the ship’s hold.

Choose **Champion prizes** in your bag or the hold, or search for the enemy’s name. The item card remembers who dropped it, even after forging. Automatic scrapping on pickup skips these prizes. You can still include an ordinary champion rare in a scrap review or use it at the forge. **Lock** a favourite to keep it safe.

## Carry rewards

Choose **Gear → Find loot** to compare boss rares, deathless trophies, featured sets and mythics. **Show on chart** selects the destination and the relevant sun choice. You can still change the tier before departing. A secret court stays hidden until its clue is solved.

Choose **Pin** on a reward to keep one target per hero. **Show route** in Find loot or the Firmament selects the next open destination and sun choice. If you still need to unlock the source, it follows the prerequisites first. For a featured duel set, the route recommends Carry for the guaranteed first win and Relight on rematches. The pin stays after a drop so you can hunt a better roll. It tracks equipment in your bag, on your character and in the hold. Select **Unpin** to clear it.

On a boss voyage, **Carry sun** keeps the patron miracle and gives a 20% chance of a signature rare. The fifth Carry win against the same boss is guaranteed if the previous four missed. Each hero has independent progress for each boss. Winning the item resets only that counter. Relighting, dying and changing tiers leave progress intact. The opening voyage and ordinary missions have no signature roll.

A signature replaces one of the boss’s random rares and arrives directly in the bag or the hold. It drops one level above the local gear level with three forgeable affixes. Its power cannot be removed or imprinted. **Relight** still trades the rare for the existing trophy on a deathless victory. Both paths keep their featured set roll.

| Boss | Signature rare | Effect | Favoured mythic |
|---|---|---|---|
| Pascal | The Last Landing · Boots | Earthsplitter gains 35% damage for three seconds after Eclipse Leap lands. | Daybreaker’s End |
| The Nine Doves | The Ninth Feather · Helm | Whirlwind gains 30% damage with three enemies within six metres. | The Saint’s Own Hands |
| Dame Parasol | Lace of Noon · Amulet | Take 25% less damage for 1.5 seconds after dodging. | Wingtaker Greaves |
| The Other Guest | Borrowed Hands · Gloves | The third sword swing repeats 45% of its damage after 0.6 seconds. | The Late Applause |
| Aurelienne | The Broken Hour · Greatsword | A perfect finisher takes two seconds off Nightfall and Crowd’s Roar. | Horizon |
| The Orchard Widow | Silken Vow · Gloves | Catch an enemy with Black Chain to boost Whirlwind damage by 40% for three seconds. | Catcher of Lights |
| Pippin | Heartseed · Ring | Landing a Leap below half life mends 10% of maximum life once every eight seconds. | The Empty Cuirass |
| The Gleaner | Last Sheaf · Greatsword | The third swing deals 45% more damage to bleeding enemies. | Kiss of Ash |
| The Guest Beneath the Table | An Empty Place · Chest | During Crowd’s Roar a kill gives 6 Umbra and 2% life, once per second. | Guest of Honour |
| Florimond | The Gilded Bough · Helm | Crowd’s Roar causes four seconds of bleeding within eight metres and grants 5 Umbra per enemy, up to 25. | Heart of the Choir |

## Measuring rematch rewards

Run `node tools/loot-audit.mjs --wins 10000` from the project root. Use `--boss doves` for one court, `--level 11` and `--tier 1` for the player and chart levels, or `--json` for raw counts. The [audit](tools/loot-audit.mjs) runs the campaign clear and the [same drop table](js/drop_table.js) as combat, without a renderer or a player save.

Here are item counts per 100 victories from 10,000 rematches of each of the ten bosses in each mode. Every fight was at level 11, tier 1 with no equipment luck. The simulation keeps one copy of each set piece and remembers mythic powers. Each sample carries forward its dry streaks. It excludes first wins, approach enemies, breakables and time spent fighting. Each boss has equal weight.

| Rematch | All items | Boss rares | Trophies | Featured set pieces | Other set pieces | Mythics |
|---|---:|---:|---:|---:|---:|---:|
| Carry | 515.9 | 29.7 | 0 | 15.9 | 42.9 | 31.9 |
| Relight, deathless | 560.1 | 0 | 100 | 60.1 | 29.3 | 36.6 |
| Relight, after rising | 560.1 | 0 | 0 | 60.1 | 47.4 | 36.6 |

Each victory gives five items, plus any featured set piece. The fifth-win guarantee lifts the long-run signature rate above the single 20% roll. The longest wait was five wins. A death forfeits the trophy and leaves its rare slot available to roll a random set piece. That produced about 18 extra random set pieces per 100 Relit wins after rising, at the cost of all 100 trophies. This is a useful trade to watch in player tests.

For observations from the game, use [Court records](README.md#reviewing-playtests) and select the same boss, tier and level. Check **Time per item** and **Attempts per item** alongside **Items per 100 wins**. A Relight victory after rising can cost several attempts, even with a high set rate. The viewer counts previous attempts on the completed voyage once, including deaths that have rolled out of the last six reports.

## Regional pools

The Shelf favours attack speed, dodging and Earthsplitter. The Orchards favour bleeding, sustain and Black Chain. On ordinary gear, the base and the first affix each have a 65% chance to draw from the local list if eligible. Other lines use the full slot pool. Existing level gates, drop counts, rarity chances and dry streak protection still apply.

Once a mythic is rolled on a court victory, it has a 50% chance to target the listed power if the slot allows it. The chance of rolling a mythic stays the same. The other rolls prefer an unseen power 85% of the time when available, then favour the local pool. All 23 powers remain available across both realms.

## Protecting and improving gear

- **Gear** on the Firmament shows how many new items are waiting. It opens the **New** filter when you have fresh loot. Close Gear to return to the same destination, tier and sun choice. The Gear, Stars and Skills shortcuts work on the chart too.
- Opening Pause, Stars or Skills leaves new markers alone. An inspected piece loses its marker when you close Gear. Choose **Mark as seen** in the New filter to clear just the visible selection. **Show all** restores the whole bag.
- **Lock** protects an item from scrapping, sacrifice and automatic equipment changes. You can still equip it by hand. Wear best skips boss rewards and leaves equipped boss rewards alone.
- **Wear best** checks individual upgrades and combinations of visible pieces from one set. Review the suggested changes, gains and losses. Untick any you want to skip. The estimate favours general combat stats. It cannot judge your timing or which powers you enjoy using.
- Bag filters limit Wear best and bulk scrap to visible items. Review the exact shard total and untick anything you want to keep before confirming. Automatic scrap protects upgrades, sets, mythics, imprints, boss rewards, locked items, items you raise or temper and gear with altered affixes. Older saves did not mark an item that had only been raised. Lock any favourites from those saves.
- **Forge → Graft a line** transfers one affix from a spare rare of the same slot. Pick the spare, the line to replace and the new line. Check the exact result and confirm the sacrifice. A higher-level spare carries its roll quality across to the receiving item’s level.
- A plain rare, including an imprinted rare, can receive one graft for 75 shards plus 12 per item level. Choose an unlocked plain rare without an imprint or graft as the spare. Equipped gear, saved builds, sets, signatures and trophies are protected from sacrifice. You can still temper, raise and swap individual affixes afterwards.

## Managing duplicate gear

Try a [full bag in Practice](http://localhost:8000/?dev=gear) with the local game running. Choose **Practice → Review spares** to see how many slots you would free. Check which pieces the four saved builds need. You can undo the scrap while the manager stays open, or reload to reset the temporary crew.

Open **Gear → Manage gear** or **Ship’s hold → Manage gear**. You can dress straight from the hold with a full bag. Your previous piece takes the new item’s place. Use **To hold** to put gear away without losing it. A group moves back to the bag only when all of it fits.

To sort a single run, choose an attempt in **Combat report → Spoils → Manage voyage gear**. Only its finds in your bag and hold appear. **Better rolls** looks for replacements among those finds. It can compare them against your worn gear or any saved build. Spare checks still include everything you own. Close the manager to see where each piece ended up.

1. Choose **Copies** to group matching mythics and set pieces. The number on the tab counts groups. Each group shows the total number of copies, including worn gear and both stores. Its checkbox selects the unprotected items matching your filters. Open the group to compare individual rolls or review just its spares. **‹ Groups** takes you back. An imprinted rare stays separate from an original mythic.
   Once you’ve learned every mythic, Manage opens in Copies when most of at least 60 stored items are duplicates. Choosing an item in the bag or hold first still opens on that item. **All** always shows individual pieces.
   Select a piece, then choose another roll under **Against**. The percentage beside each name estimates the change in your current outfit’s score.
2. **Now** compares each piece as it is. **Equal level** brings both to the highest level in the comparison and strips tempering from the preview. **After forge** shows the best available upgrade for each piece and its separate shard price. Higher-level drops keep their level. All previews are free.
3. **Review spares** groups weaker copies from the visible results. It keeps the best score in each comparison, even when the winner sits outside the filter. Suggestions skip upgrades, worn items, locks, saved builds, wanted rolls, champion prizes, forged gear, boss rares and trophies. They also skip the gear score upgrades suggested for any complete saved build. A piece marked **Build upgrade** can improve another outfit even when it scores below what you wear. Choose a build name on its card to review the swaps.
4. **To learn** counts distinct powers you can still learn from stored mythics. **One each** selects at most one eligible spare for each power. Expand the list in the review to see every power you’ll gain. You can imprint it onto a suitable rare at the forge.
5. To choose manually, tick pieces in either store. Locks and build items cannot be scrapped. Review the shard total, untick any exceptions and confirm. **Keep highlighted** removes all the pieces with warnings from this batch and recalculates the rewards. Scrapping a last copy or other valuable piece takes a second explicit check. **Undo scrap** restores the most recent batch, shards and learned powers until you change gear again or leave the manager.

If you select every copy, the strongest one carries a warning that you’d lose the entire group. **Keep highlighted** keeps it along with any other pieces worth a second look, including the best roll before tempering and the best after forging.

Turn on **Send spare copies to the hold** under Gear’s pickup rules to keep weaker duplicate mythics and set pieces from filling your bag. Each hero starts with this off. A pickup marked **Spare in hold** is still yours. Scrapping it always takes your approval.

## Finding better rolls

Choose **Better rolls** in Manage gear or on a saved build. Pick the outfit you want to improve. The finder checks the whole bag, the hold and worn gear using that outfit’s stars and skill forms. Only copies of the same original mythic or the same set piece qualify. An imprinted rare keeps its own identity. Locks and ambiguous item numbers are skipped on both sides.

- Pick gear score, sword DPS, life, armour or a specific skill hit. A skill comparison uses one direct hit before criticals. **Wanted only** limits replacements to your [wanted rolls](#wanted-rolls). With multiple rules, you can look for any match or focus on one rule. The finder keeps the rule and voyage you selected in Manage gear.
- Check the projected total and open **Compare rolls** to see each affix. Untick any swap to keep the old piece. **Compare stats** shows how all the changes work together. The finder revisits earlier choices when a stat reaches its cap. Its suggestions are estimates and can miss combinations that require several changes at once.
- **Equip** swaps each old piece into the exact place its replacement came from, even with a full bag. **Update build** edits only that saved outfit. Neither action costs shards or scraps gear. Use **Undo** before closing the window to restore the previous choices.

## Planning upgrades

Select **Plan upgrades** in **Manage gear** or at the forge to work on one piece. The forge also offers **Worn outfit**. To work on a different set, open **Gear → Builds → Upgrade**. You can improve a piece in the hold without moving it to your bag.

- Select a final temper level for a weapon or armour piece. The price includes every step to that level. **Raise** brings a lower-level piece up to the local forge level. Combining them tempers first, when each step is cheaper. The result is identical to raising first.
- **Set a budget** limits what you can spend. **Suggest upgrades** chooses the highest estimated gear score within that amount, preferring the cheaper plan on a tie. It uses the outfit and stars in the preview, so a Gladiator with **Naked to the Sky** spends nothing on armour tempering. The score is an estimate. Use **Compare stats** and **See stat changes** to check the tradeoffs for your skills.
- Adjust the choices or use **Reset** to clear the plan and the limit. **Review** lists each affected piece, including other builds that use it. **Adjust** takes you back without spending. **Spend** makes the changes permanent. The planner never equips the outfit or changes your affixes by chance.

## Wanted rolls

Open **Wanted rolls** under Gear’s pickup rules or in **Manage gear**. Each hero can save up to six rules. They start off. Pick up to four affixes per rule and how many must match. For example, choose **Boss damage**, set **Per affix** to **Top quarter**, and leave **Match** at **At least 2**. A sword with great critical chance and attack speed now qualifies even if you already own a stronger sword.

- Select **+ Rule** for another combination. Each has its own slot, rarity and minimum roll. A piece must satisfy one whole rule. The preview counts a piece once even if it matches several rules and shows the overlap for the rule you’re editing.
- For a particular mythic or set piece, open **Any item** and choose its name. Leave the affixes empty to collect any copy. Picking a name fixes the slot and rarity. A rare carrying an imprinted power cannot match the original mythic. Set pieces have only three rolled lines, so you can require at most three matches.
- You can also start from gear you own. Select a copy in **Manage gear**, then open **Wanted rolls** and press **Use** next to its name. This fills the current draft with that piece and its affixes, starting at two matches. Choose **Top quarter** or **Maximum** to look for higher rolls. **Clear** removes the affixes and keeps the item name. Your gear stays where it is.
- Expand **Where to hunt** under a named piece. **Save & pin** saves your rules and pins that piece to the Firmament. If a pin already exists, the editor names the one you’d replace. Ordinary **Save** leaves your pin alone. **Show route** selects the next open stop and sun choice.
- The pin counts distinct copies that meet a rule for this piece, including those worn or in the hold. Turning off those rules leaves the pin in place and shows how many copies you own. For a set, the route favours reachable sources, then better odds and shorter approaches. The percentage is for a piece from the set. If you own your target already, collect the missing pieces before another copy can drop.
- Use the rule list to switch between drafts. **Remove** takes out the selected draft. **Save all** commits the changes together. Close the window to discard edits. To stop using multiple rules, choose **Turn off all** and confirm.
- The slot list tells you where a combination can drop. Selecting a slot narrows the available affixes. The preview counts matches in your bag, the hold and on your character before you commit.
- Only rolled affixes count. The thresholds use the displayed range at each item’s level. Choose **Maximum** for a perfect roll. A base stat, set bonus or mythic power cannot satisfy the rule.
- A gold star marks matches. Choose **Wanted** in the bag, hold or manager to find them. In the manager, pick a rule to narrow the list. **Show affix ranges** reveals each line’s minimum and maximum alongside the comparison.
- The game skips matches when scrapping on pickup, suggesting spares or scrapping weaker items in bulk. Manual scrap still works after review. Lock a piece to keep it safe even after you change preferences.
- A full bag sends a match straight to the hold. The ship also keeps matches left on the island, including drops already on the ground when you save a new preference. Turning the rule off leaves those reservations in place.

## Ship’s hold

Open **Ship’s hold** from Gear or the Firmament when items are waiting. A full bag sends bonus rewards here. Changing a build can also move spare gear here.

Gold stars mark wanted rolls and padlocks mark locked pieces. Press **/** to search and **Down** or **Enter** to focus a result. Use the arrows, **Home** and **End** to inspect items. Open **Manage gear** to continue with the selected item. On a phone, tap an icon to inspect the same details.

When you open the Firmament after a clear or leave an island, the ship collects missed champion prizes, set pieces, mythics and wanted rolls. A save or export keeps the same rolls, even while a boss drop is still falling.

After a clear, choose **Review drops** on the Firmament to retrieve ordinary gear still on the island. You can compare individual items or claim the filtered list, highest rarity first. If the bag fills up, choose **Manage bag** and come back before sailing. Leaving the island or reloading ends this opportunity. Pick up loose shards on foot.

Filter by slot or type, compare a piece, then claim one or as many matching items as fit. The first items shown move first. Claiming leaves your equipment, item locks and saved builds unchanged.

## Comparing equipment

Open **Gear → Stats** to inspect your hero. Expand a stat to see the items, stars and set bonuses behind it. Armour reduction uses the current threat. **Compare stats and powers** on an item or build shows what you would gain and lose. Turn on **Changes only** to see which skills change or which set bonuses would break. Close the preview to go back without swapping gear.

**Skills → Skill details** shows the average direct hit, damage range, cost and cooldown. Three Roads shows one of its three lines. Rain of Swords shows one of seven impacts. An enemy might only be hit once. Bonuses to general and skill damage add together before the skill multiplier. The preview excludes critical hits, temporary effects, extra attacks and target-specific bonuses. Use **Combat report** for actual damage in a fight.

## Saved builds

Choose **Gear → Builds** to save up to six named builds per hero. The preview shows the outfit, permanent stat changes, active sets, path, stars, skill forms, ability order and fragment face. Equipping a build preserves your current life percentage, Umbra and cooldowns. Points earned since you saved it remain available.

Once you’ve saved a build, the Firmament shows your outfit beside the voyage controls. **Gear from** means your stars, skills or fragment differ from that build. Select **Builds** to compare or edit an outfit. **Equip & return** takes you back to your chosen site, sun and tier. In Practice, this selects **Keep gear** and raises a lower fixed level to your current level so the full build can travel.

**Full build** restores all three sections. **Gear** changes just your outfit. **Stars** equips the path and its chart. **Skills** switches forms, replacements, ability order and fragment together. Pinned [star plans](PATHS.md#plan-a-route) stay with the hero. Check the preview before equipping. **Copy** starts a separate version in the first open slot.

**Equip** applies the selected section to your hero. **Replace** goes the other way. It saves your current choices into that section of the named build. Select **Full build** first to replace everything.

**Stars → Edit stars** opens the saved chart. Change path, try a different keystone, reassign points, refund a branch or undo the last change. **Skills → Edit skills** lets you change forms, ability order and fragment in the saved build. **Compare stats** shows the difference from that saved build. Saving the draft leaves your active hero untouched. If an unrelated section is unavailable, the editor tells you which current choices it used for the preview.

**Edit gear** or tap a saved piece to choose a replacement from your bag, the hold or your current outfit. Search by name, power or affix. The percentages estimate the change against your draft. **Compare stats** checks all your edits against the original build, including its stars and set bonuses. Save to update the build while keeping your current outfit. A missing piece or a duplicate item number can be fixed here without redoing the whole build.

**Use in builds** on a gear card or in **Manage gear** assigns one item to several saved outfits. Check the boxes for the builds you want to change. Raising or tempering a sword improves it everywhere you saved it. The **In builds** filter and item cards show which pieces are protected. You can wear them freely. Remove a piece from every build before scrapping it or using it as a graft donor.

If the bag is full, spare pieces go to the **Ship’s hold** on the Firmament. You can equip a saved build directly from the hold. Stars and skills remain usable even if a saved piece is missing.

The optional build list travels in the existing version 2 save and crew export. Practice keeps builds only while the tab is open. Saving or equipping a build selects **Keep gear** for the next departure.

## What needs art

The four original Gladiator realm sets and the three blades below have their own models, icons and reference sheets. Use the current hand positions and blade length as the attachment reference. [Practice](http://localhost:8000/?dev=pascal) → **Practice** → **I** → **Inspect** shows the in-game outfit from three angles and the blade on its own. The two selectors in Practice change the mannequin only.

| Priority | Sword base | Current shape | Production status |
|---|---|---|---|
| 1 | Bellringer | Bellringer | [Icon](art/ui/item-bellringer.webp) and [model with swinging bells](js/mesh/blade_bellringer.js) |
| 2 | Headsman’s Argument | Headsman’s Argument | [Icon](art/ui/item-headsman.webp) and [model with a moving pendant](js/mesh/blade_headsman.js) |
| 3 | Moonhook | Moonhook | [Icon](art/ui/item-moonhook.webp) and [model with two moving ornaments](js/mesh/blade_moonhook.js) |

The Arena Slab, Crescent Reaver and Thorned Flamberge already have different shapes. Two Arena Slabs can play very differently. Pascal’s trades life for boss damage while Oria’s trades life for attack speed. Both keep the same grip and blade. Rarity affects the metal and edge. Inspect renders the current sword. Gear, the chart and pickup notifications use the matching painted icons.

All 14 realm pieces have distinct inventory icons. The new path sets use [individual illustrations](js/set_art.js), [crests](js/set_crests.js) and [colour schemes](js/regalia.js) on the existing armour rigs. The local archive keeps the four set turnarounds under `concept-art/hero/` and the three sword sheets under `concept-art/items/`. The [art checklist](ART_DIRECTION.md#art-agent-checklist-for-vigil-and-the-butcher) links each new painting to its item.

| Set | Visible pieces | Icon-only pieces | Current full-set finish |
|---|---|---|---|
| The Condemned | Greatsword, helm, chest, boots | None | Pit iron, brass and burnt orange |
| Regalia of the Storm | Gloves, boots, ring on completion | None | Teal and silver |
| Vigil of the Long Night | Helm, chest | Amulet, ring | Violet and pearl |
| The Butcher’s Due | Gloves, boots | Amulet | Oxblood and copper |

The Condemned has a painted helm, chest and boots with moving chains, plus its own sword, Condemned Man’s Answer. Slots outside the set retain the wearer’s existing equipment. The last piece activates the set’s trim, cape and waistcloth colours, even if that piece is jewellery. Removing any piece restores the normal colours. There is no full-body mesh per combination. The pit's chest has no mantle, so his back shows (`bare` in [hero.js](js/hero.js)), and none of the waistcloth, because its suit has rags of its own (`cloth`). The other two base chests hang a longer mantle from under the collar (`hang`). `BUILD` in the same file makes every suit leaner than it was sculpted, all by the same amount, so that any piece still fits any other.

## Featured realm set rewards

Each branch duel guarantees one piece on the crew’s first win, with either sun choice. After that, the duel pays a piece on 40% of ordinary clears or 60% of Relit clears. Other campaign sites offer the same 60% chance only when Relit. The bonus fills a missing slot if possible. Normal drops and deathless trophies are separate.

## Asset and save keys

| Asset | Current coverage | Where to hook it up |
|---|---|---|
| Weapon silhouettes | Six base profiles and one set blade | [Blade geometry](js/sword.js) and [guards and grips](tools/swords.mjs). The blade runs up +Y with the cutting edge across X. `swordLook` in [items.js](js/items.js) selects the model independently of the saved base. [Gear](js/gear.js) fetches the painted models on demand. |
| Wearable armour | Three painted base looks per slot (Pit Gladiator, Duskborn Champion, Eclipse Sovereign) plus painted pieces from all four realm sets | [Hero](js/hero.js) assembles the four slots on the Gladiator skeleton. [Regalia](js/regalia.js) maps set pieces to the current looks and sets the colours. |
| Jewellery | Five ring and five amulet icons | [Icons](js/icons.js) cover every piece. The full Storm set also shows the ring on the Gladiator. |
| Painted icons | 54 paintings covering 36 bases, 14 realm pieces and four mythic overrides | `art/ui/item-<slot>-<index>.webp`. Named blades use the `icon` in [items.js](js/items.js). Other items use their saved base index. A missing sword icon falls back to its shared blade profile. Sets can override each slot independently. Existing mythic overrides are Crown, Grasp, Wing and Heart. |

Keep each slot’s base entries in order. Saves use `slot` and `base` together. Append new entries and map any new shape to an available model before enabling it. A trophy stores the encounter ID and rolled percentage. Keep the [target table](js/trophies.js) stable for released saves.

## Targeting a drop

Open **Gear**, choose an item and select **Find trophies**. Change the slot or base to browse the courts in your campaign. The finder shows each court’s extra omen, innate base stats, bonus range and fixed drawback. **Show on chart** selects the destination and Relight. Confirm the tier before setting sail.

- Clear the entire Relit voyage without dying. One random rare becomes the targeted rare, one level above local gear. It goes to the bag or, if full, the ship’s hold.
- A death forfeits the trophy for that voyage. Rising again keeps normal loot and the displayed chance for a featured piece. Sail again to reset the challenge. Carrying the sun and the timed Descent use their own rewards.
- A trophy has three forgeable affixes. Raising, tempering, swapping an affix or imprinting a mythic leaves its bonus and drawback together. Automatic scrapping skips trophies. **Wear best** leaves them in the bag and respects ones already equipped.
- Each region starts one threat level above the last. Gates, rulers, hunts and secret courts add one more. Each step up in tier adds another level. The first Descent is Threat 4. Threat controls the enemies, incoming damage, armour curve, experience and gear levels. Tier and depth records track the player’s chosen challenge independently.

[The source table](js/trophies.js) covers every encounter. [The tests](tests/trophies.test.js) check the target, stat calculation, craft operations, icon files, appearance rules and save round trips.
