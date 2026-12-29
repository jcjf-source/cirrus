"""Open with Blender 4.3+ in background mode, or use the matching bpy package."""

import json
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))

from paints import Library
from palace import Palace
from lighting import room_lights
from survey import survey
from studio import cutaways
from bench import bench, thumbnails
from layout import layout
from fittings import fittings


def build(root, dest, previews=False):
    data = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    if data["version"] != 1 or len(data["stages"]) != 12:
        raise ValueError("Expected an Ivory Throne workshop export")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    lib = Library(root, data)
    palace = Palace(bpy.context.scene, lib)
    print(len(lib.meshes), "linked mesh data blocks", lib.faces, "faces")
    palace.check()
    room_lights(palace)
    survey(palace)
    cutaways(palace)
    desk = bench(palace)
    fittings(palace)
    if previews:
        thumbnails(desk, root / "thumbs")
    layout(palace)
    bpy.context.preferences.filepaths.save_version = 0
    if dest.suffix != ".blend":
        raise ValueError("Supply a .blend file name")
    dest.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(dest), compress=True, relative_remap=False)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :]
    previews = len(args) == 3 and args[-1] == "--previews"
    if previews:
        args.pop()
    if len(args) != 2:
        raise SystemExit("After -- supply an extraction directory and output.blend")
    build(*[Path(a).resolve() for a in args], previews=previews)
