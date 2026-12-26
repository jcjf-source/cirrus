"""The skin of The Butcher's Due: pale kid gloves with copper cuffs, and wet oxblood boots. Nobody drew these from all sides, only the two pictures in
concept-art/items/sheet_05_missing_gear_icons.jpg, so the skin is painted here, flat, one panel for each piece of leather or copper: tools/butcher.mjs
says where on its panel every place of the sculpture lies, and cuts its edges where they are painted here. Writes art/gear/butcher.webp, its part of
tools/gearmaps.json and tools/butcher.rgb (not kept). python tools/skin_butcher.py (Pillow, numpy).

Panels are measured in the pixels of the hero's other turnarounds, 1.63 mm each."""
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from gear import ROOT, remember
from painted import smooth

WIDE = 1024
SS = 2  # painted at twice the size
# from the darkest to the brightest
OXBLOOD = [(7, 4, 6), (30, 14, 17), (66, 32, 33), (106, 57, 53), (190, 148, 132)]
LACQUER = [(7, 3, 5), (32, 10, 14), (72, 22, 25), (118, 44, 40), (206, 150, 132)]
WET = [(5, 4, 6), (18, 11, 14), (38, 22, 25), (74, 52, 53), (206, 196, 196)]
STRAP = [(9, 6, 7), (40, 24, 21), (74, 45, 36), (116, 76, 58), (186, 146, 118)]
KID = [(44, 26, 26), (112, 90, 76), (166, 146, 122), (199, 183, 157), (234, 224, 202)]
STAIN = [(12, 5, 8), (46, 15, 20), (84, 30, 34), (122, 54, 54), (170, 108, 100)]
COPPER = [(16, 8, 8), (62, 31, 24), (120, 68, 46), (178, 112, 76), (242, 200, 160)]
LACE = [(8, 3, 5), (42, 13, 18), (80, 29, 34), (118, 54, 56), (172, 112, 106)]


def ramp(C, l):
    C = np.array(C, np.float32)
    p = np.clip(l, 0, 0.9999) * (len(C) - 1)
    i = p.astype(int)
    f = (p - i)[..., None]
    return C[i] * (1 - f) + C[np.minimum(i + 1, len(C) - 1)] * f


def soft(a, r, across=None):
    """A gaussian, near enough: three running means each way."""
    a = a.astype(np.float32)
    for ax, q in ((0, r), (1, r if across is None else across)):
        n = max(1, round(q * 0.95))
        for _ in range(3):
            c = np.cumsum(np.pad(a, [(n + 1, n) if k == ax else (0, 0) for k in (0, 1)], mode='edge'), ax, dtype=np.float64)
            m = a.shape[ax]
            a = ((np.take(c, np.arange(m) + 2 * n + 1, ax) - np.take(c, np.arange(m), ax)) / (2 * n + 1)).astype(np.float32)
    return a


class Panel:
    """h: how high the surface stands, in units; its slopes are what is painted light and dark. l: how light it is besides."""

    def __init__(self, name, u0, u1, v0, v1, k):
        self.name, self.k, self.at = name, k, (u0, v0)
        self.w, self.t = round((u1 - u0) * k), round((v1 - v0) * k)
        W, H = self.w * SS, self.t * SS
        self.q = k * SS
        self.U, self.V = np.meshgrid(u0 + (np.arange(W) + 0.5) / self.q, v0 + (np.arange(H) + 0.5) / self.q)
        self.h = np.zeros((H, W), np.float32)
        self.l = np.full((H, W), 0.4, np.float32)
        self.c = np.zeros((H, W, 3), np.float32)
        self.seed = sum(map(ord, name))
        self.mats = []
        self.over = []
        self.wet = 0  # where the light breaks on it: only its brightest places, and those hard
        self.pad = 0  # how much of its other end is painted again past each end, for the triangles that lie over the seam

    def noise(self, down, across, n=0):
        """Soft noise whose lumps are so many units tall and wide."""
        # drawn small, if its lumps are large: they come to the same
        H, W = self.h.shape
        k = max(1, int(min(down, across) * self.q / 5))
        h, w = H // k + 2, W // k + 2
        a = soft(np.random.default_rng(self.seed * 97 + n).normal(0, 1, (h, w)), down * self.q / k * 0.36, across * self.q / k * 0.36)
        a = np.asarray(Image.fromarray(((a - a.mean()) / a.std() * 0.19).astype(np.float32)).resize((w * k, h * k), Image.BICUBIC))
        return a[:H, :W]

    def draw(self, shapes, wide=1.0):
        """Lines and filled shapes, in units, as a mask from 0 to 1. shapes: ('line', P, wide) or ('fill', P)"""
        H, W = self.h.shape
        f = 2
        im = Image.new('L', (W * f, H * f), 0)
        d = ImageDraw.Draw(im)
        for s in shapes:
            P = [((x - self.at[0]) * self.q * f, (y - self.at[1]) * self.q * f) for x, y in s[1]]
            if s[0] == 'fill':
                d.polygon(P, fill=255)
            else:
                w = s[2] * self.q * f
                d.line(P, fill=255, width=max(1, round(w)), joint='curve')
                if w > 5:
                    for x, y in (P[0], P[-1]):
                        d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255)
        return np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255

    def crease(self, P, wide, deep):
        self.h -= deep * np.clip(soft(self.draw([('line', P, wide * 0.7)]), wide * 0.55 * self.q) * 1.7, 0, 1)

    def mat(self, m, C, dl=0.0):
        self.mats.append((np.clip(m, 0, 1), C, dl))

    def stitch(self, P, step=4.6, long=2.6, C=STRAP, wide=0.9, l=0.72):
        """A seam: a row of short threads, each with its own shadow."""
        P = np.array(P, float)
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
        at = lambda s: (float(np.interp(s, d, P[:, 0])), float(np.interp(s, d, P[:, 1])))
        L = [('line', [at(s), at(s + long)], wide) for s in np.arange(1, d[-1] - long, step)]
        self.crease(P.tolist(), 2.2, 0.8)
        self.over.append((soft(self.draw([(k, p, w * 2.2) for k, p, w in L]), 0.5 * self.q) * 0.75, C, 0.02))
        self.over.append((self.draw(L), C, l))

    def rivets(self, P, r=2.6, C=COPPER):
        for x, y in P:
            d = np.hypot(self.U - x, self.V - y)
            self.over.append((smooth(r + 1.6, r - 0.2, d) * 0.85, C, 0.03))
            up = np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1))
            self.over.append((smooth(r + 0.3, r - 0.5, d), C, 0.36 + 0.3 * up - 0.24 * (self.V - y) / r - 0.12 * (self.U - x) / r + 0.35 * smooth(0.45, 0, np.hypot(self.U - x + r * 0.3, self.V - y + r * 0.35) / r)))

    def done(self, bright=0.8, grain=0.055):
        # light from above and a little from the left, in broad strokes
        gy, gx = np.gradient(self.h, 1 / self.q)
        slope = -gy * 0.85 - gx * 0.5
        rough = self.noise(3, 9, 1) * 0.5 + self.noise(1.2, 4, 2) * 0.35 + self.noise(9, 6, 3) * 0.6
        lit = self.l + bright * np.tanh(-slope * 0.9) * 0.5 + grain * 2.4 * rough
        # hollows are dark, edges are worn light
        hollow = soft(self.h, 2.4 * self.q) - self.h
        lit += np.clip(-hollow, 0, 1.2) * 0.13 - np.clip(hollow, 0, 2.2) * 0.17
        lit += self.wet * (0.34 * smooth(0.6, 0.78, lit) - 0.16 * smooth(0.45, 0.7, lit) - 0.04)
        c = np.zeros_like(self.c)
        for m, C, dl in self.mats:
            c = c * (1 - m[..., None]) + ramp(C, lit + dl) * m[..., None]
        for m, C, l in self.over:
            c = c * (1 - m[..., None]) + ramp(C, l + grain * rough if np.ndim(l) else np.full(m.shape, l) + grain * rough) * m[..., None]
        im = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
        dab = np.asarray(im.filter(ImageFilter.ModeFilter(5)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32)
        im = Image.fromarray(np.clip(c * 0.45 + dab * 0.55, 0, 255).astype(np.uint8)).resize((self.w - 2 * self.pad, self.t), Image.LANCZOS)
        a = np.asarray(im).astype(np.float32)
        return np.pad(a, ((0, 0), (self.pad, self.pad), (0, 0)), mode='wrap')


def spiral(x, y, r, a0, turns, way=1, n=26):
    """From its outer end inwards."""
    return [(x + r * (1 - 0.86 * t) * math.cos(a0 + way * t * turns * 2 * math.pi), y + r * (1 - 0.86 * t) * math.sin(a0 + way * t * turns * 2 * math.pi)) for t in np.linspace(0, 1, n)]


def leaf(x, y, a, long, wide):
    c, s = math.cos(a), math.sin(a)
    P = [(0, 0), (0.3, 0.5), (0.62, 0.42), (1, 0), (0.62, -0.42), (0.3, -0.5)]
    return ('fill', [(x + (u * c * long - v * s * wide), y + (u * s * long + v * c * wide)) for u, v in P])


def scrolls(step, y, r, u0, u1, line=1.5):
    """Foliage in relief: a wave of scrolls, one up and one down, with leaves off every one."""
    S = []
    n = round((u1 - u0) / step)
    step = (u1 - u0) / n
    for i in range(n):
        x, up = u0 + (i + 0.5) * step, 1 if i % 2 else -1
        S.append(('line', spiral(x, y + up * r * 0.12, r, math.pi if up > 0 else math.pi, 1.45, up), line))
        S.append(('line', [(x - r, y), (x - step / 2, y - up * r * 0.2), (x - step + r * 0.4, y - up * r * 0.95)], line * 0.9))
        for a, l in ((0.5, 0.75), (1.35, 0.62), (-0.35, 0.6)):
            S.append(leaf(x + r * 0.8 * math.cos(up * a), y + up * r * 0.12 + r * 0.8 * math.sin(up * a), up * (a + 0.7), r * l, r * 0.36))
        S.append(leaf(x - step / 2, y + up * r * 0.1, -up * 1.2, r * 0.8, r * 0.34))
    return S


def crack(p, x, y, a, long, r, wide=0.7):
    """A line that wanders, and forks."""
    out, P = [], [(x, y)]
    n = max(3, int(long / 4))
    for i in range(n):
        a += r.normal(0, 0.3)
        x, y = x + 4 * math.cos(a), y + 4 * math.sin(a)
        P.append((x, y))
        if long > 24 and r.random() < 0.13:
            out += crack(p, x, y, a + r.choice([-1, 1]) * r.uniform(0.6, 1.1), long * (1 - i / n) * 0.6, r, wide * 0.75)
    m = len(P) // 2
    return out + [('line', P[: m + 1], wide), ('line', P[m:], wide * 0.7)]


def wear(p, C, m, l):
    p.over.append((np.clip(m, 0, 1), C, l))


# ---- edges that the sculpture is cut along too: butcher.mjs has the same lines
def toe_edge(v):
    return 108 + 7 * np.abs(np.sin(v / 58 * 3))


def band_edge(u):
    return 27 + 11 * np.abs(np.cos(u / 160 * math.pi * 4))


def knee_edge(q, y):
    a = np.abs(q)
    return np.maximum(np.maximum(1030 + 0.42 * a - y, y - 1134 + 0.72 * a), a - 58)


COUTER = [[-180, -30, 30], [-135, -34, 32], [-90, -44, 33], [-45, -36, 28], [0, -40, 25], [30, -44, 27], [60, -24, 14], [90, -13, 7], [130, -16, 14], [180, -30, 30]]
# ----


def ragged(p, d, n=0, amp=1.0):
    return d + amp * (p.noise(5, 5, 40 + n) * 5 + p.noise(1.6, 1.6, 41 + n) * 2.2)


def shaft():
    p = Panel('shaft', -165, 165, 1130, 1414, 1.3)
    U, V = p.U, p.V
    r = np.random.default_rng(3)
    p.h += p.noise(24, 30, 5) * 8 + p.noise(8, 14, 6) * 2.4
    # it has sunk into folds above the strap and at the ankle: long slanting ones that die out on the way round
    for y0, n, amp in ((1222, 5, 1.0), (1246, 6, 1.1), (1292, 7, 1.0), (1306, 6, 0.9), (1338, 6, 0.8), (1352, 5, 0.7)):
        for i in range(n):
            u, w, t = -165 + 330 * (i + r.random()) / n, r.uniform(26, 48), r.uniform(-0.3, 0.3)
            P = [(u + w * s, y0 + r.normal(0, 1.2) + t * w * s + 5 * s * s) for s in np.linspace(-1, 1, 9)]
            p.crease(P, r.uniform(4, 7), amp * r.uniform(1.2, 2.4))
    p.l += 0.05 * np.cos(U / 165 * math.pi) + 0.05 * smooth(1240, 1160, V)
    # the seam up the back and the panels at the sides
    for s in (-1, 1):
        p.stitch([(s * 160, 1130), (s * 160, 1405)], C=STRAP)
        q = [(s * 92, 1190), (s * 90, 1260), (s * 96, 1310)]
        p.stitch(q)
        # the counter round the heel
        E = [(s * 96, 1408), (s * 99, 1380), (s * 112, 1356), (s * 138, 1344), (s * 165, 1341)]
        p.crease(E, 2.6, 2.0)
        p.stitch([(x + s * 4, y + 4) for x, y in E])
    # the tongue behind the laces, in the split under the fold
    p.crease([(-9, 1130), (-9, 1254)], 2.4, 2.2)
    p.crease([(9, 1130), (9, 1254)], 2.4, 2.2)
    for y0 in (1268, 1318):
        p.l -= 0.2 * np.exp(-(((np.abs(V - y0) - 8) / 5) ** 2))
    p.l -= 0.26 * smooth(1218, 1196, V)
    p.mat(np.ones_like(U), OXBLOOD)
    # wet: how far up it came, not the same all round, and the line it left while it dried
    tide = 1326 + 11 * np.sin(U / 165 * math.pi * 2 + 0.7) + 6 * np.sin(U / 165 * math.pi * 5) + p.noise(40, 12, 8) * 14
    d = V - tide
    p.mat(smooth(-3, 9, d) * 0.92, WET, 0.02)
    wear(p, STAIN, smooth(-9, -1, d) * smooth(4, 0, d) * 0.55 * (0.7 + p.noise(4, 8, 9)), 0.16)
    wear(p, KID, smooth(-2.2, -0.6, ragged(p, d, 1, 0.4)) * smooth(1.6, 0, ragged(p, d, 1, 0.4)) * 0.45, 0.36)
    # drops that ran down out of the leather, and light on what is wet
    p.wet = smooth(4, 18, d)
    p.h += p.wet * p.noise(9, 30, 10) * 3
    p.l += p.wet * (0.05 + 0.13 * np.exp(-(((np.abs(U) - 52) / 20) ** 2)) + 0.1 * np.exp(-(((np.abs(U) - 128) / 12) ** 2)))
    scuff = smooth(0.2, 0.42, p.noise(3, 14, 12) + 0.6 * p.noise(1.2, 5, 13)) * smooth(0, -20, d)
    wear(p, STRAP, scuff * 0.4, 0.62)
    return p


def fold():
    p = Panel('fold', -210, 210, -6, 82, 1.2)
    U, V = p.U, p.V
    p.h += p.noise(20, 34, 5) * 9 + p.noise(7, 12, 6) * 2.4
    low = 54 + 13 * np.exp(-(((np.abs(U) - 40) / 26) ** 2)) + 5 * np.cos(U / 210 * math.pi * 2)
    e = V - low
    p.h += 1.6 * smooth(-5.5, -3.5, e) - 1.2 * smooth(5, 0, V)
    P = [(u, 54 + 13 * math.exp(-(((abs(u) - 40) / 26) ** 2)) + 5 * math.cos(u / 210 * math.pi * 2) - 7.5) for u in np.arange(-205, 206, 6)]
    p.stitch([q for q in P if q[0] < -14])
    p.stitch([q for q in P if q[0] > 14])
    r = np.random.default_rng(5)
    for i in range(9):
        u = r.uniform(-190, 190)
        p.crease([(u, r.uniform(4, 14)), (u + r.uniform(-9, 9), r.uniform(22, 34)), (u + r.uniform(-22, 22), r.uniform(38, 50))], r.uniform(4, 7), r.uniform(0.8, 1.7))
    p.l += 0.16 - 0.0034 * V + 0.08 * smooth(-14, -4, e)
    p.mat(np.ones_like(U), OXBLOOD)
    wear(p, STRAP, smooth(-3.4, -0.4, e) * 0.85, 0.66)
    scuff = smooth(0.2, 0.55, p.noise(3, 14, 12) + 0.6 * p.noise(1.2, 5, 13))
    wear(p, STRAP, scuff * 0.45, 0.66)
    wear(p, STAIN, smooth(0.1, 0.5, p.noise(14, 20, 15)) * 0.4, 0.2)
    p.rivets([(s * u, v) for s in (-1, 1) for u, v in ((30, 50), (62, 46), (118, 38), (178, 38))], 3.0)
    return p


def vamp():
    # u: forwards along the foot and down over the toe. v: round it, 0 along the top
    p = Panel('vamp', -14, 172, -94, 94, 1.35)
    U, V = p.U, p.V
    p.h += p.noise(24, 24, 5) * 4 + p.noise(7, 9, 6) * 1.2
    r = np.random.default_rng(8)
    # where it bends when he walks
    for x in (58, 68, 77, 87):
        P = [(x + 7 * abs(s) ** 1.6 + r.normal(0, 0.8), s * r.uniform(52, 66)) for s in np.linspace(-1, 1, 9)]
        p.crease(P, r.uniform(3.5, 5.5), r.uniform(1.2, 2.2))
    # the two flaps that hold the instep, and the stitches along them
    for s in (-1, 1):
        E = [(-14, s * 13), (24, s * 14), (43, s * 22), (47, s * 36), (38, s * 50), (44, s * 70), (52, s * 92)]
        p.crease([(x + 2, y) for x, y in E], 3.0, 2.8)
        p.stitch([(x - 5, y + s * 1.5) for x, y in E])
    p.mat(np.ones_like(U), OXBLOOD, -0.03)
    p.mat(np.full_like(U, 0.8), WET, 0.05)
    p.wet = np.ones_like(U)
    p.h += p.noise(34, 11, 10) * 2.4
    p.l += 0.05 + 0.2 * np.exp(-(((np.abs(V) - 24) / 11) ** 2)) * smooth(40, 56, U) + 0.1 * np.exp(-(((np.abs(V) - 62) / 9) ** 2)) - 0.12 * smooth(78, 90, np.abs(V))
    # copper over the toe, held on by a row of rivets, darkened where the wet has stood
    e = U - toe_edge(V)
    on = smooth(-0.6, 0.6, e)
    wear(p, WET, smooth(-7, 0, e) * 0.75, 0.03)
    body = 0.5 + 0.16 * np.cos(V / 58) + 0.5 * p.noise(60, 12, 20) + 0.25 * p.noise(30, 3, 21) - 0.005 * np.clip(U - 122, 0, 99)
    wear(p, COPPER, on, body)
    wear(p, COPPER, on * smooth(1.2, 2.4, e) * smooth(5, 3.8, e) * 0.9, 0.86)
    wear(p, COPPER, on * smooth(5.4, 6.4, e) * smooth(9, 7.4, e) * 0.85, 0.1)
    wear(p, STAIN, on * smooth(0.0, 0.4, p.noise(90, 9, 22) + 0.3 * p.noise(60, 4, 23) + 0.004 * (U - 140) + 0.2 * smooth(40, 90, np.abs(V))) * 0.65, 0.16)
    wear(p, COPPER, on * smooth(0.24, 0.5, p.noise(30, 5, 24) + 0.4 * p.noise(9, 2, 25)) * smooth(60, 20, np.abs(V)) * 0.6, 0.92)
    p.rivets([(float(toe_edge(np.float32(v))) + 13, v) for v in (-76, -46, -16, 16, 46, 76)], 2.7)
    return p


def sole():
    p = Panel('sole', -256, 256, 1400, 1430, 1.0)
    U, V = p.U, p.V
    p.h += p.noise(5, 14, 5) * 2
    p.mat(np.ones_like(U), STRAP, -0.1)
    p.h -= 2.2 * np.exp(-(((V - 1410.5) / 1.3) ** 2))
    wear(p, STRAP, smooth(1402, 1404, V) * smooth(1409, 1407, V) * 0.6, 0.6)
    p.over.append((p.draw([('line', [(u, 1405.6), (u + 3, 1405.6)], 1.2) for u in np.arange(-254, 253, 5.4)]), KID, 0.6))
    wear(p, WET, smooth(1416, 1427, V) * 0.8, 0.12)
    wear(p, STAIN, smooth(0.1, 0.3, p.noise(12, 18, 9)) * 0.5, 0.2)
    return p


def strap():
    p = Panel('strap', -170, 170, -9, 9, 1.5)
    U, V = p.U, p.V
    p.h += p.noise(8, 24, 5) * 1.6 + 1.6 * smooth(8, 6.4, np.abs(V))
    p.mat(np.ones_like(U), STRAP)
    p.l += 0.06
    for s in (-1, 1):
        p.stitch([(-170, s * 5.3), (170, s * 5.3)], 4.2, 2.5, wide=0.7, l=0.8)
    p.over.append((p.draw([('line', [(u, 0), (u + 0.1, 0)], 3.0) for u in (4, 16, 28)]), STRAP, 0.02))
    wear(p, STRAP, smooth(7, 8.4, np.abs(V)) * 0.7, 0.72)
    return p


def lacquer(p, e, rim=6.5, l=0.0):
    """Oxblood lacquer over steel: smooth, chipped at the edges, with a copper border. e: how far inside its edge a place is, negative inside"""
    U = p.U
    p.h += p.noise(16, 16, 5) * 1.6
    p.mat(np.ones_like(U), LACQUER, 0.02 + l)
    gloss = p.noise(22, 9, 6) + 0.5 * p.noise(9, 3, 7)
    wear(p, LACQUER, smooth(0.14, 0.4, gloss) * 0.5, 0.74)
    wear(p, LACQUER, smooth(-rim - 9, -rim, e) * 0.55, 0.08)
    # chipped to the metal beside the border
    chip = smooth(0.24, 0.3, p.noise(4, 4, 8) + 0.5 * p.noise(1.6, 1.6, 9) + 0.016 * np.clip(e + rim + 8, -20, 8))
    wear(p, STRAP, chip * 0.8, 0.5)
    on = smooth(-rim - 0.5, -rim + 0.5, e)
    wear(p, COPPER, on, 0.46 + 0.8 * p.noise(9, 9, 20) * 0.5 + 0.3 * p.noise(2, 5, 21))
    wear(p, COPPER, smooth(-rim + 0.4, -rim + 1.4, e) * smooth(-rim + 3, -rim + 2, e) * 0.8, 0.88)
    wear(p, COPPER, smooth(-1.7, -0.4, e) * 0.7, 0.16)


def knee():
    p = Panel('knee', -66, 66, 1022, 1142, 1.6)
    q, y = p.U, p.V
    p.l += 0.16 * smooth(14, 0, np.abs(q + 1)) + 0.0009 * (1080 - y)
    S = []
    for s in (-1, 1):
        S += [('line', spiral(s * 20, 1074, 11, -math.pi / 2, 1.4, s), 1.9), ('line', [(s * 9, 1111), (s * 14, 1098), (s * 27, 1090), (s * 38, 1078), (s * 40, 1064)], 1.8), ('line', [(s * 20, 1063), (s * 10, 1056), (s * 5, 1046)], 1.8)]
        S += [leaf(s * 27, 1090, math.pi / 2 - s * 1.0, 11, 5), leaf(s * 40, 1064, -math.pi / 2 - s * 0.2, 10, 5), leaf(s * 14, 1098, -math.pi / 2 - s * 0.5, 8, 4), leaf(s * 31, 1072, -s * 0.2 if s > 0 else math.pi + 0.2, 8, 4)]
    m = p.draw(S)
    lacquer(p, knee_edge(q, y), 7.5)
    wear(p, LACQUER, soft(np.roll(m, (3, 2), (0, 1)), 1.6) * 0.75, 0.03)
    gy, gx = np.gradient(soft(m, 1.4))
    wear(p, COPPER, m, 0.52 + np.clip(-(gy + 0.5 * gx) * -2.2, -0.35, 0.4) + 0.3 * p.noise(6, 6, 30))
    # the edge down the middle
    wear(p, COPPER, smooth(1.5, 0.4, np.abs(q)) * smooth(1050, 1056, y) * smooth(1124, 1112, y) * 0.8, 0.82)
    p.rivets([(s * 50, 1060) for s in (-1, 1)], 2.6)
    return p


def lame():
    # one of the plates down his thigh. v: up from its lower edge
    p = Panel('lame', -150, 150, -2, 78, 1.1)
    p.l += 0.0016 * (30 - p.V) + 0.05 * np.cos(p.U / 40)
    lacquer(p, -p.V, 6)
    wear(p, LACQUER, smooth(40, 62, p.V) * 0.7, 0.05)
    p.rivets([(u, 13) for u in (-120, -84, 84, 120)], 2.5)
    return p


def kid(p, folds=()):
    p.h += p.noise(16, 16, 5) * 2.2 + p.noise(5, 6, 6) * 0.7
    p.l += 0.13
    for P, w, d in folds:
        p.crease(P, w, d)
    p.mat(np.ones_like(p.U), KID)
    wear(p, STRAP, smooth(0.08, 0.36, p.noise(14, 18, 12) + 0.4 * p.noise(4, 5, 13)) * 0.2, 0.62)


def cracks(p, seeds, n, wide=0.62):
    r = np.random.default_rng(n)
    cracked(p, [q for x, y, a, l in seeds for q in crack(p, x, y, a, l, r, wide)])


def cracked(p, S):
    m = p.draw(S)
    wear(p, STAIN, soft(m, 1.1 * p.q) * 0.4, 0.5)
    wear(p, KID, np.roll(m, (round(0.7 * p.q), 0), (0, 1)) * 0.6, 0.98)
    wear(p, STAIN, m * 0.95, 0.14)


def broken(p, L, wide=0.75):
    cracked(p, [('line', P, wide * (1 if i == 0 else 0.7)) for i, P in enumerate(L)])


def dipped(p, d, n=0):
    """Stained as far as d is above 0, soaked at the end, with a dark line where it stopped."""
    q = ragged(p, d, n, 0.9)
    wear(p, STAIN, smooth(-9, 0, q) * 0.3, 0.6)
    wear(p, STAIN, smooth(-0.5, 1.2, q) * 0.93, 0.36 + 0.5 * p.noise(6, 7, 60 + n) + 0.012 * np.clip(6 - q, -8, 6))
    wear(p, STAIN, smooth(-0.9, 0.3, q) * smooth(2.6, 0.9, q) * 0.8, 0.13)


FINGERS = (22, 7.4, -7.4, -22.4)


def hand():
    # u: from the wrist over the back of the hand to the fingertips, 215 long, the knuckles at 97. v: across, the thumb's side is +
    p = Panel('hand', 0, 215, -42, 42, 1.9)
    U, V = p.U, p.V
    F = []
    for s in (12, 24):
        F.append(([(s + 5 * abs(t) ** 1.5, t * 34) for t in np.linspace(-1, 1, 7)], 5, 1.4))
    kid(p, F)
    for i, y in enumerate(FINGERS):
        # the bones of the hand, the knuckles, and the joints of each finger
        p.h += 1.5 * np.exp(-(((V - y * 0.8 - y * 0.2 * smooth(30, 97, U)) / 4.4) ** 2)) * smooth(26, 80, U) * smooth(108, 96, U)
        p.h += 4.2 * np.exp(-(((V - y) / 5.6) ** 2 + ((U - 99) / 10) ** 2))
        p.h += 2.0 * np.exp(-(((V - y) / 5.8) ** 2 + ((U - 141) / 7) ** 2)) + 1.3 * np.exp(-(((V - y) / 5.8) ** 2 + ((U - 176) / 6) ** 2))
        p.h += 2.4 * np.clip(1 - ((V - y) / 7.6) ** 2, 0, 1) * smooth(106, 116, U)
        for x in (136, 146, 172, 180):
            p.crease([(x + 1.6, y - 6), (x, y), (x + 1.6, y + 6)], 2.0, 0.9)
    gaps = [(a + b) / 2 for a, b in zip(FINGERS, FINGERS[1:])]
    for g in gaps:
        wear(p, STAIN, smooth(2.2, 0.5, np.abs(V - g)) * smooth(104, 116, U) * 0.9, 0.08)
        wear(p, STAIN, smooth(5, 1, np.abs(V - g)) * smooth(92, 120, U) * 0.35, 0.3)
    # seams of the glover: three lines down its back
    for y in (14.6, 0, -14.6):
        p.stitch([(34, y * 0.72), (88, y)], 3.6, 2.0, KID, 0.7, 0.3)
    broken(p, [[(6, 22), (15, 17), (22, 19), (33, 10), (44, 12), (52, 3), (63, 4), (72, -5), (84, -3), (93, -9)], [(33, 10), (37, 1), (46, -5), (49, -14), (58, -19)], [(63, 4), (70, 12), (79, 14), (86, 21)], [(12, -28), (20, -24), (30, -27), (38, -23)], [(146, 9), (152, 5), (160, 7)]])
    wear(p, STRAP, smooth(12, 0, U) * 0.6, 0.5)
    dipped(p, U - 172 - 5 * np.sin(V * 0.4))
    wear(p, STAIN, smooth(0.2, 0.36, p.noise(7, 10, 70)) * smooth(110, 170, U) * 0.5, 0.42)
    return p


def palm():
    p = Panel('palm', 0, 110, -42, 42, 1.3)
    kid(p, [([(18, 34), (34, 18), (44, -4), (46, -30)], 4, 2.0), ([(60, 34), (66, 6), (58, -32)], 4, 1.8), ([(74, 36), (82, 8), (78, -34)], 4, 1.6)])
    cracks(p, [(20, 10, 0.3, 50), (70, -20, 2.2, 40)], 5)
    wear(p, STAIN, smooth(0.0, 0.3, p.noise(12, 16, 30) + 0.006 * (p.U - 60)) * 0.55, 0.42)
    return p


def thumb():
    p = Panel('thumb', 0, 74, -30, 30, 1.7)
    kid(p, [([(38, -16), (36, 0), (38, 16)], 3, 1.6), ([(44, -14), (42, 0), (44, 14)], 2.4, 1.2)])
    p.stitch([(6, 14), (60, 12)], 3.6, 2.0, KID, 0.7, 0.3)
    cracks(p, [(10, -10, 0.4, 34)], 9)
    dipped(p, p.U - 49)
    return p


def sleeve():
    # u: round the arm, 0 on the outside. v: down from the elbow
    p = Panel('sleeve', -125, 125, 88, 196, 1.6)
    r = np.random.default_rng(21)
    F = []
    for i in range(20):
        u, y, w, t = r.uniform(-125, 125), r.uniform(118, 186), r.uniform(18, 40), r.uniform(-0.35, 0.35)
        F.append(([(u + w * s, y + t * w * s + 5 * s * s) for s in np.linspace(-1, 1, 8)], r.uniform(3, 6), r.uniform(0.8, 1.9)))
    kid(p, F)
    p.stitch([(-52, 100), (-46, 192)], 3.8, 2.2, KID, 0.8, 0.28)
    wear(p, STAIN, smooth(118, 104, p.V) * 0.4, 0.22)
    broken(p, [[(22, 118), (18, 127), (24, 135), (19, 145), (26, 156), (24, 166)], [(24, 135), (34, 140), (39, 149)], [(-86, 122), (-90, 134), (-84, 142), (-88, 156)]])
    p.over.append((smooth(178, 192, p.V) * 0.6, STRAP, 0.5))
    return p


def band():
    # the copper cuff. v: down from its upper edge
    p = Panel('band', -160, 160, -3, 42, 1.7)
    U, V = p.U, p.V
    e = V - band_edge(U)
    wear(p, COPPER, np.ones_like(U), 0.2 + 0.3 * p.noise(6, 8, 5))
    m = p.draw(scrolls(20, 17.5, 9.6, -160, 160, 1.7)) * smooth(-4.5, -5.5, e) * smooth(7, 8, V)
    wear(p, COPPER, soft(np.roll(m, (3, 1), (0, 1)), 1.3) * 0.8, 0.04)
    gy, gx = np.gradient(soft(m, 1.5))
    wear(p, COPPER, m, 0.56 + np.clip((gy + 0.5 * gx) * 2.4, -0.35, 0.42) + 0.35 * p.noise(5, 7, 30))
    # two beads along the top, and the lace again under the points
    for y, w in ((2.0, 1.9), (5.6, 1.1)):
        d = (V - y) / w
        wear(p, COPPER, smooth(1.15, 0.85, np.abs(d)), 0.62 - 0.36 * d + 0.3 * p.noise(3, 9, 31))
    wear(p, COPPER, smooth(-5.4, -4.6, e) * smooth(-2.9, -3.6, e), 0.8)
    wear(p, LACE, smooth(-3.2, -2.6, e), 0.45 + 0.4 * np.sin(U * 1.9) * 0.5)
    return p


def lace():
    # v: up from where it leaves the copper, 26 to the tips of its scallops: there are 24 of them
    p = Panel('lace', -180, 180, 0, 28, 1.6)
    U, V = p.U, p.V
    s = 15.0
    x = (U + 180) % s - s / 2
    p.h += 1.6 * np.cos(U / s * 2 * math.pi) * smooth(0, 20, V)
    p.mat(np.ones_like(U), LACE, 0.06)
    # holes: a round eye with a wreath in each scallop, a net below
    r = np.hypot(x, V - 15.5)
    hole = np.maximum(smooth(2.5, 1.7, r), 0)
    ang = np.arctan2(V - 15.5, x)
    hole = np.maximum(hole, smooth(1.3, 0.5, np.hypot(r - 5.0, 0)) * smooth(-0.1, 0.35, np.cos(ang * 7)))
    net = np.cos((U + V * 1.2) * 1.7) * np.cos((U - V * 1.2) * 1.7)
    hole = np.maximum(hole, smooth(0.25, 0.6, net) * smooth(9.4, 7.6, V) * smooth(1, 3, V))
    wear(p, LACE, hole * 0.95, 0.02)
    edge = 25 - 5.2 * np.clip(np.abs(x) / (s / 2), 0, 1) ** 2.2
    wear(p, LACE, smooth(1.3, 0.6, np.abs(V - edge + 1.6)) * 0.8, 0.86)
    wear(p, LACE, smooth(0.9, 0.4, np.abs(r - 3.2)) * 0.6, 0.8)
    wear(p, LACE, smooth(4, 0, V) * 0.7, 0.05)
    return p


def bracer():
    p = Panel('bracer', -155, 155, 10, 100, 1.3)
    U, V = p.U, p.V
    p.h += p.noise(18, 26, 5) * 3 + p.noise(7, 10, 6) * 1.2
    p.mat(np.ones_like(U), OXBLOOD, 0.03)
    wear(p, STRAP, smooth(0.2, 0.5, p.noise(3, 14, 12) + 0.6 * p.noise(1.2, 5, 13)) * 0.45, 0.64)
    # laced up the inside
    for s in (-1, 1):
        p.crease([(s * 146, 10), (s * 146, 100)], 3, 2.6)
        p.stitch([(s * 138, 10), (s * 138, 100)])
    e = 17 - V
    wear(p, COPPER, smooth(-6.8, -6, e), 0.46 + 0.4 * p.noise(9, 9, 20) + 0.3 * p.noise(2, 5, 21))
    wear(p, COPPER, smooth(-6.4, -5.4, e) * smooth(-3.8, -4.8, e) * 0.8, 0.88)
    p.stitch([(-155, 28), (155, 28)])
    wear(p, OXBLOOD, smooth(58, 74, V) * 0.6, 0.05)
    p.rivets([(u, 35) for u in (-96, -48, 48, 96)], 2.6)
    return p


def couter():
    p = Panel('couter', -160, 160, -50, 40, 1.25)
    a = p.U / 160 * 180
    T = np.array(COUTER, float)
    e = np.maximum(np.interp(a, T[:, 0], T[:, 1]) - p.V, p.V - np.interp(a, T[:, 0], T[:, 2]))
    p.l += 0.1 * np.exp(-((p.V + 6) / 12) ** 2)
    lacquer(p, e, 6)
    m = p.draw([q for q in scrolls(26, -6, 10, -130, 24, 1.8)]) * smooth(-9, -11, e)
    wear(p, LACQUER, soft(np.roll(m, (3, 1), (0, 1)), 1.6) * 0.75, 0.03)
    gy, gx = np.gradient(soft(m, 1.4))
    wear(p, COPPER, m * 0.95, 0.5 + np.clip((gy + 0.5 * gx) * 2.2, -0.35, 0.4) + 0.3 * p.noise(6, 6, 30))
    return p


def copper():
    # for what is too small to be painted: v is how far it faces down
    p = Panel('copper', -20, 20, -20, 20, 1.6)
    wear(p, COPPER, np.ones_like(p.U), 0.44 - 0.019 * p.V + 0.35 * p.noise(5, 5, 5))
    return p


def disc():
    p = Panel('disc', -25, 25, -25, 25, 1.7)
    r = np.hypot(p.U, p.V)
    face = -(p.V * 0.85 + p.U * 0.5) / np.maximum(r, 1)
    p.l += 0.03
    lacquer(p, r - 23.5, 6.5)
    for r0, w in ((20.2, 3.2), (4, 5.5)):
        d = (r - r0) / w
        wear(p, COPPER, smooth(1.2, 1, np.abs(d)), 0.46 + 0.34 * face * np.clip(d, -1, 1) + 0.4 * smooth(0.5, 0, np.abs(d)) * smooth(0.2, 1, face) + 0.3 * p.noise(4, 4, 31))
    wear(p, LACQUER, smooth(10, 12, r) * smooth(17.4, 16, r) * smooth(0.3, 1, face) * 0.4, 0.7)
    for i in range(8):
        a = i * math.pi / 4
        p.over.append((p.draw([leaf(9.6 * math.cos(a), 9.6 * math.sin(a), a, 6.4, 4)]), COPPER, 0.56 - 0.2 * math.sin(a)))
    return p


def dark():
    p = Panel('dark', -6, 6, -6, 6, 1.4)
    p.mat(np.ones_like(p.U), OXBLOOD, -0.36)
    return p


def build(look=None):
    L = [f() for f in (shaft, fold, vamp, sole, strap, knee, lame, hand, palm, thumb, sleeve, band, lace, bracer, couter, copper, disc, dark)]
    for p in L:
        if p.name in ('shaft', 'fold', 'sole', 'strap', 'sleeve', 'band', 'lace', 'bracer', 'couter'):
            p.pad = 20
            p.w, p.at = p.w + 40, (p.at[0] - 20 / p.k, p.at[1])
    # tallest first, along rows
    rows, box, y = [], {}, 0
    left = sorted(L, key=lambda p: -p.t)
    while left:
        x, tall, row = 0, left[0].t, []
        for p in list(left):
            if p in left and x + p.w <= WIDE:
                box[p.name] = [x, y, p.w, p.t, p.at[0], p.at[1], p.k]
                x += p.w + 1
                left.remove(p)
                # shorter ones go under each other while there is room
                under = y + p.t + 1
                for q in list(left):
                    if q.w <= p.w and under + q.t <= y + tall:
                        box[q.name] = [x - p.w - 1, under, q.w, q.t, q.at[0], q.at[1], q.k]
                        under += q.t + 1
                        left.remove(q)
        y += tall + 1
    high = (y + 7) // 8 * 8
    px = np.zeros((high, WIDE, 3), np.float32)
    px[:] = (40, 18, 20)
    for p in L:
        x, t = box[p.name][:2]
        px[t : t + p.t, x : x + p.w] = p.done()
    im = Image.fromarray(np.clip(px, 0, 255).astype(np.uint8))
    im.save(ROOT + '/art/gear/butcher.webp', quality=88, method=4)
    open(ROOT + '/tools/butcher.rgb', 'wb').write(im.tobytes())
    remember('butcher', {'size': [WIDE, high], 'box': box})
    print('butcher', WIDE, high, os.path.getsize(ROOT + '/art/gear/butcher.webp') // 1024, 'KB')
    if look:
        im.save(look)


if __name__ == '__main__':
    build(os.environ.get('LOOK'))
