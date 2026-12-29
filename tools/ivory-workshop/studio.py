"""Orthographic studies arranged on a separate desk, linked back to the palace."""

import math

import bpy
import numpy as np
from mathutils import Vector

from lighting import source
from paints import node
from palace import camera, collection, configure, create, marker


def cyclorama(scene, warm):
    # The backdrop is seen only by the camera. Brass and glass reflect
    # a broad cool fill without a visible seam behind the model.
    world = scene.world = bpy.data.worlds.new("Folio · " + ("umber" if warm else "ink"))
    world.color = (0.049, 0.041, 0.057)
    world.use_nodes = True
    tree = world.node_tree
    tree.nodes.clear()
    link = tree.links.new
    out = node(tree, "OutputWorld", 733, 168)
    mix = node(tree, "MixShader", 466, 159)
    link(mix.outputs[0], out.inputs["Surface"])
    light = node(tree, "LightPath", -89, 543)
    link(light.outputs["Is Camera Ray"], mix.inputs[0])
    fill = node(tree, "Background", 165, 113, "Fill")
    fill.inputs[0].default_value = (0.436, 0.521, 0.756, 1)
    fill.inputs[1].default_value = 0.472
    link(fill.outputs[0], mix.inputs[1])
    backdrop = node(tree, "Background", 177, -116, "Visible backdrop")
    link(backdrop.outputs[0], mix.inputs[2])
    coords = node(tree, "TexCoord", -1257, 48)
    offset = node(tree, "VectorMath", -1016, 37)
    offset.operation = "SUBTRACT"
    offset.inputs[1].default_value = (0.49, 0.454, 0)
    link(coords.outputs["Window"], offset.inputs[0])
    scale = node(tree, "VectorMath", -810, 36)
    scale.operation = "MULTIPLY"
    scale.inputs[1].default_value = (1.263, 0.894, 0)
    link(offset.outputs[0], scale.inputs[0])
    distance = node(tree, "VectorMath", -594, 32)
    distance.operation = "LENGTH"
    link(scale.outputs[0], distance.inputs[0])
    ramp = node(tree, "ValToRGB", -301, -211, "Paper")
    link(distance.outputs["Value"], ramp.inputs[0])
    ramp.color_ramp.interpolation = "EASE"
    lo, hi = ramp.color_ramp.elements
    lo.position = 0.094
    lo.color = (0.129, 0.106, 0.117, 1) if warm else (0.084, 0.102, 0.159, 1)
    hi.position = 0.781
    hi.color = (0.01, 0.007, 0.013, 1) if warm else (0.006, 0.008, 0.018, 1)
    link(ramp.outputs[0], backdrop.inputs["Color"])


def felt(scene, level):
    # A common section across the lower piers leaves the arches visible.
    # The original columns continue uncut below the model table.
    surface = bpy.data.meshes.new("Slate · display floor")
    surface.from_pydata(
        [(-1300, -1300, 0), (1300, -1300, 0), (1300, 1300, 0), (-1300, 1300, 0)], [], [(0, 1, 2, 3)]
    )
    surface.update()
    ground = create("Study · foundation cut", scene.collection, surface)
    ground.location.z = level
    ground.hide_select = True
    ground.display_type = "WIRE"
    ink = bpy.data.materials.new("Slate · ground")
    surface.materials.append(ink)
    ink.use_nodes = True
    tree = ink.node_tree
    tree.nodes.clear()
    link = tree.links.new
    out = node(tree, "OutputMaterial", 765, 300)
    bsdf = node(tree, "BsdfPrincipled", 350, 300)
    link(bsdf.outputs[0], out.inputs["Surface"])
    bsdf.inputs["Roughness"].default_value = 0.723
    bsdf.inputs["Specular IOR Level"].default_value = 0.173
    uv = node(tree, "TexCoord", -1158, 220)
    move = node(tree, "VectorMath", -950, 515)
    move.operation = "SUBTRACT"
    move.inputs[1].default_value = (0.5, 0.5, 0)
    link(uv.outputs["Window"], move.inputs[0])
    mul = node(tree, "VectorMath", -755, 515)
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = (1.4, 0.892, 0)
    link(move.outputs[0], mul.inputs[0])
    radius = node(tree, "VectorMath", -542, 515)
    radius.operation = "LENGTH"
    link(mul.outputs[0], radius.inputs[0])
    grade = node(tree, "ValToRGB", -294, 517, "Soft falloff")
    link(radius.outputs["Value"], grade.inputs[0])
    lo, hi = grade.color_ramp.elements
    lo.position = 0.047
    lo.color = (0.041, 0.051, 0.092, 1)
    hi.position = 0.799
    hi.color = (0.0021, 0.0031, 0.009, 1)
    grade.color_ramp.interpolation = "EASE"
    link(grade.outputs[0], bsdf.inputs["Base Color"])
    noise = node(tree, "TexNoise", -812, -45)
    noise.inputs["Scale"].default_value = 3.94
    noise.inputs["Detail"].default_value = 4.8
    link(uv.outputs["Object"], noise.inputs[0])
    relief = node(tree, "Bump", -452, -76)
    relief.inputs["Strength"].default_value = 0.285
    relief.inputs["Distance"].default_value = 0.037
    link(noise.outputs["Fac"], relief.inputs["Height"])
    link(relief.outputs[0], bsdf.inputs["Normal"])


def coordinates(items):
    arrays, cache = [], {}
    for ob in items:
        if ob.type != "MESH" or ob.hide_render:
            continue
        mesh = ob.data
        if mesh not in cache:
            raw = np.empty(len(mesh.vertices) * 3, dtype=np.float32)
            mesh.vertices.foreach_get("co", raw)
            cache[mesh] = raw.reshape(-1, 3)
        m = np.array(ob.matrix_world, dtype=np.float32)
        arrays.append(cache[mesh] @ m[:3, :3].T + m[:3, 3])
    return np.vstack(arrays)


def direction(azimuth, altitude):
    a, h = math.radians(azimuth), math.radians(altitude)
    right = Vector((math.cos(a), math.sin(a), 0))
    up = Vector((0, 0, 1))
    away = up.cross(right)
    toward = -away * math.cos(h) + up * math.sin(h)
    vertical = away * math.sin(h) + up * math.cos(h)
    return np.array([right, vertical, toward], dtype=np.float32)


def frame(points, azimuth, altitude, margin=1.101):
    axes = direction(azimuth, altitude)
    pr = points @ axes.T
    lo, hi = pr.min(axis=0), pr.max(axis=0)
    midpoint = Vector((0.5 * (lo + hi)) @ axes)
    extent = hi - lo
    field = float(max(extent[0], extent[1] * 16 / 9)) * margin
    return midpoint, field, float(extent[2])


BASE = -16.8


class Studio:
    def __init__(self, assemblies=False, title=None):
        self.small = assemblies
        name, sets = ("04 · Assemblies", 15) if assemblies else ("03 · Cutaways", 12)
        if title:
            name, sets = title, 12
        self.scene = scene = bpy.data.scenes.new(name)
        scene.use_fake_user = True
        configure(scene, sets * 24)
        scene.view_settings.exposure = -0.06
        scene.cycles.max_bounces = 3
        scene.cycles.sample_clamp_indirect = 1.95
        cyclorama(scene, assemblies)
        if not assemblies:
            felt(scene, BASE)
        self.cameras = collection(name + " / cameras", scene.collection, 5)
        self.desk = collection(name + " / table", scene.collection, 7)
        self.rig = collection(name + " / light", scene.collection, 3)
        for colour, power, width, offset, label in [
            ((1.0, 0.809, 0.659), 3.93, 9, (-0.625, -0.57, 0.948), "Honey"),
            ((0.498, 0.695, 1.0), 2.09, 17, (0.91, -0.396, 0.283), "Cool fill"),
            ((1.0, 0.825, 0.716), 4.3, 11, (-0.394, 0.786, 0.439), "Edge"),
            ((0.568, 0.617, 1.0), 1.15, 22, (-0.36, -0.56, -0.89), "Bounce"),
        ]:
            source(
                name[:2] + " / " + label,
                self.rig,
                "SUN",
                Vector(offset) * 54,
                colour,
                power,
                width,
                (0, 0, 0),
            )

    def station(self, number, name, points, yaw, pitch, first=None):
        # Only collection instances are moved. Each plate has its own
        # framing, elevation and clip planes, in a common lighting rig.
        if not self.small:
            points[:, 2] = np.maximum(points[:, 2], BASE)
        mid, width, depth = frame(points, yaw, pitch, 1.124 if self.small else 1.109)
        stride = 79 if self.small else 305
        row, col = divmod(number, 5 if self.small else 4)
        center = Vector(
            ((col - (2 if self.small else 1.5)) * stride, (1 - row) * stride, 0 if self.small else mid.z)
        )
        group = collection(name, self.desk, 1 + number % 7)
        root = create(name + " · turntable", group)
        root.rotation_euler.z = -math.radians(yaw)
        root.location = center
        root["Station"] = name
        root["Image width (m)"] = width
        ray = Vector(direction(0, pitch)[2])
        dist = stride * 0.56
        eye = camera("Plate · " + name, self.cameras, center + ray * dist, center, ortho=width)
        eye.data.clip_end = dist + depth * 0.5 + 5
        eye.data.clip_start = max(0.1, dist - depth * 0.5 - 5)
        if not self.small:
            eye.data.clip_end = dist + 186
            eye.data.clip_start = 21
        marker(self.scene, eye, first or number * 24 + 1, name)
        return group, root, mid

    @staticmethod
    def link(group, root, mid, model):
        inst = create("Linked · " + model.name, group, parent=root)
        inst.instance_type = "COLLECTION"
        inst.instance_collection = model
        inst.location = -mid
        return inst


# Azimuth from local +Z in game coordinates, and altitude, in degrees.
ANGLES = [
    (70, 37),
    (116, 36),
    (152, 36),
    (-166, 31),
    (153, 37),
    (158, 36),
    (157, 33),
    (151, 29),
    (56, 42),
    (133, 36),
    (-25, 32),
    (68, 31),
]


def omit(role, obj, anchor):
    # Take off the facing side only on the display table. Cut whole
    # arches with their lamp, bracket and cloth. The pillars at the ends
    # of perpendicular bays carry the rest of their section.
    name = obj.get("Piece")
    if not name:
        return False
    delta = obj.matrix_world.translation - anchor.location
    x, z = delta.x, -delta.y
    if role in {"nave", "sentries", "entry", "seat"}:
        bay = {"B · clustered pier", "B · open arch", "Crown pennant", "Ember", "Censer", "Gallery"}
        if role == "seat":
            if name == "Gallery" and z > 28:
                return True
            return name in bay and x > 22 and abs(z) < 28
        return name in bay and x > 12
    if role == "witnesses":
        return name == "Gallery" and z > 22
    if role == "harness":
        return name == "Gallery" and x > 23
    if role == "blades":
        return name == "Crown of the armoury" or (name == "Crown pennant" and delta.z > 12)
    return False


def cutaways(palace):
    table = Studio()
    bpy.context.view_layer.update()
    for i, s in enumerate(palace.stages):
        label = "%02d · %s" % (i + 1, s["name"])
        keys = ["r" + str(r) for r in s["rooms"]]
        for b in palace.data["paths"]:
            if b["a"] in s["rooms"] and b["b"] in s["rooms"]:
                keys.append("p" + str(b["j"]))
        # Reuse the live subcollections, including parapets, moving
        # counterweights and candles. Link individual objects where
        # the cut passes through a rack.
        model = bpy.data.collections.new("Open · " + label)
        for key in keys:
            anchor = palace.anchors[key]
            model.objects.link(anchor)
            role = palace.rooms[int(key[1:])]["role"] if key[0] == "r" else "bridge"
            for (zone, kind), sub in palace.sub.items():
                if zone != key or kind == "Vault":
                    continue
                contents = [ob for ob in sub.objects if not omit(role, ob, anchor)]
                if len(contents) == len(sub.objects):
                    model.children.link(sub)
                else:
                    for obj in contents:
                        model.objects.link(obj)
        points = coordinates(model.all_objects)
        group, parent, mid = table.station(i, label, points, *ANGLES[i])
        parent["Chart"] = s["slug"]
        table.link(group, parent, mid, model)
    return table.scene
