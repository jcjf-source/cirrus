"""Aurelienne's skin: cuts her out of concept-art/mobs/mob_06_aurelienne_boss.png, onto one sheet that tools/boss.mjs lays over her.
Writes art/boss/aurelienne.webp, art/boss/porcelain.webp (cracks that repeat, for wherever the painting does not reach) and
tools/saint.rgb (the first of them again, for boss.mjs to read; not kept). Run it before boss.mjs: python tools/saint.py (Pillow, numpy)."""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = Image.open(ROOT + '/concept-art/mobs/mob_06_aurelienne_boss.png').convert('RGB')
TURN = Image.open(ROOT + '/concept-art/mobs/turnarounds/turnaround_06_aurelienne_boss.jpg').convert('RGB')
W, H = 1024, 2048
R = np.random.default_rng(6)


def at(x, y):
    """Where a point of the model lies in the painting, in pixels. boss.mjs is sculpted to fit."""
    return (1000 + x * 345) * 1.168, (478 + (4.09 - y) * 345) * 1.168


def evened(im, r=70, k=0.42):
    """Takes out some of the light that is painted in, since the game brings its own."""
    a = np.asarray(im).astype(np.float32)
    l = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[..., None] + 12
    return Image.fromarray(np.clip(a * (l.mean() / l) ** k * 1.12, 0, 255).astype(np.uint8))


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


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(h, w, cells, seed, wrap=False):
    """Soft value noise; cells = (down, across)"""
    r = np.random.default_rng(seed)
    g = r.random((cells[0], cells[1]))
    g = np.pad(g, ((0, 1), (0, 1)), mode='wrap')
    y, x = np.linspace(0, cells[0], h, endpoint=False), np.linspace(0, cells[1], w, endpoint=False)
    i, j = y.astype(int), x.astype(int)
    f, k = (y - i)[:, None], (x - j)[None, :]
    f, k = f * f * (3 - 2 * f), k * k * (3 - 2 * k)
    a = g[i][:, j] * (1 - k) + g[i][:, j + 1] * k
    b = g[i + 1][:, j] * (1 - k) + g[i + 1][:, j + 1] * k
    return a * (1 - f) + b * f


def feather(w, h, seed, slate, gilt):
    """One feather, root at the top: barbs slant away from the quill, and gold leaf clings to some of them."""
    r = np.random.default_rng(seed)
    v = np.linspace(-1, 1, w)[None, :]
    u = np.linspace(0, 1, h)[:, None]
    q = -0.12 + 0.1 * u  # the quill is nearer the leading edge
    d = np.abs(v - q)
    along = np.clip((u * h + d * w * 1.9) / (h * 1.2), 0, 0.999)
    barb = np.zeros((h, w))
    for n, a in ((60, 0.3), (150, 0.4), (320, 0.3)):
        for s in (0, 1):
            t = r.random(n + 1)
            p = along * n
            i = p.astype(int)
            f = p - i
            barb += a * (t[i] * (1 - f) + t[i + 1] * f) * ((v < q) == bool(s))
    side = np.where(v < q, 1.12, 0.82)
    base = (0.2 + 0.85 * barb) * side * (0.55 + 0.55 * smooth(0.02, 0.4, u)) * (1 - 0.35 * smooth(0.7, 1, u))
    cool, warm = np.array([84, 80, 80.0]), np.array([82, 60, 42.0])
    mixk = np.clip(smooth(0.35, 1, u) * 0.7 + 0.3 * (noise(h, w, (5, 2), seed + 9) - 0.5) + (0.0 if slate else 0.2), 0, 1)[..., None]
    c = (cool * (1 - mixk) + warm * mixk) * base[..., None] * 1.6
    # gold leaf, in drifts, broken up along the barbs
    drift = smooth(0.43, 0.72, noise(h, w, (6, 2), seed + 3) * 0.75 + 0.3 * smooth(0.15, 0.6, u) - 0.25 * smooth(0.82, 1, u) - (1 - gilt) * 0.42)
    fleck = smooth(0.38, 0.85, barb * 0.72 + 0.42 * noise(h, w, (170, 34), seed + 5))
    g = (drift * fleck)[..., None]
    c = c * (1 - g) + np.array([182, 124, 46.0]) * (0.45 + 0.85 * barb)[..., None] * g
    c = c * (1 - 0.75 * smooth(0.8, 1, np.abs(v)))[..., None]  # dark at its edges, so that each lies on the next
    quill = np.exp(-(((v - q) / 0.055) ** 2)) * (1 - 0.8 * u)
    c += quill[..., None] * np.array([92, 82, 72.0])
    c *= (1 - 0.6 * np.exp(-(((v - q - 0.12) / 0.06) ** 2)) * (1 - u))[..., None]
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))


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
