# Cirrus · Zone and boss concepts

Browse [the expanded roster](BOSSES.md) for 12 playable realm routes and 66 prototype encounters. The table below covers the six existing rulers with artwork.

## Boss and equipment icons

All 18 paintings below are in use. They include the eight new portraits for the [Shelf](concept-art/bosses/roster/01_halcyon_shelf/) and [Orchards](concept-art/bosses/roster/02_painted_orchards/), three blades and two sets. The [full-size seals](concept-art/ui/boss-medallions/) and [item paintings](concept-art/items/icons/) live with the concepts. Together with the six original rulers, the game has 14 individual boss portraits.

Export separate transparent WebPs to `art/ui/`. Use [Aurelienne](art/ui/boss-aurelienne.webp) for the portrait framing and the [Arena Slab](art/ui/item-sword-0.webp) for the item framing. Keep larger source images alongside the other concepts.

| Batch | Subject | Pixels | Filenames |
|---|---|---|---|
| 1 | Pascal, Nine Doves, Dame Parasol, Other Guest | 194 × 194 | `boss-pascal.webp`, `boss-doves.webp`, `boss-parasol.webp`, `boss-guest.webp` |
| 2 | Orchard Widow, Pippin | 194 × 194 | `boss-widow.webp`, `boss-pippin.webp` |
| 3 | The Condemned | 160 × 160 | `item-condemned-sword.webp`, `item-condemned-helm.webp`, `item-condemned-chest.webp`, `item-condemned-boots.webp` |
| 4 | Bellringer, Headsman’s Argument, Moonhook | 160 × 160 | `item-bellringer.webp`, `item-headsman.webp`, `item-moonhook.webp` |
| 5 | The Gleaner, the Guest Beneath the Table | 194 × 194 | `boss-gleaner.webp`, `boss-table.webp` |
| 6 | Regalia of the Storm | 160 × 160 | `item-storm-gloves.webp`, `item-storm-boots.webp`, `item-storm-ring.webp` |

The Guest Beneath the Table keeps the combat ID `banquet`. [The icon lookup](js/icons.js) accepts its painting as `table`. The Other Guest on the Shelf keeps `guest`.

Run `node tools/preload.mjs` in the gameplay checkout after copying files in, then reload the game. The generated [index](js/icon_index.js) registers each file independently. The chart hides unmet bosses until discovery. Sets use `item-<set id>-<slot>.webp` when present and fall back to their base. New blade icons can arrive before new meshes. Inspect continues to render the equipped weapon. The Gear grid uses the new paintings.

For equipment references, save a JPEG as `concept-art/hero/turnaround_set_<set id>.jpg` or `concept-art/items/turnaround_sword_<icon>.jpg`. Run the same command to register the full-size sheet in **Practice → Gear → Inspect**. It loads when the player opens the link.

A trophy, rarity roll or stat change reuses its base art. For turnarounds and which pieces appear on the Gladiator, see [Loot](LOOT.md).

## Original rulers

The six original rulers now have home realms on the [Firmament](README.md#try-the-campaign). The prototype uses the shared [Sky Citadel Sanctum](concept-art/zones/zone_04_sky_citadel_sanctum.png). [Practice links](README.md#practice-and-artwork) let you preview fights without changing campaign progress.

| Realm | Boss reference | Environment |
|---|---|---|
| Halcyon Shelf | [Aurelienne, the Kindly Light](concept-art/mobs/turnarounds/turnaround_06_aurelienne_boss.jpg) | [Halcyon Terraces](concept-art/zones/zone_01_halcyon_terraces.png) |
| Painted Orchards | [Florimond, the Well Fed](concept-art/bosses/turnaround_florimond_bare_hands.png) | Uses existing skies. Open for concepts |
| Thousand Lamps | [Ignace, the Lamplighter](concept-art/bosses/turnaround_ignace_open.png) | [Cloister of Candles](concept-art/zones/zone_02_cloister_of_candles.png) |
| Choir Stair | [Evensong, the Voice of All](concept-art/bosses/turnaround_evensong_shattered_unison.png) | [Rose Window Reliquary](concept-art/zones/zone_03_rose_window_reliquary.png) |
| Ivory Throne | [Sorrel, the First to Kneel](concept-art/bosses/turnaround_sorrel_cracked_champion.png) | Uses existing skies. Open for concepts |
| The Unsetting | [Haemuri, the Almost Dragon](concept-art/bosses/turnaround_haemuri_stolen_sun_wyrm.png) | Reuses existing environments. A dedicated look is open for exploration |

Browse the [zone paintings](concept-art/zones/), [boss alternatives](concept-art/bosses/) and [original visual concept](concept-art/03_dark_baroque_celestial.png).
