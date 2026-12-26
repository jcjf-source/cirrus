"""Ignace's skin: both of his paintings, concept-art/bosses/ignace_option_a_tending.jpg and ignace_option_b_open.jpg, side by side
on one sheet, and under them what the painter could not show: the backs of things, and lantern glass from close up.
tools/boss_lamp.mjs lays it over him. Writes art/boss/ignace.webp and tools/ignace.rgb (the same again, for boss_lamp.mjs to
read; not kept). Run it before boss_lamp.mjs: python tools/ignace.py (Pillow, numpy)."""
import os
import numpy as np
from PIL import Image, ImageFilter
from painted import evened, noise, smooth

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W = H = 2048
sheet = Image.new('RGB', (W, H), (40, 32, 24))

# left, top, right, bottom in the painting; x, y, w, h on the sheet. The same boxes stand in boss_lamp.mjs
BOXES = {
    'ignace_option_a_tending': ((265, 20, 765, 830), (0, 0, 900, 1458)),
    'ignace_option_b_open': ((260, 30, 880, 770), (904, 0, 1116, 1332)),
}


def snuffed(im, box, deep):
    """Takes the candlelight back out of the wax there, and some of the dark: the game has candles and shadows of its own."""
    a = np.asarray(im.crop(box)).astype(np.float32)
    l = (a @ np.array([0.3, 0.59, 0.11]))[..., None] / 255
    l = (l / (1 + 0.55 * l) * 1.3) ** deep
    c = np.array([44, 32, 22]) * (1 - l) + np.array([226, 208, 172]) * l
    im.paste(Image.fromarray(np.clip(a * 0.12 + c * 0.88, 0, 255).astype(np.uint8)), box)
    return im


for name, ((l, t, r, b), (x, y, w, h)) in BOXES.items():
    src = evened(Image.open(f'{ROOT}/concept-art/bosses/{name}.jpg').convert('RGB'), 60, 0.3)
    src = snuffed(src, (618, 236, 745, 412), 0.85) if 'open' in name else snuffed(src, (612, 292, 726, 410), 0.62)
    sheet.paste(src.resize((w, h), Image.LANCZOS, (l, t, r, b)).filter(ImageFilter.UnsharpMask(3, 80, 2)), (x, y))

A = lambda *c: np.array(c, float)
grid = lambda w, h: (np.linspace(0, 1, h)[:, None], np.linspace(0, 1, w)[None, :])


def put(c, x, y):
    sheet.paste(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)), (x, y))


def mix(a, b, k):
    k = np.asarray(k)[..., None]
    return a * (1 - k) + b * k


def verdigris(w, h):
    """Copper gone green: brushed along its length, worn back to brown and gold."""
    hair = noise(h, w, (5, 60), 1) * 0.55 + noise(h, w, (14, 130), 2) * 0.45
    cloud = noise(h, w, (5, 4), 3) * 0.6 + noise(h, w, (13, 11), 4) * 0.4
    c = mix(A(24, 44, 42), A(76, 116, 106), smooth(0.25, 0.8, hair * 0.6 + cloud * 0.45))
    c = mix(c, A(46, 36, 24), smooth(0.5, 0.72, noise(h, w, (7, 6), 5) * 0.4 + noise(h, w, (31, 47), 7) * 0.3 + hair * 0.3) * 0.8)
    return mix(c, A(140, 100, 46), smooth(0.6, 0.74, noise(h, w, (6, 9), 6) * 0.35 + noise(h, w, (60, 74), 8) * 0.4 + hair * 0.25) * 0.75)


def leather(w, h):
    hair = noise(h, w, (8, 70), 11) * 0.5 + noise(h, w, (26, 120), 12) * 0.5
    fold = noise(h, w, (16, 5), 13)
    return mix(A(20, 23, 24), A(84, 84, 80), smooth(0.35, 0.95, hair * 0.55 + fold * 0.5))


def rag(w, h, top, low, seed):
    """Cloth that hangs: long folds, green at the top and burnt towards the hem."""
    v, _ = grid(w, h)
    fold = noise(h, w, (2, 9), seed, True) * 0.6 + noise(h, w, (3, 24), seed + 1, True) * 0.4
    hair = noise(h, w, (7, 110), seed + 2, True) * 0.6 + noise(h, w, (18, 180), seed + 3, True) * 0.4
    c = mix(top, low, smooth(0.4, 0.85, v + 0.5 * (noise(h, w, (5, 8), seed + 4, True) - 0.5)))
    return c * ((0.3 + 1.05 * smooth(0.2, 0.85, fold)) * (0.7 + 0.6 * hair))[..., None]


def skin(w, h):
    vein = noise(h, w, (6, 26), 31) * 0.6 + noise(h, w, (14, 60), 32) * 0.4
    c = mix(A(116, 94, 92), A(206, 190, 176), smooth(0.25, 0.75, vein))
    return mix(c, A(140, 112, 122), 0.5 * smooth(0.5, 0.75, noise(h, w, (7, 6), 33)))


def gold(w, h):
    """A cast band: knots between two beaded edges, dark in the hollows."""
    v, u = grid(w, h)
    x, y = u * 6 % 1 - 0.5, v * 2 % 1 - 0.5
    r = np.hypot(x, y)
    knot = np.maximum(smooth(0.09, 0.03, abs(r - 0.3)), smooth(0.12, 0.05, abs(abs(x) - abs(y))) * (r < 0.42))
    l = 0.35 + 0.75 * knot + 0.25 * noise(h, w, (30, 60), 41)
    return A(158, 112, 52) * l[..., None]


def brass(w, h):
    """Plain worn gold, for wire and rims."""
    l = 0.5 + 0.75 * noise(h, w, (6, 12), 45) * noise(h, w, (3, 5), 46) + 0.35 * noise(h, w, (24, 60), 47)
    return mix(A(48, 32, 15), A(176, 126, 60), smooth(0.45, 1.15, l))


def wax(w, h):
    """Tallow that ran and set, in ropes with shadow between them."""
    v, u = grid(w, h)
    wob = u + 0.05 * (noise(h, w, (6, 3), 51) - 0.5)
    rope = np.zeros((h, w))
    r = np.random.default_rng(5)
    for i in range(26):
        x0, a, wide, end = r.random(), r.random() * 6, 0.014 + 0.022 * r.random(), 0.35 + 0.75 * r.random()
        d = abs(wob - x0 - 0.02 * np.sin(v * 9 + a)) / (wide * (0.7 + 0.5 * smooth(end - 0.25, end, v)))
        rope = np.maximum(rope, np.sqrt(np.clip(1 - d * d, 0, 1)) * (v < end + 0.02 * np.sqrt(np.clip(1 - d * d, 0, 1))))
    l = 0.42 + 0.5 * rope + 0.3 * (noise(h, w, (30, 40), 52) - 0.5) + 0.35 * (noise(h, w, (8, 7), 53) - 0.5)
    c = mix(A(92, 66, 38), A(238, 208, 156), np.clip(l, 0, 1))
    return mix(c, A(110, 70, 34), 0.55 * smooth(0.5, 0.8, noise(h, w, (7, 6), 54) * 0.6 + noise(h, w, (34, 50), 55) * 0.4))


def pane(w, h, eye):
    """One side of a lantern. eye: what looks out of it once he stops pretending"""
    v, u = grid(w, h)
    x, y = (u - 0.5) * 2, (v - 0.5) * 2
    stain = noise(h, w, (9, 6), 61 + eye) * 0.55 + noise(h, w, (26, 16), 62 + eye) * 0.3 + noise(h, w, (90, 44), 63) * 0.15
    deep, amber, hot, white = A(112, 40, 10), A(204, 104, 32), A(248, 176, 72), A(255, 234, 168)
    if eye:
        a = np.arctan2(y * 0.9, x * 1.25)
        r = np.hypot(x * 1.25, y * 0.9)
        ray = noise(h, w, (3, 3), 64) * 0.3 + 0.7 * (0.5 + 0.5 * np.sin(a * 46 + 5 * np.sin(a * 7) + r * 5))
        c = mix(hot, deep, smooth(0.42, 1.05, r + 0.35 * (stain - 0.5)))
        c = mix(c, white, 0.8 * smooth(0.62, 0.12, r + 0.22 * ray))
        c = mix(c, A(226, 104, 20), 0.6 * smooth(0.45, 0.8, ray) * smooth(0.9, 0.35, r))
        slit = abs(x) - 0.2 * np.clip(1 - (abs(y) / 0.66) ** 1.7, 0, 1)
        c = mix(c, A(160, 44, 6), smooth(0.13, 0.02, slit) * smooth(0.78, 0.6, abs(y)))
        c = mix(c, A(8, 3, 2), smooth(0.02, -0.02, slit) * (abs(y) < 0.66))
    else:
        c = mix(deep, amber, smooth(0.2, 0.62, stain + 0.2 * v))
        f = np.hypot(x / (0.55 + 0.1 * np.sin(v * 9)), (y - 0.3) / 0.85)
        c = mix(c, hot, smooth(1.15, 0.35, f + 0.5 * (stain - 0.5)))
        tongue = abs(x + 0.05 * np.sin(v * 11)) - 0.34 * np.clip(1 - ((v - 0.68) / np.where(v < 0.68, 0.46, 0.24)) ** 2, 0, 1) ** 0.8
        c = mix(c, white, smooth(0.16, -0.12, tongue) * smooth(0.2, 0.34, v) * smooth(0.95, 0.86, v))
    # tracery: a pointed arch at the top, a small one below, and the lead round it
    arch = np.hypot(np.where(x > 0, x + 0.55, x - 0.55), np.clip(-(y + 0.42), 0, None) * 0.95) - 1.43
    foot = np.hypot(x * 0.8, np.clip(y - 0.62, 0, None) * 1.6) - 0.68
    lead = np.maximum(np.maximum(arch, foot), abs(x) - 0.88)
    c = mix(c, A(120, 50, 12), 0.7 * smooth(-0.13, -0.02, lead))
    c = mix(c, A(52, 34, 16) * (0.7 + 0.8 * stain[..., None]), smooth(-0.02, 0.01, lead))
    return mix(c, A(176, 116, 44), 0.75 * smooth(0.025, 0.0, abs(lead - 0.02)))


put(verdigris(290, 280), 0, 1468)
put(leather(290, 290), 0, 1754)
put(rag(290, 280, A(42, 84, 78), A(78, 56, 38), 21), 296, 1468)
put(rag(290, 290, A(62, 48, 38), A(66, 36, 26), 26), 296, 1754)
put(skin(200, 280), 592, 1468)
put(gold(200, 290), 592, 1754)
put(wax(370, 576), 798, 1468)
put(brass(266, 118), 904, 1340)
put(pane(400, 700, 0), 1180, 1340)
put(pane(420, 700, 1), 1590, 1340)
os.makedirs(ROOT + '/art/boss', exist_ok=True)
sheet.save(ROOT + '/art/boss/ignace.webp', quality=86, method=6)
open(ROOT + '/tools/ignace.rgb', 'wb').write(sheet.filter(ImageFilter.GaussianBlur(3)).tobytes())
