"""The skins of those who wait in the Thousand Lamps and on the Choir Stair: lays each concept painting in concept-art/bosses/roster/03_thousand_lamps and
04_choir_stair on a sheet, with cloth, wax, iron, gold and fire beside it for wherever nobody painted them (there are no turnarounds of these). Writes
art/boss/<name>.webp, js/nightmaps.js (where each piece lies on its sheet) and tools/<name>.rgb (the sheet again, for the sculptors to read; not kept).
Run it before tools/wick.mjs and the rest: python tools/night.py [name ...] (Pillow, numpy).

Places are written in the painting's own pixels, 2336 across, here and in the sculpting scripts alike. tools/nightmasks.json goes round each of them, so
that no wall is painted on their edges."""
import glob
import json
import os
import re
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from painted import evened, noise, smooth
from orchard import Sheet as Plain, cracks, gilded, mirrored, porcelain, scaled
from shelf import ROOT, picked

MASKS = json.load(open(ROOT + '/tools/nightmasks.json'))


class Sheet(Plain):
    def __init__(self, name, size):
        super().__init__(name, size)
        self.px[..., 3] = 0  # nothing at the edge of what is cut out

    def save(self):
        os.makedirs(ROOT + '/art/boss', exist_ok=True)
        Image.fromarray(self.px, 'RGBA').save(f'{ROOT}/art/boss/{self.name}.webp', quality=86, method=4, exact=True)
        open(f'{ROOT}/tools/{self.name}.rgb', 'wb').write(Image.fromarray(self.px[..., :3]).filter(ImageFilter.GaussianBlur(3)).tobytes())
        path = ROOT + '/js/nightmaps.js'
        got = re.search(r'export default (\{.*\});', open(path, encoding='utf8').read(), re.S) if os.path.exists(path) else None
        old = json.loads(got[1]) if got else {}
        old[self.name] = {'size': self.size, **self.box}
        lines = ',\n'.join(f'  "{k}": {json.dumps(old[k])}' for k in sorted(old))
        open(path, 'w', encoding='utf8', newline='\n').write(
            '// Made by tools/night.py. Do not edit by hand. Each piece: left, top, width and height on the sheet, and for a painting its own left and top and the scale.\n'
            f'export default {{\n{lines}\n}};\n')
        print(self.name, os.path.getsize(f'{ROOT}/art/boss/{self.name}.webp') // 1024, 'KB')


def picture(n):
    return Image.open(glob.glob(f'{ROOT}/concept-art/bosses/roster/0[34]_*/{n}_*.jpg')[0]).convert('RGB')


def mask(size, polys, grow=0, soft=2):
    im = Image.new('L', size, 0)
    d = ImageDraw.Draw(im)
    for p in polys:
        d.polygon([tuple(q) for q in p], fill=255)
    if grow:
        im = im.filter(ImageFilter.MaxFilter(2 * grow + 1) if grow > 0 else ImageFilter.MinFilter(1 - 2 * grow))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(soft))).astype(np.float32) / 255


def spread(a, m):
    """Carries what is inside a mask out over everything beyond it, further and further and softer and softer."""
    out, have = a * m[..., None], m.copy()
    H, W = m.shape
    for k in (4, 10, 26, 64, 160, 400):
        h, w = max(2, H // k), max(2, W // k)
        small = lambda x: np.asarray(Image.fromarray(x.astype(np.float32)).resize((w, h), Image.BOX).resize((W, H), Image.BICUBIC))
        s = np.maximum(small(m), 0)
        c = np.stack([small(a[..., i] * m) for i in range(3)], -1) / np.maximum(s, 1e-3)[..., None]
        k1 = (1 - have) * smooth(0.01, 0.12, s)
        out += np.clip(c, 0, 255) * k1[..., None]
        have += k1
    return out / np.maximum(have, 1e-3)[..., None]


def swatch(a, box, w, h, flat=0.8, k=1.0):
    """Cloth by the yard, cut out of the painting: turned over at its middle so that it repeats, its large lights and darks taken out."""
    l, t, r, b = box
    c = mirrored(a[t:b, l:r], w, h)
    big = np.asarray(Image.fromarray(c.astype(np.uint8)).filter(ImageFilter.GaussianBlur(max(w, h) / 9))).astype(np.float32)
    lum = lambda x: x.mean(2, keepdims=True) + 6
    return c * (lum(big).mean() / lum(big)) ** flat * k


def drape(w, h, dark, light, edge, seed, folds=14):
    """Heavy cloth in strokes that run down it. edge: what it is where it is worn."""
    lit = noise(h, w, (3, folds), seed, True) * 0.55 + noise(h, w, (8, folds * 3), seed + 1, True) * 0.45
    brush = noise(h, w, (26, 150), seed + 2, True)
    k = (smooth(0.35, 0.85, lit) * (0.45 + 0.8 * brush))[..., None]
    worn = smooth(0.64, 0.85, noise(h, w, (9, 26), seed + 3, True) * 0.6 + brush * 0.4)[..., None]
    return np.array(dark) * (0.7 + 0.6 * brush[..., None]) + (np.array(light) - np.array(dark)) * k + np.array(edge) * worn


def iron(w, h, seed, base=(34, 33, 36), high=(92, 90, 92), rust=(70, 38, 18)):
    n = noise(h, w, (11, 11), seed, True) * 0.5 + noise(h, w, (34, 34), seed + 1, True) * 0.3 + noise(h, w, (6, 70), seed + 2, True) * 0.2
    r = smooth(0.56, 0.78, noise(h, w, (7, 7), seed + 3, True) * 0.6 + noise(h, w, (40, 40), seed + 4, True) * 0.4)[..., None]
    c = np.array(base) + (np.array(high) - np.array(base)) * smooth(0.42, 0.78, n)[..., None]
    return c * (1 - 0.75 * r) + np.array(rust) * 0.75 * r * (0.6 + 0.8 * n[..., None])


def hair(w, h, seed, dark=(52, 36, 22), light=(172, 132, 82)):
    """Strands that run up and down."""
    x = np.arange(w)[None] / w
    bend = noise(h, w, (3, 3), seed, True) * 0.05
    s = sum(k * (0.5 + 0.5 * np.sin(2 * np.pi * n * (x + bend) + o)) for n, k, o in ((9, 0.4, 0), (23, 0.35, 1.3), (51, 0.25, 4)))
    s = s * 0.75 + 0.25 * noise(h, w, (4, 90), seed + 1, True)
    return np.array(dark) + (np.array(light) - np.array(dark)) * smooth(0.3, 0.85, s)[..., None]


def flame(w, h, seed, core=(255, 226, 130), body=(250, 140, 34), tip=(168, 40, 10)):
    """A tongue of fire, its root at the top of the piece."""
    y, x = np.mgrid[0:h, 0:w]
    v, u = y / h, x / w * 2 - 1
    lick = (noise(h, w, (4, 3), seed) - 0.5) * 1.1 * v + (noise(h, w, (11, 6), seed + 1) - 0.5) * 0.7 * v ** 0.7
    wide = 0.86 * (1 - v) ** 0.55 * (0.75 + 0.25 * np.sin(v * 7 + seed)) * smooth(0, 0.04, v + 0.03)
    d = np.abs(u + lick) - wide
    streak = noise(h, w, (5, 16), seed + 2)
    al = smooth(0.05, -0.12, d) * smooth(0.0, 0.25, streak + 1 - 1.12 * v)
    hot = np.clip(smooth(0.0, -0.75, d) * (1.25 - v) * (0.55 + 0.75 * streak), 0, 1)[..., None]
    c = np.array(tip) * (1 - smooth(0, 0.45, hot)) + np.array(body) * smooth(0, 0.45, hot)
    c = c * (1 - smooth(0.45, 0.95, hot)) + np.array(core) * smooth(0.45, 0.95, hot)
    return c, al * 255


def rag(c, seed, v0=0.55, holes=0.25):
    """Tears a piece of cloth: whole at the top, in tatters below. Returns how much of it is there."""
    h, w = c.shape[:2]
    v = np.arange(h)[:, None] / h
    t = noise(h, w, (8, 9), seed, True) * 0.5 + noise(h, w, (3, 22), seed + 1, True) * 0.5
    al = smooth(0.02, -0.02, v - v0 - (1 - v0) * 1.5 * (t - 0.12))
    return al * smooth(holes, holes + 0.03, noise(h, w, (16, 14), seed + 2, True) + 0.5 * smooth(0.75, 0.2, v)) * 255


def front(S, a, box, k, polys, at=(0, 0), inset=-2, cut=()):
    """The painting itself, with nothing but them in it."""
    l, t, r, b = box
    m = mask((a.shape[1], a.shape[0]), polys, inset)
    if cut:
        m *= 1 - mask((a.shape[1], a.shape[0]), cut, 2)  # what is wall after all
    c = spread(a, m)[t:b, l:r]
    S.put('front', at, scaled(c, round((r - l) * k), round((b - t) * k)), src=(l, t, k))


def wick():
    a = np.asarray(evened(picture('09'), 110, 0.24)).astype(np.float32)
    S = Sheet('wick', 1792)
    # what the first look round her missed: her veil, her sleeves and the plates on her shoulders
    polys = MASKS['09'] + [
        [(700, 500), (780, 440), (815, 340), (830, 260), (850, 215), (900, 196), (950, 198), (1000, 230), (1040, 300), (1070, 360), (1140, 420), (1250, 440), (1300, 480), (1230, 490), (1165, 480), (1140, 450), (1050, 460), (820, 440), (770, 480), (745, 520)],
        [(800, 480), (770, 540), (726, 600), (760, 612), (700, 700), (735, 760), (800, 700), (830, 600)], [(1010, 520), (1060, 470), (1130, 500), (1178, 598), (1110, 610), (1130, 680), (1100, 760), (1060, 700), (1030, 620)],
        [(505, 800), (545, 770), (600, 770), (740, 680), (750, 740), (650, 830), (600, 850), (520, 900), (505, 890)], [(1120, 690), (1190, 680), (1230, 760), (1320, 805), (1325, 900), (1270, 910), (1200, 800), (1130, 740)],
        [(780, 740), (840, 740), (850, 940), (730, 980), (740, 860)], [(1000, 740), (1050, 710), (1120, 900), (1115, 980), (1000, 890)],
        [(860, 800), (940, 800), (950, 1370), (900, 1450), (840, 1370)], [(650, 1400), (700, 1200), (800, 900), (860, 1200), (840, 1400), (790, 1480)], [(1100, 940), (1240, 1160), (1300, 1300), (1420, 1440), (1300, 1500), (1100, 1540), (980, 1400)],
    ]
    front(S, a, (500, 180, 1430, 1640), 0.98, polys)
    S.put('habit', (920, 0), drape(440, 440, (15, 15, 18), (62, 62, 72), (46, 28, 12), 3))
    S.put('wax', (1368, 0), swatch(a, (925, 1080, 1000, 1190), 416, 440, 0.9))
    for key, x, seed in (('flame', 920, 11), ('flame2', 1184, 17)):
        c, al = flame(256, 440, seed)
        S.put(key, (x, 448), c, al)
    S.put('hair', (1448, 448), hair(256, 440, 7))
    c = drape(430, 440, (15, 15, 18), (60, 59, 68), (60, 34, 12), 21, 10)
    S.put('rag', (920, 896), c, rag(c, 24))
    c = drape(430, 440, (58, 46, 32), (190, 172, 136), (40, 26, 12), 31, 12)
    S.put('shift', (1358, 896), c, rag(c, 34, 0.72, 0.14))
    S.put('iron', (920, 1344), iron(256, 256, 5))
    S.put('gold', (1184, 1344), gilded(256, 256, 3))
    S.save()



def bailiff():
    a = np.asarray(evened(picture('10'), 110, 0.24)).astype(np.float32)
    S = Sheet('bailiff', 2048)
    polys = MASKS['10'] + [
        [(790, 560), (850, 500), (920, 500), (960, 580), (1060, 700), (1080, 800), (1000, 850), (880, 820), (820, 700)], [(990, 560), (1000, 420), (1090, 330), (1200, 330), (1220, 260), (1300, 300), (1400, 240), (1500, 290), (1700, 320), (1800, 380), (1900, 520), (1990, 720), (1960, 860), (1880, 1100), (1740, 1090), (1700, 900), (1160, 900), (1080, 700)],
        [(970, 1060), (1100, 920), (1250, 960), (1230, 1130), (1100, 1340), (1100, 1560), (900, 1590), (880, 1570), (950, 1480), (960, 1200)], [(1580, 960), (1820, 1100), (1800, 1290), (1720, 1400), (1850, 1590), (1650, 1560), (1560, 1200)],
    ]
    front(S, a, (780, 230, 2010, 1620), 1.0, polys)
    S.put('iron', (1240, 0), 0.45 * iron(400, 400, 5, (34, 32, 33), (104, 98, 96), (90, 50, 22)) + 0.65 * swatch(a, (1190, 850, 1330, 960), 400, 400, 0.9))
    S.put('wax', (1648, 0), swatch(a, (1330, 255, 1420, 330), 400, 400, 0.9, 1.0))
    S.put('fire', (1240, 408), swatch(np.asarray(picture('10')).astype(np.float32), (500, 1110, 600, 1290), 256, 256, 0.3, 1.0))
    S.put('gold', (1504, 408), gilded(256, 256, 3))
    c, al = flame(256, 400, 11)
    S.put('flame', (1768, 408), c, al)
    c = drape(560, 560, (26, 12, 14), (92, 46, 46), (70, 44, 20), 21, 10)
    S.put('rag', (1240, 816), c, rag(c, 24, 0.5))
    n, mail = 230, None
    y, x = np.mgrid[0:n, 0:n] / n
    rings = np.maximum.reduce([smooth(0.16, 0.04, np.abs(np.hypot((x * 14 + o) % 1 - 0.5, ((y * 14 + p) % 1 - 0.5) * 1.2) - 0.36)) for o, p in ((0, 0), (0.5, 0.5))])
    S.put('mail', (1808, 816), np.array([14, 12, 11]) + np.array([112, 100, 82]) * rings[..., None] * (0.5 + 0.6 * noise(n, n, (9, 9), 4, True)[..., None]))
    S.save()



def unrolled(a, w, h, mouth, up, wide, tip, rows, turn=1.35):
    """A bell as it was painted, tipped towards us, rolled out flat. mouth: the middle of its rim. up: which way its axis goes. wide: how round the rim
    looks. rows: [how far up the axis, how far out], tip: the last of them. Left to right it is 2 * turn round, top to bottom crown to rim."""
    v, u = np.mgrid[0:h, 0:w].astype(np.float32)
    s, q = tip * (1 - (v + 0.5) / h), ((u + 0.5) / w * 2 - 1) * turn
    r = np.interp(s, [p[0] for p in rows], [p[1] for p in rows])
    n = np.hypot(*up)
    ux, uy = up[0] / n, up[1] / n
    return picked(a, mouth[0] + ux * (s + wide * r * np.cos(q)) - uy * r * np.sin(q), mouth[1] + uy * (s + wide * r * np.cos(q)) + ux * r * np.sin(q))


def ribbon(a, w, h, p0, p1, w0, w1):
    """A limb out of the painting, stood upright: from p0 at its top to p1, w0 and w1 wide to each side."""
    v, u = np.mgrid[0:h, 0:w].astype(np.float32)
    t, q = (v + 0.5) / h, (u + 0.5) / w * 2 - 1
    d = np.array(p1, float) - np.array(p0, float)
    d /= np.hypot(*d)
    k = (w0 + (w1 - w0) * t) * q
    return picked(a, p0[0] + (p1[0] - p0[0]) * t + d[1] * k, p0[1] + (p1[1] - p0[1]) * t - d[0] * k)


def lit(a, k=0.5, r=60):
    """Takes out more of the light that lies across a piece."""
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    l = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[..., None] + 14
    return a * (l.mean() / l) ** k


CONE = [[0, 257], [40, 245], [120, 200], [200, 178], [300, 152], [420, 138], [500, 132], [590, 115], [630, 66], [650, 4]]
BELL = [[0, 585], [60, 572], [200, 488], [330, 402], [450, 368], [600, 360], [740, 342], [800, 300], [870, 200], [905, 6]]


def snuffer():
    a = np.asarray(evened(picture('11'), 110, 0.2)).astype(np.float32) * 1.12
    S = Sheet('snuffer', 1536)
    S.put('bell', (0, 0), lit(unrolled(a, 760, 900, (948, 1105), (0.272, -0.962), 0.47, 650, [[r[0], r[1] * 0.97] for r in CONE], 1.2), 0.35))
    S.put('upper', (768, 0), ribbon(a, 160, 420, (1296, 870), (1336, 1110), 40, 34))
    S.put('lower', (936, 0), ribbon(a, 160, 520, (1342, 1165), (1270, 1490), 40, 26))
    S.put('hub', (1104, 0), swatch(a, (1215, 640, 1345, 760), 424, 424, 0.5, 1.15))
    S.put('ember', (768, 528), swatch(np.asarray(picture('11')).astype(np.float32), (770, 1050, 960, 1130), 420, 420, 0.7) * np.array([1.5, 0.62, 0.3], np.float32))
    S.put('gold', (1200, 528), gilded(256, 256, 3))
    S.put('iron', (1200, 792), iron(256, 256, 5, (34, 31, 30), (104, 96, 90), (92, 54, 24)))
    c, al = flame(256, 440, 11, (255, 190, 90), (240, 90, 20), (120, 18, 6))
    S.put('flame', (768, 956), c, al)
    S.put('china', (1032, 1056), porcelain(400))
    # the face over its rim, set upright: laid on a little oval of its own
    c, s = np.cos(0.2), np.sin(0.2)
    v, u = np.mgrid[0:240, 0:192].astype(np.float32)
    x, y = (u - 96) / 96 * 31, (v - 120) / 120 * 39
    S.put('face', (0, 912), picked(np.asarray(picture('11')).astype(np.float32), 1030.5 + c * x - s * y, 551.5 + s * x + c * y) * 1.15)
    S.save()


def clapper():
    a = np.asarray(evened(picture('14'), 140, 0.2)).astype(np.float32) * 1.08
    S = Sheet('clapper', 1792)
    S.put('bell', (0, 0), lit(unrolled(a, 1200, 1100, (1220, 1130), (-0.29, -0.957), 0.31, 905, [[r[0], r[1] * 0.985] for r in BELL], 1.25), 0.3, 90))
    S.put('bronze', (1208, 0), swatch(a, (1080, 700, 1220, 800), 440, 440, 0.9))
    S.put('iron', (1208, 448), swatch(a, (1500, 1300, 1700, 1440), 440, 440, 0.8, 1.05))
    S.put('inner', (1208, 896), swatch(a, (1080, 1110, 1380, 1260), 440, 300, 0.4, 0.9))
    S.put('gold', (1208, 1204), gilded(256, 256, 3))
    S.put('china', (0, 1108), porcelain(400))
    S.put('handle', (408, 1108), swatch(a, (880, 130, 940, 260), 256, 256, 0.7))
    c, al = flame(256, 440, 17)
    S.put('flame', (672, 1108), c, al)
    S.save()


def uncounted():
    raw = np.asarray(picture('12')).astype(np.float32)
    a = np.asarray(evened(picture('12'), 120, 0.22)).astype(np.float32)
    S = Sheet('uncounted', 2048)
    polys = MASKS['12'] + [
        [(1150, 362), (1190, 372), (1240, 420), (1275, 520), (1290, 600), (1270, 660), (1000, 660), (1010, 610), (1050, 520), (1070, 440), (1110, 380)],
        [(960, 660), (1330, 640), (1360, 590), (1400, 580), (1470, 600), (1530, 610), (1525, 760), (1530, 790), (1520, 860), (1400, 900), (900, 900), (840, 780), (840, 620), (900, 590), (980, 640), (1000, 570)],
        [(1380, 330), (1480, 230), (1560, 230), (1640, 330), (1700, 480), (1850, 450), (1950, 600), (2060, 800), (2130, 900), (2100, 1180), (2090, 1400), (1960, 1480), (1900, 1440), (1990, 1300), (1960, 1190), (1900, 1200), (1830, 1290), (1820, 1230), (1900, 1130), (1960, 1100), (1980, 900), (1850, 760), (1780, 900), (1600, 1100), (1500, 900), (1540, 600), (1420, 560), (1240, 560), (1260, 450), (1380, 480)],
    ]
    polys.append([(600, 800), (690, 805), (770, 880), (860, 905), (850, 1050), (780, 1030), (690, 960), (600, 940)])
    front(S, a, (590, 200, 2150, 1752), 0.86, polys)
    S.put('robe', (1360, 0), drape(330, 420, (13, 12, 14), (54, 48, 50), (46, 16, 14), 5))
    S.put('dark', (1698, 0), swatch(a, (1990, 880, 2070, 1080), 340, 420, 0.8, 0.9))
    S.put('horn', (1360, 428), swatch(a, (1390, 170, 1450, 270), 260, 260, 0.7))
    S.put('china', (1628, 428), porcelain(400))
    S.put('gold', (1360, 696), gilded(256, 256, 3))
    S.put('glass', (1360, 960), swatch(raw, (590, 380, 690, 560), 256, 300, 0.0, 1.0))
    S.put('steel', (1628, 836), iron(256, 256, 9, (58, 57, 60), (176, 172, 168), (60, 52, 48)))
    c, al = flame(240, 400, 11)
    S.put('flame', (1628, 1100), c, al)
    S.put('trim', (1892, 836), swatch(a, (980, 920, 1010, 1060), 140, 440, 0.4, 1.1))
    c = drape(500, 540, (12, 11, 13), (50, 45, 48), (46, 16, 14), 21, 10)
    S.put('rag', (0, 1500), c, rag(c, 24, 0.5))
    # what comes off the thing behind him
    v, u = np.mgrid[0:540, 0:300] / 540
    c = np.stack([8 + 26 * noise(540, 300, (6, 24), 7)] * 3, -1) * np.array([1, 0.92, 1.05])
    w = np.abs(u * 540 / 300 - 0.5 - 0.16 * np.sin(v * 7) * v)
    S.put('wisp', (508, 1500), c, 255 * smooth(0.02, -0.02, w - (0.34 * (1 - v) ** 0.8 + 0.12 * (noise(540, 300, (20, 11), 9) - 0.5))))
    S.save()


def precentor():
    a = np.asarray(evened(picture('13'), 120, 0.22)).astype(np.float32)
    S = Sheet('precentor', 2048)
    polys = MASKS['13'] + [
        [(1108, 320), (1100, 270), (1020, 240), (1000, 190), (1090, 240), (1070, 130), (1130, 250), (1150, 90), (1190, 90), (1210, 250), (1270, 130), (1240, 240), (1340, 190), (1330, 240), (1235, 270), (1230, 320), (1260, 480), (1080, 480)],
        [(925, 560), (905, 500), (960, 400), (1030, 420), (1080, 440), (1090, 560), (1000, 600)], [(1410, 560), (1425, 480), (1375, 390), (1310, 410), (1260, 440), (1245, 560), (1340, 600)],
        [(630, 330), (690, 320), (740, 400), (720, 450), (650, 430)], [(1640, 480), (1620, 420), (1690, 350), (1735, 350), (1730, 450)], [(640, 590), (690, 590), (780, 680), (770, 740), (690, 720), (650, 690)], [(1560, 740), (1560, 680), (1650, 630), (1730, 690), (1650, 750)],
    ]
    front(S, a, (480, 60, 1860, 1660), 1.0, polys, cut=[[(1440, 1300), (1560, 1300), (1560, 1420), (1500, 1420), (1455, 1370)]])
    S.put('cape', (1392, 0), drape(400, 520, (28, 8, 13), (112, 38, 50), (74, 22, 28), 5))
    S.put('china', (1392, 528), porcelain(400))
    S.put('gold', (1800, 0), gilded(256, 232, 3))
    S.put('iron', (1800, 264), iron(232, 256, 5, (36, 35, 38), (128, 122, 122), (60, 44, 34)))
    c = drape(560, 560, (28, 8, 13), (104, 36, 48), (74, 22, 28), 21, 10)
    S.put('rag', (1392, 936), c, rag(c, 24, 0.5))
    c = drape(560, 480, (18, 10, 12), (72, 46, 44), (80, 56, 30), 31, 12)
    S.put('shift', (1392, 1504), c, rag(c, 34, 0.7, 0.14))
    S.put('light', (1800, 528), np.full((200, 232, 3), (255, 176, 66), np.float32) * (0.8 + 0.4 * noise(200, 232, (9, 7), 3)[..., None]))
    c = drape(232, 180, (92, 78, 58), (206, 186, 150), (90, 70, 44), 41, 4)
    S.put('band', (1800, 744), c)
    S.save()


def soloist():
    raw = np.asarray(picture('15')).astype(np.float32)
    a = np.asarray(evened(picture('15'), 140, 0.16)).astype(np.float32)
    S = Sheet('soloist', 2048)
    polys = MASKS['15'] + [[(1040, 330), (1020, 250), (1080, 180), (1180, 150), (1240, 60), (1270, 170), (1340, 230), (1370, 330), (1330, 440), (1220, 430), (1120, 430), (1060, 420)]]
    # her body, without the wings and the steps behind it
    front(S, a, (770, 50, 1560, 1640), 1.0, polys, cut=[[(1262, 440), (1300, 470), (1340, 500), (1344, 620), (1560, 700), (1560, 50), (1390, 50), (1390, 380), (1330, 450)], [(770, 50), (990, 50), (990, 480), (1010, 500), (985, 600), (930, 700), (770, 800)], [(860, 960), (985, 960), (960, 1120), (860, 1170), (770, 1170), (770, 960)], [(1370, 960), (1560, 960), (1560, 1200), (1420, 1160)], [(1045, 1410), (1125, 1420), (1125, 1640), (1050, 1640)], [(1255, 1420), (1400, 1420), (1400, 1640), (1240, 1640)], [(800, 1380), (930, 1330), (920, 1500), (770, 1500)], [(845, 1440), (866, 1345), (900, 1318), (940, 1330), (935, 1400), (915, 1470)], [(1225, 1392), (1400, 1392), (1440, 1450), (1240, 1460)]])
    up = [(1296, 513), (1405, 511), (1437, 481), (1447, 442), (1464, 405), (1431, 372), (1462, 325), (1503, 307), (1533, 262), (1535, 317), (1611, 293), (1711, 207), (1701, 262), (1819, 193), (1790, 246), (1964, 162), (2136, 68), (2067, 148), (2005, 185), (2015, 189), (1915, 300), (2127, 250), (2052, 305), (1858, 388), (2037, 432), (1935, 483), (1817, 485), (1748, 506), (1862, 585), (1748, 572), (1641, 542), (1701, 662), (1611, 623), (1572, 609), (1584, 689), (1518, 650), (1496, 719), (1445, 679), (1386, 611), (1307, 570)]
    lo = [(1296, 787), (1464, 762), (1572, 740), (1527, 722), (1611, 746), (1688, 783), (1637, 793), (1729, 842), (1795, 879), (1748, 881), (1817, 907), (1954, 1040), (2033, 1105), (1866, 1042), (1897, 1146), (1768, 1046), (1670, 987), (1760, 1138), (1611, 1007), (1638, 1097), (1552, 987), (1548, 1036), (1494, 958), (1458, 1036), (1415, 958), (1380, 954), (1317, 913)]
    # her hand was painted before the lower wing: more of the wing goes there
    w = a.copy()
    for (x0, y0, x1, y1), (dx, dy) in (((1425, 770, 1590, 950), (150, 60)), ((1735, 930, 1925, 1002), (-100, -72))):
        v, u = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        k = np.minimum(np.minimum(u - x0, x1 - u) / 26, np.minimum(v - y0, y1 - v) / 26).clip(0, 1)[..., None]
        w[y0:y1, x0:x1] = w[y0:y1, x0:x1] * (1 - k) + a[y0 + dy:y1 + dy, x0 + dx:x1 + dx] * k
    size = (a.shape[1], a.shape[0])
    for key, poly, (l, t, r, b), at in (('wing', up, (1290, 56, 2146, 730), (800, 0)), ('wing2', lo, (1290, 714, 2042, 1156), (800, 684))):
        m = mask(size, [poly], 0, 1)
        S.put(key, at, spread(w, mask(size, [poly], -2))[t:b, l:r], 255 * m[t:b, l:r], src=(l, t, 1.0))
    S.put('glass', (1664, 0), swatch(a, (1500, 330, 1640, 470), 376, 376, 0.4, 0.95))
    S.put('china', (1664, 384), porcelain(376))
    S.put('gold', (1664, 768), gilded(256, 256, 3))
    S.put('shard', (1664, 1032), swatch(raw, (1500, 140, 1540, 200), 240, 240, 0.6, 1.0) * 0.6 + np.array([90, 80, 100], np.float32))
    c = swatch(a, (1500, 330, 1640, 470), 600, 600, 0.4, 0.95)
    S.put('rag', (800, 1134), c, rag(c, 24, 0.6, 0.12))
    S.save()


def rest():
    a = np.asarray(evened(picture('16'), 140, 0.2)).astype(np.float32)
    S = Sheet('rest', 1792)
    # two of the children stand in the light: round them by hand
    polys = MASKS['16'] + [[(1044, 152), (1128, 152), (1140, 236), (1212, 292), (1300, 368), (1364, 436), (1384, 612), (1324, 696), (1264, 780), (1260, 868), (1300, 948), (1324, 1044), (1460, 1196), (1436, 1276), (1384, 1292), (1300, 1220), (1220, 1196), (1156, 1236), (1108, 1300), (1132, 1396), (1236, 1508), (1212, 1572), (1108, 1532), (996, 1444), (916, 1348), (908, 1252), (924, 1140), (1012, 1036), (1084, 1004), (1076, 940), (980, 860), (980, 660), (1036, 580), (1128, 500), (1140, 380), (1092, 292), (1008, 220)],
                           [(1205, 290), (1250, 270), (1280, 300), (1300, 350), (1220, 340)], [(940, 1010), (990, 990), (1030, 1020), (1020, 1080), (950, 1090)]]
    front(S, a, (840, 140, 1480, 1580), 1.1, polys)
    S.put('iron', (712, 0), swatch(a, (1380, 1190, 1440, 1240), 320, 320, 0.8, 1.0) * 0.5 + 0.5 * iron(320, 320, 5, (22, 23, 28), (84, 86, 98), (44, 34, 26)))
    S.put('china', (1040, 0), porcelain(400))
    S.put('gold', (712, 408), gilded(256, 256, 3))
    S.save()


if __name__ == '__main__':
    for n in sys.argv[1:] or ['wick', 'bailiff', 'snuffer', 'uncounted', 'precentor', 'clapper', 'soloist', 'rest']:
        globals()[n]()
