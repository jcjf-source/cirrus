"""The elder tree, after concept-art/props/turnaround_prop_elder_tree.jpg: python tools/stand_elder.py [look out.jpg]
Everything that hangs or stands on it (rope, ribbons, bells, candles, the saints of the shrine, its steps) is made by hand and painted from the larger
picture of the same tree, concept_prop_elder_tree.jpg, which lies under the turnaround on the page. The blossom is js/cherry.js elderBloom's."""
import os
import sys
import cv2
import numpy as np
import weeper_kit as K_
from PIL import Image
from weeper import tab
from statue_kit import BACK, FRONT, RIGHT, ROOT, Statue, View, ell, limb, plate, rot, smax, smin, ss, tube, turned

FLOOR, TILT = 1120, .15  # the painter stood a little above: what is nearer lies lower on the page


class Seen(View):
    """a view from a little above. page: a place => page pixels"""

    def __init__(s, way, box, mid, **k):
        super().__init__(way, box, mid, **k)
        s.u, s.f = np.array([0, -1, 0]) - s.f * -TILT, s.f + np.array([0, TILT, 0])
        s.u, s.f = s.u / np.linalg.norm(s.u), s.f / np.linalg.norm(s.f)

    def pix(s, x, Y, z, m=1):
        x = x * m
        a = x * s.r[0] + z * s.r[2] + s.mid - s.box[0]
        b = FLOOR - (x * s.u[0] + (Y - FLOOR) * s.u[1] + z * s.u[2]) - s.box[1]
        return a, b

    def eye(s, m=1):
        x, y, w, h = s.box
        c = s.r * (x + w / 2 - s.mid) + np.array([0, FLOOR, 0]) - s.u * (y + h / 2 - FLOOR)
        r, u, f = s.r.copy(), s.u.copy(), s.f.copy()
        if m < 0:
            for q in (r, u, f, c):
                q[0] = -q[0]
        return dict(c=c, w=w, h=h, right=r, up=u, fwd=f)

    def open(s, page):
        """blossom, and what the picture shows of the night behind the boughs, say nothing about bark; and only the trunk is held to its outline"""
        super().open(page)
        x, y, w, h = s.box
        c = s.rgb.astype(np.float32)
        row, col = np.arange(y, y + h)[:, None], abs(np.arange(x, x + w)[None] - s.mid)
        pink = (row < 805) & ((c[..., 0] - c[..., 1] > 27) & (c[..., 0] - c[..., 2] < 75) & (c[..., 0] > 105) | (c.sum(2) > 480)) & ((col > 95) | (row < 690))
        if s.r[2]:  # from the side a bough comes straight at us, with blossom on it
            pink |= (row < 775) & (c[..., 0] - c[..., 1] > 24) & (c[..., 0] > 120)
        pink = cv2.morphologyEx(pink.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
        s.gone |= cv2.dilate(pink, np.ones((7, 7))) > 0
        free = (row < 700) | (row > 1075) | (col > 170) & (row < 950) | (cv2.dilate(pink, np.ones((15, 15))) > 0)
        s.away = cv2.GaussianBlur(np.where(free, -30, s.away).astype(np.float32), (0, 0), 2.5) - 1


f_ = lambda *p: [(20 + a * .385, 620 + b * .385) for a, b in p]  # places as read off enlargements of the page
s_ = lambda *p: [(750 + a / 3, 620 + b / 3) for a, b in p]
b_ = lambda *p: [(1260 + a * .385, 620 + b * .385) for a, b in p]
S = Statue('elder', 'concept-art/props/turnaround_prop_elder_tree.jpg', floor=FLOOR, tall_px=145, tall=1, views=dict(
    front=Seen(FRONT, (20, 585, 770, 590), 392, hide=[
        f_((695, 505), (735, 500), (790, 590), (900, 630), (1050, 628), (1160, 590), (1235, 530), (1240, 600), (1150, 665), (1030, 690), (880, 682), (770, 645), (700, 580)),  # the rope
        f_((740, 600), (770, 600), (770, 690), (720, 740), (700, 780), (640, 755), (715, 670)), f_((760, 645), (790, 650), (775, 735), (735, 725)), f_((785, 680), (820, 690), (790, 810), (740, 795)),
        f_((830, 640), (860, 640), (850, 790), (820, 830), (800, 800)), f_((870, 620), (900, 620), (900, 720), (880, 830), (860, 865), (832, 845), (860, 730)), f_((910, 650), (955, 650), (960, 765), (905, 765)),
        f_((1100, 610), (1130, 610), (1130, 740), (1170, 770), (1140, 830), (1110, 815)), f_((1140, 640), (1185, 640), (1190, 750), (1215, 820), (1175, 835), (1140, 750)), f_((1190, 630), (1260, 620), (1260, 750), (1190, 755)),
        f_((670, 560), (725, 560), (725, 690), (665, 690)), f_((463, 320), (505, 320), (505, 410), (463, 410)), f_((1385, 370), (1440, 370), (1435, 480), (1385, 480)),
        f_((480, 400), (520, 400), (700, 540), (690, 700), (600, 700), (470, 580)), f_((1240, 570), (1400, 450), (1420, 500), (1370, 700), (1290, 760)),
        f_((895, 1240), (895, 1090), (915, 1070), (915, 1030), (935, 1010), (950, 1040), (950, 960), (980, 930), (1010, 960), (1015, 1050), (1030, 1015), (1050, 1050), (1090, 1085), (1100, 1020), (1125, 1020), (1140, 1070), (1200, 1060), (1230, 1090),
           (1230, 1150), (1260, 1120), (1290, 1130), (1290, 1210), (1325, 1200), (1420, 1240), (1430, 1345), (1100, 1350), (940, 1340), (930, 1300), (895, 1270)),  # steps, candles, shrine
        f_((635, 1080), (720, 1150), (720, 1210), (780, 1220), (780, 1320), (690, 1320), (690, 1230), (635, 1235))]),
    side=Seen(RIGHT, (750, 585, 540, 590), 1022, say=.8, trim=False, hide=[
        s_((700, 400), (760, 350), (830, 330), (830, 150), (1400, 150), (1230, 560), (1030, 460), (930, 480), (850, 550), (740, 490)),
        s_((530, 555), (570, 555), (1100, 695), (1100, 770), (1030, 765), (530, 620)), s_((535, 600), (575, 600), (570, 700), (510, 800), (465, 790)), s_((605, 620), (645, 620), (635, 740), (600, 850), (555, 820)),
        s_((705, 670), (785, 670), (785, 810), (705, 810)), s_((835, 690), (870, 690), (860, 800), (840, 915), (765, 900), (810, 800)), s_((870, 720), (910, 720), (905, 850), (870, 850)), s_((910, 720), (970, 720), (975, 930), (905, 930)),
        s_((975, 725), (1010, 725), (1010, 920), (975, 890)), s_((1010, 700), (1110, 700), (1110, 860), (1060, 860), (1060, 1010), (1020, 980)), s_((1015, 1290), (1140, 1290), (1140, 1430), (1015, 1430)), s_((1050, 1050), (1110, 1080), (1110, 1220), (1050, 1190)),
        s_((1160, 1200), (1360, 1330), (1360, 1430), (1160, 1290)), s_((1170, 1390), (1310, 1420), (1310, 1500), (1170, 1510))]),
    back=Seen(BACK, (1320, 585, 680, 590), 1648, hide=[
        b_((735, 555), (890, 510), (1040, 495), (1170, 505), (1275, 525), (1275, 595), (1040, 560), (890, 580), (740, 615)), b_((840, 565), (885, 565), (880, 670), (860, 775), (805, 745)), b_((900, 545), (940, 545), (940, 640), (925, 725), (885, 705)),
        b_((1065, 530), (1105, 530), (1115, 640), (1150, 725), (1085, 715)), b_((1160, 535), (1195, 535), (1210, 650), (1245, 725), (1190, 730), (1160, 640)), b_((715, 600), (795, 600), (795, 765), (715, 765)), b_((1240, 580), (1310, 590), (1310, 685), (1240, 690)),
        b_((1255, 695), (1330, 750), (1290, 770), (1255, 740)), b_((530, 380), (570, 380), (580, 480), (530, 480)), b_((1475, 320), (1510, 320), (1510, 410), (1475, 410))])))


class Right(Seen):
    """nobody painted it from the right: the left side again, mirrored, but the bare white wood is on the left only"""

    def open(s, page):
        super().open(page)
        c = s.rgb.astype(np.float32)
        white = cv2.GaussianBlur(((c.sum(2) > 330) & (c[..., 0] - c[..., 2] < 60)).astype(np.float32), (0, 0), 2)[..., None]
        s.rgb = (c * (1 - white * (1 - np.array([.55, .47, .4])))).astype(np.uint8)


left = S.views['side']
S.views['right'] = Right(dict(right=(0, 0, 1), up=(0, -1, 0), fwd=(-1, 0, 0)), left.box, left.mid, say=.7, trim=False, hide=left.hide)
S.views['right'].open(S.page)

# (x, Y, z, thickness) down each root, and out along each bough
ROOTS = [
    [(-55, 890, -20, 42), (-95, 990, -25, 42), (-155, 1035, -42, 29), (-200, 1046, -50, 21), (-240, 1078, -48, 16), (-272, 1088, -42, 12), (-308, 1104, -34, 9), (-345, 1114, -30, 4)],
    [(-58, 910, 30, 40), (-95, 1000, 50, 36), (-150, 1036, 62, 28), (-172, 1070, 75, 22), (-222, 1094, 90, 15), (-255, 1104, 98, 11), (-284, 1115, 108, 4)],
    [(-178, 1085, 82, 14), (-204, 1100, 106, 10), (-214, 1115, 130, 4)],
    [(-55, 930, 66, 34), (-66, 1015, 98, 30), (-55, 1048, 120, 25), (-62, 1080, 148, 21), (-40, 1092, 182, 15), (5, 1103, 214, 9), (38, 1115, 238, 4)],
    [(-55, 1088, 165, 13), (-47, 1103, 200, 9), (-75, 1115, 226, 4)], [(-47, 1104, 200, 8), (-32, 1115, 228, 4)],
    [(72, 930, 50, 32), (103, 1015, 74, 31), (145, 1044, 85, 26), (180, 1074, 95, 20), (230, 1092, 100, 14), (270, 1106, 100, 9), (303, 1115, 100, 4)],
    [(176, 1086, 108, 11), (190, 1102, 140, 8), (197, 1115, 164, 4)],
    [(66, 890, -20, 42), (108, 990, -35, 40), (160, 1034, -52, 30), (218, 1046, -62, 24), (258, 1080, -66, 17), (300, 1096, -66, 10), (338, 1114, -66, 4)],
    [(52, 930, -56, 38), (75, 1000, -84, 36), (125, 1042, -108, 28), (155, 1078, -130, 20), (205, 1102, -145, 12), (243, 1115, -155, 4)],
    [(25, 930, -72, 38), (48, 1026, -110, 36), (84, 1060, -148, 28), (90, 1086, -185, 19), (118, 1102, -215, 12), (150, 1115, -240, 4)], [(75, 1082, -188, 12), (52, 1101, -220, 8), (24, 1115, -245, 4)],
    [(-15, 930, -76, 38), (-25, 1016, -110, 34), (-55, 1054, -150, 28), (-72, 1078, -180, 20), (-112, 1101, -215, 12), (-150, 1115, -240, 4)], [(-68, 1086, -195, 12), (-54, 1101, -225, 8), (-38, 1115, -245, 4)],
    [(-55, 930, -56, 38), (-85, 1000, -80, 36), (-145, 1037, -105, 28), (-172, 1077, -130, 19), (-215, 1099, -145, 12), (-260, 1115, -155, 4)]]
ROOTS = [[(x, Y + 6 * ss(1000, 1040, Y), z, w * (1 - .12 * ss(1000, 1040, Y))) for x, Y, z, w in L] for L in ROOTS]
BOUGHS = [
    [(-55, 815, 8, 46), (-88, 772, 10, 39), (-118, 750, 12, 32), (-150, 738, 18, 27), (-185, 750, 28, 20), (-222, 743, 40, 14), (-262, 730, 52, 9), (-300, 712, 62, 6), (-335, 700, 66, 3)],
    [(-192, 752, 30, 13), (-232, 772, 46, 8), (-252, 800, 56, 4)],
    [(-130, 742, 6, 24), (-163, 712, -4, 18), (-185, 678, -10, 13), (-212, 636, -15, 9), (-250, 600, -20, 5)], [(-176, 694, -8, 10), (-163, 655, -20, 7), (-165, 615, -40, 4)],
    [(-40, 800, 0, 54), (-58, 710, 5, 42), (-82, 645, 12, 32), (-108, 582, 22, 23), (-135, 530, 35, 15), (-150, 470, 40, 7)], [(-104, 592, 20, 15), (-165, 545, 70, 9), (-205, 520, 110, 5)],
    [(-30, 760, 0, 40), (-30, 650, -8, 24), (-18, 575, -14, 16), (-5, 510, -10, 10), (8, 450, 0, 5)],
    [(18, 800, 25, 54), (44, 725, 32, 43), (74, 680, 30, 35), (110, 648, 14, 25), (160, 628, 0, 17), (208, 600, -10, 11), (245, 560, -16, 5)], [(60, 690, 28, 24), (52, 636, 30, 17), (58, 570, 40, 12), (45, 500, 60, 6)],
    [(56, 640, 34, 13), (30, 600, 90, 9), (10, 560, 150, 5)], [(120, 645, 10, 17), (135, 585, 10, 12), (140, 510, 0, 6)],
    [(52, 825, 10, 45), (85, 785, 12, 38), (118, 762, 14, 31), (163, 752, 18, 27), (194, 774, 28, 21), (214, 788, 34, 17), (250, 774, 42, 11), (292, 748, 52, 7), (330, 728, 56, 3)],
    [(238, 780, 40, 9), (262, 800, 50, 4)], [(182, 754, 14, 17), (210, 715, 2, 13), (228, 676, -5, 10), (258, 640, -10, 5)],
    [(-10, 810, -36, 44), (-26, 742, -72, 31), (-30, 700, -104, 23), (-20, 655, -132, 16), (15, 600, -160, 10), (50, 560, -180, 5)], [(-30, 706, -100, 16), (-80, 680, -130, 11), (-130, 630, -150, 6)], [(30, 770, -45, 30), (62, 690, -82, 20), (85, 630, -110, 13), (120, 580, -130, 6)]]
STONES = [((-118, 1099, 100), (38, 23, 34), .3, 0), ((-93, 1108, 153), (25, 14, 20), -.25, 0), ((-150, 1110, 118), (19, 11, 17), .7, 0), ((-207, 1105, 6), (27, 17, 28), .5, 0), ((198, 1104, 20), (24, 19, 24), .3, 1), ((122, 1110, -165), (22, 15, 18), .6, 1), ((-130, 1108, -145), (21, 15, 19), .2, 1),
          ((-255, 1114, 46), (12, 7, 9), .4, 0), ((-168, 1115, 160), (10, 5, 8), .8, 0), ((-128, 1114, 194), (12, 7, 9), .3, 0), ((232, 1115, 44), (11, 6, 9), .7, 1), ((-212, 1115, -92), (10, 6, 8), .2, 1)]
STEPS = (45, 100)  # the middle of the three steps
CAVE = (1082, 100)  # its floor, and how far forward it is open


def tree(x, Y, z):
    a = tab(Y, (690, 50), (760, 76), (800, 86), (860, 90), (900, 93), (950, 98), (1000, 102), (1060, 106), (1120, 104))
    b = tab(Y, (690, 40), (760, 66), (800, 76), (860, 82), (900, 84), (950, 88), (1000, 94), (1060, 100), (1120, 100))
    d = (np.sqrt((x / a) ** 2 + (z / b) ** 2) - 1) * np.minimum(a, b) * .95
    d = smax(d, 745 - Y, 30)
    for set_, k in ((ROOTS, 16), (BOUGHS, 14)):
        for L in set_:
            e = None
            for p, q in zip(L, L[1:]):
                if min(p[1], q[1]) < 560:
                    continue
                w = limb(x, Y, z, p[:3], q[:3], p[3], q[3])
                e = w if e is None else smin(e, w, 7)
            if e is not None:
                d = smin(d, e, k)
    # the trunk is many stems grown together
    az = np.arctan2(x, z)
    d = d + 3.4 * (np.abs(np.sin(az * 5.5 + .9 * np.sin(Y * .021) + Y * .006)) ** .7 - .62) * -ss(690, 760, Y) * (1 - ss(985, 1040, Y))
    # the knot on the great bough, burrs, and the eye over the rope
    d = smin(d, ell(x, Y, z, (86, 716, 50), (24, 26, 20)), 8)
    d = smax(d, -ell(x, Y, z, (88, 713, 74), (8, 11, 14)), 4)
    d = smin(d, ell(x, Y, z, (8, 822, 74), (42, 44, 22), rot(0, 0, .5)), 14)
    d = smax(d, -ell(x, Y, z, (14, 826, 100), (9, 19, 20), rot(0, 0, .35)), 5)
    d = smax(d, -ell(x, Y, z, (-166, 1050, 96), (7, 9, 13)), 4)
    # the lips of the hollow, and the hollow
    d = smin(d, limb(x, Y, z, (32, 905, 86), (-22, 985, 100), 14, 15), 14)
    d = smin(d, limb(x, Y, z, (36, 905, 86), (84, 990, 92), 14, 15), 14)
    d = smax(d, -hollow(x, Y, z), 7)
    d = np.minimum(d, smax(np.maximum(abs(x - 31) - 62, abs(z - 20) - 75), CAVE[0] - 1 - Y, 3))
    return smax(d, Y - FLOOR - 6, 4)


def hollow(x, Y, z):
    wide = tab(Y, (905, 0), (925, 12), (960, 36), (1000, 47), (1060, 54), (1100, 56), soft=3)
    cave = (np.sqrt(((x - 31 - (Y - 1000) * .02) / np.maximum(wide, .5)) ** 2 + (np.minimum(z - 40, 0) / 66) ** 2) - 1) * np.maximum(wide, 4) * .8
    return smax(smax(cave, Y - CAVE[0], 4), 912 - Y, 4)


def nets(v, lo, c, whole=K_.nets):
    """what stands on the ground needs no sole, and the hollow no floor under its floor"""
    P, T = whole(v, lo, c)
    m = P[T].mean(1)
    return P, T[(m[:, 1] < FLOOR + 4) & ~((m[:, 1] > CAVE[0] - 4) & (hollow(*(m - [0, 3, 0]).astype(np.float32).T) < 2))]


K_.nets = nets


# ---------- what is hung on it and stood before it, painted from the larger picture ----------
Q, UP = np.asarray(Image.open(os.path.join(ROOT, 'concept-art/props/concept_prop_elder_tree.jpg')).convert('RGB')), S.page.shape[0]
bare = Q[1080:1300, 1330:1800].copy()  # the steps, and their candles rubbed out
rub = np.zeros(bare.shape[:2], np.uint8)
for x0, y0, x1, y1 in ((1346, 1040, 1388, 1200), (1390, 1070, 1422, 1190), (1418, 1095, 1444, 1144), (1410, 1160, 1440, 1246), (1436, 1195, 1476, 1290), (1656, 1070, 1692, 1168), (1690, 1010, 1722, 1118), (1624, 970, 1662, 1064), (1598, 1010, 1626, 1062), (1730, 1090, 1768, 1190), (1345, 1040, 1475, 1106)):
    rub[max(0, y0 - 1080):max(0, y1 - 1080), max(0, x0 - 1330):x1 - 1330] = 1
bare = cv2.inpaint(bare, rub, 5, cv2.INPAINT_TELEA)
Q2 = Q.copy()
Q2[1080:1300, 1330:1800] = bare
S.page = np.concatenate([S.page, Q, Q2])
K, P2 = 2.85, UP * 2  # pixels of the larger picture to one of ours
q_ = lambda *p: np.array([(850 + a / 2, 80 + b / 2) for a, b in p])
FINE = .52


def surf(az, Y, lo=20, hi=190):
    """how far out the bark is, that way"""
    t = np.linspace(hi, lo, 120)
    d = tree(np.sin(az) * t, np.full(120, float(Y)), np.cos(az) * t)
    k = np.nonzero(d < 0)[0]
    return t[k[0]] if len(k) else lo


ROPE_Y = lambda az: 838 + 22 * np.cos(az)
ROPE_R = {}


def rope_r(az):
    if not ROPE_R:
        a = np.linspace(-np.pi, np.pi, 73)
        v = np.array([max(surf(t, ROPE_Y(t) + o, hi=125) for o in (-7, 0, 7)) for t in a])
        v = np.minimum(v, 108)
        ROPE_R['a'], ROPE_R['r'] = a, np.convolve(np.r_[v[-4:-1], v, v[1:4]], np.ones(7) / 7, 'valid') + 3.5
    return np.interp((az + np.pi) % (2 * np.pi) - np.pi, ROPE_R['a'], ROPE_R['r'])


def rope(n=112, m=7):
    rope_r(0)
    line = q_((930, 1090), (1000, 1100), (1100, 1100), (1200, 1085), (1290, 1055), (1345, 1030))
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]
    at = lambda s: np.stack([np.interp(s, L, line[:, j]) for j in (0, 1)], -1)
    # the picture of it is used `reps` times over: from its start to where its strands lie as they did there
    s = np.arange(0, L[-1])
    lum = np.stack([Q[(at(s)[:, 1] + o).astype(int), at(s)[:, 0].astype(int)].mean(1) for o in range(-9, 10, 3)], 1)
    end = min(range(150, len(s) - 24), key=lambda k: ((lum[:24] - lum[k:k + 24]) ** 2).mean())
    reps = round(2 * np.pi * np.mean(ROPE_R['r']) * K / end)
    f = np.arange(m + 1) / m * 2 * np.pi - np.pi / 2
    P, N, T, I = [], [], [], []
    for a in range(n):
        for e in (a, a + 1):
            az, k = e / n * 2 * np.pi, (a * reps % n + (e - a) * reps) / n
            c = np.array([np.sin(az), 0, np.cos(az)])
            nn = np.outer(np.cos(f), c) + np.outer(np.sin(f), [0, 1, 0])
            P.append(c * rope_r(az) + [0, ROPE_Y(az), 0] + nn * 8.4), N.append(nn), T.append(at(k * end) + np.c_[0 * f, 14.5 * np.sin(f) + UP])
        o = a * 2 * (m + 1)
        I += [[o + j, o + m + 1 + j, o + m + 2 + j] for j in range(m)] + [[o + j, o + m + 2 + j, o + j + 1] for j in range(m)]
    T = np.concatenate(T)
    x0, y0, x1, y1 = *(T.min(0).astype(int) - 2), *(T.max(0).astype(int) + 3)
    return dict(p=np.concatenate(P), n=np.concatenate(N), t=T, i=np.array(I), box=(x0, y0, x1 - x0, y1 - y0), size=.75, metal=0, tint=(.8, .78, .76))


STRIP = dict(
    white=q_((562, 955), (592, 1000), (560, 1050), (545, 1110), (510, 1180), (470, 1262), (455, 1240), (430, 1212), (415, 1238), (385, 1212), (455, 1155), (520, 1105), (560, 1010)),
    pink=q_((625, 1010), (640, 1010), (650, 1050), (638, 1110), (617, 1198), (573, 1188), (592, 1120), (612, 1055)),
    tag=q_((703, 1050), (715, 1050), (720, 1138), (738, 1148), (722, 1215), (703, 1250), (710, 1285), (674, 1342), (596, 1318), (617, 1260), (634, 1200), (667, 1132), (700, 1138)),
    slip=q_((800, 1070), (816, 1085), (813, 1200), (803, 1290), (776, 1360), (770, 1310), (751, 1298), (777, 1200), (787, 1110)),
    red=q_((886, 1045), (906, 1042), (897, 1140), (903, 1180), (898, 1290), (884, 1382), (866, 1368), (855, 1474), (840, 1438), (812, 1438), (847, 1350), (852, 1280), (870, 1170), (868, 1130)),
    long=q_((1375, 1000), (1403, 1000), (1398, 1080), (1406, 1190), (1470, 1252), (1438, 1248), (1462, 1330), (1435, 1313), (1410, 1340), (1397, 1260), (1374, 1190), (1376, 1090)),
    note=q_((1480, 1236), (1518, 1228), (1556, 1303), (1521, 1327)))


def strip(kind, put, size=1., out=2.5):
    """cloth or paper cut out along its painted edge. put: (across, down) => a place and which way is out"""
    from scipy.spatial import Delaunay
    q = STRIP[kind]
    o = np.array([q[:2, 0].mean(), q[:, 1].min()])
    # more corners down its length, so it can lie along the bark
    pts = np.concatenate([a + (b - a) * np.arange(k)[:, None] / k for a, b in zip(q, np.roll(q, -1, 0)) for k in [max(1, int(np.hypot(*(b - a)) / 24))]])
    tri = Delaunay(pts).simplices
    tri = np.array([t for t in tri if cv2.pointPolygonTest(q.astype(np.float32).reshape(-1, 1, 2), tuple(map(float, pts[t].mean(0))), False) > 0])
    d = (pts - o) / K * size
    a = [put(*v) for v in d]
    P, N = np.array([v[0] for v in a]), np.array([v[1] for v in a])
    n = len(P)
    return dict(p=np.r_[P + N * out / 2, P - N * out / 2], n=np.r_[N, -N], i=np.r_[tri, tri + n], t=np.r_[pts, pts] + [0, UP], size=FINE, metal=0, tint=(1.45, 1.42, 1.36) if kind in ('long', 'note') else None, c=np.r_[np.full(n, 1.2), np.full(n, .8)])


def hung(az, top=6, away=5, lean=.35):
    """on the rope, that way round: lying down the bark"""
    R0, c, s = rope_r(az) + 8, np.array([np.sin(az), 0, np.cos(az)]), np.array([np.cos(az), 0, -np.sin(az)])
    def put(a, d):
        Y = ROPE_Y(az) - top + d
        a2 = az + a / R0
        far = min(max(surf(a2, Y, hi=140), rope_r(az) - 8) + away, R0 + d * lean) if d > 18 else R0
        far = max(far, surf(a2, Y, hi=140) + 3)
        return c * far + s * a + [0, Y, 0], c
    return put


def bell(x, Y, z, s=1.):
    rows = [(1118, 3), (1150, 5), (1168, 12), (1180, 22), (1205, 27), (1230, 31), (1250, 42), (1257, 46), (1262, 38)]
    m = turned([(Y + (a - 1118) / 2 / K * s, b / 2 / K * s) for a, b in rows], x, z, 8)
    a = np.arctan2(m['n'][:, 0], m['n'][:, 2])
    t = np.array([(1010 + b * np.sin(q), a_) for (a_, b), q in zip(np.repeat(rows, 9, 0), a)])
    return dict(**m, t=q_(*t) + [0, UP], size=FINE, metal=.95, box=(1328, 635 + UP, 54, 86))


CANDLE = dict(  # middle, top of the flame, top of the wax, foot, half as wide
    a=(1368, 1040, 1066, 1133, 14), b=(1403, 1072, 1091, 1140, 11), c=(1430, 1098, 1112, 1140, 9), d=(1643, 973, 998, 1056, 13), e=(1705, 1012, 1038, 1103, 13), f=(1090, 1062, 1090, 1160, 14), g=(1123, 1124, 1140, 1180, 13),
    h=(1170, 1195, 1222, 1281, 13), i=(1212, 1215, 1238, 1282, 12), j=(1422, 1165, 1187, 1238, 13), k=(1451, 1200, 1216, 1242, 12), l=(1743, 1098, 1116, 1153, 12), m=(1800, 1110, 1130, 1182, 11), n=(1839, 1125, 1144, 1194, 13), o=(1674, 1067, 1085, 1122, 10),
    p=(1345, 897, 914, 955, 9), q=(1441, 883, 900, 948, 8), r=(1460, 922, 938, 976, 8), s=(1482, 933, 948, 990, 9), t=(1551, 945, 960, 1010, 9), u=(1583, 947, 968, 1030, 10), v=(1338, 967, 985, 1031, 10), w=(1382, 996, 1010, 1046, 8))


def candle(kind, x, Y, z, s=1.15):
    c, top, wax, foot, w = CANDLE[kind]
    h = wax - top
    rows = [(top, .3, 1.), (top + h * .45, 2.6, 4.5), (top + h * .72, 2.2, 3.5), (wax - 1, .8, 1.5), (wax, w * .8, w * .8), (wax + 5, w, w), (foot - 6, w, w), (foot, w * 1.25, w * 1.15)]
    n = 6
    m = turned([(Y - (foot - a) / K * s, b / K * s) for a, b, _ in rows], x, z, n)
    t = np.arange(n + 1) / n * 2 * np.pi
    tt = np.array([(c + p * np.sin(q), a + UP) for a, _, p in rows for q in t])
    return dict(**m, t=tt, size=FINE, metal=0, box=(c - 18, top - 3 + UP, 36, foot - top + 6), c=np.repeat([2.2 if j < 4 else 1.25 for j in range(len(rows))], n + 1))


FIGURE = dict(  # the shrine's saints: outline in the larger picture; how deep
    tall=(q_((1070, 1470), (1095, 1485), (1112, 1530), (1115, 1590), (1130, 1650), (1130, 1690), (1160, 1700), (1160, 1720), (1135, 1735), (1130, 1800), (1060, 1800), (1050, 1735), (1018, 1720), (1018, 1700), (1028, 1690), (1022, 1600), (1035, 1510)), 11),
    small=(q_((1150, 1730), (1168, 1760), (1185, 1800), (1192, 1838), (1230, 1850), (1230, 1885), (1130, 1892), (1090, 1850), (1118, 1830), (1125, 1770)), 12),
    veiled=(q_((1340, 1610), (1360, 1625), (1365, 1665), (1385, 1690), (1380, 1740), (1372, 1770), (1390, 1785), (1385, 1812), (1310, 1808), (1310, 1775), (1318, 1765), (1305, 1700), (1320, 1660), (1322, 1625)), 11))


def figure(kind, x, Y, z, s=1.15):
    o, deep = FIGURE[kind]
    mid, foot = (o[:, 0].min() + o[:, 0].max()) / 2, o[:, 1].max()
    m = plate((o - [mid, foot]) / K * s, 0, deep)
    t = m['p'][:, :2] / s * K + [mid, foot + UP]
    m['p'] = m['p'] + [x, Y, z]
    m['p'][m['p'][:, 2] < z, 0] = x + (m['p'][m['p'][:, 2] < z, 0] - x) * .55  # narrower behind
    # a rounded front: its slopes lean the way its outline does
    front = np.abs(m['n'][:, 2]) > .5
    m['n'][front] = m['n'][front] + np.c_[(m['p'][front, 0] - x) / 22, np.full(front.sum(), -.25), np.zeros(front.sum())]
    m['n'] /= np.linalg.norm(m['n'], axis=1, keepdims=True)
    t[~front] = (t[~front] - [mid, foot + UP - 40]) * .86 + [mid, foot + UP - 40]
    return dict(**m, t=t, size=.6, metal=0, box=(int(o[:, 0].min()) - 2, int(o[:, 1].min()) + UP - 2, int(np.ptp(o[:, 0])) + 5, int(np.ptp(o[:, 1])) + 5), c=np.where(front, 1.1, .5))


EDGE = [np.array(e, float) + [1000, 850] for e in (  # the three steps of the larger picture, left to right: where the tread ends and where the riser does
    [(352, 297), (420, 300), (490, 296), (560, 283), (620, 263), (688, 218)], [(352, 322), (420, 326), (490, 323), (560, 310), (625, 290), (698, 243)],
    [(356, 348), (430, 352), (520, 343), (600, 325), (670, 300), (742, 250)], [(356, 372), (430, 377), (520, 370), (600, 351), (670, 327), (748, 276)],
    [(408, 395), (480, 398), (560, 386), (640, 366), (700, 345), (778, 303)], [(412, 420), (480, 423), (560, 412), (640, 392), (700, 370), (786, 326)])]


def steps():
    """three low half-rounds, worn, a crack of gold running down them: tread for tread and riser for riser as painted"""
    out, n = [], 25
    a = np.linspace(-1.8, 1.8, n)
    s = np.interp(a, (-1.8, -1.2, 1.1, 1.8), (.25, 0, 1, .8))  # past the end of the picture, back again
    on = lambda e: np.stack([np.interp(s * 5, np.arange(6), e[:, j]) for j in (0, 1)], 1)
    for k, (R0, Y0, Y1) in enumerate(((73, 1076, 1091), (90, 1091, 1106), (107, 1106, 1123))):
        w = 1 + .014 * np.sin(a * 9 + R0) + .01 * np.sin(a * 23 + R0 * 2)
        ring = lambda q, Y: np.c_[STEPS[0] + np.sin(a) * R0 * w * q, np.full(n, float(Y)), STEPS[1] + np.cos(a) * R0 * w * q]
        top = on(EDGE[k * 2])
        inner = np.array([1520, 1062]) + (top - [1520, 1062]) * .55 if k == 0 else on(EDGE[k * 2 - 1])
        L = [ring(.55 if k == 0 else (73, 90)[k - 1] / R0 * .97, Y0), ring(.965, Y0), ring(1., Y0 + 2.5), ring(.975, Y0 + 4), ring(.98, Y1)]
        T = [inner, top - [0, 3], top + [0, 3], top + [0, 7], on(EDGE[k * 2 + 1])]
        up, o = np.full(n, -1.), np.zeros(n)
        N = [np.c_[o, up, o], np.c_[o, up, o], np.c_[np.sin(a), up * .8, np.cos(a)], np.c_[np.sin(a), o, np.cos(a)], np.c_[np.sin(a), o, np.cos(a)]]
        i = [[j * n + m, j * n + m + 1, (j + 1) * n + 1 + m] for j in range(4) for m in range(n - 1)] + [[j * n + m, (j + 1) * n + 1 + m, (j + 1) * n + m] for j in range(4) for m in range(n - 1)]
        c = np.repeat([1.05, 1.1, 1.1, .7, .55], n)
        if k == 0:  # its floor, back into the hollow
            j = 5 * n
            i += [[j, m + 1, m] for m in range(n - 1)] + [[j + 1, j + 2, j + 3], [j + 2, j + 4, j + 3], [j + 3, j + 4, j]]
            L.append([[STEPS[0], Y0, STEPS[1]], [-34, Y0, -30], [98, Y0, -30], [-34, Y0, 92], [98, Y0, 92]])
            N.append(np.tile([0, -1., 0], (5, 1))), T.append([[1520 + (x - 45) * 1.3, 1062 + (100 - z) * .25] for x, z in ((45, 100), (-34, -30), (98, -30), (-34, 92), (98, 92))])
            c = np.r_[c, 1., .5, .5, .95, .95]
        p, nn = np.concatenate(L), np.concatenate(N)
        out.append(dict(p=p, n=nn / np.linalg.norm(nn, axis=1, keepdims=True), i=np.array(i), t=np.concatenate(T) + [0, P2], box=(1340, 1050 + P2, 460, 230), size=.6, metal=None, tint=(.95, .93, .9), c=c))
    return out


def block(x, Y, z, h, a, box):
    """a broken stone, a face of the painted one on every side"""
    p, n, t, i = [], [], [], []
    M = rot(.12, a, .1)
    x0, y0, w, hh = box
    for ax in range(3):
        for s in (-1, 1):
            u, v = [(q + ax) % 3 for q in (1, 2)]
            N = np.zeros(3)
            N[ax] = s
            for cu, cv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                c = np.zeros(3)
                c[ax], c[u], c[v] = s, cu, cv
                k = 1 - .22 * (c[1] < 0) - .1 * (c[0] * c[2] > 0)
                p.append(M @ (c * k * h) + [x, Y, z]), n.append(M @ N), t.append([x0 + w * (.5 + .45 * cu), y0 + UP + hh * (.5 + .45 * cv)])
            j = len(p) - 4
            i += [[j, j + 1, j + 2], [j, j + 2, j + 3]]
    return dict(p=np.array(p), n=np.array(n), i=np.array(i), t=np.array(t), size=FINE, metal=0, tint=(.62, .5, .36) if w > 55 else None, box=(x0, y0 + UP, w, hh))


def boulder(c, h, a, k):
    """broken marble: the hull of some points on a worn box, each face a piece of a painted stone"""
    from scipy.spatial import ConvexHull
    g = np.random.default_rng(int(abs(c[0]) * 3 + h[0]))
    b = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float)
    b = np.concatenate([b * [1, 1, .55], b * [.55, 1, 1], b * [1, .5, 1]]) if h[0] > 15 else b
    b = b * np.array(h) * g.uniform(.8, 1.04, b.shape)
    M = rot(g.uniform(-.1, .1), a, g.uniform(-.1, .1))
    b = b @ M.T
    x0, y0, w, hh = ((1032, 1218, 88, 80), (1848, 985, 80, 80))[k]
    p, n, t, sh = [], [], [], []
    H = ConvexHull(b)
    for tri, e in zip(H.simplices, H.equations):
        N, q = e[:3], b[tri]
        u = np.cross(N, [0, 1, 0]) if abs(N[1]) < .8 else np.array([1., 0, 0])
        u /= np.linalg.norm(u)
        d = np.c_[q @ u, q @ np.cross(N, u)] / max(h) / 1.5
        p.append(q + c), n.append(np.tile(N, (3, 1)))
        sh += [(1.05 if N[1] < -.6 else .72) * (.9 if k else 1)] * 3
        t.append(np.array([x0 + w / 2, y0 + UP + hh / 2]) + d * [w * .47, hh * .47])
    return dict(p=np.concatenate(p), n=np.concatenate(n), i=np.arange(len(p) * 3).reshape(-1, 3), t=np.concatenate(t), size=FINE, metal=0, box=(x0, y0 + UP, w, hh), tint=((.82, .83, .84), (1.3, 1.3, 1.28))[k], c=np.array(sh))


BARK = (872, 262 + UP, 190, 74)  # a length of the great left bough


def limbed(L, sides=6):
    """the ends of the boughs that the sculpture leaves off"""
    from scipy.interpolate import PchipInterpolator
    L = np.array(L, float)
    k = np.nonzero(L[:, 1] < 600)[0]
    k0 = max(0, (k[0] if len(k) else len(L)) - 2)
    L = L[k0:]
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L[:, :3], axis=0), axis=1))]
    u = np.linspace(0, s[-1], max(3, int(s[-1] / 26) + 1))
    v = PchipInterpolator(s, L)(u)
    v[1:-1, :3] += np.random.default_rng(int(abs(L[0, 0]) * 7 + 3)).normal(0, 1, (len(v) - 2, 3)) * v[1:-1, 3:] * .16
    m = tube(v[:, :3], np.maximum(v[:, 3], 1.6), sides, cap=False)
    along = np.repeat(u, sides + 1) * 1.8 + L[0, 0] % 90
    along = 95 - np.abs(along % 380 - 190)  # there and back again
    ring = np.tile(np.abs((np.arange(sides + 1) / sides * 2 + .3) % 2 - 1), len(u))
    return dict(**m, t=np.c_[BARK[0] + 95 + along * .92, BARK[1] + 4 + ring * 64], box=BARK, size=FINE, metal=None, tint=(1.25, 1.2, 1.15), c=np.full(len(m['p']), .9))


def cord(A, B, sag, r0=2.6):
    A, B = np.array(A, float), np.array(B, float)
    t = np.linspace(0, 1, 9)[:, None]
    p = A + (B - A) * t + np.c_[np.zeros(9), sag * 4 * (t - t * t), np.zeros(9)]
    m = tube(p, r0, 4, cap=False)
    ring = np.tile(np.array([0, 1, 0, -1, 0]), 9)
    return p, dict(**m, t=np.c_[1335 + np.repeat(np.arange(9) % 2, 5) * 45, 629 + UP + ring * 12], box=(1330, 612 + UP, 55, 36), size=FINE, metal=0)


def ringlet(L, i, r0):
    """a cord wound round a bough"""
    A, B = np.array(L[i][:3], float), np.array(L[i + 1][:3], float)
    d = (B - A) / np.linalg.norm(B - A)
    e = np.cross(d, [0, 0, 1.])
    e /= np.linalg.norm(e)
    g = np.cross(d, e)
    a = np.arange(10) / 10 * 2 * np.pi
    m = tube(A + np.outer(np.cos(a), e) * r0 + np.outer(np.sin(a), g) * r0, 3, 4, close=True)
    return dict(**m, t=np.c_[np.full(len(m['p']), 1350.), 629 + UP + np.tile(np.array([0, 1, 0, -1, 0]), 10) * 12], box=(1330, 612 + UP, 55, 36), size=FINE, metal=0)


def extras():
    D = np.pi / 180
    out = [rope()] + steps()
    for kind, az, s in (('white', -78, 1), ('pink', -56, 1), ('tag', -44, 1), ('slip', -30, 1), ('red', -20, 1), ('long', 36, 1), ('long', 146, 1), ('red', 163, .75), ('long', -162, 1.05), ('white', -136, 1.), ('slip', 118, .9), ('slip', -112, .9)):
        out.append(strip(kind, hung(az * D), s))
    for az, s in ((-7, 1.15), (74, 1.3), (92, .9), (-97, 1.2), (124, 1.1)):
        c = rope_r(az * D) + (12 if az != -7 else 9)
        out.append(bell(np.sin(az * D) * c, ROPE_Y(az * D) + 2, np.cos(az * D) * c, s))
    az = 52 * D  # three rings and a note
    for j in range(3):
        c, Y = rope_r(az) + 7 + j, ROPE_Y(az) + 14 + j * 11
        a = np.arange(8) / 8 * 2 * np.pi
        m = tube(np.c_[np.sin(az) * c + np.cos(az) * np.cos(a) * 5.4, Y + np.sin(a) * 5.4, np.cos(az) * c - np.sin(az) * np.cos(a) * 5.4], 1.3, 4, close=True)
        out.append(dict(**m, t=np.tile([1352., 682 + UP], (len(m['p']), 1)) + m['n'][:, :2] * 6, box=(1328, 635 + UP, 54, 86), size=FINE, metal=.95, tint=(.7, .7, .7)))
    out.append(strip('note', hung(az, top=-40)))
    # cords of prayers, bough to rope
    for sx, L, i, kinds in ((-1, BOUGHS[0], 4, ('slip', 'slip', 'red', 'tag')), (1, BOUGHS[11], 4, ('red', 'slip', 'long'))):
        a = np.array(L[i][:3], float)
        out.append(ringlet(L, i, L[i][3] + 4))
        az = sx * 84 * D
        e = np.array([np.sin(az) * (rope_r(az) + 5), ROPE_Y(az), np.cos(az) * rope_r(az)])
        p, c = cord(a + [0, L[i][3] + 2, 2], e, 16)
        out.append(c)
        for kind, k in zip(kinds, np.linspace(.8, 5.2, len(kinds))):
            q = p[int(k)] + (p[int(k) + 1] - p[int(k)]) * (k % 1)
            out.append(strip(kind, lambda x, y, q=q: (q + [x, y, 0], np.array([0, 0, 1.])), .62 if kind != 'slip' else .8, 1.6))
    for q in (('f', -122, 1074, 98), ('g', -106, 1075, 116), ('h', -99, 1093, 154), ('i', -84, 1094, 160), ('a', -9, 1071, 126), ('b', 4, 1071, 142), ('c', 15, 1071, 155), ('j', 0, 1086, 168), ('k', 12, 1101, 190),
              ('d', 90, 1071, 122), ('o', 84, 1071, 146), ('e', 112, 1086, 142), ('l', 122, 1101, 158), ('m', 158, 1116, 150), ('n', 170, 1116, 172),
              ('p', -7, 1056, 24), ('q', 30, 1050, 8), ('r', 36, 1062, 26), ('s', 45, 1071, 44), ('t', 68, 1068, 42), ('u', 77, 1071, 66), ('v', -13, 1071, 84), ('w', 2, 1071, 72)):
        out.append(candle(q[0], q[1], q[2] + 5, q[3]))
    out += [figure('tall', 8, 1071, 14, 1.25), figure('small', 22, 1076, 46), figure('veiled', 57, 1069, 16, 1.2)]
    face = (1163, 1290, 56, 48)
    out += [boulder(*q) for q in STONES]
    out += [block(8, 1071, 12, (22, 7, 14), .1, face), block(56, 1073, 10, (18, 6, 12), -.1, face), block(48, 1073, 78, (7, 2.6, 5), .4, (1440, 1015, 50, 24))]
    out += [limbed(L, 7 if L[0][3] > 30 else 5) for L in BOUGHS if min(p[1] for p in L) < 600]
    return out


patch = cv2.GaussianBlur(Q[300:480, 1180:1290].astype(np.float32) / 255, (0, 0), .8)


def bark(x, Y, z, c):
    """where blossom hides the boughs, and between the roots: bark of the trunk, its grain along the bough"""
    out = (np.abs(x) > 95) & (Y < 830)
    g = np.where(out, np.hypot(x, z) * .8 + Y * .3, Y)
    a = np.where(out, Y + z * .7, np.arctan2(x, z) * 95)
    back = lambda v, n: np.abs(v * 2.2 % (2 * n - 2) - (n - 1))
    from scipy.ndimage import map_coordinates
    q = np.stack([map_coordinates(patch[..., j], [back(g, 180), back(a, 110)], order=1, mode='nearest') for j in range(3)], 1)
    q = q * (.95 - .3 * ss(880, 1080, Y))[:, None]
    k = ((1 - ss(3, 12, hollow(x, Y, z))) * (1 - ss(75, 100, z)))[:, None]  # and in the hollow, candlelight from below
    lit = ss(930, 1080, Y)[:, None]
    return q + (q * (.3 + [[.95, .56, .24]] * lit) + [[.07, .037, .012]] * lit - q) * k


if __name__ == '__main__':
    if sys.argv[1:2] == ['look']:
        S.look(tree, sys.argv[2])
    else:
        S.bake(tree, (-352, 585, -262), (352, 1126, 262), cell=2., tris=7900, sheet=(1536, 1024), body=(1240, 1024), extras=extras(), tone=None, fill=bark, sink=.3, deep=12, locks=26, cutmost=6, bright=1.14)
