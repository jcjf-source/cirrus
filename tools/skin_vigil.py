"""The skin of the Vigil of the Long Night. There is no turnaround of it: tools/vigil.mjs bake leaves pictures of the sculpture from each side (what a
place is made of, which way it faces, how far it lies inside its edge and how open, and where it is on its pattern), and this paints them. The grain of
the steel, the mail and the cloth are cut from the gladiator's own turnaround; the silver, the pearl and the weave are drawn here.
python tools/skin_vigil.py (Pillow, numpy). Writes art/gear/vigil.webp and its places in tools/gearmaps.json."""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from gear import ROOT, remember
from shelf import grown, spread

PARTS = ROOT + '/tools/.parts/'
STEEL, TRIM, PEARL, CLOTH, MAIL, DARK, SASH = range(7)
MID, UP = 200, 3  # patterns are drawn with 0, 0 in the middle, three times as large as they are seen


def soft(a, r):
    if r <= 0:
        return a
    n = int(np.ceil(r * 2.5))
    g = np.exp(-0.5 * (np.arange(-n, n + 1) / r) ** 2)
    g /= g.sum()
    for ax in (0, 1):
        p = [(n, n) if i == ax else (0, 0) for i in range(a.ndim)]
        b = np.pad(a, p, mode='edge')
        a = sum(w * np.take(b, np.arange(a.shape[ax]) + i, axis=ax) for i, w in enumerate(g))
    return a.astype(np.float32)


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(stops, v):
    v = np.clip(v, 0, 1)
    x = [s[0] for s in stops]
    return np.stack([np.interp(v, x, [s[1][c] for s in stops]) for c in range(3)], -1)


def tiled(a, x, y):
    """A cut of the painting repeated, every other time turned over so that no seam shows."""
    h, w = a.shape[:2]
    x, y = np.abs((x + w) % (2 * w) - w), np.abs((y + h) % (2 * h) - h)
    return a[np.clip(y, 0, h - 1).astype(int), np.clip(x, 0, w - 1).astype(int)]


ART = np.asarray(Image.open(ROOT + '/concept-art/hero/gladiator_01_turnaround_orthographic.png').convert('RGB')).astype(np.float32)


def cut(l, t, r, b, k=1.0):
    im = Image.fromarray(ART[t:b, l:r].astype(np.uint8))
    a = np.asarray(im.resize((round((r - l) * k), round((b - t) * k)), Image.LANCZOS)).astype(np.float32)
    return a @ np.array([0.3, 0.59, 0.11], np.float32)


def grain(a, r):
    g = a / np.maximum(soft(a, r), 4)
    return np.clip((g - 1) / max(g.std(), 1e-3), -3, 3)


IRON, RINGS, WOOL = grain(cut(2312, 422, 2418, 517), 7), grain(cut(2300, 775, 2420, 900), 14), grain(cut(1560, 700, 1760, 1000), 9)




def clouds(seed, r, n=256):
    """Soft unevenness that repeats without a seam."""
    k = np.random.default_rng(seed).normal(size=(n, n))
    f = np.fft.fft2(k) * np.exp(-2 * (np.pi * r) ** 2 * (np.fft.fftfreq(n)[:, None] ** 2 + np.fft.fftfreq(n)[None] ** 2))
    a = np.fft.ifft2(f).real
    return np.tile((a / a.std()).astype(np.float32), (1, 1))


BLUR, SPOT = clouds(3, 14), clouds(8, 4)
# hair scratches, mostly along one way
_s = Image.new('L', (512, 512), 0)
_r = np.random.default_rng(5)
for _ in range(70):
    _x, _y, _a, _l = _r.uniform(0, 512), _r.uniform(0, 512), _r.normal(0.9, 0.5), _r.uniform(8, 46)
    ImageDraw.Draw(_s).line((_x, _y, _x + np.cos(_a) * _l, _y + np.sin(_a) * _l), fill=int(_r.uniform(70, 230)), width=1)
HAIR = np.asarray(_s).astype(np.float32) / 255


# ---------------------------------------------------------------- patterns
class Plane:
    """What is drawn on an unrolled surface: how much silver lies there and how high, how much of it is scratched out dark, and pearl."""

    def __init__(self, x0, y0, x1, y1):
        self.at, self.size = (x0, y0), (round((x1 - x0) * UP), round((y1 - y0) * UP))
        self.layers = {}

    def draw(self, name):
        if name not in self.layers:
            self.layers[name] = Image.new('L', self.size, 0)
        return ImageDraw.Draw(self.layers[name])

    def xy(self, p):
        return [((x - self.at[0]) * UP, (y - self.at[1]) * UP) for x, y in p]

    def line(self, p, w0, w1=None, name='silver', both=True, tone=255):
        """A stroke that goes from w0 to w1 wide."""
        d, w1 = self.draw(name), w0 if w1 is None else w1
        for s in (1, -1) if both else (1,):
            q = self.xy([(x * s, y) for x, y in p])
            for i, (x, y) in enumerate(q):
                r = (w0 + (w1 - w0) * i / max(1, len(q) - 1)) * UP / 2
                d.ellipse((x - r, y - r, x + r, y + r), fill=tone)
                if i:
                    d.line([q[i - 1], (x, y)], fill=tone, width=max(1, round(2 * r)))

    def shape(self, p, name='silver', both=True, tone=255):
        for s in (1, -1) if both else (1,):
            self.draw(name).polygon(self.xy([(x * s, y) for x, y in p]), fill=tone)

    def dot(self, x, y, r, name='silver', both=True, tone=255):
        for s in (1, -1) if both else (1,):
            (a, b), k = self.xy([(x * s, y)])[0], r * UP
            self.draw(name).ellipse((a - k, b - k, a + k, b + k), fill=tone)

    def scroll(self, x, y, way, long, turn, w=3.0, leaves=2, both=True, name='silver'):
        """A tendril: it sets off at way (degrees, 0 to the right, 90 up), and curls ever tighter by turn degrees in all."""
        n, a, P = 44, np.radians(way), [(x, y)]
        for i in range(n):
            t = i / n
            a += np.radians(turn) * (0.25 + 2.25 * t**2) / n
            s = long / n * (1.25 - 0.6 * t)
            x, y = x + np.cos(a) * s, y - np.sin(a) * s
            P.append((x, y))
        self.line(P, w, w * 0.42, name, both)
        self.dot(*P[-1], w * 0.62, name, both)
        for i in range(leaves):
            j = int(n * (0.22 + 0.36 * i / max(1, leaves)))
            (px, py), (qx, qy) = P[j], P[j + 2]
            b = np.arctan2(-(qy - py), qx - px) - np.sign(turn) * 0.62
            self.leaf(px, py, np.degrees(b), long * 0.24, w * 1.7, -np.sign(turn) * 30, both, name)
        return P

    def leaf(self, x, y, way, long, wide, bend=0, both=True, name='silver'):
        a, L, R = np.radians(way), [], []
        for i in range(13):
            t = i / 12
            b = a + np.radians(bend) * t
            w = wide / 2 * np.sin(np.pi * min(1, t * 0.92 + 0.08)) ** 0.8 * (1 - t * 0.35)
            nx, ny = -np.sin(b), -np.cos(b)
            L.append((x + nx * w, y + ny * w))
            R.append((x - nx * w, y - ny * w))
            x, y = x + np.cos(b) * long / 12, y - np.sin(b) * long / 12
        self.shape(L + R[::-1], name, both)

    def star(self, x, y, r, name='silver', both=False, points=8, thin=0.17, turn=0):
        P = []
        for i in range(points * 2):
            a = np.pi * i / points + turn
            q = (r if i % 4 == 0 or points < 6 else r * 0.58) if i % 2 == 0 else r * thin
            P.append((x + q * np.sin(a), y - q * np.cos(a)))
        self.shape(P, name, both)

    def moon(self, x, y, r, phase, name='silver', both=False, rim=True):
        """phase: -1 a thin moon with its back to the left, 0 full, 1 a thin one with its back to the right."""
        d, big = self.draw(name), 4
        n = round(2 * r * UP)
        yy, xx = np.mgrid[: n * big, : n * big] / (n * big) * 2 - 1
        half = np.sqrt(np.maximum(0, 1 - yy**2))
        m = np.abs(xx) <= half
        if phase:
            s = np.sign(phase)
            m &= s * xx >= half * (2 * abs(phase) - 1)
        im = Image.fromarray((m * 255).astype(np.uint8)).resize((n, n), Image.LANCZOS)
        for s in (1, -1) if both else (1,):
            (a, b) = self.xy([(x * s, y)])[0]
            k = im if s > 0 else im.transpose(Image.FLIP_LEFT_RIGHT)
            self.layers[name].paste(255, (round(a - n / 2), round(b - n / 2)), k)
            if rim:
                d.ellipse((a - n / 2, b - n / 2, a + n / 2, b + n / 2), outline=150, width=2)

    def done(self):
        self.a = {k: soft(np.asarray(v).astype(np.float32) / 255, 1.0) for k, v in self.layers.items()}
        # lit from above and a little from his right, as if it were raised; and the shadow it throws
        if 'silver' in self.a:
            h = soft(self.a['silver'], 1.7)
            gy, gx = np.gradient(h)
            self.a['lit'] = np.clip(0.5 + 3.4 * (0.85 * gy + 0.25 * gx), 0, 1)
            s = soft(self.a['silver'], 3.2)
            self.a['shade'] = np.roll(np.roll(s, 5, 0), 0, 1)
        return self

    def get(self, name, u, v):
        a = self.a.get(name)
        if a is None:
            return np.zeros_like(u)
        x, y = (u - self.at[0]) * UP, (v - self.at[1]) * UP
        h, w = a.shape
        inside = (x > 0) & (y > 0) & (x < w - 1.01) & (y < h - 1.01)
        x, y = np.clip(x, 0, w - 1.01), np.clip(y, 0, h - 1.01)
        i, j = x.astype(int), y.astype(int)
        f, g = x - i, y - j
        return inside * ((a[j, i] * (1 - f) + a[j, i + 1] * f) * (1 - g) + (a[j + 1, i] * (1 - f) + a[j + 1, i + 1] * f) * g)


def patterns():
    P = {}

    def acanthus(p, x, y, way, long, turn, w=4.2, n=5, both=True):
        """A heavy tendril with a leaf on either side of it by turns, each smaller than the last, and a rosette where it ends."""
        Q = p.scroll(x, y, way, long, turn, w, 0, both)
        for i in range(n):
            j = int(44 * (0.08 + 0.62 * i / n))
            (px, py), (qx, qy) = Q[j], Q[j + 2]
            b = np.degrees(np.arctan2(-(qy - py), qx - px))
            s = (1 if i % 2 else -1) * np.sign(turn)
            p.leaf(px, py, b + 34 * s, long * (0.27 - 0.026 * i), min(w * 2.2, long * 0.12) * (1 - 0.09 * i), 50 * s, both)
        p.dot(*Q[-1], w * 0.95, both=both)
        for i in range(3):
            p.dot(Q[-1][0], Q[-1][1], w * 0.36, 'groove', both)
        return Q

    def watch(p, x, y, r, w, both=False):
        """A star between a moon that grows and one that wanes."""
        p.star(x, y, r, both=both)
        for s in (1, -1):
            c, q = x + s * w, r * 0.62
            out = [(c - s * q * np.cos(t), y + q * np.sin(t)) for t in np.linspace(-2.2, 2.2, 22)]
            inn = [(c + s * q * 0.42 - s * q * 0.98 * np.cos(t), y + q * 0.98 * np.sin(t)) for t in np.linspace(1.72, -1.72, 22)]
            p.shape(out + inn, both=both)
            p.dot(c + s * r * 1.25, y, 1.5, both=both)

    # ---- the visor
    p = P['brow'] = Plane(-130, 140, 130, 264)
    p.star(0, 208, 27)
    acanthus(p, 14, 234, 24, 84, 225, 3.4, 5)
    acanthus(p, 58, 222, -10, 46, 215, 2.6, 3)
    p.star(98, 233, 7, points=4, both=True)
    p = P['mask'] = Plane(-130, 240, 130, 376)
    watch(p, 66, 283, 6, 13, True)
    for y in range(284, 346, 9):
        p.dot(8.5, y, 1.5)
    for x, y in ((22, 270), (40, 264), (58, 267), (74, 274)):
        p.dot(x, y, 1.9)
    p = P['pivot'] = Plane(-20, -20, 20, 20)
    p.star(0, 0, 11, 'groove')
    p = P['crown'] = Plane(-240, 130, 240, 300)
    for a, b in ((30, 260), (76, 262), (120, 262), (166, 262)):
        p.star(a, 205, 9 if a in (30, 120) else 6, both=True, points=8 if a in (30, 120) else 4)
        p.dot(a, 224, 1.6)
        p.dot(a, 233, 1.2)
    p = P['tail'] = Plane(-200, 255, 200, 345)
    for y in (273, 295, 316):
        for x in (16, 48, 80, 112):
            p.dot(x, y, 1.9)
    p = P['crest'] = Plane(-60, 60, 60, 190)
    for c in ([(-30, 150), (-24, 156), (-26, 163)], [(38, 142), (34, 147), (39, 152)], [(-46, 128), (-41, 131)], [(18, 158), (22, 163), (19, 167)]):
        p.line(c, 1.1, 0.5, 'crack', False)
    # ---- the chest
    p = P['breast'] = Plane(-200, 330, 200, 670)
    acanthus(p, 6, 548, 30, 118, 200, 5.0, 6)
    acanthus(p, 24, 522, 40, 84, -225, 4.4, 5)
    acanthus(p, 22, 462, 42, 88, -240, 4.4, 5)
    acanthus(p, 52, 478, -6, 56, 235, 3.8, 4)
    acanthus(p, 66, 566, 8, 74, 230, 3.8, 5)
    p.star(122, 512, 9, both=True)
    p.star(62, 428, 6, points=4, both=True)
    p = P['back'] = Plane(-200, 330, 200, 670)
    p.star(8, 474, 11)
    p.line([(26 * np.cos(t), 474 + 26 * np.sin(t)) for t in np.linspace(-1.9, 1.9, 24)], 2.0, both=False)
    p.line([(17 * np.cos(t) + 7, 474 + 21 * np.sin(t)) for t in np.linspace(-1.75, 1.75, 24)], 2.0, both=False)
    acanthus(p, 14, 448, 48, 96, -225, 4.6, 6)
    acanthus(p, 16, 506, -38, 110, 225, 4.6, 6)
    acanthus(p, 36, 478, 2, 62, 235, 3.8, 4)
    p.line([(0, 508), (0, 640)], 3.4, 1.6, both=False)
    for r in (58, 84, 110):
        p.line([(10 + r * np.sin(t) * 0.92, 655 - r * np.cos(t)) for t in np.linspace(0.06, 1.35, 18)], 2.8, 1.2)
    p = P['belly'] = Plane(-170, 530, 170, 680)
    watch(p, 0, 592, 14, 25)
    p.line([(0, 604), (0, 640)], 2.8, 0.8, both=False)
    p = P['shield'] = Plane(-70, 420, 70, 570)
    for c in ([(-4, 462), (2, 476), (-3, 488), (6, 499), (3, 512), (9, 528)], [(2, 476), (14, 471), (22, 474)], [(-3, 488), (-14, 492), (-22, 502)], [(6, 499), (17, 503)], [(3, 512), (-8, 518)], [(-14, 492), (-17, 480)]):
        p.line(c, 1.5, 0.7, 'crack', False)
    p = P['collar'] = Plane(-260, 290, 260, 400)
    for x in (30, 84, 138, 192):
        watch(p, x, 345, 9, 18, True)
    for name in ('gorget', 'nape'):
        p = P[name] = Plane(-200, 340, 200, 470)
        p.star(0, 396, 12)
        acanthus(p, 10, 424, 52, 58, -225, 4, 4)
        acanthus(p, 34, 398, 6, 62, 230, 3.8, 5)
        acanthus(p, 82, 384, 10, 44, 225, 3.2, 3)
    p = P['fauld'] = Plane(-200, 660, 200, 770)
    watch(p, 0, 722, 10, 20)
    watch(p, 44, 708, 7, 14, True)
    for x in (70, 90, 112):
        p.dot(x, 703, 2.0)
        p.dot(x, 681, 2.0)
    p = P['moon'] = Plane(-34, -34, 34, 34)
    p.star(6, -4, 9, points=8)
    p.line([(-15, 8), (-11, 2), (-14, -5)], 1.0, 0.6, 'crack', False)
    # ---- shoulders: 0 is the outside of him, plus the front
    p = P['over'] = Plane(-300, 280, 300, 500)
    p.star(0, 380, 15)
    acanthus(p, 6, 400, 38, 92, 215, 5.0, 6)
    acanthus(p, 20, 372, 62, 76, -230, 4.4, 5)
    acanthus(p, 88, 392, 30, 62, 225, 4.0, 4)
    acanthus(p, 78, 362, 60, 52, -230, 3.6, 3)
    p = P['dome'] = Plane(-300, 280, 300, 520)
    watch(p, 0, 446, 11, 24)
    acanthus(p, 44, 446, 10, 70, 215, 3.6, 5)
    watch(p, 128, 446, 8, 17, True)
    for x in (0, 34, 62, 92, 122):
        p.dot(x, 424, 2.1)
    p = P['guard'] = Plane(-130, 270, 130, 440)
    p.star(0, 326, 14)
    acanthus(p, 4, 392, 52, 92, 205, 4.6, 6)
    acanthus(p, 6, 372, 84, 58, -225, 3.8, 4)
    p = P['lame'] = Plane(-200, 20, 200, 170)
    for y in (58, 90, 121):
        watch(p, 0, y - 2, 8, 17)
        p.dot(52, y - 3, 2.1)
        p.dot(100, y - 3, 2.1)
    # ---- hips: how far round from the side, and down from the top of each lame
    p = P['tasset'] = Plane(-170, 670, 170, 770)
    watch(p, 58, 722, 15, 29, True)
    for x in (6, 118):
        p.dot(x, 700, 2.4)
    # ---- cloth
    p = P['weave'] = Plane(-80, 670, 80, 990)
    for i, (y, ph) in enumerate(((724, -0.8), (757, -0.45), (792, 0), (827, 0.45), (860, 0.8))):
        p.moon(0, y, 13.5 if ph == 0 else 11.5, ph, 'thread')
    for i in range(5):
        y = 724 + i * 34
        p.star(29, y + 6 * (i % 2), 6.5, 'thread', True, points=4)
        p.star(43, y + 18, 3.6, 'thread', True, points=4)
        p.dot(20, y + 17, 1.1, 'thread')
    p.star(0, 902, 14, 'thread')
    for y in range(690, 900, 10):
        p.dot(17, y, 0.7, 'thread')
    p = P['end'] = Plane(20, 640, 130, 930)
    p = P['clasp'] = Plane(0, 620, 90, 720)
    return {k: v.done() for k, v in P.items()}


# ---------------------------------------------------------------- paint
# the game's light makes steel a good deal bluer than this (js/gear.js)
NIGHT = [(0, (4, 4, 6)), (0.2, (12, 11, 16)), (0.4, (25, 23, 32)), (0.58, (50, 46, 60)), (0.74, (92, 87, 104)), (0.88, (158, 152, 168)), (1, (232, 228, 236))]
SILVER = [(0, (15, 13, 20)), (0.22, (48, 45, 58)), (0.48, (98, 94, 110)), (0.72, (152, 146, 166)), (0.9, (204, 198, 214)), (1, (246, 242, 250))]
NACRE = [(0, (56, 46, 74)), (0.3, (112, 102, 132)), (0.6, (168, 159, 180)), (0.85, (212, 204, 212)), (1, (246, 243, 242))]
WEAVE = [(0, (7, 6, 14)), (0.35, (24, 18, 42)), (0.65, (47, 35, 80)), (1, (98, 78, 146))]
SILK = [(0, (13, 8, 24)), (0.3, (41, 27, 70)), (0.6, (78, 55, 124)), (0.85, (128, 101, 178)), (1, (200, 181, 230))]
THREAD = np.array([214, 200, 236], np.float32)


def paint(name, P, view):
    J = json.load(open(f'{PARTS}vigil_{name}.json'))
    F = np.fromfile(f'{PARTS}vigil_{name}.bin', np.float32).reshape(J['h'], J['w'], 9)
    mat, nx, ny, nz, e, open_, pl, u, v = np.moveaxis(F, -1, 0)
    k = view[3] * J['k']
    on = mat >= 0
    yy, xx = np.mgrid[: J['h'], : J['w']].astype(np.float32)
    X, Y = xx / k, yy / k
    # which way it faces, smoothed a little within each kind of thing
    same, W0 = np.zeros((J['h'], J['w'], 3), np.float32), np.zeros((J['h'], J['w']), np.float32)
    kind = np.where(on, pl * 8 + mat, -1)
    for q in np.unique(kind[on]):
        m = (kind == q).astype(np.float32)
        w = soft(m, 1.7 * k)
        for c, a in enumerate((nx, ny, nz)):
            same[..., c] += m * soft(a * m, 1.7 * k) / np.maximum(w, 1e-3)
    nx, ny, nz = np.moveaxis(same / np.maximum(np.linalg.norm(same, axis=-1, keepdims=True), 1e-3), -1, 0)
    side = view[1] == 'side'
    toward = np.clip(nx if side else (-nz if view[1] == 'back' else nz), 0, 1)
    across = nz if side else nx
    up = -ny
    # how sharply it bends: ridges are worn bright, hollows are dark
    bend = np.gradient(soft(across, 0.8), axis=1) * k + np.gradient(soft(ny, 0.8), axis=0) * k
    bend = np.clip(bend * on, -0.3, 0.3)
    # polished steel shows him a pale sky above, a dark line where the ground begins, and the ground
    ry = 2 * toward * up
    sky = 0.2 + 0.1 * toward + 0.2 * step(-0.35, 1.0, up) + 0.34 * np.exp(-(((ry - 0.6) / 0.17) ** 2)) - 0.09 * np.exp(-(((ry + 0.3) / 0.2) ** 2)) + 0.07 * step(-0.6, -0.95, ry)
    sky += 0.24 * np.exp(-(((toward - 0.8) / 0.075) ** 2)) * step(-0.75, 0.0, up) * (up < 0.75)
    edge = 0.14 * step(0.45, 0.1, toward) * step(-0.4, 0.4, up + 0.3) + 0.9 * np.maximum(bend, 0) + 0.7 * np.minimum(bend, 0)
    g = tiled(IRON, X, Y)
    wide = BLUR[(Y * 0.8).astype(int) % 256, (X * 0.8).astype(int) % 256]
    spot = SPOT[Y.astype(int) % 256, X.astype(int) % 256]
    hair = HAIR[(Y * 1.6).astype(int) % 512, (X * 1.6).astype(int) % 512]
    ao = np.clip(open_, 0.12, 1)
    lum = (sky + edge) * (0.36 + 0.64 * ao) + 0.03 * g + 0.035 * wide + 0.02 * spot + 0.13 * hair * (0.3 + sky)
    lum = np.where(mat == STEEL, lum - 0.13 * step(-13, -7, e) * (e > -14), lum)
    out = ramp(NIGHT, lum)
    # a violet bloom where it turns away, as on oil, and where the steel has been hot
    bloom = step(0.8, 0.15, toward) * step(-0.5, 0.6, up + 0.2) + 0.55 * step(0.4, 1.6, wide)
    out += bloom[..., None] * np.array([7, 0, 15]) * (0.3 + 0.7 * ao)[..., None]

    pat = {n: np.zeros_like(u) for n in ('silver', 'lit', 'shade', 'crack', 'pearl', 'thread', 'groove')}
    for i, n in enumerate(J['names']):
        if n in P:
            m = on & (pl == i)
            for q in pat:
                pat[q][m] = P[n].get(q, u[m], v[m])
    s = pat['silver'] * (mat == STEEL)
    out *= (1 - 0.6 * pat['shade'] * (mat == STEEL) * (1 - s))[..., None]
    out *= (1 - 0.55 * pat['groove'] * (mat == STEEL))[..., None]
    fil = ramp(SILVER, 0.06 + 0.66 * pat['lit'] + 0.42 * (sky - 0.25) * (0.4 + 0.6 * ao) + 0.04 * g + 0.04 * spot)
    out = out * (1 - s[..., None]) + fil * s[..., None]
    nac = ramp(NACRE, 0.5 + 0.5 * (sky - 0.25) + 0.04 * wide)
    s = pat['pearl'][..., None] * (mat == STEEL)[..., None]
    out = out * (1 - s) + nac * s

    # the silver of the borders: a round bead, so its edge away from the light is dark
    trim = ramp(SILVER, (0.34 + 1.05 * (sky - 0.2) + 0.9 * edge) * (0.42 + 0.58 * ao) + 0.05 * g + 0.05 * wide + 0.04 * spot)
    trim *= (1 - 0.5 * step(-1.8, -0.2, e))[..., None]
    out = np.where((mat == TRIM)[..., None], trim, out)
    out = np.where((mat == DARK)[..., None], np.array([4, 3, 7], np.float32) + 26 * np.roll(mat != DARK, -max(1, round(1.2 * J['k'])), 0)[..., None], out)
    # pearl: hardly any shadow, a little of every colour, and fine cracks
    p = 0.58 + 0.75 * (sky - 0.3) + 0.25 * (ao - 0.8) + 0.03 * wide - 0.16 * step(-4, 0, e) + 0.4 * edge
    pearl = ramp(NACRE, p)
    hue = np.sin(u * 0.11 + v * 0.07 + wide * 0.7)[..., None]
    pearl += hue * np.array([7, -4, 6]) + np.cos(v * 0.13 - u * 0.05)[..., None] * np.array([-6, 1, 8])
    c = pat['crack'][..., None]
    pearl = pearl * (1 - 0.8 * c) + np.array([52, 34, 74]) * 0.8 * c
    out = np.where((mat == PEARL)[..., None], pearl, out)

    # the weave: threads over and under, and what is worked into it in silver thread
    a, b = np.sin((u + v) * 1.55), np.sin((u - v) * 1.55)
    cloth = 0.42 + 0.3 * (toward - 0.75) + 0.09 * up + 0.035 * tiled(WOOL, X, Y) + 0.05 * np.where(a * b > 0, a, b)
    fold = 0.13 * np.sin(u * 0.29 + 0.9) * step(680, 850, v) if name == 'hang' else 0
    cloth = ramp(WEAVE, cloth + fold)
    hem = step(-5.6, -4.6, e) * step(-1.2, -2.2, e) + 0.8 * step(-9, -8.4, e) * step(-7.2, -7.8, e)
    s = np.clip(np.maximum(pat['thread'], hem), 0, 1)[..., None] * 0.92
    cloth = cloth * (1 - s) + THREAD * (0.72 + 0.2 * np.sin(u * 2.3 + v * 2.3) + 1.1 * fold + 0.05 * g)[..., None] * s
    out = np.where((mat == CLOTH)[..., None], cloth, out)
    # the sash is silk
    silk = 0.36 + 0.46 * up + 0.32 * (toward - 0.6) + 0.02 * tiled(WOOL, X, Y) - 0.26 * (1 - ao)
    if name == 'hang':
        silk = silk + 0.14 * np.sin(u * 0.62 - v * 0.03) - 0.16 * step(702, 676, v) + 0.03
    out = np.where((mat == SASH)[..., None], ramp(SILK, silk), out)
    rings = tiled(RINGS, u * 1.0, v * 1.0)
    mail = ramp(NIGHT, (0.33 + 0.15 * rings + 0.2 * up) * (0.4 + 0.6 * ao) + 0.12 * step(0.3, 0.9, toward) - 0.05)
    out = np.where((mat == MAIL)[..., None], mail, out)

    # and the brush: nothing quite even, hard edges only where forms end
    out = np.clip(out, 0, 255)
    far = ~on
    out = spread(out, grown(far, 1))
    n = J['k']
    if n > 1:
        out = np.asarray(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((round(out.shape[1] / n), round(out.shape[0] / n)), Image.LANCZOS)).astype(np.float32)
    return out, on


def main():
    V = json.load(open(PARTS + 'vigil_views.json'))
    P = patterns()
    with ThreadPoolExecutor(8) as pool:
        done = list(zip(V, pool.map(lambda n: paint(n, P, V[n])[0], V)))
    # in rows, the tallest first, each as far left as it fits
    done.sort(key=lambda q: -q[1].shape[0])
    W, rows, at = 1152, [], {}
    for n, a in done:
        h, w = a.shape[:2]
        for r in rows:
            if r[2] + w <= W:
                break
        else:
            rows.append(r := [sum(q[1] for q in rows), h, 0])
        at[n] = (r[2], r[0])
        r[2] += w + 2
    H = -(-sum(q[1] for q in rows) // 8) * 8
    px, box = np.zeros((H, W, 3), np.float32), {}
    for n, a in done:
        (x, y), (h, w), (l, t, _, _), k = at[n], a.shape[:2], V[n][2], V[n][3]
        px[y : y + h, x : x + w] = a
        box[n] = [x, y, w, h, l, t, k]
    print(W, 'x', H, [W - r[2] for r in rows], 'free')
    im = Image.fromarray(np.clip(px, 0, 255).astype(np.uint8))
    im.save(ROOT + '/art/gear/vigil.webp', quality=88, method=4)
    remember('vigil', {'size': [W, H], 'box': box})
    print('vigil', os.path.getsize(ROOT + '/art/gear/vigil.webp') // 1024, 'KB')
    if len(sys.argv) > 1:
        im.save(sys.argv[1])


if __name__ == '__main__':
    main()
