"""Sorrel's skin: cuts the turnaround, concept-art/bosses/turnaround_sorrel_cracked_champion.png, into one sheet that tools/boss_duel.mjs is
sculpted to and js/boss_duel.js lays over him from the front, the side and the back: his armour, the plume, the greatsword, and the mantle
drawn out flat with its torn edge beside it. Writes art/boss/sorrel.webp and tools/sorrel.rgb (the same again, for boss_duel.mjs to read;
not kept). Run it before boss_duel.mjs: python tools/sorrel.py (Pillow, numpy)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from painted import evened, noise, smooth

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = Image.open(ROOT + '/concept-art/bosses/turnaround_sorrel_cracked_champion.png').convert('RGB')
S = 1.36  # places in the painting are written as if it were 2000 pixels wide
W = H = 2048
sheet = Image.new('RGB', (W, H), (90, 84, 76))
night = np.abs(np.asarray(SRC).astype(int) - np.array([24, 23, 29])).max(2) < 9


def spread(im, hole, n=60):
    """Lets the colours round a hole run into it."""
    a, k = np.asarray(im).astype(np.float32), (~hole).astype(np.float32)[..., None]
    a = a * k
    for _ in range(n):
        if k.min() > 0:
            break
        b, q = a.copy(), k.copy()
        for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
            b += np.roll(a, d, ax)
            q += np.roll(k, d, ax)
        new = (k == 0) & (q > 0)
        a = np.where(new, b / np.maximum(q, 1), a)
        k = np.where(new, 1, k)
    a = np.where(k > 0, a, 80)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


# the night behind him, but not the dark places on him: only what hangs together with the border
m = Image.fromarray((night * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).copy()
for x, y in ((4, 4), (400, 700), (1130, 600), (1100, 1350), (2100, 1300), (1800, 1300), (2440, 700)):
    if m.getpixel((x, y)) == 255:
        ImageDraw.floodfill(m, (x, y), 128)
outside = np.asarray(m.filter(ImageFilter.MaxFilter(3))) == 128
outside = np.asarray(Image.fromarray((outside * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
src = spread(evened(SRC, 90, 0.22), outside)


def crop(im, l, t, r, b, w=None, h=None):
    w, h = w or round((r - l) * S), h or round((b - t) * S)
    return im.resize((w, h), Image.LANCZOS, (l * S, t * S, r * S, b * S))


# left, top, right, bottom in the painting; x, y on the sheet. The same boxes stand in js/duelrig.js
front = crop(src, 60, 150, 525, 1050)
side = crop(src, 640, 150, 835, 1050)
sheet.paste(front, (0, 0))
sheet.paste(side, (640, 0))
sheet.paste(crop(src, 1355, 150, 1800, 1050), (912, 0))
sheet.paste(crop(src, 1772, 190, 1980, 1048), (1524, 0))

# his side without the arm that hangs in front of it. Below the belt every row runs on from one side of the hand to the other
a = np.asarray(crop(src, 640, 330, 835, 720)).astype(np.float32).copy()
for j in range(a.shape[0]):
    y = 330 + j / S
    # his flank, behind the arm: the part of it that shows, turned round
    if y < 536:
        c = int((760 - 640) * S) if y < 470 else int((768 - 640) * S)
        n = min(c, a.shape[1] - c)
        a[j, c - n:c] = a[j, c:c + n][::-1]
        a[j, :c - n] = a[j, c - n]
    if y < 576 or y > 684:
        continue
    l, r = int((722 - 640) * S), int((797 - 640) * S)
    t = np.linspace(0, 1, r - l)[:, None]
    A, B = a[j, l - 14:l].mean(0), a[j, r:r + 8].mean(0)
    a[j, l:r] = A * (1 - t) + B * t
hip = np.clip(a + (noise(*a.shape[:2], (30, 9), 5)[..., None] - 0.5) * 16, 0, 255).astype(np.uint8)
sheet.paste(Image.fromarray(hip), (1660, 1232))

# the plume, seen from the side
b = np.asarray(SRC).astype(np.float32)
b = (b[..., 0] - b[..., 2]) / np.maximum(b[..., 0], 1) < 0.5
sheet.paste(crop(spread(SRC, outside | b, 160), 575, 100, 735, 365), (1796, 260))

# the mantle, pulled straight between its two edges
CW, CH = 560, 812
Y0, Y1 = 313, 966
EDGE_Y = [311, 365, 390, 403, 463, 566, 688, 786, 884, 966]
EDGE_L = [1056, 1052, 1026, 1004, 995, 982, 955, 935, 919, 906]
EDGE_R = [1158, 1163, 1190, 1208, 1219, 1235, 1256, 1279, 1294, 1306]
full = np.asarray(SRC).astype(np.float32)
v = np.linspace(Y0, Y1, CH)
l, r = np.interp(v, EDGE_Y, EDGE_L), np.interp(v, EDGE_Y, EDGE_R)
px = (l[:, None] + (r - l)[:, None] * np.linspace(0, 1, CW)[None]) * S
py = np.repeat(v[:, None] * S, CW, 1)
i, j = np.floor(px).astype(int), np.floor(py).astype(int)
fx, fy = (px - i)[..., None], (py - j)[..., None]
cape = (full[j, i] * (1 - fx) + full[j, i + 1] * fx) * (1 - fy) + (full[j + 1, i] * (1 - fx) + full[j + 1, i + 1] * fx) * fy
X, Yy = px / S, py / S
sat = (cape[..., 0] - cape[..., 2]) / np.maximum(cape[..., 0], 1)
hair = (Yy < 380) & (X > 1060) & (X < 1130) & (sat > 0.42)
hair = np.asarray(Image.fromarray((hair * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
gone = (np.abs(cape - np.array([24, 23, 29])).max(2) < 16) | (cape.max(2) < 40)
boots = (Yy > 838) & (((X > 994) & (X < 1056)) | ((X > 1156) & (X < 1216))) & ((sat < 0.23) | (cape.max(2) < 62))
gone |= boots
mask = Image.fromarray(((~gone) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).copy()
ImageDraw.floodfill(mask, (CW // 2, CH // 2), 200)
mask = np.asarray(mask) == 200
colour = spread(Image.fromarray(cape.astype(np.uint8)), ~mask | hair, 200)
sheet.paste(evened(colour, 90, 0.25), (0, 1232))
sheet.paste(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).convert('RGB'), (568, 1232))


# the rock that was under the gilding, and the fire in its cracks: repeats
def rock(n=512, cells=5):
    R = np.random.default_rng(4)
    pts = R.random((cells, cells, 2))
    y, x = np.mgrid[0:n, 0:n] / n * cells
    wob = lambda s: (noise(n, n, (9, 9), s, True) - 0.5) * 0.5 + (noise(n, n, (31, 31), s + 1, True) - 0.5) * 0.16
    x, y = x + wob(1), y + wob(3)
    X, Y = np.floor(x).astype(int), np.floor(y).astype(int)
    ds = []
    for p in (-1, 0, 1):
        for q in (-1, 0, 1):
            cy, cx = (Y + p) % cells, (X + q) % cells
            ds.append(np.hypot(X + q + pts[cy, cx, 0] - x, Y + p + pts[cy, cx, 1] - y))
    ds = np.sort(np.array(ds), 0)
    e = ds[1] - ds[0]
    l = 0.55 + 0.5 * noise(n, n, (26, 26), 7) * noise(n, n, (7, 7), 8) + 0.35 * (noise(n, n, (80, 80), 9) - 0.5) + 0.25 * smooth(0.25, 0.04, e) - 0.5 * smooth(0.05, 0.0, e)
    c = np.array([74, 72, 76.0]) * l[..., None]
    # red: how light the rock is; green: how near a crack; blue: how much of it burns
    return Image.fromarray(np.clip(np.dstack([c[..., 0] * 1.9, 255 * np.exp(-((e / 0.05) ** 2)), 255 * noise(n, n, (4, 4), 11, True)]), 0, 255).astype(np.uint8))


sheet.paste(rock(), (1136, 1232))
os.makedirs(ROOT + '/art/boss', exist_ok=True)
sheet.save(ROOT + '/art/boss/sorrel.webp', quality=90, method=6)
open(ROOT + '/tools/sorrel.rgb', 'wb').write(sheet.filter(ImageFilter.GaussianBlur(4)).tobytes())
