"""Rooms, animated fittings and cameras for a full-size, right-handed workshop."""

import math
from collections import defaultdict

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Quaternion, Vector


def xyz(p):
    return Vector((p[0], -p[2], p[1]))


def orientation(p):
    return Quaternion((p[3], p[0], -p[2], p[1])).normalized()


def zone_origin(r):
    return xyz((r["x"], r["y"], r["z"]))


def collection(name, parent, tag=0):
    c = bpy.data.collections.new(name)
    if tag:
        c.color_tag = "COLOR_%02d" % tag
    parent.children.link(c)
    return c


def create(name, coll, data=None, parent=None):
    item = bpy.data.objects.new(name, data)
    coll.objects.link(item)
    item.parent = parent
    if not data:
        item.empty_display_size = 0.45
    return item


def configure(scene, frames):
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.length_unit = "METERS"
    scene.unit_settings.scale_length = 1
    scene.render.engine = "CYCLES"
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.filepath = "//" + scene.name.split(" · ")[-1]
    scene.render.fps = 24
    scene.cycles.samples = 64
    scene.cycles.preview_samples = 8
    scene.cycles.use_denoising = True
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.041
    scene.cycles.max_bounces = 5
    scene.cycles.transparent_max_bounces = 10
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.volume_bounces = 0
    scene.cycles.sample_clamp_indirect = 3
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.frame_start = 1
    scene.frame_end = frames


def marker(scene, camera, frame, name):
    mark = scene.timeline_markers.new(name, frame=frame)
    mark.camera = camera
    if frame == 1:
        scene.camera = camera


def camera(title, coll, eye, aim=None, lens=45, ortho=None):
    data = bpy.data.cameras.new(title)
    cam = create(title, coll, data)
    data.lens = lens
    data.sensor_fit = "HORIZONTAL"
    data.sensor_width = 36
    data.clip_start = 0.065
    data.clip_end = 1100
    data.passepartout_alpha = 1
    data.display_size = 0.83
    if ortho:
        data.type = "ORTHO"
        data.ortho_scale = ortho
    cam.location = eye
    if aim is not None:
        cam.rotation_euler = (Vector(aim) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    return cam


def game_camera(title, coll, shot):
    aspect = 16 / 9
    focal = 18 / (math.tan(math.radians(shot["fov"] / 2)) * aspect)
    cam = camera(title, coll, xyz(shot["p"]), lens=focal)
    cam.rotation_mode = "QUATERNION"
    cam.rotation_quaternion = orientation(shot["q"]) @ Quaternion((1, 0, 0), math.pi / 2)
    cam.data.shift_y = -shot["shift"] / aspect
    return cam


def animate(obj, track):
    # Each moving part has its original pivot above it. A pan translates
    # under its suspension point. It never inherits the angle of the beam.
    loc = np.array([xyz(v) for v in track])
    angles = []
    previous = None
    for v in track:
        q = orientation(v[3:])
        if previous and previous.dot(q) < 0:
            q.negate()
        angles.append(list(q))
        previous = q
    for key, channel in [("location", loc), ("rotation_quaternion", np.array(angles))]:
        if np.ptp(channel, axis=0).max() < 1e-7:
            continue
        for frame, sample in enumerate(channel, start=1):
            setattr(obj, key, sample)
            obj.keyframe_insert(data_path=key, frame=frame)
    action = obj.animation_data.action
    action.name = "Balance · " + obj.name
    for curve in action.fcurves:
        for key in curve.keyframe_points:
            key.interpolation = "LINEAR"


def swing(item, control, interval, frames):
    # One keyable fraction drives a leaf or a matched pair. The driver
    # uses only arithmetic, so the file needs no Python on opening.
    closed, open_angle = interval
    name = "Open"
    if name not in control:
        control[name] = 0.0
        control.id_properties_ui(name).update(min=0.0, max=1.0, description="0 is shut. 1 is fully open.")
        for n, amount in frames:
            control[name] = float(amount)
            control.keyframe_insert(data_path='["Open"]', frame=n)
        control.animation_data.action.name = "Hinge · " + control.name
    item["Travel in degrees"] = round(math.degrees(open_angle - closed), 3)
    item.rotation_mode = "XYZ"
    item.rotation_euler = (0, 0, closed)
    drv = item.driver_add("rotation_euler", 2).driver
    var = drv.variables.new()
    var.name = "opening"
    var.type = "SINGLE_PROP"
    var.targets[0].id = control
    var.targets[0].data_path = '["Open"]'
    drv.expression = f"{closed:.12f} + opening * ({open_angle - closed:.12f})"


def section(name):
    if name.startswith(("Vault web", "Groin ribs", "Wall rib", "Clerestory", "Nave tie")):
        return "Vault"
    if name.startswith(("Ice and scree", "The high pass")):
        return "Mountains"
    if name.startswith(("Vault pier", "Undercroft")):
        return "Foundations"
    if name in ("runner", "broken braid", "marquetry", "flagstones", "road", "crossing", "string courses"):
        return "Paving and braid"
    if name in {"Brazier", "Censer"} or name.endswith(
        ("flames", "tapers", "answer", "light through the lead")
    ):
        return "Light"
    if name.startswith(("B ·", "Gallery ·", "Balusters", "Rail cap", "Finials")):
        return "Stonework"
    if name.startswith(("A ·", "Ivory guard", "Sworn guard", "the nick")):
        return "Kneelers"
    if name in {"Arming sword", "Longsword", "Iron lattice"}:
        return "Arms"
    if name in {"beam", "spindle", "left pan", "right pan"} or " leaf" in name or "grille" in name:
        return "Moving parts"
    if name.startswith(("Crown pennant", "Mourning silk", "Crimson festoon")):
        return "Hangings"
    return "Carving"


class Palace:
    def __init__(self, scene, lib):
        self.scene = scene
        self.lib = lib
        self.data = data = lib.data
        self.areas, self.anchors, self.labels, self.sub = {}, {}, {}, {}
        self.items = defaultdict(list)
        self.rooms = data["rooms"]
        self.stages = data["stages"]
        self.gate, self.grilles, self.leaves, self.moving = None, [], [], []
        self.lenses = []
        self.stage_index = {s["slug"]: i for i, s in enumerate(self.stages, start=1)}
        scene.name = "01 · The palace"
        configure(scene, data["frames"])
        self.root = collection("01 · Rooms", scene.collection, 1)
        self.bridges = collection("02 · Bridges", scene.collection, 2)
        self.sky = collection("03 · High passes", scene.collection, 4)
        self.lighting = collection("04 · Light", scene.collection, 3)
        self.cameras = collection("05 · Cameras", scene.collection, 5)
        self.guides = collection("06 · Measure", scene.collection, 7)
        self.layout()
        self.place_all()
        self.views()

    def layout(self):
        for i, stage in enumerate(self.stages, start=1):
            room_block = collection("%02d  %s" % (i, stage["name"]), self.root, 1 + (i - 1) % 7)
            for at in stage["rooms"]:
                r = self.rooms[at]
                key = "r" + str(at)
                name = "%02d  %s" % (at + 1, r["stop"])
                area = collection(name + " / " + r["role"], room_block)
                self.anchor(key, name, area, zone_origin(r))
                self.anchors[key]["Room size (m)"] = [r["width"], r["depth"]]
                self.anchors[key]["Chart"] = stage["slug"]
        for b in self.data["paths"]:
            a, c = self.rooms[b["a"]], self.rooms[b["b"]]
            name = "B%02d  %s – %s" % (b["j"] + 1, a["stop"], c["stop"])
            key = "p" + str(b["j"])
            x = b["A"][0] + b["s0"] * b["d"][0]
            z = b["A"][1] + b["s0"] * b["d"][1]
            self.anchor(key, name, collection(name, self.bridges), xyz((x, a["y"], z)))
            self.anchors[key]["Width (m)"] = b["w"] * 2
        self.anchor("sky", "Beyond the cloud", self.sky, Vector((0, 0, 0)))

    def anchor(self, key, title, area, point):
        root = create(title, area)
        root.location = point
        root.empty_display_size = 1.6
        root["Cirrus XYZ"] = [point[0], point[2], -point[1]]
        self.areas[key], self.anchors[key] = area, root
        self.labels[key] = title.split("  ")[0]

    def rack(self, zone, kind):
        pair = (zone, kind)
        if pair not in self.sub:
            self.sub[pair] = collection(self.labels[zone] + " / " + kind, self.areas[zone])
        return self.sub[pair]

    def title(self, zone, part):
        if zone[0] == "r":
            part = part.removeprefix(self.rooms[int(zone[1:])]["stop"] + " · ")
        elif zone[0] == "p" and " – " in part:
            part = part.split(" · ", 1)[-1]
        # The gallery length parameters make useful cache keys in the
        # game but short repeated pieces should sort together here.
        if part.startswith(("Gallery · ", "Wall rib · ", "Vault web · ", "Groin ribs · ", "Clerestory · ")):
            part = part.split(" · ")[0]
        return part

    def place_all(self):
        for group in self.data["groups"]:
            key = group["zone"]
            # Suppress the two untransformed wrappers around the gate pivots.
            if not group["name"]:
                assert len(group["children"]) == 1 and "hinge" in group["children"][0]
                group = group["children"][0]
            self.place(key, group, self.anchors[key], True)
        assert len(self.leaves) == 2 and len(self.grilles) == 3 and len(self.moving) == 6
        assert sum(map(len, self.items.values())) == len(self.data["groups"])
        self.lib.pixels.clear()

    def place(self, key, part, parent, top):
        name = self.title(key, part["name"])
        kind = section(name)
        rack = self.rack(key, kind)
        label = self.labels[key] + " · " + name
        p = part["pose"]
        shift = (0, 0, 0)
        location = xyz(p)
        if top:
            if p == [0, 0, 0, 0, 0, 0, 1] and part["scale"] == [1, 1, 1]:
                # Floor seams come out in world space. Put the editable
                # origin back under the room or at the first bridge joint.
                shift = parent["Cirrus XYZ"]
            else:
                location -= parent.location
        mesh = None
        if "geo" in part:
            mesh = self.lib.mesh(name, part["geo"], part["mat"], shift)
        else:
            label += " · pivot"
        ob = create(label, rack, mesh, parent)
        ob.rotation_mode = "QUATERNION"
        ob.rotation_quaternion = orientation(p[3:])
        ob.location = location
        a, b, c = part["scale"]
        ob.scale = (a, c, b)
        if mesh:
            ob["Piece"] = name
            ob["Zone"] = key
            ob["Group"] = kind
            self.items[key].append((name, ob))
            ob.hide_render = ob.hide_viewport = not part["visible"]
            if name in ("Vault web", "light through the lead") or self.lib.kinds[part["mat"]] in {
                "projection",
                "flame",
            }:
                ob.visible_shadow = False
            if "hinge" in part:
                self.hinge(key, name, ob, part["hinge"])
            if "track" in part:
                animate(ob, part["track"])
                self.moving.append(ob)
        for child in part.get("children", []):
            self.place(key, child, ob, False)

    def hinge(self, key, name, ob, interval):
        rack = self.rack(key, "Moving parts")
        if "grille" in name:
            start = 97 + 10 * len(self.grilles)
            ctrl = create("Rack %d · control" % (len(self.grilles) + 1), rack, parent=ob.parent)
            ctrl.location = ob.location
            self.grilles.append(ctrl)
            keys = [(start, 0), (start + 18, 1), (start + 26, 1), (start + 40, 0)]
        else:
            if not self.gate:
                self.gate = create("Audience doors · control", rack, parent=ob.parent)
                self.gate.location = ob.location
                self.gate.location.x = 0
            ctrl = self.gate
            self.leaves.append(ob)
            keys = [(169, 0), (181, 0.5), (193, 1)]
        ctrl.empty_display_type = "CIRCLE"
        ctrl.empty_display_size = 1.6
        ctrl.show_in_front = True
        swing(ob, ctrl, interval, keys)

    def views(self):
        self.arrivals = collection("Arrivals", self.cameras, 3)
        self.inspection = collection("Details", self.cameras, 2)
        for i, s in enumerate(self.stages):
            title = "%02d  %s" % (i + 1, s["name"])
            camera = game_camera("Walk · " + title, self.arrivals, s["arrival"])
            start = self.rooms[s["start"]]
            dx, dz = start["enter"]
            foot = zone_origin(start) + xyz((dx, 0, dz))
            camera["Place walker at"] = foot
            self.lenses.append((camera, foot))
            marker(self.scene, camera, 1 + i * self.data["fps"], title)
            for shot in s["details"]:
                game_camera("%02d · %s" % (i + 1, shot["label"]), self.inspection, shot)

    def check(self):
        self.scene.frame_set(1)
        bpy.context.view_layer.update()
        for cam, foot in self.lenses:
            a, b, d = world_to_camera_view(self.scene, cam, foot)
            assert abs(a - 0.5) <= 0.005 and 0.05 < b < 0.5 and d > 0, (cam.name, a, b, d)
        print("Arrivals checked", len(self.lenses))
        for obj in self.leaves:
            assert abs(obj.rotation_euler.z - math.pi) < 0.0001
        self.scene.frame_set(193)
        for obj in self.leaves:
            assert abs(abs(obj.rotation_euler.z - math.pi) - math.pi / 2) < 0.0001
        self.scene.frame_set(1)
        print("Gate pivots checked")
