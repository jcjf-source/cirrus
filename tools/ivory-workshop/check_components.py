"""Round-trip the GLBs in empty Blender scenes. Use Blender’s built-in glTF importer."""

import argparse
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from components import field, travel
from studio import direction


def geometry(mesh):
    raw = field(mesh.vertices, "co", 3)
    assert np.isfinite(raw).all() and len(raw)
    # Importers split edges on colour, UV and normal seams.
    return np.unique(raw, axis=0), len(mesh.loop_triangles)


def reference(model):
    label = model.name.removeprefix("Source · ")
    code, name = label.split(" · ")
    stem = code + "_" + name.lower().replace(" ", "_")
    frames = travel(model)
    axes = direction(model["Installed bearing (deg)"], 0).astype(float)
    # In the Blender scene the local front is -Y and vertical is +Z.
    local = axes[[0, 2, 1]]
    local[1] *= -1
    origin = np.array(model.instance_offset)
    s = bpy.data.scenes.new("Check " + label)
    s.collection.children.link(model)
    previous = bpy.context.window.scene
    bpy.context.window.scene = s
    bpy.context.view_layer.update()
    items = [ob for ob in model.objects if ob.type == "MESH"]
    checks = {ob.name: dict(geometry=geometry(ob.data), track=[]) for ob in items}
    for frame in frames:
        s.frame_set(frame)
        for ob in items:
            matrix = np.array(ob.matrix_world)[:3, :]
            matrix[:, 3] -= origin
            checks[ob.name]["track"].append(local @ matrix)
    bpy.context.window.scene = previous
    bpy.data.scenes.remove(s)
    return stem, (frames, checks, list(model["Width, height, depth (m)"]))


def verify(path, frames, checks, size):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.fps = 24
    result = bpy.ops.import_scene.gltf(filepath=str(path.resolve()), import_pack_images=True)
    assert "FINISHED" in result
    bpy.context.view_layer.update()
    assert all(im.packed_file for im in bpy.data.images if im.type == "IMAGE")
    items = [ob for ob in s.objects if ob.type == "MESH"]
    assert len(items) == len(checks)
    assert {ob["sourceObject"] for ob in items} == set(checks)
    assert bool(bpy.data.actions) == (len(frames) > 1)
    points = []
    s.frame_set(0)
    bpy.context.view_layer.update()
    triangles = 0
    for ob in items:
        title = ob["sourceObject"]
        source, n = checks[title]["geometry"]
        fresh, count = geometry(ob.data)
        assert n == count and len(ob.data.color_attributes) > 0, title
        assert np.allclose(source, fresh, atol=1e-6, rtol=0), title
        triangles += n
        m = np.array(ob.matrix_world)
        points.append(fresh @ m[:3, :3].T + m[:3, 3])
    all_points = np.vstack(points)
    assert abs(all_points[:, 2].min()) < 0.0002, path
    assert np.allclose(np.ptp(all_points, axis=0)[[0, 2, 1]], size, atol=0.0002, rtol=0), path
    error = 0
    for i in range(len(frames)):
        s.frame_set(i)
        for ob in items:
            title = ob["sourceObject"]
            expected = checks[title]["track"][i]
            delta = np.abs(expected - np.asarray(ob.matrix_world)[:3, :]).max()
            assert delta < 0.0002, (path, title, frames[i], delta)
            error = max(error, delta)
    print(
        "VERIFIED",
        path.stem,
        len(checks),
        "parts",
        triangles,
        "triangles",
        len(frames),
        "frames",
        "max transform difference",
        round(error, 8),
        flush=True,
    )


def main(filename, directory, only):
    bpy.ops.wm.open_mainfile(filepath=str(filename.resolve()), load_ui=False, use_scripts=False)
    models = [c for c in bpy.data.collections if c.asset_data and c.name.startswith("Source · ")]
    table = dict(reference(c) for c in models if not only or c.name.split(" · ")[1] in only)
    assert len(table) == (len(set(only)) if only else 15)
    for stem, args in table.items():
        verify(directory / (stem + ".glb"), *args)
    print(len(table), "GLB files checked")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("filename", type=Path)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--only", nargs="+", help="Drawing IDs such as A 01 08")
    main(**vars(parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])))
