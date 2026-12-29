"""Export one portable glTF 2.0 asset per drawing, using Blender's built-in exporter."""

from pathlib import Path
import argparse
import json
import struct
import math
import sys

import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
from paints import node


def field(items, property_name, width, dtype=np.float32):
    raw = np.empty(len(items) * width, dtype)
    items.foreach_get(property_name, raw)
    return raw.reshape(-1, width)


class Finishes:
    """Reduce the Cycles materials to portable metal/roughness surfaces."""

    def __init__(self):
        self.paints = {}
        self.shapes = {}

    def surface(self, src, band):
        key = src, band
        if key in self.paints:
            return self.paints[key]
        kind = src.name.split(" · ")[0]
        mat = bpy.data.materials.new(f"{kind} · {band + 1}")
        self.paints[key] = mat
        mat.use_nodes = True
        mat.use_backface_culling = False
        original = {n.label: n for n in src.node_tree.nodes if n.label}
        tree = mat.node_tree
        tree.nodes.clear()
        link = tree.links.new
        out = node(tree, "OutputMaterial", 510, 90)
        bsdf = node(tree, "BsdfPrincipled", 180, 90)
        link(bsdf.outputs[0], out.inputs["Surface"])
        inputs = bsdf.inputs
        inputs["Base Color"].default_value = (1, 1, 1, 1)
        metallic = band / 4
        inputs["Metallic"].default_value = metallic
        gloss = original.get("Roughness of stone and trim")
        if gloss:
            stone = gloss.inputs["To Min"].default_value
            edge = gloss.inputs["To Max"].default_value
            inputs["Roughness"].default_value = stone + metallic * (edge - stone)
        if "Colour atlas" in original:
            source = original["Colour atlas"]
            picture = node(tree, "TexImage", -835, 230, "Colour atlas")
            picture.image = source.image
            picture.extension = source.extension
            link(picture.outputs["Color"], inputs["Base Color"])
            if kind == "Guard":
                mask = node(tree, "Math", -283, 136)
                mask.operation = "GREATER_THAN"
                mask.inputs[1].default_value = 0.5
                link(picture.outputs["Alpha"], mask.inputs[0])
                link(mask.outputs[0], inputs["Alpha"])
        if "Carving relief" in original:
            texture = node(tree, "TexImage", -835, -232)
            texture.image = original["Carving relief"].image
            relief = node(tree, "NormalMap", -283, -232)
            relief.inputs["Strength"].default_value = (
                original["Stone pores"].inputs["Strength"].default_value
            )
            link(texture.outputs["Color"], relief.inputs["Color"])
            link(relief.outputs[0], inputs["Normal"])
        # Preserve local colour in COLOR_0. Add a little self-illumination
        # to the candles and glass without including any room lights.
        warm = {"Glass": (0.43, 0.28, 0.115), "Embers": (1, 0.30, 0.023), "Tapery": (1, 0.61, 0.19)}
        if kind in warm:
            inputs["Emission Color"].default_value = (*warm[kind], 1)
            inputs["Emission Strength"].default_value = 1
        return mat

    def shape(self, ob):
        original = ob.data
        if original in self.shapes:
            return self.shapes[original]
        src = ob.active_material
        mesh = original.copy()
        mesh.materials.clear()
        if "Tint" in mesh.color_attributes:
            # Bake the uniform multiplier into the carved surface's
            # linear vertex colours, leaving the image and UVs intact.
            tint = mesh.color_attributes["Tint"]
            v = field(tint.data, "color", 4)
            multiplier = next(n for n in src.node_tree.nodes if n.label == "Material colour")
            v[:, :3] *= np.asarray(multiplier.inputs[1].default_value)
            tint.data.foreach_set("color", np.clip(v, 0, 1).ravel())
            mesh.color_attributes.active_color = tint
            # The master stores metallic per corner. Core glTF can vary
            # this factor by image or material, so group faces by finish.
            assert len(mesh.loops) == 3 * len(mesh.polygons)
            value = field(mesh.attributes["Polish"].data, "value", 1).reshape(-1, 3).mean(axis=1)
            bands, index = np.unique(np.rint(value * 4).astype(int), return_inverse=True)
            for b in bands:
                mesh.materials.append(self.surface(src, int(b)))
            mesh.polygons.foreach_set("material_index", np.asarray(index, dtype=np.int32).ravel())
        else:
            assert "Study" in mesh.color_attributes and src.name.startswith("Embers")
            mesh.materials.append(self.surface(src, 0))
        self.shapes[original] = mesh
        return mesh


def travel(model):
    """Only export the active span of a mechanism, with its first sample at zero."""
    ranges = [
        ob.animation_data.action.frame_range
        for ob in model.objects
        if ob.animation_data and ob.animation_data.action
    ]
    if not ranges:
        return range(1, 2)
    return range(int(min(f.x for f in ranges)), int(max(f.y for f in ranges)) + 1)


def base(model):
    yaw = model["Installed bearing (deg)"]
    return Matrix.Rotation(-math.radians(yaw), 4, "Z") @ Matrix.Translation(-model.instance_offset)


def sample(model, parts, frames):
    # The source collections include all parents and drivers. Link just
    # the one assembly and evaluate its actual matrices in isolation.
    scene = bpy.data.scenes.new("Source poses")
    scene.collection.children.link(model)
    previous = bpy.context.window.scene
    bpy.context.window.scene = scene
    bpy.context.view_layer.update()
    local = base(model)
    samples = {ob: [] for ob in parts}
    for n in frames:
        scene.frame_set(n)
        bpy.context.view_layer.update()
        for ob in parts:
            samples[ob].append((local @ ob.matrix_world).decompose())
    bpy.context.window.scene = previous
    bpy.data.scenes.remove(scene)
    return samples


def key_pose(item, poses):
    item.rotation_mode = "QUATERNION"
    for prop, values in zip(["location", "rotation_quaternion", "scale"], zip(*poses), strict=True):
        if prop == "rotation_quaternion":
            for a, b in zip(values, values[1:]):
                if a.dot(b) < 0:
                    b.negate()
        setattr(item, prop, values[0])
        if np.ptp(np.asarray(values), axis=0).max() < 1e-6:
            continue
        for n, v in enumerate(values):
            setattr(item, prop, v)
            item.keyframe_insert(data_path=prop, frame=n)
    if item.animation_data:
        for curve in item.animation_data.action.fcurves:
            for k in curve.keyframe_points:
                k.interpolation = "LINEAR"


def prune(path):
    """Keep MikkTSpace for normal maps. Skip unused tangents, including
    the undefined one at the guard atlas pole, on plain colour surfaces."""
    data = path.read_bytes()
    assert data[:4] == b"glTF" and data[16:20] == b"JSON"
    end = 20 + struct.unpack_from("<I", data, 12)[0]
    asset = json.loads(data[20:end])
    assert data[end + 4 : end + 8] == b"BIN\x00" and len(asset["buffers"]) == 1
    assert not asset.get("skins") and not asset.get("extensionsRequired")
    refs = []
    for mesh in asset["meshes"]:
        for part in mesh["primitives"]:
            assert "targets" not in part
            mat = asset["materials"][part["material"]]
            attrs = part["attributes"]
            if "normalTexture" not in mat:
                attrs.pop("TANGENT", None)
                if "baseColorTexture" not in mat["pbrMetallicRoughness"]:
                    attrs.pop("TEXCOORD_0", None)
            refs.append((part, "indices"))
            refs.extend((attrs, key) for key in attrs)
    for clip in asset.get("animations", []):
        refs.extend((s, key) for s in clip["samplers"] for key in ["input", "output"])

    def compact(table, pointers):
        used = sorted({obj[key] for obj, key in pointers})
        remap = {old: i for i, old in enumerate(used)}
        for obj, key in pointers:
            obj[key] = remap[obj[key]]
        asset[table] = [asset[table][i] for i in used]

    compact("accessors", refs)
    values = asset["accessors"] + asset.get("images", [])
    assert all("sparse" not in row and "bufferView" in row for row in values)
    compact("bufferViews", [(row, "bufferView") for row in values])
    # Images and accessors may share a view. Copy each surviving view
    # verbatim once, preserving the four-byte GLB alignment.
    binary = bytearray()
    for view in asset["bufferViews"]:
        offset = end + 8 + view.get("byteOffset", 0)
        view["byteOffset"] = len(binary)
        binary.extend(data[offset : offset + view["byteLength"]])
        binary.extend(b"\0" * (-len(binary) % 4))
    asset["buffers"][0]["byteLength"] = len(binary)
    text = json.dumps(asset, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    text += b" " * (-len(text) % 4)
    header = struct.pack("<4sIII4s", b"glTF", 2, 28 + len(text) + len(binary), len(text), b"JSON")
    path.write_bytes(header + text + struct.pack("<I4s", len(binary), b"BIN\x00") + binary)


def export(model, folder, paint):
    label = model.name.removeprefix("Source · ")
    plate, title = label.split(" · ")
    dest = folder / (plate + "_" + title.lower().replace(" ", "_") + ".glb")
    pieces = sorted((ob for ob in model.objects if ob.type == "MESH"), key=lambda ob: ob.name)
    frames = travel(model)
    poses = sample(model, pieces, frames)
    previous = bpy.context.window.scene
    stage = bpy.data.scenes.new(title)
    stage.render.fps = 24
    stage.frame_start = 0
    stage.frame_end = len(frames) - 1
    bpy.context.window.scene = stage
    root = bpy.data.objects.new(label, None)
    stage.collection.objects.link(root)
    root["plate"] = plate
    root["installedBearing"] = float(model["Installed bearing (deg)"])
    root["metres"] = list(model["Width, height, depth (m)"])
    root["firstSourceFrame"] = frames.start
    for j, ob in enumerate(pieces, 1):
        item = bpy.data.objects.new(f"{plate}.{j:02d} · " + ob["Piece"], paint.shape(ob))
        item.parent = root
        item["sourceObject"] = ob.name
        item["piece"] = ob["Piece"]
        if "Travel in degrees" in ob:
            item["degrees"] = ob["Travel in degrees"]
        stage.collection.objects.link(item)
        key_pose(item, poses[ob])
    # Ensure the dependency graph contains the copies before frame 0.
    # Otherwise background exports can silently lose every transform.
    bpy.context.view_layer.update()
    stage.frame_set(0)
    bpy.context.view_layer.update()
    result = bpy.ops.export_scene.gltf(
        filepath=str(dest.resolve()),
        export_format="GLB",
        use_active_scene=True,
        export_yup=True,
        export_extras=True,
        export_vertex_color="ACTIVE",
        export_all_vertex_colors=False,
        export_tangents=True,
        export_skins=False,
        export_morph=False,
        export_animations=len(frames) > 1,
        export_animation_mode="SCENE",
        export_anim_scene_split_object=False,
        export_frame_range=True,
        export_anim_slide_to_zero=True,
        export_force_sampling=True,
    )
    if "FINISHED" not in result:
        raise RuntimeError(str(dest))
    prune(dest)
    bpy.context.window.scene = previous
    bpy.data.scenes.remove(stage)
    print(
        "COMPONENT",
        dest,
        len(pieces),
        "pieces",
        len(frames),
        "frames",
        dest.stat().st_size,
        "bytes",
        flush=True,
    )


def main(filename, directory, only):
    bpy.ops.wm.open_mainfile(filepath=str(filename.resolve()), load_ui=False, use_scripts=False)
    models = [c for c in bpy.data.collections if c.asset_data and c.name.startswith("Source · ")]
    assert len(models) == 15
    directory.mkdir(parents=True, exist_ok=True)
    if only and not set(only) <= {m.name.split(" · ")[1] for m in models}:
        raise ValueError("Use identifiers A, B, C or 01 through 12")
    library = Finishes()
    for model in models:
        if not only or model.name.split(" · ")[1] in only:
            export(model, directory, library)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("filename", type=Path)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--only", nargs="+", help="Drawing IDs such as A 01 08")
    main(**vars(parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])))
