"""The skins of the props that belong to one realm, cut from concept-art/props. Writes art/prop/<realm>.webp, tools/propmaps.json (where each piece lies
on its sheet). Run it before tools/props.mjs: python tools/skin_props.py [shelf orchards lamps stair].

The paintings look down on everything at an angle, so a face is cut out by its four corners and squared up. Corners go top left, top right, bottom
right, bottom left, in the painting's own pixels, 2720 across. Plain marble, bark, briar, rope and water are painted here instead, in the same colours."""
import json
import os
import sys
import time
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
GAP = 4  # every piece runs on this far past its edge, or the next one shows through from afar


def soft(a, r):
    """Blurred, going round from edge to edge."""
    h, w = a.shape
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None]
    return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (fx * fx + fy * fy))).real


def cloud(shape, r, seed):
    a = soft(np.random.default_rng(seed).normal(size=shape), r)
    return (a - a.mean()) / a.std()


def lines(w, h, paths, k=3):
    """paths: (points, width) drawn smoothly, 0..1"""
    im = Image.new('L', (w * k, h * k), 0)
    d = ImageDraw.Draw(im)
    for pts, wide in paths:
        q = [(x * k, y * k) for x, y in pts]
        d.line(q, fill=255, width=max(1, round(wide * k)), joint='curve')
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255


def crack(rng, x, y, a, n, step, fork=0.25):
    out, pts = [], [(x, y)]
    for i in range(n):
        a += rng.normal(0, 0.45)
        x, y = x + np.cos(a) * step, y + np.sin(a) * step
        pts.append((x, y))
        if rng.random() < fork and n - i > 2:
            out += crack(rng, x, y, a + rng.choice([-1, 1]) * rng.uniform(0.6, 1.1), (n - i) // 2, step, fork * 0.6)
    return [(pts, 1.0)] + out


def marble(size, seed, light=(233, 227, 214), dark=(188, 180, 166), gold=0, veins=5, vein=(128, 116, 100)):
    """Ivory marble with thin veins, and `gold` cracks mended"""
    w, h = size
    rng = np.random.default_rng(seed)
    t = np.clip(0.62 + 0.2 * cloud((h, w), 26, seed) + 0.07 * cloud((h, w), 6, seed + 1) + 0.03 * cloud((h, w), 1, seed + 2), 0, 1)[..., None]
    a = np.array(dark, float) * (1 - t) + np.array(light, float) * t
    warm = np.clip(cloud((h, w), 18, seed + 5) - 0.9, 0, 1)[..., None] * 0.35
    a = a * (1 - warm) + np.array([205, 184, 148.0]) * warm
    q = []
    for _ in range(veins):
        q += [(p, 0.9) for p, _ in crack(rng, rng.uniform(0, w), rng.uniform(0, h), rng.uniform(0, 6.3), 12, w / 20)]
    m = lines(w, h, q)
    a = a * (1 - 0.42 * m[..., None]) + np.array(vein, float) * 0.42 * m[..., None]
    if gold:
        q = []
        for _ in range(gold):
            q += [p for p, _ in crack(rng, rng.uniform(0.15, 0.85) * w, rng.uniform(0, 0.4) * h, rng.uniform(0.7, 2.4), 12, w / 16, 0.3)]
        o, m = lines(w, h, [(p, 4.6) for p in q]), lines(w, h, [(p, 2.6) for p in q])
        a = a * (1 - 0.72 * o[..., None]) + np.array([104, 74, 34.0]) * 0.72 * o[..., None]
        s = np.clip(0.55 + 0.3 * cloud((h, w), 5, seed + 9), 0, 1)[..., None]
        a = a * (1 - m[..., None]) + (np.array([168, 116, 36.0]) * (1 - s) + np.array([240, 200, 104.0]) * s) * m[..., None]
    return a


def streaks(size, seed, low, high, long=22, thin=1.6):
    """Wood grain, running down"""
    w, h = size
    n = np.random.default_rng(seed).normal(size=(h, w))
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None]
    f = lambda a, b: np.fft.ifft2(np.fft.fft2(n) * np.exp(-2 * np.pi**2 * ((fx * b) ** 2 + (fy * a) ** 2))).real
    a, b = f(long, thin), f(long * 1.6, thin * 3.2)
    t = np.clip(0.5 + 0.2 * a / a.std() + 0.24 * b / b.std(), 0, 1)[..., None]
    return np.array(low, float) * (1 - t) + np.array(high, float) * t


def shallow(a, k, to):
    """Shallower carving: the shadows of the painting are partly the game's to cast."""
    return np.clip((a - a.mean((0, 1))) * k + a.mean((0, 1)) * to / a.mean(), 0, 255)


def lit(a, to=212, k=1.0):
    """A face painted in shadow, as it is in the light."""
    l = a @ [0.3, 0.59, 0.11]
    lo, mid = np.percentile(l, 3), np.median(l)
    t = np.clip((l - lo) / max(mid - lo, 1), 0, 2) ** k
    want = to * 0.42 + (to - to * 0.42) * np.where(t < 1, t, 1 + (t - 1) * 0.6)
    warm = np.array([1.03, 1.0, 0.94])
    tint = a / np.maximum(l, 1)[..., None]
    return np.clip((tint * 0.5 + warm * 0.5) * want[..., None], 0, 255)


def bright(a, to=222):
    """The same face, as pale as the plain stone beside it."""
    l = a @ [0.3, 0.59, 0.11]
    k = to / np.percentile(l, 70)
    return np.clip(a * k * (1 - 0.25 * np.clip(l * k / 255 - 0.8, 0, 1))[..., None], 0, 252)


def around(a, k=1.0):
    """An oval round the middle of a cutting, to leave its neighbours out."""
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    d = np.hypot((x / (w - 1) * 2 - 1), (y / (h - 1) * 2 - 1)) / k
    return np.clip((1.0 - d) / 0.06, 0, 1)


def remember(name, entry):
    """One at a time: both realms may be building at once."""
    maps = f'{ROOT}/tools/propmaps.json'
    lock = maps + '.lock'
    for _ in range(200):
        try:
            os.close(os.open(lock, os.O_CREAT | os.O_EXCL))
            break
        except (FileExistsError, PermissionError):
            time.sleep(0.05)
    else:
        raise RuntimeError(lock + ' has been there for ten seconds: if nothing is building, delete it')
    try:
        old = json.load(open(maps)) if os.path.exists(maps) else {}
        old[name] = entry
        with open(maps + '.new', 'w', newline='\n') as f:
            json.dump(old, f, indent=0, separators=(',', ':'))
        os.replace(maps + '.new', maps)
    finally:
        os.remove(lock)


class Sheet:
    def __init__(self, name, file, size):
        self.name, self.size = name, size
        self.art = Image.open(f'{ROOT}/concept-art/props/{file}').convert('RGB')
        self.raw = np.asarray(self.art).astype(np.float32)
        self.tiles = {}

    def quad(self, pts, size, art=None):
        """The face between four corners, squared up."""
        w, h = size
        k = 2
        tl, tr, br, bl = pts
        im = (art or self.art).transform((w * k, h * k), Image.QUAD, (*tl, *bl, *br, *tr), Image.BICUBIC)
        return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32)

    def box(self, l, t, r, b, k=1.0):
        return self.quad([(l, t), (r, t), (r, b), (l, b)], (round((r - l) * k), round((b - t) * k)))

    def put(self, key, a, alpha=None):
        self.tiles[key] = (np.clip(a, 0, 255), None if alpha is None else np.clip(alpha, 0, 1))

    def cut(self, key, a, thr=(62, 92), only=None, grow=0.0, oval=0):
        """What stands out against the night behind it; its colours run on past its edge."""
        m = a.max(2) if only is None else only(a)
        al = np.clip((m - thr[0]) / (thr[1] - thr[0]), 0, 1)
        k = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))).astype(np.float32) / 255
        if grow:
            k = np.clip(np.asarray(Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(grow))).astype(np.float32) / 255 * 2.2, 0, 1)
        if oval:
            k = k * around(a, oval)
            al = al * around(a, oval)
        if not key.startswith(('drop', 'banner')):
            k = k.copy()
            k[:2] = k[-2:] = 0
            k[:, :2] = k[:, -2:] = 0
        self.put(key, self.run(a, al > 0.9), k)

    @staticmethod
    def run(a, on, rounds=6):
        """The colours of what is there, over what is not."""
        out, w = a * on[..., None], on.astype(np.float32)
        fill, have = out.copy(), w.copy()
        for i in range(rounds):
            r = 1.5 * 2**i
            f = lambda c: np.asarray(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
            b, q = np.dstack([f(out[..., c]) for c in range(3)]), f(w * 255) / 255
            new = (have < 0.5) & (q > 0.03)
            fill[new] = (b / np.maximum(q, 1e-3)[..., None])[new]
            have[new] = 1
        fill[have < 0.5] = a[on].mean(0) if on.any() else 128
        return fill

    def save(self):
        W, H = self.size
        px, al, box = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32), {}
        x = y = row = 0
        for key, (a, m) in sorted(self.tiles.items(), key=lambda t: (-t[1][0].shape[0], -t[1][0].shape[1])):
            h, w = a.shape[:2]
            if x + w + 2 * GAP > W:
                x, y, row = 0, y + row, 0
            if y + h + 2 * GAP > H:
                raise RuntimeError(f'{self.name}: no room for {key}')
            pad = ((GAP, GAP), (GAP, GAP))
            px[y : y + h + 2 * GAP, x : x + w + 2 * GAP] = np.pad(a, (*pad, (0, 0)), 'edge')
            al[y : y + h + 2 * GAP, x : x + w + 2 * GAP] = 1 if m is None else np.pad(m, pad, 'constant')
            box[key] = [x + GAP, y + GAP, w, h]
            x += w + 2 * GAP
            row = max(row, h + 2 * GAP)
        im = Image.fromarray(np.dstack([px, al * 255]).astype(np.uint8), 'RGBA')
        os.makedirs(ROOT + '/art/prop', exist_ok=True)
        im.save(f'{ROOT}/art/prop/{self.name}.webp', quality=86, method=4, exact=True)
        if os.environ.get('LOOK'):  # the sheet on purple, to be looked at
            look = Image.new('RGBA', im.size, (120, 40, 120, 255))
            look.alpha_composite(im)
            look.convert('RGB').save(f"{os.environ['LOOK']}/props_{self.name}.png")
        remember(self.name, {'size': [W, H], 'box': box})
        print(self.name, f'{y + row} of {H} rows,', os.path.getsize(f'{ROOT}/art/prop/{self.name}.webp') // 1024, 'KB')


def gilt(size, seed, base=((92, 60, 28), (172, 131, 74), (238, 210, 148))):
    """Old gold: dark in the hollows, worn bright"""
    w, h = size
    t = np.clip(0.5 + 0.17 * cloud((h, w), 9, seed) + 0.1 * cloud((h, w), 2, seed + 1), 0, 1)[..., None] * 2
    lo, mid, hi = (np.array(c, float) for c in base)
    return np.where(t < 1, lo * (1 - t) + mid * t, mid * (2 - t) + hi * (t - 1))


def water(n, spots, seed=3, jet=None):
    """A pool from above, rings spreading from where the jets come down"""
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n * 2 - 1
    t = 0.45 + 0.16 * cloud((n, n), n / 16, seed) + 0.05 * cloud((n, n), 3, seed + 1)
    wave = np.zeros((n, n), np.float32)
    foam = np.zeros((n, n), np.float32)
    rng = np.random.default_rng(seed)
    wob = 0.012 * cloud((n, n), n / 20, seed + 4)
    for sx, sy in spots:
        d = np.hypot(x - sx, y - sy) + wob
        for r, k in ((0.07, 0.9), (0.125, 0.65), (0.19, 0.4), (0.26, 0.22)):
            wave += k * np.exp(-(((d - r) / 0.009) ** 2))
        foam += np.exp(-((d / 0.042) ** 2)) * 1.25
        for _ in range(26):
            a, q = rng.uniform(0, 6.28), rng.uniform(0.02, 0.09)
            foam += 0.8 * np.exp(-(((x - sx - np.cos(a) * q) ** 2 + (y - sy - np.sin(a) * q) ** 2) / 0.00009))
    t = np.clip(t, 0, 1)[..., None]
    a = np.array([88, 108, 110.0]) * (1 - t) + np.array([148, 170, 168.0]) * t
    m = np.clip(wave * (0.75 + 0.3 * cloud((n, n), 6, seed + 7)), 0, 1)[..., None] * 0.62
    a = a * (1 - m) + np.array([204, 222, 222.0]) * m
    m = np.clip(foam, 0, 1)[..., None]
    a = a * (1 - m) + np.array([240, 248, 248.0]) * m
    edge = np.clip((np.hypot(x, y) - 0.9) / 0.1, 0, 1)[..., None]
    return a * (1 - 0.35 * edge)


def shelf():
    S = Sheet('shelf', 'props_01_halcyon_shelf.jpg', (1024, 1920))
    S.put('marble', marble((250, 250), 11))
    S.put('mended', marble((250, 250), 23, gold=2))
    S.put('paving', marble((180, 180), 41, veins=3))
    S.put('gold', gilt((90, 90), 5))
    S.put('bronze', gilt((90, 90), 8, ((64, 40, 24), (138, 96, 56), (212, 166, 112))))
    S.put('iron', gilt((64, 64), 6, ((54, 54, 54), (88, 88, 86), (140, 136, 126))))
    # the balustrade: one bay of its carved panels, and the faces of its piers
    S.put('scroll', shallow(lit(S.quad([(436, 1329), (741, 1220), (741, 1262), (436, 1372)], (430, 62)), 214), 0.5, 204))
    S.put('pier', bright(S.quad([(373, 1199), (419, 1180), (419, 1301), (373, 1319)], (92, 170))))
    S.put('pier2', bright(S.quad([(755, 1067), (799, 1049), (799, 1177), (755, 1194)], (92, 170))))
    S.put('block', bright(S.quad([(373, 1359), (429, 1338), (429, 1385), (373, 1407)], (120, 80))))
    # the stair: its carved side, and the leaves on its newels
    S.put('acanthus', shallow(lit(S.quad([(2226, 474), (2407, 398), (2407, 459), (2226, 536)], (330, 110)), 206), 0.55, 200))
    S.put('leaf', lit(S.quad([(1919, 621), (1951, 608), (1951, 680), (1919, 694)], (72, 130)), 200))
    # the gate: flutes, capital, plinth, the star of the house and the lock
    # half the way round a column: nine flutes, each rounded off at its ends
    w, h = 144, 330
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    f = (x / w * 9) % 1 * 2 - 1
    end = np.minimum(y - 9, h - 10 - y) / 9
    deep = np.clip((0.7 - np.sqrt(f**2 + np.clip(1 - end, 0, 3) ** 2 * 0.45)) / 0.16, 0, 1)
    shade = 1 - deep * (0.36 - 0.2 * f)
    rim = np.exp(-(((np.abs(f) - 0.74) / 0.07) ** 2)) * np.clip(end, 0, 1)
    a = marble((w, h), 57, gold=2, veins=3) * (shade - 0.16 * rim)[..., None]
    S.put('flutes', a)
    S.put('plinth', bright(S.quad([(1767, 1396), (1834, 1372), (1834, 1438), (1767, 1462)], (120, 100))))
    c = S.box(1700, 945, 1846, 1028, 1.5)
    S.put('capital', bright(S.run(c, c.max(2) > 78, 7), 178))
    a = S.quad([(1644, 1100), (1718, 1080), (1718, 1310), (1644, 1330)], (118, 340))
    S.cut('banner', a, (50, 72), grow=0.8)
    a, m = S.tiles['banner']
    S.put('banner', np.clip(a * 1.28 + 8, 0, 255), m)
    S.cut('lion', S.box(700, 333, 744, 377, 2.6), (22, 34), lambda a: np.where(a.max(2) > 60, (a[..., 0] - a[..., 2]) - np.maximum(a[..., 0] - 214, 0) * 0.6, 0), grow=2.4, oval=1.06)
    # ironwork that would be too fine to build: a row of rings, a plait
    w, h, k = 300, 50, 4
    im = Image.new('L', (w * k, h * k), 0)
    d = ImageDraw.Draw(im)
    for i in range(6):
        cx = (i + 0.5) * 50 * k
        d.ellipse([cx - 19 * k, 6 * k, cx + 19 * k, 44 * k], outline=255, width=6 * k)
        d.rectangle([cx + 19 * k, 22 * k, cx + 31 * k, 28 * k], fill=255)
    d.rectangle([0, 22 * k, 6 * k, 28 * k], fill=255)
    m = np.asarray(im.resize((w, h), Image.LANCZOS)) / 255.0
    t = gilt((w, h), 14, ((66, 44, 22), (140, 108, 62), (200, 164, 104)))
    S.put('rings', t, m)
    w, h = 44, 300
    q = [([(w / 2 + s * 15 * np.sin(y / h * np.pi * 6), y) for y in range(0, h + 1, 3)], 5.5) for s in (-1, 1)]
    S.put('plait', gilt((w, h), 15, ((40, 40, 42), (92, 90, 84), (146, 132, 104))), lines(w, h, q))
    ring = [(0.62 * np.sin(i * 2 * np.pi / 8), 0.62 * np.cos(i * 2 * np.pi / 8)) for i in range(8)]
    S.put('pool', water(300, ring))
    S.put('basin', water(130, [(0.72 * np.sin(i * 2 * np.pi / 6), 0.72 * np.cos(i * 2 * np.pi / 6)) for i in range(6)], 9))
    # a fall of water, thinning into drops
    w, h = 34, 220
    rng = np.random.default_rng(4)
    v = np.zeros((h, w))
    for _ in range(9):
        x0, k0 = rng.uniform(9, 25), rng.uniform(-3, 3)
        v = np.maximum(v, lines(w, h, [([(x0 + k0 * (y / h) + 1.2 * np.sin(y / 17 + x0), y) for y in range(0, int(h * rng.uniform(0.8, 1)), 4)], rng.uniform(1.6, 3.6))]))
    g = np.clip(cloud((h, w), 2, 4) * 0.2 + 0.6, 0, 1)[..., None]
    S.put('fall', np.array([128, 160, 168.0]) * (1 - g) + np.array([238, 247, 249.0]) * g, v)
    site_and_courts(S)
    guest_and_mason(S)
    banner_and_brazier(S)
    S.save()


def night(w, h, seed):
    """The sky inside Dame Parasol's canopy"""
    t = np.clip(0.42 + 0.2 * cloud((h, w), w / 7, seed) + 0.05 * cloud((h, w), 4, seed + 1), 0, 1)[..., None]
    a = np.array([22, 16, 52.0]) * (1 - t) + np.array([82, 50, 146.0]) * t
    rng = np.random.default_rng(seed)
    for _ in range(w * h // 420):
        x, y, k = rng.integers(1, w - 1), rng.integers(1, h - 1), rng.uniform(0.3, 1)
        a[y, x] = a[y, x] * (1 - k) + np.array([250, 226, 186.0]) * k
    return a


def star(w, h, cx, cy, r, points=8, inner=0.3):
    """The star of the house, 0..1; every other ray is shorter"""
    k = 4
    im = Image.new('L', (w * k, h * k), 0)
    q = []
    for i in range(points * 2):
        d = r * (inner if i % 2 else 1 if i % 4 == 0 else 0.62)
        q.append(((cx + d * np.sin(i * np.pi / points)) * k, (cy - d * np.cos(i * np.pi / points)) * k))
    ImageDraw.Draw(im).polygon(q, fill=255)
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255


def lay(a, m, colour):
    m = np.clip(m, 0, 1)[..., None]
    return a * (1 - m) + colour * m


def site_and_courts(S):
    """What the Shelf's secrets and two of its courts stand on. No painting has the urn, the basin, the screens or the orrery: they borrow the blue and the
    star of the house banner, and the night and the eclipse of Dame Parasol. The dovecotes are cut from the painting of their own court."""
    metal = lambda w, h, seed: gilt((w, h), seed, ((116, 74, 28), (198, 150, 72), (250, 222, 150)))
    # blue glaze, a star in the middle of it, and where it was broken before
    w, h = 230, 290
    t = np.clip(0.5 + 0.17 * cloud((h, w), 24, 31) + 0.06 * cloud((h, w), 3, 32), 0, 1)[..., None]
    a = np.array([20, 48, 118.0]) * (1 - t) + np.array([62, 122, 196.0]) * t
    gold = metal(w, h, 33)
    ring = lambda r, k: np.exp(-(((np.hypot(*(np.mgrid[0:h, 0:w][::-1] - np.array([w / 2, 150])[:, None, None])) - r) / k) ** 4))
    small = sum(star(w, h, x, y, 15, 4, 0.24) for x, y in ((28, 74), (202, 74), (28, 226), (202, 226)))
    vine = []
    for d in (-1, 1):
        for y0, k in ((262, -1), (38, 1)):
            vine.append(([(w / 2 + d * i, y0 + k * 9 * np.sin(i / 11.0)) for i in range(0, 112, 3)], 2.6))
            for i in range(12, 108, 22):
                y = y0 + k * 9 * np.sin(i / 11.0)
                vine.append(([(w / 2 + d * (i + j), y - k * 0.09 * j * j) for j in range(0, 13, 2)], 4.2))
    rng = np.random.default_rng(6)
    q = [p for _ in range(2) for p in crack(rng, rng.uniform(30, 200), rng.uniform(40, 90), 1.4, 12, 15, 0.3)]
    m = np.maximum.reduce([star(w, h, w / 2, 150, 62), np.clip(small, 0, 1), ring(74, 2.4), ring(82, 1.4), lines(w, h, vine), lines(w, h, [(p, 2.4) for p, _ in q]) * 0.9])
    edge = np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))) / 255.0
    S.put('glaze', lay(lay(a, edge * 0.75, np.array([10, 20, 54.0])), m, gold))
    S.put('blue', a[:90, :90])
    # little blue tiles, gold between them
    w, h = 240, 48
    y, x = np.mgrid[0:h, 0:w]
    rng = np.random.default_rng(8)
    k = rng.uniform(0.62, 1.2, (4, 20))[(y // 12), (x // 12)][..., None]
    pale = (rng.random((4, 20)) < 0.14)[(y // 12), (x // 12)][..., None]
    a = np.where(pale, np.array([206, 224, 224.0]), np.array([42, 98, 164.0]) * k)
    gap = ((x % 12 < 1.5) | (y % 12 < 1.5))[..., None]
    S.put('mosaic', np.where(gap, np.array([150, 116, 66.0]), a))
    # still water, and the star laid in the floor under it
    n = 300
    y, x = np.mgrid[0:n, 0:n] / n * 2 - 1
    t = np.clip(0.5 + 0.17 * cloud((n, n), 26, 41) + 0.03 * cloud((n, n), 4, 42), 0, 1)[..., None]
    a = np.array([30, 82, 118.0]) * (1 - t) + np.array([84, 156, 178.0]) * t
    bed = np.maximum(star(n, n, n / 2, n / 2, 108), np.exp(-(((np.hypot(x, y) - 0.78) / 0.018) ** 2)))
    a = lay(a, bed * 0.27, np.array([206, 200, 150.0]))
    d = np.hypot(x, y) + 0.01 * cloud((n, n), 14, 43)
    for r, k in ((0.3, 0.2), (0.52, 0.26), (0.9, 0.34)):
        a = lay(a, k * np.exp(-(((d - r) / 0.012) ** 2)), np.array([226, 244, 246.0]))
    sheen = np.clip(cloud((n, n), 30, 44) * 0.5 - 0.2, 0, 1) * np.clip(0.6 + 0.4 * cloud((n, n), 3, 45), 0, 1)
    S.put('still', lay(a, sheen * 0.35, np.array([214, 236, 242.0])))

    # one side of a dovecote, its holes one over another; the red silk that hangs from it
    art = Image.open(ROOT + '/concept-art/arenas/01_halcyon_shelf/arena_02_nine_doves_dovecote.jpg').convert('RGB')
    a = S.quad([(1971, 1052), (2031, 1060), (2002, 1330), (1942, 1326)], (110, 380), art)
    S.put('cote', bright(a, 214))
    w, h = 72, 230
    t = np.clip(0.5 + 0.2 * cloud((h, w), 9, 51) + 0.16 * np.sin(np.arange(w) / 6.5)[None], 0, 1)[..., None]
    a = np.array([92, 16, 24.0]) * (1 - t) + np.array([186, 46, 48.0]) * t
    q = [([(5, 0), (5, h - 44), (w / 2, h - 6), (w - 6, h - 44), (w - 6, 0)], 3.4)]
    for y0, k in ((70, 1.0), (140, 0.8)):
        q += [([(w / 2, y0 + 30 * k), (w / 2, y0 - 30 * k)], 2.6)]
        for d in (-1, 1):
            q += [([(w / 2 + d * k * 20 * np.sin(i / 10 * 2.6), y0 + k * (22 - i * 4.6)) for i in range(11)], 2.8), ([(w / 2 + d * k * 12 * np.sin(i / 8 * 3.0), y0 + k * (32 - i * 3)) for i in range(9)], 2.2)]
    y, x = np.mgrid[0:h, 0:w]
    S.put('silk', lay(a, lines(w, h, q), metal(w, h, 52)), np.clip((h - 3 - 38 * np.abs(x / (w - 1) * 2 - 1) - y) / 1.5 + 1, 0, 1))

    # wrought iron that would be too fine to build: scrolls, alike on the left and the right
    w, h = 200, 200
    q = [([(100, 0), (100, 200)], 9)]
    curl = lambda x, y, a, n, r, turn: [(x := x + np.cos(a + turn * i * (0.5 + i / n)) * r * (1.25 - i / n), y := y + np.sin(a + turn * i * (0.5 + i / n)) * r * (1.25 - i / n)) for i in range(n)]
    for d in (-1, 1):
        for x, y, a, n, r, k in ((100, 200, -1.05, 26, 11.5, 0.17), (100, 104, -1.0, 24, 10.5, 0.18), (100, 96, 0.7, 24, 9.5, -0.18), (196, 200, -2.0, 24, 9.5, -0.19), (196, 0, 2.1, 24, 9.5, 0.19)):
            q.append(([(100 + d * (X - 100), Y) for X, Y in curl(x, y, a, n, r, k)], 9))
    m = lines(w, h, q)
    y, x = np.mgrid[0:h, 0:w]
    for cx, cy in ((100, 100), (100, 24), (100, 178)):
        m = np.maximum(m, np.clip(13 - np.hypot(x - cx, y - cy), 0, 1))
    iron = gilt((w, h), 61, ((42, 40, 44), (84, 82, 86), (148, 142, 136)))
    S.put('scrolls', iron, m)
    # the eclipse in its night
    w, h = 160, 340
    a = night(w, h, 71)
    y, x = np.mgrid[0:h, 0:w]
    cx, cy = w / 2, 128
    d, th = np.hypot(x - cx, y - cy), np.arctan2(y - cy, x - cx)
    rays = np.clip(0.5 + 0.5 * soft(np.random.default_rng(72).normal(size=(1, 720)), 3)[0] / 0.09, 0.1, 1.5)[((th + np.pi) / (2 * np.pi) * 719).astype(int)]
    glow = np.clip(np.exp(-np.clip(d - 44, 0, None) / (12 + 26 * rays)), 0, 1)
    a = lay(a, glow * 0.9, np.array([226, 120, 44.0]))
    a = lay(a, np.exp(-np.clip(d - 44, 0, None) / 5), np.array([255, 232, 178.0]))
    a = lay(a, np.clip(44 - d, 0, 1), np.array([16, 10, 14.0]))
    k = np.zeros((h, w), np.float32)
    for i in range(4):
        k = np.maximum(k, star(w, h, 22 + i * 39, 262 + 18 * (i % 2), 11, 4, 0.22))
    q = [([(x0, 312 + 6 * np.sin(x0 / 8.0)) for x0 in range(0, w + 1, 3)], 3), ([(4, 0), (4, h)], 4), ([(w - 5, 0), (w - 5, h)], 4), ([(0, h - 5), (w, h - 5)], 6)]
    S.put('eclipse', lay(a, np.maximum(k, lines(w, h, q)), metal(w, h, 73)))
    S.put('night', night(110, 110, 81))
    S.put('umbra', np.array([26, 19, 30.0]) + 4 * cloud((40, 40), 5, 82)[..., None])


def quicksilver(n, seed, rings=True):
    """What stands in the Other Guest's basin: dark, with bright broken rings running out from him over it"""
    y, x = np.mgrid[0:n, 0:n] / n * 2 - 1
    r, th = np.hypot(x, y), np.arctan2(y, x)
    big, mid = cloud((n, n), n / 11, seed), cloud((n, n), n / 26, seed + 1)
    f = (46 * r ** 0.85 if rings else 7 * x + 2 * y) + 1.5 * big + 0.35 * mid + 0.5 * np.sin(3 * th + 5 * r)
    t = np.clip(0.42 + 0.13 * np.sin(f) + 0.2 * big, 0, 1)[..., None]
    a = np.array([84, 88, 104.0]) * (1 - t) + np.array([206, 210, 222.0]) * t
    broken = lambda k: np.clip(0.1 + 0.8 * cloud((n, n), n / 16, seed + k), 0, 1)
    a = lay(a, np.exp(-(((np.sin(f) - 1.0) / 0.13) ** 2)) * broken(3) * 0.95, np.array([250, 252, 255.0]))
    a = lay(a, np.exp(-(((np.sin(f) + 0.8) / 0.25) ** 2)) * broken(4) * 0.6, np.array([46, 44, 62.0]))
    a = lay(a, np.exp(-((np.cos(f) / 0.3) ** 2)) * broken(5) * 0.2, np.array([186, 180, 220.0]))
    return a * 0.25 + (a @ [0.3, 0.59, 0.11])[..., None] * np.array([0.755, 0.75, 0.745])  # as grey as his own


def spill(which, w=116, h=290):
    """Quicksilver that has run over the edge of the basin, from the pool at its top: a neck, a puddle on the stone (rows 60 to 195), and what tears off below it"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float64)
    # the line it took, and how broad it is along that
    way = [[(0, 58, 40), (22, 57, 22), (48, 55, 13), (72, 54, 22), (98, 56, 40), (124, 60, 37), (146, 60, 23), (166, 64, 30), (186, 66, 40), (197, 66, 37)],
           [(0, 57, 30), (24, 59, 15), (56, 63, 10), (84, 62, 15), (108, 56, 33), (130, 52, 42), (150, 54, 27), (172, 57, 21), (188, 57, 30), (197, 57, 26)],
           [(0, 60, 42), (26, 55, 19), (52, 50, 25), (76, 52, 31), (98, 59, 18), (122, 65, 30), (144, 66, 42), (164, 62, 32), (186, 63, 41), (197, 63, 39)]][which]
    drips = [[(42, 238, 4.4), (68, 280, 6.0), (90, 216, 3.6)], [(47, 264, 5.8), (68, 224, 4)], [(38, 215, 3.6), (62, 250, 4.8), (84, 282, 6.0)]][which]
    rows, mid, half = zip(*way)
    wob = 5.0 * cloud((h, w), 9, 300 + which) + 2.2 * cloud((h, w), 4, 310 + which)
    on = (np.abs(x - np.interp(y[:, 0], rows, mid)[:, None]) + wob < np.interp(y[:, 0], rows, half)[:, None]) & (y < 199)
    on = soft(np.pad(on.astype(np.float64), 20, 'edge'), 4.5)[20:-20, 20:-20]
    drop = np.zeros((h, w))
    for cx, end, r in drips:
        t = np.clip((y - 186) / (end - 186), 0, 1)
        X, R = np.abs(x - cx - 1.3 * np.sin(y / 14 + cx)), r * (2.6 * np.exp(-((y - 186) / 13) ** 2) + 0.42 + 0.58 * np.exp(-(((y - end + 1.4 * r) / (1.5 * r)) ** 2)))
        drop = np.maximum(drop, np.clip(0.5 + (R - X) / 3, 0, 1) * np.clip(0.5 + (end - y) / 2.5, 0, 1) * (y > 178))
    on = np.maximum(on, soft(np.pad(drop, 20), 0.8)[20:-20, 20:-20])
    alpha = np.clip((on - 0.5) / 0.16 + 0.5, 0, 1)
    # a sheet, rounded only at its edge; what is over it lies on that in bands, white hard against black
    body = np.pad((on > 0.5).astype(np.float64), 20, 'edge')
    along = cloud((h, w), 7, 320 + which)[(np.arange(h) / 3.2).astype(int)]  # drawn out the way it ran
    along = soft(along, 2)
    top = 8 * soft(body, 3.0)[20:-20, 20:-20] + 4 * soft(body, 8)[20:-20, 20:-20] + 0.75 * along
    gy, gx = np.gradient(top)
    q = gx * 0.55 + gy * 0.85 + 0.05 * cloud((h, w), 13, 330 + which)
    stops = [(-1.9, 60), (-1.0, 150), (-0.5, 250), (-0.27, 255), (-0.17, 120), (-0.09, 92), (-0.02, 134), (0.05, 150), (0.1, 78), (0.17, 26), (0.24, 40), (0.3, 238), (0.42, 255), (0.6, 70), (0.95, 22), (2.2, 34)]
    v = soft(np.pad(np.interp(q, *zip(*stops)), 20, 'edge'), 0.55)[20:-20, 20:-20]
    # and a long bright band down the middle of it, black beside it: what says silver from as far off as the game looks
    u = (x - np.interp(y[:, 0], rows, mid)[:, None]) / np.interp(y[:, 0], rows, half)[:, None] + 0.2 * along
    here = np.clip((199 - y) / 14, 0, 1) * np.clip(1.15 + 0.5 * cloud((h, w), 16, 340 + which), 0, 1)
    v = v * (1 - 0.9 * here * np.exp(-(((u + 0.12) / 0.17) ** 2))) + 16 * here * np.exp(-(((u + 0.12) / 0.17) ** 2))
    k = here * np.clip(1.5 * np.exp(-(((u - 0.24) / 0.2) ** 4)), 0, 1)
    v = v * (1 - k) + 252 * k
    k = 0.8 * here * np.exp(-(((u + 0.5) / 0.09) ** 2))
    v = v * (1 - k) + 235 * k
    rim = np.clip((on - 0.5) / 0.22, 0, 1)  # dark where it meets the stone, or it would be lost on it
    v = v * (0.3 + 0.7 * rim)
    return v[..., None] * np.array([0.96, 0.98, 1.0]), alpha


def guest_and_mason(S):
    """The Other Guest's basin has the carving it was painted with; the Mason's wall is built of what he carries."""
    dusk = np.array([84, 76, 104.0])
    art = Image.open(ROOT + '/concept-art/bosses/roster/01_halcyon_shelf/04_the_other_guest.jpg').convert('RGB')
    # the left half of the panel, which nothing has cracked, and the same again turned over
    w, h = 210, 112
    a = S.quad([(865, 1517), (1167, 1525), (1167, 1632), (865, 1620)], (w, h), art)
    l = a @ [0.3, 0.59, 0.11]
    k = np.clip((l - np.percentile(l, 12)) / (np.percentile(l, 95) - np.percentile(l, 12)), 0, 1)
    low, high = np.asarray(Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))) / 255.0, k
    t = np.clip(high * 0.8 + low * 0.35, 0, 1) ** 0.8
    a = lay(np.broadcast_to(dusk, (h, w, 3)), t, np.array([246, 238, 222.0]))
    y, x = np.mgrid[0:h, 0:w]
    d = np.hypot((x - (w - 1)) / 17.5, (y - 66) / 28.0)
    gilded = gilt((w, h), 91, ((116, 74, 28), (198, 150, 72), (250, 222, 150))) * (0.45 + 0.75 * t)[..., None]
    a = lay(a, np.clip((1 - d) / 0.08, 0, 1), gilded)
    S.put('guestFrieze', np.concatenate([a, a[:, ::-1]], 1))
    # egg and dart, eight to a piece
    w, h = 256, 44
    y, x = np.mgrid[0:h, 0:w]
    q = (x % 32) - 15.5
    egg = np.hypot(q / 9.5, (y - 14) / 22.0)
    shell = np.exp(-(((np.hypot(q / 13.2, (y - 13) / 28.0) - 1) / 0.12) ** 2))
    dart = np.clip(2.2 - np.abs(15.5 - np.abs(q)) - (y - 8) * 0.03, 0, 1) * (y < 38)
    a = lay(marble((w, h), 93), np.full((h, w), 0.72), dusk)
    a = lay(a, np.clip((1 - egg) / 0.1, 0, 1) * np.clip(1.1 - 0.35 * egg**2 - q / 40, 0, 1), np.array([248, 240, 226.0]))
    a = lay(a, np.maximum(shell, dart) * 0.85, np.array([222, 212, 200.0]))
    a[:5] = marble((w, 5), 94)
    a[-4:] = marble((w, 4), 95)
    S.put('eggs', a)
    S.put('quicksilver', quicksilver(330, 96))
    for i in range(3):
        S.put(f'spill{i}', *spill(i))

    # one side of the Mason's wall: big blocks not quite in line, cracked right through and mended with gold, with water finding its way out
    w, h = 420, 170
    a = marble((w, h), 101, gold=0, veins=9)
    rows, joints = ((0, 58), (58, 114), (114, 170)), []
    rng = np.random.default_rng(12)
    for i, (y0, y1) in enumerate(rows):
        at = [0, *([128, 292] if i % 2 else [70, 214, 356]), w]
        for x0, x1 in zip(at, at[1:]):
            a[y0:y1, x0:x1] *= rng.uniform(0.9, 1.04)
            joints += [([(x0, y0), (x0, y1)], 3.4)]
        joints += [([(0, y0), (w, y0)], 3.4)]
    joint = lines(w, h, joints)
    a = lay(a, np.roll(joint, (2, 2), (0, 1)) * 0.5, np.array([255, 250, 238.0]))
    a = lay(a, joint * 0.88, np.array([58, 50, 78.0]))
    rng = np.random.default_rng(31)

    def down(x, y, a, n):
        out = [(x, y)]
        for _ in range(n):
            a += rng.normal(0, 0.55) - 0.35 * (a - np.pi / 2)
            x, y = x + 7 * np.cos(a), y + 7 * np.sin(a)
            out.append((x, y))
        return out

    main = [down(112, 0, 1.7, 28), down(318, 0, 1.4, 28)]
    fork = [down(*main[0][8], 0.2, 8), down(*main[0][15], 2.9, 7), down(*main[1][5], 2.7, 7), down(*main[1][11], 0.3, 10)]
    q = [(p, 2.6) for p in main] + [(p, 1.7) for p in fork]
    a = lay(a, lines(w, h, [(p, k * 2.4) for p, k in q]) * 0.5, np.array([110, 78, 60.0]))
    a = lay(a, lines(w, h, q), gilt((w, h), 102, ((150, 96, 34), (226, 172, 78), (255, 232, 160))))
    a = lay(a, lines(w, h, [([(x + 1.6, y) for x, y in p], 1.6) for p in main]), np.array([26, 20, 34.0]))
    # where it is wet, the stone is darker and there is light along the drops
    wet = np.zeros((h, w))
    for p in [*main, *fork]:
        for x0, y0 in p[3::4]:
            n = int(rng.uniform(18, 52))
            wet = np.maximum(wet, lines(w, h, [([(x0 + 1.2 * np.sin(j / 7.0 + x0), y0 + j) for j in range(0, n, 3)], rng.uniform(1.2, 2.4))]) * rng.uniform(0.5, 1))
    halo = np.asarray(Image.fromarray((np.clip(wet, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))) / 255.0
    a = lay(a, np.clip(halo * 1.2, 0, 0.5), np.array([104, 128, 158.0]))
    a = lay(a, wet * 0.75, np.array([196, 232, 246.0]))
    y = np.mgrid[0:h, 0:w][0]
    a = lay(a, np.clip((y - 120) / 50, 0, 1) * 0.28, np.array([96, 104, 140.0]))
    S.put('masonry', a)
    # inside its shell, down which the water comes
    w, h = 110, 110
    y, x = np.mgrid[0:h, 0:w]
    t = np.clip(0.5 + 0.2 * cloud((h, w), 9, 105), 0, 1)[..., None]
    S.put('sea', np.array([28, 62, 128.0]) * (1 - t) + np.array([74, 138, 200.0]) * t)


def banner_and_brazier(S):
    """The long banner of the Shelf and what burns in Aurelienne's braziers, as they are in the paintings of Pascal's court and hers"""
    w, h, k = 200, 440, 4
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = x / (w - 1) * 2 - 1, y / (h - 1)
    # folds: slung from its two top corners, then straight down
    sling = sum(np.exp(-(((y - (s * u + 1) * 66 * q - 8 * q) / 8) ** 2)) * np.clip(1.1 - v * 3.2, 0, 1) for s in (-1, 1) for q in (0.45, 0.85))
    fall = np.sin(u * 5.2 + 0.9 * np.sin(v * 3.1) + 0.6) * np.clip(v * 2.5 - 0.25, 0, 1)
    long = streaks((w, h), 111, (0, 0, 0), (1, 1, 1), 60, 5)[..., 0] - 0.5
    t = np.clip(0.44 + 0.3 * long + 0.03 * cloud((h, w), 2, 112) + 0.2 * fall + 0.17 * sling, 0, 1)[..., None]
    a = np.array([23, 28, 54.0]) * (1 - t) + np.array([98, 115, 160.0]) * t
    weave = 1 + 0.035 * np.sin(x * np.pi) * np.sin(y * np.pi / 1.5)
    a = a * weave[..., None]
    gold = gilt((w, h), 113, ((126, 88, 40), (196, 152, 82), (246, 218, 150)))
    # a square of the sky, one star of it at each corner, and the star of the house under it, its lowest ray the longest
    P = [(104, 104), (150, 166), (98, 226), (54, 158)]
    q = [([P[i], P[(i + 1) % 4]], 2.6) for i in range(4)] + [([(98, 226), (100, 268)], 1.6)]
    m = lines(w, h, q)
    for px, py in P:
        m = np.maximum(m, star(w, h, px, py, 13, 4, 0.3))
    m = np.maximum(m, star(w, h, 100, 304, 34, 8, 0.24))
    m = np.maximum(m, lines(w, h, [([(100, 300), (99, 372)], 2.4), ([(100, 304), (99, 350)], 4.0)]))
    for px, py, r in ((60, 62, 6), (142, 74, 8), (166, 112, 5), (34, 214, 6), (162, 226, 7), (42, 282, 7), (160, 300, 5), (146, 348, 7), (58, 350, 6), (32, 118, 5), (120, 44, 5)):
        m = np.maximum(m, star(w, h, px, py, r, 4, 0.3))
    hem = lines(w, h, [([(6, 0), (6, h)], 9), ([(w - 7, 0), (w - 7, h)], 9), ([(0, 4), (w, 4)], 8)])
    thread = lines(w, h, [([(15, 0), (15, h)], 1.4), ([(w - 16, 0), (w - 16, h)], 1.4)])
    a = lay(a, np.roll(np.maximum(m, hem), (2, 1), (0, 1)) * 0.5, np.array([9, 12, 30.0]))
    a = lay(a, np.maximum(np.maximum(m, hem), thread * 0.8) * 0.95, gold * (0.72 + 0.5 * t))
    # torn: four tails, and holes above them; its edge is frayed and pale
    low = [(0, 350), (10, 372), (22, 340), (30, 330), (38, 356), (44, 392), (56, 412), (70, 437), (82, 424), (90, 398), (99, 402), (106, 366), (114, 352), (122, 372), (133, 392), (141, 384), (150, 350), (158, 336), (166, 362), (176, 396), (188, 414), (194, 392), (200, 400)]
    rng = np.random.default_rng(114)
    edge = np.interp(np.arange(w), *zip(*low)) + np.repeat(rng.uniform(-6, 6, w // 4 + 1), 4)[:w] + rng.uniform(-3, 3, w)
    torn = edge[None] - y
    for px, py, rx, ry in ((37, 316, 2.6, 15), (111, 338, 2.4, 13), (153, 322, 3, 10), (173, 352, 2.2, 11)):
        torn = np.minimum(torn, (np.hypot((x - px - 0.25 * (y - py) - 2.2 * np.sin(y / 2.3)) / (rx * np.clip(0.9 + (y - py) / ry * 0.6, 0.2, 2)), (y - py) / ry) - 1) * 4)
    a = lay(a, np.exp(-np.clip(torn, 0, None) / 2.2) * 0.55 * (v > 0.5), np.array([150, 140, 120.0]))
    S.put('standard', a, np.clip(torn / 1.4 + 0.5, 0, 1))
    # black iron, brown where the fire has been at it
    n = 72
    rust = np.clip(cloud((n, n), 7, 115) * 0.5 - 0.1, 0, 1)
    S.put('black', lay(gilt((n, n), 116, ((24, 22, 24), (58, 54, 54), (118, 108, 98))), rust * 0.5, np.array([96, 62, 40.0])))
    # embers from above, white-hot in the middle; and the iron that glows round them: cold at its foot
    n = 130
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    rng = np.random.default_rng(117)
    px, py = rng.uniform(0, n, 90), rng.uniform(0, n, 90)
    d = np.sort(np.hypot(x[..., None] - px, y[..., None] - py), 2)
    crackle = np.clip(1 - (d[..., 1] - d[..., 0]) / 5.5, 0, 1)
    r = np.hypot(x - n / 2, y - n / 2) / (n / 2)
    heat = np.clip(crackle**1.4 * (1.05 - 0.45 * r) + np.clip(0.6 - r, 0, 1) * 0.6 + 0.1 * cloud((n, n), 6, 118), 0, 1)[..., None]
    a = np.where(heat < 0.5, np.array([38, 18, 14.0]) * (1 - heat * 2) + np.array([236, 92, 18.0]) * heat * 2, np.array([236, 92, 18.0]) * (2 - heat * 2) + np.array([255, 232, 140.0]) * (heat * 2 - 1))
    S.put('embers', a)
    w, h = 120, 60
    s = np.clip(1 - np.mgrid[0:h, 0:w][0] / (h - 1) + 0.09 * cloud((h, w), 5, 119), 0, 1)[..., None] ** 1.3
    S.put('hot', np.where(s < 0.5, np.array([44, 30, 28.0]) * (1 - s * 2) + np.array([150, 52, 18.0]) * s * 2, np.array([150, 52, 18.0]) * (2 - s * 2) + np.array([250, 142, 46.0]) * (s * 2 - 1)))


def offering(n, flowers, leaf):
    """A quarter of a porcelain dish, its middle at the top left: gold rings, a rosette, and a garland of blossom painted on it"""
    k = 3
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / (n - 1)
    r, th = np.hypot(x, y), np.arctan2(y, x)
    t = np.clip(0.6 + 0.16 * cloud((n, n), 22, 51) + 0.05 * cloud((n, n), 5, 52), 0, 1)[..., None]
    a = np.array([212, 203, 190.0]) * (1 - t) + np.array([246, 242, 232.0]) * t
    gold = gilt((n, n), 53, ((120, 78, 30), (196, 146, 70), (250, 220, 150)))
    im = Image.new('L', (n * k, n * k), 0)
    d = ImageDraw.Draw(im)
    at = lambda q, b: (q * np.cos(b) * n * k, q * np.sin(b) * n * k)
    stem = [at(0.6 + 0.07 * np.cos(4 * b), b) for b in np.linspace(0, np.pi / 2, 60)]
    d.line(stem, fill=255, width=2 * k, joint='curve')
    for s in (-1, 1):  # tendrils curling away from it
        for b0, q0 in ((0.785 + s * 0.3, 0.62), (0.785 + s * 0.62, 0.67)):
            p = [at(q0 + 0.13 * np.sin(u * 2.4) * (1 if b0 % 0.5 < 0.25 else -1), b0 + s * 0.13 * u * np.cos(u * 2.2)) for u in np.linspace(0, 1.4, 20)]
            d.line(p, fill=255, width=round(1.4 * k), joint='curve')
            d.ellipse([p[-1][0] - 2 * k, p[-1][1] - 2 * k, p[-1][0] + 2 * k, p[-1][1] + 2 * k], fill=255)
    m = np.asarray(im.resize((n, n), Image.LANCZOS)).astype(np.float32) / 255
    ring = lambda q, w: np.clip((w - np.abs(r - q)) * n + 0.5, 0, 1)
    petal = 0.17 + 0.075 * np.abs(np.cos(4 * th)) ** 0.7  # the rosette in the middle
    rose = np.clip((0.012 - np.abs(r - petal)) * n + 0.5, 0, 1) + np.clip((0.05 - r) * n, 0, 1) + ring(0.3, 0.012) + ring(0.33, 0.005)
    m = np.clip(m + rose + ring(0.82, 0.013) + ring(0.855, 0.005), 0, 1)
    edge = np.clip((m - 0.02) * 1.2, 0, 1)[..., None]
    a = a * (1 - 0.35 * edge) + np.array([104, 74, 34.0]) * 0.35 * edge
    a = a * (1 - m[..., None]) + gold * m[..., None]
    pic = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')

    def lay(tile, q, b, size, turn):
        f, al = tile
        s = Image.fromarray(np.dstack([f, al * 255]).astype(np.uint8), 'RGBA')
        s = s.resize((round(size * n), round(size * n * s.height / s.width)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True)
        pic.alpha_composite(s, (max(0, round(q * np.cos(b) * n - s.width / 2)), max(0, round(q * np.sin(b) * n - s.height / 2))))

    for s in (-1, 1):
        lay(leaf, 0.67, 0.785 + s * 0.24, 0.17, -45 - s * 60)
        lay(leaf, 0.5, 0.785 + s * 0.2, 0.13, 45 + s * 50)
        lay(flowers[1], 0.62, 0.785 + s * 0.46, 0.13, 40 * s)
    lay(flowers[0], 0.6, 0.785, 0.27, -45)
    return np.asarray(pic.convert('RGB')).astype(np.float32)


def pods_and_antlers(S):
    """Pippin's seed pods and Florimond's antlers"""
    metal = lambda w, h, seed: gilt((w, h), seed, ((124, 80, 30), (206, 156, 76), (255, 230, 158)))
    # porcelain that was broken into plates, and put together again with a great deal of gold; scrolls of it on some of the plates
    n = 330
    rng = np.random.default_rng(204)
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    x, y = x + 5 * cloud((n, n), 14, 61) + 1.2 * cloud((n, n), 3, 62), y + 5 * cloud((n, n), 14, 63) + 1.2 * cloud((n, n), 3, 64)
    P = np.array([(i * 47 + 20 * (j % 2) + rng.uniform(-15, 15), j * 47 + rng.uniform(-15, 15)) for j in range(-1, 9) for i in range(-1, 9)])
    d = np.sqrt((x[..., None] - P[:, 0]) ** 2 + (y[..., None] - P[:, 1]) ** 2)
    who, two = d.argmin(2), np.partition(d, 1, 2)
    gap = two[..., 1] - two[..., 0] - 3.4 - 2.6 * np.clip(cloud((n, n), 20, 65), -0.8, 2)
    tone = rng.uniform(0.86, 1.03, len(P))[who]
    a = marble((n, n), 66, light=(244, 238, 226), dark=(206, 196, 180), veins=9, vein=(150, 138, 122)) * tone[..., None]
    a = a * (1 - 0.5 * np.exp(-np.clip(gap, 0, None) / 2.4))[..., None] + np.array([120, 92, 56.0]) * (0.16 * np.exp(-np.clip(gap, 0, None) / 7))[..., None]
    a = lay(a, np.exp(-(((gap - 9) / 3) ** 2)) * 0.4, np.array([255, 252, 242.0]))
    a = lay(a, np.clip(1 - gap, 0, 1), metal(n, n, 67) * np.clip(0.8 + 0.1 * -gap, 0.75, 1.12)[..., None])
    S.put('shell', a)
    # what is inside: light through honey
    t = np.clip(0.55 + 0.2 * cloud((120, 120), 10, 71) + 0.1 * cloud((120, 120), 2.5, 72), 0, 1)[..., None]
    S.put('honey', np.array([214, 128, 28.0]) * (1 - t) + np.array([255, 226, 128.0]) * t)
    # an antler, cast in gold: smooth, with long furrows
    t = streaks((100, 230), 73, (164, 106, 38), (246, 194, 96), 60, 7)
    S.put('antler', t * np.clip(1 + 0.05 * cloud((230, 100), 8, 74), 0.8, 1.15)[..., None])
    S.put('bisque', np.clip(np.array([240, 233, 220.0]) + 7 * cloud((70, 70), 12, 75)[..., None] + 2 * cloud((70, 70), 1.5, 76)[..., None], 0, 252))
    # a candle, lit from above, and its flame
    w, h = 24, 60
    y = np.linspace(0, 1, h)[:, None, None]
    a = np.repeat(np.array([255, 224, 142.0]) * (1 - y) ** 2 + np.array([230, 204, 150.0]) * (1 - (1 - y) ** 2), w, 1)
    S.put('wax', a + 5 * cloud((h, w), 4, 77)[..., None])
    w, h = 34, 78
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x, v = x / (w - 1) * 2 - 1, 1 - y / (h - 1)
    half = 0.9 * np.clip(np.sin(np.pi * np.clip(v, 0, 1) ** 0.62), 0, 1) ** 1.1 * (1 - 0.35 * v)
    k = np.clip(np.abs(x) / np.maximum(half, 0.02), 0, 1)[..., None]
    a = np.array([255, 252, 214.0]) * (1 - k) + np.array([255, 158, 40.0]) * k
    a = lay(a, np.clip(0.16 - v, 0, 1) * 4, np.array([255, 140, 52.0]))
    S.put('flame', a, np.clip((half - np.abs(x)) * 9, 0, 1))
    # a lantern's pane: a pointed window with the candle behind it
    w, h = 64, 100
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    glow = np.exp(-(((x - 31.5) / 17) ** 2 + ((y - 62) / 27) ** 2))
    a = lay(np.broadcast_to(np.array([158, 30, 12.0]), (h, w, 3)), glow, np.array([255, 140, 40.0]))
    a = lay(a, np.exp(-(((x - 31.5) / 6.5) ** 2 + ((y - 62) / 15) ** 2)), np.array([255, 250, 196.0]))
    arch = np.maximum(np.hypot(x - 10, (y - 38)), np.hypot(x - 53, (y - 38))) - 45  # two arcs that meet in a point
    pane = np.where(y < 38, arch < 0, (x > 8) & (x < 55) & (y < 90))
    pane = np.asarray(Image.fromarray((pane * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))) / 255.0
    bars = lines(w, h, [([(31.5, 0), (31.5, 30)], 2.6), ([(8, 40), (55, 40)], 2.4), ([(31.5, 40), (20, 22)], 2), ([(31.5, 40), (43, 22)], 2)])
    S.put('pane', lay(metal(w, h, 78) * 0.62, pane * (1 - bars), a))
    # a chain, eight links of it
    w, h = 22, 128
    q = []
    for i in range(4):
        q += [([(11 + 6 * np.cos(b), 32 * i + 16 + 11 * np.sin(b)) for b in np.linspace(0, 6.4, 20)], 4.2), ([(11, 32 * i - 7), (11, 32 * i + 7)], 5.5)]
    q += [([(11, h - 7), (11, h)], 5.5)]
    S.put('chain', metal(w, h, 79), lines(w, h, q))
    # moss, and how it hangs over an edge
    t = np.clip(0.45 + 0.2 * cloud((110, 110), 9, 81) + 0.22 * cloud((110, 110), 1.7, 82), 0, 1)[..., None]
    S.put('moss', np.array([44, 58, 22.0]) * (1 - t) + np.array([142, 158, 66.0]) * t)
    w, h = 256, 90
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    rng = np.random.default_rng(83)
    q = []
    for i in range(110):
        x0, n0, k = rng.uniform(-4, w + 4), rng.uniform(0.3, 0.62) + 0.34 * (0.5 + 0.5 * np.sin(i * 1.7)) * (rng.random() < 0.5), rng.uniform(-5, 5)
        q.append(([(x0 + k * u * u + 1.5 * np.sin(u * 7 + i), u * n0 * h) for u in np.linspace(0, 1, 12)], rng.uniform(2.2, 4.4)))
    m = np.maximum(lines(w, h, q), np.clip((30 + 9 * np.sin(x / 13.0) + 6 * np.sin(x / 5.3) - y) / 2, 0, 1))
    t = np.clip(0.55 - 0.3 * y / h + 0.25 * cloud((h, w), 2, 84) + 0.1 * cloud((h, w), 12, 85), 0, 1)[..., None]
    S.put('fringe', np.array([44, 56, 22.0]) * (1 - t) + np.array([146, 160, 70.0]) * t, m)


def orchards():
    S = Sheet('orchards', 'props_02_painted_orchards.jpg', (1024, 1480))
    white = dict(light=(239, 235, 226), dark=(200, 194, 184), vein=(150, 140, 126))
    S.put('marble', marble((220, 220), 12, **white))
    S.put('mended', marble((220, 220), 29, gold=2, **white))
    S.put('gold', gilt((90, 90), 5, ((104, 68, 30), (186, 141, 74), (246, 218, 152))))
    S.put('linen', np.clip(np.array([238, 232, 220.0]) + 4 * cloud((90, 90), 7, 3)[..., None] + 2 * cloud((90, 90), 1, 4)[..., None], 0, 255))
    # pale bark, mended
    b = streaks((130, 230), 7, (140, 132, 122), (232, 226, 214))
    rng = np.random.default_rng(5)
    q = [p for _ in range(4) for p, _ in crack(rng, rng.uniform(20, 110), rng.uniform(0, 120), 1.5, 11, 13, 0.25)]
    o, m = lines(130, 230, [(p, 4.4) for p in q])[..., None], lines(130, 230, [(p, 2.2) for p in q])[..., None]
    b = b * (1 - 0.6 * o) + np.array([96, 70, 38.0]) * 0.6 * o
    S.put('bark', b * (1 - m) + np.array([222, 172, 78.0]) * m)
    v = streaks((60, 230), 17, (72, 64, 54), (146, 130, 108), 26, 1.8)
    g = np.clip(cloud((230, 60), 15, 3) * 0.5 + 0.3, 0, 1)[..., None] * 0.5
    r = np.clip(cloud((230, 60), 12, 8) * 0.5 + 0.1, 0, 1)[..., None] * 0.5
    S.put('briar', (v * (1 - g) + np.array([104, 112, 78.0]) * g) * (1 - r) + np.array([144, 100, 86.0]) * r)
    t = np.linspace(0, 1, 60)[:, None, None]
    S.put('thorn', np.repeat(np.array([214, 164, 144.0]) * (1 - t) + np.array([112, 74, 60.0]) * t, 20, 1))
    y, x = np.mgrid[0:120, 0:30]
    t = (0.5 + 0.5 * np.sin((y * 2 * np.pi / 15) + x * 0.42))[..., None]
    S.put('rope', np.array([84, 56, 26.0]) * (1 - t) + np.array([206, 160, 92.0]) * t)
    t = np.clip(0.4 + 0.3 * cloud((120, 120), 9, 5), 0, 1)[..., None]
    a = np.array([66, 50, 38.0]) * (1 - t) + np.array([98, 108, 56.0]) * t + 9 * cloud((120, 120), 1.4, 6)[..., None]
    S.put('soil', a)

    # flowers, leaves and buds as they were painted
    pink = lambda a: np.maximum(a.max(2) - 40, (a[..., 0] - a[..., 1]) * 3 + (a[..., 0] - 120) * 0.5)
    for key, b in (('flower1', (1419, 133, 1493, 189)), ('flower2', (1476, 156, 1533, 224)), ('flower3', (1546, 300, 1613, 364)), ('flower4', (504, 175, 568, 224)), ('flower5', (606, 244, 672, 308))):
        S.cut(key, S.box(*b, 1.5), (52, 92), pink, 0.6, oval=1.04)
        a, m = S.tiles[key]
        S.put(key, a * np.array([1.0, 0.9, 0.93]), m)
    for key, b in (('sprig1', (500, 96, 604, 224)), ('sprig2', (770, 352, 886, 474)), ('sprig3', (92, 392, 232, 474)), ('sprig4', (1546, 288, 1670, 434))):
        S.cut(key, S.box(*b, 1.15), (70, 104), grow=0.6, oval=1.16)
        a, m = S.tiles[key]
        S.put(key, a * np.array([1.0, 0.93, 0.94]), m)
    a = S.quad([(1106, 595), (1166, 531), (1186, 552), (1126, 616)], (100, 38))
    S.cut('leaf', a, (62, 92), lambda a: a[..., 1] * 1.25 - a[..., 2] * 0.35, 0.6, oval=1.1)
    S.cut('posy', S.box(1621, 750, 1738, 850, 1.3), (66, 96), grow=0.6)
    # a cloud of blossom, laid flower on flower: dark and red behind, pale in front
    F = [S.tiles[f'flower{i}'] for i in (1, 2, 3, 4, 5)]
    rng = np.random.default_rng(12)
    for key, n, seed in (('mass1', 74, 1), ('mass2', 60, 2)):
        N = 230
        px, al = np.zeros((N, N, 3)), np.zeros((N, N))
        for i in range(n):
            u = i / n
            a, r = rng.uniform(0, 6.283), np.sqrt(rng.uniform(0, 1)) * (0.36 if u < 0.6 else 0.31)
            f, m = F[rng.integers(5)]
            k = rng.uniform(0.34, 0.48)
            im = Image.fromarray(np.dstack([f, m * 255]).astype(np.uint8), 'RGBA').rotate(rng.uniform(0, 360), Image.BICUBIC, expand=True)
            im = im.resize((max(8, int(im.width * k)), max(8, int(im.height * k))), Image.LANCZOS)
            q = np.asarray(im).astype(np.float32)
            h, w = q.shape[:2]
            X, Y = int(N * (0.5 + r * np.cos(a)) - w / 2), int(N * (0.5 + r * np.sin(a)) - h / 2)
            X, Y = max(0, min(N - w, X)), max(0, min(N - h, Y))
            tint = np.array([0.9, 0.74, 0.79]) * (1 - u) + np.array([1.03, 1.02, 1.02]) * u
            g = q[..., 3:] / 255
            px[Y : Y + h, X : X + w] = px[Y : Y + h, X : X + w] * (1 - g) + q[..., :3] * tint * g
            al[Y : Y + h, X : X + w] = np.maximum(al[Y : Y + h, X : X + w], g[..., 0])
        S.put(key, np.clip(S.run(px, al > 0.8) * np.array([1.06, 0.98, 1.0]), 0, 255), al)

    # fruit: each seen from the front, a little inside its outline
    for key, b in (('pearGold', (1116, 566, 1245, 735)), ('pearIvory', (1394, 432, 1515, 568)), ('gourd', (1267, 566, 1432, 814)), ('apple', (836, 972, 902, 1031)), ('appleIvory', (864, 916, 928, 966))):
        S.put(key, S.box(*b, 1.0 if key != 'apple' and key != 'appleIvory' else 1.2))
    a = S.tiles['apple'][0]
    l = a.mean(2, keepdims=True) / 255
    # their stalks are modelled: a clean skin instead, dark at the edge and bright where the lamp was
    y, x = np.mgrid[0:80, 0:80].astype(np.float32) / 79 * 2 - 1
    l = np.clip(0.62 - 0.34 * (x**2 + y**2) + 0.5 * np.exp(-((x - 0.28) ** 2 + (y + 0.35) ** 2) / 0.07) - 0.16 * y + 0.05 * cloud((80, 80), 6, 9), 0, 1)[..., None]
    ball = lambda lo, mid, hi: np.where(l < 0.5, np.array(lo) * (1 - l * 2) + np.array(mid) * l * 2, np.array(mid) * (2 - l * 2) + np.array(hi) * (l * 2 - 1.0))
    S.put('apple', ball((96, 60, 24.0), (190, 138, 62.0), (252, 226, 160.0)))
    S.put('appleIvory', ball((150, 116, 76.0), (228, 208, 172.0), (255, 250, 236.0)))
    S.put('appleRed', np.clip(np.array([216, 142, 106.0]) * (0.3 + 1.0 * l), 0, 255))
    # the altar: its long side and its short, the frieze, the carved bowl
    S.put('altarFront', bright(S.quad([(745, 1285), (1196, 1118), (1196, 1232), (745, 1398)], (470, 132))))
    S.put('altarSide', lit(S.quad([(572, 1206), (737, 1286), (737, 1395), (572, 1312)], (200, 132)), 206))
    S.put('frieze', bright(S.quad([(745, 1258), (1204, 1093), (1204, 1108), (745, 1275)], (440, 22))))
    S.put('bowl', bright(S.box(804, 1034, 984, 1080, 1.0)))
    # the table
    S.cut('drop', S.quad([(1568, 1014), (1986, 1176), (1986, 1300), (1568, 1140)], (460, 138)), (66, 96))
    a, m = S.tiles['drop']
    S.put('drop', np.clip(a * np.array([1.17, 1.16, 1.13]) + 6, 0, 246), m)
    S.cut('dropEnd', S.quad([(2208, 1176), (2349, 1116), (2349, 1247), (2208, 1306)], (190, 138)), (66, 96))
    S.put('leg', S.box(2084, 1282, 2146, 1446, 1.15))
    S.put('apron', lit(S.quad([(1992, 1194), (2076, 1226), (2076, 1248), (1992, 1216)], (150, 40)), 204))
    S.put('rosette', lit(S.quad([(2086, 1237), (2110, 1246), (2110, 1273), (2086, 1263)], (46, 46)), 204))
    S.put('dish', S.quad([(1642, 984), (1764, 984), (1764, 1038), (1642, 1038)], (130, 130)))
    S.put('vase', bright(S.box(1652, 842, 1706, 930, 1.3), 226))
    S.put('goblet', bright(S.box(1754, 850, 1797, 922, 1.3), 226))
    S.put('fruitBowl', S.box(1862, 974, 1986, 1030, 1.0))
    S.put('lantern', S.box(1884, 308, 1934, 352, 1.4))
    # the feast: the carving of the altar again, chased in gold; a quarter of the great dish, to be laid four times, mirrored
    for key, to in (('frieze', 'chased'), ('apron', 'scrolls')):
        l = S.tiles[key][0] @ [0.3, 0.59, 0.11]
        l = np.clip((l - np.percentile(l, 4)) / (np.percentile(l, 90) - np.percentile(l, 4)), 0, 1)[..., None]
        a = np.where(l < 0.5, np.array([70, 40, 16.0]) * (1 - l * 2) + np.array([182, 132, 62.0]) * l * 2, np.array([182, 132, 62.0]) * (2 - l * 2) + np.array([252, 222, 150.0]) * (l * 2 - 1))
        S.put(to, a)
    S.put('offering', offering(200, [S.tiles[f'flower{i}'] for i in (1, 3)], S.tiles['leaf']))
    # the mouth in the floor: wet gum, the way down, and teeth yellow at the root with a crack or two
    w, h = 90, 110
    t = np.clip(0.42 + 0.2 * cloud((h, w), 7, 31) + 0.1 * cloud((h, w), 2, 32), 0, 1)[..., None]
    a = np.array([66, 28, 48.0]) * (1 - t) + np.array([172, 88, 112.0]) * t
    S.put('gum', a + 90 * np.clip(cloud((h, w), 3, 33) - 1.5, 0, 1)[..., None])
    S.put('gullet', np.clip(streaks((110, 90), 35, (152, 12, 24), (208, 34, 38), 14, 9) + 8 * cloud((90, 110), 5, 38)[..., None], 0, 255))
    # beaten gold, quieter than the rest, for what is large and smooth
    t = np.clip(0.6 + 0.08 * cloud((100, 100), 12, 39) + 0.05 * cloud((100, 100), 2.5, 40), 0, 1)[..., None]
    S.put('bell', np.array([152, 98, 38.0]) * (1 - t) + np.array([253, 212, 122.0]) * t)
    w, h = 40, 110
    y = np.linspace(0, 1, h)[:, None, None]
    a = streaks((w, h), 36, (206, 188, 150), (252, 244, 220), 20, 1.6)
    k = np.clip((y - 0.62) / 0.38, 0, 1) ** 1.3 * 0.8
    a = a * (1 - k) + np.array([150, 98, 44.0]) * k
    rng = np.random.default_rng(37)
    m = lines(w, h, [(p, 1.2) for i in range(2) for p, _ in crack(rng, 8 + 20 * i, 20 + 25 * i, 1.4, 7, 7, 0.2)])[..., None] * 0.4
    S.put('fang', a * (1 - m) + np.array([96, 62, 34.0]) * m)
    # a petal of the mouth, its root at the bottom: wine there, coral above, pale along its frill, veins fanning out
    w, h = 72, 100
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x, v = x / (w - 1) * 2 - 1, 1 - y / (h - 1)
    t = np.clip(v * 1.15 + 0.08 * cloud((h, w), 6, 51), 0, 1)[..., None]
    a = np.where(t < 0.5, np.array([112, 18, 44.0]) * (1 - t * 2) + np.array([222, 84, 96.0]) * t * 2, np.array([222, 84, 96.0]) * (2 - t * 2) + np.array([250, 158, 146.0]) * (t * 2 - 1))
    vein = np.abs(np.sin((x / (0.35 + 0.65 * v)) * 9 + 0.5 * cloud((h, w), 9, 52))) ** 9 * (1 - 0.6 * v)
    a = a * (1 - 0.32 * vein[..., None])
    edge = np.clip((np.maximum(np.abs(x) ** 3, v ** 5) - 0.72) / 0.28, 0, 1)[..., None] * np.clip(v * 2.5 - 0.6, 0, 1)[..., None]
    S.put('petal', a * (1 - 0.75 * edge) + np.array([255, 222, 204.0]) * 0.75 * edge)
    pods_and_antlers(S)
    S.save()


# ------------------------------------------------ the Thousand Lamps and the Choir Stair
# Little here is cut from a painting (only turnaround(), below): both realms were painted from far off, and at night. Their colours are read off
# concept-art/realms/03_thousand_lamps/option_a_candle_cloister.jpg and 04_choir_stair/option_a_rose_window_nave.jpg.
# js/gfx.js takes a strong yellow for gold and what is nearly black for steel, so stone and wax stay on the grey side of that.
def rgb(*c):
    return np.array(c, float)


def ramp(t, *stops):
    """From one colour to the next, t 0..1"""
    t = np.clip(t, 0, 1) * (len(stops) - 1)
    i = np.minimum(t.astype(int), len(stops) - 2)
    f = (t - i)[..., None]
    q = np.array(stops, float)
    return q[i] * (1 - f) + q[i + 1] * f


def lamplight(h, k=1.0, side=0.35):
    """How a raised pattern catches light from above: h is its height in pixels. About 1 where it lies flat"""
    gy, gx = np.gradient(h)
    return np.clip(1 + k * (gy + side * gx), 0.35, 1.7)


def rock(size, seed, *stops, chips=0.5, cracks=3, grit=0.06, broad=30):
    """Dressed stone gone old: broad cloudy stains, chisel marks, flakes off it with a lit edge, and cracks"""
    w, h = size
    rng = np.random.default_rng(seed)
    t = 0.5 + 0.19 * cloud((h, w), broad, seed) + 0.1 * cloud((h, w), 7, seed + 1) + grit * cloud((h, w), 1.1, seed + 2)
    a = ramp(t, *stops)
    flake = np.clip((cloud((h, w), 9, seed + 3) + 0.35 * cloud((h, w), 3, seed + 4) - 1.25) * 5, 0, 1) * chips
    a = a * (1 - 0.22 * flake[..., None]) * lamplight(-5 * soft(flake, 0.8), 0.32)[..., None]
    n = rng.normal(size=(h, w))
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None]
    tool = np.fft.ifft2(np.fft.fft2(n) * np.exp(-2 * np.pi**2 * (((fx + fy) * 9) ** 2 + ((fx - fy) * 0.9) ** 2))).real
    a = a * (1 + 0.035 * np.clip(tool / tool.std(), -2, 2))[..., None]
    q = []
    for _ in range(cracks):
        q += [(p, 1.3) for p, _ in crack(rng, rng.uniform(0, w), rng.uniform(0, h), rng.uniform(0, 6.3), 11, w / 24)]
    m = lines(w, h, q)
    return a * (1 - 0.62 * m[..., None]) * lamplight(-2.4 * m, 0.16)[..., None]


def tallow(size, seed, *stops, layers=0.0, runs=0.5, specks=0.5):
    """Wax: soft and cloudy, with long runs down it; layers: how plainly it shows that it set a little at a time"""
    w, h = size
    y = np.mgrid[0:h, 0:w][0]
    big = cloud((h, w), 26, seed)
    t = 0.56 + 0.15 * big + 0.05 * cloud((h, w), 5, seed + 1)
    s = streaks((w, h), seed + 2, (0, 0, 0), (1, 1, 1), 34, 3.2)[..., 0] - 0.5
    ring = 0.5 + 0.5 * np.sin((y + 9 * big) / 5.2 + 1.4 * cloud((h, w), 12, seed + 3))
    a = ramp(t + runs * 0.5 * s - layers * 0.3 * ring**4, *stops)
    a = a * lamplight(1.6 * soft(s, 1.2) * runs + layers * 1.1 * ring, 0.13)[..., None]
    bead = np.clip(cloud((h, w), 2.0, seed + 5) - 2.7, 0, 1)[..., None]
    return a * (1 - specks * bead)


def worked(h, w, seed, low, mid, high, relief_, k=0.3):
    """Beaten metal with something raised on it"""
    a = gilt((w, h), seed, (low, mid, high))
    return a * lamplight(relief_, k)[..., None] * (0.62 + 0.38 * np.clip(relief_ / max(relief_.max(), 1e-6), 0, 1))[..., None]


UMBER = (58, 49, 43), (98, 85, 74), (138, 122, 107), (170, 154, 136)
# tarnished: only a flame is allowed to be gold here
BRONZE = (36, 30, 26), (86, 68, 50), (144, 116, 84)
NIGHT = (44, 46, 57), (72, 75, 89), (102, 105, 120), (138, 140, 152)
BRASS = (84, 56, 26), (178, 130, 62), (246, 208, 132)


def turnaround(S):
    """Blocks, a roof stone, a capital and the saint herself, from the turnarounds of the niche and of the cloister"""
    niche, cloister = (Image.open(f'{ROOT}/concept-art/props/turnaround_{n}.jpg').convert('RGB') for n in ('saint_niche', 'cloister_arcade'))
    box = lambda art, l, t, r, b, size: S.quad([(l, t), (r, t), (r, b), (l, b)], size, art)

    def even(a, mean=(141, 131, 118), keep=0.35):
        """Painted light and shade taken off a stone, so that the game may light it"""
        h, w = a.shape[:2]
        im = np.pad(a, ((h, h), (w, w), (0, 0)), 'reflect')
        broad = np.dstack([soft(im[..., c], h * 0.3) for c in range(3)])[h : 2 * h, w : 2 * w]
        m = a.reshape(-1, 3).mean(0)
        own = np.clip((m / m.mean()) / (np.array(mean) / np.mean(mean)), 0.97, 1.03)
        return a / np.maximum(broad, 1) * (broad.mean(2) / m.mean() * keep + 1 - keep)[..., None] * np.array(mean, float) * own

    k = 1.739  # where they lie on a picture of the back wall
    for i, (l, t, r, b) in enumerate([(82, 6, 385, 90), (230, 106, 496, 222), (64, 242, 343, 382), (370, 240, 616, 380), (250, 400, 538, 524),
                                      (102, 544, 336, 672), (354, 544, 638, 672), (238, 692, 558, 844), (572, 692, 788, 844), (517, 104, 788, 220)]):
        S.put(f'block{i}', even(box(niche, 1980 + l / k, 560 + t / k, 1980 + r / k, 560 + b / k, (156, 78))))
    q = 2720 / 2576
    S.put('dressed', even(S.quad([(1130 * q, 120 * q), (1292 * q, 120 * q), (1228 * q, 306 * q), (1072 * q, 306 * q)], (200, 200), niche), keep=0.2))
    S.put('capital', box(cloister, 449 * q, 731 * q, 520 * q, 769 * q, (150, 78)) * 1.8)
    S.put('saint', box(niche, 390 * q, 360 * q, 574 * q, 868 * q, (108, 298)) * 1.3)


def lamps():
    S = Sheet('lamps', '../realms/03_thousand_lamps/option_a_candle_cloister.jpg', (1024, 1088))
    S.put('stone', rock((250, 250), 101, *UMBER))
    S.put('worn', rock((200, 200), 117, (92, 80, 69), (134, 119, 104), (172, 156, 138), (196, 181, 162), chips=0.8, cracks=4))
    S.put('soot', rock((150, 150), 131, (27, 24, 23), (48, 41, 37), (74, 64, 56), chips=0.25, cracks=2))
    S.put('wax', tallow((250, 250), 141, (206, 184, 146), (230, 214, 182), (243, 232, 208), (250, 243, 226)))
    S.put('oldwax', tallow((200, 200), 153, (142, 122, 98), (186, 165, 134), (214, 196, 164), (229, 215, 188), layers=1.0, runs=0.3))
    S.put('bronze', gilt((130, 130), 161, BRONZE))
    S.put('handled', gilt((90, 90), 163, ((76, 59, 41), (130, 104, 74), (186, 156, 114))))
    S.put('green', ramp(0.5 + 0.2 * cloud((130, 130), 11, 165) + 0.1 * cloud((130, 130), 3, 166), (30, 48, 44), (58, 88, 78), (96, 122, 100), (150, 120, 76)))
    S.put('iron', gilt((110, 110), 167, ((38, 35, 34), (72, 67, 64), (124, 115, 108))))
    S.put('char', gilt((60, 60), 169, ((15, 13, 13), (30, 26, 25), (56, 48, 44))))
    S.put('ash', ramp(0.5 + 0.2 * cloud((90, 90), 6, 171) + 0.12 * cloud((90, 90), 1.2, 172), (62, 57, 54), (118, 110, 104), (176, 168, 160)))
    S.put('wood', streaks((120, 200), 173, (48, 36, 28), (124, 98, 76), 30, 1.7))
    S.put('oil', ramp(0.45 + 0.16 * cloud((90, 90), 14, 175), (16, 13, 14), (42, 32, 30), (92, 74, 62)))
    S.put('paper', streaks((90, 90), 177, (170, 148, 116), (222, 204, 170), 5, 5) * (1 - 0.18 * (np.mgrid[0:90, 0:90][1] % 15 < 1.5))[..., None])
    # a thousand scales of beaten bronze, overlapping: the band that runs round everything old here
    w, h = 256, 64
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    up = np.zeros((h, w))
    for row in range(3, -1, -1):
        d = np.hypot((x + (row % 2) * 16) % 32 - 16, (y - row * 16 + 8) * 1.05)
        on = (d < 17) & (y > row * 16 - 8)
        up = np.where(on, 1.5 + 5.5 * np.sqrt(np.clip(1 - (d / 17.5) ** 2, 0, 1)) + row * 0.4, up)
    S.put('scales', worked(h, w, 179, *BRONZE, soft(up, 0.7), 0.26))
    S.put('copper', gilt((130, 130), 191, ((46, 32, 26), (102, 70, 51), (166, 122, 92))))
    # pointed arches cut in stone, their ribs picked out in dull bronze
    w, h = 240, 96
    paths, ribs = [], []
    for i in range(-1, 5):
        x0, m = i * 60 + 2, i * 60 + 32
        for s in (-1, 1):
            edge = m + s * 26
            side = [(edge, 92), (edge, 48)] + [(m - s * 26 + s * 52 * np.cos(a), 48 - 52 * np.sin(a) * 0.76) for a in np.linspace(0, np.pi / 3, 9)]
            paths.append((side, 5.5))
            foil = [(m + s * (9 + 11 * np.sin(a)), 46 - 13 * np.cos(a) + 13) for a in np.linspace(0.2, np.pi, 9)]
            ribs.append((foil, 3))
            ribs.append(([(m + s * 9, 59), (m + s * 9, 92)], 3))
    big, fine = lines(w, h, paths), lines(w, h, ribs)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    rail = np.clip(np.minimum(y, 7 - y), 0, 2) / 2 + np.clip(np.minimum(y - 89, 96 - y), 0, 2) / 2
    up = np.clip(big + 0.7 * fine + rail, 0, 1.2)
    stone = rock((w, h), 193, *UMBER, chips=0.2, cracks=0) * 0.62
    metal = gilt((w, h), 194, BRONZE) * 1.12
    k = np.clip(big * 0.75 + rail, 0, 1)[..., None]
    S.put('tracery', (stone * (0.66 + 0.5 * np.clip(up, 0, 1))[..., None] * (1 - k) + metal * k) * lamplight(5 * soft(up, 0.8), 0.32)[..., None])
    # a band of scrolls
    w, h = 240, 48
    paths = [([(0, 5), (w, 5)], 3), ([(0, 43), (w, 43)], 3)]
    for i in range(-1, 5):
        for s, o in ((1, 0), (-1, 30)):
            c = i * 60 + 15 + o
            paths.append(([(c + (13 - 1.55 * a) * np.cos(a * s + (0 if s > 0 else np.pi)), 24 + s * (13 - 1.55 * a) * np.sin(a * s + (0 if s > 0 else np.pi))) for a in np.linspace(0, 7, 22)], 3.2))
    up = lines(w, h, paths)
    S.put('frieze', worked(h, w, 195, (44, 37, 31), (104, 84, 62), (158, 130, 96), soft(4 + 6 * up, 0.7), 0.3))
    # new rope, not yet dipped
    w, h = 64, 160
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    lay = np.abs(((y + x * 0.62) / 16) % 1 - 0.5) * 2
    S.put('rope', ramp(0.62 + 0.09 * cloud((h, w), 3, 197) - 0.3 * lay**3, (92, 76, 56), (170, 148, 112), (214, 196, 158)) * lamplight(5 * (1 - lay**2), 0.13)[..., None])
    # a frosted pane in a pointed frame, a flame somewhere behind it
    w, h = 80, 150
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u = np.abs(x - 39.5)
    leaf = [(40 + 31 * np.sin(a) * (1 + 0.13 * np.cos(6 * a)), 78 - 62 * np.cos(a) * (1 + 0.07 * np.cos(6 * a))) for a in np.linspace(0, 2 * np.pi, 60)]
    m = np.clip(lines(w, h, [(leaf, 4), ([(2, 0), (2, h)], 5), ([(w - 2, 0), (w - 2, h)], 5), ([(0, 2), (w, 2)], 6), ([(0, h - 3), (w, h - 3)], 6)]), 0, 1)
    out = np.clip((np.hypot(u / 31, (y - 78) / 62) - 0.98) * 12, 0, 1)
    glow = np.exp(-(((x - 40) / 26) ** 2 + ((y - 98) / 38) ** 2))
    a = ramp(0.3 + 0.62 * glow + 0.05 * cloud((h, w), 8, 199), (118, 106, 92), (206, 180, 138), (255, 232, 184))
    a = a * (1 - 0.6 * out[..., None])
    S.put('pane', a * (1 - m[..., None]) + gilt((w, h), 200, BRONZE) * lamplight(4 * soft(m, 0.8), 0.3)[..., None] * m[..., None])
    # a row of little flames in round niches
    w, h = 240, 60
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u = x % 30 - 14.5
    hole = np.clip((np.minimum(np.where(y > 26, 10.5 - np.abs(u), 10.5 - np.hypot(u, y - 26)), 51 - y)) / 2, 0, 1)
    fl = np.clip((6.2 * np.clip((y - 18) / 24, 0, 1) ** 0.8 * np.where(y > 42, np.sqrt(np.clip(1 - ((y - 42) / 7) ** 2, 0, 1)), 1) - np.abs(u)) / 1.5, 0, 1)
    rail = np.clip(np.minimum(y - 1, 7 - y), 0, 2) + np.clip(np.minimum(y - 53, 59 - y), 0, 2)
    S.put('niches', worked(h, w, 181, *BRONZE, soft(4 - 4 * hole + 4.5 * fl + 1.4 * rail, 0.8), 0.24))
    # the seal of the house pressed into wax: a lamp with rays round it
    n = 150
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
    r, th = np.hypot(x, y), np.arctan2(x, -y)
    ray = np.clip((0.5 + 0.5 * np.cos(th * 12)) * 3 - 1.4, 0, 1) * (r > 0.42) * (r < 0.76)
    lampy = np.clip((0.2 * np.clip((y + 0.34) / 0.4, 0, 1) - np.abs(x)) * 18, 0, 1) * (y < 0.2) + np.clip((0.3 - np.hypot(x, (y - 0.12) * 1.6)) * 14, 0, 1) * (y > 0.1)
    up = np.exp(-(((r - 0.88) / 0.05) ** 2)) + ray * 0.7 + np.clip(lampy, 0, 1)
    S.put('seal', tallow((n, n), 183, (176, 152, 116), (212, 192, 158), (236, 222, 194), runs=0.2) * lamplight(5 * soft(up, 1.3), 0.2)[..., None])
    # a skin of wax drawn thin: nothing on it, so that a shadow may be
    a = tallow((200, 160), 187, (222, 204, 170), (236, 222, 194), (244, 234, 212), runs=0.35, specks=0)
    y, x = np.mgrid[0:160, 0:200]
    e = np.clip(1 - np.minimum(np.minimum(x, 199 - x), np.minimum(y, 159 - y)) / 30.0, 0, 1)[..., None]
    S.put('skin', a * (1 - 0.3 * e**1.6 * rgb(0.6, 0.9, 1.3)))
    # black wick, plaited
    w, h = 64, 160
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    up = np.zeros((h, w))
    for s in (-1, 0, 1):
        ph = y / 40 * 2 * np.pi + s * 2 * np.pi / 3
        cx, z = 31.5 + 17 * np.sin(ph), np.cos(ph * 2)
        up = np.maximum(up, np.sqrt(np.clip(1 - ((x - cx) / 13) ** 2, 0, 1)) * 9 + 3 * z)
    strand = 0.86 + 0.14 * np.sin((x * 1.1 + y * 0.8) * 1.3)
    S.put('braid', np.clip(ramp(0.42 + 0.09 * cloud((h, w), 4, 189), (24, 21, 22), (62, 54, 51), (112, 98, 90)) * (lamplight(soft(up, 0.7), 0.17) * strand)[..., None], 0, 255))
    # smoked glass, rings ground into it
    n = 140
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
    r = np.hypot(x, y)
    a = ramp(0.62 - 0.42 * r + 0.12 * (x * -0.7 - y), (58, 54, 56), (118, 110, 104), (178, 168, 152), (232, 224, 204))
    S.put('lens', a * lamplight(3.2 * np.abs((r * 5.5) % 1 - 0.5), 0.16)[..., None])
    turnaround(S)
    S.save()


def pane(size, seed, deep, mid, high, lead=None):
    """Old glass: seeds and reams in it, darker where it meets the lead, a slant of light across"""
    w, h = size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    t = 0.45 + 0.14 * cloud((h, w), w / 7, seed) + 0.05 * cloud((h, w), 2.5, seed + 1) + 0.09 * np.sin((x * 0.7 + y) / 11.0 + 1.6 * cloud((h, w), 16, seed + 2))
    a = ramp(t, deep, mid, high)
    seeds = np.clip(cloud((h, w), 1.5, seed + 3) - 2.4, 0, 1)[..., None]
    a = a * (1 - seeds) + np.array(high, float) * 1.05 * seeds
    e = np.clip(1 - np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / (w * 0.11), 0, 1)[..., None]
    a = a * (1 - 0.5 * e)
    if lead:
        m = lines(w, h, [(p, 5) for p in lead])
        up = soft(m, 1.0)
        a = a * (1 - m[..., None]) * (1 - 0.35 * np.clip(soft(m, 4) * 2, 0, 1))[..., None] + rgb(66, 67, 78) * (lamplight(3 * up, 0.5) * m)[..., None]
    return a


RUBY = (78, 8, 20), (168, 22, 40), (232, 70, 66)
ROSE = (112, 18, 42), (206, 58, 82), (246, 142, 138)
AMBER = (138, 62, 24), (220, 138, 58), (250, 214, 136)
VIOLET = (46, 28, 88), (98, 66, 152), (168, 134, 206)
BLUE = (20, 38, 92), (50, 86, 156), (128, 164, 214)
PEARL = (128, 130, 148), (186, 186, 200), (232, 230, 234)


def stair():
    S = Sheet('stair', '../realms/04_choir_stair/option_a_rose_window_nave.jpg', (1024, 832))
    S.put('stone', rock((250, 250), 201, *NIGHT, chips=0.35, cracks=2, broad=36))
    # the same with gold run into its cracks
    a = rock((200, 200), 211, *NIGHT, chips=0.2, cracks=0, broad=36)
    rng = np.random.default_rng(213)
    q = [p for _ in range(4) for p, _ in crack(rng, rng.uniform(20, 180), rng.uniform(0, 60), rng.uniform(0.9, 2.2), 13, 13, 0.3)]
    m = lines(200, 200, [(p, 2.0) for p in q])[..., None]
    a = a * (1 - 0.5 * lines(200, 200, [(p, 4.2) for p in q])[..., None])
    S.put('veined', a * (1 - m) + gilt((200, 200), 215, BRASS) * m)
    S.put('core', rock((180, 180), 221, (98, 95, 100), (136, 132, 134), (168, 164, 162), (192, 188, 184), chips=0.9, cracks=3))
    S.put('brass', gilt((130, 130), 231, BRASS))
    S.put('oldbrass', gilt((120, 120), 233, ((58, 40, 24), (126, 92, 50), (196, 154, 92))))
    # the metal of the pipes: grey tin, drawn upwards, with a bloom on it
    a = streaks((130, 220), 235, (96, 98, 112), (188, 188, 196), 60, 2.6)
    S.put('tin', a * (0.92 + 0.07 * cloud((220, 130), 18, 236))[..., None])
    a = streaks((110, 200), 234, (112, 84, 56), (222, 182, 120), 60, 2.6)
    S.put('gilttin', a * (0.92 + 0.07 * cloud((200, 110), 18, 238))[..., None])
    S.put('lead', gilt((90, 90), 237, ((44, 45, 54), (82, 84, 96), (138, 140, 152))))
    S.put('hollow', gilt((60, 60), 239, ((12, 12, 18), (22, 22, 30), (36, 35, 46))))
    S.put('ruby', pane((120, 120), 241, *RUBY))
    S.put('rose', pane((110, 110), 243, *ROSE))
    S.put('amber', pane((90, 90), 245, *AMBER))
    S.put('violet', pane((90, 90), 247, *VIOLET))
    S.put('blue', pane((90, 90), 249, *BLUE))
    S.put('pearl', pane((100, 100), 251, *PEARL))
    # leaded lozenges, dark enough to lie underfoot
    w, h = 200, 120
    q = [[(x, 0), (x + d * 60, h)] for d in (-1, 1) for x in range(-60, 261, 40)]
    y, x = np.mgrid[0:h, 0:w]
    k = np.floor((x + y / 2) / 40) * 3 + np.floor((x - y / 2) / 40) * 5
    pick = np.stack([np.array(c, float) for c in ((44, 34, 74), (30, 46, 88), (72, 26, 52), (52, 52, 84), (36, 34, 58))])[(k.astype(int) % 5)]
    a = pick * (1 + 0.2 * cloud((h, w), 9, 253) + 0.1 * cloud((h, w), 2, 254))[..., None]
    m = lines(w, h, [(p, 4.5) for p in q])
    S.put('lozenge', a * (1 - m[..., None]) * (1 - 0.4 * np.clip(soft(m, 3) * 2, 0, 1))[..., None] + rgb(104, 98, 96) * (lamplight(3 * soft(m, 0.9), 0.5) * m)[..., None])
    # parchment, ruled; what is written on it says nothing
    w, h = 180, 130
    a = streaks((w, h), 255, (196, 178, 146), (232, 220, 194), 9, 9)
    rng = np.random.default_rng(257)
    q, blots = [], np.zeros((h, w))
    yy, xx = np.mgrid[0:h, 0:w]
    for s in range(4):
        top = 14 + s * 29
        q += [([(12, top + i * 4.4), (w - 12, top + i * 4.4)], 0.8) for i in range(4)]
        for _ in range(11):
            cx, cy = rng.uniform(16, w - 16), top + rng.integers(0, 7) * 2.2
            blots = np.maximum(blots, np.clip(3.0 - np.maximum(np.abs(xx - cx), np.abs(yy - cy) * 1.1), 0, 1) * rng.uniform(0.7, 1))
    m = lines(w, h, q)
    a = a * (1 - 0.5 * m[..., None]) + rgb(120, 52, 48) * 0.5 * m[..., None]
    a = a * (1 - 0.8 * blots[..., None]) + rgb(44, 34, 36) * 0.8 * blots[..., None]
    S.put('score', a)
    S.put('leaves', streaks((60, 90), 259, (168, 148, 116), (232, 218, 188), 1.0, 26))
    S.put('leather', ramp(0.5 + 0.17 * cloud((130, 130), 14, 261) + 0.13 * cloud((130, 130), 2, 262), (44, 26, 32), (86, 52, 56), (128, 84, 80)))
    S.put('oak', streaks((130, 200), 263, (38, 30, 34), (104, 82, 76), 34, 1.8))
    S.put('ivory', streaks((90, 130), 265, (196, 184, 164), (238, 230, 214), 40, 2.4))
    S.put('ribbon', streaks((40, 90), 267, (92, 16, 34), (168, 44, 58), 3, 12))
    # bell metal gone green, a line of raised leaves round it
    w, h = 220, 200
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    k = np.clip(0.5 + 0.3 * cloud((h, w), 15, 271) + 0.12 * cloud((h, w), 3, 272), 0, 1)
    a = ramp(k, (62, 82, 76), (98, 104, 80), (150, 116, 66), (206, 166, 100))
    up = sum(2.2 * np.exp(-(((y - c) / 1.8) ** 2)) for c in (6, 11, 52, 58, 142, 148, 189, 194))
    u = x % 27.5 - 13.75
    for c, s in ((31, 1), (168, 1)):
        up = up + 3.4 * np.sqrt(np.clip(1 - (u / (8.5 * np.clip((y - c + 16) / 24, 0.05, 1))) ** 2, 0, 1)) * (np.abs(y - c) < 15) * (1 - 0.6 * np.exp(-((u / 1.2) ** 2)))
    S.put('bell', a * lamplight(soft(up, 0.8), 0.34)[..., None])
    # brass tracery on black, pointed: the band of this house, as the scales are of the other
    w, h = 240, 60
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    q = []
    for i in range(-1, 9):
        c = 30 * i
        for d in (-1, 1):
            q.append(([(c + 15 + d * (15 - 15 * np.sin(t)), 54 - 44 * (1 - np.cos(t)) ** 0.75) for t in np.linspace(0, np.pi / 2, 12)], 3.4))
            q.append(([(c + d * (15 - 15 * np.sin(t)), 54 - 25 * (1 - np.cos(t)) ** 0.75) for t in np.linspace(0, np.pi / 2, 10)], 2.4))
    q += [([(0, 3), (w, 3)], 4), ([(0, 57), (w, 57)], 4)]
    m = lines(w, h, q)
    a = rock((w, h), 273, (22, 23, 32), (38, 40, 54), (54, 57, 72), cracks=0, chips=0)
    S.put('tracery', a * (1 - m[..., None]) + gilt((w, h), 275, BRASS) * (lamplight(3 * soft(m, 0.9), 0.35) * m)[..., None])
    # a mirror that has seen too much
    w, h = 130, 200
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    t = 0.5 + 0.1 * cloud((h, w), 24, 277) + 0.2 * np.sin((x * 0.8 + y * 0.6) / 34.0) + 0.05 * cloud((h, w), 3, 278)
    S.put('mirror', ramp(t, (62, 66, 90), (128, 134, 158), (196, 200, 214), (236, 236, 240)))
    # wallflowers: heads of four petals, and leaves behind them
    rng = np.random.default_rng(281)
    n, k = 150, 3
    for key, count, spread, green in (('bloom', 46, 0.8, 26), ('bloom2', 30, 0.7, 34), ('leafage', 0, 0.8, 90)):
        im = Image.new('RGBA', (n * k, n * k), (96, 74, 128, 0))
        d = ImageDraw.Draw(im)
        for _ in range(green):
            a, r = rng.uniform(0, 6.283), np.sqrt(rng.uniform(0, 1)) * spread * 0.98
            cx, cy, l, b = (1 + r * np.cos(a)) * n * k / 2, (1 + r * np.sin(a)) * n * k / 2, rng.uniform(9, 15) * k, rng.uniform(0, 6.283)
            c, s = np.cos(b), np.sin(b)
            g = rng.uniform(0.7, 1.25)
            d.polygon([(cx - c * l / 2, cy - s * l / 2), (cx - s * l * 0.2, cy + c * l * 0.2), (cx + c * l / 2, cy + s * l / 2), (cx + s * l * 0.2, cy - c * l * 0.2)], fill=(int(70 * g), int(86 * g), int(70 * g), 255))
        for i in range(count):
            a, r = rng.uniform(0, 6.283), np.sqrt(rng.uniform(0, 1)) * spread * 0.92
            cx, cy, R, g = (1 + r * np.cos(a)) * n * k / 2, (1 + r * np.sin(a)) * n * k / 2, rng.uniform(4.2, 6.4) * k, 0.72 + 0.42 * i / count
            b = rng.uniform(0, 6.283)
            for j in range(4):
                px, py = cx + np.cos(b + j * np.pi / 2) * R * 0.78, cy + np.sin(b + j * np.pi / 2) * R * 0.78
                d.ellipse([px - R * 0.72, py - R * 0.72, px + R * 0.72, py + R * 0.72], fill=tuple(int(min(255, v * g * rng.uniform(0.94, 1.06))) for v in (182, 150, 220)) + (255,))
            d.ellipse([cx - R * 0.3, cy - R * 0.3, cx + R * 0.3, cy + R * 0.3], fill=(240, 214, 160, 255))
        q = np.asarray(im.resize((n, n), Image.LANCZOS)).astype(np.float32)
        S.put(key, S.run(q[..., :3], q[..., 3] > 200), q[..., 3] / 255)
    S.save()


if __name__ == '__main__':
    for n in sys.argv[1:] or ['shelf', 'orchards', 'lamps', 'stair']:
        globals()[n]()
