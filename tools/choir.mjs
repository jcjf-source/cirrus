// The Choirling, after its turnaround: a child with an egg for a head, cracked and strapped into a hood, a crown of thorns afloat over it, four wings,
// a robe and stole too good for how they have been treated, and a censer on its rope. Several fly at once, so there is little to each.
// Run tools/pages.py choir first. Writes js/mesh/foe_choir.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, lathe, bar, chain, hoop } = S, { main, glow, add, same, stuff, hand, skirt, reach, lit } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    linen = stuff('linen', 80), gold = stuff('gold', 60), skin = stuff('skin', 50), links = (x, y) => same('gold', [fold(x, -26, 26), fold(y, -26, 26)], { shine: 0.35 });

  /* ---------- trunk, stole, scarf ---------- */
  const body = loft([[500, 0, 66, 1308, 1444], [520, 0, 94, 1298, 1464], [545, 0, 128, 1291, 1480], [570, 0, 138, 1288, 1490], [620, 0, 134, 1287, 1501], [700, 0, 126, 1286, 1514], [745, 0, 126, 1284, 1521], [782, 0, 131, 1282, 1526], [800, 0, 122, 1287, 1518], [830, 0, 121, 1282, 1520]], { fat: 2.25 }),
    // the stole shades the cloth beside it in the pictures, so what is under it is taken from the middle
    trunk = (x, y, z, n, as) => ({ f: [C + clamp(x, -126, 126), y], s: [clamp(z, 1296, 1512), clamp(y, 510, 826)], sv: 'flank', b: [B - clamp(x, -112, 112), clamp(y, 500, 830)] });
  add({ name: 'trunk', box: [-142, 142, 496, 832, 1270, 1536], cell: 6.6, tris: 760, skin: (x, y) => two('hips', T, step(806, 770, y)), art: trunk,
    prims: [form((x, y, z) => max(body(abs(x), y, z) - 4 * step(1330, 1300, z) * step(730, 724, y) - 2.5 * step(735, 775, y) * sin(atan2(x, z - 1400) * 11), 500 - y, y - 830))] });
  const inner = [[500, 62], [520, 78], [560, 79], [600, 74], [690, 66], [800, 67]], outer = [[520, 120], [548, 147], [600, 135], [690, 128], [800, 133]];
  add({ name: 'stole', box: [-156, 156, 494, 800, 1268, 1540], cell: 5, tris: 840, skin: (x, y) => two(T, 'hips', step(775, 800, y) * 0.5),
    art: (x, y, z, n, as) => { const s = Math.sign(x) || 1; return { f: [C + s * clamp(abs(x), line(inner, y) + 2, line(outer, y) - 2), clamp(y, 520, 792)], s: [clamp(z, 1306, 1516), clamp(y, 514 + 0.62 * max(0, z - 1392), 794)], sv: 'flank', b: [B - clamp(x, -104, 104), clamp(y, 503, 566)] }; },
    prims: [form((x, y, z) => { const a = abs(x), f = step(1350, 1372, z); return max(abs(body(a, y, z) - 3) - 7.5, mix(-1, line(inner, y) - a, f), mix(a - 150, a - line(outer, y), f), mix(y - 567 + 0.0022 * a * a, y - 794, f), 503 - y); })] });
  const scarf = loft([[470, 0, 84, 1322, 1478], [500, 0, 74, 1322, 1470], [525, 0, 78, 1312, 1472], [560, 0, 90, 1304, 1484], [596, 0, 84, 1312, 1498], [610, 0, 74, 1320, 1496]], { fat: 2.05 });
  add({ name: 'scarf', box: [-96, 96, 466, 606, 1296, 1504], cell: 6, tris: 420, skin: (x, y) => two(T, 'head', step(560, 500, y)), art: (x, y, z, n, as) => ({ f: [C + clamp(x, -78, 78), clamp(y, 552, 594)], s: [clamp(z, 1322, 1470), clamp(y, 480, 588)], sv: 'headS', b: [B - clamp(x, -70, 70), clamp(y, 470, 500)], bv: 'headB' }),
    prims: [form((x, y, z) => { const a = atan2(x, z - 1400); return max(scarf(abs(x), y, z) - 3 * sin((y + 16 * cos(a)) * 0.24), 470 - y, y - 602 + 0.006 * x * x); })] });

  /* ---------- an egg in a hood ---------- */
  const egg = [[262, 12, 1392, 1430], [270, 45, 1356, 1466], [285, 68, 1334, 1493], [310, 90, 1315, 1520], [340, 103, 1302, 1539], [375, 110, 1296, 1550], [410, 110, 1294, 1553], [450, 104, 1303, 1549], [480, 94, 1314, 1541], [510, 78, 1328, 1527], [535, 50, 1352, 1508], [548, 24, 1392, 1490]],
    skull = loft(egg.map(([y, w, a, b]) => [y, 0, w, a, b]), { soft: 4 }), hem = (y) => line([[262, 1512], [288, 1498], [310, 1478], [340, 1461], [380, 1450], [480, 1450], [515, 1458], [540, 1470]], y);
  add({ name: 'face', box: [-100, 100, 272, 552, 1430, 1560], cell: 5, tris: 620, skin: 'head', art: (x, y, z) => ({ f: [C + clamp(x, -88, 88), clamp(y, 294, 540)], view: 'face', s: [clamp(z, hem(y) + 7, 1540), clamp(y, 296, 534)], sv: 'headS', shine: 0.45 }),
    prims: [form((x, y, z) => max(skull(abs(x) * 1.055, y, z) + 2, hem(y) - 14 - z, 268 - y, y - 547))] });
  add({ name: 'hood', box: [-118, 118, 254, 552, 1284, 1520], cell: 5.4, tris: 780, skin: (x, y) => two('head', T, 0.35 * step(500, 550, y)),
    art: (x, y, z, n, as) => ({ f: [C + Math.sign(x) * clamp(abs(x), 40, 100), clamp(y, 266, 440)], view: 'face', s: [clamp(z, 1302, hem(y) - 6), clamp(y, 272, 530)], sv: 'headS', b: [B - clamp(x, -96, 96), clamp(y, 270, 500)], bv: 'headB', shine: 0.35 }),
    prims: [form((x, y, z) => { const d = skull(abs(x), y, z), e = hem(y) - z; return max(abs(d + 3) - 7.5 + 4 * step(9, 0, e), -e, y - 545, 259 - y); })] });
  // the band that holds the one to the other
  const at = (a, y) => { const r = reach(skull, a, y, 1424); return [r * sin(a), 1424 + r * cos(a)]; }, band = [];
  main.push(cloth({ name: 'strap', nu: 2, nv: 22, out: 1, P: (u, v) => { const a = mix(1.36, 2 * PI - 1.36, v), z0 = at(a, 380)[1], y = 361 + 0.215 * (z0 - 1294) + mix(-13.5, 13.5, u), [x, z] = at(a, y), k = 1 + (6 + 2 * (1 - (2 * u - 1) ** 2)) / 110; return [x * k, y, 1424 + (z - 1424) * k]; }, bone: () => ({ head: 1 }),
    art: (x, y, z) => ({ f: [1424, 398], view: 'headS', s: [clamp(z, 1300, 1444), y], sv: 'headS', b: [B - clamp(x, -102, 102), clamp(y, 350, 402)], bv: 'headB', shine: 0.2 }) }));
  for (const s of SIDES) main.push(lathe({ name: 'rivet', o: [s * at(1.4, 397)[0] * 1.06, 396, at(1.4, 397)[1]], dir: [s, 0, 0.1], n: 6, bone: 'head', art: gold, profile: [[-2, 6], [3, 5], [5, 0]] }));

  /* ---------- the crown of thorns ---------- */
  const [, HY, HZ] = rig.more.halo, ring = (r, t, up = 0) => { const z = r * cos(t); return [r * sin(t), HY - 0.31 * z - up, HZ + z + 0.3 * up]; }, thorn = (P, r) => main.push(bar({ name: 'thorn', pts: P, r, n: 3, bone: 'halo', art: gold }));
  for (const [r, w] of [[163, 4.6], [132, 3.8]]) main.push(bar({ name: 'halo', close: true, pts: Array.from({ length: 30 }, (_, i) => ring(r + 2 * sin(i * 2.4), (i / 30) * 2 * PI, 2 * sin(i * 1.7))), r: w, n: 4, bone: 'halo', art: gold }));
  for (let i = 0; i < 16; i++) { // a scroll between the two, one way and then the other
    const t = ((i + 0.5) / 16) * 2 * PI, d = i % 2 ? 1 : -1;
    thorn([[133, -0.17], [143, -0.05], [156, 0.03], [154, 0.11], [145, 0.1]].map(([r, a]) => ring(r, t + d * a)), [2.8, 2.8, 2.6, 2.4, 1.6]);
  }
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * 2 * PI, big = i % 3 === 0;
    if (big) { // a lily at each quarter
      const tall = i === 0 || i === 6;
      thorn([ring(124, t, -6), ring(150, t, 4), ring(170, t, tall ? 14 : 2), ring(196, t, tall ? 40 : 4)], [0.6, 7, 6.5, 0.4]);
      for (const d of SIDES) thorn([ring(160, t + d * 0.02, 2), ring(172, t + d * 0.09, tall ? 14 : 6), ring(182, t + d * 0.11, tall ? 24 : 12)], [4, 3.4, 0.4]);
    } else thorn([ring(160, t - 0.03, 0), ring(172, t + 0.03, 7), ring(188, t + 0.12, 17)], [5, 4, 0.4]);
  }

  /* ---------- wings ---------- */
  const lie = (q) => 1288 - 0.5 * (q - 50) + 16 * sin(clamp((q - 50) / 430) * PI);
  for (const s of SIDES) {
    const n = LR(s);
    for (const [view, a, b, y0, y1, k0, k1, arm, r, puff] of [
      ['wingU', 'wi', 'wj', 270, 656, 110, 215, [[56, 598], [66, 566], [100, 540], [132, 500], [142, 448], [168, 424], [214, 396], [270, 374], [335, 356]], [30, 30, 25, 21, 19, 17, 14, 10, 3], [[40, 640], [120, 634], [190, 570], [250, 480], [330, 400]]],
      ['wingL', 'wk', 'wl', 600, 872, 150, 270, [[56, 676], [82, 668], [130, 672], [176, 654], [214, 630], [252, 616], [300, 632], [352, 664]], [27, 26, 21, 19, 19, 16, 11, 3], [[40, 730], [130, 742], [230, 720], [320, 706]]],
    ]) {
      const bone = (q) => two(a + n, b + n, step(k0, k1, q)), art = (x, y) => same(view, [B - clamp(abs(x), 43, 495), y]);
      main.push(cloth({ name: 'feathers', nu: 5, nv: 9, out: s, P: (u, v) => { const q = mix(38, 495, v), y = mix(y0, y1, u); return [s * q, y, lie(q) + 7 * sin(v * 26) * step(0.2, 0.8, v)]; }, bone: (u, v) => bone(mix(38, 495, v)), art }));
      // the short ones, over them behind and before
      for (const d of [-1, 1]) main.push(cloth({ name: 'coverts', nu: 3, nv: 8, out: d * s, P: (u, v) => { const q = mix(40, 330, v), top = line(arm, q), low = line(puff, q); return [s * q, mix(top, low, u), lie(q) + d * (-1.5 + (d < 0 ? 17 : 12) * (1 - u) ** 1.2 * (1 - 0.7 * v))]; }, bone: (u, v) => bone(mix(40, 330, v)), art }));
      main.push(bar({ name: 'arm', pts: arm.map(([q, y], i) => [s * q, y + r[i] * 0.62, lie(q)]), r, n: 7, bone: (t) => bone(arm[Math.round(t * (arm.length - 1))][0]), art }));
    }
  }

  /* ---------- sleeves, hands, and what they are chained to ---------- */
  for (const s of SIDES) {
    const n = LR(s), [W, E] = [rig.arm[2], rig.arm[1]], own = (x, y, z, nn, as) => ({ f: [C + x, y], s: [clamp(z, 1296, 1450), y], sv: 'sideA', b: [C + x, y], bv: 'front' });
    // short, over long; both bound in gold
    main.push(cloth({ name: 'cape', nu: 5, nv: 18, out: s, P: (u, v) => { const t = v * 2 * PI, d = (1 - cos(t)) / 2, f = 1 + 0.05 * u * sin(5 * t); return [s * mix(line([[0, 112], [0.3, 151], [0.6, 184], [1, 223]], u), mix(112, 124, u), d) * mix(1, f, 0.3), mix(line([[0, 543], [0.3, 558], [0.6, 596], [1, 650]], u), mix(630, 712, u), d ** 0.75), 1366 + sin(t) * mix(62, 84, u) * f]; }, bone: (u, v) => two(T, 'ua' + n, step(0, 0.9, u) * (0.75 - 0.35 * (1 - cos(v * 2 * PI)) / 2)),
      art: (x, y, z, nn, as) => ({ ...own(x, y, z, nn, as), ...((f) => ({ f, b: f }))([C + s * clamp(abs(x), 137, line([[570, 156], [610, 182], [650, 213], [664, 200], [690, 168], [706, 142]], y)), clamp(y, 562, 704)]) }) }));
    main.push(cloth({ name: 'sleeve', nu: 9, nv: 18, out: s, P: (u, v) => {
      const t = v * 2 * PI, c = cos(t), si = sin(t), k = step(0.1, 1, u), d = (1 - c) / 2, wob = 1 + 0.06 * sin(3 * t + 7 * u) * sin(PI * u),
        A = [146 + 40 * c * wob, 648 - 14 * c, 1362 + 58 * si], M = [mix(292, 192, d) + 10 * si, mix(792, 903, d) + 4 * sin(5 * t), mix(1434, 1330, d) + 38 * si],
        bow = sin(PI * k ** 1.3) * 17; // it bags at the elbow
      return [s * (mix(A[0], M[0], k) + bow * c), mix(A[1], M[1], k ** 1.1), mix(A[2], M[2], k ** 1.5) + bow * 0.7 * si];
    }, bone: (u, v) => { const d = (1 - cos(v * 2 * PI)) / 2, e = step(0.3, 0.6, u), g = step(0.45, 1, u) * d; return { ['ua' + n]: 1 - e, ['la' + n]: e * (1 - g), ['sl' + n]: e * g }; },
      art: (x, y, z, nn, as) => { const X = C + s * clamp(abs(x), line([[640, 146], [800, 152], [870, 176], [905, 188]], y), line([[660, 200], [700, 222], [740, 242], [790, 276], [840, 252], [905, 200]], y)); return { ...own(x, y, z, nn, as), f: [X, clamp(y, 676, 900)], b: [X, clamp(y, 676, 900)], s: [clamp(z, line([[640, 1304], [800, 1314], [890, 1322]], y), line([[640, 1400], [740, 1416], [800, 1440], [840, 1370], [890, 1330]], y)), clamp(y, 664, 886)] }; } }));
    const flesh = (x, y, z, nn) => (nn[0] * s < -0.2 ? skin(x, y, z, nn) : { f: [C - clamp(abs(x), 258, 318), clamp(y, 848, 926)], view: 'hand', s: [C - clamp(272 + (z - 1420) * 0.6, 262, 312), clamp(y, 850, 905)], sv: 'hand', b: [C - clamp(abs(x), 258, 318), clamp(y, 848, 926)], bv: 'hand' });
    main.push(lathe({ name: 'fore', o: [s * E[0], E[1], E[2]], dir: [s * (W[0] - E[0]), W[1] - E[1], W[2] - E[2]], n: 8, bone: 'la' + n, art: skin, profile: [[112, 0], [112, 16], [136, 18], [150, 17]] }));
    hand({ s, palm: [[268, 832, 1424], [303, 880, 1452]], w: 28, t: 14, r: 8.4, tris: 520, cell: 3.7, claw: 0.72, art: flesh, fingers: [[[307, 878, 1478], [317, 903, 1489], [311, 926, 1490]], [[310, 882, 1462], [320, 912, 1471], [311, 939, 1472]], [[309, 884, 1446], [317, 913, 1452], [306, 938, 1452]], [[304, 882, 1431], [309, 905, 1433], [300, 925, 1433]], [[280, 846, 1472], [271, 870, 1486], [268, 897, 1484]]] });
    // two turns of chain about the wrist, and one to its hip
    for (const [k, tilt, r] of [[-6, 0.25, 25], [8, -0.12, 26]]) { const D = [s * 0.42, 0.78, 0.52 + tilt], o = [s * (262 + k * 0.42), 824 + k * 0.78, 1420 + k * 0.5]; main.push(chain({ pts: [...hoop(o, D, r, 12), hoop(o, D, r, 12)[0]], l: 25, w: 0.7, bone: () => ({ ['ha' + n]: 1 }), sides: 3, around: 5, art: links })); }
    main.push(chain({ pts: [[s * 262, 844, 1414], [s * 243, 900, 1404], [s * 226, 950, 1396], [s * 204, 1000, 1386], [s * 184, 1034, 1372]], l: 21, w: 0.62, bone: () => ({ ['ch' + n]: 1 }), sides: 3, around: 5, art: links }));
  }

  /* ---------- robe, rope, sash and stole ---------- */
  const gown = loft([[806, 0, 119, 1288, 1514], [850, 0, 128, 1274, 1518], [900, 0, 141, 1266, 1522], [1000, 0, 163, 1248, 1528], [1100, 0, 190, 1228, 1532], [1200, 0, 214, 1206, 1532], [1318, 0, 228, 1194, 1528]], { fat: 2.1 }),
    sway = (u, a) => { const h = step(0, 0.28, u), c = cos(a), q = sin(a), f = step(0.5, 0.95, c) * 0.8, b = step(0.3, 0.9, -c), l = (1 - f - b) * step(-0.3, 0.3, q), r = (1 - f - b) * (1 - step(-0.3, 0.3, q)); return { hips: 1 - h, front: h * f, back: h * b, skL: h * l, skR: h * r }; };
  // a sheet to each view. From the side a leg stands before the front of it: what is there comes from beside that
  const cut = 0.95, hem1 = { y0: 808, y1: 1316, R: (a, y) => reach(gown, a, y, 1385), zc: 1385, nu: 11, bone: sway, fold: 7, waves: 12 };
  for (const [m, half, f] of [[0, cut, (x, y) => ['gownF', C + x]], [PI / 2, PI / 2 - cut, (x, y, z) => ['gownS', z > 1370 ? 1370 + 0.42 * (z - 1370) : z]], [PI, cut, (x) => ['gownB', B - x]], [1.5 * PI, PI / 2 - cut, (x, y, z) => ['gownS', z > 1370 ? 1370 + 0.42 * (z - 1370) : z]]]) skirt({ ...hem1, views: [], from: m - half, to: m + half, nv: (44 * half) / PI, art: (x, y, z) => { const [v, X] = f(x, y, z); return same(v, [X, y]); } });
  for (const [k, y0, tilt] of [[0, 797, 7], [1, 813, 12]]) main.push(bar({ name: 'rope', close: true, n: 5, r: 8.6, bone: 'hips', pts: Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 2 * PI, r = reach(body, a, 806, 1400) + 5 + 1.5 * sin(a * 5 + k * 2); return [r * sin(a), y0 + tilt * cos(a) * 0.5 + 2 * sin(3 * a + k), 1400 + r * cos(a)]; }), art: (x, y, z, n, as, i) => same('rope', [fold(424 + Math.floor(i / 6) * 31, 424, 590), 806 + 6 * n[1] * -1], { shine: 0.2 }) }));
  const [KX, KY, KZ] = rig.gear;
  main.push(bar({ name: 'knot', pts: curve([[KX - 16, KY - 16, KZ - 2], [KX, KY - 26, KZ + 8], [KX + 15, KY - 12, KZ + 6], [KX, KY + 2, KZ + 10], [KX - 13, KY - 10, KZ + 6], [KX + 4, KY - 20, KZ + 12]], 2), r: 7, n: 5, bone: 'hips', art: (x, y) => same('rope', [fold(x * 2, 430, 480), fold(y * 2, 798, 814)], { shine: 0.2 }) }));
  for (const [x, l] of [[-9, 70], [9, 86]]) main.push(bar({ name: 'end', pts: [[KX + x * 0.4, KY - 4, KZ + 6], [KX + x, KY + l * 0.6, KZ + 7], [KX + x * 1.3, KY + l, KZ + 6]], r: [6, 5, 7], n: 4, bone: (t) => two('hips', 'front', t * 0.6), art: gold }));
  for (const s of SIDES) {
    const n = LR(s);
    // the stole flies out to either side below the rope, with its fringe
    for (const d of [1]) main.push(cloth({ name: 'stole', nu: 11, nv: 4, out: d * s, P: (u, v) => { const y = mix(808, 1190, u), m = line([[808, 98], [850, 103], [950, 149], [1000, 188], [1100, 238], [1190, 262]], y), w = line([[808, 40], [950, 46], [1100, 58], [1190, 66]], y), k = 2 * v - 1; return [s * (m + k * w), y, line([[808, 1503], [850, 1508], [950, 1512], [1060, 1514], [1190, 1534]], y) - 26 * v - 14 * k * k * step(808, 850, y) + 7 * sin(u * 9 + v * 2)]; },
      bone: (u) => { const h = step(0, 0.3, u); return { hips: 1 - h, front: h * 0.35, ['sk' + n]: h * 0.65 }; }, art: (x, y) => same('stole', [C - abs(x), y]) }));
    // and the sash comes loose behind
    main.push(cloth({ name: 'sash', nu: 9, nv: 8, out: -s, P: (u, v) => { const q = mix(88, 384, v), y = mix(808, 1138, u); return [s * q, y, 1322 - 0.72 * max(0, q - 118) + 12 * sin(q * 0.035 + y * 0.01)]; }, bone: (u, v) => { const t = step(0.02, 0.3, max(u * 0.9, v)); return { hips: 1 - t, ['st' + n]: t }; }, art: (x, y) => same('ribbon', [B - abs(x), y]) }));
  }

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), [, [NX, NY, NZ], [AX, AY, AZ]] = rig.leg, mid = (y) => line([[1050, NZ - 4], [NY, NZ], [AY, AZ]], y), flat = (x, y, z) => { const m = line([[1096, 72], [1180, 66], [1250, 58]], y), Y = clamp(y, 1090, 1256); return { f: [C - m - clamp((abs(x) - m) * 0.86, -28, 28), Y], view: 'leg', s: [C - m + clamp((z - mid(y)) * 0.7, -26, 26), Y], sv: 'leg', b: [C - m + clamp((abs(x) - m) * 0.8, -24, 24), max(Y, 1160)], bv: 'leg' }; };
    add({ name: 'leg', side: s, box: [14, 118, 960, 1276, 1310, 1528], cell: 6.4, tris: 330, skin: (x, y, z) => two('th' + n, 'sn' + n, step(NY - 30, NY + 30, y)), art: flat, prims: [
      along('th' + n, (x, y, z) => max(hypot(x, z) - line([[90, 54], [230, 44]], y), 96 - y, y - 262)),
      form((q, y, z) => hypot((q - NX) / 40, (y - NY - 2) / 46, (z - NZ - 8) / 42) * 42 - 42, { side: s, k: 0.03 }),
      along('sn' + n, (x, y, z) => max(hypot(x, z + 9 * bump(y - 70, 70)) - line([[0, 41], [70, 40], [130, 31], [180, 24], [206, 15]], y), -10 - y, y - 206), { k: 0.02 }),
    ] });
    // flat, as if there were ground: how it hangs is the skeleton's business
    const F0 = AY + 44, foot = (x, y, z, nn) => { const u = clamp((abs(x) - AX) * 0.86, -22, 22), w = clamp((z - AZ + 30) / 134); return nn[2] < -0.35 && nn[1] > -0.7 ? same('leg', [C - 56 - u * 0.8, 1240]) : nn[1] < -0.55 ? same('sole', [2102 + u, mix(1272, 1354, w)]) : same('foot', [C - 55 - u, line([[0, 1262], [0.35, 1292], [1, 1356]], w)]); };
    add({ name: 'foot', side: s, box: [AX - 44, AX + 44, AY - 30, F0 + 4, AZ - 44, AZ + 116], cell: 3.7, tris: 460, art: foot, skin: (x, y) => two('sn' + n, 'ft' + n, step(AY - 22, AY + 4, y)), prims: [
      form((q, y, z) => { const u = q - AX, w = z - AZ, wide = 24 + 8 * step(-10, 70, w), top = line([[-38, 40], [0, 62], [26, 54], [60, 32], [92, 18]], w); return max((hypot(u / wide, max(0, F0 - 6 - y) / top) - 1) * 24, y - F0 + 3 * bump(w - 28, 34), w - 90 + 0.004 * u * u, -w - 36 + 0.02 * u * u); }, { side: s }),
      form((q, y, z) => hypot((q - AX) / 23, (y - AY + 6) / 40, (z - AZ + 2) / 25) * 23 - 23, { side: s, k: 0.012 }),
      ...[[-20, 100, 10.5], [-5, 102, 8], [7, 98, 7.5], [17, 92, 7], [26, 84, 6.5]].map(([u, w, r]) => form((q, y, z) => hypot(q - AX - u, y - F0 + r, max(0, abs(z - AZ - w + 14) - 12)) - r, { side: s, k: 0.0035 })),
    ] });
  }

  /* ---------- the censer: where it is dark it is open, and there are embers in it ---------- */
  const Z = 1586, brass = (x, y, z) => { const f = (e) => [612 + clamp(e * 0.92, -61, 61), y]; return { ...same('censer', f(x - KX), { shine: 0.42 }), s: f(z - Z) }; };
  const turned = (P, n = 12) => main.push(lathe({ name: 'censer', o: [KX, 0, Z], dir: [0, 1, 0], n, bone: 'gear', art: brass, profile: P }));
  turned([[1008, 4], [1012, 11], [1018, 20], [1030, 26], [1034, 32], [1041, 32], [1043, 23]]);
  turned([[1096, 52], [1099, 65], [1106, 66], [1111, 65], [1114, 58], [1130, 53], [1146, 40], [1158, 24], [1168, 19], [1176, 30], [1181, 38], [1189, 38], [1190, 0]], 14);
  main.push(cloth({ name: 'open', nu: 6, nv: 16, out: 1, P: (u, v) => { const a = v * 2 * PI, y = mix(1041, 1099, u), r = line([[1041, 22], [1062, 23], [1066, 32], [1078, 45], [1090, 53], [1099, 56]], y); return [KX + r * sin(a), y, Z + r * cos(a)]; }, bone: () => ({ gear: 1 }), art: (x, y, z, n, as, i) => { const a = ((i % 17) / 16) * 4; return same('open', [612 + fold(a, -1, 1) * 0.9 * line([[1041, 22], [1062, 23], [1066, 32], [1078, 45], [1090, 53], [1099, 56]], y), y], { shine: 0.42 }); } }));
  main.push(bar({ name: 'eye', close: true, pts: hoop([KX, 998, Z], [0.3, 0, 1], 10, 9), r: 3, n: 4, bone: 'gear', art: gold }));
  const hang = (a, b) => main.push(chain({ pts: [a, b], l: 19, w: 0.6, bone: () => ({ gear: 1 }), sides: 3, around: 5, art: links }));
  hang([KX, KY + 4, KZ + 10], [KX, 990, Z]);
  for (const a of [PI / 2, -PI / 2]) hang([KX + 6 * sin(a), KY + 4, KZ + 10], [KX + 60 * sin(a), 1100, Z + 60 * cos(a)]);
  lit((v, t) => {
    const rows = [[1046, 15, [0.6, 0.22, 0.05]], [1064, 17, [0.85, 0.38, 0.09]], [1080, 34, [0.8, 0.34, 0.08]], [1097, 42, [0.45, 0.12, 0.02]]], n = 8, g = rows.map(([y, r, c]) => Array.from({ length: n }, (_, j) => v([KX + r * sin((j / n) * 2 * PI), y, Z + r * cos((j / n) * 2 * PI)], c, 'gear')));
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; t(g[i][j], g[i + 1][j], g[i + 1][k]); t(g[i][j], g[i + 1][k], g[i][k]); }
  }, 'embers');
  return { main, glow };
}
await sculptLocal(import.meta.url, 'choir', make, { shadow: 800 });
