"""The haetae, after concept-art/props/turnaround_statue_haetae.jpg: python tools/stand_haetae.py [look out.jpg]
Its two flanks differ: one forepaw is up on the ball (+x), the other is planted. The page shows the first from the side; the second is that same picture
turned round, with the planted leg of the fourth figure laid over it."""
import sys
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, map_coordinates
from weeper import tab
from statue_kit import BACK, FRONT, LEFT, NIGHT, RIGHT, TOP, G, Statue, View, ell, gilt, limb, smax, smin, ss, tube, turned

MID = 1031  # the column of the side view where z = 0
r = lambda *a: np.sqrt(sum(np.asarray(q) ** 2 for q in a))


class Seen(View):
    """a View of a picture of its own (pic), that trims only where it is near (from its own side) below the row `low`: the far feet are drawn too high.
    skip: it starts to look only this far in, past what stands in the way"""
    pic, low, ease, skip = None, 9999, 0, 0

    def open(s, page):
        super().open(page if s.pic is None else s.pic)

    def eye(s, m=1):
        e = super().eye(m)
        e['c'] = e['c'] + s.f * s.skip
        return e

    def cut(s, x, Y, z, m=1):
        near = ss(120, 150, z) if s.f[2] < 0 else ss(100, 70, z)
        return super().cut(x, Y, z, m) - s.ease - 80 * (1 - near) * ss(s.low - 30, s.low + 30, Y)


class Sculpture(Statue):
    def trimmed(s, F, round_=12, grow=1.):
        return super().trimmed(F, round_, grow)


S = Sculpture('haetae', 'concept-art/props/turnaround_statue_haetae.jpg', floor=1222, tall_px=856, tall=1.75, views=dict(
    front=Seen(FRONT, (80, 310, 545, 940), 352),
    side=Seen(LEFT, (670, 310, 730, 940), MID),
    far=Seen(RIGHT, (1320, 310, 730, 940), 2720 - MID, trim=False),
    back=Seen(BACK, (1420, 310, 525, 940), 1682),
    crown=Seen(TOP, (0, 0, 360, 260), 180, row=40, say=.7, trim=False),  # nobody painted it, nor the front of the hind toes: see pictures()
    toes=Seen(FRONT, (0, 1120, 560, 120), 280, trim=False)))


def region(pts):
    """how far outside a polygon of the page, as (column, row) => distance"""
    p = np.array(pts, float)
    o = p.min(0) - 90
    w, h = (np.ptp(p, 0) + 180).astype(int)
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.int32((p - o).round())], 1)
    d = G((edt(m == 0) - edt(m > 0)).astype(np.float32), 1.5)
    # beyond the picture it is simply far
    return lambda a, b: map_coordinates(d, [np.asarray(b) - o[1], np.asarray(a) - o[0]], order=1, mode='nearest')


WING = region([(872, 790), (885, 745), (905, 725), (925, 725), (950, 712), (975, 690), (984, 700), (982, 718), (1010, 703), (1030, 680), (1038, 657), (1047, 668), (1046, 690), (1090, 660), (1120, 620),
               (1138, 581), (1150, 590), (1152, 625), (1137, 655), (1160, 643), (1165, 655), (1152, 690), (1132, 712), (1150, 706), (1150, 725), (1117, 750), (1127, 757), (1117, 775), (1087, 785), (1102, 793),
               (1097, 806), (1057, 812), (1067, 822), (1055, 836), (1022, 833), (1032, 846), (1000, 850), (970, 837), (957, 822), (957, 840), (940, 860), (915, 869), (890, 852), (873, 822)])
FLAME = region([(912, 1004), (930, 990), (940, 965), (975, 960), (983, 938), (973, 915), (988, 900), (1018, 905), (1032, 887), (1052, 889), (1037, 915), (1032, 947), (1000, 967), (988, 1002), (952, 1014), (925, 1019)])
EAR = region([(866, 455), (880, 440), (905, 430), (936, 418), (942, 440), (938, 470), (920, 495), (895, 502), (872, 492)])
MOUTH = region([(690, 612), (725, 612), (770, 604), (800, 594), (822, 582), (836, 590), (838, 610), (820, 632), (795, 646), (770, 657), (735, 655), (690, 655)])
TAIL = region([(1700, 738), (1684, 765), (1673, 800), (1668, 850), (1640, 868), (1623, 898), (1603, 908), (1600, 940), (1610, 985), (1588, 1000), (1583, 1035), (1600, 1072), (1637, 1064), (1655, 1110), (1650, 1160), (1640, 1205),
               (1665, 1224), (1700, 1224), (1725, 1200), (1737, 1120), (1742, 1082), (1767, 1072), (1777, 1045), (1762, 1015), (1762, 980), (1750, 963), (1757, 945), (1757, 915), (1737, 896), (1727, 898), (1727, 855), (1702, 800)])
TAILSIDE = region([(1330, 740), (1300, 762), (1290, 800), (1256, 808), (1258, 835), (1238, 860), (1222, 890), (1222, 910), (1240, 950), (1262, 975), (1264, 1010), (1280, 1040), (1312, 1042), (1326, 1070), (1310, 1100), (1290, 1115),
                   (1262, 1105), (1225, 1120), (1215, 1180), (1290, 1180), (1345, 1155), (1375, 1112), (1386, 1060), (1382, 1010), (1372, 980), (1386, 965), (1375, 945), (1350, 950), (1368, 925), (1370, 880), (1352, 866), (1352, 830), (1342, 790)])


def level(x, U, half, front, back, k=2.):
    """a loaf lying flat, from column `front` to column `back`"""
    c, b = (front + back) / 2, (back - front) / 2
    q = (np.abs(x / half) ** k + np.abs((U - c) / b) ** k + 1e-9) ** (1 / k)
    return (q - 1) * np.minimum(half, b) * .95


def trunk(x, Y, U):
    f = tab(Y, (690, 800), (760, 765), (800, 757), (850, 765), (900, 780), (940, 806), (980, 850), (1020, 905), (1060, 985), (1100, 1030), (1150, 1060), (1215, 1070), soft=8)
    b = tab(Y, (690, 1080), (760, 1130), (820, 1165), (860, 1200), (890, 1230), (940, 1250), (1000, 1268), (1080, 1284), (1150, 1280), (1215, 1264), soft=8)
    a = tab(Y, (690, 145), (760, 150), (850, 142), (950, 135), (1050, 145), (1150, 150), (1215, 140), soft=8)
    return smax(smax(level(x, U, a, f, b, 2.2), 690 - Y, 20), Y - 1222, 10)


def head(x, s, Y, U):
    d = ell(s, Y, U, (0, 520, 850), (100, 105, 105))
    d = smin(d, ell(s, Y, U, (0, 478, 805), (72, 48, 60)), 30)  # brow
    d = smin(d, ell(s, Y, U, (72, 560, 830), (42, 48, 50)), 24)  # cheeks
    d = smin(d, ell(s, Y, U, (0, 566, 765), (72, 40, 56)), 22)  # muzzle
    d = smin(d, ell(s, Y, U, (32, 583, 730), (36, 26, 30)), 12)  # its two pads
    d = smin(d, limb(s, Y, U, (0, 520, 770), (0, 552, 722), 26, 22), 14)
    d = smin(d, ell(s, Y, U, (0, 562, 712), (36, 20, 20)), 8)
    d = smin(d, limb(s, Y, U, (16, 512, 752), (72, 482, 790), 17, 14), 8)  # brows
    d = smax(d, -ell(s, Y, U, (56, 533, 760), (23, 12, 15)), 8)
    d = np.minimum(d, ell(s, Y, U, (55, 533, 780), (20, 16, 20)))
    d = smax(d, -MOUTH(U, Y), 5)
    jaw = np.minimum(limb(s, Y, U, (92, 612, 848), (66, 662, 790), 17, 15), limb(s, Y, U, (66, 662, 790), (0, 673, 757), 15, 17))
    jaw = smin(jaw, ell(s, Y, U, (0, 682, 800), (66, 20, 56)), 16)
    d = np.minimum(d, jaw)
    d = np.minimum(d, ell(s, Y, U, (0, 630, 838), (64, 56, 50)))  # her throat, dark
    d = np.minimum(d, ell(s, Y, U, (0, 652, 800), (34, 12, 36)))  # tongue
    d = np.minimum(d, limb(s, Y, U, (0, 692, 762), (0, 755, 757), 25, 5))  # beard
    d = np.minimum(d, ell(s, Y, U, (62, 704, 788), (17, 17, 16)))
    return np.minimum(d, ell(s, Y, U, (88, 668, 836), (18, 17, 18)))


def mane(s, Y, U):
    a = tab(Y, (362, 20), (370, 48), (385, 82), (410, 122), (450, 146), (500, 172), (570, 190), (650, 190), (700, 180), (750, 165), soft=5)
    f = tab(Y, (362, 890), (375, 850), (400, 812), (430, 806), (470, 840), (560, 862), (700, 850), (750, 835), soft=8)
    b = tab(Y, (362, 925), (375, 970), (400, 1015), (440, 1048), (480, 1076), (540, 1090), (590, 1104), (640, 1084), (680, 1070), (715, 1050), soft=6)
    d = level(s, U, a, f, b, 2.25)
    behind = ss(960, 1040, U)
    # behind it hangs in tiers of curls, each standing out over the next
    for y in (520, 618, 712):
        d = d - behind * (9 * ss(y - 80, y - 25, Y) * ss(y + 4, y - 8, Y) - 4 * ss(12, 0, np.abs(Y - y - 8)))
    d = smax(d, Y - 712 - .28 * np.maximum(960 - U, 0), 10)
    return smin(d, limb(s, Y, U, (132, 690, 885), (92, 750, 828), 30, 8), 8)


def chain(x, Y, U, at, wide):
    """a bar through (x, row, column, how thick) and so on, wider than it is deep"""
    d = 1e3
    for a, b in zip(at, at[1:]):
        d = smin(d, limb(x / wide, Y, U, (a[0] / wide, *a[1:3]), (b[0] / wide, *b[1:3]), a[3], b[3]), 6)
    return d


def paw(x, Y, U, toes, top, front, down, fat):
    """four toes and their claws: toes: where each is; top, front: its knuckle; down: the row of the points"""
    d = 1e3
    for k, t in enumerate(toes):
        o = 8 * (k in (0, 3))
        c = ell(x, Y, U, (t, top, front + 24 + o), (fat, fat, 30))
        c = smin(c, ell(x, Y, U, (t, top + 17, front + 6 + o), (fat * .9, fat * .9, 17)), 8)
        d = np.minimum(d, c)
        d = np.minimum(d, limb(x, Y, U, (t, top + 22, front - 6 + o), (t, down, front - 14 + o), 9, 2.5))
    return d


def haetae(x, Y, z):
    s, U = np.abs(x), MID - z
    body = trunk(x, Y, U)
    row = 816 - (U - 745) * .48
    collar = smax(body - 10, np.abs(Y - row) * .9 - 23, 6)
    d = smin(body, ell(s, Y, U, (112, 850, 900), (76, 105, 95)), 30)  # shoulders
    d = smin(d, limb(x, Y, U, (138, 930, 895), (120, 1035, 765), 58, 43), 30)  # the arm that is up
    d = smin(d, limb(x, Y, U, (-135, 930, 875), (-131, 1110, 864), 62, 53), 30)  # and the one that stands
    d = smin(d, ell(x, Y, U, (122, 1048, 752), (70, 34, 50)), 22)
    d = smin(d, ell(x, Y, U, (-132, 1172, 812), (68, 42, 70)), 26)
    d = smin(d, paw(x, Y, U, (64, 104, 148, 184), 1048, 704, 1108, 22), 8)
    d = smin(d, paw(x, Y, U, (-194, -158, -114, -74), 1164, 734, 1226, 23), 8)
    # haunches
    hip = ell(s, Y, U, (138, 1065, 1150), (92, 122, 122))
    hip = smin(hip, limb(s, Y, U, (194, 1010, 1100), (198, 1130, 1130), 45, 44), 30)
    hip = smin(hip, limb(s, Y, U, (196, 1175, 1160), (206, 1178, 1010), 42, 34), 18)
    hip = smin(hip, paw(s, Y, U, (180, 202, 224, 242), 1172, 968, 1220, 17), 8)
    hip = np.minimum(hip, limb(s, Y, U, (150, 1192, 1200), (148, 1180, 1250), 24, 8))
    d = smin(d, hip, 14)
    # what stands off it
    wx, wt = tab(U, (870, 164), (960, 180), (1040, 212), (1165, 240), soft=8), tab(U, (870, 38), (960, 32), (1040, 18), (1165, 13), soft=8)
    wing = smax(WING(U, Y), np.abs(s - wx) - wt, 9)
    flame = smax(FLAME(U, Y), np.abs(s - tab(Y, (890, 187), (985, 180), (1020, 168))) - tab(Y, (890, 14), (985, 18), (1020, 26)), 14)
    # the tail: one flame that stands, a second that curls up from under it, and the curls on either side
    tail = chain(x, Y, U, ((-4, 1040, 1264, 50), (0, 960, 1280, 60), (4, 890, 1292, 66), (-6, 830, 1312, 52), (-12, 785, 1316, 32), (-14, 735, 1322, 12)), 1.2)
    tail = smin(tail, chain(x, Y, U, ((-6, 1168, 1255, 50), (-8, 1155, 1310, 50), (-10, 1110, 1346, 46), (-8, 1060, 1356, 44), (0, 1010, 1356, 38), (6, 975, 1362, 30), (0, 940, 1374, 20)), 1.25), 10)
    for c in ((64, 1035, 1306, 42), (-60, 1045, 1306, 40), (50, 940, 1320, 42), (-42, 930, 1334, 42), (-62, 990, 1330, 26)):
        tail = smin(tail, ell(x, Y, U, c[:3], (c[3] * .85, c[3], c[3])), 14)
    tail = smax(smax(tail, TAIL(1682 - x, Y) - 3, 12), TAILSIDE(U, Y) - 9, 10)
    d = np.minimum(np.minimum(d, collar), np.minimum(np.minimum(wing, flame), tail))
    d = np.minimum(d, ell(s, Y, U, (0, 808, 754), (27, 29, 18)))  # its clasp
    ear = smax(EAR(U, Y), np.abs(s - tab(Y, (425, 148), (495, 122))) - 17, 9)
    hair = np.minimum(mane(s, Y, U), ear)
    d = np.minimum(d, np.minimum(hair, head(x, s, Y, U)))
    return smax(d, Y - 1223, 3)


# ---------- the pictures ----------
def pictures():
    page = S.page
    flip = page[:, ::-1].copy()
    # the planted leg of the fourth figure, laid where the raised one is
    leg = np.array([(2262, 925), (2300, 905), (2338, 925), (2352, 985), (2364, 1050), (2380, 1105), (2402, 1140), (2432, 1140), (2452, 1190), (2446, 1246), (2335, 1250), (2288, 1216), (2281, 1140), (2262, 1090), (2240, 1050), (2246, 990)])
    m = np.zeros(page.shape[:2], np.uint8)
    cv2.fillPoly(m, [leg], 1)
    m = G(m.astype(np.float32), 1.2) * ss(905, 960, np.arange(len(page), dtype=np.float32))[:, None]
    by = np.float32([[1, 0, -450], [0, 1, -20]])
    sz = page.shape[1::-1]
    m = cv2.warpAffine(m, by, sz)[..., None]
    flip = (flip * (1 - m) + cv2.warpAffine(page, by, sz) * m + .5).astype(np.uint8)
    S.views['far'].pic = flip
    # its crown from above: the hair of its back, combed the same way
    top = np.empty((260, 360, 3), np.uint8)
    top[:] = NIGHT
    hair = page[430:622, 1682 - 145:1682 + 145][::-1, ::-1]
    m = np.zeros(hair.shape[:2], np.uint8)
    cv2.ellipse(m, (145, 96), (138, 94), 0, 0, 360, 1, -1)
    top[4:196, 35:325] = np.where(m[..., None] > 0, hair, top[4:196, 35:325])
    S.views['crown'].pic = top
    # the toes of a hind foot are those of the planted one, smaller
    toes = np.empty((1300, 560, 3), np.uint8)
    toes[:] = NIGHT
    foot = cv2.resize(page[1100:1230, 143:297], (84, 82), interpolation=cv2.INTER_AREA)
    toes[1143:1225, 280 + 170:280 + 254], toes[1143:1225, 280 - 254:280 - 170] = foot, foot[:, ::-1]
    S.views['toes'].pic, S.views['toes'].skip = toes, 1388  # bake() looks from 1500 off: from z = 112 on



def ungild(pic, poly, to, least=.2):
    """what is gold in there is made by hand: behind it is only `to`"""
    m = np.zeros(pic.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.array(poly)], 1)
    g = cv2.dilate(((gilt(pic) > least) & (m > 0)).astype(np.uint8), np.ones((7, 7)))
    g = G((g * m).astype(np.float32), .8)[..., None]
    return (pic * (1 - g) + np.array(to) * g).astype(np.uint8)


def heal(pic, polys):
    """and there the stone goes on from round about"""
    m = np.zeros(pic.shape[:2], np.uint8)
    for q in polys:
        cv2.fillPoly(m, [np.int32(np.round(q))], 1)
    return cv2.inpaint(pic, m, 7, cv2.INPAINT_TELEA)


pictures()
V = S.views
ring = lambda x, y, a, b: [(x + a * np.cos(t), y + b * np.sin(t)) for t in np.arange(16) / 8 * np.pi]
flip = lambda q: [(2720 - a, b) for a, b in q]
DARK, SHADE = (44, 32, 27), (112, 103, 90)
mouth = [(722, 606), (770, 604), (800, 592), (832, 590), (836, 612), (815, 634), (790, 646), (772, 662), (750, 664), (736, 640)]
under = [(684, 1055), (862, 1055), (862, 1130), (684, 1130)]
charms = [ring(841, 815, 21, 29), ring(790, 846, 18, 32)]
V['side'].pic = heal(ungild(ungild(S.page, mouth, DARK), under, SHADE), charms)
V['far'].pic = heal(ungild(ungild(V['far'].pic, flip(mouth), DARK), [(1978, 1055), (2040, 1055), (2040, 1130), (1994, 1130)], SHADE), [flip(q) for q in charms])
pic = S.page.copy()
for x in range(316, 389):  # hair where the horn stood before it
    pic[325:436, x] = S.page[325:436, x + (38 if x >= 352 else -38)]
pic = ungild(ungild(pic, [(270, 590), (300, 602), (352, 604), (404, 602), (434, 590), (432, 620), (405, 666), (352, 664), (299, 666), (272, 620)], DARK), [(388, 1055), (552, 1055), (552, 1130), (388, 1130)], SHADE)
V['front'].pic = heal(pic, [[(314, 432), (390, 432), (394, 456), (372, 474), (332, 474), (310, 456)], ring(214, 818, 20, 27), ring(490, 818, 20, 27), ring(268, 847, 22, 30), ring(437, 847, 22, 30)])
V['front'].low = V['back'].low = 1060
V['front'].ease, V['back'].ease = 3, 14
bell = [(338, 838), (366, 838), (370, 850), (392, 880), (392, 915), (365, 936), (340, 936), (312, 915), (312, 880), (334, 850)]
feet = [[(88, 1105), (165, 1105), (150, 1150), (138, 1235), (88, 1235)], [(548, 1105), (615, 1105), (615, 1200), (545, 1200)]]
ball = [(388, 1141), (394, 1112), (409, 1088), (425, 1096), (460, 1112), (500, 1112), (530, 1108), (538, 1096), (552, 1130), (552, 1160), (530, 1205), (469, 1226), (410, 1205), (390, 1165)]
V['front'].hide = [bell, ball, *feet]
horn, bell = [(715, 325), (735, 325), (780, 395), (809, 420), (806, 432), (762, 466), (750, 462)], [(734, 845), (756, 845), (776, 880), (776, 915), (742, 930), (706, 915), (706, 880)]
ball = [(684, 1141), (690, 1112), (700, 1106), (735, 1116), (755, 1102), (830, 1080), (850, 1108), (856, 1141), (840, 1190), (770, 1226), (700, 1190)]
V['side'].hide = [horn, bell, ball]
V['far'].hide = [flip(q) for q in (horn, bell)] + [[(2002, 1110), (2050, 1100), (2050, 1230), (1995, 1230)]]
V['back'].hide = [[(1665, 320), (1700, 320), (1700, 374), (1662, 374)]]
for v in V.values():
    v.open(S.page)
for v in V.values():  # an outline without the stairs of its pixels
    v.away = G(v.away, 2.)
# the paw that stands is not in the side view's outline: it is hidden by the ball
V['side'].away = np.minimum(V['side'].away, V['far'].away[:, ::-1])


def faced(e, **k):
    """an extra painted from whichever of front and side each of its faces looks at"""
    q = e['n'][e['i']].sum(1)
    a = np.abs(q[:, 2]) > np.abs(q[:, 0])
    out = []
    for m, view in ((a, 'front'), (~a, 'side')):
        use, i = np.unique(e['i'][m], return_inverse=True)
        if len(use) == 0:
            continue
        k_ = dict(k, c=np.full(len(use), k['c'])) if 'c' in k else k
        out.append(dict(p=e['p'][use], n=e['n'][use], i=i.reshape(-1, 3), view=view, **k_))
    return out


def charm(c, n, view, pic, way):
    """a small round boss at c that faces n, painted with the one at `pic`, and the link it hangs by"""
    side, t = np.array([n[2], 0, -n[0]]), np.arange(12) / 12 * 2 * np.pi
    p, nn, uv = [c + n * 8], [n], [pic]
    for k, h in ((.6, 7), (1, 2), (1, -5)):
        for a in t:
            e = side * np.cos(a) + np.array([0, np.sin(a), 0])
            p.append(c + side * np.cos(a) * 16 * k + [0, np.sin(a) * 19 * k, 0] + n * h)
            nn.append(n * (.95 if k < 1 else .6) + e * (.3 if k < 1 else .8)), uv.append((pic[0] + way * np.cos(a) * 15 * k, pic[1] + np.sin(a) * 18 * k))
    i = [[0, 1 + k, 1 + (k + 1) % 12] for k in range(12)]
    for r_ in (0, 12):
        for k in range(12):
            a, b = 1 + r_ + k, 1 + r_ + (k + 1) % 12
            i += [[a, a + 12, b + 12], [a, b + 12, b]]
    nn = np.array(nn)
    link = tube([c + n * 2 + [0, -17, 0], c + n * 4 + [0, -28, 0], c + n * 3 + [0, -39, 0]], 3.5, 5)
    at = np.array(pic) + [-6, -4]
    return [dict(p=np.array(p), n=nn / np.linalg.norm(nn, axis=1, keepdims=True), i=np.array(i), t=np.array(uv, float)),
            dict(**link, t=np.tile(at + 0., (len(link['p']), 1)) + (link['n'][:, :2] * 3), box=(int(at[0]) - 6, int(at[1]) - 6, 12, 12))]


def extras():
    at = lambda x, Y, u: (x, Y, MID - u)
    out = []
    # the horn, in steps
    axis = np.array([(787, 446), (781, 437), (770, 421), (760, 406), (750, 390), (741, 374), (733, 357), (728, 344), (726, 334)], float)
    rad = np.array([33, 29, 26, 22.5, 18.5, 14.5, 10, 6, 1.5])
    P, R = [], []
    for k in range(len(axis) - 1):
        P += [axis[k], axis[k] * .15 + axis[k + 1] * .85]
        R += [rad[k], rad[k + 1] * .93]
    P.append(axis[-1]), R.append(1)
    out += faced(tube([at(0, b, a) for a, b in P], R, 12))
    out += faced(turned([(853, 4), (857, 13), (866, 25), (878, 32), (886, 34), (888, 38), (895, 38), (897, 34), (908, 32), (920, 23), (929, 10), (931, 0)], 0, MID - 741, 14))
    for q in (-1, 1):  # its blind eyes
        a = np.arange(8) / 7 * np.pi
        e = turned(np.c_[533 - 16 * np.cos(a), 18.5 * np.sin(a) + .01], q * 56, MID - 779, 12)
        out.append(dict(**e, t=np.array([352 + q * 56.5, 533]) + e['n'][:, :2] * [11, 7], c=np.full(len(e['p']), 1.), tint=(1.12, 1.14, 1.16)))
    a = np.arange(12) / 11 * np.pi
    out += faced(turned(np.c_[1141 - 82 * np.cos(a), 82 * np.sin(a) + .01], 117, MID - 770, 20), size=.9, tint=(1.25, 1.22, 1.15))
    # the four charms on its collar
    for q in (-1, 1):
        for x, Y, n, view, a, b in ((84, 850, .35, 'front', 352 + q * 84.5, 851), (137, 818, .74, 'side', 841, 817)):
            n = np.array([q * n, 0, np.sqrt(1 - n * n)])
            c = np.array([q * x, Y, MID - (779 if x < 99 else 822)], float) + n * 80
            for _ in range(60):
                c = c - n * np.clip(haetae(*(np.float32([v]) for v in c))[0], -5, 20) * .7
            out += charm(c + n * 2, n, view, (a, b), q if view == 'side' else 1)
    t = np.arange(8) / 8 * 2 * np.pi
    out += faced(tube([at(np.cos(q) * 10, 843 + np.sin(q) * 13, 741) for q in t], 3.5, 5, close=True))
    # teeth
    tooth = lambda x, y0, y1, u, w, lean=0: faced(tube([at(x, y0, u), at(x, (y0 + y1) / 2, u - lean), at(x, y1, u)], [w, w * .7, .6], 5, cap=False))
    for q in (-1, 1):
        out += tooth(q * 52, 600, 639, 747, 8, 2)
        out += tooth(q * 44, 666, 639, 762, 7, 2)
        for x, u in ((10, 727), (26, 730), (38, 736), (62, 766), (68, 780), (74, 794)):
            out += tooth(q * x, 602 - .25 * max(u - 750, 0), 618 - .25 * max(u - 750, 0), u, 5.5)
        for x, u, y in ((8, 750, 661), (21, 752, 661), (33, 756, 661), (57, 778, 655), (66, 792, 647), (74, 806, 638)):
            out += tooth(q * x, y, y - 13, u, 5)
    return out


# the ball below its paw is the same above as beneath: no claws on it
S.page = S.page.copy()
for a in (385, 684):
    k = np.arange(24, 86)
    S.page[1141 - k, a:a + 172] = (S.page[1141 + k, a:a + 172] * np.array([1.45, 1.55, 1.7])).clip(0, 255)  # and lighter

if __name__ == '__main__':
    if sys.argv[1:2] == ['look']:
        S.look(haetae, sys.argv[2])
    else:
        def care(P, N):
            U, s_ = MID - P[:, 2], np.abs(P[:, 0])
            face = (r(P[:, 0] / 110, (P[:, 1] - 570) / 125) < 1) & (U < 860)
            toes = (P[:, 1] > 1010) & (U < 850) | (P[:, 1] > 1140) & (U < 1040) & (s_ > 150)
            under = (N[:, 1] > .5) & ~toes & ~face | (s_ < 120) & (P[:, 1] > 1000) & (U < 1200)
            tail = (U > 1235) & (P[:, 1] < 1180) & (s_ < 100)
            return 1 + 1.6 * face + .9 * toes + .5 * tail - .5 * under
        def plain(x, Y, z, c):
            """what no view shows is much like what is near it; but behind the tail that would be the tail once more"""
            w = np.where((np.abs(x) < 85) & (z < -80) & (Y > 735), .08, np.where(Y < 480, .62, .4))[:, None]
            return c * w + np.array([.68, .645, .575]) * (1 - w)
        S.bake(haetae, (-262, 352, -362), (262, 1236, 352), cell=2.5, tris=10700, sheet=(1536, 1024), body=(1330, 1024), extras=extras(),
               care=care, tone=(.72, .68, .61),
               fill=plain)
