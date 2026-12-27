#!/usr/bin/env python3
"""The Unlit's paint and carving, cut from concept-art/props/turnaround_the_unlit_airship.jpg (2720x1530).
  python3 tools/skin_unlit.py            writes art/prop/unlit.webp, art/prop/unlit_n.webp, js/mesh/unlit.js
  python3 tools/skin_unlit.py look DIR   the same, and lays the sheet and the cutting masks in DIR as pictures
The sheet holds the side of the hull with everything that hangs in front of it painted out, the stern, the figurehead from the side and from
the front, the sails laid flat, clean deck planks and swatches of spar, gold, iron and rope. Its alpha: 0 a hole, half plain, full metal.
The second sheet holds slopes read off the painted light. The mesh file holds AT, where each cutting lies on the sheet and what part of the
page it was, and the carvings: outlines cut from the page and swelled by how far each point is from its edge. js/galleon.js builds the rest."""
import base64, json, os, sys
import cv2
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import Delaunay

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PAGE = cv2.imread(os.path.join(ROOT, 'concept-art/props/turnaround_the_unlit_airship.jpg'))[:, :, ::-1].astype(np.float32)
W, H = 2048, 1088
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)
up = lambda a, k: cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def poly(shape, pts, off=(0, 0)):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round((np.array(pts, float) - off) * 8).astype(np.int32)], 1, shift=3)
    return m > 0


def clone(im, box, dx, dy=0, m=None):
    """paint a box of the picture over with what lies dx, dy away, melted in at the rim"""
    x0, y0, x1, y1 = box
    m = np.full((y1 - y0, x1 - x0), 255, np.uint8) if m is None else m[y0:y1, x0:x1].astype(np.uint8) * 255
    src = im[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
    big = np.clip(im, 0, 255).astype(np.uint8)
    pad = 12
    big = cv2.copyMakeBorder(big, pad, pad, pad, pad, cv2.BORDER_REPLICATE)
    b = cv2.boundingRect(m)
    c = (x0 + b[0] + b[2] // 2 + pad, y0 + b[1] + b[3] // 2 + pad)
    src = cv2.copyMakeBorder(np.clip(src, 0, 255).astype(np.uint8), 2, 2, 2, 2, cv2.BORDER_REPLICATE)
    m = cv2.copyMakeBorder(m, 2, 2, 2, 2, cv2.BORDER_CONSTANT, value=0)
    out = cv2.seamlessClone(src, big, m, c, cv2.NORMAL_CLONE)
    return out[pad:-pad, pad:-pad].astype(np.float32)


# ---------- the side of the hull ----------
WALE = np.array([(205, 628), (312, 633), (431, 648), (585, 661), (673, 663), (818, 659), (934, 653), (1011, 644), (1099, 634), (1125, 630)], float)


def side():
    x0, y0, x1, y1 = 205, 440, 1125, 770
    im = PAGE.copy()
    # straighten the wales, so that planks can be carried along them
    xs = np.arange(im.shape[1], dtype=np.float32)
    d = (np.interp(xs, WALE[:, 0], WALE[:, 1]) - 663).astype(np.float32)
    gx, gy = np.meshgrid(xs, np.arange(900, dtype=np.float32))
    a = cv2.remap(im, gx, gy + d, cv2.INTER_CUBIC)
    # what lies outside the hull takes the colour of its nearest plank
    for box, dx in [
        ((425, 585, 480, 700), 60), ((300, 690, 470, 767), 190), ((268, 640, 340, 716), 90),  # stern anchor and its chain
        ((668, 575, 760, 692), -92), ((674, 604, 750, 692), -203),  # the steps
        ((985, 632, 1062, 762), -95), ((1040, 632, 1088, 762), -145), ((1080, 632, 1118, 762), -185),  # bow anchor, and the hull before it
        ((320, 640, 452, 702), 130),
        ((1000, 598, 1048, 662), -105), ((1044, 598, 1090, 662), -150), ((1084, 598, 1125, 662), -190),  # the gold scrolls
        ((1000, 556, 1044, 604), -50), ((1040, 556, 1084, 604), -90), ((1080, 556, 1125, 604), -130),
    ]:
        a = clone(a, box, dx)
    b = cv2.remap(a, gx, gy - d, cv2.INTER_CUBIC)[y0:y1, x0:x1]
    return b


# ---------- cuttings ----------
def cut(x0, y0, x1, y1):
    return PAGE[y0:y1, x0:x1].copy()


def square(pt, pb, half_t, half_b, cx, corner, arc, w, h):
    """a square sail laid flat: pt, pb the page rows of its head and its foot corners, half widths, how far the foot is hollowed"""
    u, v = np.meshgrid(np.linspace(-1, 1, w), np.linspace(0, 1, h))
    foot = pb - arc * (1 - u ** 2)
    y = pt + (foot - pt) * v
    k = np.clip((y - pt) / (pb - pt), 0, 1)
    x = cx + u * (half_t + (half_b - half_t) * k ** corner) * .985
    return cv2.remap(PAGE, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC)


def rags(h, w, seed, foot=10, sides=5):
    """holes along the edges of a sail"""
    R = np.random.default_rng(seed)
    n = lambda s, k: np.interp(np.arange(s), np.linspace(0, s, k), R.random(k))
    a = np.full((h, w), 128.)
    yy, xx = np.mgrid[:h, :w]
    bite = lambda s: 1 + 2 * n(s, s // 9) + 9 * np.maximum(0, n(s, s // 14) - .78) / .22 + 26 * np.maximum(0, n(s, s // 22) - .9) / .1
    a[yy > h - bite(w)[None] * foot / 10] = 0
    a[xx < bite(h)[:, None] * sides / 10] = 0
    a[xx > w - 1 - bite(h)[:, None] * sides / 10] = 0
    return a


def sails():
    out = {}
    # course: the jib hides a strip left of the middle, which is taken from the other side
    m = square(287, 447, 167, 156, 2016.5, 1.6, 24, 520, 264)
    k = (smooth(186, 206, np.arange(520)) * (np.arange(520) < 260))[:, None]
    half = cv2.resize(m[:, 268:], (260, 264), interpolation=cv2.INTER_CUBIC)
    m[:, 260:] = half
    m = m * (1 - k) + m[:, ::-1] * k
    out['course'] = (m, rags(264, 520, 3))
    t = square(157, 253, 100, 131, 2016.5, 1, 17, 440, 170)
    t = cv2.inpaint(np.clip(t, 0, 255).astype(np.uint8), (np.tile(np.abs(np.arange(440) - 219) < 6, (170, 1)) * 255).astype(np.uint8), 7, cv2.INPAINT_TELEA).astype(np.float32)
    out['top'] = (t, rags(170, 440, 5))
    return out


# ---------- carvings ----------
def swell(name, mask, off, spacing, thick, relief=0., at=None, front=None, flat=False):
    """a cut outline, corners along its edge and inside it, and how far each stands out (pixels). Both faces for a thing seen all round"""
    k = 4
    big = cv2.resize(mask.astype(np.float32), None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    big = cv2.GaussianBlur(big, (0, 0), 2.2) > .5
    lab, n = nd.label(big)
    if n > 1:
        s = nd.sum(big, lab, range(1, n + 1))
        big = np.isin(lab, [i + 1 for i, q in enumerate(s) if q > 24 * k * k])
    cs, _ = cv2.findContours(big.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    P = []
    for c in cs:
        c = c[:, 0].astype(float)
        if len(c) < spacing * k * 2.2:
            continue
        c = np.stack([nd.gaussian_filter1d(c[:, i], 2.5, mode='wrap') for i in (0, 1)], 1)
        n = max(4, int(len(c) / (spacing * k * .8)))
        P.append(c[(np.arange(n) * len(c) / n).astype(int)])
    rim = sum(map(len, P))
    D = nd.distance_transform_edt(big)
    ys, xs = np.mgrid[0:big.shape[0]:spacing * k, 0:big.shape[1]:spacing * k * .87]
    ys = ys + (np.arange(xs.shape[1]) % 2) * spacing * k / 2
    q = np.stack([xs.ravel(), ys.ravel()], 1)
    q = q[(q[:, 1] < big.shape[0] - 1)]
    q = q[D[q[:, 1].astype(int), q[:, 0].astype(int)] > spacing * k * .5]
    P = np.concatenate(P + [q])
    T = Delaunay(P).simplices
    c = P[T].mean(1).astype(int)
    T = T[big[np.clip(c[:, 1], 0, big.shape[0] - 1), np.clip(c[:, 0], 0, big.shape[1] - 1)]]
    e = P[T]
    area = (e[:, 1, 0] - e[:, 0, 0]) * (e[:, 2, 1] - e[:, 0, 1]) - (e[:, 1, 1] - e[:, 0, 1]) * (e[:, 2, 0] - e[:, 0, 0])
    T[area < 0] = T[area < 0][:, ::-1]
    r = D / k
    R = nd.maximum_filter(r, int(thick * k) | 1)  # how wide the limb is here
    R = np.minimum(cv2.GaussianBlur(R.astype(np.float32), (0, 0), 6), thick)
    h = np.sqrt(np.maximum(0, R ** 2 - np.maximum(0, R - r) ** 2))
    if relief:
        x0, y0 = off
        L = lum(PAGE[y0:y0 + mask.shape[0], x0:x0 + mask.shape[1]])
        L = cv2.resize(cv2.GaussianBlur(L, (0, 0), 1.1) - cv2.GaussianBlur(L, (0, 0), 9), (big.shape[1], big.shape[0]))
        h = h + relief * np.clip(L / 40, -1, 1) * np.clip(r / 2.5, 0, 1)
    ix = np.clip(P.astype(int), 0, [big.shape[1] - 1, big.shape[0] - 1])
    hh = h[ix[:, 1], ix[:, 0]]
    hh[:rim] = 0
    Q = np.concatenate([P / k + off, hh[:, None]], 1)
    b = base64.b64encode
    CARVE[name] = dict(n=len(Q), p=b(np.round(Q * 16).astype(np.int16).tobytes()).decode(), i=b(T.astype(np.uint16).tobytes()).decode())
    print(f'{name}: {len(Q)} corners, {len(T)} triangles a face')


CARVE = {}
MASKS = {}


def carve():
    x0, y0, x1, y1 = 1000, 500, 1262, 700
    a = cut(x0, y0, x1, y1)
    l = lum(a)
    gold = (a[..., 0] - a[..., 2] > 14) & (l > 38)
    off = (x0, y0)
    S = a.shape
    tidy = lambda m, o, c: (lambda q: nd.binary_opening(q, iterations=o) if o else q)(nd.binary_closing(m, iterations=c))
    fill = nd.binary_fill_holes
    # crop pixels of the study picture, 2.6 to the page
    q = lambda pts: [(780 + x / 2.6, 440 + y / 2.6) for x, y in pts]
    beast = poly(S, q([(1050, 245), (1105, 190), (1225, 250), (1225, 345), (1115, 330), (1112, 400), (1075, 470), (985, 480), (978, 535), (905, 545), (890, 475), (905, 440), (1010, 420), (1052, 360), (1030, 290)]), off)
    MASKS['dragon'] = m = fill(tidy(gold & beast, 1, 2))
    swell('dragon', m, off, 4.2, 14, 1.6)
    wing = poly(S, q([(862, 205), (1035, 240), (1062, 330), (1040, 365), (945, 352), (930, 322), (905, 315), (880, 270)]), off)
    MASKS['wing'] = m = fill(tidy(gold & wing, 1, 4))
    swell('wing', m, off, 6, 1.6, 1.8)
    scroll = poly(S, q([(595, 255), (720, 255), (800, 325), (940, 322), (1000, 350), (1035, 368), (1000, 400), (905, 455), (800, 480), (762, 515), (752, 480), (830, 440), (770, 410), (700, 395), (655, 345), (612, 325)]), off)
    MASKS['scroll'] = m = tidy(gold & scroll & (l > 46), 0, 1)
    swell('scroll', m, off, 5, 5, 1.6)
    beard = poly(S, q([(835, 510), (900, 505), (912, 560), (880, 610), (835, 640), (818, 625), (838, 560)]), off)
    MASKS['beard'] = m = tidy(gold & beard, 0, 1)
    swell('beard', m, off, 5, 4, 1)
    horn = poly(S, q([(820, 155), (922, 155), (922, 182), (880, 200), (862, 250), (905, 300), (900, 325), (850, 300), (835, 215)]), off)
    MASKS['horn'] = m = fill(tidy(gold & horn, 0, 2))
    swell('horn', m, off, 6, 6, .6)
    # the crest of the stern
    x0, y0, x1, y1 = 625, 1195, 770, 1255
    a = cut(x0, y0, x1, y1)
    l = lum(a)
    s = poly(a.shape, [(420 + x / 2.6, 1040 + y / 2.6) for x, y in [(545, 455), (650, 440), (720, 425), (790, 440), (895, 460), (895, 550), (545, 550)]], (x0, y0))
    g = np.maximum(l - cv2.GaussianBlur(l, (0, 0), 14), 0)
    MASKS['crest'] = m = tidy((a[..., 0] - a[..., 2] > 26) & (l > 62) & s, 0, 1)
    swell('crest', m, (x0, y0), 3.6, 4.5, 1.2)
    # one anchor, for all four
    x0, y0, x1, y1 = 970, 660, 1080, 822
    a = cut(x0, y0, x1, y1)
    sat = a.max(2) - a.min(2)
    s = poly(a.shape, q([(610, 585), (660, 585), (668, 640), (725, 660), (725, 700), (660, 705), (662, 860), (715, 880), (745, 800), (760, 880), (640, 985), (510, 880), (520, 815), (565, 870), (612, 880), (615, 705), (548, 700), (548, 660), (610, 640)]), (x0, y0))
    MASKS['anchor'] = m = tidy(s & (lum(a) > 34) & (a[..., 0] - a[..., 2] < 16), 1, 2)
    swell('anchor', m, (x0, y0), 5, 5.5, .8)


# ---------- the sheet ----------
SKY = np.array([26, 25, 31], np.float32)


def bleed(a, m, n=14):
    """colour carried past the edge of a cutting, so that nothing dark shows at its rim"""
    d, (iy, ix) = nd.distance_transform_edt(~m, return_indices=True)
    return a[iy, ix]


def even(a, s=26, k=.8):
    """take the painted light and shade out of a swatch"""
    l = cv2.GaussianBlur(lum(a), (0, 0), s, borderType=cv2.BORDER_REFLECT)
    return a * (l.mean() / np.maximum(l, 4))[..., None] ** k


def triangle(pts, box, seams, sure=9999):
    x0, y0, x1, y1 = box
    a = PAGE.copy()
    for s in seams:
        a = clone(a, *s)
    a = a[y0:y1, x0:x1]
    m = poly(a.shape, pts, (x0, y0))
    sail = nd.binary_closing(np.abs(cv2.GaussianBlur(a, (0, 0), .8) - SKY).max(2) > 9, iterations=5)
    sail = (sail | (np.arange(x0, x1) > sure)) & m
    lab, n = nd.label(sail)
    sail = lab == 1 + np.argmax(nd.sum(sail, lab, range(1, n + 1)))
    sail = nd.binary_fill_holes(sail)
    return bleed(a, nd.binary_erosion(sail, iterations=2)), np.where(sail, 128., 0.)


def build():
    carve()
    parts = {}  # name: colour, alpha or None, page box, enlargement
    parts['side'] = (side(), None, (205, 440, 1125, 770), 1.4)
    parts['stern'] = (cut(555, 1180, 838, 1502), None, (555, 1180, 838, 1502), 1.6)
    bow = (1000, 500, 1262, 700)
    a = cut(*bow)
    m = np.zeros(a.shape[:2], bool)
    for k in ('dragon', 'wing', 'scroll', 'beard', 'horn'):
        m |= MASKS[k]
    parts['bow'] = (bleed(a, m), np.where(nd.binary_dilation(m, iterations=6), 255., 255.), bow, 1.9)
    f = (1990, 505, 2044, 695)
    parts['face'] = (cut(*f), np.full((190, 54), 255.), f, 1.9)
    a = cut(970, 660, 1080, 822)
    parts['anchor'] = (bleed(a, nd.binary_erosion(MASKS['anchor'])), np.full(a.shape[:2], 255.), (970, 660, 1080, 822), 1.3)
    for k, (c, al) in sails().items():
        parts[k] = (c, al, (0, 0, 1, 1), 1)
    sp = [(306, 203), (510, 327), (493, 423), (430, 416), (365, 407), (295, 402), (243, 401), (260, 377), (279, 345), (288, 334), (289, 326), (297, 320), (299, 300), (302, 255)]
    parts['spanker'] = (*triangle(sp, (232, 195, 518, 434), [((378, 215, 436, 432), -72)], 330), (232, 195, 518, 434), 1.25)
    parts['jib0'] = (*triangle([(988, 299), (1199, 478), (1045, 474)], (984, 296, 1204, 480), []), (984, 296, 1204, 480), 1.25)
    parts['jib1'] = (*triangle([(1051, 271), (1290, 448), (1132, 434)], (1048, 268, 1294, 452), []), (1048, 268, 1294, 452), 1.25)
    P = lambda x, y, X, Y: cut(int(1380 + x / 1.55), int(860 + y / 1.55), int(1380 + X / 1.55), int(860 + Y / 1.55))
    d = even(even(P(708, 550, 1010, 640), 9, .95), 30, .9)
    parts['deck'] = (np.vstack([d, d[::-1, ::-1]]), None, (0, 0, 1, 1), 1.8)
    g = P(766, 384, 954, 546)
    g[46:56] = g[27:37]  # without the rope that lies over it
    parts['grate'] = (g, None, (0, 0, 1, 1), 1.8)
    n = P(521, 408, 617, 516)
    n[:, n.shape[1] // 2:] = n[:, :n.shape[1] - n.shape[1] // 2][:, ::-1]  # nor over the top
    parts['nest'] = (n, None, (0, 0, 1, 1), 1.8)
    parts['roof'] = (cut(1434, 1012, 1624, 1072), None, (1434, 1012, 1624, 1072), 1.8)
    # swatches: across the thing in x, along it in y
    sprit = PAGE[466:530, 1165:1330]
    M = cv2.getRotationMatrix2D((1262, 494), -16.3, 1)
    s = cv2.warpAffine(PAGE, M, (2720, 1530), flags=cv2.INTER_CUBIC)[490:499, 1235:1310]
    parts['spar'] = (np.rot90(s, 1).copy(), None, (0, 0, 1, 1), 3)
    g = even(np.rot90(cut(606, 571, 672, 578), 1), 30, .7)
    parts['gold'] = (g, np.full(g.shape[:2], 235.), (0, 0, 1, 1), 3)
    parts['iron'] = (even(cut(1023, 712, 1030, 764), 20, .7), np.full((52, 7), 255.), (0, 0, 1, 1), 3)
    # one twist of rope, drawn: at this size the painting has only its colour
    yy, xx = np.mgrid[:48, :24]
    parts['rope'] = (np.array([128, 108, 82.])[None, None] * (.85 + .2 * np.sin((yy + xx) * np.pi / 6))[..., None], None, (0, 0, 1, 1), 1)
    parts['hull'] = (cut(600, 675, 668, 735), None, (0, 0, 1, 1), 2)
    parts['wood'] = (cut(258, 690, 288, 734), None, (0, 0, 1, 1), 2)

    sheet = np.zeros((H, W, 3), np.float32)
    alpha = np.full((H, W), 128., np.float32)
    full = np.zeros((H // 8, W // 8), int)
    row = 0
    AT = {}
    pad = 5
    for name, (c, al, box, k) in sorted(parts.items(), key=lambda q: -q[1][0].shape[0] * q[1][3]):
        c = np.clip(up(np.ascontiguousarray(c, np.float32), k), 0, 255)
        h, w = c.shape[:2]
        if al is None:  # metal where it is gilt
            l = lum(c)
            s = (c[..., 0] - c[..., 2]) / np.maximum(c[..., 0], 1)
            gl = cv2.GaussianBlur((smooth(.4, .56, s) * smooth(48, 78, l)).astype(np.float32), (0, 0), 1.2)
            if name in ('deck', 'spar', 'wood', 'hull', 'rope'):
                gl = gl * 0
            al = 128 + 127 * gl
        else:
            al = up(np.ascontiguousarray(al, np.float32), k)
        # the first free place, looked for in steps of eight
        a, b = -(-(h + 2 * pad) // 8), -(-(w + 2 * pad) // 8)
        s = np.pad(full, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
        free = np.argwhere(s[a:, b:] - s[:-a, b:] - s[a:, :-b] + s[:-a, :-b] == 0)
        assert len(free), (name, 'does not fit')
        y, x = free[0]
        full[y:y + a, x:x + b] = 1
        row = max(row, (y + a) * 8)
        y, x = y * 8, x * 8
        put = lambda a: cv2.copyMakeBorder(a.astype(np.float32), pad, pad, pad, pad, cv2.BORDER_REPLICATE)
        sheet[y:y + h + 2 * pad, x:x + w + 2 * pad] = put(c)
        alpha[y:y + h + 2 * pad, x:x + w + 2 * pad] = put(al)
        AT[name] = [round((x + pad + .5) / W, 5), round((y + pad + .5) / H, 5), round((w - 1) / W, 5), round((h - 1) / H, 5), *box]
    print('used', row, 'of', H)
    # slopes from the light: fine ones and broad ones
    L = lum(sheet) / 255
    f = cv2.GaussianBlur(L, (0, 0), .9) - cv2.GaussianBlur(L, (0, 0), 14)
    f = np.tanh(f * 5) / 5
    gx = cv2.Sobel(f, cv2.CV_32F, 1, 0) * 4.2
    gy = cv2.Sobel(f, cv2.CV_32F, 0, 1) * 4.2
    n = np.stack([-gx, -gy, np.ones_like(gx)], 2)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    n = (n * .5 + .5) * 255
    from PIL import Image
    out = os.path.join(ROOT, 'art/prop/')
    Image.fromarray(np.dstack([sheet, np.clip(alpha, 0, 255)]).clip(0, 255).astype(np.uint8), 'RGBA').save(out + 'unlit.webp', quality=88, method=6, exact=True)
    Image.fromarray(n.clip(0, 255).astype(np.uint8)).resize((W // 2, H // 2), 3).save(out + 'unlit_n.webp', quality=86, method=6)
    with open(os.path.join(ROOT, 'js/mesh/unlit.js'), 'w') as fh:
        fh.write('// Written by tools/skin_unlit.py. AT: a cutting on the sheet [u, v, width, height], and the box of the page it came from.\n'
                 '// CARVE: corners as page x, page y and height, in sixteenths of a pixel; and the triangles of one face.\n')
        fh.write('export const AT = ' + json.dumps(AT) + ';\nexport const CARVE = ' + json.dumps(CARVE) + ';\n')
    if len(sys.argv) > 2 and sys.argv[1] == 'look':
        d = sys.argv[2]
        chk = np.where(alpha[..., None] < 60, np.array([200, 0, 200.]), sheet)
        Image.fromarray(chk.clip(0, 255).astype(np.uint8)).save(d + '/sheet.jpg')
        Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8)).save(d + '/alpha.jpg')
        ms = [np.kron(m.astype(np.uint8) * 255, np.ones((3, 3), np.uint8)) for m in MASKS.values()]
        hh = max(m.shape[0] for m in ms)
        rows = [np.hstack([np.pad(m, ((0, hh - m.shape[0]), (0, 9)), constant_values=90) for m in ms[i:i + 4]]) for i in (0, 4)]
        w = max(r.shape[1] for r in rows)
        Image.fromarray(np.vstack([np.pad(r, ((0, 0), (0, w - r.shape[1]))) for r in rows])).save(d + '/masks.jpg')


build()
