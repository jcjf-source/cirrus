// The Tallow Porter of the Thousand Lamps, after his turnaround: a bent giant in sackcloth with a cage of iron on his back, lanterns and candles all over
// it, and a brass vat of tallow in his arms. In the picture of his side he looks to the left; tools/pages.py turns it round, and z here is counted
// after that (2140 less what it was). Run tools/pages.py porter first. Writes js/mesh/foe_porter.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, smax, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold, HOT, WARM } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar, chain } = S, { main, glow, add, same, stuff, lit, candle, strip, hand, lantern, skirt, sway, reach } = kit(S), C = rig.front, B = rig.back;
  const rag = (x, w, l) => l * abs(((x / w) % 1 + 1) % 1 - 0.5) * 2 + 0.5 * l * sin(x * 0.31);

  /* ---------- trunk ---------- */
  const body = loft([[440, 0, 70, 1010, 1190], [480, 0, 130, 985, 1215], [540, 0, 142, 975, 1226], [620, 0, 134, 980, 1228], [700, 0, 118, 990, 1222], [760, 0, 116, 990, 1212], [830, 0, 124, 985, 1210], [900, 0, 122, 990, 1200]], { fat: 2.2 }), low = (x, y) => two('hips', 'torso', step(820, 740, y));
  add({ name: 'trunk', box: [-150, 150, 440, 900, 970, 1240], cell: 7, tris: 900, skin: low, art: (x, y, z, n, as) => ({ f: [C + clamp(x, -112, 112), y], s: as.s, sv: 'flank', b: [B + fold(x, -46, 46), clamp(y, 440, 500)], tag: 0 }), prims: [form((x, y, z) => smax(max(body(abs(x), y, z), y - 896), 470 + 0.0016 * x * x - y, 40))] });
  const belt = loft([[770, 0, 124, 982, 1220], [840, 0, 132, 976, 1218]], { fat: 2.2 });
  add({ name: 'belt', box: [-142, 142, 770, 842, 965, 1230], cell: 4.5, tris: 420, skin: 'hips', art: (x, y, z, n, as) => ({ f: as.f, s: [fold(z, 1160, 1195), clamp(y, 785, 815)], b: [B + clamp(x, -120, 120), clamp(y - 28, 748, 782)] }), prims: [form((x, y, z) => max(abs(belt(abs(x), y, z)) - 6, abs(y - 808) - 23))] });

  /* ---------- the hood, and who is in it ---------- */
  const hood = loft([[428, 0, 14, 1240, 1300], [440, 0, 48, 1218, 1328], [465, 0, 76, 1198, 1346], [500, 0, 92, 1184, 1358], [550, 0, 100, 1172, 1356], [600, 0, 104, 1160, 1344], [650, 0, 108, 1150, 1330], [720, 0, 106, 1140, 1318]], { soft: 6 }),
    faceIn = (x, y) => abs(x) - line([[482, 6], [492, 26], [515, 43], [560, 47], [600, 43], [622, 24], [632, 4]], y);
  add({ name: 'hood', box: [-116, 116, 424, 745, 1130, 1364], cell: 4.6, tris: 1700, skin: (x, y, z) => two('torso', 'head', step(690, 560, y) * step(1140, 1215, z)), art: (x, y, z, n, as) => ({ ...as, b: [B + fold(x, -30, 30), fold(y, 450, 500)] }), prims: [form((x, y, z) => {
    const hem = 700 + 26 * bump(x - 8, 60) - 0.32 * abs(x) + rag(x, 23, 14) - 0.35 * max(0, 1280 - z);
    return max(abs(hood(abs(x), y, z) + 5 + 3 * sin(y * 0.16 + abs(x) * 0.05) * step(600, 640, y)) - 5.5, y - hem, -max(faceIn(x, y), 1290 - z));
  })] });
  // the neck of it, and his back under it
  const hump = loft([[425, 0, 60, 1060, 1180], [450, 0, 110, 1030, 1215], [500, 0, 130, 1010, 1235], [560, 0, 134, 1000, 1240], [600, 0, 128, 1000, 1235]]);
  add({ name: 'hump', box: [-140, 140, 420, 600, 990, 1245], cell: 7, tris: 420, skin: 'torso', art: (x, y, z, n, as) => (n[1] > 0.5 || z < 1100 ? stuff('cloth', 130, 1.4)(x, y, z, n) : { f: [C + clamp(x, -118, 118), max(y, 470)], s: as.s, b: [B, 480] }), prims: [form((x, y, z) => smax(max(hump(abs(x), y, z), y - 598), 424 + 0.0035 * x * x + 0.0012 * (z - 1130) ** 2 - y, 30))] });
  const face = loft([[478, 0, 20, 1260, 1318], [505, 0, 42, 1250, 1336], [540, 0, 46, 1250, 1338], [575, 0, 42, 1258, 1336], [600, 0, 30, 1275, 1332], [612, 0, 14, 1295, 1326]], { soft: 5 });
  add({ name: 'face', box: [-50, 50, 476, 616, 1245, 1362], cell: 3.4, tris: 700, skin: 'head', art: (x, y, z, n, as) => ({ ...as, s: [clamp(z, 1318, 1350), y] }), prims: [form((x, y, z) => face(abs(x), y, z) - 6 * bump(y - 512, 9) * bump(abs(x) - 18, 22) + 7 * bump(y - 527, 9) * bump(abs(x) - 22, 11) - 5 * bump(y - 597, 12) * bump(x, 18)), form((x, y, z) => (hypot(x / (5 + 0.2 * max(0, y - 520)), (y - 540) / 24, (z - 1334 - 0.25 * (y - 520)) / 15) - 1) * 6, { k: 0.012 })] });
  // iron over it
  for (const s of SIDES) for (const P of [[[8, 474, 1352], [48, 488, 1340], [84, 512, 1300], [101, 548, 1240], [108, 580, 1180]], [[70, 452, 1310], [90, 500, 1262], [101, 560, 1236], [104, 610, 1232]], [[80, 450, 1254], [97, 505, 1222], [104, 560, 1198], [109, 610, 1190]], [[92, 520, 1325], [101, 560, 1295], [105, 590, 1265]]])
    strip({ pts: curve(P.map(([q, y, z]) => { const a = atan2(q, z - 1262), r = reach(hood, a, y, 1262) + 4; return [s * r * sin(a), y, 1262 + r * cos(a)]; }), 3), w: 15, h: 5, out: (p) => [p[0], 0, p[2] - 1262], bone: 'head', art: 'iron' });
  for (const s of SIDES) for (const [q, y, z, dx, dy, dz] of [[70, 432, 1215, 0.35, -1, 0], [92, 500, 1190, 1, -0.2, 0], [95, 536, 1312, 1, 0.1, 0.4]]) main.push(bar({ name: 'spike', pts: [[s * q, y, z], [s * (q + dx * 34), y + dy * 34, z + dz * 34]], r: [7, 0.6], n: 4, bone: 'head', art: stuff('iron', 60) }));

  /* ---------- rags over his shoulders ---------- */
  for (const s of SIDES) {
    const n = LR(s), cape = (q, y, z) => (hypot((q - 172) / 80, max(0, 556 - y) / 92, (z - 1094) / 104) - 1) * 80 - 0.16 * max(0, y - 560);
    add({ name: 'sleeve', side: s, box: [84, 282, 458, 735, 970, 1218], cell: 5, tris: 900, skin: (x, y) => two('torso', 'ua' + n, step(100, 175, abs(x)) * 0.85), art: (x, y, z, nn, as) => (nn[1] > 0.72 ? stuff('cloth', 130, 1.4)(x, y, z, nn) : as), prims: [form((q, y, z) => {
      const hem = 668 - 0.3 * (q - 170) + 26 * bump(z - 1060, 40) + 24 * bump(q - 130, 18) + rag(z + q, 26, 20);
      return max(abs(cape(q, y, z) + 6) - 6, y - hem, 88 - q);
    }, { side: s })] });
    /* ---------- arms ---------- */
    const limb = (rows, wrap = 0) => (x, y, z) => { const r = line(rows, y); return max((hypot(x / r, z / (r * 1.12)) - 1) * r - (wrap ? 2.4 * abs(sin(y * 0.16 + x * 0.045)) * step(wrap, wrap + 8, y) : 0), rows[0][0] - y, y - rows.at(-1)[0]); };
    add({ name: 'upper', side: s, box: [130, 300, 540, 730, 990, 1140], cell: 5, tris: 420, skin: 'ua' + n, art: (x, y, z, nn, as) => as, prims: [along('ua' + n, limb([[40, 46], [90, 50], [140, 46], [190, 40], [212, 34]]))] });
    add({ name: 'cuff', side: s, box: [170, 292, 600, 700, 990, 1140], cell: 4.4, tris: 200, skin: 'ua' + n, art: stuff('hide', 60), prims: [along('ua' + n, (x, y, z) => max(abs(hypot(x, z / 1.12) - 50) - 3.5, abs(y - 128 - 0.2 * x) - 13))] });
    add({ name: 'fore', side: s, box: [215, 340, 670, 860, 1000, 1150], cell: 4.4, tris: 760, skin: 'la' + n, prims: [along('la' + n, limb([[-6, 34], [26, 44], [60, 48], [100, 45], [140, 38], [172, 33]], 40))] });
    const zz = (z) => 2140 - z, P = [[[288, 918, zz(985)], [286, 948, zz(975)], [280, 975, zz(972)]], [[300, 922, zz(1005)], [302, 956, zz(1000)], [294, 988, zz(998)]], [[306, 922, zz(1028)], [308, 958, zz(1028)], [300, 985, zz(1022)]], [[306, 914, zz(1050)], [309, 944, zz(1052)], [302, 968, zz(1050)]], [[290, 860, zz(1000)], [268, 886, zz(980)], [256, 910, zz(976)], [254, 928, zz(980)]]];
    hand({ s, palm: [[294, 842, zz(1040)], [302, 916, zz(1020)]], w: 40, t: 17, fingers: P, r: 11, tris: 760, art: (x, y, z, nn, as) => as });
  }

  /* ---------- skirts ---------- */
  const R = (a, y) => reach(loft([[780, 0, 128, 978, 1216], [860, 0, 148, 962, 1224], [1000, 0, 176, 940, 1232], [1190, 0, 190, 920, 1246]], { fat: 2.1 }), a, y, 1090);
  skirt({ y0: 800, y1: 1186, R, zc: 1090, nu: 10, nv: 44, bone: sway(0.16), views: ['skirtF', 'skirtS', 'skirtB'], fold: 6 });

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), own = (x, y, z, nn, as) => ({ f: [C + abs(x), y], s: [z, max(y, 940)], b: [B + abs(x), max(y, 1040)] });
    const th = loft([[850, 78, 62, 1010, 1160], [940, 92, 58, 1030, 1166], [1000, 108, 54, 1044, 1168], [1050, 114, 50, 1052, 1172], [1100, 114, 48, 1036, 1150]]), sh = loft([[1085, 114, 56, 1016, 1140], [1130, 114, 50, 1010, 1130], [1180, 113, 46, 1006, 1108], [1230, 112, 40, 1008, 1090], [1275, 112, 40, 1002, 1096]]);
    add({ name: 'thigh', side: s, box: [10, 178, 850, 1100, 1000, 1185], cell: 6, tris: 420, skin: 'th' + n, art: own, prims: [form((q, y, z) => max(th(q, y, z) - 6 * bump(y - 1040, 24) * bump(q - 114, 26) * step(1140, 1160, z), y - 1098), { side: s })] });
    add({ name: 'shin', side: s, box: [48, 180, 1076, 1282, 990, 1160], cell: 5, tris: 640, skin: 'sn' + n, art: own, prims: [form((q, y, z) => max(sh(q, y, z) - 7 * step(1128 + rag(q + z, 20, 10), 1118 + rag(q + z, 20, 10), y) - 2.6 * abs(sin(y * 0.115 + q * 0.03)), 1080 + 0.1 * abs(q - 112) - y, y - 1274), { side: s })] });
    main.push(foot({ s, e: 0.98, turn: 0.36, tris: 560, heel: 40, ball: 20, high: [[-60, 50], [-20, 66], [30, 56], [90, 36], [130, 26]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? stuff('skin', 60)(x, y, z, nn) : { f: [C + abs(x), min(y, 1308)], s: [z, min(y, 1312)], b: [B + abs(x), min(y, 1306)] }) }));
  }

  /* ---------- the cage: a half barrel behind the great hoop that leans over his back ---------- */
  const c0 = [0, 562, 1030], D = [0, 0.914, -0.406], N = [0, -0.36, -0.933], up = (t) => (t < 0 ? (1 - abs(t) ** 2.4) ** 0.5 : mix((1 - abs(t) ** 2.4) ** 0.5, 0.72, step(0.55, 1, t))), at = (t, a, o = 0) => { const r = up(t); return [sin(a) * (146 * r + o), c0[1] + D[1] * 178 * t + N[1] * cos(a) * (150 * r + o), c0[2] + D[2] * 178 * t + N[2] * cos(a) * (150 * r + o)]; }, H = PI / 2,
    outer = (p) => [p[0], (p[1] - c0[1]) * 0.75, p[2] - c0[2] + 20], w = (t) => ({ cage: 1 });
  const T = [-0.93, -0.72, -0.4, -0.04, 0.36, 0.74, 0.98];
  T.forEach((t, i) => strip({ name: 'hoop', pts: Array.from({ length: 15 }, (_, j) => at(t, -H + (j / 14) * 2 * H, i % 2 ? 3 : 0)), w: 19, h: 6, out: outer, bone: w, art: 'iron' }));
  for (const a of [-1.05, -0.52, 0, 0.52, 1.05]) strip({ name: 'stave', pts: Array.from({ length: 12 }, (_, i) => at(-0.985 + (1.98 * i) / 11, a, 5)), w: 19, h: 5, out: outer, bone: w, art: 'iron' });
  strip({ name: 'rim', pts: [...Array.from({ length: 12 }, (_, i) => at(0.985 - (1.97 * i) / 11, -H, 4)), ...Array.from({ length: 12 }, (_, i) => at(-0.985 + (1.97 * i) / 11, H, 4))], w: 34, h: 9, out: outer, bone: w, art: 'iron' });
  for (const a of [-1.05, -0.52, 0.52, 1.05]) main.push(bar({ name: 'horn', pts: [at(-0.93, a, 2), at(-0.98, a, 40)], r: [8, 7], n: 4, bone: 'cage', art: stuff('iron', 60) }));
  // what he carries in it
  add({ name: 'sacks', box: [-128, 128, 415, 740, 880, 1080], cell: 9, tris: 620, skin: 'cage', art: stuff('sack', 60), prims: [
    ...[[0, 520, 985, 104, 76, 62], [-52, 640, 960, 62, 62, 60], [50, 650, 965, 62, 58, 58], [0, 690, 985, 90, 40, 60]].map(([x, y, z, a, b, c], i) => form((X, Y, Z) => (hypot((X - x) / a, (Y - y) / b, (Z - z) / c) - 1) * min(a, b, c) + 2.5 * sin(X * 0.14 + i) * sin(Y * 0.12), { k: 0.012 })),
  ] });
  // straps round his arms that hold it
  for (const s of SIDES) strip({ name: 'strap', pts: curve([[96, 470, 1040], [100, 440, 1110], [104, 462, 1190], [106, 540, 1236], [105, 640, 1238]], 4).map((p) => [s * p[0], p[1], p[2]]), w: 27, h: 7, out: (p) => [0, (p[1] - 560) * 0.4, p[2] - 1090], bone: 'torso', art: (x, y, z, n, as) => (z > 1212 ? same('front', [C + s * 100 + (abs(x) - 105) * 0.9, clamp(y, 492, 638)]) : stuff('hide', 60)(x, y, z, n)) });
  for (const s of SIDES) main.push(chain({ name: 'chain', pts: [[s * 100, 640, 1240], [s * 101, 690, 1238], [s * 100, 772, 1236]], l: 22, bone: () => ({ torso: 1 }), art: stuff('iron', 60) }));
  main.push(chain({ name: 'chain', pts: curve([[-50, 838, 1226], [-30, 868, 1236], [8, 896, 1242], [44, 890, 1238], [66, 858, 1230], [84, 836, 1220]], 3), l: 22, bone: () => ({ hips: 0.5, front: 0.5 }), art: stuff('iron', 60) }));
  main.push(chain({ name: 'chain', pts: [[-52, 838, 1228], [-54, 890, 1240], [-54, 962, 1246]], l: 22, bone: () => ({ hips: 0.3, front: 0.7 }), art: stuff('iron', 60) }));

  /* ---------- candles ---------- */
  const wax = (x, y, z, o) => candle({ at: [x, y, z], bone: 'torso', ...o });
  [[0, 440, 1288, 62, 15], [-34, 442, 1262, 38, 11], [38, 446, 1256, 30, 10], [4, 438, 1322, 30, 10]].forEach(([x, y, z, h, r], i) => wax(x, y, z, { h, r, bone: 'head', seed: i + 1, drips: 4, run: 62, away: i === 0 ? [0, 0, 1] : undefined }));
  [[-12, 354, 1020, 58, 16, 'cage'], [-40, 362, 1044, 30, 11, 'cage'], [34, 362, 1006, 36, 11, 'cage'], [78, 392, 1040, 40, 12, 'cage'], [-120, 432, 1050, 42, 13, 'cage'], [118, 440, 1012, 38, 12, 'cage'], [-58, 470, 898, 40, 12, 'cage'], [70, 462, 896, 40, 12, 'cage'], [-92, 598, 872, 48, 13, 'cage'], [-64, 606, 866, 28, 10, 'cage']].forEach(([x, y, z, h, r, bone], i) => wax(x, y, z, { h, r, bone, seed: i + 11, drips: 3, run: 42 }));
  for (const s of SIDES) [[182, 512, 1098, 40, 13], [156, 512, 1128, 28, 11]].forEach(([q, y, z, h, r], i) => wax(s * q, y - 38, z, { h, r, bone: 'sh' + LR(s), seed: 31 + i + s, drips: 5, run: 70, away: [s, 0, 0.3] }));

  /* ---------- lanterns, sacks and a pouch ---------- */
  lantern({ at: [-104, 742, 905], h: 150, r: 38, n: 6, bone: 'lamp1' });
  main.push(chain({ name: 'chain', pts: [[-104, 712, 912], [-104, 752, 905]], l: 18, bone: () => ({ cage: 1 }), art: stuff('iron', 60) }));
  lantern({ at: [-60, 612, 838], h: 104, r: 24, n: 6, bone: 'lamp2' });
  lantern({ at: [-88, 788, 1226], h: 84, r: 25, n: 6, bone: 'hips' });
  add({ name: 'pouch', box: [108, 200, 775, 905, 1050, 1160], cell: 5, tris: 260, skin: () => two('hips', 'skL', 0.4), art: (x, y, z, n, as) => ({ f: as.f, s: [z - 1105 + 1012, y], b: [B - 130, clamp(y, 805, 895)] }), prims: [form((x, y, z) => { const a = max(abs(x - 158) - 28, 0), b = max(abs(y - 846) - 36, 0), c = max(abs(z - 1105) - 34, 0); return hypot(a, b, c) - 11 - 3 * step(850, 842, y); })] });
  add({ name: 'sacks', box: [40, 200, 760, 925, 900, 1010], cell: 6, tris: 420, skin: () => two('hips', 'skL', 0.4), art: (x, y, z, n, as) => ({ f: as.b, view: 'back', s: [B + clamp(x, 60, 180), y], sv: 'back', b: as.b }), prims: [[86, 838, 962, 32, 48, 30], [144, 856, 968, 38, 58, 34]].map(([a, b, c, u, v, w2]) => form((x, y, z) => min((hypot((x - a) / u, (y - b) / v, (z - c) / w2) - 1) * w2, max(hypot(x - a, z - c) - 10 - 0.2 * max(0, b - v - y), abs(y - b + v + 6) - 14)))) });

  /* ---------- the vat: its picture is 630 wide, its middle at x 2368, y 1010 there; ours is smaller ---------- */
  const [GX, GY, GZ] = rig.gear, k = 0.5, turned = (y) => GY + (y - 1000) * k, prof = [[738, 236], [736, 244], [748, 246], [774, 238], [786, 220], [815, 216], [832, 226], [846, 222], [880, 246], [940, 274], [1005, 300], [1016, 304], [1024, 300], [1060, 298], [1068, 304], [1078, 298], [1130, 284], [1190, 244], [1240, 180], [1280, 100], [1296, 0]];
  const pot = (x, y, z) => { const u = (x - GX) / k, a = atan2(z - GZ, x - GX); return same('vat', [2368 + clamp(hypot(x - GX, z - GZ) / k * cos(a), -296, 296) * 0.985, clamp((y - GY) / k + 1000, 760, 1290) + 26 * sin(a) * step(1120, 1000, (y - GY) / k + 1000)], { shine: 0.35 }); };
  main.push(lathe({ name: 'vat', o: [GX, turned(1000), GZ], dir: [0, 1, 0], n: 30, bone: 'gear', art: pot, profile: prof.map(([y, r]) => [(y - 1000) * k, r * k]) }));
  main.push(lathe({ name: 'inside', o: [GX, turned(1000), GZ], dir: [0, 1, 0], n: 20, bone: 'gear', art: stuff('brass', 60), profile: [[850, 196], [760, 200], [736, 210], [736, 238]].map(([y, r]) => [(y - 1000) * k, r * k]) }));
  main.push(cloth({ name: 'tallow', nu: 4, nv: 20, cut: false, out: 1, P: (u, v) => { const a = v * 2 * PI, r = 202 * k * mix(0.03, 1, u); return [GX + r * cos(a), turned(772) - 5 * bump(u, 0.3) + 1.5 * sin(a * 3) * u, GZ + r * sin(a)]; }, bone: () => ({ lid: 1 }), art: stuff('wax', 60, 0.6) }));
  for (const s of SIDES) {
    main.push(bar({ name: 'ring', pts: S.hoop([GX + s * 146, turned(905), GZ], [s * 0.35, 0, 1], 26, 12), r: 5, n: 5, close: true, bone: 'gear', art: stuff('brass', 60) }));
    main.push(bar({ name: 'lug', pts: [[GX + s * 118, turned(850), GZ], [GX + s * 140, turned(846), GZ], [GX + s * 146, turned(862), GZ]], r: 8, n: 5, bone: 'gear', art: stuff('brass', 60) }));
  }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + PI / 6, e = (r, y) => [GX + r * k * cos(a), turned(y), GZ + r * k * sin(a)]; main.push(bar({ name: 'leg', pts: [e(196, 1225), e(214, 1262), e(206, 1300), e(226, 1326)], r: [17, 13, 8, 10], n: 6, bone: 'gear', art: stuff('brass', 60) })); }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'porter', make, { shadow: 900 });
