# The Court of Hours · Geometry review

[Open the twelve levels](./index.html?hours) from a local HTTP server at the repository root. Start in the sundial court, or [arrive at six](./index.html?hours#first-dial/1) and follow the meridian north. **L** opens the level chooser and **M** brings up the floor plan. Room numbers identify viewpoints. Lines on the plan show which rooms connect.

The 94 rooms and 113 crossings follow the [Court of Hours plans](../../plans/06-court-of-hours). The [realm guide](../../plans/realms/06-court-of-hours.md) and paintings set the scale and shape of the skyline, instruments and major landmarks. The twelve named Explore visits, viewer and model exports share the same meshes. The campaign retains its procedural levels.

## What to check

| Level | Review stop | Rooms | Crossings |
| --- | --- | ---: | ---: |
| 01 · The First Dial | Compare [the Dawn Blade](./index.html?hours&paintings#first-dial/7) with its painting. [Look back from Noon Sightline](./index.html?hours&paintings#first-dial/8) to check the gap between blade and gate. | 8 | 10 |
| 02 · Borrowed Time | [Follow the glass arcade](./index.html?hours&paintings#borrowed-time/7) out to [Nine o’clock gate](./index.html?hours&paintings#borrowed-time/8). Both pendulums cross the same bridge axis. The third stair joins before the second arch. Watch the paired wheels run on both faces. | 8 | 10 |
| 03 · Keep It Dark | [Circle the altar](./index.html?hours#keep-it-dark/7) between the brass scales and the high banks of drawers. | 8 | 10 |
| 04 · The Loan Office | [The Borrower](./index.html?hours#loan-office/7) has a 40 m clear floor beneath the broken crown of hands. | 8 | 9 |
| 05 · Clock Street | [Sight down the avenue](./index.html?hours#clock-street/1) between the makers’ galleries and suspended weights. | 8 | 9 |
| 06 · High Water | [Cross the fixed 13.8 m hand](./index.html?hours#high-water/5) over the gear train. Orbit below it to see the counterweight. | 8 | 10 |
| 07 · The Long Swing | [The Pendulum Twins](./index.html?hours#long-swing/6) share a beam on the far side of a quartered 40 m dial. | 8 | 10 |
| 08 · Noon Gate | [Follow the sun stair](./index.html?hours#noon-gate/7) between the towers and out through the missing hour. | 8 | 10 |
| 09 · The Citadel | [Meridian](./index.html?hours#citadel/7) overlooks three approaches to a 44 m dial. Look south for the blade at six. | 8 | 10 |
| 10 · The Warrant | [The Late Courier](./index.html?hours#warrant/7) has a 40 m dispatch ring beyond the baggage terraces and sorting hall. | 8 | 9 |
| 11 · Three Signs | [Trace three lines of light](./index.html?hours#three-signs/6) from the sun, crescent and dark bead to the centre. | 7 | 8 |
| 12 · Behind the Veil | [Yesterday’s Champion](./index.html?hours#behind-the-veil/6) has a 40 m dial beneath the broken counterplate. Walk towards the daylight in the thirteenth slot. | 7 | 8 |

## Inspection

- **P** opens [the model beside the paintings](./index.html?hours&paintings#first-dial/7). Each level has a key view, mood study, arena and detail sheet. Gold dots identify the current room’s references. Turn off **Follow room** to hold a painting as you walk. **Court** shows the three city studies. Scroll or pinch on a painting to zoom and drag to pan.

- **Orbit** by dragging. Zoom with the wheel or pinch. Pan with right-drag or Shift-drag. Double-click a surface to centre it.
- **Walk** at 1.7 m eye height with WASD or the touch pad. Drag to look and hold Shift to run. Press **E** at a sealed panel. Each level has one secret room with a coffer.
- **T** pauses or starts the clockwork. It starts paused with reduced motion or software rendering. **B** toggles the distant city. **V** frames the full route. **C** cuts 3.8 m above the selected floor.
- **G** shows a metre grid with 5 m divisions. **R** measures the straight-line distance between two surfaces. The figure is 1.8 m tall. Small floor rings mark encounters. Dashed circles on the plan show clear fighting space.
- **N** opens local feedback pins. Placement stops the clock. Reopening a note returns the camera and mechanism to the marked instant. Export notes as text to share them.
- **Page Up** and **Page Down** change levels. **[** and **]** step between rooms. **0** restores the room view. **H** hides the controls.

## Model and route decisions

- The First Dial uses the painting’s central pivot. The blade sits 25 m south of its drawn position and rises 16.5 m from the paving. Its split marble shoe points along the line to XII. The terrace widens from 68 to 84 m to leave a 36 m fighting circle on each side. The bridge endpoints, 12 m stair and seven enemy positions stay in place. In Walk mode both views start facing noon.
- The city stands above clouds, including High Water. The fixed hand forms the walking deck. Moving gears, weights and instruments are scenery. The five arenas leave their near rims low. Markers reserve space for encounters without adding enemies or combat.
- The working layouts extend shallow diagonal landings, move seals into the necks of their passages and replace several broad placeholder blocks with the footprints of their actual supports. This keeps routes open beneath arches and across split rims. The saved drawings stay unchanged.
- Behind the Veil descends into the mechanism. Breaks in the casing admit daylight and the final terrace returns to open sky. Hide the surroundings to inspect the enclosed route from above.
- The static GLBs use metres and vertex colours. Each file separates Rooms, Connections and Distant city. Moving assemblies have their origins at the bearings. The node extras give the axis, movement, speed, phase and amplitude in radians and seconds. The interactive viewer and Explore play the movements.

## Game and exports

Use `/?explore=hours&stage=first-dial&at=7&look` in a local game build. The stage slug matches the review link. Attack or dodge near a hidden panel to open it in Explore. Named greybox visits are excluded from the public Pages build.

Run from the repository root with a recent Node.js. Only the portable HTML builder requires esbuild.

```sh
node --test tests/hours_greybox.test.js
node --test tests/review_paintings.test.js
node tools/cathedral-review/models.mjs handover/Models --hours
node tools/cathedral-review/pack.mjs handover/Court-of-Hours.html --hours
```

For a [private export with paintings](./README.md#private-exports), add `--paintings`. Keep the 48 numbered references beside their plans. The optional city studies come from `concept-art/realms/06_court_of_hours/option_a_astrolabe_plaza.jpg`, `option_b_pendulum_galleria.jpg` and `option_c_sundial_courtyard.jpg` in the same folder.

To include fallback stills, supply a directory of JPEGs after the output filename. Name them using the zero-based level and room indices followed by the plan ID, such as `0-6-first-dial-court.jpg`. Add `--linked` to serve stills from a sibling `Rooms/` directory. The portable version embeds the images.
