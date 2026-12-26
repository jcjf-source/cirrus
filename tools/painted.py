"""What the painted skins share (saint.py, evensong.py, ignace.py, sorrel.py): taking the light out of a painting, soft noise, and feathers."""
import numpy as np
from PIL import Image, ImageFilter


def evened(im, r=70, k=0.42):
    """Takes out some of the light that is painted in, since the game brings its own."""
    a = np.asarray(im).astype(np.float32)
    l = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[..., None] + 12
    return Image.fromarray(np.clip(a * (l.mean() / l) ** k * 1.12, 0, 255).astype(np.uint8))


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(h, w, cells, seed, wrap=False):
    """Soft value noise; cells = (down, across)"""
    r = np.random.default_rng(seed)
    g = r.random((cells[0], cells[1]))
    g = np.pad(g, ((0, 1), (0, 1)), mode='wrap')
    y, x = np.linspace(0, cells[0], h, endpoint=False), np.linspace(0, cells[1], w, endpoint=False)
    i, j = y.astype(int), x.astype(int)
    f, k = (y - i)[:, None], (x - j)[None, :]
    f, k = f * f * (3 - 2 * f), k * k * (3 - 2 * k)
    a = g[i][:, j] * (1 - k) + g[i][:, j + 1] * k
    b = g[i + 1][:, j] * (1 - k) + g[i + 1][:, j + 1] * k
    return a * (1 - f) + b * f


def feather(w, h, seed, slate, gilt):
    """One feather, root at the top: barbs slant away from the quill, and gold leaf clings to some of them."""
    r = np.random.default_rng(seed)
    v = np.linspace(-1, 1, w)[None, :]
    u = np.linspace(0, 1, h)[:, None]
    q = -0.12 + 0.1 * u  # the quill is nearer the leading edge
    d = np.abs(v - q)
    along = np.clip((u * h + d * w * 1.9) / (h * 1.2), 0, 0.999)
    barb = np.zeros((h, w))
    for n, a in ((60, 0.3), (150, 0.4), (320, 0.3)):
        for s in (0, 1):
            t = r.random(n + 1)
            p = along * n
            i = p.astype(int)
            f = p - i
            barb += a * (t[i] * (1 - f) + t[i + 1] * f) * ((v < q) == bool(s))
    side = np.where(v < q, 1.12, 0.82)
    base = (0.2 + 0.85 * barb) * side * (0.55 + 0.55 * smooth(0.02, 0.4, u)) * (1 - 0.35 * smooth(0.7, 1, u))
    cool, warm = np.array([84, 80, 80.0]), np.array([82, 60, 42.0])
    mixk = np.clip(smooth(0.35, 1, u) * 0.7 + 0.3 * (noise(h, w, (5, 2), seed + 9) - 0.5) + (0.0 if slate else 0.2), 0, 1)[..., None]
    c = (cool * (1 - mixk) + warm * mixk) * base[..., None] * 1.6
    # gold leaf, in drifts, broken up along the barbs
    drift = smooth(0.43, 0.72, noise(h, w, (6, 2), seed + 3) * 0.75 + 0.3 * smooth(0.15, 0.6, u) - 0.25 * smooth(0.82, 1, u) - (1 - gilt) * 0.42)
    fleck = smooth(0.38, 0.85, barb * 0.72 + 0.42 * noise(h, w, (170, 34), seed + 5))
    g = (drift * fleck)[..., None]
    c = c * (1 - g) + np.array([182, 124, 46.0]) * (0.45 + 0.85 * barb)[..., None] * g
    c = c * (1 - 0.75 * smooth(0.8, 1, np.abs(v)))[..., None]  # dark at its edges, so that each lies on the next
    quill = np.exp(-(((v - q) / 0.055) ** 2)) * (1 - 0.8 * u)
    c += quill[..., None] * np.array([92, 82, 72.0])
    c *= (1 - 0.6 * np.exp(-(((v - q - 0.12) / 0.06) ** 2)) * (1 - u))[..., None]
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
