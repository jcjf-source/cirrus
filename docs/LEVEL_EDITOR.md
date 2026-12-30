# Cirrus level editor

Run `npm run editor` from the project root to start the [editor](http://localhost:8001/editor.html) and open it in your browser. On a Pages build, open the site’s `js/editor/` directory. Everything runs in the browser. The campaign, crew and authored game maps stay separate.

## First session

The first visit opens a working copy of **The Waxworks** with the receiving hall selected. The example has 13 rooms, a 412.6 m span from start to exit and a 466 m main route. Press **F** to see all of it. **Outline** lists rooms, paths and objects. Search by name, type or note, then select a result to focus it.

Choose **New** to start with a blank grid or a fresh Waxworks template. To experiment on a copy of your own work, open the menu beside the project name and choose **Save a copy**. On a phone the same menu contains New, Open, Export, the art gallery and the quick guide.

1. Drag with **Room** or click to place a 42 × 36 m room. Select a rectangle, oval or octagon above the canvas. With **Freeform**, click each corner and close on the first point or press Enter. Backspace undoes a corner.
2. Select a room to drag, resize, rotate, rename or enter exact dimensions. **Edit corners** turns any room into an editable polygon. Pull a plus handle to insert a corner. Select a corner and press Delete to remove it.
3. Drag **Corridor**, **Bridge** or **Stairs** from one room to another. You can also click both ends. Endpoints inside a room move with it. Drag an end to reconnect it, or hold Alt to leave it loose. Mark each path as main, shortcut or secret.
4. Set the room elevations. Drawing stairs between two linked, level rooms raises the destination by 3 m. Adjust either height in the inspector. A change to a linked landing affects all its approaches.
5. Draw a **Wall** to divide floor space. A **Door** snaps to the wall and cuts an opening. A partition with both ends inside one room follows that room. **Reserve area** marks the footprint of an architectural feature. Turn off **Blocks movement** for a passable area.
6. Place **Start** and **Exit** to measure the real span. Add enemy packs, a boss, treasure and notes. Select a pack to choose its type, count and spread. Placing Start or Exit again moves the existing marker.
7. Add notes to any item. Under **Reference art**, use the image button for the Waxworks studies or **Add** for your own images. Drop images on the drawing with an item selected. Click a thumbnail to inspect it.

## Check the scale

The status bar shows the straight-line distance and estimated main route. Aim for **400–500 m end to end**. Open **Checks** to see the shortest route including side passages. Route estimates follow the connection centres and include slopes. Obstacles may require a longer walk.

For combat, set a target diameter in a room's inspector. The clear diameter measures the unobstructed circle about the room's interior centre. The access check samples floor space from the start, accounting for the player's radius, walls, doors and solid reservations. Select a warning to inspect that item. Test narrow or diagonal passages by walking them.

## Playtest

**3D Playtest** starts at the player marker, falling back to the first usable floor. **Play from here** starts on a selection. Right-click a point in the plan for a precise start. In 3D, use the room menu or click the minimap to visit a different area, even a disconnected one.

The player uses the game's gladiator, normal running speed and dodge travel. The paving grid is one metre, with brass divisions every five metres. The test measures ground distance and elapsed game time from first movement. **Game view** switches to the standard combat camera angle. **Combat** enables simplified melee practice with the pack sizes and enemy profiles in the plan. These fights test spacing. Campaign progression, full boss mechanics, rewards and finished architecture stay outside the editor.

| Action | Control |
| --- | --- |
| Move or sprint | WASD or arrows, hold Shift to sprint |
| Look or zoom | Drag the view or scroll |
| Dodge or attack | Space to roll, E or click to strike in combat |
| Change camera, toggle combat, restart | C, T, R |
| Focus the current room or path in the editor | Edit here or F |
| Return with a note at the player's feet | Pin note or N |
| Return to the original plan view | Esc or Back to editor |

On a touch screen, use the left pad, drag the view to orbit, pinch to zoom and tap the action buttons. In the editor, pinch or drag with two fingers and use the sliders button for the inspector.

## Drawing shortcuts

| Action | Control |
| --- | --- |
| Select, pan, measure | V, H, M |
| Pan temporarily, zoom | Space and drag, middle drag, scroll |
| Fit the plan, focus selection | F, period |
| Grid, snap, temporarily ignore snapping | G, X, hold Alt |
| Select several | Shift-click, or drag an enclosing box |
| Nudge | Arrows, hold Shift for five steps |
| Room, freeform, corridor, bridge, stairs | R, P, C, B, S |
| Wall, door, reserve area | W, D, A |
| Start, enemies, boss, treasure, exit, note | 1, 2, 3, 4, 5, N |
| Undo, redo, duplicate, save | Ctrl Z, Ctrl Shift Z, Ctrl D, Ctrl S |
| Playtest, guide, cancel | F5, ?, Esc |

Use Command in place of Ctrl on a Mac.

## Save and share

**Saved** means stored in this browser on this site. Reopening that address restores the latest project. Other devices, other preview addresses and private browser sessions have separate storage. If you see **In tab only**, export before closing the tab. **Open** switches between saved projects. **Import plan** or dropping a `.cirrus.json` file onto the editor opens a new copy.

**Export** downloads the editable plan. Send this file for modelling, or keep it in [`plans/`](../plans/README.md), where `npm run plan` checks and draws it. It contains the geometry, markers, placement rules, notes and your embedded images. Built-in art uses gallery keys. **Export map** creates a PNG of the whole drawing with the visible layers and a scale bar.

### Modelling coordinates

- A `cirrus-plan` version 1 document has a name, notes and an `items` array. Each item has its own ID, name, notes and references.
- Plan `x` is east and `y` is south. In the game these correspond to X and Z. The inspector shows north as negative plan `y`. Elevation is world Y. Units are metres. Positive rotation is clockwise in the plan.
- Rooms use centre, width `w`, depth `h`, angle and elevation `level`. Freeform points and optional anchors are local fractions of the box, measured from its centre before rotation.
- An endpoint with a `room` ID uses the same local fractions. Loose endpoints use world metres. The linked room's elevation takes priority. Marker positions are absolute, with a `parent` ID for movement with a room.
- The editor models one walkable surface per horizontal position. It supports elevation changes along paths. Avoid placing one route directly over another at different heights. Red seams indicate incompatible adjacent heights.
- The plan compiler in [floor.js](../js/editor/floor.js) resolves the same geometry for drawing, access checks and playtesting. [plan.js](../js/editor/plan.js) maps the built-in art keys. Run `node --test tests/level_editor.test.js` to check the model and movement.
