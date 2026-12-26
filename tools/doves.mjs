// The Nine Doves, after their turnaround: the crowned one, porcelain over clockwork, and one of the eight. Run tools/shelf.py doves first.
// Three sculptures: main (her), dove (one of the eight, from its beak to its tail) and wings (its two wings, spread).
import fs from 'fs';
import { sculpted, studio, loft, capsule, ball, thorn, cloth, line, step, mix, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, Raw, K } from './turnaround.mjs';
import { lay } from '../js/shelfrig.js';

const S = studio('doves'),
  { rig, form, part, at, two } = S;
const SHELL = { color: [0x9a9185, 0xd8d1c6] },
  GOLD = { color: [0x4a3417, 0x94703a] },
  DARK = { color: [0x14100e, 0x241c16] };
const SKIN = [1, 1, 1, 'body'],
  OWN = (code) => [0, 0, 0, code];

// how much of her sheet is there at a spot of the painting
const pic = fs.existsSync(new URL('./doves.rgb', import.meta.url)) ? fs.readFileSync(new URL('./doves.rgb', import.meta.url)).subarray(2048 * 2048 * 3) : null;
const there = (code, side) => {
  const m = lay(rig, code, side);
  return (x, y) => {
    const u = Math.floor((m[0] + x * K * m[2]) * 2048),
      v = Math.floor((m[1] + (rig.floor - y) * K * m[3]) * 2048);
    return u < 0 || v < 0 || u > 2047 || v > 2047 ? 0 : pic[v * 2048 + u];
  };
};
// two sheets, one for each side of it, over whatever is painted between x0 and x1, y0 and y1. A square nobody painted on is left out
function sheets(parts, { name, x: [x0, x1], y: [y0, y1], nx, ny, Z, thick, bone, code, group, to = (x, y, z) => at(x, y, z) }) {
  for (const f of [1, -1]) {
    const m = new Raw(false),
      seen = there(code, f > 0 ? 'front' : 'back'),
      P = (i, j) => [mix(x0, x1, i / nx), mix(y0, y1, j / ny)],
      place = (x, y) => to(x, y, Z(x, y) + f * thick(x, y)),
      full = (i, j) => { for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) if (seen(...P(i + a / 8, j + b / 8)) > 60) return true; return false; },
      had = {},
      v = (i, j) => (had[i + ',' + j] ??= (() => {
        const [x, y] = P(i, j), d = (a, b) => b.map((q, k) => q - a[k]),
          U = d(place(x - 1, y), place(x + 1, y)), W = d(place(x, y + 1), place(x, y - 1)),
          n = [U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]].map((q) => q * f);
        return m.v(place(x, y), n, [0.6, 0.57, 0.52], bone(x, y));
      })());
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (full(i, j)) {
      const q = [v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)];
      m.t(q[0], q[1], q[2]);
      m.t(q[0], q[2], q[3]);
    }
    parts.push({ name, group, raw: m.mesh, view: f > 0 ? [1, 0, 0, code] : [0, 0, 1, code] });
  }
}
const B = (o) => Object.entries(o).filter(([, w]) => w > 0.002).map(([n, w]) => [rig.BONES[n], w]);
// a point that slides along a chain of bones
const along = (names, t) => {
  t = max(0, min(names.length - 1, t));
  const i = min(names.length - 2, Math.floor(t));
  return B({ [names[i]]: 1 - (t - i), [names[i + 1]]: t - i });
};

function make() {
  const parts = [];
  const add = (o) => parts.push(part(o));
  /* ---------- her body: one shape, from the crown of her head to her rump ---------- */
  const trunk = loft([[477, 0, 1, 1443, 1447], [480, 0, 12, 1430, 1461], [486, 0, 21, 1419, 1474], [494, 0, 31, 1407, 1489], [508, 0, 40, 1398, 1500], [522, 0, 50, 1386, 1511], [540, 0, 54, 1377, 1519], [562, 0, 57, 1370, 1522], [585, 0, 60, 1361, 1508], [610, 0, 61, 1347, 1491], [632, 0, 66, 1331, 1487], [655, 0, 78, 1317, 1489], [680, 0, 90, 1301, 1495], [710, 0, 97, 1284, 1502], [750, 0, 104, 1267, 1506], [800, 0, 107, 1249, 1500], [850, 0, 104, 1228, 1478], [880, 0, 97, 1212, 1457], [910, 0, 88, 1195, 1424], [940, 0, 78, 1178, 1382], [970, 0, 62, 1160, 1326], [1000, 0, 38, 1142, 1240], [1034, 0, 12, 1122, 1170]], { soft: 7 }),
    thigh = loft([[830, 54, 38, 1280, 1405], [880, 60, 37, 1290, 1396], [920, 62, 30, 1305, 1384], [952, 60, 17, 1325, 1366]]);
  const spine = (q, y) => (y > 640 ? two('neck', 'body', step(640, 720, y)) : two('head', 'neck', step(585, 640, y)));
  add({ name: 'trunk', box: [-122, 122, 472, 1040, 1112, 1530], cell: 5, tris: 4200, skin: spine, view: SKIN,
    // her crown may be on somebody else's head, and then she is bald
    bare: (x, y, z) => (z < 1530 && y < 560 && (y - 524) * -0.955 + (z - 1441) * -0.297 > -19 ? [0.66, 0.62, 0.56] : null), prims: [
    form((q, y, z) => {
      const wheel = max(hypot(y - 722, z - 1362) - 50, 90 - q); // a hollow where the wheel turns
      return max(trunk(q, y, z) - 2.2 * bump(y - 690, 40) * abs(sin(atan2(q, z - 1390) * 9)), 478 - y, y - 1034, -wheel);
    }, SHELL),
    form((q, y, z) => max(thigh(q, y, z), 846 - y, y - 956), { ...SHELL, k: 0.02 }),
  ] });
  // brow, eye, and the ring round it
  add({ name: 'eye', box: [30, 70, 530, 582, 1440, 1500], side: 1, cell: 2.4, tris: 260, skin: 'head', view: OWN('eye'), prims: [form(ball(44, 555, 1470, 13, 15, 16), DARK)] });
  add({ name: 'eye', box: [30, 70, 530, 582, 1440, 1500], side: -1, cell: 2.4, tris: 260, skin: 'head', view: OWN('eye'), prims: [form(ball(44, 555, 1470, 13, 15, 16), DARK)] });
  add({ name: 'beak', box: [-30, 30, 556, 636, 1486, 1556], cell: 2.4, tris: 620, skin: 'head', view: [1, 1, 0.4, 'body'], prims: [
    form(ball(9, 571, 1507, 11, 8, 13), SHELL),
    form((q, y, z) => { // hooked, narrow, coming down over the lower half
      const t = step(1494, 1551, z), c = 583 + 20 * t * t, w = mix(20, 1.5, t ** 1.3), h = mix(12, 3, t);
      return max((hypot(q / w, (y - c) / h) - 1) * min(w, h), 1488 - z, z - 1551);
    }, GOLD),
  ] });
  // the lower half of it opens, and it is dark in there
  add({ name: 'throat', box: [-20, 20, 578, 606, 1470, 1514], cell: 2.4, tris: 160, skin: 'head', view: OWN('eye'), prims: [form(ball(0, 592, 1490, 12, 6, 16), DARK)] });
  add({ name: 'jaw', box: [-26, 26, 580, 616, 1474, 1534], cell: 2.2, tris: 260, skin: 'jaw', view: [1, 1, 0.4, 'body'], prims: [
    form((q, y, z) => { const t = step(1488, 1526, z), c = 597 + 7 * t, w = mix(17, 2, t); return max((hypot(q / w, (y - c) / 5) - 1) * min(w, 5), 1484 - z, z - 1526); }, GOLD),
  ] });
  /* ---------- the wheel her wing turns on ---------- */
  for (const s of SIDES)
    add({ name: 'wheel', side: s, box: [84, 116, 660, 784, 1298, 1426], cell: 3, tris: 1100, skin: 'body', view: [0, 1, 0, 'gold'], prims: [
      form((q, y, z) => { const r = hypot(y - 722, z - 1362); return max(abs(r - 53) - 5, abs(q - 97) - 8); }, GOLD, { side: s }),
      form((q, y, z) => { const r = hypot(y - 722, z - 1362), a = atan2(y - 722, z - 1362), t = abs(((a / PI) * 4 + 9) % 1 - 0.5) * 2; return max(r - 33 - 14 * step(0.42, 0.58, t), abs(q - 95) - 5, 15 - r); }, GOLD, { side: s }),
      form((q, y, z) => { const r = hypot(y - 722, z - 1362); return max(r - 19 + 0.4 * (q - 92), abs(q - 100) - 9); }, GOLD, { side: s }),
    ] });

  /* ---------- the crown, tipped back on her head ---------- */
  const U = [-0.955, -0.297], // up along it: down the page, across the side
    F = [-0.297, 0.955],
    crown = (x, y, z) => { const a = y - 524, b = z - 1441; return [a * U[0] + b * U[1], a * F[0] + b * F[1]]; };
  add({ name: 'crown', box: [-92, 92, 376, 552, 1332, 1510], cell: 2.7, tris: 3600, skin: 'crown', view: [1, 1, 1, 'gold'], prims: [
    form((x, y, z) => {
      const [h, f] = crown(x, y, z), r = hypot(x, f), a = (atan2(x, f) / (PI * 2)) * 10,
        t = abs(a - Math.round(a)) * 2 * line([[0, 57], [50, 62], [115, 84]], h) * 0.314, // how far along the ring from the middle of a point
        w = line([[46, 24], [58, 15], [70, 7.5], [80, 5.5], [84, 12], [88, 11], [108, 0.4], [112, 0]], h),
        shell = abs(r - line([[-6, 57], [0, 58], [50, 62], [115, 83]], h)) - 3 - 1.8 * (bump(h - 1, 5) + bump(h - 22, 3) + bump(h - 51, 4));
      return max(shell, -4 - h, h - 112, h > 46 ? (t - w) * 0.7 : -9) * 0.9;
    }, GOLD, { whole: true }),
    // stones along the band
    ...Array.from({ length: 10 }, (_, i) => { const a = ((i + 0.5) / 10) * PI * 2, h = 36, r = 63; return form(ball(sin(a) * r, 524 + U[0] * h + F[0] * cos(a) * r, 1441 + U[1] * h + F[1] * cos(a) * r, 4, 7, 4), DARK, { whole: true }); }),
  ] });

  /* ---------- wire: two strands twisted round each other, and a knot of thorns now and then ---------- */
  const spline = (P, n) => Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * (P.length - 1), k = min(P.length - 2, Math.floor(t)), f = t - k,
      g = (j) => P[max(0, min(P.length - 1, j))];
    return P[0].map((_, c) => { const [a, b, d, e] = [g(k - 1)[c], g(k)[c], g(k + 1)[c], g(k + 2)[c]]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); });
  });
  const wire = (P, bone, { code = 'gold', close = false, every = 78, thick = 2.5, n = 0, knots = true } = {}) => {
    const m = new Raw(false), Q = close ? P : spline(P, n || (P.length - 1) * 5), len = [0];
    for (let i = 1; i < Q.length; i++) len.push(len[i - 1] + hypot(...Q[i].map((v, k) => v - Q[i - 1][k])));
    const dir = (i) => { const a = Q[close ? (i + Q.length - 1) % Q.length : max(0, i - 1)], b = Q[close ? (i + 1) % Q.length : min(Q.length - 1, i + 1)], l = hypot(...b.map((v, k) => v - a[k])) || 1; return b.map((v, k) => (v - a[k]) / l); },
      side = (i) => { const d = dir(i), u = abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], x = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], l = hypot(...x); const a = x.map((v) => v / l); return [a, [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]]]; };
    for (const o of [0, PI])
      m.tube(Q.map((p, i) => { const [a, b] = side(i), w = i * 1.35 + o; return at(...p.map((v, k) => v + thick * 0.85 * (a[k] * cos(w) + b[k] * sin(w)))); }), thick * K, 4, (t, q) => (q[1] > 0 ? 0xa07a3c : 0x4a3414), (t) => bone(t), close);
    if (knots) for (let d = every * 0.5, i = 0; d < len.at(-1); d += every) {
      while (len[i + 1] < d) i++;
      const p = Q[i], [a, b] = side(i), dd = dir(i), w = bone(i / (Q.length - 1));
      m.tube([-6, -2, 2, 6].map((v) => at(...p.map((c, k) => c + dd[k] * v))), [2.5, 5, 5, 2.5].map((v) => v * K), 5, 0x8c6428, w);
      for (const [g, l] of [[0.4, 1], [2.1, -1], [3.6, 1], [5.2, -1]]) {
        const tip = p.map((c, k) => c + 17 * (a[k] * cos(g) + b[k] * sin(g)) + dd[k] * l * 7);
        m.ray(at(...p), at(...tip), 2.1 * K, 2.1 * K, dd, 0x8c6428, 0xe0bd78, w, 0.2);
      }
    }
    parts.push({ name: 'wire', raw: m.mesh, view: OWN(code) });
  };
  // the halo: a ring of it, tipped forward over the crown. And a looser one about the crown itself
  const hoop = (c, r, tip, n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2; return [r * sin(a), c[0] - r * cos(a) * sin(tip) + 3 * sin(a * 3), c[1] + r * cos(a) * cos(tip)]; });
  wire(hoop([398, 1375], 112, 0.44, 54), () => [[rig.BONES.halo, 1]], { code: 'halo', close: true, every: 84, thick: 3 });
  wire(hoop([486, 1436], 96, 0.2, 40), () => [[rig.BONES.crown, 1]], { close: true, every: 150, thick: 1.8 });

  /* ---------- wings ---------- */
  const fore = (d) => line([[85, 645], [150, 625], [195, 560], [235, 533], [290, 498], [363, 455], [470, 380], [560, 360]], d), // their front edge
    bone = [[95, 676, 1350, 27], [150, 648, 1346, 23], [195, 596, 1340, 18], [236, 562, 1335, 14], [292, 522, 1329, 10], [362, 476, 1320, 6]], // the arm in it
    rib = (d, y) => { let b = 1e9, r = 0; for (let i = 1; i < bone.length; i++) { const [a, c] = [bone[i - 1], bone[i]], l = (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2, t = max(0, min(1, ((d - a[0]) * (c[0] - a[0]) + (y - a[1]) * (c[1] - a[1])) / l)), q = hypot(d - mix(a[0], c[0], t), y - mix(a[1], c[1], t)); if (q < b) (b = q), (r = mix(a[3], c[3], t)); } return [b, r]; },
    blade = (d, y) => { const t = max(0, y - fore(d)) / 300; return 1346 - 0.1 * (d - 95) - 46 * t * t - 0.00022 * max(0, d - 260) ** 2 + 16 * t; };
  for (const s of SIDES) {
    const n = LR(s);
    sheets(parts, { name: 'wing', code: 'wing', x: s > 0 ? [84, 555] : [-555, -84], y: [358, 852], nx: 25, ny: 25, Z: (x, y) => blade(abs(x), y),
      // as thick as the arm is where the arm is, and coverts over quills behind it
      thick: (x, y) => { const [d, r] = rib(abs(x), y); return 1.6 + r * max(0, 1 - (d / (r * 1.7 + 8)) ** 2) ** 0.5 * 0.92 + 5 * step(150, 20, d) * step(470, 300, abs(x)); },
      bone: (x, y) => { const d = abs(x) + 0.12 * (y - 640); return along(['body', 'wi' + n, 'wj' + n, 'wk' + n], d < 135 ? step(78, 128, d) : 1 + step(165, 260, d) + step(290, 400, d)); } });
    // the shoulder itself, so that it is whole from every side
    add({ name: 'arm', side: s, box: [70, 262, 520, 712, 1306, 1386], cell: 3.8, tris: 520, view: [1, 0.05, 1, 'arm'], skin: (q) => (q < 135 ? two('body', 'wi' + n, step(78, 128, q)) : two('wi' + n, 'wj' + n, step(165, 260, q))),
      prims: bone.slice(1, 4).map((c, i) => form(capsule(bone[i].slice(0, 3), c.slice(0, 3), bone[i][3] * 0.93, c[3] * 0.93), { ...SHELL, k: 0.01 }, { side: s })) });
  }

  /* ---------- the fan of her tail ---------- */
  sheets(parts, { name: 'tail', code: 'wing', x: [-224, 224], y: [882, 1160], nx: 20, ny: 13, Z: (x, y) => 1262 - 0.68 * (y - 890) - 0.0006 * x * x + 6 * cos(x * 0.09), thick: (x, y) => 2 + 9 * step(1010, 900, y),
    bone: (x, y) => { const t = step(20, 150, abs(x)), h = step(885, 930, y); return B({ body: 1 - h, tail: h * (1 - t), ['tl' + (x < 0 ? 'R' : 'L')]: h * t }); } });

  /* ---------- talons ---------- */
  for (const s of SIDES) {
    const n = LR(s), toe = (P, r) => P.slice(1).flatMap((p, i) => [form(capsule(P[i], p, r * (1 - i * 0.14), r * (1 - (i + 1) * 0.14)), GOLD, { side: s }), form(ball(...p, r * 1.12), GOLD, { side: s })]),
      claw = (a, b, c) => [form(capsule(a, b, 5, 3.4), DARK, { side: s }), form(thorn(b, c, 3.4), DARK, { side: s })];
    add({ name: 'talon', side: s, box: [8, 96, 932, 1072, 1326, 1444], cell: 2.7, tris: 1500, skin: 'ft' + n, view: [1, 0.5, 0, 'claw'], prims: [
      form(capsule([58, 930, 1336], [55, 976, 1380], 9, 8), GOLD, { side: s }),
      form(capsule([56, 962, 1366], [55.5, 969, 1373], 15, 15), { ...GOLD, k: 0.004 }, { side: s }),
      ...toe([[55, 976, 1382], [49, 998, 1404], [46, 1022, 1414], [44, 1040, 1412]], 8), ...claw([44, 1042, 1411], [43, 1056, 1404], [43, 1066, 1392]),
      ...toe([[58, 978, 1382], [70, 998, 1400], [76, 1018, 1406], [77, 1032, 1402]], 7), ...claw([77, 1034, 1401], [77, 1046, 1393], [76, 1054, 1382]),
      ...toe([[52, 978, 1384], [36, 996, 1404], [27, 1014, 1412], [24, 1026, 1410]], 7), ...claw([24, 1028, 1409], [23, 1040, 1402], [24, 1049, 1392]),
      ...toe([[55, 980, 1374], [56, 1000, 1358], [56, 1012, 1350]], 7), ...claw([56, 1013, 1350], [56, 1028, 1346], [56, 1041, 1354]),
    ] });
  }

  /* ---------- ribbons: each a strip along the line it was painted on, torn by the picture ---------- */
  const ribbon = (P, code, bones, nu) => {
    const Q = P.map(([x, y, z, w]) => [x - rig.front, y, z, w]),
      get = (u) => { const t = min(0.9999, max(0, u)) * (Q.length - 1), k = Math.floor(t), f = t - k, g = (j) => Q[max(0, min(Q.length - 1, j))]; return Q[0].map((_, c) => { const [a, b, d, e] = [g(k - 1)[c], g(k)[c], g(k + 1)[c], g(k + 2)[c]]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); }); };
    parts.push({ name: 'ribbon', view: [1, 0, 1, code], raw: cloth(S, { nu, nv: 3, P: (u, v) => {
      const p = get(u), a = get(u - 0.01), b = get(u + 0.01), l = hypot(b[0] - a[0], b[1] - a[1]) || 1, o = (2 * v - 1) * p[3];
      return [p[0] + ((b[1] - a[1]) / l) * o, p[1] - ((b[0] - a[0]) / l) * o, p[2] + 7 * sin(v * PI) + o * 0.35 * sin(u * 9)];
    }, bone: (u) => Object.fromEntries(along(bones, u * bones.length - 0.5).map(([i, w]) => [Object.keys(rig.BONES)[i], w])), out: 1 }) });
  };
  const ra = (n) => ['ra', 'rb', 'rc', 'rd'].map((b) => b + n), sa = (n) => ['sa', 'sb', 'sc', 'sd'].map((b) => b + n);
  ribbon([[512, 640, 1352, 15], [492, 634, 1376, 19], [468, 640, 1386, 24], [452, 680, 1390, 26], [437, 725, 1388, 27], [420, 765, 1382, 28], [390, 793, 1366, 27], [350, 808, 1340, 28], [318, 835, 1306, 36], [302, 872, 1270, 42], [286, 912, 1238, 40], [264, 956, 1210, 24]], 'ribL', ra('R'), 24);
  ribbon([[676, 640, 1352, 15], [698, 634, 1376, 19], [722, 640, 1386, 24], [742, 675, 1390, 26], [755, 720, 1388, 27], [765, 765, 1382, 32], [792, 806, 1366, 31], [828, 830, 1340, 28], [872, 832, 1306, 30], [912, 848, 1270, 40], [945, 878, 1238, 48], [978, 902, 1210, 40]], 'ribR', ra('L'), 24);
  ribbon([[484, 826, 1286, 24], [472, 862, 1256, 26], [448, 898, 1222, 25], [414, 918, 1190, 24], [382, 938, 1160, 24], [356, 974, 1126, 25], [340, 1018, 1094, 25], [340, 1062, 1072, 25], [354, 1100, 1064, 27], [384, 1132, 1066, 30], [420, 1162, 1076, 36], [458, 1194, 1092, 48], [480, 1236, 1108, 50], [486, 1276, 1118, 48]], 'ribL', sa('R'), 26);
  ribbon([[708, 826, 1286, 24], [724, 866, 1256, 27], [752, 906, 1222, 26], [792, 930, 1190, 24], [828, 956, 1160, 25], [850, 1000, 1126, 25], [856, 1046, 1094, 26], [846, 1088, 1072, 28], [820, 1124, 1064, 32], [782, 1150, 1066, 36], [742, 1176, 1076, 46], [708, 1212, 1092, 56], [690, 1250, 1108, 60], [690, 1290, 1118, 66]], 'ribR', sa('L'), 26);

  /* ---------- the wire that has hold of her ---------- */
  const X = (P) => P.map(([x, y, z]) => [x - rig.front, y, z]),
    va = (n, up = 0) => (t) => along(['ft' + n, 'va' + n, 'vb' + n, 'vc' + n], up + t * (3 - up));
  wire(X([[532, 992, 1392], [500, 1002, 1370], [472, 1028, 1330], [456, 1072, 1296], [438, 1108, 1272], [408, 1138, 1238], [366, 1149, 1190], [330, 1132, 1142], [304, 1096, 1092], [298, 1056, 1056], [316, 1016, 1036], [352, 996, 1040], [392, 984, 1062]]), va('R'));
  wire(X([[536, 1030, 1400], [508, 1062, 1360], [462, 1074, 1310], [432, 1108, 1270], [420, 1156, 1246], [402, 1198, 1222], [378, 1222, 1196], [344, 1229, 1166]]), va('R', 0.4), { every: 130 });
  wire(X([[656, 990, 1392], [690, 998, 1370], [722, 1024, 1330], [742, 1072, 1296], [764, 1104, 1272], [800, 1130, 1238], [844, 1142, 1190], [886, 1132, 1142], [914, 1100, 1092], [918, 1058, 1056], [900, 1022, 1036], [866, 1004, 1040]]), va('L'));
  wire(X([[660, 1030, 1400], [694, 1058, 1360], [742, 1058, 1310], [782, 1074, 1270], [796, 1112, 1246], [794, 1156, 1222], [808, 1198, 1196], [836, 1216, 1180], [864, 1250, 1166]]), va('L', 0.4), { every: 130 });
  wire(X([[432, 742, 1300], [432, 806, 1290], [418, 852, 1270], [390, 878, 1240], [350, 872, 1212], [304, 846, 1190], [268, 842, 1172], [238, 866, 1156], [206, 880, 1140], [172, 871, 1124]]), (t) => along(ra('R'), 0.6 + t * 2.4));
  wire(X([[692, 738, 1380], [708, 700, 1396], [744, 676, 1402], [796, 684, 1398], [846, 716, 1388], [886, 744, 1376], [940, 760, 1362], [992, 751, 1350]]), (t) => along(['body', 'wiL', 'wjL'], t * 2));
  wire(X([[690, 856, 1330], [722, 884, 1350], [728, 930, 1366], [706, 966, 1380], [664, 970, 1382]]), (t) => along(['body', 'ftL'], t), { every: 170, thick: 2 });

  /* ---------- one of the eight ---------- */
  // painted looking left: X is a pixel of that painting, and her floor lies 68 lower
  const Zd = (X) => rig.side + 2540 - X,
    Y = (y) => y + 68,
    prof = loft([[1002, 0, 11, 2482, 2504], [1010, 0, 18, 2470, 2516], [1026, 0, 23, 2461, 2528], [1044, 0, 24, 2461, 2537], [1062, 0, 26, 2463, 2549], [1082, 0, 34, 2458, 2572], [1104, 0, 43, 2456, 2596], [1126, 0, 47, 2459, 2612], [1146, 0, 45, 2472, 2616], [1164, 0, 38, 2488, 2606], [1180, 0, 27, 2505, 2584], [1194, 0, 12, 2522, 2562]].map(([y, c, w, a, b]) => [Y(y), c, w, Zd(b), Zd(a)]), { soft: 5 }),
    dove = (o) => parts.push({ ...part({ skin: 'body', view: [0, 1, 0, 'dove'], ...o }), group: 'dove' }),
    P2 = (q, X, y) => [q, Y(y), Zd(X)],
    PLAIN = { color: [0xb4aca0, 0xe6e0d6] },
    PINK = { color: [0xa0605c, 0xc88a84] };
  dove({ name: 'dove', box: [-60, 60, Y(996), Y(1212), Zd(2672), Zd(2440)], cell: 3.2, tris: 1500, prims: [
    form((q, y, z) => max(prof(q, y, z), Y(1002) - y, y - Y(1196)), PLAIN),
    form((q, y, z) => { const A = P2(38, 2546, 1106), B = P2(17, 2646, 1170), d = [0, 1, 2].map((i) => B[i] - A[i]), t = max(0, min(1, ((q - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))), r = mix(33, 5, t ** 1.2); return (hypot((q - A[0] - d[0] * t) * 2.6, y - A[1] - d[1] * t, z - A[2] - d[2] * t) - r) * 0.42; }, PLAIN),
    form((q, y, z) => { const A = P2(0, 2580, 1160), B = P2(0, 2662, 1202), dy = B[1] - A[1], dz = B[2] - A[2], t = max(0, min(1, ((y - A[1]) * dy + (z - A[2]) * dz) / (dy * dy + dz * dz))); return (hypot(q * 0.55, (y - A[1] - dy * t) * 1.2, z - A[2] - dz * t) - mix(16, 6, t)) * 0.7; }, PLAIN),
    form(capsule(P2(0, 2464, 1034), P2(0, 2450, 1046), 7, 1.6), { color: [0xc08a80, 0xd8a89c], k: 0.004 }),
    form((q, y, z) => capsule(P2(16, 2518, 1190), P2(15, 2512, 1220), 5, 3.4)(q, y, z), PINK),
    ...[[-26, 0], [-20, 12], [-20, -10], [14, 0]].map(([l, o]) => form(capsule(P2(15, 2512, 1222), P2(15 + o, 2512 + l, 1230), 3.4, 2), PINK)),
  ] });
  dove({ name: 'eye', box: [10, 34, Y(1010), Y(1036), Zd(2492), Zd(2466)], side: 1, cell: 2, tris: 90, view: OWN('eye'), prims: [form(ball(20.5, Y(1023), Zd(2478), 4.5, 5.5, 5.5), DARK)] });
  dove({ name: 'eye', box: [10, 34, Y(1010), Y(1036), Zd(2492), Zd(2466)], side: -1, cell: 2, tris: 90, view: OWN('eye'), prims: [form(ball(20.5, Y(1023), Zd(2478), 4.5, 5.5, 5.5), DARK)] });
  {
    const m = new Raw(false);
    m.tube(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * PI * 2; return at(35 * sin(a), Y(988) - 10 * cos(a), Zd(2498) + 35 * cos(a)); }), 2.3 * K, 5, 0xe8c070, [[rig.BONES.halo, 1]], true);
    parts.push({ name: 'halo', group: 'dove', raw: m.mesh, view: OWN('halo') });
  }
  // its wings spread: hers, a third of the size, and laid flat when they are used
  for (const s of SIDES) {
    const n = LR(s), code = 'dove' + n, wing = [];
    sheets(wing, { name: 'dove wing', code, group: 'wing' + n, x: s > 0 ? [18, 178] : [-178, -18], y: [1046, 1206], nx: 11, ny: 11, Z: (x, y) => 1370 + 0.0009 * (y - 1100) ** 2 - 0.0011 * (abs(x) - 60) ** 2, thick: (x, y) => 0.8 + 7 * bump(y - line([[20, 1142], [55, 1120], [100, 1090]], abs(x)), 14) * step(110, 40, abs(x)), bone: () => [[rig.BONES.body, 1]] });
    parts.push(...wing);
  }
  return parts;
}
await sculpted(import.meta.url, 'doves', make);
