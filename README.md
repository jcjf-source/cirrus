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
| `js/data.js` | Everything to tune: skills, modifiers, talents, items, enemies, island palettes, difficulty scaling |
| `js/game.js` | Combat, enemy behaviour, the boss, loot, travel, saving |
| `js/world.js` | Island generation, props, the airship, where you can walk |
| `js/models.js` | The gladiator, swords, animation poses, enemy models |
| `js/fx.js` | Particles, sparks, shattering, attack warnings, slashes |
| `js/post.js` | Bloom, colour grade, shockwaves |
| `js/ui.js` | HUD, menus, input |
| `js/audio.js` | Synthesised sound, and music that follows the fight |
| `js/gfx.js` | Shared rendering helpers |

The game lowers its resolution, then its effects, when a device struggles. Menu, Picture sets this by hand.

Progress is saved in the browser's local storage.
