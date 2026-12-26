"""The skins of the locals, enemies who belong to one realm, cut from their turnarounds in concept-art/enemies/turnarounds. Writes
art/foe/<name>.webp, a place for each view in tools/gearmaps.json, and for the sculptors to read, not kept: tools/<name>.rgb (the sheet again)
and tools/<name>.sil (where in the whole painting anybody is). Run it before tools/<name>.mjs: python tools/locals.py [name ...] (Pillow, numpy).

Places are written in the painting's own pixels, 2720 across, here and in the sculpting scripts alike."""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from gear import Sheet, healed, path, remember
from shelf import ROOT, chroma, grown, opened, picked, reached, spread


class Skin(Sheet):
    def __init__(self, name, file, size, flip=None, folder='enemies/turnarounds/', **o):
        """flip: the columns to turn round, first and last, for a side view that looks to the left; places in it are then written as they are after"""
        super().__init__(name, folder + file, size, **o)
        if flip:
            l, r = flip
            for a in (self.raw, self.art, self.night):
                a[:, l : r + 1] = a[:, l : r + 1][:, ::-1].copy()
        self.alpha = np.zeros((size[1], size[0]), np.uint8)
        self.solid = ~self.night
        self.dim = np.abs(self.raw - np.median(self.raw[:, :24], 1)[:, None]).max(2) < 16
        self.warm = chroma(np.asarray(Image.fromarray(np.clip(self.raw, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5))).astype(np.float32))

    def poly(self, *shapes):
        im = Image.new('L', (self.raw.shape[1], self.raw.shape[0]), 0)
        for pts in shapes:
            ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
        return np.asarray(im) > 0

    def put(self, key, box, at, scale=1.0, art=None, mask=None, **o):
        """mask: what of it is there; without one, all of it is. The colours of what is there run on past its edge."""
        l, t, r, b = box
        if mask is not None:
            seed = np.zeros_like(mask)
            seed[t : t + (b - t) // 3] = True
            mask = reached(mask, seed)  # no loose crumbs
            a = (self.art if art is None else art).copy()
            a[t:b, l:r] = spread(a[t:b, l:r], ~grown(mask, -2)[t:b, l:r])
            art = a
            o['shrink'] = -99
        night, self.night = self.night, self.night if mask is None else np.zeros_like(self.night)
        super().put(key, box, at, scale, art, **{**o, 'shrink': o.get('shrink', 2) if mask is None else 0})
        self.night = night
        x, y, w, h = self.box[key][:4]
        al = np.full((h, w), 255, np.uint8)
        if mask is not None:
            q = Image.fromarray((mask[t:b, l:r] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
            al = np.asarray(q.resize((w, h), Image.LANCZOS)).copy()
            al[:, :2] = al[:, -2:] = al[-2:] = 0  # what lies past the edge is not there either
        self.alpha[y : y + h, x : x + w] = al

    def tile(self, key, a, at, mid=(0, 0), scale=1.0):
        """A picture of our own. mid: the pixel its places are counted from"""
        h, w = a.shape[:2]
        self.px[at[1] : at[1] + h, at[0] : at[0] + w] = a
        self.alpha[at[1] : at[1] + h, at[0] : at[0] + w] = 255
        self.box[key] = [*at, w, h, -mid[0], -mid[1], scale]

    def save(self, **more):
        os.makedirs(ROOT + '/art/foe', exist_ok=True)
        rgb = np.clip(self.px, 0, 255).astype(np.uint8)
        im = Image.fromarray(np.dstack([rgb, self.alpha]), 'RGBA')
        im.save(f'{ROOT}/art/foe/{self.name}.webp', quality=86, method=4, exact=True)
        open(f'{ROOT}/tools/{self.name}.rgb', 'wb').write(Image.fromarray(rgb).filter(ImageFilter.GaussianBlur(1.4)).tobytes())
        open(f'{ROOT}/tools/{self.name}.sil', 'wb').write((opened(self.solid, 1) * 255).astype(np.uint8).tobytes())
        remember(self.name, {'size': self.size, 'box': self.box, 'whole': [self.raw.shape[1], self.raw.shape[0]], **more})
        print(self.name, os.path.getsize(f'{ROOT}/art/foe/{self.name}.webp') // 1024, 'KB')


def fold(x, l, r):
    """Back and forth between l and r."""
    w = np.maximum(r - l, 1)
    t = ((x - l) / w) % 2
    return l + np.where(t > 1, 2 - t, t) * w


def grainy(shape, r, seed):
    g = np.clip(np.random.default_rng(seed).normal(128, 60, shape), 0, 255).astype(np.uint8)
    g = np.asarray(Image.fromarray(g).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) - 128
    return g / max(1e-3, g.std())


def keeper():
    S = Skin('keeper', '01_halcyon_shelf/turnaround_02_basin_keeper.jpg', [1888, 1952], even=0.2)
    h, w = S.night.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    k = 0.85
    S.put('front', (36, 215, 916, 1350), (0, 0), k)
    # chains and gold on his right arm only
    side = S.art.copy()
    hole = path([(1046, 742), (1056, 718), (1086, 704), (1122, 688), (1162, 692)], 26, S.night.shape)
    side[:] = healed(side, hole)
    grey = S.poly([(1080, 762), (1168, 742), (1192, 768), (1190, 790), (1104, 832), (1090, 826)])
    lum = side @ np.array([0.3, 0.59, 0.11], np.float32)
    side[grey] = (148 + 0.5 * (lum[grey] - lum[grey].mean()))[:, None] * np.array([1.04, 1.0, 0.92], np.float32)
    S.put('side', (925, 215, 1370, 1350), (750, 0), k)
    S.put('sideL', (985, 380, 1255, 975), (1650, 980), k, art=side)
    S.put('back', (1318, 215, 2196, 1350), (1132, 0), k)
    # a leg from in front, with what hangs over it taken away
    l = np.interp(yy[:, 0], [870, 900, 950, 1000, 1040, 1120, 1130], [352, 336, 318, 312, 308, 302, 284])
    r = np.interp(yy[:, 0], [870, 1125, 1150, 1345], [388, 388, 404, 404])
    ys = np.where(yy < 885, 885 + (885 - yy) % 120, yy)
    legs = picked(S.art, fold(xx, l[ys.astype(int).clip(0, h - 1)], r[ys.astype(int).clip(0, h - 1)]), ys)
    S.put('legs', (215, 800, 470, 1345), (0, 975), k, art=np.where((yy < 1135)[..., None], legs, S.art))
    # cloth: brown, where stone is not
    cloth = lambda m, warm=0.215, y=1050: grown(grown(m & S.solid & ((S.warm > warm) | (yy < y)), -2), 2)
    S.put('loin', (388, 785, 562, 1232), (1132, 975), 1.0, mask=opened(cloth(S.poly([(392, 785), (558, 785), (554, 1000), (552, 1175), (545, 1180), (500, 1200), (450, 1232), (420, 1160), (396, 1150), (396, 1000)]), 0.2, 1100), 1))
    links = path([(385, 780), (342, 815), (286, 852)], 27, S.night.shape) | path([(388, 790), (350, 850), (322, 885), (274, 922)], 27, S.night.shape)
    links |= path([(568, 780), (610, 815), (668, 852)], 27, S.night.shape) | path([(565, 790), (600, 845), (630, 885), (680, 922)], 27, S.night.shape)
    frontal = healed(S.art, links)
    S.put('skirtF', (225, 780, 730, 1200), (225, 975), k, art=frontal, mask=cloth(S.poly(
        [(330, 780), (392, 780), (354, 850), (327, 910), (310, 960), (303, 1005), (291, 1060), (280, 1130), (264, 1185), (225, 1160), (225, 1100)],
        [(560, 780), (625, 780), (730, 1100), (730, 1200), (680, 1165), (668, 1090), (655, 1035), (645, 970), (636, 930), (608, 868)]), 0.2, 1010))
    links = path([(1004, 775), (1016, 815), (1040, 840), (1070, 855), (1110, 858)], 28, S.night.shape) | path([(1000, 790), (1008, 840), (1030, 880), (1060, 908), (1100, 918), (1160, 915)], 28, S.night.shape)
    lateral = S.art.copy()
    hand = S.poly([(1100, 790), (1240, 790), (1255, 960), (1200, 985), (1150, 965), (1110, 960), (1108, 850)]) | grown(S.poly([(1160, 940), (1260, 940), (1260, 1130), (1148, 1130), (1158, 1040)]), 1)
    src = picked(S.art, 1000 + np.abs((xx - 1104) % 150 - 75) + 25, np.where(yy < 965, 965 + (965 - yy) * 0.6, yy))
    soft = np.asarray(Image.fromarray((grown(hand, 8) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))).astype(np.float32)[..., None] / 255
    lateral = lateral * (1 - soft) + src * soft
    lateral = healed(lateral, links)
    S.put('skirtS', (955, 780, 1245, 1200), (675, 975), k, art=lateral, mask=cloth(S.poly([(990, 780), (1245, 780), (1245, 1200), (1150, 1200), (1120, 1160), (955, 1200), (962, 1000)]) | (hand & (yy < 1105)), 0.225, 1085) | (hand & (yy < 1105) & (xx < 1240)))
    links = path([(1668, 768), (1650, 800), (1610, 825), (1572, 855)], 27, S.night.shape) | path([(1665, 780), (1640, 850), (1600, 895), (1555, 925)], 27, S.night.shape)
    links |= path([(1845, 768), (1865, 800), (1905, 828), (1945, 856)], 27, S.night.shape) | path([(1845, 780), (1870, 840), (1910, 890), (1960, 925)], 27, S.night.shape)
    S.put('skirtB', (1505, 780, 2010, 1220), (0, 1450), 1.0, art=healed(S.art, links), mask=opened(cloth(S.poly([(1600, 780), (1912, 780), (2005, 1130), (1990, 1190), (1760, 1220), (1505, 1200), (1505, 1130)]), 0.215, 1035), 4))
    S.put('tail', (1586, 440, 1728, 775), (520, 1450), 1.0, mask=cloth(S.poly([(1597, 445), (1660, 470), (1700, 505), (1722, 515), (1724, 728), (1708, 735), (1696, 712), (1684, 774), (1676, 774), (1660, 728), (1648, 700), (1636, 734), (1624, 732), (1612, 688), (1600, 694), (1588, 700), (1586, 600)]), 0.1, 700))
    S.put('basin', (2025, 985, 2680, 1345), (670, 1450), 1.0)
    # from above, where the painter never stood: his hat, as the front and his side show it, its rings and joints drawn in again
    n = 420
    v, u = np.mgrid[0:n, 0:n].astype(np.float32) - n / 2 + 0.5
    r, a = np.hypot(u, v), np.arctan2(u, v)
    near = picked(S.art, 476.5 + u * 0.985, 306 + np.abs(v) * 0.2 - 20 * np.clip(1 - (r - 70) / 125, 0, 1) + 3)
    far = picked(S.art, 476.5 + np.sign(u) * np.clip(r, 62, 190), 296 + 12 * np.sin(a * 3))
    a2 = np.asarray(Image.fromarray(np.clip(near * 0.55 + far * 0.45, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
    stone = np.array([176, 167, 150], np.float32)
    hat = a2 * 0.55 + stone * 0.45
    hat *= (1 + 0.05 * grainy((n, n), 1.0, 3) + 0.06 * grainy((n, n), 9, 4) + 0.05 * grainy((n, n), 26, 5))[..., None]
    rust = np.clip(grainy((n, n), 16, 9) - 1.0, 0, 1.4)[..., None]
    hat = hat * (1 - 0.3 * rust) + np.array([150, 116, 66], np.float32) * 0.3 * rust
    # joints that wander a little, two rings, and fine teeth between them
    wob = 1.6 * grainy((n, n), 7, 11)
    groove = np.zeros((n, n), np.float32)
    for ring, wide, deep in ((74, 2.4, 0.6), (103, 1.6, 0.5), (110, 1.4, 0.35), (150, 1.5, 0.42)):
        groove = np.maximum(groove, deep * np.exp(-((r + wob * 0.5 - ring) / wide) ** 2))
    for i, (b, r0) in enumerate([(0.12, 150), (0.5, 110), (0.98, 110), (1.42, 150), (1.75, 110), (2.3, 110), (2.72, 150), (3.05, 110), (-0.42, 110), (-0.9, 150), (-1.3, 110), (-1.8, 110), (-2.2, 150), (-2.66, 110)]):
        d = np.abs(np.sin(a - b)) * r + wob
        groove = np.maximum(groove, np.where((np.cos(a - b) > 0) & (r > r0), 0.62 * np.exp(-((d) / 1.6) ** 2), 0))
    teeth = (r > 84) & (r < 100)
    groove = np.maximum(groove, np.where(teeth, 0.34 * (np.abs(np.sin(a * 44)) < 0.35), 0))
    # cracks over the dome
    rng = np.random.default_rng(5)
    im = Image.new('L', (n * 2, n * 2), 0)
    d = ImageDraw.Draw(im)
    for i in range(9):
        x, y, g = n + rng.normal(0, 60), n + rng.normal(0, 60), rng.uniform(0, 6.28)
        pts = [(x, y)]
        for _ in range(rng.integers(5, 12)):
            g += rng.normal(0, 0.7)
            x, y = x + np.cos(g) * 22, y + np.sin(g) * 22
            pts.append((x, y))
        d.line(pts, fill=200, width=3)
    groove = np.maximum(groove, np.asarray(im.resize((n, n), Image.LANCZOS)).astype(np.float32) / 255 * 0.62)
    hat *= (1 - groove)[..., None] * (1.06 - 0.1 * np.exp(-((r - 80) / 9) ** 2))[..., None]
    S.tile('top', hat, (1340, 1450), mid=(n / 2, n / 2))
    # the water in it, off the concept painting: the level surface there, drawn out to a circle
    con = np.asarray(Image.open(f'{ROOT}/concept-art/enemies/roster/01_halcyon_shelf/02_basin_keeper.jpg').convert('RGB')).astype(np.float32)
    n = 300
    v, u = np.mgrid[0:n, 0:n].astype(np.float32) / (n / 2) - 1
    q = 0.86
    pool = picked(con, 868 + 330 * u * q, 868 + 78 * v * q + 0.21 * 330 * u * q)
    S.tile('pool', np.clip(pool * 1.12 + np.array([-10, 2, 4], np.float32), 0, 255), (1312, 975), mid=(n / 2, n / 2))
    S.save()


def soft(m, r):
    """A mask whose edge is r pixels wide, to lay one picture over another with."""
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[..., None] / 255


def mason():
    S = Skin('mason', '01_halcyon_shelf/turnaround_04_fountain_mason.jpg', [2092, 1620], even=0.2)
    A, shape = S.art, S.night.shape
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    k = 0.85
    # what hangs in front of him and is sculpted by itself: the chain
    front = healed(A, path([(765, 478), (765, 735)], 36, shape))
    S.put('front', (72, 215, 985, 1470), (0, 0), k, art=front)
    S.put('side', (1010, 215, 1470, 1470), (778, 0), k)
    S.put('back', (1578, 215, 2470, 1470), (1171, 0), k)
    S.put('lance', (2465, 270, 2670, 1460), (1932, 0), 0.78)
    # nobody painted his left arm from its own side: the back of it goes round
    Y = [430, 480, 520, 560, 600, 650, 700, 750, 800, 850, 900, 950, 1000, 1050]
    row = yy[:, 0]
    z0, z1 = np.interp(row, Y, [1140, 1130, 1130, 1130, 1130, 1130, 1135, 1150, 1185, 1225, 1235, 1240, 1255, 1300]), np.interp(row, Y, [1300, 1325, 1312, 1300, 1296, 1290, 1290, 1300, 1320, 1335, 1365, 1388, 1380, 1370])
    l, r = np.interp(row, Y, [1772, 1762, 1752, 1732, 1700, 1672, 1656, 1642, 1620, 1608, 1600, 1596, 1604, 1620]), np.interp(row, Y, [1862, 1868, 1862, 1842, 1830, 1818, 1790, 1780, 1745, 1702, 1690, 1690, 1652, 1650])
    t = np.clip((xx - z0[:, None]) / (z1 - z0)[:, None], 0, 1)
    S.put('sideL', (1110, 420, 1400, 1060), (0, 1290), 0.5, art=picked(A, l[:, None] + t * (r - l)[:, None], yy), shrink=-99)

    # the block on his shoulder, each face laid straight. s: along it from its broken end, t: down it, q: across, away from his head
    at = np.array([115, 240, 1020], np.float32)
    along = np.array([175, 125, 500], np.float32)
    along /= np.linalg.norm(along)
    out = np.array([1, 0.225, 0], np.float32)
    out -= out @ along * along
    out /= np.linalg.norm(out)
    down = np.cross(along, out)
    c = 0.74
    P = lambda s, t, q: [at[i] + along[i] * s + down[i] * t + out[i] * q for i in range(3)]
    face = lambda a, b, d, e: np.meshgrid(np.arange(a, b, 1 / c, np.float32), np.arange(d, e, 1 / c, np.float32))
    s, t = face(-60, 560, -125, 125)
    x, y, z = P(s, t, 118)
    outer = picked(A, 2028 - x, y)
    x, y, z = P(s, t, -118)
    inner = picked(A, z, y)
    # his head hides the middle of it from us, and his valves a corner; there it is carved as the other side is
    hid = ((s > 168) & (s < 408) & (t > -66) & (np.hypot((s - 290) / 122, (t - 20) / 82) < 1.5)) | ((s < 200) & (t > 58))
    m = soft(hid, 5)
    even = inner[~hid].mean(0) / outer[hid].mean(0)
    inner = inner * (1 - m) + outer * even * m
    q, t = face(-135, 135, -125, 125)
    x, y, z = P(545, t, q)
    end = picked(A, 528 + x, y)
    q, t = face(-135, 135, -125, 125)
    x, y, z = P(0, t, -q)
    torn = picked(A, 2028 - x, y)
    for key, pic, spot, mid in (('inner', inner, (0, 1070), (60, 125)), ('outer', outer[:, 44:], (460, 1070), (0.5, 125)), ('end', end, (1342, 1070), (135, 125)), ('torn', torn, (1546, 1070), (135, 125))):
        S.tile(key, pic, spot, mid, c)

    # marble with nothing on it, for whatever nobody sees painted: the small of his back, over and over
    n = 260
    v, u = np.mgrid[0:n, 0:n].astype(np.float32)
    S.tile('stone', picked(A, fold(u, 2070, 2172), 552 + fold(v, 0, 90)), (1830, 1070), (n / 2, n / 2))
    # a thigh with nothing before it
    L, R = np.interp(row, [900, 1035, 1100, 1240], [326, 330, 342, 330]), np.interp(row, [900, 1156, 1168, 1240], [394, 396, 440, 456])
    ys = np.where(yy < 1040, 1040 + fold(1040 - yy, 0, 50), yy)
    i = ys[:, 0].astype(int).clip(0, h - 1)
    S.put('legs', (312, 880, 475, 1240), (160, 1290), k, art=np.where((yy < 1160)[..., None], picked(A, fold(xx, L[i][:, None], R[i][:, None]), ys), A), shrink=-99)

    # cloth and leather: brown, where stone is not
    cloth = lambda m, warm, y: grown(grown(m & S.solid & ((S.warm > warm) | (yy < y)), -2), 2)
    tools = path([(446, 850), (434, 975)], 38, shape) | path([(603, 840), (603, 992)], 40, shape) | path([(603, 985), (603, 1105)], 14, shape)
    S.put('loin', (385, 840, 680, 1195), (310, 1290), 0.9, art=healed(A, tools), mask=cloth(S.poly([(398, 840), (670, 840), (662, 1000), (657, 1156), (600, 1166), (560, 1184), (510, 1190), (470, 1156), (398, 1158)]), 0.24, 1148))
    # the tan of his skirt is only seen in strips: more of the same goes under whatever hangs before it
    tan = picked(A, fold(xx, 350, 392), 958 + fold(yy, 0, 54))
    F = S.poly([(300, 840), (398, 840), (398, 965), (352, 945), (300, 940)], [(686, 840), (770, 840), (770, 925), (700, 920), (686, 880)])
    m = soft(F, 6)
    S.put('skirtF', (330, 845, 755, 1045), (580, 1290), k, art=A * (1 - m) + tan * m, mask=S.poly([(352, 845), (470, 845), (430, 1000), (400, 1030), (392, 1034), (372, 1022), (356, 1026), (341, 1020), (346, 960)], [(640, 845), (712, 845), (728, 930), (746, 1026), (734, 1020), (716, 1031), (700, 1000), (693, 990), (684, 1030), (670, 1036), (655, 1032)]) | (F & (yy < 945)))
    m = soft(S.poly([(1120, 830), (1236, 830), (1236, 936), (1120, 940)], [(1226, 830), (1420, 830), (1420, 1080), (1168, 1080), (1168, 930)]), 5)
    hem = S.poly([(1128, 845), (1410, 845), (1400, 1030), (1385, 1046), (1372, 1022), (1330, 1036), (1290, 1020), (1240, 1034), (1212, 1022), (1190, 1030), (1168, 1026), (1168, 845)])
    S.put('skirtS', (1120, 845, 1415, 1065), (950, 1290), k, art=A * (1 - m) + tan * m, mask=cloth(S.poly([(1128, 845), (1240, 845), (1240, 1040), (1165, 1040), (1160, 1062), (1124, 1062)]), 0.3, 990) | hem)
    m = soft(S.poly([(1790, 790), (1866, 790), (1866, 918), (1846, 972), (1790, 972)], [(2196, 800), (2275, 800), (2275, 966), (2216, 966)]), 6)
    tools = path([(2130, 840), (2130, 912)], 34, shape) | path([(2172, 840), (2178, 922)], 40, shape)
    S.put('skirtB', (1800, 845, 2255, 1075), (1210, 1290), 0.95, art=healed(A * (1 - m) + tan * m, tools), mask=cloth(S.poly([(1800, 845), (2255, 845), (2255, 1040), (2146, 1040), (2144, 1075), (1905, 1075), (1905, 1040), (1800, 1040)]), 0.24, 960) | S.poly([(1908, 845), (2142, 845), (2142, 1034), (1910, 1034)]))
    S.save()


def between(a, up, low, long, wide, t0=0.0, t1=1.0):
    """A band of the picture laid straight, from one edge of it to the other."""
    s, v = np.linspace(t0, t1, long), ((np.arange(wide) + 0.5) / wide)[:, None]
    (ax, ay), (bx, by) = ([np.interp(s, np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))] / np.hypot(*np.diff(P, axis=0).T).sum(), P[:, i]) for i in (0, 1)] for P in (np.array(up, np.float32), np.array(low, np.float32)))
    return picked(a, (ax * (1 - v) + bx * v).astype(np.float32), (ay * (1 - v) + by * v).astype(np.float32))


def plain(shape, colour, seed, rough=0.03, cracks=0, crack=None):
    """Something nobody sees painted, in the colour of what is next to it."""
    h, w = shape
    a = np.asarray(colour, np.float32) * (1 + rough * grainy(shape, 14, seed) + rough * 0.7 * grainy(shape, 1, seed + 1) + rough * grainy(shape, 4, seed + 2))[..., None]
    if cracks:
        rng, im = np.random.default_rng(seed), Image.new('L', (w * 2, h * 2), 0)
        for _ in range(cracks):
            x, y, g = rng.uniform(0, w * 2), rng.uniform(0, h * 2), rng.uniform(0, 6.28)
            pts = [(x, y)]
            for _ in range(rng.integers(5, 12)):
                g += rng.normal(0, 0.7)
                x, y = x + np.cos(g) * 20, y + np.sin(g) * 20
                pts.append((x, y))
            ImageDraw.Draw(im).line(pts, fill=230, width=3)
        m = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32)[..., None] / 255
        a = a * (1 - m) + np.asarray(crack, np.float32) * m
    return a


def usher():
    # his side looks to the left: turned round, x there is 2740 less what it was
    S = Skin('usher', '01_halcyon_shelf/turnaround_01_marble_usher.jpg', [2064, 1952], flip=(1101, 1639), even=0.2, lift=1.12)
    A, shape = S.art, S.night.shape
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    row = yy[:, 0]
    k = 0.85
    # the night shows through both his suns
    hole = opened(S.dim & (S.poly([(500, 150), (690, 150), (690, 262), (500, 262)]) & (np.hypot(xx - 594, np.minimum(0, yy - 256)) > 66) | (np.hypot(xx - 2495.5, yy - 262) < 84)), 1)
    S.solid &= ~hole
    S.night |= hole
    S.put('front', (205, 60, 985, 1475), (0, 0), k, shrink=4)
    S.put('side', (1100, 60, 1625, 1475), (668, 0), k, shrink=4)
    S.put('back', (1642, 60, 2410, 1482), (1118, 0), k, shrink=4)
    S.put('sun', (2316, 74, 2676, 400), (1774, 0), 0.8)
    S.put('staff', (2450, 380, 2540, 1460), (1774, 264), 0.8)
    # his robe without what hangs before it: more of the middle of his back, where nothing does
    l, r = np.interp(row, [745, 800, 870, 1000], [2014, 1998, 1978, 1978])[:, None], np.interp(row, [745, 800, 870, 1000], [2038, 2054, 2074, 2074])[:, None]
    blue = picked(A, fold(xx, l, r), yy)
    lum = np.array([0.3, 0.59, 0.11], np.float32)
    hang = (yy < 885) | S.poly([(1860, 480), (1980, 480), (1975, 900), (1962, 1212), (1860, 1212)], [(2076, 480), (2192, 480), (2196, 1212), (2090, 1212), (2078, 900)]) | (S.poly([(1820, 700), (1990, 700), (1990, 800), (1920, 990), (1910, 1120), (1820, 1120)], [(2060, 700), (2230, 700), (2230, 1000), (2140, 1000)]))
    m = soft(hang, 9)
    # its outline is lit from behind: what lies past it is as it is a little further in
    wide = np.interp(row, [745, 850, 1000, 1100, 1200, 1300, 1350, 1378, 1400, 1420, 1437], [118, 142, 171, 183, 202, 219, 231, 242, 265, 294, 318])[:, None]
    within = lambda a, mid: picked(a, mid + np.clip(xx - mid, -wide, wide), yy)
    S.put('robeB', (1690, 740, 2370, 1482), (0, 1210), k, art=within(A * (1 - m) + blue * m, 2026), shrink=-99)
    keep = S.poly([(395, 1216), (485, 1216), (482, 1290), (400, 1475), (250, 1475), (250, 1400), (340, 1350)], [(702, 1216), (800, 1216), (850, 1350), (935, 1400), (935, 1475), (786, 1475), (706, 1290)])
    m = soft(keep, 8)
    S.put('robeF', (255, 740, 935, 1475), (580, 1210), k, art=within(A * m + picked(A, fold(2620 - xx, l, r), yy) * (1 - m), 594), shrink=-99)
    ys = np.where(yy < 1128, 1128 + fold(1128 - yy, 0, 120), yy)
    side = picked(A, xx, ys)
    edge = xx > 1490
    side = np.where(edge[..., None], picked(A, xx, np.where(yy < 1218, 1218 + fold(1218 - yy, 0, 130), yy)), side)
    S.put('robeS', (1100, 740, 1562, 1480), (1160, 1210), k, art=picked(side, np.maximum(xx, np.interp(row, [745, 1000, 1100, 1200, 1300, 1350, 1378, 1400, 1420, 1437], [1318, 1311, 1296, 1276, 1248, 1228, 1206, 1180, 1150, 1118])[:, None]), yy), shrink=-99)
    # what hangs over it, cut out: gold threads too, though the dark is behind them
    gold = (A @ lum > 62) & (S.warm > 0.3)
    S.put('stoleF', (424, 480, 524, 1212), (1956, 264), 1.0, mask=S.poly([(462, 480), (518, 480), (516, 800), (508, 1000), (506, 1146), (434, 1134), (440, 1010), (452, 850), (460, 700)]) | (grown(gold, 1) & S.poly([(434, 1128), (508, 1140), (510, 1209), (426, 1194)])))
    S.put('stoleB', (1864, 480, 1970, 1212), (1956, 1000), 1.0, mask=S.poly([(1909, 480), (1968, 480), (1966, 800), (1955, 1000), (1949, 1146), (1873, 1130), (1882, 1010), (1896, 850), (1905, 700)]) | (grown(gold, 1) & S.poly([(1874, 1126), (1950, 1140), (1952, 1208), (1866, 1194)])))
    S.put('tabard', (518, 745, 670, 1326), (1554, 1210), 1.0, art=healed(A, S.poly([(636, 700), (672, 700), (672, 866), (636, 866)])), mask=S.poly([(560, 745), (628, 745), (640, 860), (652, 1000), (664, 1247), (594, 1320), (524, 1247), (534, 1000), (548, 850)]))
    # dark cloth under all
    S.put('under', (478, 1200, 712, 1462), (1720, 1210), k, art=np.where((S.poly([(520, 1190), (668, 1190), (668, 1250), (594, 1330), (520, 1250)]) | (yy < 1206))[..., None], picked(A, xx, 1326 + fold(yy, 0, 50)), A))
    # the sash that swings round his hips, laid straight; his hand hides one end of it
    up = [(1299, 873), (1319, 889), (1342, 902), (1363, 906), (1384, 902), (1401, 887), (1412, 864), (1417, 833)]
    low = [(1272, 919), (1292, 942), (1315, 959), (1342, 970), (1365, 973), (1393, 966), (1414, 948), (1427, 919), (1433, 889)]
    a = between(A, [(2740 - x, y) for x, y in up], [(2740 - x, y) for x, y in low], 116, 74, 0.1, 0.86)
    S.tile('sash', np.concatenate([a, a[:, ::-1]], 1), (1720, 1452), (0, 0))
    S.tile('stone', plain((200, 200), A[305:350, 602:630].mean((0, 1)) * 1.1, 7, cracks=5, crack=np.array([96, 74, 52])), (1720, 1540), (100, 100))
    S.tile('smooth', plain((100, 100), A[305:350, 602:630].mean((0, 1)) * 1.12, 12), (1840, 1750), (50, 50))
    S.tile('lining', plain((100, 100), A[770:800, 340:356].mean((0, 1)), 8, rough=0.12), (1720, 1750), (50, 50))
    S.save()


def runner():
    # turned round like the Usher: x in the picture of his side is 2895 less what it was
    S = Skin('runner', '01_halcyon_shelf/turnaround_03_dovecote_runner.jpg', [2064, 1580], flip=(1195, 1700), even=0.2, lift=1.06)
    A, shape = S.art, S.night.shape
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    k = 0.85
    turned = lambda *P: [(2895 - x, y) for x, y in P]
    # marble and linen are lit warm enough where he stands; gold keeps its colour
    m = np.clip((S.warm - 0.22) / 0.12, 0, 1)[..., None]
    A[:] = A * (m + (1 - m) * np.array([0.975, 0.99, 1.02], np.float32))
    cage = S.poly([(1195, 140), (1475, 140), (1475, 750), (1195, 750)], [(1958, 140), (2242, 140), (2242, 750), (2044, 750), (2044, 496), (1958, 496)])
    A[cage] *= np.array([0.94, 0.965, 1.0], np.float32)
    S.put('front', (240, 140, 905, 1465), (0, 0), k, shrink=4)
    S.put('side', (1195, 140, 1700, 1465), (566, 0), k, shrink=4)
    S.put('back', (1950, 140, 2465, 1465), (996, 0), k, shrink=4)
    # the cloth about his hips, where his arm hangs before it and the cage behind: the front of it goes on round
    m = soft((xx < 1616) | ((yy > 730) & (xx < 1664)), 3)
    hips = A * (1 - m) + picked(A, fold(xx, 1618, 1668), np.minimum(yy, 764)) * m
    S.put('hipS', (1440, 620, 1694, 810), (1800, 545), 1.0, art=hips, shrink=-99)
    # his skirt from the side, without the hand
    more = picked(A, 1505 + fold(xx, 0, 52), yy)
    m = soft(S.poly(turned((1226, 740), (1332, 740), (1330, 870), (1318, 918), (1226, 918))), 5)
    S.put('skirtS', (1420, 745, 1690, 1200), (1436, 545), 0.95, art=A * (1 - m) + more * m, mask=S.solid & S.poly(turned((1258, 745), (1436, 745), (1475, 1200), (1368, 1200), (1374, 985), (1392, 964), (1368, 958), (1348, 946), (1326, 930), (1318, 908), (1300, 922), (1258, 905))))
    links = path([(2182, 735), (2206, 790), (2240, 838), (2258, 832)], 24, shape) | path([(2190, 745), (2226, 790), (2258, 806)], 24, shape)
    S.put('skirtB', (1925, 745, 2460, 1285), (1436, 0), 1.0, art=healed(A, links), mask=S.solid & S.poly([(1925, 745), (2255, 745), (2262, 800), (2266, 872), (2310, 930), (2460, 1080), (2460, 1285), (2300, 1285), (2276, 1170), (2250, 1122), (2236, 1112), (2224, 1116), (2200, 1088), (2182, 1064), (2166, 1052), (2156, 1080), (2160, 1190), (2146, 1190), (2135, 1235), (2108, 1235), (2100, 1160), (2070, 1150), (2068, 1110), (2050, 1110), (2046, 1050), (2036, 1026), (2030, 978), (2014, 978), (2008, 1022), (1996, 1000), (1986, 938), (1964, 958), (1946, 990), (1925, 990)]))
    # what hangs before him
    S.put('loin', (528, 745, 692, 1230), (0, 1090), 1.0, art=A, mask=S.solid & S.poly([(530, 745), (690, 745), (682, 830), (674, 905), (678, 985), (668, 1050), (654, 1100), (646, 1100), (644, 1140), (618, 1130), (612, 1230), (588, 1230), (585, 1130), (560, 1180), (556, 1060), (566, 1010), (576, 958), (560, 938), (553, 900), (544, 868), (547, 800)]))
    links = path([(531, 712), (512, 760), (490, 805), (466, 838), (458, 822), (460, 800)], 22, shape) | path([(525, 740), (490, 800), (460, 806), (438, 845)], 22, shape)
    S.put('flapF', (270, 745, 800, 1150), (168, 1130), 0.95, art=healed(A, links), mask=S.solid & (S.poly([(455, 745), (548, 760), (547, 806), (538, 842), (502, 903), (474, 926), (464, 962), (453, 1006), (432, 1016), (414, 1048), (396, 1034), (372, 1084), (346, 1132), (334, 1150), (326, 1100), (270, 1115), (300, 1052), (350, 1015), (400, 985), (446, 890)]) | S.poly([(655, 750), (690, 806), (724, 853), (752, 893), (764, 912), (766, 940), (780, 985), (792, 940), (790, 860), (776, 745)])))
    lit = np.asarray(Image.fromarray(np.clip(S.raw @ np.array([0.3, 0.59, 0.11], np.float32), 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)))
    # rags: over his left arm, down from it, and round the other wrist
    S.put('drape', (690, 482, 880, 606), (680, 1130), 1.0, mask=S.solid & (lit > 46) & S.poly([(690, 484), (745, 507), (800, 512), (850, 503), (862, 535), (875, 560), (875, 588), (850, 582), (835, 570), (812, 578), (792, 582), (770, 597), (750, 592), (746, 574), (722, 560), (704, 547), (690, 532)]))
    S.put('drapeB', (1838, 498, 1975, 606), (680, 1260), 1.0, mask=S.solid & (lit > 46) & S.poly([(1840, 560), (1868, 505), (1884, 502), (1900, 514), (1935, 518), (1975, 506), (1975, 560), (1950, 572), (1880, 568), (1872, 600), (1842, 600)]))
    S.put('ragL', (1822, 535, 1926, 1056), (1694, 545), 1.0, mask=S.solid & S.poly([(1846, 535), (1878, 540), (1886, 600), (1894, 650), (1906, 700), (1925, 780), (1918, 850), (1900, 850), (1890, 1056), (1845, 1056), (1822, 930), (1822, 860), (1856, 780), (1851, 700), (1844, 640)]))
    S.put('ragR', (155, 664, 360, 806), (880, 1130), 1.0, mask=S.solid & (lit > 46) & S.poly([(345, 664), (358, 700), (340, 716), (300, 714), (274, 722), (254, 748), (246, 790), (160, 806), (155, 780), (200, 755), (238, 700), (300, 682)]))
    S.put('ribbon', (1924, 496, 2042, 686), (1800, 945), 1.0, mask=(lit > 60) & S.poly([(2018, 500), (2036, 499), (2039, 526), (2034, 545), (2030, 580), (2004, 610), (1988, 640), (1976, 662), (1944, 678), (1928, 684), (1936, 662), (1956, 640), (1950, 624), (1976, 600), (2004, 582), (2016, 552), (2012, 534), (1996, 550), (1982, 546), (1986, 522), (2014, 514)]))
    S.put('crown', (2360, 205, 2572, 342), (1090, 1130), 1.0)
    S.tile('stone', plain((200, 200), A[210:260, 590:640].mean((0, 1)) * 0.93, 21, cracks=5, crack=np.array([92, 72, 50])), (1800, 740), (100, 100))
    S.tile('linen', plain((100, 100), A[830:900, 600:640].mean((0, 1)) * 0.5, 23, rough=0.06), (1930, 945), (50, 50))
    S.save()

# the briars as they are painted over the Gardener, to be taken off him: tools/gardener.mjs winds real ones there. (how thick, places ...)
BRIARS = [
    (24, (380, 400), (395, 425), (420, 437), (460, 428), (480, 424), (505, 438)), (24, (538, 410), (560, 408), (580, 420), (610, 440), (640, 430), (660, 425), (690, 410), (708, 395), (706, 360), (722, 348), (748, 365)),
    (22, (543, 441), (575, 435), (610, 415), (645, 400)), (20, (680, 328), (710, 345), (720, 360)), (15, (545, 312), (560, 331), (595, 338), (625, 330), (640, 305)),
    (24, (580, 655), (640, 690), (675, 720), (700, 732), (740, 722), (742, 695), (722, 660)), (22, (702, 648), (670, 680), (640, 702), (600, 725), (530, 748), (490, 752), (460, 748), (444, 725), (440, 700), (455, 678), (470, 662)),
    (20, (490, 755), (450, 785), (420, 800), (405, 850)), (16, (636, 638), (640, 665), (642, 690), (655, 634)), (17, (655, 705), (660, 740), (658, 775), (640, 810), (633, 840), (618, 862), (606, 880), (580, 884), (570, 905)),
    (15, (656, 780), (675, 808), (700, 825), (710, 850), (700, 880), (680, 885)), (16, (536, 675), (520, 705), (520, 730), (532, 748)), (22, (700, 730), (715, 760), (735, 790), (740, 820), (758, 850), (775, 880)),
    (24, (282, 605), (275, 640), (285, 670), (296, 705), (292, 740), (284, 765)), (22, (368, 636), (362, 665), (340, 681), (290, 690), (250, 700), (235, 716), (238, 740)),
    (22, (858, 578), (890, 595), (906, 612), (900, 645), (880, 680), (880, 712), (895, 742), (908, 770)), (22, (903, 640), (925, 665), (930, 690), (915, 720), (902, 752)), (16, (820, 668), (850, 664), (882, 682)),
    (24, (432, 1150), (428, 1175), (445, 1205), (465, 1230), (495, 1255), (513, 1285), (505, 1320), (492, 1350)), (24, (446, 1335), (430, 1370), (447, 1396), (480, 1404), (497, 1428), (515, 1448)),
    (22, (650, 1195), (655, 1230), (690, 1265), (725, 1290), (742, 1320)), (22, (751, 1165), (750, 1215), (725, 1257), (690, 1290), (667, 1322), (663, 1355)), (20, (748, 1418), (715, 1402), (690, 1426), (662, 1446)),
    # from the side, as it was before it was turned round
    (22, (1262, 440), (1285, 408), (1310, 385), (1345, 361), (1385, 359), (1420, 375), (1446, 397)), (20, (1258, 425), (1290, 395), (1320, 362), (1352, 341), (1392, 341)), (16, (1290, 338), (1320, 322), (1335, 303), (1338, 285)),
    (24, (1232, 632), (1218, 670), (1225, 700), (1240, 720), (1270, 730), (1312, 720), (1345, 705), (1372, 694), (1418, 680)), (22, (1228, 690), (1260, 665), (1290, 648), (1316, 646)), (20, (1226, 705), (1226, 745), (1218, 800), (1232, 825)), (22, (1218, 700), (1200, 740)),
    (24, (1425, 602), (1395, 620), (1365, 640), (1340, 665), (1331, 700)), (22, (1420, 670), (1390, 682), (1350, 700), (1320, 725), (1314, 745)), (15, (1340, 705), (1365, 725), (1387, 752)),
    (24, (1402, 1118), (1416, 1152), (1395, 1176), (1370, 1205), (1350, 1240), (1334, 1265), (1328, 1285)), (24, (1311, 1190), (1318, 1240), (1327, 1262), (1325, 1285), (1345, 1314), (1375, 1331), (1402, 1326), (1412, 1308), (1402, 1280)), (20, (1340, 1356), (1305, 1380), (1288, 1424)),
    # from behind
    (26, (2135, 335), (2122, 365), (2090, 392), (2075, 420), (2060, 455), (2040, 500), (2020, 540), (1995, 580), (1960, 603), (1908, 628)), (22, (1930, 328), (1960, 332), (1972, 360), (1985, 398)), (22, (1896, 345), (1912, 370), (1920, 400)), (22, (1865, 370), (1905, 380), (1935, 410)),
    (22, (1925, 325), (1945, 350), (2000, 375), (2020, 405), (2060, 425), (2110, 428), (2140, 408), (2160, 405), (2185, 425), (2215, 425), (2230, 410), (2215, 395)), (20, (2160, 345), (2158, 380), (2135, 418), (2112, 452)), (18, (2118, 380), (2122, 422)),
    (22, (1950, 432), (1980, 446), (2000, 475), (1998, 505), (1985, 525), (1950, 545), (1900, 552)), (18, (2005, 473), (2022, 482), (2028, 512)), (22, (1955, 548), (2000, 525), (2050, 510), (2088, 490)), (15, (1905, 550), (1925, 565), (1950, 578), (1950, 545)),
    (22, (1950, 352), (1925, 325), (1900, 308), (1860, 302)), (24, (1800, 495), (1830, 530), (1870, 545), (1905, 550), (1960, 548)), (18, (1800, 460), (1815, 490), (1830, 520)), (16, (1830, 430), (1845, 420), (1880, 424), (1905, 405)), (15, (2112, 520), (2110, 550), (2122, 570)), (18, (1955, 595), (1975, 620)),
    (24, (1878, 725), (1920, 706), (1960, 680), (1990, 652), (2040, 632), (2080, 628)), (22, (1942, 638), (1980, 660), (2020, 685), (2070, 705), (2110, 710), (2150, 732), (2178, 728), (2180, 698), (2150, 682), (2115, 680)), (18, (1968, 688), (1957, 740), (1946, 770), (1956, 810), (1950, 850), (1920, 880), (1900, 900), (1893, 940)),
    (14, (1946, 770), (1918, 790)), (12, (1958, 850), (1966, 875)), (18, (2138, 720), (2150, 770), (2188, 790), (2204, 815)), (16, (1880, 800), (1862, 840)),
    (24, (1698, 578), (1750, 580), (1808, 606)), (24, (1714, 590), (1712, 640), (1730, 690), (1737, 718), (1712, 745)), (22, (2232, 600), (2290, 600), (2335, 604), (2342, 635)), (22, (2252, 645), (2265, 680), (2310, 688), (2360, 690), (2382, 712)), (18, (2318, 712), (2335, 750), (2368, 768)),
    (26, (1965, 1080), (1975, 1110), (1950, 1130), (1910, 1148), (1880, 1170), (1868, 1200), (1876, 1240)), (24, (1965, 1200), (1968, 1230), (1950, 1258), (1915, 1290), (1880, 1318), (1880, 1345)), (20, (1938, 1310), (1948, 1345), (1945, 1370)),
    (24, (2180, 1140), (2188, 1175), (2160, 1215), (2130, 1250), (2100, 1285), (2105, 1315), (2135, 1340), (2175, 1352), (2188, 1385)), (18, (2132, 1345), (2108, 1375)),
]


def refilled(a, hole, kinds, seed=1):
    """As healed, but each place is filled from its own kind only, so that stone does not run into the night beside it. kinds: [(where it is wanted, what to take)]"""
    out, (h, w) = a.copy(), hole.shape

    def blur(v, r):
        if r > 6 and v.shape == (h, w):  # a wide one can be done small
            H, W = (h + 3) // 4, (w + 3) // 4
            s = np.pad(v.astype(np.float32), ((0, H * 4 - h), (0, W * 4 - w)), 'edge').reshape(H, 4, W, 4).mean((1, 3))
            return np.asarray(Image.fromarray(blur(s, r / 4), 'F').resize((W * 4, H * 4), Image.BILINEAR))[:h, :w]
        v, n = v.astype(np.float32), max(1, round(r))
        for axis in (0, 1, 0, 1):
            c = np.cumsum(np.pad(v, [(n + 1, n) if i == axis else (0, 0) for i in (0, 1)], 'edge'), axis, dtype=np.float64)
            v = ((c[2 * n + 1 :] - c[: -2 * n - 1]) if axis == 0 else (c[:, 2 * n + 1 :] - c[:, : -2 * n - 1])).astype(np.float32) / (2 * n + 1)
        return v

    grain = grainy((h, w), 1.2, seed) * 0.035 + grainy((h, w), 7, seed + 1) * 0.05
    for where, take in kinds:
        take = take & ~hole
        fill, sure = np.zeros_like(a), np.zeros((h, w), np.float32)
        for r in (4, 9, 20, 45, 100):
            m = blur(take * 1.0, r)
            here = np.dstack([blur(a[..., i] * take, r) for i in range(3)]) / np.maximum(m, 1e-4)[..., None]
            k = (np.clip(m / 0.12, 0, 1) * (1 - sure))[..., None]
            fill += here * k
            sure += k[..., 0]
        fill /= np.maximum(sure, 1e-3)[..., None]
        m = blur((hole & where) * 1.0, 1)[..., None] * where[..., None]
        out = out * (1 - m) + fill * (1 + grain)[..., None] * m
    return out


def leafy(S, at, colour=(118, 132, 88), key='leaf', seed=4):
    """A rose leaf of our own, 124 by 64, from its stalk at the left to its point"""
    h, w, m = 64, 124, 4
    v, u = np.mgrid[0 : h * m, 0 : w * m].astype(np.float32) / m
    t, e = np.clip((u - 5) / 113, 0, 1), v - 32
    half = 27 * np.clip(np.sin(np.pi * t ** 0.82), 0, 1) ** 0.85 * (1 + 0.09 * (((u + np.abs(e) * 0.6) * 0.13) % 1 - 0.5)) + 0.6
    vein = np.exp(-((e / 1.3) ** 2)) + 0.6 * np.exp(-((((u - np.abs(e) * 0.9) % 14) - 7) / 1.1) ** 2)
    a = np.asarray(colour, np.float32) * (0.78 + 0.3 * np.abs(e) / 27 + 0.34 * vein - 0.2 * (e > 0) + 0.05 * grainy(v.shape, 20, seed))[..., None]
    a += (np.array([148, 98, 78]) - a) * (np.clip((np.abs(e) - half + 5) / 5, 0, 1) * 0.4)[..., None]
    small = lambda q: np.asarray(Image.fromarray(np.clip(q, 0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS))
    S.tile(key, small(a).astype(np.float32), at)
    S.alpha[at[1] : at[1] + h, at[0] : at[0] + w] = small(np.clip(half - np.abs(e), 0, 1) * (t > 0) * (t < 1) * 255)


def gardener():
    # turned round like the Usher: x in the picture of his side is 2645 less what it was
    l, r = 1100, 1545
    S = Skin('gardener', '02_painted_orchards/turnaround_06_thornbound_gardener.jpg', [2060, 1800], flip=(l, r), even=0.2, lift=1.06)
    A, shape = S.art, S.night.shape
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    k = 0.85
    turn = lambda P: [(l + r - x, y) if l <= x <= r else (x, y) for x, y in P]
    smooth = lambda a, q: np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(q))).astype(np.float32)
    own = A.copy()  # with everything on it, for the leaves and roses themselves
    g = smooth(S.raw, 1.6)
    R, G, B, L = g[..., 0], g[..., 1], g[..., 2], g @ np.array([0.3, 0.59, 0.11], np.float32)
    limb = (yy > 520) & (L > 118)
    leaves = opened(S.solid & (G >= R * 0.965) & (G - B > 13) & ~limb & ~((yy < 335) & (np.abs(xx - 592) < 62)) & ~((yy < 335) & (np.abs(xx - 1405) < 50)), 1)
    roses = opened(S.solid & (R > G * 1.045) & (B > G * 0.955) & (L > 118), 1)
    hole = grown(leaves, 5) | (grown(opened(roses, 2), 10) & ((np.abs(xx - 592) > 62) | (yy > 335)))
    im = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(im)
    for wide, *P in BRIARS:
        P, q = turn(P), (wide + 5) / 2
        d.line(P, fill=255, width=wide + 5)
        for x, y in P:
            d.ellipse((x - q, y - q, x + q, y + q), fill=255)
    hole |= np.asarray(im) > 0
    hole &= S.solid & (yy > 296)
    hole &= ~S.poly([(2470, 690), (2700, 690), (2700, 1500), (2470, 1500)])
    for x, y, q in ((640, 775, 32), (612, 822, 22), (648, 836, 20), (742, 752, 50), (720, 795, 34), (775, 700, 26), (700, 435, 34), (690, 462, 26), (720, 466, 22), (420, 1160, 22)):
        hole |= (np.hypot(xx - x, yy - y) < q) & S.solid
    legs = yy > 1062
    limbs = S.poly([(180, 520), (398, 520), (398, 960), (180, 960)], [(792, 520), (1010, 520), (1010, 960), (830, 960)], [(1610, 530), (1838, 530), (1720, 960), (1610, 960)], [(2212, 530), (2440, 530), (2440, 960), (2340, 960)], [(536, 372), (560, 380), (590, 398), (620, 380), (655, 372), (652, 405), (645, 450), (552, 450), (544, 412)],
        turn([(1335, 510), (1440, 540), (1435, 640), (1385, 780), (1380, 930), (1255, 930), (1270, 780), (1360, 600)])) | legs
    leather = S.poly([(500, 366), (520, 366), (523, 446), (499, 446)], [(656, 366), (680, 366), (682, 470), (655, 470)], [(488, 440), (690, 440), (700, 640), (692, 1140), (500, 1140), (484, 720)], turn([(1206, 440), (1262, 440), (1250, 600), (1300, 640), (1296, 660), (1240, 760), (1240, 1100), (1206, 1100)])) & ~limbs
    A[:] = refilled(A, hole, [(limbs, S.solid & (L > 120)), (leather, leather & S.solid & (L > 55)), (~limbs & ~leather, S.solid & (L < 88) & (L > 34) & (B > R * 0.8) & ~leather & ~limbs)], 5)
    # straw, leather and wood are not gold: only what is bright and yellow may shine
    tone = A @ np.array([0.3, 0.59, 0.11], np.float32)
    warm = np.asarray(Image.fromarray((((A[..., 0] > A[..., 2] * 1.22) & (tone < 172) & S.solid & ((yy < 335) | ~limbs)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32)[..., None] / 255
    hat = (yy < 290) & ((np.abs(xx - 592) > 60) | (yy < 178))
    dull = tone[..., None] + (A - tone[..., None]) * np.where(hat, 0.84, 0.7)[..., None]
    dull[..., 2] = np.where(hat, np.maximum(dull[..., 2], dull[..., 0] * 0.68), dull[..., 2])
    A[:] = A * (1 - warm) + dull * np.where(hat, 0.94, 1.0)[..., None] * warm
    blue = np.asarray(Image.fromarray((((A[..., 2] > A[..., 0] * 0.95) & (tone < 95) & S.solid & ~limbs) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
    A[:] = A * (1 + 0.16 * blue)
    own[:, 2470:2700] = (own[:, 2470:2700] @ np.array([0.3, 0.59, 0.11], np.float32))[..., None] * 0.28 + own[:, 2470:2700] * 0.72
    hole |= grown(hole, 2)
    lit = np.where(hole, 99, smooth(L[..., None].repeat(3, 2), 1.0)[..., 0])
    S.put('front', (180, 60, 1000, 1475), (0, 0), k, shrink=4)
    S.put('side', (l, 60, r, 1475), (700, 0), k, shrink=4)
    S.put('back', (1615, 60, 2440, 1475), (1082, 0), k, shrink=4)
    # cloth: what hangs before him, about him and behind
    S.put('apron', (480, 650, 700, 1140), (0, 1210), 1.0, mask=S.solid & ((lit > 36) | (yy < 880)) & S.poly([(488, 650), (697, 650), (692, 760), (688, 860), (690, 880), (687, 960), (682, 985), (677, 1032), (664, 1000), (655, 1010), (648, 1005), (638, 1020), (630, 1077), (620, 1080), (610, 1075), (605, 1118), (597, 1095), (590, 1112), (580, 1134), (565, 1127), (560, 1095), (553, 1102), (548, 1050), (540, 1040), (528, 1015), (515, 1020), (508, 1055), (500, 1010), (497, 930), (495, 880), (486, 835), (484, 800), (482, 720)]))
    behind = S.poly([(488, 640), (697, 640), (694, 1000), (640, 1010), (560, 1010), (500, 1010)])
    m = soft(behind, 5)
    navy = picked(A, 1930 + fold(xx, 0, 110), np.maximum(yy, 700))
    S.put('skirtF', (395, 650, 815, 1200), (224, 1210), 1.0, art=A * (1 - m) + navy * m, mask=(S.solid | behind | ((xx > 640) & (yy < 1100))) & ((lit > 16) | behind | ((xx > 640) & (yy < 1100))) & S.poly([(500, 650), (478, 690), (455, 760), (440, 820), (432, 880), (420, 950), (410, 1000), (402, 1050), (430, 1012), (445, 985), (455, 960), (460, 930), (470, 905), (476, 880), (482, 905), (487, 950), (497, 985), (512, 1010), (520, 940), (520, 650)],
        [(590, 650), (600, 960), (640, 1000), (632, 1060), (622, 1085), (640, 1130), (628, 1155), (660, 1130), (680, 1200), (700, 1130), (715, 1155), (735, 1120), (750, 1125), (775, 1165), (801, 1195), (792, 1150), (782, 1120), (812, 1128), (792, 1090), (786, 1020), (775, 950), (764, 880), (752, 800), (738, 700), (725, 650)]))
    arm = S.poly(turn([(1262, 730), (1320, 640), (1460, 560), (1460, 690), (1432, 720), (1432, 815), (1372, 815), (1366, 920), (1258, 930)]))
    m = soft(arm, 5)
    S.put('skirtS', (1180, 650, 1450, 1205), (648, 1210), 1.0, art=A * (1 - m) + navy * m, mask=(S.solid | arm) & S.poly(turn([(1230, 650), (1428, 650), (1440, 760), (1446, 880), (1455, 1000), (1462, 1050), (1452, 1035), (1457, 1088), (1444, 1050), (1440, 1130), (1428, 1080), (1420, 1040), (1410, 1005), (1400, 1040), (1396, 1090), (1385, 1050), (1372, 1015), (1358, 1020), (1350, 1050), (1342, 1125), (1328, 1080), (1312, 1040), (1302, 1055), (1290, 1100), (1270, 1165), (1262, 1110), (1252, 1205), (1245, 1150), (1240, 1100), (1240, 700)])))
    S.put('skirtB', (1800, 650, 2220, 1200), (922, 1210), 1.0, mask=S.solid & (lit > 15) & ~(hole & legs) & S.poly([(1905, 650), (2146, 650), (2168, 740), (2187, 860), (2205, 960), (2213, 1042), (2200, 1010), (2192, 1057), (2180, 1010), (2168, 985), (2158, 1000), (2150, 985), (2140, 1032), (2128, 1000), (2115, 985), (2105, 960), (2092, 965), (2082, 985), (2076, 1020), (2064, 1025), (2066, 1060), (2060, 1110), (2046, 1165), (2036, 1110), (2016, 1115), (2014, 1040), (2010, 1082), (1996, 1060), (1990, 1152), (1975, 1110), (1965, 1080), (1950, 1060), (1930, 1050), (1910, 1060), (1895, 1082), (1880, 1060), (1878, 1112), (1862, 1090), (1850, 1112), (1840, 1152), (1818, 1190), (1828, 1130), (1805, 1132), (1818, 1090), (1830, 1030), (1843, 960), (1856, 850), (1870, 760), (1890, 690)]))
    S.put('bib', (466, 432, 712, 664), (1346, 1210), 1.0, mask=S.poly([(497, 444), (512, 440), (522, 455), (560, 450), (600, 455), (650, 442), (678, 440), (684, 460), (678, 500), (686, 525), (682, 560), (695, 590), (708, 640), (703, 664), (478, 664), (469, 640), (471, 610), (492, 580), (486, 550), (492, 510)]))
    dark = (L < 125) & ~(hole & limbs) | (hole & ~limbs)
    far = np.hypot(xx - 1940, yy - 425)
    petal = (far < 28.5) & (L > 118) | (far < 17)
    own[390:460, 1904:1978] = spread(own[390:460, 1904:1978], ~petal[390:460, 1904:1978])
    S.put('sleeveR', (335, 345, 475, 615), (1596, 1210), 1.0, mask=S.solid & dark & S.poly([(470, 348), (425, 370), (400, 405), (375, 455), (343, 515), (372, 505), (386, 500), (392, 525), (402, 562), (412, 545), (420, 614), (428, 575), (436, 592), (440, 550), (452, 525), (462, 490), (470, 440)]))
    S.put('sleeveL', (700, 345, 860, 600), (1740, 1210), 1.0, mask=S.solid & S.poly([(700, 350), (740, 366), (764, 385), (782, 420), (802, 465), (832, 505), (856, 537), (842, 532), (826, 520), (815, 530), (803, 518), (801, 540), (790, 560), (780, 572), (770, 565), (766, 597), (757, 560), (748, 550), (740, 520), (728, 495), (712, 450)]))
    S.put('sleeveS', (1200, 355, 1340, 600), (1904, 1210), 1.0, mask=S.solid & S.poly(turn([(1362, 358), (1395, 366), (1425, 395), (1442, 460), (1442, 535), (1432, 537), (1415, 515), (1395, 515), (1375, 512), (1362, 500), (1352, 490), (1345, 520), (1335, 552), (1330, 592), (1322, 540), (1326, 500), (1314, 460), (1310, 420), (1325, 380)])))
    S.put('sleeveBL', (1755, 360, 1910, 625), (1346, 1486), 1.0, mask=S.solid & (dark | (yy < 420)) & S.poly([(1870, 362), (1845, 392), (1820, 436), (1795, 478), (1758, 527), (1775, 515), (1790, 525), (1800, 545), (1825, 540), (1838, 582), (1845, 570), (1853, 622), (1862, 570), (1875, 560), (1882, 520), (1895, 480), (1908, 420), (1905, 362)]))
    S.put('sleeveBR', (2148, 360, 2300, 610), (1505, 1486), 1.0, mask=S.solid & dark & S.poly([(2182, 362), (2207, 392), (2232, 436), (2257, 478), (2295, 537), (2270, 520), (2255, 515), (2262, 542), (2235, 535), (2222, 535), (2228, 572), (2212, 560), (2200, 603), (2192, 570), (2183, 560), (2175, 520), (2160, 480), (2150, 420), (2152, 362)]))
    S.put('knife', (2494, 700, 2580, 1470), (1790, 0), 0.9, art=own)
    S.put('rose', (1908, 394, 1974, 456), (1872, 206), 2.0, art=own, mask=grown(petal, 1))
    leafy(S, (1872, 336))
    marble = A[1150:1230, 1275:1315].reshape(-1, 3)
    S.tile('stone', plain((200, 186), np.median(marble, 0) * 0.97, 31, cracks=5, crack=np.array([92, 72, 50])), (1872, 0), (93, 100))
    # what is wound about him, and its thorns
    n = (44, 180)
    v, u = np.mgrid[0 : n[0], 0 : n[1]].astype(np.float32)
    streak = np.asarray(Image.fromarray((np.clip(grainy(n, 0.6, 8) * 40 + 128, 0, 255)).astype(np.uint8)).resize((n[1] * 6, n[0]), Image.BILINEAR)).astype(np.float32)[:, : n[1]] / 128 - 1
    t = np.clip(0.42 + 0.3 * grainy(n, 14, 41), 0, 1)[..., None]
    bark = (np.array([110, 114, 76], np.float32) * (1 - t) + np.array([108, 92, 68], np.float32) * t) * (1 + 0.5 * streak + 0.06 * grainy(n, 1, 6))[..., None] * (1.12 - 0.5 * (v / n[0]) ** 1.5)[..., None]
    S.tile('bark', bark, (1872, 426), (0, 22))
    S.tile('thorn', plain((20, 40), np.array([140, 84, 78], np.float32), 9, rough=0.05) * np.linspace(0.72, 1.2, 40)[None, :, None], (1872, 476), (0, 10))
    S.tile('gilt', plain((20, 60), np.array([176, 146, 92], np.float32), 12, rough=0.12), (1916, 476), (0, 10))
    # his brim, unrolled: a quarter of the way round it across, and from the crown of his hat outward down; then what is under it
    H, W = 150, 330
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    straw = picked(A, 1945 + fold(u * 0.62, 0, 160), 214 + fold(v * 0.52, 0, 50))
    im, tone = Image.new('L', (W * 2, H * 2), 0), Image.new('L', (W * 2, H * 2), 128)
    rng, d, e = np.random.default_rng(12), ImageDraw.Draw(im), ImageDraw.Draw(tone)
    edge = [(x, 2 * (104 + 7 * np.sin(x * 0.021) + rng.normal(0, 4))) for x in range(0, W * 2 + 14, 14)]
    d.polygon([(0, 0), *edge, (W * 2, 0)], fill=255)
    for i in range(64):
        x, y0 = rng.uniform(0, W * 2), rng.uniform(150, 200)
        y1, dx = y0 + rng.uniform(30, 100), rng.normal(0, 26)
        P = [(x, y0), (x + dx * 0.4, (y0 + y1) / 2), (x + dx, min(y1, H * 2 - 6))]
        d.line(P, fill=255, width=int(rng.integers(5, 9)))
        e.line(P, fill=int(rng.uniform(120, 185)), width=7)
        e.line([(x + 5, y) for x, y in P], fill=80, width=2)
    al = np.asarray(im.resize((W, H), Image.LANCZOS))
    straw = straw * (np.asarray(tone.resize((W, H), Image.LANCZOS)).astype(np.float32) / 128)[..., None] * (1.06 - 0.1 * grainy((H, W), 12, 3)[..., None] * 0.5)
    for key, y, by in (('straw', 1486, np.array([1.0, 1.0, 1.0])), ('under', 1640, np.array([0.5, 0.44, 0.38]))):
        S.tile(key, straw * by, (1662, y))
        S.alpha[y : y + H, 1662 : 1662 + W] = al
    S.save()


if __name__ == '__main__':
    for n in sys.argv[1:] or ['keeper', 'mason', 'usher', 'runner', 'gardener']:
        globals()[n]()
