"""The same rooms without roofs, with removable scale and clearance overlays."""

import math

import bpy
from mathutils import Vector

from palace import camera, collection, configure, create, game_camera, marker, xyz


def curve(name, layer, parent, paths, width, ink):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.bevel_depth = width
    data.bevel_resolution = 1
    data.resolution_u = 1
    data.materials.append(ink)
    for path in paths:
        spline = data.splines.new("POLY")
        spline.points.add(len(path) - 1)
        for p, v in zip(spline.points, path):
            p.co = (*v, 1)
    obj = create(name, layer, data, parent)
    obj.color = ink.diffuse_color
    obj.hide_render = True
    return obj


def pigment(name, rgb):
    mat = bpy.data.materials.new("Chalk · " + name)
    mat.diffuse_color = (*rgb, 1)
    return mat


def circle(r, begin=0, end=360, count=128, h=0.062):
    return [
        (r * math.sin(t), r * math.cos(t), h)
        for t in (math.radians(begin + (end - begin) * j / count) for j in range(count + 1))
    ]


def person():
    # Silhouette and a one metre measure, on a common baseline.
    trace = [
        (0, 1.8),
        (0.083, 1.77),
        (0.11, 1.68),
        (0.094, 1.616),
        (0.056, 1.532),
        (0.216, 1.463),
        (0.25, 1.324),
        (0.314, 1.095),
        (0.36, 0.882),
        (0.31, 0.844),
        (0.211, 1.045),
        (0.16, 1.203),
        (0.139, 1.081),
        (0.185, 0.92),
        (0.172, 0.617),
        (0.202, 0.357),
        (0.186, 0.087),
        (0.236, 0.033),
        (0.238, 0),
        (0.091, 0),
        (0.093, 0.105),
        (0.047, 0.297),
        (0.055, 0.49),
        (0, 0.809),
    ]
    points = trace + [(-x, z) for x, z in reversed(trace)]
    return [
        [(x, 0, z) for x, z in points],
        [(-0.5, 0, 0.04), (0.5, 0, 0.04)],
        *[[(x, 0, 0.04), (x, 0, 0.127)] for x in (-0.5, 0.5)],
    ]


def interactions(palace, ink):
    collection_ = collection("Loose altar and sword · proposal", palace.guides, 2)
    for r in palace.rooms:
        if r["role"] not in ("chapel", "harness"):
            continue
        base = palace.anchors["r" + str(r["i"])]
        paths = [circle(1.75)]
        if r["role"] == "chapel":
            name = "Travelling altar · 3.5 m"
            for z in (0.092, 1.22):
                paths.append(
                    [
                        (x, y, z)
                        for x, y in [
                            (-1.48, -0.82),
                            (1.48, -0.82),
                            (1.48, 0.82),
                            (-1.48, 0.82),
                            (-1.48, -0.82),
                        ]
                    ]
                )
            for x in (-1.48, 1.48):
                for y in (-0.82, 0.82):
                    paths.append([(x, y, 0.092), (x, y, 1.22)])
        else:
            name = "Loose weapon · encounter guide"
            paths += [
                circle(0.769, count=7, h=0.61),
                [(0, 0, 0.61), (0, 0, 3.5)],
                [(-0.55, 0, 2.86), (0.55, 0, 2.86)],
                [(-0.16, 0, 2.83), (0, 0, 0.6), (0.16, 0, 2.83), (-0.16, 0, 2.83)],
            ]
        item = curve(name, collection_, base, paths, 0.035, ink)
        item["Guide"] = "Placeholder for a removable encounter prop. Move in the XY plane."


def guides(palace):
    collection_ = palace.guides
    circles = collection("Clearances", collection_, 4)
    figures = collection("Arrivals · 1.80 m", collection_, 3)
    thresholds = collection("Joins", collection_, 6)
    inside = pigment("Objective", (0.08, 0.98, 0.7))
    outside = pigment("Sight line", (1.0, 0.539, 0.06))
    measure = pigment("Feet", (1, 0.889, 0.415))
    hit = pigment("Loose", (1, 0.174, 0.041))
    seams = pigment("Span", (0.313, 0.716, 1))
    for n, stage in enumerate(palace.stages):
        tag = "%02d / " % (n + 1)
        center = palace.anchors["r" + str(stage["ring"])]
        ring = curve(tag + "33 m clear", circles, center, [circle(16.5)], 0.051, inside)
        ring["Clear diameter (m)"] = 33.0
        paths = [circle(18.5, a, a + 3, 4) for a in range(0, 360, 5)]
        curve(tag + "Keep height beyond 18.5 m", circles, center, paths, 0.043, outside)
        start = palace.anchors["r" + str(stage["start"])]
        cam, foot = palace.lenses[n]
        prop = curve(tag + "1.8 m figure and metre bar", figures, start, person(), 0.019, measure)
        prop.location = foot - start.location
        d = cam.location - foot
        prop.rotation_euler.z = math.atan2(d.x, -d.y)
        prop["Height (m)"] = 1.8
    for path in palace.data["paths"]:
        at = palace.anchors["p" + str(path["j"])]
        dx, dz = path["d"]
        across = xyz([dz, 0, -dx]) * path["w"]
        along = xyz([dx, 0, dz]) * (path["s1"] - path["s0"])
        z0 = Vector((0, 0, 0.11))
        z1 = z0 + along + Vector((0, 0, palace.rooms[path["b"]]["y"] - at.location.z))
        lines = [[v - across, v + across] for v in (z0, z1)]
        obj = curve("B%02d / %.1f m" % (path["j"] + 1, path["w"] * 2), thresholds, at, lines, 0.033, seams)
        obj["Span (m)"] = path["w"] * 2
    interactions(palace, hit)
    collection_.hide_render = True


def layers(layer):
    yield layer
    for child in layer.children:
        yield from layers(child)


def survey(palace):
    scene = bpy.data.scenes.new("02 · Survey")
    configure(scene, palace.data["frames"])
    scene.world = palace.scene.world
    scene.view_settings.exposure = palace.scene.view_settings.exposure
    for group in (palace.root, palace.bridges, palace.lighting, palace.guides):
        scene.collection.children.link(group)
    guide = collection("Survey · cameras", scene.collection, 5)
    for index, s in enumerate(palace.stages):
        name = "%02d  %s" % (index + 1, s["name"])
        cam = game_camera("Survey · " + name, guide, s["overlook"])
        marker(scene, cam, index * 24 + 1, name)
    for name, eye, look, width in [
        ("Plan · throne north", (0, 0, 421), (0, 0, 0), 858),
        ("Plan · traverse", (397, 0, 612), (0, 0, 0), 494),
        ("Silhouette · west", (-432, 0, 5), (0, 0, 5), 481),
        ("Silhouette · doors", (0, -407, 5), (0, 0, 5), 303),
        ("Underside", (-430, -165, -264), (0, 0, -4), 553),
    ]:
        lens = camera(name, guide, eye, look, ortho=width)
        if name == "Plan · throne north":
            lens.rotation_euler = (0, 0, 0)
    guides(palace)
    # Exclude whole subcollections per view layer. Never change the
    # shared source object's visibility or duplicate its mesh data.
    skip = [c for (zone, label), c in palace.sub.items() if label == "Vault"]
    layer = scene.view_layers[0]
    hide = [item for item in layers(layer.layer_collection) if item.collection in skip]
    for item in hide:
        item.exclude = True
    palace.scene.view_layers[0].layer_collection.children[palace.guides.name].exclude = True
    scene.use_fake_user = True
    return scene
