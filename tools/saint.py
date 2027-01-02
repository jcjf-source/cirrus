"""Aurelienne's skin: cuts her out of concept-art/mobs/mob_06_aurelienne_boss.png, onto one sheet that tools/boss.mjs lays over her.
Writes art/boss/aurelienne.webp, art/boss/porcelain.webp (cracks that repeat, for wherever the painting does not reach),
art/boss/aurelienne-eye.webp (what looks out once her mask is gone), art/boss/porcelain-fire.webp (how far each place is from a crack) and
tools/saint.rgb (the first of them again, for boss.mjs to read; not kept). Run it before boss.mjs: python tools/saint.py (Pillow, numpy)."""
import os
import numpy as np
from PIL import Image, ImageFilter
from painted import evened, feather, noise, smooth

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = Image.open(ROOT + '/concept-art/mobs/mob_06_aurelienne_boss.png').convert('RGB')
TURN = Image.open(ROOT + '/concept-art/mobs/turnarounds/turnaround_06_aurelienne_boss.jpg').convert('RGB')
W, H = 1024, 2048
R = np.random.default_rng(6)


def at(x, y):
    """Where a point of the model lies in the painting, in pixels. boss.mjs is sculpted to fit."""
    return (1000 + x * 345) * 1.168, (478 + (4.09 - y) * 345) * 1.168


sheet = Image.new('RGB', (W, H), (40, 34, 30))
src = evened(SRC)


def lay(x0, x1, y0, y1, box):
    l, t = at(x0, y1)
    r, b = at(x1, y0)
    sheet.paste(src.resize((box[2], box[3]), Image.LANCZOS, (l, t, r, b)), box[:2])


# the same boxes stand in boss.mjs
lay(-0.8, 0.8, 1.28, 4.88, (0, 0, 648, 1456))
lay(0.45, 1.65, 2.35, 3.6, (0, 1464, 560, 584))


# her back, from the turnaround sheet
def back():
    s = 130 / 1
    cx = 1070
    f = lambda x, y: (cx + x * s, 735 - y * s)
    l, t = f(-0.5, 4.0)
    r, b = f(0.5, 2.55)
    return evened(TURN.resize((400, 580), Image.LANCZOS, (l, t, r, b)), 60, 0.3)


sheet.paste(back(), (584, 1464))


for i in range(10):
    sheet.paste(feather(74, 724, 40 + i, i % 3 != 1, [0.9, 0.4, 0.7, 0.1, 1.0, 0.0, 0.5, 0.8, 0.0, 0.55][i]), (652 + (i % 5) * 74, (i // 5) * 730))
os.makedirs(ROOT + '/art/boss', exist_ok=True)
sheet.save(ROOT + '/art/boss/aurelienne.webp', quality=86, method=6)
open(ROOT + '/tools/saint.rgb', 'wb').write(sheet.filter(ImageFilter.GaussianBlur(3)).tobytes())


# porcelain that repeats: brushed ivory, hairline cracks, and some of them wide and filled with gold
def porcelain(n=512, cells=6):
    pts = R.random((cells, cells, 2))
    y, x = np.mgrid[0:n, 0:n] / n * cells
    wob = lambda s: (noise(n, n, (9, 9), s) - 0.5) * 0.34 + (noise(n, n, (31, 31), s + 1) - 0.5) * 0.12
    x, y = x + wob(1), y + wob(3)
    ds, idn = [], []
    X, Y = np.floor(x).astype(int), np.floor(y).astype(int)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            cy, cx = (Y + a) % cells, (X + b) % cells
            ds.append(np.hypot(X + b + pts[cy, cx, 0] - x, Y + a + pts[cy, cx, 1] - y))
            idn.append(cy * cells + cx)
    ds, idn = np.array(ds), np.array(idn)
    o = np.argsort(ds, 0)
    d1, d2 = np.take_along_axis(ds, o[:1], 0)[0], np.take_along_axis(ds, o[1:2], 0)[0]
    i1, i2 = np.take_along_axis(idn, o[:1], 0)[0], np.take_along_axis(idn, o[1:2], 0)[0]
    pair = (np.minimum(i1, i2) * 31 + np.maximum(i1, i2) * 17) % 101 / 101
    e = d2 - d1
    # the same cracks by themselves, for the light to come through: brightest in the middle, and some open sooner than others
    near = np.exp(-np.clip(e, 0, None) / 0.085) * (0.62 + 0.38 * smooth(0.2, 0.9, pair + 0.5 * (noise(n, n, (10, 10), 25) - 0.5)))
    Image.fromarray(np.clip(near * 255, 0, 255).astype(np.uint8)).convert('RGB').save(ROOT + '/art/boss/porcelain-fire.webp', quality=90, method=6)
    shade = 0.86 + 0.2 * (noise(n, n, (7, 7), 21) - 0.5) + 0.12 * (noise(n, n, (90, 22), 22) - 0.5) + 0.08 * ((i1 * 7 % 13) / 13 - 0.5)
    c = np.array([226, 220, 208.0]) * shade[..., None]
    c *= (1 - 0.22 * np.exp(-((e / 0.12) ** 2)) * (pair > 0.3))[..., None]
    line = (1 - smooth(0.012, 0.035, e)) * (pair > 0.3)
    c = c * (1 - 0.8 * line[..., None]) + np.array([40, 26, 16.0]) * 0.8 * line[..., None]
    wide = 0.012 + 0.028 * noise(n, n, (12, 12), 23)
    gold = (1 - smooth(wide, wide + 0.02, e)) * (pair > 0.62)
    c = c * (1 - gold[..., None]) + np.array([214, 150, 48.0]) * (0.75 + 0.5 * noise(n, n, (40, 40), 24))[..., None] * gold[..., None]
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))


porcelain().save(ROOT + '/art/boss/porcelain.webp', quality=86, method=6)


# the eye, seen from straight ahead: ivory shot with gold, and an iris like a fire seen through a keyhole. The pupil is drawn by the game
def eye(n=512):
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
    r, a = np.hypot(x, y), np.arctan2(y, x)
    turn = (a / (2 * np.pi) + 0.5) * n
    polar = lambda grid, bend=0.0: grid[np.clip(r * (n - 1), 0, n - 1).astype(int), ((turn + bend) % n).astype(int)]
    fine = polar(noise(n, n, (4, 150), 31), 12 * np.sin(r * 9))
    broad = polar(noise(n, n, (5, 38), 32), 20 * np.sin(r * 6 + 1))
    fibre = smooth(0.25, 0.85, 0.55 * fine + 0.5 * broad)
    IRIS = 0.5
    k = np.clip(r / IRIS, 0, 1)
    ramp = lambda stops: np.stack([np.interp(k, [s[0] for s in stops], [s[1][c] for s in stops]) for c in range(3)], -1)
    deep = ramp([(0, (150, 40, 6)), (0.45, (150, 44, 6)), (0.8, (112, 26, 4)), (1, (22, 5, 2))])
    lit = ramp([(0, (255, 226, 120)), (0.42, (255, 206, 84)), (0.72, (244, 138, 28)), (0.9, (150, 50, 8)), (1, (30, 8, 3))])
    collar = np.exp(-(((k - 0.5 - 0.06 * (broad - 0.5)) / 0.07) ** 2))[..., None]
    iris = deep + (lit - deep) * np.clip(fibre + 0.25 * (1 - k), 0, 1)[..., None] + collar * np.array([70, 50, 12.0])
    # the white of it
    veins = np.zeros((n, n))
    R2 = np.random.default_rng(11)
    for _ in range(26):
        b0, wob, reach = R2.random() * 2 * np.pi, R2.random(3) * 6, 0.54 + 0.2 * R2.random()
        path = b0 + 0.16 * np.sin(r * 9 + wob[0]) + 0.06 * np.sin(r * 27 + wob[1])
        off = np.abs((a - path + np.pi) % (2 * np.pi) - np.pi) * r
        veins = np.maximum(veins, np.exp(-((off / (0.003 + 0.011 * np.clip(r - reach, 0, 1))) ** 2)) * smooth(reach, reach + 0.2, r))
    white = np.array([222, 208, 184.0]) * (1.02 - 0.5 * smooth(0.55, 1.05, r) + 0.1 * (noise(n, n, (9, 9), 33) - 0.5))[..., None]
    white = white * (1 - 0.8 * veins[..., None]) + np.array([176, 74, 16.0]) * 0.8 * veins[..., None]
    white *= (1 - 0.6 * np.exp(-(np.clip(r - IRIS, 0, 1) / 0.05)))[..., None]
    w = smooth(IRIS - 0.008, IRIS + 0.012, r)[..., None]
    return Image.fromarray(np.clip(iris * (1 - w) + white * w, 0, 255).astype(np.uint8))


eye().save(ROOT + '/art/boss/aurelienne-eye.webp', quality=88, method=6)
