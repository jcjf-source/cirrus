"""The skin of the Gleaner, cut from his turnaround in concept-art/bosses/roster/02_painted_orchards/turnarounds. Writes art/boss/gleaner.webp, and for
tools/gleaner.mjs to read tools/gearmaps.json, tools/gleaner.rgb and tools/gleaner.sil (the last two not kept): python tools/skin_gleaner.py (Pillow, numpy).

He looks to the left in the picture of his side, which is turned round: x there is 2420 less what it was. Both his baskets are unrolled, so that
their weave runs all the way round them."""
import os
import numpy as np
from PIL import Image, ImageFilter
from gear import remember
from locals import Skin, fold, grainy, plain, refilled, soft
from shelf import ROOT, grown, opened, picked


class Boss(Skin):
    def save(self, **more):
        rgb = np.clip(self.px, 0, 255).astype(np.uint8)
        Image.fromarray(np.dstack([rgb, self.alpha]), 'RGBA').save(f'{ROOT}/art/boss/{self.name}.webp', quality=86, method=4, exact=True)
        open(f'{ROOT}/tools/{self.name}.rgb', 'wb').write(Image.fromarray(rgb).filter(ImageFilter.GaussianBlur(1.4)).tobytes())
        open(f'{ROOT}/tools/{self.name}.sil', 'wb').write((opened(self.solid, 1) * 255).astype(np.uint8).tobytes())
        remember(self.name, {'size': self.size, 'box': self.box, 'whole': [self.raw.shape[1], self.raw.shape[0]], **more})
        print(self.name, os.path.getsize(f'{ROOT}/art/boss/{self.name}.webp') // 1024, 'KB')


def ease(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def gleaner():
    S = Boss('gleaner', 'turnaround_07_the_gleaner.jpg', [2048, 2048], flip=(920, 1500), folder='bosses/roster/02_painted_orchards/turnarounds/', even=0.2, lift=1.06)
    A, (h, w) = S.art, S.night.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    g = np.asarray(Image.fromarray(np.clip(S.raw, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)
    R, G, B, L = g[..., 0], g[..., 1], g[..., 2], g @ np.array([0.3, 0.59, 0.11], np.float32)
    own = A.copy()
    stone = S.solid & (L > 128) & (R - B < 62)

    # ---------- the picture of his side without the arm that hangs before it, nor the basket on his back ----------
    arm = S.poly([(1172, 410), (1270, 410), (1276, 500), (1252, 520), (1236, 590), (1218, 650), (1240, 700), (1262, 770), (1290, 800), (1345, 890), (1345, 970), (1225, 970), (1225, 840), (1190, 760), (1130, 680), (1130, 640), (1150, 600), (1172, 500)])
    straps = S.poly([(1195, 580), (1262, 545), (1294, 490), (1292, 440), (1318, 440), (1322, 500), (1300, 555), (1250, 596), (1205, 605)])
    chest = S.poly([(1130, 400), (1345, 400), (1345, 655), (1130, 655)])
    pack = xx < 1142
    side = refilled(A, (arm | straps | pack | S.night) & chest, [(chest, stone & S.poly([(1230, 500), (1345, 500), (1345, 660), (1210, 660)]))], 7)
    # ribs, where nobody painted any: dark between them, and gold along a crack
    for i in range(5):
        y0 = 470 + 36 * i
        d = np.abs(yy - (y0 + 0.32 * (xx - 1150) + 6 * np.sin(xx * 0.03 + i)))
        k = ease(7, 3, d) * ease(1262, 1215, xx) * ease(1120, 1150, xx) * chest
        side = side * (1 - 0.86 * k[..., None]) + np.array([26, 22, 20]) * 0.86 * k[..., None]
    hide = S.poly([(1140, 690), (1262, 690), (1268, 780), (1345, 860), (1345, 975), (1225, 975), (1222, 866), (1150, 862)])
    navy = picked(A, 1756 + fold(xx, 0, 76), 930 + fold(yy, 0, 84))
    m = soft(hide, 6)
    side = side * (1 - m) + navy * m

    # ---------- him ----------
    k = 0.85
    S.put('front', (100, 60, 900, 1480), (0, 0), k, shrink=3)
    S.put('side', (920, 60, 1500, 1480), (682, 0), k, shrink=3)
    S.put('back', (1504, 60, 2270, 1480), (1177, 0), k, shrink=3)

    # ---------- cloth, torn as it is painted ----------
    legs = grown(opened(stone, 1), 2)
    # dark cloth is as dark as the night behind it: well inside its outline it is there, whatever its colour
    hung = lambda *P, cut=True, n=11: (lambda m: m & (S.solid | grown(m, -n)) & ~(legs & (yy > 930) & cut))(S.poly(*P))
    q = 0.9
    # over his shoulders
    S.put('shawlF', (240, 395, 664, 700), (0, 1210), q, mask=S.solid & S.poly([
        (400, 395), (380, 402), (347, 418), (325, 440), (305, 485), (290, 520), (258, 552), (250, 566), (262, 560), (272, 556), (282, 552), (296, 540), (303, 552), (308, 538), (314, 548), (322, 548), (328, 562), (330, 592), (333, 632),
        (342, 660), (347, 692), (352, 650), (357, 655), (366, 632), (380, 610), (384, 640), (391, 684), (397, 650), (404, 652), (404, 620), (410, 645), (416, 640), (418, 605), (428, 590), (440, 604), (444, 570), (455, 562), (462, 548), (468, 560), (473, 585),
        (482, 556), (492, 548), (500, 566), (508, 536), (520, 528), (527, 512), (534, 545), (543, 520), (556, 506), (568, 547), (575, 522), (580, 505), (592, 492), (612, 470), (628, 440), (652, 412), (636, 402), (612, 396), (592, 432), (560, 452), (500, 466), (450, 455), (420, 432), (402, 400)]))
    S.put('shawlS', (1130, 350, 1372, 700), (384, 1210), q, art=np.where(straps[..., None], picked(A, xx + 26, yy + 4), A), mask=(S.solid | straps) & S.poly([
        (1190, 362), (1155, 395), (1146, 440), (1146, 500), (1134, 560), (1132, 612), (1145, 560), (1160, 480), (1182, 432), (1210, 418), (1262, 422), (1280, 450), (1300, 480), (1312, 520), (1330, 560), (1332, 592), (1328, 640), (1336, 694), (1344, 640), (1352, 612), (1354, 570), (1361, 545), (1354, 520), (1361, 500), (1352, 465), (1345, 440), (1322, 410), (1290, 385), (1240, 368)]))
    S.put('shawlB', (2006, 400, 2146, 700), (604, 1210), q, mask=(xx > 2012) & ~(legs & (yy > 530)) & hung([(2006, 404), (2040, 412), (2060, 440), (2085, 490), (2110, 535), (2136, 570), (2124, 562), (2112, 556), (2100, 548), (2098, 570), (2072, 580), (2066, 570), (2058, 600), (2052, 645), (2046, 630), (2040, 694), (2030, 640), (2020, 640), (2016, 620), (2006, 600)], cut=False, n=5))
    # what hangs before him, about him and behind
    S.put('tabard', (424, 736, 592, 1276), (732, 1210), 0.9, mask=S.solid & S.poly([
        (440, 736), (588, 736), (578, 800), (570, 900), (565, 1000), (562, 1080), (564, 1120), (561, 1178), (556, 1140), (552, 1085), (546, 1110), (541, 1085), (532, 1090), (528, 1140), (524, 1172), (520, 1200), (514, 1205), (506, 1225), (499, 1272), (494, 1228), (488, 1212), (478, 1200), (474, 1160), (474, 1080), (466, 1078), (458, 1085), (453, 1170), (448, 1125), (444, 1085), (440, 1100), (440, 1000), (436, 900), (428, 800)]))
    behind = S.poly([(432, 730), (588, 730), (580, 1290), (430, 1290)])
    brown = picked(A, 388 + fold(xx, 0, 24), 852 + fold(yy, 0, 40))
    m = soft(behind, 6)
    bag = S.poly([(596, 742), (692, 742), (692, 866), (596, 866)])
    mb = soft(bag, 5)
    left = navy
    pouch = soft(S.poly([(1696, 736), (1768, 736), (1768, 868), (1696, 868)]), 5)
    back = A * (1 - pouch) + navy * pouch
    front = (A * (1 - m) + brown * m) * (1 - mb) + left * mb
    S.put('skirtF', (318, 700, 746, 1246), (886, 1210), q, art=front, mask=hung(
        [(386, 700), (372, 770), (352, 830), (342, 900), (346, 930), (336, 970), (328, 1000), (324, 1036), (334, 1015), (336, 1085), (348, 1050), (356, 1030), (366, 1000), (364, 985), (376, 965), (384, 960), (394, 935), (400, 985), (406, 960), (414, 975), (420, 965), (430, 1000), (440, 1000), (470, 1040), (500, 1060), (540, 1040), (572, 1000), (580, 990), (590, 965), (600, 950), (606, 940), (612, 970), (620, 960), (632, 985), (640, 1000), (650, 1040),
         (654, 1090), (655, 1150), (670, 1165), (684, 1196), (682, 1160), (690, 1155), (705, 1168), (714, 1200), (734, 1236), (724, 1200), (722, 1150), (712, 1110), (708, 1095), (724, 1110), (742, 1158), (736, 1115), (724, 1090), (706, 1070), (694, 1010), (680, 950), (668, 880), (652, 800), (640, 740), (626, 700)]))
    S.put('skirtS', (1072, 700, 1330, 1246), (1274, 1210), q, art=side, mask=hung([
        (1150, 700), (1130, 760), (1120, 820), (1110, 880), (1108, 960), (1096, 975), (1112, 960), (1112, 1000), (1104, 1060), (1092, 1100), (1082, 1130), (1090, 1125), (1088, 1170), (1078, 1234), (1094, 1190), (1104, 1165), (1110, 1185), (1100, 1234), (1122, 1190), (1134, 1160), (1140, 1130), (1160, 1140), (1172, 1165), (1176, 1216), (1194, 1170), (1200, 1120), (1206, 1098), (1222, 1085), (1236, 1090), (1246, 1050), (1252, 1025), (1262, 1010), (1272, 1030), (1282, 990), (1300, 980), (1318, 940), (1320, 860), (1318, 780), (1310, 700)]))
    S.put('skirtB', (1636, 700, 2066, 1286), (1510, 1210), q, art=back, mask=hung([
        (1770, 700), (1758, 760), (1740, 860), (1716, 930), (1704, 990), (1692, 1060), (1666, 1090), (1642, 1130), (1641, 1165), (1656, 1122), (1682, 1100), (1682, 1130), (1664, 1180), (1662, 1210), (1646, 1242), (1674, 1212), (1692, 1175), (1704, 1165), (1700, 1206), (1722, 1160), (1732, 1130), (1752, 1115), (1764, 1130), (1780, 1115), (1786, 1160), (1764, 1190), (1744, 1212), (1778, 1200), (1798, 1165), (1806, 1120), (1824, 1130), (1826, 1180), (1838, 1232), (1846, 1190), (1860, 1160), (1872, 1190), (1884, 1265), (1894, 1220), (1906, 1190), (1912, 1130), (1920, 1090), (1932, 1160), (1938, 1090), (1948, 1060), (1958, 1010), (1972, 1040), (1980, 1000), (1996, 1030), (2010, 1000), (2030, 1020), (2052, 1090), (2046, 1010), (2062, 1036), (2050, 960), (2044, 900), (2030, 820), (2016, 760), (2000, 700)]))
    # the rags of a sash above his belts
    S.put('sashF', (368, 690, 640, 782), (0, 1488), q, mask=S.solid & S.poly([(382, 696), (374, 735), (392, 724), (404, 726), (424, 722), (446, 742), (456, 740), (466, 752), (472, 778), (482, 762), (492, 768), (504, 752), (522, 744), (534, 730), (556, 722), (572, 716), (584, 726), (596, 722), (612, 732), (622, 722), (612, 712), (632, 716), (622, 700), (600, 698), (580, 712), (540, 722), (500, 726), (456, 720), (424, 702), (400, 690)]))
    S.put('sashS', (1112, 688, 1340, 772), (246, 1488), q, art=side, mask=(S.solid | hide) & S.poly([(1170, 692), (1140, 702), (1124, 720), (1116, 740), (1140, 728), (1160, 736), (1180, 744), (1210, 738), (1232, 746), (1250, 730), (1268, 738), (1282, 726), (1306, 728), (1322, 744), (1332, 768), (1330, 736), (1316, 716), (1290, 704), (1250, 712), (1200, 700)]))
    S.put('sashB', (1744, 690, 2014, 752), (0, 1574), q, mask=S.solid & S.poly([(1768, 694), (1752, 716), (1772, 710), (1788, 722), (1812, 716), (1826, 742), (1838, 724), (1866, 718), (1890, 726), (1914, 722), (1928, 742), (1944, 720), (1972, 726), (2002, 734), (2000, 716), (2012, 720), (1996, 696)]))

    # ---------- his baskets, unrolled: across, round from before him by his left side to behind; down, from the rim to the foot ----------
    def rolled(W, H, a0, a1, views):
        """views: [(from, to, picture, (a, down 0..1) => places)], each blended into the next over a few degrees"""
        v, u = np.mgrid[0:H, 0:W].astype(np.float32)
        a, v = a0 + (a1 - a0) * u / (W - 1), v / (H - 1)
        out = np.zeros((H, W, 3), np.float32)
        for lo, hi, art, at in views:
            x, y = at(np.radians(a), v)
            out += picked(art, x, y) * (ease(lo - 2.5, lo + 2.5, a) * ease(hi + 2.5, hi - 2.5, a))[..., None]
        return out

    fit = lambda *P: (lambda v: np.interp(v, [p[0] for p in P], [p[1] for p in P]))
    # the one on his head: v 0 is the rope round its rim, 1 the foot of the gold band
    hood = rolled(400, 262, 0, 180, [
        (-9, 40, own, lambda a, v: (500 + 103 * np.sin(a), 151 + 256 * v + 18 * np.cos(a))),
        (40, 140, own, lambda a, v: (1378 - 68 * v + 101 * np.cos(a), 157 + 233 * v + 30 * np.cos(a))),
        (140, 189, own, lambda a, v: (1884 - 104 * np.sin(a), 151 + 256 * v + 18 * np.cos(a))),
    ])
    low = rolled(400, 262, 0, 180, [(-9, 189, own, lambda a, v: (450 + 2 * (np.degrees(a) - 130), 151 + 256 * v + 18 * np.sqrt(1 - ((450 + 2 * (np.degrees(a) - 130) - 500) / 103).clip(-1, 1) ** 2)))])  # fruit hides the foot of it behind
    v, u = np.mgrid[0:262, 0:400].astype(np.float32) / np.array([261, 399], np.float32)[:, None, None]
    m = (ease(136, 144, u * 180) * ease(0.655, 0.685, v))[..., None]
    hood = hood * (1 - m) + low * m
    # the one on his back, all but the side that is turned to him, by way of his left: 0 is behind his left arm, 180 behind his right
    X, Z = fit((0, 150), (0.1, 145), (1, 107)), fit((0, 116), (0.1, 112), (1, 82))
    turned = lambda a: np.where(a > np.pi / 2, np.pi - a, a)
    sack = rolled(480, 340, 0, 180, [
        (-9, 42, own, lambda a, v: (1050 - 8 * v - Z(v) * np.sin(turned(a)), 372 + 316 * v)),
        (42, 138, own, lambda a, v: (1884 - X(v) * np.cos(a), 372 + 316 * v)),
        (138, 189, own, lambda a, v: (1050 - 8 * v - Z(v) * np.sin(turned(a)), 372 + 316 * v)),
    ])
    # the painter's own shadow under its rim and its belt, which would be dark twice
    even = lambda a, k, r: a * (1 + (np.clip(k / np.maximum(12, np.asarray(Image.fromarray(np.clip(a.mean(2), 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)), 0.85, 2.1) - 1))[..., None]
    v = np.mgrid[0:262, 0:400][0].astype(np.float32) / 261
    m = (ease(0.215, 0.19, v) + ease(0.66, 0.69, v) * ease(0.9, 0.87, v))[..., None]
    hood = hood * (1 - m) + even(hood, 82, 13) * m
    sack = even(sack, 84, 40)
    S.tile('hood', hood, (0, 1786))
    # the fruit that burns in it, one beside the other: gold, amber, red; each from its left cheek to its right
    v, u = np.mgrid[0:80, 0:240].astype(np.float32)
    x, y = (u % 80 - 40) / 36, (v - 40) / 36
    core, rim = np.array([[255, 226, 130], [255, 186, 84], [250, 116, 62]], np.float32), np.array([[214, 122, 30], [176, 84, 20], [150, 32, 18]], np.float32)
    n = (u // 80).astype(int)
    k = ease(0.05, 1.02, np.hypot(x * 0.8, y + 0.1) + 0.12 * grainy((80, 240), 9, 21) + 0.06 * grainy((80, 240), (2, 4), 22))[..., None]
    fire = core[n] * (1 - k) + rim[n] * k
    fire *= (1 - 0.5 * ease(0.2, 0.06, np.hypot(x * 0.6, y + 0.86)))[..., None]
    S.tile('fire', fire, (900, 1712))
    S.tile('sack', sack, (404, 1708))

    # ---------- his scythe ----------
    blade = own.copy()
    S.put('blade', (2076, 146, 2672, 416), (888, 1812), 0.86, art=blade)
    S.put('shaft', (2380, 140, 2540, 1466), (1832, 0), 0.9, art=own, shrink=3)

    # ---------- by the yard ----------
    marble = A[1200:1330, 372:410].reshape(-1, 3)
    S.tile('stone', plain((180, 180), np.array([178, 169, 152], np.float32), 31, cracks=5, crack=np.array([96, 74, 48])), (1420, 1812), (90, 90))
    n = (60, 200)
    v, u = np.mgrid[0 : n[0], 0 : n[1]].astype(np.float32)
    hidey = np.median(own[840:890, 538:550].reshape(-1, 3), 0)
    leather = hidey * (1.0 + 0.1 * grainy(n, 6, 3) + 0.05 * grainy(n, 1, 4))[..., None] * (0.72 + 0.4 * ease(0, 7, v) * ease(59, 52, v))[..., None]
    for x in range(20, 200, 40):
        leather *= (1 - 0.0 * ease(4, 2, np.hypot(u - x, v - 30)))[..., None]
    S.tile('leather', leather, (1610, 1812), (0, 30))
    # rope: one turn of its twist is 20 long, and 24 round it
    n = (48, 200)
    v, u = np.mgrid[0 : n[0], 0 : n[1]].astype(np.float32)
    t = ((u + v * 20 / 24) / 20) % 1
    rope = np.array([146, 112, 78], np.float32) * (0.42 + 0.78 * np.sin(np.pi * t) ** 0.7)[..., None] * (1 + 0.07 * grainy(n, 1, 9) + 0.05 * grainy(n, 9, 8))[..., None]
    S.tile('rope', rope, (1610, 1880), (0, 24))
    # a withy, along its length; bramble, gilt and iron
    grain = np.asarray(Image.fromarray(np.clip(grainy((40, 34), 0.7, 5) * 40 + 128, 0, 255).astype(np.uint8)).resize((200, 40), Image.BILINEAR)).astype(np.float32) / 128 - 1
    S.tile('withy', np.array([136, 110, 80], np.float32) * (1 + 0.5 * grain + 0.06 * grainy((40, 200), 1, 6))[..., None], (1610, 1936), (0, 20))
    S.tile('bark', np.array([112, 92, 58], np.float32) * (1 + 0.45 * grain)[..., None], (1610, 1984), (0, 20))
    S.tile('gilt', plain((40, 110), np.array([182, 140, 74], np.float32), 12, rough=0.13), (1420, 1998), (0, 20))
    S.tile('iron', plain((40, 70), np.array([74, 68, 62], np.float32), 14, rough=0.12), (1534, 1998), (0, 20))
    t = ease(0, 1, np.mgrid[0:64, 0:120][1].astype(np.float32) / 119)
    from locals import leafy
    leafy(S, (1888, 1816 + 8), (104, 118, 62))
    S.save()


if __name__ == '__main__':
    gleaner()
