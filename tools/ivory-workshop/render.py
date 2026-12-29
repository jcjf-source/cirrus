"""Render the studio plates and a scale key, without changing the saved blend."""

import argparse
import json
from pathlib import Path
import sys
import time

import bpy

STUDIES = {"cutaways": 3, "assemblies": 4, "turnarounds": 5, "fittings": 6, "paper": 5}
STEMS = {"assemblies": "assembly", "cutaways": "cutaway", "fittings": "fitting"}
SIDES = ("face", "right", "back", "left", "top", "under")


def plates(scene, kind):
    # Keep each object still during an orthographic series. Each camera
    # marker is four frames apart in the editor, so without this the two
    # leaves would open between the front and side views.
    marks = sorted(scene.timeline_markers, key=lambda m: m.frame)
    rows = [(m.camera, m.name, m.frame) for m in marks]
    scene.timeline_markers.clear()
    drawings = kind in {"turnarounds", "paper"}
    for i, (cam, name, first) in enumerate(rows):
        number = 1 + i // 6 if drawings else 1 + i
        side = SIDES[i % 6] if drawings else STEMS[kind]
        label = cam["Assembly"] if drawings else name
        if drawings:
            assert name.split(" / ")[-1].lower() == side
        stem = "%02d-" % number
        if kind == "paper":
            # A printed scale must be the same in plan and elevation. Keep
            # the detailed top/under plates for the browser. Re-render only
            # the narrower cameras used by the four-view sheet.
            start = i - i % 6
            span = max(c.data.ortho_scale for c, _, _ in rows[start : start + 6])
            if side in {"under", "left"} or abs(cam.data.ortho_scale - span) < 0.0001:
                continue
            cam.data.ortho_scale = span
            side += "-paper"
        yield number, label, cam, first - i % 6 * 4 if drawings else first, stem + side
        if number == 8 and side == "assembly":
            for frame, suffix in [(181, "half"), (193, "open")]:
                yield number, label, cam, frame, stem + side + "-" + suffix


def render(args):
    bpy.ops.wm.open_mainfile(filepath=str(args.blend.resolve()), load_ui=False, use_scripts=False)
    scene = next(s for s in bpy.data.scenes if s.name.startswith("%02d " % STUDIES[args.series]))
    bpy.context.window.scene = scene
    r = scene.render
    r.resolution_x, r.resolution_y = args.width, round(args.width * 9 / 16)
    if args.threads:
        r.threads_mode, r.threads = "FIXED", args.threads
    r.use_persistent_data = True
    scene.cycles.samples = args.samples
    scene.cycles.max_bounces = 3
    scene.cycles.filter_width = 1.29
    scene.cycles.use_adaptive_sampling = False
    args.directory.mkdir(parents=True, exist_ok=True)
    index = {}
    start = time.monotonic()
    for number, label, cam, frame, stem in plates(scene, args.series):
        scene.frame_set(frame)
        scene.camera = cam
        bpy.context.view_layer.update()
        dest = args.directory / (stem + ".png")
        row = dict(title=label, frame=frame, camera=cam.name, span=cam.data.ortho_scale)
        if args.series in {"assemblies", "turnarounds", "paper"}:
            part = bpy.data.collections["Source · " + label]
            row["size"] = list(part["Width, height, depth (m)"])
            row["bearing"] = part["Installed bearing (deg)"]
            row["origin"] = list(part.instance_offset)
        index[stem] = row
        if args.only and number not in args.only:
            continue
        if args.skip_existing and dest.exists():
            continue
        print("PLATE", stem, label, "at frame", frame, flush=True)
        r.filepath = str(dest.resolve())
        bpy.ops.render.render(write_still=True, scene=scene.name)
        assert scene.camera == cam and dest.is_file(), dest
        print("PLATE", stem, "OK", round(time.monotonic() - start, 2), flush=True)
    metadata = args.directory / (args.series + ".json")
    metadata.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("blend", type=Path)
    parser.add_argument("directory", type=Path)
    parser.add_argument("series", choices=STUDIES)
    parser.add_argument("--only", type=int, nargs="+", help="Plate numbers. A, B and C use 13, 14 and 15.")
    parser.add_argument("--width", type=int, default=1920)
    parser.add_argument("--samples", type=int, default=24)
    parser.add_argument("--threads", type=int)
    parser.add_argument("--skip-existing", action="store_true")
    render(parser.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
