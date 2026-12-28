"""The skins of what the gladiator can carry and wear, cut from their turnarounds. Writes art/gear/<name>.webp, tools/gearmaps.json (where each view
lies on its sheet) and tools/<name>.rgb (the sheet again, for the sculptors to read; not kept). Run it before tools/bellringer.mjs, condemned.mjs and answer.mjs:
python tools/gear.py [name ...] (Pillow, numpy).

Places are written in the painting's own pixels, 2720 across, here and in the sculpting scripts alike."""
import json
import os
import sys
import time
import numpy as np
from PIL import Image, ImageFilter
from painted import evened
from shelf import ROOT, grown, reached, spread

MAPS = ROOT + '/tools/gearmaps.json'


def remember(name, entry):
    """One at a time: several skins may be building at once."""
    lock = MAPS + '.lock'
    for n in range(200):
        try:
            os.close(os.open(lock, os.O_CREAT | os.O_EXCL))
            break
        except (FileExistsError, PermissionError):
            time.sleep(0.05)
    else:
        raise RuntimeError(lock + ' has been there for ten seconds: if nothing is building, delete it')
    try:
        old = json.load(open(MAPS)) if os.path.exists(MAPS) else {}
        old[name] = entry
        with open(MAPS + '.new', 'w', newline='\n') as f:
            json.dump(old, f, indent=0, separators=(',', ':'))
        os.replace(MAPS + '.new', MAPS)
    finally:
        os.remove(lock)


class Sheet:
    def __init__(self, name, file, size, even=0.25, night=13, reach=60, lift=1.0, large=1):
        """large: how many times to enlarge a painting that is smaller than the rest, so that places in it are as fine"""
        self.name, self.size = name, size
        source = os.path.join(ROOT, 'concept-art', file)
        if not os.path.isfile(source) and os.path.basename(file).startswith('turnaround_'):
            source = os.path.join(ROOT, 'art', 'turnarounds', os.path.basename(file))
        im = Image.open(source).convert('RGB')
        if large != 1:
            im = im.resize((im.width * large, im.height * large), Image.LANCZOS)
        self.raw = np.asarray(im).astype(np.float32)
        back = np.median(np.concatenate([self.raw[:, :24], self.raw[:, -24:]], 1), 1)
        dark = np.abs(self.raw - back[:, None]).max(2) < night
        edge = np.zeros_like(dark)
        edge[[2, -3]] = True
        self.night = reached(dark, edge)
        self.art = np.clip(np.asarray(evened(im, reach, even)).astype(np.float32) * lift, 0, 255)
        self.px = np.zeros((size[1], size[0], 3), np.float32)
        self.box = {}

    def put(self, key, box, at, scale=1.0, art=None, shrink=2, fix=None):
        """box: left, top, right, bottom in the painting; at: left and top on the sheet. The night round it is painted over with what is nearest."""
        l, t, r, b = box
        a = spread((self.art if art is None else art)[t:b, l:r], grown(self.night, shrink)[t:b, l:r])
        if fix:
            fix(a, l, t)
        w, h = round((r - l) * scale), round((b - t) * scale)
        assert at[0] + w <= self.size[0] and at[1] + h <= self.size[1], f'{key} does not fit'
        if scale != 1:
            a = np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32)
        self.px[at[1] : at[1] + h, at[0] : at[0] + w] = a
        self.box[key] = [at[0], at[1], w, h, l, t, scale]

    def outline(self, l, r, t, b, step):
        """How far the figure reaches to either side, row by row."""
        rows = []
        for y in range(t, b, step):
            x = np.flatnonzero(~self.night[y, l:r])
            if len(x):
                rows.append([y, int(x[0]) + l, int(x[-1]) + l])
        # only where it turns by more than a pixel and a half, or a slanting edge would come out in steps
        rows = np.array(rows, float)
        keep = {0, len(rows) - 1}

        def split(a, b, k):
            if b - a < 2:
                return
            t = (rows[a + 1 : b, 0] - rows[a, 0]) / (rows[b, 0] - rows[a, 0])
            d = np.abs(rows[a, k] + (rows[b, k] - rows[a, k]) * t - rows[a + 1 : b, k])
            if d.max() > 1.5:
                m = a + 1 + int(d.argmax())
                keep.add(m)
                split(a, m, k)
                split(m, b, k)

        out = []
        for k in (1, 2):
            keep = {0, len(rows) - 1}
            split(0, len(rows) - 1, k)
            out.append([[rows[i, 0], rows[i, k]] for i in sorted(keep)])
        return out

    def iron(self, where, at):
        """What chains are made of from its darkest to its brightest, for links of our own."""
        a = self.raw[where]
        a = a[np.argsort(a @ [0.3, 0.59, 0.11])]
        a = a[int(len(a) * 0.1) : int(len(a) * 0.985)]
        a = a * 0.6 + (a @ [0.3, 0.59, 0.11])[:, None] * 0.4  # the picture has them in a red light
        self.px[at[1] : at[1] + 64, at[0] : at[0] + 16] = np.array([q.mean(0) for q in np.array_split(a, 64)])[:, None]
        self.box['chain'] = [*at, 16, 64, 0, 0, 1]

    def save(self, black=0, **more):
        """black: how much darker its bare steel is laid on him than it was painted, 0..1. Gold keeps its brightness, and what the tools sculpt from stays as it was"""
        os.makedirs(ROOT + '/art/gear', exist_ok=True)
        im = Image.fromarray(np.clip(self.px, 0, 255).astype(np.uint8))
        hue = (self.px.max(2) - self.px.min(2)) / np.maximum(self.px.max(2), 1)
        worn = self.px * (1 - black * np.clip((0.62 - hue) / 0.25, 0, 1))[..., None]
        Image.fromarray(np.clip(worn, 0, 255).astype(np.uint8)).save(f'{ROOT}/art/gear/{self.name}.webp', quality=88, method=4)
        open(f'{ROOT}/tools/{self.name}.rgb', 'wb').write(im.filter(ImageFilter.GaussianBlur(1.4)).tobytes())
        remember(self.name, {'size': self.size, 'box': self.box, **more})
        print(self.name, os.path.getsize(f'{ROOT}/art/gear/{self.name}.webp') // 1024, 'KB')


def path(P, wide, shape):
    """Every place within half of wide from the line through P, [x, y] by [x, y]."""
    yy, xx = np.mgrid[: shape[0], : shape[1]].astype(np.float32)
    d = np.full(shape, 1e9, np.float32)
    for (ax, ay), (bx, by) in zip(P, P[1:]):
        ex, ey = bx - ax, by - ay
        t = np.clip(((xx - ax) * ex + (yy - ay) * ey) / (ex * ex + ey * ey), 0, 1)
        d = np.minimum(d, np.hypot(xx - ax - ex * t, yy - ay - ey * t))
    return d < wide / 2


def healed(a, hole, seed=1):
    """What lies under something that is painted over it: its surroundings run in from every side, with a little of their grain."""
    out = spread(a, hole)
    for r in (48, 32, 20, 12, 8, 5, 3, 2, 2):
        soft = np.asarray(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
        out[hole] = soft[hole]
    grain = np.clip(np.random.default_rng(seed).normal(128, 42, a.shape[:2]), 0, 255).astype(np.uint8)
    grain = np.asarray(Image.fromarray(grain).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32) / 128 - 1
    out[hole] *= 1 + 0.9 * grain[hole][:, None]
    return out


def bellringer():
    S = Sheet('bellringer', 'items/turnaround_sword_bellringer.jpg', [656, 1480], even=0.22)
    S.put('front', (430, 36, 880, 1512), (0, 0))
    S.put('side', (1262, 36, 1458, 1512), (456, 0))
    S.save(blade=S.outline(500, 800, 46, 1012, 2))


# the chains of the Condemned, as they run over him in the picture: tools/condemned.mjs hangs real ones there
OVER = [
    [(440, 425), (462, 440), (480, 462), (505, 483), (525, 493), (562, 493), (590, 481), (615, 462), (640, 440), (672, 405), (700, 378), (738, 350)],
    [(640, 458), (680, 436), (715, 420), (766, 400)],
    [(515, 535), (485, 558), (450, 580), (396, 604)],
    [(575, 535), (610, 560), (650, 583), (696, 604)],
]


def condemned():
    S = Sheet('condemned', 'hero/turnaround_set_condemned.jpg', [1344, 1392], even=0.2)

    def bridge(a, l, t, x0, y0, x1, y1):
        """A band across a leg painted over from what is above it and below."""
        up, dn = a[y0 - t - 5 : y0 - t, x0 - l : x1 - l].mean(0), a[y1 - t : y1 - t + 5, x0 - l : x1 - l].mean(0)
        k = np.linspace(0, 1, y1 - y0)[:, None, None]
        a[y0 - t : y1 - t, x0 - l : x1 - l] = up * (1 - k) + dn * k

    def front(a, l, t):
        hole = np.zeros(a.shape[:2], bool)
        for P in OVER:
            hole |= path([(x - l, y - t) for x, y in P], 27, hole.shape)
        hole[478 - t : 584 - t, 508 - l : 582 - l] = True
        # his other shoulder has no chains over it
        yy, xx = np.nonzero(hole)
        far = xx + l > 650
        a[yy[far], xx[far]] = a[yy[far], 1088 - (xx[far] + l) - l]
        hole[:, 651 - l :] = False
        a[:] = healed(a, hole)
        # the mail behind the strap is as it is on the other side
        a[700 - t : 898 - t, 572 - l : 616 - l] = a[700 - t : 898 - t, 473 - l : 517 - l][:, ::-1]
        for x in (360, 624):
            bridge(a, l, t, x, 1296, x + 104, 1352)

    def side(a, l, t):
        bridge(a, l, t, 1160, 1284, 1292, 1352)

    def back(a, l, t):
        for x in (1722, 1984):
            bridge(a, l, t, x, 1296, x + 124, 1350)

    S.put('front', (286, 80, 802, 1470), (0, 0), fix=front, shrink=4)
    S.put('side', (1108, 80, 1412, 1470), (516, 0), fix=side, shrink=4)
    S.put('lock', (506, 478, 584, 584), (820, 920))
    S.put('strap', (566, 680, 616, 900), (920, 850))
    S.put('back', (1658, 80, 2180, 560), (820, 0))
    S.put('heels', (1720, 1120, 2116, 1470), (820, 480), fix=back)
    S.iron(path(OVER[0][-4:], 9, S.night.shape) | path(OVER[2], 9, S.night.shape), (820, 840))
    S.save()


def answer():
    S = Sheet('answer', 'hero/turnaround_set_condemned.jpg', [336, 1240], even=0.25)
    S.put('front', (2312, 222, 2632, 1452), (0, 0), shrink=3)
    S.iron(path([(2395, 565), (2455, 520), (2512, 478)], 11, S.night.shape) | path([(2400, 620), (2460, 655), (2520, 685)], 11, S.night.shape), (320, 0))
    S.save(blade=S.outline(2316, 2629, 226, 1016, 2))


if __name__ == '__main__':
    for n in sys.argv[1:] or ['bellringer', 'condemned', 'answer']:
        globals()[n]()
