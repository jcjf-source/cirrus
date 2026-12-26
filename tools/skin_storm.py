"""More skins for tools/gear.py's kind of sheet: the Headsman's Argument and the Moonhook, and the Regalia of the Storm. Each sword also leaves
tools/<name>.sil, where in its front view there is any of it (not kept), for the sculptor to find how far inside its edge a place lies.
python tools/skin_storm.py [headsman moonhook storm]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from gear import ROOT, Sheet, path
from shelf import opened


def cut(S, l, t, r, b):
    """Where there is any of it, for the sculptor; what is there comes to 255."""
    on = opened(~S.night, 1)[t:b, l:r]
    open(f'{ROOT}/tools/{S.name}.sil', 'wb').write((on * 255).astype(np.uint8).tobytes())
    return [l, t, r - l, b - t]


def bare(S, *over):
    """The foot of the blade without the guard that is painted over it: what is above it goes on down. over: (the row it turns at, outlines)"""
    a = S.art.copy()
    for seam, *shapes in over:
        im = Image.new('L', (S.raw.shape[1], S.raw.shape[0]), 0)
        for P in shapes:
            ImageDraw.Draw(im).polygon(P, fill=255)
        w = np.asarray(im.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)[..., None] / 255
        rows = np.arange(a.shape[0])
        up = a[np.where(rows > seam, 2 * seam - rows, rows)]
        a = a * (1 - w) + up * w
    return a


def either(X, P):
    """An outline on the right of the middle, and the same on its left."""
    return [[(X + s * q, y) for q, y in P] for s in (1, -1)]


def lighter(S, k):
    x, y, w, h = S.box['chain'][:4]
    S.px[y : y + h, x : x + w] *= k


def headsman():
    S = Sheet('headsman', 'items/turnaround_sword_headsman.jpg', [712, 1754], even=0.22)
    hook = [(104, 796), (110, 850), (118, 872), (178, 888), (178, 894), (119, 908), (114, 928), (114, 972), (122, 994), (145, 990), (145, 1012), (88, 1012), (96, 972), (96, 928), (92, 907), (80, 893), (94, 877), (100, 838)]
    crown = [(0, 858), (12, 915), (22, 938), (34, 951), (68, 928), (58, 958), (66, 974), (90, 985), (145, 988), (145, 1012), (0, 1012)]
    S.put('front', (96, 66, 646, 1498), (0, 0), art=bare(S, (792, *either(367.5, hook)), (860, *either(367.5, crown))))
    S.put('guard', (96, 790, 646, 1110), (0, 1433))
    S.put('side', (830, 66, 976, 1498), (550, 0))
    S.iron(path([(410, 1165), (425, 1185), (440, 1225), (470, 1265)], 12, S.night.shape) & ~S.night, (696, 0))
    lighter(S, 1.7)
    S.save(sil=cut(S, 180, 60, 556, 1010))


def moonhook():
    S = Sheet('moonhook', 'items/turnaround_sword_moonhook.jpg', [648, 1666], even=0.22)
    peak = [(0, 908), (13, 953), (27, 974), (45, 987), (64, 990), (90, 980), (90, 1012), (0, 1012)]
    S.put('front', (440, 70, 928, 1486), (0, 0), art=bare(S, (908, *either(633, peak))))
    S.put('guard', (440, 855, 828, 1102), (0, 1418))
    S.put('side', (1294, 70, 1432, 1486), (488, 0))
    S.iron(path([(676, 1170), (690, 1210), (706, 1250), (704, 1300)], 12, S.night.shape) & ~S.night, (630, 0))
    lighter(S, 1.7)
    S.save(sil=cut(S, 440, 60, 936, 1010))


def storm():
    # his arms and legs, each from the side it is best seen from; tools/storm.mjs wears them on both
    S = Sheet('storm', 'hero/turnaround_set_storm.jpg', [768, 928], even=0.2)
    S.put('front', (185, 880, 350, 1440), (0, 0), shrink=3)
    S.put('side', (915, 880, 1177, 1440), (166, 0), shrink=3)
    S.put('back', (1493, 1040, 1613, 1430), (429, 0), shrink=3)
    S.put('armF', (90, 540, 252, 902), (0, 562), shrink=3)
    S.put('armS', (926, 548, 1122, 904), (163, 562), shrink=3)
    S.put('armB', (1374, 550, 1518, 900), (360, 562), shrink=3)
    S.put('ring', (2070, 455, 2630, 1075), (550, 0), 0.38)
    S.save()


if __name__ == '__main__':
    for n in sys.argv[1:] or ['headsman', 'moonhook', 'storm']:
        globals()[n]()
