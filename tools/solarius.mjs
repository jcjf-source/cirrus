// The Solarius Champion, after his turnaround: white plate and gold, a great helm with wings on it, rings within rings turning behind his head, wings of
// feathers down to his shins, a halberd that is gold all through, and a cathedral door for a shield. One of him is a fight.
// Run tools/pages.py solarius first. Writes js/mesh/foe_solarius.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar, hand, hoop } = S, { main, add, same, stuff, plate, strip, skirt, sway, reach } = kit(S), C = rig.front, B = rig.back, T = 'torso', L = (P, y) => line(P, y),
    mail = stuff('mail', 150), steel = stuff('steel', 60), iron = stuff('iron', 60), gold = stuff('gold', 60), hide = stuff('hide', 60);

  /* ---------- breastplate and collar ---------- */
  const body = loft([[395, 0, 46, 1112, 1198], [430, 0, 68, 1098, 1222], [470, 0, 116, 1072, 1266], [530, 0, 137, 1055, 1292], [600, 0, 137, 1052, 1302], [650, 0, 129, 1058, 1297], [690, 0, 121, 1070, 1288], [720, 0, 123, 1072, 1288], [770, 0, 136, 1068, 1290], [800, 0, 140, 1068, 1288]], { fat: 2.25 }),
    hem = (a) => L([[0, 604], [36, 609], [58, 632], [70, 648], [130, 655]], a);
  add({ name: 'trunk', box: [-150, 150, 390, 805, 1040, 1318], cell: 6.2, tris: 1150, skin: (x, y) => two('hips', T, step(745, 710, y)),
    art: (x, y, z, n, as) => (hypot(x, z - 1165) < (z > 1140 ? 96 : 80) && y < 455 ? mail(x, y, z, n) : { f: [C + clamp(x, -126, 126), max(y, 458)], s: [clamp(z, 1160, 1290), clamp(y, 450, 698)], sv: 'flank', b: [B - clamp(x, -112, 112), y], shine: 0.32 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1175, 1260, z), r = step(1130, 1070, z), up = (e) => step(e + 2, e - 5, y);
      return max(body(a, y, z) + 0.07 * min(a, 60) * f - 5 * f * up(hem(a)) - 4 * r * up(626 + 0.36 * a) - 7 * f * bump(hypot(x, (y - 532) * 0.8), 17) - 4 * f * bump(y - 522 + 0.42 * a, 22) * step(82, 66, a) * step(8, 20, a) - 3 * f * bump(a, 10) * step(560, 575, y) * step(735, 720, y) - 3 * r * bump(a, 14), 398 + 0.0012 * x * x - y, y - 802); })] });
  const collar = loft([[384, 0, 77, 1088, 1246], [430, 0, 84, 1078, 1256], [470, 0, 116, 1063, 1274], [530, 0, 148, 1049, 1296]], { fat: 2.1 }), lip = (a, f) => mix(402, 450 - 0.74 * max(0, a - 12), f);
  add({ name: 'gorget', box: [-135, 135, 380, 520, 1040, 1292], cell: 4.4, tris: 820, skin: T, art: (x, y, z, n, as) => ({ f: [C + clamp(x, -88, 88), clamp(y, 404, 502)], s: [clamp(z, 1244, 1272), clamp(y, 456, 480)], b: [B - clamp(x, -88, 88), clamp(y, 407, 474)], shine: 0.35 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1145, 1228, z), low = mix(477 - 0.42 * a, 508 - 0.6 * a, f); return max(abs(collar(a, y, z) + 0.06 * min(a, 60) * f) - 5 - 2.5 * bump(y - lip(a, f), 7) - 2 * bump(y - low, 8), lip(a, f) - y, y - low); })] });

  /* ---------- helm ---------- */
  const helm = loft([[271, 0, 8, 1184, 1206], [278, 0, 27, 1160, 1228], [292, 0, 41, 1140, 1242], [312, 0, 50, 1127, 1251], [340, 0, 53, 1121, 1258], [365, 0, 53, 1119, 1261], [390, 0, 52, 1117, 1259], [440, 0, 50, 1112, 1256]], { fat: 2, soft: 4 }),
    chin = (a, z) => max(mix(396, 393, step(1120, 1190, z)), min(L([[1196, 390], [1258, 440]], z), 441 - 1.12 * max(0, a - 7)));
  add({ name: 'helm', box: [-66, 66, 264, 446, 1106, 1270], cell: 3.7, tris: 1250, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -47, 47), clamp(y, 280, 438)], s: [clamp(z, 1126, 1255), clamp(y, 282, 436)], sv: 'helm', b: [B - clamp(x, -50, 50), clamp(y, 282, 394)], shine: 0.4 }),
    prims: [form((x, y, z) => {
      const a = abs(x), f = step(1195, 1235, z), slit = f * bump(y - 364 + 0.34 * a, 7) * step(48, 42, a) + f * bump(a, 7) * step(358, 366, y), brow = f * step(300 + 0.95 * min(a, 34) - 0.4 * max(0, a - 34), 306 + 0.95 * min(a, 34) - 0.4 * max(0, a - 34), y) * step(361 - 0.34 * a, 356 - 0.34 * a, y);
      return max(helm(a, y, z) + 0.2 * min(a, 40) * f - 3 * brow + 13 * min(1, slit) - 3 * bump(y - chin(a, z), 7), y - chin(a, z), 272 - y);
    }), ] });
  // its comb, and the point over his brow
  main.push(bar({ name: 'comb', pts: [[0, 312, 1250], [0, 288, 1238], [0, 275, 1212], [0, 271, 1190], [0, 279, 1156], [0, 298, 1132], [0, 326, 1119], [0, 360, 1115], [0, 394, 1111]], r: [6, 6, 5, 5, 5, 5, 5, 5, 4], n: 5, bone: 'head', art: gold }));
  main.push(bar({ name: 'spike', pts: [[0, 300, 1246], [0, 282, 1240], [0, 258, 1233]], r: [8, 6, 0.6], n: 4, bone: 'head', art: gold }));
  add({ name: 'coif', box: [-66, 66, 370, 470, 1100, 1246], cell: 7, tris: 240, skin: (x, y) => two('head', T, step(385, 440, y)), art: (x, y, z, n) => mail(x * 1.2, y, z, n), prims: [form((x, y, z) => max((hypot(x / mix(46, 64, step(390, 450, y)), (z - 1172) / mix(50, 66, step(390, 450, y))) - 1) * 52, 374 - y, y - 466))] });
  // wings of gold at his temples
  for (const s of SIDES) {
    const Q = (u, v) => [mix(mix(1206, 1186, v), mix(1131, 1108, v), u), mix(mix(292, 376, v), mix(186, 286, v), u)], out = (u, v) => 55 + 30 * u ** 1.2 + 7 * sin(PI * v) * u;
    for (const d of SIDES) main.push(cloth({ name: 'plume', nu: 5, nv: 5, out: d, P: (u, v) => { const [z, y] = Q(u, v); return [s * (out(u, v) + d * 3.5 * (1 - u) + 1.5 * sin(v * 22) * u), y, z]; }, bone: () => ({ head: 1 }), art: (x, y, z) => same('plume', [z, y]) }));
    main.push(bar({ name: 'quill', pts: [[53, 366, 1194], [55, 332, 1203], [56, 296, 1200], [64, 256, 1182], [76, 220, 1158], [86, 193, 1137]].map(([q, y, z]) => [s * q, y, z]), r: [4, 7, 7, 6, 4, 0.6], n: 5, bone: 'head', art: (x, y, z) => same('plume', [clamp(z, 1140, 1196), clamp(y, 200, 360)]) }));
  }

  /* ---------- rings within rings ---------- */
  const [HY, HZ] = [246, 1080], halo = (x, y) => ({ ...same('halo', [C + x, y]), shine: 0.35 }), pol = (r, t, z = HZ) => [r * sin(t), HY - r * cos(t), z];
  // the great one is only ever painted from where nothing crosses it
  const clear = (x, y) => { const r = clamp(hypot(x, y - HY), 118, 133), t = fold(atan2(x, HY - y), 0.16, 0.5); return halo(r * sin(t), HY - r * cos(t)); };
  for (const d of SIDES) {
    strip({ name: 'ring', close: true, w: 20, h: 6, out: () => [0, 0, d], bone: 'head', pts: Array.from({ length: 36 }, (_, i) => pol(125.5, (i / 36) * 2 * PI)), art: clear });
    strip({ name: 'inner', close: true, w: 9, h: 4, out: () => [0, 0, d], bone: 'head', pts: Array.from({ length: 22 }, (_, i) => pol(73, (i / 22) * 2 * PI)), art: (x, y) => { const k = 1.72; return clear(x * k, HY + (y - HY) * k); } });
    // two that lean against one another, and go right round
    const P = Array.from({ length: 30 }, (_, i) => { const t = (i / 30) * 2 * PI, c = cos(t) * 164, q = sin(t) * 112; return [d * c * 0.89, HY - c * 0.44 - q * 0.33, HZ + 6 + q * 0.95]; });
    for (const e of SIDES) strip({ name: 'orbit', close: true, w: 15, h: 3, out: (p) => [e * p[0], e * (p[1] - HY), e * (p[2] - HZ - 6)], bone: 'head', pts: P, art: (x, y, z, n, as, i) => { const t = fold((x * 0.9 + z) / 125, 0.16, 0.5), r = i % 2 ? 119 : 132; return halo(r * sin(t), HY - r * cos(t)); } });
  }
  for (const [t, a, b, w] of [[0, 78, 184, 9.5], [PI / 2, 92, 186, 8], [-PI / 2, 92, 186, 8], [0.78, 130, 167, 8], [-0.78, 130, 167, 8], [2.36, 130, 167, 8], [-2.36, 130, 167, 8]]) main.push(bar({ name: 'ray', pts: [pol(a, t), pol(126, t), pol(b, t)], r: [t && abs(t) !== PI / 2 ? w : 0.8, w, 0.5], n: 4, bone: 'head', art: halo }));

  /* ---------- wings ---------- */
  const lie = (q, y) => 1050 - 0.36 * (q - 60) + 0.07 * max(0, y - 700) - 14 * sin(clamp((q - 60) / 360) * PI);
  for (const s of SIDES) {
    const n = LR(s), bone = (q) => two('wi' + n, 'wj' + n, step(130, 240, q)), wing = (view) => (x, y) => same(view, [B - abs(x), y], { shine: 0.3 });
    main.push(cloth({ name: 'feathers', nu: 13, nv: 11, out: s, P: (u, v) => { const q = mix(46, 408, v), y = mix(296, 1194, u); return [s * q, y, lie(q, y) + 5 * sin(q * 0.17 + y * 0.012) * step(620, 760, y)]; }, bone: (u, v) => bone(mix(46, 408, v)), art: wing('wing') }));
    // the shorter ones over them, behind and before
    for (const d of SIDES) main.push(cloth({ name: 'coverts', nu: 6, nv: 9, out: s * d, P: (u, v) => { const q = mix(46, 408, v), y = mix(296, 676, u); return [s * q, y, lie(q, y) + d * (9 + 13 * sin(PI * (0.25 + 0.75 * u)))]; }, bone: (u, v) => bone(mix(46, 408, v)), art: wing('coverts') }));
    // the arm in it, under the down
    main.push(bar({ name: 'arm', pts: [[40, 512], [78, 496], [112, 480], [146, 455], [168, 420], [180, 378], [194, 344], [216, 336], [246, 366], [280, 430]].map(([q, y]) => [s * q, y, lie(q, y) + 2]), r: [18, 22, 24, 24, 24, 23, 20, 17, 12, 1], n: 8, bone: (t) => bone(L([[0, 40], [0.45, 168], [1, 280]], t)), art: (x, y) => { const q = clamp(abs(x), 62, 300); return wing('wing')(q, clamp(y, L([[62, 492], [112, 468], [150, 440], [166, 380], [176, 336], [205, 318], [300, 330]], q), 700)); } }));
    // where it is bolted to his back
    const ox = [[62, 482], [45, 468], [24, 484], [31, 572], [49, 586], [69, 572], [63, 544], [51, 540], [49, 502]], bk = (x, y) => [x, y, 1042 + 0.12 * (abs(x) - 24)];
    plate({ name: 'hinge', outline: ox.map(([q, y]) => [s * q, y]), mid: [s * 40, 520], rings: 1, thick: -16, at: bk, bone: { [T]: 0.9, ['wi' + n]: 0.1 }, art: (x, y) => same('hinge', [B - abs(x), y]), rear: (x, y) => same('hinge', [B - abs(x), y], { shine: 0.3 }) });
    for (const [q, y] of [[44, 486], [51, 566]]) main.push(lathe({ name: 'bolt', o: [s * q, y, 1046], dir: [0, 0, -1], n: 7, bone: T, art: (x, Y) => same('hinge', [B - abs(x), Y], { shine: 0.4 }), profile: [[0, 9], [9, 8], [13, 0]] }));
  }

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), [EX, EY, EZ] = rig.arm[1], own = (x, y, z, nn, as) => ({ f: [C + x, y], s: as.s, b: [C + x, y], bv: 'front', shine: 0.33 }),
      // a face with wings over a pair of scrolls, as far as it stands out
      seal = (y, z) => 8 * max(0, 1 - hypot((z - 1140) / 21, (y - 450) / 27) ** 2) + 3 * bump(abs(z - 1140) - 40, 24) * bump(y - 462, 18) + 3 * bump(hypot(abs(z - 1140) - 22, y - 497) - 9, 8);
    add({ name: 'pauldron', side: s, box: [88, 274, 372, 572, 1026, 1262], cell: 5, tris: 860, skin: () => two(T, 'sh' + n, 0.72),
      art: (x, y, z, nn, as) => { const f = [C + s * (y > 478 ? clamp(abs(x), 174, 250) : max(abs(x), 122)), clamp(y, 408, L([[172, 551], [215, 538], [252, 527]], abs(x)))]; return { ...own(x, y, z, nn, as), f, b: f, s: [clamp(z, 1056, 1240), clamp(y, 392, 552)] }; }, prims: [form((q, y, z) => {
      const d = (hypot((q - 156) / 92, min(0, y - 492) / 102, (z - 1146) / 100) - 1) * 96, e = abs(z - 1146), low = 534 + 24 * step(36, 96, e) + 12 * step(236, 180, q);
      return max(abs(d + 4) - 5 - 8 * step(low - 26, low - 2, y) - seal(y, z) * step(165, 220, q), y - low, 104 + 0.75 * max(0, y - 484) - q);
    }, { side: s })] });
    add({ name: 'guard', side: s, box: [66, 140, 362, 492, 1026, 1268], cell: 4.6, tris: 380, skin: () => two(T, 'sh' + n, 0.5), art: (x, y, z) => ({ f: [C + s * clamp(abs(x), 82, 122), clamp(y, 384, 470)], s: [clamp(z, 1056, 1240), clamp(y, 380, 470)], b: [C + s * clamp(abs(x), 82, 122), clamp(y, 384, 470)], bv: 'front', shine: 0.35 }), prims: [form((q, y, z) => {
      const r = hypot((z - 1146) / 106, (y - 480) / 107), u = (480 - y) / 107; return max((r - 1) * 106, (0.68 - r) * 106, abs(q - mix(90, 121, u)) - 5 - 3.5 * step(0.92, 0.96, r), y - 482);
    }, { side: s })] });
    // a wheel of gold before the joint
    main.push(lathe({ name: 'wheel', o: [s * 119, 521, 1258], dir: [s * 0.35, 0, 1], n: 20, bone: T, art: (x, y) => ({ ...same('front', [C + s * clamp(abs(x), 86, 153), y]), shine: 0.4 }), profile: [[-22, 28], [4, 36], [12, 37], [15, 33], [9, 28], [10, 11], [19, 9], [26, 0]] }));
    const [A0, A1, A2] = rig.arm[0];
    main.push(lathe({ name: 'sleeve', o: [s * A0, A1 + 14, A2], dir: [s * (EX - A0), EY - A1, EZ - A2], n: 10, bone: 'ua' + n, profile: [[0, 38], [40, 50], [90, 48], [130, 46], [178, 45], [196, 40]], art: mail }));
    add({ name: 'lames', side: s, box: [140, 290, 505, 640, 1040, 1216], cell: 4.5, tris: 560, skin: 'ua' + n, art: (x, y, z, nn, as) => ({ ...own(x, y, z, nn, as), s: [clamp(z, 1078, 1192), clamp(y, 545, 612)] }), prims: [along('ua' + n, (x, y, z) => { const t = clamp((y - 56) / 95), j = (((y - 66) / 25) % 1 + 1) % 1; return max(abs((hypot(x / 54, z / 61) - 1) * 57 - 6 * j * step(142, 138, y) + 5 * t) - 4.5, 48 - y, y - 152 - 8 * step(-10, 40, x), -x - 26); })] });
    add({ name: 'couter', side: s, box: [150, 310, 588, 724, 1034, 1214], cell: 4.6, tris: 640, skin: () => two('ua' + n, 'la' + n, 0.5), art: (x, y, z, nn, as) => ({ ...own(x, y, z, nn, as), s: [clamp(z, 1064, 1188), y] }), prims: [
      form((q, y, z) => { const a = q - EX, b = y - EY - 4, c = z - EZ; return max(abs((hypot(a / 57, b / 60, c / 65) - 1) * 60) - 5, -(a * 0.45 + 34), abs(0.4 * a + 0.92 * b) - 38 + 0.0042 * c * c * (c > 0 ? 1 : 0) - 3 * step(20, 50, abs(c))); }, { side: s }),
      form((q, y, z) => { const a = q - 272, b = y - 646, c = z - 1148; return max(abs(a - 0.34 * b - 0.0024 * c * c) - 5, hypot(b * 1.05, c) - 34 - 8 * cos(4 * atan2(c, b))); }, { side: s, k: 0.005 }),
      // it runs up to a point on the outside
      form((q, y, z) => { const t = clamp((652 - y) / 46); return max(hypot((q - mix(262, 256, t)) * 1.6, z - mix(1118, 1112, t)) - mix(28, 1, t), 606 - y, y - 652); }, { side: s, k: 0.005 }),
    ] });
    add({ name: 'vambrace', side: s, box: [205, 370, 650, 830, 1062, 1240], cell: 4.6, tris: 620, skin: 'la' + n, art: (x, y, z, nn, as) => ({ ...own(x, y, z, nn, as), s: [clamp(z, 1106, 1210), y] }), prims: [
      along('la' + n, (x, y, z) => { const r = L([[-10, 40], [40, 43], [110, 37], [165, 34]], y); return max((hypot(x / r, z / (r * 1.08)) - 1) * r, -8 - y, y - 165); }),
      along('la' + n, (x, y, z) => { const r = L([[-6, 53], [40, 49], [110, 43], [146, 45], [170, 57]], y), top = 34 - 48 * max(0, 1 - abs(z) / 52); return max(abs((hypot(x / r, z / (r * 1.1)) - 1) * r) - 4.5 - 2.5 * step(160, 165, y) - 2.5 * bump(y - top, 8), top - y, y - 171, -x - 4); }, { k: 0.003 }),
    ] });
    // the two straps that close it
    for (const y of [62, 108]) { const F = rig.FRAMES[rig.BONES['la' + n]], k = rig.K, w = (t) => { const r = L([[62, 47], [108, 41]], y), v = [0, 1, 2].map((i) => F.o[i] + (F.x[i] * s * r * cos(t) - F.y[i] * y + F.z[i] * r * 1.08 * sin(t)) * k); return [v[0] / k, S.toY(v[1]), S.toZ(v[2])]; }, mid = w(0).map((e, i) => (e + w(PI)[i]) / 2);
      strip({ name: 'strap', pts: Array.from({ length: 7 }, (_, i) => w(1.75 + (i / 6) * 2.8)), w: 14, h: 4, out: (p) => p.map((e, i) => e - mid[i]), bone: 'la' + n, art: 'hide' }); }
    main.push(hand({ s, back: [[806, 1156, 1205], [835, 1160, 1226], [868, 1163, 1234], [928, 1168, 1238]], mid: [1197, 862], palm: ['steel', 0, 0], k: 1.32, cell: 4.2, tris: 660, flat: 0.2, deep: 10, within: 86 }));
  }

  /* ---------- waist ---------- */
  const fauld = loft([[690, 0, 124, 1068, 1290], [735, 0, 134, 1064, 1293], [780, 0, 148, 1060, 1292], [840, 0, 162, 1056, 1288]], { fat: 2.2 });
  add({ name: 'belt', box: [-142, 142, 680, 760, 1050, 1306], cell: 4.6, tris: 420, skin: (x, y) => two('hips', T, 0.4), art: (x, y, z, n, as) => ({ f: [C + clamp(x, -118, 118), y], s: [clamp(z, 1206, 1284), y], b: [B - clamp(x, -106, 106), y], shine: 0.3 }), prims: [form((x, y, z) => { const a = abs(x), f = step(1165, 1262, z), d = fauld(a, 705, z) + 0.05 * min(a, 60) * f; return max(abs(d - 2) - 6, abs(y - mix(707, 738 - 0.32 * a, f)) - 12); })] });
  add({ name: 'fauld', box: [-176, 176, 700, 846, 1036, 1310], cell: 5.2, tris: 560, skin: 'hips', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -118, 118), y], s: [clamp(z, 1215, 1278), clamp(y, 725, 765)], b: [B - clamp(x, -128, 128), clamp(y, 716, 834)], shine: 0.33 }), prims: [form((x, y, z) => {
    const a = abs(x), f = step(1140, 1245, z), e = y + 0.4 * a, r = [762, 799, 836].findIndex((v) => e < v), k = [724, 760, 797][r] ?? 797; return max(abs(fauld(a, y, z) + 0.05 * min(a, 70) - (1 - f) * (3 + 6 * clamp((e - k) / 38))) - 5, mix(e - 836, y - 789 + 0.42 * a, f), 712 - y);
  })] });
  // the dark clasp under the point of it
  plate({ name: 'clasp', outline: [[-67, 812], [0, 862], [67, 812], [44, 770], [0, 772], [-44, 770]], mid: [0, 812], rings: 2, fine: 2, thick: 8, bone: { hips: 0.8, front: 0.2 }, at: (x, y) => [x, y, 1292 - 0.26 * abs(x) - 0.0012 * x * x], art: (x, y) => ({ ...same('front', [C + x, max(y, 790 - 0.2 * abs(x))]), shine: 0.25 }), rear: 'iron' });
  // leather, studded, before and behind
  const rowF = [[-50, 963], [-26, 986], [0, 1004], [26, 986], [51, 966]], rowB = [[59, 950], [30, 970], [0, 985], [-30, 970], [-59, 950]];
  for (const [x, low] of rowF) { const zf = (px, y) => [px, y, 1284 - 0.0032 * px * px + 0.03 * (y - 850)];
    plate({ name: 'thong', outline: [[x - 10, 822], [x + 10, 822], [x + 10, low - 18], [x, low], [x - 10, low - 18]], mid: [x, 900], rings: 1, thick: 5, bone: { hips: 0.35, front: 0.65 }, at: zf, art: (px, y) => same('front', [C + px, max(y, 830 + 14 * step(40, 20, abs(x)) + 18 * step(20, 5, abs(x)))], { shine: 0.2 }), rear: 'hide' });
    main.push(lathe({ name: 'stud', o: zf(x, low - 20), dir: [0, 0, 1], n: 6, bone: 'front', art: gold, profile: [[0, 5], [5, 0]] })); }
  for (const [x, low] of rowB) { const zb = (px, y) => [px, y, 1058 + 0.003 * px * px - 0.12 * (y - 815)];
    plate({ name: 'thong', outline: [[x - 10, 812], [x + 10, 812], [x + 10, low - 18], [x, low], [x - 10, low - 18]], mid: [x, 900], rings: 1, thick: 5, bone: { hips: 0.35, back: 0.65 }, at: (px, y) => { const p = zb(px, y); return [p[0], p[1], p[2] + 5]; }, rear: (px, y) => ({ ...same('back', [B - px, max(y, 834)]), shine: 0.2 }), art: (px, y) => hide(px, y, 0, [0, 0, 1]) });
    main.push(lathe({ name: 'stud', o: zb(x, low - 20), dir: [0, 0, -1], n: 6, bone: 'back', art: gold, profile: [[0, 5], [5, 0]] })); }
  // the plates on his thighs, three to each, and the straps they hang by
  const tas = loft([[720, 0, 130, 1062, 1288], [762, 0, 142, 1058, 1290], [800, 0, 156, 1056, 1290], [838, 0, 168, 1056, 1288], [960, 0, 196, 1060, 1282]], { fat: 2.5 });
  for (const s of SIDES) {
    add({ name: 'tasset', side: s, box: [50, 214, 722, 976, 1040, 1306], cell: 5, tris: 820, skin: () => two('hips', 'sk' + LR(s), 0.7), art: (x, y, z, n, as) => ({ f: [C + s * clamp(abs(x), 64, 190), clamp(y, 745, 952)], sv: 'hip', s: [clamp(z, 1104, 1256), clamp(y, 720, 958)], b: [B - s * clamp(abs(x), 70, 190), clamp(y, 760, 950)], shine: 0.33 }), prims: [form((q, y, z) => {
      const e = abs(z - 1177), tip = 967 - 0.72 * e + 0.3 * max(0, 1140 - z), j = [738, 798, 840].reduce((m, a0, i) => { const a = a0 + 0.16 * e, b = i === 2 ? tip : [806, 850][i] + 0.16 * e; return min(m, max(abs(tas(q, y, z) + (2 - i) * -4 - 0.05 * (y - a)) - 4 - 2.5 * step(b - 8, b - 4, y) - 1.5 * bump(y - a, 6), a - y, y - b)); }, 1e4);
      return max(j, 62 + 0.4 * (y - 798) - q);
    }, { side: s })] });
    main.push(bar({ name: 'edge', pts: Array.from({ length: 11 }, (_, i) => { const a = mix(0.8, 2.36, i / 10); let y = 930, r = 0; for (let k = 0; k < 4; k++) { r = reach(tas, a, y, 1177) + 2; const z = 1177 + r * cos(a); y = 964 - 0.72 * abs(z - 1177) + 0.3 * max(0, 1140 - z); } return [r * sin(a), y, 1177 + r * cos(a)]; }).filter(([q, y]) => q > 66 + 0.4 * (y - 798)).map(([q, y, z]) => [s * q, y, z]), r: 5, n: 5, bone: two('hips', 'sk' + LR(s), 0.7), art: gold }));
    for (const [a0, a1, y0, y1] of [[0.56, 0.66, 742, 812], [0.9, 0.96, 726, 792], [2.42, 2.36, 730, 805], [2.06, 2.0, 734, 792]]) strip({ name: 'strap', pts: [0, 0.35, 0.7, 1].map((u) => { const a = mix(a0, a1, u), y = mix(y0, y1, u), r = reach(tas, a, y, 1177) + mix(6, 11, u); return [s * r * sin(a), y, 1177 + r * cos(a)]; }), w: 17, h: 5, out: (p) => [p[0], 0, p[2] - 1177], bone: two('hips', 'sk' + LR(s), 0.7), art: 'hide' });
  }
  const under = loft([[780, 0, 136, 1078, 1272], [980, 0, 152, 1084, 1256]], { fat: 2.2 });
  skirt({ y0: 782, y1: (a) => 950 + 22 * abs((((a / (2 * PI)) * 14) % 1) * 2 - 1), R: (a, y) => reach(under, a, y, 1175), zc: 1175, nu: 4, nv: 28, from: -1.9, to: 1.9, bone: sway(0.25), views: [], art: (x, y, z) => same('mail', [fold(atan2(x, z - 1175) * 78, -72, 72), (y - 877) * 0.75]), fold: 2, name: 'mail' });

  /* ---------- cloth: dark, and torn, and split behind ---------- */
  main.push(cloth({ name: 'tabard', nu: 8, nv: 8, out: 1, P: (u, v) => { const x = mix(-65, 65, v); return [x * (1 + 0.04 * u), mix(806, 1250, u), 1268 - 0.0022 * x * x + 8 * u + 7 * sin(v * 12) * u]; }, bone: (u) => two('hips', 'front', step(0, 0.3, u)), art: (x, y, z, n, as, i) => same('tabard', [C + mix(-65, 65, (i % 9) / 8), max(y, 848)]) }));
  for (const s of SIDES) {
    const edge = (y, v) => { const back = [L([[800, 0], [1020, 0], [1070, 10], [1150, 21], [1330, 27]], y), L([[800, 1080], [900, 1074], [1000, 1054], [1100, 1036], [1200, 1017], [1330, 1006]], y)], out = [L([[800, 148], [900, 166], [1000, 184], [1100, 202], [1200, 222], [1300, 248], [1360, 256]], y), L([[800, 1168], [1000, 1130], [1200, 1092], [1360, 1080]], y)], front = [L([[800, 104], [950, 106], [1060, 150], [1100, 166], [1180, 184], [1250, 200], [1360, 212]], y), L([[800, 1244], [960, 1198], [1050, 1176], [1160, 1156], [1360, 1148]], y)];
        return [0, 1].map((k) => (1 - v) ** 2 * back[k] + 2 * v * (1 - v) * (2 * out[k] - (back[k] + front[k]) / 2) + v * v * front[k]); },
      sheet = (a, b, nv, y1, art) => main.push(cloth({ name: 'skirt', nu: 9, nv, out: s, P: (u, w) => { const v = mix(a, b, w), y = mix(796, y1, u), [q, z] = edge(y, v), f = 6 * sin(v * 26) * step(0.1, 0.6, u) * step(0, 0.08, v); return [s * (q + f * v), y, z - f * (1 - v)]; }, bone: (u, w) => { const h = step(0, 0.25, u), k = 0.6 * step(0.3, 0, mix(a, b, w)); return { hips: 1 - h, ['sk' + LR(s)]: h * (1 - k), back: h * k }; }, art }));
    sheet(0, 0.5, 7, 1340, (x, y) => same('clothB', [B - abs(x), y]));
    // what the side of it shows runs on round the back: only the near half of that is asked for here
    sheet(0.5, 1, 5, 1364, (x, y, z, n, as, i) => { const [, z0] = edge(y, 0.5), t = (i % 6) / 5; return same('clothS', [mix(mix(z0, L([[800, 1080], [1000, 1062], [1200, 1026], [1300, 1010]], y), 0.4), edge(y, 1)[1] - 1, t), y]); });
  }

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), near = [[950, 1190], [1038, 1180], [1050, 1126], [1150, 1126], [1160, 1158], [1335, 1156], [1346, 1096]], own = (x, y, z, nn, as) => ({ f: [C + s * clamp(abs(x), 64, 200), max(y, 960)], s: [max(z, L(near, y)), max(y, 962)], b: [B - s * clamp(abs(x), 94, 152), y < 1262 ? fold(y, 1262, 1330) : y], bv: 'heel', shine: 0.33 });
    const th = loft([[870, 98, 62, 1124, 1254], [960, 104, 60, 1120, 1254], [1000, 108, 59, 1112, 1254], [1080, 116, 54, 1122, 1244]]);
    add({ name: 'cuisse', side: s, box: [14, 186, 870, 1100, 1070, 1270], cell: 6, tris: 320, skin: 'th' + n, art: own, prims: [form((q, y, z) => { const e = y + 0.62 * abs(q - 112) * (z > 1165 ? 1 : 0), f = step(1160, 1200, z); return max(th(q, y, z) + 5 * step(950, 955, e) * f - 4 * step(990, 995, e) * f, y - 1098, 874 - y); }, { side: s })] });
    add({ name: 'poleyn', side: s, box: [48, 200, 1014, 1250, 1096, 1280], cell: 4.6, tris: 720, skin: () => two('th' + n, 'sn' + n, 0.5), art: own, prims: [
      // the knee, with an edge down it and one across
      form((q, y, z) => { const a = q - 118, b = y - 1108; return max((hypot(a / 54, b / 72, (z - 1184) / 73) - 1) * 60 + 0.16 * abs(a) + 0.05 * abs(b) - 4, 1130 - z, y - 1168, 1044 + 0.3 * abs(a) - y); }, { side: s }),
      form((q, y, z) => { const a = q - 118, e = 1026 + 0.6 * abs(a) + 0.2 * max(0, 1230 - z); return max(abs((hypot(a / 58, (z - 1184) / 62) - 1) * 60 - 3) - 5, e - y, y - e - 34, 1166 - z); }, { side: s, k: 0.003 }),
      ...[[1196, 3, 62], [1236, -2, 58]].map(([y1, o, r]) => form((q, y, z) => { const a = q - 118, e = y1 - 0.7 * abs(a) - 0.12 * max(0, 1220 - z); return max(abs((hypot(a / 55, (z - 1172) / r) - 1) * 58 - o - 0.1 * (e - y)) - 4.5 - 1.5 * bump(y - e, 6), e - 46 - y, y - e, 1156 - z); }, { side: s, k: 0.003 })),
      // a butterfly of steel at the side of it
      form((q, y, z) => { const b = y - 1098, c = z - 1162, k = 13 + 0.72 * abs(b); return max(abs(q - 176 - 0.0014 * c * c + 0.0024 * b * b) - 4 - 2 * bump(b, 7), abs(c + 6) - min(k + 4, 40), abs(b) - 51 + 0.1 * abs(c + 24)); }, { side: s, k: 0.004 }),
    ] });
    const sh = loft([[1150, 118, 49, 1122, 1232], [1200, 118, 48, 1108, 1216], [1250, 118, 42, 1104, 1202], [1310, 118, 36, 1102, 1195], [1345, 120, 38, 1096, 1200], [1398, 126, 49, 1086, 1214]]);
    add({ name: 'greave', side: s, box: [62, 190, 1160, 1408, 1070, 1236], cell: 4.8, tris: 500, skin: 'sn' + n, art: own, prims: [form((q, y, z) => { const e = 1399 - 0.72 * abs(z - 1138); return max(sh(q, y, z) + 0.1 * min(46, abs(q - 118)) * step(1140, 1190, z) - 5 * step(e - 13, e - 7, y), 1162 - y, y - e); }, { side: s })] });
    main.push(bar({ name: 'buckle', pts: [[84, 1330, 1170], [80, 1333, 1150], [82, 1334, 1128]].map(([q, a, z]) => [s * q, a, z]), r: 6, n: 4, bone: 'sn' + n, art: hide }));
    const [AX, , AZ] = rig.leg[2], G = 1455, U = 0.33, boot = foot({ s, e: 1.02, turn: U, tris: 520, heel: 43, ball: 6, high: [[-60, 74], [-20, 88], [30, 78], [80, 54], [130, 32]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? iron(x, y, z, nn) : { f: [C + s * clamp(abs(x), 84, 202), clamp(y, 1384, 1448)], s: [clamp(z, 1098, 1288), clamp(y, 1384, 1446)], b: [B - s * clamp(abs(x), 98, 194), clamp(y, 1385, 1440)], bv: 'heel', shine: 0.33 }), extra: [
      form((q, y, z) => { const c = cos(U), i = sin(U), u = (q - AX) * c - (z - AZ) * i, w = (q - AX) * i + (z - AZ) * c, t = clamp((w - 56) / 118), r = mix(50, 4, t ** 1.35), j = (((w - 10) / 24) % 1 + 1) % 1; return max(hypot(u, max(0, G - y) * mix(0.72, 1.3, t)) - r - 2 - 2.5 * j * step(118, 96, w), w - 176, 14 - w, y - G); }, { side: s, k: 0.006 }),
    ] });
    boot.prims.splice(1, 5); // no toes: it is a shoe
    main.push(boot);
  }

  /* ---------- his halberd: at the height it is painted, turned about so that the axe is on the outside, and a tenth larger than that ---------- */
  const [GX, GY, GZ] = rig.gear, M = 2157, H = 1.1, pole = (x, y) => same('halberd', [x, y], { shine: 0.4 }), G = (x, y, z = 0) => [GX - (x - M) * H, GY + (y - GY) * H, GZ + z * H], back = (x, y) => [M - (x - GX) / H, GY + (y - GY) / H], there = (x, y) => pole(...back(x, y));
  const turned = (P, n = 10) => main.push(lathe({ name: 'pole', o: G(M, 0), dir: [0, 1, 0], n, bone: 'gear', profile: P.map(([y, r]) => [y * H, r * H]), art: (x, y, z) => { const [, v] = back(x, y), e = abs(x - GX) > abs(z - GZ) ? x - GX : z - GZ; return pole(M - (e * 0.86) / H, v); } }));
  turned([[336, 14], [350, 21], [356, 25], [366, 25], [369, 19], [440, 22], [464, 19], [468, 25], [478, 25], [482, 19], [488, 25], [498, 25], [502, 17], [622, 17], [625, 22], [642, 22], [645, 13], [1008, 13], [1010, 17], [1022, 17], [1024, 13], [1296, 13], [1300, 21], [1314, 21], [1317, 13], [1340, 13], [1346, 18], [1352, 14], [1364, 22], [1372, 22], [1446, 0]]);
  for (const y of [528, 567, 607]) for (const a of [0, 1, 2, 3]) main.push(bar({ name: 'thorn', pts: [15, 29].map((r) => G(M + r * cos((a * PI) / 2), y - (r - 15) * 0.3, r * sin((a * PI) / 2))), r: [5.5, 0.4], n: 3, bone: 'gear', art: gold }));
  // blades: thin at the edge, thickest along a line down the middle of each, and coming to a point
  const blade = (O, spine, thick, name) => { for (const d of SIDES) main.push(cloth({ name, nu: 1, nv: O.length - 1, out: d, cut: false, P: (u, v) => { const t = v * (O.length - 1), i = clamp(Math.floor(t), 0, O.length - 2), on = (k) => mix(mix(spine[i][k], spine[i + 1][k], t - i), mix(O[i][k], O[i + 1][k], t - i), u); return G(on(0), on(1), d * thick * (1 - u) * min(1, 7 * v, 7 * (1 - v))); }, bone: () => ({ gear: 1 }), art: there })); };
  for (const e of SIDES) blade([[M, 94], [M + e * 12, 160], [M + e * 23, 226], [M + e * 21, 236], [M + e * 27, 296], [M + e * 39, 332], [M + e * 22, 340], [M + e * 16, 352]], [94, 160, 226, 236, 296, 326, 338, 352].map((y) => [M, y]), 15, 'spear');
  const crest = [[2262, 286], [2275, 312], [2288, 345], [2296, 400], [2292, 445], [2272, 492], [2247, 535], [2243, 606]], web = [[2262, 286], [2275, 312], [2288, 345], [2296, 400], [2292, 445], [2272, 492], [2247, 535], [2243, 606], [2228, 560], [2217, 518], [2230, 497], [2225, 474], [2206, 455], [2176, 452], [2176, 392], [2202, 391], [2228, 383], [2238, 357], [2234, 334], [2223, 318]];
  blade([[2298, 255], [2290, 300], [2303, 345], [2315, 400], [2311, 440], [2296, 496], [2262, 560], [2243, 606]], crest, 9, 'edge');
  blade([[2223, 318], [2262, 286], [2298, 255]], [[2234, 326], [2264, 296], [2298, 255]], 8, 'edge');
  const flat = (name, outline, mid, h) => plate({ name, outline, mid, rings: 2, fine: 1, thick: 2 * h, bone: 'gear', at: (x, y) => G(x, y, h), back: (x, y) => G(x, y, -h), art: pole, rear: pole });
  flat('web', web, [2260, 420], 8);
  flat('hook', [[2142, 392], [2112, 393], [2101, 378], [2062, 394], [2030, 412], [2062, 436], [2101, 461], [2112, 449], [2142, 446]], [2096, 418], 7);
  // the vine that runs through the axe
  for (const P of [[[2184, 418], [2220, 412], [2256, 384], [2264, 330]], [[2184, 424], [2220, 432], [2254, 460], [2244, 520]], [[2180, 421], [2240, 420], [2294, 418]]]) for (const d of SIDES) main.push(bar({ name: 'vine', pts: curve(P, 3).map(([x, y]) => G(x, y, d * 8)), r: 6, n: 4, bone: 'gear', art: there }));
  add({ name: 'socket', box: [GX - 48, GX + 48, GY + (356 - GY) * H, GY + (482 - GY) * H, GZ - 36, GZ + 36], cell: 4.6, tris: 260, skin: 'gear', art: there, prims: [form((x, y, z) => { const [u, v] = back(x, y), a = abs(u - M), r = 17 + 24 * (1 - clamp(abs(v - 418) / 52)) ** 1.5; return max((a + 0.75 * abs(z - GZ) - r) * 0.8, abs(v - 418) - 52); })] });

  /* ---------- his shield: a door from some cathedral. Dark glass, the tracery before it, and before that what stands out furthest ---------- */
  const [SX, SY, SZ] = rig.more.shield, E = 0.9, bow = (x) => -0.0008 * x * x, at = (x, y, z = 0) => [SX + x * E, SY + (y - 1000) * E, SZ + bow(x) + z], gilt = (view) => (x, y) => same(view, [2432 + (x - SX) / E, 1000 + (y - SY) / E], { shine: 0.4 }), door = gilt('shield'),
    round = (P) => [...P, ...P.slice(1, -1).reverse().map(([x, y]) => [-x, y])], rim = round([[0, 554], [170, 698], [148, 722], [150, 752], [164, 784], [216, 813], [186, 884], [176, 960], [176, 1190], [184, 1242], [132, 1330], [0, 1448]]), inn = round([[0, 622], [128, 716], [112, 735], [114, 760], [128, 795], [174, 826], [152, 888], [144, 962], [144, 1188], [150, 1228], [108, 1308], [0, 1396]]);
  plate({ name: 'board', outline: rim.map(([x, y]) => [x * 0.985, 1000 + (y - 1000) * 0.99]), mid: [0, 1000], rings: 3, thick: 12, bone: 'shield', at: (x, y) => at(x, y, 0), back: (x, y) => at(x, y, -12), art: (x, y) => same('pane', [2432 + x, y], { shine: 0.12 }), rear: (x, y) => iron(x, y, 0, [0, 0, 1]) });
  const N = rim.length, go = (P, t) => { const i = Math.floor(t * N) % N, k = t * N - Math.floor(t * N), a = P[(i + N) % N], b = P[(i + 1 + N) % N]; return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; };
  for (const [w0, z0, w1, z1] of [[0, -14, 0, 9], [0, 9, 0.16, 16], [0.16, 16, 0.84, 13], [0.84, 13, 1, 0]]) main.push(cloth({ name: 'rim', nu: 1, nv: N * 2, out: -1, cut: false, P: (u, v) => { const a = go(rim, v), b = go(inn, v), w = mix(w0, w1, u); return at(mix(a[0], b[0], w), mix(a[1], b[1], w), mix(z0, z1, u)); }, bone: () => ({ shield: 1 }), art: door }));
  main.push(cloth({ name: 'lace', nu: 2, nv: 10, out: 1, P: (u, v) => at(mix(-178, 178, v), mix(610, 1410, u), 7), bone: () => ({ shield: 1 }), art: gilt('lace') }));
  const rod = (P, r, n = 4, z = 9) => main.push(bar({ name: 'rod', pts: P.map(([x, y, h = 0]) => at(x, y, z + h)), r, n, bone: 'shield', art: door }));
  rod([[0, 896], [0, 936], [0, 988], [0, 1050], [0, 1290], [0, 1322], [0, 1400]], [1, 17, 24, 16, 17, 26, 20], 4, 12);
  rod([[-164, 990], [-138, 990], [-124, 990], [-60, 990], [0, 990], [60, 990], [124, 990], [138, 990], [164, 990]], [1, 19, 12, 14, 19, 14, 12, 19, 1], 4, 14);
  for (const a of SIDES) for (const b of SIDES) rod([[0, 990], [a * 54, 990 + b * 52]], [15, 0.8], 4, 14);
  for (const s of SIDES) {
    rod([[s * 75, 1318], [s * 75, 1010]], 6.5); rod([[s * 73, 940], [s * 73, 800], [s * 73, 790]], [6, 6, 10]);
    rod(curve([[s * 73, 790], [s * 62, 748], [s * 38, 716], [0, 690]], 2), 6); rod(curve([[s * 75, 786], [s * 92, 740], [s * 128, 712]], 2), 5); rod([[s * 73, 780], [s * 73, 700]], 4.5);
    main.push(bar({ name: 'rod', close: true, pts: hoop(at(s * 45, 668, 8), [0, 0, 1], 28 * E, 12), r: 4.5, n: 4, bone: 'shield', art: door }));
    rod([[s * 33, 932], [s * 33, 812], [s * 33, 756]], [6, 6, 0.6]); rod([[s * 54, 932], [s * 54, 850], [s * 54, 806]], [5, 5, 0.6]);
    rod([[s * 26, 838], [0, 752]], 4.5); rod(curve([[0, 1336], [s * 30, 1346], [s * 46, 1326], [s * 34, 1310]], 2), [7, 6, 5, 4, 4, 3, 2]);
    // four who watch from it
    for (const [x, y0, h] of [[108, 816, 130], [97, 1054, 140]]) {
      const lean = s * (y0 < 1000 ? 14 : 10), P = (t) => at(s * x + lean * t, y0 + 8 + h * t, 8);
      main.push(bar({ name: 'angel', pts: [0, 0.07, 0.13, 0.2, 0.32, 0.5, 0.8, 1].map(P), r: [2, 9, 6, 13, 14, 12, 17, 11], n: 6, bone: 'shield', art: door }));
      rod([[s * x - s * 12, y0 + 40, 8], [s * x - s * 20, y0 + 26, 14]], [6, 3]);
      main.push(cloth({ name: 'pinion', nu: 2, nv: 1, out: s, cut: false, P: (u, v) => at(s * (x + 6 + (y0 < 1000 ? 18 : 24) * v + (y0 < 1000 ? 20 : 12) * u * v), y0 + 14 + u * mix(40, 78, v), 10 + 12 * v), bone: () => ({ shield: 1 }), art: door }));
    }
  }
  rod([[-79, 936], [79, 936]], 6.5); rod([[0, 760], [0, 712]], [5, 0.8]);
  strip({ name: 'strap', pts: [[-80, 960, -14], [-40, 960, -42], [40, 960, -42], [80, 960, -14]].map((p) => at(...p)), w: 34, h: 6, out: () => [0, 0, -1], bone: 'shield', art: 'hide' });

  /* ---------- only for his shadow ---------- */
  add({ name: 'shade', ghost: true, box: [SX - 200, SX + 200, 590, 1410, SZ - 40, SZ + 30], cell: 12, skin: 'shield', prims: [form((x, y, z) => max(abs(z - SZ) - 26, abs(x - SX) - L([[600, 10], [730, 148], [830, 180], [1220, 158], [1400, 10]], y), 602 - y, y - 1400))] });
  for (const s of SIDES) add({ name: 'shade', ghost: true, side: s, box: [40, 410, 300, 1190, 890, 1090], cell: 12, skin: () => two('wi' + LR(s), 'wj' + LR(s), 0.6), prims: [form((q, y, z) => max(abs(z - lie(q, y)) - 26, L([[300, 190], [420, 160], [470, 60], [640, 80], [760, 140], [1190, 300]], y) - q, q - L([[300, 215], [460, 330], [640, 372], [900, 398], [1190, 320]], y), 300 - y, y - 1190), { side: s })] });
  return { main };
}
await sculptLocal(import.meta.url, 'solarius', make, { shadow: 1000 });
