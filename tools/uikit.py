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

# the painting behind the main menu: all of it, and for a phone held upright the angel with the sword before her
menu = Image.open(ROOT + '/concept-art/03_dark_baroque_celestial.png').convert('RGB')
save(menu, 'menu', 2400, 80)
save(menu.crop((960, 0, 2180, 1530)), 'menu-tall', 1080, 78)

# ---------- the menu kit: frames, buttons and dividers from one sheet, eighteen small paintings from the other ----------
CHROME = Image.open(ROOT + '/concept-art/ui/ui_03_menu_chrome_kit.jpg').convert('RGB')
SEALS = Image.open(ROOT + '/concept-art/ui/ui_04_menu_glyphs_and_seals.jpg').convert('RGB')


def cut(im, dark=30, mend=0):
    """Takes away the sheet round a piece, and leaves alone whatever is dark inside it."""
    im = im.convert('RGB')
    r, g, b = im.split()
    seen = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > dark else 0)
    w, h = im.size
    for x, y in [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for x in (0, w - 1) for y in range(h)]:
        if seen.getpixel((x, y)) == 0:
            ImageDraw.floodfill(seen, (x, y), 128)
    solid = seen.point(lambda v: 0 if v == 128 else 255)
    if mend:  # close the nicks where the edge itself is as dark as the sheet
        solid = solid.filter(ImageFilter.MaxFilter(mend)).filter(ImageFilter.MinFilter(mend))
    solid = solid.filter(ImageFilter.GaussianBlur(0.7)).point(lambda v: max(0, min(255, (v - 90) * 2)))
    out = clear(im, 24, 70)
    out.putalpha(ImageChops.lighter(solid, out.getchannel('A')))
    return out


def lift(im, k, g):
    """Brighter, the middle tones most: these are looked at far smaller than they were painted."""
    a = im.getchannel('A')
    out = im.convert('RGB').point(lambda v: min(255, round(255 * (v / 255) ** g * k)))
    out.putalpha(a)
    return out


def plate(box, name, q=88, bright=None):
    """A piece that fills its box to the edges and is stretched by its middle: kept at the size it was painted."""
    im = CHROME.crop(box).convert('RGBA')
    w, h = im.size
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).polygon([(4, 1), (w - 5, 1), (w - 2, 4), (w - 2, h - 5), (w - 5, h - 2), (4, h - 2), (1, h - 5), (1, 4)], fill=255)
    im.putalpha(m.filter(ImageFilter.GaussianBlur(0.6)))
    save(lift(im, *bright) if bright else im, name, im.width, q)


# the frame of a panel, without its stone: the rails and the four corners, to be laid over marble of any size
f = CHROME.crop((51, 57, 538, 543))
w, h = f.size
keep = Image.new('L', f.size, 255)
d = ImageDraw.Draw(keep)
d.rectangle((18, 18, w - 19, h - 19), fill=0)
corner = Image.new('L', f.size, 0)
d = ImageDraw.Draw(corner)
for x in (0, w - 114):
    for y in (0, h - 114):
        d.rectangle((x, y, x + 114, y + 114), fill=255)
d.rectangle((56, 56, w - 57, h - 57), fill=0)  # past the scrolls there is only veined stone
r, g, b = f.split()
gold = ImageChops.subtract(r, b).point(lambda v: max(0, min(255, (v - 16) * 9)))  # the scrollwork is yellow, the stone is not
f = f.convert('RGBA')
f.putalpha(ImageChops.lighter(keep, ImageChops.multiply(gold, corner)))
save(f, 'panel', w, 88)

plate((587, 57, 920, 153), 'btn-main', bright=(1.2, 0.76))  # dark letters have to be read on it
plate((587, 179, 920, 265), 'btn-iron')
plate((587, 293, 920, 379), 'btn-quiet')
save(cut(CHROME.crop((586, 404, 1296, 484)), 26), 'divider-sun', 710)
save(clear(CHROME.crop((586, 490, 1296, 568)), 26, 70), 'divider-fleur', 710)
save(cut(CHROME.crop((46, 566, 886, 734))), 'banner', 840)
save(cut(CHROME.crop((906, 590, 1028, 712))), 'wax', 96)
save(cut(CHROME.crop((1054, 602, 1152, 700)), 21, 9), 'close', 98)
save(clear(CHROME.crop((1182, 594, 1294, 706)), 26, 70), 'tab', 112)

# three rows of six, the last seal of which the game has no omen for. Every picture is cut to a square about its own middle
ROWS = [
    (156, 184, 'glyph-', ['gear', 'stars', 'arts', 'menu', 'forge', 'voyage'], 128),
    (379, 182, 'omen-', ['swift', 'horde', 'tough', 'elite', 'glare'], 96),
    (606, 194, 'boss-', ['aurelienne', 'stag', 'lamp', 'choir', 'duel', 'other'], 194),
]
COLS = [137, 351, 565, 779, 992, 1206]
for y, size, kind, names, out in ROWS:
    for x, name in zip(COLS, names):
        im = cut(SEALS.crop((x - size // 2, y - size // 2, x + size // 2, y + size // 2)))
        save(lift(im, 1.12, 0.78) if kind == 'glyph-' else im, kind + name, out, 84)

# what the other sheets left out: seven more seals, five states of the gladiator, the dragon and the small glyphs
MORE = Image.open(ROOT + '/concept-art/ui/ui_05_missing_ui_icons.jpg').convert('RGB')
CELLS = [(x, y) for y in (156, 379, 606) for x in COLS]
for (x, y), name in zip(CELLS, ['omen-mend', 'omen-splinter', 'omen-verse', 'omen-ash', 'omen-dry', 'omen-thin', 'omen-breath',
                                'buff-hunger', 'buff-oath', 'buff-gift', 'buff-still', 'buff-husk',
                                'boss-dragon', 'glyph-shard', 'glyph-dps', 'glyph-life', 'glyph-arm', 'glyph-back']):
    kind = name.split('-')[0]
    half, out = dict(omen=(91, 96), buff=(88, 96), boss=(97, 194), glyph=(94, 128))[kind]
    im = cut(MORE.crop((x - half, y - half, x + half, y + half)))
    save(lift(im, 1.12, 0.78) if kind == 'glyph' else im, name, out, 84)

# ---------- everything that can be worn: a square picture for each base, and for the mythics that were painted ----------


def item(sheet, box, name, other=None):
    """One piece off a sheet, without the sheet: trimmed to its paint and set in the middle of a square. other = a corner where a neighbour shows."""
    im = sheet.crop(box)
    if other:
        im.paste(im.getpixel((im.width // 2, 2)), other)
    im = cut(im, 34)
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    n = round(max(im.size) * 1.04)
    out = Image.new('RGBA', (n, n))
    out.paste(im, ((n - im.width) // 2, (n - im.height) // 2))
    save(lift(out, 1.2, 0.76), 'item-' + name, 160, 84)


def row(sheet, y0, y1, xs, names):
    for x0, x1, name in zip(xs, xs[1:], names):
        if name:
            item(sheet, (x0, y0, x1, y1), name)


ARMS, WORN, LEFT = [Image.open(ROOT + '/concept-art/items/sheet_0' + f).convert('RGB')
                    for f in ('1_greatswords_and_mythics.png', '2_armor_and_trinkets.png', '5_missing_gear_icons.jpg')]
item(ARMS, (50, 90, 645, 800), 'sword-0', (530, 600, 595, 710))
item(ARMS, (570, 70, 1080, 800), 'sword-1', (0, 0, 80, 200))
item(ARMS, (1070, 80, 1650, 800), 'sword-2', (500, 380, 580, 720))
row(ARMS, 870, 1470, [80, 580, 1080, 1620, 2130, 2710], ['helm-crown', 'boots-wing', 'amulet-heart', 'gloves-grasp', 'amulet-2'])
XS = [40, 490, 900, 1390, 1840, 2255, 2700]
row(WORN, 90, 510, XS, ['helm-0', 'helm-1', 'helm-2', 'chest-0', 'chest-1', 'chest-2'])
row(WORN, 550, 1000, XS, ['gloves-0', 'gloves-1', 'gloves-2', 'boots-0', 'boots-1', 'boots-2'])
row(WORN, 1020, 1450, XS, ['amulet-0', 'amulet-1', 'ring-0', 'ring-1', 'ring-2'])
XS = [230, 455, 675, 895, 1110]
row(LEFT, 40, 265, XS, ['helm-3', 'helm-4', 'chest-3', 'chest-4'])
row(LEFT, 275, 490, XS, ['gloves-3', 'gloves-4', 'boots-3', 'boots-4'])
row(LEFT, 500, 715, XS, ['amulet-3', 'amulet-4', 'ring-3', 'ring-4'])

# the name on the title screen. The letters and the sword are solid, the light of the eclipse and the smoke are see-through
LOGO = Image.open(ROOT + '/concept-art/ui/ui_06_title_logo.jpg').convert('RGB')
SWORD = [(425, 79), (446, 106), (437, 122), (436, 170), (438, 222), (440, 230), (456, 240), (488, 241), (501, 232), (516, 248), (501, 265), (488, 256), (458, 258),
         (451, 260), (447, 270), (460, 293), (450, 320), (450, 390), (447, 582), (426, 681), (405, 582), (403, 390), (401, 320), (391, 293), (403, 270), (399, 260),
         (393, 258), (363, 257), (351, 265), (335, 248), (351, 232), (363, 241), (394, 240), (411, 230), (413, 222), (414, 170), (413, 122), (405, 106)]
w, h = LOGO.size
lit = LOGO.point(lambda v: 255 if v > 44 else 0)
lit = ImageChops.lighter(ImageChops.lighter(*lit.split()[:2]), lit.getchannel('B'))
ImageDraw.Draw(lit).rectangle((0, 0, w, 282), fill=0)  # above the letters
between = Image.new('L', LOGO.size, 0)
ImageDraw.Draw(between).rectangle((374, 0, 476, h), fill=255)  # and between the first two of them
ImageDraw.Draw(between).polygon([(476, 302), (486, 303), (493, 312), (495, 330), (495, 360), (476, 360)], fill=255)
r, g, b = LOGO.split()
gold = ImageChops.multiply(ImageChops.subtract(r, b).point(lambda v: 255 if v > 34 else 0), r.point(lambda v: 255 if v > 66 else 0))
ImageDraw.Draw(gold).rectangle((0, 0, w, 498), fill=0)
lit.paste(gold, (0, 0), between)
for at in [(0, 0), (560, 346), (740, 346)]:  # outside, and the eyes of both Rs
    ImageDraw.floodfill(lit, at, 128)
solid = lit.point(lambda v: 0 if v == 128 else 255)
big = Image.new('L', (w * 4, h * 4), 0)
d = ImageDraw.Draw(big)
d.polygon([(x * 4 + 2, y * 4 + 2) for x, y in SWORD], fill=255)
d.ellipse((363 * 4, 168 * 4, 488 * 4, 293 * 4), fill=255)
solid = ImageChops.lighter(solid, big.resize(LOGO.size, Image.LANCZOS)).filter(ImageFilter.GaussianBlur(0.6))
glow = [c.point(lambda v, z=z: max(0, v - z)) for c, z in zip((r, g, b), (22, 21, 26))]
bright = ImageChops.lighter(ImageChops.lighter(*glow[:2]), glow[2])
out = Image.new('RGBA', LOGO.size)
px = [i.load() for i in (LOGO, solid, bright, Image.merge('RGB', glow))]
to = out.load()
for y in range(h):
    for x in range(w):
        a, m = px[1][x, y] / 255, px[2][x, y] / 255
        if a > 0.99 or m == 0:
            to[x, y] = (*px[0][x, y], round(a * 255))
        else:  # light laid over whatever is behind
            k = a + (1 - a) * m
            to[x, y] = (*(min(255, round((p * a + q * (1 - a)) / k)) for p, q in zip(px[0][x, y], px[3][x, y])), round(k * 255))
shade = Image.new('RGBA', LOGO.size, (10, 8, 12, 0))
shade.putalpha(solid.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(7)).point(lambda v: round(v * 0.72)))
# it hangs in front of a painting, not on black, so the metal is brightened; the eclipse stays as it is
metal = Image.new('L', (w * 4, h * 4), 0)
ImageDraw.Draw(metal).polygon([(x * 4 + 2, y * 4 + 2) for x, y in SWORD], fill=255)
metal = ImageChops.lighter(lit.point(lambda v: 0 if v == 128 else 255), metal.resize(LOGO.size, Image.LANCZOS)).filter(ImageFilter.GaussianBlur(0.6))
out = Image.composite(lift(out, 1.45, 0.86), out, metal)
save(Image.alpha_composite(shade, out).crop((146, 68, 1198, 692)), 'logo', 1000, 88)
