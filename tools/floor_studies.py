"""Quiet ground for the Thousand Lamps and the Choir Stair: a square of each that repeats, 6 metres across. Studies for js/court_floor.js, not in the game.
python tools/floor_studies.py  ->  concept-art/realms/lamps-and-choir/floors/lamps.jpg, stair.jpg"""
import os
import numpy as np
from PIL import Image, ImageDraw
from skin_props import ROOT, NIGHT, UMBER, cloud, crack, gilt, lamplight, ramp, rgb, soft

N = 1536  # six metres


def wrapped(draw, k=2):
    """Whatever draw(d, k) paints, going round from edge to edge; 0..1"""
    im = Image.new('L', (3 * N * k // 2, 3 * N * k // 2), 0)
    draw(ImageDraw.Draw(im), k)
    a = np.asarray(im.resize((3 * N // 2, 3 * N // 2), Image.LANCZOS)).astype(np.float32) / 255
    q = N // 4
    out = a[q : q + N, q : q + N].copy()
    out[:, :q] = np.maximum(out[:, :q], a[q : q + N, q + N : 2 * q + N])
    out[:, -q:] = np.maximum(out[:, -q:], a[q : q + N, :q])
    out[:q] = np.maximum(out[:q], a[q + N : 2 * q + N, q : q + N])
    out[-q:] = np.maximum(out[-q:], a[:q, q : q + N])
    return out


def flags(cells, wobble, seam, seed, metric):
    """Which stone each point belongs to, and how far it is from the joint"""
    y, x = np.mgrid[0:N, 0:N].astype(np.float32) / N
    wx, wy = wobble * cloud((N, N), 40, seed) + wobble * 0.3 * cloud((N, N), 8, seed + 1), wobble * cloud((N, N), 40, seed + 2) + wobble * 0.3 * cloud((N, N), 8, seed + 3)
    best, second, who = np.full((N, N), 9.0), np.full((N, N), 9.0), np.zeros((N, N), int)
    for i, (cx, cy) in enumerate(cells):
        dx, dy = (x + wx - cx + 0.5) % 1 - 0.5, (y + wy - cy + 0.5) % 1 - 0.5
        d = metric(dx, dy)
        near = d < best
        second = np.where(near, best, np.minimum(second, d))
        who, best = np.where(near, i, who), np.where(near, d, best)
    return who, (second - best) * N / 2, best


def lamps():
    rng = np.random.default_rng(401)
    cells = [((i + 0.5 * (j % 2) + rng.uniform(-0.24, 0.24)) / 5, (j + rng.uniform(-0.2, 0.2)) / 6) for j in range(6) for i in range(5)]
    who, edge, _ = flags(cells, 0.007, 3, 403, lambda x, y: (np.abs(x) ** 2.6 + np.abs(y * 1.06) ** 2.6) ** (1 / 2.6))
    tone = rng.uniform(-0.085, 0.085, len(cells))[who]
    t = 0.38 + tone + 0.035 * cloud((N, N), 46, 405) + 0.05 * cloud((N, N), 9, 406) + 0.03 * cloud((N, N), 1.2, 407)
    a = ramp(t, *UMBER)
    seam = np.clip(1 - edge / 5.5, 0, 1)
    up = 5 * np.clip(edge / 13, 0, 1) ** 0.6 + 0.7 * cloud((N, N), 14, 408)
    a = a * lamplight(up, 0.32)[..., None] * (1 - 0.62 * seam[..., None])
    # hollows where feet have gone, a little paler; soot in the corners
    a = a * (1 + 0.02 * np.clip(cloud((N, N), 60, 409), -1.5, 1.5))[..., None]
    # a wick channel of dull brass follows one crooked joint here and there, and stops
    chan = np.clip(1 - np.abs(edge - 1.5) / 3.4, 0, 1) * np.clip((cloud((N, N), 70, 411) - 0.75) * 3, 0, 1)
    a = a * (1 - 0.55 * chan[..., None]) + gilt((N, N), 412, ((44, 35, 27), (92, 73, 52), (128, 102, 72))) * 0.55 * chan[..., None]
    q = [p for _ in range(9) for p, _ in crack(rng, rng.uniform(0.3, 1.2) * N, rng.uniform(0.3, 1.2) * N, rng.uniform(0, 6.3), 10, 26, 0.25)]
    m = wrapped(lambda d, k: [d.line([(x * k, y * k) for x, y in p], fill=255, width=round(2.4 * k), joint='curve') for p in q])
    a = a * (1 - 0.5 * m[..., None]) * lamplight(-2 * m, 0.14)[..., None]
    # old wax trodden into the stone: a stain, not a shape
    w = np.clip((cloud((N, N), 34, 415) + 0.3 * cloud((N, N), 6, 416) - 1.5) * 1.6, 0, 1)[..., None] * 0.34
    return a * (1 - w) + rgb(150, 134, 112) * w


def stair():
    rng = np.random.default_rng(421)
    y, x = np.mgrid[0:N, 0:N].astype(np.float32)
    rows = 12
    # long courses, laid like keys: narrow, and never two joints in line
    h = N / rows
    wob = 1.6 * cloud((N, N), 26, 423) + 0.5 * cloud((N, N), 4, 424)
    v = (y + wob) / h
    row = np.floor(v).astype(int) % rows
    start, long_ = rng.uniform(0, 1, rows), 3
    u = (x / N * long_ + start[row] + wob * 0.0009)
    stone = (np.floor(u).astype(int) % long_) + row * long_
    ey, ex = np.minimum(v % 1, 1 - v % 1) * h, np.minimum(u % 1, 1 - u % 1) * N / long_
    edge = np.minimum(ey, ex)
    t = 0.31 + rng.uniform(-0.1, 0.1, rows * long_)[stone] + 0.025 * cloud((N, N), 50, 425) + 0.04 * cloud((N, N), 8, 426) + 0.025 * cloud((N, N), 1.1, 427)
    a = ramp(t, *NIGHT) * lamplight(3.2 * np.clip(edge / 7, 0, 1) ** 0.7 + 0.35 * cloud((N, N), 12, 428), 0.36)[..., None]
    a = a * (1 - 0.55 * np.clip(1 - edge / 3.4, 0, 1))[..., None]
    # a brass line lies in every third joint, worn away in places
    line = np.clip(4.2 - np.abs(ey), 0, 1) * np.isin(np.round(v).astype(int) % rows, (0, 3, 6, 9)) * np.clip((cloud((N, N), 40, 431) + 0.75) * 2.2, 0, 1)
    a = a * (1 - 0.75 * line[..., None]) + gilt((N, N), 432, ((60, 47, 34), (132, 104, 66), (170, 140, 92))) * 0.75 * line[..., None]
    # crumbs of dark glass caught in the joints: blue and violet, never red
    for _ in range(44):
        r = rng.integers(0, rows)
        cx, cy, s = rng.uniform(0, N), r * h + rng.uniform(-9, 9), rng.uniform(4, 9)
        b = rng.uniform(0, 3.14)
        dx, dy = (x - cx + N / 2) % N - N / 2, (y - cy + N / 2) % N - N / 2
        p, q = np.abs(dx * np.cos(b) + dy * np.sin(b)), np.abs(dy * np.cos(b) - dx * np.sin(b))
        m = np.clip(s - np.maximum(p * 0.8 + q * 0.7, q * 1.7), 0, 1)[..., None] * 0.7
        c = [rgb(66, 78, 118), rgb(82, 68, 116), rgb(72, 76, 96)][rng.integers(0, 3)] * rng.uniform(0.85, 1.1)
        a = a * (1 - m) + c * m
    q = [p for _ in range(3) for p, _ in crack(rng, rng.uniform(0.3, 1.2) * N, rng.uniform(0.3, 1.2) * N, rng.uniform(0, 6.3), 9, 28, 0.2)]
    m = wrapped(lambda d, k: [d.line([(X * k, Y * k) for X, Y in p], fill=255, width=round(1.8 * k), joint='curve') for p in q])
    return a * (1 - 0.45 * m[..., None])


if __name__ == '__main__':
    out = ROOT + '/concept-art/realms/lamps-and-choir/floors'
    os.makedirs(out, exist_ok=True)
    for f in (lamps, stair):
        Image.fromarray(np.clip(f(), 0, 255).astype(np.uint8)).save(f'{out}/{f.__name__}.jpg', quality=92)
