// The Echo Page of the Choir Stair, after its turnaround: a porcelain face in a lace veil, small gold wings, a gown that ends in rags above the ground,
// and the sheet of music it repeats. Run tools/pages.py page first. Writes js/mesh/foe_page.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, HOT } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, lathe, bar } = S, { main, glow, add, same, stuff, strip, hand, skirt, sway, reach, lit } = kit(S), C = rig.front, B = rig.back, T = 'torso', gold = stuff('gold', 60), plain = stuff('cloth', 100), bone = stuff('bone', 40);

  /* ---------- trunk, belt, breastplate ---------- */
  const body = loft([[430, 0, 74, 1262, 1396], [470, 0, 116, 1240, 1414], [560, 0, 124, 1234, 1424], [650, 0, 118, 1238, 1424], [720, 0, 104, 1246, 1420], [800, 0, 118, 1236, 1428]], { fat: 2.2 });
  add({ name: 'trunk', box: [-138, 138, 426, 800, 1220, 1440], cell: 6.6, tris: 620, skin: (x, y) => two('hips', T, step(770, 700, y)), art: (x, y, z, n, as) => ({ f: [C + clamp(x, -112, 112), max(y, 466)], s: [z < 1370 ? 1395 : z, clamp(y, 540, 660)], b: [B, clamp(y, 560, 650)] }), prims: [form((x, y, z) => max(body(abs(x), y, z), 432 - y, y - 796))] });
  add({ name: 'belt', box: [-134, 134, 655, 776, 1222, 1442], cell: 4.8, tris: 420, skin: 'hips', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -114, 114), y], s: [clamp(z, 1372, 1420), clamp(y, 676, 735)], b: gold(x, y, z, n).f, bv: 'gold', shine: 0.4 }), prims: [form((x, y, z) => { const f = step(1320, 1400, z), a = abs(x); return max(abs(body(a, y, z) - 6) - 5, mix(682, 664 + 0.24 * a, f) - y, y - mix(722, 768 - 0.4 * a, f)); })] });
  add({ name: 'gorget', box: [-112, 112, 452, 588, 1376, 1446], cell: 5, tris: 300, skin: T, art: (x, y, z, n, as) => ({ ...as, shine: 0.4 }), prims: [form((x, y, z) => { const a = abs(x); return max(abs(body(a, y, z) - 3) - 5, 458 - y, y - line([[0, 580], [24, 548], [50, 534], [80, 516], [100, 488]], a), a - 102, 1380 - z); })] });

  /* ---------- the ruff ---------- */
  main.push(cloth({ name: 'ruff', nu: 5, nv: 72, out: 1, P: (u, v) => { const a = v * 2 * PI, w = sin(a * 18), t = u * PI, r = mix(54, 88, sin(t * 0.5 + 0.25) ** 0.7) + 2 * w, c = 426 + 30 * cos(a) * 0.8, h = mix(-34, 26, u) + 5 * w * u; return [r * sin(a), c + h, 1346 + r * 0.92 * cos(a)]; }, bone: () => two(T, 'head', 0.4), art: (x, y, z, n, as) => ({ f: [C + clamp(x, -80, 80), clamp(y, 396, 468)], s: [clamp(z, 1290, 1420), clamp(y, 390, 455)], b: bone(x, y, z, n).f, bv: 'bone' }) }));

  /* ---------- head ---------- */
  const face = loft([[246, 0, 30, 1350, 1412], [270, 0, 46, 1340, 1424], [310, 0, 51, 1336, 1430], [350, 0, 48, 1338, 1430], [380, 0, 35, 1344, 1428], [398, 0, 20, 1354, 1422], [410, 0, 8, 1370, 1410]], { soft: 5 });
  add({ name: 'mask', box: [-58, 58, 242, 414, 1328, 1452], cell: 3.4, tris: 760, skin: 'head', art: (x, y, z, n, as) => ({ ...as, f: [C + clamp(x, -46, 46), clamp(y, 264, 402)], s: [clamp(z, 1382, 1432), clamp(y, 286, 396)], b: bone(x, y, z, n).f, bv: 'bone', shine: 0.4 }), prims: [form((x, y, z) => max(face(abs(x), y, z), y - 409, 247 - y, -max((hypot((abs(x) - 27) / 14, (y - 327) / 7.5) - 1) * 7, 1414 - z))), form((x, y, z) => (hypot(x / (3.5 + 0.12 * max(0, y - 320)), (y - 344) / 25, (z - 1428 - 0.2 * (y - 336)) / 10) - 1) * 4, { k: 0.008 }), form((x, y, z) => (hypot(x / 14, (y - 378) / 6, (z - 1427) / 6) - 1) * 5, { k: 0.005 })] });
  const cap = loft([[222, 0, 20, 1306, 1366], [250, 0, 50, 1280, 1404], [300, 0, 60, 1270, 1408], [350, 0, 62, 1268, 1396], [400, 0, 66, 1262, 1386]], { fat: 2 });
  add({ name: 'cap', box: [-72, 72, 218, 404, 1258, 1412], cell: 8, tris: 200, skin: 'head', art: plain, prims: [form((x, y, z) => max(cap(abs(x), y, z) + 5, 246 - y, y - 400))] });
  // the veil, open at her face and long down her back
  const lace = loft([[214, 0, 10, 1312, 1356], [226, 0, 38, 1284, 1396], [244, 0, 54, 1270, 1424], [264, 0, 63, 1262, 1438], [300, 0, 72, 1252, 1432], [350, 0, 90, 1236, 1420], [400, 0, 120, 1222, 1414], [450, 0, 160, 1206, 1406], [500, 0, 184, 1192, 1400], [560, 0, 194, 1170, 1396], [700, 0, 184, 1112, 1390], [870, 0, 160, 1086, 1380]], { fat: 2, soft: 4 }),
    gap = (y) => line([[266, 0], [278, 38], [300, 50], [350, 62], [400, 80], [450, 96], [560, 112]], y);
  main.push(cloth({ name: 'veil', nu: 15, nv: 40, out: 1,
    P: (u, v) => { const s = v < 0.5 ? 1 : -1, e = min(v, 1 - v) * 2, hem = line([[0, 556], [0.25, 520], [0.45, 560], [0.62, 700], [0.8, 760], [1, 872]], e), y = mix(215, hem, max(u, 0) ** 1.15), r0 = reach(lace, 0.4, y, 1340), a0 = Math.asin(clamp(gap(y) / max(r0, gap(y) + 1), 0, 0.96)), a = mix(a0, PI, e), r = reach(lace, a, y, 1340) + 7 * step(0.3, 0.8, u) * sin(a * 9 + 2 * u) + 2; return u <= 0 ? [s * 0.5 * sin(a), 213, 1338 + 0.5 * cos(a)] : [s * r * sin(a), y, 1340 + r * cos(a)]; },
    bone: (u, v) => { const e = min(v, 1 - v) * 2, y = mix(215, line([[0, 556], [0.25, 520], [0.45, 560], [0.62, 700], [0.8, 760], [1, 872]], e), max(u, 0) ** 1.15), t = step(360, 470, y), c = step(480, 700, y) * step(0.4, 0.7, e), d = step(640, 860, y) * step(0.5, 0.8, e); return { head: 1 - t, [T]: t * (1 - c), cape: t * c * (1 - d), train: t * c * d }; },
    art: (x, y, z) => { // the painter saw the crown edge on, so it carries on the folds from just below
      const h = y < 290 ? mix(268, 290, clamp((y - 211) / 79, 0, 1)) : y, a = Math.atan2(x, z - 1340), k = h === y ? 1 : reach(lace, a, h, 1340) / max(Math.hypot(x, z - 1340), 1), X = x * k, Z = 1340 + (z - 1340) * k;
      return { f: [C + X, h], view: 'veilF', s: [Z, h], sv: 'veilS', b: [B - X, h], bv: 'veilB' }; } }));
  // the broken wheel behind it
  const [, HY, HZ] = rig.more.halo, at = (r, t) => { const y = HY - r * cos(t); return [r * sin(t), y, HZ + 0.4 * (HY - y)]; }, arc = (r, a, b, w) => main.push(bar({ name: 'halo', pts: Array.from({ length: Math.ceil((b - a) * 6) + 1 }, (_, i, L = Math.ceil((b - a) * 6)) => at(r, mix(a, b, i / L))), r: w, n: 4, bone: 'halo', art: gold }));
  arc(127, -0.28, 1.46, 5); arc(127, 1.62, 4.55, 5); arc(127, 4.66, 5.72, 5); arc(107, -0.2, 0.42, 4); arc(107, 0.56, 1.46, 4); arc(107, 1.62, 4.6, 4); arc(107, 4.7, 5.8, 4);
  for (const [t, a, b, w] of [[0, 64, 174, 9], [0.785, 78, 182, 8], [1.571, 72, 184, 8], [2.356, 78, 176, 7], [3.927, 78, 176, 7], [4.712, 72, 184, 8], [5.498, 78, 182, 8], [0.41, 108, 144, 4], [1.18, 98, 152, 4], [5.1, 98, 152, 4]]) main.push(bar({ name: 'ray', pts: [at(a, t), at(118, t), at(b, t)], r: [0.6, w, 0.6], n: 4, bone: 'halo', art: gold }));

  /* ---------- wings ---------- */
  for (const s of SIDES) {
    const n = LR(s), P = (u, v) => { const q = mix(52, 434, v), y = mix(188, 570, u); return [s * q, y, 1222 - 0.5 * (q - 52) + 0.0004 * (q - 52) ** 2 - 14 * sin(((y - 300) / 270) * PI) * 0.6]; }, bone = (u, v) => { const k = step(0.2, 0.42, v); return { ['wi' + n]: 1 - k, ['wj' + n]: k }; };
    main.push(cloth({ name: 'wing', nu: 7, nv: 11, out: s > 0 ? 1 : -1, P, bone, art: (x, y) => same('wing', [B - abs(x), y], { shine: 0.35 }) }));
    // the arm of it, so that it is more than a sheet
    main.push(bar({ name: 'arm', pts: curve([[s * 56, 462, 1220], [s * 104, 446, 1198], [s * 142, 408, 1180], [s * 152, 358, 1174], [s * 176, 318, 1160], [s * 226, 292, 1136]], 3), r: [15, 15, 15, 15, 15, 14, 14, 13, 13, 12, 11, 10, 9, 8, 6, 3], n: 6, bone: (t) => two('wi' + n, 'wj' + n, step(0.35, 0.6, t)), art: gold }));
  }

  /* ---------- sleeves and hands ---------- */
  for (const s of SIDES) {
    const n = LR(s);
    main.push(cloth({ name: 'sleeve', nu: 10, nv: 20, out: s > 0 ? 1 : -1, P: (u, v) => { const t = v * 2 * PI, c = cos(t), d = (1 - c) / 2, top = [mix(96, 336, u), mix(446, 706, u)], low = [mix(96, 232, u), mix(590, 944, 0.4 * u + 0.6 * u * u)], f = 6 * sin(6 * t) * u; return [s * (mix(top[0], low[0], d) + f), mix(top[1], low[1], d), mix(1320, 1326, u) + sin(t) * mix(70, 64, u) * (1 - 0.3 * d * u)]; },
      bone: (u, v) => { const d = (1 - cos(v * 2 * PI)) / 2; return two('ua' + n, 'sl' + n, step(0.3, 0.75, u * (0.45 + 0.55 * d))); },
      art: (x, y, z, nn) => ({ f: [C - abs(x), y], view: 'sleeve', s: plain(x, y, z, [1, 0, 0]).f, sv: 'cloth', b: [C - abs(x), y], bv: 'sleeve' }) }));
    // the tier of lace over its shoulder
    main.push(cloth({ name: 'tier', nu: 4, nv: 16, out: s > 0 ? 1 : -1, P: (u, v) => { const a = v * 2 * PI, c = cos(a), w = mix(20, 78, u); return [s * (mix(104, 172, u) + c * w * 0.7), mix(442, 552, u) - 38 * u * max(0, c) + 44 * u * max(0, -c) + 5 * sin(a * 9) * u, 1322 + sin(a) * mix(22, 82, u)]; }, bone: () => two(T, 'ua' + n, 0.6), art: (x, y, z) => ({ f: [C - abs(x), y], view: 'sleeve', s: [clamp(z, 1245, 1390), clamp(y, 485, 590)], b: [C - abs(x), y], bv: 'sleeve' }) }));
    add({ name: 'fore', side: s, box: [220, 336, 620, 760, 1280, 1392], cell: 5, tris: 200, skin: 'la' + n, art: (x, y, z) => same('hand', [C - clamp(abs(x), 270, 300), clamp(y, 706, 742)], { shine: 0.35 }), prims: [along('la' + n, (x, y, z) => { const r = line([[0, 26], [40, 29], [110, 23], [140, 25]], y); return max(hypot(x, z / 1.1) - r, 6 - y, y - 136); })] });
    hand({ s, palm: [[312, 762, 1358], [332, 806, 1374]], w: 26, t: 13, r: 8, tris: 640, claw: 0.75, cell: 3.4, art: (x, y, z, n) => (n[0] * s < 0.25 ? bone(x, y, z, n) : same('hand', [C - abs(x), y], { shine: 0.35 })), fingers: [[[342, 804, 1396], [348, 834, 1406], [342, 868, 1410]], [[346, 808, 1378], [352, 842, 1382], [344, 878, 1384]], [[344, 808, 1362], [350, 838, 1364], [342, 872, 1364]], [[336, 802, 1348], [340, 828, 1348], [332, 856, 1348]], [[302, 768, 1376], [290, 792, 1390], [286, 822, 1392]]] });
  }

  /* ---------- the gown, and what hangs before it ---------- */
  const gown = loft([[740, 0, 112, 1238, 1424], [800, 0, 122, 1230, 1434], [900, 0, 152, 1204, 1444], [1000, 0, 186, 1164, 1450], [1100, 0, 218, 1112, 1452], [1200, 0, 262, 1052, 1456], [1300, 0, 298, 1004, 1456], [1455, 0, 330, 958, 1450]], { fat: 2.1 });
  skirt({ y0: 742, y1: 1450, R: (a, y) => reach(gown, a, y, 1325), zc: 1325, nu: 14, nv: 48, bone: sway(0.12), views: ['gownF', 'gownS', 'gownB'], fold: 10, waves: 10 });
  main.push(cloth({ name: 'panel', nu: 9, nv: 4, out: 1, P: (u, v) => { const y = mix(786, 1248, u), q = mix(-99, 66, v), a = atan2(q, 110); return [q, y, 1325 + reach(gown, a, y, 1325) * cos(a) + 14 + 6 * u]; }, bone: (u) => two('hips', 'front', step(0, 0.25, u)), art: (x, y) => same('panel', [C + x, y]) }));
  for (const s of SIDES) main.push(cloth({ name: 'stole', nu: 10, nv: 5, out: s > 0 ? 1 : -1, P: (u, v) => { const y = mix(736, 1196, u), m = line([[736, 98], [850, 108], [950, 140], [1040, 206], [1196, 234]], y), q = m + mix(-52, 52, v), a = atan2(q, 110); return [s * q, y, 1325 + reach(gown, a, y, 1325) * cos(a) + 16 + 20 * u]; }, bone: (u) => { const t = step(0, 0.25, u); return { hips: 1 - t, front: t * 0.6, ['sk' + LR(s)]: t * 0.4 }; }, art: (x, y) => same('stole', [C - abs(x), y]) }));

  /* ---------- the sheet ---------- */
  const [GX, GY, GZ] = rig.gear, L = 196, sheet = (x, y, lift = 0) => { const k = x / L; return [GX + x * 1.0, GY + y + 16 * sin(k * 3.4 + 0.6), GZ + 26 * cos(k * 2.6) - 0.25 * y + lift + 14 * sin(k * 5)]; };
  main.push(cloth({ name: 'sheet', nu: 3, nv: 16, out: 1, P: (u, v) => sheet(mix(-L * 1.12, L * 1.12, v), mix(-72, 72, u)), bone: () => ({ gear: 1 }), art: (x, y, z) => same('sheet', [2508 + clamp((y - GY - 16 * sin(((x - GX) / L) * 3.4 + 0.6)) * 1.56, -114, 114), 783 + ((x - GX) / (L * 1.12)) * 354]) }));
  lit((v, t) => {
    const quad = (a, b, c, d, k) => { const q = [a, b, c, d].map((p) => v(p, k.map ? k : HOT.map((e) => e * k), 'flash')); t(q[0], q[1], q[2]); t(q[0], q[2], q[3]); };
    // the whole of the sheet lights up, and the notes on it burn brighter still
    for (let i = 0; i < 16; i++) for (const lift of [5, -5]) { const [a, b] = [i, i + 1].map((k) => mix(-L * 1.12, L * 1.12, k / 16)); quad(sheet(a, -66, lift), sheet(b, -66, lift), sheet(b, 66, lift), sheet(a, 66, lift), [0.62, 0.3, 0.07]); }
    for (let l = 0; l < 5; l++) for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map((k) => mix(-L, L, k / 8)), y = -34 + l * 17; quad(sheet(a, y - 1.6, 9), sheet(b, y - 1.6, 9), sheet(b, y + 1.6, 9), sheet(a, y + 1.6, 9), 0.8); }
    for (const [x, l, up] of [[-160, 1, 1], [-118, 3, 1], [-84, 2, 1], [-40, 0, -1], [-6, 3, 1], [34, 1, -1], [72, 2, 1], [112, 4, 1], [156, 1, -1]]) { const y = -34 + l * 17; quad(sheet(x - 9, y - 6, 12), sheet(x + 9, y - 9, 12), sheet(x + 9, y + 6, 12), sheet(x - 9, y + 9, 12), 1); quad(sheet(x + up * 8 - 1.6, y, 12), sheet(x + up * 8 + 1.6, y, 12), sheet(x + up * 8 + 1.6, y - up * 46, 12), sheet(x + up * 8 - 1.6, y - up * 46, 12), 1); }
  }, 'notes', true);
  return { main, glow };
}
await sculptLocal(import.meta.url, 'page', make, { shadow: 800 });
