"""The fallen weeping head (js/weeper.js), sculpted from distance fields after concept-art/props/turnaround_fallen_weeping_head.jpg.
One unit is one pixel of that painting: x to her left as you face her, Y down the picture, z out of her face.
This file holds the shape; tools/skin_weeper.py lays the painting on it and tools/weeper.mjs packs it."""
import numpy as np

CX, CZ, CB = 365., 1000., 1625.  # where her middle lies in the front view, z = 0 in the side view, her middle in the back view
f32 = np.float32
NOSTRILS = True


def tab(v, *pairs, soft=4):
    """a smooth curve through (at, value) pairs, held level past the ends"""
    from scipy.interpolate import PchipInterpolator
    p = np.array(pairs, float)
    k = tab.kept.get(pairs)
    if k is None:
        from scipy.ndimage import gaussian_filter1d
        t = np.linspace(p[0, 0] - 30, p[-1, 0] + 30, 1024)
        g = PchipInterpolator(p[:, 0], p[:, 1])(np.clip(t, p[0, 0], p[-1, 0]))
        k = tab.kept[pairs] = (t, gaussian_filter1d(g, soft / (t[1] - t[0]), mode='nearest'))
    return np.interp(v, *k).astype(f32)


tab.kept = {}
gau = lambda v, s: np.exp(-(v / s) ** 2)


def ss(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k / 4


smax = lambda a, b, k: -smin(-a, -b, k)


def ell(x, y, z, c, r, turn=None):
    x, y, z = x - c[0], y - c[1], z - c[2]
    if turn is not None:
        x, y, z = (turn[0][i] * x + turn[1][i] * y + turn[2][i] * z for i in range(3))
    a, b, c = r
    k0 = np.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2)
    k1 = np.sqrt((x / a / a) ** 2 + (y / b / b) ** 2 + (z / c / c) ** 2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def rot(ax, ay, az):
    ca, cb, cc, sa, sb, sc = np.cos(ax), np.cos(ay), np.cos(az), np.sin(ax), np.sin(ay), np.sin(az)
    X = np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]])
    Y = np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]])
    Z = np.array([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]])
    return Z @ Y @ X


def limb(x, y, z, A, B, ra, rb):
    A, B = np.array(A, f32), np.array(B, f32)
    d = B - A
    t = np.clip(((x - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / (d @ d), 0, 1)
    return np.sqrt((x - A[0] - d[0] * t) ** 2 + (y - A[1] - d[1] * t) ** 2 + (z - A[2] - d[2] * t) ** 2) - (ra + (rb - ra) * t)


# ---------- the face, as a relief on a rounded front ----------
def width(Y):
    return tab(Y, (540, 120), (600, 150), (660, 160), (720, 166), (780, 169), (820, 165), (860, 158), (900, 150), (945, 134), (970, 119), (995, 97), (1010, 76), (1020, 56), (1027, 38), (1032, 24))


def depth(Y):  # how far forward she comes in the middle, without her nose
    return tab(Y, (520, 200), (560, 215), (600, 226), (640, 233), (680, 240), (700, 240), (720, 235), (760, 226), (800, 221), (840, 221), (870, 224), (893, 226), (912, 219), (940, 213), (958, 208), (975, 212), (995, 210), (1008, 203), (1018, 190), (1026, 165), (1032, 130))


def middle(Y):  # and where her cheeks turn to the back: forward along the edge of the jaw
    return tab(Y, (860, 0), (900, 6), (945, 25), (995, 65), (1020, 105), (1032, 112))


FOLD = ((36, 752), (44, 742), (56, 730), (72, 720), (90, 716), (110, 723), (128, 742), (136, 752), (150, 760))
LASH = ((40, 749), (50, 751), (66, 754), (90, 758), (112, 757), (130, 753), (140, 751))


def relief(s, Y):
    """what stands out of the front of the face, and what is carved into it"""
    h = np.zeros_like(s)
    # nose
    top = tab(Y, (680, 0), (700, 2), (720, 6), (740, 15), (760, 24), (780, 34), (800, 42), (820, 49), (836, 53), (846, 53), (854, 46), (862, 30), (870, 14), (878, 5), (888, 0), soft=4)
    a = tab(Y, (690, 16), (720, 9), (750, 6), (790, 5), (815, 6), (835, 8), (850, 6), (870, 4))
    b = tab(Y, (690, 26), (720, 24), (750, 25), (790, 30), (820, 34), (840, 34), (870, 26))
    h += top * (1 - ss(0, 1, (s - a) / b))
    # brow, drawn up in the middle
    yb = tab(s, (18, 668), (30, 672), (45, 679), (68, 681), (90, 685), (108, 690), (136, 704), (152, 725), (170, 745))
    h += tab(s, (0, 0), (18, 1), (32, 6), (50, 7), (80, 6), (120, 5), (150, 3), (165, 0)) * np.where(Y < yb, gau(Y - yb, 19), gau(Y - yb, 11))
    h += 4 * gau(s - 27, 8) * gau(Y - 667, 15) - 3 * gau(s - 12, 9) * gau(Y - 664, 22)
    # the hollow of the eye: deep beside the nose, a full soft brow over its outer half
    fold = tab(s, *FOLD)
    under = ss(0, 1, (Y - yb + 2) / np.maximum(fold - yb + 4, 12)) ** tab(s, (40, .8), (90, 1.6), (130, 2.2))
    h -= tab(s, (12, 0), (26, 10), (38, 25), (52, 31), (70, 26), (95, 21), (112, 24), (128, 31), (142, 22), (156, 7), (166, 0)) * under * (1 - ss(738, 822, Y + .1 * (s - 60)))
    # the eye behind its closed lid: a round swelling, then the lid itself, which runs out to nothing at both corners
    lash = tab(s, *LASH, soft=2)
    h += 15 * np.exp(-1.5 * (((s - 86) / 46) ** 2 + ((Y - 744) / 37) ** 2))
    tall = np.maximum(lash - fold, 0)
    t = (Y - fold) / np.maximum(tall, 4)
    lid = ss(0, 40, tall)
    h += lid * np.where(Y < lash, 12 * ss(-.16, .62, t) - 2 * ss(.7, 1, t), 10 * (1 - ss(-1, 6, Y - lash)))
    h += np.minimum(tall / 25, 1) * (3 * gau(Y - lash - 13, 7) - 1.5 * gau(Y - lash - 3, 3))
    h -= 4 * gau(Y - 778 - (s - 60) * .12, 9) * ss(34, 50, s) * (1 - ss(90, 125, s))
    # cheek
    h += 9 * gau(s - 112, 42) * gau(Y - 800, 36)
    h -= 2.5 * gau(s - 62 - (Y - 850) * .35, 13) * ss(835, 862, Y) * (1 - ss(885, 925, Y))
    h -= 6 * gau(s - 108, 30) * gau(Y - 900, 34)
    # the mouth: a round muzzle, then the lips on it
    h -= 13 * gau(s - 62, 17) * gau(Y - 914, 16)
    line = tab(s, (0, 914), (8, 912), (24, 906.5), (40, 909), (56, 914), (64, 917))
    hi = tab(s, (0, 893), (6, 891), (13, 888.5), (22, 892), (40, 902), (56, 912), (62, 916))
    lo = tab(s, (0, 936), (20, 936), (34, 931), (48, 921), (58, 916), (64, 917))
    on = 1 - ss(46, 62, s)
    t = np.clip((Y - hi) / np.maximum(line - hi, 1), 0, 1)
    u = np.clip((Y - line) / np.maximum(lo - line, 1), 0, 1)
    h += on * np.where(Y < line, 7 * ss(-.3, .7, (Y - hi) / np.maximum(line - hi, 1)) * (1 - .35 * t ** 6), 0)
    h += on * np.where(Y >= line, 9 * np.sin(np.pi * np.clip(u * .82 + .14, 0, 1)) ** .8 * (1 - ss(.92, 1.25, (Y - line) / np.maximum(lo - line, 1))), 0)
    h -= (4 + 4 * gau(s, 60)) * gau(Y - line, 2.6) * (1 - ss(54, 66, s))
    h -= 4 * gau(s, 8) * ss(868, 878, Y) * (1 - ss(884, 893, Y))  # philtrum
    # under the lip, and the chin
    h -= 7 * gau(Y - 948, 9) * gau(s, 38)
    h += 7 * gau(Y - 982, 22) * gau(s, 34)
    return h


def face(x, Y, z):
    s = np.abs(x)
    W, D, m = width(Y), depth(Y), middle(Y)
    zz = z - relief(s, Y) * ss(.02, .4, (z - m) / (D - m)) - m
    fwd = D - m
    back = tab(Y, (860, 150), (920, 110), (980, 45), (1025, 25))
    dz = np.where(zz > 0, zz / fwd, zz / back)
    p = 2.15
    k = (np.abs(s / W) ** p + np.abs(dz) ** p + 1e-9) ** (1 / p)
    d = (k - 1) * np.minimum(W, fwd) * .9
    d = smax(d, (Y - 1029) * .9, 14)
    return smax(d, (520 - Y) * .8, 30)


def head(x, Y, z):
    s = np.abs(x)
    d = face(x, Y, z)
    # the ball of the nose, its wings, and what she breathes through
    d = smin(d, ell(s, Y, z, (0, 835, 246), (20, 18, 30)), 14)
    d = smin(d, ell(s, Y, z, (30, 843, 217), (14, 19, 22), rot(0, -.3, .12)), 10)
    return smax(d, -ell(s, Y, z, (22, 858, 236), (8, 6.5, 17), rot(.5, -.35, .35)), 5) if NOSTRILS else d


# ---------- ears, hair, neck ----------
def ear(x, Y, z):
    s = np.abs(x)
    q = rot(.16, .5, .12)
    d = ell(s, Y, z, (190, 822, -34), (13, 54, 34), q)
    d = smax(d, -ell(s, Y, z, (207, 815, -26), (12, 33, 17), q), 14)
    d = smin(d, ell(s, Y, z, (186, 862, -22), (13, 15, 15), q), 8)
    return d


ROLL = [((4, 534, 214), 17), ((44, 553, 213), 31), ((82, 562, 195), 38), ((118, 578, 163), 45), ((158, 618, 105), 55), ((184, 664, 48), 65),
        ((194, 703, -18), 70), ((190, 752, -74), 70), ((166, 800, -128), 70), ((128, 838, -172), 64), ((80, 852, -205), 58)]


def roll(x, Y, z):
    s = np.abs(x)
    d = np.full_like(s, 1e3)
    for (a, ra), (b, rb) in zip(ROLL, ROLL[1:]):
        d = smin(d, limb(s, Y, z, a, b, ra, rb), 6)
    return d


def crown(x, Y, z):
    c = -8 + .1 * (620 - Y)
    dy = Y - 622
    ry = np.where(dy < 0, 174, 235)
    p = 2.2
    k = (np.abs(x / 222) ** p + np.abs(dy / ry) ** p + np.abs((z - c) / 234) ** p + 1e-9) ** (1 / p)
    d = (k - 1) * 185
    d += 9 * gau(x, 15) * (1 - ss(520, 640, Y))  # the parting
    # combed to either side of it, in slow waves
    s = np.abs(x)
    a = np.arctan2(z - c, np.maximum(640 - Y, 1) + 30)
    f = a * 15 + .9 * np.sin(s * .045 + a * 2) + .25 * np.sin(s * .11 + a * 9)
    d -= (3.2 * (1 - np.abs(np.sin(f))) + 1.4 * np.sin(f * 2.3 + 1)) * ss(12, 60, s) * (1 - ss(560, 690, Y)) - 1
    return smax(d, (z - tab(Y, (500, 260), (540, 215), (590, 120), (620, 70), (900, 40))) * .8, 25)


def bun(x, Y, z):
    s = np.sqrt(x * x + 260)
    d = ell(s, Y, z, (45, 772, -232), (58, 58, 52))
    d = smin(d, ell(s, Y, z, (52, 850, -236), (55, 62, 55)), 14)
    d = smin(d, ell(s, Y, z, (38, 915, -205), (55, 42, 48)), 14)
    return smin(d, ell(s, Y, z, (0, 830, -200), (92, 105, 62)), 20)


def _facets():
    from scipy.interpolate import LinearNDInterpolator
    r = np.random.default_rng(12)
    g = np.array([(i * 74 + r.uniform(-24, 24) + 37 * (j % 2), j * 66 + r.uniform(-22, 22)) for i in range(-6, 7) for j in range(-6, 7)])
    return LinearNDInterpolator(g, r.uniform(-17, 17, len(g)), 0)


facets = _facets()


# the planes it broke along: a place on each, and which way it faces. The first goes right through, a column's whole thickness;
# the others knocked the near corners off, so that whoever stands before her sees into the break
SNAP = [((0, 1168, -40), (0, 1, -.3)), ((102, 1102, 70), (.6, .52, .6)), ((-50, 1158, 60), (-.24, .7, .67)), ((-165, 1092, -10), (-.72, .66, .2)), ((165, 1078, -60), (.86, .5, .06))]


def snapped(x, Y, z):
    """how far a place is outside what is left of the neck"""
    chips = facets(x, z).astype(f32)
    o = None
    for i, (p, n) in enumerate(SNAP):
        n = np.array(n) / np.linalg.norm(n)
        k = (x - p[0]) * n[0] + (Y - p[1]) * n[1] + (z - p[2]) * n[2] - chips * (1.5, 1.25, 1.25, 1, 1)[i]
        o = k if o is None else np.maximum(o, k)
    return o * .85


def neck(x, Y, z):
    s = np.abs(x)
    W = tab(Y, (860, 128), (940, 137), (1000, 138), (1040, 144), (1062, 158), (1082, 176), (1100, 188), (1130, 192))
    zf = tab(Y, (860, 60), (980, 95), (1025, 95), (1080, 90), (1130, 90), (1180, 96), (1230, 100))
    zb = tab(Y, (860, -120), (940, -153), (1020, -173), (1050, -194), (1078, -226), (1120, -245))
    c, D = (zf + zb) / 2, (zf - zb) / 2
    p = 2.1
    k = (np.abs(x / W) ** p + np.abs((z - c) / D) ** p + 1e-9) ** (1 / p)
    d = (k - 1) * np.minimum(W, D) * .9
    d = smax(d, (840 - Y) * .8, 30)
    return smax(d, snapped(x, Y, z), 1.2)


def marble(x, Y, z, parts=False):
    x, Y, z = (np.asarray(v, f32) for v in (x, Y, z))
    skin = smin(head(x, Y, z), neck(x, Y, z), 16)
    hair = smin(crown(x, Y, z), roll(x, Y, z), 9)
    hair = smin(hair, bun(x, Y, z), 8)
    e = ear(x, Y, z)
    if parts:
        return skin, hair, e
    return smin(smin(skin, e, 14), hair, 4)


# ---------- gold and iron: laid out on the painting itself, then lifted into depth ----------
TILT = .74  # the hoop leans forward: this much z for every step up the picture
lift = lambda s, Y: (590 - Y) * TILT + 12


class Metal:
    """corners with a normal, and the place on the painting they take their colour from: (view, X, Y)"""

    def __init__(self):
        self.p, self.n, self.t, self.i, self.k = [], [], [], [], 0

    def grid(self, P, N, T, close=False):
        """P, N: (rows, cols, 3), T: (rows, cols, 3)"""
        r, c = P.shape[:2]
        b = self.k
        self.p.append(P.reshape(-1, 3)), self.n.append(N.reshape(-1, 3)), self.t.append(T.reshape(-1, 3))
        self.k += r * c
        j, i = np.meshgrid(np.arange(c - 1), np.arange(r - 1))
        a = (b + i * c + j).ravel()
        q = np.concatenate([np.stack([a, a + 1, a + c + 1], 1), np.stack([a, a + c + 1, a + c], 1)])
        # turn every face the way its corners look
        AP, AN = P.reshape(-1, 3), N.reshape(-1, 3)
        l = q - b
        f = np.cross(AP[l[:, 1]] - AP[l[:, 0]], AP[l[:, 2]] - AP[l[:, 0]])
        flip = (f * AN[l].sum(1)).sum(1) < 0
        q[flip] = q[flip][:, [0, 2, 1]]
        self.i.append(q[np.linalg.norm(f, axis=1) > 1e-3])

    def done(self):
        n = np.concatenate(self.n)
        return np.concatenate(self.p), n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9), np.concatenate(self.t), np.concatenate(self.i)


def frames(P, up):
    d = np.gradient(P, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    a = np.cross(np.broadcast_to(up, d.shape), d)
    a /= np.linalg.norm(a, axis=1, keepdims=True)
    return d, a, np.cross(d, a)


HN = np.array([0, TILT, 1.]) / np.hypot(1, TILT)  # the way the hoop faces


def sweep(M, P, prof, pn, uv, up=HN, cap=False):
    """carries an outline [(across, out)] along P. pn: normals of the outline. uv(point on the line, across) -> painting"""
    d, a, b = frames(P, up)
    r, c = len(P), len(prof)
    prof, pn = np.array(prof, float), np.array(pn, float)
    if prof.ndim == 2:
        prof = np.broadcast_to(prof, (r, c, 2))
    Q = P[:, None] + a[:, None] * prof[..., :1] + b[:, None] * prof[..., 1:]
    N = a[:, None] * pn[None, :, :1] + b[:, None] * pn[None, :, 1:]
    M.grid(Q, N, uv(P, a, prof))


def hard(prof):
    """an outline with creases: every corner twice, each with the slope of its own side"""
    o, n = [], []
    for i in range(len(prof)):
        A, B = np.array(prof[i], float), np.array(prof[(i + 1) % len(prof)], float)
        e = B - A
        k = np.array([e[1], -e[0]]) / np.hypot(*e)
        if k @ (A + B) < 0:
            k = -k
        o += [A, B]
        n += [k, k]
    return np.array(o), np.array(n)


def spike(M, base, tip, w, back=0., blunt=False, uv=None, deep=.8):
    """a four-sided spike standing on `base`, given on the painting"""
    A, B = (np.array([q[0], q[1], lift(*q[:2]) if len(q) < 3 else q[2]], float) for q in (base, tip))
    d = (B - A) / np.linalg.norm(B - A)
    a = np.cross(HN, d)
    a /= np.linalg.norm(a)
    b = np.cross(d, a)
    k = [w * a, w * deep * b, -w * a, -w * deep * b]
    e = .72 if blunt else 0
    U = uv or (base, tip)
    ua, ub = np.array(U[0][:2], float), np.array(U[1][:2], float)
    ud = (ub - ua) / np.linalg.norm(ub - ua)
    un = np.array([-ud[1], ud[0]])
    for j in range(4):
        p, q = k[j], k[(j + 1) % 4]
        n = np.cross(p - q, d)
        n *= np.sign(n @ (p + q))
        su, sv = (.62 * w * np.array([1, 0, -1, 0]))[[j, (j + 1) % 4]]
        P = np.array([[A + p, A + q], [B + p * e, B + q * e]])
        T = np.array([[[0, *(ua + un * su)], [0, *(ua + un * sv)]], [[0, *(ub - ud * 5 + un * su * e)], [0, *(ub - ud * 5 + un * sv * e)]]])
        M.grid(P, np.broadcast_to(n, P.shape), T)
        if blunt and j < 2:
            c = B + d * w * .5 * (1 if j else -.3)
            M.grid(np.array([[B + p * e, B + q * e], [c, B + k[(j + 2) % 4] * e]]), np.broadcast_to(d, (2, 2, 3)), T[[1, 1]])


F = lambda x, y: (x / 3 + 130 - 365, y / 3 + 280)  # the places below were read off an enlargement
UPPER = [(775, 235), (779, 215), (760, 199), (738, 208), (731, 234), (745, 268), (782, 297), (832, 314), (872, 313), (892, 291), (890, 270), (874, 268)]
LOWER = [(765, 430), (777, 441), (764, 453), (744, 445), (737, 420), (755, 392), (792, 372), (842, 367), (892, 380), (925, 405), (928, 428)]
INNER = [(383, 519), (404, 519), (410, 500), (392, 480), (358, 477), (308, 495), (264, 540), (241, 590), (246, 612)]


def scroll(M, pts, r=3.1, mirror=False, sides=5):
    from scipy.interpolate import CubicSpline
    q = np.array([F(*p) for p in pts])
    if mirror:
        q[:, 0] = 2 * F(700, 0)[0] - q[:, 0]
    t = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    q = CubicSpline(t, q)(np.linspace(0, t[-1], 17))
    P = np.c_[q, lift(q[:, 0], q[:, 1])]
    a = np.linspace(0, 2 * np.pi, sides + 1)
    c = np.stack([np.cos(a), np.sin(a)], 1)
    w = r * (1 - .45 * np.abs(np.linspace(-1, 1, 17)) ** 3)
    w[[0, -1]] *= 1.35
    sweep(M, P, c[None] * w[:, None, None], c, lambda P, a, pr: np.concatenate([np.zeros((*pr.shape[:2], 1)), (P[:, None] + a[:, None] * pr[..., :1] * .4)[..., :2]], 2))


def bead(M, c, r, uv):
    a, b = np.meshgrid(np.linspace(0, 2 * np.pi, 9), np.linspace(0, np.pi, 6))
    n = np.stack([np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)], 2)
    M.grid(c + n * r, n, np.stack([np.full_like(a, uv[0]), uv[1] + n[..., 0] * r * .6, uv[2] + n[..., 1] * r * .6], 2))


def through(q, n, ends=0):
    """n places evenly along a smooth line through q"""
    from scipy.interpolate import CubicSpline
    q = np.array(q, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
    return CubicSpline(t, q)(np.linspace(0, t[-1], n))


# the hoop as it is painted, either side of the break
LEFT = [(-228, 668), (-230, 640), (-227, 600)] + [F(*q) for q in ((38, 860), (62, 765), (105, 670), (168, 583), (235, 493), (300, 437), (393, 392), (480, 360), (580, 341), (700, 335), (850, 338), (985, 362))]
RIGHT = [F(*q) for q in ((1195, 487), (1283, 566), (1350, 655), (1402, 755), (1432, 860))] + [(247, 610), (243, 650), (236, 690)]


def hoop(M, q, n, ends=(False, False)):
    q = through(q, n)
    P = np.c_[q, lift(q[:, 0], q[:, 1])]
    # flat gold with a ridge along the middle of its face, as wide on the picture as it is painted
    o, k = hard([(8.6, -5), (8.6, 4), (0, 8), (-8.6, 4), (-8.6, -5)])
    T = lambda P, A, pr: np.concatenate([np.zeros((*pr.shape[:2], 1)), (P[:, None] + A[:, None] * pr[..., :1] * .72)[..., :2]], 2)
    sweep(M, P, o, k, T)
    d, A, b = frames(P, HN)
    for e, s in ((0, -1), (-1, 1)):
        if not ends[e]:
            continue
        # torn across: two horns and a notch
        rim = [P[e] + A[e] * u + b[e] * v for u, v in ((8.6, -5), (8.6, 4), (0, 8), (-8.6, 4), (-8.6, -5), (0, -5))]
        q = [r + d[e] * s * w for r, w in zip(rim, (0, 9, -4, 15, 3, -2))]
        t = np.r_[0, (P[e] - d[e] * s * 9)[:2]]
        for j in range(6):
            m = (j + 1) % 6
            G = np.array([[rim[j], rim[m]], [q[j], q[m]]])
            M.grid(G, np.broadcast_to(rim[j] + rim[m] - 2 * P[e], G.shape), np.broadcast_to(t, G.shape))
            G = np.array([[q[j], q[m]], [P[e] - d[e] * s * 3] * 2])
            M.grid(G, np.broadcast_to(d[e] * s, G.shape), np.broadcast_to(t, G.shape))


# leaves: root, tip and width on the enlarged side view, and how far from her middle root and tip are
LEAVES = [((812, 545), (921, 368), 76, 166, 122), ((800, 568), (970, 583), 62, 178, 122), ((712, 592), (788, 438), 68, 196, 186), ((655, 658), (818, 668), 74, 212, 190),
          ((528, 694), (610, 505), 82, 224, 244), ((408, 780), (582, 793), 72, 212, 246), ((362, 792), (432, 605), 78, 202, 220), ((275, 897), (412, 922), 66, 164, 226), ((258, 884), (304, 710), 62, 157, 186)]
STEM = [(112, 517, 172), (140, 535, 140), (180, 566, 80), (203, 592, 30), (222, 625, -40), (220, 655, -90), (207, 684, -140), (178, 718, -180), (140, 742, -205), (100, 752, -225), (56, 750, -240)]
STEMPIC = [(905, 497), (880, 512), (812, 548), (712, 596), (620, 650), (530, 698), (445, 748), (365, 797), (290, 868), (225, 922), (200, 940)]
SD = lambda x, y: (x / 2 + 680 - 1000, y / 2 + 280)


def clear(F, P, off, both=False, rounds=8):
    """moves points off her surface until they stand `off` away from it (or, with both, exactly there)"""
    P = P.astype(f32).copy()
    e = np.eye(3, dtype=f32) * 3
    for _ in range(rounds):
        g = np.stack([F(*(P + e[a]).T) - F(*(P - e[a]).T) for a in range(3)], 1)
        g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-6
        k = off - F(*P.T)
        P += g * (k if both else np.maximum(k, 0))[:, None]
    return P.astype(float)


def wreath(M, side, F):
    S = through(STEM, 26)
    P = clear(F, S, 5, both=True)
    P = np.stack([np.convolve(np.pad(P[:, a], 2, mode='edge'), np.ones(5) / 5, 'valid') for a in range(3)], 1)
    uv = through([SD(*q) for q in STEMPIC], 26)
    d, _, _ = frames(P, np.array([1., 0, 0]))
    out = P - np.array([0, 640, -20.])
    a = np.linspace(0, 2 * np.pi, 7)
    c = np.stack([np.cos(a), np.sin(a)], 1)
    A = np.cross(out, d)
    A /= np.linalg.norm(A, axis=1, keepdims=True)
    B = np.cross(d, A)
    w = np.interp(np.arange(26), [0, 4, 20, 25], [4, 6.2, 6.2, 5])[:, None, None]
    un = np.gradient(uv, axis=0)
    un = np.stack([-un[:, 1], un[:, 0]], 1) / np.linalg.norm(un, axis=1, keepdims=True)
    flip = np.array([side, 1, 1.])
    N = A[:, None] * c[None, :, :1] + B[:, None] * c[None, :, 1:]
    M.grid((P[:, None] + N * w) * flip, N * flip, np.concatenate([np.ones((26, 7, 1)), uv[:, None] + un[:, None] * c[None, :, :1] * 3], 2))
    u = np.array([0, .12, .3, .5, .7, .87, 1.])
    v = np.array([-1, -.55, 0, .55, 1])
    prof = np.array([.14, .5, .95, 1., .74, .4, 0])
    arch = np.sin(np.pi * u ** .8)[:, None]
    for li, (b, tip, wd, s0, s1) in enumerate(LEAVES):
        pb, pt = np.array(SD(*b)), np.array(SD(*tip))
        R, T = np.array([s0, pb[1], pb[0]]), np.array([s1, pt[1], pt[0]])
        # it springs from the stem, and arches over whatever lock of hair lies between root and tip
        T = clear(F, T[None], 13 + 30 * ss(-120, 60, T[2] + (0, 14)[li % 2]))[0]  # the ones by her brow stand up from her hair
        H = clear(F, (R + T)[None] / 2, 11)[0]
        R = clear(F, R[None], 4, both=True)[0]
        d = T - R
        L = np.linalg.norm(d)
        d /= L
        H = H - R - d * ((H - R) @ d)  # how far the middle has to bow out
        o = (R + T) / 2 - np.array([0, 640 + 40 * (li % 2), -20])
        o[1] *= .4
        o[2] += 95 * ss(-120, 60, (R + T)[2] / 2)  # those by her brow turn their faces to whoever stands before her
        a = np.cross(o, d)
        a /= np.linalg.norm(a)
        o = np.cross(d, a)
        w = wd / 4 * prof
        G = R + d * L * u[:, None, None] + H * (4 * u * (1 - u))[:, None, None] + a * (w[:, None] * v[None])[..., None]
        # hollow either side of the rib, its edges turned up
        G = G + o * (3 * np.sin(np.pi * u)[:, None] + 4.5 * np.abs(v) * arch)[..., None]
        G = G + o * np.clip(3 - F(*G.reshape(-1, 3).astype(f32).T).min(), 0, 14)
        pd = pt - pb
        pl = np.hypot(*pd)
        pd /= pl
        pn = np.array([-pd[1], pd[0]]) * np.sign(np.array([-pd[1], pd[0]]) @ np.array([a[2], a[1]]))
        t = pb + (pd * pl * (.05 + .88 * u[:, None]))[:, None] + pn * (w[:, None] * v[None] * .84)[..., None]
        N = np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1))
        N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-6)
        N[-1] = N[-2].mean(0)
        N *= np.sign((N @ o).sum())
        t = np.concatenate([np.ones((7, 5, 1)), t], 2)
        for f in (1, -1):
            g = G - (0 if f > 0 else 3.2) * o * ((1 - np.abs(v) ** 4) * np.sin(np.pi * np.clip(u, .06, .96))[:, None])[..., None]
            M.grid(g * flip, N * f * flip, t)


def band(M, front_z):
    s = np.linspace(-128, 128, 33)
    Y = tab(np.abs(s), (0, 498), (40, 500), (75, 505), (105, 514), (128, 524), soft=6)
    h = tab(np.abs(s), (0, 15.5), (75, 14), (105, 12.5), (128, 9), soft=6)
    P = np.c_[s, Y, front_z(s, Y) + 3]
    o, k = hard([(-1, -5), (-1, 5.5), (-.8, 7), (-.7, 4), (.7, 4), (.8, 7), (1, 5.5), (1, -5)])
    pr = np.broadcast_to(o, (len(s), len(o), 2)) * np.stack([h, np.ones_like(h)], 1)[:, None]
    sweep(M, P, pr, k, lambda P, A, pr: np.concatenate([np.zeros((*pr.shape[:2], 1)), (P[:, None] + A[:, None] * pr[..., :1] * .9)[..., :2]], 2), up=np.array([0, -.25, 1.]))


def metal(front_z, back_z, F3):
    M = Metal()
    hoop(M, LEFT, 38, ends=(False, True))
    hoop(M, RIGHT, 20, ends=(True, False))
    c = F(700, 335)
    spike(M, c, F(700, 33), 12.5, uv=(c, F(700, 130)))
    spike(M, c, F(700, 400), 11)  # the lower half swells once more before its point
    spike(M, F(700, 402), F(700, 500), 12)
    spike(M, F(700, 402), F(700, 330), 12)
    for m in (False, True):
        scroll(M, UPPER, mirror=m)
        scroll(M, LOWER, mirror=m, r=2.8)
    scroll(M, INNER, r=2.8)
    b = F(248, 455)
    bead(M, np.array([*b, lift(*b)]), 6.5, (0, *b))
    for at, tip, inner, w, blunt in ((F(393, 397), F(268, 146), F(490, 590), 9.5, 0), (F(168, 583), F(22, 463), F(262, 665), 8, 0), (F(1283, 563), F(1345, 482), F(1150, 730), 9, 1), (F(1418, 762), F(1577, 689), F(1300, 826), 7.5, 0)):
        spike(M, at, tip, w, blunt=blunt)
        spike(M, at, inner, w, blunt=True)
    for at, tip, inn in (((-228, 622), (-327, 621), (-180, 620)), ((-224, 684), (-300, 722), (-190, 665))):
        spike(M, at, tip, 8, uv=(F(168, 583), F(22, 463)))
        spike(M, at, inn, 8, blunt=True, uv=(F(168, 583), F(230, 638)))
    # snapped off short: one on her crown and two at the back
    for s, Y, h in ((70, 476, 34),):
        z = front_z(np.array([s]), np.array([Y]))[0]
        spike(M, (s, Y + 6, z - 14), (s + 5, Y - h, z - 6), 5.5, blunt=True, uv=(F(908, 575), F(935, 490)))
    for s in (-131, 129):
        z = back_z(np.array([s]), np.array([738.]))[0]
        spike(M, (s, 752, z + 2), (s * .94, 690, z - 6), 7.5, blunt=True, uv=(F(908, 575), F(935, 490)))
    band(M, front_z)
    for side in (-1, 1):
        wreath(M, side, F3)
    return M.done()


# ---------- how she lies: metres on the floor of the hall, y up, z towards whoever looks at her ----------
LAY = dict(turn=.05, back=-.5, over=.93, size=.58, up=1.54)


def lie(P, N=None):
    """from the picture (Y down, 100 to a unit) to the floor. Gives the normals too, when asked"""
    c, s = np.cos, np.sin
    a, b, o = LAY['turn'], LAY['back'], LAY['over']
    R = np.array([[c(a), 0, s(a)], [0, 1, 0], [-s(a), 0, c(a)]]) @ np.array([[1, 0, 0], [0, c(b), -s(b)], [0, s(b), c(b)]]) @ np.array([[c(o), -s(o), 0], [s(o), c(o), 0], [0, 0, 1]])
    if N is not None:
        return (N * [1, -1, 1]) @ R.T
    return ((P - [0, 800, 0]) * [.01, -.01, .01] * LAY['size']) @ R.T + [0, LAY['up'], 0]


def rock(rng, r):
    """a split block of marble: broad faces, worn edges. Returns its triangles, each with corners of its own, and whether it is an edge"""
    from scipy.spatial import HalfspaceIntersection, ConvexHull
    axes = np.r_[np.eye(3), -np.eye(3)] + rng.normal(0, .2, (6, 3))
    cuts = rng.normal(size=(6 if r > .2 else 3, 3))
    n = np.r_[axes, cuts]
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    d = np.r_[rng.uniform(.62, .95, 6) * [1, .8, 1, 1, .8, 1], rng.uniform(.82, 1.02, len(cuts))]
    q = HalfspaceIntersection(np.c_[n, -d], np.zeros(3)).intersections
    inner = []
    for m, e in zip(n, d):  # every face drawn in a little; the gaps between them are the worn edges
        f = q[np.abs(q @ m - e) < 1e-6]
        if len(f) > 2:
            k = f.mean(0)
            w = np.linalg.norm(f - k, axis=1, keepdims=True)
            inner.append(k + (f - k) * np.clip(1 - .075 / w, .5, 1))
    q = np.concatenate(inner)
    h = ConvexHull(q)
    T, m = q[h.simplices], h.equations[:, :3]
    f = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])
    turn = (f * m).sum(1) < 0
    T[turn] = T[turn][:, [0, 2, 1]]
    return T * r, m, (m @ n.T).max(1) < .999


# where the pieces of her shoulders lie: x, z, how large, how far sunk
ROCKS = [(-1.22, .62, .46, .1), (-.62, 1.12, .4, .08), (-.98, 1.3, .2, .05), (-.12, 1.36, .2, .05), (1.8, .66, .36, .2), (1.5, 1.42, .24, .11), (1.98, -.35, .3, .15), (-1.72, .98, .17, .04), (.82, 1.66, .15, .03),
         (-1.55, 1.62, .085, .02), (.12, 1.85, .07, .01), (1.1, 1.98, .08, .02), (2.12, 1.4, .1, .02), (-2.1, .35, .1, .02), (1.75, 1.95, .055, .01), (-1.15, 1.85, .05, .01), (2.35, .3, .07, .01), (-2.25, 1.15, .06, .01)]


def rubble():
    """what broke off with her: p, n (metres on the floor), t (which patch: 0 the painting's gold, 2 its stone; X, Y) and i"""
    rng = np.random.default_rng(11)
    p, n, t, c = [], [], [], []
    for x, z, r, sunk in ROCKS:
        T, m, edge = rock(rng, r)
        T = T @ rot(*rng.uniform(-.25, .25, 1), rng.uniform(0, 6.3), rng.uniform(-.25, .25)).T
        m = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])
        m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-12
        T = T + [x * 1.05, -T[..., 1].min() - sunk, z * 1.05]
        for q, k, e in zip(T, m, edge):
            a = np.cross(k, [.3, 1, .2])
            a /= np.linalg.norm(a)
            b = np.cross(k, a)
            uv = np.stack([(q - T.mean((0, 1))) @ a, (q - T.mean((0, 1))) @ b], 1) * min(150, 52 / r)
            home = np.array([1635, 1152]) + np.array([np.sin(k @ [9, 5, 7]) * 95, np.cos(k @ [4, 8, 3]) * 12])
            p.append(q), n.append(np.repeat(k[None], 3, 0)), t.append(np.c_[np.full(3, 2), (home + uv).clip([1474, 1092], [1796, 1212])])
            c.append((.5 + .5 * ss(-.02, .3, q[:, 1])) * (1 if e else .9))
    k = sum(map(len, p))
    out = [np.concatenate(p), np.concatenate(n), np.concatenate(t), np.arange(k).reshape(-1, 3), np.concatenate(c)]
    # a length of the hoop with one of its flowers, thrown clear and lying flat
    M = Metal()
    hoop(M, LEFT[6:12], 16, ends=(True, True))
    mid = through(LEFT[6:12], 3)[1]
    out_ = mid - np.array([0, 640])
    out_ /= np.hypot(*out_)
    side = np.array([-out_[1], out_[0]])
    for d, l, w in ((out_, 34, 8), (-out_, 24, 7), (out_ * .6 + side * .8, 22, 4.5), (out_ * .6 - side * .8, 22, 4.5)):
        spike(M, mid, mid + d * l, w, uv=(F(575, 342), F(660, 336)))
    P, N, T, I = M.done()
    e = np.array([1., 0, 0]), np.cross(HN, [1., 0, 0]), HN
    m0 = np.array([*mid, lift(*mid)])
    turn = lambda v: np.stack([v @ e[0] * .82 + v @ e[1] * .57, v @ e[2], -(v @ e[0]) * .57 + v @ e[1] * .82], 1)
    Q, N = turn(P - m0) * .0062, turn(N)
    Q[:, 1] += .055 + .1 * (Q[:, 0] + .25)  # one end up on a chip of stone
    out[3] = np.concatenate([out[3], I + k])
    for j, v in ((0, Q + [-.62, 0, 2.02]), (1, N), (2, T), (4, .55 + .45 * ss(-.02, .14, Q[:, 1]))):
        out[j] = np.concatenate([out[j], v])
    return out
