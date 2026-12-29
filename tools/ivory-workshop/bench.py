"""Select the fifteen reusable assemblies directly from the populated rooms."""

import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

from palace import collection, camera, configure, marker
from studio import Studio, coordinates, direction


def select(palace, role, names, center=None, radius=None):
    room = next(r for r in palace.rooms if r["role"] == role)
    key = "r" + str(room["i"])
    chosen = []
    for name, obj in palace.items[key]:
        if name not in names:
            continue
        if center:
            delta = obj.matrix_world.translation - palace.anchors[key].location
            x, z = center
            if math.hypot(delta.x - x, -delta.y - z) > radius:
                continue
        chosen.append(obj)
    missing = names - {ob["Piece"] for ob in chosen}
    assert not missing, (role, missing)
    return chosen


def pieces(palace):
    balance = {"C · balance frame", "spindle", "beam", "left pan", "right pan"}
    plinth = "A · guard plinth"
    silk = "Mourning silk"
    guard = "Ivory guard"

    # (title, installed bearing, offset from face, elevation, live parts)
    def parts(*args):
        return select(palace, *args)

    yield (
        "01 · Vacant canopy",
        0,
        23,
        16,
        (
            parts("seat", {"01 · empty chair", "01 · canopy", "Pricket flames", "Tallow and chased brass"})
            + parts("seat", {silk}, (0, -19.78), 8.36)
        ),
    )
    yield (
        "02 · Muster stand",
        90,
        -25,
        18,
        parts("parade", {"02 · muster stand", plinth, guard}, (-22.5, 12), 3),
    )
    yield (
        "03 · Reliquary apse",
        180,
        -21,
        13,
        parts(
            "chapel", {"03 · lancet", "03 · glass", "03 · reliquary", "travelling altar", "altar flames"}
        ),
    )
    yield "04 · Standard fan", 142, 19, 13, parts("fan", {"04 · standard fan"}, (-14, 18), 1)
    yield (
        "05 · Blade screen",
        90,
        23,
        11,
        parts(
            "blades",
            {
                "05 · blade screen",
                "05 · swinging grille",
                silk,
                "Iron lattice",
                "Longsword",
                "Arming sword",
            },
            (-22, 8),
            7.15,
        ),
    )
    yield (
        "06 · Tilt rail",
        90,
        -24,
        19,
        parts("lists", {"06 · rail and drapes", "06 · judge box"}, (-20.6, -10.7), 3.5),
    )
    yield "07 · Royal gauge", 180, 19, 12, parts("gauge", balance | {"07 · lance and rule", "07 · gable"})
    yield (
        "08 · Great doors",
        180,
        -26,
        13,
        parts("doors", {"08 · gate tower", "08 · portal", "west leaf", "east leaf · bronze splice"}),
    )
    yield (
        "09 · Vacant rank",
        -34,
        16,
        23,
        parts("seal", {"eastern rail", plinth, guard, "the broken clasp"}, (13.5, -20), 6.5),
    )
    yield "10 · Jury bench", 180, -21, 20, parts("jury", {"10 · vaulted stalls", "10 · the crimson chair"})
    yield "11 · Witness plinth", 0, 26, 19, parts("witnesses", {"11 · standard", guard}, (0, -23), 1)
    yield "12 · Harness press", 90, -22, 16, parts("harness", {"12 · the empty press"})
    yield "A · Guard plinth", 0, 25, 16, parts("sentries", {plinth, guard}, (-8.45, -8.34), 3)
    yield (
        "B · Hall bay",
        90,
        -29,
        12,
        parts(
            "entry",
            {"B · clustered pier", "B · open arch", "Censer", "Ember", "Crown pennant"},
            (-15.42, -8),
            4.5,
        ),
    )
    yield "C · Balance frame", -90, 19, 12, parts("jury", balance)


def isolate(label, items):
    # Link the original objects with their complete hierarchy. Pull in
    # control empties as well, so drivers work even in a standalone scene.
    model = bpy.data.collections.new("Source · " + label)
    seen = set()

    def include(ob):
        if ob is None or ob in seen:
            return
        seen.add(ob)
        include(ob.parent)
        model.objects.link(ob)
        if ob.animation_data:
            for curve in ob.animation_data.drivers:
                for var in curve.driver.variables:
                    include(var.targets[0].id)

    for item in items:
        include(item)
    return model


def elevations(rack, root, label, vertices, mid, angle, bearing):
    # In the image plane all elevations share a scale. Working from
    # transformed vertices keeps a tier of shields or an asymmetric clasp
    # from over-framing its own plate.
    basis = direction(bearing, 0)
    local = (vertices - np.array(mid, np.float32)) @ basis.T
    low, high = local.min(axis=0), local.max(axis=0)
    extent = high - low
    x, h, z = map(float, extent)
    root["Width, height, depth (m)"] = (x, h, z)
    root["Installed yaw (deg)"] = bearing
    rot = Matrix.Rotation(math.radians(-angle), 3, "Z")
    center = root.location + rot @ Vector((0.5 * (low + high)) @ basis)
    width = max(x, z, h * 16 / 9) * 1.107
    plan = max(x, z * 16 / 9) * 1.107
    tag = label.split(" · ")[0]
    for name, a, tilt in [
        ("Face", 0, 0),
        ("Right", 90, 0),
        ("Back", 180, 0),
        ("Left", -90, 0),
        ("Top", 0, 90),
        ("Under", 0, -90),
    ]:
        view = rot @ Matrix(direction(bearing + a, tilt)).transposed()
        cam = camera(tag + " / " + name, rack, center + view.col[2] * 41, ortho=plan if tilt else width)
        cam.rotation_euler = view.to_euler()
        cam.data.clip_start = 16
        cam.data.clip_end = 66
        cam["Assembly"] = label


def index_scene(desk, gallery):
    drawings = bpy.data.scenes.new("05 · Turnarounds")
    drawings.use_fake_user = True
    configure(drawings, 360)
    drawings.world = desk.scene.world
    drawings.view_settings.exposure = desk.scene.view_settings.exposure
    for group in (desk.desk, desk.rig, gallery):
        drawings.collection.children.link(group)
    return drawings


def catalogue(model, root, inst, label, points, yaw, pitch):
    # Store the origin on the base rather than the landing. The assembly
    # then drops directly onto a different floor from the Asset Browser.
    lo, hi = points.min(axis=0), points.max(axis=0)
    center = Vector((lo + hi) * 0.5)
    center.z = lo[2]
    model.instance_offset = center
    inst.location += center
    model.asset_mark()
    model.asset_data.description = (
        label.split(" · ")[1]
        + " from The Ivory Throne. Metres. Linked room parts with the installed facing."
    )
    model.asset_data.author = "Cirrus"
    for tag in ("Ivory Throne", "Environment", "Cirrus", "Architectural assembly"):
        model.asset_data.tags.new(tag)
    model["Installed bearing (deg)"] = root["Installed yaw (deg)"]
    model["Width, height, depth (m)"] = list(root["Width, height, depth (m)"])
    dims = np.ptp(points @ direction(yaw, pitch).T, axis=0)
    model["Preview width"] = float(1.137 * max(dims[0], dims[1]))


def thumbnails(scene, path):
    # The library remains usable without thumbnail generation. Background
    # builds with the official Blender distribution can opt into Cycles
    # thumbnails. Only the previews inside the blend need to travel.
    path.mkdir(parents=True, exist_ok=True)
    bpy.context.window.scene = scene
    scene.render.resolution_x = scene.render.resolution_y = 320
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 2
    scene.render.use_persistent_data = True
    scene.cycles.samples = 12
    for i, mark in enumerate(sorted(scene.timeline_markers, key=lambda m: m.frame)):
        scene.frame_set(mark.frame)
        model = bpy.data.collections["Source · " + mark.name]
        dest = path / ("plate-%02d.png" % (i + 1))
        lens = scene.camera.data
        width = lens.ortho_scale
        lens.ortho_scale = model["Preview width"]
        scene.render.filepath = str(dest)
        bpy.ops.render.render(write_still=True, scene=scene.name)
        lens.ortho_scale = width
        with bpy.context.temp_override(id=model):
            bpy.ops.ed.lib_id_load_custom_preview(filepath=str(dest))
        assert model.preview and min(model.preview.image_size) > 0
    scene.frame_set(1)
    scene.render.threads_mode = "AUTO"
    scene.render.use_persistent_data = False
    configure(scene, 360)


def bench(palace):
    desk = Studio(assemblies=True)
    gallery = collection("04 / elevations", desk.scene.collection, 6)
    drawings = index_scene(desk, gallery)
    bpy.context.view_layer.update()
    for i, (label, face, offset, tilt, items) in enumerate(pieces(palace)):
        angle = face + offset
        vertices = coordinates(items)
        model = isolate(label, items)
        group, root, mid = desk.station(i, label, vertices, angle, tilt)
        inst = desk.link(group, root, mid, model)
        rack = collection(label + " / drawings", gallery)
        elevations(rack, root, label, vertices, mid, angle, face)
        catalogue(model, root, inst, label, vertices, angle, tilt)
        for j, lens in enumerate(rack.objects):
            marker(drawings, lens, 1 + i * 24 + j * 4, lens.name)
        print(label, len(items), "parts", "×".join("%.3f" % x for x in root["Width, height, depth (m)"]))
    assert len(desk.scene.timeline_markers) == 15
    assert len(drawings.timeline_markers) == 90
    return desk.scene
