"""The skins of the four who wait on the Halcyon Shelf: cuts each turnaround in concept-art/bosses/roster/01_halcyon_shelf/turnarounds into one
sheet that tools/pascal.mjs, doves.mjs, parasol.mjs and guest.mjs are sculpted to, and js/boss_shelf.js lays over them. Writes
art/boss/<name>.webp, js/shelfmaps.js (where each box of a painting lies on its sheet) and tools/<name>.rgb (the sheet again, for the sculptors
to read; not kept). Run it before them: python tools/shelf.py [name ...] (Pillow, numpy).

Places are written in the painting's own pixels, 2720 across, here and in the sculpting scripts alike."""
import json
import os
import re
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from painted import evened, noise, smooth

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ART = ROOT + '/concept-art/bosses/roster/01_halcyon_shelf/turnarounds/'
SIZE = 2048


def grown(m, n):
    """A mask, n pixels larger (or smaller, when n is negative)."""
    if n < 0:
        return ~grown(~m, -n)
    # a square is a row and then a column; a running sum makes either as cheap at any size
    for ax in (0, 1):
        c = np.cumsum(np.pad(m.astype(np.int32), [(n + 1, n) if a == ax else (0, 0) for a in (0, 1)], mode='edge'), ax)
        m = (np.roll(c, -2 * n - 1, ax) - c).take(np.arange(m.shape[ax]), ax) > 0
    return m


def reached(m, seed):
    """What of the mask hangs together with any of the seeds: light run along the rows and columns until it gets no further."""
    on = seed & m
    lines = []
    for ax in (0, 1):  # every unbroken run of the mask, by number
        q = np.moveaxis(m, ax, 1)
        start = q & ~np.pad(q, ((0, 0), (1, 0)))[:, :-1]
        n = np.cumsum(start.ravel()).reshape(q.shape)
        lines.append((ax, np.where(q, n, 0)))
    had = -1
    while (now := int(on.sum())) != had:
        had = now
        for ax, n in lines:
            q = np.moveaxis(on, ax, 1)
            lit = np.zeros(n.max() + 1, bool)
            lit[n[q]] = True
            lit[0] = False
            on = np.moveaxis(lit[n], 1, ax)
    return on


def spread(a, hole):
    """Lets the colours round a hole run into it: coarse to fine, so a large hole costs no more than a small one."""
    a = a.astype(np.float32)
    k = (~hole).astype(np.float32)[..., None]
    levels = [(a * k, k)]
    while min(levels[-1][0].shape[:2]) > 2:
        c, w = levels[-1]
        h, v = (c.shape[0] + 1) // 2 * 2, (c.shape[1] + 1) // 2 * 2
        c, w = [np.pad(q, ((0, h - q.shape[0]), (0, v - q.shape[1]), (0, 0))) for q in (c, w)]
        levels.append(tuple(q.reshape(h // 2, 2, v // 2, 2, -1).sum((1, 3)) for q in (c, w)))
    c, w = levels[-1]
    out = c / np.maximum(w, 1e-6)
    for c, w in reversed(levels[:-1]):
        up = np.asarray([np.asarray(Image.fromarray(out[..., i]).resize((c.shape[1], c.shape[0]), Image.BILINEAR)) for i in range(3)]).transpose(1, 2, 0)
        t = np.minimum(w, 1)
        out = c / np.maximum(w, 1e-6) * t + up * (1 - t)
    return out


class Painting:
    def __init__(self, name, file, even=0.2, night=11, own=None):
        self.name = name
        self.im = Image.open(ART + file).convert('RGB')
        self.raw = np.asarray(self.im).astype(np.float32)
        h, w = self.raw.shape[:2]
        # the night behind them brightens towards the floor: read it off the left and right edges of every row
        back = np.median(np.concatenate([self.raw[:, :24], self.raw[:, -24:]], 1), 1)
        far = np.abs(self.raw - back[:, None]).max(2)
        dark = np.asarray(Image.fromarray(((far < night) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))) > 0
        # only what hangs together with the border is night, not the dark places on the figures
        edge = np.zeros_like(dark)
        edge[[2, h - 3]] = True
        self.night = reached(dark, edge)
        if own:  # own: boxes where what is dark belongs to them; anywhere else a dark place is a hole
            for l, t, r, b in own:
                dark[t:b, l:r] = False
            self.night |= grown(grown(dark, -3), 3)
        self.solid = ~self.night
        self.even = np.asarray(evened(self.im, 95, even)).astype(np.float32)
        self.clean = spread(self.even, grown(self.night, 3))
        self.yy, self.xx = np.mgrid[0:h, 0:w]
        self.sheet = np.zeros((SIZE, SIZE, 4), np.uint8)
        self.sheet[...] = (120, 112, 100, 0)  # nothing is there until it is put there
        self.box = {}
        self.torn = {}  # by box: where it is there at all, for a picture that has been filled in already

    def poly(self, pts):
        im = Image.new('L', self.im.size, 0)
        ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
        return np.asarray(im) > 0

    def put(self, key, box, at, scale=1.0, art=None, mask=None, wider=(0, 0)):
        """box: left, top, right, bottom in the painting; at: left and top on the sheet; mask: what of it is there at all."""
        l, t, r, b = box
        w, h = round((r - l) * scale), round((b - t) * scale)
        assert at[0] + w <= SIZE and at[1] + h <= SIZE, f'{self.name} {key} does not fit: {at[0] + w} {at[1] + h}'
        a = self.clean if art is None else art
        if mask is not None:
            seed = np.zeros_like(mask)
            seed[t:b, (l + r) // 2 - 4 : (l + r) // 2 + 4] = True
            mask = reached(mask, seed)  # no loose crumbs
            a = spread(a[t:b, l:r], ~grown(mask, -3)[t:b, l:r])
            # cloth runs on past where the picture of it turns away from us: how far, and down to which line
            for y in np.flatnonzero(mask.any(1)):
                if y < wider[1]:
                    on = np.flatnonzero(mask[y])
                    mask[y, max(0, on[0] - wider[0]) : on[0]] = mask[y, on[-1] : on[-1] + wider[0]] = True
        else:
            a = a[t:b, l:r]
        c = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)
        al = np.full((h, w), 255, np.uint8)
        if mask is not None:
            q = Image.fromarray((mask[t:b, l:r] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9)).resize((w, h), Image.LANCZOS)
            al = np.asarray(q)
        if key in self.torn:
            al = np.asarray(Image.fromarray((self.torn[key][t:b, l:r] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)).resize((w, h), Image.LANCZOS))
        x, y = at
        self.sheet[y : y + h, x : x + w] = np.dstack([np.asarray(c), al])
        self.box[key] = [l, t, x, y, scale]

    def save(self):
        os.makedirs(ROOT + '/art/boss', exist_ok=True)
        Image.fromarray(self.sheet, 'RGBA').save(f'{ROOT}/art/boss/{self.name}.webp', quality=88, method=4, exact=True)
        rgb = Image.fromarray(self.sheet[..., :3]).filter(ImageFilter.GaussianBlur(3))
        # and behind it, how much of each spot is there
        open(f'{ROOT}/tools/{self.name}.rgb', 'wb').write(rgb.tobytes() + self.sheet[..., 3].tobytes())
        path = ROOT + '/js/shelfmaps.js'
        old = {}
        if os.path.exists(path):
            old = json.loads(re.search(r'export default (\{.*\});', open(path, encoding='utf8').read(), re.S)[1])
        old[self.name] = self.box
        lines = ',\n'.join(f'  "{k}": {json.dumps(old[k])}' for k in sorted(old))
        open(path, 'w', encoding='utf8', newline='\n').write(
            '// Made by tools/shelf.py. Do not edit by hand. Each box: left and top in the painting, left and top on the sheet, scale.\n'
            f'export default {{\n{lines}\n}};\n')
        print(self.name, os.path.getsize(f'{ROOT}/art/boss/{self.name}.webp') // 1024, 'KB')


def opened(m, n):
    return grown(grown(m, -n), n)


def picked(a, x, y):
    """The colours at any places of a picture, between its pixels too."""
    x, y = np.clip(x, 0, a.shape[1] - 1.01), np.clip(y, 0, a.shape[0] - 1.01)
    i, j = x.astype(int), y.astype(int)
    f, g = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - f) + a[j, i + 1] * f) * (1 - g) + (a[j + 1, i] * (1 - f) + a[j + 1, i + 1] * f) * g


def chroma(a):
    return (a[..., 0] - a[..., 2]) / np.maximum(a.max(2), 1)


def pascal():
    p = Painting('pascal', 'turnaround_01_pascal_keeper_of_the_steps.jpg')
    p.put('front', (75, 160, 830, 1375), (0, 0))
    p.put('side', (880, 160, 1190, 1375), (757, 0))
    p.put('back', (1255, 160, 1985, 1375), (1069, 0))
    p.put('shield', (1945, 420, 2447, 1382), (0, 1219), 0.86)
    p.put('mace', (2425, 515, 2680, 1365), (434, 1219), 0.97)
    # his cloth on its own: navy, or brown with old mud, but never as pale as marble. The hems were traced by eye
    soft = Image.fromarray(np.clip(p.raw, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
    lum = np.asarray(soft.convert('L')).astype(np.float32)
    pale = lum > 128

    def cloth(outline):
        area = p.poly(outline)
        m = grown(area, -9) | (area & p.solid)  # deep in its folds it is as dark as the night
        leg = grown(grown(pale & (chroma(p.raw) < 0.4), -2), 3)
        leg[:905] = False  # above that it is what hangs over the cloth
        return grown(grown(m & ~leg, -2), 2) & area

    p.put('skirtB', (1355, 735, 1882, 1235), (690, 1219), wider=(22, 1120), mask=cloth(
        [(1480, 735), (1745, 735), (1800, 880), (1822, 930), (1845, 1060), (1858, 1175), (1826, 1212), (1808, 1160), (1800, 1176), (1786, 1120), (1764, 1172),
         (1752, 1150), (1742, 1166), (1725, 1110), (1712, 1082), (1700, 1098), (1690, 1060), (1688, 1228), (1680, 1226), (1665, 1200), (1650, 1190), (1638, 1226), (1630, 1190), (1618, 1200), (1600, 1168), (1580, 1160), (1562, 1160), (1548, 1192), (1538, 1140),
         (1528, 1192), (1516, 1140), (1498, 1112), (1478, 1140), (1462, 1126), (1440, 1166), (1430, 1140), (1418, 1212), (1400, 1160), (1380, 1184), (1412, 1030), (1436, 900)]))
    p.put('skirtS', (855, 790, 1150, 1235), (1220, 1219), wider=(22, 1120), mask=cloth(
        [(905, 790), (1135, 790), (1130, 900), (1112, 930), (1098, 962), (1082, 978), (1066, 992), (1050, 1012), (1048, 1060), (1036, 1090), (1034, 1140), (1030, 1160), (1026, 1226),
         (1012, 1196), (990, 1184), (972, 1150), (958, 1166), (950, 1130), (940, 1172), (925, 1166), (914, 1196), (898, 1160), (884, 1184), (896, 1000)]))
    p.put('tabard', (362, 755, 530, 1240), (1518, 1219), wider=(5, 1160), mask=cloth(
        [(385, 755), (520, 755), (522, 880), (516, 1100), (516, 1212), (505, 1190), (490, 1176), (482, 1196), (470, 1170), (455, 1200), (440, 1190), (432, 1240), (420, 1206),
         (408, 1200), (398, 1216), (390, 1196), (384, 1240), (374, 1200), (370, 1120), (374, 960)]))
    p.put('flap', (290, 505, 362, 700), (1690, 1219), mask=cloth([(300, 505), (354, 505), (352, 640), (344, 645), (338, 694), (326, 640), (316, 650), (304, 634)]))
    p.save()


def doves():
    # night shows through the loops of her ribbons and wire as well; only inside her is what is dark her own
    p = Painting('doves', 'turnaround_02_the_nine_doves.jpg', night=9, own=[(485, 505, 702, 945), (1290, 505, 1560, 950), (2040, 480, 2215, 1000), (2440, 1000, 2670, 1190)])
    FRONT, BACK = 593, 2128
    r, g, b = [p.raw[..., i] for i in range(3)]
    h, w = r.shape
    at = np.clip(BACK - (np.arange(1170) - FRONT), 0, w - 1)

    def boxes(*q):
        m = np.zeros((h, w), bool)
        for l, t, rr, bb in q:
            m[t:bb, l:rr] = True
        return m

    red = (r - g > 13) & (r > 44) & (g < 0.83 * r) & (b < 0.86 * r) & p.solid
    red = opened(grown(grown(red, 2), -2), 3)  # wire is thinner than any ribbon
    plume = opened(p.solid, 4)
    # what hangs in front of the feathers: ribbons, and over the tail the talons
    over = grown(red & boxes((230, 605, 500, 1290), (690, 605, 1160, 1290)), 5)
    talon = boxes((496, 935, 590, 1068), (610, 935, 705, 1068))
    wire = grown((chroma(p.raw) > 0.45) & boxes((360, 940, 830, 1160)), 3)
    behind = plume & ~grown(red & boxes((1560, 800, 2040, 1290), (2215, 800, 2720, 1290), (2000, 600, 2045, 642), (2210, 600, 2260, 642)), 4) & ~boxes((2440, 960, 2720, 1290))
    seen, there = np.zeros_like(p.clean), np.zeros_like(plume)
    # the same feather as the other side shows it: x out from her middle in one is x out from her middle in the other
    seen[:, :1170] = p.even[:, at] * np.array([0.8, 0.76, 0.7], np.float32)  # she is lit from above, and this is the under side
    there[:, :1170] = behind[:, at]
    swap = over | talon | wire
    k = np.asarray(Image.fromarray((swap * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32)[..., None] / 255
    hers = boxes((0, 330, 440, 860), (746, 330, 1170, 860), (440, 600, 746, 860), (360, 860, 830, 1165))
    middle = boxes((560, 700, 620, 900), (2100, 700, 2160, 900))
    behind &= boxes((1560, 330, 1975, 860), (2281, 330, 2720, 860), (1975, 600, 2281, 860), (1880, 860, 2380, 1165))
    # the top of her head shows through the crown from behind; the crown would wear it
    p.torn['wingF'] = np.where(swap, there, plume & grown(there, 5)) & hers
    p.torn['wingF'] = reached(p.torn['wingF'], middle)  # no loose crumbs
    p.torn['wingB'] = reached(behind, middle)
    p.put('wingF', (35, 345, 1155, 1160), (0, 0), 0.9, art=spread(p.even * (1 - k) + seen * k, grown(~p.torn['wingF'], 2)))
    p.put('wingB', (1565, 345, 2690, 1160), (1012, 0), 0.9, art=spread(p.even, grown(~behind, 2)))
    p.put('front', (450, 330, 740, 1080), (0, 740))
    # from the side a ribbon lies over her. The wheel is the same upside down; her flank is patched with more of her flank
    sash = grown(red & boxes((1130, 600, 1420, 1080)), 6)
    side = p.clean.copy()
    yy, xx = np.nonzero(sash)
    wheel = np.hypot(xx - 1362, yy - 722) < 58
    left = np.ones(len(yy), bool)
    for dy, dx, turn in [(0, 0, 2), (0, 0, 1), (0, 0, 3), (60, 130, 0), (90, 180, 0), (130, 190, 0), (-60, 200, 0), (40, 240, 0), (150, 120, 0)]:
        X, Y = xx - 1362, yy - 722
        sx, sy = {0: (xx + dx, yy + dy), 1: (1362 - Y, 722 + X), 2: (1362 - X, 722 - Y), 3: (1362 + Y, 722 - X)}[turn]
        sy = np.clip(sy, 0, h - 1)
        ok = left & (wheel if turn else ~wheel) & ~sash[sy, sx] & p.solid[sy, sx]
        side[yy[ok], xx[ok]] = p.clean[sy[ok], sx[ok]]
        left &= ~ok
    p.put('side', (1130, 335, 1560, 1080), (292, 740), art=side)
    bald = grown((chroma(p.raw) < 0.3) & (p.raw.max(2) > 95) & boxes((2092, 468, 2172, 512)), 3)
    p.put('back', (2010, 340, 2250, 1080), (724, 740), art=spread(p.clean, bald))
    # each ribbon alone
    p.torn['ribL'] = red & boxes((250, 605, 488, 1290), (488, 605, 515, 656), (488, 1180, 520, 1290))
    p.torn['ribR'] = red & boxes((698, 605, 990, 1295), (672, 605, 698, 656), (640, 1120, 698, 1295))
    thread = boxes((430, 690, 450, 750), (330, 1030, 350, 1050), (740, 690, 770, 720), (845, 1030, 868, 1050), (440, 1200, 470, 1230), (735, 1210, 745, 1240))
    for k in ('ribL', 'ribR'):
        p.torn[k] = reached(p.torn[k], thread)
    p.put('ribL', (250, 605, 520, 1290), (1030, 800), art=spread(p.even, grown(~p.torn['ribL'], 1)))
    p.put('ribR', (640, 605, 990, 1295), (1360, 800), art=spread(p.even, grown(~p.torn['ribR'], 1)))
    p.put('dove', (2445, 965, 2675, 1242), (40, 1540), 1.6)
    p.box['dove'][1] += 68  # it stands on the same floor as she does
    p.save()


def parasol():
    p = Painting('parasol', 'turnaround_03_dame_parasol.jpg', night=9)
    h, w = p.solid.shape
    lum = p.raw @ np.array([0.3, 0.59, 0.11], np.float32)
    lace = opened(p.solid, 1)
    # beside her own arm the side of the gown was never painted: more of what is next to it goes there
    side = p.clean.copy()
    side[800:890, 1122:1202] = side[800:890, 1040:1120]
    side[610:690, 1050:1146] = side[610:690, 1146:1194][:, np.arange(96)[::-1] % 48]
    # the cage over her hip goes on behind her arm: dark cloth, and its bars drawn from where they go in to where they come out
    cage = Image.fromarray(np.clip(side, 0, 255).astype(np.uint8)).resize((w * 2, h * 2), Image.BICUBIC)
    d = ImageDraw.Draw(cage)
    pen = lambda pts, c, n: d.line([(x * 2, y * 2) for x, y in pts], fill=c, width=n, joint='curve')
    d.polygon([(x * 2, y * 2) for x, y in [(1040, 716), (1062, 686), (1143, 682), (1146, 742), (1160, 768), (1196, 806), (1190, 812), (1122, 800), (1040, 796)]], fill=(33, 32, 36))
    for x in range(1046, 1180, 11):
        pen([(x + 14, 690), (x, 800)] if x < 1140 else [(x, 772), (x, 804)], (46, 45, 51), 6)
    for c, n in (((74, 56, 30), 11), ((150, 122, 74), 6), ((196, 170, 118), 2)):
        pen([(1062, 687), (1100, 680), (1144, 681)], c, n + 3)
        for bar in ([(1076, 688), (1062, 740), (1054, 804)], [(1100, 684), (1094, 740), (1092, 802)], [(1124, 684), (1121, 740), (1122, 792)], [(1144, 742), (1140, 790)], [(1171, 770), (1168, 800)],
                    [(1018, 742), (1045, 728), (1080, 720), (1112, 718), (1144, 722)], [(1016, 772), (1045, 762), (1090, 757), (1130, 758), (1158, 766)], [(1036, 790), (1080, 785), (1124, 787), (1166, 799), (1202, 816)]):
            pen(bar, c, n)
    k = np.asarray(Image.fromarray((p.poly([(1036, 690), (1062, 676), (1148, 676), (1148, 742), (1164, 768), (1206, 812), (1200, 822), (1122, 806), (1036, 806)]) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)[..., None] / 255
    side = side * (1 - k) + np.asarray(cage.resize((w, h), Image.LANCZOS)).astype(np.float32) * k
    for k in ('front', 'side', 'back'):
        p.torn[k] = lace
    p.put('front', (25, 200, 728, 1378), (0, 0))
    p.put('side', (728, 200, 1322, 1378), (705, 0), art=side)
    p.put('back', (1360, 200, 2037, 1396), (1301, 0))
    p.put('arm', (1040, 490, 1215, 890), (1840, 1210))
    # her hand by itself, its porcelain run out on every side
    hand = p.poly([(1122, 772), (1160, 772), (1192, 838), (1188, 878), (1168, 886), (1150, 880), (1128, 866)]) & ((lum > 88) | (chroma(p.raw) > 0.35))
    p.put('hand', (1096, 740, 1216, 910), (1400, 1640), 1.5, art=spread(p.even, ~hand))
    veil = {
        'veilB': ((1540, 275, 1860, 665), (1090, 1210), [(1650, 290), (1700, 280), (1750, 290), (1775, 350), (1800, 420), (1835, 490), (1825, 560), (1794, 607), (1760, 628), (1735, 642), (1700, 655), (1660, 642), (1603, 607), (1575, 550), (1562, 490), (1595, 420), (1622, 350)]),
        'veilS': ((960, 270, 1205, 675), (1415, 1210), [(1085, 280), (1135, 280), (1198, 310), (1168, 345), (1152, 380), (1150, 420), (1105, 455), (1060, 490), (1050, 560), (1054, 630), (1037, 642), (1027, 668), (1001, 666), (972, 640), (998, 560), (1028, 460), (1056, 350)]),
        'veilF': ((262, 275, 504, 480), (1090, 1620), [(383, 282), (345, 290), (320, 330), (298, 400), (268, 467), (330, 472), (340, 440), (333, 380), (335, 330), (350, 306), (383, 299), (416, 306), (432, 330), (434, 380), (427, 440), (437, 472), (501, 467), (469, 400), (447, 330), (420, 290)]),
    }
    for k, (box, at, pts) in veil.items():
        p.torn[k] = p.poly(pts) & grown(p.solid, 1)
        p.put(k, box, at, art=spread(p.even, grown(~p.torn[k], 2)))
    # the parasol. Seen from a little below: between its arches there is only sky
    X = np.abs(p.xx - 2304)
    top = np.interp(X, [0, 100, 110, 245, 262, 300, 340], [294, 296, 305, 330, 345, 375, 420])
    arch = np.interp(X, [0, 30, 60, 80, 92, 93, 120, 121, 136, 161, 186, 211, 236, 252, 258, 259, 285, 286, 296, 311, 326, 336], [343, 347, 360, 378, 400, 470, 470, 398, 378, 367, 366, 374, 395, 420, 440, 510, 510, 430, 405, 410, 435, 470])
    gilt = (lum > 66) & (chroma(p.raw) > 0.2)
    p.torn['open'] = p.solid & (p.yy < arch) & ((p.yy > top) | grown(gilt, 1))
    p.put('open', (1938, 130, 2672, 642), (262, 1205))
    p.put('pole', (2276, 640, 2332, 1048), (1000, 1205))
    p.torn['shut'] = p.solid & ((lum > 40) | (p.yy < 1000))
    p.put('shut', (2384, 612, 2638, 1376), (0, 1205))
    # its under side, as somebody standing beneath it would see it: the quarter nobody stands in front of, four times round
    n = 320
    v, u = np.mgrid[0:n, 0:n]
    x, y = (u + 0.5) / n * 2 - 1, (v + 0.5) / n * 2 - 1
    r, a = np.hypot(x, y), np.arctan2(x, y)
    a = np.abs((a / (np.pi / 2) + 0.5) % 2 - 1) * (np.pi / 2) - np.pi / 4
    far = smooth(0.24, 0.42, r)
    ring = r * 345
    px = np.where(np.abs(np.sin(a)) * ring < 17, np.where(a < 0, -1, 1) * 17, np.sin(a) * ring)
    py = np.cos(a) * ring * (1 - far) + np.cos(a) * r * 133 * far
    im = np.clip(picked(p.raw, 2304 + px, 404 + py) * 1.15, 0, 255).astype(np.uint8)
    im[r < 0.158] = (12, 7, 6)  # the black sun itself
    at = (262, 1722)
    p.sheet[at[1] : at[1] + n, at[0] : at[0] + n] = np.dstack([im, np.full((n, n), 255, np.uint8)])
    p.box['under'] = [2304 - 345, 404 - 345, *at, n / 690]
    # and from above: the one field between two ribs that is painted whole, ten times round
    a = np.arctan2(x, y) / (np.pi / 5)
    t = (a + 0.5) % 1 * 2 - 1
    Y = 215 + 78 * np.clip(r, 0, 1) ** 1.1
    wide = np.interp(Y, [212, 225, 250, 270, 295], [34, 56, 72, 82, 90])
    off = np.interp(Y, [242, 258], [0, 22])
    px = np.where(t < 0, -1, 1) * (off + np.abs(t) * (wide - off))
    lid = np.clip(picked(p.raw, 2304 + px, Y) * 1.1, 0, 255).astype(np.uint8)
    at = (620, 1722)
    p.sheet[at[1] : at[1] + n, at[0] : at[0] + n] = np.dstack([lid, np.full((n, n), 255, np.uint8)])
    p.box['lid'] = [2304 - 345, 404 - 345, *at, n / 690]
    p.save()


def guest():
    p = Painting('guest', 'turnaround_04_the_other_guest.jpg')
    # a strand of quicksilver hangs before each thigh: it is sculpted by itself, and what is behind it is on the other leg
    front = p.clean.copy()
    y = slice(868, 992)
    front[y, 448:490] = p.clean[y, 1120 - np.arange(448, 490)]
    front[y, 616:642] = p.clean[y, 1120 - np.arange(616, 642)]
    k = np.zeros(p.solid.shape, np.uint8)
    k[868:986, 452:486] = k[868:986, 620:638] = 255
    k = np.asarray(Image.fromarray(k).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
    front = p.clean * (1 - k) + front * k
    # his hand hangs before the plates on his hip, which are the same before and behind
    side = p.clean.copy()
    for y in range(728, 966):
        q = np.interp(y, [735, 800, 880, 905], [58, 20, 18, 7])  # how much of it is hidden on this side of the middle
        x = np.arange(1254 - int(q), 1355)
        side[y, x] = p.clean[y, (1254 - q - np.abs(x - 1254) * (98 - q) / 100).astype(int)]
    p.put('front', (140, 55, 980, 1497), (0, 0), 0.9, art=front)
    p.put('back', (1530, 55, 2380, 1497), (758, 0), 0.9)
    p.put('side', (1085, 55, 1403, 1490), (1526, 0))
    p.put('sword', (2340, 292, 2656, 1422), (1848, 0), 0.63)
    p.put('hip', (1110, 700, 1390, 980), (0, 1500), art=side)
    p.put('run', (430, 530, 650, 1000), (300, 1500))
    p.save()


if __name__ == '__main__':
    todo = sys.argv[1:] or ['pascal', 'doves', 'parasol', 'guest']
    for n in todo:
        globals()[n]()
