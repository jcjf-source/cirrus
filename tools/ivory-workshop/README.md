# Ivory Throne workshop

[Walk the palace](../../docs/realms/IVORY-THRONE.md) in a normal Cirrus checkout. The following optional tools export the existing scenery, make editable Blender assets, photograph the rendered game and assemble the review files. Keep the output directory outside the game. All paths below start at the repository root.

## Make the playable walk

Only Node 22 or newer and the checkout are needed for the single-file walk. From the Cirrus repository root, run

```sh
node tools/ivory-workshop/visit/build.mjs ../Cirrus-Ivory-Throne-Walk.html
```

Open the generated HTML in a browser with WebGL 2. Choose a traveller and **From the threshold** to walk the full length of the hall. The title uses the [in-game crown view](visit/cover.webp). Pass a different WebP as a second argument to replace the cover. The steps below are for the editable models, images and other editions.

## Opening the Blender file

The workshop was built with Blender 4.3 and checked in Blender 4.3.2 with script execution off. Materials, seven texture sheets, camera marks, animation data and the text **START HERE · The Ivory Throne** are packed into the file. No add-ons or external art folder are needed to open it.

| Scene | What to do |
|---|---|
| 01 · The palace | Use the timeline marks to move between the 12 arrivals. The detail cameras show the 38 close views. Select a room origin to move its contents together. |
| 02 · Survey | Use the 12 exterior cameras or look through the lifted vaults. Toggle the room outlines, 33 m clearings, bridge widths, altar, loose sword and 1.8 m figures in the Outliner. The guides are excluded from final rendering. |
| 03 · Cutaways | Each camera shows a room in isolation, with the near wall removed. The rooms share their geometry with the installed palace. |
| 04 · Assemblies | Each collection is also a reusable asset with a base origin. In the Asset Browser choose **Current File**. Use **Make Single User** on the mesh before changing just one copy of a carving. |
| 05 · Turnarounds | The six views of each piece start 24 frames apart and change every four frames. The drawing exporter holds the mechanism still while changing cameras. |
| 06 · Fittings | Compare the guards at 1, 25 and 49, the shared pier at 73, the grille at 97 and 115, and the rear clamps at 145. Step through 169, 181 and 193 for the doors. Frames 239 and 286 show opposite limits of the balance. |

The colour layer **Study** supplies the fast solid preview. Use **F12** for Cycles materials. The game renders its own sky, weather, player and realtime surface effects. The studio cameras use a separate light rig. The mesh origins, ornament, UVs and moving parts are shared.

## Export the live assets

Node 22+, Chromium, Playwright and Python 3.11 with the matching Blender module are sufficient for the export. The example uses Bash. On a machine with Chromium already installed, set `CHROME` to its executable in place of the browser installation command.

```sh
WORK="$(pwd)/../ivory-work"
mkdir -p "$WORK"
npm install --prefix "$WORK/browser" playwright@1.62.1 three@0.170.0
export NODE_PATH="$WORK/browser/node_modules"
"$WORK/browser/node_modules/.bin/playwright" install chromium
node tools/ivory-workshop/extract.cjs "$WORK"

python3.11 -m venv "$WORK/venv"
PY="$WORK/venv/bin/python"
"$PY" -m pip install bpy==4.3.0 numpy==1.26.4
BLEND="$WORK/Cirrus-Ivory-Throne.blend"
"$PY" tools/ivory-workshop/build.py -- "$WORK" "$BLEND" --previews
"$PY" tools/ivory-workshop/check.py -- "$BLEND" --previews
"$PY" tools/ivory-workshop/schedule.py -- "$BLEND" "$WORK/schedule.json"
```

On systems with a compatible Blender installation, the Python commands can also run as `blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python tools/ivory-workshop/check.py -- "$BLEND" --previews`, substituting the script and arguments as appropriate. The preview option renders the 15 Asset Browser thumbnails. Omit it on both build and check to skip them.

The extractor intercepts its own browser requests and serves local project files. It uses the same room builders as Explore, before render batching. Its manifest includes 5,110 placements, 401 source meshes, 12 material descriptions and 153 flame/light pairs. The Blender library shares 374 mesh data blocks. Keeping only the full-detail version of a distance variant avoids drawing it twice.

The checker opens the saved file again, audits the maps, topology, camera projections, keyframes, controls and thumbnails, then imports the doors into an empty file to check their dependencies. The schedule measures actual transformed vertices and includes extrema between keyed hinge angles.

## Import an individual model

The fifteen GLB files use the plate filenames and open independently. To export them from the saved Blender file, use Blender 4.3 with its built-in glTF support or the matching Python package.

```sh
"$PY" tools/ivory-workshop/components.py -- "$BLEND" "$WORK/models"
"$PY" tools/ivory-workshop/check_components.py -- "$BLEND" "$WORK/models"
```

For a short check, add `--only A 08 C` to both commands. Each piece has a floor-level root, faces +Z in glTF and keeps its part origins. All textures are embedded. The importer can use the root’s `installedBearing` in degrees and each child’s `sourceObject` to locate the corresponding record in the drawings. Enable vertex colours and world reflections. The portable materials approximate the Cycles master’s per-corner polish with bands of roughness and metal.

The exporter samples the grille in 05, the balances in 07 and C and the double doors in 08 at 24 Hz. Each mechanism starts at time zero in its own file. To drive the leaves in the game, the hinge nodes retain their base positions and signed `degrees` of travel. The checker opens each GLB in an empty scene and compares the unique vertex positions, face counts, extents and complete sequence of world transforms against the Blender source.

## Capture the walk

```sh
for set in arrivals details landings portraits
do
  node tools/ivory-workshop/capture.cjs "$WORK/walk" "$set" --resume
done
```

The four sets make 24 arrivals and overlooks, 38 close views, 15 other landings, two extra door positions and 18 portrait views. Frames come from the WebGL canvas. The desktop viewport is 1920 × 1080. The touch viewport is 390 × 844 at double density. Use `--software` on a headless machine without a GPU. This can be much slower. To remake one set for a single room, add its slug after the set name and omit `--resume`.

```sh
node tools/ivory-workshop/capture.cjs "$WORK/walk" details citadel
```

## Render the studio plates

```sh
render_plates() {
  "$PY" tools/ivory-workshop/render.py -- "$BLEND" "$WORK/plates" "$@" --skip-existing
}
render_plates cutaways --width 1920 --samples 26
render_plates assemblies --width 1920 --samples 22
render_plates fittings --width 1920 --samples 22
render_plates turnarounds --width 1152 --samples 13
render_plates paper --width 1152 --samples 13
```

The first four series provide 131 images. The last series supplies alternate camera widths for the construction sheets so all four orthographic views share one metre scale. It leaves the full-detail plan cameras in the gallery. With limited memory, run one series at a time. Add `--threads 2` to limit CPU threads, or `--only 8` to check one plate. Every series writes a JSON camera index. Rebuild into a fresh folder after changing geometry, or omit `--skip-existing` to replace old renders.

## Assemble the review files

Install ImageMagick with WebP support for the folio, the PDF photographs and the compact drawing set. Use `MAGICK` to select a different executable. The builder caches derived WebP copies under `$WORK/webp`. The PNGs remain at full resolution.

```sh
node tools/ivory-workshop/sheets/build.mjs "$WORK" "$WORK/stage-turnarounds" --print
node tools/ivory-workshop/sheets/review.mjs "$WORK/stage-turnarounds" "$WORK/review"
node tools/ivory-workshop/folio/build.mjs "$WORK" "$WORK/Cirrus-Ivory-Throne.html"
node tools/ivory-workshop/table/build.mjs "$WORK" "$WORK/Cirrus-Ivory-Throne-3D.html"
node tools/ivory-workshop/visit/build.mjs "$WORK/Cirrus-Ivory-Throne-Walk.html" "$WORK/webp/walk/causeway/crown.webp"
```

- **stage-turnarounds** contains 15 landscape PNGs at 3200 × 2000, a Markdown index and CSVs for parts, room placements and landings. Add plate IDs such as `A 01 08` after the output directory for a partial proof. A full run also writes the index.
- **review** pairs the same register with fifteen 3200 × 2000 WebP copies. The links above the register are relative to `docs/realms/ivory-throne/` in this repository.
- **Cirrus-Ivory-Throne.html** is a self-contained still gallery with a clickable plan. Use the arrow keys, **F** to enlarge, **M** for the map and the information button for the local game address. Use **C** to compare two views. The twenty-one pairs cover the guards, the moving fittings, floor recognition and sightlines in portrait. Each picture can be saved separately.
- **Cirrus-Ivory-Throne-3D.html** is a model viewer. It uses the [individual GLB files](#import-an-individual-model), the assembly plates, the manifest and the schedule. The build uses the Three.js 170 add-ons with the game’s copy of Three. Shared images are stored once. **Save GLB** restores an entire assembly, including its textures, even when a single part is on display.
- **Cirrus-Ivory-Throne-Walk.html** contains a silent WebGL 2 visit with three travellers, twelve starting stages and a threshold start. Download the file and open it in a current browser with hardware acceleration. **Map → Guide me** gives directions on foot. The page has a private in-memory store and needs no game server.

### Inspect an assembly

Choose a thumbnail or use the arrow keys. Drag to orbit, pinch or scroll to zoom, and right-drag to pan. Select any piece in the model or the **Inspect** menu to work on that part alone. Its measurements are taken at the first frame and its pivot is given in assembly coordinates. **Show all parts** restores the full model.

In **08 · Great doors**, choose **Front**, then **Measure**. Put one point on each leaf. Drag the travel slider or play the clip. The points follow those surfaces in three dimensions. The reading is the distance between your two points. Use the [drawing register](../../docs/realms/ivory-throne/README.md) for the minimum clearance and complete swept bounds.

Use **M** to measure, **G** for the metre grid, **T** for the turntable, **F** to expand and **R** to reset the camera. The light slider turns the key light. The viewer needs WebGL 2 for interactive inspection. Without it, the studio photographs and model downloads remain available.

### Bind the construction book

The `--print` option above writes fifteen single-page PDFs to `$WORK/tmp/pdfs/sheets`. It preserves the plan symbols, type and fine dimension marks as vectors. Omit this flag if only the PNGs and records are needed. The optional binding step reads the live camera images, schedule, manifest and printed pages.

```sh
"$PY" -m pip install 'reportlab>=4' 'fonttools[woff]' 'pikepdf>=9'
"$PY" tools/ivory-workshop/sheets/book.py "$WORK" "$WORK/Cirrus-Ivory-Throne.pdf"
```

The 22-page PDF has a linked plan, a dimensional register, the facing test, all 15 drawings and three pages of comparisons. Select a numbered pennant on a drawing to return to the register or its floor plan to return to the palace map. The first number is the plate ID. The page number is in the heading. The binder checks the page sizes, outline and all 108 links.

### Choose a stage in all four editions

After building the three HTML editions and binding the book, create the opening page beside them. The second argument is the directory holding the four files. Keep the five filenames together when moving them or building a ZIP.

```sh
node tools/ivory-workshop/review/build.mjs "$WORK" "$WORK"
(
  cd "$WORK" || exit 1
  python3 -m zipfile -c Cirrus-Ivory-Throne-Review.zip "Start Here.html" \
    Cirrus-Ivory-Throne-Walk.html Cirrus-Ivory-Throne.html \
    Cirrus-Ivory-Throne-3D.html Cirrus-Ivory-Throne.pdf
)
```

Extract the entire folder. Open **Start Here.html** and choose a stage with its picture or the arrow keys. **Walk from here** selects that starting place before you pick a traveller. **Full walk** starts at the threshold. The other links go directly to the arrival photograph, the matching assembly and its page in the drawing book. Each opens in its own tab. PDF viewers that ignore the page link can use the printed page number.

Each HTML edition also works on its own. To link to a particular place, append a stage slug to the walk (`#audience-court`), a stage and camera to the gallery (`#audience-court/arrival`), or a plate number to the 3D viewer (`#08`). The game and the export tools can be updated independently of this optional opening page.

## Test the downloads

```sh
node tools/ivory-workshop/review/check.cjs "$WORK"
node tools/ivory-workshop/folio/check.cjs "$WORK/Cirrus-Ivory-Throne.html"
node tools/ivory-workshop/table/check.cjs "$WORK/Cirrus-Ivory-Throne-3D.html" "$WORK/models"
node tools/ivory-workshop/table/check.cjs "$WORK/Cirrus-Ivory-Throne-3D.html" "$WORK/models" --phone --restore
node tools/ivory-workshop/visit/check.cjs "$WORK/Cirrus-Ivory-Throne-Walk.html"
node tools/ivory-workshop/visit/check.cjs "$WORK/Cirrus-Ivory-Throne-Walk.html" --phone --restore --facing
node tools/ivory-workshop/visit/check.cjs "$WORK/Cirrus-Ivory-Throne-Walk.html" --hero gladiator --facing
```

These checks each load a single document in Chromium and reject outside requests. By default they simulate an isolated site. The opening page check follows the keyboard controls, checks 48 cross-references and tries thirteen screen sizes. The model and walk checks also accept `--local` on machines that allow Chromium to open `file:` pages. The gallery check decodes every image, follows all 27 plan links and tests comparison modes down to 320 pixels wide. The viewer check compares all 15 downloads byte for byte against the individual GLB files, plays the four mechanisms and checks the distance between two moving points. The shorter touch run also tests landscape and narrow screens. The visit check draws the threshold and Sorrel’s fastening in WebGL with persistent storage unavailable. It plots the route, holds the touch stick or S key through the moving doors and releases it on the seal. It then tests instant travel. The restoration check needs the WebGL context loss extension.

The Gladiator check loads every possible rare armour and weapon base, including the dynamically imported models and paintings. Use `--software` on a machine without a GPU. Add `--capture "$WORK/test"` for screenshots of the threshold, compass and fastening. With `--facing` the check also renders both sides of the same pair of knights, the shield nick, the throne, the armoury, the missing guard and the view back to the throne. The desktop check uses 1366 × 768 and `--phone` uses 390 × 844. Both run at one drawing pixel per viewport pixel.

## Maintenance

The game has no build dependency on this workshop. After changing a guard, install the pinned offline mesh tool with `npm --prefix tools ci --ignore-scripts`, regenerate the distance indices with `node tools/palace-guards.mjs`, then run `node tools/preload.mjs`. The `--check` flag on the guard tool verifies the generated file without rewriting it. See the [route and clearance checks](../../docs/realms/IVORY-THRONE.md#source-and-checks) before exporting new frames.
