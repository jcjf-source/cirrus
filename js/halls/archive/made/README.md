# The finished Archive of Names

A visitor to Explore walks through the finished hall; the review, the tests and the GLB export go on measuring the grey model
(`!w.fit && seeThrough`, see `made.js`). The grey code is still what runs: it sets out every piece and all that blocks the way. Here each
piece gets its finished form.

| File | What it holds | Who changes it |
|---|---|---|
| `made.js`, `heroes.js` | the entry and the register of levels | nobody |
| `bench.js` | the tools | nobody without telling the others |
| `kit.js`, `ground.js` | shared pieces; floors, bridges, foundations | the same |
| `materials.js`, `pictures.js` | materials, inks, painted textures | the same |
| `light.js` | sky, fog, candles, the ink | the same |
| `arrival` `catalogue` `reading` `bindery` `press` `unwritten` `.js` | two levels each | its one builder, with `../<name>.js` |

## Your file

```js
export const stages = { 'admissions': {
  pieces: { counter(k, p, a) { … } }, // stands in for piece('counter', …) of ../arrival.js, in this level only
  rooms: { 'intake-quay': (k, p) => { … } }, // dressing after a room, k.layer is 'marks'. It never blocks the way
  roads: { 'p-a1-1': (k, b) => { … } }, back: (k) => { … }, // on a bridge; far off, in the layer 'surrounds'
  light: { mist: 24 }, tone: { sat: 0.95 }, // changes to the light of this level, only if its painting asks for it
} };
```

**Replacing a grey piece.** In `../arrival.js` turn its function into `const counter = piece('counter', function (k, p, a) { … })` (from
`../craft.js`). The visitor's bench then runs the grey function unseen, so its collision stays, and calls yours with the same arguments. If
there is none, the grey one is drawn, in real materials. `{ after(k, …) { } }` in place of a function adds to the grey piece. A `pieces`
entry with the name of a kit piece (`pier`, `desk`, `page` …) replaces that for the level.

**Collision** belongs in the grey piece only, never in this folder: `tests/archive_made.test.js` compares the two models. A new thing that
must block the way gets a plain grey box and `solid()` in `../<name>.js`, wrapped in `piece()`.

**Heroes.** `k.hero('letter-press', 20, () => { … })` keeps what is drawn inside in meshes of its own.
`node tools/hall-review.mjs --realm=archive --stage=admissions --bench` photographs it from all sides under plain light. The title is
lower case with dashes, the number is where its front looks, in degrees. Do not wrap things that stand in many places: each costs draws.

**Moving parts.** `motion(k, p, y, a, kind, speed, draw)` from `../craft.js` works as in the grey model. Draw the finished part inside it.

## Tools (`k.`)

`p` is `[x, z]`, `a` an angle in plan, `y` a height over the floor of the room. Fronts look along local +Z: `at(p, a, across, out)`.
`c` is a material: `['walnut', INK.oak]`, or one of the sets `wood(k)` returns (`post cap trim deep recess foot wall strap steel fine brass`),
which turn to limestone by themselves behind the veil.

- As in the grey model, with worn edges and grain: `box bar slab rake section drum ring`, and `trim rod hoop` from the craft file.
- `lathe(p, y, [[radius, height], …], c, { n })`, `spindle(A, B, profile, c)`: turned things, upright or between two points `[x, y, z]`.
- `tube(points, r, c)`, `beam(points, w, h, c)`, `bar3(A, B, w, h, c)`, `link`, `chain(p, y1, y0)`: bent rods, beams, chains.
- `mould(p, q, y, [[out, height], …], c)`: a moulding along a line. `round4` (kit) takes it round a box. `sweep(p, a, y, r, cut, c)`: arches.
- `sheet(rows, c)`: any smooth surface. `leaf((s, t) => point, 'struck' | 'print' | 'blank' | 'white')`: paper, torn and written on.
- `lying(p, a, y, width, kind)`: a loose sheet. `card(corners, [u0, v0, u1, v1], c)`: a flat picture. `floor(outline, y, c)`: a level surface.
- `rivet(point, normal, r, c)`, `lump(…)`. `warp({ o, scale, turn, roll, pitch })` returns the same bench, tilted.
- `flame(p, y, size, weight)`: a flame, its halo, its light on what is near and its place in the ink. Weight 0 gives no light.
- From `kit.js`: `candle`, `cluster` (candles run together), `lamp`, `inkwell`, `strap` (iron round a post), `moulded`, `chamfer`,
  `spandrel`, `CORNICE`, `SKIRT` and all of `KIT`. Absolute points need `k.y` added, heights over the floor do not.

## Materials

`plank walnut ashlar flag stone lime pave iron brass grate leather lacquer wax paper sheet linen spines holes drawers ink glow`. All take the
candlelight and the cutaway for the camera. Colours of the grey model are translated by `coat()`. Inks are linear and multiply a picture
that is nearly white; keep wood between .1 and .35, stone under .4, so that the light decides. `glow` is light itself: flames and window
panes only. Pictures are 1024 (planks and paper 2048), a hero may bring one of 2048: paint it as in `pictures.js`, dark is deep.
A material of your own: `make('press-iron', pbr({ … }, 'soft'), { share, stain, lift })` or `laid(…)`, both exported from `materials.js`.

## Budgets

A view from play: under 300 draws and 1.5 million triangles. A level: under 150 MiB of static geometry (the test stops at 165). The shared
parts take 75 to 127 MiB (`staticMiB` in the review) and up to 1.3 million triangles in the widest view, 1.1 in play, so a hero has about 60 000 triangles and a level's dressing
about 150 000. Each material in a room is one draw: use what the room has already.

Do not commit file stamps while others work: `node tools/preload.mjs` is run once, when everything has come together.

## What we learned

- The floor is brown and readable, never orange. Measured on the paintings (0 to 255): median 36 to 52, floor about 70, 57, 45.
- Real books, scrolls and pulls only below 7 m; above that `contents` paints them on one face.
- Lines on the floor stay under 4 cm. The deck of a bridge lies 12 mm lower where it runs into a room, or the two flicker.
- A broad round top needs `floor`, not `lathe`, or its grain runs in circles.
- Candles stand in clusters. One flame of a cluster with weight 1 is enough; every weight adds to the light on the floor.
- Red is for the rule, wax and cords. Bright gold is for flames and what can be used.
- Do not put anything taller than 2 m on the camera's side (south) of a fight.
- Look from close by: `HALL_VIEWS='[["zz-desk",1,-206,-8,0.3,0.42,5]]'` adds a view (name, room, x, z, yaw, pitch, distance).
