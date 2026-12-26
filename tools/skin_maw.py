"""The skin of the Orchard Maw: python tools/skin_maw.py, before tools/maw.mjs. Places are the painting's own pixels, as in locals.py."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from gear import path
from locals import Skin, grainy, refilled, soft
from shelf import grown, opened, picked, spread

GOLD = np.array([0.9, 0.81, 0.62], np.float32)
GREY = np.array([0.3, 0.59, 0.11], np.float32)


# the painted briars that stand before what moves, or lie where the sculpted ones do not: (how thick, places ...), twice as large as painted, from
# 1000, 340 for his side and from 1880, 340 for his back
SIDE = [
    (104, (350, 850), (345, 760), (355, 690)), (100, (355, 690), (392, 636), (450, 585), (500, 545), (545, 525)), (44, (530, 512), (590, 515), (630, 545), (628, 585), (590, 605)), (76, (506, 505), (526, 450), (521, 390), (511, 330), (538, 295), (566, 272), (620, 267), (690, 268)),
    (40, (690, 262), (725, 235), (745, 180), (775, 130)), (40, (545, 265), (540, 220), (520, 170), (490, 150), (455, 105)), (22, (490, 152), (455, 170), (450, 200), (468, 212)), (30, (650, 300), (650, 250), (668, 190)), (26, (548, 280), (552, 350)), (30, (500, 330), (460, 300)),
    (44, (590, 515), (640, 505), (690, 470), (712, 420), (708, 380), (740, 345), (790, 325), (820, 355)), (26, (705, 375), (660, 345), (610, 345), (592, 385)), (22, (700, 485), (770, 495)), (24, (700, 445), (765, 432)), (24, (625, 565), (680, 585), (722, 565)), (50, (400, 560), (395, 500)), (50, (330, 640), (290, 605)),
    (54, (180, 690), (235, 745), (250, 830), (235, 900), (255, 960)), (30, (240, 750), (240, 675)), (30, (250, 850), (285, 795)), (34, (225, 880), (190, 845)),
    (40, (380, 1000), (385, 930), (410, 880), (455, 845), (482, 800), (480, 755), (520, 715), (580, 700), (625, 735), (618, 778), (575, 785), (555, 765)), (24, (475, 790), (452, 772)), (22, (520, 715), (515, 675), (490, 665)), (22, (580, 705), (620, 690), (632, 655)), (30, (330, 850), (290, 880)),
]
BACK = [
    (66, (240, 1290), (190, 1210), (160, 1120)), (52, (160, 1120), (140, 1010), (108, 940), (100, 860)), (56, (160, 1120), (230, 1050), (260, 960), (300, 900), (370, 850), (430, 800), (455, 690)), (46, (200, 1100), (260, 1090), (330, 1120), (410, 1130), (480, 1165), (585, 1158)),
    (34, (415, 1130), (440, 1085), (520, 1070)), (40, (255, 980), (195, 950)), (36, (270, 890), (250, 815)), (30, (300, 890), (365, 895)), (26, (345, 860), (342, 765)), (34, (335, 1130), (365, 1200)), (26, (430, 805), (510, 790)), (60, (200, 1250), (300, 1345), (400, 1395)),
    (34, (230, 1250), (330, 1290), (385, 1285)), (30, (310, 1215), (355, 1290)), (26, (330, 1290), (400, 1350), (470, 1370), (530, 1350)),
    (60, (1200, 1290), (1165, 1170), (1155, 1050), (1080, 1000)), (46, (1080, 1000), (1040, 940), (1030, 870), (960, 830), (912, 770)), (50, (1060, 1000), (1000, 1060), (920, 1090), (860, 1060), (850, 1010), (795, 1003)), (28, (990, 1080), (965, 1155)), (28, (880, 1085), (835, 1110)),
    (50, (1165, 1030), (1190, 920), (1155, 805)), (30, (1200, 940), (1240, 865)), (34, (1030, 940), (1000, 930)), (40, (1160, 1220), (1080, 1230), (1040, 1290)), (34, (1060, 1230), (1040, 1190), (1062, 1180)), (56, (1285, 960), (1275, 1100), (1210, 1260), (1100, 1365), (970, 1420)), (40, (1195, 1100), (1240, 1045)),
]


# teeth as they are painted: x and y of the root, of the point, and how thick
TEETH = [
    (392, 535, 407, 645, 22), (447, 527, 451, 577, 13), (481, 520, 484, 563, 13), (527, 520, 524, 565, 13), (558, 527, 552, 574, 13), (604, 537, 595, 636, 22), (650, 580, 648, 623, 12), (680, 597, 704, 657, 17), (695, 652, 702, 693, 14), (702, 692, 705, 720, 11), (332, 588, 337, 625, 11), (309, 622, 325, 670, 13), (295, 665, 307, 690, 10), (282, 692, 283, 712, 8),
    (295, 858, 302, 841, 9), (310, 894, 316, 843, 14), (334, 914, 336, 887, 10), (356, 928, 358, 882, 14), (405, 962, 406, 857, 25), (456, 969, 461, 917, 15), (491, 972, 491, 935, 12), (527, 974, 527, 931, 14), (584, 954, 577, 906, 16), (632, 944, 627, 866, 21), (659, 915, 659, 884, 10), (687, 898, 704, 812, 18),
    (1602, 545, 1650, 647, 22), (1632, 535, 1662, 580, 16), (1550, 596, 1565, 628, 11), (1520, 632, 1558, 672, 14), (1553, 625, 1572, 667, 12), (1580, 596, 1595, 636, 11), (1493, 668, 1509, 689, 9), (1450, 694, 1460, 710, 8),
    (1500, 860, 1509, 838, 11), (1535, 892, 1558, 840, 17), (1566, 906, 1575, 881, 10), (1592, 922, 1606, 873, 14), (1635, 942, 1670, 820, 24), (1665, 940, 1690, 875, 16), (1580, 810, 1583, 798, 8), (1610, 862, 1617, 834, 10),
]


# the egg, as tools/maw.mjs has it: at each height how far it reaches to its sides, behind and before
ROWS = np.array([[402, 2, 2, 28], [406, 40, 26, 80], [415, 82, 60, 132], [435, 128, 105, 196], [460, 168, 150, 224], [490, 206, 190, 262], [530, 251, 227, 300], [600, 276, 269, 316], [670, 290, 295, 320], [740, 300, 306, 326], [810, 300, 304, 328], [880, 298, 298, 328], [940, 285, 266, 324], [980, 266, 246, 302], [1020, 235, 215, 262], [1060, 193, 170, 213], [1090, 150, 130, 143], [1108, 88, 80, 90], [1118, 2, 2, 2]], np.float32)
FRONT = 1.65
# where the mouth is in the pictures from before and from beside, and in the one from behind and above
MOUTH = [(205, 775), (210, 740), (235, 690), (275, 660), (280, 645), (270, 600), (262, 555), (320, 545), (330, 560), (360, 515), (395, 500), (440, 498), (470, 455), (484, 430), (500, 450), (530, 480), (540, 495), (600, 485), (650, 510), (655, 545), (700, 548), (720, 600), (735, 660), (750, 700), (765, 760), (790, 765), (770, 810), (745, 830), (745, 880), (725, 895), (725, 915), (690, 920), (680, 960), (610, 965), (585, 970), (580, 1000), (520, 1040), (514, 1065), (500, 1030), (470, 985), (400, 1000), (370, 960), (345, 935), (290, 945), (285, 935), (260, 860), (250, 830), (215, 840), (205, 800)]
CORNER = [(1800, 470), (1640, 470), (1632, 490), (1590, 500), (1545, 555), (1490, 545), (1420, 540), (1450, 560), (1470, 590), (1500, 620), (1490, 640), (1440, 680), (1430, 710), (1350, 725), (1335, 765), (1300, 795), (1255, 810), (1350, 800), (1380, 820), (1430, 835), (1480, 835), (1490, 875), (1515, 885), (1505, 945), (1530, 955), (1590, 925), (1620, 945), (1640, 960), (1690, 925), (1800, 925)]
ABOVE = [(1935, 380), (1985, 562), (2000, 560), (2010, 545), (2030, 548), (2065, 520), (2100, 494), (2130, 484), (2193, 470), (2203, 500), (2212, 515), (2230, 535), (2236, 558), (2242, 568), (2250, 540), (2262, 520), (2288, 500), (2296, 482), (2330, 486), (2360, 492), (2425, 545), (2440, 575), (2470, 592), (2480, 545), (2540, 380)]
# the spikes, for those are sculpted: root and point
SPIKES = [(382, 480, 365, 434, 9), (617, 478, 640, 428, 9), (607, 425, 625, 384, 8), (692, 487, 702, 465, 7), (733, 555, 773, 540, 8), (781, 652, 798, 641, 6), (1583, 478, 1585, 437, 9), (1614, 470, 1626, 428, 9), (1470, 404, 1472, 378, 7), (2106, 505, 2084, 463, 9), (2354, 505, 2378, 463, 9), (1992, 604, 1954, 588, 8), (2486, 645, 2528, 639, 8)]


def unrolled(front, side, back, n, down):
    """The whole shell seen from straight above him (down: from below), its edges laid out flat: each place taken from the picture that sees it best"""
    v, u = (np.mgrid[0:n, 0:n].astype(np.float32) - n / 2) / (n / 2) * np.radians(110)
    t, a = np.hypot(u, v), np.arctan2(u, v)
    d = [np.sin(t) * np.sin(a), np.cos(t) * (1 if down else -1), np.sin(t) * np.cos(a)]
    lo, hi = np.zeros_like(t), np.full_like(t, 460)
    for _ in range(18):
        m = (lo + hi) / 2
        x, y, z = d[0] * m, 760 + d[1] * m, d[2] * m
        w = np.interp(y, ROWS[:, 0], ROWS[:, 1])
        k = np.where(z > 0, np.interp(y, ROWS[:, 0], ROWS[:, 3]), np.interp(y, ROWS[:, 0], ROWS[:, 2]))
        q = np.abs(z) * np.clip(w / np.maximum(k, 1), 0.6, 1.3)
        inside = (y > 402) & (y < 1118) & (np.where(z > 0, (np.abs(x) ** FRONT + q**FRONT) ** (1 / FRONT), np.hypot(x, q)) < w)
        lo, hi = np.where(inside, m, lo), np.where(inside, hi, m)
    x, y, z = d[0] * lo, 760 + d[1] * lo, d[2] * lo
    P = np.dstack([x, -y, z]).astype(np.float32)
    P = np.dstack([np.asarray(Image.fromarray(P[..., i], 'F').resize((n // 8, n // 8), Image.BILINEAR).resize((n, n), Image.BICUBIC)) for i in range(3)])
    N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))
    N /= np.maximum(np.linalg.norm(N, axis=2), 1e-6)[..., None]
    N *= np.sign((N * P).sum(2) + N[..., 1] * 760)[..., None]
    # the third picture looks down on his back from well above: his upper lip is its horizon. turn: 0 straight behind him, 90 the top, 130 the lip
    turn = np.degrees(np.arctan2(760 - y, -z))
    turn = np.where(turn < -90, -90, turn)
    g = np.interp(turn, [-90, -45, 0, 45, 85, 126, 133, 170], [1064, 966, 868, 770, 672, 507, 487, 480])
    by = 780 - (780 - g) * np.sqrt(np.clip(1 - (x / 300) ** 2, 0.05, 1))
    see = [np.clip(N[..., 2], 0, 1) * 1.02, np.abs(N[..., 0]) * 0.98, np.clip(N[..., 1] * 0.68 - N[..., 2] * 0.73, 0, 1) * 1.3 + 0.02]
    if down:
        see[0] = see[0] + 0.5 * np.clip(-N[..., 1], 0, 1) * (z > 0)
    # nobody paints him from below: there it is whichever is nearer
    see = [np.maximum(see[0], 0.16 * (z > 0)), see[1], np.maximum(see[2], 0.16 * (z <= 0))]
    W = [s**9 for s in see]
    out = sum(picked(p, i, j) * w[..., None] for p, i, j, w in ((front, 494 + x, y, W[0]), (side, 1387 + z, y, W[1]), (back, 2230 - x, by, W[2])))
    return np.maximum(out / np.maximum(sum(W), 1e-6)[..., None], [44, 36, 28])


def along(a, axis, w, h):
    """What is painted along a bent thing, laid out straight. axis: [(x, y, half as wide), ...] from its root to its point"""
    P = np.array(axis, np.float32)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]
    t = np.linspace(0, d[-1], w)
    x, y, r = [np.interp(t, d, P[:, i]) for i in range(3)]
    dx, dy = np.gradient(x), np.gradient(y)
    n = np.maximum(np.hypot(dx, dy), 1e-4)
    v = np.linspace(-0.82, 0.82, h)[:, None]
    return picked(a, x - dy / n * r * v, y + dx / n * r * v)


def maw():
    S = Skin('maw', '02_painted_orchards/turnaround_07_orchard_maw.jpg', [1860, 2064], even=0.12, lift=1.04)
    A, (h, w) = S.art, S.night.shape
    own = A.copy()
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    g = np.asarray(Image.fromarray(np.clip(S.raw, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
    L, R, B = g @ GREY, g[..., 0], g[..., 2]
    # the briars painted over the shell are sculpted, and the upper half of it moves under them: the marble there is made good
    egg = ((xx - 1387) / 306) ** 2 + ((yy - 760) / 360) ** 2 < 1
    egg &= ~S.poly([(1255, 806), (1340, 730), (1440, 700), (1490, 640), (1440, 560), (1420, 535), (1500, 480), (1600, 470), (1640, 440), (1760, 440), (1760, 980), (1500, 960), (1480, 850), (1350, 810)])
    egg &= ~S.poly([(1500, 430), (1700, 430), (1700, 560), (1500, 560)], [(1340, 1040), (1460, 1040), (1460, 1140), (1340, 1140)])
    round2 = ((xx - 2230) / 296) ** 2 + ((yy - 760) / 322) ** 2 < 1
    round2 &= ~S.poly([(1930, 300), (2540, 300), (2540, 560), (2420, 560), (2330, 470), (2280, 440), (2265, 560), (2225, 560), (2215, 470), (2100, 470), (1990, 580), (1930, 590)])
    vines = np.zeros(egg.shape, bool)
    for ox, oy, lines in ((1000, 340, SIDE), (1880, 340, BACK)):
        for wide, *P in lines:
            vines |= path([(ox + x / 2, oy + y / 2) for x, y in P], wide / 2 + 5, egg.shape)
    vines &= S.solid
    hole = grown(vines, 3) & (egg | round2)
    marble = (egg | round2) & (L > 140 - 52 * np.clip((yy - 780) / 200, 0, 1)) & (R - B < 55)
    A[:] = refilled(A, hole, [(np.ones_like(hole), marble)], 5)
    m = soft(hole, 3)
    A[:] = A * (1 - 0.75 * m) + np.asarray(Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32) * 0.75 * m
    # and so are the gums under each tooth, for those are sculpted too
    def horns(T):
        out = []
        for x0, y0, x1, y1, r in T:
            n = np.hypot(x1 - x0, y1 - y0)
            dx, dy = (x1 - x0) / n, (y1 - y0) / n
            out.append([(x0 - dy * r - dx * 7, y0 + dx * r - dy * 7), (x0 + dy * r - dx * 7, y0 - dx * r - dy * 7), (x0 + dy * r * 0.8 + dx * n * 0.5, y0 - dx * r * 0.8 + dy * n * 0.5), (x1 + dx * 5, y1 + dy * 5), (x0 - dy * r * 0.8 + dx * n * 0.5, y0 + dx * r * 0.8 + dy * n * 0.5)])
        return S.poly(*out)

    teeth = grown(horns([(*q, r * 0.85) for *q, r in TEETH]), 1) & S.solid
    pink = (R > g[..., 1] * 1.32) & (L > 62) & (L < 150) & (B > g[..., 1] * 0.95)
    deep = (R > g[..., 1] * 1.2) & (L < 60)
    A[:] = refilled(A, teeth, [(np.ones_like(teeth), S.solid & pink & ~grown(teeth, 2))], 9)
    # new cracks where the old ones were lost
    rng = np.random.default_rng(3)
    im = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(im)
    ys, xs = np.nonzero(grown(vines, -3))
    for i in rng.choice(len(ys), 34, replace=False):
        x, y, t = float(xs[i]), float(ys[i]), rng.uniform(0, 6.28)
        P = [(x, y)]
        for _ in range(rng.integers(4, 9)):
            t += rng.normal(0, 0.6)
            P.append((P[-1][0] + 12 * np.cos(t), P[-1][1] + 12 * np.sin(t)))
        d.line(P, fill=int(rng.uniform(110, 210)), width=2)
    k = (np.asarray(im.filter(ImageFilter.GaussianBlur(0.7))) / 255)[..., None] * soft(hole, 2)
    A[:] = A * (1 - k * 0.75) + np.array([104, 74, 58]) * k * 0.75
    # the light of the game is brighter than the painter's: pale marble is taken down, so that its cracks still show
    pale = np.clip((A @ GREY - 110) / 60, 0, 1)[..., None]
    A[:] = A * (1 - 0.17 * pale)
    s = 0.86
    S.put('front', (195, 385, 800, 1130), (0, 0), s)
    S.put('side', (1070, 385, 1705, 1130), (524, 0), s)
    # the shell by itself: no mouth, no spikes, nothing beside it
    def bare(open_, by):
        spikes = [[(x0 - (y1 - y0) / 45 * r, y0 + (x1 - x0) / 45 * r), (x0 + (y1 - y0) / 45 * r, y0 - (x1 - x0) / 45 * r), (x1 + (x1 - x0) * 0.1, y1 + (y1 - y0) * 0.1)] for x0, y0, x1, y1, r in SPIKES]
        gone, hurt = grown(~S.solid, 5) | grown(S.poly(open_), by) | grown(S.night, 5), grown(S.poly(*spikes), 3)
        # only marble runs on over the broken edge, none of the gold or the gum beside it
        k = soft(gone, 2)
        return spread(A, gone | hurt) * (1 - k) + spread(A, gone | hurt | grown((R - B > 42) | (L < 118), 2)) * k

    ring = lambda x0, w_, top, low: S.poly([(x0 + w_ * np.cos(t), (top + low) / 2 + (low - top) / 2 * np.sin(t)) for t in np.linspace(0, 6.283, 60)])
    F, D, K = bare(MOUTH, 3), bare(CORNER, 3), bare(ABOVE, 3)
    F = spread(F, ~ring(494, 292, 408, 1112) & (xx < 900))
    K = spread(K, ~ring(2230, 288, 476, 1070) & (xx > 1850))
    for key, at, down in (('crown', (0, 1180), False), ('bowl', (890, 1180), True)):
        S.tile(key, unrolled(F, D, K, 880, down), at, (440, 440))
    # the briars themselves, with nothing of the shell beside them
    wood = opened(S.solid & ((L < 124) | ((R - B > 34) & (L < 165))) & (xx > 995) & (xx < 1440) & (yy < 1130) & (S.poly([(990, 380), (1440, 380), (1440, 1130), (990, 1130)])), 2)
    S.put('vine', (998, 385, 1432, 1130), (1074, 0), s, art=spread(own, ~grown(wood, -1)), shrink=-99)
    # its throat: dark, and streaked towards the middle
    H, W = 240, 300
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    x, y = (u - W / 2) / (W / 2), (v - H / 2) / (H / 2)
    r, a = np.hypot(x, y), np.arctan2(y, x)
    streak = grainy((64, 512), 1.6, 21)
    q = picked(np.repeat(streak[..., None], 3, 2), (a / 6.2832 + 0.5 + 0.05 * r) * 510, np.clip(r, 0, 1.4) * 44)[..., 0]
    t = np.clip(r * 1.05 - 0.1, 0, 1)[..., None] ** 1.3
    S.tile('throat', (np.array([36, 12, 17]) * (1 - t) + np.array([158, 72, 80]) * t) * (1 + 0.26 * q[..., None]), (384, 650), (W / 2, H / 2))
    # the lower gum, wet and in soft folds: the painted one is nearly all behind its teeth
    H, W = 110, 370
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    fold = np.asarray(Image.fromarray(np.clip(grainy((H // 5, W), 6, 31) * 40 + 128, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 128 - 1
    t = (v / H)[..., None]
    gum = np.array([164, 94, 98]) * (1 - t) + np.array([106, 52, 58]) * t
    gum = gum * (1 + 0.55 * fold + 0.05 * grainy((H, W), 2, 32))[..., None]
    wet = np.clip(grainy((H, W), 3.2, 33) * (1 - v / H) - 1.15, 0, 1)[..., None]
    S.tile('gum', (gum * (1 - 0.5 * wet) + np.array([240, 196, 196]) * 0.5 * wet).astype(np.float32), (0, 660), (W / 2, 0))
    # petals, each cut out by hand. Where the pear lies before one, its colours run on
    pear = S.poly([(395, 800), (402, 765), (430, 735), (462, 718), (485, 700), (500, 695), (540, 700), (548, 720), (548, 770), (552, 820), (538, 850), (505, 872), (468, 880), (430, 865), (405, 840)], [(508, 722), (520, 690), (545, 674), (560, 680), (556, 692), (535, 700), (524, 728)])
    teeth = S.poly([(365, 520), (415, 520), (413, 600), (408, 650), (398, 645), (380, 600)], [(580, 525), (630, 525), (622, 590), (594, 640), (586, 620)], [(380, 960), (430, 960), (412, 880), (405, 852), (396, 880)], [(608, 950), (655, 950), (640, 880), (625, 862), (616, 890)], [(566, 950), (602, 950), (588, 920), (575, 900), (570, 920)])
    clear = spread(own, grown(pear | teeth, 3) & S.poly([(300, 580), (680, 580), (680, 960), (300, 960)]))
    P = {
        'petUR': [(444, 673), (456, 640), (478, 624), (505, 616), (528, 606), (560, 604), (580, 606), (590, 602), (612, 612), (628, 630), (640, 648), (646, 668), (644, 690), (630, 722), (615, 742), (600, 757), (586, 757), (568, 742), (560, 722), (556, 700), (540, 680), (516, 668), (490, 664), (470, 668), (452, 675)],
        'petUL': [(480, 614), (450, 606), (418, 614), (398, 634), (390, 662), (375, 690), (352, 712), (338, 730), (342, 742), (372, 732), (394, 718), (402, 726), (440, 700), (500, 682), (540, 690), (520, 660), (490, 640)],
        'petDL': [(372, 732), (390, 736), (399, 748), (396, 776), (396, 800), (404, 830), (430, 868), (470, 882), (520, 880), (560, 890), (612, 920), (560, 918), (500, 912), (430, 915), (404, 900), (385, 890), (372, 880), (366, 850), (345, 835), (328, 822), (315, 808), (317, 792), (326, 785), (332, 770), (345, 758), (362, 750)],
        'petDR': [(470, 879), (500, 860), (545, 842), (562, 820), (576, 796), (594, 780), (605, 782), (607, 800), (598, 812), (592, 824), (612, 824), (640, 821), (652, 830), (657, 845), (652, 856), (650, 880), (644, 898), (620, 920), (590, 914), (560, 900), (520, 906), (490, 900)],
    }
    x0 = 700
    for key, pts in P.items():
        l, t, r, b = min(p[0] for p in pts) - 5, min(p[1] for p in pts) - 5, max(p[0] for p in pts) + 5, max(p[1] for p in pts) + 5
        S.put(key, (l, t, r, b), (x0, 650), 0.9, art=clear, mask=S.poly(pts))
        x0 += round((r - l) * 0.9) + 6
    S.put('pear', (385, 665, 570, 890), (384, 900), 1.2, art=spread(own, ~grown(pear, -2)), shrink=-99)
    # teeth and spikes, laid out from their roots to their points
    n = (40, 150)
    S.tile('fang', along(own, [(393, 538, 20), (394, 570, 19), (398, 600, 14), (403, 625, 8), (407, 643, 2.5)], n[1], n[0]) * GOLD, (700, 900), (0, 20))
    S.tile('tusk', along(own, [(405, 955, 21), (405, 930, 17), (406, 900, 11), (406, 878, 7), (406, 862, 2.5)], n[1], n[0]) * 0.86, (700, 944), (0, 20))
    S.tile('spike', along(own, [(614, 478, 26), (620, 466, 14), (627, 450, 9), (634, 436, 3)], n[1], n[0]) * GOLD * 1.16, (700, 988), (0, 20))
    # roots: green where they leave it, red at their ends, with grooves along them and gold leaf in places
    n = (96, 640)
    v, u = np.mgrid[0 : n[0], 0 : n[1]].astype(np.float32)
    lines = np.asarray(Image.fromarray(np.clip(grainy((n[0], 80), 1.1, 8) * 44 + 128, 0, 255).astype(np.uint8)).resize((n[1], n[0]), Image.BICUBIC)).astype(np.float32) / 128 - 1
    t = np.clip(u / n[1] * 1.25 - 0.12 + 0.12 * grainy(n, 26, 41), 0, 1)[..., None]
    root = (np.array([84, 86, 56], np.float32) * (1 - t) + np.array([112, 76, 66], np.float32) * t) * (1 + 1.0 * lines + 0.08 * grainy(n, 1, 6))[..., None]
    root *= (1.16 - 0.62 * (np.abs(v / n[0] - 0.5) * 2) ** 1.6)[..., None]
    leafy = grainy(n, 9, 77) + 0.5 * grainy(n, 3, 78)
    k = (np.clip((leafy - 1.75) * 4, 0, 1) * (u < 430) * (np.abs(v - 48) < 40))[..., None]
    root = root * (1 - k) + np.array([176, 128, 52]) * (1 + 0.22 * grainy(n, 1.4, 12))[..., None] * k
    S.tile('root', root, (860, 900), (0, 48))
    a = np.linspace(0, 1, 60)[None, :, None]
    S.tile('honey', np.repeat(np.array([104, 50, 12]) * (1 - a) + np.array([176, 106, 34]) * a, 24, 0).astype(np.float32), (860, 1010), (0, 12))
    S.save()


if __name__ == '__main__':
    maw()
