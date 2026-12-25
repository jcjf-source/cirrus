"""Cuts art/ui/ out of the painted sheets in concept-art/. Only needed when a sheet changes: python tools/uikit.py (needs Pillow)."""
import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SHEET = Image.open(ROOT + '/concept-art/ui/ui_02_skill_icons_and_ui_kit.png').convert('RGB')
OUT = ROOT + '/art/ui/'
os.makedirs(OUT, exist_ok=True)


def save(im, name, w, q=86):
    im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im.save(OUT + name + '.webp', quality=q, alpha_quality=90, method=6)


def clear(im, lo=20, hi=58):
    """The sheet's own near-black becomes see-through: the brighter the paint, the more solid it is."""
    r, g, b = im.split()
    a = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: max(0, min(255, round((v - lo) * 255 / (hi - lo)))))
    out = im.convert('RGBA')
    out.putalpha(a)
    return out


def hole(im, inset, cut, soft=2, shade=None):
    """Takes out the middle: an octagon, inset from the edge, its corners cut off so that the scrollwork there stays."""
    w, h = im.size
    m = Image.new('L', im.size, 0)
    i, c = inset, inset + cut
    ImageDraw.Draw(m).polygon([(c, i), (w - c, i), (w - i, c), (w - i, h - c), (w - c, h - i), (c, h - i), (i, h - c), (i, c)], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(soft))
    if shade is not None:  # darken it, instead of cutting it out
        rgb = Image.composite(im.convert('RGB').point(lambda v: round(v * shade)), im.convert('RGB'), m)
        out = rgb.convert('RGBA')
        out.putalpha(im.getchannel('A'))
        return out
    im.putalpha(ImageChops.subtract(im.getchannel('A'), m))
    return im


# the eight skills, in the order of the bar
XS = [71, 397, 724, 1050, 1377, 1704, 2030, 2357]
icons = [SHEET.crop((x, 176, x + 292, 468)) for x in XS]
for name, im in zip(['fissure', 'whirl', 'leap', 'chain', 'roar', 'night', 'dodge', 'flask'], icons):
    save(im, name, 192)

# the plain swing has no picture on the sheet: the flamberge from the sheet of swords, in the same border
swords = Image.open(ROOT + '/concept-art/items/sheet_01_greatswords_and_mythics.png').convert('RGB')
blade = swords.crop((1070, 85, 1650, 800))
blade.paste((13, 12, 17), (470, 560, 580, 715))  # the next sword's pommel
k = 288 / blade.height
blade = blade.resize((round(blade.width * k), 288), Image.LANCZOS).point(lambda v: min(255, round(max(0, v - 16) * 1.55)))
glow = Image.new('L', (292, 292), 0)
ImageDraw.Draw(glow).ellipse((60, 70, 232, 226), fill=255)
glow = glow.filter(ImageFilter.GaussianBlur(44))
face = Image.composite(Image.new('RGB', (292, 292), (104, 50, 26)), Image.new('RGB', (292, 292), (14, 10, 13)), glow)
sweep = Image.new('L', (292, 292), 0)
ImageDraw.Draw(sweep).arc((26, 34, 300, 308), 172, 292, fill=235, width=17)
sweep = ImageChops.lighter(sweep.filter(ImageFilter.GaussianBlur(7)), sweep.filter(ImageFilter.GaussianBlur(2)).point(lambda v: v // 2))
face = ImageChops.screen(face, Image.merge('RGB', (sweep, sweep.point(lambda v: v * 5 // 9), sweep.point(lambda v: v // 6))))
solid = blade.convert('L').point(lambda v: min(255, v * 9)).filter(ImageFilter.MedianFilter(5))
face.paste(blade, ((292 - blade.width) // 2, 2), solid)
m = Image.new('L', (292, 292), 0)
i, c = 14, 34
ImageDraw.Draw(m).polygon([(c, i), (292 - c, i), (292 - i, c), (292 - i, 292 - c), (292 - c, 292 - i), (c, 292 - i), (i, 292 - c), (i, c)], fill=255)
save(Image.composite(face, icons[7], m.filter(ImageFilter.GaussianBlur(1))), 'attack', 256)

# a frame for each rarity. All are cut to the same square, a little wider than the metal, so that gems and glow have room
for name, (cx, cy) in dict(r0=(267, 828), r1=(659, 828), r2=(267, 1222), r3=(659, 1222)).items():
    f = clear(SHEET.crop((cx - 174, cy - 174, cx + 174, cy + 174)))
    save(hole(f, 38, 30, shade=0.13) if name == 'r0' else f, 'frame-' + name, 160, 84)

# the ruler's bar, the sun round the level, black marble
boss = clear(SHEET.crop((905, 632, 1991, 898)))
save(boss, 'boss', 720, 82)
save(clear(SHEET.crop((2255, 992, 2667, 1408))), 'sun', 180, 82)
stone = SHEET.crop((1610, 1010, 2130, 1330))
save(stone.filter(ImageFilter.GaussianBlur(0.6)), 'marble', 520, 72)
