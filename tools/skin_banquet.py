"""The skin of the Guest Beneath the Table, a banquet table on eight marble arms, cut from its turnaround in concept-art/bosses/roster/02_painted_orchards.
Writes art/boss/banquet.webp and, as tools/locals.py does for the locals, its place in tools/gearmaps.json, tools/banquet.rgb and tools/banquet.sil (not kept).
Run it before tools/banquet.mjs: python tools/skin_banquet.py (Pillow, numpy).

The picture of its side looks to the left, and is turned round: x there is 2730 less what it was, here and in tools/banquet.mjs."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from locals import Skin, fold, grainy, plain, refilled, soft
from shelf import ROOT, grown, opened, picked, spread

L0, R0 = 940, 1790
turn = lambda P: [(L0 + R0 - x, y) for x, y in P]


def smooth(a, r):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)


def strokes(shape, lines):
    im = Image.new('L', (shape[1], shape[0]), 0)
    d = ImageDraw.Draw(im)
    for wide, *P in lines:
        d.line(P, fill=255, width=wide, joint='curve')
        for x, y in P:
            d.ellipse((x - wide / 2, y - wide / 2, x + wide / 2, y + wide / 2), fill=255)
    return np.asarray(im) > 0


# the cloth as it hangs, traced round: from in front, from the side as painted, and from behind
CLOTH_F = [(214, 566), (226, 559), (704, 559), (716, 566), (724, 600), (736, 650), (749, 700), (760, 730), (766, 756), (755, 766), (754, 792), (738, 790), (724, 812), (717, 830), (705, 818), (690, 798), (696, 772), (690, 757), (692, 735), (672, 728), (656, 738), (628, 731), (606, 715), (586, 709), (568, 697), (561, 672), (550, 657), (547, 634), (530, 616), (506, 604), (490, 599), (469, 595),
           (448, 599), (430, 607), (410, 621), (401, 640), (397, 662), (383, 676), (369, 696), (350, 713), (335, 722), (304, 734), (276, 731), (252, 745), (254, 826), (226, 836), (213, 856), (199, 834), (199, 792), (188, 782), (182, 758), (184, 736), (192, 700), (200, 640), (206, 600)]
CLOTH_S = turn([(1010, 568), (1024, 559), (1704, 559), (1717, 566), (1726, 620), (1741, 690), (1759, 745), (1764, 783), (1752, 787), (1742, 777), (1731, 803), (1727, 842), (1714, 826), (1698, 818), (1696, 782), (1670, 792), (1640, 787), (1610, 772), (1590, 768), (1573, 738), (1540, 758), (1510, 773), (1480, 787), (1450, 780), (1420, 767), (1404, 742), (1392, 718), (1330, 712),
                (1290, 722), (1265, 740), (1250, 746), (1198, 757), (1150, 750), (1100, 755), (1060, 752), (1058, 782), (1046, 830), (1034, 812), (1008, 798), (1000, 768), (983, 760), (990, 738), (996, 700), (990, 660), (985, 615), (1000, 588)])
CLOTH_B = [(2004, 566), (2014, 559), (2500, 559), (2511, 568), (2522, 640), (2534, 700), (2547, 760), (2550, 786), (2530, 784), (2529, 812), (2526, 850), (2514, 864), (2500, 832), (2476, 828), (2477, 756), (2450, 752), (2400, 753), (2100, 754), (2050, 750), (2038, 754), (2036, 802), (2031, 834), (2009, 828), (1996, 808), (1973, 798), (1968, 778), (1960, 773), (1973, 730), (1988, 660), (1996, 600)]


def banquet():
    S = Skin('banquet', '08_the_guest_beneath_the_table.jpg'.replace('08', 'turnaround_08'), [2048, 1760], flip=(L0, R0), folder='bosses/roster/02_painted_orchards/turnarounds/', even=0.22, lift=1.06)
    A, (h, w) = S.art, S.night.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    tone = np.array([0.3, 0.59, 0.11], np.float32)
    own = A.copy()
    lum = smooth(S.raw, 0.8) @ tone

    # ---------- the cloth, without what lies on it or stands before it ----------
    wing = S.poly(turn([(1478, 652), (1510, 640), (1506, 596), (1530, 566), (1580, 566), (1630, 588), (1722, 612), (1760, 652), (1740, 692), (1700, 706), (1610, 740), (1560, 736), (1500, 708)]))
    little = S.poly(turn([(1278, 772), (1284, 700), (1335, 680), (1420, 662), (1426, 740), (1390, 755), (1372, 800), (1290, 800)]))
    chains = strokes((h, w), [(20, *turn([(1180, 556), (1196, 566), (1204, 600), (1207, 640), (1208, 672)])), (22, *turn([(1300, 556), (1326, 562), (1338, 600), (1346, 640), (1362, 676), (1372, 690)])), (18, *turn([(1700, 552), (1722, 572), (1734, 600), (1734, 650)])),
                              (24, (2102, 556), (2116, 580), (2128, 606), (2150, 630), (2168, 636), (2190, 626), (2206, 600), (2214, 574), (2222, 556)), (14, (560, 566), (574, 572), (568, 586)), (18, turn([(1500, 0)])[0], turn([(1500, 1)])[0])])
    white = (lum > 120)
    bare = A.copy()
    hole = (grown(wing | little, 7) | chains) & (yy > 556)
    hole |= (S.poly([(556, 560), (586, 560), (584, 590), (556, 590)]) | S.poly([(446, 570), (492, 570), (496, 606), (442, 606)]))
    for P in (CLOTH_F, CLOTH_S, CLOTH_B):
        m = S.poly(P)
        bare[:] = np.where(m[..., None], refilled(bare, hole & m, [(m, m & white)], 3), bare)
    # where the wings were it hangs as it does nearer its front
    k = smooth((grown(wing | little, 7) * 255)[..., None].repeat(3, 2), 4)[..., :1] / 255
    bare = bare * (1 - k) + picked(bare, 2730 - 1052 - fold(xx, 0, 116), np.clip(yy, 566, 700)) * k
    # a linen that is painted warm and dark in its folds is still white to the light, and never gold
    g = (bare @ tone)[..., None]
    bare = g + (bare - g) * 0.8
    for key, P, box, at in (('clothF', CLOTH_F, (176, 552, 772, 862), (0, 848)), ('clothS', CLOTH_S, (960, 552, 1750, 848), (904, 424)), ('clothB', CLOTH_B, (1954, 552, 2556, 870), (600, 848))):
        m = S.poly(P)
        # holes in the lace are darker than the thread round them. A fold is as dark as its surroundings
        inside = m.astype(np.float32)[..., None].repeat(3, 2)
        about = smooth(inside * np.clip(lum, 0, 255)[..., None], 5)[..., 0] / np.maximum(smooth(inside * 255, 5)[..., 0] / 255, 0.05)
        thread = m & ((yy < 690) | hole | (lum > 0.74 * about) | grown(m, -60))
        S.put(key, box, at, art=bare, mask=thread)

    # ---------- what carries it ----------
    rest = A.copy()
    S.put('front', (20, 740, 920, 1160), (0, 0), art=rest, shrink=3)
    S.put('side', (940, 740, 1790, 1160), (904, 0), art=rest, shrink=3)
    S.put('back', (1804, 740, 2712, 1160), (0, 424), art=rest, shrink=3)
    # its works from the side, where no arm is in the way
    arms = S.poly(*[turn(P) for P in ([(1190, 815), (1300, 815), (1300, 900), (1280, 1010), (1180, 1010), (1200, 900)], [(1325, 915), (1420, 915), (1420, 1060), (1330, 1060)], [(1405, 960), (1420, 910), (1480, 880), (1560, 880), (1560, 1060), (1420, 1030)], [(1550, 900), (1640, 860), (1700, 880), (1700, 1010), (1560, 1000)], [(1280, 900), (1320, 900), (1320, 1060), (1250, 1060)])])
    heads = S.poly(*[turn(P) for P in ([(1125, 760), (1240, 760), (1210, 890), (1130, 890)], [(1125, 900), (1210, 900), (1210, 1000), (1125, 1000)], [(1440, 800), (1510, 800), (1510, 890), (1440, 890)])])
    works = S.poly(turn([(1190, 745), (1640, 745), (1650, 880), (1590, 930), (1300, 930), (1190, 900)])) & S.solid & ~arms & ~heads
    # nor any of its cloth, or of the wing: they are not part of what is under it
    heads |= little | grown(S.poly(CLOTH_S), 5)
    mech = refilled(A, arms | heads | ~S.solid, [(np.ones_like(arms), works & (lum < 90))], 6)
    # and a second helping of them where the arms were, turned over
    k = smooth(((arms | heads) * 255)[..., None].repeat(3, 2), 5)[..., :1] / 255
    there = picked(A, 1362 + fold(xx, 0, 58), 814 + fold(yy, 0, 66))
    mech = mech * (1 - k * 0.85) + there * k * 0.85
    S.put('mech', (1080, 740, 1640, 1024), (712, 1370), art=mech * 0.92)

    # ---------- its mouth ----------
    maw = S.poly([(395, 690), (420, 668), (469, 660), (518, 668), (545, 690), (562, 750), (580, 800), (585, 880), (560, 930), (545, 970), (505, 996), (469, 1000), (433, 996), (395, 970), (380, 930), (355, 880), (358, 800), (376, 750)])
    r, g, b = [smooth(A, 1.2)[..., i] for i in range(3)]
    stick = S.poly([(412, 770), (430, 755), (450, 740), (490, 740), (512, 760), (530, 780), (532, 900), (505, 930), (435, 930), (412, 900)]) & ((lum > 44) | (r > b * 2.6) & (lum > 40))
    teeth = maw & (lum > 88)
    gap = grown(opened(stick | teeth, 1), 5) & grown(maw, 8)
    red = maw & ~gap & (r > b * 1.2)
    deep = np.hypot((xx - 469) / 66, (yy - 825) / 92) < 1
    throat = refilled(A, gap, [(deep, red & (lum < 26)), (~deep, red & (lum > 16))], 9)
    g = (throat @ tone)[..., None]
    throat = (g + (throat - g) * 0.72) * np.array([1.06, 0.98, 0.9], np.float32)
    # sinews that run back into the dark
    way = np.arctan2(yy - 825, (xx - 469) * 1.25)
    far = np.hypot((xx - 469) / 80, (yy - 825) / 108)
    strand = np.sin(way * 23 + 2 * np.sin(way * 5)) * 0.5 + np.sin(way * 41 + 3 * np.sin(way * 3 + 1)) * 0.3
    throat = throat * (0.3 + 0.7 * np.clip(far - 0.35, 0, 1) / 0.65 * (far < 1) + 0.7 * (far >= 1))[..., None] * (1 + 0.5 * strand * np.clip(far, 0, 1))[..., None]
    S.put('throat', (330, 640, 610, 1010), (1766, 0), 1.0, art=throat, shrink=-99)
    S.put('crown', (322, 582, 616, 780), (1210, 848), art=own, shrink=-99)  # the frame over it

    # ---------- wings ----------
    for key, P, box, at in (('wing', turn([(1478, 660), (1484, 646), (1508, 640), (1520, 620), (1506, 600), (1514, 584), (1530, 566), (1536, 578), (1575, 566), (1580, 574), (1560, 584), (1628, 586), (1622, 598), (1670, 608), (1722, 616), (1718, 632), (1690, 630), (1760, 654), (1752, 666), (1716, 660), (1738, 686), (1720, 692), (1690, 680), (1702, 700), (1690, 706), (1660, 696), (1656, 706), (1630, 694), (1622, 734), (1600, 718), (1580, 736), (1555, 726), (1530, 722), (1500, 704)]), (966, 562, 1258, 742), (1508, 848)),
                             ('little', turn([(1280, 768), (1294, 744), (1284, 722), (1292, 704), (1330, 690), (1342, 680), (1336, 700), (1390, 682), (1420, 662), (1420, 690), (1396, 712), (1424, 706), (1416, 726), (1390, 740), (1412, 740), (1392, 756), (1366, 756), (1378, 786), (1360, 796), (1336, 790), (1312, 802), (1290, 790)]), (1300, 656, 1456, 808), (1804, 848))):
        S.put(key, box, at, art=own, mask=S.poly(P) & S.solid)
    small = S.poly(turn([(1190, 800), (1196, 782), (1240, 776), (1236, 800), (1222, 826), (1204, 838), (1196, 822)]))
    S.put('feather', (1486, 770, 1544, 842), (1964, 848), art=own, mask=small)

    # ---------- faces, from where each is painted best: the pale one, its little brother, the bronze and the one that looks at you ----------
    for key, box, at in (('face1', turn([(1132, 0), (1206, 0)]), (1210, 1052)), ('face2', turn([(1138, 0), (1200, 0)]), (1300, 1052)), ('face3', turn([(1370, 0), (1446, 0)]), (1380, 1052)), ('face4', turn([(1444, 0), (1504, 0)]), (1470, 1052))):
        y = {'face1': (796, 896), 'face2': (908, 988), 'face3': (778, 858), 'face4': (806, 888)}[key]
        S.put(key, (box[1][0], y[0], box[0][0], y[1]), at, art=own, shrink=-99)
    S.put('face5', (2066, 778, 2140, 864), (1540, 1052), art=own * 1.45, shrink=-99)
    S.put('cog', (2150, 830, 2212, 900), (1626, 1052), art=own, shrink=-99)

    # ---------- the feast ----------
    for key, (x, y, r), at in (('apple', (372, 546, 19), (1210, 1170)), ('red', (2297, 545, 17), (1254, 1170)), ('peach', turn([(1380, 0)])[0][:1] + (530, 17), (1298, 1170)), ('green', (491, 531, 15), (1342, 1170))):
        S.put(key, (int(x - r), int(y - r), int(x + r), int(y + r)), at, art=own, shrink=-99)
    n = 40
    v, u = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1
    for i, (key, dark, light) in enumerate((('grape', (40, 26, 34), (116, 84, 94)), ('pale', (120, 116, 66), (190, 184, 128)), ('amber', (98, 62, 34), (190, 146, 92)), ('berry', (110, 26, 38), (190, 90, 98)))):
        k = np.clip(0.55 - 0.5 * v - 0.28 * u, 0, 1)[..., None]
        glint = np.exp(-(((u + 0.35) ** 2 + (v + 0.4) ** 2) / 0.03))[..., None]
        S.tile(key, np.array(dark, np.float32) * (1 - k) + np.array(light, np.float32) * k + 90 * glint, (1386 + i * 44, 1170), (20, 20))
    S.put('cup', turn([(1290, 0), (1224, 0)])[0][:1] + (523,) + turn([(1290, 0), (1224, 0)])[1][:1] + (552,), (1566, 1170), art=own, shrink=-99)
    S.put('goblet', (540, 482, 580, 526), (1640, 1170), art=own, shrink=-99)
    S.put('wax', (603, 392, 614, 430), (1684, 1170), art=own, shrink=-99)
    S.put('brass', (602, 450, 616, 530), (1700, 1170), art=own, shrink=-99)
    vine = own[492:520, 402:425]
    leaf = S.poly([(398, 512), (402, 506), (405, 489), (411, 497), (418, 491), (420, 500), (428, 506), (424, 511), (426, 517), (415, 514), (408, 516)])
    S.put('vine', (396, 486, 430, 520), (1720, 1170), 2.0, art=own, mask=leaf)

    # ---------- by the yard ----------
    # marble like that of its arms, with their cracks
    pale = np.median(A[1000:1060, 755:785].reshape(-1, 3), 0)
    S.tile('marble', plain((300, 300), pale * 0.98, 31, rough=0.035, cracks=9, crack=np.array([88, 66, 44])), (0, 1176), (150, 150))
    # the top of the table: its cloth, creased, with wine and wax on it. 486 across and 690 from its front to its back, at 0.8
    H, W = 552, 392
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    ground = np.array([214, 206, 192], np.float32) * (1 + 0.035 * grainy((H, W), 26, 4) + 0.02 * grainy((H, W), 7, 5) + 0.012 * grainy((H, W), 0.7, 6))[..., None]
    crease = Image.new('L', (W, H), 128)
    d = ImageDraw.Draw(crease)
    rng = np.random.default_rng(8)
    for _ in range(26):
        x, y, a, n = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0, 6.28), rng.uniform(40, 150)
        P = [(x + np.cos(a + 0.25 * np.sin(t * 2)) * n * t, y + np.sin(a + 0.25 * np.sin(t * 2)) * n * t) for t in np.linspace(0, 1, 7)]
        d.line([(p + 3, q + 3) for p, q in P], fill=92, width=5)
        d.line(P, fill=160, width=4)
    ground *= (0.72 + 0.28 * smooth(np.asarray(crease)[..., None].repeat(3, 2), 4)[..., :1] / 128)
    for x, y, r, c, s in ((95, 95, 34, (134, 52, 56), 1), (300, 60, 28, (134, 52, 56), 2), (330, 395, 46, (134, 52, 56), 3), (110, 430, 40, (170, 140, 104), 4), (210, 250, 60, (178, 152, 118), 5), (60, 260, 34, (160, 150, 140), 6), (250, 500, 38, (140, 60, 60), 7)):
        f = np.hypot(u - x, (v - y) * 1.1) / r + 0.22 * grainy((H, W), 9, 20 + s)
        m = (np.clip((1.05 - f) / 0.35, 0, 1) * (0.55 + 0.35 * np.clip((f - 0.6) / 0.4, 0, 1)))[..., None]
        ground = ground * (1 - m) + np.array(c, np.float32) * m
    S.tile('linen', ground, (308, 1176), (W // 2, 0), 0.8)
    S.tile('gold', plain((120, 200), np.array([112, 89, 58], np.float32), 12, rough=0.13) * (0.8 + 0.45 * np.clip(grainy((120, 200), 5, 77) * 0.3 + 0.5, 0, 1))[..., None], (710, 1176), (100, 60))
    S.tile('iron', plain((120, 200), np.array([62, 52, 48], np.float32), 14, rough=0.16), (914, 1176), (100, 60))
    S.tile('pewter', plain((100, 160), np.array([150, 146, 142], np.float32), 15, rough=0.05), (1118, 1240), (80, 50))
    S.tile('china', plain((100, 160), np.array([212, 208, 200], np.float32), 16, rough=0.02), (1282, 1240), (80, 50))
    S.tile('bronze', plain((60, 100), np.array([98, 82, 70], np.float32), 41, rough=0.12), (1940, 1040), (50, 30))
    S.tile('steel', plain((60, 100), np.array([92, 92, 98], np.float32), 42, rough=0.16), (1940, 1110), (50, 30))
    # a finger from its knuckle to its tip, dark where it bends
    v, u = np.mgrid[0:150, 0:120].astype(np.float32)
    f = plain((150, 120), pale * 0.98, 43, rough=0.035, cracks=2, crack=np.array([88, 66, 44]))
    for at, wide in ((14, 5), (54, 3), (77, 4.5), (110, 3)):
        near = np.exp(-(((v - at - 5 * np.sin(u / 120 * np.pi)) / wide) ** 4))[..., None]
        f = f * (1 - 0.8 * near) + np.array([44, 32, 26], np.float32) * 0.8 * near
    S.tile('digit', f, (1804, 1040), (0, 0))
    # teeth: u across one, v from its root to its point
    H, W = 128, 64
    v, u = (np.mgrid[0:H, 0:W].astype(np.float32) + 0.5) / np.array([H, W], np.float32)[:, None, None]
    streak = np.asarray(Image.fromarray(np.clip(grainy((16, W), 0.8, 5) * 50 + 128, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)).astype(np.float32) / 128 - 1
    c = np.array([98, 70, 44], np.float32) * (1 - np.clip(v * 2.4, 0, 1))[..., None] + np.array([192, 164, 122], np.float32) * np.clip(v * 2.4, 0, 1)[..., None]
    S.tile('ivory', c * (1 + 0.2 * streak + 0.1 * np.sin(u * np.pi) + 0.04 * grainy((H, W), 1, 8))[..., None], (1446, 1240), (0, 0))
    # gums, wet and dark: v from their edge to the frame
    H, W = 100, 200
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    c = plain((H, W), np.array([102, 68, 84], np.float32), 21, rough=0.12)
    S.tile('gum', c * (0.8 + 0.5 * np.exp(-(((v / H) - 0.42) / 0.16) ** 2))[..., None], (1514, 1240), (100, 50))
    # a rag, grey with dust, torn at its end
    H, W = 240, 190
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    c = plain((H, W), np.array([158, 153, 142], np.float32), 33, rough=0.06) * (0.8 + 0.17 * np.sin(u / W * 6.28 * 4 + 1.4 * np.sin(v / 40)))[..., None]
    S.tile('rag', c, (1718, 1240))
    tear = 0.7 + 0.13 * np.interp(np.arange(W), np.linspace(0, W, 24), np.random.default_rng(3).normal(0, 1, 24)) + 0.12 * np.abs(((np.arange(W) / 31) % 1) * 2 - 1)
    S.alpha[1240 : 1240 + H, 1718 : 1718 + W] = np.clip((tear[None] - v / H) * 60 + 0.5, 0, 1) * 255 * (grainy((H, W), 5, 9) < 1.9)
    S.save()
    os.makedirs(ROOT + '/art/boss', exist_ok=True)
    os.replace(f'{ROOT}/art/foe/banquet.webp', f'{ROOT}/art/boss/banquet.webp')


if __name__ == '__main__':
    banquet()
