"""The blindfolded angel, after concept-art/props/turnaround_statue_angel.jpg: python tools/stand_angel.py [look out.jpg]"""
import sys
import cv2
import numpy as np
import xatlas
from scipy.ndimage import distance_transform_edt as edt, map_coordinates
from weeper import tab
from statue_kit import BACK, FRONT, RIGHT, Statue, View, ell, gilt, limb, rot, smax, smin, ss, tube

FLOOR = 1329


class Angel(Statue):
    def kept(s, name, make):
        o = super().kept(name, make)
        if name == 'base':
            s.raw = o
        if name == 'final':  # her face is as it was sculpted, not as the shadows on it would have it
            x, Y, z = (np.arange(n) * CELL + a for n, a in zip(o.shape, LO))
            w = .75 * (1 - ss(30, 42, np.abs(x)))[:, None, None] * (ss(420, 440, Y) * (1 - ss(498, 512, Y)))[:, None] * ss(35, 60, z)
            o = (o * (1 - w) + s.raw * w).astype(o.dtype)
        return o


LO, CELL = (-408, 335, -225), 2.5
S = Angel('angel', 'concept-art/props/turnaround_statue_angel.jpg', floor=FLOOR, tall_px=957, tall=2.8, views=dict(
    front=View(FRONT, (8, 175, 806, 1170), 413),
    side=View(RIGHT, (814, 175, 420, 1170), 1040, twin=True),
    back=View(BACK, (1238, 175, 780, 1170), 1628)))


def oval(x, z, a, front, back):
    """an egg lying flat: a wide, front and back deep. Roughly how far outside it"""
    c = np.where(z > 0, front, back)
    k = np.sqrt((x / a) ** 2 + (z / c) ** 2) + 1e-6
    return (k - 1) * np.minimum(a, c) * .95


class Flat:
    """a shape on the page, (distance from the middle, row): how far outside it"""

    def __init__(s, pts):
        m = np.zeros((1240, 520), np.uint8)
        cv2.fillPoly(m, [np.array(pts, np.int32) - [-40, 200]], 1)
        s.d = (edt(m == 0) - edt(m)).astype(np.float32)

    def __call__(s, x, Y):
        return map_coordinates(s.d, [Y - 200, x + 40], order=1, mode='nearest')


# Where one wing ends and the next thing begins. Where a wing has only the night beside it the painted outline cuts it, feather by feather.
UPPER = Flat([(27, 600), (28, 560), (36, 543), (52, 536), (80, 534), (97, 522), (122, 497), (143, 462), (153, 430), (161, 395), (163, 360), (170, 330), (440, 330), (440, 940), (306, 940), (302, 850), (268, 782), (215, 712),
              (175, 712), (147, 703), (122, 706), (92, 693), (72, 681), (52, 652), (38, 640)])
LOWER = Flat([(24, 745), (26, 712), (40, 694), (62, 692), (86, 703), (110, 715), (215, 712), (268, 782), (302, 850), (330, 1000), (330, 1200), (258, 1200), (228, 1145), (200, 1100),
              (180, 1045), (168, 1000), (162, 925), (122, 916), (97, 906), (72, 886), (52, 868), (37, 832), (27, 790)])


def wings(s, Y, z):
    """four shells, swept back; the lower tips come forward again"""
    m = tab(s, (20, -58), (100, -76), (150, -90), (200, -108), (250, -134), (300, -168), (350, -188), (400, -196), soft=8)
    m = m + (tab(Y, (700, -196), (800, -193), (900, -186)) - m) * .88 * ss(640, 800, Y)  # her long feathers hang side by side
    fat = 14 + 9 * np.exp(-((s - 205) / 45) ** 2 - ((Y - 385) / 50) ** 2)
    d = smax(UPPER(s, Y), np.abs(z - m) * .9 - fat, 12)
    m = tab(s, (20, -55), (80, -70), (140, -86), (200, -106), (250, -130), (290, -146), soft=8)
    m = m + (tab(Y, (950, -127), (1000, -121), (1050, -112), (1100, -102), (1150, -92), (1190, -84), soft=8) - m) * .85 * ss(880, 1040, Y)
    fat = 14 + 7 * np.exp(-((s - 205) / 40) ** 2 - ((Y - 755) / 40) ** 2)
    return np.minimum(d, smax(LOWER(s, Y), np.abs(z - m) * .9 - fat, 12))


def head(x, Y, z):
    s = np.abs(x)
    d = ell(x, Y, z, (0, 429, 18), (52, 60, 64))
    a = tab(Y, (420, 38), (455, 38), (468, 37), (480, 34), (490, 28), (500, 20), (508, 10))  # her face, narrow at the chin
    f = tab(Y, (400, 60), (425, 62), (455, 64), (475, 61), (490, 58), (502, 53), (510, 42))
    d = smin(d, smax(smax(oval(x, z - 20, a, f, 34), Y - 507, 8), 410 - Y, 8), 5)
    d = smin(d, limb(x, Y, z, (0, 450, 83), (0, 467, 88), 4, 6.5), 7)
    d = smin(d, ell(s, Y, z, (5, 471, 82), (5, 4, 6)), 4)
    d = smax(d, -ell(s, Y, z, (17, 463, 90), (11, 5, 9)), 9)  # hollow under the cloth
    d = smin(d, ell(x, Y, z, (0, 480.5, 76), (12, 3.5, 7)), 3)
    d = smin(d, ell(x, Y, z, (0, 488.5, 75), (10, 4, 7)), 3)
    d = smin(d, ell(x, Y, z, (0, 446, 43), (41, 14, 48)), 3)  # the blindfold
    d = smin(d, ell(s, Y, z, (48, 436, 16), (14, 30, 26)), 10)  # hair over her ears
    d = smin(d, ell(x, Y, z, (0, 455, -24), (52, 30, 24)), 10)  # and knotted behind
    lock = np.minimum(limb(s, Y, z, (50, 455, 4), (54, 495, -2), 12, 13), limb(s, Y, z, (54, 495, -2), (62, 545, 2), 13, 11))
    return smin(d, lock, 8)


def angel(x, Y, z):
    s = np.abs(x)
    # her body, to the belt
    a = tab(Y, (505, 30), (530, 46), (550, 88), (600, 92), (650, 78), (720, 66), (760, 80), (800, 92))
    f = tab(Y, (505, 50), (530, 55), (560, 66), (600, 84), (650, 98), (700, 102), (760, 104), (800, 104))
    b = tab(Y, (505, 22), (530, 34), (560, 46), (650, 44), (720, 36), (800, 52))
    d = smax(smax(oval(x, z, a, f, b), 500 - Y, 10), Y - 800, 10)
    d = smin(d, ell(s, Y, z, (37, 618, 68), (37, 41, 41)), 10)
    d = smin(d, limb(x, Y, z, (0, 470, 12), (0, 530, 8), 31, 42), 12)
    belt = smax(oval(x, z, 92, 107, 57), np.abs(Y - 775 + .12 * z) - 17, 6)
    d = np.minimum(d, belt)
    # the skirt: a train behind, open over her legs, and the cloth that hangs before
    a = tab(Y, (780, 86), (850, 100), (950, 128), (1000, 142), (1050, 164), (1100, 194), (1150, 220), (1200, 208), (1250, 200), (1300, 220))
    f = tab(Y, (780, 90), (850, 72), (950, 58), (1050, 22), (1150, 14), (1300, 12))
    b = tab(Y, (780, 54), (850, 74), (1000, 92), (1100, 110), (1200, 142), (1260, 178), (1310, 215))
    hem = FLOOR - 1 - (20 + 26 * ss(70, 112, s)) * ss(-110, 5, z)  # off the ground before her, trailing behind
    d = smin(d, smax(smax(oval(x, z, a, f, b), 780 - Y, 10), Y - hem, 12), 6)
    a, f = tab(Y, (780, 66), (900, 62), (1100, 58), (1310, 68)), tab(Y, (780, 104), (900, 104), (1000, 102), (1100, 98), (1200, 84), (1260, 80), (1310, 66))
    fall = (((s / a) ** 1.35 + (np.maximum(z, 0) / f) ** 1.35 + 1e-6) ** (1 / 1.35) - 1) * 48
    fall = smax(fall, -z - 30, 8)  # it comes forward to a fold
    d = smin(d, smax(smax(fall, 780 - Y, 8), Y - 1312, 5), 8)
    # her legs, in plate; the left stands a little before the right
    fwd = 4 * ss(-20, 20, x)
    q = z - fwd
    leg = smin(limb(s, Y, q, (62, 850, 28), (80, 1035, 42), 50, 33), limb(s, Y, q, (80, 1045, 40), (92, 1255, 4), 34, 25), 14)
    leg = smin(leg, ell(s, Y, q, (80, 1045, 52), (31, 48, 24)), 8)
    foot = smin(limb(s, Y, q, (92, 1285, 4), (118, 1312, 58), 27, 17), limb(s, Y, q, (118, 1312, 58), (140, 1322, 94), 17, 5), 10)
    d = np.minimum(d, smin(leg, foot, 14))
    # plates over her hips, each ending in a point
    hip = oval(x, z, tab(Y, (770, 90), (800, 110), (880, 136), (960, 160)), tab(Y, (770, 84), (850, 80), (960, 72)), tab(Y, (770, 54), (850, 72), (960, 74)))
    low = np.minimum(968 - .6 * np.abs(z - 4), 772 + 1.32 * s)
    d = smin(d, smax(smax(hip, Y - low, 6), 780 - Y, 8), 3)
    # shoulders, arms, and the hands that hold the sword
    p = smax(ell(s, Y, z, (112, 580, 0), (51, 60, 62)), Y - 602 - .12 * (s - 100), 6)
    lip = smax(ell(s, Y, z, (112, 594, 0), (56, 16, 64)), 580 - Y, 8)
    rim = smax(smax(ell(s + .24 * (Y - 560), Y, z, (65, 570, -8), (16, 72, 57)), Y - 590, 4), 480 - Y, 4)
    arm = np.minimum(limb(s, Y, z, (118, 590, 0), (128, 690, 8), 37, 32), smax(ell(s, Y, z, (120, 610, 0), (43, 52, 48)), np.abs(Y - 625) - 32, 5))
    cuff = ell(s, Y, z, (127, 702, 18), (45, 48, 47))
    fr = smin(limb(x, Y, z, (-124, 712, 34), (-34, 682, 132), 29, 18), ell(x, Y, z, (-8, 678, 150), (31, 25, 27), rot(0, 0, .05)), 9)
    fl = smin(limb(x, Y, z, (124, 732, 34), (40, 724, 132), 29, 18), ell(x, Y, z, (10, 727, 150), (31, 25, 27)), 9)
    d = smin(d, np.minimum(np.minimum(p, lip), rim), 5)
    d = smin(d, smin(arm, cuff, 5), 5)
    d = smin(d, np.minimum(fr, fl), 4)
    d = np.minimum(d, head(x, Y, z))
    d = smin(d, wings(s, Y, z), 5)
    return smax(d, Y - (FLOOR - 1), 3)


# ---------- metal ----------
C, WZ = (0, 377), -62  # the middle of the wheel, and how far behind her it stands
GOLD = (270, 182, 292, 262)  # the piece of the page all the gold is painted from
HOOPS = [((4, 372, WZ), (137, -60, 0), (-11, -27, 90)), ((-3, 373, WZ), (98, 55, 0), (14, -32, 62))]


def loft(rings, tex, capped=True):
    """flat faces between rings of as many corners each; tex: (p) => the place on the page each corner is painted from"""
    p, n, i = [], [], []

    def face(q):
        q = np.array(q)
        m = np.cross(q[2] - q[0], q[-1] - q[1])
        L = np.linalg.norm(m)
        if L < 1e-6:
            return
        k = sum(map(len, p))
        p.append(q), n.append(np.tile(m / L, (len(q), 1))), i.extend([k, k + j, k + j + 1] for j in range(1, len(q) - 1))
    R = [np.array(r, float) for r in rings]
    mid = np.mean([r.mean(0) for r in R], 0)
    for A, B in zip(R, R[1:]):
        c = (A.mean(0) + B.mean(0)) / 2
        for j in range(len(A)):
            k = (j + 1) % len(A)
            q = [A[j], A[k], B[k], B[j]]
            if np.dot(np.cross(q[2] - q[0], q[3] - q[1]), np.mean(q, 0) - c) < 0:
                q = q[::-1]
            face(q)
    if capped:
        for r in (R[0], R[-1]):
            q = list(r)
            if np.dot(np.cross(q[1] - q[0], q[-1] - q[0]), r.mean(0) - mid) < 0:
                q = q[::-1]
            face(q)
    p = np.concatenate(p)
    return dict(p=p, n=np.concatenate(n), i=np.array(i), t=np.array([tex(q) for q in p], float))


def hoop(c, u, w, wide, thick, seg):
    """a band bent round. The painted front half serves all the way round, there and back"""
    c, u, w = (np.array(v, float) for v in (c, u, w))
    ax = np.cross(u, w)
    ax /= np.linalg.norm(ax)
    ax *= -np.sign(ax[1])
    P, N, T, I = [], [], [], []
    a = np.arange(seg + 1) / seg * 2 * np.pi
    o = c + u * np.cos(a)[:, None] + w * np.sin(a)[:, None]
    tan = -u * np.sin(a)[:, None] + w * np.cos(a)[:, None]
    out = np.cross(tan, ax)
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    out *= np.sign((out * (o - c)).sum(1))[:, None]
    fold = np.arccos(np.cos(a - np.pi / 2)) / np.pi * 1.25  # 0 in the middle of the front, a wave from there
    s = np.pi / 2 - fold
    pic = c + u * np.cos(s)[:, None] + w * np.sin(s)[:, None]
    for e, f, m, ta, tb in ((1, 1, out, -.42, .42), (-1, -1, -out, -.42, .42), (1, -1, ax, .4, .5), (-1, 1, -ax, -.5, -.4)):
        # the outside, the inside, and the two edges: two lines of corners each
        if m is out or e == f == -1:
            q = [o + out * e * thick / 2 + ax * g * wide / 2 for g in (-1, 1)]
            nn = m
        else:
            q = [o + ax * e * wide / 2 + out * g * thick / 2 for g in (-1, 1)]
            nn = np.tile(m, (len(o), 1))
        k = sum(map(len, P))
        for g, t in zip(q, (ta, tb)):
            P.append(g), N.append(nn), T.append((pic + ax * t * wide)[:, :2] + [413, 0])
        for j in range(seg):
            I += [[k + j, k + j + 1, k + seg + 1 + j], [k + j + 1, k + seg + 2 + j, k + seg + 1 + j]]
    return dict(p=np.concatenate(P), n=np.concatenate(N), t=np.concatenate(T), i=np.array(I))


def ring(rx, ry, cy, wide, thick, seg, pic):
    """a flat ring of the wheel, bevelled. pic: (which way round 0..1, across -1..1) => page"""
    P, N, T, I = [], [], [], []
    a = np.arange(seg + 1) / seg * 2 * np.pi
    e = np.c_[np.sin(a), -np.cos(a)]
    k = 0
    prof = [(-wide / 2, 0), (0, thick / 2), (wide / 2, 0), (0, -thick / 2)] if wide < 10 else [(-wide / 2, -thick * .3), (-wide / 2, thick * .3), (-wide * .2, thick / 2), (wide * .2, thick / 2), (wide / 2, thick * .3), (wide / 2, -thick * .3), (wide * .2, -thick / 2), (-wide * .2, -thick / 2)]
    for j in range(len(prof)):
        A, B = prof[j], prof[(j + 1) % len(prof)]
        d = np.array([B[0] - A[0], B[1] - A[1]])
        m = np.array([-d[1], d[0]]) / np.hypot(*d)
        for r, z in (A, B):
            P.append(np.c_[e[:, 0] * (rx + r), cy + e[:, 1] * (ry + r), np.full(seg + 1, WZ + z)])
            N.append(np.c_[e * m[0], np.full(seg + 1, m[1])])
            T.append(np.array([pic(t, r / wide * 2) for t in a / 2 / np.pi]))
        for q in range(seg):
            I += [[k + q, k + q + 1, k + seg + 1 + q], [k + q + 1, k + seg + 2 + q, k + seg + 1 + q]]
        k += 2 * (seg + 1)
    return dict(p=np.concatenate(P), n=np.concatenate(N), t=np.concatenate(T), i=np.array(I))


def star(cx, cy, out, ins, side, way, fat=6):
    """a four-pointed star: `out` long away from the middle, `ins` towards it. The one on top is the pattern for all"""
    w = np.array([np.sin(way), -np.cos(way)])
    v = np.array([-w[1], w[0]])
    c = np.array([cx, cy], float)
    pts = [(out, 0, 0), (out * .3, 4.4, .5), (6, 6.5, .8), (0, side, .3), (-6, 6.5, .8), (-ins * .3, 4, .5), (-ins, 0, 0)]
    pts += [(a, -b, h) for a, b, h in pts[-2:0:-1]]
    pat = [(p[0] * (57 / out if p[0] > 0 else 70 / ins), p[1]) for p in pts]
    P, N, T, I = [], [], [], []
    for f in (1, -1):
        for j in range(len(pts)):
            a, b = pts[j], pts[(j + 1) % len(pts)]
            q = [np.r_[c, WZ + f * fat], *(np.r_[c + w * g[0] + v * g[1], WZ + f * g[2] * 1.] for g in (a, b))]
            m = np.cross(q[1] - q[0], q[2] - q[0])
            m = m / np.linalg.norm(m) * np.sign(m[2]) * f
            k = len(P)
            P += q
            N += [m] * 3
            T += [(413.5, 243)] + [(413.5 + g[1], 243 - g[0]) for g in (pat[j], pat[(j + 1) % len(pts)])]
            I.append([k, k + 1, k + 2])
    return dict(p=np.array(P), n=np.array(N), t=np.array(T), i=np.array(I))


def halo():
    out = []
    # the clean piece of the great ring, between the top star and the next, there and back all the way round
    def arc(r0, half, a0, a1, times):
        def f(t, e):
            q = t * times % 1
            a = np.radians(a0 + (a1 - a0) * (1 - abs(2 * q - 1)))
            r = r0 + e * half
            return 413 + np.sin(a) * r, 377 - np.cos(a) * r
        return f
    out.append(ring(129.5, 129.5, 377, 12, 8, 48, arc(129.5, 4, -36, -9, 8)))
    out.append(ring(89, 92, 377, 7, 6, 40, arc(92.3, 1.4, -34, -6, 6)))
    out.append(ring(64, 75, 385, 7, 6, 32, arc(68, 1.4, -20, -5, 6)))
    for e, k in zip(out, (.85, .6, .6)):
        e['c'] = np.full(len(e['p']), k)
    up = np.pi
    out += [star(0, 247, 61, 68, 16, 0), star(0, 505, 55, 45, 16, up), star(128, 377, 42, 66, 16, up / 2), star(-128, 377, 41, 64, 16, -up / 2),
            star(92, 283, 50, 36, 15, up / 4), star(-93, 283, 49, 37, 15, -up / 4)]
    for a, r0, r1 in ((-22.3, 157, 118), (24, 166, 78), (-67.5, 167, 113), (110, 156, 104), (122, 154, 122), (-135, 151, 100), (-157, 158, 136), (157, 158, 136), (-104, 98, 74)):
        w = np.array([np.sin(np.radians(a)), -np.cos(np.radians(a))])
        g = tube([[*(w * r + C), WZ] for r in (r0, r0 * .8 + r1 * .2 if r1 < 110 else (r0 + r1) / 2, r1)], (.4, 1.7, .6), 4, cap=False)
        q = np.arange(len(g['p']))
        out.append(dict(**g, t=np.c_[413 + (q % 3 - 1) * 1.5, 215 + (q % 5) * 3]))
    g = tube([(49, 330, WZ + 22), (41, 347, WZ + 32), (36, 366, WZ + 42)], (2.4, 3.6, 1.2), 5)
    out.append(dict(**g, t=np.c_[413 + (np.arange(len(g['p'])) % 3 - 1) * 1.5, 215 + g['p'][:, 1] % 14]))
    out += [hoop(*HOOPS[0], 14, 5, 40), hoop(*HOOPS[1], 11, 5, 36)]
    return [dict(**e, box=GOLD, metal=1.) for e in out]


SX, SZ = -2, 147  # the sword: its middle
HILT, BLADE, GRIP = (318, 578, 190, 310), (380, 880, 62, 462), (396, 628, 30, 26)


def sword():
    low = lambda Y: Y if Y < 1250 else 1250 + (Y - 1250) * (FLOOR - 1251) / 90  # its point rests on the floor
    tex = lambda box: lambda q: (np.clip(q[0] + 413, box[0] + 2, box[0] + box[2] - 2), np.clip(q[1] if q[1] < 1250 else 1250 + (q[1] - 1250) * 90 / (FLOOR - 1251), box[1] + 1, box[1] + box[3] - 1))
    out = []

    def blade(rows, box):
        R = []
        for Y, w, t in rows:
            Yy = low(Y)
            R.append([(SX - w, Yy, SZ - 1.2), (SX - w, Yy, SZ + 1.2), (SX - w * .45, Yy, SZ + t * .8), (SX, Yy, SZ + t), (SX + w * .45, Yy, SZ + t * .8), (SX + w, Yy, SZ + 1.2),
                      (SX + w, Yy, SZ - 1.2), (SX + w * .45, Yy, SZ - t * .8), (SX, Yy, SZ - t), (SX - w * .45, Yy, SZ - t * .8)])
        g = loft(R, tex(box))
        g['t'][:, 0] = 411 + (g['t'][:, 0] - 411) * .9  # not the dark line round it
        out.append(dict(**g, box=box, metal=.6, tint=(.82, .82, .82)))
    blade([(784, 40, 9), (792, 31, 12), (806, 24, 12), (822, 23, 11), (827, 28, 11), (838, 23, 11), (858, 22, 10), (872, 27, 11), (877, 30, 10), (886, 24, 9)], HILT)
    blade([(884, 24, 9), (930, 22, 9), (1015, 22, 8.5), (1030, 18, 8.5), (1052, 21, 8.5), (1130, 22, 8), (1165, 21, 8), (1250, 20, 8), (1290, 15, 7), (1318, 8, 4), (1340, .6, .6)], BLADE)
    bar = []
    for X, a, b, t in ((324, 771, 775, 6), (336, 761, 791, 14), (347, 769, 781, 12), (380, 767, 782, 9), (398, 761, 788, 11), (411, 757, 800, 14), (424, 761, 788, 11), (442, 767, 782, 9), (478, 769, 781, 12), (488, 761, 791, 14), (500, 771, 775, 6)):
        x, m, h = X - 413, (a + b) / 2, (b - a) / 2
        bar.append([(x, a, SZ - t * .5), (x, a, SZ + t * .5), (x, m, SZ + t), (x, b, SZ + t * .5), (x, b, SZ - t * .5), (x, m, SZ - t)])
    out.append(dict(**loft(bar, tex(HILT)), box=HILT, metal=.6, tint=(.82, .82, .82)))
    knob = lambda Y, w, t: [(SX + 1 - w, Y, SZ - t), (SX + 1 - w, Y, SZ + t), (SX + 1, Y, SZ + t * 1.35), (SX + 1 + w, Y, SZ + t), (SX + 1 + w, Y, SZ - t), (SX + 1, Y, SZ - t * 1.35)]
    out.append(dict(**loft([knob(589, 3, 4), knob(604, 17, 8), knob(613, 13, 8), knob(625, 9.5, 8)], lambda q: tex(HILT)((SX + 1 + (q[0] - SX - 1) * .8, q[1]))), box=HILT, metal=.6, tint=(.82, .82, .82)))
    out.append(dict(**loft([knob(625, 9, 8), knob(660, 8.5, 7)], tex(GRIP)), box=GRIP, metal=0.))
    out.append(dict(**loft([knob(740, 10, 9), knob(764, 12, 10)], lambda q: (np.clip(q[0] + 413, 400, 422), 757 + (q[1] - 740) * .3)), box=HILT, metal=.6, tint=(.82, .82, .82)))
    return out


# what stands before her in the painting is made by hand, and hides what is behind it
S.views['front'].hide = [[(411, 580), (435, 604), (428, 632), (428, 660), (394, 660), (394, 632), (388, 604)],
                         [(335, 754), (395, 760), (398, 750), (426, 750), (428, 760), (488, 754), (506, 773), (488, 797), (446, 790), (448, 880), (438, 900), (438, 1290), (412, 1350), (384, 1290), (384, 900), (376, 878), (384, 790), (335, 797), (318, 773)]]
S.views['side'].hide = [[(925, 428), (965, 392), (980, 418), (938, 456)], [(962, 440), (994, 440), (994, 536), (964, 536)],
                        [(1036, 1078), (1050, 1040), (1085, 1005), (1116, 998), (1116, 1050), (1090, 1132), (1050, 1105)]]  # her knee is better seen from the front
for v_ in S.views.values():
    v_.open(S.page)
f_ = S.views['front']  # her blade is as dark as the wall
f_.sil |= f_.gone & (np.arange(len(f_.sil))[:, None] < 1290 - f_.box[1])
f_.sil[750 - f_.box[1]:1290 - f_.box[1], 350 - f_.box[0]:495 - f_.box[0]] = True  # and so are the hollows of the cloth
k_ = np.zeros(f_.sil.shape, np.uint8)  # the night between the hoops does not cut into her hair
cv2.ellipse(k_, (413 - f_.box[0], 433 - f_.box[1]), (46, 60), 0, 0, 360, 1, -1)
f_.sil |= k_ > 0
b_ = S.views['back']  # the gold that crosses the back of her head
m_ = ((gilt(b_.rgb) > .25) | (np.ptp(b_.rgb.astype(int), axis=2) > 48)).astype(np.uint8)
z_ = np.zeros_like(m_)
cv2.fillPoly(z_, [np.array(p) - b_.box[:2] for p in ([(1550, 365), (1706, 365), (1706, 508), (1550, 508)], [(1606, 455), (1650, 455), (1650, 520), (1636, 566), (1620, 566), (1606, 520)])], 1)
b_.gone = cv2.dilate(cv2.morphologyEx(m_ * z_, cv2.MORPH_CLOSE, np.ones((7, 7))), np.ones((7, 7))) > 0
for v_ in S.views.values():  # near the floor the painter looks down a little: there every outline goes on to the ground
    g_ = v_.sil.copy()
    y_ = 1262 - v_.box[1]
    g_[y_:] |= np.maximum.accumulate(g_[y_:], 0)
    if v_ is b_:  # the hair at her throat is only seen from before
        g_[455 - v_.box[1]:548 - v_.box[1], 1552 - v_.box[0]:1704 - v_.box[0]] = True
    v_.away = cv2.GaussianBlur((edt(~g_) - edt(g_)).astype(np.float32), (0, 0), 1.2)

q_ = np.zeros(S.page.shape[:2], np.uint8)  # and that dark must not be taken for the wall when it is laid on the sword
for h_ in f_.hide:
    cv2.fillPoly(q_, [np.array(h_)], 1)
S.page = np.where(q_[..., None] > 0, 46 + S.page * .9, S.page).clip(0, 255).astype(np.uint8)


def unseen(x, Y, z, c):
    """what nobody painted: stone in the shade; but what is behind the sword goes on from beside it"""
    w = ss(0, 40, z)[:, None]
    return c * (.25 + .7 * w) + np.array([.6, .56, .5]) * .6 * (1 - w)


class Atlas(xatlas.Atlas):
    """the sheet, with twice the room for her head and hands and none for what lies on the floor"""

    def add_mesh(s, P, J, N):
        P = P.astype(np.float32).copy()
        J = J[~((P[J][:, :, 1] > FLOOR - 5).all(1) & (N[J][:, :, 1].mean(1) > .5))]
        for c, r, k in (((0, 440, 20), 75, 1.1), ((0, 702, 150), 48, .5)):
            v = P - np.float32(c)
            l = np.sqrt((v ** 2).sum(1))
            P += v * (k * np.minimum(1, r / (l + 1e-6)))[:, None]  # all beyond r only moves over
        super().add_mesh(P, J.astype(np.uint32), N)

    def generate(s, co, po):
        co.max_cost, co.normal_deviation_weight = 10., 1.
        super().generate(co, po)


if __name__ == '__main__':
    if sys.argv[1:2] == ['look']:
        S.look(angel, sys.argv[2])
    else:
        xatlas.Atlas = Atlas
        S.bake(angel, LO, (408, 1341, 190), cell=CELL, tris=11600, fill=unseen, sheet=(1536, 1024), body=(1034, 1024), extras=halo() + sword(), deep=16, sink=.2, flat=.55, tone=(.68, .64, .57), bright=.93, locks=22,
               care=lambda P, N: 1 + (np.abs(P[:, 0]) < 70) * (P[:, 1] < 508) * (P[:, 2] > -60) * (1.2 + 2.6 * (np.abs(P[:, 0]) < 45) * (P[:, 2] > 40)) + .8 * (np.abs(P[:, 0]) < 60) * (P[:, 2] > 120))  # her face, and her hands
