# Cirrus · Zone and boss concepts

Browse [the expanded roster](BOSSES.md) for 12 playable realm routes and 66 prototype encounters. The table below covers the six existing rulers with artwork.

## Next icons

Start with the four [Shelf paintings](concept-art/bosses/roster/01_halcyon_shelf/). The new in-game rigs have textures. What players still see on the chart is a shared seal. The [Orchards paintings](concept-art/bosses/roster/02_painted_orchards/) are next.

Export separate transparent WebPs to `art/ui/`. Use [Aurelienne](art/ui/boss-aurelienne.webp) for the portrait framing and the [Arena Slab](art/ui/item-sword-0.webp) for the item framing. Keep larger source images alongside the other concepts.

| Priority | Subject | Pixels | Filenames |
|---|---|---|---|
| 1 | Pascal, Nine Doves, Dame Parasol, Other Guest | 194 × 194 | `boss-pascal.webp`, `boss-doves.webp`, `boss-parasol.webp`, `boss-guest.webp` |
| 2 | Orchard Widow, Pippin | 194 × 194 | `boss-widow.webp`, `boss-pippin.webp` |
| 3 | The Condemned | 160 × 160 | `item-sword-condemned.webp`, `item-helm-condemned.webp`, `item-chest-condemned.webp`, `item-boots-condemned.webp` |
| 4 | Bellringer, Headsman’s Argument, Moonhook | 160 × 160 | `item-sword-3.webp`, `item-sword-4.webp`, `item-sword-5.webp` |

Run `node tools/preload.mjs` in the gameplay checkout after copying files in, then reload the game. The generated [index](js/icon_index.js) registers each file independently. The chart hides unmet bosses until discovery. Sets use `item-<slot>-<set id>.webp` when present and fall back to their base. New blade icons can arrive before new meshes. The Gear preview continues to render the equipped weapon.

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
