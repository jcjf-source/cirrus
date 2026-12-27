// The Uncounted Soul, after concept-art/bosses/roster/03_thousand_lamps/12_*.jpg: a robe with nobody in it, a lantern, and what stands behind.
// Run tools/night.py uncounted first.
import { studio, sculpted, breadths, curve, torn, two, read, fro, loft, capsule, ball, block, thorn, outline, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';
import { BREADTHS } from '../js/nightrigs.js';

const S = studio('uncounted'), { form, along, add, cloth, tube, chain, hand, strip, raw, beads, long, from, W, rig, axis, lathe, ring } = S, hung = breadths(BREADTHS, [1130, 1330, 1530]);
const ROWS = [[650, 6, 84, -80, 70], [700, 4, 190, -110, 104], [770, 0, 212, -130, 130], [900, 0, 200, -136, 138], [1100, 4, 196, -136, 148], [1200, 14, 240, -170, 176], [1340, 32, 312, -230, 226], [1530, 60, 410, -310, 280], [1740, 84, 500, -390, 330]];
const gown = (y, a, out = 0, k = 1) => {
  const [x, w, b, f] = read(ROWS, y), g = k * step(1080, 1500, y), fold = g * (17 * sin(a * 10 + 0.9 * sin(y * 0.005)) + 9 * sin(a * 21 + y * 0.004)) + out;
  return [x + (w + fold) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold) * cos(a)];
};
// what stands behind him was painted further to the side
const LOOM = 160, beast = { lay: 'front', onto: (x, y) => [x + 1110 + LOOM, y] };

function make() {
  /* ---------- a hood with nothing in it ---------- */
  const HOOD = [[360, 40, 3, -50, -16], [366, 40, 34, -84, 26], [384, 38, 62, -108, 60], [430, 32, 88, -126, 86], [500, 28, 104, -134, 94], [580, 24, 116, -134, 92], [640, 22, 136, -130, 88], [690, 14, 176, -120, 96]], open = (u) => mix(0.04, 0.66, step(0.06, 0.3, u)) + 0.1 * step(0.6, 0.85, u) - 0.5 * step(0.8, 1, u);
  const cowl = (u, v, d = 0) => { const y = mix(360, 676, u), [x, w, b, f] = read(HOOD, y), o = open(u), a = mix(o, 2 * PI - o, v), lip = 10 * step(0.09, 0, min(v, 1 - v)); return [x + (w + d + 4 * sin(a * 8) * step(520, 660, y)) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + d) * cos(a) + lip]; }, cb = (u) => two('head', 'chest', step(0.72, 1, u));
  cloth({ name: 'hood', of: 'robe', lay: 'front', nu: 24, na: 44, a0: 0, a1: 1, P: (u, v) => cowl(u, v), bone: cb });
  cloth({ name: 'inside', of: 'black', facing: -1, nu: 14, na: 24, a0: 0, a1: 1, P: (u, v) => cowl(u, v, -7), bone: cb });
  cloth({ name: 'nobody', of: 'black', nu: 10, na: 12, a0: -1.2, a1: 1.2, P: (u, a) => { const y = mix(380, 690, u), [x, w, b, f] = read(HOOD, y); return [x + w * 0.85 * sin(a), y, (b + f) / 2 - 10 + (f - b) * 0.12 * cos(a)]; }, bone: cb });
  for (const v of [0, 1]) tube('gold', Array.from({ length: 20 }, (_, i) => cowl(0.02 + (i / 19) * 0.96, v, 3)), 5, (t) => cb(t));

  /* ---------- the robe ---------- */
  const down = (u) => mix(690, 1744, u);
  cloth({ name: 'gown', of: 'robe', lay: 'front', nu: 34, na: 84, P: (u, a) => { const p = gown(down(u), a); return [p[0], p[1] - 60 * u ** 10 * torn((a + PI) / (2 * PI), 30, 3), p[2]]; }, bone: (u, a) => { const y = down(u); return y > 1070 ? hung(y, a) : two('chest', 'torso', step(880, 1040, y)); } });
  // a cloak over it, that is open
  for (const [a0, a1, y1, seed, wide] of [[0.62, 1.7, 1690, 1, 44], [1.5, 2.6, 1740, 2, 50], [2.4, 3.9, 1720, 3, 50], [3.7, 4.8, 1740, 4, 50], [4.6, 5.66, 1650, 5, 40]])
    cloth({ name: 'cloak', of: 'robe', lay: 'front', nu: 18, na: 12, a0, a1, P: (u, a) => { const t = (a - a0) / (a1 - a0), y = mix(704, y1 - 90 * torn(t, 5, seed) * u ** 5, u), p = gown(y, a, 12 + wide * u + 8 * sin(t * 12 + seed) * u, 1.25); return p; }, bone: (u, a) => { const y = mix(704, y1, u); return y > 1070 ? hung(y, a) : two('chest', 'torso', step(880, 1040, y)); } });
  for (const [a0, a1, y1, seed] of [[1.1, 2.2, 1750, 1], [2.0, 3.2, 1752, 2], [3.1, 4.3, 1750, 3], [4.1, 5.2, 1752, 4]])
    cloth({ name: 'rag', of: 'rag', nu: 10, na: 8, a0, a1, P: (u, a) => { const y = mix(1150, y1, u), t = (a - a0) / (a1 - a0); return gown(y, a, 40 + 60 * u + 12 * sin(t * 9 + seed), 1.3); }, uv: (u, a) => [fro((a - a0) / (a1 - a0) + seed * 0.37), u], bone: (u, a) => hung(mix(1150, y1, u), a) });
  // two stoles, and the panel between them
  for (const [L, y0, y1] of [[[[830, -122, 36], [1000, -126, 36], [1100, -134, 38], [1250, -158, 42], [1400, -208, 46], [1540, -246, 44], [1610, -262, 34]], 830, 1610], [[[830, 142, 42], [1000, 146, 46], [1200, 158, 46], [1350, 194, 48], [1500, 236, 52], [1590, 252, 56], [1680, 272, 46]], 830, 1680], [[[1130, 2, 88], [1400, 4, 92], [1560, 6, 100], [1744, 8, 108]], 1130, 1735]])
    cloth({ name: 'stole', of: 'robe', lay: 'front', nu: 20, na: 5, a0: -1, a1: 1, P: (u, q) => { const y = mix(y0, y1, u), [x, w] = read(L, y), X = x + q * w, [c, W0, b, f] = read(ROWS, y), a = Math.asin(clamp((X - c) / (W0 + 22), -0.95, 0.95)); return [X, y, (b + f) / 2 + ((f - b) / 2 + 26) * cos(a) + 5 * sin(q * 3 + u * 9)]; }, bone: (u, q) => { const y = mix(y0, y1, u), [x] = read(L, y), a = atan2(x, 190); return y > 1070 ? hung(y, a + q * 0.1) : two('chest', 'torso', step(880, 1040, y)); } });
  // belt, its buckle, a sun over it and one on his breast
  const trunk = loft(ROWS.slice(0, 6).map((r) => [r[0], r[1], r[2] - 4, r[3] + 4, r[4] - 4]), { fat: 2, soft: 4 });
  add({ name: 'belt', box: [-230, 230, 1050, 1160, -170, 190], cell: 6, tris: 900, skin: 'torso', of: 'gold', lay: 'front', prims: [form((x, y, z) => max(abs(trunk(x, 1100, z) - 14) - 7, abs(y - 1100) - 32), W), form((x, y, z) => max(hypot(x - 2, y - 1102) - 42, abs(z - 178) - 14), W)] });
  const sun = (x, y, z, r, R, n, bone) => add({ name: 'sun', box: [x - R - 8, x + R + 8, y - R - 8, y + R + 8, z - 24, z + 34], cell: 4, tris: 800, skin: bone, of: 'gold', lay: 'front', prims: [form(ball(x, y, z, r * 0.92, r * 1.08, 20), W), ...Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, l = i % 2 ? R * 0.82 : R; return form(thorn([x + r * 0.7 * sin(a), y - r * 0.8 * cos(a), z], [x + l * sin(a + 0.08), y - l * cos(a + 0.08), z + 4], 10), W); })] });
  sun(6, 950, 150, 34, 86, 16, 'chest'); sun(4, 1285, 246, 36, 66, 16, { hips: 0.3, ga0: 0.7 });

  /* ---------- the collar of an office ---------- */
  add({ name: 'plate', box: [-220, 230, 640, 870, -130, 180], cell: 5, tris: 2600, skin: 'chest', of: 'gold', lay: 'front', prims: [form((x, y, z) => { const [c, w, b, f] = read(ROWS, clamp(y, 660, 800)), g = (hypot((x - c) / (w + 26), (z - (b + f) / 2) / ((f - b) / 2 + 26)) - 1) * 130; return max(abs(g) - 7, y - 792 + 0.5 * max(0, abs(x) - 16) * step(-20, 40, z) - 50 * step(120, 0, abs(x)) * step(-20, 40, z), 668 + 14 * step(60, 200, abs(x)) - y) * 0.7; }, W), form((x, y, z) => (hypot(hypot((x - 6) / 0.8, y - 756) - 46, z - 158) - 7) * 0.8, W)] });
  add({ name: 'gem', box: [-40, 52, 700, 812, 130, 190], cell: 4, tris: 400, skin: 'chest', of: 'china', lay: 'front', prims: [form(ball(6, 756, 150, 34, 46, 22), W)] });
  for (const [x, y, z, w] of [[-125, 755, 140, 33], [153, 752, 140, 38]]) {
    add({ name: 'mask', box: [x - 60, x + 60, y - 70, y + 76, z - 40, z + 60], cell: 3.6, tris: 1000, skin: 'chest', of: 'china', lay: 'front', prims: [form((X, Y, Z) => (hypot((X - x) / w, (Y - y) / (w * 1.5) * (Y > y ? 0.94 : 1), (Z - z) / 40) - 1) * w * 0.8, W), form(capsule([x - 2, y - 14, z + 36], [x - 2, y + 12, z + 45], 3, 6), { ...W, k: 0.008 }), ...SIDES.map((s) => form(ball(x - 1 + s * w * 0.4, y - 8, z + 38, 9, 5, 10), { ...W, sub: true, k: 0.004 }))] });
    raw('gold', (m) => m.tube(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * PI; return S.at(x + (w + 5) * sin(a), y - (w * 1.5 + 5) * cos(a), z + 4); }), 6 * S.K, 5, 0x808080, [[rig.BONES.chest, 1]], true));
    chain('steel', [[x, y + 60, z + 14], [x, y + 160, z + 10]], 9, 'chest', { th: 3.4 });
  }
  const sag = (a, b, d, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return a.map((v, k) => mix(v, b[k], t) + (k === 1 ? d * 4 * t * (1 - t) : 0) + (k === 2 ? 26 * 4 * t * (1 - t) * 0.5 : 0)); });
  chain('steel', sag([-112, 800, 156], [140, 800, 156], 100), 12, 'chest', { th: 4.4 });
  chain('steel', sag([170, 800, 146], [400, 960, 40], 50), 12, 'chest', { th: 4.4 });
  chain('steel', sag([-70, 1130, 172], [140, 1230, 214], 24), 11, () => ({ hips: 0.5, ga0: 0.5 }), { th: 4 });

  /* ---------- his shoulders: china, mended with gold, and a child on each ---------- */
  for (const [s, cx, cy, n] of [[1, 272, 716, '1L'], [-1, -196, 716, '1R']]) {
    const skin = () => two('chest', 'u' + n, 0.55), lame = (i) => form((x, y, z) => { const X = (x - cx) * s, r = 116 + 18 * i, c = cy + 44 + i * 70, d = hypot(X * 0.92 + 26, (y - cy - 20 - i * 34) * 1.02, z * 0.9 + 6) - r; return max(abs(d) - 7 - 5 * step(c - 18, c - 8, y), y - c - 12 * abs(sin(z * 0.035 + X * 0.02)), cy - 90 + i * 60 - y, -X - 96) * 0.8; }, W);
    add({ name: 'pauldron', box: s > 0 ? [cx - 120, cx + 160, cy - 130, cy + 170, -160, 150] : [cx - 160, cx + 120, cy - 130, cy + 170, -160, 150], cell: 5, tris: 2000, skin, of: 'china', lay: 'front', prims: [lame(0), lame(1)] });
    // a horn of gold that stands by his neck
    const h = curve([[cx - s * 92, 772, 70], [cx - s * 104, 690, 80], [cx - s * 74, 610, 40], [cx - s * 34, 566, -20], [cx - s * 40, 580, -80]], 5);
    tube('gold', h, h.map((_, i) => 13 - i * 0.35), 'chest', { k: 6 });
    // the child: it leans on his shoulder and looks at him
    const o = s > 0 ? [318, 660] : [-206, 670], P = (x, y, z) => [o[0] + s * x, o[1] + y, 92 + z], b = (...q) => form(q.length > 2 ? capsule(P(...q[0]), P(...q[1]), q[2], q[3] ?? q[2]) : ball(...P(...q[0]), ...q[1]), { ...W, k: 0.006 });
    add({ name: 'child', box: [o[0] - 130, o[0] + 130, o[1] - 100, o[1] + 110, 30, 170], cell: 3.6, tris: 1500, skin, of: 'china', lay: 'front', prims: [
      b([0, -48, 14], [26, 28, 26]), b([2, -62, 6], [28, 22, 27]), b([12, 0, 0], [30, 36, 26]), b([26, 36, 0], [32, 26, 26]), b([-6, -14, 14], [-34, 6, 20], 11, 9), b([-34, 6, 20], [-50, -4, 10], 9, 8), b([26, 44, 6], [66, 44, 14], 15, 11), b([66, 44, 14], [84, 70, 4], 10, 7), b([20, 50, -6], [44, 72, -6], 14, 10), b([44, 72, -6], [76, 88, -10], 9, 7),
      ...[0, 1, 2, 3].map((i) => b([34, -22, -14], [92 - i * 8, -58 + i * 18, -24], 9, 5)), b([-22, -20, -16], [-56, -52, -22], 8, 4), b([-20, -14, -16], [-48, -34, -22], 8, 4),
    ] });
  }

  /* ---------- sleeves ---------- */
  for (const [n, s] of [['1L', 1], ['1R', -1]]) {
    const U = 'u' + n, F = 'f' + n, lu = long(U), lf = long(F);
    cloth({ name: 'sleeve', of: 'robe', lay: 'front', nu: 8, na: 22, P: (u, a) => { const r = mix(84, 74, u) + 5 * sin(a * 5); return from(U, [r * sin(a), mix(0, lu + 30, u), r * cos(a)]); }, bone: (u) => two(U, F, 0.5 * step(0.7, 1, u)) });
    // the wide end of it
    if (n === '1R') cloth({ name: 'cuff', of: 'robe', lay: 'front', nu: 12, na: 26, P: (u, a) => { const e = from(F, [0, mix(-40, lf * 0.62, u), 0]), r = mix(74, 80, u); return [e[0] + r * sin(a) * 0.8, e[1] + r * cos(a) * 0.8 + step(-0.3, 1, cos(a)) * (440 * u - 60 * u ** 4 * torn((a + PI) / 2 / PI, 14, 2)), e[2] + r * sin(a) * 0.5 - 40 * u * step(0, 1, cos(a))]; }, bone: (u) => two(U, F, 0.4 + 0.6 * step(0, 0.6, u)) });
    else for (const [of, d, f] of [['robe', 0, 1], ['black', -7, -1]]) cloth({ name: 'cuff', of, ...(d ? {} : { lay: 'front' }), facing: f, nu: 12, na: 26, P: (u, a) => { const r = mix(72, 104, u) + d + 6 * sin(a * 5) * u; return from(F, [r * sin(a), mix(-30, lf + 60 + 40 * cos(a) - 40 * u ** 4 * torn((a + PI) / 2 / PI, 14, 4), u), r * cos(a)]); }, bone: (u) => two(U, F, 0.5 + 0.5 * step(0, 0.4, u)) });
  }
  // a gauntlet for the hand that holds the lantern
  const lf = long('f1R');
  add({ name: 'vambrace', near: [rig.FRAMES[rig.BONES.f1R].o.map((v, k) => v + rig.FRAMES[rig.BONES.f1R].y[k] * lf * 0.6 * rig.K), lf * 0.6], cell: 4.4, tris: 900, skin: 'f1R', of: 'steel', lay: 'front', prims: [along('f1R', (x, y, z) => { const r = line([[0, 50], [lf * 0.5, 54], [lf * 0.86, 40], [lf, 46]], y) + 4 * step(lf * 0.86, lf * 0.9, y) + 3 * bump(((y / 44) % 1) - 0.5, 0.1); return max(hypot(x, z) - r, 10 - y, y - lf - 4) * 0.85; })] });
  hand('1R', { s: 1.16, of: 'steel', joint: 'steel', fat: 1.55, curl: 1.85, paint: { lay: 'front' } });

  /* ---------- the lantern ---------- */
  const L = axis([-452, 1200, 196], [-452, 200, 196]), up = (y) => 1200 - y, six = (a) => cos(PI / 6) / cos((((a + PI / 6) % (PI / 3)) + PI / 3) % (PI / 3) - PI / 6);
  const at6 = (i, r, y) => { const a = (i * PI) / 3 + PI / 6; return L.to(r * sin(a), up(y), r * cos(a)); }, turnd = (of, rows, o = {}) => lathe(of, L, rows.map(([y, r]) => [up(y), r]), 'st', { na: 24, nu: rows.length - 1, facing: 1, ...o });
  turnd('brass', [[200, 1], [226, 7], [232, 14], [244, 8], [262, 9], [270, 20], [280, 24], [292, 14]]);
  turnd('brass', [[284, 20], [306, 44], [324, 86], [340, 118], [352, 142], [360, 144], [366, 122]], { na: 36, r: six });
  turnd('glass', [[362, 116], [440, 101], [520, 86], [572, 74]], { na: 48, nu: 6, r: (a) => six(a) * 0.97, uv: (u, a) => [fro((a / PI) * 3 + 0.5 + 0.0) * 0.96 + 0.02, u] });
  turnd('brass', [[562, 78], [572, 92], [584, 92], [596, 70], [606, 44], [622, 30], [640, 26], [656, 40], [668, 44], [682, 30], [700, 24], [714, 34], [726, 24], [740, 18]], { r: (a, u) => mix(six(a), 1, step(0.1, 0.3, u)) });
  for (let i = 0; i < 6; i++) {
    tube('brass', [at6(i, 134, 350), at6(i, 100, 574)], 6.5, 'st', { k: 5 });
    tube('gold', curve([at6(i, 140, 352), at6(i, 168, 344), at6(i, 172, 316), at6(i, 158, 300)], 3), [7, 7, 6, 6, 5, 5, 4, 3, 2, 1], 'st', { k: 4 });
    tube('brass', curve([at6(i, 60, 588), at6(i, 88, 604), at6(i, 78, 630), at6(i, 62, 618)], 3), 4.5, 'st', { k: 4 });
    // tracery over each pane
    const p = (t, y) => { const A = at6(i, mix(134, 100, (y - 350) / 224), y), B = at6(i + 1, mix(134, 100, (y - 350) / 224), y); return A.map((v, k) => mix(v, B[k], t)); };
    tube('brass', curve([p(0.12, 560), p(0.1, 440), p(0.2, 390), p(0.5, 366), p(0.8, 390), p(0.9, 440), p(0.88, 560)], 3), 3.4, 'st', { k: 4 });
  }
  for (const o of [[1, 0, 0], [0, 0, 1]]) strip('flame', [[-452, 540, 196], [-452, 460, 196], [-452, 390, 196]], 70, o, 'st');
  tube('brass', [L.to(0, up(730), 0), L.to(0, up(1748), 0)], [16, 15], 'st', { k: 10 });
  for (const [y, r] of [[1102, 24], [1340, 28], [1352, 22], [1746, 20]]) turnd('gold', [[y - 12, 14], [y - 5, r], [y + 5, r], [y + 12, 14]], { na: 14 });

  /* ---------- what stands behind him ---------- */
  const bones = (x, y) => (y < 940 ? two('dc', 'dm', step(760, 940, y)) : y < 1200 ? two('dm', 'w1', step(1000, 1200, y)) : two('w1', 'w2', step(1220, 1420, y)));
  const hulk = loft([[440, 240, 60, -400, -240], [480, 240, 170, -480, -230], [560, 240, 330, -540, -210], [680, 240, 370, -560, -200], [820, 240, 290, -540, -220], [1000, 236, 190, -500, -270], [1200, 226, 120, -500, -350], [1420, 210, 60, -560, -460], [1560, 200, 6, -570, -540]], { fat: 2, soft: 20 });
  const fur = [];
  for (let i = 0; i < 46; i++) { const a = i * 2.399, y = 470 + 14.5 * i, w = line([[470, 170], [560, 320], [680, 360], [820, 290], [1000, 190], [1180, 120]], y), p = [240 + w * 0.9 * sin(a), y, -375 + 150 * cos(a)], l = 90 + 70 * abs(sin(i * 5.1)); fur.push(form(thorn(p, [p[0] + sin(a) * l * 0.8, y - l * 0.75 + (i % 3 ? 0 : l), p[2] + cos(a) * l * 0.5 - 30], 30), { ...W, k: 0.02 })); }
  add({ name: 'hulk', box: [-300, 780, 380, 1570, -700, -100], cell: 11, tris: 5200, skin: bones, of: 'dark', ...beast, prims: [form((x, y, z) => hulk(x, y, z) - 14 * sin(x * 0.03 + y * 0.012) * sin(y * 0.021 + z * 0.02), W), ...fur] });
  // its head
  add({ name: 'muzzle', box: [40, 440, 140, 640, -420, -110], cell: 5, tris: 3200, skin: (x, y) => two('dh', 'dn', step(460, 600, y)), of: 'dark', ...beast, prims: [
    form(ball(240, 350, -290, 96, 110, 100), W), form(loft([[262, 240, 3, -270, -250], [280, 240, 40, -290, -220], [340, 240, 70, -300, -196], [400, 240, 60, -300, -170], [470, 240, 34, -290, -172], [530, 240, 8, -270, -200]], { fat: 2, soft: 6 }), { ...W, k: 0.03 }), form(ball(240, 470, -300, 110, 110, 80), { ...W, k: 0.04 }),
    ...SIDES.flatMap((s) => [form(capsule([240 + s * 14, 392, -186], [240 + s * 92, 340, -224], 15, 12), { ...W, k: 0.012 }), form(ball(240 + s * 52, 396, -196, 24, 11, 22), { ...W, sub: true, k: 0.008 }), form(thorn([240 + s * 80, 340, -270], [240 + s * 176, 296, -300], 30), { ...W, k: 0.02 }), form(thorn([240 + s * 70, 440, -230], [240 + s * 110, 560, -210], 26), { ...W, k: 0.02 }), form(thorn([240 + s * 36, 480, -220], [240 + s * 46, 610, -190], 22), { ...W, k: 0.02 })]),
    form(thorn([240, 260, -290], [250, 150, -330], 34), { ...W, k: 0.02 }), form(thorn([210, 270, -290], [180, 180, -340], 26), { ...W, k: 0.02 }),
  ] });
  for (const s of SIDES) {
    add({ name: 'eye', box: [240 + s * 50 - 34, 240 + s * 50 + 34, 370, 420, -230, -160], cell: 3.4, tris: 160, skin: 'dh', of: 'eye', prims: [form((x, y, z) => (hypot((x - 240 - s * 50) / 20, (y - 395 + s * 0.25 * (x - 240 - s * 50)) / 8, (z + 192) / 12) - 1) * 8, W)] });
    // a ram's horns, ridged, that end in points; and a second pair
    const h = curve([[240 + s * 40, 290, -290], [240 + s * 110, 190, -300], [240 + s * 210, 140, -300], [240 + s * 292, 190, -280], [240 + s * 300, 290, -240], [240 + s * 270, 350, -190], [240 + s * 330, 350, -140], [240 + s * 420, 262, -110]], 8), N = h.length - 1;
    tube('horn', h, h.map((_, i) => { const t = i / N; return line([[0, 46], [0.35, 44], [0.7, 26], [1, 1]], t) * (1 + 0.1 * sin(i * 2.1)); }), 'dh', { k: 9 });
    tube('horn', curve([[240 + s * 270, 170, -290], [240 + s * 300, 110, -300], [240 + s * 280, 40, -310]], 5), [...Array(11)].map((_, i) => 30 - 2.9 * i), 'dh', { k: 6 });
  }
  // arms as long as he is
  for (const [n, s] of [['2L', 1], ['2R', -1]]) {
    const U = 'u' + n, F = 'f' + n, lu = long(U), l = long(F), mid = (b, y) => rig.FRAMES[rig.BONES[b]].o.map((v, k) => v + rig.FRAMES[rig.BONES[b]].y[k] * y * rig.K), knot = (x, y, z) => 7 * sin(atan2(x, z) * 3 + y * 0.03) + 4 * sin(y * 0.07);
    add({ name: 'upper', near: [mid(U, lu / 2), lu / 2 + 130], cell: 7, tris: 900, skin: U, of: 'dark', prims: [along(U, (x, y, z) => (hypot(x, z) - line([[-60, 60], [0, 118], [lu * 0.5, 92], [lu, 62], [lu + 30, 30]], y) - knot(x, y, z)) * 0.7)] });
    add({ name: 'lower', near: [mid(F, l / 2), l / 2 + 120], cell: 6.4, tris: 1100, skin: F, of: 'dark', prims: [along(F, (x, y, z) => max((hypot(x, z) - line([[0, 58], [l * 0.35, 66], [l * 0.8, 40], [l, 46]], y) - 0.8 * knot(x, y, z)) * 0.7, -40 - y, y - l - 16)), ...[0, 1, 2, 3].map((i) => along(F, thorn([0, l * (0.02 + 0.2 * i), 40], [s * 20, l * (0.02 + 0.2 * i) - 110 + 14 * i, 120 - 12 * i], 26 - 3 * i), { k: 0.014 }))] });
    hand(n, { s: 1.5, of: 'dark', joint: null, claw: 0.9, nail: 'horn', fat: 1.35, curl: 0.75 });
  }
  // smoke
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399, y = 480 + 52 * i, w = line([[480, 200], [620, 370], [900, 260], [1200, 140], [1400, 80]], y), p = [240 + w * sin(a), y, -390 + 150 * cos(a)], l = 230 + 80 * sin(i * 3), d = [sin(a), cos(a)];
    strip('wisp', [p, [p[0] + d[0] * 70, y - l * 0.25, p[2] + d[1] * 40 - 20], [p[0] + d[0] * 90, y - l * 0.65, p[2] + d[1] * 60 - 50], [p[0] + d[0] * 60, y - l, p[2] - 90]], 120, i % 2 ? [d[1], 0, -d[0]] : [d[0] * 0.3, 0, 1], bones(0, y));
  }
  return S.parts;
}
await sculpted(import.meta.url, 'uncounted', { main: make });
