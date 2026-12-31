# Reviewing realms 07–12

The six realms have 12 stages each. The atlas covers 522 rooms, 662 connections and 30 boss encounters. Review the route, scale, sightlines, moving parts and space for each fight. Enemies and attacks are represented by their planned positions and clearances. The project keeps these visits in Explore. The campaign uses its usual scenery.

## Where to start

In the local source viewer, open `/tools/cathedral-review/?realm=ivory&paintings#causeway/7`. Use the key in the second column for a different realm. A link without a room number opens the main view of that stage.

| Realm | Key | Rooms | Connections | Suggested comparison |
| --- | --- | ---: | ---: | --- |
| The Ivory Throne | `ivory` | 90 | 106 | On `#causeway`, follow the red carpet to the empty seat. Turn around to see which way the knights face. |
| The Foundry of Wings | `foundry` | 88 | 104 | At `#hot-metal`, trace the pour past the exit. At `#citadel`, check the wing suspension and the space inside the dome. |
| The Archive of Names | `archive` | 86 | 113 | Compare the scale of the reading nave at `#reading-room` with the empty stacks at `#behind-the-veil`. |
| The Winter Basilica | `winter` | 86 | 113 | At `#citadel`, walk toward the crystal and look at the reflected rose. At `#warrant`, orbit below the rim to inspect the thin shelf. |
| The Garden of Eclipses | `garden` | 86 | 113 | At `#two-shadows`, follow the shadows of the two pointers to their meeting point. Compare the iris above and below the root crossing. |
| The Unsetting | `unsetting` | 86 | 113 | Inspect the five approaches to `#citadel`. Follow the hand at `#warrant`, then compare the sun angle at `#behind-the-veil`. |

For the served atlas use `ivory/?paintings#causeway/7` for the model or `ivory/Views/#causeway/7/explore` for the same room with the player camera. The atlas searches by realm, level and room. Each gallery has a north-up map with clickable room numbers and a whole-level view. Select a room image to compare it with a painting. The arrows change rooms and Escape closes the comparison. The optional **Explore** and **Play** stills come from the running game.

Open **Boss arenas** or search for a boss by name. Each arena diagram shows a 100 m square with north at the top and grid lines every 10 m. Green marks the clear fighting circle. The gold shapes are the fixed collision footprints on the playable floor. Red marks the boss position and blue marks the connecting paths. Use the arrows to compare the rooms at a common scale. The selected camera follows you across arenas.

In the 3D viewer use **P** to open Paintings. **Follow room** follows the room's first linked reference. The Level and Realm tabs switch between the four stage references and three studies for the setting. Use **Plan** to change rooms, **Orbit** to check alignment from above, and **Walk** to approach from either direction. **V** shows the whole route, **G** toggles a metre grid and **B** hides the surrounding architecture. **C** cuts through overhead geometry, **T** pauses mechanisms and **E** opens a nearby secret panel.

In a local game build use `/?explore=winter&stage=behind-the-veil&at=6&look`. Attack or dodge near the secret panel to pass through.

## Where the plan and the model differ

Follow the [alignment rules](../../docs/BUILDING_LEVELS.md#align-the-greybox-before-dressing-it). The source drawings stay editable. Each hall fits a copy using [fitting.js](../../js/halls/realms/fitting.js) and the room builder's local edits. Land both outside corners before deriving the opening, floor band, steps and collision from the fitted endpoints. A built object uses its measured base in place of the plan's coarse clearance rectangle.

- At the Ivory Throne's Sword Rack, the first pair of piers on the two-storey bridge stands past the fork. Three full bays and two half bays leave the edge of the east stair clear.
- At `foundry/?paintings#keep-it-dark/6`, the hoists lower the wing mould through 70° and lift it again every ten seconds. Pause to check the seat, hinge and two cables. At `#hot-metal`, the braces below the spills bear against the tapered foundation and the discharge clears the exit walkway. In Oria's arena the dome ribs follow equal bays between the furnace jambs, clear of the 12 m west bridge. The iron ties sit wholly on a landing so their corners clear the steps.
- The Archive's rollers share their truss. The pools, lecterns and cloth threshold leave room for the turn beyond each crossing. The watchfires line up with the reading nave's ink wells. At the Unwritten Court the western arch of the double bay shares the court's north axis with the rear arcade's west jamb. The gallery passes to their west.
- The Winter Basilica's Warm Stranger painting places fire in the middle. The solid bowl sits under the north rose, outside the 42 m fighting circle. The shrinking 11 m to 3 m sanctuary stays clear. The ice reflects the fire. On the Pilgrimage the fallen vaults have 9.4 m clear between their parapets. The ice on the saddle lines up with the south pier to leave the west glacier span open. The Skater's shelf has three teeth below the ice and no rail across the outer edge.
- The Garden uses two world-space light directions for the shadows, the sky and the gnomons. In The Root Above the dark pool reflects the underside of the iris, including the broken pin from the Gardeners’ court. Check both from the lower approach. In Keep It Dark, the amber glasshouse follows the upper walk. The low banks in The Cuttings leave room for floating lilies to open clear of the stair.
- The Unsetting's Citadel retains 18 pillars at 20° intervals. Each of the five arriving routes is centred on an opening with at least 8 m clear between the bases.

## Rebuild from a checkout

Run from the repository root. The source viewer loads the plans over HTTP. Local paintings are optional. Each plan's four JPEGs or PNGs belong beside the drawing, and each realm's three extra studies belong under `concept-art/realms/` using the names in [references.js](references.js). Keep the originals and the painted exports private. The repository ignores these images.

The tests and model writer use Node. The optional review build uses esbuild, sharp, Playwright and Chrome. Set `CHROME_PATH` to use another Chromium executable.

```sh
node --test tests/realm_greyboxes.test.js tests/review_paintings.test.js
node tools/preload.mjs
node tools/cathedral-review/models.mjs handover/models/ivory --realm=ivory
node tools/cathedral-review/render.mjs handover/web/ivory/Rooms --realm=ivory
```

Use `--levels=causeway,citadel` on the render or model export command to refresh particular stages. The room and overview files feed the gallery and the fallback for browsers without WebGL 2. To add a pair of native camera stills for each room of a stage, run the game capture before generating the gallery.

```sh
CAPTURE_WIDTH=640 CAPTURE_DIR=handover/web/ivory/Player/causeway \
  node tools/hall-review.mjs --realm=ivory --stage=causeway --pair
node tools/cathedral-review/atlas.mjs handover/web ivory
node tools/cathedral-review/pack.mjs handover/web/ivory/index.html handover/web/ivory/Rooms --realm=ivory --linked --index --paintings
node tools/cathedral-review/pack.mjs handover/Ivory-Throne.html handover/web/ivory/Rooms --realm=ivory --paintings
```

The last command makes a standalone viewer. A geometry-only export can omit `--paintings`. Generate each realm in its own directory, then build the combined index.

```sh
node tools/cathedral-review/atlas.mjs handover/web ivory foundry archive winter garden unsetting --arenas
```

Serve `handover/web` to review the linked build. The standalone file includes room stills and any requested reference pictures. Each GLB is a static, vertex-coloured blockout in metres with separate room, connection and scenery groups. Moving assemblies retain their pivots and motion metadata. Use the viewer or Explore to inspect animation, shadows and reflections.
