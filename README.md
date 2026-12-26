# Cirrus

A dark baroque action RPG prototype among floating islands. You are a gladiator of the dark with a giant two-handed sword, fighting the creatures of light.

## Run it

There is no build step, but the browser needs a web server rather than a file opened directly:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. An internet connection is needed, because three.js (0.170.0) loads from jsDelivr and the fonts from Google Fonts.

## Controls

| | Mouse and keyboard | Touch |
| --- | --- | --- |
| Move | WASD | Drag on the open screen |
| Attack | Hold left mouse | Hold the big sword |
| Skills | Q E R F C X (right mouse also whirls) | Skill buttons |
| Heavy finisher | Keep holding through the third blow, let go on the gleam | The same |
| Dodge | Space | Dodge button |
| Heal | V | Flask button |
| Gear, talents, skills | I, T, K | Top buttons |

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | Everything to tune: skills, modifiers, enemies, island palettes. Also hands on the three files below |
| `js/items.js` | Bases, affixes, mythics, sets, forge prices and how gear adds up |
| `js/stars.js` | The star chart |
| `js/realms.js` | The four realms (a fifth, the Painted Orchards, is parked), their omens and targets, and how hard each tier is |
| `js/game.js` | The frame, islands, camera, travel, saving |
| `js/combat.js` | Damage, the player, every skill |
| `js/ai.js`, `js/bossfight.js` | How enemies and the boss fight |
| `js/encounter.js` | Who waits on each island, the waves that follow, the altar and the procession |
| `js/swarm.js` | Draws every wisp from one instanced model |
| `js/tide.js`, `js/horde.js` | The horde: hundreds of hounds, pilgrims and fledglings, how they move and fall, and the Tide; how they are drawn |
| `js/loot.js` | Drops, equipping, the forge |
| `js/world.js` | Island generation, where you can walk, lawns, drifting petals |
| `js/land.js` | Turf, paving, cliffs, vines, grass and flowers, and their paint |
| `js/sky.js` | The sky, sun and moon, the sea of cloud, the storm under the Halcyon Terraces |
| `js/powers.js` | What mythics, sets, keystones, third modifiers and omens do in play |
| `js/campaign.js` | Realm targets, where the airship can go, charting stars |
| `js/hero.js`, `js/herorig.js`, `js/sword.js` | The gladiator, his bones, animation poses, the swords. He is never seen: every helm is shut and no look shows skin. His armour follows `concept-art/hero/gladiator_01_turnaround_sleek.jpg` and is made by `tools/knight.mjs` and `tools/hero.mjs`. Each worn piece has three looks (plain pit iron, the engraved Duskborn champion, the eclipse sovereign); `heroLook` in `js/items.js` picks one from the item |
| `js/cloth.js` | Cloth that is really cloth: the gladiator's torn mantle and waistcloth, which stream out behind him in a blow (after `concept-art/hero/gladiator_03_isometric_combat_poses.png`), and the duellist's cape |
| `js/moves.js` | How he runs and turns right round at a run: two motion-capture clips fitted to his proportions, as numbers. Written by `tools/moves.py`, which needs Blender and the two clips from mixamo.com (Great Sword Run, Great Sword 180 Turn). The clips are not kept here, as their licence does not allow handing them on |
| `js/filigree.js` | The scrollwork, grooves and glowing cracks engraved in armour, his and theirs, and the mended cracks in the Dawnhart, drawn into two textures |
| `js/scenery.js` | Plazas, gates, bridges, and what makes each kind of island itself |
| `js/halcyon.js` | The first realm, the Halcyon Terraces: marble floors, balustrades, gates, fires, fountains, side gardens |
| `js/cloister.js` | The Thousand Lamps, after the Cloister of Candles painting: arcades, an apse with its altar, candles everywhere |
| `js/reliquary.js` | The Choir Stair, after the Rose Window Reliquary painting: stained glass and the light it throws, shrines, lilac trees |
| `js/gothic.js` | What those two share: candles, wax, candelabra, hanging lamps, censers, pointed arches, pinnacles, altars |
| `js/lift.js` | Islands at different heights with stairs between them: the game is played flat, and only what is drawn is raised |
| `js/citadel.js` | The arena every realm ends in: its floor, tiers, arcades, statues (`tools/citadel.mjs`), chains and rain |
| `js/cherry.js` | Its cherry trees: painted sprigs of blossom hung on sculpted boughs; the leaves of its hedges, cypresses and beds |
| `js/props.js`, `js/galleon.js` | The kit all of it is built from (painted atlas, roofs, columns, trees, lanterns), and the ship |
| `js/foes.js`, `js/bossmodel.js` | The creatures of light, how they shatter, and their leader |
| `js/painted.js` | The skin of a boss whose painting is laid over the sculpt: one sheet, and porcelain where nobody painted |
| `js/host.js`, `js/hostrig.js`, `js/limbs.js` | Those with hands (Choirling, Gilded Votary, Candlemother, Weeping Sentinel, Halo Weaver, Solarius Champion, Stained Seraph, Bellbearer): one skeleton and one way of moving; springs, feet that stay where they are put, and arms that reach are shared with the gladiator |
| `js/wisp.js`, `js/swarm.js`, `js/hart.js` | The Lumen Wisp and how a crowd of them is drawn; the Dawnhart |
| `js/bolts.js` | What the foes throw |
| `js/thrift.js` | Gives large scenery plainer figures to cast its shadows |
| `js/fx.js`, `js/fxkit.js` | Particles, stone, shattering, attack warnings; the shared effect shaders and their batches |
| `js/fxskills.js` | How each skill, blow and reward looks |
| `js/post.js` | Bloom, contact shade, tone curve and colour grade (`GRADE`; a palette in `js/data.js` can override it), shockwaves |
| `js/ui.js` | HUD, menus, input |
| `js/audio.js` | Every sound effect, by name, and its level in the mix |
| `js/tracks.js`, `music/` | The two recordings, and which is heard when: The Uncrowned Crown on the title and the quiet islands, Ostination of Steel in fights |
| `js/score.js` | The written score, which plays until the recordings have loaded, and for the Choir: tunes, chords, drum patterns |
| `js/bossmusic.js`, `js/players.js` | A theme for each of the other bosses; how a line or a chord is played |
| `js/bake.js`, `js/synth.js` | Rendering the instruments and impacts in a worker; mixing, echo and limiter |
| `js/firelight.js` | The lamps that follow the camera from fire to fire, and the pools of light they lay on the floor |
| `js/eclipse.js` | The ring of ink smoke under the gladiator; its gold tip points to the next goal |
| `js/veil.js` | The curtain of cloud while an island is made |
| `js/icons.js` | Which picture from `art/ui/` stands for an item, skill, menu, omen, buff or ruler. Only the islands on the voyage screen and the loudspeaker are drawn, as SVG |
| `art/ui/` | Skill and item icons, menu glyphs, omen seals, buffs, rarity frames, the boss bar, the sun round the level, the painting behind the main menu, and the menu kit (panel frame, buttons, dividers, plaque, seals, medallions), cut from `concept-art/` by `tools/uikit.py` (needs Python with Pillow) |
| `js/gfx.js` | Shared rendering helpers and the one physically based material: stone grain, gold and iron, soft shadows, the sky metal mirrors |
| `js/mesh/`, `js/mesh.js` | Sculpted models, packed, and the code that unpacks them |
| `art/boss/` | Aurelienne's skin, cut from `concept-art/mobs/mob_06_aurelienne_boss.png` and its turnaround by `tools/saint.py` (needs Python with Pillow and NumPy). Run it before `tools/boss.mjs`, which lays the painting on her |
| `art/boss/evensong.webp` | Evensong's skin, cut from `concept-art/bosses/evensong_option_b_shattered_unison.jpg` by `tools/evensong.py`. Run it before `tools/boss_choir.mjs`, which sculpts all of Evensong; name some of its parts (`calm laugh weep arm leg gown necks small`) to remake only those. `tools/painted.py` and `tools/wings.mjs` are what both bosses share |
| `art/boss/ignace.webp` | Ignace's skin, cut from both of his paintings, `concept-art/bosses/ignace_option_a_tending.jpg` and `ignace_option_b_open.jpg`, by `tools/ignace.py`. Run it before `tools/boss_lamp.mjs`, which sculpts him twice: as he starts, and as he is once he opens |
| `art/boss/sorrel.webp` | Sorrel's skin, cut from `concept-art/bosses/turnaround_sorrel_cracked_champion.png` by `tools/sorrel.py`. Run it before `tools/boss_duel.mjs`, which sculpts him standing as he is painted, so that the front, the side and the back of the painting can be laid on him at once (`js/duelrig.js` knows where each lies) |
| `art/boss/florimond.webp` | Florimond's skin, cut from `concept-art/bosses/turnaround_florimond_bare_hands.png` by `tools/florimond.py`, with the gold on his forehead from `florimond_option_a_in_blossom.jpg`. `tools/boss_stag.mjs` sculpts him standing as he is painted and says where on the sheet each part lies, and `js/boss_stag.js` lays it on him |
| `tools/` | The sculpting scripts that make `js/mesh/`. Only needed to change a model: `cd tools && npm install`, then `node <model>.mjs`. `raw.mjs`, `sculpt.mjs`, `armour.mjs` and `many.mjs` are shared by the others. `hero.mjs` and `host.mjs` hold many pieces: name some after the command to remake only those |

After adding or removing a file in `js/`, run `node tools/preload.mjs`: it lists every module in `index.html`, so they load side by side.

The game lowers its resolution, then its effects, then the size of the crowd, when a device struggles, and climbs back when it recovers. Menu, Picture sets this by hand. Where it settled is kept in `cirrus.pace` in local storage, and the next visit starts there.

A boss is fetched only when its island is next, by `loadBoss` in `js/bosses.js`; after that, everything about it is synchronous. `window.cirrus` appears once all of them are in.

Progress is saved in the browser's local storage.
