"""The skins of those who wait in the Painted Orchards: lays each concept painting in concept-art/bosses/roster/02_painted_orchards on a sheet, with
cloth, lace, porcelain, gold and bark beside it for wherever nobody painted them (there are no turnarounds of these). Writes art/boss/<name>.webp,
js/orchardmaps.js (where each piece lies on its sheet) and tools/<name>.rgb (the sheet again, for the sculptors to read; not kept).
Run it before tools/widow.mjs, trellis.mjs and pippin.mjs: python tools/orchard.py [name ...] (Pillow, numpy).

Places are written in the painting's own pixels, 2336 across, here and in the sculpting scripts alike."""
import json
import os
import re
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from painted import evened, noise, smooth
from shelf import ROOT, picked

ART = ROOT + '/concept-art/bosses/roster/02_painted_orchards/'
PORCELAIN = ROOT + '/art/boss/porcelain.webp'


class Sheet:
    def __init__(self, name, size):
        self.name, self.size = name, size
        self.px = np.zeros((size, size, 4), np.uint8)
        self.px[...] = (90, 80, 66, 255)
        self.box = {}

    def put(self, key, at, a, alpha=None, src=None):
        """at: left and top on the sheet. src: [left, top, scale] when it is a piece of the painting, and not a cloth by the yard."""
        h, w = a.shape[:2]
        x, y = at
        assert x + w <= self.size and y + h <= self.size, f'{key} does not fit: {x + w} {y + h}'
        al = np.full((h, w), 255.0) if alpha is None else alpha
        self.px[y : y + h, x : x + w] = np.dstack([np.clip(a, 0, 255), np.clip(al, 0, 255)]).astype(np.uint8)
        self.box[key] = [x, y, w, h] + list(src or [])

    def save(self):
        os.makedirs(ROOT + '/art/boss', exist_ok=True)
        Image.fromarray(self.px, 'RGBA').save(f'{ROOT}/art/boss/{self.name}.webp', quality=88, method=4, exact=True)
        rgb = Image.fromarray(self.px[..., :3]).filter(ImageFilter.GaussianBlur(3))
        open(f'{ROOT}/tools/{self.name}.rgb', 'wb').write(rgb.tobytes())
        path = ROOT + '/js/orchardmaps.js'
        old = {}
        if os.path.exists(path):
            old = json.loads(re.search(r'export default (\{.*\});', open(path, encoding='utf8').read(), re.S)[1])
        old[self.name] = {'size': self.size, **self.box}
        lines = ',\n'.join(f'  "{k}": {json.dumps(old[k])}' for k in sorted(old))
        open(path, 'w', encoding='utf8', newline='\n').write(
            '// Made by tools/orchard.py. Do not edit by hand. Each piece: left, top, width and height on the sheet, and for a painting its own left and top and the scale.\n'
            f'export default {{\n{lines}\n}};\n')
        print(self.name, os.path.getsize(f'{ROOT}/art/boss/{self.name}.webp') // 1024, 'KB')


def painting(file, even):
    im = Image.open(ART + file).convert('RGB')
    return np.asarray(evened(im, 110, even)).astype(np.float32)


def without(a, lines):
    """Paints over a thread with what lies just above it and just below it."""
    out = a.copy()
    for w, pts in lines:
        im = Image.new('L', (a.shape[1], a.shape[0]), 0)
        ImageDraw.Draw(im).line(pts, fill=255, width=w, joint='curve')
        k = np.asarray(im.filter(ImageFilter.GaussianBlur(2))).astype(np.float32)[..., None] / 255
        over = noise(a.shape[0], a.shape[1], (60, 90), w)[..., None]
        d = int(w * 1.5)
        fill = np.roll(out, d, 0) * over + np.roll(out, -d, 0) * (1 - over)
        out = out * (1 - k) + fill * k
    return out


def scaled(a, w, h):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32)


def mirrored(a, w, h):
    """A cloth by the yard: its right half is its left half turned over, and its lower half its upper one."""
    q = scaled(a, w // 2, h // 2)
    q = np.concatenate([q, q[:, ::-1]], 1)
    return np.concatenate([q, q[::-1]], 0)


def porcelain(w, warm=(1.0, 0.965, 0.9), k=1.0):
    a = np.asarray(Image.open(PORCELAIN).convert('RGB').resize((w, w), Image.LANCZOS)).astype(np.float32)
    l = a.mean(2, keepdims=True)
    gold = smooth(0.35, 0.6, (a[..., :1] - a[..., 2:]) / np.maximum(a.max(2, keepdims=True), 1))
    dark = smooth(120, 60, l) * (1 - gold)
    base = l * np.array(warm) * 1.06
    grime = noise(w, w, (6, 6), 5, True)[..., None] * 0.6 + noise(w, w, (23, 23), 8, True)[..., None] * 0.4
    base = base * (0.86 + 0.2 * grime) - np.array([4, 12, 24]) * smooth(0.5, 0.8, grime)
    base = base * (1 - gold) + np.array([150, 98, 38]) * (l / 150) * gold
    return (base * (1 - dark) + np.array([70, 48, 30]) * dark) * k


def lace(h, w, seed, cells=46):
    """Black net with flowers in it. Returns how much thread there is at every place, 0 to 1; it repeats both ways."""
    r = np.random.default_rng(seed)
    n = cells
    P = (np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + 0.5 + r.uniform(-0.32, 0.32, (n * n, 2))) / n
    y, x = np.mgrid[0:h, 0:w]
    q = np.stack([(x + 0.5) / w, (y + 0.5) / h], -1)
    d1, d2 = np.full((h, w), 9.0), np.full((h, w), 9.0)
    for i in range(-2, 3):  # only the neighbours of the cell it lies in
        for j in range(-2, 3):
            c = (np.floor(q * n).astype(int) + [i, j]) % n
            p = P[c[..., 1] * n + c[..., 0]]
            d = q - p
            d -= np.round(d)
            d = np.hypot(d[..., 0], d[..., 1]) * n
            far = d >= d1
            d2 = np.where(far, np.minimum(d2, d), d1)
            d1 = np.where(far, d1, d)
    net = smooth(0.2, 0.08, d2 - d1)
    flower = np.zeros((h, w))
    for _ in range(26):
        cx, cy, s = r.random(), r.random(), r.uniform(0.03, 0.055)
        dx, dy = q[..., 0] - cx, q[..., 1] - cy
        dx, dy = dx - np.round(dx), dy - np.round(dy)
        rr, a = np.hypot(dx, dy) / s, np.arctan2(dy, dx) + r.random() * 6
        petal = 0.55 + 0.45 * np.abs(np.cos(a * 2.5))
        flower = np.maximum(flower, smooth(petal, petal - 0.16, rr) * (0.75 + 0.25 * smooth(0.16, 0.24, rr)))
    return np.maximum(net, flower)


def widow():
    a = painting('05_the_orchard_widow.jpg', 0.24)
    S = Sheet('widow', 2048)
    at = lambda dx, dy, p: [(x + dx, y + dy) for x, y in p]
    # her threads are hung on her afresh, and the thread between her hands is not painted on her skirt
    a = without(a, [
        (30, at(600, 600, [(-30, 555), (0, 575), (120, 688), (240, 780), (330, 836), (420, 880), (540, 915), (650, 930), (760, 930), (900, 905), (1060, 840), (1170, 778)])),
        (20, at(600, 600, [(20, 605), (110, 715), (230, 800), (310, 846)])), (26, at(600, 600, [(490, 905), (640, 972), (740, 992), (850, 990), (893, 980), (960, 962), (1048, 916), (1080, 885), (1165, 795)])),
        (14, at(200, 220, [(160, 680), (270, 800), (395, 945), (530, 1060), (640, 1140)])), (9, at(200, 220, [(400, 965), (520, 1080), (660, 1190)])),
        (8, at(200, 220, [(255, 180), (300, 330), (345, 400), (400, 432), (470, 380)])),
    ])
    k = 0.85
    l, t, r, b = 220, 55, 2090, 1752
    S.put('front', (0, 0), scaled(a[t:b, l:r], round((r - l) * k), round((b - t) * k)), src=(l, t, k))
    por = porcelain(440)
    S.put('porcelain', (1604, 0), por)
    # black silk, in strokes that run down it
    y, x = np.mgrid[0:440, 0:440]
    folds = noise(440, 440, (3, 14), 31, True) * 0.6 + noise(440, 440, (7, 46), 32, True) * 0.4
    brush = noise(440, 440, (26, 150), 33, True)
    lit = (smooth(0.35, 0.85, folds) * (0.45 + 0.8 * brush))[..., None]
    rust = smooth(0.66, 0.85, noise(440, 440, (9, 30), 34, True) * 0.6 + brush * 0.4)[..., None]
    S.put('silk', (1604, 448), np.array([13, 12, 14]) * (0.7 + 0.6 * brush[..., None]) + np.array([52, 52, 64]) * lit + np.array([56, 34, 14]) * rust)
    # gold, from the band of her crown
    rough = noise(220, 440, (28, 56), 3, True) * 0.5 + noise(220, 440, (9, 14), 4, True) * 0.5
    rough = smooth(0.15, 0.6, rough)
    gold = (np.array([88, 65, 36]) * (1 - rough[..., None]) + np.array([172, 137, 84]) * rough[..., None]) * (0.82 + 0.36 * noise(220, 440, (60, 90), 9, True)[..., None])
    S.put('gold', (1604, 896), gold)
    # her veil: v runs down it, and it is torn at the end
    h, w = 780, 440
    net = lace(440, 440, 7, 30)
    net = np.concatenate([net, net, net])[:h]
    y, x = np.mgrid[0:h, 0:w]
    v = y / h
    folds = 0.5 + 0.5 * np.sin(x / w * 2 * np.pi * 5 + 1.5 * np.sin(v * 5))
    tears = noise(h, w, (10, 9), 11, True) * 0.62 + noise(h, w, (34, 26), 12, True) * 0.38
    there = np.maximum(net, smooth(0.62, 0.5, v)) * smooth(0.02, -0.02, v - 0.72 - 0.5 * (tears - 0.2) + 0.1 * (1 - folds)) * smooth(0.27, 0.31, tears + 0.3 * smooth(0.7, 0.3, v))
    c = np.array([17, 16, 19]) + np.array([42, 39, 41]) * (0.25 + 0.75 * folds[..., None]) * (0.35 + 0.65 * net[..., None]) * (0.5 + noise(h, w, (90, 60), 3, True)[..., None])
    S.put('veil', (1604, 1124), c, there * 255)
    # a frill of lace, painted at her breast; its lower edge is the edge of the cloth
    h, w = 118, 440
    y, x = np.mgrid[0:h, 0:w]
    strip = scaled(a[868:930, 985:1155], w, h)
    v, u = y / h, x / w
    edge = 0.93 - 0.13 * np.abs(np.sin(u * np.pi * 9)) ** 0.6
    hole = lace(h, w, 5, 24)
    al = smooth(0.012, -0.012, v - edge) * np.maximum(smooth(0.16, 0.05, np.abs(v - 0.05)), np.maximum(hole, smooth(0.9, 0.7, v)))
    pale = np.array([64, 55, 46]) * (0.35 + 1.1 * hole[..., None])
    kk = (0.35 + 0.5 * v)[..., None]
    S.put('frill', (1604, 2048 - 24 - h + 6), strip * (1 - kk) + pale * kk, al * 255)
    # her gown, all the way round and down to the floor: her front as painted, pulled long; what nobody painted goes on from its sides
    h, w = 590, 1596
    v = np.linspace(0, 1, h)
    A = (np.arange(w) + 0.5) / w * 2 * np.pi - np.pi
    yp = 1118 + 630 * (1.62 * v - 0.62 * v * v)
    half = np.interp(yp, [1118, 1160, 1300, 1500, 1752], [185, 252, 366, 468, 540])
    out = np.zeros((h, w, 3), np.float32)
    e = np.abs(A) / (np.pi / 2)  # how far out from her middle, 1 at her sides
    q = np.where(e < 1, np.minimum(e, 0.97), 0.0)
    for i, (e0, q0, e1, q1) in enumerate([(1, 0.97, 1.35, 0.5), (1.35, 0.5, 1.7, 0.9), (1.7, 0.9, 2.01, 0.55)]):  # there and back again
        q = np.where((e >= e0) & (e < e1), q0 + (q1 - q0) * (e - e0) / (e1 - e0), q)
    side = np.where(A < 0, -1, 1)
    X = 1169 + side[None] * q[None] * half[:, None] * 0.95
    out = picked(a, X, np.repeat(yp[:, None], w, 1))
    grain = noise(h, w, (70, 420), 21, True)[..., None]
    fold = noise(h, w, (3, 64), 22, True)[..., None]
    behind = smooth(1.45, 1.9, np.abs(A))[None, :, None]
    out = out * (0.8 + 0.4 * grain) * (1 - behind * 0.35 * (1 - fold))
    vv = v[:, None]
    rag = noise(1, w, (1, 60), 24, True)[0] * 0.55 + noise(1, w, (1, 210), 25, True)[0] * 0.45
    slit = smooth(0.62, 0.8, noise(h, w, (6, 95), 26, True)) * smooth(0.62, 0.9, vv)
    al = smooth(0.008, -0.008, vv - (1.02 - 0.15 * rag[None])) * (1 - smooth(0.5, 0.6, slit))
    S.put('gown', (0, 1450), out, al * 255)
    S.save()


def cracks(w, n, seed, wide):
    """Crazy lines between n by n cells; it repeats both ways."""
    r = np.random.default_rng(seed)
    P = (np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + 0.5 + r.uniform(-0.4, 0.4, (n * n, 2))) / n
    y, x = np.mgrid[0:w, 0:w] / w
    x = x + 0.05 * (noise(w, w, (9, 9), seed + 1, True) - 0.5) + 0.02 * (noise(w, w, (31, 31), seed + 2, True) - 0.5)
    y = y + 0.05 * (noise(w, w, (9, 9), seed + 3, True) - 0.5) + 0.02 * (noise(w, w, (31, 31), seed + 4, True) - 0.5)
    d = np.sort(np.stack([np.hypot((x - a) - np.round(x - a), (y - b) - np.round(y - b)) for a, b in P]), 0)
    return smooth(wide, wide * 0.4, (d[1] - d[0]) * (0.6 + 0.8 * noise(w, w, (11, 11), seed + 5, True)))


def bark(h, w, seed, warm=1.0):
    """Old wood: ridges that run down it, and wander."""
    y, x = np.mgrid[0:h, 0:w]
    bend = noise(h, w, (4, 4), seed, True) * 0.16
    u = (x / w + bend) % 1
    ridge = sum(k * (0.5 + 0.5 * np.sin(2 * np.pi * n * u + o + 5 * noise(h, w, (6, 3), seed + n, True))) for n, k, o in ((5, 0.45, 0), (11, 0.35, 1), (23, 0.2, 2)))
    ridge = ridge * 0.75 + 0.25 * noise(h, w, (18, 60), seed + 2, True)
    pale = smooth(0.52, 0.9, ridge)[..., None]
    moss = (smooth(0.62, 0.85, noise(h, w, (5, 5), seed + 5, True)) * 0.5)[..., None]
    c = np.array([38, 29, 24]) * (0.5 + ridge[..., None]) + np.array([104, 88, 74]) * pale * 0.8
    c = c * (1 - moss) + np.array([86, 88, 52]) * (0.4 + ridge[..., None]) * moss
    return c * np.array([1.0 + 0.04 * warm, 1.0, 1.0 - 0.04 * warm])


def blossom(n, seed, rose=0.0):
    """One flower from above, five petals and a heart of gold. Returns its colours and where it is."""
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1
    a, d = np.arctan2(y, x), np.hypot(x, y)
    q = (a / (2 * np.pi) * 5) % 1 - 0.5
    ragged = 0.05 * (noise(n, n, (14, 14), seed) - 0.5)
    edge = 0.9 * (1 - (np.abs(q) * 2) ** 3.2 * 0.5) * (1 - 0.13 * smooth(0.09, 0.0, np.abs(q))) + ragged
    there = smooth(0.015, -0.015, d - edge)
    vein = 0.5 + 0.5 * np.sin(q * 70 + 3 * noise(n, n, (9, 9), seed + 1))
    k = smooth(0.12, 0.95, d)[..., None]
    c = np.array([196, 84, 112]) * (1 - k) + np.array([246, 196, 202]) * k
    c = c * (1 - rose * 0.4) + np.array([190, 70, 100]) * rose * 0.4
    c = c * (0.86 + 0.1 * vein[..., None] + 0.16 * noise(n, n, (5, 5), seed + 2)[..., None])
    c = c * (1 - 0.42 * smooth(0.42, 0.5, np.abs(q))[..., None])  # where one petal lies on the next
    dots = np.zeros((n, n))
    r = np.random.default_rng(seed)
    for i in range(14):
        b, l = i / 14 * 2 * np.pi + r.uniform(-0.1, 0.1), r.uniform(0.2, 0.36)
        dots = np.maximum(dots, smooth(0.045, 0.02, np.hypot(x - l * np.cos(b), y - l * np.sin(b))))
        t = np.clip((x * np.cos(b) + y * np.sin(b)) / l, 0, 1)
        dots = np.maximum(dots, 0.6 * smooth(0.016, 0.004, np.hypot(x - t * l * np.cos(b), y - t * l * np.sin(b))))
    dots = np.maximum(dots, smooth(0.12, 0.08, d))[..., None]
    return c * (1 - dots) + np.array([214, 160, 70]) * dots, there * 255


def leaf(h, w, seed):
    """v runs from its stalk to its tip."""
    y, x = (np.mgrid[0:h, 0:w] + 0.5)
    v, u = y / h, x / w * 2 - 1
    wide = np.sin(np.pi * np.clip(v, 0, 1) ** 0.8) ** 0.8 * 0.95 + 0.03
    there = smooth(0.03, -0.03, np.abs(u) - wide)
    vein = smooth(0.3, 0.0, np.abs(((v - np.abs(u) * 0.28) * 9) % 1 - 0.5) * 2) * 0.3 + smooth(0.08, 0.02, np.abs(u))
    c = np.array([92, 104, 52]) * (0.6 + 0.8 * noise(h, w, (7, 4), seed)[..., None]) + np.array([90, 84, 40]) * vein[..., None] * 0.8
    c = c + np.array([90, 30, 10]) * smooth(0.55, 0.9, noise(h, w, (4, 3), seed + 1))[..., None] * 0.7
    return c, there * 255


def gilded(h, w, seed):
    rough = smooth(0.15, 0.6, noise(h, w, (28, 28), seed, True) * 0.5 + noise(h, w, (9, 9), seed + 1, True) * 0.5)[..., None]
    return (np.array([88, 65, 36]) * (1 - rough) + np.array([176, 138, 82]) * rough) * (0.82 + 0.36 * noise(h, w, (60, 60), seed + 6, True)[..., None])


def trellis():
    S = Sheet('trellis', 1024)
    plain = np.array([222, 217, 208]) * (0.84 + 0.12 * noise(512, 512, (7, 7), 40, True)[..., None] + 0.1 * noise(512, 512, (90, 14), 41, True)[..., None])
    grey = cracks(512, 7, 44, 0.03)[..., None] * 0.2 * noise(512, 512, (6, 6), 45, True)[..., None]
    vein = (cracks(512, 3, 46, 0.026) * smooth(0.36, 0.5, noise(512, 512, (5, 5), 43, True)))[..., None]
    a = (plain * (1 - grey)) * (1 - vein) + np.array([172, 120, 48]) * vein
    S.put('stone', (0, 0), a)
    S.put('bark', (512, 0), bark(384, 256, 5) * 1.25)
    S.put('gold', (768, 0), gilded(256, 256, 3))
    y, x = np.mgrid[0:128, 0:256]
    S.put('pear', (768, 256), np.array([226, 192, 132]) * (0.8 + 0.3 * noise(128, 256, (6, 9), 8, True)[..., None]) + np.array([26, 24, 24]) * noise(128, 256, (30, 60), 9, True)[..., None])
    for i, (at, rose) in enumerate((((0, 512), 0.0), ((320, 512), 0.7))):
        c, there = blossom(320, 60 + i, rose)
        S.put('blossom' if i == 0 else 'rose', at, c, there)
    c, there = leaf(320, 160, 71)
    S.put('leaf', (640, 512), c, there)
    S.save()


def moved(a, pts, dx, dy, soft=5):
    """Paints over what is inside pts with what is painted (dx, dy) from there."""
    im = Image.new('L', (a.shape[1], a.shape[0]), 0)
    ImageDraw.Draw(im).polygon(pts, fill=255)
    k = np.asarray(im.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(soft))).astype(np.float32)[..., None] / 255
    return a * (1 - k) + np.roll(a, (-dy, -dx), (0, 1)) * k


def cutout(a, pts, turn, w, h):
    """A petal out of the painting: pts go round it, turn sets it upright, its root down."""
    im = Image.new('L', (a.shape[1], a.shape[0]), 0)
    ImageDraw.Draw(im).polygon(pts, fill=255)
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    cx, cy, r = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, max(max(xs) - min(xs), max(ys) - min(ys)) * 0.75
    box = tuple(int(v) for v in (cx - r, cy - r, cx + r, cy + r))
    pic = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).crop(box).rotate(turn, Image.BICUBIC)
    m = im.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1.5)).crop(box).rotate(turn, Image.BICUBIC)
    b = m.point(lambda v: 255 * (v > 128)).getbbox()
    b = (b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5)
    m = np.asarray(m.crop(b).resize((w, h), Image.LANCZOS)).astype(np.float32)
    pic = np.asarray(pic.crop(b).resize((w, h), Image.LANCZOS)).astype(np.float32)
    return pic, np.clip((m - 128) * 4 + 128, 0, 255)


def pippin():
    a = painting('06_pippin_the_last_seed.jpg', 0.3)
    S = Sheet('pippin', 1664)
    see = lambda *p: [(x * 1.056, y * 1.056) for x, y in p]
    whole = a
    # his arms are sculpted, and are not painted on his shell as well
    for pts, dx, dy in [
        (see((742, 440), (830, 440), (838, 530), (872, 590), (868, 640), (806, 632), (770, 540)), 108, 6),
        (see((1420, 432), (1530, 432), (1530, 530), (1470, 620), (1418, 612)), -60, 150),
        (see((872, 762), (985, 762), (995, 958), (890, 962)), 128, 86),
        (see((722, 684), (800, 690), (862, 800), (866, 872), (724, 872)), 116, 150),
        (see((1112, 1050), (1150, 960), (1250, 880), (1286, 782), (1336, 782), (1352, 890), (1440, 980), (1420, 1048), (1330, 1020), (1290, 960), (1200, 1040), (1130, 1062)), -86, 236),
        (see((1468, 872), (1560, 800), (1662, 776), (1662, 850), (1580, 900), (1480, 940)), -80, 130),
    ]:
        a = moved(a, [(round(x), round(y)) for x, y in pts], round(dx * 1.056), round(dy * 1.056))
    # the light of the game shades him from below; the painter's own shadow there would do it twice
    ys, xs = np.mgrid[0 : a.shape[0], 0 : a.shape[1]].astype(np.float32)
    low = (ys - 925) / 545
    inside = smooth(1.03, 0.97, np.hypot((xs - 1168) / (470 * (1 + 0.2 * np.clip(low, -1.2, 1.2))), low))
    a = a * (1 + 0.5 * smooth(0.1, 0.7, low) * inside)[..., None]
    l, t, r, b = 650, 372, 1690, 1700
    S.put('front', (0, 0), a[t:b, l:r], src=(l, t, 1))
    # plain china, as his plates are painted: strokes, stains, a crack here and there
    n = 480
    stroke = noise(n, n, (120, 26), 31, True) * 0.3 + noise(n, n, (9, 13), 32, True) * 0.7
    stain = smooth(0.55, 0.85, noise(n, n, (7, 7), 33, True) * 0.7 + noise(n, n, (40, 40), 34, True) * 0.3)[..., None]
    grey = smooth(0.4, 0.8, noise(n, n, (5, 5), 35, True))[..., None]
    c = np.array([204, 198, 180]) * (0.8 + 0.3 * stroke[..., None]) * (1 - 0.16 * grey)
    c = c * (1 - 0.4 * stain) + np.array([168, 134, 88]) * 0.4 * stain
    hair = (cracks(n, 5, 36, 0.016) * smooth(0.42, 0.55, noise(n, n, (6, 6), 37, True)))[..., None]
    S.put('china', (1048, 0), c * (1 - 0.7 * hair) + np.array([110, 72, 30]) * 0.7 * hair)
    # gold leaf, laid on with a brush
    n = 320
    leafy = noise(n, n, (34, 12), 15, True) * 0.45 + noise(n, n, (9, 9), 16, True) * 0.35 + noise(n, n, (90, 40), 17, True) * 0.2
    k, glint = smooth(0.25, 0.75, leafy)[..., None], smooth(0.62, 0.8, leafy)[..., None]
    S.put('leafgold', (1048, 488), np.array([92, 52, 14]) * (1 - k) + np.array([186, 122, 38]) * k + np.array([56, 50, 34]) * glint)
    g = gilded(256, 256, 3)
    S.put('gold', (1376, 488), g * 0.55 + scaled(g, 20, 20).mean((0, 1)) * 0.4)
    n = noise(160, 256, (40, 12), 18, True)[..., None]
    S.put('iron', (1376, 752), np.array([30, 30, 36]) * (0.7 + 0.7 * n) + np.array([54, 56, 66]) * smooth(0.6, 0.9, n))
    S.put('bark', (1048, 816), bark(400, 300, 5) * 1.05)
    for key, at, pts, turn in [
        ('petal', (1048, 1224), see((960, 292), (940, 250), (934, 200), (955, 184), (972, 176), (985, 190), (1004, 174), (1022, 190), (1040, 205), (1052, 240), (1040, 290), (1010, 312), (985, 312)), -12),
        ('torn', (1240, 1224), see((725, 495), (690, 480), (640, 470), (612, 440), (606, 412), (622, 398), (640, 378), (670, 376), (700, 392), (735, 400), (752, 430), (758, 470), (745, 494)), -58),
    ]:
        c, there = cutout(whole, [(round(x), round(y)) for x, y in pts], turn, 184, 208)
        S.put(key, at, (c * 0.86 + c.mean(2, keepdims=True) * 0.14) * np.array([0.98, 0.84, 0.92]), there)
    c, there = blossom(200, 60)
    S.put('blossom', (1432, 1224), c, there)
    c, there = leaf(200, 100, 71)
    S.put('leaf', (1432, 1432), c, there)
    S.save()


if __name__ == '__main__':
    for n in sys.argv[1:] or ['widow', 'trellis', 'pippin']:
        globals()[n]()
