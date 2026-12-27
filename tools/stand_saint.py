"""The praying saint, after concept-art/props/turnaround_statue_saint.jpg: python tools/stand_saint.py [look out.jpg]"""
import sys
import numpy as np
from weeper import tab
from statue_kit import BACK, FRONT, LEFT, Statue, View, cutout, ell, limb, rot, smax, smin, ss, tube, turned

S = Statue('saint', 'concept-art/props/turnaround_statue_saint.jpg', floor=1425, tall_px=1200, tall=2.15, views=dict(
    front=View(FRONT, (150, 60, 490, 1390), 388),
    side=View(LEFT, (810, 60, 490, 1390), 1050, twin=True),
    back=View(BACK, (1420, 60, 490, 1390), 1665)))
r = lambda a: np.sqrt((np.asarray(a) ** 2).sum(0))


def oval(x, z, a, front, back):
    """an egg lying flat: a wide, front and back deep. Roughly how far outside it"""
    c = np.where(z > 0, front, back)
    k = np.sqrt((x / a) ** 2 + (z / c) ** 2) + 1e-6
    return (k - 1) * np.minimum(a, c) * .95


def saint(x, Y, z):
    s = np.abs(x)
    # the dress
    a = tab(Y, (400, 70), (450, 100), (520, 118), (620, 128), (730, 118), (820, 130), (1000, 148), (1200, 160), (1330, 178), (1400, 205))
    f = tab(Y, (400, 75), (450, 92), (520, 105), (580, 118), (700, 128), (740, 130), (900, 138), (1200, 145), (1330, 150), (1400, 175))
    dress = smax(oval(x, z, a, f, 100), 440 - Y, 20)
    dress = smin(dress, ell(x, Y, z, (68, 1040, 100), (52, 110, 52)), 40)  # the knee she stands easy on
    # the mantle, from the crown of her hood to the floor behind her; open before her
    A = tab(Y, (225, 5), (240, 40), (265, 58), (300, 68), (350, 80), (400, 98), (440, 138), (500, 168), (560, 200), (620, 206), (700, 216), (820, 212), (950, 205), (1100, 200), (1250, 188), (1330, 190), (1400, 200), soft=8)
    B = tab(Y, (225, 5), (240, 25), (265, 38), (300, 45), (350, 62), (400, 74), (450, 100), (560, 122), (680, 134), (720, 122), (1000, 128), (1200, 150), (1300, 180), (1400, 228), soft=8)
    Fz = tab(Y, (225, 40), (250, 95), (290, 132), (320, 128), (400, 92), (450, 105), (500, 112), (560, 120), (700, 100), (1000, 80), (1300, 70), soft=8)
    mantle = oval(x, z, A, Fz, B)
    inner = oval(x, z, A - 34, Fz + 30, B - 34)
    edge = tab(Y, (225, 200), (300, 200), (440, 200), (600, 200), (640, 110), (760, 70), (900, 62), (1000, 80), (1150, 35), (1290, -60), (1420, -160), soft=14)  # how far forward it comes
    hole = smax(np.sqrt(np.maximum(s / tab(Y, (270, 30), (300, 56), (350, 60), (400, 62), (450, 72), (500, 90), (560, 150), (590, 180)), 0) ** 2) * 60 - 60, 283 - Y, 14)  # her face looks out of it
    opened = smax(hole, 10 - z, 10)
    mantle = smax(mantle, -np.maximum(inner, 470 - Y), 5)  # her hood is full of her head
    mantle = smax(smax(mantle, -opened, 8), z - edge, 8)
    mantle = smax(mantle, 222 - Y, 4)
    # her head and throat
    head = ell(x, Y, z, (0, 335, 48), (52, 80, 66))
    head = smin(head, ell(x, Y, z, (0, 385, 78), (30, 28, 26)), 22)
    head = smin(head, limb(x, Y, z, (0, 338, 110), (0, 362, 118), 5, 10), 10)
    head = smin(head, ell(x, Y, z, (0, 389, 101), (16, 7, 8)), 6)
    head = smin(head, ell(x, Y, z, (0, 332, 56), (54, 17, 62)), 6)
    neck = limb(x, Y, z, (0, 380, 20), (0, 470, 15), 48, 86)
    # sleeves: down to the elbow, forward to the wrist, and the wide cuff hanging from it
    sl = smin(limb(s, Y, z, (128, 540, 5), (152, 680, 25), 58, 62), limb(s, Y, z, (150, 690, 30), (84, 640, 120), 56, 36), 30)
    cuff = smax(ell(s, Y, z, (118, 730, 66), (48, 92, 50), rot(0, 0, -.12)), 610 - Y, 20)
    sl = smin(sl, cuff, 26)
    # her hands, fingertips together
    palm = limb(s, Y, z, (62, 628, 142), (34, 578, 176), 23, 21)
    hand = smin(palm, limb(s, Y, z, (30, 575, 178), (6, 532, 200), 17, 9), 10)
    hand = smin(hand, limb(s, Y, z, (42, 590, 160), (12, 556, 166), 9, 6), 6)
    # bare feet
    feet = np.minimum(smax(ell(x, Y, z, (-68, 1412, 130), (32, 22, 62)), Y - 1426, 4), smax(ell(x, Y, z, (152, 1408, 100), (32, 22, 52), rot(0, .5, 0)), Y - 1426, 4))
    hem = ell(x, Y, z, (0, 1405, -20), (226, 26, 190))
    d = smin(dress, hem, 60)
    d = smin(d, np.minimum(head, neck), 6)
    d = smin(d, sl, 10)
    d = np.minimum(d, mantle)
    d = np.minimum(d, np.minimum(hand, feet))
    return smax(d, Y - 1424, 3)


def extras():
    out = cutout(S, 'front', [(150, 60), (640, 60), (640, 430), (505, 420), (482, 352), (468, 290), (450, 236), (388, 206), (326, 236), (308, 290), (296, 352), (270, 430), (150, 430)], -46, 8)
    c = turned([(632, 3), (640, 8), (652, 9), (662, 15), (672, 13), (682, 24), (700, 38), (714, 47), (724, 47), (738, 42), (756, 32), (766, 17), (780, 11), (790, 17), (800, 24), (814, 33), (822, 35), (824, 0)], -8, 152, 14)
    out.append(dict(**c, view='front', size=1.2))
    for sx in (-1, 1):
        out.append(dict(**tube([(-8 + sx * 46, 716, 152), (-8 + sx * 34, 650, 158), (sx * 14, 585, 172)], 3.2, 4), view='front'))
    out.append(dict(**tube([(-6, 634, 152), (-4, 560, 178)], 3, 4), view='front'))
    out.append(dict(**tube([(-6, 824, 152), (-6, 930, 152)], 7, 5), view='front'))
    out.append(dict(**turned([(918, 3), (936, 16), (950, 9), (972, 1)], -6, 152, 6), view='front'))
    return out


# what hangs before her in the painting is made by hand, and hides what is behind it
S.views['front'].hide = [[(322, 640), (458, 640), (458, 760), (425, 840), (408, 980), (362, 980), (352, 840), (318, 760)]]
S.views['side'].hide = [[(820, 625), (905, 625), (925, 760), (900, 835), (890, 980), (860, 980), (820, 780)]]
for v in S.views.values():
    v.open(S.page)

if __name__ == '__main__':
    if sys.argv[1:2] == ['look']:
        S.look(saint, sys.argv[2])
    else:
        S.bake(saint, (-240, 205, -245), (240, 1436, 225), cell=2., tris=9000, sheet=(1536, 1024), body=(1080, 1024), extras=extras(),
               care=lambda P, N: 1 + 2.5 * (r([P[:, 0] / 62, (P[:, 1] - 350) / 75]) < 1) * (P[:, 2] > 60))  # her face is looked at hardest
