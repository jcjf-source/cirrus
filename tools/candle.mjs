// The Candlemother, after her turnaround: a saint of porcelain with her eyes bound, in white cloth that her own candles have run down for years, a ring of
// them behind her hood, chains and bells on her, and nine more flames on a stick. Run tools/pages.py candle first. Writes js/mesh/foe_candle.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar, chain } = S, { main, glow, add, same, stuff, flame, hand, skirt, sway, reach } = kit(S), C = rig.front, B = rig.back, T = 'torso', Z = 1310,
    gold = stuff('gold', 60), iron = stuff('iron', 60), hide = stuff('hide', 60), plain = stuff('cloth', 120), wax = stuff('wax', 60), L = (P, y) => line(P, y), shiny = (o) => ({ ...o, shine: 0.35 });

  /* ---------- what she is made of: candles, and what has run off them ---------- */
  // its foot stands on `at`. runs: [across, down, how far out] for each place wax has got to
  const taper = ({ at: [x, y, z], h, r, bone, runs = [], big = 1, lit = true, foot = 1.5 }) => {
    const art = (px, py, pz, n) => same('candle', [clamp((abs(n[0]) > abs(n[2]) ? pz - z : px - x) / r, -1, 1) * 11, clamp(((py - y + h) / h) * 66 - 33, -34, 34)]);
    main.push(lathe({ name: 'candle', o: [x, y, z], dir: [0, -1, 0], n: 6, bone, art, profile: [[-6, r * foot], [h * 0.1, r * 1.3], [h * 0.32, r], [h, r * 1.07], [h - 3, r * 0.3]] }));
    for (const [a, d, o] of runs) run([[x + a * 0.5, y - 5, z + o * 0.5], [x + a, y + d * 0.35, z + o], [x + a, y + d, z + o]], r * 0.36, bone);
    if (lit) { main.push(bar({ name: 'wick', pts: [[x, y - h + 4, z], [x, y - h - 7, z]], r: 1.5, n: 3, bone, art: hide })); flame([x, y - h - 4, z], 30 * big, bone, 6.6 * big); }
  };
  // a run of wax, thick at its end
  const run = ([a, b, c], r, bone) => { const l = hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) || 1, k = max(0.3, 1 - (2.2 * r) / l), n = b.map((v, i) => mix(v, c[i], k)); main.push(bar({ name: 'run', pts: [a, b, n, c, c.map((v, i) => v + (i === 1 ? r * 1.1 : 0))], r: [r * 1.15, r * 0.8, r * 0.6, r * 0.95, 0.3], n: 4, bone, art: wax })); };
  const link = (pts, bone, l = 24) => main.push(chain({ name: 'chain', pts, l, w: 0.62, bone: typeof bone === 'function' ? bone : () => (typeof bone === 'string' ? { [bone]: 1 } : bone), sides: 3, around: 6, art: iron }));
  // beads on a string, in one bar that swells and shrinks
  const beads = (pts, r, gap, bone, art = gold, n5 = 5) => {
    const Q = curve(pts, 8), D = [0]; for (let i = 1; i < Q.length; i++) D.push(D[i - 1] + hypot(...Q[i].map((v, k) => v - Q[i - 1][k])));
    const at = (d) => { let i = 1; while (i < D.length - 1 && D[i] < d) i++; const t = (d - D[i - 1]) / (D[i] - D[i - 1]); return Q[i - 1].map((v, k) => mix(v, Q[i][k], t)); }, n = Math.round(D.at(-1) / gap), P = [], R = [];
    for (let i = 0; i < n; i++) for (const [e, k] of n5 < 5 ? [[0.05, 0.3], [0.5, 1.1]] : [[0.05, 0.25], [0.3, 1], [0.72, 1]]) (P.push(at(((i + e) / n) * D.at(-1))), R.push(r * k));
    main.push(bar({ name: 'beads', pts: P, r: R, n: n5, bone, art }));
  };
  const bell = ([x, y, z], bone, k = 1) => {
    main.push(lathe({ name: 'bell', o: [x, y, z], dir: [0, 1, 0], n: 10, bone, art: (...a) => ({ ...iron(...a), shine: 0.3 }), profile: [[-2, 3], [0, 8], [7, 12], [22, 14], [34, 18], [41, 23], [43, 20], [30, 12]].map(([a, b]) => [a * k, b * k]) }));
    main.push(bar({ pts: [[x, y + 26 * k, z], [x, y + 47 * k, z]], r: [2, 4.5], n: 5, bone, art: iron }));
  };
  // iron and dark glass, that nobody has lit
  const cage = ([x, y, z], h, r, bone) => main.push(lathe({ name: 'lantern', o: [x, y, z], dir: [0, 1, 0], n: 6, bone, art: (...a) => ({ ...iron(...a), shine: 0.3 }), profile: [[-2, 0], [0, 5], [h * 0.05, 5], [h * 0.05, r * 0.55], [h * 0.2, r], [h * 0.23, r], [h * 0.24, r * 0.8], [h * 0.72, r * 0.8], [h * 0.73, r], [h * 0.77, r], [h * 0.94, r * 0.32], [h, 0]] }));

  /* ---------- trunk, belt ---------- */
  const body = loft([[440, 0, 112, 1222, 1390], [510, 0, 126, 1210, 1424], [600, 0, 124, 1210, 1430], [655, 0, 115, 1214, 1424], [700, 0, 118, 1212, 1420], [800, 0, 128, 1204, 1425]], { fat: 2.2 });
  add({ name: 'trunk', box: [-134, 134, 440, 790, 1200, 1440], cell: 7, tris: 420, skin: (x, y) => two('hips', T, step(740, 680, y)), art: (x, y, z, n) => ({ f: [C + clamp(x, -58, 58), clamp(y, 520, 645)], s: [fold(z, -56, 56), fold(y, -56, 56)], sv: 'cloth', b: [fold(x, -56, 56), fold(y, -56, 56)], bv: 'cloth' }), prims: [form((x, y, z) => max(body(abs(x), y, z) - 2.5 * sin(x * 0.12 + y * 0.02) * step(600, 650, y), 446 - y, y - 786))] });
  add({ name: 'belt', box: [-136, 136, 655, 702, 1198, 1440], cell: 5, tris: 300, skin: 'hips', art: (x, y, z, n) => shiny({ f: [C + (abs(x) < 24 ? x : fold(x, 26, 60)), y], view: 'front', s: [C + fold(z, 26, 60), y], sv: 'front', b: [B + fold(x, -56, 56), y] }), prims: [form((x, y, z) => { const d = body(abs(x), y, z) - 4; return max(abs(d) - 5 - 2 * step(11, 14, abs(y - 679)), abs(y - 679) - 17); })] });
  main.push(lathe({ name: 'buckle', o: [0, 678, 1428], dir: [0, 0, 1], n: 14, bone: 'hips', profile: [[-4, 18], [5, 18], [8, 15], [5, 12], [9, 6], [10, 0]], art: (x, y) => shiny(same('front', [C + x, y])) }));

  /* ---------- hood ---------- */
  const hood = loft([[198, 0, 5, 1342, 1364], [205, 0, 32, 1310, 1398], [222, 0, 49, 1284, 1440], [250, 0, 62, 1264, 1452], [290, 0, 72, 1260, 1446], [330, 0, 82, 1253, 1438], [370, 0, 95, 1238, 1428], [390, 0, 101, 1236, 1420], [410, 0, 94, 1238, 1410], [440, 0, 104, 1226, 1408]], { soft: 6 }),
    lip = (y) => L([[225, 1441], [240, 1436], [300, 1412], [370, 1392], [410, 1382], [440, 1390]], y), open = (y) => L([[232, 4], [240, 22], [260, 41], [285, 50], [330, 53], [380, 50], [410, 44], [440, 30]], y);
  add({ name: 'hood', box: [-108, 108, 192, 446, 1222, 1450], cell: 4.4, tris: 1150, skin: (x, y) => two('head', T, step(345, 425, y)), art: (x, y, z, n) => {
    // the inside of it is gold where it can be seen
    const a = abs(x), front = { f: [C + Math.sign(x || 1) * max(a, min(open(y) + 5, 90)), clamp(y, 206, 432)], b: [B - clamp(x, -L([[205, 20], [222, 42], [260, 60], [330, 76], [440, 88]], y), L([[205, 20], [222, 42], [260, 60], [330, 76], [440, 88]], y)), clamp(y, 208, 442)] };
    return { ...front, s: [clamp(z, L([[198, 1340], [215, 1300], [240, 1280], [300, 1276], [340, 1264], [380, 1246]], y), lip(y) - 6), clamp(y, 206, 400)] };
  }, prims: [form((x, y, z) => { const a = abs(x), f = 3 + 2 * sin(atan2(a, Z - z) * 9 + y * 0.03) * step(330, 420, y) + 4 * sin(y * 0.15 - a * 0.02) * step(370, 400, y) * step(1330, 1290, z); return max(198 - y, hood(a, y, z) + f - 3, -hood(a, y - 9, z) - f - 9, y - 442, z - lip(y) - 3, -max(a - open(y), 1330 - z, 234 - y)); })] });
  // the hem of it, a band of gold thread that stands a little proud
  { const rim = (s) => [229, 236, 250, 280, 320, 360, 395, 425].map((y, i) => { const z = lip(y) - 1; let q = 0; while (i && q < 100 && hood(q, y, z) < -5) q += 1; return [s * max(q, i * 9), y, z]; }); main.push(bar({ name: 'rim', pts: curve([...rim(-1).reverse(), ...rim(1).slice(1)], 2), r: 4.2, n: 5, bone: (t) => two(T, 'head', step(0, 0.16, min(t, 1 - t))), art: (x, y, z) => same('side', [clamp(lip(y) - 14, 1190, 1450), clamp(y, 245, 395)]) })); }
  const wrap = loft([[355, 0, 38, 1346, 1398], [380, 0, 50, 1330, 1396], [410, 0, 60, 1300, 1402], [455, 0, 78, 1280, 1412]]);
  add({ name: 'wimple', box: [-80, 80, 352, 456, 1280, 1420], cell: 5, tris: 460, skin: (x, y) => two('head', T, step(375, 435, y)), art: (x, y, z, n) => ({ f: [C + clamp(x, -L([[375, 38], [400, 44], [450, 42]], y), L([[375, 38], [400, 44], [450, 42]], y)), clamp(y, 380, 448)], s: [C + 30, clamp(y, 380, 446)], sv: 'front', b: plain(x, y, z, n).f, bv: 'cloth' }), prims: [form((x, y, z) => max(wrap(abs(x), y, z) - 2.6 * sin((y + 0.004 * x * x) * 0.33 + x * 0.02), 356 - y, y - 454))] });
  // dark between the hood and her
  add({ name: 'dark', box: [-70, 70, 215, 390, 1285, 1385], cell: 9, tris: 130, skin: 'head', art: hide, prims: [form((x, y, z) => max(hypot(abs(x) / 58, (y - 310) / 88) * 60 - 60, abs(z - 1330) - 30))] });

  /* ---------- her face, and what is bound over her eyes ---------- */
  const face = loft([[224, 0, 14, 1350, 1402], [236, 0, 30, 1344, 1414], [255, 0, 40, 1342, 1420], [285, 0, 45, 1340, 1423], [315, 0, 45, 1342, 1421], [340, 0, 39, 1348, 1418], [358, 0, 28, 1356, 1416], [370, 0, 15, 1370, 1411], [377, 0, 4, 1385, 1402]], { soft: 5 }),
    mask = (x, y, z) => ({ f: [C + clamp(x, -42, 42), clamp(y, 240, 372)], view: 'mask', s: [clamp(z, 1392, 1424), clamp(y, 285, 368)], b: plain(x, y, z, [0, 0, 1]).f, bv: 'cloth', shine: 0.45 });
  add({ name: 'face', box: [-50, 50, 222, 382, 1350, 1440], cell: 3, tris: 680, skin: 'head', art: mask, prims: [
    form((x, y, z) => max(face(abs(x), y, z), 1356 - z, 226 - y, y - 375) + 3 * bump(y - 352, 5) * bump(x, 14) - 2.5 * bump(y - 366, 8) * bump(x, 13) * step(1390, 1410, z)),
    form((x, y, z) => { const t = clamp((y - 296) / 32); return max(hypot(x / (4.5 + 4.5 * t), (z - 1419 - 3 * t) / (5 + 6 * t), max(0, y - 326) / 5, max(0, 296 - y) / 10) * 6 - 6, y - 333); }, { k: 0.008 }),
    form((x, y, z) => (hypot(x / 13, (y - 341) / 3.4, (z - 1417) / 5.5) - 1) * 3.4, { k: 0.003 }), form((x, y, z) => (hypot(x / 11, (y - 347.5) / 3.4, (z - 1416.5) / 5.5) - 1) * 3.4, { k: 0.003 }),
  ] });
  add({ name: 'blindfold', box: [-56, 56, 256, 326, 1336, 1438], cell: 3.4, tris: 420, skin: 'head', art: (x, y, z, n) => ({ ...mask(x, y, z), f: [C + clamp(x, -43, 43), clamp(y, 271 + 0.004 * x * x, 306 + 0.005 * x * x)], s: [clamp(z, 1396, 1420), clamp(y, 270, 306)], shine: undefined }), prims: [form((x, y, z) => { const a = abs(x), t = 268 + 0.0045 * a * a, b = 307 + 0.0055 * a * a; return max(abs(face(a, y, z) - 2.5 - 1.6 * abs(sin((y - 0.003 * a * a + x * 0.08) * 0.26))) - 3.5, t - y, y - b); })] });

  /* ---------- the mantle, under all that wax ---------- */
  const mant = loft([[396, 0, 92, 1244, 1364], [412, 0, 142, 1226, 1376], [432, 0, 176, 1216, 1386], [460, 0, 196, 1210, 1398], [500, 0, 213, 1206, 1412], [550, 0, 235, 1201, 1428], [600, 0, 242, 1197, 1438], [625, 0, 244, 1196, 1440]], { fat: 2.15, soft: 6 }),
    hemOf = (q, z) => (z > 1300 ? L([[90, 602], [125, 599], [180, 580], [212, 560], [236, 547]], q) : L([[0, 622], [100, 611], [160, 590], [205, 566], [236, 547]], q)), out = (a, y, k = 0) => { const r = reach(mant, a, y, 1300) + k; return [r * sin(a), y, 1300 + r * cos(a)]; };
  add({ name: 'mantle', box: [-250, 250, 392, 630, 1188, 1450], cell: 5.4, tris: 1150, skin: (x, y) => { const n = LR(x), t = 0.42 * step(120, 215, abs(x)); return { [T]: 1 - t, ['sh' + n]: t }; }, art: (x, y, z, n) => {
    const q = abs(x), Y = max(y, 448); if (n[1] > 0.8 && y < 450) return wax(x, y, z, n);
    return { f: [C + Math.sign(x || 1) * clamp(q, 119, L([[448, 190], [500, 208], [545, 230]], y)), Y], s: [clamp(z, L([[448, 1222], [600, 1212]], y), L([[448, 1380], [600, 1400]], y)), Y], b: [B - Math.sign(x || 1) * min(q, L([[448, 178], [500, 205], [545, 230]], y)), Y] };
  }, prims: [form((x, y, z) => { const q = abs(x), h = hemOf(q, z), lump = 4 * bump(y - 448 - 10 * sin(x * 0.11 + z * 0.09), 14) * step(0, 0.3, abs(sin(x * 0.05) * cos(z * 0.045))); return max(mant(q, y, z) - lump - 2 * step(h - 27, h - 23, y), -mant(q, y - 9 * step(470, 440, y), z) - 9 - 4 * step(470, 440, y), y - h, 400 - y, z > 1330 ? 100 - q : -99); })] });
  // how far before her the outermost of what she wears comes, at a place
  const gown = loft([[690, 0, 116, 1212, 1418], [800, 0, 130, 1204, 1425], [900, 0, 153, 1190, 1428], [1000, 0, 175, 1178, 1432], [1200, 0, 214, 1146, 1442], [1300, 0, 249, 1122, 1452], [1400, 0, 284, 1098, 1462], [1450, 0, 294, 1086, 1466]], { fat: 2.1 }),
    before = (d, q0, y) => { let a = 1300, b = 1560, q = q0; while (q > 0 && d(q, y, 1318) > -3) q -= 4; const fall = (q0 - q) * 0.8; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; d(q, y, m) < 0 ? (a = m) : (b = m); } return a - fall; },
    drape = (q, y, k = 5) => { let s = 0; for (const e of [-24, -8, 8, 24]) { const Y = y + e; s += max(before(body, abs(q), min(Y, 700)), Y > 690 ? before(gown, abs(q), Y) : 0, Y < 605 && abs(q) > 80 ? before(mant, abs(q), Y) : 0); } return s / 4 + k; };
  // the plate at her throat, and the two that hold her stole
  const throat = loft([[440, 0, 92, 1262, 1402], [475, 0, 106, 1240, 1424], [512, 0, 120, 1226, 1441]], { fat: 2.1 });
  add({ name: 'gorget', box: [-94, 94, 438, 518, 1360, 1452], cell: 4, tris: 440, skin: T, art: (x, y, z, n) => { const f = [C + clamp(x, -64, 64), clamp(y, 459, L([[0, 507], [40, 500], [64, 490]], abs(x)))]; return shiny({ f, s: f, sv: 'front', b: f, bv: 'front' }); }, prims: [form((x, y, z) => { const a = abs(x), t = L([[0, 456], [28, 454], [54, 446], [84, 452]], a), b = L([[0, 513], [40, 506], [76, 493], [94, 480]], a), e = min(y - t, b - y); return max(abs(throat(a, y, z)) - 4 - 2.4 * step(9, 6, e), -e, 1366 - z, a - 88); })] });
  for (const s of SIDES) main.push(lathe({ name: 'clasp', o: [s * 85, 474, 1420], dir: [s * 0.3, -0.12, 1], n: 14, bone: T, profile: [[-8, 21], [5, 21], [9, 18], [6, 16], [11, 11], [13, 0]], art: (x, y) => shiny(same('front', [C + s * 85 + clamp(x - s * 85, -19, 19), y])) }));

  /* ---------- her robe, what hangs before it ---------- */
  const go = sway(0.2), goes = (q, y) => go(clamp((y - 700) / 746), atan2(q, y < 1000 ? 60 : 130));
  skirt({ y0: 700, y1: 1446, R: (a, y) => reach(gown, a, y, Z), zc: Z, nu: 10, nv: 46, bone: go, views: ['skirtF', 'skirtS', 'skirtB'], fold: 6 });
  main.push(cloth({ name: 'tabard', nu: 9, nv: 4, out: 1, P: (u, v) => { const y = mix(692, 1304, u), x = mix(-72, 72, v); return [x, y, drape(x * 0.6, y, 8) - 3 * step(0, 0.1, u) + 6 * u + 3 * sin(v * 12) * u]; }, bone: (u) => { const h = step(0, 0.24, u); return two('hips', 'front', h); }, art: (x, y) => same('tabard', [C + x, y]) }));
  for (const s of SIDES) main.push(cloth({ name: 'stole', nu: 15, nv: 2, out: s, P: (u, v) => { const y = mix(478, 1168, u), q = mix(L([[478, 67], [600, 69], [700, 74], [800, 87], [900, 99], [1000, 107], [1097, 112], [1168, 105]], y), L([[478, 116], [600, 116], [700, 118], [800, 129], [900, 144], [1000, 161], [1092, 177], [1168, 194]], y), v); return [s * q, y, drape(q, y, 9) + 2 * sin(v * 3)]; },
    bone: (u) => { const y = mix(478, 1168, u), t = step(740, 680, y), g = goes(s * 125, max(y, 700)), o = { [T]: t }; for (const k in g) o[k] = (o[k] ?? 0) + g[k] * (1 - t); return o; }, art: (x, y) => same('stole', [C - abs(x), y]) }));

  /* ---------- beads, chains, bells ---------- */
  const on = (x, y, k = 9) => [x, y, drape(x, y, k)];
  beads([on(-52, 498, 6), on(-32, 540, 6), on(0, 571, 6), on(32, 540, 6), on(52, 498, 6)], 5.4, 13, T);
  { const z = drape(0, 610, 7), g = (x, y) => [x, y, z]; for (const P of [[g(0, 574), g(0, 584), g(0, 587), g(0, 594), g(0, 637), g(0, 643), g(0, 648)], [g(-23, 607), g(-20, 607), g(-14, 607), g(14, 607), g(20, 607), g(23, 607)]]) main.push(bar({ name: 'cross', pts: P, r: P.length > 6 ? [2, 2, 7, 4.5, 4.5, 7, 2] : [2, 7, 4.5, 4.5, 7, 2], n: 5, bone: T, art: gold })); }
  const low = (a, b) => (t) => { const h = step(700, 850, mix(a, b, t)); return two('hips', 'front', h); };
  for (const s of SIDES) { link([on(s * 64, 699, 14), on(s * 34, 722, 15), on(s * 11, 738, 15)], low(699, 740), 22); link([on(s * 11, 751, 15), on(s * 38, 766, 15), on(s * 72, 783, 14)], low(750, 783), 22); }
  main.push(bar({ name: 'ring', pts: S.hoop(on(0, 744, 14), [0, 0, 1], 12, 9), r: 3, n: 4, close: true, bone: 'hips', art: iron }));
  beads([on(0, 757, 13), on(0, 840, 13), on(0, 926, 13)], 6.6, 28, (t) => low(757, 926)(t));
  main.push(lathe({ name: 'pendant', o: on(0, 924, 14), dir: [0, 1, 0], n: 7, bone: 'front', art: gold, profile: [[-4, 3], [2, 8], [10, 16], [18, 16], [40, 9], [52, 0]] }));
  { const [x, y, z] = on(64, 890, 22), b = { hips: 0.15, front: 0.6, skL: 0.25 }; link([on(52, 772, 15), [58, 830, z - 6], [x, y, z]], b); main.push(lathe({ name: 'orb', o: [x, y, z], dir: [0, 1, 0], n: 9, bone: 'front', art: iron, profile: [[-2, 3], [2, 9], [12, 19], [23, 21], [25, 22.5], [28, 21], [38, 16], [45, 5], [70, 4], [74, 0]] })); }
  for (const s of SIDES) {
    // a lantern at each hip, on a chain from her belt; and what hangs from that
    const n = LR(s), r = (a, y) => reach(gown, a, y, Z) + 13, p = (a, y) => [s * r(a, y) * sin(a), y, Z + r(a, y) * cos(a)], y0 = s < 0 ? 823 : 860, b = { hips: 0.3, ['sk' + n]: 0.7 };
    link([p(0.98, 704), p(1.06, 760), p(1.1, y0)], (t) => two('hips', 'sk' + n, 0.7 * t));
    cage(p(1.1, y0 - 2), 84, 23, b);
    if (s < 0) { link([p(1.1, y0 + 84), p(1.28, 966), p(1.6, 1004), p(1.94, 966), p(2.16, 880), p(2.2, 730)], (t) => two('sk' + n, 'hips', step(0.6, 1, t))); link([p(1.6, 1008), p(1.6, 1062)], 'sk' + n); bell(p(1.6, 1064), 'sk' + n, 1.15); }
    else { link([p(1.2, 704), p(1.36, 830), p(1.46, 960)], (t) => two('hips', 'sk' + n, min(1, 1.6 * t))); bell(p(1.46, 962), 'sk' + n, 1.1); }
    // and crossed behind her
    const q = (x, y) => { const a = PI - atan2(abs(x), 100); return [x, y, Z + cos(a) * (reach(gown, a, y, Z) + 8)]; };
    link([q(s * 66, 700), q(s * 30, 724), q(0, 742), q(s * -32, 762), q(s * -72, 780)], 'hips', 22);
    if (s > 0) { link([q(56, 776), q(56, 850), q(56, 932)], (t) => two('hips', 'back', t)); bell(q(56, 934), 'back', 1.12); }
  }

  /* ---------- the cloak, in two halves ---------- */
  const rows = [ // down the page: its edge behind her, the bow of it, its edge before her, each [out, across the side]
    [580, 62, 1200, 138, 1206, 176, 1240], [700, 70, 1192, 168, 1198, 190, 1234], [800, 78, 1171, 202, 1178, 206, 1223], [900, 92, 1141, 248, 1150, 238, 1212], [1000, 106, 1107, 302, 1124, 286, 1210], [1100, 118, 1077, 350, 1104, 326, 1209], [1200, 126, 1047, 380, 1092, 344, 1212], [1304, 128, 1038, 372, 1092, 340, 1230]],
    round = (y, v) => { let i = 1; while (i < rows.length - 1 && rows[i][0] < y) i++; const t = clamp((y - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0])), r = rows[i - 1].map((e, k) => mix(e, rows[i][k], t)); return [0, 1].map((k) => (1 - v) ** 2 * r[1 + k] + 2 * v * (1 - v) * r[3 + k] * 1.06 ** (1 - k) + v * v * r[5 + k]); };
  for (const s of SIDES) {
    const lay = (name, a, b, nv, k, view) => main.push(cloth({ name, nu: k ? 7 : 11, nv: k ? nv - 1 : nv, out: k ? s : -s, P: (u, w) => { const v = mix(a, b, w), y = mix(582, view.endsWith('B') ? 1254 : 1304, u), [q, z] = round(y, v), f = 7 * sin(v * 17 + 0.6) * step(0.1, 0.9, u); return [s * (q + f - k * (0.4 + v)), y, z - f * 0.6 + k * (1.2 - v)]; },
      bone: (u) => { const y = mix(582, 1300, u), c = step(585, 700, y), t = step(720, 1000, y); return { [T]: 1 - c, cape: c * (1 - t), train: c * t }; }, art: (x, y, z) => { const Y = max(y, 628), e = k ? 8 : 0; return same(view, view.endsWith('B') ? [B - abs(x) - e, Y] : [z - e, Y]); } }));
    lay('cloak', 0, 0.52, 5, 0, 'cloakB'); lay('cloak', 0.52, 1, 5, 0, 'cloakS');
    lay('lining', 0, 0.52, 5, 7, 'lineB'); lay('lining', 0.52, 1, 5, 7, 'lineS');
    // two candles have been stood on it, and have made themselves at home
    const at = (y, v) => { const [q, z] = round(y, v); return [s * (q + 5), y, z]; };
    for (const [v, y, h, r] of [[0.62, 1052, 50, 13], [0.8, 1046, 42, 10.5]]) taper({ at: at(y, v), h, r, bone: 'train', foot: 2.1, runs: [[s * 12, 52, -8], [s * 10, 30, 10]] });
    for (const [v, y, l, r] of [[0.7, 1052, 60, 5.5], [0.9, 1046, 74, 5], [0.52, 1050, 34, 4.5]]) run([at(y, v), at(y + l * 0.5, v), at(y + l, v)], r, 'train');
  }
  // long runs down the back of it
  for (const [x, y0, y1, r] of [[-98, 575, 746, 5.5], [-84, 560, 640, 4], [100, 575, 712, 5], [122, 570, 616, 4.5]]) { const s = Math.sign(x), v = 0.22, p = (y, k = 3) => [x, y, min(round(max(y, 590), v)[1], y < 625 ? out(PI - 0.45, y)[2] : 1e4) - k]; run([p(y0, -7), p((y0 + y1) / 2), p(y1)], r, T); }

  /* ---------- her halo ---------- */
  const HY = 260, hz = (y) => L([[50, 1246], [270, 1243], [380, 1225], [440, 1214]], y), ring = (x, y) => same('halo', [B - x, y], { shine: 0.3 }), hot = (r, t) => [r * sin(t), HY - r * cos(t), hz(HY - r * cos(t))];
  for (const d of [-1, 1]) main.push(cloth({ name: 'halo', nu: 4, nv: 1, out: d, P: (u, v) => { const y = mix(46, 444, u); return [mix(-206, 206, v), y, hz(y) + 2.5 * d]; }, bone: () => ({ halo: 1 }), art: ring }));
  main.push(bar({ name: 'ring', close: true, pts: Array.from({ length: 28 }, (_, i) => hot(117, (i / 28) * 2 * PI)), r: 9.5, n: 6, bone: 'halo', art: (x, y) => { const r = hypot(x, y - HY) || 1, k = clamp(r, 111, 123) / r; return ring(x * k, HY + (y - HY) * k); } }));
  for (const [P, r] of [[[[0, 138], [0, 104], [0, 96], [0, 48]], [6, 4, 8, 0.6]], [[[0, 150], [0, 166], [0, 192]], [5, 7, 0.6]], [[[0, 372], [0, 386], [0, 442]], [10, 8, 0.6]], ...SIDES.flatMap((s) => [[[[s * 72, 260], [s * 94, 260], [s * 117, 260], [s * 142, 260], [s * 160, 260], [s * 205, 260]], [0.6, 6, 7, 5, 8, 0.6]], [[[s * 62, 216], [s * 92, 182], [s * 137, 149]], [0.6, 7, 0.6]], [[[s * 100, 322], [s * 134, 348]], [7, 0.6]]])]) main.push(bar({ name: 'spike', pts: P.map(([x, y]) => [x, y, hz(y)]), r, n: 5, bone: 'halo', art: ring }));
  for (const s of SIDES) for (const P of [[[4, 128], [16, 124], [22, 113], [15, 107], [9, 113]], [[8, 134], [24, 138], [32, 130], [28, 124]], [[2, 100], [12, 96], [13, 89]], [[160, 256], [168, 250], [164, 245]], [[160, 264], [168, 270], [164, 275]]]) main.push(bar({ name: 'scroll', pts: curve(P, 2).map(([q, y]) => [s * q, y, hz(y)]), r: 2.6, n: 4, bone: 'halo', art: ring }));
  for (const [x, y, h, r, R] of [[-83, 172, 58, 10.5, [[-6, 32, 6], [1, 56, 9], [12, 16, 6]]], [-55, 154, 34, 8, [[4, 32, 7]]], [70, 158, 42, 10.5, [[1, 30, 9], [14, 18, 5]]], [-140, 252, 42, 9, [[-3, 54, 8], [9, 22, 4]]], [138, 252, 42, 9, [[5, 54, 8], [-8, 20, 5]]]]) taper({ at: [x, y, hz(y)], h, r, bone: 'halo', runs: R, foot: 1.7 });

  /* ---------- candles on her shoulders, and the beads that hang there ---------- */
  for (const s of SIDES) {
    const n = LR(s), b = (q) => { const t = 0.42 * step(120, 215, q); return { [T]: 1 - t, ['sh' + n]: t }; };
    for (const [q, y, z, h, r, R] of [[140, 424, 1290, 68, 11.5, []], [176, 438, 1300, 42, 12, [[s * 13, 60, 4]]], [126, 420, 1342, 32, 9.5, [[s * 5, 46, 14]]], [108, 418, 1256, 24, 10.5, [[0, 40, -12]]], [84, 424, 1234, 14, 10, []]]) taper({ at: [s * q, y, z], h, r, bone: q > 120 ? T : T, runs: R, foot: 2, big: q === 140 ? 1.1 : 0.95 });
    // over the edge of the mantle, all round
    for (const [a, y0, y1, r] of [[0.7, 446, 536, 4.6], [0.95, 440, 606, 6], [1.12, 446, 520, 4.5], [1.35, 442, 486, 4.6], [1.6, 440, 492, 4.6], [2.05, 446, 530, 5], [2.28, 450, 536, 5], [2.5, 452, 600, 6], [2.86, 480, 540, 4.4]]) { const p = (y, k = 2) => { const [q, , z] = out(a, y, k); return [s * q, y, z]; }; run([p(y0, -5), p((y0 + y1) / 2), p(y1)], r, b(out(a, 480)[0])); }
    beads([[0.7, 478], [0.95, 492], [1.25, 500], [1.55, 503], [1.85, 500], [2.15, 490], [2.4, 474]].map(([a, y]) => { const [q, , z] = out(a, y, 5); return [s * q, y, z]; }), 4.6, 13, () => ({ [T]: 0.6, ['sh' + n]: 0.4 }), iron, 4);

    /* ---------- sleeves ---------- */
    const over = curve([[160, 478], [210, 556], [258, 596], [280, 626], [300, 660]], 6), under = curve([[112, 585], [137, 667], [176, 770], [214, 878]], 6), pick = (P, u) => { const t = clamp(u) * (P.length - 1), i = min(P.length - 2, Math.floor(t)); return P[i].map((e, k) => mix(e, P[i + 1][k], t - i)); },
      sleeve = (k) => (u, v) => { const t = v * 2 * PI, w = sin(t), d = (1 - cos(t)) / 2, A = pick(over, u), D = pick(under, u), f = 4.5 * sin(5 * t + 3 * u) * u, rag = step(0.9, 1, u) * (7 * sin(t * 13) + 5 * sin(t * 7 + 1)), D2 = [D[0] + 4 * k, D[1] - 9 * k]; return [s * (mix(A[0] - 2 * k, D2[0], d) + 24 * u * w * w + f), mix(A[1] + 6 * k, D2[1], d) + rag * d, mix(1302, 1298, u) + w * (mix(58, 54, u) - 5 * k) * (1 - 0.62 * u * d * d)]; },
      // the top of it goes with her forearm, what droops hangs straight
      hangs = (u, v) => { const d = (1 - cos(v * 2 * PI)) / 2, t = step(0.42, 0.9, u * (0.8 + 0.3 * d)), e = step(0.1, 0.8, d); return { ['ua' + n]: 1 - t, ['la' + n]: t * (1 - e), ['sl' + n]: t * e }; };
    main.push(cloth({ name: 'sleeve', nu: 9, nv: 20, out: s, P: sleeve(0), bone: hangs, art: (x, y, z) => { const q = clamp(abs(x), L([[600, 122], [667, 144], [742, 172], [842, 200], [874, 218]], y), L([[560, 200], [600, 240], [680, 240], [700, 256], [790, 258], [850, 246], [874, 226]], y)), qb = clamp(abs(x), L([[605, 180], [717, 198], [824, 222], [867, 234]], y), L([[592, 240], [642, 262], [717, 260], [792, 252], [860, 238]], y)), Y = clamp(y, 562, 868); return { f: [C + s * q, max(Y, 604)], s: [clamp(z, L([[560, 1260], [730, 1262], [805, 1274], [868, 1296]], y), L([[560, 1344], [620, 1350], [650, 1302], [730, 1286], [800, 1284], [868, 1302]], y)), Y], b: [B - s * qb, max(Y, 625)] }; } }));
    main.push(cloth({ name: 'inside', nu: 3, nv: 14, out: -s, P: (u, v) => sleeve(2.2)(0.55 + 0.44 * u, v), bone: (u, v) => hangs(0.55 + 0.44 * u, v), art: stuff('lining', 60) }));
    taper({ at: [s * 262, 612, 1312], h: 24, r: 10, bone: 'ua' + n, foot: 2, runs: [[s * 10, 34, 12], [s * -12, 26, 14], [s * 4, 40, -14]] });

    /* ---------- arms ---------- */
    const mid = (y) => L([[625, 262], [650, 266], [700, 284], [745, 318], [775, 338], [800, 348]], y), far = (y) => L([[640, 1326], [660, 1332], [700, 1346], [755, 1378], [800, 1390]], y), own = (x, y, z) => shiny({ f: [C + s * (mid(y) + clamp(abs(x) - mid(y), -10, 18)), y], s: [far(y) + clamp(z - far(y), -22, 22), y], b: [B - s * (mid(y) + clamp(abs(x) - mid(y), -8, 16)), max(y, 665)] });
    add({ name: 'fore', side: s, box: [205, 370, 590, 800, 1270, 1430], cell: 5, tris: 260, skin: 'la' + n, art: (x, y, z, nn) => (y < 672 ? stuff('lining', 60) : y > 776 ? gold : stuff('under', 60))(x, y, z, nn), prims: [along('la' + n, (x, y, z) => { const r = L([[-24, 14], [10, 25], [60, 31], [130, 25], [172, 23], [204, 21]], y); return max(hypot(x, z) - r, -14 - y, y - (s < 0 ? 204 : 174)); })] });
    add({ name: 'bracer', side: s, box: [205, 385, 600, 815, 1270, 1440], cell: 4.2, tris: 470, skin: 'la' + n, art: own, prims: [
      along('la' + n, (x, y, z) => { const r = L([[-6, 41], [40, 40], [110, 32], [130, 37], [136, 39]], y), top = 16 - 0.1 * x + 0.7 * max(0, abs(z) - 4); return max(abs(hypot(x, z) - r) - 3.6 - 2 * step(top + 9, top + 5, y) - 1.8 * step(126, 130, y), top - y, y - 136, -x - 12); }),
      along('la' + n, (x, y, z) => { const r = L([[128, 29], [172, 36]], y); return max(abs(hypot(x, z) - r) - 3.6 - 1.6 * step(166, 169, y), 128 - y, y - 174 - 0.12 * x, -x - 14); }),
    ] });
    const steel = (x, y, z) => { const z0 = L([[790, 1366], [830, 1368], [885, 1376]], y), z1 = L([[790, 1415], [830, 1432], [885, 1444]], y); return shiny({ f: [C + s * clamp(abs(x), 322, 370), clamp(y, 762, 862)], s: [clamp(z, z0, z1), clamp(y, 775, 872)], b: [B - s * clamp(abs(x), 330, 372), clamp(y, 775, 862)] }); };
    if (s < 0) main.push(S.hand({ s, back: [[776, 1362, 1398], [800, 1368, 1416], [830, 1372, 1426], [880, 1384, 1440]], mid: [1394, 820], palm: ['gold', 0, 0], k: 1.14, cell: 3.8, tris: 620, flat: 0.15, deep: 12, within: 78 }));
    else hand({ s, palm: [[336, 778, 1388], [352, 820, 1397]], w: 31, t: 14, r: 8.4, tris: 640, cell: 3.5, claw: 0.72, art: steel, fingers: [[[356, 818, 1372], [373, 846, 1374], [370, 878, 1379]], [[358, 822, 1389], [376, 853, 1394], [371, 890, 1400]], [[356, 820, 1406], [374, 851, 1414], [368, 890, 1422]], [[350, 812, 1421], [365, 842, 1434], [361, 877, 1444]], [[336, 784, 1412], [327, 814, 1426], [326, 848, 1430]]] });

    /* ---------- boots ---------- */
    add({ name: 'boot', side: s, box: [48, 142, 1380, 1473, 1240, 1444], cell: 4.6, tris: 240, skin: 'ft' + n, art: (x, y, z, nn) => (nn[1] < -0.6 || y < 1400 ? hide(x, y, z, nn) : { f: [C - clamp(abs(x), 62, 130), clamp(y, 1396, 1466)], view: 'shoeF', s: [clamp(z, 1254, 1432), clamp(y, z > 1330 ? 1428 : 1412, 1464)], sv: 'shoeS', b: hide(x, y, z, nn).f, bv: 'hide' }), prims: [form((q, y, z) => { const w = L([[1250, 17], [1262, 27], [1290, 32], [1360, 37], [1400, 29], [1438, 7]], z), h = L([[1250, 50], [1262, 72], [1300, 76], [1335, 54], [1400, 32], [1438, 17]], z); return max((hypot((q - 94 - 0.05 * (z - 1300)) / w, max(0, 1471 - y) / h) - 1) * min(w, h) * 0.8, y - 1471, 1250 - z, z - 1438, 1386 - y); }, { side: s })] });
    main.push(lathe({ name: 'shaft', o: [s * 88, 1200, 1300], dir: [s * 0.03, 1, -0.08], n: 8, bone: 'sn' + n, art: hide, profile: [[0, 40], [130, 32], [205, 31], [207, 26]] }));
  }
  // one more, on the hem of her robe
  { const a = -0.66, r = (y) => reach(gown, abs(a), y, Z) + 5, p = (y, d = 0) => [r(y) * sin(a + d), y, Z + r(y) * cos(a + d)], b = { front: 0.45, skR: 0.55 }; taper({ at: p(1268), h: 46, r: 11, bone: b, foot: 2.2 }); for (const [d, l] of [[-0.06, 70], [0.02, 150], [0.09, 60]]) run([p(1266, d), p(1266 + l / 2, d), p(1266 + l, d)], 5, b); }

  /* ---------- her candlestick, at the height it is painted ---------- */
  const [GX, , GZ] = rig.gear, M = 2431, pole = (x, y) => shiny(same('staff', [M + x, y]));
  main.push(lathe({ name: 'stick', o: [GX, 0, GZ], dir: [0, 1, 0], n: 8, bone: 'gear', art: (x, y, z) => pole((abs(x - GX) > abs(z - GZ) ? x - GX : z - GZ) * 0.84, y), profile: [[224, 15], [250, 15], [253, 27], [260, 25], [266, 10], [285, 9], [302, 16], [318, 16], [332, 9], [338, 14], [356, 12], [364, 13], [386, 9], [414, 11], [434, 8], [446, 11], [464, 26], [470, 24], [488, 13], [496, 14], [500, 11], [708, 11], [716, 17], [722, 12], [746, 12], [764, 21], [774, 15], [794, 10], [803, 18], [812, 15], [850, 11], [1258, 11], [1266, 16], [1274, 11], [1308, 19], [1326, 11], [1334, 14], [1342, 12], [1350, 20], [1360, 12], [1378, 18], [1388, 12], [1463, 0]] }));
  taper({ at: [GX, 234, GZ], h: 86, r: 14, bone: 'gear', big: 1.45, foot: 1.15, runs: [[-15, 22, 4], [15, 16, -3]] });
  const branch = (t, R, dish, P, r, h, w, big, wax) => {
    const at = (q, y) => [GX + q * cos(t), y, GZ + q * sin(t)], [x, y, z] = at(R, dish);
    main.push(bar({ name: 'branch', pts: curve(P.map(([q, e]) => at(q, e)), 2), r: 4.2, n: 4, bone: 'gear', art: gold }));
    main.push(lathe({ name: 'dish', o: [x, y, z], dir: [0, -1, 0], n: 7, bone: 'gear', art: (px, py) => shiny(same('staff', [2326 + clamp((px - x) / r, -1, 1) * 20, clamp(py - dish + 354, 326, 370)])), profile: [[-18, 4], [-6, r * 0.55], [0, r], [3, r], [3, w * 1.15], [h ? 30 * (r / 23) : 6, w * 1.25]] }));
    taper({ at: [x, y - 24 * (r / 23), z], h, r: w, bone: 'gear', big, foot: 1.1, runs: wax ?? [] });
  };
  for (const s of SIDES) {
    branch(s > 0 ? 0 : PI, 107, 354, [[106, 370], [97, 391], [81, 398], [56, 386], [36, 366], [18, 360], [7, 378]], 23, 66, 12, 1.1, [[s * 13, 44, 0]]);
    for (const e of SIDES) branch(PI / 2 + s * e * 0.72 + (e < 0 ? PI : 0), 82, e < 0 ? 346 : 338, [[81, 354], [74, 378], [54, 392], [30, 380], [8, 364]], 22, 74, 12, 1.05, e > 0 ? [[s * 12, 30, 5]] : []);
    branch(s > 0 ? 0.55 : PI + 0.55, 38, 286, [[37, 296], [32, 310], [20, 318], [6, 312]], 16, 58, 9.5, 0.95);
    main.push(bar({ name: 'scroll', pts: curve([[24, 380], [15, 404], [9, 426], [17, 438], [27, 430]].map(([q, y]) => [GX + s * q, y, GZ]), 2), r: 3.4, n: 4, bone: 'gear', art: gold }));
    run([[GX + s * 79, 396, GZ], [GX + s * 79, 430, GZ], [GX + s * 79, 462, GZ]], 5, 'gear'); run([[GX + s * 92, 390, GZ + 3], [GX + s * 92, 402, GZ + 3], [GX + s * 92, 414, GZ + 3]], 3.6, 'gear');
  }

  /* ---------- what casts her shadow for all that is only cloth ---------- */
  add({ name: 'ghost', ghost: true, box: [-300, 300, 690, 1440, 1080, 1470], cell: 12, tris: 10, skin: (x, y) => go(clamp((y - 700) / 746), atan2(x, 60)), prims: [form((x, y, z) => max(gown(abs(x), y, z), 700 - y, y - 1410))] });
  for (const s of SIDES) {
    add({ name: 'ghost', ghost: true, side: s, box: [60, 380, 590, 1230, 1050, 1240], cell: 12, tris: 10, skin: (x, y) => ({ cape: step(1000, 720, y), train: 1 - step(1000, 720, y) }), prims: [form((q, y, z) => max(abs(q - L([[600, 120], [900, 170], [1200, 250]], y)) - L([[600, 60], [900, 80], [1200, 120]], y), abs(z - L([[600, 1215], [1200, 1110]], y)) - 24, 590 - y, y - 1220), { side: s })] });
    add({ name: 'ghost', ghost: true, side: s, box: [110, 300, 480, 870, 1240, 1360], cell: 12, tris: 10, skin: () => 0 || { ['ua' + LR(s)]: 0.5, ['sl' + LR(s)]: 0.5 }, prims: [form((q, y, z) => max(abs(q - L([[480, 150], [620, 200], [870, 228]], y)) - L([[480, 40], [620, 60], [870, 14]], y), abs(z - 1300) - 44, 480 - y, y - 870), { side: s })] });
  }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'candle', make, { shadow: 800 });
