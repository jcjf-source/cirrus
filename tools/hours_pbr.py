#!/usr/bin/env python3
"""Bakes the surfaces of Clock Street: python3 tools/hours_pbr.py [size]

Eight tiles one above another, seamless, each made from a height field, so that colour, relief, polish, metal and shade agree:
  art/prop/hours_colour.webp  colour, as a multiple of the stone's own (half grey leaves it alone)
  art/prop/hours_relief.webp  red, green: slope; blue: roughness
  art/prop/hours_mask.webp    red: how much light reaches the hollows; green: metal; blue: height
Order: marble, limestone, rock, bronze, gold, slate, ornament, copper. js/hours/surface.js reads them."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = int(sys.argv[1]) if len(sys.argv) > 1 else 1024
OUT = Path(__file__).resolve().parent.parent / 'art' / 'prop'
f = np.fft.fftfreq(N) * N
FX, FY = np.meshgrid(f, f)
FR = np.hypot(FX, FY); FR[0, 0] = 1
Y, X = np.mgrid[0:N, 0:N] / N
clamp = lambda a, lo=0, hi=1: np.clip(a, lo, hi)
def step(a, b, x): t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def unit(a): lo, hi = np.percentile(a, [0.5, 99.5]); return clamp((a - lo) / (hi - lo))
def cloud(seed, slope=1.8, lo=1, hi=1e9, sx=1, sy=1):
    """Noise of every size at once, that meets itself at the edges. sx, sy: stretched"""
    r = np.random.default_rng(seed); w = np.fft.fft2(r.standard_normal((N, N))); q = np.hypot(FX * sx, FY * sy); q[0, 0] = 1
    return unit(np.fft.ifft2(w * q ** -slope * (q >= lo) * np.exp(-(q / hi) ** 2)).real)
def blur(a, r): return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * FR * r / N) ** 2)).real
def warp(a, u, v, k):
    x, y = (X + (u - .5) * k) * N, (Y + (v - .5) * k) * N; i, j = np.floor(x).astype(int), np.floor(y).astype(int); s, t = x - i, y - j
    g = lambda p, q: a[(j + q) % N, (i + p) % N]
    return (g(0, 0) * (1 - s) + g(1, 0) * s) * (1 - t) + (g(0, 1) * (1 - s) + g(1, 1) * s) * t
def cells(seed, n, sx=1.0, sy=1.0):
    """Distance to the nearest border between cells, and which cell it is"""
    r = np.random.default_rng(seed); P = r.random((n, 2)); d1 = np.full((N, N), 9.); d2 = d1.copy(); who = np.zeros((N, N), int)
    for i, (px, py) in enumerate(P):
        dx = np.abs(X - px); dy = np.abs(Y - py); d = np.hypot(np.minimum(dx, 1 - dx) * sx, np.minimum(dy, 1 - dy) * sy)
        nearer = d < d1; d2 = np.where(nearer, d1, np.minimum(d2, d)); who = np.where(nearer, i, who); d1 = np.minimum(d1, d)
    return d2 - d1, r.random(n)[who]
def cracks(seed, n, width, k=.09):
    e, _ = cells(seed, n); e = warp(e, cloud(seed + 1, 1.7, 2), cloud(seed + 2, 1.7, 2), k); on = step(.45, .62, cloud(seed + 3, 2, 2, 7)); return (1 - step(0, width, e)) * on
def pits(seed, n, r0, r1):
    r = np.random.default_rng(seed); a = np.zeros((N, N))
    for _ in range(n):
        x, y, q = r.random() * N, r.random() * N, r.uniform(r0, r1) * N / 1024; k = int(q * 1.6) + 2; i = (np.arange(-k, k + 1) + int(x)) % N; j = (np.arange(-k, k + 1) + int(y)) % N
        u, v = np.meshgrid(np.arange(-k, k + 1), np.arange(-k, k + 1)); t = r.random() * 3.14; e = r.uniform(.5, 1); d = np.hypot(u * np.cos(t) + v * np.sin(t), (v * np.cos(t) - u * np.sin(t)) / e) / q
        a[np.ix_(j, i)] = np.maximum(a[np.ix_(j, i)], clamp(1 - d * d) ** .7 * r.uniform(.4, 1))
    return a
def scratches(seed, n, l=.25, lean=None):
    r = np.random.default_rng(seed); k = 2; im = Image.new('L', (N * k, N * k)); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y, a, q = r.random(), r.random(), r.random() * 6.3 if lean is None else lean + r.normal(0, .12), r.uniform(.2, 1) * l; c = int(r.uniform(60, 255))
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1): d.line([((x + ox) * N * k, (y + oy) * N * k), ((x + ox + np.cos(a) * q) * N * k, (y + oy + np.sin(a) * q) * N * k)], fill=c, width=k if r.random() < .8 else 2 * k)
    return np.asarray(im.resize((N, N), Image.LANCZOS)) / 255
mix = lambda a, b, t: a + (b - a) * t
def paint(base, *layers):
    c = np.ones((N, N, 3)) * np.array(base)
    for col, t in layers: c = mix(c, np.array(col), clamp(t)[..., None])
    return c
def tile(h, colour, rough, metal, deep):
    """h in units of the tile's own width"""
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2
    ao = 1.
    for r in (3, 9, 27): ao = ao - clamp((blur(h, r * N / 1024) - h) / deep * (.5 if r < 9 else .42), -.12, .5)
    k = 1.0; q = np.sqrt(1 + (gx * k) ** 2 + (gy * k) ** 2); m = np.broadcast_to(metal, (N, N))
    return clamp(colour), np.dstack([.5 - gx * k / q / 2, .5 - gy * k / q / 2, clamp(np.broadcast_to(rough, (N, N)), .04, 1)]), np.dstack([clamp(ao), clamp(m), unit(h)])

def marble():
    u, v = cloud(1, 1.9, 1), cloud(2, 1.9, 1); big = cloud(3, 2.2, 1, 12)
    vein = lambda s, w, k: np.exp(-(np.abs(warp(cloud(s, 2.3, 1, 9), u, v, k) - .5) / w) ** 1.1)
    v1, v2, v3 = vein(4, .012, .3), vein(5, .022, .42), vein(6, .006, .6); fade = step(.3, .75, cloud(7, 2, 1, 6))
    cr = cracks(11, 4, .0022) * .55; chip = pits(12, 34, 2, 8) * step(.5, .8, cloud(13, 1.5, 2)); fine = cloud(14, .9, 30)
    h = -.0016 * cr - .0011 * chip + .00012 * fine + .0008 * (big - .5) - .00035 * v1 * fade
    c = paint([.5, .495, .482], ([.41, .415, .43], .55 * step(.35, .9, warp(big, u, v, .2))), ([.33, .335, .355], .5 * v1 * fade), ([.4, .395, .4], .4 * v2), ([.5, .37, .19], .55 * v3 * (1 - fade)), ([.55, .545, .53], .5 * step(.6, 1, cloud(15, 1.4, 3))), ([.27, .245, .215], .85 * cr + .4 * chip))
    return tile(h, c, .3 + .16 * big + .13 * fine + .4 * cr + .35 * chip + .1 * step(.5, .9, cloud(16, 1.3, 4)), 0, .0012)
def limestone():
    a, b, fine = cloud(21, 1.6, 2), cloud(22, 2.2, 1, 10), cloud(23, .8, 24); p = pits(24, 900, 1.5, 7) * step(.3, .7, cloud(25, 1.6, 2)); big = pits(26, 40, 9, 26) * step(.45, .8, b); cr = cracks(27, 11, .005)
    tool = scratches(28, 1500, .05, .5); run = cloud(29, 1.8, 1, 60, 1, .07)
    h = .0032 * (a - .5) - .0028 * p - .0045 * big - .003 * cr + .0006 * fine - .0007 * tool
    c = paint([.485, .47, .44], ([.56, .55, .525], .6 * step(.5, .9, a)), ([.4, .385, .36], .6 * step(.45, .95, b)), ([.28, .262, .24], .5 * step(.55, .95, run)), ([.46, .42, .35], .25 * step(.6, .95, cloud(30, 2, 1, 14))), ([.16, .135, .11], .8 * cr + .55 * p + .3 * big))
    return tile(h, c, .74 + .14 * fine + .1 * p, 0, .0032)
def rock():
    u, v = cloud(41, 1.8, 1), cloud(42, 1.8, 1); e, k = cells(43, 26, 1, 2.2); e = warp(e, u, v, .16); k = warp(k, u, v, .16); e2, k2 = cells(44, 130, 1, 1.7); e2 = warp(e2, u, v, .1); k2 = warp(k2, u, v, .1); fine = cloud(45, 1.2, 8); bed = unit(np.sin((Y * 9 + .5 * (u - .5)) * 2 * np.pi) + .8 * cloud(46, 1.6, 3))
    h = .034 * k * step(0, .05, e) + .013 * k2 * step(0, .03, e2) - .012 * (1 - step(0, .02, e)) + .009 * fine + .008 * bed
    dark = 1 - step(0, .028, e); lich = step(.62, .8, cloud(47, 1.5, 3)) * step(.45, .7, unit(h))
    c = paint([.46, .44, .415], ([.59, .56, .51], .7 * k), ([.33, .32, .325], .55 * bed), ([.5, .39, .27], .4 * step(.55, .9, cloud(48, 2, 1, 12))), ([.55, .56, .42], .45 * lich), ([.13, .12, .115], .85 * dark + .5 * (1 - step(0, .012, e2))))
    return tile(h, c, .8 + .14 * fine, 0, .02)
def bronze():
    a, fine = cloud(61, 1.7, 2), cloud(62, .9, 20); dent = pits(63, 420, 4, 20) * .6; s = scratches(64, 420, .22); eat = step(.76, .92, warp(cloud(65, 1.4, 3), a, fine, .06)); bead = pits(66, 1400, 1, 4) * eat
    h = .0011 * (a - .5) - .0016 * dent - .0005 * s + .0011 * eat * fine - .0009 * bead
    c = paint([.5, .47, .43], ([.38, .355, .325], .6 * step(.35, .85, a)), ([.68, .64, .56], .5 * s), ([.33, .4, .36], .75 * eat), ([.41, .5, .45], .5 * eat * fine), ([.12, .1, .09], .6 * bead))
    return tile(h, c, .34 + .2 * a + .14 * fine + .34 * eat - .08 * s, 1 - .85 * eat, .0016)
def gold():
    a, fine = cloud(81, 1.8, 2), cloud(82, .9, 24); ham, k = cells(83, 170); s = scratches(84, 260, .16); worn = step(.8, .95, warp(cloud(85, 1.4, 4), a, fine, .07)) * .6; cr = cracks(86, 40, .004, .05) * .7
    h = -.0022 * np.exp(-(ham * 14) ** 1.2) * .5 + .0007 * (k - .5) + .0002 * fine - .00035 * s - .0011 * worn - .0008 * cr
    c = paint([.52, .505, .48], ([.44, .42, .39], .5 * step(.4, .9, a)), ([.36, .32, .28], .7 * worn), ([.62, .61, .58], .35 * s), ([.2, .13, .08], .6 * cr))
    return tile(h, c, .22 + .14 * a + .1 * fine + .3 * worn + .2 * cr, 1 - .45 * worn, .0014)
def slate():
    a, fine = cloud(101, 1.6, 2), cloud(102, .9, 20); cr = cracks(103, 8, .004); star = (cloud(104, .2, 60) > .992) * 1.
    h = .0014 * (a - .5) + .0003 * fine - .0017 * cr
    return tile(h, paint([.48, .485, .5], ([.33, .335, .36], .6 * a), ([.66, .67, .7], .35 * step(.6, .9, cloud(105, 1.8, 1, 30, .3, 1))), ([.9, .84, .66], .4 * blur(star, .8)), ([.12, .115, .12], .8 * cr)), .3 + .3 * a + .1 * fine + .3 * cr, 0, .0014)
def copper():
    a, fine, run = cloud(121, 1.7, 2), cloud(122, .9, 20), cloud(123, 1.7, 1, 80, 1, .05); bare = step(.7, .86, warp(cloud(124, 1.5, 2), a, fine, .05)); lap = (X * 4) % 1; seam = np.exp(-((np.minimum(lap, 1 - lap)) / .035) ** 2)
    h = .009 * seam + .0015 * (a - .5) + .0005 * fine
    return tile(h, paint([.49, .5, .49], ([.62, .67, .63], .6 * step(.5, .95, run)), ([.36, .38, .38], .5 * step(.5, .9, a)), ([.42, .42, .41], .5 * bare)), .5 + .2 * a + .14 * fine, .25, .004)
def ornament():
    """Carving in four bands: a running scroll, egg and dart, a key, and leaves standing up"""
    k = 3; S = N * k; im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im); B = S // 4
    def line(P, w, c=255):
        for ox in (-S, 0, S): Q = [(x + ox, y) for x, y in P]; d.line(Q, fill=c, width=int(w), joint='curve'); [d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=c) for x, y in Q[::max(1, len(Q) // 60)]]
    def blob(P, c=255):
        for ox in (-S, 0, S): d.polygon([(x + ox, y) for x, y in P], fill=c)
    def curl(x, y, r, s, turns=1.55, a0=0.): return [(x + np.cos(a0 + s * t) * r * (1 - t / (turns * 6.4)) , y + np.sin(a0 + s * t) * r * (1 - t / (turns * 6.4))) for t in np.linspace(0, turns * 6.2, 90)]
    leafy = lambda x, y, a, l, w: [(x + np.cos(a) * l * t - np.sin(a) * w * q * np.sin(np.pi * t ** .8), y + np.sin(a) * l * t + np.cos(a) * w * q * np.sin(np.pi * t ** .8)) for q, T in ((1, np.linspace(0, 1, 14)), (-1, np.linspace(1, 0, 14))) for t in T]
    n = 4; p = S / n # the scroll
    for i in range(n):
        x, s = (i + .5) * p, 1 if i % 2 else -1; y = B / 2; line(curl(x, y, B * .33, s, 1.5, -s * 1.57 + 3.14159), B * .06); blob(curl(x, y, B * .085, 1, .99)[:80])
        line([(x + (t - .5) * p * 1.05 + p / 2, y + s * np.cos(t * 3.1416) * B * .33) for t in np.linspace(0, 1, 40)], B * .065)
        for a, l in ((.6, .3), (1.5, .24), (2.5, .3)): blob(leafy(x + p / 2, y, s * a - 1.57 * (1 - s), B * l, B * .075), 215)
        for a in np.linspace(0, 6.28, 9)[:-1]: blob(leafy(x, y, a, B * .19, B * .036), 200)
    n = 12; p = S / n # egg and dart
    for i in range(n):
        x, y = (i + .5) * p, B * 1.5
        for ox in (-S, 0, S): d.ellipse([x + ox - p * .4, y - B * .42, x + ox + p * .4, y + B * .36], fill=130); d.ellipse([x + ox - p * .32, y - B * .4, x + ox + p * .32, y + B * .29], fill=0); d.ellipse([x + ox - p * .25, y - B * .36, x + ox + p * .25, y + B * .24], fill=255)
        blob([(i * p - p * .05, y - B * .38), (i * p + p * .05, y - B * .38), (i * p + p * .09, y + B * .1), (i * p, y + B * .4), (i * p - p * .09, y + B * .1)], 220)
    n = 6; p = S / n; w = B * .085 # the key
    for i in range(n):
        x, y = i * p, B * 2.5; q = lambda a, b: (x + a * p, y + b * B); line([q(0, .32), q(0, -.32), q(.78, -.32), q(.78, .14), q(.38, .14), q(.38, -.08), q(.56, -.08)], w); line([q(0, .32), q(1, .32)], w)
    n = 8; p = S / n # the leaves
    for i in range(n):
        x, y = (i + .5) * p, B * 3.96
        for a, l, c in ((0, .86, 255), (.5, .66, 205), (-.5, .66, 205), (.95, .44, 165), (-.95, .44, 165)): blob(leafy(x, y, a - 1.5708, B * l, B * .12), c)
        line([(x, y), (x, y - B * .72)], B * .02, 120); blob(leafy(i * p, y, -1.5708, B * .55, B * .07), 150)
    for b in range(5): d.rectangle([0, b * B - B * .035, S, b * B + B * .035], fill=235)
    raw = np.asarray(im.resize((N, N), Image.LANCZOS)) / 255; g = N / 1024; r = sum(blur(raw, q * g) * t for q, t in ((.8, .25), (2.5, .3), (6, .45))) ; up = step(.2, .62, r)
    a, fine = cloud(141, 1.6, 2), cloud(142, .9, 20); chip = pits(143, 200, 3, 9) * step(.5, .8, a)
    h = .017 * r * (1 - .25 * chip) + .0008 * (a - .5) + .0002 * fine; gilt = up * (1 - step(.62, .8, cloud(144, 1.5, 3)) * .85)
    # the ground is stone, and what stands out of it was gilded once
    c = paint([.47, .455, .43], ([.36, .33, .29], .5 * a), ([.17, .14, .11], .8 * (1 - step(0, .3, r)) * step(.02, .2, blur(raw, 9 * g))), ([.56, .42, .2], gilt)); return tile(h, c, mix(.62 + .15 * fine, .27 + .14 * a, gilt), gilt, .009)

T = [t() for t in (marble, limestone, rock, bronze, gold, slate, ornament, copper)]
for i, (name, q) in enumerate((('colour', 86), ('relief', 88), ('mask', 82))):
    im = Image.fromarray((np.concatenate([t[i] for t in T]) * 255 + .5).astype(np.uint8)); im.save(OUT / f'hours_{name}.webp', quality=q, method=6); print(name, im.size, (OUT / f'hours_{name}.webp').stat().st_size // 1024, 'KB')
