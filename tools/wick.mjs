// Sister Wick, after concept-art/bosses/roster/03_thousand_lamps/09_sister_wick.jpg: a saint of wax in a black habit, her braids alight. Run tools/night.py wick first.
import { studio, sculpted, breadths, curve, torn, two, read, fro, loft, capsule, ball, thorn, outline, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';
import { BREADTHS } from '../js/nightrigs.js';

const S = studio('wick'), { form, add, cloth, tube, beads, chain, arm, hand, halo, strip, W, rig } = S;
const LINES = [930, 1150, 1370], hung = breadths(BREADTHS, LINES);
const ROWS = [[800, 6, 112, -78, 84], [850, 12, 136, -96, 98], [930, 22, 172, -128, 116], [1050, 38, 222, -172, 146], [1200, 56, 286, -226, 180], [1400, 80, 348, -286, 220], [1560, 96, 384, -330, 240]];
const gown = (y, a, out = 0, k = 1) => {
  const [x, w, b, f] = read(ROWS, y), g = k * step(860, 1300, y), fold = g * (13 * sin(a * 11 + 0.9 * sin(y * 0.006)) + 7 * sin(a * 23 + y * 0.004)) + out;
  return [x + (w + fold) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold) * cos(a)];
};

function make() {
  /* ---------- head: wrapped, blindfolded, and running ---------- */
  const skull = loft([[212, 12, 20, -60, 16], [226, 12, 44, -72, 36], [250, 10, 55, -80, 46], [290, 8, 57, -78, 52], [330, 6, 54, -70, 50], [360, 5, 45, -54, 50], [380, 2, 30, -34, 48], [394, 0, 12, -10, 40]], { fat: 2.15, soft: 6 });
  add({ name: 'head', box: [-70, 90, 190, 402, -90, 74], cell: 3, tris: 2000, skin: 'head', of: 'wax', lay: 'front', prims: [
    form(skull, W), form(capsule([-9, 306, 52], [-12, 328, 63], 4, 6.5), { ...W, k: 0.012 }), form(ball(-10, 344, 52, 15, 4, 8), { ...W, k: 0.005 }), form(ball(-9, 353, 51, 12, 5, 7), { ...W, k: 0.005 }), form(ball(-6, 377, 42, 13, 9, 10), { ...W, k: 0.01 }),
    form((x, y, z) => max(skull(x, y, z) - 5, abs(y - 284 - 0.1 * x) - 24), { ...W, k: 0.003 }),
  ] });
  const throat = loft([[370, 34, 34, -46, 34], [410, 30, 42, -48, 34], [440, 26, 60, -56, 40], [470, 22, 100, -62, 46]]);
  add({ name: 'neck', box: [-90, 130, 366, 474, -70, 60], cell: 5, tris: 320, skin: (x, y) => two('neck', 'head', step(430, 380, y)), of: 'wax', lay: 'front', prims: [form(throat, W)] });
  // the hood stands off her face, and falls to her shoulders
  const HOOD = [[186, 26, 2, -50, -30], [190, 26, 26, -84, 12], [198, 26, 50, -100, 40], [210, 26, 70, -112, 50], [240, 26, 88, -124, 58], [300, 28, 104, -132, 54], [360, 34, 126, -136, 46], [410, 44, 174, -138, 40], [450, 52, 244, -138, 34], [492, 56, 310, -136, 20]];
  cloth({ name: 'hood', of: 'habit', lay: 'front', nu: 22, na: 44, a0: 0, a1: 1, P: (u, v) => {
    const y = mix(186, 470 + 34 * sin(v * PI * 2) ** 2, u), [x, w, b, f] = read(HOOD, y), open = mix(0.02, 0.62, step(0, 0.3, u)) + 0.28 * step(0.6, 1, u), a = mix(open, 2 * PI - open, v), fold = 7 * step(330, 480, y) * sin(a * 9);
    return [x + (w + fold) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold) * cos(a) + 8 * step(0.12, 0, min(v, 1 - v))];
  }, bone: (u) => two('head', 'chest', 0.75 * step(0.55, 1, u)) });
  // and its gold border
  for (const v of [0, 1]) tube('gold', Array.from({ length: 18 }, (_, i) => { const u = i / 17, y = mix(187, 472, u), [x, w, b, f] = read(HOOD, y), o = mix(0.02, 0.62, step(0, 0.3, u)) + 0.28 * step(0.6, 1, u), a = v ? 2 * PI - o : o; return [x + (w + 2) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + 2) * cos(a) + 9]; }), 3.6, (t) => two('head', 'chest', 0.75 * step(0.55, 1, t)));
  halo({ x: 30, y: 270, z: -60, inner: 112, outer: 138, from: -1.9, to: 1.9, bone: 'halo', th: 4.6, fret: 26, tris: 3800, rays: [[0, 196, 11], [-23, 160, 6], [23, 162, 6], [-45, 186, 10], [45, 186, 10], [-68, 164, 6], [68, 164, 6], [-90, 186, 9], [90, 198, 9], [-108, 160, 6], [108, 160, 6]] });

  /* ---------- body ---------- */
  const trunk = loft([[430, 14, 74, -52, 30], [462, 12, 132, -66, 50], [500, 10, 146, -76, 68], [560, 4, 128, -78, 96], [600, 2, 122, -76, 96], [640, 0, 110, -70, 74], [700, -4, 100, -66, 66], [770, 0, 104, -70, 72], [830, 8, 124, -88, 86], [900, 14, 146, -104, 96]], { fat: 2.2, soft: 7 });
  add({ name: 'body', box: [-160, 180, 426, 900, -110, 130], cell: 5.6, tris: 2600, skin: (x, y) => (y > 780 ? two('torso', 'hips', step(800, 870, y)) : two('chest', 'torso', step(640, 730, y))), of: 'habit', lay: 'front', prims: [
    form((x, y, z) => max(trunk(x, y, z), y - 896), W), form(ball(-46, 558, 60, 50, 46, 40), { ...W, k: 0.02 }), form(ball(58, 556, 60, 54, 48, 42), { ...W, k: 0.02 }),
  ] });
  // her corset, its ribs of iron standing off it, and its point
  const ribs = (x, y, z) => trunk(x, y, z) - 6 - 4 * max(bump(abs(((x + 24) / 40 + 40.5) % 1) - 0.5, 0.09), bump(y - 688, 7), bump(y - 628 - 0.1 * abs(x + 24), 6));
  add({ name: 'corset', box: [-140, 140, 600, 810, -90, 110], cell: 4.2, tris: 2200, skin: (x, y) => two('chest', 'torso', step(640, 730, y)), of: 'iron', lay: 'front', prims: [form((x, y, z) => max(ribs(x, y, z), 612 + 0.16 * abs(x + 30) * step(0, 60, abs(x + 30)) - y, y - 800 + 0.62 * abs(x + 30) * step(-10, 40, z)), W)] });
  // plates on her hips
  for (const s of SIDES) add({ name: 'tasset', box: s < 0 ? [-200, -40, 730, 980, -90, 140] : [40, 260, 700, 1000, -100, 150], cell: 5, tris: 900, skin: () => two('hips', s > 0 ? 'ga1' : 'ga7', 0.35), of: 'iron', lay: 'front', prims: [
    form((x, y, z) => { const [c, w, b, f] = read(ROWS, y), g = hypot((x - c) / (w + 22), (z - (b + f) / 2) / ((f - b) / 2 + 20)) - 1, a = atan2((x - c) / w, (z - (b + f) / 2) / ((f - b) / 2)) * s, low = s > 0 ? line([[0.1, 780], [0.5, 900], [1.2, 975], [1.5, 930], [2.2, 900]], a) : line([[0.1, 780], [0.6, 820], [1.2, 960], [1.6, 920], [2.2, 880]], a);
      return max(abs(g * 150) - 6, y - low + 12 * sin(a * 14), 738 + 22 * abs(sin(a * 5)) - y, 0.24 - a > 0 ? (0.24 - a) * 150 : -9, (a - 2.1) * 150) * 0.7; }, W),
  ] });
  // wax that has run down her and hangs in drops
  const drip = (x, y, z, l, r, bone) => { const p = [form(capsule([x, y, z], [x, y + l, z + 5], r, r * 0.55), W), form(ball(x, y + l, z + 5, r * 0.95, r * 1.5, r * 0.95), W)]; return { p, bone }; };
  add({ name: 'drips', box: [-60, 130, 480, 700, 30, 130], cell: 3.4, tris: 700, skin: 'chest', of: 'wax', lay: 'front', prims: [drip(44, 520, 104, 140, 6), drip(24, 520, 102, 42, 5), drip(68, 520, 98, 80, 5), drip(90, 510, 86, 46, 5), drip(-20, 500, 86, 30, 4)].flatMap((d) => d.p) });
  for (const [s, n, pts] of [[1, '1L', [[0.35, 60], [0.6, 84], [0.85, 52]]], [-1, '1R', [[0.3, 50], [0.55, 90], [0.9, 60]]]]) {
    const F = rig.FRAMES[rig.BONES['f' + n]], H = [F.o[0] / rig.K, rig.floor - F.o[1] / rig.K, F.o[2] / rig.K], T = S.from('f' + n, [0, S.long('f' + n), 0]);
    add({ name: 'drips', box: [min(H[0], T[0]) - 40, max(H[0], T[0]) + 40, 660, 900, -40, 110], cell: 3.6, tris: 420, skin: 'f' + n, of: 'wax', prims: pts.flatMap(([t, l]) => drip(mix(H[0], T[0], t), mix(H[1], T[1], t) + 10, mix(H[2], T[2], t), l, 5).p) });
  }
  // her beads, and the cross on them
  beads('bead', curve([[-36, 440, 42], [-52, 480, 70], [-50, 520, 92], [-32, 546, 102], [10, 500, 92], [50, 460, 64], [88, 410, 30]], 8), 5.4, 'chest', 11);
  add({ name: 'cross', box: [-60, 0, 520, 610, 84, 120], cell: 2.6, tris: 420, skin: 'chest', of: 'gold', lay: 'front', prims: [form(capsule([-30, 528, 104], [-30, 602, 104], 5, 4), W), form(capsule([-52, 552, 104], [-6, 552, 104], 5), W), form(ball(-30, 552, 106, 9, 9, 7), W)] });
  beads('bead', curve([[60, 830, 100], [80, 900, 130], [104, 980, 164], [140, 1050, 182], [176, 1062, 170], [186, 1000, 150], [160, 920, 124]], 8), 6, () => 'ga1', 13);

  /* ---------- the gown ---------- */
  const down = (u) => 820 + 740 * u;
  cloth({ name: 'gown', of: 'shift', lay: 'front', nu: 30, na: 88, P: (u, a) => { const p = gown(down(u), a); return [p[0], p[1] - 70 * u ** 8 * torn((a + PI) / (2 * PI), 34, 3), p[2]]; }, bone: (u, a) => hung(down(u), a) });
  cloth({ name: 'inside', of: 'habit', nu: 8, na: 32, P: (u, a) => gown(1000 + 500 * u, a, -26, 0.6), bone: (u, a) => hung(1000 + 500 * u, a) });
  // black cloth over it, open before her and in tatters; a piece for each breadth but the first
  for (const [a0, a1, y1, seed] of [[0.62, 1.5, 1500, 1], [1.3, 2.35, 1620, 2], [2.1, 3.25, 1560, 3], [3.05, 4.2, 1610, 4], [4.0, 5.05, 1590, 5], [4.85, 5.72, 1540, 6]])
    cloth({ name: 'rag', of: 'rag', nu: 14, na: 9, a0, a1, P: (u, a) => { const y = mix(840, y1, u), t = (a - a0) / (a1 - a0); const p = gown(y, a, 16 + 34 * u + 12 * sin(t * 9 + seed), 1.3); return [p[0] + 60 * u * u * sin(a), y - 26 * u * sin(t * PI), p[2] - 90 * u * u * step(0, -1, cos(a))]; }, uv: (u, a) => [fro((a - a0) / (a1 - a0) + seed * 0.37), u], bone: (u, a) => hung(mix(840, y1, u), a) });
  // the panel down her front
  cloth({ name: 'panel', of: 'habit', lay: 'front', nu: 16, na: 4, a0: -1, a1: 1, P: (u, q) => { const y = mix(800, 1448, u), w = line([[800, 44], [1100, 34], [1340, 50], [1380, 54], [1448, 2]], y), x = line([[800, -30], [1100, -22], [1448, 0]], y) + q * w, a = atan2(x - read(ROWS, y)[0], 200), p = gown(y, a, 30, 0); return [x, y, p[2] + 6 * (1 - q * q)]; }, bone: (u, q) => hung(mix(800, 1448, u), -0.12 + q * 0.12) });
  for (const s of SIDES) tube('gold', Array.from({ length: 16 }, (_, i) => { const y = mix(806, 1444, i / 15), w = line([[800, 44], [1100, 34], [1340, 50], [1380, 54], [1448, 2]], y), x = line([[800, -30], [1100, -22], [1448, 0]], y) + s * w; return [x, y, gown(y, atan2(x - read(ROWS, y)[0], 200), 34, 0)[2]]; }), 3.4, (t) => hung(mix(800, 1448, t), -0.12), { k: 4 });
  // one bare foot
  add({ name: 'foot', box: [40, 140, 1440, 1630, -40, 80], cell: 5, tris: 420, skin: () => two('gb0', 'gc0', 0.7), of: 'wax', lay: 'front', prims: [form(capsule([80, 1440, 0], [86, 1540, 10], 22, 24), W), form(capsule([86, 1540, 10], [88, 1604, 44], 28, 18), { ...W, k: 0.02 })] });
  add({ name: 'foot', box: [-60, 40, 1440, 1610, -80, 40], cell: 5.4, tris: 300, skin: () => two('gb0', 'gc0', 0.7), of: 'wax', prims: [form(capsule([-6, 1440, -30], [-10, 1530, -30], 22, 24), W), form(capsule([-10, 1530, -30], [-14, 1586, -4], 26, 16), { ...W, k: 0.02 })] });

  /* ---------- arms ---------- */
  for (const [n, s] of [['1L', 1], ['1R', -1]]) {
    arm(n, { r: [40, 34, 22], of: 'wax', ball: 'wax' });
    hand(n, { s: 0.52, claw: 0.55, joint: null, fat: 1.5, curl: 0.5, paint: { lay: 'front' } });
    const U = 'u' + n, F = 'f' + n, l = S.long(U), c = S.from(U, [0, 60, 0]);
    // a plate of ribs on her shoulder, over a black sleeve that hangs open from the elbow
    add({ name: 'pauldron', box: [c[0] - 110, c[0] + 110, 440, 640, -110, 100], cell: 4.6, tris: 1300, skin: U, of: 'iron', lay: 'front', prims: [
      S.along(U, (x, y, z) => { const a = atan2(x, z), r = 54 + 0.17 * y + 3.5 * max(bump(((a / (2 * PI)) * 9 + 9.5) % 1 - 0.5, 0.1), bump(y - 74, 7), bump(y - 118 - 8 * sin(a * 4.5), 6)); return max(abs(hypot(x, z) - r + 4) - 5, -34 - y, y - 118 - 13 * abs(sin(a * 4.5))) * 0.72; }),
    ] });
    cloth({ name: 'sleeve', of: 'habit', lay: 'both', nu: 8, na: 26, P: (u, a) => S.from(U, [(46 + 8 * u + 4 * sin(a * 6)) * sin(a), mix(0, l + 6, u), (46 + 8 * u + 4 * sin(a * 6)) * cos(a)]), bone: () => U });
    cloth({ name: 'cuff', of: 'rag', nu: 10, na: 20, facing: s, P: (u, a) => { const e = S.from(U, [0, l - 24, 0]), r = 54 + 38 * u + 9 * u * sin(a * 5), d = 0.5 + 0.5 * cos(a - s * 1.9); return [e[0] + r * sin(a) + s * 16 * u, e[1] - s * sin(a) * 26 + (80 + 330 * d) * u, e[2] + r * 0.8 * cos(a) - 50 * u * d]; }, uv: (u, a) => [fro(a * 0.7 + 0.2), u * 0.98], bone: (u) => two(U, F, 0.45 * step(0, 0.3, u)) });
  }

  /* ---------- the veil down her back ---------- */
  const VEIL = [[330, 26, 104, -138], [500, 24, 190, -160], [700, 28, 214, -210], [930, 34, 240, -290], [1200, 40, 280, -390]];
  cloth({ name: 'veil', of: 'rag', nu: 18, na: 18, a0: -1, a1: 1, P: (u, q) => { const y = mix(330, 1230, u), [x, w, b] = read(VEIL, y), f = 10 * sin(q * 11) * step(0, 0.4, u); return [x - (w + f) * sin(q * 1.35), y - 20 * u * cos(q * 7), b + (1 - cos(q * 1.35)) * w * 0.7 + f]; }, uv: (u, q) => [q / 2 + 0.5, u], bone: (u) => { const y = mix(330, 1230, u), i = clamp((y - 330) / 215, 0, 2.999), k = Math.floor(i); return two('v' + k, 'v' + (k + 1), step(0.2, 1, i - k)); } });

  /* ---------- her braids: three strands, and the fire that lives on them ---------- */
  for (const [n, s] of [['a', 1], ['b', -1]]) {
    const at0 = (i) => rig.FRAMES[rig.BONES[n + i]].o.map((v, k) => (k === 1 ? rig.floor - v / rig.K : v / rig.K)), J = [0, 1, 2, 3, 4, 5].map(at0), last = J[5].map((v, k) => v + (J[5][k] - J[4][k]) * 0.9),
      line3 = curve([...J, last], 14), N = line3.length - 1, bone = (t) => { const q = clamp(t * 6, 0, 4.999), k = Math.floor(q); return two(n + k, n + (k + 1), step(0.1, 0.9, q - k)); };
    const side = (i) => { const a = line3[max(0, i - 1)], b = line3[min(N, i + 1)], d = b.map((v, k) => v - a[k]), l = hypot(d[2], d[0]) || 1, X = [d[2] / l, 0, -d[0] / l], L = hypot(...d), D = d.map((v) => v / L), Y = [D[1] * X[2] - D[2] * X[1], D[2] * X[0] - D[0] * X[2], D[0] * X[1] - D[1] * X[0]]; return [X, Y]; };
    for (const p of [0, 1, 2]) for (const [of, i0, i1] of [['hair', 0, Math.floor(N * 0.5)], ['ember', Math.floor(N * 0.5), N]]) {
      const pts = [], r = [];
      for (let i = i0; i <= i1; i++) { const t = i / N, w = 30 * (1 - 0.62 * t) * step(-0.12, 0.08, t), q = i * 0.62 + (p * 2 * PI) / 3, [X, Y] = side(i); pts.push(line3[i].map((v, k) => v + X[k] * w * sin(q) + Y[k] * w * 0.52 * sin(2 * q))); r.push(w * 0.66); }
      tube(of, pts, r, (t) => bone((i0 + t * (i1 - i0)) / N), { k: 6 });
    }
    for (let j = 0; j < 11; j++) {
      const t = 0.4 + 0.058 * j, i = Math.round(t * N), c = line3[i], h = 150 + 90 * abs(sin(j * 2.4 + s)), w = 96 + 36 * sin(j * 1.7), dir = [s * (24 + 40 * sin(j * 2.1)), -h * (0.7 + 0.3 * cos(j * 1.3)), -70 - 60 * abs(sin(j * 1.1))];
      strip(j % 2 ? 'flame' : 'flame2', [0, 1, 2, 3].map((q) => c.map((v, k) => v + dir[k] * (q / 3) + (k === 1 ? 26 : 0) + (k === 0 ? 14 * sin(q * 2 + j) * (q / 3) : 0))), w, j % 3 ? [0.4 * s, 0, 1] : [1, 0, 0.3], bone(t));
    }
    // and the loose ends of them, all fire
    for (let j = 0; j < 6; j++) strip(j % 2 ? 'flame' : 'flame2', curve([J[5], last.map((v, k) => v + [30 * sin(j * 2), 20 * cos(j), 0][k]), last.map((v, k) => v + [s * 40 + 70 * sin(j * 2.3), 90 + 50 * cos(j * 1.9), -130][k]), last.map((v, k) => v + [s * 20 + 120 * sin(j * 1.7), 60 + 90 * cos(j * 2.7), -290 - 40 * sin(j)][k])], 3), 100, j % 2 ? [1, 0.2, 0] : [0, 1, 0.4], n + 5);
  }
  return S.parts;
}
await sculpted(import.meta.url, 'wick', { main: make });
