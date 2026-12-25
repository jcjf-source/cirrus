# Cirrus

A sky-fantasy action RPG prototype. You are a gladiator of the dark with a giant two-handed sword, fighting the creatures of light across floating islands.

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
| Dodge | Space | Dodge button |
| Heal | V | Flask button |
| Gear, talents, skills | I, T, K | Top buttons |

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | Everything to tune: skills, modifiers, enemies, island palettes. Also hands on the three files below |
| `js/items.js` | Bases, affixes, mythics, sets, forge prices and how gear adds up |
| `js/stars.js` | The star chart |
| `js/realms.js` | The five realms, their omens and targets, and how hard each tier is |
| `js/game.js` | The frame, islands, camera, travel, saving |
| `js/combat.js` | Damage, the player, every skill |
| `js/ai.js`, `js/bossfight.js` | How enemies and the boss fight |
| `js/loot.js` | Drops, equipping, the forge |
| `js/powers.js` | What mythics, sets, keystones, third modifiers and omens do in play |
| `js/campaign.js` | Realm targets, where the airship can go, charting stars |
| `js/world.js` | Island generation, sky, sea of cloud, where you can walk |
| `js/scenery.js` | Plazas, gates, trees, bridges, the airship |
| `js/hero.js`, `js/sword.js` | The gladiator, animation poses, the cape, the swords |
| `js/foes.js`, `js/bossmodel.js` | The creatures of light and their leader |
| `js/fx.js` | Particles, sparks, shattering, attack warnings, slashes |
| `js/post.js` | Bloom, colour grade, shockwaves |
| `js/ui.js` | HUD, menus, input |
| `js/audio.js` | Synthesised sound, and music that follows the fight |
| `js/gfx.js` | Shared rendering helpers |
| `js/mesh/`, `js/mesh.js` | Sculpted models, packed, and the code that unpacks them |
| `tools/` | The sculpting scripts that make `js/mesh/`. Only needed to change a model: `cd tools && npm install`, then `node <model>.mjs` |

The game lowers its resolution, then its effects, when a device struggles. Menu, Picture sets this by hand.

Progress is saved in the browser's local storage.
