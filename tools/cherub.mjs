// The Rotten Cherub of the Painted Orchards, after his turnaround: a cracked statue of a small winged child, weeping honey, and the enormous rotten pear he
// flies about with. The tunic he wears is carved from the same stone; it is not in the painting (tools/skin_cherub.py draws it).
// Run tools/skin_cherub.py first. Writes js/mesh/foe_cherub.js.
import { sculptLocal, curve, loft, pipe, line, step, mix, clamp, bump, smax, smin, max, min, abs, floor, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';

const egg = (cx, cy, cz, a, b, c) => { const m = min(a, b, c); return (x, y, z) => { const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, k = hypot(X, Y, Z), g = hypot(X / a, Y / b, Z / c); return k < 1e-4 ? -m : (k * (k - 1)) / g; }; };

function make({ rig, K, lum, form, part, cloth, foot, bar, one }) {
  const main = [], add = (o) => main.push(part(o)), two = (a, b, t) => ({ [a]: 1 - t, [b]: t }), C = rig.front, B = rig.back;

  /* ---------- head ---------- */
  const skull = loft([[176, 0, 34, 1165, 1235], [190, 0, 70, 1130, 1275], [215, 0, 95, 1098, 1316], [250, 0, 112, 1074, 1338], [285, 0, 118, 1062, 1345], [320, 0, 117, 1058, 1345], [350, 0, 112, 1062, 1341], [380, 0, 110, 1070, 1335], [410, 0, 111, 1084, 1333], [440, 0, 111, 1102, 1331], [465, 0, 105, 1122, 1328], [485, 0, 95, 1146, 1326], [500, 0, 83, 1172, 1323], [512, 0, 68, 1200, 1319], [522, 0, 50, 1235, 1310], [531, 0, 24, 1262, 1294]], { fat: 2.12, soft: 5 }),
    neck = loft([[470, 0, 84, 1116, 1262], [505, 0, 79, 1114, 1262], [575, 0, 86, 1106, 1266]], {}),
    face = (z) => step(1250, 1310, z);
  const top = egg(0, 316, 1200, 172, 153, 190), dome = (x, y, z) => top(x, min(y, 316), z),
    // from above, the back of his head as it is painted, with the whorl in it
    whorl = (x, z) => one('back', [B - x * 0.85, 208 + abs(z - 1108) * 0.78], { tag: 2 });
  add({ name: 'head', box: [-128, 128, 172, 574, 1050, 1368], cell: 4.2, tris: 4400, skin: (x, y) => two('chest', 'head', step(560, 505, y)),
    art: (x, y, z, n, as) => (z > 1262 && hypot((x + 1) / 28, (y - 460) / 17) < 1 ? one('front', as.f, { tag: 1 }) : { ...as, f: [as.f[0], min(y, 540)], s: [z, min(y, 540)], b: [as.b[0], y < 503 ? y : max(482, 1006 - y)] }), prims: [
      form((x, y, z) => smax(max(skull(x, y, z), y - 532), dome(x, y, z) + 12, 20)),
      form((x, y, z) => max(neck(x, y, z), 470 - y, y - 566), { k: 0.012 }),
      ...SIDES.flatMap((s) => [form(egg(s * 62, 442, 1290, 47, 43, 44), { k: 0.03 }), form(pipe([[s * 20, 333, 1337], [s * 50, 340, 1332], [s * 82, 352, 1312]], [8, 10, 7]), { k: 0.016 })]),
      form(egg(0, 505, 1308, 31, 17, 20), { k: 0.02 }), // chin
      form(egg(0, 384, 1332, 12, 32, 10), { k: 0.02 }), form(egg(0, 406, 1344, 17, 14, 17), { k: 0.012 }),
      ...SIDES.map((s) => form(egg(s * 17, 411, 1332, 11, 9, 13), { k: 0.009 })),
      ...SIDES.map((s) => form(egg(s * 8.5, 418, 1348, 5, 4, 8), { sub: true, k: 0.004 })),
      form(pipe([[-31, 452, 1326], [-14, 440, 1339], [0, 443, 1341], [14, 440, 1339], [31, 452, 1326]], [5, 7, 6, 7, 5]), { k: 0.012 }),
      form(pipe([[-31, 470, 1324], [-14, 478, 1335], [14, 478, 1335], [31, 470, 1324]], [5, 7.5, 7.5, 5]), { k: 0.012 }),
      form(egg(-1, 460, 1338, 27, 15.5, 34), { sub: true, k: 0.005 }), form(egg(0, 475, 1312, 20, 10, 18), { k: 0.004 }),
      ...SIDES.flatMap((s) => [form(egg(s * 49, 373, 1345, 30, 17, 20), { sub: true, k: 0.012 }), form(egg(s * 48, 374, 1306, 27, 23, 26), { k: 0.002 }), form(pipe([[s * 24, 376, 1326], [s * 36, 361, 1334], [s * 52, 357, 1334], [s * 66, 362, 1326], [s * 74, 376, 1314]], [2.5, 4, 4.6, 4, 2.5]), { k: 0.006 }), form(pipe([[s * 26, 380, 1326], [s * 48, 389, 1332], [s * 72, 380, 1316]], [2.5, 3.8, 2.5]), { k: 0.006 })]),
      // honey
      form(pipe([[-70, 388, 1321], [-73, 410, 1324], [-73, 446, 1323]], [3, 3, 5]), { k: 0.004 }), form(pipe([[63, 386, 1325], [68, 410, 1326], [69, 443, 1325]], [3, 3, 5]), { k: 0.004 }), form(pipe([[33, 466, 1326], [34, 480, 1324]], [2.5, 4.5]), { k: 0.004 }),
      // ears
      ...SIDES.map((s) => form((x, y, z) => { const q = x * s - 116 - 0.55 * (1186 - z), v = (y - 400) / 40, w = (z - 1183 - 0.1 * (y - 400)) / (24 - 7 * clamp(v)), r = hypot(v, w); return max((r - 1) * 23, abs(q - 6 * step(0.5, 1, r)) - (r > 0.55 ? 6 : 3)) * 0.8; }, { k: 0.008 })),
    ] });
  // his hair is a thick shell over it, down to where the painter ends it
  const crown = loft([[166, 0, 30, 1165, 1235], [176, 0, 62, 1130, 1278], [195, 0, 92, 1100, 1318], [220, 0, 110, 1078, 1340], [250, 0, 122, 1062, 1352], [285, 0, 129, 1050, 1358], [320, 0, 130, 1046, 1354], [350, 0, 127, 1046, 1350], [380, 0, 122, 1052, 1345], [410, 0, 116, 1066, 1340], [440, 0, 104, 1084, 1335], [470, 0, 86, 1102, 1330]], { fat: 2.12, soft: 6 }),
    brow = [[-124, 345], [-112, 312], [-100, 262], [-90, 238], [-66, 230], [-44, 240], [-22, 270], [-8, 285], [4, 268], [22, 242], [48, 236], [66, 262], [86, 292], [100, 322], [116, 352], [126, 356]],
    nape = [[1040, 395], [1068, 415], [1084, 444], [1112, 466], [1146, 446], [1162, 372], [1200, 352], [1240, 350], [1256, 322], [1290, 316]];
  // locks: thick and flat, one over another. Each lies along his skull until the last third of it, which lifts and curls: [places], half its width, half its depth
  const MID = [0, 312, 1200], unit = (v) => { const l = hypot(...v) || 1; return v.map((e) => e / l); }, dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    scalp = (x, y, z) => smax(crown(x, y, z), dome(x, y, z), 22),
    laid = (p, lift) => { const n = unit(p.map((v, k) => v - MID[k])); let r = 90; for (let i = 0; i < 40; i++) { const d = scalp(...MID.map((v, k) => v + n[k] * r)); r -= d * 0.8; if (abs(d) < 0.1) break; } return MID.map((v, k) => v + n[k] * (r + lift)); },
    lock = (pts, w = 22, thick = 9, loose = 1) => {
      const Q = curve(pts.map((p, i) => { const u = i / (pts.length - 1), l = laid(p, -3.5), k = loose * step(0.3, 0.85, u); return l.map((v, j) => mix(v, p[j], k)); }), 4), n = Q.length - 1,
        T = Q.map((_, i) => unit(Q[min(n, i + 1)].map((v, k) => v - Q[max(0, i - 1)][k]))), N = Q.map((q, i) => { const o = q.map((v, k) => v - MID[k]), t = dot(o, T[i]); return unit(o.map((v, k) => v - T[i][k] * t)); }),
        mid = [0, 1, 2].map((k) => (min(...Q.map((q) => q[k])) + max(...Q.map((q) => q[k]))) / 2), reach = max(...Q.map((q) => hypot(...q.map((v, k) => v - mid[k])))) + w;
      return (x, y, z) => {
        const far = hypot(x - mid[0], y - mid[1], z - mid[2]) - reach;
        if (far > 14) return far;
        let best = 1e9, i0 = 0, t0 = 0;
        for (let i = 0; i < n; i++) { const A = Q[i], e = [Q[i + 1][0] - A[0], Q[i + 1][1] - A[1], Q[i + 1][2] - A[2]], c = [x - A[0], y - A[1], z - A[2]], t = clamp(dot(c, e) / dot(e, e)), d = hypot(c[0] - e[0] * t, c[1] - e[1] * t, c[2] - e[2] * t); if (d < best) [best, i0, t0] = [d, i, t]; }
        const u = (i0 + t0) / n, at = (L) => L[i0].map((v, k) => mix(v, L[i0 + 1][k], t0)), c = at(Q), t = unit(at(T)), o = unit(at(N)), v = [x - c[0], y - c[1], z - c[2]], out = dot(v, o), side = dot(v, cross(t, o)), on = dot(v, t),
          // broad soon after its root, and then narrower all the way to a blunt tip
          W = max(5, w * step(-0.12, 0.2, u) * (1 - 0.84 * max(0, (u - 0.34) / 0.66) ** 2.2)), D = max(3.8, thick * step(-0.2, 0.25, u) * (1 - 0.55 * u ** 2)), r = hypot(side / W, out / D, on / D);
        return (r - 1) * min(W, D) * 0.9 + 1.7 * cos((side / W) * 7) * step(0.05, 0.25, u) * step(11, 17, W) * step(0, 0.5 * D, out);
      };
    }, sides = (P) => P.map(([x, y, z]) => [-x, y, z]);
  const LOCKS = [
    // over his ears, on either side, in twos
    lock([[88, 228, 1222], [116, 272, 1226], [128, 312, 1229], [138, 338, 1232], [152, 342, 1235], [160, 329, 1237]], 23, 10), lock([[104, 236, 1172], [122, 284, 1168], [130, 326, 1168], [136, 352, 1172], [147, 357, 1176], [153, 346, 1179]], 22, 9),
    lock(sides([[92, 236, 1214], [118, 280, 1216], [129, 318, 1220], [140, 341, 1224], [154, 343, 1228], [162, 329, 1231]]), 23, 10), lock(sides([[100, 230, 1160], [122, 276, 1156], [130, 318, 1158], [135, 346, 1163], [145, 352, 1168], [151, 342, 1171]]), 22, 9),
    // higher, three on his left and two on his right
    lock([[62, 182, 1210], [94, 212, 1206], [118, 246, 1202], [131, 268, 1199], [143, 268, 1197], [149, 255, 1196]], 23, 10), lock([[74, 194, 1150], [106, 234, 1144], [122, 272, 1140], [131, 292, 1137], [141, 290, 1134], [144, 279, 1133]], 22, 9), lock([[50, 184, 1262], [82, 206, 1268], [106, 238, 1262], [118, 262, 1256], [126, 268, 1250], [133, 260, 1246]], 20, 8),
    lock(sides([[34, 176, 1206], [64, 184, 1218], [87, 200, 1227], [100, 206, 1231], [107, 198, 1233], [103, 188, 1234]]), 21, 9), lock(sides([[60, 188, 1168], [92, 212, 1166], [114, 244, 1162], [126, 260, 1158], [136, 257, 1155], [140, 246, 1153]]), 23, 10),
    // the two that stand up in front, and one that goes the other way
    lock([[-38, 172, 1182], [-14, 166, 1218], [10, 168, 1250], [27, 170, 1270], [31, 161, 1280], [20, 154, 1282]], 24, 11), lock([[2, 172, 1250], [30, 184, 1286], [52, 198, 1314], [65, 199, 1329], [66, 188, 1336], [55, 181, 1335]], 22, 10), lock([[-14, 176, 1262], [-42, 192, 1288], [-66, 214, 1304], [-80, 228, 1308], [-90, 228, 1308], [-95, 219, 1306]], 20, 8, 0.6),
    // behind
    lock([[6, 166, 1172], [8, 172, 1132], [6, 190, 1104], [2, 201, 1088], [0, 194, 1078], [2, 182, 1080]], 24, 10), lock([[30, 172, 1150], [44, 186, 1114], [50, 214, 1086], [50, 236, 1072], [46, 240, 1062], [42, 230, 1056]], 21, 8),
    lock([[14, 250, 1056], [10, 288, 1048], [4, 318, 1044], [-4, 338, 1037], [-10, 340, 1028], [-12, 331, 1024]], 23, 9), lock([[-44, 268, 1062], [-50, 306, 1054], [-52, 338, 1052], [-58, 356, 1046], [-66, 354, 1039], [-68, 345, 1037]], 21, 8),
    lock([[-26, 372, 1052], [-36, 410, 1062], [-34, 440, 1074], [-24, 458, 1078], [-12, 460, 1074], [-8, 450, 1070]], 21, 8), lock([[34, 366, 1052], [42, 408, 1064], [36, 444, 1078], [24, 462, 1082], [12, 463, 1078], [8, 453, 1073]], 21, 8),
    // and round the whorl, lying flat
    ...[[[10, 168, 1146], [42, 170, 1168], [70, 184, 1198], [86, 204, 1228], [84, 222, 1254]], [[0, 166, 1156], [-22, 165, 1190], [-48, 173, 1224], [-60, 190, 1258], [-50, 206, 1290]], [[-10, 169, 1140], [-44, 176, 1144], [-78, 198, 1142], [-100, 230, 1140], [-108, 262, 1150]], [[12, 170, 1134], [48, 184, 1112], [82, 214, 1104], [104, 252, 1106], [110, 288, 1118]], [[-8, 172, 1128], [-36, 192, 1096], [-66, 226, 1080], [-84, 264, 1080], [-84, 298, 1086]]].map((P) => lock(P, 25, 14, 0)),
  ];
  add({ name: 'hair', box: [-172, 172, 144, 478, 1012, 1364], cell: 3, tris: 8900, skin: 'head', art: (x, y, z, n, as) => (n[1] > 0.72 && y < 235 && z < 1262 ? whorl(x, z) : as), prims: [form((x, y, z) => {
    const d0 = scalp(x, y, z);
    if (d0 > 60) return d0;
    // the painter's own locks, in relief: from the side, from before or behind, and from above
    const w = [abs(x / 130) ** 3 + 1e-4, abs((z - 1200) / 150) ** 3 + 1e-4, y < 260 ? abs((y - 316) / 150) ** 5 : 0], l = (w[0] * lum('side', z, y) + w[1] * (z > 1200 ? lum('front', C + x, y) : lum('back', B - x, y)) + w[2] * lum('back', B - x * 0.85, 208 + abs(z - 1108) * 0.78)) / (w[0] + w[1] + w[2]);
    const grain = 34 * clamp(l - 0.62, -0.3, 0.2), cut = mix(line(nape, z), line(brow, x), step(1262, 1312, z));
    let d = smax(d0 + 5 - grain * (1 + 0.5 * step(230, 185, y)), y - cut, 9);
    for (const f of LOCKS) d = smin(d, f(x, y, z) - 0.12 * grain, 6);
    return d;
  })] });

  /* ---------- tunic ---------- */
  const trunk = loft([[545, 0, 82, 1108, 1264], [560, 0, 112, 1096, 1280], [580, 0, 138, 1088, 1294], [610, 0, 150, 1080, 1308], [650, 0, 152, 1078, 1322], [700, 0, 148, 1084, 1336], [736, 0, 146, 1090, 1344], [790, 0, 158, 1084, 1362], [850, 0, 168, 1070, 1370], [910, 0, 177, 1048, 1364], [980, 0, 187, 1042, 1352], [1062, 0, 203, 1032, 1350]], { fat: 2.2, soft: 7 }),
    folds = (x, y, z) => { const a = [abs(x) / 165, abs(z - 1205) / 145], w = [a[0] ** 3 + 1e-4, a[1] ** 3 + 1e-4]; return clamp((w[0] * lum('robeS', z - 1205, y) + w[1] * lum(z > 1205 ? 'robeF' : 'robeB', z > 1205 ? x : -x, y)) / (w[0] + w[1]) - 0.66, -0.2, 0.14); },
    robe = (x, y, z) => ({ f: [x, y], view: 'robeF', s: [z - 1205, y], sv: 'robeS', b: [-x, y], bv: 'robeB' });
  add({ name: 'tunic', box: [-214, 214, 540, 1070, 1024, 1378], cell: 5, tris: 3800,
    skin: (x, y) => { const w = step(700, 850, y), l = 0.8 * step(930, 1050, y), s = step(-70, 70, x); return { chest: 1 - w, root: w * (1 - l), thL: w * l * s, thR: w * l * (1 - s) }; }, art: robe, prims: [form((x, y, z) => {
      const d = trunk(x, y, z);
      if (d > 30) return d;
      const e = d - 40 * folds(x, y, z) * step(552, 580, y), a = atan2(x, z - 1205), hem = 1058 + 5 * sin(a * 9) + 4 * sin(a * 17 + 1) - 34 * bump(a - 0.62, 0.17) - 26 * bump(a + 1.9, 0.14) - 20 * bump(a - 2.6, 0.12);
      return max(e, -max(e + 11, 940 - y), 548 - y, (y - hem) * 0.9);
    })] });
  const cord = (y, grow, turn, r) => Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 2 * PI, t = a * 8 + turn, c = [sin(a), cos(a)]; let q = 120; for (let k = 0; k < 6; k++) q -= trunk(c[0] * q, y, 1217 + c[1] * q) * 0.9; q += grow + r * sin(t) * 0.7; return [c[0] * q, y + r * cos(t) * 0.8, 1217 + c[1] * q]; });
  for (const t of [0, PI]) main.push(bar({ name: 'girdle', pts: cord(737, 4, t, 8), r: 7, n: 4, bone: () => ({ chest: 0.75, root: 0.25 }), close: true, art: (x, y, z) => one('leaf', [clamp(x * 0.12, -26, 26), clamp((z - 1205) * 0.12 + (y - 737), -26, 26)]) }));
  main.push(bar({ name: 'collar', pts: Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 2 * PI; return [93 * sin(a), 549 + 7 * cos(a), 1186 + 84 * cos(a)]; }), r: 8.5, n: 6, bone: 'chest', close: true, art: (x, y, z) => one('robeF', [x, clamp(560 + (z - 1190) * 0.2, 545, 590)]) }));

  /* ---------- arms ---------- */
  const ARM = [[118, 584, 1168], [170, 650, 1163], [203, 692, 1165], [218, 712, 1168], [244, 743, 1177], [276, 782, 1192], [300, 810, 1203], [312, 823, 1208], [317, 832, 1211]], THICK = [48, 50, 46, 42, 48.5, 43, 34, 29.5, 31];
  for (const s of SIDES) {
    const n = LR(s), of = (f) => (x, y, z) => f(x * s, y, z);
    // how far along his arm, from the shoulder: 0 to 1 at the elbow, to 2 at the wrist
    const along = (q, y, z) => { const t1 = ((q - 125) * 93 + (y - 590) * 122) / (93 ** 2 + 122 ** 2), t2 = ((q - 218) * 93 + (y - 712) * 110 + (z - 1168) * 40) / (93 ** 2 + 110 ** 2 + 40 ** 2); return t1 < 1 && t2 < 0 ? t1 : 1 + max(0, t2); };
    const art = (x, y, z, nn, as) => ({ f: [C + x, y], view: s < 0 ? 'armF' : 'armFL', s: as.s, sv: 'armS', b: [B - abs(x), y], bv: 'armB' });
    add({ name: 'arm', side: s, box: [100, 350, 560, 850, 1106, 1258], cell: 4.4, tris: 820, art, skin: of((q, y, z) => { const t = along(q, y, z), e = step(0.82, 1.2, t), w = step(1.88, 2.04, t); return { ['ua' + n]: 1 - e, ['la' + n]: e * (1 - w), ['ha' + n]: e * w }; }),
      prims: [form((q, y, z) => max(pipe(ARM, THICK)(q, y, z), 590 - y - 0.4 * (q - 118)), { side: s })] });
    // his sleeve
    add({ name: 'sleeve', side: s, box: [60, 262, 540, 730, 1088, 1250], cell: 4.8, tris: 540, skin: of((q, y) => two('chest', 'ua' + n, step(105, 165, q + 0.35 * (y - 590)))), art: robe, prims: [form((q, y, z) => {
      const t = along(q, y, z), r = 57 + 9 * clamp(t), a = atan2(z - 1166, (q - 125) * 0.79 - (y - 590) * 0.61), d = pipe([[96, 588, 1168], [125, 600, 1167], [172, 657, 1164], [204, 700, 1166]], [44, 52, 59, 62])(q, y, z) - 30 * folds(q * s, y, z) - 1.6 * sin(a * 7 + 1);
      return max(d, -max(d + 9, 0.35 - t), (t - 0.56 - 0.025 * sin(a * 5)) * 150, 62 - q);
    }, { side: s })] });
    // his hand: four short fingers and a thumb
    const finger = (pts, r) => form((q, y, z) => pipe(pts, r)(q, y, z), { side: s, k: 0.006 });
    add({ name: 'hand', side: s, box: [270, 375, 806, 950, 1172, 1296], cell: 3, tris: 880, skin: 'ha' + n, art, prims: [
      form((q, y, z) => { const m = line([[815, 314], [850, 324], [890, 336]], y), a = line([[815, 1180], [850, 1186], [885, 1184]], y), b = line([[815, 1240], [845, 1262], [885, 1272]], y); return max((hypot((q - m) / 27, (z - (a + b) / 2) / ((b - a) / 2)) - 1) * 27, 815 - y, y - 892); }, { side: s, k: 0.012 }),
      finger([[336, 876, 1262], [350, 899, 1271], [354, 916, 1274], [346, 928, 1272]], [13, 12, 11, 9]), finger([[342, 880, 1241], [360, 903, 1247], [365, 924, 1248], [356, 938, 1246]], [13, 12, 11, 9]), finger([[342, 880, 1218], [361, 903, 1221], [365, 922, 1221], [356, 936, 1220]], [13, 11.8, 10.8, 9]), finger([[338, 874, 1196], [354, 895, 1194], [357, 910, 1193], [349, 920, 1193]], [12, 10.6, 9.6, 8.2]),
      finger([[312, 846, 1252], [301, 864, 1266], [294, 882, 1270], [293, 896, 1268]], [14, 12, 10.5, 8.5]),
    ] });
  }

  /* ---------- legs ---------- */
  const shank = loft([[930, 90, 80, 1086, 1290], [1010, 90, 82, 1090, 1290], [1055, 89, 79, 1105, 1285], [1090, 87, 71, 1115, 1276], [1118, 87, 65, 1129, 1266], [1132, 88, 63, 1131, 1262], [1160, 91, 62, 1122, 1258], [1195, 95, 61.5, 1109, 1242], [1230, 95, 61, 1105, 1233], [1265, 94, 54, 1110, 1226], [1300, 93, 47, 1116, 1219], [1322, 92, 42, 1123, 1213], [1334, 91, 40, 1127, 1211], [1348, 91, 41, 1122, 1214], [1362, 91, 38, 1121, 1210], [1380, 92, 30, 1128, 1196]], { fat: 2.1, soft: 5 });
  for (const s of SIDES) {
    const n = LR(s), art = (x, y, z, nn, as) => ({ f: [as.f[0], max(y, 1032)], view: 'legF', s: [z, max(y, 1032)], sv: 'legS', b: [as.b[0], max(y, 1032)], bv: 'legB' });
    add({ name: 'leg', side: s, box: [6, 176, 940, 1384, 1082, 1296], cell: 5, tris: 800, art, skin: (x, y) => { const k = step(1100, 1162, y), f = step(1318, 1346, y); return { ['th' + n]: 1 - k, ['sn' + n]: k * (1 - f), ['ft' + n]: k * f }; }, prims: [
      form((q, y, z) => max(shank(q, y, z), 946 - y, y - 1380), { side: s }), form((q, y, z) => egg(88, 1136, 1252, 29, 33, 20)(q, y, z), { side: s, k: 0.012 })] });
    main.push(foot({ s, e: 0.87, turn: 0.03, tris: 600, heel: 40, ball: 13, high: [[-60, 60], [-30, 84], [0, 90], [36, 82], [80, 52], [130, 31]], art: (x, y, z, nn, as) => (nn[1] < -0.6 && y > 1396 ? one('stone', [(abs(x) - 92) * 0.7, clamp((z - 1200) * 0.4, -42, 42)], { tag: 1 }) : art(x, y, z, nn, as)) }));
  }

  /* ---------- wings ---------- */
  const back = (q) => 1086 - 0.5 * max(0, q - 30) - 0.0001 * max(0, q - 30) ** 2;
  for (const s of SIDES) {
    const n = LR(s), W = (q) => two(...(q < 60 ? ['chest', 'wi' + n, step(26, 60, q)] : ['wi' + n, 'wj' + n, step(118, 196, q)])),
      // x0, x1, y0, y1 of the picture of it; off: how far it lies before the middle of the wing
      sheet = (name, view, [x0, x1, y0, y1], off, nu, nv) => { for (const f of SIDES) main.push(cloth({ name, nu, nv, out: s * f, P: (u, v) => { const q = mix(x0, x1, v), y = mix(y0, y1, u); return [s * q, y, back(q) + 16 * sin((y - 380) / 95) - 10 + f * off]; }, bone: (u, v) => W(mix(x0, x1, v)), art: (x, y) => one(view, [B - abs(x), y]) })); };
    sheet('wing', 'wing', [32, 370, 379, 680], 4, 9, 14);
    sheet('coverts', 'cover', [32, 241, 416, 629], 11, 7, 10);
    add({ name: 'wingbone', side: s, box: [20, 250, 408, 612, 950, 1100], cell: 4, tris: 420, skin: (x) => W(abs(x)), art: (x, y) => one('cover', [B - abs(x), clamp(y + 12, 440, 590)]), prims: [form((q, y, z) => pipe([[38, 590, 1080], [50, 556, 1078], [88, 532, 1060], [116, 505, 1043], [136, 474, 1032], [162, 452, 1018], [196, 438, 998], [232, 426, 976]], [17, 16, 13, 12, 11, 10, 7, 3])(q, y, z), { side: s })] });
  }

  /* ---------- the pear ---------- */
  const E = 1.4, PX = 760, PZ = 1190, FOOT = 1408, wide = [[834, 12], [838, 36], [846, 62], [862, 84], [880, 97], [915, 114], [950, 126], [985, 136], [1020, 151], [1055, 176], [1090, 200], [1125, 217], [1160, 228], [1195, 232], [1230, 230], [1265, 224], [1300, 210], [1335, 185], [1370, 152], [1392, 104], [1404, 50], [1409, 10]],
    lean = (Y) => line([[834, 22], [915, 20], [1020, 6], [1160, 0], [1408, 0]], Y), round = loft(wide.map(([y, w]) => [y, 0, w, -w, w]), { soft: 4 });
  // from where it stands to the picture that goes all the way round it (tools/skin_cherub.py): 1000 across
  // and where in the painting of it: the same before and behind
  const seen = (x, y, z) => { const Y = FOOT - (rig.floor - y) / E, X = (x - PX) / E - lean(Y), Z = (z - PZ) / E, a = atan2(X, Z) / (PI / 2), t = (abs(a) > 1 ? a - 2 * Math.sign(a) : a) / 1.16; return [X, Y, Z, 2385 + lean(Y) + line(wide, Y) * 0.95 * (0.45 * t + 0.55 * sin((t * PI) / 2)), a * 250]; };
  const holes = [[2244, 1158, 34, 40, 34], [2498, 1192, 46, 48, 46], [2548, 1130, 26, 42, 24], [2489, 914, 13, 16, 16], [2362, 892, 15, 13, 10], [2398, 1194, 11, 9, 9], [2412, 1254, 12, 10, 8]],
    drips = [[[2248, 1200], [2252, 1290], 8], [[2510, 1255], [2511, 1335], 9], [[2552, 1240], [2552, 1300], 7], [[2500, 930], [2510, 990], 7], [[2516, 985], [2528, 1036], 7]];
  add({ name: 'pear', box: [PX - 332, PX + 332, rig.floor - 812, rig.floor + 4, PZ - 332, PZ + 332], cell: 8, tris: 2800, skin: 'pear', art: (x, y, z) => { const [, Y, , , u] = seen(x, y, z); return one('pear', [u, clamp(Y, 838, 1404)], { tag: abs(u) > 400 ? Math.sign(u) : 0 }); }, cut: true, prims: [form((x, y, z) => {
    const [X, Y, Z, P, u] = seen(x, y, z), d = round(X, Y, Z);
    if (d > 26) return d * E;
    let e = 0;
    for (const [a, b, u, v, deep] of holes) e += deep * bump(hypot((P - a) / u, (Y - b) / v), 1);
    for (const [[a, b], [c, f], r] of drips) { const t = clamp((Y - b) / (f - b)), q = hypot(P - mix(a, c, t), Y - clamp(Y, b, f)); e -= (r + 5 * bump(Y - f, 14)) * bump(q, r * 1.5); }
    // dimpled where its stalk goes in, and where the flower was
    e += 14 * bump(hypot(X, Z), 34) * step(900, 850, Y) + 16 * bump(hypot(X, Z), 40) * step(1360, 1400, Y);
    return (d + e - 5 * clamp((lum('pear', u, clamp(Y, 838, 1404)) - 0.5) * 2, -0.6, 0.6)) * E * 0.85;
  })] });
  const at = ([X, Y, Z]) => [PX + (X - 2385) * E, rig.floor - (FOOT - Y) * E, PZ + Z * E];
  main.push(bar({ name: 'stem', pts: [[2412, 862, 0], [2414, 838, 0], [2421, 806, 0], [2434, 774, 2], [2452, 746, 4], [2470, 728, 5], [2474, 724, 5]].map(at), r: [19, 17, 16, 16, 18, 22, 6], n: 8, bone: 'pear', art: (x, y, z) => { const p = [2385 + (x - PX) / E, FOOT - (rig.floor - y) / E]; return one('stem', [clamp(p[0], 2404, 2478), clamp(p[1], 712, 848)]); } }));
  // honey falling from it
  for (const [X, Y, Z, l] of [[2352, 1392, 60, 30], [2440, 1384, 90, 46], [2420, 1396, -40, 24]]) { const p = at([X, Y, Z]); main.push(bar({ name: 'drip', pts: [p, [p[0], p[1] + l * 0.5, p[2]], [p[0], p[1] + l, p[2]], [p[0], p[1] + l + 9, p[2]], [p[0], p[1] + l + 14, p[2]]], r: [8, 3.4, 5, 8, 0.6], n: 6, bone: 'pear', cut: true, art: (x, y) => one('honey', [2252 + ((x * 0.3) % 4), 1294 + ((y * 0.3) % 6)]) })); }
  // and its flies
  for (let i = 0; i < 5; i++) {
    const [x, y, z] = rig.bones['fly' + i], b = 'fly' + i;
    main.push(bar({ name: 'fly', pts: [[x, y, z - 17], [x, y, z - 11], [x, y, z + 1], [x, y, z + 8], [x, y, z + 15]], r: [1, 6.5, 7.5, 5.5, 2], n: 5, bone: b, art: (a, c, d) => one('fly', [a - x, d - z]) }));
    for (const s of SIDES) main.push(cloth({ name: 'gauze', cut: false, nu: 1, nv: 1, out: s, P: (u, v) => [x + s * (3 + 24 * v), y - 6 - 11 * v, z + 6 - 22 * u * (0.3 + 0.7 * v) - 6 * v], bone: () => ({ [b]: 1 }), art: () => one('gauze', [0, 0]) }));
  }
  return { main };
}
await sculptLocal(import.meta.url, 'cherub', make, { shadow: 1300 });
