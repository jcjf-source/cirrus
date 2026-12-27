// The Stained Seraph, after his turnaround: a beak of a mask in a wine-red hood, crazed plate, three pairs of wings of stained glass on arms of black iron, a
// window's rim for a halo, and a spear that is still hot. His glass goes into `glow` with the painting on it (js/local_seraph.js lays it there).
// Run tools/pages.py seraph first. Writes js/mesh/foe_seraph.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, lathe, bar, hand } = S, { main, glow, add, same, stuff, plate, reach } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    steel = stuff('steel', 60), iron = stuff('iron', 60, 1.4), gold = stuff('gold', 60), wine = stuff('wine', 80), black = stuff('black', 60), L = (P, y) => line(P, y);

  /* ---------- breastplate, collar, belt ---------- */
  const body = loft([[466, 0, 74, 1226, 1340], [490, 0, 98, 1216, 1360], [520, 0, 106, 1210, 1376], [560, 0, 105, 1208, 1388], [610, 0, 101, 1210, 1392], [650, 0, 92, 1216, 1388], [690, 0, 87, 1220, 1379], [730, 0, 89, 1218, 1374], [770, 0, 96, 1216, 1372]], { fat: 2.2 });
  add({ name: 'trunk', box: [-118, 118, 462, 772, 1196, 1402], cell: 5.4, tris: 1080, skin: (x, y) => two('hips', T, step(735, 695, y)),
    // plate before and behind, and between them the red coat under it
    art: (x, y, z, n, as) => ({ f: [C + clamp(x, -58, 58), clamp(y, 500, 745)], s: [fold(z, 1312, 1336), clamp(y, 605, 688)], b: [B - clamp(x, -76, 76), clamp(y, 490, 745)], shine: 0.25 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1320, 1380, z), k = step(1240, 1225, z), v = 618 - 0.55 * a; return max(body(a, y, z) + 0.05 * min(a, 60) * f - 4 * step(v + 4, v - 3, y) * f - 4 * bump(a, 14) * f * step(530, 560, y) * step(620, 600, y) - 3 * k * step(652 + 0.3 * a, 645 + 0.3 * a, y), 466 - y, y - 770); })] });
  const ring = loft([[440, 0, 50, 1262, 1352], [470, 0, 56, 1250, 1362], [505, 0, 63, 1236, 1376], [545, 0, 74, 1224, 1390]], { fat: 2.1 });
  add({ name: 'gorget', box: [-84, 84, 455, 550, 1224, 1400], cell: 4.4, tris: 420, skin: T, art: (x, y, z, n, as) => ({ f: [C + clamp(x, -52, 52), clamp(y, 474, 543)], s: [C - 40, clamp(y, 480, 530)], sv: 'front', b: steel(x, y, z, n).f, bv: 'steel', shine: 0.35 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1290, 1350, z), top = mix(466, 485 - 0.12 * a, f), low = mix(500, 546 - 0.62 * a, f); return max(abs(ring(a, y, z) + 0.05 * min(a, 50) * f) - 4 - 2 * step(top + 7, top + 3, y) - 1.5 * step(low - 7, low - 3, y), top - y, y - low); })] });
  add({ name: 'belt', box: [-104, 104, 690, 762, 1204, 1396], cell: 4.4, tris: 520, skin: () => two('hips', T, 0.4), art: (x, y, z, n, as) => ({ f: [C + clamp(x, -60, 60), y], s: [clamp(z, 1304, 1336), clamp(y - 2, 701, 742)], b: [B - clamp(x, -84, 84), clamp(y, 700, 738)], shine: 0.2 }), prims: [form((x, y, z) => {
    const a = abs(x), f = step(1310, 1370, z), d = body(a, y, z), m = mix(718, 728 - 0.1 * a, f), h = mix(20, 21 + 10 * step(36, 0, a), f), e = abs(y - m); return max(abs(d - 3) - 5 - 2.5 * step(h - 6, h - 3, e), e - h); })] });
  main.push(lathe({ name: 'buckle', o: [0, 728, 1380], dir: [0, 0, 1], n: 6, bone: 'hips', art: (x, y) => same('front', [C + x, y], { shine: 0.35 }), profile: [[-4, 26], [6, 25], [9, 20], [8, 15], [10, 8], [16, 5], [18, 0]] }));

  /* ---------- the hood ---------- */
  const hood = loft([[303, 0, 5, 1296, 1318], [308, 0, 14, 1280, 1338], [316, 0, 28, 1260, 1372], [332, 0, 43, 1244, 1394], [350, 0, 52, 1240, 1395], [380, 0, 60, 1241, 1383], [410, 0, 68, 1234, 1366], [440, 0, 79, 1220, 1353], [470, 0, 88, 1210, 1363], [500, 0, 96, 1206, 1375], [530, 0, 100, 1206, 1394], [555, 0, 102, 1206, 1404]], { soft: 4 }),
    gap = (y) => L([[326, -12], [334, 0], [338, 11], [346, 23], [360, 35], [380, 43], [405, 46], [430, 49], [450, 54], [478, 61], [492, 59], [508, 50], [526, 41], [538, 45], [555, 58]], y), hem = (z) => mix(472, 552, step(1212, 1310, z)), inHood = (x, y) => two(T, 'head', step(470, 410, y));
  add({ name: 'hood', box: [-110, 110, 296, 562, 1196, 1408], cell: 4.6, tris: 1450, skin: inHood, art: (x, y, z, n, as) => (y > 455 && z > 1300 ? { f: [C - min(abs(x), 82), min(y, 540)], s: wine(x, y, z, n).f, sv: 'wine', b: as.b } : { f: [C - clamp(abs(x), y < 332 ? 0 : 22, L([[312, 14], [340, 40], [380, 56], [420, 70], [450, 78]], y)), max(y, 314)], s: [clamp(z, L([[340, 1246], [400, 1244], [440, 1226]], y), L([[320, 1360], [345, 1378], [400, 1346], [440, 1326]], y)), clamp(y, 318, L([[1200, 436], [1240, 440], [1280, 424], [1330, 470]], z))], b: [B - clamp(x, -74, 74), clamp(y, 318, 462)] }), prims: [form((x, y, z) => {
    const a = abs(x), f = 3.5 * sin(z * 0.075 + y * 0.03) * step(340, 400, y) * step(20, 50, a) * step(1350, 1320, z) + 4 * sin((y + 0.004 * a * a) * 0.13) * step(395, 430, y) * step(1262, 1230, z);
    const thick = 14 * step(344, 312, y); return max(abs(hood(a, y, z) - f + 4 + thick) - 4.5 - thick, y - hem(z), min(z - 1306, gap(y) - a, y - 330), 304 - y);
  })] });
  // its hem: gold, all the way round his face and down to the brooches
  const path = [338, 344, 352, 362, 376, 394, 412, 430, 448, 464, 478, 490, 502, 514, 526, 537, 548].map((y) => { const q = gap(y); let z = 1420; while (hood(q, y, z) > 0 && z > 1300) z--; return [q, y, z - 3]; }), all = [...[...path].reverse().map(([q, y, z]) => [-q, y, z]), [0, 333, path[0][2] + 2], ...path];
  main.push(bar({ name: 'hem', pts: all, r: 4.6, n: 5, bone: (t) => inHood(0, all[Math.round(t * (all.length - 1))][1]), art: gold }));
  add({ name: 'neck', box: [-58, 58, 372, 510, 1244, 1364], cell: 7, tris: 260, skin: inHood, art: black, prims: [form((x, y, z) => max((hypot(x / mix(46, 52, step(420, 500, y)), (z - 1302) / mix(44, 54, step(420, 500, y))) - 1 + 0.03 * sin(y * 0.34)) * 48, 376 - y, y - 506))] });

  /* ---------- the mask ---------- */
  const face = loft([[340, 0, 12, 1330, 1362], [350, 0, 26, 1318, 1370], [364, 0, 36, 1312, 1377], [382, 0, 41, 1312, 1379], [400, 0, 41.5, 1314, 1382], [418, 0, 37, 1322, 1391], [434, 0, 30, 1340, 1400], [448, 0, 23, 1360, 1407], [460, 0, 17, 1378, 1411], [472, 0, 11.5, 1393, 1415], [486, 0, 6, 1408, 1419], [494, 0, 2.5, 1414, 1420], [502, 0, 0.2, 1420, 1421]], { soft: 3 }),
    eye = (x, y) => max(0, 1 - hypot((abs(x) - 29 + 0.15 * (y - 397)) / 17, (y - 397 + 0.14 * (abs(x) - 29)) / 9) ** 2);
  add({ name: 'mask', box: [-46, 46, 338, 502, 1316, 1426], cell: 3, tris: 1150, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -L([[344, 18], [360, 32], [380, 40], [420, 37], [440, 28], [470, 11], [498, 2]], y), L([[344, 18], [360, 32], [380, 40], [420, 37], [440, 28], [470, 11], [498, 2]], y)), clamp(y, 346, 496)], view: 'mask', ...(eye(x, y) > 0.02 && { sv: 'mask' }), s: eye(x, y) > 0.02 ? [C + x, y] : [clamp(z, L([[350, 1360], [400, 1348], [428, 1342], [458, 1391], [482, 1411], [497, 1417]], y), L([[350, 1364], [365, 1376], [400, 1384], [430, 1400], [460, 1412], [497, 1418]], y)), clamp(y, 362, 494)], b: black(x, y, z, n).f, bv: 'black', shine: 0.3 }), prims: [
    form((x, y, z) => { const a = abs(x), k = step(372, 400, y); return max(face(a, y, z) + 0.13 * min(a, 26) * k + 7 * eye(x, y) - 3.5 * bump(a, 9) * k - 3 * bump(hypot((a - 30) / 1.6, y - 383), 9), 1326 - z, 341 - y, y - 500); }),
  ] });

  /* ---------- the halo ---------- */
  const HY = 330, HZ = 1220, sun = (x, y) => same('halo', [C - abs(x), y]), at = (r, t, z = HZ) => [r * sin(t), HY - r * cos(t), z], E = 2.33, inner = (t, a = abs(t)) => mix(a < PI / 2 ? 77 : 78 / sin(a), 116, step(2.08, E, a)),
    arc = (R, n, w) => main.push(bar({ name: 'halo', pts: Array.from({ length: n + 1 }, (_, i) => { const t = mix(-E, E, i / n); return at(R(t), t); }), r: w, n: 5, bone: 'head', art: sun }));
  arc(() => 116, 30, 6.5); arc(inner, 30, 5.5);
  glow.push(cloth({ name: 'panes', nu: 1, nv: 26, P: (u, v) => { const t = mix(-E, E, v); return at(mix(inner(t), 116, u), t); }, bone: () => ({ head: 1 }), art: (x, y) => same('ring', [C + x, y]) }));
  // [where its point is, where its foot is, how thick]
  for (const [a, b, w] of [[[0, 150], [0, 286], 13], [[127, 212], [47, 294], 10], [[59, 205], [40, 246], 6], [[170, 326], [64, 328], 10], [[130, 280], [100, 290], 6], [[130, 364], [104, 354], 6], [[128, 407], [66, 369], 9], [[70, 388], [80, 366], 5]]) for (const s of a[0] ? SIDES : [1]) {
    const m = [0, 1].map((k) => { const t = atan2(a[0], HY - a[1]), p = at(98, t); return abs(a[0] - b[0]) + abs(a[1] - b[1]) > 60 ? mix(p[k], mix(a[k], b[k], 0.72), 0.5) : mix(a[k], b[k], 0.8); });
    main.push(bar({ name: 'ray', pts: [a, m, b].map(([q, y]) => [s * q, y, HZ]), r: [0.5, w, a[0] === 59 || a[0] === 130 ? w * 0.8 : 0.5], n: 4, bone: 'head', art: sun }));
  }

  /* ---------- wings ---------- */
  const WINGS = [
    { a: 'wm', b: 'wn', fold: 184, z: [[60, 1206], [184, 1178], [330, 1130], [470, 1074]], up: (q) => L([[70, 505], [150, 440], [184, 350], [470, 160]], q), box: [[72, 470], [158, 542]], n: [8, 10],
      arm: [[66, 503, 10], [103, 486, 9], [133, 466, 10], [153, 435, 9.5], [166, 400, 8.5], [171, 375, 9], [173, 354, 12], [184, 335, 12.5], [208, 315, 9.5], [233, 300, 6.5], [250, 281, 0.8]], claw: [[173, 350, 10], [163, 366, 7], [158, 387, 0.8]], rim: [[222, 309, 5], [318, 261, 4.5], [393, 211, 4], [468, 162, 0.8]] },
    { a: 'wi', b: 'wj', fold: 206, z: [[60, 1203], [206, 1162], [350, 1112], [500, 1056]], up: (q) => L([[70, 540], [170, 545], [210, 505], [493, 620]], q), box: [[72, 498], [484, 660]], n: [5, 10],
      arm: [[66, 541, 10], [100, 540, 9], [128, 542, 9.5], [168, 547, 9.5], [190, 534, 9], [207, 513, 9], [219, 497, 9.5], [243, 492, 7], [283, 501, 4.5], [317, 505, 0.8]], claw: [[219, 495, 8], [214, 484, 5], [207, 478, 0.8]], rim: [[268, 508, 4.5], [353, 543, 4], [428, 585, 3.5], [494, 620, 0.8]] },
    { a: 'wk', b: 'wl', fold: 206, z: [[60, 1200], [206, 1154], [290, 1126], [374, 1092]], up: (q) => L([[60, 600], [165, 660], [211, 645], [373, 890]], q), box: [[54, 375], [594, 892]], n: [7, 8],
      arm: [[66, 600, 10], [93, 620, 9], [123, 645, 9], [163, 660, 8.5], [193, 660, 8.5], [211, 648, 9], [230, 651, 8], [253, 670, 5.5], [290, 706, 0.8]], claw: [[211, 646, 8], [207, 636, 5], [202, 628, 0.8]], rim: [[268, 694, 4.5], [323, 800, 4], [370, 887, 0.8]] },
  ];
  for (const s of SIDES) for (const W of WINGS) {
    const n = LR(s), bone = (q) => two(W.a + n, W.b + n, step(W.fold - 45, W.fold + 45, q)), wing = (x, y) => same(W.a, [B - abs(x), y], { shine: 0.12 }),
      // hollow, as a wing is: the points of its feathers come forward again
      lie = (q, y) => { const d = max(0, y - W.up(q)); return L(W.z, q - 8) / 2 + L(W.z, q + 8) / 2 - 0.16 * d + 0.0011 * d * d; };
    const [[q0, q1], [y0, y1]] = W.box, sheet = (name, y0, y1, out, nu) => cloth({ name, nu, nv: W.n[1], P: (u, v) => { const q = mix(q0, q1, v), y = mix(y0, y1, u); return [s * q, y, lie(q, y) + out]; }, bone: (u, v) => bone(mix(q0, q1, v)), art: wing });
    glow.push(sheet('glass', y0, y1, 0, W.n[0]));
    const rod = (P, name, nn, fine = 1) => { const Q = fine > 1 ? curve(P, fine) : P; main.push(bar({ name, pts: Q.map(([q, y]) => [s * q, y, lie(q, y)]), r: Q.map((p) => p[2]), n: nn, bone: (t) => bone(Q[Math.round(t * (Q.length - 1))][0]), art: wing })); };
    rod(W.arm, 'arm', 7, 2); rod(W.claw, 'claw', 5); rod(W.rim, 'rim', 4);
    main.push(lathe({ name: 'knuckle', o: [s * 72, W.arm[0][1], 1194], dir: [0, 0, -1], n: 9, bone: T, art: iron, profile: [[-10, 13], [6, 14], [10, 11], [9, 7], [13, 5], [14, 0]] }));
  }
  // what they all hang from: two pieces of black iron tracery bolted to his back
  for (const s of SIDES) {
    plate({ name: 'tracery', outline: [[34, 490], [44, 505], [70, 492], [83, 502], [81, 520], [72, 534], [81, 545], [82, 557], [70, 566], [64, 580], [74, 590], [81, 602], [74, 613], [50, 620], [38, 641], [30, 622], [24, 602], [13, 587], [20, 570], [9, 553], [20, 540], [14, 527], [26, 519], [28, 500]].map(([q, y]) => [s * q, y]), mid: [s * 48, 560], rings: 2, thick: -12, at: (x, y) => [x, y, 1197 + 0.0022 * x * x], bone: T, art: (x, y) => same('back', [B - x, y], { shine: 0.2 }), rear: 'iron' });
    // its scrolls stand up from it
    for (const P of [[[36, 492], [46, 510], [42, 524], [30, 522], [34, 512]], [[24, 520], [38, 536], [54, 530], [70, 510]], [[14, 553], [34, 548], [56, 546], [72, 543]], [[18, 586], [36, 570], [52, 580], [70, 600]], [[38, 638], [40, 616], [54, 604], [72, 602]]]) main.push(bar({ name: 'scroll', pts: curve(P, 2).map(([q, y]) => [s * q, y, 1193 + 0.0022 * q * q]), r: 4.2, n: 4, bone: T, art: iron }));
  }

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), [[SX, SY, SZ], [EX, EY, EZ], [WX, WY, WZ]] = rig.arm, own = (x, y, z, nn, as) => ({ f: [C - abs(x), y], s: as.s, b: [C - abs(x), y], bv: 'front', shine: 0.3 });
    add({ name: 'pauldron', side: s, box: [66, 198, 436, 566, 1194, 1356], cell: 4.6, tris: 760, skin: () => two(T, 'sh' + n, 0.72),
      art: (x, y, z, nn, as) => { const a = own(x, y, z, nn, as), k = [C - clamp(abs(x), y > 505 ? 112 : 104, 175), clamp(y, 458, 552)]; return { ...a, f: k, b: k, s: [clamp(z, 1210, 1328), clamp(y, 462, 558)] }; }, prims: [form((q, y, z) => {
      const d = (hypot((q - 118) / 66, min(0, y - 540) / 90, (z - 1275) / 71) - 1) * 70, e = abs(z - 1268), h = 560 - 0.13 * e - 0.12 * max(0, 150 - q);
      return max(abs(d + 4) - 4.5 - 3 * step(h - 13, h - 8, y), y - h, 74 - q);
    }, { side: s })] });
    // a crest that stands up between it and his neck
    add({ name: 'crest', side: s, box: [64, 116, 426, 530, 1194, 1356], cell: 4.2, tris: 280, skin: () => two(T, 'sh' + n, 0.5), art: (x, y, z) => ({ f: [C - clamp(abs(x), 80, 102), clamp(y, 440, 505)], s: [clamp(z, 1212, 1332), clamp(y, 438, 520)], b: [C - clamp(abs(x), 80, 102), clamp(y, 440, 505)], bv: 'front', shine: 0.25 }), prims: [form((q, y, z) => {
      const r = hypot((z - 1275) / 74, (y - 546) / 114), u = (546 - y) / 110; return max((r - 1) * 80, (0.7 - r) * 80, abs(q - mix(76, 103, u)) - 4 - 2.5 * step(0.93, 0.97, r), y - 526);
    }, { side: s })] });
    add({ name: 'lame', side: s, box: [104, 200, 542, 600, 1200, 1332], cell: 4.4, tris: 280, skin: () => two(T, 'ua' + n, 0.85), art: (x, y, z, nn, as) => ({ f: [C - clamp(abs(x), 122, 178), clamp(y, 558, 586)], s: [clamp(z, 1216, 1314), clamp(y, 562, 588)], b: [C - clamp(abs(x), 122, 178), clamp(y, 558, 586)], bv: 'front', shine: 0.3 }), prims: [form((q, y, z) => {
      const h = 591 - 0.24 * abs(z - 1262) - 0.18 * max(0, 165 - q); return max(abs((hypot((q - 122) / 64, (z - 1268) / 58) - 1) * 60) - 4 - 2 * step(h - 9, h - 5, y), 546 - y, y - h, 112 - q);
    }, { side: s })] });
    main.push(lathe({ name: 'brooch', o: [s * 87, 532, 1346], dir: [s * 0.3, 0, 1], n: 14, bone: T, art: (x, y) => same('front', [C - clamp(abs(x), 69, 105), y], { shine: 0.45 }), profile: [[-14, 18], [6, 20], [11, 19], [12, 15], [9, 12], [11, 8], [16, 4], [17, 0]] }));
    // a sleeve that something has been at
    const S0 = (y) => [L([[560, 146], [610, 156], [668, 164]], y), L([[560, 1266], [668, 1258]], y), L([[560, 41], [610, 47], [668, 52]], y), L([[560, 43], [610, 49], [668, 53]], y)];
    main.push(cloth({ name: 'sleeve', nu: 4, nv: 20, out: s, P: (u, v) => { const y = mix(566, 666, u), [q, z, a, b] = S0(y), t = v * 2 * PI, k = 1 + 0.05 * sin(5 * t) * u; return [s * (q + a * k * sin(t)), y, z + b * k * cos(t)]; }, bone: () => two(T, 'ua' + n, 0.85), art: (x, y, z, nn, as, i) => same('sleeve', [1259 + fold(((i % 21) / 20) * 400, -46, 46), max(y, 599)]) }));
    main.push(lathe({ name: 'arm', o: [s * SX, SY + 20, SZ], dir: [s * (EX - SX), EY - SY, EZ - SZ], n: 9, bone: 'ua' + n, profile: [[0, 26], [50, 30], [84, 34], [100, 36], [112, 38], [114, 34], [128, 35], [164, 32], [184, 22], [194, 0]], art: (x, y, z, nn) => (y > 640 ? stuff('leather', 60)(x, y, z, nn) : stuff('wine', 80, 1.2)(x, y, z, nn)) }));
    add({ name: 'couter', side: s, box: [140, 236, 604, 724, 1188, 1298], cell: 4.4, tris: 340, skin: () => two('ua' + n, 'la' + n, 0.5), art: (x, y, z, nn, as) => ({ f: steel(x, y, z, nn).f, view: 'steel', s: [clamp(z, 1204, 1262), clamp(y, 644, 706)], b: [1232 + (abs(x) - EX) * 0.7, clamp(y, 646, 690)], bv: 'side', shine: 0.3 }), prims: [form((q, y, z) => {
      const a = q - EX, b = y - EY, c = z - EZ, h = 684 + 0.75 * max(0, 22 - abs(z - 1222)) * step(1262, 1236, z); return max(abs((hypot(a / 42, b / 58, c / 46) - 1) * 44 - 5 * bump(b + 4, 14) * step(0, -30, c)) - 4.5, 641 + 0.12 * (z - 1204) - y, y - h, z - 1266 + 0.1 * abs(b));
    }, { side: s })] });
    add({ name: 'sinew', side: s, box: [140, 262, 624, 822, 1196, 1346], cell: 5, tris: 240, skin: 'la' + n, art: (x, y, z) => same('front', [C - clamp(abs(x), 158, 178), clamp(y, 690, 770)], { shine: 0.1 }), prims: [along('la' + n, (x, y, z) => { const r = L([[-26, 20], [-12, 30], [0, 33], [60, 33], [150, 27]], y); return max((hypot(x / r, z / (r * 1.05)) - 1) * r - 1.6 * step(0.3, 0.7, abs(((y / 34) % 1) - 0.5) * 2), -28 - y, y - 158); })] });
    add({ name: 'bracer', side: s, box: [140, 262, 648, 822, 1196, 1346], cell: 4.4, tris: 520, skin: 'la' + n, art: (x, y, z) => { const f = [C - clamp(abs(x), L([[660, 202], [680, 190], [697, 181], [747, 199], [787, 212], [803, 215]], y), L([[660, 208], [680, 210], [697, 212], [747, 220], [787, 231], [803, 240]], y)), clamp(y, 658, 803)];
      return { f, view: 'arm', s: [clamp(z, L([[672, 1247], [700, 1241], [722, 1235], [770, 1265], [800, 1274]], y), L([[672, 1253], [700, 1291], [722, 1295], [770, 1311], [785, 1318], [806, 1300]], y)), clamp(y, 672, 806)], b: f, bv: 'arm', shine: 0.3 }; }, prims: [
      along('la' + n, (x, y, z) => { const r = L([[-10, 44], [40, 43], [110, 37], [150, 40], [172, 47]], y), top = 4 + 0.95 * abs(z), end = 162 + 0.12 * z, side = -10 + 0.16 * abs(y - 60), rim = max(step(top + 9, top + 5, y), step(end - 8, end - 4, y), step(side + 9, side + 5, x)); return max(abs((hypot(x / r, z / (r * 1.12)) - 1) * r - 3 * bump(z, 7) * step(20, 40, y)) - 4 - 2 * rim, top - y, y - end, side - x); }),
    ] });
    const H = rig.FRAMES[rig.BONES['ha' + n]], fist = hand({ s, back: [[812, 1284, 1322], [835, 1282, 1340], [862, 1284, 1344], [902, 1298, 1340]], mid: [1312, 856], palm: ['steel', 0, 0], k: 1.18, cell: 4, tris: 660, flat: 2, within: 80 });
    // dark between his fingers, and across them where they bend
    fist.art = (x, y, z) => { const d = [x, y, z].map((v, k) => v - H.o[k]), on = (e) => (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / S.K / 1.18, w = (30 - on(H.y)) / 20.5, u = w - Math.round(clamp(w, 0, 3)); return same('finger', [clamp(abs(u) * 60, 0, on(H.z) > -12 ? 30 : 12), clamp(on(H.z) - 12, -31, 31)], { shine: 0.3 }); };
    main.push(fist);
  }

  /* ---------- what hangs from his belt ---------- */
  const hips = loft([[720, 0, 92, 1214, 1374], [780, 0, 112, 1208, 1380], [850, 0, 130, 1204, 1380]], { fat: 2.2 });
  add({ name: 'fauld', box: [-122, 122, 726, 802, 1194, 1396], cell: 4.8, tris: 460, skin: 'hips', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -52, 52), clamp(y, 748, 794)], s: [clamp(z, 1312, 1334), clamp(y, 745, 790)], b: [B - clamp(x, -74, 74), clamp(y, 740, 776)], shine: 0.3 }), prims: [form((x, y, z) => {
    const a = abs(x), f = step(1290, 1330, z), h = mix(779 - 0.32 * a, 797 - 0.72 * a, f); return max(abs(hips(a, y, z) + 0.06 * min(a, 60)) - 4 - 2 * step(h - 9, h - 5, y), y - max(h, 748), 730 - y); })] });
  const tas = loft([[730, 0, 100, 1210, 1372], [800, 0, 130, 1202, 1374], [900, 0, 150, 1200, 1372]], { fat: 2.4 });
  for (const s of SIDES) {
    add({ name: 'tasset', side: s, box: [40, 164, 732, 916, 1188, 1388], cell: 4.8, tris: 760, skin: () => two('hips', 'sk' + LR(s), 0.55), art: (x, y, z, n, as) => ({ f: [C - clamp(abs(x), L([[750, 46], [800, 64], [850, 84]], y), L([[750, 66], [800, 92], [860, 130]], y)), y], sv: 'hip', s: [clamp(z, 1226, 1330), clamp(y, 748, 902)], b: [B - clamp(abs(x), L([[740, 50], [800, 76], [850, 100], [890, 140]], y), L([[740, 112], [800, 122]], y)), clamp(y, 742, 886)], shine: 0.3 }), prims: [form((q, y, z) => {
      const j = [798 + 0.55 * (q - 70), 906 - 0.76 * abs(z - 1283)].reduce((m, h, i) => min(m, max(abs(tas(q, y, z) - (i ? 0 : 5)) - 4 - 2 * step(h - 9, h - 5, y), (i ? 790 + 0.4 * (q - 70) : 734) - y, y - h)), 1e4);
      return max(j, 46 + 0.33 * (y - 745) - q);
    }, { side: s })] });
    // gold along the edge of it, where the painter had a hand in front
    main.push(bar({ name: 'edge', pts: Array.from({ length: 12 }, (_, i) => { const a = mix(0.84, 2.2, i / 11); let y = 880, r = 0; for (let k = 0; k < 5; k++) { r = reach(tas, a, y, 1288) + 5; y = 903 - 0.76 * abs(1288 + r * cos(a) - 1283); } return [s * r * sin(a), y, 1288 + r * cos(a)]; }), r: 4.2, n: 4, bone: () => two('hips', 'sk' + LR(s), 0.55), art: gold }));
    main.push(lathe({ name: 'tassel', o: [s * 32, 768, 1390], dir: [0, 1, 0], n: 6, bone: 'front', art: gold, profile: [[0, 2], [6, 5], [10, 2.5], [18, 2.5], [21, 7], [25, 7], [28, 3], [34, 6], [42, 8.5], [48, 7], [58, 4], [70, 0]] }));
  }

  /* ---------- cloth ---------- */
  main.push(cloth({ name: 'tabard', nu: 9, nv: 7, out: 1, P: (u, v) => { const x = mix(-52, 54, v), y = mix(776, 1232, u); return [x, y, 1377 - 0.003 * x * x + 10 * u + 4 * sin(v * 10) * u]; }, bone: (u) => two('hips', 'front', step(0, 0.3, u)), art: (x, y) => same('tabard', [C + x, y]) }));
  // round each hip from behind to before, a sheet to each view
  const back = [(y) => L([[770, 36], [900, 42], [1000, 52], [1100, 68], [1200, 80], [1316, 88]], y), (y) => L([[770, 1218], [900, 1198], [1000, 1176], [1100, 1146], [1200, 1118], [1316, 1090]], y)],
    out = [(y) => L([[770, 104], [850, 124], [900, 136], [1000, 166], [1100, 200], [1200, 240], [1316, 276]], y), (y) => L([[770, 1290], [1000, 1270], [1200, 1244], [1316, 1232]], y)],
    fore = [(y) => L([[770, 54], [850, 62], [900, 69], [1000, 100], [1100, 122], [1200, 142], [1316, 163]], y), (y) => L([[770, 1356], [900, 1352], [1100, 1349], [1200, 1346], [1316, 1341]], y)];
  for (const s of SIDES) {
    const n = LR(s), round = (y, v) => [0, 1].map((k) => { const a = back[k](y), b = out[k](y), c = fore[k](y); return (1 - v) ** 2 * a + 2 * v * (1 - v) * (2 * b - (a + c) / 2) + v * v * c; }),
      sheet = (view, a, b, nv, art, y1 = 1316) => main.push(cloth({ name: 'skirt', nu: 10, nv, out: s, P: (u, w) => { const v = mix(a, b, w), y = mix(772, y1, u), [q, z] = round(y, v), f = 8 * sin(v * 24) * u; return [s * (q + f * 0.8), y, z - f * 0.5]; }, bone: (u) => { const h = step(0, 0.25, u); return { hips: 1 - h, ['sk' + n]: h }; }, art }));
    sheet('clothB', 0, 0.42, 5, (x, y) => same('clothB', [B - abs(x), y]), 1250);
    sheet('clothS', 0.36, 0.86, 6, (x, y, z) => same('clothS', [z, y]));
    sheet('clothF', 0.78, 1, 3, (x, y) => same('clothF', [C - abs(x), y]));
    // half of the long panel down his back
    main.push(cloth({ name: 'tail', nu: 9, nv: 4, out: -s, P: (u, v) => { const y = mix(756, 1266, u), q = mix(-1, L([[756, 62], [860, 66], [1000, 78], [1100, 92], [1266, 106]], y), v); return [s * q, y, L([[756, 1214], [900, 1186], [1000, 1162], [1100, 1131], [1200, 1100], [1266, 1078]], y) + 0.0026 * q * q + 5 * sin(v * 8) * u]; }, bone: (u) => two('hips', 'back', step(0, 0.3, u)), art: (x, y) => same('tail', [B - abs(x), y]) }));
    // a stole, that turns outward as it falls
    const near = [(y) => L([[535, 66], [600, 58], [700, 58], [750, 75], [800, 90], [850, 110], [900, 142], [950, 172], [1000, 190], [1092, 206]], y), (y) => L([[535, 1378], [580, 1395], [640, 1396], [700, 1388], [800, 1384], [900, 1380], [1000, 1376], [1092, 1372]], y)], far = [(y) => L([[535, 96], [600, 97], [700, 95], [750, 114], [800, 134], [850, 152], [900, 172], [950, 198], [1000, 220], [1092, 238]], y), (y) => L([[535, 1354], [600, 1374], [700, 1370], [800, 1352], [900, 1342], [1000, 1332], [1092, 1328]], y)];
    main.push(cloth({ name: 'stole', nu: 13, nv: 2, out: s, P: (u, v) => { const y = mix(538, 1090, u); return [s * (mix(near[0](y), far[0](y), v)), y, mix(near[1](y), far[1](y), v) + 3 * sin(v * PI)]; }, bone: (u) => { const y = mix(538, 1090, u), t = step(720, 690, y), h = (1 - t) * step(790, 715, y); return { [T]: t, hips: h, ['st' + n]: 1 - t - h }; },
      art: (x, y, z, nn, as, i) => { const v = (i % 3) / 2; return same('stole', [mix(L([[535, 1374], [600, 1372], [640, 1370], [760, 1371], [900, 1376], [1090, 1373]], y), L([[535, 1340], [700, 1341], [900, 1336], [1090, 1322]], y), v), y]); } }));
  }

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), front = (x, y) => C - clamp(abs(x), L([[870, 50], [1000, 48], [1020, 44], [1120, 46], [1200, 46], [1290, 40]], y), L([[870, 78], [930, 94], [1000, 98], [1100, 100], [1200, 94], [1290, 100]], y)), own = (x, y, z, nn, as) => { const f = [front(x, y), clamp(y, 885, 1296)], a = [front(70 + (z - 1296) * 0.7, y), f[1]]; return y > 1216 ? { f, s: [z, y], b: [B - s * clamp(abs(x), 46, 92), y], shine: 0.3 } : { f, s: a, sv: 'front', b: f, bv: 'front', shine: 0.3 }; };
    const th = loft([[840, 72, 46, 1246, 1342], [930, 70, 42, 1250, 1340], [1010, 70, 35, 1260, 1334]]);
    add({ name: 'cuisse', side: s, box: [20, 126, 840, 1024, 1236, 1352], cell: 6, tris: 280, skin: 'th' + n, art: own, prims: [form((q, y, z) => { const e = (y + 0.7 * abs(q - 70) - 955) / 46, j = e - Math.floor(e); return max(th(q, y, z) + 0.08 * min(30, abs(q - 70)) * step(1290, 1320, z) - 2.5 * j * step(1290, 1320, z), 846 - y, y - 1020); }, { side: s })] });
    add({ name: 'poleyn', side: s, box: [22, 118, 990, 1140, 1246, 1362], cell: 4.6, tris: 560, skin: () => two('th' + n, 'sn' + n, 0.5), art: own, prims: [
      form((q, y, z) => { const a = q - 70, b = y - 1048; return max((hypot(a / 37, b / 46, (z - 1304) / 46) - 1) * 40 + 0.12 * abs(a), 1258 - z, abs(b) - 44); }, { side: s }),
      form((q, y, z) => { const a = q - 70, e = 998 + 0.5 * abs(a); return max(abs((hypot(a / 38, (z - 1300) / 42) - 1) * 38) - 5, e - y, y - e - 24, 1270 - z); }, { side: s, k: 0.003 }),
      form((q, y, z) => { const a = q - 70, e = 1130 - 0.6 * abs(a); return max(abs((hypot(a / 38, (z - 1300) / 42) - 1) * 38) - 5, e - 30 - y, y - e, 1262 - z); }, { side: s, k: 0.003 }),
    ] });
    const sh = loft([[1080, 70, 35, 1250, 1336], [1150, 70, 33, 1232, 1324], [1210, 70, 30, 1224, 1306], [1260, 70, 30, 1220, 1290], [1310, 70, 38, 1212, 1296]]);
    add({ name: 'greave', side: s, box: [24, 118, 1080, 1318, 1200, 1346], cell: 5, tris: 480, skin: 'sn' + n, art: own, prims: [form((q, y, z) => { const e = mix(1312 - 0.3 * abs(z - 1240), 1276 + 0.75 * abs(q - 70), step(1262, 1290, z)); return max(sh(q, y, z) + 0.1 * min(34, abs(q - 70)) * step(1270, 1300, z) - 3 * step(e - 10, e - 5, y), 1086 - y, y - e); }, { side: s })] });
    // a pointed shoe, let hang: measured along it from his ankle, and out of the top of it
    const [, AY, AZ] = [0, 1305, 1238], prof = [[-32, 16, -38, 28], [-12, 26, -43, 44], [20, 30, -38, 44], [50, 32, -35, 36], [85, 29, -33, 20], [118, 17, -24, 7], [143, 1.5, -9, -5]], P = (k) => (t) => line(prof.map((r) => [r[0], r[k]]), t), [hw, sole, top] = [P(1), P(2), P(3)];
    add({ name: 'shoe', side: s, box: [30, 112, 1262, 1414, 1186, 1356], cell: 4.2, tris: 460, skin: 'ft' + n, art: (x, y, z, nn, as) => ({ f: [front(x, 1295 + 0 * y) * 0 + C - clamp(abs(x), 42, L([[1300, 100], [1350, 102], [1380, 92], [1408, 76]], y)), clamp(y, 1300, 1404)], s: [clamp(z, L([[1300, 1206], [1330, 1204], [1350, 1238], [1395, 1295]], y), L([[1290, 1286], [1310, 1300], [1380, 1326], [1403, 1338]], y)), clamp(y, 1292, 1402)], b: [B - s * clamp(abs(x), 42, 94), clamp(y, 1290, 1392)], shine: 0.3 }), prims: [form((q, y, z) => {
      const b = y - AY, c = z - AZ, t = 0.67 * b + 0.742 * c, h = -0.742 * b + 0.67 * c, u = q - 71, a = sole(t), e = top(t), m = (a + e) / 2, w = hw(t), k = (e - a) / 2, g = (((t - 12) / 27) % 1 + 1) % 1;
      return max((((abs(u) / w) ** 2.2 + (abs(h - m) / k) ** 2.2) ** (1 / 2.2) - 1) * min(w, k) + 0.1 * abs(u) * step(0, 20, h - m) - 2.2 * (1 - g) * step(8, 14, t) * step(98, 90, t) * step(-10, 4, h), t - 143, -33 - t);
    }, { side: s })] });
  }

  /* ---------- his spear, at the height it is painted ---------- */
  const [GX, , GZ] = rig.gear, M = 2522, pole = (x, y) => same('spear', [M + x, y], { shine: 0.4 }), G = (x, y, z = 0) => [GX + x - M, y, GZ + z];
  main.push(lathe({ name: 'pole', o: [GX, 0, GZ], dir: [0, 1, 0], n: 9, bone: 'gear', art: (x, y, z) => pole((abs(x - GX) > abs(z - GZ) ? x - GX : z - GZ) * 0.86, y), profile: [[520, 12], [545, 15], [558, 25], [563, 25], [570, 19], [590, 13], [615, 14], [627, 19], [631, 19], [634, 12], [828, 11], [830, 13], [836, 13], [838, 11], [1276, 11], [1280, 13], [1285, 11], [1300, 14], [1306, 18], [1312, 17], [1318, 9], [1334, 12], [1346, 20], [1350, 19], [1408, 0]] }));
  // thin at the edge, thickest down the middle
  const blade = (O, spine, thick, name, to, art) => { for (const d of SIDES) to.push(cloth({ name, nu: 1, nv: O.length - 1, out: d, cut: false, P: (u, v) => { const t = v * (O.length - 1), i = clamp(Math.floor(t), 0, O.length - 2), on = (P, k) => mix(P[i][k], P[i + 1][k], t - i); return G(mix(on(spine, 0), on(O, 0), u), mix(on(spine, 1), on(O, 1), u), d * (1 - u) * on(thick, 0)); }, bone: () => ({ gear: 1 }), art })); },
    hot = (x, y) => same('blade', [M + x - GX, y]), cool = (x, y) => pole(x - GX, y);
  for (const e of SIDES) {
    const R = (P) => P.map(([x, y]) => [M + e * x, y]);
    blade(R([[0, 154], [15, 202], [22, 252], [23, 300], [25, 348], [31, 390], [43, 433]]), R([[0, 154], [0, 202], [0, 252], [0, 300], [0, 348], [0, 390], [0, 436]]), [[0], [8], [11], [12], [13], [14], [16]], 'blade', glow, hot);
    blade(R([[43, 433], [27, 432], [19, 448], [21, 473], [37, 480], [30, 487], [14, 492], [16, 540]]), R([[0, 420], [0, 432], [0, 448], [0, 470], [0, 480], [0, 488], [0, 500], [0, 540]]), [[15], [16], [15], [15], [15], [16], [17], [15]], 'guard', main, cool);
    blade(R([[10, 494], [36, 501], [44, 491], [50, 500], [60, 516], [63, 536]]), R([[10, 508], [36, 510], [43, 508], [48, 512], [56, 522], [63, 536]]), [[8], [7], [7], [6], [5], [0]], 'horn', main, cool);
    blade(R([[10, 524], [36, 512], [43, 512], [50, 517], [56, 526], [63, 536]]), R([[10, 508], [36, 507], [43, 506], [48, 512], [56, 522], [63, 536]]), [[8], [7], [7], [6], [5], [0]], 'horn', main, cool);
  }
  // two rubies
  for (const [y, h] of [[425, 17], [498, 13]]) for (const d of SIDES) main.push(lathe({ name: 'ruby', o: [GX, y, GZ + d * 10], dir: [0, 0, d], n: 4, bone: 'gear', art: (x, yy) => pole(clamp(x - GX, -7, 7), clamp(yy, y - 12, y + 12)), profile: [[0, h], [9, h * 0.55], [11, 0]] }));
  return { main, glow };
}
await sculptLocal(import.meta.url, 'seraph', make, { shadow: 800 });
