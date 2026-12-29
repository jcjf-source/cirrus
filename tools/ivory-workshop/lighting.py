"""Workshop lighting. All fire sockets belong to their original room."""

import math

import bpy
from mathutils import Vector

from paints import node
from palace import collection, create, xyz


def source(name, group, kind, pos, rgb, power, width, aim=None, parent=None):
    bulb = bpy.data.lights.new(name, kind)
    bulb.energy = power
    bulb.color = rgb
    if kind == "SUN":
        bulb.angle = math.radians(width)
    elif kind == "AREA":
        bulb.shape = "DISK"
        bulb.size = width
    elif kind == "POINT":
        bulb.shadow_soft_size = width
        bulb.use_custom_distance = True
        bulb.cutoff_distance = 12.0
    lamp = create(name, group, bulb, parent)
    lamp.location = pos
    if aim is not None:
        lamp.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    return lamp


def daylight(scene):
    scene.world = world = bpy.data.worlds.new("Daybreak · high pass")
    world.use_nodes = True
    world.color = (0.037, 0.042, 0.065)
    tree = world.node_tree
    tree.nodes.clear()
    link = tree.links.new
    out = node(tree, "OutputWorld", 780, 240)
    light = node(tree, "Background", 530, 240)
    light.inputs["Strength"].default_value = 0.89
    link(light.outputs[0], out.inputs["Surface"])
    uv = node(tree, "TexCoord", -1240, 291)
    cut = node(tree, "SeparateXYZ", -990, 475)
    link(uv.outputs["Generated"], cut.inputs[0])
    elev = node(tree, "MapRange", -734, 478, "Elevation")
    elev.inputs["From Min"].default_value = -0.49
    elev.inputs["From Max"].default_value = 0.5
    link(cut.outputs["Z"], elev.inputs[0])
    grade = node(tree, "ValToRGB", -426, 477, "Pale gold at the horizon")
    link(elev.outputs[0], grade.inputs[0])
    ramp = grade.color_ramp
    ramp.interpolation = "EASE"
    ramp.elements[0].color = (0.22, 0.237, 0.355, 1)
    ramp.elements[1].color = (0.15, 0.19, 0.31, 1)
    for t, col in [
        (0.19, (0.465, 0.534, 0.724, 1)),
        (0.45, (1.243, 1.012, 0.852, 1)),
        (0.52, (1.33, 1.157, 0.98, 1)),
        (0.67, (0.63, 0.650, 0.767, 1)),
    ]:
        ramp.elements.new(t).color = col
    noise = node(tree, "TexNoise", -926, 140, "High cloud")
    noise.inputs["Scale"].default_value = 5.45
    noise.inputs["Detail"].default_value = 7
    noise.inputs["Roughness"].default_value = 0.64
    noise.inputs["Distortion"].default_value = 0.22
    link(uv.outputs["Generated"], noise.inputs["Vector"])
    cloud = node(tree, "ValToRGB", -491, 109)
    link(noise.outputs["Fac"], cloud.inputs[0])
    pale = cloud.color_ramp
    pale.elements[0].position = 0.331
    pale.elements[0].color = (0.223, 0.232, 0.36, 1)
    pale.elements[1].position = 0.607
    pale.elements[1].color = (1.55, 1.525, 1.481, 1)
    mix = node(tree, "MixRGB", 163, 304, "Haze")
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 0.785
    link(grade.outputs[0], mix.inputs[1])
    link(cloud.outputs[0], mix.inputs[2])
    link(mix.outputs[0], light.inputs[0])


def flame():
    # Six licking tongues share one small mesh. From the floor the
    # centre is nearly white. The very tips cool to a deep orange.
    vertices, faces, heat = [], [], []
    for i in range(6):
        h = [1.58, 1.06, 0.697, 0.92, 1.13, 0.843][i]
        r = 0.293 if i == 0 else 0.181
        bearing = 2 * math.pi * i / 5
        for j, (z, radius, c) in enumerate(
            [(0, 0.87, 0.45), (0.215, 1, 1), (0.54, 0.59, 0.64), (0.78, 0.37, 0.41), (1, 0.01, 0)]
        ):
            reach = (0 if not i else 0.295) + math.sin(z * 9 + i) * z * 0.13
            for k in range(7):
                a = math.tau * k / 7 + z * 1.62
                b = bearing + z * 0.374
                vertices.append(
                    (
                        reach * math.cos(b) + r * radius * math.cos(a) - 0.115 * z * z,
                        reach * math.sin(b) + r * radius * math.sin(a),
                        z * h,
                    )
                )
                heat.append((1, 0.073 + c * c * 0.58, 0.016 + 0.27 * c**3, 1))
                if j:
                    u = len(vertices) - 1
                    v = u + 1 if k < 6 else u - 6
                    faces.append((u - 7, v - 7, v, u))
    mesh = bpy.data.meshes.new("Embers · tongues")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    attr = mesh.color_attributes.new("Study", "FLOAT_COLOR", "POINT")
    for vert, c in zip(attr.data, heat):
        vert.color = c
    mat = bpy.data.materials.new("Embers · hot brass")
    mat.use_nodes = True
    mat.cycles.emission_sampling = "NONE"
    tree = mat.node_tree
    tree.nodes.clear()
    out = node(tree, "OutputMaterial", 381, 280)
    light = node(tree, "Emission", 91, 260)
    light.inputs["Strength"].default_value = 8.12
    colour = node(tree, "VertexColor", -228, 240)
    colour.layer_name = "Study"
    tree.links.new(colour.outputs[0], light.inputs[0])
    tree.links.new(light.outputs[0], out.inputs["Surface"])
    mesh.materials.append(mat)
    return mesh


def room_lights(palace):
    daylight(palace.scene)
    palace.scene.view_settings.exposure = 0.4
    rig = palace.lighting
    sun = collection("Morning", rig, 3)
    coals = collection("Coal baskets", rig, 2)
    source("West sun", sun, "SUN", (-84, 60, 74), (1, 0.795, 0.54), 4.45, 4, (0, 0, 0))
    source("Reflection", sun, "SUN", (51, 12, -37), (0.43, 0.536, 0.82), 0.756, 13, (0, 0, 0))
    # The high lancets and the white bounce of the noon sky keep the
    # player's path legible inside the darker vaulted rooms.
    for r in palace.rooms:
        if r["role"] not in {"entry", "sentries", "nave", "seat", "chapel", "blades", "harness", "seal"}:
            continue
        key = "r" + str(r["i"])
        wide = r["width"] > 38
        source(
            "High window · " + r["stop"],
            sun,
            "AREA",
            (-4, -3 if r["role"] == "seat" else 1, 17 if wide else 11.4),
            (0.888, 0.89, 1.0),
            6320 if wide else 2930,
            19 if wide else 12,
            (0, 5 if r["role"] == "seat" else 0, 1),
            palace.anchors[key],
        )
    fire = flame()
    assert len(palace.data["fires"]) == len(palace.data["lamps"])
    for i, (bowl, light) in enumerate(zip(palace.data["fires"], palace.data["lamps"])):
        key = bowl["zone"]
        root = palace.anchors[key]
        f = bowl["fire"]
        s = f[3]
        # burn() has already put the emitter at the height of the
        # coals. Parent both effects to the actual bowl, so moving the
        # brazier in Object Mode also moves its flame and pool of light.
        foot = xyz(f) - root.location
        vessels = [(name, ob) for name, ob in palace.items[key] if name in {"Censer", "Brazier"}]
        kind, vessel = min(vessels, key=lambda item: (item[1].location - foot).length)
        seat = 0.09 if kind == "Censer" else 1.29
        assert (foot - vessel.location - Vector((0, 0, seat * s))).length < 0.001
        name = "Ember %03d" % (i + 1)
        ob = create(name, palace.rack(key, "Light"), fire, vessel)
        ob.location.z = seat - 0.05
        ob.rotation_euler.z = 2.39996 * i
        ob.visible_shadow = False
        ob.visible_diffuse = False
        ob["Piece"] = "Ember"
        ob["Zone"] = key
        palace.items[key].append(("Ember", ob))
        assert light["zone"] == key
        strength = light["light"][3] / s
        source(
            "Lamp %03d" % (i + 1),
            coals,
            "POINT",
            (0, 0, seat + 0.64),
            (1.0, 0.322, 0.069),
            (312 + 394 * strength) * s * s,
            0.45 * s,
            None,
            vessel,
        )
