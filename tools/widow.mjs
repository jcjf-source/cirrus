// The Orchard Widow, after concept-art/bosses/roster/02_painted_orchards/05_the_orchard_widow.jpg: a porcelain doll with six arms, in black silk and
// lace, with a sun of stars behind her head. Run tools/orchard.py widow first.
import { sculpted, studio, fro, loft, capsule, ball, thorn, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, Raw } from './orchard.mjs';
import { SECTORS } from '../js/orchardrig.js';

const S = studio('widow'),
  { rig, K, form, along, part, at, sheet } = S;
// the wall behind her shows past the edge of her silk: pale, and not gold
const wall = (x, y, [r, g, b]) => g > 0.085 && (r - b) / r < 0.72;
const W = { whole: true },
  two = (a, b, t) => ({ [a]: 1 - t, [b]: t }),
  read = (rows, y) => rows[0].slice(1).map((_, k) => line(rows.map((r) => [r[0], r[k + 1]]), y));

/* ---------- the gown. Half its width, its back and its front, by height ---------- */
const TOP = 1118, LOW = 2400,
  ROWS = [[1090, 136, -84, 86], [TOP, 150, -94, 100], [1160, 232, -166, 156], [1220, 306, -226, 206], [1300, 364, -276, 250], [1500, 462, -362, 332], [1750, 545, -452, 398], [2000, 604, -540, 448], [2200, 642, -616, 482], [LOW, 668, -684, 506]],
  skirtBones = (y, a) => {
    const k = ((a / (2 * PI)) * SECTORS + SECTORS * 2) % SECTORS, i = Math.floor(k), f = k - i,
      free = step(1130, 1260, y), b = step(1440, 1760, y), c = step(1880, 2200, y), o = { hips: 1 - free };
    for (const [n, w] of [['ga', 1 - b], ['gb', b * (1 - c)], ['gc', b * c]]) for (const [j, q] of [[i, 1 - f], [(i + 1) % SECTORS, f]]) o[n + j] = free * w * q;
    return o;
  },
  gown = (y, a, out = 0) => {
    const [w, b, f] = read(ROWS, y), k = step(1130, 1700, y),
      fold = k * (9 * sin(a * 13 + 0.8 * sin(y * 0.006)) + 6 * sin(a * 29 + y * 0.003)) + 10 * step(2100, 2400, y) * sin(a * 21 + 1),
      // the upper skirt ends at a gold hem, lower at her sides, and is open in front
      hem = 1250 + 190 * step(0.12, 0.75, abs(a)) + 14 * sin(a * 9);
    out += 13 * step(hem + 3, hem - 10, y) * step(TOP, 1190, y);
    return [(w + fold + out) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold + out) * cos(a)];
  };

function make() {
  const parts = [], add = (p) => parts.push(part(p)), cloth = (p) => parts.push(sheet(p));
  /* ---------- head ---------- */
  const skull = loft([[300, 0, 38, -70, 14], [320, 0, 70, -98, 48], [350, 0, 88, -112, 70], [390, 0, 95, -116, 82], [430, 0, 96, -112, 88], [470, 0, 93, -102, 88], [510, 0, 89, -84, 87], [540, 0, 81, -62, 88], [570, 0, 67, -38, 87], [595, 0, 48, -10, 83], [613, 0, 27, 18, 76], [624, 0, 8, 34, 62]], { fat: 2.15, soft: 9 });
  add({ name: 'head', box: [-104, 104, 296, 632, -122, 126], cell: 4.4, tris: 2600, skin: 'head', of: 'face', lay: 'front', prims: [
    form(skull), form(capsule([0, 452, 88], [0, 520, 107], 6, 10), { k: 0.018 }), form(ball(0, 530, 104, 13, 9, 11), { k: 0.008 }), form(ball(13, 533, 93, 8, 7, 9), { k: 0.006 }),
    form(ball(0, 557, 91, 24, 5.5, 12), { k: 0.006 }), form(ball(0, 569, 90, 18, 6.5, 11), { k: 0.006 }), form(ball(0, 606, 74, 20, 13, 15), { k: 0.012 }),
    form(ball(48, 471, 103, 27, 14, 20), { sub: true, k: 0.024 }), form(capsule([18, 449, 90], [76, 447, 70], 5, 3), { k: 0.02 }),
  ] });
  add({ name: 'hair', box: [-122, 122, 286, 620, -136, 90], cell: 7, tris: 700, skin: 'head', of: 'silk', lay: 'front', prims: [form((q, y, z) => max(loft([[290, 0, 50, -84, 30], [330, 0, 96, -122, 66], [400, 0, 110, -132, 66], [500, 0, 107, -120, 40], [600, 0, 84, -92, 4], [640, 0, 70, -80, 0]])(q, y, z), min(98 - hypot(q * 1.03, (y - 470) * 0.74), 0 - z + 10)))] });
  add({ name: 'neck', box: [-74, 74, 590, 740, -84, 50], cell: 6, tris: 420, skin: (x, y) => two('neck', 'head', step(660, 610, y)), of: 'silk', lay: 'front', prims: [form(loft([[585, 0, 40, -58, 30], [640, 0, 46, -62, 34], [690, 0, 64, -68, 36], [740, 0, 84, -70, 30]]))] });

  /* ---------- a sun for a crown: five stars on a hoop round (0, 385) ---------- */
  const O = 385, R = 238, on = (deg, r) => [r * sin(deg * PI / 180), O - r * cos(deg * PI / 180)];
  const star = (x, y, z, turn, long, k = 1) => [
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = turn + i * PI / 4, l = (i === 0 ? long : i % 2 ? 34 : i === 4 ? 44 : 54) * k;
      return form(thorn([x, y, z], [x + l * sin(a), y - l * cos(a), z], (i % 2 ? 8 : 11) * k), { ...W, k: 0.003 });
    }), form(ball(x, y, z, 13 * k, 13 * k, 9), W), form((a, b, c) => hypot(hypot(a - x, b - y) - 14 * k, c - z) - 3.4, W),
  ];
  const zr = -8;
  const crown = [form((x, y, z) => max(hypot(hypot(x, y - O) - R, z - zr) - 5.5, y - 396), W)];
  for (const [d, long] of [[0, 82], [31, 74], [63, 74]]) for (const s of d ? SIDES : [1]) {
    const [x, y] = on(d * s, R), [a, b] = on(d * s, d === 63 ? 118 : 96);
    crown.push(...star(x, y, zr, d * s * PI / 180, long), form(capsule([a, b, 22], [x, y, zr], 13, 5), W));
  }
  for (const d of [15.5, 47, 78]) for (const s of SIDES) { const [x, y] = on(d * s, R); crown.push(form((a, b, c) => (abs(a - x) + abs(b - y) + abs(c - zr) * 1.4) * 0.6 - 9, W), ...[0, 1, 2, 3].map((i) => form(thorn([x, y, zr], [x + 19 * sin((d * s * PI) / 180 + i * PI / 2), y - 19 * cos((d * s * PI) / 180 + i * PI / 2), zr], 3.5), W))); }
  add({ name: 'sun', box: [-330, 330, 56, 412, -40, 40], cell: 3.4, tris: 6400, skin: 'sun', of: 'gold', prims: crown });
  // the band round her brow, and the fretwork on it
  const bandZ = (x, y) => 14 + 52 * step(470, 330, y) - 0.12 * abs(x), ring = (x, y, r, w) => form((a, b, c) => max(abs(hypot(a - x, b - y) - r) - w, abs(c - bandZ(x, y) + 14) - 7), W),
    moon = (x, y, r, turn, z, th = 9) => form((a, b, c) => { const X = (a - x) * cos(turn) + (b - y) * sin(turn), Y = (b - y) * cos(turn) - (a - x) * sin(turn); return max(hypot(X, Y) - r, r * 0.86 - hypot(X, Y + r * 0.42), abs(c - z) - th) * 0.85; }, W);
  add({ name: 'tiara', box: [-200, 200, 190, 494, -40, 90], cell: 4.2, tris: 4200, skin: 'sun', of: 'gold', prims: [
    form((x, y, z) => { const r = hypot(x * 1.08, (y - 446)), zc = bandZ(x, y); return max(abs(r - 134) - 19, abs(z - zc) - 15 - 5 * step(6, 2, abs(abs(r - 134) - 15)), y - 470) * 0.8; }, W),
    ...Array.from({ length: 13 }, (_, i) => { const a = (i - 6) * 0.29, x = 134 / 1.08 * sin(a), y = 446 - 134 * cos(a); return form(ball(x, y, bandZ(x, y) + 15, 6, 6, 5), W); }),
    moon(0, 246, 50, 0, 62), form(ball(0, 306, 80, 12, 15, 9), W),
    ...SIDES.map((s) => moon(s * 148, 440, 44, s * 1.3, 48)),
    ...[31, 47, 74].flatMap((d) => SIDES.map((s) => { const [x, y] = on(d * s, d === 74 ? 152 : d === 47 ? 132 : 158); return ring(x, y, d === 47 ? 23 : 17, 5.5); })),
  ] });
  for (const s of SIDES) add({ name: 'finial', side: s, box: [112, 346, 350, 436, -40, 46], cell: 4.2, tris: 700, skin: 'sun', of: 'gold', prims: [
    form(capsule([116, 397, 16], [286, 394, -4], 8.5, 5), { side: s }), ...star(300, 393, -4, PI / 2, 52, 0.72).slice(0, 0),
    ...[[48, 0], [30, PI / 2], [30, PI], [30, -PI / 2]].map(([l, a]) => form(thorn([300, 393, -4], [300 + l * cos(a), 393 + l * sin(a), -4], 10), { side: s, k: 0.002 })),
  ] });
  // chains of beads at her temples and her ears
  for (const s of SIDES) {
    const m = new Raw(false), bead = (x, y, z, r) => m.ray(at(s * x, y - r * 1.5, z), at(s * x, y + r * 1.5, z), r * K, r * K, [1, 0, 0], 0xb08a4c, 0xd8b070, [[rig.BONES['ch' + LR(s)], 1]], 0.5);
    for (let y = 420; y < 520; y += 13) bead(300, y, -4, 4.6);
    bead(300, 536, -4, 9);
    parts.push({ name: 'beads', raw: m.mesh, of: 'gold' });
    const e = new Raw(false), drop = (y, r) => e.ray(at(s * 95, y - r * 1.7, 14), at(s * 95, y + r * 1.7, 14), r * K, r * K, [1, 0, 0], 0xb08a4c, 0xd8b070, [[rig.BONES.head, 1]], 0.5);
    for (const [y, r] of [[528, 4], [540, 5], [562, 13], [588, 6], [602, 4]]) drop(y, r);
    parts.push({ name: 'earring', raw: e.mesh, of: 'gold' });
    // more of them slung from the bar to the band, and the black cloth that hangs over it
    const c = new Raw(false);
    for (const [x0, y0, x1, y1, sag] of [[292, 402, 128, 476, 46], [268, 400, 150, 400, 40], [292, 402, 112, 530, 58]]) c.links(at(s * x0, y0, 16), at(s * x1, y1, 26), sag * K, 3.6 * K, 0xa8823e, 0xd8b070, () => [[rig.BONES.sun, 1]], 11 * K);
    parts.push({ name: 'chain', raw: c.mesh, of: 'gold' });
    cloth({ name: 'drape', of: 'veil', nu: 8, na: 18, a0: 0, a1: 1, facing: -s, P: (u, a) => {
      const x = mix(112, 286, a), long = 150 + 150 * a + 40 * sin(a * 9), z = 2 + 13 * sin(a * PI * 5) * (0.4 + u) - 14 * u;
      return [s * (x + 26 * u * a - 10 * u), 392 + long * u + 26 * sin(a * PI) * (1 - u) * u * 2, z];
    }, uv: (u, a) => [fro(a * 0.9 + 0.1), 0.2 + 0.7 * u], bone: (u, a) => two('sun', 'ch' + LR(s), u * 0.8 * a) });
  }

  /* ---------- body ---------- */
  const trunk = loft([[684, 0, 88, -72, 34], [712, 0, 168, -86, 46], [745, 0, 206, -94, 62], [790, 0, 200, -96, 82], [835, 0, 186, -94, 108], [875, 0, 178, -90, 120], [930, 0, 166, -86, 108], [1000, 0, 146, -80, 90], [1060, 0, 136, -76, 82], [1100, 0, 142, -80, 88], [1140, 0, 176, -104, 112]], { fat: 2.2, soft: 9 });
  add({ name: 'body', box: [-216, 216, 676, 1146, -108, 146], cell: 7, tris: 2400, skin: (x, y) => (y > 980 ? two('torso', 'hips', step(1060, 1120, y)) : two('chest', 'torso', step(880, 980, y))), of: 'silk', lay: 'front', bare: (x, y, c) => y > 900 && abs(x) > 95 && wall(x, y, c), prims: [
    form((q, y, z) => max(trunk(q, y, z), 686 - y, y - 1136)), form(ball(76, 828, 66, 76, 62, 60), { k: 0.03 }), form((q, y, z) => max(trunk(q, y, z) - 5, 840 - y, y - 1130)),
  ] });
  // the point of her bodice lies on the skirt
  add({ name: 'point', box: [-150, 150, 1070, 1306, 60, 250], cell: 6, tris: 600, skin: (x, y) => two('hips', 'ga0', 0.5 * step(1160, 1290, y)), of: 'silk', lay: 'front', prims: [form((q, y, z) => { const [w, b, f] = read(ROWS, y), c = (b + f) / 2, s = clamp(q / w, -1, 1), zc = c + ((f - b) / 2) * Math.sqrt(max(0, 1 - s * s)) + 14; return max(abs(z - zc) - 7, q - line([[1080, 140], [1120, 128], [1292, 2]], y), 1080 - y, y - 1296) * 0.6; })] });
  // threads wound round her waist
  const wound = new Raw(false);
  for (const [y0, tilt, k] of [[1030, 26, 0], [1076, -20, 1], [1100, 10, 2]]) wound.tube(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 2 * PI, y = y0 + tilt * sin(a + k); const w = line([[1000, 150], [1060, 140], [1100, 146], [1140, 180]], y); return at(w * sin(a), y, 3 + (w * 0.62 + 5) * cos(a)); }), 3.6 * K, 5, 0xc89a50, [[rig.BONES.torso, 0.5], [rig.BONES.hips, 0.5]], false);
  parts.push({ name: 'wound', raw: wound.mesh, of: 'thread' });

  /* ---------- lace ---------- */
  // P(a) => [the place it is sewn on, which way it stands]; it is as long as len(a)
  const frill = (name, { na, a0, a1, from, to, bone, waves = 9, deep = 10, nu = 4, side = 1 }) => cloth({ name, of: 'frill', nu, na, a0, a1, facing: side, P: (u, a) => {
    const p = from(a), q = to(a), t = ((a - a0) / (a1 - a0)) * waves * 2 * PI, w = deep * u * sin(t), l = hypot(p[0], p[2]) || 1;
    return p.map((v, i) => mix(v, q[i], u) + (i === 0 ? (p[0] / l) * w : i === 2 ? (p[2] / l) * w : 4 * u * cos(t)));
  }, uv: (u, a) => [fro(((a - a0) / (a1 - a0)) * waves * 0.36), u], bone });
  const ch = () => ({ chest: 1 }), nk = (u) => two('neck', 'chest', 0.4 + 0.6 * u);
  // standing round her throat, and falling from it
  frill('ruff', { na: 72, a0: -PI, a1: PI, waves: 13, deep: 5, nu: 3, from: (a) => [52 * sin(a), 652, -14 + 52 * cos(a)], to: (a) => [66 * sin(a), 606 - 6 * cos(a), -16 + 62 * cos(a)], bone: (u) => two('neck', 'head', 0.7 * u) });
  frill('fall', { na: 84, a0: -PI, a1: PI, waves: 13, deep: 8, from: (a) => [58 * sin(a), 664, -14 + 56 * cos(a)], to: (a) => [128 * sin(a), 704 + 50 * step(-0.2, 1, cos(a)), -14 + (78 + 22 * step(0, 1, cos(a))) * cos(a)], bone: nk });
  add({ name: 'choker', box: [-76, 76, 634, 800, -80, 132], cell: 4.4, tris: 900, skin: 'neck', of: 'gold', prims: [
    form((q, y, z) => max(abs(hypot(q, z + 13) - 56) - 4, abs(y - 656) - 9)), form(ball(0, 657, 46, 15, 17, 7)), ...[[690, 9], [712, 12], [738, 15], [764, 9], [784, 5]].map(([y, r]) => form(ball(0, y, 62 + (y - 690) * 0.42, r * 0.9, r * 1.3, 6))),
  ] });
  // round her neckline, and standing off her shoulders like wings
  const neckline = (a) => { const s = Math.sign(a) || 1, q = abs(a); return q < 1 ? [s * mix(0, 158, q), 846 - 6 * q, 122 - 34 * q * q] : q < 2 ? [s * mix(158, 214, q - 1), mix(840, 700, q - 1), mix(88, 8, q - 1)] : [s * mix(214, 0, q - 2), mix(700, 716, q - 2), mix(8, -98, step(0, 1, q - 2))]; };
  frill('neckline', { na: 150, a0: -3, a1: 3, waves: 20, deep: 11, from: neckline, to: (a) => { const p = neckline(a), q = abs(a), s = Math.sign(a) || 1, k = bump(q - 1.75, 0.62), f = step(1.1, 0.8, q); return [p[0] + s * (6 + 84 * k), p[1] + 66 * f + 26 * (1 - f) - 44 * k, p[2] + 26 * f - 12 * (1 - f)]; }, bone: ch });
  frill('shoulder', { na: 96, a0: 0.85, a1: 2.5, waves: 8, deep: 13, from: neckline, to: (a) => { const p = neckline(a), k = bump(a - 1.7, 0.55); return [p[0] + 10 + 92 * k, p[1] + 60 - 14 * k, p[2] - 4]; }, bone: ch });
  frill('shoulder', { na: 96, a0: -2.5, a1: -0.85, waves: 8, deep: 13, from: neckline, to: (a) => { const p = neckline(a), k = bump(-a - 1.7, 0.55); return [p[0] - 10 - 92 * k, p[1] + 60 - 14 * k, p[2] - 4]; }, bone: ch });
  // a jewel on her breast
  add({ name: 'jewel', box: [-44, 44, 836, 980, 120, 190], cell: 4, tris: 600, skin: 'chest', of: 'gold', prims: [form(ball(0, 892, 158, 13, 17, 9)), form((q, y, z) => max(abs(hypot(q, (y - 892) * 0.85) - 25 - 3 * cos(atan2(q, y - 892) * 8)) - 5, abs(z - 155) - 6)), form(ball(0, 940, 142, 7, 11, 6)), form(ball(0, 964, 132, 5, 9, 5)), form(ball(0, 850, 152, 8, 10, 6))] });

  /* ---------- the gown ---------- */
  const down = (u) => TOP + (LOW - TOP) * u;
  cloth({ name: 'gown', of: 'gown', nu: 40, na: 112, P: (u, a) => gown(down(u), a), uv: (u, a) => [a / (2 * PI) + 0.5, u], bone: (u, a) => skirtBones(down(u), a) });
  cloth({ name: 'petticoat', of: 'lining', nu: 16, na: 48, P: (u, a) => gown(1300 + 1030 * u, a, -22), bone: (u, a) => skirtBones(1300 + 1030 * u, a) });

  /* ---------- the veil: over her head, down behind all her arms, and along the floor ---------- */
  const VEIL = [[190, 12, -76, -44, PI], [206, 66, -104, -34, PI], [240, 122, -128, -28, PI], [290, 158, -142, -26, 2.5], [350, 180, -150, -30, 1.75], [430, 204, -156, -34, 1.62], [560, 236, -166, -44, 1.55], [720, 262, -186, -76, 1.5], [900, 290, -216, -110, 1.45], [1150, 330, -272, -150, 1.4], [1500, 390, -420, -190, 1.35], [1900, 450, -590, -240, 1.3], [2250, 490, -742, -290, 1.25], [2392, 510, -850, -330, 1.2]];
  cloth({ name: 'veil', of: 'veil', nu: 34, na: 40, a0: -1, a1: 1, P: (u, v) => {
    const y = 190 + 2204 * u ** 1.35, [w, b, f, A] = read(VEIL, y), a = v * A, fold = step(330, 800, y) * (9 + 10 * step(900, 2000, y)) * sin(a * 12 + y * 0.002);
    return [-(w + fold) * sin(a), y, (b + f) / 2 - ((f - b) / 2 + fold) * cos(a)];
  }, uv: (u, v) => [fro(v * 1.5 + 0.5), u ** 1.1 * 0.985], bone: (u) => { const y = 190 + 2204 * u ** 1.35, h = step(400, 560, y), b = step(760, 960, y), c = step(1200, 1420, y), d = step(1600, 1820, y); return { head: 1 - h, va: h * (1 - b), vb: b * (1 - c), vc: c * (1 - d), vd: d }; } });

  /* ---------- six arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), o = { side: undefined };
    for (const i of [1, 2, 3]) {
      const [U, F, H, KN, J, T] = ['u', 'f', 'h', 'k', 'j', 't'].map((b) => b + i + n), fr = (b) => rig.FRAMES[rig.BONES[b]], lu = fr(U).l / K, lf = fr(F).l / K,
        mid = (b, l) => { const f = fr(b); return f.o.map((v, k) => v + f.y[k] * l * K); }, paint = { lay: i === 3 ? 'both' : 'both', mirror: true };
      // a bone of porcelain that ends in a cup, and a ball of old brass in it
      const limb = (b, a, z, ra, rm, rz) => along(b, (x, y, q) => { const t = clamp((y - a) / (z - a)), r = t < 0.36 ? mix(ra, rm, step(0, 0.36, t)) : mix(rm, rz, step(0.36, 1, t)); return max(hypot(x, q) - r, a - y, y - z) * 0.9; }, o);
      if (i < 3) add({ name: U, near: [mid(U, lu / 2), lu / 2 + 50], cell: 5.4, tris: 420, skin: U, of: 'porcelain', ...paint, prims: [limb(U, -20, lu - 25, 38, 43, 34), along(U, (x, y, z) => hypot(x, y - lu, z) - 25, { ...o, sub: true })] });
      add({ name: F, near: [mid(F, lf / 2), lf / 2 + 50], cell: 5, tris: 560, skin: F, of: 'porcelain', ...paint, prims: [limb(F, 22, lf - 16, 36, 42, 25), along(F, (x, y, z) => hypot(x, y, z) - 29, { ...o, sub: true }), along(F, (x, y, z) => hypot(x, y - lf, z) - 19, { ...o, sub: true })] });
      add({ name: 'elbow', near: [fr(F).o, 42], cell: 4.2, tris: 260, skin: F, of: 'brass', prims: [along(F, (x, y, z) => hypot(x, y, z) - 27 + 2.5 * step(3, 1, abs(y)), o), along(F, (x, y, z) => hypot(hypot(y, z) - 14, abs(x) - 22) - 4, o)] });
      add({ name: 'wrist', near: [fr(H).o, 32], cell: 3.8, tris: 180, skin: H, of: 'brass', prims: [along(H, (x, y, z) => hypot(x, y, z) - 20 + 2 * step(3, 1, abs(y)), o)] });
      if (i === 1) cloth({ name: 'cuff', of: 'frill', nu: 3, na: 40, facing: s, P: (u, a) => { const f = fr(U), y = 26 + 62 * u, r = 46 + 9 * u + 5 * u * sin(a * 7), p = f.o.map((v, k) => (v + (f.x[k] * r * sin(a) * s + f.y[k] * y + f.z[k] * r * cos(a)) * K) / K); return [p[0], rig.floor - p[1], p[2]]; }, uv: (u, a) => [fro(a * 1.27), u], bone: () => ({ [U]: 1 }) });
      /* a hand as long as her forearm: every joint of it on a ball */
      const P = [], G = [], finger = (k) => { // each its own bend, as it is painted
        const x = -28.5 + k * 19, c = [0.12, 0.34, 0.5, 0.62][k] * (i === 3 ? 0.7 : 1), L = [62, 68, 64, 50][k], base = [x, 86 - abs(k - 1.3) * 5, 2], w = (x / 30) * 0.13,
          go = (p, a, l) => [p[0] + w * l, p[1] + cos(a) * l, p[2] - sin(a) * l], a1 = go(base, c, L), a2 = go(a1, c + 0.42, L * 0.72), a3 = go(a2, c + 0.62, L * 0.98), f = 8.8 - (k === 3 ? 1.2 : 0);
        return { base, a1, a2, a3, f, cut: (A, B, t) => A.map((v, q) => mix(v, B[q], t)) };
      };
      const near = (y, r) => [mid(H, y), r], hand = (bone, prims, extra = {}) => add({ name: bone, near: near(100, 175), cell: 3.6, tris: 760, skin: bone, of: 'hand', prims, ...extra });
      const inH = (f, q = {}) => along(H, f, { ...o, ...q });
      hand(H, [inH(ball(0, 58, 0, 34, 42, 13)), inH(capsule([0, 14, 0], [0, 46, 0], 15, 22), { k: 0.018 }), ...[0, 1, 2, 3].map((k) => { const { base } = finger(k); return inH(capsule([base[0] * 0.5, 34, 5], [base[0], base[1] - 9, 4], 9, 9.5), { k: 0.008 }); })], { tris: 620 });
      for (const [bone, at0] of [[KN, 0], [J, 1]]) {
        const shell = [];
        for (let k = 0; k < 4; k++) { const { base, a1, a2, a3, f, cut } = finger(k);
          if (!at0) { shell.push(inH(capsule(cut(base, a1, 0.16), cut(base, a1, 0.84), f, f * 0.92))); P.push([base, f, KN], [a1, f * 0.9, KN]); }
          else { shell.push(inH(capsule(cut(a1, a2, 0.2), cut(a1, a2, 0.8), f * 0.9, f * 0.8)), inH(thorn(cut(a2, a3, 0.16), a3, f * 0.86))); G.push([a2, f * 0.78, J]); } }
        hand(bone, shell, { tris: 700 });
      }
      // the thumb lies along its own bone
      hand(T, [along(T, capsule([0, 8, 0], [0, 42, 0], 11, 9), o), along(T, thorn([2, 60, -2], [8, 116, -16], 9.2), o)], { tris: 340 });
      for (const [bone, list] of [[KN, P], [J, G]]) add({ name: 'joints', near: near(130, 120), cell: 3.4, tris: 330, skin: bone, of: 'brass', prims: list.map(([p, r]) => inH(ball(...p, r, r, r))) });
      add({ name: 'joints', near: [fr(T).o, 80], cell: 3.4, tris: 120, skin: T, of: 'brass', prims: [along(T, ball(0, 0, 0, 11, 11, 11), o), along(T, ball(1, 51, -1, 9, 9, 9), o)] });
    }
    /* the sleeves: slashed and puffed above, narrow below, and open at the elbow */
    const U = 'u3' + n, F = 'f3' + n, f = rig.FRAMES[rig.BONES[U]], l = f.l / K, m = (y) => f.o.map((v, k) => v + f.y[k] * y * K);
    add({ name: 'sleeve', near: [m(150), 190], cell: 6.6, tris: 1100, skin: (x, y) => two('chest', U, step(790, 860, y)), of: 'silk', lay: 'both', mirror: true, bare: wall, prims: [
      along(U, (x, y, z) => { const r = line([[-50, 34], [-20, 58], [40, 74], [90, 78], [140, 68], [172, 50], [186, 50], [240, 54], [l + 6, 48]], y), a = atan2(x, z); return max(hypot(x, z) - r - 3.5 * sin(a * 9) * bump(y - 90, 60), -48 - y, y - l - 4) * 0.72; }, o),
    ] });
    add({ name: 'band', near: [m(178), 70], cell: 4.6, tris: 260, skin: U, of: 'gold', prims: [along(U, (x, y, z) => hypot(hypot(x, z) - 54, y - 179) - 4.5, o), along(U, (x, y, z) => hypot(hypot(x, z) - 52, y - 186) - 2.8, o)] });
    cloth({ name: 'bell', of: 'veil', nu: 9, na: 44, facing: s, P: (u, a) => {
      // it hangs from the elbow, longest behind it
      const [ex, ey, ez] = [363, 1082, 6], r = 50 + 34 * u ** 0.6 + (5 + 9 * u) * sin(a * 6), long = 90 + 190 * step(1, -0.9, cos(a - s * 0.9)), k = step(0, 0.5, u);
      return [s * (ex - 14 + 6 * u) + r * sin(a), ey - 40 + long * u - 0.5 * (1 - k) * r * sin(a) * s, ez + r * 0.9 * cos(a) - 10 * u];
    }, uv: (u, a) => [fro(a * 0.95), 0.42 + 0.44 * u], bone: (u) => two(U, 'cu' + n, 0.25 + 0.75 * step(0, 0.35, u)) });
  }
  return parts;
}
await sculpted(import.meta.url, 'widow', { main: make });
