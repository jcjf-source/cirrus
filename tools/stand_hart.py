"""The blindfolded hart, after concept-art/props/turnaround_statue_hart.jpg: python tools/stand_hart.py [look out.jpg]
Its left legs (x > 0, nearest in the side view) stand as painted; the right ones are the same legs moved along by ROW, as the painting has them behind.
Two views are made up out of the painted ones: its other side (the side view turned round, its near legs moved to where the far ones stand)
and its back from above (the side view laid over it), which is what the game sees most of."""
import sys
import cv2
import numpy as np
from weeper import tab
from statue_kit import BACK, FRONT, LEFT, NIGHT, RIGHT, TOP, Statue, View, ell, gau, limb, smax, smin, ss, tube

MID = 1084  # the column of the side view that is z = 0
C = lambda c: MID - c
# how much further to the right of the side view the far legs are than the near ones, by row
FORE = ((975, 0), (1005, 12), (1050, 28), (1100, 40), (1150, 46), (1200, 53), (1280, 66), (1356, 71))
HIND = ((975, 0), (1010, -25), (1060, -58), (1120, -80), (1160, -98), (1215, -119), (1267, -137), (1310, -158), (1356, -160))


def slab(u, v, a, b):
    k = np.sqrt((u / a) ** 2 + (v / b) ** 2) + 1e-6
    return (k - 1) * np.minimum(a, b) * .95


def legs(x, Y, z):
    """fore and hind, both sides. The numbers are middles and half widths, read off the page row by row"""
    s, far, c = np.abs(x), x < 0, MID - z
    q = c - np.where(far, tab(Y, *FORE), 0)
    a = slab(s - tab(Y, (900, 66), (1000, 64), (1050, 59), (1100, 53), (1140, 52), (1200, 49), (1280, 51), (1352, 56)),
             q - tab(Y, (960, 903), (1000, 903), (1050, 901), (1100, 897), (1140, 892), (1180, 891), (1230, 888), (1280, 885), (1305, 878), (1325, 870), (1352, 857)),
             tab(Y, (900, 40), (960, 36), (1000, 31), (1050, 29), (1100, 25), (1140, 24), (1180, 17), (1230, 17), (1280, 20), (1300, 20), (1320, 23), (1352, 28)),
             tab(Y, (900, 44), (960, 48), (1000, 42), (1050, 34), (1100, 26), (1140, 25), (1180, 19), (1230, 17), (1280, 20), (1305, 20), (1325, 26), (1352, 33)))
    q = c - np.where(far, tab(Y, *HIND), 0)
    b = slab(s - tab(Y, (880, 62), (950, 64), (1000, 63), (1050, 61), (1100, 55), (1150, 55), (1200, 57), (1250, 62), (1300, 67), (1352, 73)),
             q - tab(Y, (880, 1258), (960, 1265), (1000, 1273), (1050, 1310), (1090, 1345), (1120, 1359), (1150, 1364), (1200, 1369), (1250, 1373), (1290, 1375), (1320, 1360), (1352, 1350)),
             tab(Y, (880, 48), (950, 54), (1000, 46), (1050, 35), (1100, 26), (1150, 22), (1200, 18), (1250, 19), (1300, 22), (1352, 26)),
             tab(Y, (880, 62), (940, 74), (1000, 60), (1050, 52), (1090, 41), (1120, 30), (1150, 22), (1200, 18), (1250, 20), (1290, 23), (1320, 26), (1352, 30))) * .85
    return smax(a, 915 - Y, 40), smax(b, 895 - Y, 40)


def ear(s, Y, z):
    o, tip = np.array([62, 566, 268.]), np.array([136, 514, 236.])
    u = (tip - o) / np.linalg.norm(tip - o)
    n = np.array([.35, .05, 1.])  # it listens forwards and a little out
    n -= u * (n @ u)
    n /= np.linalg.norm(n)
    w = np.cross(n, u)
    p = [s - o[0], Y - o[1], z - o[2]]
    a, b, c = (sum(p[i] * k[i] for i in range(3)) for k in (u, n, w))
    t = np.clip(a / np.linalg.norm(tip - o), 0, 1)
    half = 31 * np.sin(np.pi * np.clip(t * .8 + .17, 0, 1)) ** .75 * (1 - .25 * t) + 1
    b = b + 7 - (c / half) ** 2 * 8 * (np.abs(c) < half)  # hollow
    return np.maximum(slab(b, c, 8, half), np.abs(a - 46) - 50)


def body(x, Y, z):
    s = np.abs(x)
    d = ell(s, Y, z, (0, 850, 170), (112, 155, 135))
    d = smin(d, ell(s, Y, z, (0, 870, 40), (108, 150, 240)), 40)
    d = smin(d, ell(s, Y, z, (0, 848, -160), (118, 140, 118)), 40)
    d = smin(d, ell(s, Y, z, (56, 915, -172), (66, 120, 92)), 30)
    d = smin(d, ell(s, Y, z, (62, 900, 190), (52, 92, 72)), 24)  # shoulders
    # neck and mane
    d = smin(d, limb(s, Y, z, (0, 620, 290), (0, 790, 215), 58, 94), 36)
    d = smin(d, limb(s, Y, z, (0, 690, 292), (0, 790, 286), 66, 80), 24)
    d = smin(d, ell(s, Y, z, (0, 825, 312), (66, 84, 54)), 14)
    d = smin(d, ell(s, Y, z, (0, 905, 236), (86, 108, 64)), 30)  # breast
    return d


def cloth(x, Y, z):
    s = np.abs(x)
    y = Y - tab(z, (C(1155), 6), (C(1060), 17), (C(965), -4))
    X = tab(y, (700, 0), (712, 20), (718, 45), (732, 76), (760, 108), (800, 127), (850, 137), (900, 143), (925, 143), (942, 137), (1000, 134), (1060, 131), (1130, 127), soft=3)
    out = np.maximum(s - X, 0) * .8 + np.minimum(s - X, 0) * .6
    d = np.maximum(out, 712 - y)
    d = np.maximum(d, np.where(Y > 990, X - 25 - s, -99))
    return smax(d, np.abs(z - C(1058)) - 98, 6)


def head(x, Y, z):
    s = np.abs(x)
    d = ell(s, Y, z, (0, 588, 306), (59, 60, 74))
    d = smin(d, limb(s, Y, z, (0, 612, 345), (0, 648, 424), 47, 28), 26)
    d = smin(d, ell(s, Y, z, (0, 640, 330), (48, 44, 70)), 20)
    d = smin(d, limb(s, Y, z, (0, 655, 380), (0, 664, 424), 28, 17), 12)
    d = smin(d, limb(s, Y, z, (16, 640, 440), (16, 646, 442), 12, 10), 8)
    d = smin(d, limb(s, Y, z, (40, 540, 306), (40, 526, 308), 25, 22), 12)  # what the antlers grow from
    k = Y - 592 - (300 - z) * .06
    d = np.minimum(d, smax(ell(s, Y, z, (0, 592, 306), (68, 62, 86)), np.abs(k) - 23, 6))  # the blindfold
    d = smin(d, limb(x, Y, z, (30, 580, 226), (46, 592, 238), 13, 14), 6)  # its knot
    xm = tab(Y, (590, 50), (650, 71), (700, 82), (780, 87))
    ends = smax(np.abs(s - xm) - 12, np.abs(z - tab(Y, (600, C(842)), (700, C(850)), (780, C(838)))) - tab(Y, (600, 18), (680, 35), (735, 34), (780, 20)), 5)
    d = np.minimum(d, smax(ends, np.abs(Y - 690) - 90, 5))
    return np.minimum(d, ear(s, Y, z))


def hart(x, Y, z):
    s = np.abs(x)
    d = body(x, Y, z)
    fore, hind = legs(x, Y, z)
    d = smin(smin(d, fore, 26), hind, 26)
    d = smin(d, head(x, Y, z), 8)
    tail = smin(limb(x * .78, Y, z, (0, 758, -232), (0, 805, -282), 22, 27), limb(x * .78, Y, z, (0, 805, -282), (0, 884, -318), 27, 9), 12)
    d = smin(d, tail, 8)
    d = smin(d, limb(s, Y, z, (92, 800, C(868)), (0, 905, C(790)), 13, 18), 8)  # the collar
    d = np.minimum(d, limb(s, Y, z, (0, 920, C(790)), (0, 988, C(791)), 9, 6))
    d = np.minimum(d, cloth(x, Y, z))
    return smax(d, Y - 1356, 3)


# ---------- the views ----------
class Front(View):
    """its hind legs are painted smaller, further off: they are not cut to that"""
    def cut(s, x, Y, z, m=1):
        return np.where((Y > 925) & (z < -90), -40, super().cut(x, Y, z, m))


class Back(View):
    def cut(s, x, Y, z, m=1):
        return np.where((Y > 925) & (z > -90), -40, super().cut(x, Y, z, m))


# the legs of the side view, on the page
NEARF = [(845, 940), (950, 940), (947, 995), (936, 1045), (922, 1110), (916, 1180), (910, 1240), (908, 1316), (900, 1370), (800, 1370), (800, 1300), (850, 1200)]
NEARH = [(1185, 940), (1360, 940), (1360, 1030), (1420, 1080), (1420, 1370), (1315, 1370), (1325, 1200), (1328, 1130), (1300, 1090), (1255, 1052), (1215, 1015)]
BOTH = [(800, 1022), (964, 1022), (964, 1100), (1000, 1160), (1100, 1160), (1160, 1012), (1190, 985), (1420, 985), (1420, 1380), (800, 1380)]


def mask(page, *polys):
    m = np.zeros(page.shape[:2], np.uint8)
    for p in polys:
        cv2.fillPoly(m, [np.array(p, np.int32)], 1)
    return m > 0


def solid(page):
    return np.abs(page.astype(int) - NIGHT).max(2) >= 15


class Side(View):
    """the far legs are drawn out to the same ground as the near ones"""
    def cut(s, x, Y, z, m=1):
        return np.where(x > 0, super().cut(x, Y, z, m), -40)

    def open(s, page):
        yy, xx = np.mgrid[:page.shape[0], :page.shape[1]].astype(np.float32)
        near = mask(page, NEARF, NEARH) & solid(page)
        lone = page.copy()
        lone[near] = NIGHT
        long = cv2.remap(lone, xx, np.where(yy > 1040, 1040 + (yy - 1040) * (1336 - 1040) / (1355 - 1040), yy).astype(np.float32), cv2.INTER_LINEAR)
        low = mask(page, BOTH) & (yy > 1040) & ~near
        o = page.copy()
        o[low] = long[low]
        super().open(o)


class Other(View):
    """its right side, which nobody painted: the left one turned round, and its legs moved along"""
    def cut(s, x, Y, z, m=1):
        return np.where(x <= 0, super().cut(x, Y, z, m), -40)

    def open(s, page):
        yy, xx = np.mgrid[:page.shape[0], :page.shape[1]].astype(np.float32)
        o = page.copy()
        near, low = mask(page, NEARF, NEARH) & solid(page), mask(page, BOTH) & (yy > 1018)
        o[low] = np.where(near[..., None], page * (1 - .28 * ss(1018, 1080, yy))[..., None], NIGHT)[low].astype(np.uint8)
        for poly, by in ((NEARF, FORE), (NEARH, HIND)):
            own = (mask(page, poly) & solid(page)).astype(np.uint8)
            mx = (xx - tab(yy[:, 0], *by)[:, None]).astype(np.float32)
            a, m = cv2.remap(page, mx, yy, cv2.INTER_LINEAR), cv2.remap(own, mx, yy, cv2.INTER_NEAREST) > 0
            m &= (yy > 985) & (mask(page, BOTH) | (yy < 1022))
            o[m] = a[m]
        s.flipped = o
        super().open(o[:, ::-1])


class Above(View):
    """from above: what the side view shows just under the ridge of its back, laid over the ridge"""
    def open(s, page):
        x0, y0, w, h = s.box
        X, Z = np.meshgrid(np.arange(0, w, 2.) + x0 - s.mid, np.arange(0, h, 2.) + y0 - s.row)
        X, Z = X.astype(np.float32), Z.astype(np.float32)
        Y, hit = np.full(X.shape, 560, np.float32), np.zeros(X.shape, bool)
        for _ in range(80):
            d = hart(X, Y, Z)
            hit |= d < 1
            Y = np.where(hit, Y, Y + np.maximum(d, 1) * .8)
        ridge = Y[:, np.abs(X[0]).argmin()][:, None]
        top = (solid(page)[640:900].argmax(0) + 640)[(MID - Z[:, :1]).astype(int)]  # where the painted back begins
        row = np.maximum(Y, top) + 9 + .3 * np.abs(X) * (Y - ridge < 60)
        im = cv2.remap(page, (MID - Z).astype(np.float32), row.astype(np.float32), cv2.INTER_LINEAR)
        im[~hit | (Y > 860)] = NIGHT
        s.rgb = cv2.resize(im, (w, h), interpolation=cv2.INTER_LINEAR)
        s.sil = cv2.resize((hit & (Y < 860)).astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0
        s.sil &= np.abs(s.rgb.astype(int) - NIGHT).max(2) > 20
        s.sil[-6:] = False
        s.away, s.gone = np.zeros((h, w), np.float32), np.zeros((h, w), bool)


class Hart(Statue):
    def kept(s, name, make):
        """the view from above is no painting: it colours, but nothing is carved after it"""
        if name == 'carve_above':
            return np.zeros(s.views['above'].sil.shape)
        o = super().kept(name, make)
        # the dark seams beside the saddlecloth are no slopes, and a wet nose is not a hole
        if name in ('carve_side', 'carve_other'):
            v = s.views[name[6:]]
            col = np.arange(o.shape[1]) + v.box[0]
            col = col if name == 'carve_side' else WIDE - col
            return o * (1 - np.maximum(gau(col - 948, 20), gau(col - 1168, 20)))
        if name == 'carve_front':
            y, x = np.mgrid[:o.shape[0], :o.shape[1]]
            return o * (1 - .75 * gau(np.hypot((x + 185 - 342) / 60, (y + 500 - 655) / 48), 1))
        return o


WIDE = 2720
S = Hart('hart', 'concept-art/props/turnaround_statue_hart.jpg', floor=1356, tall_px=648, tall=1.55, views=dict(
    front=Front(FRONT, (185, 500, 316, 872), 342),
    side=Side(LEFT, (612, 500, 812, 872), MID),
    back=Back(BACK, (1520, 500, 312, 872), 1675),
    other=Other(RIGHT, (WIDE - 1424, 500, 812, 872), WIDE - MID),
    above=Above(TOP, (0, 0, 300, 526), 150, row=340, trim=False)))


# ---------- antlers and what hangs in them ----------
SIDEBOX, FRONTBOX = (680, 200, 422, 345), (426, 230, 104, 150)


def curve(P, step):
    """a smooth line through a few places, with a place every `step` or so"""
    from scipy.interpolate import PchipInterpolator
    P = np.asarray(P, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1))]
    return PchipInterpolator(t, P)(np.linspace(0, t[-1], max(3, int(round(t[-1] / step)) + 1)))


def bar(P, r, n, page, box, half=None, close=False, across=None, **more):
    """a tube with a strip of the page wrapped round it, before and behind alike.
    page: the middle of that strip, a place for each of P; half: how wide it is to each side.
    across: (dx, dY of the page) => which way that is out in the world, for a tube that lies as it was painted"""
    m = tube(P, r, n, close=close, cap=False)
    page = np.asarray(page, float)
    d = np.gradient(page, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    d = np.stack([-d[:, 1], d[:, 0]], 1)
    if across is None:
        over = np.tile(np.cos(2 * np.pi * np.arange(n + 1) / n), (len(page), 1))
    else:
        over = (m['n'].reshape(len(page), n + 1, 3) * across(*d.T)[:, None]).sum(2)
    half = np.broadcast_to(r if half is None else half, (len(page),))
    t = page[:, None] + d[:, None] * (over * half[:, None] * .75)[..., None]
    return dict(m, t=t.reshape(-1, 2), box=box, **more)


HALF = 2 ** -.5
BESIDE, BEFORE = lambda u, v: np.stack([0 * u, v, -u], 1), lambda u, v: np.stack([u, v, 0 * u], 1)  # how the side view lies, and the front view
ASKEW = lambda u, v: np.stack([u * HALF, v, -u * HALF], 1)  # halfway: a tine then shows both its edges to the front as well as to the side


def flip(m):
    m = dict(m, p=np.asarray(m['p']) * [-1, 1, 1], n=np.asarray(m['n']) * [-1, 1, 1])
    return m


def blade(P, x, box, thin=.4, n=6, step=9, **more):
    """a flat piece of ironwork as the side view shows it: P: column, row, half width, in a sheet that stands at x(column)"""
    q = curve(P, step) if step else np.array(P, float)
    c = q[:, 0]
    m = bar(np.c_[x(c), q[:, 1], C(c)], q[:, 2], n, q[:, :2], box, across=BESIDE, **more)
    k = x(1001.) - x(1000.)
    w = np.array([1, 0, k]) / np.hypot(1, k)  # straight through the sheet
    o = np.repeat(np.c_[x(c), q[:, 1], C(c)], n + 1, 0)
    e = m['p'] - o
    m['p'] = o + e - w * (e @ w)[:, None] * (1 - thin)
    nn = m['n'] + w * (m['n'] @ w)[:, None] * (1 / thin - 1) * .5
    m['n'] = nn / np.linalg.norm(nn, axis=1, keepdims=True)
    return m


def extras():
    one = []

    def tine(P, n, step=17, front=False, even=False):
        """P: x, row, column in the side view, thickness"""
        q = curve(P, step)
        q[:, 3] = np.maximum(q[:, 3], .7)
        p = np.c_[q[:, 0], q[:, 1], C(q[:, 2])]
        page = np.c_[q[:, 0] + 342, q[:, 1]] if front else np.c_[q[:, 2], q[:, 1]]
        if even:  # tines and rings cross the beam's lower half on the page: its skin is taken from the clean stretch above, turned back
            c = np.where(q[:, 2] < 893, 893 + (893 - q[:, 2]) * .36, q[:, 2])
            page = np.c_[c, np.interp(c, q[:, 2], q[:, 1])]
        one.append(bar(p, q[:, 3], n, page, FRONTBOX if front else (884, 322, 216, 176) if even else SIDEBOX, across=BEFORE if front else BESIDE if even else ASKEW, size=.8,
                       tint=(.7, .73, .74) if even else (1.28, 1.26, 1.24)))
    # the beam, from the brow to where it ends in the hindmost tine
    tine([(37, 542, 772, 21), (39, 532, 774, 22), (42, 524, 777, 18), (52, 507, 785, 18), (84, 494, 815, 15), (130, 485, 860, 15), (165, 464, 905, 18), (184, 430, 938, 19), (192, 393, 958, 18), (199, 370, 990, 14), (210, 359, 1030, 10),
          (228, 358, 1065, 8), (240, 347, 1082, 6), (242, 328, 1094, .7)], 8, 17, even=True)
    tine([(46, 513, 782, 9), (48, 494, 750, 12), (54, 474, 724, 11), (60, 448, 711, 9), (65, 412, 718, .7)], 7)  # brow
    tine([(80, 496, 812, 8), (104, 484, 799, 11), (126, 465, 788, 9), (134, 442, 781, 6.5), (127, 409, 780, .7)], 7)
    tine([(143, 479, 876, 9), (176, 466, 873, 13), (198, 430, 866, 11), (210, 393, 861, 9), (206, 362, 856, 5.5), (193, 336, 851, .7)], 8)
    tine([(188, 402, 951, 11), (195, 370, 955, 13), (198, 330, 953, 12), (193, 290, 954, 11), (179, 252, 944, 8), (149, 208, 921, .7)], 8)
    tine([(202, 366, 994, 8), (212, 347, 1010, 9), (218, 322, 1031, 10), (220, 292, 1043, 9), (213, 262, 1047, 6.5), (201, 224, 1038, .7)], 7)
    tine([(190, 390, 957, 9), (170, 350, 962, 13), (156, 312, 968, 10), (140, 266, 968, 6.5), (120, 236, 964, .7)], 7, front=True)
    tine([(162, 334, 960, 6), (145, 333, 940, 9), (122, 324, 920, 7), (104, 310, 904, 5), (88, 285, 893, .7)], 7, front=True)
    # the cross of blades behind it, and the lily between its tines
    out = lambda c: np.interp(c, [900, 930, 1064, 1100], [173, 193, 283, 307])
    iron, lily = dict(box=(914, 406, 166, 114), metal=.75, tint=(.72, .72, .76)), dict(box=(962, 242, 70, 108), metal=.6, tint=(1.3, 1.3, 1.3))
    for P, n in (([(906, 444, 3), (945, 463, 8), (970, 473, 7), (996, 480, 7), (1009, 484, 11), (1014, 485, 13), (1020, 488, 7), (1036, 496, 5), (1064, 508, .5)], 6),
                 ([(985, 480, 5), (994, 462, 4), (997, 452, 4), (998, 446, 11), (1001, 438, 5), (1007, 418, .5)], 6),
                 ([(992, 476, 6), (984, 490, 4), (976, 501, 5), (966, 512, 1)], 5),
                 ([(944, 463, 3), (958, 464, 3.5), (966, 458, 3), (965, 450, 1)], 4), ([(948, 472, 3), (957, 481, 3.5), (954, 489, 1)], 4),
                 ([(970, 468, 3), (984, 466, 3), (993, 455, 2)], 4), ([(1000, 456, 2), (1003, 466, 3), (1012, 478, 3)], 4), ([(958, 478, 3), (972, 482, 3), (980, 492, 2)], 4)):
        one.append(blade(P, out, n=n, step=0, **iron))
    up = lambda c: np.interp(c, [950, 1035], [197, 219])
    for P, n in (([(995, 352, 3), (995, 330, 4), (995, 318, 7), (995, 308, 3), (995, 288, 4), (995, 279, 8), (995, 268, 4), (995, 251, .5)], 6),
                 ([(1001, 292, 2), (985, 292, 3.5), (972, 303, 4), (969, 314, 3), (972, 320, 1)], 5), ([(989, 292, 2), (1006, 292, 3.5), (1021, 299, 4), (1027, 309, 3), (1023, 318, 1)], 5),
                 ([(995, 326, 2), (987, 325, 3), (982, 316, 1)], 4), ([(995, 326, 2), (1005, 325, 3), (1009, 314, 3), (1004, 306, 1)], 4)):
        one.append(blade(P, up, n=n, step=0, **lily))
    # what hangs down: rows, thickness, where on the page
    def drop(x, col, rows, at, box=SIDEBOX, dy=0, **more):
        q = np.array(rows, float)
        one.append(bar(np.c_[np.full(len(q), x), q[:, 0] + dy, np.full(len(q), C(at))], q[:, 1], 5, np.c_[np.full(len(q), col), q[:, 0]], box, half=q[:, 1] * .8, across=BESIDE, **{'tint': (1.3, 1.3, 1.3), **more}))
    big = [(500, 2), (506, 5), (520, 4), (528, 10), (537, 4), (546, 9), (552, 4), (562, 8), (568, 7), (621, .6)]
    drop(166, 871, big, 871, (858, 498, 28, 125), metal=.7)
    drop(232, 1061, [(380, 2), (388, 5), (394, 8), (400, 3), (406, 6), (412, 3), (418, 6), (463, .6)], 1061, (1048, 378, 26, 88), metal=.7)
    drop(127, 1061, [(380, 2), (388, 5), (394, 7), (400, 3), (406, 5), (412, 3), (418, 5), (463, .6)], 926, (1048, 378, 26, 88), dy=-34, metal=.7)
    # rings round the antlers, and chains between them
    def chain(P, page, r=2.6, step=18, close=False, n=4):
        q, g = curve(np.c_[P, np.zeros(len(P))], step), None
        g = curve(np.c_[page, np.zeros((len(page), 2))], 1)
        g = g[np.linspace(0, len(g) - 1, len(q)).astype(int), :2]
        one.append(bar(np.c_[q[:, 0], q[:, 1], C(q[:, 2])], r, n, g, SIDEBOX, half=3.2, size=.8, close=close, tint=(1.28, 1.26, 1.24)))

    links = [(888, 512), (900, 528), (920, 537), (940, 536), (962, 521)]
    for x, Y, c, w, h, d in ((158, 478, 871, 17, 25, 9), (232, 366, 1061, 6, 16, 9), (127, 328, 926, 6, 16, 8)):
        t = np.linspace(0, 2 * np.pi, 11)[:-1]
        chain(np.c_[x + d * np.sin(t), Y - h * np.cos(t), c + w * np.sin(t)], links, 2.8, 12)
    chain([(168, 503, 876), (174, 528, 898), (184, 538, 922), (197, 531, 950), (212, 505, 972), (224, 478, 985)], links)
    chain([(240, 464, 1002), (238, 440, 1022), (226, 408, 1034), (214, 372, 1038)], [(1003, 462), (1021, 440), (1032, 408), (1037, 378)])
    all_ = one + [flip(m) for m in one]
    # the wreath of thorns, afloat between them
    gold = (735, 370, 110, 40)
    strip = lambda k: np.c_[np.linspace(765, 795, k), np.full(k, 396.5)]
    cz, R, Y = C(826), 92, 389
    a = np.linspace(0, 2 * np.pi, 37)[:-1]
    at = lambda a, r, y=0: np.stack([r * np.sin(a), Y + y + 0 * np.asarray(a), cz + r * np.cos(a)], -1)
    all_.append(bar(at(a, R + 1.5 * np.sin(a * 5)), 4., 5, strip(36), gold, half=3, close=True, metal=.9))
    all_.append(bar(at(a, R + 3.5 * np.sin(a * 9), 3 * np.cos(a * 9)), 1.8, 4, strip(36), gold, half=3, close=True, metal=.9))  # a thinner shoot wound about it
    for j in range(4):
        b = j * np.pi / 2
        P = np.array([at(b, R - 10), at(b, R), at(b, R + 9), at(b, R + 50)])
        all_.append(bar(P, [.6, 6, 4, .5], 5, strip(4), gold, half=3, metal=.9))
        all_.append(bar(np.array([at(b, R, -17), at(b, R), at(b, R, 17)]), [.5, 7, .5], 4, strip(3), gold, half=3, metal=.9))
    for j in range(12):
        b = (j + .5 + .22 * (-1) ** j) * np.pi / 6
        s = (-1) ** j
        P = np.array([at(b - s * .1, R - 6), at(b, R + 1), at(b + s * .22, R + 12, -3 * s), at(b + s * .36, R + 28, -8 * s)])
        all_.append(bar(P, [.5, 3.6, 2.6, .5], 4, strip(4), gold, half=3, metal=.9))
    return all_


def unseen(x, Y, z, c):
    """what no view shows: the stone in its own shade, and the lining of the saddlecloth"""
    gold = (1 - ss(5, 12, cloth(x, Y, z))) * (np.abs(x) > 60) * (Y > 715)
    return c * .3 + .36 + ((np.array([.36, .25, .11]) - c * .3 - .36) * gold[:, None]), gold * .7


if __name__ == '__main__':
    if sys.argv[1:2] == ['look']:
        S.look(hart, sys.argv[2])
    else:
        S.bake(hart, (-196, 496, -342), (196, 1364, 470), cell=2., tris=8000, deep=18, locks=20, fill=unseen, sheet=(1536, 1024), body=(1184, 1024), extras=extras(),
               care=lambda P, N: 1 + 3 * (P[:, 1] < 690) * (P[:, 2] > 215) + .6 * (P[:, 1] > 1000))
