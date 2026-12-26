"""Florimond's skin: cuts the turnaround, concept-art/bosses/turnaround_florimond_bare_hands.png, into one sheet that tools/boss_stag.mjs
is sculpted to and js/boss_stag.js lays over him from the front, the side and the back, and beside it what he wears close up: hair of the
mane, moss, a lantern, a bell, and leaf for the antlers. The gold on
his forehead is from florimond_option_a_in_blossom.jpg. Writes art/boss/florimond.webp. The same boxes stand in tools/boss_stag.mjs.
python tools/florimond.py (Pillow, numpy)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from painted import evened, noise, smooth

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = Image.open(ROOT + '/concept-art/bosses/turnaround_florimond_bare_hands.png').convert('RGB')
S = 1.36  # places in the painting are written as if it were 2000 pixels wide
W = H = 2048
sheet = Image.new('RGB', (W, H), (120, 112, 100))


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
    a = np.where(k > 0, a, 130)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def crop(im, l, t, r, b, w=None, h=None):
    w, h = w or round((r - l) * S), h or round((b - t) * S)
    return im.resize((w, h), Image.LANCZOS, (l * S, t * S, r * S, b * S))


# the night behind him: only what hangs together with the border, or shows between his legs
A = np.asarray(SRC).astype(int)
ground = np.median(A[20:60, 20:400].reshape(-1, 3), 0)
night = (np.abs(A - ground).max(2) < 13) | ((A.max(2) < 58) & (np.arange(A.shape[0])[:, None] > 1050 * S))
m = Image.fromarray((night * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).copy()
for x, y in ((4, 4), (300, 1000), (400, 900), (1000, 900), (1631, 900), (850, 900), (1200, 900), (1450, 700), (1850, 900), (150, 950), (1000, 1000)):
    p = (round(x * S), round(y * S))
    if m.getpixel(p) == 255:
        ImageDraw.floodfill(m, p, 128)
outside = np.asarray(m.filter(ImageFilter.MaxFilter(3))) == 128
outside = np.asarray(Image.fromarray((outside * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
src = spread(evened(SRC, 90, 0.3), outside, 90)

# left, top, right, bottom in the painting; x, y on the sheet
sheet.paste(crop(src, 50, 330, 735, 1075), (0, 0))
sheet.paste(crop(src, 885, 330, 1120, 1075), (936, 0))
sheet.paste(crop(src, 1505, 330, 1760, 1075), (1260, 0))

# the mane: long hair, in the colours it has on the back of his neck, where nothing hangs in front of it
def hair(w=400, h=560):
    q = np.asarray(crop(SRC, 1597, 366, 1666, 464)).reshape(-1, 3).astype(float)
    q = q[np.argsort(q @ np.array([0.3, 0.59, 0.11]))]
    ramp = np.array([q[int(len(q) * k):int(len(q) * k) + len(q) // 32].mean(0) for k in np.linspace(0, 0.96, 32)])
    lean = np.linspace(0, 1, h)[:, None] * 26  # the hairs drift a little sideways on their way down
    y, x = np.mgrid[0:h, 0:w]
    x = ((x + lean + 9 * np.sin(y / 90.0)) % w).astype(int)
    l = noise(h, w, (3, 16), 31, True) * 0.42 + noise(h, w, (4, 48), 32, True) * 0.33 + noise(h, w, (6, 130), 33, True) * 0.25
    l = l[y, x]
    l = np.clip((l - 0.24) / 0.5, 0, 0.999) * 31
    i = l.astype(int)
    f = (l - i)[..., None]
    return Image.fromarray(np.clip(ramp[i] * (1 - f) + ramp[np.minimum(i + 1, 31)] * f, 0, 255).astype(np.uint8))


sheet.paste(hair(), (1612, 0))


# moss: soft cushions with their own shadow between them, and strands lying every way over them. Repeats
def moss(n=512):
    lump = noise(n, n, (9, 9), 21, True) * 0.5 + noise(n, n, (22, 22), 22, True) * 0.5
    fuzz = noise(n, n, (150, 60), 23, True) * 0.35 + noise(n, n, (60, 150), 24, True) * 0.35 + noise(n, n, (200, 200), 25, True) * 0.3
    l = smooth(0.18, 0.86, lump * 0.6 + fuzz * 0.5)[..., None]
    c = np.array([26, 32, 10.0]) * (1 - l) + np.array([120, 132, 44.0]) * l
    sun = (smooth(0.55, 0.85, lump) * fuzz)[..., None]
    c = c * (1 - sun) + np.array([176, 180, 74.0]) * sun
    dry = (smooth(0.56, 0.75, noise(n, n, (5, 5), 26, True)) * 0.45)[..., None]
    return Image.fromarray(np.clip(c * (1 - dry) + c.mean(2, keepdims=True) * np.array([1.35, 1.05, 0.5]) * dry, 0, 255).astype(np.uint8))


sheet.paste(moss(), (0, 1024))


# leaf laid on wood: long grain, worn down to brown in the hollows. Runs from top to bottom, and repeats
def leaf(n=512):
    grain = noise(n, n, (4, 46), 1, True) * 0.5 + noise(n, n, (9, 110), 2, True) * 0.5
    worn = noise(n, n, (7, 9), 3, True) * 0.55 + noise(n, n, (30, 40), 4, True) * 0.45
    fleck = noise(n, n, (90, 150), 5, True)
    l = smooth(0.1, 0.8, grain * 0.5 + worn * 0.5)
    c = np.array([104, 68, 30.0]) * (1 - l[..., None]) + np.array([214, 160, 78.0]) * l[..., None]
    pale = smooth(0.62, 0.86, worn * 0.7 + fleck * 0.3 + grain * 0.12)[..., None]
    c = c * (1 - pale) + np.array([238, 200, 128.0]) * pale
    return Image.fromarray(np.clip(c * (0.86 + 0.28 * fleck[..., None]), 0, 255).astype(np.uint8))


sheet.paste(leaf(), (512, 1024))
sheet.paste(crop(SRC, 787, 352, 811, 454, 128, 544).filter(ImageFilter.UnsharpMask(3, 60, 2)), (1028, 1024))  # one side of a lantern
sheet.paste(crop(evened(SRC, 40, 0.3), 980, 637, 1021, 697, 256, 376).filter(ImageFilter.UnsharpMask(3, 60, 2)), (1160, 1024))  # the great bell


# the gold on his forehead while he is in blossom, from his other painting, pulled straight
def blaze(w=160, h=500):
    a = np.asarray(Image.open(ROOT + '/concept-art/bosses/florimond_option_a_in_blossom.jpg').convert('RGB')).astype(float)
    y = 230 + np.linspace(88, 912, h) / 8
    mid = 370 + np.interp(y, 230 + np.array([88, 330, 520, 740, 912]) / 8, [482, 438, 412, 372, 346]) / 8
    x = mid[:, None] + np.linspace(-15, 15, w)[None]
    y = np.repeat(y[:, None], w, 1)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    f, k = (x - i)[..., None], (y - j)[..., None]
    c = (a[j, i] * (1 - f) + a[j, i + 1] * f) * (1 - k) + (a[j + 1, i] * (1 - f) + a[j + 1, i + 1] * f) * k
    # only the ornament: what lies outside its outline, the cracks that lead to it included, is left white
    v = np.linspace(0, 1, h)
    half = np.interp(v, [0, .02, .05, .13, .17, .26, .31, .36, .46, .52, .6, .7, .77, .83, .9, .96, .985, 1],
                     [0, .06, .24, .34, .48, .46, .33, .36, .24, .17, .13, .2, .4, .44, .34, .16, .05, 0])
    u = np.abs(np.linspace(-.5, .5, w))[None]
    inside = np.clip((half[:, None] - u) * 25 + .5, 0, 1)
    gold = np.clip(((c[..., 0] - c[..., 2]) / np.maximum(c[..., 0], 1) - .22) * 7, 0, 1)
    on = Image.fromarray((inside * gold * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    im = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(4, 60, 2))
    return Image.composite(im, Image.new('RGB', im.size, (255, 255, 255)), on)


sheet.paste(blaze(), (1424, 1024))
os.makedirs(ROOT + '/art/boss', exist_ok=True)
sheet.crop((0, 0, W, 1600)).save(ROOT + '/art/boss/florimond.webp', quality=90, method=6)
