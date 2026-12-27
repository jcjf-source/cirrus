"""What tools/skin_weeper.py needs to look at a sculpture and at a painting of it: fields sampled where they matter, pictures of
them from any side, triangles laid out on a sheet, and relief read off painted light."""
import sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import cv2
from scipy.ndimage import map_coordinates, distance_transform_edt as edt
from scipy.optimize import minimize

pool = ThreadPoolExecutor(12)


def par(F, x, y, z, n=60000):
    x, y, z = (np.ascontiguousarray(v, np.float32).ravel() for v in (x, y, z))
    if len(x) <= n:
        return np.asarray(F(x, y, z), np.float32)
    return np.concatenate(list(pool.map(lambda i: np.asarray(F(x[i:i + n], y[i:i + n], z[i:i + n]), np.float32), range(0, len(x), n))))


class Vol:
    """a field kept in a box of small cells, worked out finely only near its surface"""

    def __init__(s, F, lo, hi, c, k=4, slack=1.5):
        s.lo, s.c = np.array(lo, float), c
        m = [int(np.ceil((h - l) / c / k)) * k + 1 for l, h in zip(lo, hi)]
        g = np.meshgrid(*[l + np.arange(0, n, k) * c for l, n in zip(lo, m)], indexing='ij')
        A = par(F, *g).reshape(g[0].shape)
        for a in range(3):
            t = np.arange(m[a]) / k
            i = np.minimum(t.astype(int), A.shape[a] - 2)
            sh = [1, 1, 1]
            sh[a] = -1
            f = (t - i).astype(np.float32).reshape(sh)
            A = np.take(A, i, a) * (1 - f) + np.take(A, i + 1, a) * f
        s.v = A
        near = np.abs(A) < c * k * slack
        s.near = np.nonzero(near)
        s.v[near] = par(F, *s.at(s.near))

    def at(s, i):
        return [np.float32(s.lo[a] + i[a] * s.c) for a in range(3)]

    def __call__(s, x, y, z, n=200000):
        q = [(v - l) / s.c for v, l in zip((x, y, z), s.lo)]
        if len(q[0]) == 0:
            return np.zeros(0, np.float32)
        if len(q[0]) <= n:  # already on a thread of the pool, which must not wait for another
            return map_coordinates(s.v, q, order=1, mode='nearest')
        return np.concatenate(list(pool.map(lambda i: map_coordinates(s.v, [a[i:i + n] for a in q], order=1, mode='nearest'), range(0, len(q[0]), n))))


def slope(F, P, e=1.2):
    E = np.eye(3, dtype=np.float32) * e
    g = np.stack([F(*(P + E[a]).T) - F(*(P - E[a]).T) for a in range(3)], 1)
    return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)


FRONT = dict(right=(1, 0, 0), up=(0, -1, 0), fwd=(0, 0, -1))
SIDE = dict(right=(0, 0, 1), up=(0, -1, 0), fwd=(1, 0, 0))
BACK = dict(right=(-1, 0, 0), up=(0, -1, 0), fwd=(0, 0, 1))


def look(F, c, w, h, right, up, fwd, px=1., far=420, it=80, eps=1.2):
    """where parallel sight lines meet the surface: points, slopes, and which pixels hit it"""
    right, up, fwd, c = (np.array(v, float) for v in (right, up, fwd, c))
    u, v = np.meshgrid((np.arange(w) - w / 2 + .5) * px, (h / 2 - np.arange(h) - .5) * px)
    P = (c + u[..., None] * right + v[..., None] * up - fwd * far).reshape(-1, 3).astype(np.float32)
    t, f, live = np.zeros(len(P), np.float32), fwd.astype(np.float32), np.arange(len(P))
    for _ in range(it):
        q = P[live] + t[live, None] * f
        d = F(q[:, 0], q[:, 1], q[:, 2])
        t[live] += np.clip(d, -6, 60) * .75
        live = live[(np.abs(d) > .1) & (t[live] < 2 * far)]
        if not len(live):
            break
    hit = t < 2 * far
    q = P[hit] + t[hit, None] * f
    return q, slope(F, q, eps), hit.reshape(h, w)


def raster(P, T, w, h):
    """P: (n, 3) across, down, depth. Which triangle each pixel sees, and where in it"""
    zb, ib, bc = np.full((h, w), 1e9), np.full((h, w), -1), np.zeros((h, w, 2))
    A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    ar = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    lo = np.floor(np.minimum(np.minimum(A, B), C)[:, :2] - .5).astype(int).clip(0)
    hi = np.ceil(np.maximum(np.maximum(A, B), C)[:, :2]).astype(int) + 1
    for t in np.nonzero(np.abs(ar) > 1e-9)[0]:
        x0, y0, x1, y1 = lo[t, 0], lo[t, 1], min(hi[t, 0], w), min(hi[t, 1], h)
        if x1 <= x0 or y1 <= y0:
            continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5 - A[t, 0], np.arange(y0, y1) + .5 - A[t, 1])
        v = (X * (C[t, 1] - A[t, 1]) - Y * (C[t, 0] - A[t, 0])) / ar[t]
        u = ((B[t, 0] - A[t, 0]) * Y - (B[t, 1] - A[t, 1]) * X) / ar[t]
        z = A[t, 2] + v * (B[t, 2] - A[t, 2]) + u * (C[t, 2] - A[t, 2])
        s = (slice(y0, y1), slice(x0, x1))
        m = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (z < zb[s])
        zb[s][m], ib[s][m] = z[m], t
        bc[s][m] = np.stack([v, u], 2)[m]
    return zb, ib, np.concatenate([1 - bc.sum(2, keepdims=True), bc], 2)


def nets(v, lo, c):
    """a mesh through the zero of a box of values: one corner for each cell the surface crosses"""
    s = v < 0
    cr = np.zeros(tuple(n - 1 for n in v.shape), np.int8)
    for i in range(2):
        for j in range(2):
            for k in range(2):
                cr += s[i:i + v.shape[0] - 1, j:j + v.shape[1] - 1, k:k + v.shape[2] - 1]
    C = np.nonzero((cr > 0) & (cr < 8))
    n = len(C[0])
    ids = np.full(cr.shape, -1, np.int32)
    ids[C] = np.arange(n)
    acc, cnt = np.zeros((n, 3)), np.zeros(n)
    o = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    val = {q: v[C[0] + q[0], C[1] + q[1], C[2] + q[2]] for q in o}
    for q in o:
        for a in range(3):
            if q[a]:
                continue
            r = tuple(q[b] + (b == a) for b in range(3))
            x, y = val[q], val[r]
            m = (x < 0) != (y < 0)
            t = np.where(m, x / np.where(x == y, 1, x - y), 0)
            p = np.tile(np.array(q, float), (n, 1))
            p[:, a] = t
            acc[m] += p[m]
            cnt[m] += 1
    P = (np.stack(C, 1) + acc / cnt[:, None]) * c + np.array(lo)
    T = []
    for a in range(3):
        b, d = (a + 1) % 3, (a + 2) % 3
        cut = [slice(1, -1)] * 3
        cut[a] = slice(0, -1)
        nxt = list(cut)
        nxt[a] = slice(1, None)
        x, y = s[tuple(cut)], s[tuple(nxt)]
        for way in (True, False):
            I = np.stack(np.nonzero(x & ~y if way else ~x & y), 1)
            for k in range(3):
                if k != a:
                    I[:, k] += 1
            e = np.eye(3, dtype=int)
            q = [ids[tuple((I - w).T)] for w in (e[b] + e[d], e[d], 0 * e[0], e[b])]
            q = np.stack(q if way else q[::-1], 1)
            T += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    T = np.concatenate(T)
    return P, T[(T >= 0).all(1)]


# ---------- relief out of painted light ----------
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s, borderType=cv2.BORDER_CONSTANT)
dx = lambda h: np.pad((h[:, 2:] - h[:, :-2]) / 2, ((0, 0), (1, 1)))
dy = lambda h: np.pad((h[2:] - h[:-2]) / 2, ((1, 1), (0, 0)))
lap = lambda d: cv2.Laplacian(d, cv2.CV_64F, borderType=cv2.BORDER_REFLECT_101)


def dxT(p):
    o, q = np.zeros_like(p), p[:, 1:-1] / 2
    o[:, 2:] += q
    o[:, :-2] -= q
    return o


def dyT(p):
    o, q = np.zeros_like(p), p[1:-1] / 2
    o[2:] += q
    o[:-2] -= q
    return o


WIDE = (3., 10.)  # how wide a hollow has to be to gather shade


def terms(nx, ny, nz):  # soft light from all round, as nine numbers
    return np.stack([np.ones_like(nx), nx, ny, nz, nx * nx - ny * ny, nx * ny, nx * nz, ny * nz, 3 * nz * nz - 1])


def hollow(h, ok, s):
    m = G(ok, s) + 1e-3
    return ok * (G(h * ok, s) / m - h) / s, m


def light(h, ok, L, w):
    """the light the painter had in mind, if the surface is h"""
    p, q = dx(h), dy(h)
    W = np.sqrt(1 + p * p + q * q)
    A = np.concatenate([terms(-p / W, -q / W, 1 / W), np.stack([hollow(h, ok, s)[0] for s in WIDE])]).reshape(9 + len(WIDE), -1)
    k = w.ravel()
    R = np.eye(len(A)) * k.sum() * 3e-4
    R[0, 0] = 0
    c = np.linalg.solve((A * k) @ A.T + R, (A * k) @ L.ravel())
    c[9:] = np.minimum(c[9:], -.25)  # hollows are dark, never bright
    return c, (c[:9] @ A[:9]).reshape(L.shape), (c @ A).reshape(L.shape)


def _carve(h0, ok, L, w, d, lam, lam1, mu, it, rounds):
    ok = ok.astype(float)
    nz = 1 / np.sqrt(1 + dx(G(h0, 2)) ** 2 + dy(G(h0, 2)) ** 2)
    rim = edt(ok)
    w = w * np.clip((nz - .25) / .35, 0, 1) * (rim > 4)
    mu = mu * (1 + 400 * np.clip(1 - rim / 14, 0, 1) ** 2 + 60 * np.clip((.45 - nz) / .3, 0, 1))
    for r in range(rounds):
        c, _, sh = light(G(h0 + d, 1.) if r == 0 else h0 + d, ok, L, w)
        print('   painted light missed by', round(float(np.sqrt((w * (sh - L) ** 2).sum() / w.sum())), 4), flush=True)

        def f(v):
            d = v.reshape(h0.shape)
            h = h0 + d
            p, q = dx(h), dy(h)
            W = np.sqrt(1 + p * p + q * q)
            nx, ny, nz = -p / W, -q / W, 1 / W
            s = c[0] + c[1] * nx + c[2] * ny + c[3] * nz + c[4] * (nx * nx - ny * ny) + c[5] * nx * ny + c[6] * nx * nz + c[7] * ny * nz + c[8] * (3 * nz * nz - 1)
            ms = []
            for k, g in enumerate(WIDE):
                cc, m = hollow(h, ok, g)
                s = s + c[9 + k] * cc
                ms.append(m)
            r = s - L
            wr = w * r
            E = (wr * r).sum()
            gx = c[1] + 2 * c[4] * nx + c[5] * ny + c[6] * nz
            gy = c[2] - 2 * c[4] * ny + c[5] * nx + c[7] * nz
            gz = c[3] + c[6] * nx + c[7] * ny + 6 * c[8] * nz
            o = gx * nx + gy * ny + gz * nz
            g = -dxT(2 * wr * (gx - o * nx) / W) - dyT(2 * wr * (gy - o * ny) / W)
            for k, sg in enumerate(WIDE):
                t = 2 * wr * c[9 + k] * ok / sg
                g += ok * G(t / ms[k], sg) - t
            l, a, b = lap(d), dx(d), dy(d)
            E += lam * (l * l).sum() + lam1 * (a * a + b * b).sum() + (mu * d * d).sum()
            g += 2 * lam * lap(l) + 2 * lam1 * (dxT(a) + dyT(b)) + 2 * mu * d
            return E, g.ravel()
        d = minimize(f, d.ravel(), jac=True, method='L-BFGS-B', options=dict(maxiter=it, maxcor=12)).x.reshape(h0.shape)
    return d


def carve(h0, ok, L, w, levels=2, lam=.05, lam1=.002, mu=6e-5, it=40, rounds=2):
    """what to add to the height h0 so that, softly lit, it looks like the painting L. w: how far to trust each pixel of it"""
    d = None
    for l in range(levels, -1, -1):
        f = 2 ** l
        sz = (h0.shape[1] // f, h0.shape[0] // f)
        rs = lambda a: cv2.resize(a.astype(float), sz, interpolation=cv2.INTER_AREA)
        o = rs(ok) > .99
        d = np.zeros(sz[::-1]) if d is None else cv2.resize(d, sz, interpolation=cv2.INTER_CUBIC) * 2
        d = _carve(rs(h0) / f, o, rs(L), rs(w) * o, d, lam, lam1, mu, it, rounds)
    return d
