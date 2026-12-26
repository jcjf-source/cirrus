# Gladiator equipment

One base can support an ordinary drop, a rare, a mythic, a set piece and several boss trophies. The campaign has **36 bases, four sets and ten trophy sources**. [Practice](README.md#practice-and-artwork) includes all 66 sources. The base supplies its name, silhouette and innate stats. The roll, forge and powers change how the item plays.

## What needs art

The three blades below, The Condemned and Regalia of the Storm have painted models, icons and reference sheets. Use the current hand positions and blade length as the attachment reference. [Practice](http://localhost:8000/?dev=pascal) → **Practice** → **I** → **Inspect** shows the in-game outfit from three angles and the blade on its own. The two selectors in Practice change the mannequin only. **Outfit turnaround** and **Blade turnaround** open the corresponding reference sheet when one exists.

| Priority | Sword base | Current shape | Production status |
|---|---|---|---|
| 1 | Bellringer | Bellringer | [Turnaround](concept-art/items/turnaround_sword_bellringer.jpg) and [icon](art/ui/item-bellringer.webp) ready. [Model](js/mesh/blade_bellringer.js) includes swinging bells |
| 2 | Headsman’s Argument | Headsman’s Argument | [Turnaround](concept-art/items/turnaround_sword_headsman.jpg) and [icon](art/ui/item-headsman.webp). [Model](js/mesh/blade_headsman.js) with a moving pendant |
| 3 | Moonhook | Moonhook | [Turnaround](concept-art/items/turnaround_sword_moonhook.jpg) and [icon](art/ui/item-moonhook.webp). [Model](js/mesh/blade_moonhook.js) with two moving ornaments |

The Arena Slab, Crescent Reaver and Thorned Flamberge already have different shapes. Two Arena Slabs can play very differently. Pascal’s trades life for boss damage while Oria’s trades life for attack speed. Both keep the same grip and blade. Rarity affects the metal and edge. Inspect renders the current sword. Gear, the chart and pickup notifications use the matching painted icons.

**For each set that gets bespoke art**, one complete turnaround is enough to describe how the pieces fit together. Only the visible slots below need new meshes. Include an icon for each piece that gets its own design. The Condemned has its own [four paintings](ART_DIRECTION.md#boss-and-equipment-icons) and a [full turnaround](concept-art/hero/turnaround_set_condemned.jpg). Regalia of the Storm has a [full turnaround](concept-art/hero/turnaround_set_storm.jpg) and [gloves](art/ui/item-storm-gloves.webp), [boots](art/ui/item-storm-boots.webp) and a [ring](art/ui/item-storm-ring.webp) painted for the set. The remaining seven pieces across Vigil and the Butcher’s Due share their base icons.

| Set | Visible pieces | Icon-only pieces | Current full-set finish |
|---|---|---|---|
| The Condemned | Greatsword, helm, chest, boots | None | Pit iron, brass and burnt orange |
| Regalia of the Storm | Gloves, boots, ring on completion | None | Teal and silver |
| Vigil of the Long Night | Helm, chest | Amulet, ring | Eclipse plate, violet and pearl |
| The Butcher’s Due | Gloves, boots | Amulet | Eclipse plate, oxblood and copper |

The Condemned has a painted helm, chest and boots with moving chains, plus its own sword, Condemned Man’s Answer. Slots outside the set retain the wearer’s existing equipment. The last piece activates the set’s trim, cape and waistcloth colours, even if that piece is jewellery. Removing any piece restores the normal colours. There is no full-body mesh per combination.

## Asset and save keys

| Asset | Current coverage | Where to hook it up |
|---|---|---|
| Weapon silhouettes | Six base profiles and one set blade | [Blade geometry](js/sword.js) and [guards and grips](tools/swords.mjs). The blade runs up +Y with the cutting edge across X. `swordLook` in [items.js](js/items.js) selects the model independently of the saved base. [Gear](js/gear.js) fetches the painted models on demand. |
| Wearable armour | Three base looks per slot plus painted Condemned and Storm pieces | [Hero](js/hero.js) assembles the four slots on the Gladiator skeleton. [Regalia](js/regalia.js) maps set pieces to the current looks and sets the colours. |
| Jewellery | Five ring and five amulet icons | [Icons](js/icons.js) cover every piece. The full Storm set also shows the ring on the Gladiator. |
| Painted icons | 47 paintings covering 36 bases, four Condemned pieces, three Storm pieces and four mythic overrides | `art/ui/item-<slot>-<index>.webp`. Named blades use the `icon` in [items.js](js/items.js). Other items use their saved base index. A missing sword icon falls back to its shared blade profile. Sets can override each slot independently. Existing mythic overrides are Crown, Grasp, Wing and Heart. |

The original [character references](concept-art/hero/) and [item sheets](concept-art/items/) live alongside the game. Keep each slot’s base entries in order. Saves use `slot` and `base` together. Append new entries and map any new shape to an available model before enabling it. A trophy stores the encounter ID and rolled percentage. Keep the [target table](js/trophies.js) stable for released saves.

## Targeting a drop

Open **Gear**, choose an item and select **Find trophies**. Change the slot or base to browse the courts in your campaign. The finder shows each court’s extra omen, innate base stats, bonus range and fixed drawback. **Show on chart** selects the destination and Relight. Confirm the tier before setting sail.

- Clear the entire Relit voyage without dying. One random rare becomes the targeted rare, one level above local gear. It goes to the bag or, if full, the ship’s hold.
- A death forfeits the trophy for that voyage. Rising again still allows a set piece and normal loot. Sail again to reset the challenge. Carrying the sun and the timed Descent use their own rewards.
- A trophy has three forgeable affixes. Raising, tempering, swapping an affix or imprinting a mythic leaves its bonus and drawback together. Automatic scrapping skips trophies. **Wear best** leaves them in the bag and respects ones already equipped.
- Each region starts one threat level above the last. Gates, rulers, hunts and secret courts add one more. Each step up in tier adds another level. The first Descent is Threat 4. Threat controls the enemies, incoming damage, armour curve, experience and gear levels. Tier and depth records track the player’s chosen challenge independently.

[The source table](js/trophies.js) covers every encounter. [The tests](tests/trophies.test.js) check the target, stat calculation, craft operations, icon files, appearance rules and save round trips.
