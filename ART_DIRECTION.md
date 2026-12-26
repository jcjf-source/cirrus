# Cirrus · Zone and boss concepts

The campaign covers the Halcyon Shelf and the Painted Orchards. [Practice](README.md#practice-and-artwork) opens all 12 routes and [66 prototype encounters](BOSSES.md).

## Remaining models for the first two realms

All ten campaign bosses and all eight regional enemies have individual models. The [scenery](js/realmprops.js) includes the railings, fountains with flowing water, landings, gates, trees, trellises, harvest baskets and banquet tables.

The [mission pieces](js/site_pieces.js) and [banquet props](js/orchard_props.js) are in play. These include the breakable urn and cloche, reflection pools, offering dish and toothed floor. The Doves have perches, Parasol has screens and a turning orrery, and the banquet Guest has a translucent wineglass. The game cuts debris from the painted models.

**Optional modelling work, in priority order**

| Priority | Models | Where players see them |
|---|---|---|
| 1 | Vigil of the Long Night — Lowered Visor (helm) and Dark Weave (chest) | The Other Guest and the Gleaner feature this set. |
| 2 | The Butcher’s Due — Clean Gloves and Wet Boots | Dame Parasol and the eastern Orchard route feature this set. |
| 3 | The Other Guest’s open quicksilver basin | [Central pool](js/fight_guest.js) with 2.8 m collision radius, water at 0.93 m and the hand resting on the rim at 1.10 m. Leave the middle open for his entrance and vault. |
| 4 | Fountain Mason’s breakable panel | [Mason’s wall](js/partitions.js), one reusable section 3 m wide, 0.95 m deep and 1.55 m tall. |
| 5 | Circular bite with separate teeth and petals | [Ground attack](js/orchard_props.js) shared by the Maw and the banquet Guest. Keep the [2.45 m radius](js/orchard.js) visible. The teeth rise and the petals draw inward. |
| 6 | A shared banner for Pascal and Aurelienne, plus Aurelienne’s brazier | Shelf court sockets `standard` and `flame` |
| 7 | Pippin’s decorative seed pods and Florimond’s antler trophy | Orchard court sockets `seed` and `antlers` |

Both [sets](LOOT.md) currently reuse Eclipse Sovereign pieces on the [Gladiator rig](js/regalia.js). Keep each visible piece wearable independently. The amulets and Vigil ring only need icons. The optional court pieces can reuse the [current placements](js/arena_plans.js) and [procedural shapes](js/court_props.js) for scale. Pippin’s catchable seed is already part of his rig. The Other Guest’s basin needs a raised rim and space for the boss. The three flat reflection pools belong to a separate puzzle.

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
