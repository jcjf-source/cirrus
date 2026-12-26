"""The skin of the Rotten Cherub, from concept-art/enemies/turnarounds/02_painted_orchards/turnaround_05_rotten_cherub.jpg: python tools/skin_cherub.py, then
node tools/cherub.mjs. Only his head, his arms, his shins, his wings and the pear are cut from the painting. He is a statue of a small child, so he
wears a short tunic of carved cloth, which the painting does not have: that is drawn here, cracked and gilded and stained as the rest of him is."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from locals import Skin, grainy, plain

FILE = '02_painted_orchards/turnaround_05_rotten_cherub.jpg'
W, H, TOP = 440, 580, 505  # of each picture of the tunic; the row it starts at
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


def blur(a, r):
    """A float picture, blurred: a picture of 256 greys would show its steps in the light."""
    n = int(r * 3) + 1
    g = np.exp(-0.5 * (np.arange(-n, n + 1) / r) ** 2)
    g /= g.sum()
    for axis in (0, 1):
        a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, n, mode='edge'), g, 'valid'), axis, a)
    return a.astype(np.float32)


def ridges(c, seed, length):
    """Folds along the lines where c is the same: rounded backs of all widths, with narrow valleys between."""
    rng = np.random.default_rng(seed)
    at, high, t = [], [], -400.0
    while t < 1500:
        w = length * rng.uniform(0.45, 1.6)
        for q in np.linspace(0, 1, 9)[:-1]:
            at.append(t + q * w)
            high.append((np.sin(np.pi * q) ** 0.62) * w ** 0.6)
        t += w
    return np.interp(c, at, high).astype(np.float32)


def tunic(S, stone, gold, view, seed):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    y, x = yy + TOP, xx - W / 2
    rng = np.random.default_rng(seed)
    wob = blur(np.random.default_rng(seed + 1).normal(0, 1, (H, W)).astype(np.float32), 34)
    wob /= wob.std()
    # below the girdle: pleats, wider as they fall; above it: swags from shoulder to shoulder
    wide = np.interp(y, [735, 1075], [0.8, 1.16])
    low = ridges(x / wide + 8 * wob * smooth(750, 960, y), seed + 2, 44)
    bow = {'F': 78, 'S': 40, 'B': 58}[view]
    high = ridges(y + bow * (np.abs(x) / 130) ** 1.7 + 7 * wob, seed + 3, 38) * 0.8
    k = smooth(724, 752, y)
    h = blur(high * (1 - k) + low * k, 2.2)
    gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0)
    lit = np.clip(0.98 + 0.085 * (h - h.mean()) / h.std() - 0.13 * gx - 0.12 * gy, 0.5, 1.2)
    a = stone * lit[..., None] * (1 + 0.012 * grainy((H, W), 1.2, seed + 4))[..., None] * (1 + 0.02 * wob)[..., None]
    deep = np.clip(1 - lit, 0, 1)[..., None]
    a = a * (1 - deep * np.array([0.0, 0.10, 0.24], np.float32))  # warm in the valleys
    # rot: bruises, mould and honey-coloured stains, as on his arms
    for i in range(13):
        cx, cy, r = rng.uniform(30, W - 30), rng.uniform(60, H - 40), rng.uniform(16, 46)
        tone = [(0.93, 0.80, 0.79), (0.84, 0.86, 0.62), (0.98, 0.90, 0.66), (0.72, 0.74, 0.55)][i % 4]
        m = np.clip(1.25 - np.hypot(xx - cx, (yy - cy) * 0.8) / r + 0.34 * grainy((H, W), 5, seed + 20 + i), 0, 1)[..., None] * 0.75
        a = a * (1 - m + m * np.array(tone, np.float32))
    # hem and neck were gilded once
    worn = grainy((H, W), 4, seed + 6)
    leaf = gold
    for y0, y1 in ((1030, 1049),):
        m = (smooth(y0 - 1, y0 + 1, y) * smooth(y1 + 1, y1 - 1, y) * np.clip(1.5 + worn, 0, 1))[..., None]
        a = a * (1 - m) + leaf * (0.45 + 0.55 * lit[..., None]) * m
    # cracks, and what has fallen out of them
    dark, pale, hole = (Image.new('L', (W * 2, H * 2), 0) for _ in range(3))
    dd, dp, dh = ImageDraw.Draw(dark), ImageDraw.Draw(pale), ImageDraw.Draw(hole)

    def crack(px, py, way, n, w):
        P = [(px, py)]
        for _ in range(n):
            way += rng.normal(0, 0.62)
            step = rng.uniform(6, 17)
            px, py = px + np.cos(way) * step, py + np.sin(way) * step
            P.append((px, py))
        q = [(u * 2, v * 2) for u, v in P]
        dp.line([(u + 3, v + 3) for u, v in q], fill=200, width=w + 3, joint='curve')
        dd.line(q, fill=255, width=w, joint='curve')
        if n > 4:
            u, v = P[n // 2]
            crack(u, v, way + rng.choice([-1.2, 1.2]), n // 2, max(3, w - 1))

    spots = {'F': [(118, 312, 46), (270, 214, 26), (306, 424, 34), (168, 128, 20)], 'S': [(258, 322, 42), (150, 170, 28), (182, 452, 28)], 'B': [(130, 262, 32), (290, 380, 42), (200, 470, 25)]}[view]
    for cx, cy, r in spots:
        n = 9
        P = [(cx + np.cos(i / n * 6.283) * r * rng.uniform(0.6, 1.2) * 0.86, cy + np.sin(i / n * 6.283) * r * rng.uniform(0.7, 1.25)) for i in range(n)]
        q = [(u * 2, v * 2) for u, v in P]
        dh.polygon(q, fill=255)
        dd.line(q + q[:1], fill=255, width=6, joint='curve')
        dp.line([(cx * 2 + (u - cx * 2) * 1.13, cy * 2 + (v - cy * 2) * 1.13) for u, v in q + q[:1]], fill=230, width=5, joint='curve')
        for i in rng.choice(n, 4, replace=False):
            crack(*P[i], np.arctan2(P[i][1] - cy, P[i][0] - cx), int(rng.integers(5, 10)), 4)
    for _ in range(3):
        crack(rng.uniform(60, W - 60), rng.uniform(80, H - 120), rng.uniform(0, 6.3), 6, 4)
    m = lambda im: np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32)[..., None] / 255
    pl, ho, da = m(pale), m(hole), m(dark)
    a = a * (1 - 0.5 * pl) + np.array([236, 226, 208], np.float32) * 0.5 * pl
    a = a * (1 - ho) + leaf * (0.62 + 0.3 * smooth(-1.2, 1.2, grainy((H, W), 6, seed + 9)))[..., None] * ho
    a = a * (1 - da) + np.array([92, 64, 36], np.float32) * da
    return a


def around(S, A, at, w=1000, m=48):
    """The pear, all the way round: the painting of it before and again behind, each row as wide as the pear is there, run together where they meet."""
    half = np.array([(836, 24), (838, 36), (846, 62), (862, 84), (880, 97), (915, 114), (950, 126), (985, 136), (1020, 151), (1055, 176), (1090, 200), (1125, 217), (1160, 228), (1195, 232), (1230, 230), (1265, 224), (1300, 210), (1335, 185), (1370, 152), (1392, 104), (1404, 50), (1409, 24)], np.float32)
    y = np.arange(836, 1406, dtype=np.float32)
    a = (np.arange(-m, w + m) + 0.5) / w * 4 - 2  # quarter turns from the front, -2 to 2
    r, mid = np.interp(y, half[:, 0], half[:, 1]), np.interp(y, [834, 915, 1020, 1160, 1408], [2407, 2405, 2391, 2385, 2385])
    out, sure = np.zeros((len(y), len(a), 3), np.float32), np.zeros((len(y), len(a), 1), np.float32)
    B = blur(A[800:1412, 2140:2640, 0], 0.6), blur(A[800:1412, 2140:2640, 1], 0.6), blur(A[800:1412, 2140:2640, 2], 0.6)
    for turn in (-4, -2, 0, 2, 4):
        q = a - turn
        near = np.clip((1.16 - np.abs(q)) / 0.32, 0, 1)
        s = np.sin(np.clip(q / 1.16, -1, 1) * np.pi / 2) * 0.55 + np.clip(q / 1.16, -1, 1) * 0.45
        X, Y = mid[:, None] + r[:, None] * s[None] * 0.95 - 2140, np.broadcast_to(y[:, None] - 800, (len(y), len(a)))
        i, j = np.floor(X).astype(int), np.floor(Y).astype(int)
        fx, fy = (X - i)[..., None], (Y - j)[..., None]
        P = np.stack(B, -1)
        c = (P[j, i] * (1 - fx) + P[j, i + 1] * fx) * (1 - fy) + (P[j + 1, i] * (1 - fx) + P[j + 1, i + 1] * fx) * fy
        k = near[None, :, None] ** 2
        out += c * k
        sure += k
    S.tile('pear', out / np.maximum(sure, 1e-4), at, (w / 2 + m, -836))


def cherub():
    S = Skin('cherub', FILE, (2048, 2076), even=0.12)
    A = S.art
    h, w = S.night.shape
    k = 1.3
    # his blushes are nearly as warm as his gold, and the light would take them for it
    first = np.clip((A[..., 2] / np.maximum(A[..., 0], 1) - 0.5) / 0.1, 0, 1)[..., None] * (np.mgrid[0:h, 0:w][1] < 2140)[..., None]
    cheeks = S.poly([(372, 400), (445, 395), (440, 505), (385, 500)], [(538, 395), (605, 400), (592, 505), (540, 505)], [(1262, 395), (1332, 395), (1326, 520), (1215, 500)])
    first = np.maximum(first * 0.34, blur((cheeks & (A[..., 2] > 0.42 * A[..., 0])).astype(np.float32), 5)[..., None] * 0.62)
    glare = S.poly([(1180, 205), (1285, 205), (1285, 325), (1240, 325), (1180, 265)]) & (A[..., 0] > 200) & (A[..., 0] - A[..., 2] > 34)
    A[:] = A * (1 - blur(glare.astype(np.float32), 2)[..., None] * np.array([0.06, 0.16, 0.4], np.float32))
    A[:] = A * (1 - first) + (A @ np.array([0.3, 0.59, 0.11], np.float32))[..., None] * np.array([1.08, 0.99, 0.9], np.float32) * first
    # the night shows through between his hair and its loose strands: that is not him
    yy, xx = np.mgrid[0:h, 0:w]
    S.night |= (A.max(2) < 74) & (yy < 440) & ~S.poly([(380, 222), (590, 222), (606, 262), (620, 440), (352, 440), (352, 262), (374, 250)], [(1120, 190), (1350, 235), (1350, 440), (1120, 440)], [(1728, 222), (1936, 222), (1952, 264), (1952, 440), (1712, 440), (1712, 264)])
    S.solid &= ~S.night
    S.put('front', (318, 150, 655, 548), (0, 0), k, shrink=2)
    S.put('side', (1035, 150, 1375, 548), (440, 0), k, shrink=2)
    # his neck from behind, without the wings
    S.put('back', (1675, 150, 1992, 512), (884, 0), k, mask=S.solid & ~S.poly([(1660, 436), (1706, 436), (1757, 497), (1757, 520), (1660, 520)], [(2000, 436), (1962, 436), (1908, 497), (1908, 520), (2000, 520)]))
    # arms, seen from the front, the side and behind; and his shins
    S.put('armF', (105, 560, 372, 945), (0, 520), 1.0, mask=S.solid & S.poly([(366, 560), (300, 562), (287, 590), (283, 612), (262, 640), (226, 690), (190, 735), (150, 800), (105, 880), (105, 945), (170, 945), (215, 910), (212, 850), (300, 745), (338, 700), (350, 655), (356, 610)]))
    S.put('armFL', (600, 560, 865, 945), (270, 520), 1.0, mask=S.solid & S.poly([(604, 560), (668, 562), (688, 590), (690, 612), (712, 640), (742, 690), (785, 735), (822, 800), (865, 880), (865, 945), (802, 945), (762, 910), (760, 850), (672, 745), (632, 700), (622, 655), (612, 610)]))
    S.put('armS', (1095, 560, 1292, 945), (540, 520), 1.0, mask=S.solid & S.poly([(1112, 560), (1232, 560), (1234, 620), (1216, 690), (1232, 780), (1240, 822), (1290, 890), (1290, 930), (1250, 945), (1180, 945), (1174, 830), (1130, 780), (1101, 700), (1098, 610)]))
    S.put('armB', (1455, 560, 1700, 945), (742, 520), 1.0, mask=S.solid & S.poly([(1622, 655), (1640, 640), (1690, 668), (1686, 700), (1640, 760), (1560, 845), (1562, 905), (1520, 945), (1455, 945), (1455, 880), (1500, 795), (1545, 725), (1590, 672)]))
    S.put('legF', (305, 1028, 662, 1412), (990, 520), 1.0)
    S.put('legS', (1095, 1028, 1312, 1412), (1350, 520), 1.0)
    S.put('legB', (1655, 1028, 2010, 1412), (1570, 520), 1.0)
    # one wing does for both: where it lies before his back and his arm its edge is drawn by hand
    free = S.poly([(1455, 375), (1640, 375), (1700, 440), (1735, 520), (1700, 560), (1600, 560), (1594, 600), (1455, 600)])
    drawn = S.poly([(1590, 417), (1600, 424), (1628, 432), (1654, 437), (1672, 446), (1690, 464), (1704, 488), (1722, 512), (1752, 526), (1780, 540), (1795, 552), (1798, 576), (1797, 600), (1790, 615), (1785, 625), (1779, 628), (1778, 650), (1772, 664), (1764, 666), (1756, 656), (1751, 664), (1746, 674), (1738, 673), (1728, 652), (1722, 670), (1714, 674), (1706, 664), (1700, 648), (1694, 663), (1686, 665), (1680, 650), (1676, 636), (1668, 652), (1660, 653), (1656, 640), (1658, 622), (1646, 634), (1638, 634), (1636, 622), (1642, 606), (1628, 618), (1615, 620), (1611, 610), (1618, 592), (1600, 592), (1590, 588), (1590, 540)])
    wing = S.solid & (free | drawn)
    S.put('wing', (1460, 375, 1802, 682), (1300, 0), k, mask=wing)
    over = S.poly([(1597, 419), (1628, 432), (1654, 437), (1690, 464), (1722, 512), (1780, 540), (1797, 556), (1797, 600), (1788, 618), (1783, 626), (1776, 627), (1770, 612), (1762, 624), (1750, 624), (1744, 606), (1738, 613), (1728, 613), (1720, 594), (1712, 599), (1701, 597), (1698, 580), (1688, 583), (1680, 580), (1680, 564), (1668, 564), (1662, 556), (1666, 542), (1655, 540), (1655, 524), (1640, 519), (1632, 510), (1640, 499), (1612, 498), (1601, 487), (1606, 474), (1622, 470), (1602, 462), (1595, 450), (1640, 446)])
    S.put('cover', (1590, 412, 1802, 632), (1760, 0), k, mask=over)
    # the pear
    around(S, A, (0, 1500))
    S.put('stem', (2398, 705, 2490, 860), (1760, 300), 1.0, shrink=2)
    S.put('gold', (1206, 222, 1270, 284), (1960, 300), 1.0)
    S.put('honey', (2246, 1284, 2258, 1304), (1960, 370), 2.0)
    dark = np.full((60, 60, 3), 0, np.float32) + np.array([36, 40, 34], np.float32) * (1 + 0.3 * grainy((60, 60), 3, 2))[..., None]
    S.tile('fly', dark, (1860, 400), (30, 30))
    S.tile('gauze', plain((40, 40), np.array([188, 190, 180], np.float32), 4), (1920, 470), (20, 20))
    stone = A[700:790, 170:230].reshape(-1, 3).mean(0) * 1.0
    print('stone', stone.round())
    S.tile('stone', plain((90, 90), stone * 1.08, 6, rough=0.04), (1860, 300), (45, 45))
    gold = np.array([186, 136, 52], np.float32) * np.clip(0.86 + 0.16 * grainy((H, W), 3, 8) + 0.1 * grainy((H, W), 11, 9), 0.4, 1.3)[..., None]
    S.tile('leaf', gold[:60, :60], (1960, 412), (30, 30))
    for i, v in enumerate('FSB'):
        x = i * 442
        t = tunic(S, stone * np.array([1.0, 0.985, 0.955], np.float32), gold, v, 40 + 17 * i)
        S.tile('robe' + v, t, (x, 912), (W // 2, -TOP))
    S.save()


if __name__ == '__main__':
    cherub()
