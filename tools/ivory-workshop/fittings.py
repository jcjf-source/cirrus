"""Matching sight lines for the two guards, bay joint and moving assemblies."""

import bpy
import numpy as np

from bench import isolate, pieces, select
from palace import marker
from studio import Studio, coordinates


def fittings(palace):
    desk = Studio(assemblies=True, title="06 · Fittings")
    bpy.context.window.scene = palace.scene
    parts = {label.split()[0]: items for label, _, _, _, items in pieces(palace)}
    long_pair = select(
        palace,
        "sentries",
        {"A · guard plinth", "Sworn guard", "the nick"},
        (8.45, -8.34),
        3,
    )
    joined = select(
        palace,
        "entry",
        {"B · clustered pier", "B · open arch", "Censer", "Ember", "Crown pennant"},
        (-15.42, -4),
        8.49,
    )
    assert sum(obj["Piece"] == "B · clustered pier" for obj in joined) == 3
    assert sum(obj["Piece"] == "B · open arch" for obj in joined) == 2
    towers = [ob for ob in parts["08"] if ob["Piece"] != "08 · portal"]
    assert len(towers) == 4
    fittings = [
        ("A · Close pair", parts["A"], 18, 20, (1,)),
        ("A · Nicked shield", long_pair, 18, 20, (25,)),
        ("A · Mantles", long_pair, 198, 20, (49,)),
        ("B · Shared pier", joined, 107, 14, (73,)),
        ("05 · Grille", parts["05"], 109, 23, (97, 115)),
        ("01 · Crown braces", parts["01"], 159, 19, (145,)),
        ("08 · Door travel", towers, 180, 72, (169, 181, 193)),
        ("C · Pan travel", parts["C"], -90, 4, (239, 286)),
    ]
    # The camera must fit the union of the extreme poses. All instances
    # still reference the same objects and pivots as the in-game views.
    for i, (label, objects, yaw, pitch, frames) in enumerate(fittings):
        # The full blade screen already has its own assembly plate. Here
        # frame just the moving grille and the adjacent sword clips.
        grille = objects is parts["05"]
        target = [ob for ob in objects if ob["Piece"] == "05 · swinging grille"] if grille else objects
        samples = []
        for index in frames:
            palace.scene.frame_set(index)
            samples.append(coordinates(target))
        points = np.vstack(samples)
        model = isolate("Cut · " + label, objects)
        group, root, mid = desk.station(i, label, points, yaw, pitch, first=frames[0])
        desk.link(group, root, mid, model)
        cam = desk.scene.timeline_markers[label].camera
        if label.startswith("A · "):
            cam.data.ortho_scale = 10.38
        if grille:
            cam.data.ortho_scale *= 1.174
            cam.data.clip_end += 15
        for point in frames[1:]:
            marker(desk.scene, cam, point, f"{label} · {point}")
    palace.scene.frame_set(1)
