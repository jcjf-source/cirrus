// The Choir Prefect of the Choir Stair, after his turnaround: a porcelain mask under a forked mitre with a gold wheel behind it, vestments sewn with
// constellations, and three fingers to count on. Run tools/pages.py prefect first. Writes js/mesh/foe_prefect.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, unit, cross, minus, HOT, WARM } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar } = S, { main, glow, add, same, stuff, strip, hand, skirt, sway, reach, lit } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    gold = stuff('gold', 60), robe = stuff('robe', 120), lining = stuff('lining', 60), shiny = (x, y, z, n, as) => ({ ...as, shine: 0.4 });

  /* ---------- trunk and belt ---------- */
  const body = loft([[460, 0, 84, 1356, 1500], [500, 0, 122, 1334, 1524], [560, 0, 134, 1326, 1536], [650, 0, 128, 1326, 1538], [745, 0, 116, 1332, 1530], [800, 0, 122, 1326, 1532], [880, 0, 136, 1318, 1536]], { fat: 2.2 });
  add({ name: 'trunk', box: [-150, 150, 456, 880, 1310, 1552], cell: 7, tris: 560, skin: (x, y) => two('hips', T, step(790, 740, y)), art: (x, y, z, n, as) => ({ f: [C + clamp(x, -72, 72), max(y, 598)], s: [max(z, 1470), max(y, 590)], b: as.b }), prims: [form((x, y, z) => max(body(abs(x), y, z), 462 - y, y - 876))] });
  add({ name: 'belt', box: [-150, 150, 735, 782, 1312, 1552], cell: 5, tris: 260, skin: 'hips', art: (x, y, z, n, as) => ({ ...as, f: [C + clamp(x, -66, 66), y], s: [clamp(z, 1480, 1540), y] }), prims: [form((x, y, z) => max(abs(body(abs(x), y, z) - 5) - 5, abs(y - 758) - 15))] });

  /* ---------- collar and breastplate ---------- */
  const pect = loft([[448, 0, 84, 1356, 1502], [500, 0, 132, 1322, 1540], [600, 0, 146, 1312, 1554]], { fat: 2.2 }), neck = loft([[396, 0, 76, 1376, 1524], [440, 0, 72, 1380, 1520], [520, 0, 82, 1362, 1534]], { fat: 2 });
  add({ name: 'pectoral', box: [-152, 152, 446, 596, 1300, 1566], cell: 5.6, tris: 640, skin: T, art: (x, y, z, n, as) => ({ ...as, f: [as.f[0], max(y, 505)], shine: 0.45 }), prims: [form((x, y, z) => { const f = step(1420, 1470, z); return max(abs(pect(abs(x), y, z) + 0.05 * min(abs(x), 70) * f) - 5, 452 - y, y - mix(580 - 0.36 * abs(x), 588 - 0.42 * abs(x), f)); })] });
  add({ name: 'collar', box: [-96, 96, 388, 522, 1350, 1546], cell: 4.8, tris: 760, skin: () => two(T, 'head', 0.15), art: (x, y, z, n, as) => ({ ...as, ...(n[2] > 0 && z < 1470 && { f: gold(x, y, z, n).f, view: 'gold' }), shine: 0.4 }), prims: [form((x, y, z) => { const f = step(1430, 1500, z), a = abs(x); return max(abs(neck(a, y, z)) - 4.5, mix(398, 412, f) - y, y - 520, z > 1450 ? 12 + 0.5 * (512 - y) - a : -99); })] });

  /* ---------- mask, hood, mitre ---------- */
  const face = loft([[336, 0, 38, 1470, 1522], [380, 0, 44, 1464, 1528], [410, 0, 41, 1466, 1530], [432, 0, 30, 1470, 1528], [454, 0, 10, 1490, 1518]], { soft: 5 });
  add({ name: 'mask', box: [-52, 52, 332, 458, 1460, 1546], cell: 3, tris: 720, skin: 'head', art: (x, y, z, n, as) => ({ ...as, s: [clamp(z, 1478, 1532), clamp(y, 350, 442)], shine: 0.4 }), prims: [form((x, y, z) => max(face(abs(x), y, z), y - 453, -max((hypot((abs(x) - 24) / 12, (y - 381) / 6) - 1) * 6, 1512 - z))), form((x, y, z) => (hypot(x / (3 + 0.12 * max(0, y - 375)), (y - 395) / 22, (z - 1526 - 0.2 * (y - 390)) / 9) - 1) * 4, { k: 0.008 }), form((x, y, z) => (hypot(x / 14, (y - 425) / 5, (z - 1527) / 6) - 1) * 5, { k: 0.005 })] });
  const cowl = loft([[336, 0, 56, 1398, 1500], [380, 0, 57, 1396, 1500], [430, 0, 58, 1394, 1498], [520, 0, 66, 1384, 1506]], { fat: 2 });
  add({ name: 'cowl', box: [-72, 72, 334, 520, 1376, 1512], cell: 6, tris: 360, skin: (x, y) => two('head', T, step(420, 490, y)), art: stuff('skin', 40), prims: [form((x, y, z) => max(cowl(abs(x), y, z), 336 - y, y - 518))] });
  const mitre = loft([[52, 0, 48, 1360, 1462], [180, 0, 52, 1392, 1514], [230, 0, 63, 1398, 1534], [275, 0, 85, 1392, 1546], [345, 0, 60, 1398, 1540], [372, 0, 57, 1400, 1536]], { fat: 2.05, soft: 4 });
  add({ name: 'mitre', box: [-94, 94, 46, 374, 1370, 1562], cell: 4.6, tris: 1900, skin: 'head', art: (x, y, z, n, as) => ({ ...as, ...(n[2] < 0 && z > 1470 && { b: [as.b[0], y] }), s: [z, clamp(y, 60, 340)], shine: 0.5 }), prims: [form((x, y, z) => {
    const a = abs(x), f = step(1478, 1498, z + (y < 240 ? 0.16 * (240 - y) : 0)), cup = y < 292 ? (y > 243 ? 25 - hypot(a, y - 243) : 25 - a) : -99;
    const front = max(cup, 52 + 0.9 * (47 - a) - y), back = 252 + 0.3 * a - y;
    return max(abs(mitre(a, y, z) + 0.05 * min(a, 60) * f) - 5, mix(back, front, f), y - mix(372, 346 + 14 * bump(a, 24) + 0.12 * a, f));
  })] });

  /* ---------- the wheel behind his head ---------- */
  const HZ = 1378, HY = 257, at = (r, t, z = HZ) => [r * sin(t), HY - r * cos(t), z];
  main.push(bar({ name: 'wheel', pts: Array.from({ length: 33 }, (_, i) => at(118, 0.2 + (i / 32) * (2 * PI - 0.4))), r: 9.5, n: 5, bone: 'head', art: (x, y, z, n, as) => ({ f: as.f, b: as.b, s: gold(x, y, z, n).f, sv: 'gold', shine: 0.5 }) }));
  for (const t of [PI / 4, (3 * PI) / 4, PI, (5 * PI) / 4, (7 * PI) / 4]) main.push(bar({ name: 'spike', pts: [at(94, t), at(118, t), at(t === PI ? 136 : 168, t)], r: [0.6, 5, 0.6], n: 4, bone: 'head', art: gold }));
  main.push(bar({ name: 'hoop', pts: Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * 2 * PI; return [152 * sin(t), 259 - 27 * cos(t), 1420 - 88 * cos(t)]; }), r: 6, n: 4, close: true, bone: 'head', art: gold }));
  for (const s of SIDES) main.push(bar({ name: 'spike', pts: [[s * 84, 261, 1418], [s * 128, 261, 1418], [s * 152, 261, 1418], [s * 160, 261, 1418], [s * 196, 261, 1418]], r: [0.6, 4, 5, 7, 0.6], n: 4, bone: 'head', art: gold }));
  for (let i = 0; i < 4; i++) { const t = (i * PI) / 4, l = i ? (i === 2 ? 21 : 12) : 38, d = [sin(t), -cos(t)]; main.push(bar({ name: 'star', pts: [-1, 0, 1].map((k) => [d[0] * l * k, 133 + d[1] * l * k, HZ + 10]), r: [0.5, i ? 3.5 : 4.5, 0.5], n: 4, bone: 'head', art: gold })); }

  /* ---------- shoulders ---------- */
  for (const s of SIDES) {
    const n = LR(s);
    add({ name: 'pauldron', side: s, box: [80, 226, 440, 570, 1304, 1500], cell: 5, tris: 620, skin: () => two(T, 'sh' + n, 0.6), art: shiny, prims: [
      form((q, y, z) => { const e = abs(z - 1394), d = (hypot((q - 126) / 84, min(0, y - 548) / 84, (z - 1394) / 92) - 1) * 84 - 26 * bump(q - 214, 46) * bump(z - 1394, 50); return max(abs(d + 3) - 4.5, y - (556 - 0.55 * max(0, q - 148) - 0.1 * e), 92 - q); }, { side: s }),
    ] });
    add({ name: 'fin', side: s, box: [84, 130, 428, 566, 1306, 1498], cell: 4.6, tris: 320, skin: () => two(T, 'sh' + n, 0.4), art: shiny, prims: [form((q, y, z) => { const r = hypot((z - 1398) / 92, (y - 560) / 124); return max((r - 1) * 96, (0.74 - r) * 96, abs(q - 92 - 0.12 * (556 - y) * 1.2) - 4.5, y - 560); }, { side: s })] });
    add({ name: 'lames', side: s, box: [140, 268, 510, 640, 1296, 1494], cell: 5, tris: 560, skin: 'ua' + n, art: shiny, prims: [along('ua' + n, (x, y, z) => { const j = ((y / 34) % 1 + 1) % 1, r = 66 + 7 * j; return max(abs((hypot(x / r, z / (r * 1.24)) - 1) * r) - 4.5, 4 - y, y - 100 - 0.1 * x, -x - 4); })] });
    main.push(lathe({ name: 'medal', o: [s * 91, 545, 1528], dir: [s * 0.35, -0.1, 1], n: 16, bone: T, profile: [[0, 26], [8, 26], [10, 23], [8, 17], [12, 14], [16, 9], [18, 0]], art: (x, y, z, nn, as) => same('front', as.f, { shine: 0.5 }) }));
    // the wide sleeve: a sheet from his shoulder to a mouth that droops from the elbow
    main.push(cloth({ name: 'sleeve', nu: 9, nv: 18, out: s > 0 ? 1 : -1, P: (u, v) => { const t = v * 2 * PI, c = cos(t), w = sin(t), k = step(0, 1, u), top = [mix(150, 268, u), mix(486, 664, u)], low = [mix(118, 204, u), mix(620, 990, k * 0.35 + u * u * 0.65)], f = 5 * sin(5 * t) * u; return [s * (mix(top[0], low[0], (1 - c) / 2) + f), mix(top[1], low[1], (1 - c) / 2), mix(1392, 1378, u) + w * mix(66, 72, u) * (1 - 0.35 * step(0.2, 1, (1 - c) / 2) * u)]; },
      bone: (u, v) => { const d = (1 - cos(v * 2 * PI)) / 2, y = step(0.25, 0.8, u * (0.35 + 0.65 * d)); return two('ua' + n, 'sl' + n, y); },
      art: (x, y, z, nn, as) => ({ f: [C + s * clamp(abs(x), 112, 252), y], s: lining(x, y, z, nn).f, sv: 'lining', b: [B - s * clamp(abs(x), 140, 262), y] }) }));
    main.push(lathe({ name: 'elbow', o: [s * 236, 694, 1370], dir: [s * 0.52, 0.8, 0.2], n: 10, bone: 'la' + n, profile: [[-30, 0], [-28, 30], [0, 33], [4, 28], [8, 33], [14, 28], [18, 33], [26, 34]], art: gold }));
    add({ name: 'fore', side: s, box: [190, 370, 690, 836, 1316, 1450], cell: 4.4, tris: 520, skin: 'la' + n, art: shiny, prims: [along('la' + n, (x, y, z) => { const r = line([[-6, 38], [24, 46], [60, 42], [110, 30], [132, 28], [144, 34], [150, 32]], y); return max((hypot(x / r, z / (r * 1.1)) - 1) * r, 2 + 0.3 * z - y, y - 148); })] });
    const P = [[[366, 872, 1448], [374, 905, 1456], [370, 944, 1460]], [[372, 876, 1426], [380, 912, 1430], [374, 956, 1432]], [[370, 876, 1404], [378, 910, 1406], [370, 950, 1408]], [[362, 870, 1384], [368, 898, 1384], [360, 930, 1386]], [[334, 830, 1444], [324, 856, 1462], [320, 886, 1466], [320, 900, 1464]]];
    // the three fingers that count are apart from the hand on his left
    hand({ s, palm: [[340, 838, 1406], [362, 878, 1416]], w: 34, t: 16, r: 9.5, tris: s < 0 ? 820 : 560, claw: 0, cell: 3.7, art: shiny, fingers: s < 0 ? P : P.slice(3) });
    if (s > 0) P.slice(0, 3).forEach((F, i) => {
      main.push(bar({ name: 'finger', pts: curve(F, 3), r: [10, 9.5, 9.5, 9, 9, 8.5, 6], n: 6, bone: 'f' + (i + 1), art: (x, y, z, nn, as) => same('front', [C + clamp(x, 350, 378), clamp(y, 830, 935)], { shine: 0.4 }) }));
      // a flame that stands on the end of it, once it is counted
      lit((v, t) => { const a = F[1], b = F[2], d = unit(minus(b, a)), e = unit(cross(d, [0, 0, 1])), g = cross(d, e), rows = [[22, 6], [36, 14], [54, 12], [100, 0.5]].map(([u, r]) => Array.from({ length: 6 }, (_, j) => { const w = (j / 6) * 2 * PI; return v(a.map((c, k) => c + d[k] * u + r * (e[k] * cos(w) + g[k] * sin(w))), u > 60 ? WARM : HOT, 'g' + (i + 1)); })); for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) { const m = (j + 1) % 6; t(rows[k][j], rows[k + 1][j], rows[k + 1][m]); t(rows[k][j], rows[k + 1][m], rows[k][m]); } }, 'tip');
    });
  }

  /* ---------- vestments ---------- */
  const under = loft([[780, 0, 112, 1338, 1530], [1000, 0, 142, 1318, 1548], [1300, 0, 172, 1290, 1562], [1470, 0, 198, 1270, 1580]], { fat: 2.2 });
  skirt({ y0: 790, y1: 1466, R: (a, y) => reach(under, a, y, 1435), zc: 1435, nu: 8, nv: 36, bone: sway(0.15), views: [], art: (x, y, z, n) => robe(x, y, z, n), fold: 8, waves: 13, name: 'robe' });
  const cope = loft([[486, 0, 122, 1330, 1520], [560, 0, 140, 1318, 1544], [700, 0, 152, 1306, 1550], [850, 0, 172, 1290, 1552], [1000, 0, 204, 1266, 1560], [1200, 0, 244, 1236, 1574], [1300, 0, 276, 1206, 1580], [1380, 0, 322, 1168, 1586], [1440, 0, 392, 1118, 1592], [1482, 0, 420, 1090, 1596]], { fat: 2.1, soft: 6 }),
    edge = (y) => line([[486, 70], [700, 62], [850, 60], [1000, 72], [1200, 96], [1350, 114], [1420, 132], [1482, 172]], y);
  main.push(cloth({ name: 'cope', nu: 16, nv: 52, out: 1,
    P: (u, v) => { const y = mix(490, 1478, u), r0 = reach(cope, 0.3, y, 1435), a0 = Math.asin(clamp(edge(y) / max(r0, edge(y) + 1), 0, 0.95)), a = mix(a0, 2 * PI - a0, v), w = step(0.35, 1, u), r = reach(cope, a, y, 1435) + 11 * w * sin(a * 12 + 0.8 * sin(3 * a)), e = min(v, 1 - v); return [r * sin(a), y - 34 * step(0.86, 1, u) * bump(abs(abs(a - PI) - 1.15), 0.5) + 6 * step(0.9, 1, u) * sin(a * 7), 1435 + r * cos(a) + 6 * step(0.04, 0, e)]; },
    bone: (u, v) => { const y = mix(490, 1478, u), b = step(0.2, 0.75, 1 - abs(v - 0.5) * 4), t = step(790, 720, y), h = step(1020, 820, y), o = (1 - t) * (1 - h), k = v < 0.5 ? 'skL' : 'skR'; return { [T]: t, hips: (1 - t) * h, back: o * b, [k]: o * (1 - b) }; },
    art: (x, y, z, n, as) => ({ f: as.f, s: [z, max(y, 560)], sv: 'drape', b: as.b }) }));
  // the panel down his front, and the two ends of his stole
  main.push(cloth({ name: 'tabard', nu: 9, nv: 6, out: 1, P: (u, v) => { const y = mix(797, 1348, u), w = mix(56, 72, u); return [mix(-w, w, v), y, 1556 + 26 * u + 6 * sin(v * 12) * u]; }, bone: (u) => two('hips', 'front', step(0, 0.3, u)), art: (x, y) => same('tabard', [C + x, y]) }));
  for (const s of SIDES) main.push(cloth({ name: 'stole', nu: 12, nv: 3, out: s > 0 ? 1 : -1, P: (u, v) => { const y = mix(557, 1190, u), q = mix(line([[557, 118], [960, 150], [1100, 168], [1190, 178]], y), line([[557, 64], [800, 72], [1000, 86], [1190, 94]], y), v), t = atan2(q, 100); return [s * q, y, 1435 + reach(cope, t, y, 1435) * cos(t) + 9 + 8 * u]; }, bone: (u) => { const y = mix(557, 1190, u), t = step(790, 720, y), h = step(1020, 820, y); return { [T]: t, hips: (1 - t) * h, front: (1 - t) * (1 - h) * 0.5, ['sk' + LR(s)]: (1 - t) * (1 - h) * 0.5 }; }, art: (x, y) => same('stole', [C - abs(x), y]) }));
  for (const s of SIDES) { const shoe = foot({ s, e: 0.9, turn: 0.1, tris: 220, heel: 42, ball: 6, high: [[-60, 60], [0, 62], [60, 46], [130, 30]], art: stuff('robe', 120) }); shoe.prims.splice(1, 5); main.push(shoe); }

  /* ---------- his fork ---------- */
  const [GX, GY, GZ] = rig.gear;
  main.push(lathe({ name: 'fork', o: [GX, GY, GZ], dir: [0, -1, 0], n: 8, bone: 'gear', art: gold, profile: [[-96, 0], [-90, 9], [-78, 11], [-68, 7], [-62, 8], [60, 8], [64, 13], [74, 13], [78, 7], [180, 6], [186, 12], [200, 14], [214, 10], [222, 8]] }));
  main.push(bar({ name: 'fork', pts: curve([[GX - 27, GY - 420, GZ], [GX - 27, GY - 270, GZ], [GX - 19, GY - 234, GZ], [GX, GY - 220, GZ], [GX + 19, GY - 234, GZ], [GX + 27, GY - 270, GZ], [GX + 27, GY - 420, GZ]], 3), r: 7, n: 5, bone: 'gear', art: gold }));
  return { main, glow };
}
await sculptLocal(import.meta.url, 'prefect', make, { shadow: 900 });
