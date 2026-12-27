"""Lays the painting on the fallen weeping head: art/prop/weeper.webp (colour; alpha says what is metal), art/prop/weeper_n.webp
(which way the marble faces) and js/mesh/weeper.js.  python skin_weeper.py  (needs numpy, scipy, pillow, opencv-python-headless, xatlas; and node for the simplifying)
 1  looks at the sculpture of tools/weeper.py from the front, the side and the back
 2  carves it until, under the light the painter used, it looks like the painting: locks of hair, lids, lips
 3  takes that light out of the painting again, and lays what is left on the finished surface"""
import json
import os
import subprocess
import sys
import tempfile
import numpy as np
import cv2
from PIL import Image
from scipy.ndimage import map_coordinates, distance_transform_edt as edt
import weeper as W
import weeper_kit as K
from weeper_kit import G, Vol, FRONT, SIDE, BACK, look, slope, par

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
KEEP = os.environ.get('WEEPER_KEEP')  # a folder to keep the slow middle steps in
ss = W.ss
pic = np.asarray(Image.open(os.path.join(ROOT, 'concept-art/props/turnaround_fallen_weeping_head.jpg')).convert('RGB'))
CELL = 1.5
LO, HI = (-292, 430, -322), (292, 1262, 314)
# each view: how it looks, the middle of her on the picture, the corner of the piece of picture we use and its size, the way it looks from
VIEWS = dict(front=(FRONT, 365, 45, 640, (0, 0, 1.)), side=(SIDE, 1000, 680, 640, (-1., 0, 0)), back=(BACK, 1625, 1305, 640, (0, 0, -1.)))
Y0, TALL = 420, 840
across = dict(front=lambda x, z: x, side=lambda x, z: z, back=lambda x, z: -x)
along = dict(front=lambda x, z: z, side=lambda x, z: -x, back=lambda x, z: -z)


def kept(name, make):
    f = KEEP and os.path.join(KEEP, name + '.npz')
    if f and os.path.exists(f):
        return dict(np.load(f))
    o = make()
    if f:
        np.savez(f, **o)
    return o


def paint(v):
    _, _, x0, w, _ = VIEWS[v]
    return pic[Y0:Y0 + TALL, x0:x0 + w]


def heights(F, v):
    kw, c, x0, w, _ = VIEWS[v]
    m = x0 + w / 2 - c
    mid = dict(front=(m, 0, 0), side=(0, 0, m), back=(-m, 0, 0))[v]
    q, n, hit = look(F, (mid[0], Y0 + TALL / 2, mid[2]), w, TALL, **kw)
    z = np.zeros(hit.shape)
    z[hit] = along[v](q[:, 0], q[:, 2])
    return z, hit, q, n


def sample(img, v, x, Y, z, order=1):
    _, c, x0, _, _ = VIEWS[v]
    return map_coordinates(img, [Y - Y0 - .5, across[v](x, z) + c - x0 - .5], order=order, mode='nearest')


def gilt(im):
    im = im.astype(np.float32)
    # brown shadow is as yellow as gold is, only never as bright
    return ss(.33, .5, G((im[..., 0] - im[..., 2]) / np.maximum(im[..., 0], 20), .8)) * ss(70, 115, G(im[..., 0], .8))


IRON = dict(front=[(37, 621, 118, 624), (139, 435, 206, 500), (219, 329, 293, 477), (438, 440, 430, 474), (580, 435, 510, 525), (656, 510, 560, 556)],
            side=[(1086, 322, 1126, 484), (1035, 412, 1092, 510)], back=[(1770, 330, 1710, 458), (1852, 435, 1780, 500), (1422, 440, 1472, 492), (1345, 512, 1430, 552), (1492, 686, 1504, 752), (1756, 696, 1744, 752)])


def covered(v, met):
    """where the picture shows metal in front of the marble (1), and thin gold on it (2)"""
    kw, c, x0, w, _ = VIEWS[v]
    r, f = np.array(kw['right'], float), np.array(kw['fwd'], float)
    ib = K.raster(np.stack([met['p'] @ r + c - x0, met['p'][:, 1] - Y0, met['p'] @ f], 1), met['i'], w, TALL)[1]
    m = (ib >= 0).astype(np.uint8)
    for a, b, d, e in IRON[v]:
        cv2.line(m, (a - x0, b - Y0), (d - x0, e - Y0), 1, 15)
    g = gilt(paint(v))
    big = cv2.morphologyEx((g > .4).astype(np.uint8), cv2.MORPH_OPEN, np.ones((11, 11)))  # leaves and bands; tears and cracks are thinner
    big = cv2.dilate(big, np.ones((13, 13))) & (cv2.dilate((g > .25).astype(np.uint8), np.ones((3, 3))))
    m = cv2.dilate(m | big, np.ones((9, 9)))
    if v != 'back':  # nothing stands before her face; the broad gold there is what she weeps
        Y, X = np.mgrid[Y0:Y0 + TALL, x0:x0 + w]
        m[(np.abs(X - c) < 140 + 30 * (Y > 690) if v == 'front' else X - c > 20) & (Y > 660) & (Y < 1010)] = 0
    return m.astype(bool), g


def main():
    print('sculpture')
    W.NOSTRILS = False
    base = kept('base', lambda: dict(v=Vol(W.marble, LO, HI, CELL).v))
    V = Vol.__new__(Vol)
    V.lo, V.c, V.v = np.array(LO, float), CELL, base['v']
    smooth = Vol.__new__(Vol)
    smooth.lo, smooth.c, smooth.v = V.lo, CELL, cv2_blur3(V.v, 2.5)
    met = kept('metal', lambda: metal(V))
    carved, art = {}, {}
    for v in VIEWS:
        z, hit, q, n = kept('see_' + v, lambda: dict(zip('zhqn', heights(V, v)))).values()
        m, g = covered(v, met)
        rgb = paint(v)
        thin = cv2.dilate((g > .3).astype(np.uint8), np.ones((5, 5))).astype(bool)
        dark = night(v)
        lit = spread(rgb, ~dark)
        bare = cv2.inpaint(lit[..., ::-1].copy(), ((m & ~dark) | thin).astype(np.uint8), 5, cv2.INPAINT_TELEA)[..., ::-1]
        # the painter's shadows run on past the metal's edge, so its colour is taken from a little further off
        shut = cv2.dilate(m.astype(np.uint8), np.ones((9, 9))).astype(bool) & ((np.mgrid[Y0:Y0 + TALL, :VIEWS[v][3]][0] < 660) | (v == 'back')) | m | dark
        L = (bare @ [.3, .59, .11]) / 255
        L = G(L, .8)
        ok = hit & (z > (20 if v == 'front' else 0))
        trust = np.where(m, .02, np.where(thin, .1, 1.)) * ok
        Lc = np.where(L > .72, .72 + (L - .72) * .35, L)
        print(' carving the', v)
        d = kept('carve_' + v, lambda: dict(d=K.carve(np.where(ok, z, z[ok].min() if v != 'front' else 0), ok, Lc, trust)))['d']
        # skin stays smooth; hair keeps its edges
        flesh = np.zeros(hit.shape)
        sk, ha, ea = W.marble(*q.T, parts=True)
        flesh[hit] = ss(-3, 6, np.minimum(ha, ea) - sk)
        flesh = G(flesh, 3)
        d = np.clip(cv2.medianBlur(d.astype(np.float32), 5), -34, 34).astype(float)
        calm = cv2.medianBlur(cv2.medianBlur(d.astype(np.float32), 5), 5).astype(float)
        # in the hair, whatever is painted dark is cut deep
        near = lambda a, s: G(np.where(ok, a, 0), s) / (G(ok.astype(float), s) + 1e-3)
        locks = np.where(ok, 46 * (near(L, 2.1) - near(L, 13.)) + 9 * (near(L, 1.) - near(L, 2.1)), 0)
        d = flesh * G(calm, 3.2) * .6 + (1 - flesh) * (G(d, 1.6) * .8 + locks)
        d *= G(np.clip(1 - m * 1., 0, 1).astype(float), 5) * ss(3, 20, edt(ok))
        carved[v] = d + 2.2 * G(np.where(m, 0, g) * ok, 1.3) * (v != 'back')
        art[v] = dict(z=z, hit=hit, m=m, g=g, thin=thin, bare=bare, d=d, ok=ok, trust=trust, shut=shut)
    print('finished surface')

    def share(P, n):
        """how far each view may speak for a place on her: seen from there, and not aslant"""
        o = {}
        x, Y, z = P.T
        for v in VIEWS:
            for s in ((1, -1) if v == 'side' else (1,)):
                fc = n @ np.array(VIEWS[v][4]) if s == 1 else n[:, 0]
                X = x if s == 1 else -x
                deep = sample(art[v]['z'], v, X, Y, z) - along[v](X, z)
                o[v, s] = (np.maximum(fc, 0), 1 - ss(10, 26, deep), X)
        return o

    def swell(x, Y, z):
        P = np.stack([x, Y, z], 1)
        n = slope(smooth, P, 3.)
        up, dn = np.zeros(len(x)), np.full(len(x), .12)
        for (v, s), (fc, seen, X) in share(P, n).items():
            w = ss(.3, .75, fc) * seen
            if v == 'side':  # the front has the say over her face
                w = w * (1 - ss(60, 130, z) * ss(560, 640, Y) * (1 - ss(1000, 1060, Y)))
            up += w * sample(carved[v], v, X, Y, z) * fc
            dn += w
        return up / dn * ss(-2, -12, W.snapped(x, Y, z))  # the break keeps its planes
    F = Vol.__new__(Vol)
    F.lo, F.c = V.lo, CELL

    def finish():
        # roughly first, on every other cell; then finely, but only where that says the surface will be
        half = V.v[::2, ::2, ::2]
        up = np.zeros_like(half)
        i = np.nonzero(np.abs(half) < 36)
        up[i] = par(swell, *(np.float32(LO[a] + i[a] * CELL * 2) for a in range(3)))
        v = V.v.copy()
        j = np.nonzero(np.abs(v) < 38)
        v[j] -= map_coordinates(up, [q / 2 for q in j], order=1, mode='nearest')
        i = np.nonzero(np.abs(v) < 3.2)
        v[i] = V.v[i] - par(swell, *V.at(i))
        return dict(v=cv2_blur3(v, .6))
    F.v = kept('final', finish)['v']
    i = np.nonzero(np.abs(F.v) < 12)
    p = V.at(i)
    s = np.abs(p[0])
    F.v[i] = W.smax(F.v[i], -W.ell(s, p[1], p[2], (22, 858, 236), (8, 6.5, 17), W.rot(.5, -.35, .35)), 4)
    return V, F, met, art, share


def cv2_blur3(v, s):
    from scipy.ndimage import gaussian_filter1d
    for a in range(3):
        v = gaussian_filter1d(v, s, axis=a, mode='nearest', truncate=3)
    return v


def metal(V):
    maps = {}
    for v in ('front', 'back'):
        z, hit, *_ = heights(V, v)
        i = edt(~hit, return_distances=False, return_indices=True)
        maps[v] = G(z[tuple(i)], 4)
    front = lambda s, Y: sample(maps['front'], 'front', np.asarray(s, float), np.asarray(Y, float), 0 * np.asarray(s, float))
    back = lambda s, Y: -sample(maps['back'], 'back', np.asarray(s, float), np.asarray(Y, float), 0 * np.asarray(s, float))
    return dict(zip('pnti', W.metal(front, back, V)))


SHEET, MARBLE = (2048, 1536), (1536, 1536)
# pieces of the painting the metal and the rubble take their colour from: view, X, Y, width, height, where they go on the sheet, how large
PATCH = dict(front=(128, 284, 556, 286, 1544, 8, .9), side=(752, 444, 424, 316, 1544, 276, 1.), stone=(1470, 1088, 330, 128, 1544, 606, 1.2))


def place(name, X, Y):
    x, y, w, h, u, v, k = PATCH[name]
    return np.stack([(u + (X - x) * k) / SHEET[0], (v + (Y - y) * k) / SHEET[1]], -1)


def night(v):
    """the dark wall behind her, and the dark line drawn round her: none of it is marble"""
    m = (np.abs(paint(v).astype(int) - [25, 24, 30]).max(2) < 20).astype(np.uint8)
    return cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5))), np.ones((13, 13))).astype(bool)


def stone():
    """the grain of the break, in the light of day"""
    x, y, w, h = PATCH['stone'][:4]
    src = pic[y:y + h, x:x + w].astype(np.float32) / 255
    return np.stack([(src[..., c] / G(src[..., c], 30)) ** .45 * (.70, .665, .60)[c] for c in range(3)], 2).clip(.2, .95)


def weep(im, g):
    """the tear on her left cheek is painted thinner than the other, and lies on the side turned from the lens: a little more gold there"""
    Y, X = np.mgrid[Y0:Y0 + TALL, 45:685] - np.array([0, 365])[:, None, None]
    i = np.interp(Y, [745, 760, 800, 860, 930, 985, 1005], [104, 98, 92, 86, 80, 62, 40])  # the way it runs
    t = ((g > .35) & (np.abs(X - i) < 20) & (Y > 742) & (Y < 1008)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(t)
    t = np.isin(lab, [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] > 60]).astype(np.uint8)
    wide = G(cv2.dilate(t, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))).astype(float), .7)
    im = im + (np.maximum(spread(im, (g > .7) & (t > 0)), im * .9) - im) * wide[..., None]
    return im, np.maximum(g, wide)


def unlit(v, a):
    """the painting without the light that is painted into it; what lies in a hollow stays a little dark"""
    im = np.where(a['shut'][..., None], a['bare'], paint(v)).astype(float) / 255
    if v == 'front':
        im, a['g'] = weep(im, a['g'])
    ok = a['ok']
    h = np.where(ok, a['z'] + a['d'], a['z'][ok].min())
    L = G((a['bare'] @ [.3, .59, .11]) / 255, .8)
    _, s, _ = K.light(G(h.astype(float), 1.5), ok.astype(float), L, a['trust'])
    s = G(np.where(ok, s, L[ok].mean()), 3).clip(.12, 1.2)
    k = (np.median(s[ok]) / s) ** .78
    im = im * k.clip(.62, 1.9)[..., None]
    mid = np.median(im[ok & ~a['m'] & ~a['thin']], 0)
    return im * (np.array([.735, .705, .65]) / mid) ** .8


def spread(im, ok):
    i = edt(~ok, return_distances=False, return_indices=True)
    return im[tuple(i)]


def bake(V, F, met, art, share):
    tmp = tempfile.mkdtemp()
    P, T = K.nets(F.v[::2, ::2, ::2], F.lo, F.c * 2)
    # only the outer skin
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _, lab = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(len(P),) * 2))
    T = T[lab[T[:, 0]] == np.bincount(lab).argmax()]
    P = P.astype(np.float32)
    N = slope(F, P, 1.5).astype(np.float32)
    # the face is looked at hardest
    care = 1 + 1.2 * ss(60, 130, P[:, 2]) * ss(560, 600, P[:, 1]) * (1 - ss(980, 1040, P[:, 1])) + .5 * ss(-6, 0, W.snapped(*P.T))
    (P / 300).astype(np.float32).tofile(tmp + '/p.f32'), (N * care[:, None]).astype(np.float32).tofile(tmp + '/n.f32'), T.astype(np.uint32).tofile(tmp + '/i.u32')
    subprocess.run(['node', os.path.join(HERE, 'weeper.mjs'), 'thin', tmp, str(TRIS)], check=True)
    J = np.fromfile(tmp + '/j.u32', np.uint32).reshape(-1, 3)
    use, J = np.unique(J, return_inverse=True)
    P, N, J = P[use], N[use], J.reshape(-1, 3).astype(np.uint32)
    import xatlas
    at = xatlas.Atlas()
    at.add_mesh(P, J, N)
    co, po = xatlas.ChartOptions(), xatlas.PackOptions()
    co.max_iterations, co.normal_deviation_weight, co.max_cost, co.roundness_weight = 4, 1.2, 6., .02
    po.padding, po.bilinear, po.resolution, po.create_image = 5, True, 0, False
    for po.texels_per_unit in np.arange(1.5, .6, -.03):
        a = xatlas.Atlas()
        a.add_mesh(P, J, N)
        a.generate(co, po)
        if a.width <= MARBLE[0] and a.height <= MARBLE[1]:
            break
    vm, J, uv = a[0]
    J = J.astype(int)
    print('charts', a.chart_count, 'texels to a pixel', round(float(po.texels_per_unit), 2), a.width, a.height, 'full', round(float(a.utilization), 2))
    P, N = P[vm].astype(float), N[vm].astype(float)
    uvp = uv * [a.width, a.height]
    w, h = SHEET
    _, ib, bc = K.raster(np.c_[uvp, np.zeros(len(uvp))], J, w, h)
    on = ib >= 0
    tri, b = J[ib[on]], bc[on]
    q = (P[tri] * b[..., None]).sum(1).astype(np.float32)
    for _ in range(3):  # down onto the true surface
        q -= (slope(F, q, 1.) * F(*q.T)[:, None]).clip(-4, 4)
    n = slope(F, q, 1.1)
    m = (N[tri] * b[..., None]).sum(1)
    m /= np.linalg.norm(m, axis=1, keepdims=True)
    lost = (np.abs(F(*q.T)) > .5) | ((n * m).sum(1) < .1) | ~np.isfinite(n).all(1)  # up her nose there is no telling: keep the slope of the mesh
    n[lost] = m[lost]
    broad = slope(F, q, 5.)
    col, gold, tot, bare, all_ = np.zeros((len(q), 3)), *(np.zeros(len(q)) for _ in range(4))
    for (v, s), (fc, seen, X) in share(q, broad).items():
        A = art[v]
        if 'flat' not in A:
            A['flat'], A['open'] = unlit(v, A), G((~cv2.dilate((A['shut'] | ~A['hit']).astype(np.uint8), np.ones((5, 5))).astype(bool)).astype(float), 2)
        k = fc ** 5 * (seen + .002) * (2 * 300 ** (ss(48, 96, q[:, 2]) * ss(540, 590, q[:, 1]) * (1 - ss(1010, 1050, q[:, 1]))) if v == 'front' else 1)
        open_ = sample(A['open'], v, X, q[:, 1], q[:, 2])
        bare, all_ = bare + k * open_, all_ + k
        k = k * (.0004 + .9996 * open_) + 1e-9
        for c in range(3):
            col[:, c] += k * sample(A['flat'][..., c], v, X, q[:, 1], q[:, 2])
        gold += k * sample(np.where(A['m'], 0, A['g']), v, X, q[:, 1], q[:, 2])
        tot += k
    col, gold = (col / tot[:, None]).clip(0, 1), (gold / tot).clip(0, 1)
    # where the crown and the leaves hid her hair from the painter, brown lies in the hollows of the carving as it does elsewhere
    hid = 1 - (bare / all_).clip(0, 1)
    deep = sum(k * (1 - F(*(q + n * r).astype(np.float32).T) / r).clip(-.6, 1) for r, k in ((4, .5), (10, .5)))
    sk, ha, ea = W.marble(*q.T, parts=True)
    hair = ss(-1, 5, sk - ha)
    # the break is raw stone, whatever the painter's three views would lay over it
    raw = ss(-3.5, -.5, W.snapped(*q.T)) * ss(1000, 1040, q[:, 1])
    x, Y, z = q.T
    grain = np.stack([map_coordinates(c, [60 + z * .45 + Y * .3, 160 + x * .7 + z * .3], order=1, mode='mirror') for c in np.moveaxis(stone(), 2, 0)], 1)
    k = np.stack([W.snapped(*(q + e).T) - W.snapped(*(q - e).T) for e in np.eye(3) * .5], 1)
    grain = grain * (.86 + .16 * np.sin(k @ [7, 11, 9]))[:, None]  # every plane a little lighter or darker than the next
    col, gold = col + (grain - col) * raw[:, None], gold * (1 - raw)
    col *= 1 - (hair * (.25 + .75 * hid) * (1.5 * deep).clip(-.12, .5))[:, None] * [.85, 1, 1.18]
    rgb, nor, al = np.zeros((h, w, 3)), np.zeros((h, w, 3)), np.zeros((h, w))
    rgb[on], nor[on], al[on] = col, W.lie(None, n), gold
    rgb, nor, al = (spread(x, on) for x in (rgb, nor, al))
    for name, (x, y, pw, ph, u, v, k) in PATCH.items():
        src = pic[y:y + ph, x:x + pw].astype(np.float32) / 255
        if name == 'stone':
            m, src = np.zeros(src.shape[:2]), stone()
        else:
            lit = src.max(2)
            m = np.ones(src.shape[:2])
            sat = (src[..., 0] - src[..., 2]) / src[..., 0].clip(.05)
            keep = ((sat > .45) & (lit > .24)) | (iron_near(name, x, y, pw, ph) & (np.abs(src - np.array([25, 24, 30]) / 255).max(2) > .1))
            src = spread(src, cv2.erode(keep.astype(np.uint8), np.ones((2, 2))).astype(bool))
            l = G((src @ [.3, .59, .11]).astype(np.float32), 9)[..., None]
            src = src * ((.4 / l.clip(.08)) ** (.45 * (sat_of(src) > .3)[..., None])).clip(.8, 1.9)
        W2, H2 = int(pw * k), int(ph * k)
        rs = lambda i: cv2.resize(i.astype(np.float32), (W2, H2), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        rgb[v:v + H2, u:u + W2], al[v:v + H2, u:u + W2] = rs(src), rs(m)
        nor[v:v + H2, u:u + W2] = [0, 0, 1]
    # alpha never falls so low that the colour under it could be thrown away
    out = np.concatenate([rgb, (.5 + .5 * al)[..., None]], 2)
    Image.fromarray((out.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(os.path.join(ROOT, 'art/prop/weeper.webp'), quality=88, alpha_quality=90, method=6, exact=True)
    Image.fromarray(((nor * .5 + .5).clip(0, 1) * 255 + .5).astype(np.uint8)).resize((SHEET[0] * 3 // 4, SHEET[1] * 3 // 4), Image.LANCZOS).save(os.path.join(ROOT, 'art/prop/weeper_n.webp'), quality=90, method=6)

    def shade(p, n):
        o = np.zeros(len(p))
        for r, k in ((9, .4), (22, .35), (48, .25)):
            o += k * (1 - F(*(p + n * r).astype(np.float32).T) / r).clip(0, 1)
        return (1 - .8 * o).clip(.15, 1)
    M = dict(p=P, n=N, t=np.c_[uv * [a.width / w, a.height / h], np.ones(len(P)), np.zeros(len(P))], i=J, c=.35 + .65 * shade(P, N))
    vw = met['t'][:, 0] < .5
    X, Y = met['t'][:, 1], met['t'][:, 2]
    mt = np.where(vw[:, None], place('front', 365 + X, Y), place('side', 1000 + X, Y))
    ms = dict(p=met['p'], n=met['n'], t=np.c_[mt, np.zeros((len(mt), 2))], i=met['i'], c=shade(met['p'], met['n']))
    for m in (M, ms):  # laid down on the floor, and a little dark where she comes near it
        m['p'], m['n'] = W.lie(m['p']), W.lie(None, m['n'])
        m['c'] = m['c'] * (.74 + .26 * ss(-.1, .55, m['p'][:, 1]))
        m['i'] = m['i'][:, [0, 2, 1]]  # turned over with the picture
    p, n, t, i, c = W.rubble()
    rt = np.where((t[:, 0] == 2)[:, None], place('stone', t[:, 1], t[:, 2]), np.where((t[:, 0] == 1)[:, None], place('side', 1000 + t[:, 1], t[:, 2]), place('front', 365 + t[:, 1], t[:, 2])))
    all_, k = [M, ms, dict(p=p, n=n, t=np.c_[rt, np.zeros((len(rt), 2))], i=i, c=c)], 0
    for m in all_:
        m['i'], k = m['i'] + k, k + len(m['p'])
    m = {k: np.concatenate([q[k] for q in all_]) for k in M}
    with open(tmp + '/parts.json', 'w') as f:
        json.dump(dict(p=m['p'].round(5).ravel().tolist(), n=m['n'].round(4).ravel().tolist(), c=np.repeat(m['c'].round(4), 3).tolist(), t=m['t'].round(6).ravel().tolist(), i=m['i'].ravel().tolist()), f)
    subprocess.run(['node', os.path.join(HERE, 'weeper.mjs'), 'pack', tmp], check=True)


def sat_of(a):
    return G((a[..., 0] - a[..., 2]) / a[..., 0].clip(.05), 1.)


def iron_near(v, x, y, w, h):
    m = np.zeros((h, w), np.uint8)
    for a, b, d, e in IRON[v]:
        cv2.line(m, (a - x, b - y), (d - x, e - y), 1, 19)
    return m.astype(bool)


TRIS = int(os.environ.get('WEEPER_TRIS', 13500))
if __name__ == '__main__':
    bake(*main())
