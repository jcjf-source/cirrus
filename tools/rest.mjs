// The Rest, after concept-art/bosses/roster/04_choir_stair/16_*.jpg: the sign for a silence, as tall as a door, with children in it who ask you for one.
// It has no back: it is the same from both sides. Run tools/night.py rest first.
import { studio, sculpted, curve, two, outline, capsule, ball, thorn, step, mix, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';

const S = studio('rest'), { form, add, tube, strip, raw, relief, W, rig } = S;
const SHAPE = [[-116, 152], [-32, 152], [-20, 236], [52, 292], [140, 368], [204, 436], [224, 612], [164, 696], [104, 780], [100, 868], [140, 948], [164, 1044], [300, 1196], [276, 1276], [224, 1292], [140, 1220], [60, 1196], [-4, 1236], [-52, 1300], [-28, 1396], [76, 1508], [52, 1572], [-52, 1532], [-164, 1444], [-244, 1348], [-252, 1252], [-236, 1140], [-148, 1036], [-76, 1004], [-84, 940], [-180, 860], [-180, 660], [-124, 580], [-32, 500], [-20, 380], [-68, 292], [-152, 220]];
// the painting stands out from it as far as it is light, so that what is dark between two bars lies deep
const high = relief('front', 3), [, , fw, fh, fl, ft, fk] = rig.maps.front, lum = (x, y) => high(clamp(((x + rig.mid - fl) * fk) / fw), clamp(((y - ft) * fk) / fh));
const skin = (x, y) => (y > 900 ? two('torso', 'hips', step(920, 1120, y)) : two('chest', 'torso', step(560, 860, y)));
const both = (f) => (x, y, z) => f(x, y, abs(z));

function make() {
  const slab = outline(SHAPE, -84, 84, { round: 6, bevel: 34 });
  // in three lengths, so that each may be fine
  for (const [y0, y1, tris] of [[140, 560, 4600], [540, 1020, 5600], [1000, 1590, 6200]]) add({ name: 'frame', box: [-360, 330, y0, y1, -140, 140], cell: 5.4, tris, skin, of: 'iron', lay: 'both', prims: [form(both((x, y, z) => max(slab(x, y, z) - 40 * (lum(x, y) - 0.4) * step(30, 70, z), y0 - y, y - y1) * 0.72), W)] });
  // two rails of bone and iron, with the ribs of a harp between them, over the front of it and over the back
  const D = (L) => L.map(([x, y]) => [660 + x * 0.8 - rig.mid, 100 + y * 0.8]), R = curve(D([[565, 90], [592, 200], [642, 330], [652, 450], [612, 560], [580, 680], [590, 800], [640, 920], [740, 1110], [830, 1230], [950, 1400]]).map(([x, y], i) => [x, y, 96 + 26 * sin((i / 10) * PI)]), 4), L = curve(D([[500, 130], [560, 230], [606, 340], [590, 480], [505, 600], [432, 700], [418, 800], [450, 900], [560, 1020], [700, 1165], [790, 1265]]).map(([x, y], i) => [x, y, 92 + 22 * sin((i / 10) * PI)]), 4);
  for (const [y0, y1, of] of [[140, 500, 'iron'], [490, 1010, 'china'], [1000, 1260, 'iron']]) add({ name: 'rails', box: [-330, 330, y0, y1, -170, 170], cell: 5, tris: 1900, skin, of, lay: 'both', prims: [R, L].flatMap((c) => c.slice(1).flatMap((p, i) => (max(p[1], c[i][1]) < y0 || min(p[1], c[i][1]) > y1 ? [] : [form(both(capsule(c[i], p, 17)), W)]))) });
  const ribs = [], across = (y, c) => { for (let i = 1; i < c.length; i++) if (c[i][1] >= y) { const t = (y - c[i - 1][1]) / (c[i][1] - c[i - 1][1] || 1); return c[i].map((v, k) => mix(c[i - 1][k], v, t)); } return c.at(-1); };
  for (let i = 0; i < 24; i++) { const y = 372 + i * 27, a = across(y + 12, L), b = across(y - 10, R); if (b[0] - a[0] > 20) ribs.push(form(both(capsule([a[0], a[1], a[2] - 6], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9, (a[2] + b[2]) / 2 + 9], 7)), W), form(both(capsule([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9, (a[2] + b[2]) / 2 + 9], [b[0], b[1], b[2] - 6], 7)), W)); }
  add({ name: 'ribs', box: [-240, 130, 350, 1030, -160, 160], cell: 5, tris: 4200, skin, of: 'china', lay: 'both', prims: ribs });
  // scrolls of gold along its edge, on both sides
  for (const L2 of [[[600, 110], [660, 190], [720, 260], [790, 320], [840, 380]], [[640, 640], [700, 620], [760, 660], [740, 740]], [[840, 690], [770, 790], [735, 880], [735, 960], [775, 1060]], [[520, 1190], [600, 1160], [690, 1190], [760, 1245]], [[540, 1240], [590, 1290], [650, 1310], [700, 1280]], [[330, 1420], [420, 1400], [520, 1360], [550, 1300]], [[330, 1450], [350, 1560], [430, 1660], [550, 1760]], [[420, 1420], [450, 1540], [520, 1660], [590, 1760]], [[500, 1440], [510, 1560], [560, 1660]]])
    for (const s of SIDES) { const c = curve(D(L2).map(([x, y]) => [x, y, s * 88]), 5); tube('gold', c, c.map((_, i) => 9 * sin(mix(0.35, 2.8, i / c.length))), (t) => skin(0, mix(c[0][1], c.at(-1)[1], t)), { k: 5 }); }

  /* ---------- the children: bandaged eyes, and a finger to the lips ---------- */
  // where a head is, how far out of it, which way it looks (-1 left, 1 right), how large; where its elbow and its hand are
  for (const [x, y, z, look, k, el, ha] of [
    [730, 540, 126, 0.2, 1, [790, 700], [742, 610]], [825, 440, 140, 0.5, 1, [820, 600], [862, 520]], [932, 520, 86, 1, 1, [910, 690], [968, 610]], [872, 385, 70, 1, 0.92], [742, 262, 66, 1, 0.9], [495, 722, 128, 0, 1, [400, 890], [458, 800]], [360, 730, 84, -1, 1, [340, 900], [318, 830]], [468, 588, 62, -1, 0.95],
    [845, 1112, 112, 0.8, 1, [890, 1260], [908, 1190]], [452, 1228, 124, 0, 1, [380, 1390], [446, 1320]], [312, 1290, 84, -1, 1, [290, 1440], [262, 1380]], [405, 1172, 60, -0.6, 0.9],
  ]) {
    const [[X, Y]] = D([[x, y]]), r = 48 * k, P = (a, b, c) => [X + a * k, Y + b * k, z + c * k], nose = P(look * 46, 14, 46 * (1 - 0.8 * abs(look))), E = el && D([el])[0], H = ha && D([ha])[0], f = (g, o) => form(both(g), { ...W, ...o }),
      prims = [
        form(both((a, b, c) => (ball(X, Y, z, r * 0.94, r * 1.1, r)(a, b, c) - 11 * (lum(a, b) - 0.5) * step(0, 20, c - z)) * 0.7), W), f(ball(...P(look * 16, 26, 16), 30 * k, 26 * k, 28 * k), { k: 0.01 }), f(ball(...nose, 7, 8, 8), { k: 0.008 }),
        // curls
        ...Array.from({ length: 9 }, (_, i) => { const a = -1.9 + i * 0.47; return f(ball(...P(44 * sin(a), -40 * cos(a) - 6, 4 + 8 * sin(i * 3)), 17 * k, 16 * k, 20 * k), { k: 0.012 }); }),
        // the bandage
        form(both((a, b, c) => max(hypot((a - X) / 0.96, c - z) - r - 3.5, abs(b - Y - 5 - 0.05 * (a - X)) - 13 * k)), { ...W, k: 0.003 }),
        f(capsule(P(0, 44, -4), P(-look * 10, 78, -18), 20 * k, 26 * k), { k: 0.01 }), f(ball(...P(-look * 14, 104, -26), 50 * k, 40 * k, 34 * k), { k: 0.02 }),
      ];
    if (E) {
      const h = [H[0], H[1], z + 34], e = [E[0], E[1] - 6, z - 2], sh = P(-look * 14 + (E[0] < X ? -36 : 36), 92, -22), m = P(look * 40, 34, 44 * (1 - 0.7 * abs(look)));
      prims.push(f(capsule(sh, e, 17, 14), { k: 0.012 }), f(capsule(e, h, 14, 10), { k: 0.008 }), f(ball(h[0], h[1], h[2], 14, 15, 12), { k: 0.006 }), f(capsule(h, m, 6, 4.5), { k: 0.003 }));
    }
    add({ name: 'child', box: [X - 100, X + 100, Y - 90, Y + 190, -215, 215], cell: 4.6, tris: el ? 1900 : 1100, skin: () => skin(X, Y), of: 'china', lay: 'both', bare: (x, y, c) => c[1] < 0.085, prims });
  }

  /* ---------- clocks with no faces ---------- */
  const wheel = (of, bone, [x, y], z, r, n, w, spokes = 6) => add({ name: 'wheel', box: [x - r - 16, x + r + 16, y - r - 16, y + r + 16, z - w - 6, z + w + 6], cell: 4.4, tris: 900, skin: bone, of, prims: [form((X, Y, Z) => { const a = atan2(X - x, Y - y), q = hypot(X - x, Y - y), t = n ? 7 * clamp(cos(a * n) * 2.4, -1, 1) : 0; return max(min(max(q - r - t, r * 0.76 - q), max(q - r * 0.82, abs((((a / (2 * PI)) * spokes + 9.5) % 1) - 0.5) * ((2 * PI) / spokes) * q - r * 0.07), abs(q - r * 0.2) - r * 0.08), abs(Z - z) - w) * 0.8; }, W)] });
  const g = D([[575, 430], [775, 950], [300, 1560]]);
  wheel('brass', 'g0', g[0], 0, 66, 20, 12); wheel('brass', 'g1', g[1], 0, 78, 22, 12); wheel('brass', 'g2', g[2], 0, 66, 20, 12);
  for (const [i, z, c, hands, bar] of [
    [0, 60, [325, 440], [[90, 860, 200, 685], [380, 330], [222, 388], [345, 550]], [560, 560]], [1, 40, [990, 300], [[1162, 568, 1075, 410], [918, 178]], [880, 350]], [2, 70, [925, 880], [[1125, 1292, 1055, 1150], [882, 798], [1050, 690]], [810, 930]], [3, 60, [265, 1010], [[64, 1352, 140, 1222], [230, 935], [318, 1112]], [400, 950]],
  ]) {
    const [[X, Y]] = D([c]), n = 'n' + i;
    wheel('brass', n, [X, Y], z, 34, i % 2 ? 16 : 0, 8, 5);
    for (const [x, y, mx, my] of hands) {
      const [[A, B]] = D([[x, y]]), l = hypot(A - X, B - Y), d = [(A - X) / l, (B - Y) / l], p = (t, s = 0) => [X + d[0] * l * t - d[1] * s, Y + d[1] * l * t + d[0] * s, z];
      const q = [form(capsule(p(0), p(0.74), 6.5, 4.5), W), form(thorn(p(0.72), p(1), mx ? 12 : 10), W), ...SIDES.map((s) => form(thorn(p(0.76), p(0.7, s * (mx ? 24 : 18)), 6), W))];
      if (mx) { const [[a, b]] = D([[mx, my]]); q.push(form((x, y, w) => max(min(abs(hypot(x - a, y - b) - 25) - 6, hypot(x - a, y - b) - 13), abs(w - z) - 9), W)); }
      add({ name: 'hand', box: [min(X, A) - 40, max(X, A) + 40, min(Y, B) - 40, max(Y, B) + 40, z - 16, z + 16], cell: 4.2, tris: mx ? 620 : 260, skin: n, of: 'gold', prims: q });
    }
    const [[a, b]] = D([bar]);
    tube('brass', [[X, Y, z - 14], [mix(X, a, 0.5), mix(Y, b, 0.5), z - 20], [a, b, 0]], [7, 6, 8], i < 2 ? 'chest' : 'torso', { k: 6 });
  }

  /* ---------- what drips from it, and the leaves of gold ---------- */
  for (const [x, y, l] of [[478, 240, 90], [505, 250, 130], [770, 1390, 170], [795, 1400, 70], [440, 1720, 130], [415, 1690, 70], [835, 760, 90], [400, 960, 130], [455, 990, 110], [700, 1380, 60], [560, 1800, 60]]) { const [[a, b]] = D([[x, y]]), z = 40 * sin(x); tube('black', [[a, b - 14, z], [a, b + l * 0.24, z], [a, b + l * 0.6, z], [a, b + l * 0.74, z], [a, b + l * 0.8, z]], [9, 4, 2.6, 6, 0.6], skin(a, b), { k: 5 }); }
  for (const L2 of [[[400, 930], [430, 1020], [490, 1030], [530, 980]], [[620, 1420], [660, 1480], [720, 1460], [730, 1390]], [[430, 1700], [470, 1750], [500, 1720]], [[500, 1740], [550, 1810], [600, 1810]], [[830, 770], [890, 760], [900, 700]]]) for (const z of [30, -40]) tube('black', curve(D(L2).map(([x, y]) => [x, y, z]), 5), 6, skin(0, D(L2)[0][1]), { k: 5 });
  for (let i = 0; i < 22; i++) { const a = i * 2.399, r = 330 + 200 * abs(sin(i * 5.3)), y = 240 + ((i * 397) % 1200), c = [r * sin(a), y, r * cos(a)], l = 14 + 16 * abs(sin(i * 2.7)), t = i * 1.3, d = [sin(t), cos(t), 0]; strip('leaf', [c.map((v, k) => v - d[k] * l), [c[0], c[1], c[2] + 9], c.map((v, k) => v + d[k] * l)], l * 0.9, [cos(t) * 0.5, -sin(t) * 0.5, 1], 'q' + (i % 2)); }
  return S.parts;
}
await sculpted(import.meta.url, 'rest', { main: make });
