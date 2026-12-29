"""Measure every fitted part in the shipped Blender assets, in the game's axes."""

from pathlib import Path
from math import atan2, cos, degrees, pi, radians, sin
import json
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import direction, coordinates


def xyz(v):
    return np.array((v[0], v[2], -v[1]), dtype=float)


def short(v):
    return [round(float(k), 5) for k in v]


def extents(points):
    return np.vstack((points.min(axis=0), points.max(axis=0)))


def arc(a, b, start, stop):
    # Extrema of a cos(t) + b sin(t), including tangencies strictly
    # between the two stops. Vertices follow circular arcs about the pins.
    lo, hi = sorted((start, stop))
    bounds = np.vstack([a * cos(t) + b * sin(t) for t in (lo, hi)])
    phase = np.arctan2(b, a)
    radius = np.hypot(a, b)

    def inside(theta):
        return np.remainder(theta - lo, 2 * pi) <= hi - lo

    high = np.where(inside(phase), radius, bounds.max(axis=0))
    low = np.where(inside(phase + pi), -radius, bounds.min(axis=0))
    return np.array([low.min(), high.max()])


def mechanical(box, vertices, pos, ob, pin, lean):
    name = ob["Piece"]
    travel = ob.get("Travel in degrees")
    swept = box.copy()
    if travel:
        x, _, z = (vertices - pos).T
        swept[:, 0] = pos[0] + arc(x, z, 0, radians(travel))
        swept[:, 2] = pos[2] + arc(z, -x, 0, radians(travel))
    elif name in {"beam", "left pan", "right pan"}:
        # The bowls remain upright. It is only the moving suspension
        # point that follows the circle of the beam.
        angle = (-0.157 - lean, 0.157 - lean)
        if name == "beam":
            x, y, _ = (vertices - pos).T
            swept[:, 0] = pos[0] + arc(x, -y, *angle)
            swept[:, 1] = pos[1] + arc(y, x, *angle)
        else:
            x = np.array([pos[0] - pin[0]])
            y = x * np.tan(lean)
            swept[:, 0] += arc(x, -y, *angle) - x[0]
            swept[:, 1] += arc(y, x, *angle) - y[0]
    assert np.all(swept[0] <= box[0] + 1e-4) and np.all(swept[1] >= box[1] - 1e-4)
    return swept


def measure(model):
    label = model.name.removeprefix("Source · ")
    bearing = float(model["Installed bearing (deg)"])
    origin = np.array(model.instance_offset)
    axes = direction(bearing, 0).astype(float)
    items = sorted((o for o in model.objects if o.type == "MESH"), key=lambda ob: ob.name)
    parts = []
    beam = next((o for o in items if o["Piece"] == "beam"), None)
    pin, lean = None, 0
    if beam:
        pin = axes @ (np.array(beam.matrix_world.translation) - origin)
        shaft = axes @ np.array(beam.matrix_world.col[0].xyz)
        lean = atan2(shaft[1], shaft[0])
        assert abs(lean) < 0.158
    closed, motion = [], []
    for ob in items:
        pos = axes @ (np.array(ob.matrix_world.translation) - origin)
        vertices = (coordinates([ob]) - origin) @ axes.T
        box = extents(vertices)
        travel = mechanical(box, vertices, pos, ob, pin, lean)
        closed.append(box)
        motion.append(travel)
        bearing_vector = axes @ np.array(ob.matrix_world.col[0].xyz)
        yaw = degrees(atan2(-bearing_vector[2], bearing_vector[0]))
        parts.append(
            dict(
                name=ob["Piece"],
                object=ob.name,
                zone=ob["Zone"],
                origin=short(pos),
                yaw=round(yaw, 4),
                size=short(box[1] - box[0]),
                sweep=short(travel[1] - travel[0]),
                low=short(travel[0]),
                high=short(travel[1]),
                travel=ob.get("Travel in degrees", 0),
                paint=ob.active_material.name,
                triangles=len(ob.data.loop_triangles),
            )
        )
    low, high = extents(np.vstack(closed))
    swept_low, swept_high = extents(np.vstack(motion))
    width = high - low
    assert np.allclose(width, list(model["Width, height, depth (m)"]), atol=0.001), (label, width)
    print(label, short(width), short(swept_high - swept_low))
    return dict(
        label=label,
        bearing=bearing,
        origin=short(xyz(origin)),
        size=short(width),
        low=short(low),
        high=short(high),
        sweep=short(swept_high - swept_low),
        sweptLow=short(swept_low),
        sweptHigh=short(swept_high),
        parts=parts,
    )


def outline(ob):
    # Plan silhouette for locating the installed object. Work to 1 cm
    # here, leaving full-precision geometry for the socket measurements.
    name = ob["Piece"]
    if name[:2].isdigit() or name in {
        "western rail",
        "eastern rail",
        "B · open arch",
        "B · clustered pier",
        "A · guard plinth",
        "C · balance frame",
        "west leaf",
        "east leaf · bronze splice",
    }:
        coords = coordinates([ob])[:, :2]
        pts = sorted(set(map(tuple, np.rint(coords * 100).astype(np.int32).tolist())))

        def side(sequence):
            line = []
            for x, y in sequence:
                while len(line) >= 2:
                    a, b = line[-2]
                    c, d = line[-1]
                    if (c - a) * (y - b) > (d - b) * (x - a):
                        break
                    line.pop()
                line.append((x, y))
            return line[:-1]

        hull = side(pts) + side(reversed(pts))
        return [[x / 100, -y / 100] for x, y in hull]
    return []


def survey(filename, dest):
    bpy.ops.wm.open_mainfile(filepath=str(filename.resolve()), load_ui=False, use_scripts=False)
    scene = next(s for s in bpy.data.scenes if s.name.startswith("01 · "))
    bpy.context.window.scene = scene
    scene.frame_set(1)
    bpy.context.view_layer.update()
    models = [c for c in bpy.data.collections if c.asset_data and c.name.startswith("Source · ")]
    assert len(models) == 15
    readings = [measure(model) for model in models]
    names = {p["name"] for r in readings for p in r["parts"]}
    names.update(["Sworn guard", "the nick", "western rail", "11 · lance", "11 · helm"])
    placed = []
    for ob in scene.objects:
        name = ob.get("Piece")
        if name not in names or not ob["Zone"].startswith("r"):
            continue
        axis = xyz(ob.matrix_world.col[0].xyz)
        pos = xyz(ob.matrix_world.translation)
        placed.append(
            dict(
                piece=name,
                object=ob.name,
                zone=ob["Zone"],
                xyz=short(pos),
                hull=outline(ob),
                yaw=round(degrees(atan2(-axis[2], axis[0])), 4),
                scale=short(np.abs(xyz(ob.matrix_world.to_scale()))),
            )
        )
    report = dict(assemblies={r["label"].split()[0]: r for r in readings}, placements=placed)
    dest.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(sum(len(r["parts"]) for r in readings), "parts,", len(placed), "room placements")


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :]
    if len(args) != 2:
        raise SystemExit("After -- supply a blend and a destination .json")
    survey(*map(Path, args))
