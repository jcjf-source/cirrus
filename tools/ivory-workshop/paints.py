"""Build packed Cycles paints and editable topology from the Cirrus workshop dump."""

import hashlib
from pathlib import Path

import bpy
import numpy as np


def triplets(values):
    # Y is up in the game. Rotate by a positive quarter turn about X.
    p = values[:, [0, 2, 1]].copy()
    p[:, 1] *= -1
    return p


def node(tree, kind, x, y, name=""):
    item = tree.nodes.new("ShaderNode" + kind)
    item.location = (x, y)
    if name:
        item.label = name
    return item


def identify(spec):
    if spec["shader"]:
        return spec["shader"]
    if spec["basic"]:
        return "projection" if spec["transparent"] else "flame"
    if spec["alphaTest"]:
        return "guard"
    for name in ("runner", "flagstones", "marquetry"):
        if spec["name"].endswith(name):
            return name
    return "masonry"


LABELS = {
    "flagstones": "Flagstones · lead and slate",
    "runner": "Oxblood · wool and braid",
    "guard": "Guard · carved plate",
    "hardware": "Gilding · chased and rubbed",
    "pier": "Stone · deep foundations",
    "masonry": "Architecture · stone and timber",
    "marquetry": "Marble · polished inlay",
    "glass": "Glass · fired colours",
    "blade": "Steel · sharpened edges",
    "projection": "Glass · cast on the floor",
    "flame": "Tapery · living light",
    "range": "Rock · the high pass",
}


def paint(spec, kind, images):
    m = bpy.data.materials.new(LABELS[kind])
    m.use_nodes = True
    if hasattr(m.cycles, "emission_sampling"):
        m.cycles.emission_sampling = "NONE"
    tree = m.node_tree
    tree.nodes.clear()
    link = tree.links.new
    out = node(tree, "OutputMaterial", 940, 240)
    surface = node(tree, "BsdfPrincipled", 560, 240)
    link(surface.outputs[0], out.inputs["Surface"])
    src = node(tree, "VertexColor", -1080, 315, "Original paint")
    src.layer_name = "Tint"
    colour = src.outputs["Color"]
    tex = spec["map"]
    if tex is not None:
        pigment = node(tree, "TexImage", -1100, 60, "Colour atlas")
        pigment.image = images[tex]
        if kind == "guard":
            pigment.extension = "EXTEND"
            link(pigment.outputs["Alpha"], surface.inputs["Alpha"])
        mixed = node(tree, "MixRGB", -715, 265, "Paint over carved surface")
        mixed.blend_type = "MULTIPLY"
        mixed.inputs[0].default_value = 1
        link(colour, mixed.inputs[1])
        link(pigment.outputs["Color"], mixed.inputs[2])
        colour = mixed.outputs[0]
    tint = node(tree, "VectorMath", -430, 305, "Material colour")
    tint.operation = "MULTIPLY"
    link(colour, tint.inputs[0])
    tint.inputs[1].default_value = spec["tint"]
    light = tint.outputs[0]
    link(light, surface.inputs["Base Color"])
    polish = node(tree, "Attribute", -400, -36, "Rubbed metal")
    polish.attribute_name = "Polish"
    link(polish.outputs["Fac"], surface.inputs["Metallic"])
    rough = node(tree, "MapRange", 36, -40, "Roughness of stone and trim")
    link(polish.outputs["Fac"], rough.inputs[0])
    rough.inputs["To Min"].default_value = {
        "flagstones": 0.54,
        "blade": 0.28,
        "marquetry": 0.225,
        "guard": 0.38,
        "hardware": 0.43,
        "runner": 0.84,
        "glass": 0.27,
        "range": 0.91,
    }.get(kind, 0.65)
    rough.inputs["To Max"].default_value = 0.275 if kind != "marquetry" else 0.18
    link(rough.outputs[0], surface.inputs["Roughness"])
    normal = spec["normal"]
    if normal is not None:
        image = node(tree, "TexImage", -1070, -400, "Carving relief")
        image.image = images[normal]
        relief = node(tree, "NormalMap", -586, -409, "Stone pores")
        relief.inputs["Strength"].default_value = 0.43 if kind == "flagstones" else 0.35
        link(image.outputs["Color"], relief.inputs["Color"])
        link(relief.outputs[0], surface.inputs["Normal"])
    if kind == "runner":
        surface.inputs["Sheen Weight"].default_value = 0.036
        surface.inputs["Specular IOR Level"].default_value = 0.147
        surface.inputs["Sheen Tint"].default_value = (0.587, 0.123, 0.081, 1)
        surface.inputs["Sheen Roughness"].default_value = 0.48
    if kind in {"marquetry", "guard", "blade"}:
        surface.inputs["Coat Weight"].default_value = 0.17
        surface.inputs["Coat Roughness"].default_value = 0.23
    emission = {
        "glass": 2.2,
        "flame": 9.0,
        "blade": 0.135,
        "hardware": 0.045,
        "guard": 0.046,
        "projection": 0.68,
    }.get(kind)
    if emission:
        link(light, surface.inputs["Emission Color"])
        surface.inputs["Emission Strength"].default_value = emission
    if kind == "projection":
        surface.inputs["Alpha"].default_value = spec["opacity"]
    return m


def metal(kind, c):
    if kind == "blade":
        return np.where(c[:, 2] > 0.15, 0.67, 0.48)
    if kind in {"projection", "flame", "glass", "flagstones", "runner", "range"}:
        return np.zeros(len(c), np.float32)
    r, green, b = c.T
    # Brass reflects the sky. Reject the reds in painted wood and capes.
    mask = np.clip(3.76 * (r - b), 0, 1) * (green > 0.23 * r) * (green > 1.1 * b)
    return 0.64 * mask + (0.085 if kind in {"hardware", "guard"} else 0.022)


def colour_attr(mesh, key, c):
    attr = mesh.color_attributes.new(name=key, type="FLOAT_COLOR", domain="CORNER")
    colour = np.ones((len(c), 4), dtype=np.float32)
    colour[:, :3] = c
    attr.data.foreach_set("color", colour.ravel())
    return attr


def clean_faces(positions, indices):
    # WebGL uses independent face corners at UV and normal seams. Restore
    # connected edges without blending paint, rounding corners or welding
    # across objects. Model a two-sided sheet as one editable surface.
    rounded = np.rint(positions.astype(np.float64) * 1e6).astype(np.int32)
    _, first, ids = np.unique(rounded, axis=0, return_index=True, return_inverse=True)
    faces = ids.reshape(-1)[indices].reshape(-1, 3)
    corners = positions[first]
    a, b, c = faces.T
    normal = np.cross(corners[b] - corners[a], corners[c] - corners[a])
    keep = np.einsum("ij,ij->i", normal, normal) > 1e-19
    good = np.flatnonzero(keep)
    _, once = np.unique(np.sort(faces[good], axis=1), axis=0, return_index=True)
    select = good[np.sort(once)]
    used, loops = np.unique(faces[select].ravel(), return_inverse=True)
    source = indices.reshape(-1, 3)[select].ravel()
    return corners[used], np.ascontiguousarray(loops, dtype=np.int32), source


class Library:
    def __init__(self, root, data):
        self.root, self.data = Path(root), data
        self.images, self.pixels = [], {}
        self.materials, self.kinds = [], []
        self.meshes, self.hashes = {}, {}
        self.faces = 0
        for tex in data["textures"]:
            i = tex["id"]
            image = bpy.data.images.load(str(self.root / "tex" / (str(i) + ".png")))
            assert list(image.size) == [tex["w"], tex["h"]]
            image.name = "Palace · %02d" % (i + 1)
            image.colorspace_settings.name = "sRGB" if tex["space"] == "srgb" else "Non-Color"
            if not tex["space"]:
                image.alpha_mode = "CHANNEL_PACKED"
            image.pack()
            image.filepath = "//Textures/Palace-%02d.png" % (i + 1)
            self.images.append(image)
        for spec in data["materials"]:
            kind = identify(spec)
            self.kinds.append(kind)
            self.materials.append(paint(spec, kind, self.images))
            for ch in ("map", "normal"):
                i = spec[ch]
                if i is not None and self.images[i].name.startswith("Palace"):
                    self.images[i].name = LABELS[kind].split(" · ")[0] + " · " + ch

    def study(self, tex, uv, kind, rgb):
        if tex is None:
            return np.clip(rgb * (1.75 if kind in {"glass", "flame"} else 1), 0, 1)
        # Solid mode has a second, baked colour layer and works without a GPU.
        if tex not in self.pixels:
            image = self.images[tex]
            buf = np.empty(len(image.pixels), np.float32)
            image.pixels.foreach_get(buf)
            self.pixels[tex] = buf.reshape((image.size[1], image.size[0], 4))
        pixels = self.pixels[tex]
        h, w = pixels.shape[:2]
        coords = np.clip(uv, 0, 0.99999) if kind == "guard" else uv - np.floor(uv)
        pigment = pixels[
            (coords[:, 1] * h).astype(np.int32) % h, (coords[:, 0] * w).astype(np.int32) % w, :3
        ]
        bias = 0.03 if kind == "runner" else 0.134
        return np.clip(rgb * (bias + (1 - bias) * pigment), 0, 1)

    def mesh(self, title, j, material, offset=(0, 0, 0)):
        path = self.root / "mesh" / (str(j) + ".bin")
        if j not in self.hashes:
            self.hashes[j] = hashlib.sha256(path.read_bytes()).digest()
        key = self.hashes[j], material, tuple(offset)
        if key in self.meshes:
            return self.meshes[key]
        raw = path.read_bytes()
        meta = self.data["geos"][j]
        n = meta["n"]
        assert len(raw) == 4 * (11 * n + meta["ic"])
        block = np.frombuffer(raw, np.float32)
        pos = block[: 3 * n].reshape(n, 3) - np.array(offset, np.float32)
        norm = block[3 * n : 6 * n].reshape(n, 3)
        col = block[6 * n : 9 * n].reshape(n, 3)
        st = block[9 * n : 11 * n].reshape(n, 2)
        indices = block[11 * n :].view(np.uint32)
        points, loops, ix = clean_faces(triplets(pos), indices)
        assert len(ix) and len(ix) == len(loops) and len(ix) % 3 == 0, title
        mesh = bpy.data.meshes.new(title)
        self.meshes[key] = mesh
        mesh.vertices.add(len(points))
        mesh.vertices.foreach_set("co", points.ravel())
        mesh.loops.add(len(ix))
        mesh.loops.foreach_set("vertex_index", loops)
        mesh.polygons.add(len(ix) // 3)
        mesh.polygons.foreach_set("loop_start", np.arange(0, len(ix), 3, dtype=np.int32))
        mesh.polygons.foreach_set("use_smooth", np.ones(len(ix) // 3, np.bool_))
        mesh.update(calc_edges=True)
        mesh.materials.append(self.materials[material])

        kind = self.kinds[material]
        spec = self.data["materials"][material]
        tex = spec["map"]
        uv = st[ix]
        if tex is not None:
            t = self.data["textures"][tex]
            uv *= t["repeat"]
            if not t["flip"]:
                uv[:, 1] = 1 - uv[:, 1]
        mesh.uv_layers.new(name="Paint").data.foreach_set("uv", uv.ravel())
        colour = col[ix]
        colour_attr(mesh, "Tint", colour)
        finish = mesh.attributes.new("Polish", "FLOAT", "CORNER")
        finish.data.foreach_set("value", np.asarray(metal(kind, colour), np.float32))
        tone = self.study(tex, uv, kind, colour * np.asarray(spec["tint"], np.float32))
        mesh.color_attributes.active_color = colour_attr(mesh, "Study", tone)
        normals = triplets(norm[ix])
        length = np.linalg.norm(normals, axis=1)
        normals /= np.where(length > 1e-5, length, 1)[:, None]
        mesh.normals_split_custom_set(normals.tolist())
        if mesh.validate(verbose=False):
            print("Checked topology", title, j, len(ix) // 3, len(mesh.polygons))
        self.faces += len(mesh.polygons)
        return mesh
