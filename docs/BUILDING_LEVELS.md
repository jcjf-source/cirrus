# Building a level in 3D

Rules for whoever models a level from its plan, person or AI. How a plan is drawn is in the [guide to level plans](../plans/README.md);
this is about what comes after it. Most of the rules under "It has to fit together" are checked by a test:

    node --test tests/halls_fit.test.js
    node --test tests/*greybox*.test.js tests/silent_sea.test.js

It builds every level that is made from a plan, writes down each stone, and lists what is wrong with its place in metres. A level is not
ready while it lists anything. The checks are in `js/halls/fit.js`.

## Align the greybox before dressing it

Apply this to every realm from the first blockout. Every major piece needs a reason for its position, angle and scale.

- **Lay out the route first.** Follow the centreline from each bridge, street or stair, through its opening and onto the next landing.
  Centre the gate on that line and set the line between its jambs square to it. Carry the same line through the threshold, floor inlay,
  moving leaves and exit. At a junction, give the paths a landing to meet on and a clear way through the gate.
- **Build from the same measurements.** Use the actual endpoints of a crossing, the centre and radius of a curve, or the bay lines
  of a hall. Set a curved arcade's posts on the curve and its lintels between the posts. A dial, hub and hand share a pivot.
  Keep paired supports on one cross-section of the route. Turn their bases, caps, trim and collision with them.
- **Check the full width from end to end.** The two outside corners of each crossing must land on the receiving floor.
  Walk both shoulders for the full span and continue into each room. Check oblique walls and neighbouring platforms
  for corners projecting across the route, both in the model and in collision. Where a gate or parapet deliberately
  narrows the road, centre it, record the clear width and check the transition back to the full deck.
- **Move a room in its plan, not in its code.** In the Garden and the Unsetting a room keeps the coordinates it was first drawn in
  (`homes.js`), and [frame.js](../js/halls/realms/frame.js) sets it down wherever the plan puts it, turned by the plan's `angle`. Roads,
  skylines and the long walks read the finished floor through [siting.js](../js/halls/realms/siting.js), so they follow as well.
- **Look from the player's position.** Cast a line from the player to the starting camera and back before any automatic
  cutaway. Check the low camera as well. Keep pillars, shelves and machinery out of the view and leave room to turn.
- **Check the landmark against its painting.** Compare it with a person and the room around it. Keep the gate visible from the approach
  and the landing visible on the way back. If the plan and the painting disagree, preserve the route and the required fighting space,
  then record the fitted change and the reason in the level review.
- **Give machinery a working connection.** A shaft runs through its bearings. Meshing wheels share a pitch, turn in opposite directions
  and keep the speed ratio of their tooth counts. Hang a pendulum from a supported pivot. Check moving parts at both limits and
  through the middle of travel for collisions with stone, other parts and the player. Show how an intentional hazard works.
- **Leave room to use the mechanism.** Keep loose props clear of the fitted footprint, including solid zones supplied
  by the plan. Follow the actual angle of the base. Walk a full step around the controls and check the finished mesh at
  knee height. On the Silent Sea, check all three lamp cranks with the wreckage in place.
- **Make an exception legible.** A bend, a diagonal approach, a ship on a reef or a collapsed arch can set its own angle. Show what
  caused it and what holds it up. Avoid arbitrary offsets, especially where a view from one side hides a bad joint.

Register each route opening in `fit.openings` with `what`, the endpoints `a` and `b` of the approach through the landing, and the
actual jamb centres `left` and `right`. All four points are `[x,z]` in metres. For a turn use the last straight approach or the local
tangent through the opening. Measure the route independently of the jambs. The fit test allows the same 7 cm joint as for stones.
Use `fit.approaches` as well to check walking width. Passing either check alone can miss a gate standing beside a perfectly clear path.

Run `node --test tests/realm_greyboxes.test.js` for the [six later realms](../tools/cathedral-review/REALMS.md).
It walks the fitted floor between room entrances, exits, spawns and landings, including turns around obstacles.
It intersects the visible triangles with the free space above each crossing, including sloping flights. The test allows
45 cm along the outside edges for coping and checks from 34 cm above the walking surface to 2.15 m. It also checks
room cameras, secret door states and the position of the scale figure on landscape and portrait screens. Include equivalent checks when adding a new realm.

## It has to fit together

Broken is fine. Badly joined is not. Ask of every piece: what holds it up?

| Rule | The test calls it |
| --- | --- |
| Everything touches something that leads down to a floor or to rock. Drifting rocks are the only exception, and they are marked `adrift`. | `floats` |
| Both feet of an arch or a vault rib land on a pier, a corbel or a jamb. Coming down beside a pier, or on the thin wall between two piers, is wrong. | `no footing` |
| A rib that has snapped is still held at its other end, and it stops well clear of a wall (1.2 m or more). If it gets to a wall, it touches it. | `stops short` |
| Walls, piers and door jambs stand on floor or on stone, over their whole base. A wall outside the edge of the floor needs the floor carried on under it. | `stands on nothing` |
| A chain hangs from a stone. If the ceiling is out of sight, model the piece it hangs from. | `hangs from nothing` |
| Candles and props stand on a surface, not in the air above it or sunk in it. | `rests on nothing` |
| A balustrade ends at a post, a pier or a wall. An end that is broken on purpose says so (`loose`). | `loose end` |
| Mark the joins between inset walls and their returns in `fit.seams`. Every marked line must run through masonry all the way along. | `open seam` |
| The player cannot walk through anything that is higher than their knee. | `walks through` |
| From the start the player can get to every room, chest and exit, also after the room is dressed. Leave 3 m clear in front of stairs and doors. | `cut off` |
| A player jumping to a room in Explore must land clear of hazards. Leave the full 0.5 m player radius outside the edge of a hot channel. | `unsafe arrival` |
| Record the walking lines leading onto a landing in `fit.approaches`. Keep the stated width clear right into the room, including beyond the end of the bridge. | `narrow approach` |
| The midpoint between the jambs falls on the approach segment. Both jambs stand the same distance along it. Give the route and the opening real, finite spans. | `off route`, `skew opening`, `invalid opening` |
| Record each promised fighting circle in `fit.circles` with its centre and radius. A player of radius 0.5 m can move anywhere on the disc, including its rim, after the props and chests go in. | `blocked circle` |
| Every colour, place and size is a number. A tone may be one number or three, so scale it with `mul`, or the stone turns pure black. | `not a number` |

What the test cannot see, and a person has to look for:

- **Use one set of bay lines for a whole room.** Piers in the wall, piers on the floor and piers of the arcade across from them stand on
  the same lines. If each side has its own spacing, no rib can reach both.
- **Close every corner.** What lies outside the edge has to be longer round an outer corner and shorter in an inner one. Look at every
  corner of every room for a slot with sky in it.
- **Corners are closed to their full height**, not only at the floor.
- **Every edge of a floor has thickness**, also the slivers where a way meets a room at an angle.
- **A missing stone has a back.** No hole goes right through a wall unless it is a window.
- **A ledge or a rail ends where the wall under it ends.**
- **Close every cut.** Where a bridge or a stair goes through an edge, carry the base wall on under it, and end the balustrade at the pier
  or the post of the bridge. Two end posts closer than 1.5 m become one.
- **Break things from the top down.** Take away the top of a wall, the crown of an arch, the last piece of a rib. Never remove pieces at
  random: what is left then hangs in the air.
- **Give what has fallen a place it fell from.** Under a hole in a vault lies its rubble; a missing pier has left its foot.
- **Leave no gap that is almost wide enough.** Between a prop and the edge there is either at least 1.75 m to walk through, or nothing.
- **Collisions follow what is seen.** Whatever looks solid stops the player, and nothing invisible does.
- **Carry the floor past the end of a wall.** The pier at the end of it is wider than the wall, so the stone under it goes on for about two
  radii of the pier.
- **Stack rubble so that it overlaps.** Each stone starts below the top of the one under it, and a heap at an edge does not spill into the
  air.
- **Ruins have thickness.** A wall that can be seen from the side is at least 2 m deep or turns a corner. A thin slab looks like a stage
  set.
- **A flying buttress leans on something.** Its lower end stands on a pier that reaches the rock, and its upper end meets a piece of wall
  that is higher than the place where it arrives. A flyer that props up open sky looks like a mistake.
- **An island has a back.** Fly round the outside of every room once. Give its outer walls buttresses, courses and a foot, not one bare face.
- **Something that has fallen still shows what it was.** A pier that became a bridge keeps its shafts, its rings, its foot and its capital.
- **What was straight stays straight.** A pier that fell breaks into lengths. It does not bend.
- **What stands in an arch fills it**, or it is clearly a thing of its own with a finished back.
- **Undersides count.** The camera sees the lower side of bridges and islands from the next room. No flat cut ends and no sky between a
  floor and its rock.

## It has to be full

- **Judge from the camera of the game**, not from a pretty view. It shows about 25 by 16 metres of floor from above. Take a picture every
  15 metres along the route and look at each of them.
- In every one of those pictures there are three or more things to look at besides flags and the rim: rubble, a slab over a grave, a
  cracked place, a table, a statue, a pier.
- A floor is composed: a border along the edge, a way of larger slabs where people walked, a middle piece, and then age. One texture from
  wall to wall looks empty whatever stands round it.
- Large, middle and small together. A pier has rubble at its foot, and the rubble has chips and dust round it.
- Do not repeat. This goes for islands, roses, holes, cracks and slabs as well as for statues. No more than two of the same statue in one view, and never in the same position. Turn it, break it, cover it in wax.
- There is something beyond the edge as well: a second wall, a ruin on its own rock, something drifting.
- Every room answers its note in the plan. Read the note, and ask what a visitor would see that shows it.

## The game has to stay readable

- **Everything opens round the player.** Give new materials the see-through hole (`opens()` in `js/halls/stone.js`, `seeThrough` in
  `js/props.js`), or a pier between the camera and the player leaves only a purple outline. Then put the player on a grid of places over the
  whole floor and look for that outline. A few chosen views miss most of the bad ones.
- **Seeing the player is not enough. The floor for several metres round them must be visible too**, or nobody sees what attacks. Tall stone
  between the camera and the player, or right in front of the camera, fades by itself in these levels (`thin` in `js/props.js`). Look at every
  strip of floor north of a wall, an arch or a tower from the game camera.
- **What hangs, hangs high.** A lantern low under a tall arch is left in the air when the arch fades.
- **Nothing that looks like an objective stands near an objective.** An unlit candle stand next to an unlit lamp is a trap.
- **A way that is closed looks closed.** Stairs that nobody can climb are full of rubble.
- **Nothing hides the player.** On the sides towards the camera (south and east in most rooms) keep walls under 2 m, or open enough to see
  through. A vault is left out when the camera is above it; only its shadow stays.
- The floor of a fight stays free and quiet. Decoration keeps to the outer 3 m, and what is painted on the floor is low in contrast, so
  that warnings stand out.
- Marks on the floor must not pass for holes or for warnings: keep soot, dust and drops pale and soft.
- A line in the floor stops at a rose or a medallion and goes on behind it.
- **Wax on a floor is thin and quiet.** It lies flat in pools with a crisp rim, close to its candles, and it is grey where it is cold. Broad
  pale streams across a fighting floor are the first thing anybody sees, and they look like cloth or sand.
- One rose or medallion to a level or two, in the room that earns it. In every room they turn into a pattern.
- Bright orange and gold belong to flames, and to things the player can use.
- Hanging things hang outside the edge, not over the floor where the fight is, and throw no hard shadow on it.
- A secret looks like what is round it, with one small difference.

## Light

- **Dark first.** Set the night before the first candle: from the moon and the sky alone the floor is just readable and the walls are outlines. Then
  add flames, and leave the dark between them.
- **A candle lights what stands beside it**, two or three steps, and no more. If the pools of light of a room run into each other there are too many
  candles, not too few.
- **Compare numbers with the picture.** Scale both to the same size and compare how bright the middle, the darkest tenth and the brightest tenth
  are. "About the same" by eye is often half as bright again.
- The brightest place of a room is where the player should go.
- Player, enemies and warnings still stand out in the darkest corner.
- **A dark room still has one small light in it**: an ember, a lantern, a single candle. A corner that is only black looks unfinished.
- **The hero asset lights its own room.** The floor and the walls round it are brighter than those round ordinary candles.

## Size

- **Measure the room in the picture with the figure in it**, or with a door, before you build. Rooms drawn on a plan tend to come out twice as large as
  in the painting, and then no amount of detail fills them.
- **Walls near the player make a room.** In the middle of an indoor arena at least one wall, arcade or step shows at the edge of the game camera. 30 to
  50 m across is enough for a fight.
- Two sides of a hall that run towards the goal pull the player along. Sides that run away from it make the room feel open.

## Models

- Keep the proportions of a model: one scale for all three directions.
- Only what holds a flame glows. Ruins next to a bright tower are ordinary stone, lit by it.
- Match the stone. A model next to a wall has the colour and the size of grain of that wall.
- Wax clings: it runs down what it stands on and gets wider towards the floor. No free rods.
- Beside a concept picture, compare in this order: the outline, the proportions, light and dark, then detail.
- `fov` in a camera shot is measured from top to bottom. Work it out from the height of the picture, not from its width.
- **Look at a model alone first**, in plain grey light, from the front, both sides, the back and close up. In a dark room a cape that looks
  like an umbrella, or a hand that touches no sleeve, stays hidden until somebody walks up to it.
- **Folds need shading as well as shape.** By candlelight cloth in stone looks smooth unless the hollows are darker than the ridges. Set it
  per corner of the model (`tone` in `js/halls/saint.js`).

### Hero assets

Every level has one to three pieces that its pictures are about: the candle tower, the great taper on its lotus, the gate. These are
**hero assets**, and they are built to the standard of a big-budget (AAA) game. The rest of the level is there to lead the eye to them.

- **Start from the turnaround.** If there is a sheet in `concept-art/props` or in the folder of the level, build from it, and check the
  front, the side, the back and the top against it one at a time. Look for a finished model in `js/mesh` first: it may be there already.
- **Three sizes of shape.** The outline reads from across the room. The middle shapes (steps, petals, mouldings, folds) read from the game
  camera. The small ones (chips, seams, drips, dents) reward whoever walks up to it. If one of the three is missing, it is not finished.
- **Real edges.** No hard corner of 90 degrees: everything has a bevel or a worn edge that catches the light. Round things have enough sides
  that no corner shows in their outline.
- **Real geometry where the light or the outline changes**, a normal map for everything smaller than about 2 cm.
- **It tells what happened to it.** Wax has run where wax would run, metal is worn where hands touched it, soot sits over the flame, dirt
  lies in the hollows. Damage has a cause.
- **It joins its surroundings.** Wax goes on over the steps and the floor, dust and chips lie round its foot, and its light lies on the stone
  next to it.
- **Nothing repeats on it.** No two drips, petals or candles are the same. Turn, scale or bend each a little.
- **It keeps to a budget.** Up to about 150,000 triangles for the largest piece of a level, 40,000 for one of the size of a person, and a
  simpler model for far away. Everything else in the room gets by with much less. One material for each kind of surface, not for each part.
- **It is judged alone and in place:** once by itself from four sides beside the sheet, and once from the game camera in the finished room.

### PBR materials

Every surface has physically based (PBR) materials, made with `pbr()` in `js/gfx.js` or, for a painted surface, `stone()` in
`js/terrace_parts.js`. A plain colour is not a finished surface.

| Map | What is in it | Common mistakes |
| --- | --- | --- |
| Base colour | Only the colour of the thing itself, between about 50 and 240 in sRGB. The dark of old grime is fine | Light, shadow or a glow painted in. Pure black or pure white |
| Normal | Joints, chisel marks, cracks, pores, drips. `relief()` makes it from the painting | Too strong, so that stone looks like foil. Dents that stand out because the direction is wrong |
| Roughness | Where it is polished and where it is dull. `relief()` keeps this in the fourth channel of the normal map, or give a `roughnessMap` | One value for the whole surface. This is what makes things look like plastic |
| Metalness | 0 for stone, wax, wood and cloth, 1 for bare metal. In between only for dirt or a worn edge | Half metal. Bronze whose colour is brown paint |
| Occlusion | Soft dark in joints and under ledges. Only the light of the sky is weakened by it | Painted into the base colour as well, so that it counts twice |

- Roughness to start from: dry limestone 0.85 to 0.95, worn flags 0.6 to 0.75, polished brass line 0.3 to 0.4, old bronze 0.4 to 0.6, iron 0.6 to
  0.75, set wax 0.35 to 0.5, wet wax 0.1 to 0.2, wood 0.7 to 0.85.
- **The same detail everywhere.** About 256 pixels to the metre on what the player walks past, 512 on a hero asset, 64 on what is far away. A sharp
  prop on a blurred floor looks wrong, and so does the other way round.
- **Textures do not show their seams or their repeat.** Lay a second, larger pattern of stains over a texture that repeats, and turn or shift it from
  stone to stone.
- **Wax lets light through.** It is brightest a hand's width under the flame, amber where it is thin, and pale grey where it is cold.
- Only a flame, and wax or glass right beside it, gives off light of its own. Everything else is lit.
- Look at each material under moonlight and under candlelight, from straight above and from a low angle. Roughness shows only from low down.
- Textures are square, at most 1,024 pixels, or 2,048 for a hero asset. The game also runs on phones.

## How to work

1. Read the plan and the note of every room, and look at the pictures in its folder.
2. Lay the routes, bay lines and big shapes. [Check alignment](#align-the-greybox-before-dressing-it) from overhead, then run the fit tests.
3. Walk every approach in both directions. Compare the player view with the painting, watch a full cycle of each mechanism and check
   clearance at the narrowest point. Capture the gate, landmark and exit from both sides. Fix the geometry before adding detail.
4. Let somebody who did not build it do the same. Fix, take the same pictures again, and compare.
5. When something looks wrong that the test did not find, add a check for it to `js/halls/fit.js`, and a line here.

### Review the Waxworks and The Last Wick in Explore

Run these from the root with Playwright and Chrome installed. The tool serves the game locally. Use `--stage=waxworks` for the other workshop.

    node tools/hall-review.mjs --stage=last-wick --bench --profile
    node tools/hall-review.mjs --stage=last-wick --route --verify
    node tools/hall-review.mjs --stage=last-wick --grid --verify

The first run takes the room views, turns the main props under neutral lighting and records the rendering cost of each view.
The Last Wick keeps the props separate. The Waxworks batches them with each room, so the tool builds a sample of the cauldron,
crane, sluice gate and kiln on a separate bench. Check the solid parts there and the flowing wax and fire in the room views.
The second takes pictures along every passage with the play camera. Both runs with `--verify` use the game controls to open the
curtain or strike the flue panel before taking pictures. Omit `--verify` to check the closed door.

The grid run saves pictures wherever it detects the green outline of an obscured player. Check those by eye, starting with the largest
`occluded` counts in `shots.json`. A few pixels at a boot can be a stair tread. Pictures and measurements go under `handover/<stage>/`.
Set `CAPTURE_DIR` to keep comparisons in separate folders and `CAPTURE_WIDTH` and `CAPTURE_HEIGHT` to check another screen shape.

### Review the Garden of Eclipses in Explore

The twelve walks use the same plans and collision shapes as the editor. Explore adds the finished models in
[`js/halls/garden/made/`](../js/halls/garden/made/). The editor and the model exports keep the survey geometry.

    node --test tests/garden_made.test.js
    node tools/hall-review.mjs --realm=garden --stage=sundial --pair --desktop 8 9
    node tools/hall-review.mjs --realm=garden --stage=cuttings --route --verify
    node tools/hall-review.mjs --realm=garden --stage=behind-the-veil --pair --desktop 7

Check that the two shadow tips meet on the dial in the play view. From the next stop, look through the arch towards
the Citadel. In the Cuttings, the grille should be visible from below and clear the camera above the crossing.
In the last court, look for the iris in the pool. Paired shots use touch settings by default. Add `--desktop` to see
live reflections on supported hardware. Use `--verify` with `--route` or `--grid` to strike the secret gate and walk
through it before taking pictures. The lock should disappear with the doors and leave the stonework standing.
