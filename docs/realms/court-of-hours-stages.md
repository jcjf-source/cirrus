# The painted stages of the Court of Hours

Twelve stages in Explore, each built from its own painting (`concept-art/realms/06_court_of_hours/stages/`). The missions and the duels still use
the older court; these are only for walking.

| file | what it holds |
| --- | --- |
| `js/painted_stages.js` | the list of stages: slugs, titles, seeds |
| `js/court/stages/<slug>.js` | one stage: `plan(o)` (floors, bridges, camera) and `build(c)` (everything that stands there) |
| `js/court/light.js` | the sun, sky and haze of each stage, over what they share (`FAIR`) |
| `js/court/yard.js` | the builder `c`: floors, stairs, balustrades, cliffs, viaducts, clouds, chains, placing by pixel |
| `js/court/parts.js` | shared models, asked for by name: `'gear:18:1.6'` calls `gear(18, 1.6)` |
| `js/court/floor.js` | `scribe`: draws an engraved floor in metres |
| `js/court/stone.js` | `S`: the materials, and the shader that weathers them |
| `js/hours/carve.js`, `js/hours/parts.js` | the carving tools and mouldings |

## How a stage is made

1. **Read the painting at 2576 x 1449.** All pixels below are in that size.
2. **Find the camera.** `shot: { yh, f, h, at: [cx, cy], yaw }`: the row of the horizon, the focal length, the height of the eye, the pixel of the
   floor's middle, and how far the camera looks to the right of north. A painted circle settles it. Let its top row be `t`, its bottom row `b`, half its
   width `w`, its radius in metres `r`. Choose `yh` (between about -300 and 300: these cameras look down from high up), then
   `Z = r (b + t - 2 yh) / (b - t)`, `f h = (t - yh)(Z + r)`, `f = w sqrt(Z² - r²) / r`, `cy = yh + f h / Z`.
   Check with other things whose shape is known (a regular octagon, a straight bridge) and change `yh` until they come out right:
   `node tools/court/pixels.mjs yh,f,h,cx,cy,yaw y=0 name:u,v ...` prints where pixels lie on a floor `y` high. Choose `yaw` so that the main
   axis of the painting runs north. Sizes: a balustrade is 1.05 m, a door 2.5 m.
3. **Lay the floors** with `o.poly`, `o.rect`, `o.round`, and join them with `o.path(a, b, halfWidth, { from, to, run, lead })`. Each has its height `y`; a
   path between two heights holds `run` metres of stairs. `o.sink = [{ room, P, y, run, n }]` sinks part of a room by steps. Every room must be reached.
   Walking is limited to rooms and paths; `enter: [x, z]` on the painted room says where one stands when the view is the painting's.
4. **Build**: `sky(c)` first, then `c.ground({ paper, rock, under, bridge, edge })`, then what stands on it.
5. **Compare**: `node tools/court/compare.mjs <slug> --out <folder>` writes painting, game and overlay; `--look yaw,pitch,distance` looks from close by,
   `--census` lists what costs most triangles. Repeat until the overlay is one picture.

`js/court/stages/first-dial.js` is the example for all of it.

## Rules

- Everything big in the painting has its place in the stage at its painted pixel: floor pattern, buildings, bridges, far islands, chains, clouds.
- The courts of a duel (loan-office, long-swing, citadel, warrant, behind-the-veil) keep a level floor 33 m across with nothing standing on it, and
  nothing solid within 18.5 m of its middle. Scale the camera so that the painted ring gives that. Painted fighters are left out.
- One scale for all three directions of a model. What one stage alone needs is a `c.def(name, fn)` in its own file.
- `c.solid(x, z, r, height)` for whatever a walker must not go through; leave ways at least 2.4 m wide.
- No more than about 850,000 triangles. Small things that repeat go through `c.put`, which draws them together.
- No writing except clock numerals.
