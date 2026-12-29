"""Bind the browser's vector drawing sheets with a measured plan, register and fitting checks.

Run after sheets/build.mjs --print. Only the rendered plates are raster images.
All links are internal and work without the game, a browser or a model viewer.
"""

import argparse
import io
import json
import os
import subprocess
from pathlib import Path

import pikepdf as pdf
from fontTools.ttLib import TTFont
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as Face
from reportlab.pdfgen.canvas import Canvas

W, H = 1200, 750
INK, BOX, RULE = "#15151c", "#201f28", "#594535"
CREAM, GOLD, STONE = "#f8ebd1", "#dfb67c", "#d5ccc2"
RED, SKY = "#723039", "#91d5dc"
BODY, DISPLAY = "GowunDodum", "GowunBatang"
IDS = list("ABC") + [f"{i:02}" for i in range(1, 13)]
SHEETS = {name: 5 + i for i, name in enumerate(IDS)}


def fonts():
    base = Path(__file__).resolve().parents[3] / "art/fonts"
    for alias, file in [(BODY, "dodum-latin-400"), (DISPLAY, "batang-latin-700")]:
        with TTFont(base / f"gowun-{file}-normal.woff2") as font:
            font.flavor = None
            stream = io.BytesIO()
            font.save(stream)
            stream.seek(0)
            pdfmetrics.registerFont(Face(alias, stream))


class Book:
    def __init__(self, root):
        self.root = root
        self.folder = root / "tmp/pdfs"
        self.parts = self.folder / "sheets"
        self.pages = self.folder / "pages.pdf"
        self.survey = json.loads((root / "schedule.json").read_text(encoding="utf-8"))["assemblies"]
        self.world = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
        self.plates = {i: self.survey[i]["label"].split(" · ")[1] for i in IDS}
        self.links = []
        self.headings = {}
        self.c = Canvas(str(self.pages), pagesize=(W, H), pageCompression=1, invariant=1)
        self.page = 1

    def rect(self, x, y, w, h, col):
        self.c.setFillColor(HexColor(col))
        self.c.rect(x, H - y - h, w, h, fill=1, stroke=0)

    def path(self, pts, fill=None, stroke=GOLD, width=1):
        p = self.c.beginPath()
        for i, (x, y) in enumerate(pts):
            (p.lineTo if i else p.moveTo)(x, H - y)
        if fill:
            p.close()
            self.c.setFillColor(HexColor(fill))
        self.c.setLineWidth(width)
        self.c.setStrokeColor(HexColor(stroke))
        self.c.drawPath(p, fill=int(bool(fill)), stroke=1)

    def text(self, x, y, text, size=15, color=CREAM, face=BODY, align="left", tracking=0, limit=None):
        length = pdfmetrics.stringWidth(text, face, size) + tracking * (len(text) - 1)
        if limit is not None and length > limit + 0.1:
            raise ValueError(f"{text!r} exceeds {limit} pt by {length - limit:.1f} pt")
        at = x - length * {"left": 0, "center": 0.5, "right": 1}[align]
        if at < 0 or at + length > W:
            raise ValueError(f"Outside page {self.page}: {text!r}")
        ref = self.c.beginText(at, H - y)
        ref.setFont(face, size)
        ref.setCharSpace(tracking)
        ref.setFillColor(HexColor(color))
        ref.textOut(text)
        ref.setCharSpace(0)
        self.c.drawText(ref)

    def label(self, x, y, text, align="left", limit=None):
        self.text(x, y, text.upper(), 10.7, GOLD, align=align, tracking=1.65, limit=limit)

    def prose(self, x, y, lines, size=15, width=360):
        for i, row in enumerate(lines):
            self.text(x, y + size * 1.45 * i, row, size, STONE, limit=width)

    def link(self, x, y, w, h, target):
        self.links.append((self.page, [x, H - y - h, x + w, H - y], target))

    def photo(self, file, x, y, w, h):
        png = self.root / (file + ".png")
        jpg = self.folder / (file + ".jpg")
        if not jpg.exists() or jpg.stat().st_mtime_ns < png.stat().st_mtime_ns:
            jpg.parent.mkdir(exist_ok=True, parents=True)
            subprocess.run(
                [
                    os.getenv("MAGICK", "magick"),
                    str(png),
                    "-strip",
                    "-sampling-factor",
                    "4:4:4",
                    "-quality",
                    "92",
                    str(jpg),
                ],
                check=True,
                env=dict(os.environ, MAGICK_THREAD_LIMIT="1"),
            )
        image = str(jpg)
        with png.open("rb") as stream:
            stream.seek(16)
            pw, ph = (int.from_bytes(stream.read(4), "big") for _ in range(2))
        r = max(w / pw, h / ph)
        self.c.saveState()
        clip = self.c.beginPath()
        clip.rect(x, H - y - h, w, h)
        self.c.clipPath(clip, stroke=0, fill=0)
        self.c.drawImage(image, x + (w - pw * r) / 2, H - y - (h + ph * r) / 2, pw * r, ph * r)
        self.c.restoreState()

    def header(self, n, section, title):
        self.page = n
        self.headings[n] = title
        self.rect(0, 0, W, H, INK)
        self.rect(32, 0, W - 64, 2, GOLD)
        self.label(38, 36, "The Ivory Throne   /   " + section)
        self.text(36, 83, title, 37, face=DISPLAY)
        self.rect(32, 104, W - 64, 0.6, RULE)
        self.label(W - 38, 36, f"Cirrus   /   VII     •     {n:02}", align="right")
        for j, (label, dest) in enumerate([("Hall plan", 2), ("Register", 3)]):
            x = W - 38 - 120 * (1 - j)
            self.text(x, 80, label, 15, SKY if n != dest else GOLD, align="right")
            if n != dest:
                self.link(x - 98, 54, 100, 40, dest)
        self.rect(32, 698, W - 64, 0.6, RULE)
        self.label(38, 726, "Architecture    /    Stage studies")
        self.label(W - 38, 726, "Metres    /    Explore", align="right")

    def cover(self):
        self.headings[1] = "The Ivory Throne"
        self.rect(0, 0, W, H, INK)
        self.photo("walk/causeway/crown", 438, 0, W - 438, H)
        self.rect(433, 0, 2, H, GOLD)
        self.rect(46, 0, 84, 119, RED)
        self.path([(46, 119), (46, 140), (88, 125), (130, 140), (130, 119)], RED, RED)
        self.text(88, 88, "VII", 27, face=DISPLAY, align="center")
        self.label(48, 201, "Cirrus     /     Realm studies")
        self.text(44, 289, "The Ivory", 69, face=DISPLAY, limit=369)
        self.text(44, 371, "Throne", 78, face=DISPLAY, limit=368)
        self.rect(48, 410, 56, 2, GOLD)
        self.prose(48, 448, ["A palace in twelve stages", "Construction drawings and fitting checks"], 16)
        for i, (name, dest) in enumerate(
            [("Hall plan", 2), ("Drawing register", 3), ("The return walk", 4)]
        ):
            y = 568 + i * 44
            self.rect(48, y - 26, 318, 0.7, RULE)
            self.text(48, y, name, 16)
            self.label(366, y, f"{dest:02}", align="right")
            self.link(45, y - 27, 334, 42, dest)
        self.c.showPage()

    def plan(self):
        self.header(2, "The outward walk", "One palace, two return aisles")
        x0, y0, scale = 250, 399, 1.255

        def point(x, z):
            return x0 + x * scale, y0 + z * scale

        self.rect(35, 118, 428, 564, BOX)
        for z in range(-200, 201, 40):
            self.rect(45, point(0, z)[1], 408, 0.3, "#41373a")
        for x in range(-160, 161, 40):
            self.rect(point(x, 0)[0], 120, 0.3, 558, "#41373a")
        stages = self.world["stages"]
        for b in self.world["paths"]:
            x, z = b["A"]
            dx, dz = b["d"]
            self.path(
                [point(x + dx * t, z + dz * t) for t in (b["s0"] - 1, b["s1"] + 1)],
                stroke="#865242" if b["carpet"] else "#75624d",
                width=2 * b["w"] * scale,
            )
        for room in self.world["rooms"]:
            x, z = room["x"], room["z"]
            self.path(
                [point(x + u, z + v) for u, v in room["rim"]],
                RED if room["stage"] == "causeway" else "#37323a",
            )
            u, v = point(x, z)
            self.c.setFillColor(HexColor(INK))
            self.c.circle(u, H - v, 9.3, fill=1, stroke=1)
            self.text(u, v + 3.3, str(room["i"] + 1), 10.4, face=DISPLAY, align="center")
            number = next(j for j, s in enumerate(stages, 1) if s["slug"] == room["stage"])
            self.link(u - 12, v - 12, 24, 24, SHEETS[f"{number:02}"])
        self.path([(410, 174), (419, 149), (428, 174), (419, 169)], GOLD)
        self.label(419, 140, "N", align="center")
        self.label(57, 645, "40 m")
        self.rect(57, 657, 40 * scale, 2, CREAM)
        for i in (0, 20, 40):
            self.rect(57 + i * scale, 654, 1.2, 8, CREAM)
        self.label(501, 141, "Plate")
        self.label(590, 141, "Stage")
        self.label(965, 141, "Landings")
        self.label(1157, 141, "Drawing", align="right")
        for j, s in enumerate(stages, 1):
            y = 154 + (j - 1) * 34
            lands = [str(i + 1) for i in s["rooms"]]
            self.rect(493, y, 668, 0.5, RULE)
            self.text(502, y + 23, f"{j:02}", 16, GOLD, DISPLAY)
            self.text(590, y + 23, s["name"], 15.8, limit=349)
            self.text(965, y + 23, " · ".join(lands), 14, STONE, limit=125)
            page = SHEETS[f"{j:02}"]
            self.text(1156, y + 23, f"{page:02}", 15, SKY, align="right")
            self.link(495, y, 665, 34, page)
        self.rect(493, 562, 668, 0.6, RULE)
        self.prose(
            501,
            591,
            [
                "Start at 1 and follow the red carpet to 4. Turn towards the doors. The west aisle",
                "leads past the chapel and the banners. The east aisle runs through the armoury.",
                "Both return to 19. Approach the bronze splice to see the seal at 20.",
            ],
            15.1,
            660,
        )
        self.text(501, 675, "Select a landing or stage to open its drawing.", 14, SKY)
        self.c.showPage()

    def register(self):
        self.header(3, "Measurements", "Drawing register")
        for x, value in [
            (46, "Plate"),
            (133, "Assembly"),
            (410, "At rest"),
            (740, "Full travel"),
            (1057, "Page"),
        ]:
            self.label(x, 142, value)
        for i, key in enumerate(IDS):
            a = self.survey[key]
            y = 155 + i * 30
            if key in "ABC":
                self.rect(33, y, 1135, 30, BOX)
            self.rect(33, y, 1135, 0.5, RULE)
            self.text(48, y + 21, key, 15.4, GOLD, DISPLAY)
            self.text(133, y + 21, self.plates[key], 15, limit=257)
            for x, field in [(410, "size"), (740, "sweep")]:
                value = " × ".join(f"{f:.3f}".rstrip("0").rstrip(".") for f in a[field])
                self.text(
                    x,
                    y + 21,
                    value,
                    14.5,
                    GOLD if field == "sweep" and a["size"] != a["sweep"] else STONE,
                    limit=292,
                )
            self.text(1059, y + 21, f"{SHEETS[key]:02}", 15, SKY)
            self.link(33, y, 1135, 30, SHEETS[key])
        self.rect(33, 605, 1135, 0.6, RULE)
        self.prose(
            44,
            633,
            [
                "Read width × height × depth in metres. Full travel includes every hinge angle and both limits of the balance.",
                "Each plan places the approach at the lower edge. On each drawing, four views share a scale with a 1.8 m figure.",
            ],
            14.8,
            1102,
        )
        self.text(
            44,
            681,
            "Select a row to open its drawing. The numbered pennant returns here. The floor plan opens the hall map.",
            14,
            SKY,
        )
        self.c.showPage()

    def facing(self):
        self.header(4, "The return walk", "Which way are the guards facing?")
        for i, (image, text) in enumerate(
            [("mantles", "01    On the carpet"), ("visors", "02    On the return aisle")]
        ):
            x = 36 + 578 * i
            self.photo("walk/causeway/" + image, x, 128, 550, 309.375)
            self.label(x, 461, text)
        self.photo("walk/causeway/nick", 36, 489, 329, 185)
        self.text(397, 527, "Look for the nick in the shield.", 26, face=DISPLAY)
        self.prose(
            397,
            563,
            [
                "From the carpet, each mantle hides the guard’s hands. Step into the aisle and",
                "look across the same pair. The visors face the doors, each turned 12° outwards.",
                "The chipped shield stays on the same socket as you walk round the plinth.",
            ],
            16,
            760,
        )
        self.text(397, 665, "A    Guard plinth      /      01    The Causeway", 15, SKY)
        self.link(397, 642, 153, 36, SHEETS["A"])
        self.link(561, 642, 192, 36, SHEETS["01"])
        self.c.showPage()

    def shared(self):
        self.header(20, "Fitting checks    /    A + B", "Two pairs and one shared pier")
        for i, (key, label) in enumerate(
            [
                ("01", "Detail    /    0.78×"),
                ("02", "Long rank    /    1.056×"),
                ("04", "Double bay    /    8 m pitch"),
            ]
        ):
            x = 36 + 381 * i
            self.photo("plates/" + key + "-fitting", x, 128, 366, 205.875)
            self.label(x, 360, label)
            self.link(x, 128, 366, 241, SHEETS["A" if i < 2 else "B"])
        for col, (title, marks, caption, note) in enumerate(
            [
                (
                    "Guard centres",
                    ["-2 m", "+2 m"],
                    "Two mounts on an 8 m plinth",
                    [
                        "Keep the mounts 4 m apart. The detailed pair rises to",
                        "3.32 m on the stone. The lighter pair reaches 3.18 m.",
                        "Both rest on the same 0.45 m cap.",
                    ],
                ),
                (
                    "Bay centres",
                    ["-8 m", "0", "+8 m"],
                    "Three piers under two arches",
                    [
                        "Place both arches on a single central pier. The spring",
                        "line stays 9 m above the floor. Repeat the opening at",
                        "8 m intervals. The end caps extend beyond that pitch.",
                    ],
                ),
            ]
        ):
            x = 39 + 582 * col
            centre = x + 249
            self.rect(x, 392, 535, 0.6, RULE)
            self.text(x, 434, title, 25, face=DISPLAY)
            self.rect(centre - 205, 480, 410, 2, GOLD)
            for j, label in enumerate(marks):
                d = (j - (len(marks) - 1) / 2) * 205
                self.rect(centre + d - 5, 471, 10, 20, CREAM)
                self.text(centre + d, 512, label, 13, STONE, align="center")
            self.label(x, 560, caption)
            self.prose(x, 598, note, 16, 538)
        self.c.showPage()

    def motion(self):
        self.header(21, "Fitting checks    /    C + 05 + 08", "Leave room for the moving parts")
        rows = [
            (
                "C",
                "Suspended pans",
                "11",
                "12",
                "±0.157 rad",
                [
                    "The pans stay upright as the beam swings. Both bowls",
                    "clear the piers and checker sill, including on the larger",
                    "gauge in the black square.",
                ],
            ),
            (
                "05",
                "Armoury grille",
                "05",
                "06",
                "0° to 110°",
                [
                    "Measure depth with the grille open. The blade screen",
                    "grows from 4.66 m to 5.52 m across the sweep. Keep",
                    "its lower edge clear of the approach.",
                ],
            ),
            (
                "08",
                "Great doors",
                "09",
                "10",
                "45° and 90°",
                [
                    "Each leaf is 7 m wide. At full travel the portal leaves",
                    "13.60 m clear over the 11.80 m crossing. The bronze",
                    "repair stays on the same leaf.",
                ],
            ),
        ]
        for i, (key, title, a, b, extent, lines) in enumerate(rows):
            y = 122 + i * 193
            for j, num in enumerate([a, b]):
                self.photo("plates/" + num + "-fitting", 35 + j * 323, y, 313, 176.06)
            self.label(707, y + 22, key + "     /     " + extent)
            self.text(706, y + 60, title, 24, face=DISPLAY)
            self.prose(707, y + 96, lines, 15.4, 455)
            self.link(35, y, 1120, 178, SHEETS[key])
        self.c.showPage()

    def silhouettes(self):
        self.header(22, "Sightlines    /    portrait", "Three ways to read the floor")
        rows = [
            (
                "causeway/phone",
                "01",
                "The empty canopy",
                [
                    "The gold-edged carpet leads between the two banks of guards.",
                    "The steps are the only interruption at the far end.",
                ],
            ),
            (
                "sword-rack/phone",
                "05",
                "The armoury",
                [
                    "The screens stand at alternating depths. Follow their dark",
                    "plinths and look for the empty sockets above the lowest rail.",
                ],
            ),
            (
                "citadel/phone-gap",
                "09",
                "The missing guard",
                [
                    "The line of shields breaks on the eastern bank. The ribbon",
                    "trails from the only socket without a guard.",
                ],
            ),
        ]
        for i, (name, key, title, lines) in enumerate(rows):
            x = 37 + 241 * i
            self.photo("walk/" + name, x, 128, 224, 224 * 844 / 390)
            self.label(x, 644, key + "    /    " + title, limit=230)
            self.link(x, 126, 224, 529, SHEETS[key])
            y = 175 + i * 153
            self.text(777, y, key + "    " + title, 21, face=DISPLAY)
            self.prose(777, y + 34, lines, 13.3, 391)
        self.label(777, 640, "390 × 844     /     2× capture")
        self.c.showPage()

    def build(self, dest):
        self.cover()
        self.plan()
        self.register()
        self.facing()
        self.shared()
        self.motion()
        self.silhouettes()
        self.c.save()
        result = pdf.Pdf.new()
        with pdf.Pdf.open(self.pages) as pages:
            result.pages.extend(pages.pages[:4])
            for key, index in SHEETS.items():
                with pdf.Pdf.open(self.parts / f"{key}.pdf") as plate:
                    if len(plate.pages) != 1 or list(plate.pages[0].mediabox) != [0, 0, W, H]:
                        raise ValueError(f"Unexpected print area for plate {key}")
                    result.pages.append(plate.pages[0])
                self.headings[index] = key + " · " + self.plates[key]
                self.links.append((index, [30, H - 91, 95, H], 3))
                self.links.append((index, [911, H - 311, 1170, H - 112], 2))
            result.pages.extend(pages.pages[4:])
        if len(result.pages) != 22:
            raise ValueError("Incomplete page set")
        result.docinfo["/Title"] = "The Ivory Throne · Construction drawings"
        result.docinfo["/Author"] = "Cirrus"
        result.docinfo["/Subject"] = (
            "Realm VII · A continuous palace, fifteen assemblies and their working clearances"
        )
        result.Root.PageMode = pdf.Name.UseOutlines
        result.Root.PageLayout = pdf.Name.SinglePage
        result.Root.Lang = "en-GB"
        with result.open_outline() as outline:
            for page, title in sorted(self.headings.items()):
                item = pdf.OutlineItem(title, page - 1, "Fit")
                outline.root.append(item)
        for page, box, target in self.links:
            row = result.pages[page - 1]
            if "/Annots" not in row:
                row.Annots = pdf.Array()
            link = pdf.Dictionary(
                Type=pdf.Name.Annot,
                Subtype=pdf.Name.Link,
                Rect=box,
                Border=[0, 0, 0],
                Dest=[result.pages[target - 1].obj, pdf.Name.Fit],
                Contents=self.headings[target],
            )
            row.Annots.append(result.make_indirect(link))
        dest.parent.mkdir(exist_ok=True, parents=True)
        result.save(dest, linearize=True, deterministic_id=True)
        with pdf.Pdf.open(dest) as check:
            issues = check.check_pdf_syntax() if hasattr(check, "check_pdf_syntax") else check.check()
            if issues:
                raise ValueError(issues)
            with check.open_outline() as index:
                if len(index.root) != len(self.headings):
                    raise ValueError("Incomplete outline")
            expected = [[] for _ in check.pages]
            for page, _, target in self.links:
                expected[page - 1].append(check.pages[target - 1].objgen)
            for page, targets in zip(check.pages, expected, strict=True):
                if [link.Dest[0].objgen for link in page.Annots] != targets:
                    raise ValueError("Misplaced link")
            print(f"{len(check.pages)} pages, {len(self.links)} links, {dest.stat().st_size:,} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    parser.add_argument("dest", type=Path)
    options = parser.parse_args()
    fonts()
    Book(options.work).build(options.dest)
