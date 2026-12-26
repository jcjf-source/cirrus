"""Evensong's skin: cuts her out of concept-art/bosses/evensong_option_b_shattered_unison.jpg, onto one sheet that tools/boss_choir.mjs
lays over her. Writes art/boss/evensong.webp and tools/evensong.rgb (the same again, for boss_choir.mjs to read; not kept).
Run it before boss_choir.mjs: python tools/evensong.py (Pillow, numpy)."""
import os
import numpy as np
from PIL import Image, ImageFilter
from painted import evened, feather, noise, smooth

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = Image.open(ROOT + '/concept-art/bosses/evensong_option_b_shattered_unison.jpg').convert('RGB')
W, H = 1536, 2048

sheet = Image.new('RGB', (W, H), (30, 26, 24))
src = evened(SRC, 60, 0.3)

# left, top, right, bottom in the painting; x, y, w, h on the sheet. The same boxes stand in boss_choir.mjs
BOXES = {
    'calm': ((485, 70, 669, 302), (0, 0, 552, 696)),
    'laugh': ((283, 150, 470, 362), (556, 0, 561, 636)),
    'weep': ((585, 155, 860, 485), (0, 700, 688, 825)),
    'arm': ((205, 370, 447, 590), (692, 700, 474, 431)),
    'leg': ((605, 735, 715, 864), (692, 1135, 286, 335)),
}
for (l, t, r, b), (x, y, w, h) in BOXES.values():
    im = src.resize((w, h), Image.LANCZOS, (l, t, r, b)).filter(ImageFilter.UnsharpMask(3, 70, 2))
    sheet.paste(im, (x, y))


def rags(w, h):
    """The gown: long strokes of near-black, slate and rust with crumbs of gold leaf, brushed from the top down."""
    v = np.linspace(0, 1, h)[:, None]
    fold = noise(h, w, (2, 14), 1, True) * 0.6 + noise(h, w, (3, 34), 2, True) * 0.4
    hair = noise(h, w, (9, 150), 3, True) * 0.6 + noise(h, w, (22, 300), 4, True) * 0.4
    l = (0.25 + 1.15 * smooth(0.25, 0.85, fold)) * (0.62 + 0.76 * hair)
    slate, rust, ink = np.array([56, 55, 52.0]), np.array([68, 50, 34.0]), np.array([28, 25, 22.0])
    k = smooth(0.42, 0.75, noise(h, w, (4, 11), 5, True) * 0.75 + 0.35 * v)[..., None]
    c = ink * 0.5 + (slate * (1 - k) + rust * k) * l[..., None] * 0.62
    leaf = smooth(0.7, 0.8, noise(h, w, (26, 60), 6, True)) * smooth(0.6, 0.8, noise(h, w, (5, 9), 7, True)) * smooth(0.3, 0.6, hair)
    c = c * (1 - leaf[..., None]) + np.array([150, 104, 44.0]) * (0.5 + 0.8 * hair)[..., None] * leaf[..., None]
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))


def wax(w, h):
    """The hood of the one who weeps, wherever the painter could not see it: the same strokes in gold."""
    fold = noise(h, w, (2, 7), 11, True) * 0.65 + noise(h, w, (4, 17), 12, True) * 0.35
    hair = noise(h, w, (6, 70), 13, True) * 0.6 + noise(h, w, (16, 150), 14, True) * 0.4
    l = (0.3 + 0.9 * smooth(0.2, 0.85, fold)) * (0.8 + 0.4 * hair)
    return Image.fromarray(np.clip(np.array([172, 128, 66.0]) * l[..., None] + np.array([6, 0, -8.0]), 0, 255).astype(np.uint8))


def lace(w, h):
    """What shows above her knee: black lace with a little gold in the knots, rows of rosettes."""
    y, x = np.mgrid[0:h, 0:w] / (w / 9)
    x = x + 0.5 * (np.floor(y / 0.866) % 2)
    a, b = x % 1 - 0.5, (y / 0.866) % 1 - 0.5
    r, t = np.hypot(a, b), np.arctan2(b, a)
    net = np.maximum.reduce([smooth(0.07, 0.03, abs(r - 0.4)), smooth(0.06, 0.02, abs(r - 0.13)), smooth(0.35, 0.8, abs(np.sin(t * 4))) * (r > 0.13) * (r < 0.4) * 0.75])
    knot = smooth(0.1, 0.05, r)
    l = 0.7 + 0.6 * noise(h, w, (20, 20), 21, True)
    c = np.array([16, 13, 11.0]) + (np.array([92, 84, 70.0]) * net[..., None] * (1 - knot[..., None]) + np.array([170, 122, 56.0]) * knot[..., None]) * l[..., None]
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))


sheet.paste(lace(360, 360), (1171, 1470))
sheet.paste(rags(688, 515), (0, 1530))
sheet.paste(wax(474, 570), (692, 1474))

GILT = [0.55, 0.15, 0.45, 0.0, 0.7, 0.0, 0.3, 0.55, 0.05, 0.4]
for i in range(10):
    plume = np.asarray(feather(74, 724, 140 + i, i % 3 != 1, GILT[i])) * [0.72, 0.7, 0.58]  # blacker than Aurelienne's
    sheet.paste(Image.fromarray(plume.astype(np.uint8)), (1166 + (i % 5) * 74, (i // 5) * 730))
os.makedirs(ROOT + '/art/boss', exist_ok=True)
sheet.save(ROOT + '/art/boss/evensong.webp', quality=88, method=6)
open(ROOT + '/tools/evensong.rgb', 'wb').write(sheet.filter(ImageFilter.GaussianBlur(3)).tobytes())
