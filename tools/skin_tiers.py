"""The skins of the Gladiator's three own suits, cut from concept-art/hero/turnaround_tier_*.jpg: the pit's, the Duskborn champion's and the eclipse
sovereign's. The faces of the helms and the backs of the hands come from callouts_tier_*.jpg, where they were painted larger. Run it before tools/pit.mjs,
duskborn.mjs and sovereign.mjs: python tools/skin_tiers.py [name ...] (Pillow, numpy)."""
import sys
import numpy as np
from gear import Sheet, healed, path


def suit(name, tier, middle, side, back, size=(2048, 1400), fix={}):
    """The three views beside each other. middle, side and back: the left edge of each"""
    S = Sheet(name, f'hero/turnaround_tier_{tier}.jpg', list(size), even=0.2)
    for key, l, w, x in (('front', middle, 660, 0), ('side', side, 300, 660), ('back', back, 660, 960)):
        S.put(key, (l, 85, l + w, 1475), (x, 0), shrink=3, fix=fix.get(key))
    return S


def close(S, tier, views):
    """Pieces of the callout sheet: name, box, where, scale"""
    Q = Sheet(S.name, f'hero/callouts_tier_{tier}.jpg', S.size, even=0.2)
    for key, box, at, k in views:
        Q.put(key, box, at, k, shrink=3)
    # the hide of a palm is the same for all of them
    P = Q if tier == 'pit' else Sheet(S.name, 'hero/callouts_tier_pit.jpg', S.size, even=0.2)
    P.put('palm', (2075, 1195, 2145, 1265), (1970, 1322), 1)
    for o in {id(Q): Q, id(P): P}.values():
        S.px += o.px
        S.box.update(o.box)


def pit():
    def over(lines, wide):
        def fix(a, l, t):
            hole = np.zeros(a.shape[:2], bool)
            for P in lines:
                hole |= path([(x - l, y - t) for x, y in P], wide, hole.shape)
            a[:] = healed(a, hole)
        return fix
    # his chains hang over him in truth
    S = suit('pit', 'pit', 140, 1200, 1918, fix={
        'front': over([[(408, 474), (440, 505), (478, 540), (520, 572), (560, 598), (608, 620)], [(536, 478), (505, 505), (470, 535), (430, 570), (390, 598), (338, 622)]], 24),
        'back': over([[(2188, 474), (2220, 508), (2250, 535), (2290, 570), (2340, 605), (2392, 626)], [(2304, 474), (2280, 505), (2248, 535), (2200, 575), (2150, 606), (2108, 622)]], 24)})
    close(S, 'pit', [('helm', (90, 85, 800, 860), (1624, 0), 0.59), ('hand', (112, 850, 920, 1465), (1624, 462), 0.52), ('guard', (2140, 110, 2640, 660), (1624, 786), 0.8), ('hide', (1950, 130, 2210, 330), (1624, 1230), 0.8)])
    # his mail was painted too small to cut any out of: it is the champion's
    M = Sheet('pit', 'hero/turnaround_tier_duskborn.jpg', S.size, even=0.2)
    M.put('mail', (2293, 797, 2421, 885), (1836, 1232), 1, shrink=0)
    S.px += M.px
    S.box.update(M.box)
    S.iron(path([(408, 474), (440, 505), (478, 540), (520, 572), (560, 598), (608, 620)], 9, S.night.shape), (2030, 786))
    S.save(black=0.15)


def duskborn():
    S = suit('duskborn', 'duskborn', 66, 1175, 2027)
    close(S, 'duskborn', [('helm', (92, 376, 530, 1092), (1624, 0), 0.95), ('hand', (1950, 445, 2270, 1072), (1624, 690), 0.95)])
    S.save(black=0.28)


def sovereign():
    S = suit('sovereign', 'eclipse', 88, 1182, 1968)
    close(S, 'eclipse', [('helm', (100, 340, 502, 1000), (1624, 0), 1), ('hand', (2036, 424, 2316, 1126), (1624, 670), 0.95)])
    S.save(black=0.28)


if __name__ == '__main__':
    for n in sys.argv[1:] or ['pit', 'duskborn', 'sovereign']:
        globals()[n]()
