# The Thousand Lamps · Geometry review

The Unlit Nave, The Citadel, The Shadow Play and Behind the Veil share the same greybox geometry in Cirrus Explore, the review viewer and the GLB exports. The viewer uses a neutral light and a 1.8 m scale figure. Floor rings indicate encounter positions and clear combat space. Enemies, final materials, effects and progression are outside this pass.

See also [The Silent Sea](./SILENT-SEA.md), [The Court of Hours](./COURT-OF-HOURS.md) and
[the six realms from The Ivory Throne to The Unsetting](./REALMS.md).

## Review the geometry

Use the [alignment checklist for every greybox](../../docs/BUILDING_LEVELS.md#align-the-greybox-before-dressing-it).
Follow the path through each gate in plan, then check the view from both sides at player height. Watch moving parts through
a full cycle and compare the size and placement of each landmark with the painting.

Open **Thousand-Lamps-Greybox.html** for levels 08 and 09 or **Thousand-Lamps-Finale.html** for levels 11 and 12 in a recent desktop browser with WebGL 2. Everything needed is in that file. The packaged version includes a still view of every room for browsers without 3D support.

Levels 08, 09 and 11 open in room 07. Level 12 opens in room 06. Choose **Plan** and select **01** to walk from the entrance. The numbers identify viewpoints. The floor plan shows which rooms actually connect.

| Control | Action |
| --- | --- |
| P or Paintings | Compare the model and the room’s references. Drag the divider to change their sizes. |
| V | Show the whole level without the surrounding cathedral. Press again to return. |
| M or 1–8 | Open the plan or jump directly to a room. |
| Orbit | Drag to rotate, scroll or pinch to zoom, right-drag to pan. Double-click a surface to centre it. |
| Walk | Use WASD or the touch pad. Drag to look, hold Shift to run, and use E near a hidden panel. |
| B | Hide or restore the background architecture. |
| C | Cut through the masonry 3.8 m above the selected room's floor. |
| G | Show a 1 m grid with heavier lines every 5 m. |
| R | Pick two surface points for a straight-line measurement. |
| N | Place a feedback pin or return to an existing one. Export the notes as text to share them. |
| 0 or H | Reset the room view or hide the controls. |

Feedback stays in the browser. Export notes before closing the file, particularly in private browsing. Reloading restores both secret doors to their closed positions.

## Reference paintings

Open **Paintings** or append `?paintings` to a private viewer link. Add `&paintings` if the URL already has a query, as in [the finale](./index.html?finale&paintings#shadow/7). The model stays interactive. On a phone the reference appears below it.

The gold dots mark the paintings assigned to this room in the plan. **Follow room** shows the first assigned painting when you change rooms. Switch it off to keep your selection. Where the plan has no reference, the panel starts with the level’s key view. Select a room under the painting to visit it.

Select a thumbnail or use comma and period to move between paintings. Scroll or pinch on the image to zoom. Drag to pan. Press the magnification value to fit the whole painting. The expand button opens a larger view. Escape returns to the model.

### Private exports

The source viewer looks for the numbered reference files beside each plan. Put the originals in the folders named by the plans and keep them out of Git. For a private export, add `--paintings` to the pack command with `sharp` and `esbuild` available. The portable HTML embeds 2048 px copies and thumbnails. With `--linked` the builder copies the original files to a sibling `Paintings/` folder and loads just the selected original. Distribute that folder with the linked viewer. Omitting `--paintings` keeps the export free of concept art.

## Review stops

**08 · The Unlit Nave** has eight rooms and nine connections. Compare the lower chantry route with the raised Inner gallery. Look through the choir screen toward the distant forecourt. At the Inner threshold, check how the turn reveals the Candle Tower between the broken vaults. The two champion marks sit 4 m either side of centre in a 36 m clear circle. This is an Honour Guard encounter.

**09 · The Citadel** has eight rooms and eight connections. Compare the west gallery approach through the Inner vestibule with the east lantern shortcut. Check the silhouette of the upper ring from the 48 m drum, the 38 m clear centre and the low southern camera edge. The long north-east bridge leads to the ruined apse.

**11 · The Shadow Play** has eight rooms and nine connections. Compare the lower-left stair from room 06 with the raised walk from the Lamp hoist. Check sightlines between the three projector plinths and the 12 m cloth. The exit behind the cloth leads to the archive. This is a riddle encounter.

**12 · Behind the Veil** has seven rooms and seven connections. Compare the high bridge from the Reading aisles with the 5 m ascent out of the Crane yard. Check the 38 m fighting circle, the open dome and the lantern on the north-east rim of the 62 m rotunda.

| Level | Hidden entrance |
| --- | --- |
| 08 | Cracked panel on the south wall of Veiled saint |
| 09 | Iron grate on the west wall of West drip ring |
| 11 | Tree backdrop on the west wall of the Cutting room |
| 12 | Sliding shelf on the east wall of the Reading aisles |

In Explore, strike or roll near the panel. In the viewer, use the on-screen prompt or E.

## Geometry decisions

The source plans are unchanged. The runtime makes a copy before compiling collision.

- The porch bridge overlaps its landing and the airship docks west of the porch, clear of the east bridge.
- The solid run of the Nave screen is 52 m long. A high arch spans its remaining stair bay. The lamp stands move 1 m outwards and the fire dish moves 4 m east.
- The eastern chest moves 1.9 m outwards. The two main drum piers stand at a radius of 22.16 m on bearings of ±64° from north, clear of the bridge mouths. A curved sill 0.62 m high follows the south edge.
- The floor follows the numeric plan elevations. The Tower’s foot and the Nave share the +2 m level. The Inner vestibule and Ignace’s drum share the +8 m level. The written descriptions suggest stairs at both connections.
- On the stage route, the hoist chest moves 4 m east to clear the entire 28 m circle.
- In the archive, the high bridge runs under the edge of the Reading aisles. The crane base moves 0.5 m west to leave a 24 m fighting circle. The low rotunda curb follows the floor perimeter, breaking at the southern stair.
- The lantern stays 23.35 m from the rotunda centre as drawn. Its 9 m step is a shallow, walkable rise.
- The distant galleries, buttresses and rose windows are scenery. They have no playable floor. The GLB files keep the rooms, connections and distant cathedral in separate groups. Their units are metres and the door panels start closed.

## Project integration

Serve the Cirrus repository root with its usual local server. Open the following routes to see the game camera.

- `/?explore=lamps&stage=unlit-nave&at=7&look`
- `/?explore=lamps&stage=citadel&at=7&look`
- `/?explore=lamps&stage=shadow-play&at=7&look`
- `/?explore=lamps&stage=behind-the-veil&at=6&look`

Use `at=1` for a tour from the entrance. The source viewer is at `/tools/cathedral-review/index.html`. Append `?finale` for levels 11 and 12. Use `?finale#shadow/7` or `?finale#veil/6` for a direct room link. Only Explore selects these new stage builders.

Run these commands from the repository root to verify all four layouts and export the static models.

```sh
node --test tests/cathedral_review.test.js
node --test --test-name-pattern='unlit-nave|citadel|shadow-play|behind-the-veil' tests/halls_fit.test.js
node tools/cathedral-review/models.mjs handover/greyboxes
node tools/cathedral-review/models.mjs handover/greyboxes --finale
```

With esbuild available, make a standalone copy with either command.

```sh
node tools/cathedral-review/pack.mjs handover/Thousand-Lamps-Greybox.html
node tools/cathedral-review/pack.mjs handover/Thousand-Lamps-Finale.html --finale
```

An optional second positional argument accepts a directory of fallback JPEGs, one per room. Name the files by zero-based level and room followed by the plan id, such as `0-6-shadow-play.jpg` and `1-5-uncounted-rotunda.jpg`. The first pair needs 16 images and the final pair needs 15. The game and model export work without esbuild.
