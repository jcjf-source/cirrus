"""The skin of the Grafting Hart (as in tools/locals.py, and run in the same way before tools/graft.mjs): python tools/skin_graft.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from locals import Skin, fold, grainy, leafy, plain, refilled, soft
from gear import path
from shelf import picked


def graft():
    S = Skin('graft', '02_painted_orchards/turnaround_08_grafting_hart.jpg', [2000, 1200], even=0.22, lift=1.04)
    A, shape = S.art, S.night.shape
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    tone = lambda a: a @ np.array([0.3, 0.59, 0.11], np.float32)
    raw = A.copy()
    # nobody needs to see more of him from behind than the tail and the thighs
    hole = np.hypot((xx - 2256) / 42, (yy - 1022) / 52) < 1
    A[:] = refilled(A, hole, [(hole, S.solid & (tone(A) > 70) & (yy > 880) & (yy < 1010))], 3)
    # what hangs down before or behind him belongs to his antlers
    ivory = S.solid & (tone(A) > 95) & (yy > 640) & (yy < 760)
    drip = path([(1543, 575), (1543, 680)], 18, shape) | path([(1573, 580), (1573, 640)], 14, shape) | path([(2141, 590), (2141, 680)], 18, shape) | path([(2117, 590), (2117, 650)], 14, shape)
    A[:] = refilled(A, drip & S.solid, [(drip, S.solid & (tone(A) > 80) & (yy > 600) & (yy < 700))], 5)
    # his mane is as white as the rest of him, where the painter let it fall into the dark
    pale = soft(S.poly([(1352, 790), (1518, 790), (1530, 960), (1470, 1060), (1400, 1060), (1340, 960)]) | S.poly([(690, 760), (860, 760), (900, 800), (860, 960), (740, 1060), (660, 1050)]), 22)
    A[:] = (A + (tone(A)[..., None] - A) * 0.4 * pale) * (1 + 0.24 * pale)
    k = 0.95
    # along the spine his coat runs on up over the outline, turned back on itself: his back is wide, and we look down on it
    top = np.array([np.interp(z, [100, 118, 150, 200, 250, 300, 350, 400, 450, 480, 520, 560, 640, 690, 720, 750, 790], [830, 806, 786, 763, 751, 750, 754, 756, 754, 748, 736, 728, 726, 712, 694, 668, 655]) for z in range(w)], np.float32)[None]
    side = A.copy()
    side[:, :1060] = np.where(((yy < top + 2) & (xx > 95) & (xx < 800))[:, :1060, None], picked(A, xx[:, :1060], (2 * top - yy + 4)[:, :1060].clip(0, top[:, :1060] + 130)), side[:, :1060])
    over = (yy > top - 90) & (yy <= top + 2) & (xx > 95) & (xx < 800)
    night, S.night = S.night, S.night & ~over
    S.put('side', (60, 590, 1022, 1372), (0, 0), k, art=side)
    S.night = night
    S.put('front', (1280, 575, 1592, 1375), (920, 0), k)
    S.put('back', (2104, 575, 2412, 1382), (1222, 0), k)
    # what is torn: his mane, his crest and his tail, each strand of them
    S.put('mane', (610, 690, 905, 1075), (0, 750), 1.0, mask=S.solid & S.poly([(610, 690), (840, 690), (870, 770), (905, 782), (905, 1075), (610, 1075)]) & ~S.poly([(610, 1046), (668, 1046), (668, 1075), (610, 1075)]))
    S.put('crest', (440, 640, 800, 800), (300, 750), 1.0, art=A * 1.16, mask=S.solid & S.poly([(440, 640), (735, 640), (742, 655), (770, 655), (800, 660), (800, 800), (440, 800)]))
    S.put('tail', (70, 780, 160, 922), (665, 750), 1.0, mask=S.solid & S.poly([(150, 784), (118, 790), (96, 812), (84, 850), (76, 922), (106, 905), (112, 840), (150, 800)]))
    S.put('chin', (922, 770, 996, 826), (665, 900), 1.0, mask=S.solid & (tone(S.raw) > 60) & S.poly([(922, 770), (996, 770), (990, 810), (978, 822), (930, 822)]))
    # horn: along it to the right, from its root to its tip; across it down, half the way round
    def streaks(shape, seed, wide=1.6, far=26, wave=5):
        """Long fibres that run along it and wander a little, from about -2 to 2."""
        q, p = np.mgrid[0 : shape[0], 0 : shape[1]].astype(np.float32)
        rng, out = np.random.default_rng(seed), 0
        for r, l, a in ((wide, far, 1.0), (wide * 2.6, far * 2.2, 0.9), (wide * 0.6, far * 0.6, 0.5)):
            g = rng.normal(0, 1, (int(shape[0] / r) + 24, int(shape[1] / l) + 4)).astype(np.float32)[..., None]
            out = out + a * picked(g, p / l + 1 + 0.4 * np.sin(q), (q + wave * np.sin(p * 0.017 + seed) + 0.5 * wave * np.sin(p * 0.043 + q * 0.03)) / r + 10)[..., 0]
        return out / out.std()

    X, n = 1540, (96, 400)
    ramp = lambda t, P: np.dstack([np.interp(t, [e[0] for e in P], [e[1][i] for e in P]) for i in range(3)]).astype(np.float32)
    q, p = np.mgrid[0 : n[0], 0 : n[1]].astype(np.float32)
    f = streaks(n, 31)
    t = p / n[1] + 0.05 * streaks(n, 32, 5, 60)
    worn = np.interp(p / n[1], [0, 0.5, 0.9, 1], [0.24, 0.2, 0.08, 0.03])
    tine = ramp(t, [(0, (92, 74, 56)), (0.4, (118, 99, 77)), (0.7, (158, 140, 114)), (0.88, (202, 188, 164)), (1, (224, 214, 196))]) * (1 + worn * np.clip(f, -2.2, 1.6))[..., None]
    S.tile('tine', np.clip(tine, 0, 255), (X, 0))
    n = (110, 400)
    f, g = streaks(n, 41, 2.0, 34), streaks(n, 42, 7, 70, 9)
    beam = ramp(0.5 + 0.22 * g, [(0, (62, 47, 35)), (0.45, (97, 77, 57)), (0.8, (132, 111, 86)), (1, (156, 136, 110))]) * (1 + 0.27 * np.clip(f, -2.2, 1.6))[..., None]
    S.tile('beam', np.clip(beam, 0, 255), (X, 184))
    n = (80, 400)
    f, g = streaks(n, 51, 3, 22, 7), grainy(n, 7, 52)
    leaf = ramp(0.52 + 0.17 * f + 0.17 * g + 0.12 * np.linspace(-0.6, 1, 400)[None], [(0, (66, 40, 16)), (0.35, (138, 92, 32)), (0.7, (206, 152, 62)), (0.92, (250, 212, 122)), (1.1, (255, 240, 180))]) * (1 + 0.05 * grainy(n, 1, 53))[..., None]
    S.tile('gold', np.clip(leaf, 0, 255), (X, 100))
    # iron, bark, thorns, honey, gums and earth
    n = (44, 180)
    streak = lambda q, s: np.asarray(Image.fromarray(np.clip(grainy(n, 0.6, s) * 40 + 128, 0, 255).astype(np.uint8)).resize((n[1] * q, n[0]), Image.BILINEAR)).astype(np.float32)[:, : n[1]] / 128 - 1
    v = np.mgrid[0 : n[0], 0 : n[1]][0].astype(np.float32) / n[0]
    lit = (1.25 - 0.75 * v)[..., None]
    rust = np.clip(0.18 + 0.28 * grainy(n, 9, 51), 0, 1)[..., None]
    S.tile('iron', (np.array([96, 96, 101], np.float32) * (1 - rust) + np.array([112, 76, 66], np.float32) * rust) * (1 + 0.45 * streak(6, 21) + 0.08 * grainy(n, 1, 22))[..., None] * lit, (X, 300), (0, 22))
    t = np.clip(0.45 + 0.3 * grainy(n, 14, 41), 0, 1)[..., None]
    S.tile('bark', (np.array([98, 98, 70], np.float32) * (1 - t) + np.array([112, 88, 68], np.float32) * t) * (1 + 0.5 * streak(6, 8) + 0.06 * grainy(n, 1, 6))[..., None] * lit, (X, 348), (0, 22))
    S.tile('dry', (np.array([106, 88, 70], np.float32) * (1 - 0.5 * t) + np.array([124, 112, 90], np.float32) * 0.5 * t) * (1 + 0.5 * streak(6, 88) + 0.06 * grainy(n, 1, 61))[..., None] * lit, (X, 560), (0, 22))
    S.tile('thorn', plain((20, 40), np.array([128, 82, 72], np.float32), 9, rough=0.05) * np.linspace(0.72, 1.2, 40)[None, :, None], (X + 190, 300), (0, 10))
    S.tile('honey', plain((20, 60), np.array([206, 142, 48], np.float32), 12, rough=0.1) * np.linspace(1.25, 0.75, 20)[:, None, None], (X + 240, 300), (0, 10))
    S.tile('gum', plain((40, 60), np.array([72, 26, 26], np.float32), 15, rough=0.12), (X + 190, 326), (30, 20))
    S.tile('tooth', plain((40, 60), np.array([204, 186, 152], np.float32), 16, rough=0.05) * np.linspace(0.62, 1.1, 60)[None, :, None], (X + 256, 326), (0, 20))
    S.tile('hoof', picked(raw, 610 + fold(np.mgrid[0:40, 0:80][1].astype(np.float32), 0, 40), 1342 + fold(np.mgrid[0:40, 0:80][0].astype(np.float32) * 0.5, 0, 18)), (X + 320, 326), (40, 20))
    S.tile('moss', picked(raw, 1601 + fold(np.mgrid[0:90, 0:120][1].astype(np.float32) * 0.4, 0, 26), 360 + fold(np.mgrid[0:90, 0:120][0].astype(np.float32) * 0.4, 0, 18)), (X + 190, 372), (60, 45))
    # what burns: an apple, and the white of his eyes
    S.put('apple', (1624, 588, 1684, 644), (X, 470), 1.5, art=raw)
    S.tile('eye', plain((12, 12), np.array([216, 206, 194], np.float32), 3, rough=0.01), (X + 100, 470), (6, 6))
    # a blossom of our own: five petals, pale at the edge and rosy at the heart
    m, N = 4, 128
    q, p = np.mgrid[0 : N * m, 0 : N * m].astype(np.float32) / m - N / 2 + 0.5 / m
    r, a = np.hypot(p, q) / (N / 2), np.arctan2(q, p) + 0.3
    f = np.abs(((a / (2 * np.pi) * 5) % 1) - 0.5) * 2  # 1 between two petals
    edge = 0.93 * np.clip(1 - f**2.6, 0, 1) ** 0.42 - 0.07 * np.exp(-((f / 0.13) ** 2))
    c = np.array([240, 222, 220], np.float32) * (0.92 + 0.1 * np.cos(f * 3))[..., None]
    c += (np.array([214, 142, 152], np.float32) - c) * (np.clip(1 - r / 0.62, 0, 1) ** 1.2 * 0.8 + 0.22 * np.exp(-((f / 0.05) ** 2)) + 0.25 * np.clip((r / np.maximum(edge, 0.05) - 0.8) / 0.2, 0, 1)).clip(0, 1)[..., None]
    c *= (1 - 0.25 * np.exp(-(((f - 0.97) / 0.06) ** 2)) * (r < 0.6))[..., None]
    for i in range(16):
        g, l = i * 2.4, 0.2 + 0.1 * np.sin(i * 5.1)
        d = np.hypot(p / (N / 2) - np.cos(g) * l, q / (N / 2) - np.sin(g) * l)
        c += (np.array([214, 160, 84], np.float32) - c) * np.clip(1 - (d - 0.03) / 0.012, 0, 1)[..., None]
    c += (np.array([168, 150, 84], np.float32) - c) * np.clip(1 - (r - 0.07) / 0.03, 0, 1)[..., None]
    small = lambda e: np.asarray(Image.fromarray(np.clip(e, 0, 255).astype(np.uint8)).resize((N, N), Image.LANCZOS))
    S.tile('flower', small(c).astype(np.float32), (X + 190 + 124, 372), (64, 64))
    S.alpha[372 : 372 + N, X + 314 : X + 314 + N] = small(np.clip((edge - r) * 30, 0, 1) * 255)
    leafy(S, (X, 396), colour=(124, 134, 72))
    # his coat with nothing on it
    v, u = np.mgrid[0:150, 0:200].astype(np.float32)
    S.tile('fur', picked(raw, 395 + fold(u * 0.8, 0, 110), 760 + fold(v * 0.8, 0, 60)), (1640, 505), (100, 75))
    # locks of it: roots at the top, and each comes to a point of its own
    n = (110, 420)
    q, p = np.mgrid[0 : n[0], 0 : n[1]].astype(np.float32)
    rng, down = np.random.default_rng(77), np.zeros(n, np.float32)
    for i in range(110):
        x, w, l, bend = rng.uniform(-6, n[1] + 6), rng.uniform(5, 13), rng.uniform(0.4, 1.0) * 108, rng.uniform(-26, 26)
        t = np.clip(q / l, 0, 1)
        down = np.maximum(down, np.clip((w * (1 - t**1.7) - np.abs(p - x - bend * t * t)) * 1.5, 0, 1) * (q < l))
    down[:20] = np.maximum(down[:20], np.linspace(3, 0, 20)[:, None].clip(0, 1))
    f = streaks((n[1], n[0]), 71, 1.5, 40, 3).T
    lock = np.array([186, 179, 168], np.float32) * (np.interp(q / n[0], [0, 0.4, 1], [0.84, 0.98, 1.08]) * (1 + 0.13 * np.clip(f, -2.4, 1.6)))[..., None]
    S.tile('lock', np.clip(lock, 0, 255), (760, 750), (0, 0))
    S.alpha[750 : 750 + n[0], 760 : 760 + n[1]] = down * 255
    S.save()


if __name__ == '__main__':
    graft()
