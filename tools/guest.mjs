// The Other Guest, after its turnaround: cracked marble plate with quicksilver inside, a mirror for a face, and its greatsword. Run tools/shelf.py guest first.
import { sculpted, studio, loft, plate, capsule, ball, thorn, outline, fist, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './turnaround.mjs';
import { place, ell, cap, cyl } from './sculpt.mjs';

const S = studio('guest'),
  { rig, form, part, two } = S;
const MARBLE = { color: [0xb9b2a4, 0xd8d3c8] },
  GOLD = { color: [0x5e4526, 0x94754a] },
  MAIL = { color: [0x232325, 0x403f41] },
  HIDE = { color: [0x32201a, 0x4e3227] },
  IRON = { color: [0x34343a, 0x55555c] },
  RUN = { color: [0x5c5f66, 0x8d9198] },
  SILVER = { color: [0x8b8e94, 0xc9ccd0] };
const BODY = [1, 1, 1, 'body'],
  TRUNK = [1, 0.8, 1, 'trunk'],
  QUICK = [1, 0.8, 1, 'quick'],
  W = { whole: true };

function make() {
  const parts = [],
    add = (o) => parts.push(part(o)),
    // whatever is soft hangs from twins of his bones (js/shelfrig.js), and runs out of the armour when they shrink
    names = Object.keys(rig.BONES),
    soft = (o) => { const p = part(o), of = p.skin; parts.push({ ...p, skin: (...a) => Object.fromEntries(Object.entries(of(...a)).map(([b, w]) => [rig.BONES['q' + names[b]], w])) }); };

  /* ---------- the helm, and the mirror in it ---------- */
  const HEAD = { skin: 'head', view: BODY };
  const helm = loft([[136, 0, 8, 1262, 1300], [141, 0, 26, 1235, 1318], [150, 0, 44, 1215, 1333], [170, 0, 61, 1200, 1349], [200, 0, 71, 1192, 1357], [240, 0, 74, 1190, 1358], [262, 0, 75, 1186, 1355], [280, 0, 79, 1177, 1352], [335, 0, 79, 1180, 1342]], { fat: 2.15, soft: 4 }),
    brow = (q) => 234 - 27 * step(0, 34, q) + 16 * step(40, 56, q), // the edge of the helm over the mirror
    low = (q, z) => line([[1178, 276], [1240, 286], [1290, 299], [1326, 334]], z) - (z > 1290 ? 1.25 * step(1290, 1310, z) * max(0, q - 44) : 0),
    inner = (y) => line([[205, 46], [232, 53], [264, 52], [300, 44], [338, 36]], y),
    gap = (q, y, z) => max(brow(q) - y, q - inner(y), 1270 - z); // where its face shows
  add({ ...HEAD, name: 'helm', box: [-90, 90, 130, 342, 1168, 1378], cell: 3.1, tris: 3200, prims: [
    form((q, y, z) => { const e = max(y - low(q, z), -gap(q, y, z)); return max(abs(helm(q, y, z) + 4) - 4 - 2.6 * step(-9, -6, e), e); }, MARBLE),
    // iron down the middle of it, a peak over the mirror
    form((q, y, z) => max(abs(helm(q, y, z) - 1) - 4, q - (z > 1284 ? 9 + 7 * step(150, 185, y) : 9 + 9 * bump(y - 203, 14) - 14 * step(205, 236, y)), y - (z > 1284 ? 214 : 234), 137 - y), IRON),
    form((q, y, z) => max(abs(helm(q, y, z) - 2 - 9 * bump(q, 15) * step(160, 205, y)) - 4, abs(y - (z < 1300 ? 205 : brow(q) - 12) ) - 11, 1262 - z), IRON),
    // cheeks
    form((q, y, z) => max(abs(helm(q, y, z) - 2) - 4, 1303 - 0.35 * (y - 240) - z, q - 74, inner(y) - q, 205 - y, y - low(q, z)), IRON),
  ] });
  const mirror = loft([[196, 0, 46, 1240, 1350], [225, 0, 52, 1240, 1355], [255, 0, 54, 1240, 1360], [285, 0, 48, 1244, 1362], [315, 0, 34, 1254, 1358], [340, 0, 13, 1282, 1351], [350, 0, 3, 1310, 1348]], { fat: 1.75, keel: 5, kw: 20, soft: 4 });
  add({ ...HEAD, view: [1, 0.04, 1, 'mirror'], name: 'mirror', box: [-58, 58, 194, 354, 1272, 1374], cell: 3, tris: 1100, prims: [form((q, y, z) => max(mirror(q, y, z), 200 - y, y - 349, 1284 - z), SILVER)] });
  // thorns all over it: from, to, how thick
  const T = (A, B, r, o = W) => [form(thorn(A.map((v, i) => mix(v, B[i], 0.12)), B, r), SILVER, o), form(capsule(A.map((v, i) => mix(v, B[i], -0.1)), A.map((v, i) => mix(v, B[i], 0.1)), r * 1.25, r * 0.95), IRON, o)];
  add({ ...HEAD, view: [1, 1, 1, 'spike'], name: 'spike', box: [-20, 20, 54, 148, 1260, 1308], cell: 2.6, tris: 420, prims: [form(thorn([0, 120, 1284], [0, 62, 1284], 9), SILVER, W), form(capsule([0, 142, 1284], [0, 126, 1284], 7, 7), IRON, W), form(ball(0, 121, 1284, 11.5, 5, 11.5), IRON, W)] });
  for (const s of SIDES)
    for (const [A, B, r] of [[[54, 164, 1283], [98, 129, 1283], 8], [[34, 145, 1236], [49, 114, 1214], 7], [[68, 189, 1236], [98, 178, 1218], 6.5], [[42, 178, 1200], [50, 157, 1160], 8], [[76, 218, 1272], [131, 217, 1272], 8.5]]) {
      const m = A.map((v, i) => (v + B[i]) / 2), h = 40;
      add({ ...HEAD, view: [1, 1, 1, 'spike'], name: 'spike', side: s, box: [m[0] - h, m[0] + h, m[1] - h, m[1] + h, m[2] - h, m[2] + h], cell: 2.6, tris: 150, prims: T(A, B, r, { side: s }) });
    }
  soft({ name: 'neck', box: [-84, 84, 286, 410, 1160, 1350], cell: 4.4, tris: 520, skin: (q, y) => two('torso', 'head', 0.8 * step(385, 310, y)), view: TRUNK, prims: [form((q, y, z) => max(loft([[286, 0, 60, 1196, 1312], [330, 0, 64, 1186, 1324], [400, 0, 76, 1160, 1346]])(q, y, z), 292 - y, y - 404), MAIL)] });

  /* ---------- body: a breastplate, and what is left when it ends ---------- */
  const chest = (q, y) => two('hips', 'torso', step(715, 620, y));
  const trunk = loft([[340, 0, 96, 1150, 1330], [372, 0, 112, 1130, 1352], [400, 0, 126, 1121, 1368], [440, 0, 141, 1113, 1384], [480, 0, 150, 1109, 1394], [520, 0, 152, 1111, 1396], [560, 0, 149, 1118, 1392], [600, 0, 138, 1129, 1378], [635, 0, 127, 1139, 1364]], { fat: 2.25, keel: 4, kw: 60 }),
    armhole = (q, y, z) => 56 - hypot((q - 172) * 0.85, y - 482, (z - 1212) * 0.5),
    broken = [[0, 573], [14, 562], [40, 555], [58, 556], [74, 588], [106, 631], [136, 606], [160, 604]],
    behind = [[0, 595], [60, 602], [110, 621], [134, 630]];
  add({ name: 'breastplate', bare: (x, y, z, n) => (n[0] * x + n[2] * (z - 1256) < -0.2 * Math.hypot(x, z - 1256) ? [0.035, 0.03, 0.028] : null), box: [-162, 162, 350, 640, 1098, 1412], cell: 4.4, tris: 3600, skin: chest, view: TRUNK, prims: [
    form((q, y, z) => {
      const e = max(362 - y, y - mix(line(behind, q), line(broken, q), step(1225, 1275, z)), armhole(q, y, z));
      return max(abs(trunk(q, y, z) + 6) - 6 - 2.6 * step(-9, -6, e), e) * 0.92;
    }, MARBLE),
    form(ball(0, 478, 1396, 20, 20, 13), SILVER, W),
    form((x, y, z) => max(abs(hypot(x, y - 478) - 24) - 4, abs(z - 1394) - 7), GOLD, W),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 4) * PI, r = [74, 50, 40, 50, 74, 50, 40, 50][i]; return form(thorn([24 * cos(a), 478 + 24 * sin(a), 1395], [r * cos(a), 478 + r * sin(a), 1392 - 0.06 * abs(r * cos(a))], 6), { ...GOLD, k: 0.003 }, W); }),
    form((x, y, z) => max(abs(x) - line([[500, 9], [545, 12], [556, 34], [566, 14], [584, 1]], y), abs(z - 1396) - 7, 498 - y, y - 584), GOLD, W),
  ] });
  // quicksilver: folds of it, always about to run down
  const quick = loft([[530, 0, 122, 1140, 1380], [600, 0, 112, 1146, 1382], [640, 0, 102, 1149, 1381], [670, 0, 100, 1148, 1379], [700, 0, 110, 1144, 1377], [740, 0, 124, 1138, 1372]], { fat: 2.1 });
  soft({ name: 'quicksilver', box: [-132, 132, 526, 748, 1126, 1396], cell: 4.2, tris: 3000, skin: chest, view: QUICK, prims: [
    form((x, y, z) => {
      const a = atan2(x, z - 1262), v = y * 0.052 + 1.5 * sin(a * 2.3 + 0.6), f = sin(a * 9 + 1.7 * sin(v)) * 5 + sin(a * 5 - v * 1.3 + 2) * 4 + 2.2 * sin(a * 17 + v * 2);
      return max(quick(abs(x), y, z) - f, 530 - y, y - 744) * 0.72;
    }, SILVER, W),
    ...[[[64, 622, 1370], [80, 700, 1372], 9, 6], [[-52, 560, 1385], [-60, 640, 1384], 13, 8], [[-90, 610, 1335], [-84, 712, 1340], 10, 8], [[96, 610, 1330], [92, 700, 1330], 9, 7]].map(([A, B, r, t]) => form(capsule(A, B, r, t), { ...SILVER, k: 0.014 }, W)),
  ] });
  // what has run out of him already. Each hangs from one place
  const drip = (bone, pts, bulb, view = [1, 0, 1, 'run']) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), zs = pts.map((p) => p[2]), g = 22, tip = pts.at(-1);
    soft({ name: 'drip', box: [min(...xs) - g, max(...xs) + g, min(...ys) - g, max(...ys) + g + bulb, min(...zs) - g, max(...zs) + g], cell: 2.8, tris: 360, skin: bone, view, prims: [
      ...pts.slice(1).map((p, i) => form(capsule(pts[i], p, pts[i][3], p[3]), { ...RUN, k: i ? 0.006 : 0 }, W)), form(ball(tip[0], tip[1], tip[2], bulb, bulb * 1.7, bulb), { ...RUN, k: 0.008 }, W),
    ] });
  };
  drip((q, y) => two('hips', 'front', step(700, 900, y)), [[-90, 575, 1384, 9], [-90, 700, 1388, 4.5], [-89, 800, 1386, 5], [-88, 826, 1386, 13], [-87, 850, 1386, 9], [-84, 900, 1386, 5], [-84, 950, 1386, 6]], 9);
  drip((q, y) => two('hips', 'front', step(760, 900, y)), [[69, 836, 1378, 8], [70, 880, 1380, 3], [70, 950, 1380, 3]], 5);
  drip('uaR', [[-196, 548, 1262, 9], [-190, 580, 1266, 4], [-190, 636, 1266, 3]], 5, [1, 0, 1, 'quick']);
  drip('uaL', [[196, 548, 1262, 7], [190, 575, 1264, 3], [190, 610, 1264, 2.5]], 4.5, [0, 0, 0, 'quick']);
  drip('laL', [[284, 722, 1262, 8], [286, 745, 1264, 3.5], [288, 790, 1264, 3]], 5, [1, 0, 1, 'quick']);
  /* ---------- gorget ---------- */
  const ring = loft([[290, 0, 72, 1174, 1330], [330, 0, 82, 1160, 1340], [350, 0, 112, 1138, 1348], [390, 0, 132, 1118, 1368], [450, 0, 154, 1104, 1394]], { keel: 4, kw: 40 });
  add({ name: 'gorget', bare: (x, y, z, n) => (n[0] * x + n[2] * (z - 1256) < -0.2 * Math.hypot(x, z - 1256) ? [0.035, 0.03, 0.028] : null), box: [-142, 142, 288, 456, 1096, 1408], cell: 3.9, tris: 2300, skin: (q, y) => two('torso', 'head', 0.2 * step(360, 300, y)), view: [1, 0.12, 1, 'trunk'], prims: [
    form(plate(ring, (q, y, z) => { const f = step(1215, 1275, z); return max(mix(301, line([[0, 382], [40, 370], [60, 345], [76, 311]], q), f) - y, y - mix(396 - 0.44 * q, 447 - 0.72 * q, f), q - 128) * 0.86; }, { th: 9, rim: 3, wide: 9 }), IRON),
  ] });
  // the wheels at his shoulders
  for (const s of SIDES) {
    const n = LR(s);
    add({ name: 'wheel', side: s, box: [84, 200, 382, 502, 1284, 1388], cell: 2.7, tris: 1300, skin: () => two('torso', 'sh' + n, 0.25), view: [1, 0.5, 0, 'body'], prims: [
      form((q, y, z) => {
        const u = (q - 142) * 0.88 - (z - 1340) * 0.47, w = (q - 142) * 0.47 + (z - 1340) * 0.88, v = y - 442, r = hypot(u, v), a = atan2(v, u) / (PI / 4), t = (a - Math.round(a)) * (PI / 4) * r;
        const hoop = max(abs(r - 40) - 4, abs(w) - 5), spoke = max(hypot(t, w - 2) - 4.4 * clamp((54 - r) / 30, 0.1, 1), r - 52), back = max(r - 40, abs(w + 5) - 3), hub = hypot(u, v, (w - 3) * 1.2) - 9;
        return min(hoop, spoke, back, hub);
      }, GOLD, { side: s }),
    ] });
  }

  /* ---------- hips ---------- */
  const pelvis = loft([[720, 0, 126, 1142, 1368], [800, 0, 138, 1146, 1362], [870, 0, 130, 1160, 1352], [930, 0, 112, 1172, 1336]], { fat: 2.2 });
  soft({ name: 'mail', box: [-146, 146, 716, 946, 1130, 1380], cell: 6, tris: 700, skin: (q, y, z, x) => { const t = 0.6 * step(780, 930, y) * step(8, 60, q); return two('hips', 'th' + (x > 0 ? 'L' : 'R'), t); }, view: TRUNK, prims: [form((q, y, z) => max(pelvis(q, y, z), 722 - y, y - 936 + 0.6 * max(0, 30 - q), y > 900 ? 12 - q : -9) * 0.8, MAIL)] });
  const belt = loft([[674, 0, 146, 1124, 1388], [700, 0, 134, 1134, 1380], [740, 0, 142, 1126, 1382], [780, 0, 152, 1120, 1384]], { fat: 2.2 });
  add({ name: 'belt', box: [-160, 160, 670, 790, 1108, 1402], cell: 4, tris: 1500, skin: 'hips', view: TRUNK, prims: [
    form(plate(belt, (q, y, z) => { const f = step(1215, 1275, z); return max(mix(686, line([[0, 744], [55, 735], [90, 712], [122, 690], [144, 680]], q), f) - y, y - 772) * 0.9; }, { th: 9, rim: 2.6 }), IRON),
  ] });
  add({ name: 'plaque', box: [-52, 52, 710, 918, 1362, 1412], cell: 3.4, tris: 900, skin: (q, y) => two('hips', 'front', step(770, 860, y)), view: [1, 0.4, 0, 'body'], prims: [
    form((x, y, z) => { const q = abs(x), e = outline([[0, 716], [14, 735], [40, 735], [41, 815], [45, 868], [0, 908], [-45, 868], [-41, 815], [-40, 735], [-14, 735]], -99, 99, { round: 0.5 })(x, y, 0), c = 1393 - 0.1 * max(0, y - 790) - 0.16 * q; return max(e, abs(z - c) - 4 - 2.4 * step(-8, -5, e) - 2 * step(6, 0, q)) * 0.9; }, IRON, W),
    form((x, y, z) => max(abs(x) - line([[716, 1], [735, 16], [752, 40], [766, 20], [800, 1]], y), abs(z - 1394) - 6, 716 - y, y - 800), GOLD, W),
  ] });
  // three plates behind
  [[722, 779, 80], [762, 842, 88], [812, 912, 88]].forEach(([t, l, w], i) => {
    const d = loft([[t, 0, 150, 1132 - i * 5, 1384], [l, 0, 158, 1118 - i * 2, 1386]], { fat: 2.6, keel: 0 });
    add({ name: 'fauld', box: [-98, 98, t - 8, l + 10, 1096, 1180], cell: 3.8, tris: 620, skin: () => two('hips', 'back', [0.1, 0.45, 0.8][i]), view: [0, 0.4, 1, 'body'], prims: [
      form(plate((q, y, z) => d(q, y, z) - 5 * max(0, 1 - q / 60), (q, y, z) => max(t - y, y - l + [0.24, 0.27, 0.5][i] * q, q - w, z - 1172) * 0.9, { th: 8, rim: 3, wide: 8 }), MARBLE),
    ] });
  });
  // and three over each thigh
  const LAMES = [
    { r: [[715, 0, 158, 1132, 1384], [840, 0, 200, 1120, 1384]], top: 722, low: 816, dip: 20, inn: () => 72 },
    { r: [[800, 0, 180, 1130, 1378], [890, 0, 206, 1122, 1378]], top: 800, low: 862, dip: 24, inn: () => 92 },
    { r: [[850, 0, 192, 1134, 1370], [965, 0, 220, 1126, 1370]], top: 850, low: 912, dip: 48, inn: () => 116 },
  ];
  for (const s of SIDES)
    LAMES.forEach((l, i) => {
      const d = loft(l.r, { fat: 2.3 });
      add({ name: 'tasset', side: s, box: [60, 232, l.top - 6, l.low + l.dip + 14, 1124, 1392], cell: 4, tris: 760, view: [1, 0.8, 1, 'hip'], skin: () => two('hips', 'sk' + LR(s), [0.3, 0.6, 0.85][i]),
        prims: [form(plate(d, (q, y, z) => max(l.top + (i ? 0 : (z > 1254 ? 0.8 : 0.5) * max(0, 150 - q)) - y, y - l.low - l.dip * max(0, 1 - abs(z - 1254) / 95) ** (i < 2 ? 0.7 : 1), l.inn(y) - q, abs(z - 1254) - 108) * 0.9, { th: 8, rim: 3, wide: 9 }), MARBLE, { side: s })] });
    });

  /* ---------- legs ---------- */
  const thigh = loft([[850, 84, 82, 1162, 1362], [940, 92, 74, 1171, 1353], [1000, 102, 62, 1177, 1343], [1060, 112, 55, 1185, 1322], [1110, 115, 48, 1184, 1308]], { keel: 4, kw: 30 }),
    knee = loft([[1015, 109, 60, 1192, 1352], [1045, 112, 61, 1190, 1346], [1085, 114, 60, 1190, 1336], [1120, 116, 58, 1188, 1336], [1160, 118, 57, 1186, 1312], [1220, 120, 54, 1186, 1300]], { keel: 7, kw: 46 }),
    ham = loft([[1030, 112, 50, 1184, 1300], [1100, 115, 48, 1174, 1296], [1165, 118, 48, 1158, 1290]]),
    shin = loft([[1140, 118, 57, 1152, 1290], [1165, 119, 59, 1146, 1288], [1210, 120, 60, 1143, 1284], [1250, 121, 55, 1148, 1277], [1300, 126, 46, 1159, 1267], [1350, 131, 42, 1163, 1263], [1390, 136, 50, 1150, 1274], [1425, 138, 55, 1144, 1284]], { keel: 5, kw: 24 }),
    ankle = loft([[1370, 134, 34, 1158, 1246], [1440, 140, 38, 1150, 1262]]);
  for (const s of SIDES) {
    const n = LR(s),
      [, KN] = rig.leg,
      way = (q, z) => abs(atan2(q - 115, z - 1245)) / (PI / 2); // how far round from its front
    soft({ name: 'thigh', side: s, box: [6, 172, 850, 1072, 1150, 1366], cell: 5, tris: 760, view: BODY, skin: (q, y) => (y < 960 ? two('hips', 'th' + n, step(845, 945, y)) : 'x') === 'x' ? two('th' + n, 'sn' + n, 0.25 * step(1010, 1070, y)) : two('hips', 'th' + n, step(835, 930, y)),
      prims: [form((q, y, z) => { const e = max(line([[14, 940], [70, 912], [120, 884]], q) - y, y - (z > 1250 ? 1062 : 1040 + 16 * step(20, 60, abs(q - 112)))); return max(thigh(q, y, z) - 2.4 * step(-8, -5, e), e); }, MARBLE, { side: s })] });
    soft({ name: 'ham', side: s, box: [56, 176, 1024, 1172, 1146, 1310], cell: 4.6, tris: 420, view: BODY, skin: (q, y) => two('th' + n, 'sn' + n, step(KN[1] - 45, KN[1] + 45, y)), prims: [form((q, y, z) => max(ham(q, y, z), 1026 - y, y - 1168), MAIL, { side: s }), form((q, y, z) => max(abs(ham(q, y, z) - 1) - 4, abs(y - 1100) - 12), HIDE, { side: s })] });
    add({ name: 'knee', side: s, box: [40, 192, 1024, 1222, 1184, 1364], cell: 3.6, tris: 1700, view: BODY, skin: () => two('th' + n, 'sn' + n, 0.5), prims: [
      form(plate(knee, (q, y, z) => max(1060 + 22 * way(q, z) - y, y - 1166 + 34 * way(q, z), 1236 - z), { th: 9, rim: 2.4, wide: 7 }), MARBLE, { side: s }),
      form(plate((q, y, z) => knee(q, y, z) - 5, (q, y, z) => max(1030 + 34 * way(q, z) - y, y - 1068 - 30 * way(q, z), 1250 - z), { th: 8, rim: 2.4, wide: 7 }), IRON, { side: s }),
      form(plate((q, y, z) => knee(q, y, z) - 3, (q, y, z) => { const w = way(q, z); return max(1158 - 30 * w - y, y - 1212 + 66 * w, 1246 - z); }, { th: 8, rim: 2.4, wide: 7 }), IRON, { side: s }),
    ] });
    // the wings of it, outside and in
    add({ name: 'wing', side: s, box: [40, 192, 1036, 1158, 1184, 1312], cell: 3.6, tris: 420, view: [0, 1, 0, 'body'], skin: () => two('th' + n, 'sn' + n, 0.5), prims: [
      form((q, y, z) => outline([[1196, 1056], [1214, 1044], [1230, 1048], [1256, 1086], [1300, 1072], [1306, 1120], [1282, 1142], [1252, 1130], [1236, 1146], [1204, 1150], [1190, 1124], [1206, 1092]], 165, 174, { round: 2 })(z, y, q - 0.14 * abs(y - 1096)), MARBLE, { side: s }),
      form((q, y, z) => outline([[1204, 1078], [1240, 1072], [1290, 1080], [1290, 1130], [1240, 1140], [1206, 1130]], 52, 59, { round: 2 })(z, y, q + 0.1 * abs(y - 1100)), MARBLE, { side: s }),
    ] });
    add({ name: 'spike', side: s, box: [100, 156, 1090, 1150, 1318, 1380], cell: 2.6, tris: 170, view: [1, 1, 1, 'spike'], skin: () => two('th' + n, 'sn' + n, 0.5), prims: T([127, 1116, 1332], [129, 1123, 1371], 12, { side: s }) });
    add({ name: 'greave', side: s, box: [54, 200, 1138, 1428, 1134, 1300], cell: 4, tris: 1500, view: BODY, skin: 'sn' + n, prims: [
      form((q, y, z) => { const e = max(1150 - y, y - line([[1144, 1394], [1206, 1424], [1262, 1404], [1282, 1384]], z)); return max(shin(q, y, z) - 2.6 * step(-9, -6, e), e); }, MARBLE, { side: s }),
      ...[1214, 1354].map((y0) => form((q, y, z) => max(abs(shin(q, y, z) - 2) - 3.4, abs(y - y0) - 8, abs(z - 1204) - 24, 130 - q), HIDE, { side: s })),
    ] });
    const f3 = (q, z) => [(q - 137) * cos(0.25) - (z - 1202) * sin(0.25), (q - 137) * sin(0.25) + (z - 1202) * cos(0.25)],
      wide = (w) => line([[-60, 22], [-50, 34], [-20, 41], [20, 44], [70, 54], [110, 54], [150, 44], [180, 28], [197, 13], [205, 3]], w),
      rise = (w) => line([[-60, 1424], [-48, 1406], [-10, 1408], [40, 1398], [86, 1396], [115, 1414], [150, 1438], [185, 1462], [205, 1476]], w);
    add({ name: 'sabaton', side: s, box: [80, 236, 1378, 1488, 1136, 1408], cell: 3.4, tris: 1500, view: BODY, skin: (q, y) => two('sn' + n, 'ft' + n, step(1385, 1420, y)), prims: [
      form((q, y, z) => { const [u, w] = f3(q, z), top = rise(w), lap = [62, 94, 124].reduce((t, l) => t + 2.6 * step(l - 26, l, w) * (w < l + 2 ? 1 : 0), 0); return max((hypot(u / wide(w), max(0, 1484 - y) / (1484 - top)) - 1) * 24 - lap - 3 * max(0, 1 - abs(u) / 12), y - 1484, w - 204, -w - 58); }, MARBLE, { side: s }),
      form((q, y, z) => max(ankle(q, y, z), 1378 - y, y - 1460), MAIL, { side: s }),
    ] });
  }

  /* ---------- arms ---------- */
  const armD = loft([[425, 182, 50, 1165, 1262], [500, 207, 49, 1160, 1262], [550, 231, 49, 1156, 1262], [610, 268, 44, 1156, 1256], [660, 291, 42, 1168, 1262], [720, 326, 39, 1192, 1284], [792, 366, 29, 1230, 1298]]),
    upper = loft([[500, 209, 55, 1152, 1270], [560, 236, 55, 1149, 1270], [620, 272, 50, 1150, 1264]]),
    cop = loft([[560, 240, 58, 1142, 1272], [600, 262, 58, 1134, 1270], [640, 283, 56, 1140, 1272], [690, 308, 52, 1164, 1280]]),
    vam = loft([[610, 294, 56, 1174, 1274], [660, 306, 58, 1174, 1276], [700, 320, 56, 1184, 1280], [750, 350, 49, 1206, 1296], [795, 370, 43, 1226, 1308]], { fat: 2.15 });
  const [, EL, WR] = rig.arm;
  for (const s of SIDES) {
    const n = LR(s),
      skin = (q, y) => {
        if (y < 530) return two('sh' + n, 'ua' + n, step(425, 520, y));
        const t = y + 0.4 * (q - EL[0]);
        return t < 700 ? two('ua' + n, 'la' + n, step(EL[1] - 38, EL[1] + 38, t)) : two('la' + n, 'ha' + n, step(WR[1] - 16, WR[1] + 14, y));
      },
      slant = (q, y, c) => y + 0.45 * (q - c);
    soft({ name: 'armmail', side: s, box: [120, 405, 420, 802, 1144, 1312], cell: 5.4, tris: 620, view: BODY, skin, prims: [form((q, y, z) => max(armD(q, y, z), 426 - y, y - 798), MAIL, { side: s })] });
    add({ name: 'upper', side: s, box: [150, 330, 500, 625, 1140, 1280], cell: 4, tris: 700, view: BODY, skin: 'ua' + n, prims: [
      form(plate(upper, (q, y, z) => { const t = slant(q, y, 236); return max(520 - t, t - 588); }, { th: 7, rim: 2.4 }), MARBLE, { side: s }),
      form((q, y, z) => { const t = slant(q, y, 236); return max(abs(upper(q, y, z) - 2) - 4, abs(t - 548 + 0.2 * (q - 200)) - 9, q - 232); }, HIDE, { side: s }),
    ] });
    [[448, 494, 200], [482, 519, 210], [508, 546, 220]].forEach(([t0, t1, c], i) => {
      const d = loft([[430, 186 + i * 3, 74 - i * 2, 1130 + i * 4, 1290 - i * 4], [560, 236 + i * 3, 62 - i * 2, 1136 + i * 4, 1284 - i * 4]]);
      add({ name: 'lame', side: s, box: [150, 296, t0 - 40, t1 + 40, 1120, 1300], cell: 3.8, tris: 560, view: BODY, skin: () => two('sh' + n, 'ua' + n, [0.6, 0.8, 1][i]),
        prims: [form(plate(d, (q, y, z) => { const t = y + 0.3 * (q - 262); return max(t0 - t, t - t1 + 10 * bump(z - 1212, 40), 196 + i * 8 - q); }, { th: 7, rim: 2.6, wide: 7 }), IRON, { side: s })] });
    });
    const crook = (q, z) => step(-0.2, 0.8, (z - 1205) / (hypot(q - 270, z - 1205) || 1)); // 1 in the fold of the arm
    add({ name: 'elbow', side: s, box: [196, 368, 540, 706, 1116, 1290], cell: 3.6, tris: 1700, view: BODY, skin: () => two('ua' + n, 'la' + n, 0.5), prims: [
      form(plate(cop, (q, y, z) => { const f = crook(q, z), t = slant(q, y, 272); return max(mix(562, 604, f) - t, t - mix(672, 650, f)); }, { th: 8, rim: 3, wide: 8 }), IRON, { side: s }),
      form((q, y, z) => max(ball(282, 612, 1172, 46, 42, 46)(q, y, z), z - 1216), { ...MARBLE, k: 0.004 }, { side: s }),
      // a fan of iron over the outside of it
      form((q, y, z) => outline([[1194, 590], [1206, 566], [1226, 553], [1246, 560], [1262, 588], [1266, 606], [1246, 616], [1222, 618], [1208, 608]], 307, 319, { round: 3 })(z, y, q - 0.5 * (y - 590)), { ...IRON, k: 0.004 }, { side: s }),
    ] });
    for (const [A, B, r] of [[[284, 612, 1130], [285, 606, 1092], 13], [[326, 578, 1200], [373, 560, 1200], 11]])
      add({ name: 'spike', side: s, box: [A[0] - 26, B[0] + 26, B[1] - 26, A[1] + 26, B[2] - 26, A[2] + 26], cell: 2.8, tris: 180, view: [1, 1, 1, 'spike'], skin: () => two('ua' + n, 'la' + n, 0.5), prims: T(A, B, r, { side: s }) });
    add({ name: 'vambrace', side: s, box: [234, 426, 604, 812, 1160, 1318], cell: 3.7, tris: 1500, view: BODY, skin: 'la' + n, prims: [
      form(plate(vam, (q, y, z) => { const r = 0.4 * abs(z - 1222 - 0.3 * (y - 640)); return max((616 + 0.94 * max(0, 347 - q) + r - y) * 0.75, y - 790 + 0.19 * (q - 330)); }, { th: 7, rim: 3.4, wide: 11 }), MARBLE, { side: s }),
    ] });
    parts.push(part({ name: 'hand', side: s, box: [312, 440, 766, 912, 1206, 1352], cell: 2.7, tris: 1500, ao: 0.6, view: [0, 1, 0, 'hand'], skin: 'ha' + n, prims: fist(rig.FRAMES[rig.BONES['ha' + n]], s, { k: 0.92, plate: { color: [0x8d8471, 0xcfc8b8] }, joint: IRON, glove: HIDE }) }));
    // and his right hand open, for the rim of the fountain and for the water
    if (s < 0) {
      const M = { color: [0x8d8471, 0xcfc8b8], k: 0.004 }, H = rig.FRAMES[rig.BONES.haR], k = 0.92,
        G = { o: H.o, x: H.x.map((v) => -s * v / k), y: H.y.map((v) => v / k), z: H.z.map((v) => v / k) };
      add({ name: 'open hand', side: s, box: [290, 480, 740, 960, 1180, 1400], cell: 2.7, tris: 1500, ao: 0.6, view: [0, 1, 0, 'hand'], skin: 'opR', prims: place(G, [
        ell(0.03, 0.075, 0.08, { p: [-0.02, 0, -0.04], ...HIDE }), ell(0.026, 0.078, 0.05, { p: [-0.028, 0, 0.012], ...M, k: 0.01 }),
        ...[0, 1, 2].map((i) => cyl(0.07 - i * 0.003, 0.07 - i * 0.003, 0.034, 0.006, { p: [-0.012, 0, -0.118 + i * 0.033], r: [PI / 2, 0, 0], ...M, disp: (x, y, z) => (x > 0.02 ? -0.05 : -0.012 * step(0.03, 0.07, abs(z))) })),
        ...[0, 1, 2, 3].flatMap((i) => {
          const y = 0.062 - i * 0.041, f = [0.95, 1.06, 1, 0.82][i], fan = (0.5 - i / 3) * 0.05, P = [[-0.03, y, 0.045], [-0.03, y + fan * 0.6, 0.045 + 0.062 * f], [-0.014, y + fan * 1.1, 0.045 + 0.112 * f], [0.014, y + fan * 1.4, 0.045 + 0.15 * f]];
          return [0, 1, 2].flatMap((j) => [cap(P[j], P[j + 1], 0.0205 - j * 0.002, 0.018 - j * 0.0035, { ...M, k: 0.003 }), ell(0.022 - j * 0.002, 0.021 - j * 0.002, 0.02, { p: [P[j][0] - 0.006, P[j][1], P[j][2]], ...IRON })]);
        }),
        cap([-0.012, 0.07, -0.075], [0.022, 0.108, -0.02], 0.026, 0.023, { ...M, k: 0.01 }), cap([0.022, 0.108, -0.02], [0.05, 0.122, 0.036], 0.021, 0.014, M),
      ]).map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) * k })) });
    }

    /* the shoulder: a dome, thorns, and a wall beside his neck */
    const rim = (z) => 444 + 34 * step(40, 106, abs(z - 1212)),
      dome = (q, y, z) => {
        const f = 9 * step(26, 0, rim(z) - y), a = (q - 172) / (100 + 1.4 * f), b = (y - 454) / 132, c = (z - 1212) / (99 + f), k = hypot(a, b, c), g = hypot(a / 100, b / 132, c / 99);
        return g < 1e-6 ? -80 : (k * (k - 1)) / g;
      };
    add({ name: 'pauldron', side: s, box: [92, 300, 280, 494, 1090, 1336], cell: 3.8, tris: 2600, view: BODY, skin: 'sh' + n, prims: [
      form(plate(dome, (q, y, z) => max((y - rim(z)) * 0.85, 114 - 14 * step(45, 85, abs(z - 1212)) - q), { th: 9, rim: 3.4, wide: 12 }), MARBLE, { side: s }),
      form((q, y, z) => { const r = hypot(z - 1212, (y - 392) * 0.9); return max(abs(dome(q, y, z)) - 5, min(abs(r - 27), abs(r - 52) + 1) - 3, y - rim(z) + 6, 215 - q); }, { ...GOLD, k: 0.003 }, { side: s }),
      form((q, y, z) => { const r = hypot((z - 1212) / 0.82, y - 430), x = 112 + 0.36 * (370 - y) * (y < 370 ? 1 : 0.35); return max((abs(q - x) - 7 - 3 * step(-9, -5, r - 142)) * 0.9, r - 142, 98 - r, y - 446 - 34 * step(30, 100, abs(z - 1212))); }, IRON, { side: s }),
    ] });
    for (const [A, B, r] of [[[214, 332, 1214], [239, 264, 1218], 13], [[248, 368, 1213], [316, 326, 1213], 14], [[268, 406, 1213], [294, 401, 1213], 8]])
      add({ name: 'spike', side: s, box: [A[0] - 24, B[0] + 20, B[1] - 20, A[1] + 24, A[2] - 30, A[2] + 30], cell: 3, tris: 220, view: [1, 1, 1, 'spike'], skin: 'sh' + n, prims: T(A, B, r, { side: s }) });
  }

  /* ---------- the greatsword ---------- */
  const [mx, , mz] = rig.gear, X = (px) => px - rig.front;
  const G = (o) => add({ skin: 'gear', ...o, box: [X(o.box[0]), X(o.box[1]), o.box[2], o.box[3], mz - o.box[4], mz + o.box[4]] }),
    lathe = (rows, n = 0) => (x, y, z) => { const u = x - mx, w = z - mz, r = line(rows, y), d = n ? cos(((atan2(w, u) + 9 * PI) % ((2 * PI) / n)) - PI / n) * hypot(u, w) : hypot(u, w); return max((d - r) * 0.7, rows[0][0] - y, y - rows.at(-1)[0]); },
    edge = [[2498, 299], [2539, 452], [2539, 555], [2543, 640], [2545, 740], [2542, 850], [2550, 905], [2565, 937], [2548, 965], [2543, 1000], [2558, 1034], [2540, 1060]],
    steel = [...edge, ...edge.slice(1).reverse().map(([x, y]) => [2 * 2498 - x, y])].map(([x, y]) => [X(x), y]);
  G({ name: 'blade', view: [1, 0.15, 1, 'blade'], box: [2422, 2574, 290, 1076, 22], cell: 3.6, tris: 1700, prims: [form(outline(steel, mz - 13, mz + 13, { round: 0.6, bevel: 30 }), SILVER, W), form((x, y, z) => max(abs(x - mx) - 3, abs(z - mz) - 14, 420 - y, y - 1060), SILVER, W)] });
  G({ name: 'hilt', view: [1, 0.3, 1, 'hilt'], box: [2342, 2654, 880, 1422, 40], cell: 3.6, tris: 2600, prims: [
    form(outline([[2498, 888], [2508, 940], [2520, 958], [2514, 990], [2528, 1014], [2522, 1046], [2498, 1066], [2474, 1046], [2468, 1014], [2482, 990], [2476, 958], [2488, 940]].map(([x, y]) => [X(x), y]), mz - 18, mz + 18, { round: 1, bevel: 14 }), GOLD, W),
    form((x, y, z) => { const u = abs(x - mx), c = 1068 - 0.0 * u, h = line([[0, 26], [22, 17], [50, 8], [100, 7], [112, 14], [119, 26], [126, 14], [150, 0.8]], u); return max((abs(y - c) + abs(z - mz) * 0.9 - h) * 0.7, u - 149); }, GOLD, W),
    form(lathe([[1085, 24], [1104, 17], [1108, 23], [1117, 23], [1120, 16], [1198, 17], [1204, 21], [1213, 21], [1218, 16], [1316, 16], [1322, 21], [1334, 21], [1338, 15], [1362, 34], [1414, 1]]), HIDE, W),
  ] });
  return parts;
}
await sculpted(import.meta.url, 'guest', make);
