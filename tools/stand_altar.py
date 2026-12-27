"""The altar of the old dark, built by hand as exact masonry and metalwork, wearing pieces of its own paintings.
  python3 tools/stand_altar.py           writes js/mesh/stand_altar.js, art/prop/stand_altar.webp and stand_altar_n.webp
Shapes are measured on the turnaround (concept-art/props/turnaround_altar_old_dark.jpg: front view and top view); the same altar is painted twice
as large in concept_altar_old_dark.jpg, so most of the paint comes from there. Every piece is straightened into a rectangle of the sheet.
Metres, y up, z towards whoever looks. Whatever stands at one of the eight corners is laid out as (r, y, s): out from the middle, up, across."""
import json, os, subprocess, sys, tempfile

import cv2
import numpy as np
from PIL import Image
from scipy.interpolate import CubicSpline, PchipInterpolator

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
load = lambda f: np.asarray(Image.open(os.path.join(ROOT, 'concept-art/props', f)).convert('RGB')).astype(np.float32) / 255
TURN, SCENE = load('turnaround_altar_old_dark.jpg'), load('concept_altar_old_dark.jpg')
R = np.random.default_rng(7)
A = np.array
W, H = 1536, 1024
TAN = np.tan(np.pi / 8)
CORNERS = [np.pi / 8 + k * np.pi / 4 for k in range(8)]
STEPS = [(1.75, 0., .14), (1.585, .14, .28), (1.42, .28, .42)]  # how far out its riser is, from what height to what height
TOP, CAP = .42, .53  # the floor the disc lies on; the top of the corner piers


def gold_of(c, lo=.14, hi=.3):
    """how golden a colour is, 0..1"""
    m = c.max(-1)
    return np.clip(((c[..., 0] - c[..., 2]) / (m + .02) - .3) / .18, 0, 1) * np.clip((m - lo) / (hi - lo), 0, 1) * (c[..., 1] > c[..., 2] * 1.12)


# ---------- the sheet ----------
sheet, slope, metal = np.zeros((H, W, 3), np.float32) + .1, np.zeros((H, W, 3), np.float32) + [.5, 1, .5], np.zeros((H, W), np.float32)
BOX, PIECES = {}, {}


def put(key, img, ore=None, gain=1.):
    """ore: None finds the gold by its colour; a number says how much of a metal all of it is"""
    PIECES[key] = (img * gain * (1.2 if ore == 0 and key not in ('gem', 'cloth0', 'cloth1') else 1)).clip(0, 1), cv2.GaussianBlur(gold_of(img), (0, 0), .8) if ore is None else np.full(img.shape[:2], ore)


def settle():
    """the tallest first, on shelves right of the floor and then under it"""
    rooms = [[768, 0, 768, 1024, 768, 0], [0, 764, 762, 260, 0, 0]]  # x, y, width, height; where the next one goes; how tall this shelf is
    pad = lambda a: cv2.copyMakeBorder(a.astype(np.float32), 3, 3, 3, 3, cv2.BORDER_REPLICATE)
    for key, (img, ore) in sorted(PIECES.items(), key=lambda q: -q[1][0].shape[0]):
        h, w = img.shape[0] + 6, img.shape[1] + 6
        for q in rooms[::-1] if w > 500 else rooms:
            if q[4] + w > q[0] + q[2] and q[5]:
                if q[1] + q[5] + h > q[1] + q[3]:
                    continue
                q[1], q[3], q[4], q[5] = q[1] + q[5], q[3] - q[5], q[0], 0
            if h <= q[3] and q[4] + w <= q[0] + q[2]:
                break
        else:
            raise SystemExit('no room for ' + key)
        x, y = q[4], q[1]
        sheet[y:y + h, x:x + w], metal[y:y + h, x:x + w] = pad(img), pad(ore)
        BOX[key] = (x + 3, y + 3, w - 6, h - 6)
        q[4], q[5] = x + w, max(q[5], h)


def quad(src, q, w, h):
    """a four-cornered piece of a painting, from its top left clockwise, laid flat"""
    M = cv2.getPerspectiveTransform(A(q, np.float32), A([[0, 0], [w, 0], [w, h], [0, h]], np.float32))
    return cv2.warpPerspective(src, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).clip(0, 1)


def ribbon(src, rows, w, h):
    """a bent strip laid flat: rows are pairs of places, one each side of it. Returns it and where each row came to lie, 0..1"""
    rows = A(rows, float)
    mid = rows.mean(1)
    at = np.r_[0, np.cumsum(np.hypot(*np.diff(mid, axis=0).T))]
    at /= at[-1]
    v, u = (np.arange(w) + .5) / w, (np.arange(h) + .5) / h
    side = [np.stack([np.interp(v, at, rows[:, k, j]) for j in (0, 1)], 1) for k in (0, 1)]
    m = side[0][None] * (1 - u[:, None, None]) + side[1][None] * u[:, None, None]
    m = m.astype(np.float32)
    return cv2.remap(src, m[..., 0], m[..., 1], cv2.INTER_CUBIC).clip(0, 1), at


front = lambda x, y: (20 + np.asarray(x) * .34, 470 + np.asarray(y) * .34)  # the front view was measured three times its size, less a fiftieth
above = lambda x, y: (1360 + np.asarray(x) / 3, 460 + np.asarray(y) / 3)
F4 = lambda x0, y0, x1, y1: [front(x0, y0), front(x1, y0), front(x1, y1), front(x0, y1)]


def spin(v, a):
    c, s = np.cos(a), np.sin(a)
    return A([v[0] * c - v[1] * s, v[0] * s + v[1] * c])


# ---------- the floor and its golden disc ----------
def floor(n=760, half=1.43):
    """What the ribs, cloths and crystal hide of the floor in the top view is taken from its other seven sides; the gold is drawn anew."""
    big = cv2.resize(TURN[460:1090, 1360:2010], None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC).clip(0, 1)
    h, w = big.shape[:2]
    cx, cy, k = 980., 930., 489 / 1.05
    Y, X = np.mgrid[:h, :w].astype(np.float32)
    r, a = np.hypot(X - cx, Y - cy), np.arctan2(Y - cy, X - cx)
    hid = r < 262
    near = lambda at: np.abs((a - at + np.pi) % (2 * np.pi) - np.pi)
    for t in CORNERS:
        d = near(t)
        side = r * np.sin(np.minimum(d, 1.5))
        hid |= (d < 1) & ((r > 290) & (side < 66) | (r > 520) & (side < 118))
    for t in np.pi / 4 + np.arange(4) * np.pi / 2:
        d = near(t)
        hid |= (d < 1) & (r > 455) & (r * np.sin(np.minimum(d, 1.5)) < 142)
    hid |= (r > 640) | (r < 5)
    g = gold_of(big, .2, .4)
    lines = cv2.dilate((g > .25).astype(np.uint8), np.ones((9, 9)))
    lines[hid] = 0
    bare = cv2.inpaint((big * 255).astype(np.uint8), lines, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255
    ok = (~hid).astype(np.float32)
    ok = np.minimum(ok, cv2.GaussianBlur(cv2.erode(ok, np.ones((25, 25))), (0, 0), 6))
    # the shade that lay on it is taken off
    low = lambda q, s: cv2.GaussianBlur(q * ok[..., None], (0, 0), s) / (cv2.GaussianBlur(ok, (0, 0), s)[..., None] + 1e-3)
    mean = (bare * ok[..., None]).sum((0, 1)) / ok.sum()
    bare = bare * (mean / (low(bare, 45) + .02)) ** .75

    S = 2  # drawn twice as large and then made smaller
    q = (np.arange(n * S) + .5) / (n * S) * 2 - 1
    PX, PY = np.meshgrid(q * half * k, q * half * k)
    PX, PY = PX.astype(np.float32), PY.astype(np.float32)
    PR, PA = np.hypot(PX, PY), np.arctan2(PY, PX)
    out, left = np.zeros((n * S, n * S, 3), np.float32), np.ones((n * S, n * S), np.float32)
    turns = [(j * 45, 9e9) for j in (0, 2, 4, 6, 1, 3, 5, 7)] + [(j * 45 + e, 505) for e in (14, -14, 21, -21, 28) for j in (6, 2, 0, 4)]
    for deg, far in turns:
        x, y = spin((PX, PY), np.deg2rad(deg))
        m = ((x + cx).astype(np.float32), (y + cy).astype(np.float32))
        o = cv2.remap(ok, *m, cv2.INTER_LINEAR) * np.clip((far - PR) / 14, 0, 1) * left
        out += cv2.remap(bare, *m, cv2.INTER_CUBIC) * o[..., None]
        left -= o
    out = out / np.maximum(1 - left, 1e-3)[..., None]
    left = np.where(PR < 512, np.clip((PR - 500) / 12, 0, 1) * left + 1 - np.clip((PR - 500) / 12, 0, 1), left)
    # where nothing is left to go by, and all of the round slab: dabs of the bare stone under the crystal in the scene
    q = cv2.resize(SCENE[876:960, 1290:1440], None, fx=2.6, fy=4.6, interpolation=cv2.INTER_CUBIC) @ A([.3, .59, .11], np.float32)
    q = (q / cv2.GaussianBlur(q, (0, 0), 28)).clip(.55, 1.5)
    many, B = np.ones(PR.shape, np.float32), 190
    for x, y in [(x, y) for x in range(0, n * S, 88) for y in range(0, n * S, 88)]:
        c, sc = A([R.uniform(105, q.shape[1] - 105), R.uniform(105, q.shape[0] - 105)]), 1.
        M = cv2.getRotationMatrix2D(tuple(c), R.uniform(0, 360), sc)
        M[:, 2] += B / 2 - c
        dab = cv2.warpAffine(q, M, (B, B), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        soft = np.clip((B / 2 - np.hypot(*(np.mgrid[:B, :B] - B / 2))) / 36, 0, 1)
        y0, x0 = max(0, y + R.integers(-30, 30) - B // 2), max(0, x + R.integers(-30, 30) - B // 2)
        to = many[y0:y0 + B, x0:x0 + B]
        m = to.shape
        to[:] = to * (1 - soft[:m[0], :m[1]]) + dab[:m[0], :m[1]] * soft[:m[0], :m[1]]
    mist = cv2.resize(cv2.GaussianBlur(R.normal(size=(64, 64)).astype(np.float32), (0, 0), 3), PR.shape[::-1], interpolation=cv2.INTER_CUBIC)
    plain = mean * many[..., None] * (1 + mist[..., None] * A([.55, .35, .1]))
    much = cv2.GaussianBlur(np.clip(left * 1.6 - .3, 0, 1), (0, 0), 5)[..., None]
    out = out * (1 - much) + plain * much
    # joints between the slabs
    joint = np.zeros(PR.shape, np.uint8)
    bent = PR + 2.5 * np.sin(PA * 9 + 1) + 1.5 * np.sin(PA * 23)
    joint[np.abs(bent - 503) < 2.2] = 255
    slab = np.ones(PR.shape, np.float32)
    for j in range(16):
        t = j * np.pi / 8 + (.16 if j % 2 else -.13) + R.uniform(-.05, .05)
        if j % 4 in (0, 3) or j % 2:
            joint[(np.abs(PR * np.sin(PA - t) + 3 * np.sin(PR / 17 + j)) < 1.9) & (np.cos(PA - t) > 0) & (PR > 503)] = 255
        slab[(PR > 503) & ((PA - t) % (2 * np.pi) < np.pi / 8)] = R.uniform(.86, 1.1)
    joint = cv2.GaussianBlur(joint.astype(np.float32) / 255, (0, 0), 1.3)
    out = out * ((1 - .8 * joint) * cv2.GaussianBlur(slab, (0, 0), 2))[..., None]

    # gold: two rings with runes between them and eight points round them, a sun of sixteen rays, and a crescent in the sun
    lay = np.zeros((n * S, n * S), np.uint8)
    pt = lambda r_, a_: [int(round(((r_ * f(a_)) / (half * k) * .5 + .5) * n * S * 16)) for f in (np.cos, np.sin)]
    fill = lambda P, v: cv2.fillPoly(lay, [A([pt(*p) for p in P], np.int32)], v, cv2.LINE_AA, 4)
    ring = lambda a0, a1: lay.__setitem__((PR > a0) & (PR < a1), 255)
    def ray(t, base, tip, wide, thick):
        d = np.arctan(wide / base)
        fill([(base, t - d), (tip, t), (base, t + d)], 255)
        if thick:
            e = d - thick / base * 1.15
            fill([(base + thick * .2, t - e), (tip - thick * 3.4, t), (base + thick * .2, t + e)], 0)
    for j in range(8):
        ray(j * np.pi / 4, 440, 562 if j % 2 == 0 else 532, 52, 10)
    for j in range(16):
        ray(j * np.pi / 8, 226, (330 if j % 4 == 0 else 312) if j % 2 == 0 else 286, 26 if j % 2 == 0 else 17, 8 if j % 2 == 0 else 0)
    lay[(PR > 343) & (PR < 447)] = 0
    ring(343, 362), ring(427, 447), ring(205, 236)
    moon = (np.hypot(PX, PY) < 196) & (np.hypot(PX - 17, PY + 15) > 178)
    lay[moon] = 255
    # forty runes, after the painted ones, each cut with a few strokes in a box two across and four high
    RUNES = ['0004 0422 2024', '1014 1002 1022', '1002 0212 1223 0324 0304', '0004 0020 0222 0424', '0024 2004 1014', '0004 0021 2103', '0004 0011 1103 0324',
             '0004 0021 2102 0224', '1014 0123 2103', '0002 0222 2024', '0004 0022 2224', '1003 0313 2014', '0420 0024 0424', '2001 0122 2204', '0004 2024 0022 2002', '1014 1022 1002 0424']
    for j in range(40):
        t = (j + .5) * np.pi / 20
        for q in RUNES[j * 7 % 16].split():
            (x0, y0, x1, y1) = map(int, q)
            ends = []
            for x, y in ((x0, y0), (x1, y1)):
                across, up = (x - 1) * 9.5, 395 + (2 - y) * 9.6
                ends.append(pt(np.hypot(up, across), t + np.arctan2(across, up)))
            cv2.line(lay, ends[0], ends[1], 255, int(round(3.6 / (half * k) * n * S / 2)), cv2.LINE_AA, 4)
    g_ = (lay / 255.).astype(np.float32)
    raised = np.minimum(cv2.GaussianBlur(g_, (0, 0), 2.6), .8)
    lum = out @ A([.3, .59, .11], np.float32)
    grain = lum - cv2.GaussianBlur(lum, (0, 0), 7)
    edge = np.clip(cv2.GaussianBlur(cv2.dilate(g_, np.ones((7, 7))), (0, 0), 1.6) - g_, 0, 1)
    out *= (1 - .72 * edge)[..., None]
    high = (raised * 5 + grain * 6 - edge * 1.4 - joint * 3 * (1 - g_)).astype(np.float32)
    gx, gy = cv2.Sobel(high, cv2.CV_32F, 1, 0, scale=.125), cv2.Sobel(high, cv2.CV_32F, 0, 1, scale=.125)
    wear = cv2.GaussianBlur(R.normal(size=(n * S, n * S)).astype(np.float32), (0, 0), 5) * 9
    tone = (.8 + .1 * wear - .9 * (gx + gy) + .5 * grain).clip(.35, 1.25)
    gilded = A([.70, .49, .235], np.float32) * tone[..., None]
    out = out * (1 - g_[..., None]) + gilded * g_[..., None]
    nor = np.stack([-gx, np.ones_like(gx), -gy], 2)
    small = lambda q: cv2.resize(q.astype(np.float32), (n, n), interpolation=cv2.INTER_AREA)
    nor = small(nor)
    nor /= np.linalg.norm(nor, axis=2, keepdims=True)
    sheet[:n, :n], metal[:n, :n], slope[:n, :n] = small(out).clip(0, 1), small(g_), nor * .5 + .5
    BOX['floor'] = (0, 0, n, n)
    return half


HALF = floor()

# ---------- the other pieces ----------
# the rib at the left, edge to edge, from its foot to under its horn: on the turnaround (for its shape) and in the scene (for its paint)
RIB = A([[(250, 1290), (412, 1290)], [(254, 1200), (388, 1200)], [(256, 1095), (372, 1100)], [(258, 1000), (362, 1002)], [(270, 920), (365, 924)], [(284, 838), (378, 856)],
         [(300, 772), (394, 794)], [(323, 692), (414, 718)], [(352, 610), (446, 645)], [(390, 535), (483, 582)], [(434, 466), (528, 512)], [(487, 405), (580, 448)], [(540, 362), (632, 398)], [(600, 322), (680, 362)]], float)
PAINT = A([[(840, 914), (948, 914)], [(845, 860), (930, 862)], [(848, 800), (920, 802)], [(843, 750), (918, 752)], [(845, 705), (920, 707)], [(851, 660), (929, 668)],
           [(860, 615), (938, 630)], [(874, 567), (950, 588)], [(893, 522), (970, 547)], [(916, 480), (988, 515)], [(950, 436), (1015, 475)], [(988, 398), (1052, 440)], [(1026, 367), (1090, 408)], [(1060, 345), (1110, 380)]], float)
rib, RIB_V = ribbon(SCENE, PAINT, 748, 92)
def scrub(img, spans):
    m = np.zeros(img.shape[:2], np.uint8)
    for a, b in spans:
        m[:, a:b] = 1
    got = cv2.inpaint((img * 255).astype(np.uint8), m, 4, cv2.INPAINT_TELEA).astype(np.float32) / 255
    for a, b in spans:  # with the grain of the stone beside it
        w = max(1, min(b - a, a - 85))
        q = img[:, a - w:a][:, ::-1]
        got[:, a:a + w] *= (q / (cv2.GaussianBlur(q, (0, 0), 8) + .02)).clip(.6, 1.5) ** .8
    return got.clip(0, 1)


put('rib', scrub(rib, [(284, 334), (464, 510)]), None, 1.35)
BACK = [[(1098, 1000), (1150, 1000)], [(1101, 925), (1150, 928)], [(1106, 860), (1155, 862)], [(1113, 785), (1160, 788)], [(1122, 730), (1166, 734)], [(1134, 690), (1176, 694)], [(1150, 640), (1186, 645)], [(1168, 590), (1200, 598)], [(1186, 540), (1214, 548)], [(1203, 500), (1228, 508)], [(1220, 462), (1238, 468)]]
back, BACK_V = ribbon(SCENE, BACK, 620, 52)
put('back', scrub(back, [(120, 246), (338, 416), (476, 522)]) * A([.88, .95, 1.]), 0, .92)
worn = lambda k: (1 + k * cv2.GaussianBlur(R.normal(size=(52, 40, 1)).astype(np.float32), (0, 0), 3))[..., None]
put('iron', A([.36, .365, .38]) * worn(1.), .8)
put('bronze', A([.50, .33, .21]) * worn(.7), 1)
put('gilt', A([.70, .49, .235]) * worn(.5), 1)
put('horn', quad(SCENE, [(1020, 160), (1190, 160), (1190, 392), (1020, 392)], 238, 325))
HORN_BOX = (1020, 160, 170, 232)
put('shield', quad(SCENE, [(1091, 930), (1153, 930), (1147, 1146), (1083, 1130)], 84, 250))
put('flank', quad(SCENE, [(824, 770), (850, 795), (846, 912), (816, 912)], 40, 200), 1)
put('star', quad(SCENE, [(1104, 788), (1152, 788), (1152, 892), (1104, 892)], 64, 128))
put('band', quad(SCENE, [(848, 640), (931, 652), (929, 678), (846, 662)], 120, 44), 1)
put('strap', quad(SCENE, [(908, 505), (972, 532), (962, 550), (899, 525)], 120, 40), .7)
put('foot', quad(SCENE, [(806, 912), (964, 912), (964, 932), (806, 932)], 180, 26), 1)
put('cap', quad(SCENE, [(792, 936), (978, 934), (978, 964), (792, 964)], 200, 34), 0)
put('sole', quad(SCENE, [(720, 1066), (802, 1066), (802, 1096), (720, 1096)], 120, 40), 0)
put('pier', quad(SCENE, [(796, 966), (888, 966), (890, 1078), (800, 1060)], 130, 150), 0, 1.12)
end = (SCENE[1160:1350, 1000:1170] * 255).astype(np.uint8)
hide = np.zeros(end.shape[:2], np.uint8)
cv2.ellipse(hide, (89, 70), (30, 35), 0, 0, 360, 1, 26)
cv2.rectangle(hide, (72, 22), (108, 56), 1, -1)
end = cv2.inpaint(end, hide, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
put('end', quad(end, [(52, 24), (146, 48), (122, 178), (16, 150)], 110, 170), 0)
# the risers, painted from in front, three stones in each
for j, (y0, y1, xs) in enumerate([(1637, 1702, (717, 908, 1168, 1306)), (1546, 1618, (742, 838, 1144, 1278)), (1456, 1530, (772, 884, 1140, 1250))]):
    for i in range(3):
        put(f'r{j}{i}', quad(TURN, F4(xs[i] + 3, y0, xs[i + 1] - 3, y1), int((xs[i + 1] - xs[i]) * .55), 42), 0)
# the treads, from above
T4 = lambda x0, y0, x1, y1: [above(x0, y0), above(x1, y0), above(x1, y1), above(x0, y1)]
for i, q in enumerate([(884, 93, 1086, 149), (1098, 93, 1222, 149), (836, 158, 1042, 212), (1050, 158, 1180, 212), (946, 222, 1090, 282), (876, 1540, 1108, 1598), (908, 1692, 1116, 1752), (720, 1692, 892, 1752)]):
    put(f't{i}', quad(TURN, T4(*q), int((q[2] - q[0]) * .5), 36), 0, 1.02)
put('slab', quad(TURN, T4(876, 304, 1066, 362), 150, 90), 0)
# the cloths: laid flat, from the golden ring to the end of its longest tatter
put('cloth0', quad(TURN, [above(*p) for p in ((528, 1240), (668, 1366), (322, 1742), (150, 1588))], 190, 440), 0)
put('cloth1', quad(TURN, [above(*p) for p in ((1294, 1372), (1434, 1238), (1806, 1590), (1640, 1742))], 190, 440), 0)
gem = SCENE[425:830, 1275:1443].copy()
yy, xx = np.mgrid[425:830, 1275:1443]  # without the rings before it, and nothing of what is round it
c1, c2 = np.interp(xx, [1275, 1290, 1320, 1360, 1400, 1443], [706, 705, 699, 686, 667, 638]), np.interp(xx, [1275, 1300, 1340, 1380, 1410, 1443], [634, 652, 672, 687, 695, 700])
rings = ((np.abs(yy - c1) < 17) | (np.abs(yy - c2) < 10)).astype(np.uint8)
edge = A([(1359, 432), (1307, 497), (1284, 550), (1289, 660), (1303, 712), (1319, 765), (1359, 820), (1400, 762), (1414, 742), (1421, 690), (1436, 566), (1401, 488)]) - [1275, 425]
within = np.zeros(gem.shape[:2], np.uint8)
cv2.fillPoly(within, [edge.astype(np.int32)], 1)
rings |= 1 - cv2.erode(within, np.ones((5, 5)))
gem = cv2.inpaint((gem * 255).astype(np.uint8), rings, 6, cv2.INPAINT_TELEA).astype(np.float32) / 255
put('gem', cv2.resize(gem, (218, 526), interpolation=cv2.INTER_CUBIC).clip(0, 1)[:, :], 0)
hoop, _ = ribbon(SCENE, [[(x, np.interp(x, [1240, 1280, 1320, 1360, 1400, 1440, 1470], [690, 697, 690, 676, 656, 628, 600])), (x + 5, np.interp(x, [1240, 1280, 1320, 1360, 1400, 1440, 1470], [710, 715, 709, 695, 675, 648, 616]))] for x in range(1262, 1452, 10)], 300, 30)
put('hoop', hoop, 1)
settle()


# ---------- laying it out ----------
class Part:
    def __init__(s):
        s.p, s.n, s.t, s.c, s.i, s.thin = [], [], [], [], [], []
        s.turn = None

    def corner(s, p, n, uv, key, c=1.):
        p, n = A(p, float), A(n, float)
        if s.turn is not None:  # from (r, y, s) at a corner of the altar
            sa, ca = np.sin(s.turn), np.cos(s.turn)
            p, n = (A([q[0] * sa + q[2] * ca, q[1], q[0] * ca - q[2] * sa]) for q in (p, n))
        x, y, w, h = BOX[key]
        s.p.append(p), s.n.append(n / (np.linalg.norm(n) + 1e-9)), s.c.append(c)
        s.t.append(((x + .5 + np.clip(uv[0], 0, 1) * (w - 1)) / W, (y + .5 + np.clip(uv[1], 0, 1) * (h - 1)) / H, 1. if key == 'floor' else 0., 0.))
        return len(s.p) - 1

    def face(s, P, uv, key, n=None, c=1., thin=False):
        """a flat or nearly flat polygon, convex. n: one normal, or one for each corner; without it, whichever way its corners run anticlockwise"""
        P = A(P, float)
        if n is None:
            n = np.zeros(3)
            for k in range(1, len(P) - 1):
                n = n + np.cross(P[k] - P[0], P[k + 1] - P[0])
            if s.turn is not None:
                n = -n  # (r, y, s) is a left-handed frame
        n = A(n, float)
        N = n if n.ndim == 2 else np.tile(n, (len(P), 1))
        C = np.broadcast_to(c, (len(P),))
        q = [s.corner(P[k], N[k], uv[k], key, C[k]) for k in range(len(P))]
        for k in range(1, len(P) - 1):
            if np.linalg.norm(np.cross(P[k] - P[0], P[k + 1] - P[0])) > 1e-9:
                s.i.append((q[0], q[k], q[k + 1])), s.thin.append(thin)

    def box(s, r, y, w, key, b=.012, c=1., skip='', top=None):
        """a block at a corner, r and y from and to, w across, its upper edge taken off"""
        (r0, r1), (y0, y1), h = r, y, w / 2
        U = [(0, 1), (1, 1), (1, 0), (0, 0)]
        for f, P in dict(o=[(r1, y0, h), (r1, y0, -h), (r1, y1 - b, -h), (r1, y1 - b, h)], i=[(r0, y0, -h), (r0, y0, h), (r0, y1 - b, h), (r0, y1 - b, -h)],
                         a=[(r0, y0, h), (r1, y0, h), (r1, y1 - b, h), (r0, y1 - b, h)], z=[(r1, y0, -h), (r0, y0, -h), (r0, y1 - b, -h), (r1, y1 - b, -h)]).items():
            if f in skip:
                continue
            k = min(1, (w if f in 'oi' else r1 - r0) / .5)
            s.face(P, [(u * k, v) for u, v in U], key, n=dict(o=(1, 0, 0), i=(-1, 0, 0), a=(0, 0, 1), z=(0, 0, -1))[f], c=c)
            o = dict(o=(1, 0), i=(-1, 0), a=(0, 1), z=(0, -1))[f]
            q = [(p[0] - b * np.sign(p[0] - (r0 + r1) / 2), y1, p[2] - b * np.sign(p[2])) for p in P[2:]]
            s.face([P[3], P[2], q[0], q[1]], [(0, .12), (k, .12), (k, 0), (0, 0)], key, n=(o[0], 1, o[1]), c=c * 1.35)
        s.face([(r0 + b, y1, h - b), (r1 - b, y1, h - b), (r1 - b, y1, b - h), (r0 + b, y1, b - h)], U, top or key, n=(0, 1, 0), c=c)

    def tube(s, P, rad, key, n=5, shut=False, c=1., flat=1.):
        P = A(P, float)
        m = len(P)
        D = np.roll(P, -1, 0) - np.roll(P, 1, 0) if shut else np.gradient(P, axis=0)
        D /= np.linalg.norm(D, axis=1, keepdims=True)
        rad = np.broadcast_to(rad, (m,))
        up = A([0, 0, 1.]) if abs(D[0, 2]) < .9 else A([0, 1., 0])
        rows = []
        for i in range(m + shut):
            j = i % m
            up = up - D[j] * (up @ D[j])
            up /= np.linalg.norm(up)
            B = np.cross(D[j], up)
            t = np.arange(n + 1) / n * 2 * np.pi + np.pi / n
            e = np.cos(t)[:, None] * up * flat + np.sin(t)[:, None] * B
            rows.append([s.corner(P[j] + q * rad[j], q, (abs(((i / 6) % 2) - 1), abs(k / n * 2 - 1)), key, c) for k, q in enumerate(e)])
        for a, b in zip(rows, rows[1:]):
            for k in range(n):
                s.i += [(a[k], b[k + 1], a[k + 1]), (a[k], b[k], b[k + 1])]
                s.thin += [True, True]


def ears(P):
    """a polygon cut into triangles"""
    P = A(P, float)
    ix = list(range(len(P)))
    area = lambda a, b, c: (P[b] - P[a])[0] * (P[c] - P[a])[1] - (P[b] - P[a])[1] * (P[c] - P[a])[0]
    if sum(P[i][0] * P[i - 1][1] - P[i - 1][0] * P[i][1] for i in ix) > 0:
        ix.reverse()
    out = []
    while len(ix) > 2:
        best = None
        for k in range(len(ix)):
            a, b, c = ix[k - 1], ix[k], ix[(k + 1) % len(ix)]
            if area(a, b, c) <= 1e-12 or any(area(a, b, d) >= 0 and area(b, c, d) >= 0 and area(c, a, d) >= 0 for d in ix if d not in (a, b, c)):
                continue
            e = [np.linalg.norm(P[i] - P[j]) for i, j in ((a, b), (b, c), (c, a))]
            q = area(a, b, c) / max(e) ** 2
            if best is None or q > best[0]:
                best = (q, k, (a, b, c))
        if best is None:
            break
        out.append(best[2])
        ix.pop(best[1])
    return out


def plane(p):
    """a place on the turnaround's left rib, measured in the front view, as (r, y)"""
    x, y = A(p, float).T
    r = (1007 - x) / 470
    return np.stack([r, (1525 - 49 * (1.45 - r) - y) / 461], -1)


main = Part()
# steps: each riser three stones between one pier and the next, their upper edges chipped
for k in range(8):
    a = k * np.pi / 4
    main.turn = a
    for j, (ap, y0, y1) in enumerate(STEPS):
        inner = (STEPS[j + 1][0] if j < 2 else 1.40) - .01
        h = ap * TAN - .02
        cut = [-h, *(A([(-.29, .37), (-.42, .32), (-.33, .3)][(j + k) % 3]) * h * 1.15 + R.uniform(-.05, .05, 2)), h]
        for i in range(3):
            g, x0, x1 = .004, cut[i] + .004, cut[i + 1] - .004
            m = 4 if i == 1 else 3
            X = np.linspace(x0, x1, m)
            X[1:-1] += R.uniform(-.03, .03, m - 2)
            cy, cr = R.uniform(.006, .026, m), R.uniform(.008, .03, m)
            out = R.uniform(-.006, .006)
            u = (X - x0) / (x1 - x0)
            f = i if (k + j) % 2 else 2 - i
            T = f't{(k * 9 + j * 3 + i) * 3 % 8}'
            sh = R.uniform(.9, 1.08)
            for q in range(m - 1):
                e, w = q, q + 1
                A0, B0 = (ap + out, y0, X[e]), (ap + out, y0, X[w])
                A1, B1 = (ap + out, y1 - cy[e], X[e]), (ap + out, y1 - cy[w], X[w])
                A2, B2 = (ap + out - cr[e], y1, X[e]), (ap + out - cr[w], y1, X[w])
                back_ = lambda x: x * (inner / ap if (i == 0 and x == X[0]) or (i == 2 and x == X[-1]) else 1)
                A3, B3 = (inner, y1, back_(X[e])), (inner, y1, back_(X[w]))
                key = f'r{j}{f}'
                main.face([A0, B0, B1, A1], [(u[e], 1), (u[w], 1), (u[w], .1), (u[e], .1)], key, n=(1, 0, 0), c=sh)
                main.face([A1, B1, B2, A2], [(u[e], .1), (u[w], .1), (u[w], 0), (u[e], 0)], key, n=(1, .9, 0), c=1.5 * sh)
                main.face([A2, B2, B3, A3], [(u[e], .97), (u[w], .97), (u[w], .03), (u[e], .03)], T, n=(0, 1, 0), c=sh)
        # what shows in the joints
        for x in cut[1:3]:
            main.face([(ap - .02, y0, x - .02), (ap - .02, y0, x + .02), (ap - .02, y1, x + .02), (ap - .02, y1, x - .02)], [(.5, .5)] * 4, 'pier', n=(1, 0, 0), c=.25)
            if j < 2:
                main.face([(ap - .01, y1 - .01, x - .02), (ap - .01, y1 - .01, x + .02), (inner, y1 - .01, x + .02), (inner, y1 - .01, x - .02)], [(.5, .5)] * 4, 'pier', n=(0, 1, 0), c=.25)
main.turn = None

# the floor
rows, SEG = [], 32
for r in (0, .35, .7, .95, 1.12, 1.27, 1.41):
    row = []
    for k in range(SEG + 1):
        a = k / SEG * 2 * np.pi
        off = (a + np.pi / 8) % (np.pi / 4) - np.pi / 8
        q = r if r < 1.1 else r * (1 + (1 / np.cos(off) - 1) * (r - 1.0) / .41)
        x, z = q * np.sin(a), q * np.cos(a)
        row.append(main.corner((x, TOP + .001, z), (0, 1, 0), (.5 + x / HALF / 2, .5 + z / HALF / 2), 'floor'))
    if rows:
        for k in range(SEG):
            main.i += [(rows[-1][k], row[k], row[k + 1]), (rows[-1][k], row[k + 1], rows[-1][k + 1])]
            main.thin += [False, False]
    rows.append(row)

SIDE = plane(RIB.reshape(-1, 2)).reshape(-1, 2, 2)  # (r, y) of the outer and inner edge at each row
SIDE[0, :, 1] = .64
V = RIB_V
line = PchipInterpolator(V, SIDE.reshape(-1, 4))
vs = np.unique(np.r_[np.linspace(0, 1, 15)])
L = line(vs).reshape(-1, 2, 2)
wide = lambda v: np.interp(v, [0, .12, .5, 1], [.112, .092, .082, .07])  # half of how thick a rib is


def frame(v):
    """at a height along the rib: its outer edge, its inner edge, and the way along it"""
    o, i = line(v).reshape(2, 2)
    d = line(min(1, v + .01)) - line(max(0, v - .01))
    d = d.reshape(2, 2).mean(0)
    return o, i, d / np.linalg.norm(d)


# where something painted on the rib's side lies on it
U_, V_ = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, 1, 500))
P_ = np.stack([np.interp(V_, V, PAINT[:, 0, j]) * (1 - U_) + np.interp(V_, V, PAINT[:, 1, j]) * U_ for j in (0, 1)], -1)


def lies(p):
    d = np.hypot(*(P_ - A(p)).transpose(2, 0, 1))
    j, i = np.unravel_index(d.argmin(), d.shape)
    return U_[j, i], V_[j, i]


SCROLLS = [[(881, 824), (886, 827), (892, 823), (894, 815), (888, 806), (877, 804), (866, 808), (861, 820), (862, 835), (870, 850), (882, 861), (896, 868), (911, 881), (922, 898), (927, 907)],
           [(870, 880), (862, 873), (851, 876), (847, 889), (852, 901), (866, 905), (879, 901), (885, 890), (880, 880), (873, 866), (862, 853), (850, 840)], [(888, 863), (900, 862), (908, 856)]]


def smooth(S, n):
    S = A(S, float)
    return CubicSpline(np.arange(len(S)), S)(np.linspace(0, len(S) - 1, n))


SCROLLS = [[lies(p) for p in smooth(S, n)] for S, n in zip(SCROLLS, (21, 15, 3))]
# the horn: its outline on the turnaround, and the same places in the scene. The first six run up its outer edge
HORN = [((528, 374), (1027, 366)), ((585, 334), (1066, 334)), ((640, 284), (1100, 309)), ((690, 214), (1134, 266)), ((722, 146), (1158, 222)), ((742, 64), (1174, 175)),
        ((747, 110), (1178, 204)), ((740, 190), (1172, 252)), ((722, 268), (1160, 305)), ((702, 330), (1147, 345)), ((694, 408), (1140, 384)), ((672, 380), (1127, 367)), ((645, 368), (1108, 364)), ((612, 376), (1086, 370)), ((630, 352), (1097, 356)), ((612, 336), (1086, 346)), ((575, 350), (1056, 350))]
up_ = np.linspace(0, 5, 10)  # finer up its outer edge, which is curved
EDGE = len(up_) - 1
HORN = [(tuple(a), tuple(b)) for a, b in zip(*(PchipInterpolator(range(6), [h[j] for h in HORN[:6]])(up_) for j in (0, 1)))] + HORN[6:]
horn, horn_t = plane([h[0] for h in HORN]), A([[(h[1][0] - HORN_BOX[0]) / HORN_BOX[2], (h[1][1] - HORN_BOX[1]) / HORN_BOX[3]] for h in HORN])
thick = lambda p: np.interp(np.hypot(*(p - horn[EDGE])), [0, .25, .62], [.004, .05, .077])
THICK = [thick(p) for p in horn]
THICK[EDGE + 4:EDGE + 7] = .062, .034, .06
BLADE = [THICK[k] * np.interp(u, [0, 1, 2], [0, .6, 1]) for k, u in enumerate(up_)]  # the golden back of the horn comes to a point on the rib
CHAIN = plane([(626, 380), (622, 455), (603, 535), (568, 610), (520, 658), (470, 670), (436, 652)])


def link(at, d, across, long, key='iron', c=1.):
    """one flat link of a chain, seen from both sides"""
    d, across = d / np.linalg.norm(d), across / np.linalg.norm(across)
    n = np.cross(d, across)
    shape = [(np.cos(t) * long * .62, np.sin(t) * long * .34) for t in np.arange(6) * np.pi / 3]
    for q in (1, -1):
        for k in range(6):
            (a0, b0), (a1, b1) = shape[k], shape[(k + 1) % 6]
            P = [at + d * a0 + across * b0, at + d * a1 + across * b1, at + d * a1 * .62 + across * b1 * .45, at + d * a0 * .62 + across * b0 * .45]
            main.face([p + n * q * .002 for p in P], [(0, 0), (1, 0), (1, 1), (0, 1)], key, n=n * q + (across * (b0 + b1) + d * (a0 + a1)) / long, c=c, thin=True)


def chain(P, count, twist=0):
    P = A(P, float)
    s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    at = lambda t: A([np.interp(t * s_[-1], s_, P[:, j]) for j in range(3)])
    for k in range(count):
        a, b = at(k / count), at((k + 1) / count)
        d = b - a
        up = A([0, 0, 1.]) if (k + twist) % 2 else np.cross(d, [0, 0, 1.])
        up = up / np.linalg.norm(up) + A([0, 0, .35]) * ((k + twist) % 2 == 0)
        link((a + b) / 2, d, up - d * (up @ d) / (d @ d), np.linalg.norm(d), c=.95)


def pendant(at, shape, key='gilt'):
    """a flat drop of gold with a ridge down it, from both sides"""
    for q in (1, -1):
        top, foot = A([at[0], at[1] + shape[0][1], 0]), A([at[0], at[1] + shape[-1][1], 0])
        for e in (1, -1):
            pts = [A([at[0] + e * x, at[1] + y, 0]) for x, y in shape]
            for a, b in zip(pts, pts[1:]):
                m0, m1 = A([at[0], a[1], q * .012]), A([at[0], b[1], q * .012])
                main.face([m0, a, b, m1], [(.5, 0), (1, 0), (1, 1), (.5, 1)], key, n=(e * .55, .1, q), thin=True)


def spike(at, d, along, w, long):
    """a four-sided iron thorn"""
    d, along = d / np.linalg.norm(d), along / np.linalg.norm(along)
    s_ = np.cross(d, along)
    ring = [at + along * w, at + s_ * w * .8, at - along * w, at - s_ * w * .8]
    tip = at + d * long
    for k in range(4):
        a, b = ring[k], ring[(k + 1) % 4]
        n = np.cross(b - a, tip - a)
        n = n * np.sign(n @ ((a + b) / 2 - at))
        main.face([a, b, tip], [(.3, .7), (.6, .7), (.45, .3)], 'iron', n=n, c=1.15 if n[1] > 0 else .8)


P3 = lambda q, s_: (q[0], q[1], s_)
for corner in CORNERS:
    main.turn = corner
    # pier: a sole, a waist that sweeps out to it, and a cap
    main.box((1.16, 2.0), (0, .1), .38, 'sole', skip='i', c=1.05, top='slab')
    w = [(1.92, .1), (1.845, .16), (1.79, .23), (1.76, .31), (1.75, .43)]
    for (r0, y0), (r1, y1) in zip(w, w[1:]):
        v0, v1 = 1 - (y0 - .1) / .33, 1 - (y1 - .1) / .33
        n0 = (y1 - y0, r0 - r1, 0)
        f = lambda y: .15 + .02 * (1 - (y - .1) / .33)
        main.face([(r0, y0, f(y0)), (r0, y0, -f(y0)), (r1, y1, -f(y1)), (r1, y1, f(y1))], [(0, v0), (1, v0), (1, v1), (0, v1)], 'end', n=n0)
        for e in (1, -1):
            ur = lambda r: (1.92 - r) / .75
            main.face([(r0, y0, e * f(y0)), (1.18, y0, e * f(y0)), (1.18, y1, e * f(y1)), (r1, y1, e * f(y1))], [(ur(r0), v0), (1, v0), (1, v1), (ur(r1), v1)], 'pier', n=(0, .06, e))
            # the raised border down each side of its front
            b0, b1 = (r0 + .012, y0, e * (f(y0) + .004)), (r1 + .012, y1, e * (f(y1) + .004))
            c0, c1 = (r0 + .012, y0, e * (f(y0) - .028)), (r1 + .012, y1, e * (f(y1) - .028))
            main.face([b0, c0, c1, b1], [(.02, v0), (.1, v0), (.1, v1), (.02, v1)], 'end', n=n0, c=1.3)
            main.face([c0, (r0, y0, c0[2] - e * .008), (r1, y1, c1[2] - e * .008), c1], [(.1, v0), (.14, v0), (.14, v1), (.1, v1)], 'end', n=(.4, 0, -e), c=.7)
            main.face([b0, (r0 - .03, y0, b0[2]), (r1 - .03, y1, b1[2]), b1], [(0, v0), (.06, v0), (.06, v1), (0, v1)], 'end', n=(0, 0, e))
    main.box((1.165, 1.79), (.43, CAP), .37, 'cap', b=.016, top='slab')
    # the golden foot of the rib, in two mouldings
    main.box((1.225, 1.735), (CAP, CAP + .045), .29, 'foot', b=.012, top='gilt')
    main.box((1.25, 1.71), (CAP + .045, .64), .255, 'foot', b=.02, c=.95, top='gilt')
    # rib
    for j in range(len(vs) - 1):
        q = []
        for m in (j, j + 1):
            o, i, d = frame(vs[m])
            out = A([-d[1], d[0]]) if d[0] < 0 else A([d[1], -d[0]])
            out = out if out @ (o - i) > 0 else -out
            q.append((o, i, wide(vs[m]), out, vs[m]))
        (o0, i0, w0, n0, v0), (o1, i1, w1, n1, v1) = q
        bv = np.interp([v0, v1], [0, .413, .652, .79, .95, 1], [0, .29, .61, .81, 1, 1])
        for e in (1, -1):
            k = .74
            main.face([P3(o0 - n0 * .012, e * w0), P3(i0, e * w0 * k), P3(i1, e * w1 * k), P3(o1 - n1 * .012, e * w1)], [(v0, 0), (v0, 1), (v1, 1), (v1, 0)], 'rib', n=(0, 0, e))
            # its back: two faces meeting in a low ridge
            N = [(*n0, e * .22), (*n0, e * .22), (*n1, e * .22), (*n1, e * .22)]
            main.face([P3(o0 + n0 * .012, 0), P3(o0 - n0 * .012, e * w0), P3(o1 - n1 * .012, e * w1), P3(o1 + n1 * .012, 0)], [(bv[0], .5), (bv[0], .5 - .48 * e), (bv[1], .5 - .48 * e), (bv[1], .5)], 'back', n=N, c=1.0 if e > 0 else .88)
        main.face([P3(i0, -w0 * .74), P3(i0, w0 * .74), P3(i1, w1 * .74), P3(i1, -w1 * .74)], [(v0, .99), (v0, .8), (v1, .8), (v1, .99)], 'rib', n=[(*-n0, 0)] * 2 + [(*-n1, 0)] * 2, c=.75)
    # scrolls standing out from the paint of them
    for S in SCROLLS:
        for e in (1, -1):
            ring = []
            for m, (u, v) in enumerate(S):
                o, i, d = frame(v)
                p = o * (1 - u) + i * u
                w_ = wide(v) * (1 - .26 * u)
                pu, pv = S[max(0, m - 1)], S[min(len(S) - 1, m + 1)]
                spot = lambda q: (lambda f: f[0] * (1 - q[0]) + f[1] * q[0])(frame(q[1]))
                g = spot(pv) - spot(pu)
                g = A([-g[1], g[0]]) / np.linalg.norm(g) * .0125 * (.7 if m in (0, len(S) - 1) else 1)
                ring.append((P3(p - g, e * (w_ - .001)), P3(p, e * (w_ + .017)), P3(p + g, e * (w_ - .001)), g, u, v))
            for a, b in zip(ring, ring[1:]):
                for x, y, sgn, du in ((0, 1, -1, .0), (1, 2, 1, .0)):
                    na, nb = (*(sgn * a[3] / .0125), e * .9), (*(sgn * b[3] / .0125), e * .9)
                    main.face([a[x], a[y], b[y], b[x]], [(.5, .3), (.5, .7), (.8, .7), (.8, .3)], 'gilt', n=[na, na, nb, nb], thin=True, c=1.05 if sgn * a[3][1] > 0 else .8)
    # the shield on its back: a straight-sided plate that ends in a point
    hs = [(.64, 1.0), (.82, 1.0), (1.0, 1.0), (1.1, .56), (1.2, 0)]
    sh = []
    for y, k in hs:
        v = np.interp(y, line(np.linspace(0, .5, 200))[:, 1], np.linspace(0, .5, 200))
        o, i, d = frame(v)
        g = np.interp(y, [.64, 1.0, 1.2], [.07, .055, .03])
        sh.append((o[0] + g, y, np.interp(y, [.64, 1.0], [.118, .1]) * k, o[0] - .02, 1 - (y - .64) / .56))
    for a, b in zip(sh, sh[1:]):
        for e in (1, -1):
            ua, ub = .5 - e * .5 * a[2] / .118, .5 - e * .5 * b[2] / .118
            main.face([(a[0] + .018, a[1], 0), (a[0], a[1], e * a[2]), (b[0], b[1], e * b[2]), (b[0] + (.018 if b[2] else 0), b[1], 0)], [(.5, a[4]), (ua, a[4]), (ub, b[4]), (.5, b[4])], 'shield', n=(1, .12, e * .3))
            main.face([(a[0], a[1], e * a[2]), (a[3], a[1], e * a[2]), (b[3], b[1], e * b[2]), (b[0], b[1], e * b[2])], [(.05, a[4]), (.95, a[4]), (.95, b[4]), (.05, b[4])], 'flank', n=(0, .1 if a[2] == b[2] else .9, e))
    # straps of gold and of iron, each with a thorn; one more thorn above them
    for v, key, tall, star in ((.413, 'band', .036, True), (.651, 'strap', .032, False)):
        o, i, d = frame(v)
        out = (o - i) / np.linalg.norm(o - i)
        w_, g = wide(v) + .014, .014
        ring = [(o + out * .024, 0), (o + out * g, w_), (i - out * g, w_ * .78), (i - out * g, -w_ * .78), (o + out * g, -w_)]
        for k in range(5):
            (p, s0), (q, s1) = ring[k], ring[(k + 1) % 5]
            n = [(*out, .2), (0, 0, 1), (*-out, 0), (0, 0, -1), (*out, -.2)][k]
            u0, u1 = [(.12, 0), (0, 1), (.4, .6), (1, 0), (0, .12)][k]
            lo, hi = lambda z: (*(z[0] - d * tall), z[1]), lambda z: (*(z[0] + d * tall), z[1])
            a, b = (p, s0), (q, s1)
            main.face([lo(a), lo(b), hi(b), hi(a)], [(u0, 1), (u1, 1), (u1, 0), (u0, 0)], key, n=n)
            sk = .84
            for f, sg in ((hi, 1), (lo, -1)):
                main.face([f(a), f(b), (*(A(f(b)[:2]) - A(n[:2]) * .016), s1 * sk), (*(A(f(a)[:2]) - A(n[:2]) * .016), s0 * sk)], [(u0, .1), (u1, .1), (u1, 0), (u0, 0)], key, n=(*(d * sg), 0), c=1.2 if sg > 0 else .6)
        pts = [(.165, 0), (.045, .062), (.03, .105), (-.03, .105), (-.045, .062), (-.165, 0), (-.045, -.062), (-.03, -.105), (.03, -.105), (.045, -.062)] if star else [(.1, 0), (.036, .05), (0, .07), (-.036, .05), (-.1, 0), (-.036, -.05), (0, -.07), (.036, -.05)]
        c_ = (*(o + out * .05), 0)
        for a, b in zip(pts, pts[1:] + pts[:1]):
            f = lambda z, g_: (*(o + out * g_ + d * z[0]), z[1])
            main.face([c_, f(a, .03), f(b, .03)], [(.5, .5), (.5 + a[1] * 4.4, .5 - a[0] * 3), (.5 + b[1] * 4.4, .5 - b[0] * 3)], 'star' if star else 'iron', n=(*out + d * (a[0] + b[0]) * 2, (a[1] + b[1]) * 2.4))
            main.face([f(a, .03), f(b, .03), f(b, .0), f(a, .0)], [(.2, .2), (.8, .2), (.8, .8), (.2, .8)], 'gilt' if star else 'iron', n=(*(d * (a[0] + b[0])), (a[1] + b[1])), c=.7)
        spike(A([*(o + out * .03), 0]), A([*(out + (0, .12 if star else .32)), 0]), A([*d, 0]), .048 if star else .044, .19 if star else .165)
    o, i, d = frame(.79)
    out = (o - i) / np.linalg.norm(o - i)
    spike(A([*(o + out * .0), 0]), A([*(out + d * .25), 0]), A([*d, 0]), .042, .115)
    # horn
    tri = ears(horn)
    for e in (1, -1):
        for f in tri:
            main.face([P3(horn[q], e * THICK[q]) for q in f], [horn_t[q] for q in f], 'horn', n=(0, 0, e))
    m = len(horn)
    N = []
    for k in range(m):
        d = horn[(k + 1) % m] - horn[k]
        n, mid = A([d[1], -d[0]]) / np.linalg.norm(d), (horn[(k + 1) % m] + horn[k]) / 2
        inside = cv2.pointPolygonTest((horn * 1000).astype(np.float32), tuple(float(z) for z in (mid + n * .004) * 1000), False) > 0
        N.append(-n if inside else n)
    for k in range(m):
        a, b = horn[k], horn[(k + 1) % m]
        if k < EDGE:  # up its back it is an edge, as of a blade
            ra, rb = (np.interp(up_[q], [0, 1, 4, 5], [.02, .034, .02, 0]) for q in (k, k + 1))
            la, lb = (np.interp(up_[q], [0, .5, 2, 3], [0, .012, .012, 0]) for q in (k, k + 1))
            na, nb = N[max(0, k - 1)] + N[k], N[k] + N[min(EDGE - 1, k + 1)]
            na, nb = na / np.linalg.norm(na), nb / np.linalg.norm(nb)
            ta, tb, into = horn_t[k], horn_t[k + 1], A([.05, .035])
            for e in (1, -1):
                main.face([P3(a + na * ra, 0), P3(a + na * la, e * BLADE[k]), P3(b + nb * lb, e * BLADE[k + 1]), P3(b + nb * rb, 0)], [ta + into * .25, ta + into * .8, tb + into * .8, tb + into * .25], 'horn', n=[(*na, e * .7)] * 2 + [(*nb, e * .7)] * 2, c=1. if e > 0 else .85)
                if up_[k] < 2:  # the stone it lies on
                    main.face([P3(a, 0), P3(a, e * .07), P3(b, e * .07), P3(b, 0)], [(.9, .5), (.9, .5 - .4 * e), (.98, .5 - .4 * e), (.98, .5)], 'back', n=[(*na, e * .2)] * 2 + [(*nb, e * .2)] * 2)
                    main.face([P3(a, e * .07), P3(a, e * THICK[k]), P3(b, e * THICK[k + 1]), P3(b, e * .07)], [(.3, .3), (.6, .3), (.6, .6), (.3, .6)], 'gilt', n=[(*na, 0)] * 2 + [(*nb, 0)] * 2, c=.6)
        else:
            main.face([P3(a, THICK[k]), P3(a, -THICK[k]), P3(b, -THICK[(k + 1) % m]), P3(b, THICK[(k + 1) % m])], [(0, .2), (1, .2), (1, .8), (0, .8)], 'bronze', n=(*N[k], 0))
    # chains hang from six of them, as painted: not from the two in front, where they would cross the crystal
    if np.cos(corner) < .9:
        chain([P3(q, 0) for q in CHAIN], 10)
        a, b = plane([(480, 672), (480, 872)])
        chain([P3(a, 0), P3(b, 0)], 5, 1)
        pendant(plane([(480, 872)])[0], [(.001, 0), (.022, -.03), (.02, -.06), (.055, -.085), (.02, -.11), (.013, -.16), (0, -.23)])
        a, b = plane([(560, 628), (560, 684)])
        chain([P3(a, 0), P3(b, 0)], 2)
        pendant(b, [(.001, 0), (.01, -.03), (.024, -.065), (0, -.13)])
    # the ring on the pier's front
    c_ = A([1.79, .268])
    ang = np.arange(12) * np.pi / 6
    main.tube([(c_[0] + .012 - np.cos(q) * .012, c_[1] + np.cos(q) * .088, np.sin(q) * .082) for q in ang], .0155, 'gilt', 4, True)
    main.box((1.74, 1.815), (.325, .395), .06, 'gilt', b=.012, skip='i')

# cloths on the four slanting sides, hanging down the steps
DRAPE = A([(1.13, .428), (1.25, .432), (1.36, .436), (1.42, .438), (1.452, .40), (1.475, .335), (1.53, .305), (1.585, .298), (1.617, .26), (1.64, .19), (1.70, .164), (1.75, .156), (1.785, .11), (1.82, .045), (1.92, .02), (2.03, .014), (2.14, .01)])
run = np.r_[0, np.cumsum(np.hypot(*np.diff(DRAPE, axis=0).T))]
for k in range(4):
    main.turn = np.pi / 4 + k * np.pi / 2
    key = f'cloth{k % 2}'
    x, y, w, h = BOX[key]
    img = sheet[y:y + h, x:x + w]
    red = (img[..., 0] - img[..., 2] > .11) & (img[..., 0] > .2)
    red = cv2.morphologyEx(red.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5)))
    NU = 10
    cols = np.linspace(.03, .97, NU + 1)
    ends = [np.nonzero(red[:, int(c * (w - 1))])[0].max() / h for c in cols]
    first = [max(0, np.nonzero(red[:, int(c * (w - 1))])[0].min() / h) for c in cols]
    vv = np.r_[np.linspace(0, .8, 15), [.9, 1]]
    grid = {}
    for sgn in (1, -1):
        for a, v in enumerate(vv):
            for b, u in enumerate(cols):
                f = first[b] + (max(ends[b], .7) - first[b]) * v if v <= 1 else v
                at = f * run[-1]
                r, yy_ = (np.interp(at, run, DRAPE[:, j]) for j in (0, 1))
                r2, y2 = (np.interp(at + .03, run, DRAPE[:, j]) for j in (0, 1))
                wob = .007 * np.sin(u * 14 + k * 2 + v * 3) * (1 - .4 * v) + .004 * np.sin(u * 23 + v * 9)
                n = A([y2 - yy_, r - r2]) * -1
                n /= np.linalg.norm(n) + 1e-9
                n = n if n[1] > 0 or n[0] > 0 else -n
                p = A([r, yy_]) + n * (wob + .008) * (1 if sgn > 0 else 1) - (n * .004 if sgn < 0 else 0)
                p[1] = max(p[1], .006 if sgn > 0 else .002)
                s_ = (.5 - u) * (.4 + .13 * f)
                slant = np.cos(u * 14 + k * 2 + v * 3) * .45
                grid[sgn, a, b] = main.corner((p[0], p[1], s_), (n[0] * sgn, n[1] * sgn, slant * sgn), (u, f), key, 1. if sgn > 0 else .5)
        for a in range(len(vv) - 1):
            for b in range(0, NU):
                q = [grid[sgn, a, b], grid[sgn, a, b + 1], grid[sgn, a + 1, b + 1], grid[sgn, a + 1, b]]
                if sgn < 0 and a < 12:
                    continue  # nobody sees under it where it lies on the stone
                main.i += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
                main.thin += [True, True]
    main.tube([(1.10 + np.cos(q) * .05, .438 + np.sin(q) * .006, np.sin(q) * .05) for q in np.arange(10) * np.pi / 5], .0105, 'gilt', 4, True)

# ---------- the crystal and its two rings, each about its own middle ----------
HANG = (0, 1.42, 0)
gemp = Part()
top, foot, scale = 430, 824, 1.38 / 394
row = lambda y_, r_, off: [(np.sin(t) * r_, (627 - y_) * scale, np.cos(t) * r_, t, y_) for t in (np.arange(8) + off) * np.pi / 4]
G = dict(T=[(0, (627 - top) * scale, 0, None, top)] * 8, A=row(492, .128, .5), B=row(522, .176, 0), C=row(566, .235, .5), D=row(740, .182, .5), E=row(764, .148, 0), F=[(0, (627 - foot) * scale, 0, None, foot)] * 8)


def facet(*names):
    P = [G[q[0]][(int(q[1:]) + j) % 8] for q in names]
    C = np.mean([p[:3] for p in P], axis=0)
    mid = np.arctan2(C[0], C[2])
    fold = lambda t: (lambda q: q if abs(q) <= np.pi / 2 else np.sign(q) * np.pi - q)((t + np.pi) % (2 * np.pi) - np.pi)
    uv = []
    for x, y, z, t, py in P:
        t = mid if t is None else mid + ((t - mid + np.pi) % (2 * np.pi) - np.pi)
        r_ = np.interp(py, [430, 492, 552, 660, 720, 765, 824], [0, 50, 78, 73, 60, 40, 0])
        # a facet lies on one side of the painting's middle or the other, so its corners are folded alike
        k = np.sin(fold(mid)) + (t - mid) * .62 * (1 if abs((mid + np.pi) % (2 * np.pi) - np.pi) <= np.pi / 2 else -1)
        uv.append(((1359 + np.clip(k, -1, 1) * r_ * .97 - 1275) / 168, (py - 425) / 405))
    X = A([p[:3] for p in P])
    n = np.cross(X[1] - X[0], X[2] - X[0])
    n = n if n @ C > 0 else -n
    gemp.face(X, uv, 'gem', n=n, thin=True)


for j in range(8):
    for f in (('T0', 'A0', 'A1'), ('A0', 'B1', 'A1'), ('A0', 'C0', 'B1'), ('A0', 'B0', 'C0'), ('B1', 'C0', 'C1'), ('C0', 'D0', 'D1', 'C1'), ('D0', 'E1', 'D1'), ('E1', 'E0', 'F0'), ('D0', 'E0', 'E1')):
        facet(*f)
hoops = Part()
for tilt, lean, rad in ((.36, .10, .425), (-.36, -.06, .405)):
    M = A([[np.cos(tilt), -np.sin(tilt), 0], [np.sin(tilt), np.cos(tilt), 0], [0, 0, 1]]) @ A([[1, 0, 0], [0, np.cos(lean), -np.sin(lean)], [0, np.sin(lean), np.cos(lean)]])
    bw = .034 if tilt > 0 else .022
    prof = [(bw, 0, 1, 0), (bw * .7, .016, .3, 1), (-bw * .7, .016, -.3, 1), (-bw, 0, -1, 0), (-bw * .7, -.016, -.3, -1), (bw * .7, -.016, .3, -1), (bw, 0, 1, 0)]
    n = 34
    for q in range(6):
        for k in range(n):
            P, N, T = [], [], []
            for kk, (a, b, na, nb) in ((k, prof[q]), (k + 1, prof[q]), (k + 1, prof[q + 1]), (k, prof[q + 1])):
                t = kk / n * 2 * np.pi
                e = A([np.sin(t), 0, np.cos(t)])
                P.append(M @ (e * (rad + a) + A([0, b, 0]))), N.append(M @ (e * na + A([0, nb, 0])))
                T.append((abs((kk / 8.5) % 2 - 1), .5 - a / bw * .45))
            hoops.face(P, T, 'hoop', n=N, thin=True)


# ---------- how much sky each corner of it sees ----------
def shade(part, rays=56, reach=.9, cell=.02):
    P, I = A(part.p), A(part.i)[~A(part.thin)]
    lo = A([-2.3, -.1, -2.3])
    size = A([230, 175, 230])
    full = np.zeros(size, bool)
    for a, b, c in P[I]:
        m = int(max(np.linalg.norm(b - a), np.linalg.norm(c - a), np.linalg.norm(c - b)) / cell * 1.6) + 2
        u, v = np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, m))
        k = u + v <= 1
        q = ((a + (b - a) * u[k][:, None] + (c - a) * v[k][:, None] - lo) / cell).astype(int)
        q = q[(q >= 0).all(1) & (q < size).all(1)]
        full[tuple(q.T)] = True
    N = A(part.n)
    j = np.arange(rays) + .5
    d = np.stack([np.cos(j * 2.39996) * np.sqrt(1 - (1 - 2 * j / rays) ** 2), 1 - 2 * j / rays, np.sin(j * 2.39996) * np.sqrt(1 - (1 - 2 * j / rays) ** 2)], 1)
    seen, total = np.zeros(len(P)), np.zeros(len(P))
    for e in d:
        w_ = np.clip(N @ e, 0, None)
        free = np.ones(len(P))
        go = w_ > .05
        for s_ in np.arange(.045, reach, cell * 1.3):
            q = P + N * .028 + e * s_
            ix = ((q - lo) / cell).astype(int)
            k = (ix >= 0).all(1) & (ix < size).all(1)
            hit = q[:, 1] < 0
            hit[k] |= full[tuple(ix[k].T)]
            now = go & hit
            free[now] = s_ / reach
            go &= ~hit
        seen += w_ * free
        total += w_
    return seen / total


def give(part, k, at=None):
    P, I, N = A(part.p), A(part.i), A(part.n)
    a, b, c = (P[I[:, j]] for j in range(3))
    wrong = (np.cross(b - a, c - a) * N[I].sum(1)).sum(1) < 0
    I = np.where(wrong[:, None], I[:, [0, 2, 1]], I)
    every = np.c_[(P * 4000).round(), (N * 60).round(), (A(part.t) * 8000).round(), (A(part.c) * k * 60).round()]
    _, keep, to = np.unique(every, axis=0, return_index=True, return_inverse=True)
    I = to.ravel()[I]
    I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
    M = dict(p=P[keep].round(5).ravel().tolist(), n=N[keep].round(4).ravel().tolist(), t=A(part.t)[keep].round(6).ravel().tolist(), c=np.repeat((A(part.c) * k)[keep].clip(0, 1).round(4), 3).tolist(), i=I.ravel().tolist())
    if at:
        M['at'] = at
    return M


if __name__ == '__main__':
    sky = shade(main)
    tone = .85 * (.3 + .7 * np.clip(sky * 1.25, 0, 1))
    parts = dict(main=give(main, tone), gem=give(gemp, .9, HANG), ring=give(hoops, .68, HANG))
    # the paint is laid on a little brighter, since the corners above can only darken it
    base = os.path.join(ROOT, 'art/prop/stand_altar')
    rgba = np.concatenate([sheet, (.5 + .5 * metal)[..., None]], 2)
    Image.fromarray((rgba.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(base + '.webp', quality=88, alpha_quality=88, method=6, exact=True)
    Image.fromarray((slope.clip(0, 1) * 255 + .5).astype(np.uint8)).resize((W * 3 // 4, H * 3 // 4), Image.LANCZOS).save(base + '_n.webp', quality=88, method=6)
    with tempfile.TemporaryDirectory() as tmp:
        with open(tmp + '/parts.json', 'w') as f:
            json.dump(parts, f)
        subprocess.run(['node', os.path.join(HERE, 'stand.mjs'), 'altar', tmp], check=True)
