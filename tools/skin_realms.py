"""The skins of the landmark props of realms 5 to 12, one sheet each. Writes art/prop/<realm>.webp and the realm's entry in tools/propmaps.json.
Run it before tools/props.mjs: python tools/skin_realms.py [sea hours archive ivory foundry winter garden unsetting].

Painted here, with the brushes of tools/skin_props.py, in colours read off the paintings chosen in concept-art/realms/REALMS.md. Nothing is cut from
them: they were painted from far off, with their light already in them. Metal is told by its colour (js/gfx.js): a strong yellow is gold, what is
nearly black is steel, so stone, bone and parchment stay on the grey side of that. Whatever looks like writing is only marks."""
import sys
import numpy as np
from skin_props import Sheet, cloud, crack, gilt, lamplight, lines, marble, ramp, rgb, rock, soft, streaks, worked

GOLD = (92, 58, 24), (186, 136, 62), (250, 214, 136)
IRON = (34, 30, 28), (70, 62, 57), (128, 116, 106)


def grid(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return x, y


def disc(n):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / (n - 1) * 2 - 1
    return np.hypot(x, y), np.arctan2(x, -y)


def over(a, m, colour):
    m = np.clip(m, 0, 1)[..., None]
    return a * (1 - m) + np.array(colour, float) * m


def cast_iron(size, seed, low=IRON[0], mid=IRON[1], high=IRON[2], rust=0.5, pits=0.5):
    """Sand-cast and handled for a long time: pitted, rubbed pale in patches, rust in the hollows"""
    w, h = size
    a = gilt(size, seed, (low, mid, high))
    r = np.clip(cloud((h, w), 11, seed + 3) * 0.6 + cloud((h, w), 2.5, seed + 4) * 0.4 - 0.55, 0, 1) * rust
    a = over(a, r, (104, 62, 40))
    p = np.clip(cloud((h, w), 1.5, seed + 5) - 1.5, 0, 1) * pits
    return a * lamplight(-3 * p, 0.5)[..., None] * (1 - 0.4 * p)[..., None]


def marks(w, h, seed, row=9, tall=5.0, wide=(2, 6), ragged=0.0, k=3):
    """Rows of strokes, as writing looks from too far off to read. 0..1"""
    rng, out = np.random.default_rng(seed), []
    for y in np.arange(row, h - row * 0.6, row):
        x, end = 8 + rng.uniform(0, 3), w - 8 - rng.uniform(0, ragged * w)
        while x < end:
            n = rng.uniform(*wide)
            for _ in range(rng.integers(2, 4)):
                a, b = x + rng.uniform(0, n), x + rng.uniform(0, n)
                out.append(([(a, y - tall / 2 + rng.uniform(0, tall * 0.4)), (b, y + tall / 2 - rng.uniform(0, tall * 0.4))], 1.1))
            x += n + (rng.uniform(4, 7) if rng.random() < 0.2 else 1.6)
    return lines(w, h, out, k)


# ------------------------------------------------ the Silent Sea
def sea():
    S = Sheet('sea', '../realms/05_silent_sea/option_a_stranded_flagship.jpg', (1024, 640))
    # Planks that have stood in salt: silver on the ridges of the grain, tar left between them
    def timber(w, h, seed, *stops, bloom=0.5):
        g = streaks((w, h), seed, (0, 0, 0), (1, 1, 1), 40, 1.5)[..., 0]
        a = ramp(0.12 + 0.62 * g + 0.1 * cloud((h, w), 16, seed + 1), *stops)
        return over(a, bloom * np.clip(cloud((h, w), 11, seed + 2) * 0.6 + cloud((h, w), 1.4, seed + 3) * 0.4 - 0.5, 0, 1), (206, 204, 194))
    S.put('wood', timber(150, 250, 1301, (66, 56, 48), (142, 126, 108), (196, 182, 160)))
    S.put('dark', timber(120, 200, 1311, (44, 39, 37), (94, 82, 74), (144, 130, 115), bloom=0.35))
    # what is left of her blue, along the wale
    a = timber(150, 200, 1321, (40, 38, 38), (92, 86, 78), (140, 130, 114), bloom=0.3)
    S.put('paint', over(a, np.clip(0.75 + 0.7 * cloud((200, 150), 9, 1323) + 0.3 * cloud((200, 150), 2, 1324), 0, 0.9), (62, 116, 130)))
    s = 0.7 + 0.13 * cloud((220, 220), 20, 1331) + 0.07 * cloud((220, 220), 1.1, 1332)
    S.put('salt', ramp(s, (142, 146, 146), (190, 192, 188), (224, 224, 216), (242, 241, 234)))
    S.put('iron', cast_iron((170, 170), 1341, rust=0.8, pits=0.7))
    S.put('rust', cast_iron((150, 150), 1351, (52, 32, 24), (116, 70, 46), (168, 114, 76), rust=0.6, pits=0.7))
    # bronze that the sea has been at
    a = ramp(0.45 + 0.17 * cloud((190, 190), 12, 1361) + 0.08 * cloud((190, 190), 2, 1362), (24, 52, 50), (62, 110, 100), (118, 166, 146), (170, 202, 180))
    S.put('verdigris', over(a, np.clip(cloud((190, 190), 9, 1363) - 0.7, 0, 0.8), (96, 70, 44)))
    S.put('gold', gilt((150, 150), 1371, GOLD))
    # inside a shell: bands of rose, green and blue that slide over one another
    n = 230
    x, y = grid(n, n)
    f = y / n * 5 + 0.7 * cloud((n, n), 28, 1381) + 0.2 * cloud((n, n), 7, 1382)
    hue = 0.5 + 0.5 * np.cos(2 * np.pi * (f[..., None] * 0.55 + np.array([0.0, 0.36, 0.66])))
    S.put('nacre', np.clip(np.array([206, 200, 198.0]) + (hue - 0.5) * np.array([30, 21, 27.0]) + 7 * np.sin(f * 14)[..., None], 0, 250))
    f = y / n * 26 + 0.9 * cloud((n, n), 22, 1391)
    S.put('shell', over(ramp(0.5 + 0.22 * np.sin(f * 2.1) + 0.14 * cloud((n, n), 5, 1392), (104, 82, 74), (164, 138, 122), (206, 186, 166), (228, 214, 196)), 0.35 * np.clip(cloud((n, n), 10, 1393) - 0.4, 0, 1), (86, 92, 74)))
    S.put('coral', ramp(0.5 + 0.2 * cloud((110, 110), 9, 1401) + 0.14 * cloud((110, 110), 1.2, 1402), (112, 44, 44), (176, 84, 74), (220, 148, 126)))
    S.put('weed', streaks((80, 170), 1411, (18, 30, 24), (74, 96, 56), 34, 2))
    t = streaks((90, 170), 1421, (0, 0, 0), (1, 1, 1), 3, 1.2)[..., 0]
    x, y = grid(90, 170)
    S.put('rope', ramp(0.25 + 0.5 * np.abs(np.sin((x + y) * 0.42)) + 0.25 * (t - 0.5), (62, 50, 38), (126, 106, 80), (176, 154, 120)))
    # lantern glass, lit from behind
    x, y = grid(110, 110)
    r = np.hypot(x - 54.5, y - 54.5) / 55
    S.put('lamp', ramp(np.clip(1.05 - 0.75 * r + 0.07 * cloud((110, 110), 6, 1431), 0, 1), (150, 76, 26), (232, 150, 62), (255, 214, 130), (255, 244, 208)))
    S.save()


# ------------------------------------------------ the Court of Hours
def hours():
    S = Sheet('hours', '../realms/06_court_of_hours/option_a_astrolabe_plaza.jpg', (1024, 640))
    S.put('marble', marble((250, 250), 1501, (222, 212, 192), (172, 160, 140)))
    S.put('mended', marble((170, 170), 1511, (216, 204, 182), (164, 150, 130), gold=2))
    S.put('slate', rock((190, 190), 1521, (34, 37, 44), (58, 62, 70), (86, 90, 96), (116, 118, 120)))
    S.put('brass', gilt((190, 190), 1531, GOLD))
    S.put('bronze', cast_iron((190, 190), 1541, (44, 34, 24), (92, 72, 48), (150, 122, 82), rust=0.2, pits=0.3))
    S.put('worn', cast_iron((130, 130), 1551, (74, 58, 38), (132, 106, 70), (196, 166, 114), rust=0.1, pits=0.2))
    a = ramp(0.55 + 0.12 * cloud((190, 190), 16, 1561) + 0.12 * cloud((190, 190), 0.9, 1562), (150, 122, 86), (198, 170, 126), (226, 204, 164), (240, 226, 196))
    S.put('sand', a)
    # old glass: greenish and pale, with the light sliding down it
    x, y = grid(150, 200)
    S.put('glass', ramp(np.clip(0.42 + 0.22 * np.sin(x / 150 * 9 + y / 90) + 0.12 * cloud((200, 150), 15, 1571), 0, 1), (132, 146, 138), (178, 190, 178), (212, 218, 202), (240, 242, 228)))
    # A dial. The hours stand round it in their strokes; where noon was there is a hole, and cracks that run from it
    def dial(n, seed, face, ink):
        r, th = disc(n)
        c, k, up = (n - 1) / 2, n / 2, []
        strokes = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
        for h, word in enumerate(strokes, 1):
            a = h / 12 * 2 * np.pi
            wide = {'I': 0.045, 'V': 0.085, 'X': 0.085}
            total = sum(wide[q] for q in word)
            u = -total / 2
            def at(s, d):
                R = 0.7 + d
                return (c + (np.sin(a) * R + np.cos(a) * s) * k, c - (np.cos(a) * R - np.sin(a) * s) * k)
            for q in word:
                m, w = u + wide[q] / 2, wide[q] * 0.36
                up += {'I': [([at(m, 0.09), at(m, -0.09)], 0.024 * k)], 'V': [([at(m - w, 0.09), at(m, -0.09)], 0.026 * k), ([at(m + w, 0.09), at(m, -0.09)], 0.014 * k)], 'X': [([at(m - w, 0.09), at(m + w, -0.09)], 0.026 * k), ([at(m + w, 0.09), at(m - w, -0.09)], 0.014 * k)]}[q]
                u += wide[q]
        m = lines(n, n, up)
        tick = (np.abs((th / (2 * np.pi) * 60 + 0.5) % 1 - 0.5) < 0.09) & (r > 0.86) & (r < 0.92)
        band = np.exp(-(((r - 0.845) / 0.008) ** 2)) + np.exp(-(((r - 0.935) / 0.01) ** 2)) + np.exp(-(((r - 0.555) / 0.009) ** 2))
        ray = np.clip(np.cos(th * 12) * 3 - 1 + (0.45 - r) * 4, 0, 1) * (r < 0.45) * (r > 0.13)
        a = over(face, np.clip(m + tick + band, 0, 1) * 0.94, ink)
        g = np.clip(ray + band * 0.8, 0, 1)[..., None]
        a = a * (1 - g) + worked(n, n, seed + 3, *GOLD, soft(3 * ray + 2 * band, 0.7), 0.24) * g
        rng = np.random.default_rng(seed)
        q = [p for i in range(4) for p in crack(rng, c + rng.uniform(-9, 9), c - 0.68 * k, 1.57 + (i - 1.5) * 0.75, 10, n / 24, 0.2)]
        a = over(a, 0.8 * lines(n, n, [(p, 1.7) for p, _ in q]), (40, 34, 30))
        x, y = grid(n, n)
        hole = np.hypot((x - c) / 1.15, y - c + 0.7 * k) / k + 0.02 * cloud((n, n), 4, seed + 6)
        return over(over(a, np.clip((0.2 - hole) / 0.02, 0, 1), (120, 104, 82)), np.clip((0.172 - hole) / 0.02, 0, 1), (16, 14, 16))
    S.put('dial', dial(300, 1581, marble((300, 300), 1583, (236, 228, 208), (200, 188, 164)), (38, 32, 30)))
    # the band of a ring: a stroke for every minute, a lozenge at the hour
    w, h = 300, 60
    x, y = grid(w, h)
    u, v = x % 12 - 5.5, y - 29.5
    long = (x // 12) % 5 == 0
    up = np.clip(1.6 - np.abs(u), 0, 1) * (np.abs(v + 6) < np.where(long, 15, 8)) + 1.2 * np.clip(3.0 - np.abs(np.abs(v) - 25), 0, 1.6) + 1.5 * np.clip((6 - np.abs(x % 60 - 5.5) - np.abs(v - 13)) / 2, 0, 1)
    S.put('minutes', worked(h, w, 1591, (74, 48, 22), (180, 130, 58), (250, 214, 134), soft(3.4 * up, 0.7), 0.3))
    S.save()


# ------------------------------------------------ the Archive of Names
def archive():
    S = Sheet('archive', '../realms/09_archive_of_names/option_c_redacted_rotunda.jpg', (1024, 768))
    S.put('iron', cast_iron((250, 250), 701))
    S.put('worn', cast_iron((150, 150), 711, (60, 52, 47), (112, 100, 91), (184, 171, 157), rust=0.25, pits=0.3))
    S.put('rust', cast_iron((150, 150), 721, (46, 32, 25), (98, 66, 47), (142, 104, 76), rust=0.7, pits=0.8))
    S.put('brass', gilt((130, 130), 731, GOLD))
    S.put('wood', streaks((110, 190), 741, (44, 32, 24), (112, 84, 62), 30, 1.7))
    S.put('stone', rock((190, 190), 751, (50, 44, 38), (84, 75, 65), (120, 108, 94), (150, 136, 118)))
    # ink: black, and wet enough to hold a slow light
    S.put('ink', ramp(0.36 + 0.17 * cloud((120, 120), 15, 761), (6, 6, 8), (15, 15, 19), (38, 38, 46)))
    S.put('paper', ramp(0.55 + 0.17 * cloud((130, 130), 22, 771) + 0.05 * cloud((130, 130), 1.2, 772), (168, 148, 114), (208, 190, 154), (228, 214, 182)))
    # The long sheet: every line of it written out, and the names in it struck
    w, h = 210, 420
    x, y = grid(w, h)
    a = ramp(0.6 + 0.14 * cloud((h, w), 30, 773) + 0.04 * cloud((h, w), 1.1, 774), (160, 138, 104), (208, 190, 152), (232, 218, 186))
    edge = np.clip(1 - np.minimum(x, w - 1 - x) / 16, 0, 1) ** 1.5
    a = over(a, edge * (0.45 + 0.2 * cloud((h, w), 5, 775)), (124, 94, 60))
    a = over(a, 0.78 * marks(w, h, 777, 11, 5.4, (2, 7), 0.2), (62, 48, 38))
    rng, strikes = np.random.default_rng(779), []
    for y0, x0, l, wide in ((40, 34, 108, 15), (86, 96, 86, 13), (134, 22, 150, 19), (188, 60, 62, 13), (238, 82, 108, 17), (290, 24, 92, 15), (340, 58, 124, 19), (386, 30, 72, 12)):
        strikes += [([(x0 + t * l, y0 + rng.normal(0, 1.4) + 3 * np.sin(t * 5 + y0)) for t in np.linspace(0, 1, 9)], wide * rng.uniform(0.85, 1.1))]
        for _ in range(4):
            q = x0 + rng.uniform(0.05, 0.95) * l
            strikes.append(([(q, y0), (q + rng.normal(0, 1), y0 + rng.uniform(10, 34))], rng.uniform(1.6, 4)))
    S.put('page', over(a, lines(w, h, strikes), (12, 11, 13)))
    # A forme of type, raised: rows of blocks, no two alike
    n, c = 250, 25
    rng, up = np.random.default_rng(781), []
    for j in range(n // c):
        for i in range(n // c):
            q = [(c * (i + rng.uniform(0.24, 0.76)), c * (j + rng.uniform(0.2, 0.8))) for _ in range(3)]
            l, r, t, b = c * (i + 0.24), c * (i + 0.76), c * (j + 0.2), c * (j + 0.8)
            up += [([[(l, t), (l, b)], [(r, t), (l, b)], [(l, t), (r, t)], [((l + r) / 2, t), ((l + r) / 2, b)]][rng.integers(4)], 3.4), ([[(l, b), (r, b)], [(l, (t + b) / 2), (r, (t + b) / 2)], [(r, t), (r, b)], [(l, t), (r, b)]][rng.integers(4)], 3.0)]
            if rng.random() < 0.4:
                up.append((q[:2], 2.6))
    x, y = grid(n, n)
    seat = np.clip(np.minimum(np.minimum(x % c, c - x % c), np.minimum(y % c, c - y % c)) - 0.6, 0, 1.6)
    S.put('type', worked(n, n, 783, (44, 34, 27), (112, 92, 72), (190, 164, 128), soft(2.2 * seat + 5 * lines(n, n, up), 0.7), 0.3))
    # The plate where the maker's name was: scratched out until the brass shone
    w, h = 220, 90
    x, y = grid(w, h)
    rim = np.clip(np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / 3, 0, 3)
    frame = np.where(rim < 2.2, rim * 2, 1.2)
    a = worked(h, w, 787, *GOLD, soft(frame + 2.4 * marks(w, h, 788, 22, 13, (5, 12)), 0.7), 0.26)
    scour = [([(rng.uniform(24, 60), rng.uniform(26, 64)), (rng.uniform(150, 198), rng.uniform(26, 64))], rng.uniform(1, 3)) for _ in range(20)]
    a = over(a, 0.55 * lines(w, h, scour), (248, 214, 142))
    S.put('nameplate', over(a, lines(w, h, [([(30, 49), (74, 43), (128, 48), (192, 42)], 21), ([(84, 46), (85, 78)], 4), ([(150, 46), (149, 70)], 3)]), (13, 12, 14)))
    S.save()


# ------------------------------------------------ the Ivory Throne
def ivory():
    S = Sheet('ivory', '../realms/07_ivory_throne/option_b_verdict_court.jpg', (1024, 640))
    bone = (150, 134, 110), (198, 184, 158), (226, 215, 192), (240, 232, 214)
    # ivory: fine grain down it, stained where it has been longest, hair cracks
    def tusk(size, seed, cracks=5, stain=0.4):
        w, h = size
        t = 0.62 + 0.13 * cloud((h, w), 28, seed) + 0.05 * cloud((h, w), 5, seed + 1)
        g = streaks(size, seed + 2, (0, 0, 0), (1, 1, 1), 40, 1.8)[..., 0] - 0.5
        a = ramp(t + 0.16 * g, *bone)
        a = over(a, stain * np.clip(cloud((h, w), 14, seed + 3) - 0.8, 0, 1), (134, 108, 74))
        rng, q = np.random.default_rng(seed + 4), []
        for _ in range(cracks):
            q += [(p, 1.1) for p, _ in crack(rng, rng.uniform(0, w), rng.uniform(0, h), rng.uniform(1.0, 2.1), 12, h / 26, 0.2)]
        m = lines(w, h, q)
        return over(a, 0.72 * m, (84, 64, 46)) * lamplight(-2 * m, 0.2)[..., None]

    S.put('ivory', tusk((250, 250), 801))
    S.put('oldivory', tusk((170, 170), 811, 9, 0.8) * rgb(0.86, 0.84, 0.8))
    S.put('gold', gilt((130, 130), 821, GOLD))
    S.put('steel', cast_iron((120, 120), 831, (40, 38, 40), (84, 80, 80), (150, 144, 138), rust=0.2))
    S.put('stone', rock((250, 250), 841, (42, 42, 45), (68, 68, 72), (98, 97, 99), (128, 126, 125)))
    # mail: rows of rings, every other one shifted
    w, h = 128, 128
    x, y = grid(w, h)
    up = np.zeros((h, w))
    for s in (0, 1):
        d = np.hypot((x + s * 4) % 8 - 4, (y + s * 4) % 8 - 4)
        up = np.maximum(up, np.exp(-(((d - 3.1) / 1.0) ** 2)))
    S.put('mail', worked(h, w, 851, (26, 24, 25), (74, 69, 66), (150, 141, 130), 3 * up, 0.3))
    # crimson, with the weave in it and the pile worn off
    def cloth(w, h, seed):
        x, y = grid(w, h)
        t = 0.48 + 0.17 * cloud((h, w), 18, seed) + 0.04 * np.sin(x * 2.1) * np.sin(y * 2.1) + 0.1 * (streaks((w, h), seed + 1, (0, 0, 0), (1, 1, 1), 30, 5)[..., 0] - 0.5)
        return ramp(t, (50, 12, 18), (112, 27, 33), (156, 50, 50))
    S.put('cloth', cloth(170, 210, 861))
    w, h = 240, 60
    x, y = grid(w, h)
    wave = np.clip(1.6 - np.abs(y - 30 - 11 * np.sin(x / 240 * 2 * np.pi * 5)) / 2.0, 0, 1)
    bead = np.clip(2.6 - np.hypot(x % 24 - 12, y - 30) / 2.4, 0, 1)
    band = np.clip(1.5 - np.abs(np.abs(y - 30) - 23) / 2.4, 0, 1)
    m = np.clip(np.maximum(np.maximum(wave, bead), band), 0, 1)
    S.put('hem', cloth(w, h, 871) * (1 - m[..., None]) + worked(h, w, 873, *GOLD, 3 * soft(m, 0.8), 0.26) * m[..., None])
    # The shield. An empty seat with a crown hung over it, a sun behind; below it, the ranks who knelt
    w, h = 220, 400
    x, y = grid(w, h)
    cx, X, Y = (w - 1) / 2, x - (w - 1) / 2, y
    r, th = np.hypot(X, Y - 142), np.arctan2(X, 142 - Y)
    ray = np.clip(np.cos(th * 16) * 2.4 + 0.2, 0, 1) * (r > 62) * (r < 62 + 24 + 10 * np.cos(th * 8))
    ring = np.exp(-(((r - 56) / 2.6) ** 2))
    seat = ((np.abs(X) < 22) & (Y > 112) & (Y < 168)) | ((np.abs(X) < 30) & (Y > 158) & (Y < 172)) | ((np.abs(np.abs(X) - 25) < 4) & (Y > 142) & (Y < 192)) | ((np.abs(X) < 22 - (112 - Y) * 0.9) & (Y > 96) & (Y <= 112))
    hollow = (np.abs(X) < 14) & (Y > 118) & (Y < 154)
    crown = (np.abs(X) < 17) & (Y > 80 - 8 * np.abs(np.cos(X / 17 * np.pi * 1.5))) & (Y < 88)
    ranks = np.zeros((h, w))
    for row, (y0, n) in enumerate(((236, 5), (276, 4), (316, 3), (356, 2))):
        for i in range(n):
            q = X - (i - (n - 1) / 2) * 34
            ranks = np.maximum(ranks, ((np.hypot(q, Y - y0 + 10) < 6) | (np.hypot(q / 0.9, (Y - y0 - 6) / 1.1) < 11) & (Y < y0 + 14)) * 1.0)
    up = 5 * soft((seat & ~hollow).astype(float), 1.2) + 4 * soft(crown.astype(float), 0.9) + 3 * ring + 2.4 * soft(ray, 0.9) + 3.4 * soft(ranks, 1.3) + 2 * np.exp(-(((Y - 212) / 2.2) ** 2)) * (np.abs(X) < 82)
    a = tusk((w, h), 881, 7) * lamplight(up, 0.24)[..., None] * (0.86 + 0.05 * np.clip(up, 0, 4))[..., None]
    g = np.clip(np.maximum(np.maximum(ring * 1.2, ray), np.maximum(soft(crown.astype(float), 0.7), np.exp(-(((Y - 212) / 2.2) ** 2)) * (np.abs(X) < 82))), 0, 1)[..., None]
    a = a * (1 - g) + worked(h, w, 883, *GOLD, soft(up, 0.6), 0.2) * g
    q = []
    rng = np.random.default_rng(885)
    for p0 in ((40, 0, 1.2), (190, 260, 2.4)):
        q += [(p, 2.0) for p, _ in crack(rng, *p0, 16, 16, 0.3)]
    m = lines(w, h, q)
    S.put('blazon', over(a, 0.85 * m, (62, 46, 34)))
    S.save()


# ------------------------------------------------ the Foundry of Wings
def foundry():
    S = Sheet('foundry', '../realms/08_foundry_of_wings/option_c_quench_cathedral.jpg', (1024, 512))
    S.put('iron', cast_iron((250, 250), 901, (32, 29, 29), (66, 60, 57), (120, 110, 102)))
    S.put('scorched', cast_iron((190, 190), 911, (44, 28, 22), (100, 62, 44), (150, 104, 74), rust=0.8, pits=0.7))
    S.put('brass', gilt((130, 130), 921, GOLD))
    # wings as they come out of the sand: gold, the skin of the casting still on it
    a = gilt((170, 170), 931, ((104, 66, 26), (196, 144, 66), (252, 218, 142)))
    S.put('cast', over(a, 0.55 * np.clip(cloud((170, 170), 5, 933) - 0.9, 0, 1), (92, 66, 48)))
    S.put('stone', rock((220, 220), 941, (88, 82, 74), (132, 124, 112), (168, 159, 144), (194, 186, 170)))
    # moulding sand, rammed: pale and even, crumbled a little, burnt by what was poured
    s = ramp(0.55 + 0.12 * cloud((200, 200), 18, 951) + 0.1 * cloud((200, 200), 0.9, 952), (98, 80, 64), (146, 124, 100), (184, 162, 134))
    S.put('sand', s)
    S.put('burnt', ramp(0.45 + 0.2 * cloud((150, 150), 10, 961) + 0.1 * cloud((150, 150), 1, 962), (28, 23, 21), (54, 43, 37), (96, 76, 62)))
    # what is in the ladle: a dull crust drifting apart over the bright
    n = 220
    f = cloud((n, n), 13, 971) + 0.45 * cloud((n, n), 4.5, 972)
    seam = np.exp(-((f / 0.34) ** 2)) + 0.6 * np.exp(-(((f - 1.25) / 0.2) ** 2))
    a = ramp(np.clip(0.18 + 0.62 * seam + 0.07 * cloud((n, n), 2, 973), 0, 1), (92, 26, 12), (190, 62, 16), (246, 128, 30), (255, 200, 92), (255, 236, 168))
    S.put('melt', a)
    S.save()


# ------------------------------------------------ the Winter Basilica
def winter():
    S = Sheet('winter', '../realms/10_winter_basilica/option_b_glacier_crypt.jpg', (1024, 512))
    S.put('gold', gilt((170, 170), 1001, ((86, 60, 32), (180, 136, 68), (248, 218, 146))))
    S.put('stone', rock((190, 190), 1011, (92, 94, 98), (134, 134, 134), (170, 168, 164), (198, 196, 190)))
    a = 0.76 + 0.1 * cloud((190, 190), 16, 1021) + 0.05 * cloud((190, 190), 1.3, 1022)
    S.put('snow', ramp(a, (150, 172, 192), (198, 212, 224), (232, 238, 243), (246, 248, 250)))
    # Ice, with depth painted into it: dark far in, planes of white where it has cracked, strings of air
    def ice(n, seed, *stops, planes=16):
        rng = np.random.default_rng(seed)
        t = 0.46 + 0.17 * cloud((n, n), 24, seed) + 0.07 * cloud((n, n), 6, seed + 1)
        a = ramp(t, *stops)
        x, y = grid(n, n)
        for _ in range(planes):
            ang, d, wide = rng.uniform(0.9, 2.3), rng.uniform(0, n), rng.uniform(8, 38)
            q = (x * np.sin(ang) - (y - n / 2) * np.cos(ang)) - d
            veil = np.where(q > 0, np.exp(-q / wide), np.exp(-((q / 1.1) ** 2))) * np.clip(0.6 + 0.5 * cloud((n, n), 20, int(rng.integers(1e6))), 0, 1)
            a = over(a, 0.3 * veil, (214, 238, 244))
        q = []
        for _ in range(5):
            q += [(p, 1.2) for p, _ in crack(rng, rng.uniform(0, n), rng.uniform(0, n), rng.uniform(0, 6.3), 11, n / 22)]
        a = over(a, 0.6 * lines(n, n, q), (232, 246, 250))
        air = np.clip(cloud((n, n), 1.4, seed + 7) - 2.3, 0, 1)
        return over(a, air, (236, 248, 252))
    S.put('ice', ice(250, 1031, (40, 84, 104), (86, 142, 160), (142, 194, 206), (196, 228, 234)))
    S.put('rime', ice(190, 1041, (128, 172, 188), (172, 208, 218), (208, 230, 236), (236, 246, 248), planes=8))
    # window: midnight glass, frost grown in from its leads
    w, h = 130, 250
    x, y = grid(w, h)
    e = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y))
    a = ramp(0.4 + 0.2 * cloud((h, w), 20, 1051) + 0.12 * np.sin((x + y) / 26), (14, 24, 42), (30, 54, 82), (66, 106, 134))
    fern = np.clip(1.25 - e / 34 + 0.35 * cloud((h, w), 5, 1053) + 0.3 * np.abs(cloud((h, w), 2, 1054)), 0, 1) ** 1.6
    S.put('window', over(a, 0.85 * fern, (208, 228, 238)))
    # enamel for the dome: blue scales edged in gold
    w, h = 192, 128
    x, y = grid(w, h)
    up, rim = np.zeros((h, w)), np.zeros((h, w))
    for row in range(5, -1, -1):
        d = np.hypot((x + (row % 2) * 12) % 24 - 11.5, (y - row * 24 + 12))
        on = (d < 13.5) & (y > row * 24 - 12)
        up = np.where(on, 4 * np.sqrt(np.clip(1 - (d / 14) ** 2, 0, 1)), up)
        rim = np.where(on, np.clip((d - 10.6) / 1.2, 0, 1), rim)
    a = ramp(0.45 + 0.18 * cloud((h, w), 9, 1061), (20, 40, 72), (42, 82, 122), (94, 142, 172)) * lamplight(up, 0.2)[..., None]
    S.put('enamel', a * (1 - rim[..., None]) + gilt((w, h), 1063, GOLD) * rim[..., None])
    # a frieze: quatrefoils in squares
    w, h = 240, 48
    x, y = grid(w, h)
    u, v = x % 40 - 19.5, y - 23.5
    four = np.minimum(np.minimum(np.hypot(u - 6, v), np.hypot(u + 6, v)), np.minimum(np.hypot(u, v - 6), np.hypot(u, v + 6)))
    up = 3.5 * np.clip((four - 6) / 2, 0, 1) + 2 * np.exp(-(((np.abs(v) - 20) / 2) ** 2)) + 2 * np.exp(-(((np.abs(u) - 19) / 1.6) ** 2)) + 3 * np.clip(1 - np.hypot(u, v) / 4, 0, 1)
    S.put('frieze', worked(h, w, 1071, *GOLD, soft(up, 0.7), 0.26))
    # the ember that has not gone out
    r, th = disc(64)
    S.put('ember', ramp(np.clip(1.05 - r * 0.85 + 0.1 * cloud((64, 64), 5, 1081), 0, 1), (120, 34, 16), (226, 104, 34), (255, 190, 92), (255, 240, 196)))
    S.save()


# ------------------------------------------------ the Garden of Eclipses
def garden():
    S = Sheet('garden', '../realms/11_garden_of_eclipses/option_a_twin_sun_botanical.jpg', (1024, 512))
    def petal(w, h, seed, *stops, throat, vein, edge):
        """Base at the bottom, tip at the top; veins that leave the middle and run on to the edge"""
        x, y = grid(w, h)
        u, v = x / (w - 1) * 2 - 1, 1 - y / (h - 1)
        a = ramp(0.2 + 0.72 * v + 0.07 * cloud((h, w), 14, seed) - 0.12 * np.abs(u), *stops)
        lane = np.abs(np.sin(7.5 * (np.abs(u) ** 0.8) * (1.25 - 0.5 * v) + 0.12 * cloud((h, w), 12, seed + 1)))
        m = np.clip(1 - lane / 0.22, 0, 1) * np.clip(1.15 - v, 0, 1) * 0.55 + np.exp(-((u / 0.05) ** 2)) * 0.7 * np.clip(1.1 - v, 0, 1)
        a = over(a, m, vein)
        a = over(a, np.clip(1 - v / 0.34, 0, 1) ** 1.3 * 0.9, throat)
        a = over(a, 0.65 * np.clip((np.abs(u) - 0.8) / 0.2, 0, 1), edge)
        return a * (1 + 0.05 * (streaks((w, h), seed + 2, (0, 0, 0), (1, 1, 1), 26, 1.6)[..., 0:1] - 0.5))
    S.put('sunpetal', petal(130, 250, 1101, (226, 134, 52), (250, 196, 110), (255, 224, 160), (255, 244, 206), throat=(170, 72, 24), vein=(196, 104, 34), edge=(255, 244, 204)))
    S.put('moonpetal', petal(130, 250, 1111, (58, 32, 88), (112, 74, 156), (170, 134, 208), (222, 200, 238), throat=(30, 16, 46), vein=(66, 36, 104), edge=(238, 222, 246)))
    # the heart of the sun flower: seeds laid in two sets of spirals
    n = 190
    r, th = disc(n)
    k = np.arange(1, 420)
    R, A = np.sqrt(k / 420) * 0.99, k * 2.39996
    X, Y = (R * np.cos(A) + 1) * (n - 1) / 2, (R * np.sin(A) + 1) * (n - 1) / 2
    x, y = grid(n, n)
    d = np.min(np.hypot(x[..., None] - X, y[..., None] - Y), axis=-1)
    up = 4 * np.sqrt(np.clip(1 - (d / 5) ** 2, 0, 1))
    S.put('seeds', ramp(np.clip(0.12 + 0.8 * r + 0.08 * cloud((n, n), 6, 1121), 0, 1), (112, 54, 20), (178, 104, 34), (236, 174, 70), (255, 226, 140)) * (lamplight(up, 0.24) * (0.6 + 0.1 * up))[..., None])
    # the heart of the other: the moon across it, light getting out all round
    wisp = 0.5 + 0.5 * np.cos(th * 21 + 2 * cloud((n, n), 12, 1131))
    dark = ramp(0.3 + 0.2 * cloud((n, n), 14, 1133) + 0.3 * np.clip(r / 0.7, 0, 1) ** 4, (12, 9, 22), (28, 20, 44), (58, 42, 78))
    glow = np.clip((r - 0.7) / 0.05, 0, 1) * np.clip((1.02 + 0.1 * wisp - r) / 0.3, 0, 1)
    S.put('eclipse', over(over(dark, np.clip((r - 0.69) / 0.04, 0, 1), (78, 40, 84)), glow, (255, 222, 146)))
    # leaves: teal, folded along a pale rib
    w, h = 130, 250
    x, y = grid(w, h)
    u, v = x / (w - 1) * 2 - 1, 1 - y / (h - 1)
    a = ramp(0.42 + 0.22 * v + 0.12 * cloud((h, w), 12, 1141) - 0.1 * np.abs(u), (14, 38, 44), (34, 78, 78), (76, 128, 112), (134, 172, 140))
    side = np.abs(((v - 0.42 * np.abs(u)) * 11) % 1 - 0.5)
    a = over(a, 0.5 * np.clip(1 - side / 0.09, 0, 1), (118, 160, 134))
    S.put('leaf', over(a, 0.85 * np.exp(-((u / 0.05) ** 2)), (176, 192, 146)))
    # The stem is two that grew together: near-black green, gold in the seam
    t = streaks((130, 220), 1151, (0, 0, 0), (1, 1, 1), 34, 3)[..., 0]
    a = ramp(0.2 + 0.7 * t, (16, 26, 28), (36, 56, 50), (74, 94, 74))
    S.put('stem', over(a, np.clip((t - 0.74) * 5, 0, 1), (150, 116, 60)))
    S.put('bark', ramp(0.1 + 0.85 * streaks((140, 200), 1161, (0, 0, 0), (1, 1, 1), 26, 2.2)[..., 0], (72, 66, 62), (138, 130, 120), (192, 184, 170), (220, 212, 198)))
    S.put('marble', marble((220, 220), 1171, gold=2))
    S.put('gold', gilt((120, 120), 1181, GOLD))
    S.put('soil', ramp(0.42 + 0.17 * cloud((130, 130), 7, 1191) + 0.13 * cloud((130, 130), 1.3, 1192), (22, 18, 22), (50, 41, 42), (88, 74, 66)))
    S.save()


# ------------------------------------------------ the Unsetting
def unsetting():
    S = Sheet('unsetting', '../realms/12_the_unsetting/option_c_eternal_noon_ring.jpg', (1024, 512))
    a = gilt((250, 250), 1201, ((84, 52, 22), (184, 132, 58), (250, 212, 130)))
    S.put('gold', over(a, 0.4 * np.clip(cloud((250, 250), 12, 1203) - 0.9, 0, 1), (74, 48, 30)))
    S.put('marble', rock((250, 250), 1211, (118, 104, 84), (170, 154, 128), (204, 190, 162), (226, 214, 190)))
    # tools/propkit.mjs lays one of these among the others now and then: split by the heat
    S.put('mended', rock((150, 150), 1217, (92, 78, 62), (146, 130, 108), (188, 172, 146), (214, 200, 176), cracks=7))
    # Burnt: scaled like a log in a grate, grey at the edges, and still alight a long way in
    def burnt(n, seed, live):
        rng = np.random.default_rng(seed)
        x, y = grid(n, n)
        P = rng.uniform(0, n, (46, 2))
        P = np.concatenate([P + (i * n, j * n) for i in (-1, 0, 1) for j in (-1, 0, 1)])
        wx, wy = x + 5 * cloud((n, n), 9, seed + 1), y + 5 * cloud((n, n), 9, seed + 2)
        d = np.sort(np.hypot(wx[..., None] - P[:, 0], wy[..., None] - P[:, 1]), axis=-1)
        gap = d[..., 1] - d[..., 0]
        a = ramp(0.34 + 0.15 * cloud((n, n), 14, seed + 3) + 0.1 * cloud((n, n), 1.4, seed + 4), (18, 15, 15), (42, 35, 33), (84, 72, 66))
        a = a * lamplight(3 * np.clip(gap / 7, 0, 1), 0.3)[..., None]
        a = over(a, 0.95 * np.clip(1 - gap / 2.6, 0, 1), (10, 7, 7))
        hot = np.clip(0.55 + 0.6 * cloud((n, n), 26, seed + 5), 0, 1) * live
        a = over(a, hot * np.clip(2.0 - gap / 2.6, 0, 1), (206, 84, 20))
        return over(a, hot * np.clip(1.5 - gap / 1.5, 0, 1), (255, 206, 104))
    S.put('char', burnt(230, 1221, 0.0))
    S.put('ember', burnt(230, 1231, 1.0))
    # The band round the ring: suns and the hours between them, cut deep
    w, h = 320, 80
    x, y = grid(w, h)
    u, v = x % 80 - 39.5, y - 39.5
    r, th = np.hypot(u, v), np.arctan2(u, -v)
    sun = np.clip((10 - r) / 2, 0, 1) + np.clip(np.cos(th * 12) * 2, 0, 1) * (r > 13) * np.clip((25 - r) / 3, 0, 1)
    bar = np.clip(2 - np.abs(np.abs(u) - 37), 0, 1) * (np.abs(v) < 25) + np.clip(2 - np.abs(np.abs(u) - 31), 0, 1) * (np.abs(v) < 15)
    rail = np.clip(3.2 - np.abs(np.abs(v) - 33), 0, 2)
    S.put('hours', worked(h, w, 1241, (70, 42, 20), (178, 126, 54), (252, 216, 136), soft(4 * sun + 3.4 * bar + 2 * rail, 0.8), 0.3))
    S.put('iron', cast_iron((130, 130), 1251, (40, 30, 26), (88, 66, 54), (136, 108, 88), rust=0.6))
    S.save()


if __name__ == '__main__':
    for n in sys.argv[1:] or ['sea', 'hours', 'archive', 'ivory', 'foundry', 'winter', 'garden', 'unsetting']:
        globals()[n]()
