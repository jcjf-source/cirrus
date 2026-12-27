"""Turns a rough sculpture and its turnaround painting into something finished that stands in the game: js/mesh/stand_<name>.js,
art/prop/stand_<name>.webp (colour; alpha says what is metal) and art/prop/stand_<name>_n.webp (which way the surface faces). js/stands.js shows it.
What tools/skin_weeper.py does for the weeping head, for anything with views of itself.  (numpy, scipy, pillow, opencv-python-headless, xatlas; node)

A sculpture is F(x, Y, z): how far a place is from its surface, below 0 inside. One unit is one pixel of the painting: x to the right of its front
view, 0 in its middle; Y down the page; z towards whoever looks at the front. It need not be fine: it is trimmed by the outlines of the painting
(View.cut), then carved until it is lit as the painting is, and the painting is laid over it.

    S = Statue('saint', 'concept-art/props/turnaround_statue_saint.jpg', floor=1330, tall=2.2, views=dict(
        front=View(FRONT, (90, 60, 420, 1290), 300), side=View(LEFT, ...), back=View(BACK, ...)))
    S.look(F, 'out.jpg')    the painting beside the bare sculpture, in seconds: do this until the shapes are right
    S.bake(F, extras=[...]) the finished thing, in minutes
"""
import json
import os
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import cv2
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter1d, distance_transform_edt as edt
import weeper_kit as K
from weeper_kit import G, Vol, look, slope, par
from weeper import ss, smin, smax, ell, rot, limb, gau  # noqa: F401  the shapes sculptures are made of

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
NIGHT = np.array([25, 24, 30])  # the wall behind every painting
FRONT, BACK = dict(right=(1, 0, 0), up=(0, -1, 0), fwd=(0, 0, -1)), dict(right=(-1, 0, 0), up=(0, -1, 0), fwd=(0, 0, 1))
RIGHT = dict(right=(0, 0, 1), up=(0, -1, 0), fwd=(1, 0, 0))  # a side view that faces the right edge of the page (seen from -x)
LEFT = dict(right=(0, 0, -1), up=(0, -1, 0), fwd=(-1, 0, 0))  # and one that faces the left edge (seen from +x)
TOP = dict(right=(1, 0, 0), up=(0, 0, -1), fwd=(0, 1, 0))  # from above, its front at the bottom of the picture


def spread(im, ok):
    return im[tuple(edt(~ok, return_distances=False, return_indices=True))] if ok.any() else im


def half_carve(h, ok, L, w):
    """K.carve on every other pixel: the sheet has no room for more"""
    sz = (h.shape[1] // 2, h.shape[0] // 2)
    rs = lambda a: cv2.resize(a.astype(float), sz, interpolation=cv2.INTER_AREA)
    d = K.carve(rs(h) / 2, rs(ok) > .99, rs(L), rs(w), levels=1)
    return cv2.resize(d, h.shape[::-1], interpolation=cv2.INTER_CUBIC) * 2


def blur3(v, s):
    for a in range(3):
        v = gaussian_filter1d(v, s, axis=a, mode='nearest', truncate=3)
    return v


def gilt(im):
    im = im.astype(np.float32)
    return ss(.33, .5, G((im[..., 0] - im[..., 2]) / np.maximum(im[..., 0], 20), .8)) * ss(70, 115, G(im[..., 0], .8))


class View:
    """way: FRONT ...; box: x, y, w, h of the piece of the page it is on; mid: the column of x = 0 (or z = 0);
    row: for a view from above, the row of z = 0; twin: it also speaks for the side nobody painted, mirrored; say: how much it is believed;
    hide: [(polygon of page pixels) ...] places in it that show something else (made by hand and put before it), to be painted over from round about"""

    def __init__(s, way, box, mid, row=None, twin=False, say=1., hide=(), trim=True):
        s.way, s.box, s.mid, s.row, s.twin, s.say, s.hide, s.trim = way, box, mid, row, twin, say, hide, trim
        s.r, s.u, s.f = (np.array(way[k], float) for k in ('right', 'up', 'fwd'))

    def open(s, page):
        x, y, w, h = s.box
        s.rgb = page[y:y + h, x:x + w]
        far = np.abs(s.rgb.astype(int) - NIGHT).max(2)
        bg = cv2.morphologyEx((far < 15).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
        n, lab, st, _ = cv2.connectedComponentsWithStats(bg)
        edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
        bg = np.isin(lab, [i for i in range(1, n) if i in edge or st[i, cv2.CC_STAT_AREA] > 260])
        s.sil = ~bg
        n, lab, st, _ = cv2.connectedComponentsWithStats(s.sil.astype(np.uint8))
        s.sil = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 400])
        s.away = (edt(~s.sil) - edt(s.sil)).astype(np.float32)
        s.gone = np.zeros(s.sil.shape, np.uint8)
        for p in s.hide:
            cv2.fillPoly(s.gone, [np.array(p, np.int32) - [x, y]], 1)
        s.gone = s.gone.astype(bool)

    def pix(s, x, Y, z, m=1):
        """which pixel of the box a place falls on. m = -1: as its own mirror image"""
        x = x * m
        a = x * s.r[0] + Y * s.r[1] + z * s.r[2] + s.mid - s.box[0]
        b = (Y if s.row is None else s.row + z) - s.box[1]
        return a, b

    def read(s, img, x, Y, z, m=1, order=1):
        a, b = s.pix(x, Y, z, m)
        return map_coordinates(img, [b - .5, a - .5], order=order, mode='nearest')

    def cut(s, x, Y, z, m=1):
        """how far outside the painted outline"""
        return s.read(s.away, x, Y, z, m)

    def eye(s, m=1):
        """what K.look needs"""
        x, y, w, h = s.box
        a, b = x + w / 2 - s.mid, y + h / 2
        c = s.r * a + (np.array([0, b, 0]) if s.row is None else np.array([0, 0, b - s.row]))
        r, f = s.r.copy(), s.f.copy()
        if m < 0:
            r[0], f[0], c[0] = -r[0], -f[0], -c[0]
        return dict(c=c, w=w, h=h, right=r, up=s.u, fwd=f)


class Statue:
    def __init__(s, name, page, views, floor, tall_px, tall, turn=0):
        """floor: the row it stands on; tall_px pixels become tall metres; its middle (x = 0, z = 0) is where it stands"""
        s.name, s.views, s.floor, s.k = name, views, floor, tall / tall_px
        s.page = np.asarray(Image.open(os.path.join(ROOT, page)).convert('RGB'))
        for v in views.values():
            v.open(s.page)
        s.keep = os.environ.get('STAND_KEEP')  # a folder to keep the slow middle steps in; empty it when the shape changes

    def trimmed(s, F, round_=6, grow=1.):
        """F, cut to the outline of every view that has one"""
        vs = [v for v in s.views.values() if v.trim]

        def f(x, Y, z):
            d = F(x, Y, z)
            for v in vs:
                d = smax(d, v.cut(x, Y, z) - grow, round_)
            return d
        return f

    # ---------- a first look ----------
    def look(s, F, out, step=2, trim=True, far=1200):
        """top: the painting. Middle: the sculpture in clay. Bottom: the painting's outline over it (red: missing, blue: too much)"""
        f = s.trimmed(F) if trim else F
        cols = []
        for v in s.views.values():
            e = v.eye()
            w, h = e.pop('w') // step, e.pop('h') // step
            q, n, hit = look(lambda *p: par(f, *p), e.pop('c'), w, h, **e, px=step, far=far, it=110, eps=1.5)
            im = np.full((h, w, 3), 30.)
            l = (n @ (-.45 * v.r + .65 * v.u - .6 * v.f)).clip(0) * .75 + .25 * (n @ v.u * .5 + .5) + .08
            im[hit] = (l[:, None] * [235, 228, 215]).clip(0, 255)
            pic = cv2.resize(v.rgb, (w, h), interpolation=cv2.INTER_AREA)
            sil = cv2.resize(v.sil.astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0
            d = im * .5
            d[sil & ~hit], d[hit & ~sil] = [220, 50, 40], [60, 90, 240]
            cols.append(np.concatenate([pic, im, d]).astype(np.uint8))
        H = max(c.shape[0] for c in cols)
        Image.fromarray(np.concatenate([np.pad(c, ((0, H - c.shape[0]), (0, 8), (0, 0))) for c in cols], 1)).save(out, quality=90)

    def kept(s, name, make):
        f = s.keep and os.path.join(s.keep, s.name + '_' + name + '.npy')
        if f and os.path.exists(f):
            return np.load(f)
        o = make()
        if f:
            os.makedirs(s.keep, exist_ok=True)
            np.save(f, o)
        return o

    # ---------- the finished thing ----------
    def bake(s, F, lo, hi, cell=2., tris=9000, sheet=(1024, 1024), body=None, extras=(), deep=22, cutmost=8, locks=30, smooth=1.6, gold=True, tone=(.735, .705, .65),
             flat=.78, care=None, fill=None, sink=.26, bright=1.):
        """lo, hi: a box round it, in its own pixels. body: the part of the sheet its skin may fill (w, h); extras lie in the rest.
        deep: how far carving may move the surface, in pixels, and cutmost: how far inwards, so that thin cloth is not eaten through; locks: how deep dark lines are cut; smooth: how much of the carving is brushed out
        gold: False if nothing on it is metal, or (view name, rgb, mask 0..1) => mask, to put right what the colour alone gets wrong
        tone: the colour its middle tone is brought to, or None to leave it. flat: how much of the painter's light is taken out again (0..1)
        care: (P, N) => how closely each place is looked at (1 = as anywhere); fill: (x, Y, z, rgb) => rgb, for what no view shows (or (rgb, how much metal)); left out, it is the middle colour, a little darker
        sink: how dark it gets at the floor
        extras: meshes of your own, in the same pixels: dict(p, n, i, view=name)  painted from that view where they lie, or
                dict(..., t=[page pixels x, y], box=(x, y, w, h))  from that piece of the page. metal=0..1 for all of it, or None: as the painting says; c: brightness per corner;
                part='name': kept apart from the rest (it may move), its corners then about at=(x, Y, z)"""
        body = body or sheet
        T = s.trimmed(F)
        V = Vol.__new__(Vol)
        V.lo, V.c = np.array(lo, float), cell
        print(s.name, 'sculpture', flush=True)
        V.v = s.kept('base', lambda: Vol(T, lo, hi, cell).v)
        blurred = Vol.__new__(Vol)
        blurred.lo, blurred.c, blurred.v = V.lo, cell, blur3(V.v, 2.)
        art = {}

        def study(name, v):
            for m in ((1, -1) if v.twin else (1,)):
                e = v.eye(m)
                w, h = e.pop('w'), e.pop('h')
                q, n, hit = look(V, e.pop('c'), w, h, **e, far=1500, it=130)
                z = np.zeros((h, w))
                z[hit] = -(q @ np.array(e['fwd']))
                art[name, m] = dict(v=v, m=m, z=z, hit=hit, fwd=np.array(e['fwd']))
            a = art[name, 1]
            hit, z = a['hit'], a['z']
            g = gilt(v.rgb) if gold is not False else np.zeros(hit.shape)
            if callable(gold):
                g = gold(name, v.rgb, g)
            edge = cv2.dilate((~v.sil | v.gone).astype(np.uint8), np.ones((5, 5))).astype(bool)
            clean = spread(v.rgb, ~edge) if edge.any() else v.rgb
            L = G((clean @ [.3, .59, .11]) / 255, .8)
            ok = hit & v.sil
            trust = np.where(edge, .02, np.where(g > .4, .25, 1.)) * ok
            print(' carving the', name, flush=True)
            zz = np.where(ok, z, np.percentile(z[ok], 2))
            # what lies in front of something else is not a slope: such steps are bridged gently, and not believed
            step = np.hypot(K.dx(zz), K.dy(zz)) > 4
            trust = trust * np.where(cv2.dilate(step.astype(np.uint8), np.ones((5, 5))) > 0, .03, 1)
            soft = G(zz, 3)
            d = s.kept('carve_' + name, lambda: half_carve(soft, ok, np.where(L > .72, .72 + (L - .72) * .35, L), trust))
            d = np.clip(cv2.medianBlur(d.astype(np.float32), 5), -deep * 1.5, deep * 1.5).astype(float)
            near = lambda b, r: G(np.where(ok, b, 0), r) / (G(ok.astype(float), r) + 1e-3)
            cutl = np.where(ok, locks * (near(L, 2.1) - near(L, 13.)) + locks * .2 * (near(L, 1.) - near(L, 2.1)), 0)
            d = (G(d - G(d, 40), smooth) * .8 + cutl).clip(-deep, deep) * ss(2, 14, edt(ok)) * (1 - G(edge.astype(float), 2))
            # the painting without the light painted into it
            hh = np.where(ok, z + d, z[ok].min())
            _, sh, _ = K.light(G(hh.astype(float), 1.5), ok.astype(float), L, trust)
            sh = G(np.where(ok, sh, L[ok].mean()), 3).clip(.12, 1.2)
            k = ((np.median(sh[ok]) / sh) ** flat).clip(.62, 1.9)
            im = clean.astype(float) / 255 * k[..., None]
            if tone is not None:
                pale = ok & (g < .2) & ~edge
                im = im * (np.array(tone) / np.median(im[pale], 0)) ** .8
            for m in ((1, -1) if v.twin else (1,)):
                art[name, m].update(d=d, flat=im.astype(np.float32), g=g, open=G((~edge & ok).astype(float), 2))
        with ThreadPoolExecutor(3) as many:
            list(many.map(lambda q: study(*q), s.views.items()))
        art = {(name, m): art[name, m] for name, v in s.views.items() for m in ((1, -1) if v.twin else (1,))}
        tol = 5 * cell

        def share(P, n):
            for (name, m), a in art.items():
                v = a['v']
                fc = -(n @ a['fwd'])
                gap = v.read(a['z'], *P.T, m) + P @ a['fwd']
                yield name, m, a, np.maximum(fc, 0), (1 - ss(tol, tol * 2.4, gap)) * v.say

        def swell(x, Y, z):
            P = np.stack([x, Y, z], 1)
            n = slope(blurred, P, 3.)
            up, dn = np.zeros(len(x)), np.full(len(x), .12)
            for name, m, a, fc, seen in share(P, n):
                w = ss(.3, .75, fc) * seen
                up += w * a['v'].read(a['d'], x, Y, z, m) * fc
                dn += w
            return up / dn
        print(' finished surface', flush=True)
        W = Vol.__new__(Vol)
        W.lo, W.c = V.lo, cell

        def finish():
            half = V.v[::2, ::2, ::2]
            up = np.zeros_like(half)
            i = np.nonzero(np.abs(half) < deep + 6)
            up[i] = par(swell, *(np.float32(lo[a] + i[a] * cell * 2) for a in range(3)))
            v = V.v.copy()
            j = np.nonzero(np.abs(v) < deep + 8)
            v[j] -= map_coordinates(up, [q / 2 for q in j], order=1, mode='nearest')
            i = np.nonzero(np.abs(v) < 2.2 * cell)
            v[i] = V.v[i] - par(swell, *V.at(i))
            return np.minimum(blur3(v, .5), V.v + cutmost)
        W.v = s.kept('final', finish)
        s._sheet(W, blurred, share, art, extras, sheet, body, tris, care, fill, sink, bright, cell)

    def _sheet(s, F, blurred, share, art, extras, sheet, body, tris, care, fill, sink, bright, cell):
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components
        import xatlas
        tmp = tempfile.mkdtemp()
        P, T = K.nets(F.v, F.lo, F.c)
        _, lab = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(len(P),) * 2))
        size = np.bincount(lab[T[:, 0]], minlength=lab.max() + 1)
        T = T[size[lab[T[:, 0]]] > size.max() * .01]  # not the crumbs
        P = P.astype(np.float32)
        N = slope(F, P, cell).astype(np.float32)
        N[~np.isfinite(N).all(1)] = [0, -1, 0]
        c = np.ones(len(P)) if care is None else care(P, N)
        scale = np.abs(P).max()
        (P / scale).astype(np.float32).tofile(tmp + '/p.f32'), (N * c[:, None]).astype(np.float32).tofile(tmp + '/n.f32'), T.astype(np.uint32).tofile(tmp + '/i.u32')
        subprocess.run(['node', os.path.join(HERE, 'weeper.mjs'), 'thin', tmp, str(tris)], check=True)
        J = np.fromfile(tmp + '/j.u32', np.uint32).reshape(-1, 3)
        use, J = np.unique(J, return_inverse=True)
        P, N, J = P[use], N[use], J.reshape(-1, 3).astype(np.uint32)
        co, po = xatlas.ChartOptions(), xatlas.PackOptions()
        co.max_iterations, co.normal_deviation_weight, co.max_cost, co.roundness_weight = 4, 1.2, 6., .02
        po.padding, po.bilinear, po.resolution, po.create_image = 3, True, 0, False
        for po.texels_per_unit in 1.6 * .96 ** np.arange(60):
            a = xatlas.Atlas()
            a.add_mesh(P, J, N)
            a.generate(co, po)
            if a.width <= body[0] and a.height <= body[1]:
                break
        vm, J, uv = a[0]
        J = J.astype(int)
        print('  charts', a.chart_count, 'texels to a pixel', round(float(po.texels_per_unit), 2), 'full', round(float(a.utilization), 2), flush=True)
        P, N = P[vm].astype(float), N[vm].astype(float)
        w, h = sheet
        _, ib, bc = K.raster(np.c_[uv * [a.width, a.height], np.zeros(len(uv))], J, w, h)
        on = ib >= 0
        tri, b = J[ib[on]], bc[on]
        q = (P[tri] * b[..., None]).sum(1).astype(np.float32)
        for _ in range(3):
            q -= (slope(F, q, cell * .7) * F(*q.T)[:, None]).clip(-4, 4)
        n = slope(F, q, cell * .75)
        m = (N[tri] * b[..., None]).sum(1)
        m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-9
        lost = (np.abs(F(*q.T)) > 1) | ((n * m).sum(1) < .1) | ~np.isfinite(n).all(1)
        n[lost] = m[lost]
        broad = slope(blurred, q, 5.)
        broad[~np.isfinite(broad).all(1)] = [0, -1, 0]
        col, gold, tot, best = np.zeros((len(q), 3)), np.zeros(len(q)), np.zeros(len(q)), np.zeros(len(q))
        for name, m_, a_, fc, seen in share(q, broad):
            v = a_['v']
            o = v.read(a_['open'], *q.T, m_)
            k = fc ** 5 * (seen + .002) * (.0004 + .9996 * o) + 1e-9
            best = np.maximum(best, ss(.02, .35, fc) * seen * o)
            for c in range(3):
                col[:, c] += k * v.read(a_['flat'][..., c], *q.T, m_)
            gold += k * v.read(a_['g'].astype(np.float32), *q.T, m_)
            tot += k
        col, gold = (col / tot[:, None]).clip(0, 1), (gold / tot).clip(0, 1)
        if fill is None:  # what nobody saw is the same stone, in the shade
            mean = (col * best[:, None]).sum(0) / best.sum()
            fill = lambda x, Y, z, c: c * .25 + mean * .55
        if fill:
            f = fill(*q.T, col)
            f, fg = f if isinstance(f, tuple) else (f, gold * 0)
            col, gold = col + (f - col) * (1 - best)[:, None], gold + (fg - gold) * (1 - best)
        dark = sum(k * (1 - F(*(q + n * r).astype(np.float32).T) / r).clip(-.3, 1) for r, k in ((5, .5), (12, .5)))
        col = col * (1 - (.55 * dark).clip(-.06, .45))[:, None]
        # out of the page and into the world: metres, up is up, and what was to the right of the front view stays there
        out3 = lambda p: np.stack([p[:, 0], s.floor - p[:, 1], p[:, 2]], 1) * s.k
        turn = lambda d: d * [1, -1, 1]
        rgb, nor, al = np.zeros((h, w, 3)), np.zeros((h, w, 3)), np.zeros((h, w))
        rgb[on], nor[on], al[on] = col * bright, turn(n), gold
        rgb, nor, al = (spread(x, on) for x in (rgb, nor, al))

        def shade(p, n):
            o = np.zeros(len(p))
            for r, k in ((9, .4), (22, .35), (48, .25)):
                o += k * (1 - F(*(p + n * r).astype(np.float32).T) / r).clip(0, 1)
            return (1 - .8 * o).clip(.15, 1)
        t = np.c_[uv * [a.width / w, a.height / h], np.ones(len(P)), np.zeros(len(P))]
        groups = {'main': [dict(p=P, n=N, t=t, i=J, c=.35 + .65 * shade(P, N))]}
        # extras: pieces of the page beside the skin, packed in shelves right of it and then under it
        spots, X, Yy, row = {}, body[0] + 6, 4, 0
        if body[0] >= w - 40:
            X, Yy = 4, body[1] + 6
        left = X
        for e in extras:
            p, n_, i = np.asarray(e['p'], float), np.asarray(e['n'], float), np.asarray(e['i'], int).reshape(-1, 3)
            v = s.views.get(e.get('view'))
            pg = np.asarray(e['t'], float) if 't' in e else np.stack(v.pix(*p.T), 1) + v.box[:2]
            x0, y0, bw, bh = e.get('box') or (*np.floor(pg.min(0)).astype(int) - 3, *np.ceil(np.ptp(pg, 0)).astype(int) + 6)
            size = e.get('size', 1.)
            key = (x0, y0, bw, bh, size, e.get('metal'), e.get('tint'))
            if key not in spots:
                src = s.page[y0:y0 + bh, x0:x0 + bw].astype(np.float32)
                bw, bh = src.shape[1], src.shape[0]
                night = np.abs(src - NIGHT).max(2) < 24
                night = cv2.dilate(night.astype(np.uint8), np.ones((3, 3))).astype(bool)
                g = gilt(src) if e.get('metal') is None else np.full(src.shape[:2], float(e['metal']))
                src = spread(src, ~night) / 255 if not night.all() else src / 255
                src = src * np.where(cv2.erode(night.astype(np.uint8), np.ones((3, 3))) > 0, .45, 1)[..., None]  # what the outline did not cut away of the wall
                src = src * np.array(e.get('tint') or (1, 1, 1))
                W2, H2 = max(4, int(bw * size)), max(4, int(bh * size))
                if X + W2 > w - 2:
                    X, Yy, row = left, Yy + row + 4, 0
                if Yy + H2 > h or X + W2 > w:
                    raise SystemExit(f'no room on the sheet for a piece {W2} by {H2}: make body smaller, or size less than 1')
                f = cv2.INTER_AREA if size < 1 else cv2.INTER_CUBIC
                rgb[Yy:Yy + H2, X:X + W2], al[Yy:Yy + H2, X:X + W2], nor[Yy:Yy + H2, X:X + W2] = cv2.resize(src, (W2, H2), interpolation=f), cv2.resize(g.astype(np.float32), (W2, H2), interpolation=f), [0, 0, 1]
                spots[key], X, row = (X, Yy, W2 / bw, H2 / bh), X + W2 + 4, max(row, H2)
            u, v_, kx, ky = spots[key]
            tt = np.stack([(u + ((pg[:, 0] - x0) * kx).clip(.5, None)) / w, (v_ + ((pg[:, 1] - y0) * ky).clip(.5, None)) / h], 1)
            cc = np.asarray(e['c'], float) if 'c' in e else shade(p, n_)
            at = np.array(e.get('at', (0, s.floor, 0)), float)
            groups.setdefault(e.get('part', 'main'), []).append(dict(p=p - at + [0, s.floor, 0] if 'at' in e else p, n=n_, t=np.c_[tt, np.zeros((len(p), 2))], i=i, c=cc, free='at' in e))
        rgba = np.concatenate([rgb, (.5 + .5 * al)[..., None]], 2)
        base = os.path.join(ROOT, 'art/prop/stand_' + s.name)
        Image.fromarray((rgba.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(base + '.webp', quality=86, alpha_quality=88, method=6, exact=True)
        Image.fromarray(((nor * .5 + .5).clip(0, 1) * 255 + .5).astype(np.uint8)).resize((w * 3 // 4, h * 3 // 4), Image.LANCZOS).save(base + '_n.webp', quality=88, method=6)
        done = {}
        for part, all_ in groups.items():
            k = 0
            for m in all_:
                m['p'], m['n'] = out3(m['p']), turn(m['n'])
                if not m.get('free'):
                    m['c'] = m['c'] * (1 - sink + sink * ss(-.1, .5, m['p'][:, 1]))
                # whichever way round agrees with the light
                a_, b_, c_ = (m['p'][m['i'][:, j]] for j in range(3))
                wrong = (np.cross(b_ - a_, c_ - a_) * m['n'][m['i']].sum(1)).sum(1) < 0
                m['i'] = np.where(wrong[:, None], m['i'][:, [0, 2, 1]], m['i'])
                m['i'], k = m['i'] + k, k + len(m['p'])
            m = {q: np.concatenate([o[q] for o in all_]) for q in ('p', 'n', 't', 'i', 'c')}
            done[part] = dict(p=m['p'].round(5).ravel().tolist(), n=m['n'].round(4).ravel().tolist(), c=np.repeat(m['c'].round(4), 3).tolist(), t=m['t'].round(6).clip(0, 1).ravel().tolist(), i=m['i'].ravel().tolist())
        for e in extras:
            if e.get('part') and 'at' in e:
                done[e['part']]['at'] = [round(float(v), 4) for v in out3(np.array([e['at']], float))[0]]
        with open(tmp + '/parts.json', 'w') as f:
            json.dump(done, f)
        subprocess.run(['node', os.path.join(HERE, 'stand.mjs'), s.name, tmp], check=True)


# ---------- meshes for extras, in pixels ----------
def tube(pts, r, n=6, close=False, cap=True, square=None):
    """a bent round bar through pts. r: a number or one for each point"""
    P = np.asarray(pts, float)
    m = len(P)
    r = np.broadcast_to(np.asarray(r, float), (m,))
    D = np.roll(P, -1, 0) - np.roll(P, 1, 0) if close else np.gradient(P, axis=0)
    D /= np.linalg.norm(D, axis=1, keepdims=True) + 1e-9
    up = np.array([0, 0, 1.]) if abs(D[0, 2]) < .9 else np.array([0, 1., 0])
    p, nn = [], []
    for i in range(m):
        up = up - D[i] * (up @ D[i])
        up /= np.linalg.norm(up)
        B = np.cross(D[i], up)
        t = np.arange(n + 1) / n * 2 * np.pi + np.pi / n
        e = np.cos(t)[:, None] * up + np.sin(t)[:, None] * B
        p.append(P[i] + e * r[i]), nn.append(e)
    idx = []
    for i in range(m if close else m - 1):
        a, b = i * (n + 1), ((i + 1) % m) * (n + 1)
        for k in range(n):
            idx += [[a + k, b + k + 1, a + k + 1], [a + k, b + k, b + k + 1]]
    p, nn = np.concatenate(p), np.concatenate(nn)
    if cap and not close:
        for e, s_ in ((0, -1), (m - 1, 1)):
            o = len(p)
            ring = p[e * (n + 1):e * (n + 1) + n]
            p, nn = np.concatenate([p, ring]), np.concatenate([nn, np.tile(D[e] * s_, (n, 1))])
            idx += [[o, o + k, o + k + 1] for k in range(1, n - 1)]
    return dict(p=p, n=nn, i=np.array(idx))


def plate(outline, z, thick, holes=()):
    """a flat outline [(x, Y) ...] cut from a sheet `thick` deep that faces the front, its middle at z (a number, or (x, Y) => z)"""
    from scipy.spatial import Delaunay
    loops = [np.asarray(outline, float)] + [np.asarray(h, float) for h in holes]
    pts = np.concatenate(loops)
    tri = Delaunay(pts).simplices
    mid = pts[tri].mean(1).astype(np.float32)
    inside = lambda l, q: cv2.pointPolygonTest(l.astype(np.float32).reshape(-1, 1, 2), (float(q[0]), float(q[1])), False) >= 0
    tri = np.array([t for t, q in zip(tri, mid) if inside(loops[0], q) and not any(inside(l, q) for l in loops[1:])])
    zf = np.array([z(*q) for q in pts]) if callable(z) else np.full(len(pts), float(z))
    p, n, i, k = [], [], [], 0
    for d in (1, -1):
        p.append(np.c_[pts, zf + d * thick / 2]), n.append(np.tile([0, 0, d], (len(pts), 1))), i.append(tri + k)
        k += len(pts)
    o = 0
    for l in loops:
        m = len(l)
        for a in range(m):
            b = (a + 1) % m
            e = l[b] - l[a]
            nn = np.array([e[1], -e[0], 0]) / (np.hypot(*e) + 1e-9)
            t = (l[a] + l[b]) / 2 + nn[:2] * .5
            if inside(loops[0], t) and not any(inside(h, t) for h in loops[1:]):
                nn = -nn
            za, zb = zf[o + a], zf[o + b]
            p.append([[*l[a], za - thick / 2], [*l[b], zb - thick / 2], [*l[b], zb + thick / 2], [*l[a], za + thick / 2]])
            n.append(np.tile(nn, (4, 1))), i.append(np.array([[0, 1, 2], [0, 2, 3]]) + k)
            k += 4
        o += m
    return dict(p=np.concatenate(p), n=np.concatenate(n).astype(float), i=np.concatenate(i))


def turned(rows, cx, cz, n=14):
    """something round, turned on a lathe: rows (Y, radius) from its top down, about an upright line through (cx, cz)"""
    R = np.asarray(rows, float)
    t = np.arange(n + 1) / n * 2 * np.pi
    d = np.gradient(R, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    p = np.stack([cx + R[:, 1, None] * np.sin(t), np.repeat(R[:, :1], n + 1, 1), cz + R[:, 1, None] * np.cos(t)], -1).reshape(-1, 3)
    nn = np.stack([d[:, 0, None] * np.sin(t), np.repeat(-d[:, 1:], n + 1, 1), d[:, 0, None] * np.cos(t)], -1).reshape(-1, 3)
    i = [[a * (n + 1) + k, (a + 1) * (n + 1) + k, (a + 1) * (n + 1) + k + 1] for a in range(len(R) - 1) for k in range(n)]
    i += [[a * (n + 1) + k, (a + 1) * (n + 1) + k + 1, a * (n + 1) + k + 1] for a in range(len(R) - 1) for k in range(n)]
    return dict(p=p, n=nn, i=np.array(i))


def cutout(S, view, region, z, thick, eps=1.2, only=None, least=60):
    """What the painting shows inside `region` (a polygon of page pixels), cut out of a sheet as it is, holes and all: halos, filigree.
    For the front view. only: (rgb) => mask, where the outline is not that of the whole figure. A list of extras."""
    v = S.views[view]
    m = np.zeros(v.sil.shape, np.uint8)
    cv2.fillPoly(m, [np.array(region, np.int32) - v.box[:2]], 1)
    m = (m > 0) & (v.sil if only is None else only(v.rgb))
    cs, tree = cv2.findContours(m.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    ok = lambda c: cv2.contourArea(c) > least
    line = lambda c: cv2.approxPolyDP(c, eps, True)[:, 0].astype(float) + .5 + [v.box[0] - v.mid, v.box[1]]
    for k, c in enumerate(cs):
        if tree[0][k][3] >= 0 or not ok(c) or len(line(c)) < 3:
            continue
        holes = [line(cs[j]) for j in range(len(cs)) if tree[0][j][3] == k and cv2.contourArea(cs[j]) > 7]
        out.append(dict(**plate(line(c), z, thick, [h for h in holes if len(h) > 2]), view=view))
    return out
