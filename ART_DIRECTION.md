# Cirrus · Zone and boss concepts

Paths under `concept-art/` refer to the private source archive. The [realm selection guide](docs/realms/REALMS.md) and modelling briefs stay in the game repository.

The campaign covers the Halcyon Shelf and the Painted Orchards. [Practice](README.md#practice-and-artwork) opens all 12 routes and [66 prototype encounters](BOSSES.md).

## Firmament stage icons

All 14 non-boss stages have paintings in [the Firmament](js/firmament.js). The chart and destination panel share the same artwork for each stage.

Export **194 × 194 transparent WebP** to `art/ui/`, matching the size of [Pascal’s portrait](art/ui/boss-pascal.webp). Aim for one recognisable silhouette at 48 px, even in greyscale. Leave the lower right clear for the status marker. The game draws names, locks and completion marks. No lettering or border needed.

| Halcyon Shelf | Filename | Painted Orchards | Filename |
|---|---|---|---|
| Halcyon Steps · blue urn on a step | `stage-shelf-arrival.webp` | First Harvest · pear on a cut bough | `stage-orchards-arrival.webp` |
| Fountain Court · twin jets in a basin | `stage-shelf-west.webp` | The Trellis · thorned lattice | `stage-orchards-west.webp` |
| The Last Fountain · altar under a single jet | `stage-shelf-watch.webp` | The Grafting Stone · sprout breaking through stone | `stage-orchards-watch.webp` |
| Honour Guard · winged crown | `stage-shelf-east.webp` | Ripe Avenue · laden harvest cart | `stage-orchards-east.webp` |
| The Spillway · water pouring over a lip | `stage-shelf-tide.webp` | Windfall · falling pear and leaves | `stage-orchards-tide.webp` |
| The Stair of Guests · ascending white stairs | `stage-shelf-gate.webp` | The Long Table · antlered banquet table | `stage-orchards-gate.webp` |
| Still Water · a blade and its reflection | `stage-shelf-clue.webp` | A Place for Three · three offering plates | `stage-orchards-clue.webp` |

[Floating islands](js/icons.js) remain available as a fallback for stages without artwork.

## Art agent checklist for Vigil and the Butcher

All nine exports are in the game. The source paintings (`concept-art/items/icons/`) and in-game items use matching names. In [Practice](http://localhost:8000/?dev=pascal), open **Gear → Inspect**, choose the outfit and rotate the mannequin to review the in-game model.

**Inventory icons** · 160 × 160 transparent WebP

- [x] [Vigil’s Lowered Visor](art/ui/item-vigil-helm.webp)
- [x] [Vigil’s Dark Weave](art/ui/item-vigil-chest.webp)
- [x] [Vigil’s Broken Halo](art/ui/item-vigil-amulet.webp)
- [x] [Vigil’s Onyx](art/ui/item-vigil-ring.webp)
- [x] [Butcher’s Clean Gloves](art/ui/item-butcher-gloves.webp)
- [x] [Butcher’s Favourite Tooth](art/ui/item-butcher-amulet.webp)
- [x] [Butcher’s Wet Boots](art/ui/item-butcher-boots.webp)

**Set turnarounds** · 2720 × 1530 JPEG

- [x] Vigil of the Long Night, violet and pearl. The helm and chest change. `concept-art/hero/turnaround_set_vigil.jpg`
- [x] The Butcher’s Due, oxblood and copper. The gloves and boots change. `concept-art/hero/turnaround_set_butcher.jpg`

The amulets and Vigil ring appear in inventory. The Gladiator wears Vigil’s helm and chest, and the Butcher’s gloves and boots.

## The eighteen path outfits

Open **Gear → Path sets → Try on** to see a complete set. In **Sandbox → Sheet → Try on**, compare the draft with the hero in the court or either saved build. Try the four-piece version and a 4 + 3 mix. Inspect the weapon separately, then turn the figure around to check the embroidery on the moving cloth.

Each [path set](PATH_SETS.md) has a [crest](js/set_crests.js) and four [inventory illustrations](js/set_art.js). A full set dresses the existing class rig with its own colours, crest and sculpted details. A mix can change the weapon and individual plates. The complete path set determines the overall look, including when a three-piece realm set is also complete.

| Rig | Details to check |
| --- | --- |
| [Gladiator](js/arena_regalia.js) | Headpieces and gorgets follow the head and torso joints. Keep the visor clear. Check the Sunkeep crown and the paired crescents against the raised sword. |
| [Huntsman](js/huntsman_regalia.js) | Check the hood, mask and shoulders at full draw and when looking down on the archer. Leave room for the arrow and string. |
| [Penitent](js/penitent_regalia.js) | Check the headpiece from above. Keep the orbiting masks distinct and leave space for the swinging bell. |

The [palette and armour map](js/regalia.js) tie these details to the existing wearable pieces. The new fittings share the skinned body draw. Run the three regalia tests after changing the geometry and inspect the outfits from the game camera as well as in the Armoury.

## Models for the first two realms

All ten campaign bosses and all eight regional enemies have individual models. The [scenery](js/realmprops.js) includes the railings, fountains with flowing water, landings, gates, trees, trellises, harvest baskets and banquet tables.

The [mission pieces](js/site_pieces.js) and [banquet props](js/orchard_props.js) are in play. These include the breakable urn and cloche, reflection pools, offering dish and toothed floor. The Doves have perches, Parasol has screens and a turning orrery, and the banquet Guest has a translucent wineglass. The game cuts debris from the painted models.

All four [realm sets](LOOT.md) have their own wearable pieces. The [Other Guest’s basin](js/fight_guest.js), [Mason’s wall](js/partitions.js) and [circular bite](js/orchard_props.js) shared by the Maw and the banquet Guest have painted models.

The four [court decorations](js/court_props.js) are in play. The standards fly over Pascal’s court, Aurelienne’s steps and the Shelf. Aurelienne’s two fires sit above the coals in the new braziers. Six seed pods surround Pippin. His catchable seed belongs to the boss rig.

Florimond’s antlers stand to one side of the far rim. Follow the gold studs on the [inlaid floor](js/court_floor.js) to find them when the camera crops the rim. The [court plan](js/arena_plans.js) mirrors their position to keep the approach clear. The small bells, lanterns and candle flames on the antlers are still fixed in place.

Each [realm mesh](js/realmprops.js) uses its own texture sheet. Update `js/mesh/props_shelf.js` and `art/prop/shelf.webp` together. Likewise, update `js/mesh/props_orchards.js` and `art/prop/orchards.webp` together. Adding a piece can move the colours for every earlier model on its sheet.

The [saint, guardian angel, haetae, hart, elder tree and altar](js/stands.js) follow their turnarounds in concept-art/props, and so does [The Unlit](js/galleon.js), after the airship turnaround (`concept-art/props/turnaround_the_unlit_airship.jpg`). Each statue has its own mesh, colour sheet and normal map; remake all three together with its script, such as `tools/stand_saint.py`. In the colour sheet, alpha marks the metal.

The [fallen weeping head](js/weeper.js) lies in the Hall of Thank-Yous in every realm that has one. It is a single mesh with its own colour sheet and normal map, sculpted from the turnaround (`concept-art/props/turnaround_fallen_weeping_head.jpg`) and posed after the concept (`concept-art/props/concept_fallen_weeping_head.jpg`). The pose is part of the bake: change `LAY` in `tools/weeper.py` and run `tools/skin_weeper.py` again. In the colour sheet, alpha marks the metal and the gold tears.

## Boss and equipment icons

The 18 paintings below and [seven new set icons](#art-agent-checklist-for-vigil-and-the-butcher) are in use. They include the eight new portraits for the Shelf (`concept-art/bosses/roster/01_halcyon_shelf/`) and Orchards (`concept-art/bosses/roster/02_painted_orchards/`), three blades and four sets. The full-size seals (`concept-art/ui/boss-medallions/`) and item paintings (`concept-art/items/icons/`) live with the concepts. Together with the six original rulers, the game has 14 individual boss portraits.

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

Keep the full-size reference sheets in the local archive. Armour and set sheets go in `concept-art/hero/`, and sword sheets go in `concept-art/items/`. The skin tools read these originals when rebuilding textures. Practice uses the finished models and textures.

A trophy, rarity roll or stat change reuses its base art. For turnarounds and which pieces appear on the Gladiator, see [Loot](LOOT.md).

## Original rulers

The six original rulers now have home realms on the [Firmament](README.md#try-the-campaign). The prototype uses the shared Sky Citadel Sanctum (`concept-art/zones/zone_04_sky_citadel_sanctum.png`). [Practice links](README.md#practice-and-artwork) let you preview fights without changing campaign progress.

| Realm | Boss reference | Environment |
|---|---|---|
| Halcyon Shelf | Aurelienne, the Kindly Light (`concept-art/mobs/turnarounds/turnaround_06_aurelienne_boss.jpg`) | Halcyon Terraces (`concept-art/zones/zone_01_halcyon_terraces.png`) |
| Painted Orchards | Florimond, the Well Fed (`concept-art/bosses/turnaround_florimond_bare_hands.png`) | Follows Blossom Trellis (`concept-art/realms/02_painted_orchards/option_a_blossom_trellis.jpg`): white daylight and white porcelain, from `js/porcelain.js` and the `porcelain` palette |
| Thousand Lamps | Ignace, the Lamplighter (`concept-art/bosses/turnaround_ignace_open.png`) | Cloister of Candles (`concept-art/zones/zone_02_cloister_of_candles.png`) |
| Choir Stair | Evensong, the Voice of All (`concept-art/bosses/turnaround_evensong_shattered_unison.png`) | Rose Window Reliquary (`concept-art/zones/zone_03_rose_window_reliquary.png`) |
| Ivory Throne | Sorrel, the First to Kneel (`concept-art/bosses/turnaround_sorrel_cracked_champion.png`) | Uses existing skies. Open for concepts |
| The Unsetting | Haemuri, the Almost Dragon (`concept-art/bosses/turnaround_haemuri_stolen_sun_wyrm.png`) | Reuses existing environments. A dedicated look is open for exploration |

Browse the zone paintings (`concept-art/zones/`), boss alternatives (`concept-art/bosses/`) and original visual concept (`concept-art/03_dark_baroque_celestial.png`).
