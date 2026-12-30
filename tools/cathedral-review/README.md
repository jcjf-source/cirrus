# The Thousand Lamps · Geometry review

The Unlit Nave and The Citadel share the same greybox geometry in Cirrus Explore, the review viewer and the GLB exports. The viewer uses a neutral light and a 1.8 m scale figure. Floor rings indicate encounter positions and clear combat space. Enemies, final materials, effects and progression are outside this pass.

## Review the geometry

Open **Thousand-Lamps-Greybox.html** in a recent desktop browser with WebGL 2. Everything needed is in that file. The packaged version includes a still view of every room for browsers without 3D support.

Both levels open in room 07. Choose **Plan** and select **01** to walk from the entrance. The numbers identify viewpoints. The floor plan shows which rooms actually connect.

| Control | Action |
| --- | --- |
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

## Review stops

**08 · The Unlit Nave** has eight rooms and nine connections. Compare the lower chantry route with the raised Inner gallery. Look through the choir screen toward the distant forecourt. At the Inner threshold, check how the turn reveals the Candle Tower between the broken vaults. The two champion marks sit 4 m either side of centre in a 36 m clear circle. This is an Honour Guard encounter.

**09 · The Citadel** has eight rooms and eight connections. Compare the west gallery approach through the Inner vestibule with the east lantern shortcut. Check the silhouette of the upper ring from the 48 m drum, the 38 m clear centre and the low southern camera edge. The long north-east bridge leads to the ruined apse.

The secret entrances are the cracked panel in the south wall of Veiled saint and the iron grate on the west side of West drip ring. In Explore, strike or roll near the panel. In the viewer, use the on-screen prompt or E.

## Geometry decisions

The two source plans are unchanged. The runtime makes a copy before compiling collision.

- The porch bridge overlaps its landing and the airship docks west of the porch, clear of the east bridge.
- The solid run of the Nave screen is 52 m long. A high arch spans its remaining stair bay. The lamp stands move 1 m outwards and the fire dish moves 4 m east.
- The eastern chest moves 1.9 m outwards. The two main drum piers stand at a radius of 22.16 m on bearings of ±64° from north, clear of the bridge mouths. A curved sill 0.62 m high follows the south edge.
- The floor follows the numeric plan elevations. The Tower’s foot and the Nave share the +2 m level. The Inner vestibule and Ignace’s drum share the +8 m level. The written descriptions suggest stairs at both connections.
- The distant galleries, buttresses and rose windows are scenery. They have no playable floor. The GLB files keep the rooms, connections and distant cathedral in separate groups. Their units are metres and the door panels start closed.

## Project integration

Serve the Cirrus repository root with its usual local server. Open the following routes to see the game camera.

- `/?explore=lamps&stage=unlit-nave&at=7&look`
- `/?explore=lamps&stage=citadel&at=7&look`

Use `at=1` for a tour from the entrance. The source viewer is at `/tools/cathedral-review/index.html`. Only Explore selects these new stage builders.

Run these commands from the repository root to verify the two layouts and export the static models.

```sh
node --test --test-name-pattern='unlit-nave|citadel' tests/halls_fit.test.js
node tools/cathedral-review/models.mjs handover/greyboxes
```

To make a standalone copy with esbuild available, run `node tools/cathedral-review/pack.mjs handover/Thousand-Lamps-Greybox.html`. An optional second argument accepts a directory of sixteen fallback JPEGs named by zero-based level and room, for example `0-6-unlit-nave.jpg`. The game and both exported models run without esbuild.
