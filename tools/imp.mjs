// The Clapper Imp of the Choir Stair, after its turnaround: a grinning porcelain puppet with trumpets for ears, clockwork at its waist, and a brass bell
// on a cord. Run tools/pages.py imp first. Writes js/mesh/foe_imp.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold, HOT } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar } = S, { main, glow, add, same, stuff, hand, skirt, sway, reach, lit } = kit(S), C = rig.front, B = rig.back, T = 'torso', gold = stuff('gold', 60), dark = stuff('dark', 40), bone = stuff('bone', 50), shiny = (x, y, z, n, as) => ({ ...as, shine: 0.4 });

  /* ---------- body ---------- */
  const chest = loft([[468, 0, 70, 1246, 1352], [500, 0, 106, 1232, 1384], [570, 0, 126, 1226, 1410], [640, 0, 128, 1230, 1414], [690, 0, 114, 1238, 1404], [720, 0, 104, 1246, 1396]], { fat: 2.3 });
  add({ name: 'chest', box: [-142, 142, 464, 724, 1212, 1430], cell: 6, tris: 900, skin: T, art: (x, y, z, n, as) => ({ f: [C + clamp(x, -120, 120), max(y, 555)], s: [clamp(z, 1330, 1406), clamp(y, 560, 700)], b: [B - clamp(abs(x), 62, 112), clamp(y, 640, 690)], shine: 0.4 }), prims: [form((x, y, z) => { const f = step(1300, 1370, z), a = abs(x); return max(chest(a, y, z) - 5 * bump(a - 58, 62) * step(560, 590, y) * step(622, 606, y - 0.18 * abs(a - 60)) * f, 470 - y, y - mix(704, 712 - 64 * max(0, 1 - (a / 88) ** 2), f)); })] });
  const guts = loft([[620, 0, 66, 1268, 1376], [700, 0, 74, 1262, 1380], [800, 0, 82, 1256, 1384]], { fat: 2.2 });
  add({ name: 'guts', box: [-94, 94, 620, 800, 1246, 1396], cell: 6, tris: 360, skin: (x, y) => two('hips', T, step(790, 715, y)), art: (x, y, z, n, as) => ({ f: as.f, s: [clamp(z, 1330, 1392), max(y, 708)], b: [as.b[0], max(y, 690)], shine: 0.3 }), prims: [form((x, y, z) => max(guts(abs(x), y, z) + 3 * sin(y * 0.3) + 4 * sin(x * 0.17), 622 - y, y - 798))] });
  main.push(lathe({ name: 'gear', o: [0, 674, 1376], dir: [0, 0, 1], n: 18, bone: T, profile: [[0, 0], [1, 47], [10, 47], [11, 38], [12, 24], [18, 22], [22, 10], [23, 0]], art: (x, y, z, n, as) => same('front', as.f, { shine: 0.5 }) }));
  main.push(lathe({ name: 'neck', o: [0, 392, 1306], dir: [0, 1, 0.05], n: 10, bone: () => two('head', T, 0.5), profile: [[0, 40], [26, 42], [28, 34], [48, 34], [50, 44], [62, 44], [64, 36], [90, 40]], art: gold }));

  /* ---------- head ---------- */
  const skull = loft([[205, 0, 14, 1292, 1366], [218, 0, 50, 1256, 1400], [240, 0, 76, 1232, 1420], [280, 0, 96, 1212, 1436], [330, 0, 104, 1208, 1443], [370, 0, 102, 1216, 1444], [405, 0, 88, 1234, 1442], [440, 0, 62, 1290, 1434], [462, 0, 34, 1340, 1424], [472, 0, 16, 1370, 1410]], { soft: 5 });
  add({ name: 'head', box: [-112, 112, 200, 478, 1198, 1466], cell: 4.8, tris: 1500, skin: 'head', art: (x, y, z, n, as) => (n[1] > 0.72 ? same('front', [C + x * 0.9, 262 + 0.4 * (z - 1330)], { shine: 0.45 }) : n[1] < -0.8 && z < 1400 ? dark(x, y, z, n) : { f: [C + clamp(x, -98, 98), clamp(y, 212, 464)], s: [clamp(z, 1370 - 150 * step(300, 360, y), 1448), clamp(y, 215, 462)], b: [B - clamp(x, -94, 94), clamp(y, 212, 392)], shine: 0.45 }), prims: [
    form((x, y, z) => { const a = abs(x), mouth = max((hypot(x / 44, (y - 398) / 46) - 1) * 40, 401 - 0.006 * x * x - y); return max(skull(a, y, z) - 6 * bump(a - 54, 34) * bump(y - 392, 34) * step(1390, 1430, z), 206 + 0.005 * x * x - y, y - 472, y - mix(398, 480, step(1262, 1330, z)), -max(mouth, 1424 - z)) + 5 * bump(a - 47, 27) * bump(y - 346, 17) * step(1405, 1425, z); }),
    form((x, y, z) => (hypot(x / (9 + 0.16 * max(0, y - 360)), (y - 374) / 17, (z - 1444) / 14) - 1) * 9, { k: 0.012 }),
    form((x, y, z) => (hypot((abs(x) - 47) / 21, (y - 347) / 13, (z - 1420) / 16) - 1) * 13, { k: 0.004 }),
  ] });
  for (const s of SIDES) {
    lit((v, t) => { const n = 9, o = v([s * 47, 347, 1441], HOT, 'head'), g = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return v([s * (47 + 17 * cos(a)), 347 + 9.5 * sin(a), 1436 - 4 * cos(a)], HOT.map((e) => e * 0.55), 'head'); }); for (let i = 0; i < n; i++) { t(o, g[i], g[(i + 1) % n]); t(o, g[(i + 1) % n], g[i]); } }, 'eye');
    // a trumpet for an ear, and the spike that stands out of it
    const d = [s * 0.955, -0.274, -0.11], o = [s * 88, 299, 1286], horn = (x, y, z, n, as) => (n[0] * s > 0.45 ? { f: as.f, b: as.b, s: [1264 + (z - 1266) * 0.97, 240 + (y - 247) * 0.97], shine: 0.45 } : { f: as.f, b: as.b, s: gold(x, y, z, n).f, sv: 'gold', shine: 0.45 });
    main.push(lathe({ name: 'horn', o, dir: d, n: 20, bone: 'head', art: horn, profile: [[0, 46], [12, 50], [20, 50], [24, 41], [40, 38], [44, 43], [50, 43], [54, 36], [74, 36], [78, 42], [84, 42], [88, 38], [114, 44], [140, 58], [160, 78], [174, 104], [181, 108], [184, 104], [172, 84], [152, 54], [118, 30], [96, 0]] }));
    main.push(lathe({ name: 'spike', o, dir: [s * 0.93, -0.36, -0.13], n: 7, bone: 'head', art: gold, profile: [[96, 11], [214, 9], [226, 14], [234, 23], [240, 22], [300, 0]] }));
  }

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), [EX, EY, EZ] = rig.arm[1];
    main.push(lathe({ name: 'socket', o: [s * 118, 540, 1272], dir: [s, 0.1, 0], n: 12, bone: T, profile: [[0, 40], [20, 42], [22, 34], [50, 34]], art: gold }));
    add({ name: 'pauldron', side: s, box: [116, 226, 470, 592, 1196, 1340], cell: 4.8, tris: 520, skin: () => two(T, 'ua' + n, 0.6), art: shiny, prims: [form((q, y, z) => max(abs((hypot((q - 168) / 50, min(0, y - 540) / 62, max(0, y - 540) / 130, (z - 1268) / 60) - 1) * 54) - 5, y - 556 - 0.42 * max(0, q - 160) + 0.12 * abs(z - 1268), 122 - q), { side: s })] });
    const lay = (rows, wide = 1.12) => (x, y, z) => { const r = line(rows, y); return max((hypot(x / r, z / (r * wide)) - 1) * r, rows[0][0] - y, y - rows.at(-1)[0]); };
    add({ name: 'upper', side: s, box: [140, 290, 545, 690, 1190, 1330], cell: 4.8, tris: 380, skin: 'ua' + n, art: (x, y, z, nn, as) => ({ ...as, s: [z, clamp(y, 590, 670)], shine: 0.4 }), prims: [along('ua' + n, lay([[24, 28], [46, 36], [90, 38], [134, 40], [140, 36]]))] });
    main.push(lathe({ name: 'elbow', o: [s * (EX - 36), EY - 4, EZ], dir: [s * 0.92, 0.4, 0], n: 12, bone: 'la' + n, art: gold, profile: [[0, 0], [1, 22], [10, 28], [18, 28], [20, 22], [54, 22], [56, 28], [68, 28], [74, 22], [75, 0]] }));
    add({ name: 'fore', side: s, box: [215, 385, 680, 868, 1200, 1370], cell: 4.6, tris: 560, skin: 'la' + n, art: (x, y, z, nn, as) => ({ ...as, s: [z, clamp(y, 712, 845)], shine: 0.4 }), prims: [along('la' + n, lay([[18, 38], [50, 46], [90, 42], [140, 33], [166, 30], [174, 35], [184, 34]]))] });
    main.push(lathe({ name: 'wrist', o: [s * 336, 836, 1310], dir: [s * 0.52, 0.8, 0.38], n: 8, bone: 'la' + n, art: gold, profile: [[0, 20], [14, 21], [16, 25], [26, 25], [28, 20], [44, 20]] }));
    hand({ s, palm: [[360, 868, 1334], [378, 926, 1346]], w: 40, t: 18, r: 11.5, tris: 820, claw: 0.72, cell: 4, art: (x, y, z, nn, as) => (nn[0] * s < -0.3 ? gold(x, y, z, nn) : { ...as, shine: 0.4 }), fingers: [
      [[384, 928, 1384], [392, 970, 1392], [380, 1018, 1398]], [[388, 932, 1358], [398, 982, 1364], [382, 1038, 1370]], [[386, 932, 1334], [396, 980, 1336], [380, 1036, 1338]], [[380, 924, 1314], [386, 966, 1312], [372, 1012, 1312]], [[342, 872, 1366], [328, 906, 1380], [322, 936, 1384], [324, 962, 1382]]] });
  }

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), [KQ, KY, KZ] = rig.leg[1], [AQ, AY, AZ] = rig.leg[2], side = (f, b) => (x, y, z, nn, as) => ({ f: f ? [as.f[0], clamp(y, f[0], f[1])] : as.f, s: [z, f ? clamp(y, f[2], f[1]) : y], b: [as.b[0], b ? max(y, b) : y], shine: 0.4 });
    add({ name: 'thigh', side: s, box: [22, 176, 880, 1122, 1244, 1390], cell: 6, tris: 440, skin: 'th' + n, art: (x, y, z, nn, as) => ({ f: [as.f[0], clamp(y, 940, 1100)], s: [z, clamp(y, 1050, 1095)], b: bone(x, y, z, nn).f, bv: 'bone', shine: 0.4 }), prims: [form((q, y, z) => max(loft([[880, 88, 40, 1270, 1356], [930, 104, 50, 1262, 1366], [1010, 112, 47, 1262, 1374], [1080, 116, 46, 1276, 1372], [1120, 118, 44, 1284, 1368]])(q, y, z), 884 - y, y - 1112 - 6 * step(20, 40, abs(q - 118))), { side: s })] });
    main.push(lathe({ name: 'knee', o: [s * (KQ - 46), KY, KZ - 6], dir: [s, 0, 0], n: 14, bone: 'sn' + n, art: (x, y, z, nn) => (abs(nn[0]) > 0.6 ? same('side', [1305 + (z - KZ + 6), 1134 + (y - KY)], { shine: 0.5 }) : gold(x, y, z, nn)), profile: [[0, 0], [1, 24], [8, 29], [16, 29], [18, 24], [76, 24], [78, 29], [88, 29], [94, 24], [95, 0]] }));
    add({ name: 'cap', side: s, box: [82, 160, 1096, 1184, 1310, 1384], cell: 4.6, tris: 220, skin: 'sn' + n, art: shiny, prims: [form((q, y, z) => (hypot((q - 121) / 33, (y - 1138) / 37, (z - 1338) / 38) - 1) * 34 + 0.12 * abs(q - 121), { side: s })] });
    const sh = loft([[1156, 124, 44, 1240, 1352], [1200, 124, 45, 1234, 1338], [1250, 127, 36, 1240, 1324], [1300, 130, 28, 1248, 1308], [1340, 132, 34, 1232, 1312], [1356, 132, 36, 1228, 1314]]);
    add({ name: 'shin', side: s, box: [70, 180, 1150, 1360, 1218, 1366], cell: 4.8, tris: 620, skin: 'sn' + n, art: side(), prims: [form((q, y, z) => max(sh(q, y, z), 1164 - y - 0.008 * (q - 124) ** 2, y - 1354), { side: s })] });
    main.push(lathe({ name: 'ankle', o: [s * (AQ - 34), AY + 6, AZ], dir: [s, 0, 0], n: 12, bone: 'ft' + n, art: (x, y, z, nn) => (abs(nn[0]) > 0.6 ? same('side', [1258 + (z - AZ), 1385 + (y - AY - 6)], { shine: 0.5 }) : gold(x, y, z, nn)), profile: [[0, 0], [1, 20], [8, 24], [14, 24], [16, 19], [52, 19], [54, 24], [62, 24], [68, 20], [69, 0]] }));
    main.push(foot({ s, e: 0.98, turn: 0.24, tris: 720, heel: 36, ball: 14, high: [[-60, 58], [-20, 72], [20, 66], [70, 42], [110, 24]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? gold(x, y, z, nn) : { f: [as.f[0], min(y, 1448)], s: [z, min(y, 1448)], b: [as.b[0], min(y, 1446)], shine: 0.4 }) }));
    for (const u of [-32, -8, 16, 38]) { const c = cos(0.24), i = sin(0.24), P = (a, h, w) => [s * (AQ + a * c + w * i), 1456 - h, AZ - a * i + w * c], l = 164 - 0.4 * abs(u + 12); main.push(bar({ name: 'claw', pts: [P(u, 14, l - 18), P(u * 1.05, 18, l + 4), P(u * 1.1, 12, l + 20), P(u * 1.15, 1, l + 34)], r: [11, 10, 7, 0.6], n: 5, bone: 'ft' + n, art: gold })); }
  }

  /* ---------- cape, loincloth, cords and bells ---------- */
  const mantle = loft([[424, 0, 58, 1238, 1372], [450, 0, 100, 1204, 1386], [480, 0, 146, 1186, 1398], [540, 0, 166, 1170, 1416], [640, 0, 176, 1156, 1424], [760, 0, 186, 1140, 1424]], { fat: 2.7, soft: 4 }), hem = (e) => line([[0, 584], [0.22, 548], [0.42, 498], [0.52, 520], [0.6, 742], [1, 748]], e);
  main.push(cloth({ name: 'cape', nu: 9, nv: 40, out: 1, P: (u, v) => { const e = min(v, 1 - v) * 2, a = v * 2 * PI, y = mix(428, hem(e), u), r = reach(mantle, a, y, 1300) + 5 * step(0.2, 0.7, u) * sin(a * 9) + 3 * sin(u * 9 + 2 * cos(a)); return [r * sin(a), y - 10 * bump(u, 0.3) * (1 - e), 1300 + r * cos(a)]; },
    bone: (u, v) => { const e = min(v, 1 - v) * 2, y = mix(428, hem(e), u), c = step(0.5, 0.75, e) * step(480, 600, y), d = step(0.5, 0.75, e) * step(600, 740, y); return { [T]: 1 - c, cape: c * (1 - d), train: c * d }; },
    art: (x, y, z, n, as) => (z > 1300 ? same('capeF', as.f) : same('capeB', as.b)) }));
  const kilt = loft([[780, 0, 112, 1214, 1394], [830, 0, 132, 1204, 1408], [900, 0, 158, 1194, 1410], [1000, 0, 196, 1186, 1412], [1100, 0, 224, 1178, 1410], [1225, 0, 240, 1174, 1402]], { fat: 2.1 });
  skirt({ y0: 780, y1: 1220, R: (a, y) => reach(kilt, a, y, 1306), zc: 1306, nu: 10, nv: 44, bone: sway(0.14), views: ['skirtF', 'skirtS', 'skirtB'], fold: 7 });
  const cord = (pts, r, b, close) => main.push(bar({ name: 'cord', pts, r, n: 5, close, bone: b, art: (x, y, z) => same('cord', [2496 + clamp(x * 0.1, -10, 10), 348 + fold(1.2 * (atan2(x, z - 1306) * 120 + y), 0, 500)]) }));
  for (const [y0, t, r] of [[806, 9, 9], [832, -7, 9]]) cord(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 2 * PI, y = y0 + t * cos(a + 0.6); return [(reach(kilt, a, y, 1306) + 7) * sin(a), y, 1306 + (reach(kilt, a, y, 1306) + 7) * cos(a)]; }), r, 'hips', true);
  main.push(lathe({ name: 'knot', o: [44, 816, 1420], dir: [0, 1, 0], n: 6, bone: 'hips', profile: [[0, 0], [4, 12], [16, 15], [26, 10], [30, 0]], art: (x, y) => same('cord', [2496, 400 + y - 816]) }));
  cord([[40, 834, 1422], [36, 880, 1424], [38, 922, 1424]], 7.5, (t) => two('hips', 'front', t)); cord([[38, 922, 1424], [40, 932, 1424], [42, 976, 1424]], [10, 10, 14], 'front');
  const chime = ([x, y, z], r, b) => main.push(lathe({ name: 'chime', o: [x, y, z], dir: [0, 1, 0], n: 9, bone: b, art: gold, profile: [[-0.5, 0.1], [0, 0.14], [0.02, 0.4], [0.2, 0.56], [0.9, 0.66], [1.3, 0.86], [1.5, 1], [1.56, 0.92], [1.3, 0.6], [1.5, 0.3], [1.75, 0.2], [1.85, 0]].map(([a, q]) => [a * r, q * r]) }));
  chime([178, 748, 1160], 27, 'train'); chime([-147, 700, 1176], 20, 'train'); chime([72, 530, 1416], 20, T); chime([158, 838, 1376], 28, 'hips'); chime([74, 838, 1196], 28, 'hips'); chime([162, 846, 1240], 28, 'hips');
  main.push(lathe({ name: 'medal', o: [80, 512, 1404], dir: [0.3, 0, 1], n: 14, bone: T, profile: [[0, 17], [7, 17], [9, 13], [7, 11], [9, 0]], art: (x, y, z, n, as) => same('front', as.f, { shine: 0.5 }) }));

  /* ---------- the bell and its cord: straight down from the grip; js/locals_night.js swings it ---------- */
  const [GX, GY, GZ] = rig.gear, L = ['gear', 'r1', 'r2', 'r3', 'bell'], LY = 560;
  main.push(bar({ name: 'rope', pts: Array.from({ length: 21 }, (_, i) => [GX, GY - 40 + (i / 20) * (LY + 48), GZ]), r: 9.5, n: 6, bone: (t) => { const u = clamp((t * (LY + 48) - 40) / LY) * 4, k = min(3, Math.floor(u)); return two(L[k], L[k + 1], u - k); }, art: (x, y, z) => same('cord', [2496 + (x - GX), 348 + fold((y - GY) * 0.9, 0, 500)]) }));
  main.push(bar({ name: 'rope', pts: [[GX, GY - 40, GZ], [GX + 6, GY - 62, GZ + 4], [GX + 20, GY - 74, GZ + 6]], r: [9, 11, 14], n: 5, bone: 'gear', art: (x, y) => same('cord', [2496, 380 + y - GY]) }));
  const k = 0.8, by = GY + LY, bell = (x, y, z, n) => same('bell', [2492 + clamp((abs(n[2]) > abs(n[0]) ? x - GX : z - GZ) / k, -128, 128), clamp(972 + (y - by) / k, 966, 1412)], { shine: 0.5 });
  main.push(bar({ name: 'ring', pts: S.hoop([GX, by + 30 * k, GZ], [0, 0, 1], 34 * k, 14), r: 8.5 * k, n: 6, close: true, bone: 'bell', art: bell }));
  main.push(lathe({ name: 'bell', o: [GX, by, GZ], dir: [0, 1, 0], n: 22, bone: 'bell', art: bell, profile: [[50, 0], [52, 17], [82, 18], [84, 30], [92, 50], [108, 68], [120, 74], [126, 72], [132, 78], [180, 84], [230, 92], [270, 108], [290, 126], [300, 132], [312, 132], [320, 122], [350, 112], [380, 92], [400, 66], [412, 40], [414, 18], [424, 22], [436, 22], [446, 12], [448, 0]].map(([a, r]) => [a * k, r * k]) }));
  return { main, glow };
}
await sculptLocal(import.meta.url, 'imp', make, { shadow: 900 });
