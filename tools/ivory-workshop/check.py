"""Reopen a workshop using Blender 4.3 and audit the delivered data, including working pivots."""

import math
from pathlib import Path
import sys

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector


def close(a, b):
    assert abs(a - b) < 0.0001, (a, b)


def check_materials():
    sheets = [im for im in bpy.data.images if im.source == "FILE"]
    assert len(sheets) == 7
    assert all(image.packed_file and image.packed_file.size > 0 for image in sheets)
    for image in sheets:
        assert min(image.size) >= 1
        assert len(image.pixels) == 4 * image.size[0] * image.size[1]
    assert not bpy.data.libraries
    assert not any(t.use_module for t in bpy.data.texts)
    for mesh in bpy.data.meshes:
        if "Tint" not in mesh.color_attributes:
            continue
        assert mesh.uv_layers.active.name == "Paint"
        assert mesh.color_attributes.active_color.name == "Study"
        assert len(mesh.attributes["Polish"].data) == len(mesh.loops)
        assert mesh.materials[0].use_nodes
        assert mesh.has_custom_normals
        pos = np.empty(3 * len(mesh.vertices), np.float32)
        mesh.vertices.foreach_get("co", pos)
        assert len(pos) and len(mesh.polygons) and np.isfinite(pos).all()
        assert not mesh.validate(verbose=False), mesh.name
    print("Packed maps, UV seams, paint layers and topology passed")


def check_rigs(scene):
    bpy.context.window.scene = scene
    scene.frame_set(1)
    objects = list(scene.objects)
    sockets = [o for o in objects if o.get("Piece") == "Ember"]
    assert len(sockets) == 153
    for fire in sockets:
        assert fire.parent.get("Piece") in {"Censer", "Brazier"}
        bulbs = [item for item in fire.parent.children if item.type == "LIGHT"]
        assert len(bulbs) == 1
        assert (bulbs[0].matrix_world.translation - fire.matrix_world.translation).length < 1
    assert len([o for o in objects if "Room size (m)" in o]) == 27
    assert len([o for o in objects if "Width (m)" in o]) == 32
    arrival = [m.camera for m in scene.timeline_markers]
    for lens in arrival:
        pos = lens["Place walker at"]
        a, b, d = world_to_camera_view(scene, lens, Vector(pos))
        assert abs(a - 0.5) < 0.005 and 0.05 < b < 0.5 and d > 0
    grilles = [o for o in objects if "grille" in o.get("Piece", "")]
    gates = [o for o in objects if " leaf" in o.get("Piece", "")]
    assert (len(grilles), len(gates)) == (3, 2)
    for ob in grilles + gates:
        assert ob.animation_data and len(ob.animation_data.drivers) == 1
        drv = ob.animation_data.drivers[0].driver
        assert drv.is_valid and drv.is_simple_expression
        ctrl = drv.variables[0].targets[0].id
        close(ctrl["Open"], 0)
        rest = ob.rotation_euler.z
        checkpoint = 181 if ob in gates else 115 + (int(ctrl.name[5]) - 1) * 10
        scene.frame_set(checkpoint)
        amount = 0.5 if ob in gates else 1
        close(ctrl["Open"], amount)
        close(math.degrees(ob.rotation_euler.z - rest), ob["Travel in degrees"] * amount)
        scene.frame_set(1)
    moving = [o for o in objects if o.get("Piece") in {"beam", "left pan", "right pan"}]
    assert len(moving) == 6
    for ob in moving:
        assert len(ob.animation_data.action.fcurves[0].keyframe_points) == 288
    for frame in (1, 64, 117, 175, 193, 247, 288):
        scene.frame_set(frame)
        for ob in moving:
            if "pan" in ob["Piece"]:
                close(ob.matrix_world.col[2].to_3d().normalized().z, 1)
        if frame >= 193:
            for leaf in gates:
                close(abs(leaf.rotation_euler.z - math.pi), math.pi / 2)
    scene.frame_set(1)
    print("Twelve arrivals, three grilles, two gate leaves and both balances passed")


def check_scenes(scenes):
    counts = [12, 12, 12, 15, 90, 12]
    fixtures = [1, 25, 49, 73, 97, 115, 145, 169, 181, 193, 239, 286]
    for scene, count in zip(scenes, counts, strict=True):
        bpy.context.window.scene = scene
        assert scene.unit_settings.system == "METRIC" and scene.unit_settings.scale_length == 1
        assert scene.render.fps == 24 and len(scene.timeline_markers) == count
        marks = sorted(scene.timeline_markers, key=lambda m: m.frame)
        assert len(set(m.camera for m in marks)) == (8 if scene == scenes[-1] else count)
        for i, mark in enumerate(marks):
            assert mark.frame == (
                fixtures[i] if scene == scenes[-1] else i * (4 if count == 90 else 24) + 1
            )
            assert mark.camera and mark.camera.name in scene.objects
        for i in (0, count // 2, count - 1, 0):
            mark = marks[i]
            scene.frame_set(mark.frame)
            assert scene.camera == mark.camera, (scene.name, i, scene.camera.name)
        print(scene.name, count, "camera markers")
    master, survey, maquettes, desk, drawings, study = scenes
    # In plan the gatehouse roof would otherwise hide both leaves.
    pair = next(
        o.instance_collection for o in study.objects if o.name.startswith("Linked · Source · Cut · 08")
    )
    parts = [o.get("Piece") for o in pair.objects if o.type == "MESH"]
    assert len(parts) == 4 and parts.count("08 · gate tower") == 2 and "08 · portal" not in parts
    assert not any(
        o.visible_get(view_layer=survey.view_layers[0]) for o in survey.objects if o.get("Group") == "Vault"
    )
    assert sum("Clear diameter (m)" in o for o in survey.objects) == 12
    for layer, n in ((maquettes, 12), (desk, 15), (drawings, 15), (study, 8)):
        assert sum(ob.instance_type == "COLLECTION" for ob in layer.objects) == n


def check_assets(assets, previews):
    assert len(assets) == 15
    for model in assets:
        assert model.asset_data.description and len(model.asset_data.tags) >= 3
        assert min(model["Width, height, depth (m)"]) > 0
        if previews:
            assert model.preview and min(model.preview.image_size) > 0, model.name
        mesh_objects = [o for o in model.objects if o.type == "MESH"]
        assert len(mesh_objects) > 0
        for ob in mesh_objects:
            assert ob.parent and ob.parent.name in model.objects
    assert len(set(assets)) == 15
    # Append the door kit into an empty file. This catches missing
    # controls that could otherwise be supplied by the master scene.
    door = next(a.name for a in assets if "Great doors" in a.name)
    src = bpy.data.filepath
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with bpy.data.libraries.load(src, link=False, assets_only=True) as (available, requested):
        assert door in available.collections
        requested.collections = [door]
    model = requested.collections[0]
    scene = bpy.context.scene
    scene.collection.children.link(model)
    scene.frame_set(193)
    leaves = [ob for ob in scene.objects if " leaf" in ob.get("Piece", "")]
    assert len(leaves) == 2
    for leaf in leaves:
        close(abs(leaf.rotation_euler.z - math.pi), math.pi / 2)
    assert len(scene.objects) < 12
    print("Fifteen reusable assets and an independent door import passed")


def check(path, previews):
    bpy.ops.wm.open_mainfile(filepath=str(path), use_scripts=False)
    scenes = sorted(bpy.data.scenes, key=lambda s: s.name)
    assert bpy.context.scene == scenes[0]
    assert "START HERE · The Ivory Throne" in bpy.data.texts
    check_materials()
    check_rigs(scenes[0])
    check_scenes(scenes)
    check_assets([co for co in bpy.data.collections if co.asset_data], previews)
    print("Workshop passed", path.name)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :]
    check(Path(args[0]).resolve(), "--previews" in args)
