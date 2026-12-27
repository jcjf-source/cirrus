// The Wick Runner of the Thousand Lamps, after his turnaround: a starved man in black rags and a brass mask, with a drum of black wick strapped to his
// back and a lighter in his hand. Run tools/pages.py wickrunner first. Writes js/mesh/foe_wickrunner.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, smax, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar, sil, lum } = S, { main, glow, add, same, stuff, candle, strip, hand, skirt, sway, reach, flame } = kit(S), C = rig.front, B = rig.back;
  const rag = (x, w, l) => l * abs((((x / w) % 1) + 1) % 1 - 0.5) * 2 + 0.5 * l * sin(x * 0.31);

  /* ---------- trunk ---------- */
  const body = loft([[384, 0, 40, 1350, 1440], [405, 0, 108, 1318, 1460], [440, 0, 136, 1290, 1474], [500, 0, 134, 1276, 1486], [600, 0, 126, 1270, 1492], [680, 0, 118, 1276, 1482], [730, 0, 118, 1278, 1474], [860, 0, 126, 1280, 1470]], { fat: 2.2 });
  add({ name: 'trunk', box: [-145, 145, 380, 860, 1260, 1500], cell: 6.5, tris: 900, skin: (x, y) => two('hips', 'torso', step(770, 700, y)), art: (x, y, z, n, as) => (n[1] > 0.7 ? stuff('cloth', 110)(x, y, z, n) : { f: [C + clamp(x, -116, 116), max(y, 420)], s: as.s, sv: 'flank', b: [B + clamp(x, -112, 112), clamp(y, 570, 690)] }), prims: [form((x, y, z) => max(body(abs(x), y, z) - 3 * sin(y * 0.09 + x * 0.04) * step(620, 660, y), 386 + 0.0012 * x * x - y, y - 858))] });
  const belt = loft([[700, 0, 124, 1270, 1482], [790, 0, 130, 1264, 1486]], { fat: 2.2 });
  for (const [t, y0] of [[0.13, 742], [-0.1, 728]]) add({ name: 'belt', box: [-140, 140, 690, 800, 1252, 1500], cell: 4.4, tris: 420, skin: 'hips', art: (x, y, z, n, as) => ({ f: as.f, s: [fold(z, 1275, 1330), clamp(y, 712, 735)], b: [B + clamp(x, -112, 112), y] }), prims: [form((x, y, z) => max(abs(belt(abs(x), y, z) + (t > 0 ? -5 : 0)) - 5, abs(y - y0 - t * -x) - 17))] });

  /* ---------- hood and mask ---------- */
  const hood = loft([[181, 0, 8, 1440, 1500], [190, 0, 30, 1418, 1528], [210, 0, 52, 1402, 1548], [240, 0, 70, 1396, 1566], [290, 0, 82, 1396, 1576], [340, 0, 88, 1392, 1572], [390, 0, 92, 1380, 1560], [440, 0, 104, 1362, 1530], [500, 0, 118, 1340, 1512]], { soft: 5 }),
    hole = (x, y) => (hypot(x / 67, (y - 312) / (y < 312 ? 96 : 104)) - 1) * 67;
  add({ name: 'hood', box: [-126, 126, 178, 560, 1330, 1590], cell: 4.6, tris: 1500, skin: (x, y, z) => two('torso', 'head', step(470, 350, y)), art: (x, y, z, n, as) => ({ ...as, b: y > 255 ? stuff('cloth', 110)(x, y, z, n).b : as.b, bv: y > 255 ? 'cloth' : 'back', tag: y > 255 && n[2] < 0 }), prims: [form((x, y, z) => {
    const hem = 478 + 50 * bump(x + 10, 46) * step(1430, 1500, z) - 0.2 * abs(x) + rag(x, 27, 14);
    return max(178 + 0.006 * x * x + 0.004 * (z - 1475) ** 2 - y, abs(hood(abs(x), y, z) + 5 + 5 * sin((y + 0.0035 * x * x) * 0.13) * step(385, 420, y)) - 5.5, y - hem, -max(hole(x, y), 1490 - z));
  })] });
  add({ name: 'dark', box: [-80, 80, 200, 440, 1400, 1550], cell: 10, tris: 120, skin: 'head', art: (x, y) => same('front', [C + 0.2 * x, 400]), prims: [form((x, y, z) => (hypot(x / 74, (y - 315) / 110, (z - 1470) / 74) - 1) * 74)] });
  const mask = loft([[222, 0, 16, 1520, 1566], [235, 0, 40, 1505, 1580], [270, 0, 56, 1500, 1590], [310, 0, 58, 1500, 1592], [350, 0, 50, 1505, 1592], [385, 0, 32, 1520, 1590], [402, 0, 14, 1545, 1584]], { soft: 5 });
  add({ name: 'mask', box: [-62, 62, 218, 408, 1500, 1608], cell: 3.2, tris: 900, skin: 'head', art: (x, y, z, n, as) => ({ ...as, s: [max(z, 1552), y], shine: 0.35 }), prims: [form((x, y, z) => max(mask(abs(x), y, z), 1532 - z, 220 + 0.012 * x * x - y, y - 406) + 9 * step(0.17, 0.08, lum('front', C + x, y)) * step(1550, 1570, z)), form((x, y, z) => (hypot(x / (5 + 0.13 * max(0, y - 290)), (y - 312) / 27, (z - 1588 - 0.3 * (y - 300)) / 13) - 1) * 6, { k: 0.01 })] });

  /* ---------- straps ---------- */
  for (const s of SIDES) strip({ name: 'strap', pts: curve([[116, 300, 1258], [116, 330, 1300], [117, 376, 1390], [118, 400, 1452], [120, 470, 1486], [128, 560, 1470], [132, 620, 1400], [122, 640, 1290], [118, 640, 1262]], 4).map((p) => [s * p[0], p[1], p[2]]), w: 30, h: 8, out: (p) => [p[1] > 600 ? p[0] : 0, p[1] - 520, p[2] - 1375], bone: 'torso', art: (x, y, z, n, as) => (z > 1440 && y > 380 ? same('front', [C + s * 121 + (abs(x) - 119) * 0.9, clamp(y, 310, 640)]) : stuff('hide')(x, y, z, n)) });
  for (const [a, b] of [[[-116, 630], [100, 470]], [[8, 540], [122, 640]]]) strip({ name: 'strap', pts: Array.from({ length: 9 }, (_, i) => { const x = mix(a[0], b[0], i / 8), y = mix(a[1], b[1], i / 8), t = atan2(x, 100), r = reach(body, t, y, 1375) + 3; return [r * sin(t), y, 1375 + r * cos(t)]; }), w: 27, h: 7, out: (p) => [p[0], 0, p[2] - 1375], bone: 'torso', art: (x, y, z, n, as) => same('front', as.f) });
  // the frame that holds the drum
  for (const s of SIDES) strip({ name: 'post', pts: [[s * 100, 300, 1282], [s * 100, 480, 1282], [s * 98, 680, 1240]], w: 30, h: 12, out: () => [0, 0, -1], bone: 'torso', art: 'hide' });
  strip({ name: 'post', pts: [[-104, 652, 1250], [104, 652, 1250]], w: 24, h: 8, out: () => [0, 0, -1], bone: 'torso', art: 'hide' });

  /* ---------- the drum ---------- */
  const [, SY, SZ] = rig.more.spool, coils = 19, W = 236, prof = [[-W, 60]];
  for (let i = 0; i < coils; i++) { const x = -W + ((i + 0.5) / coils) * 2 * W, h = W / coils; prof.push([x - h * 0.96, 138], [x - h * 0.45, 149], [x + h * 0.45, 149], [x + h * 0.96, 138]); }
  prof.push([W, 60]);
  main.push(lathe({ name: 'wick', o: [0, SY, SZ], dir: [1, 0, 0], n: 14, bone: 'spool', profile: prof, art: (x, y, z) => { const a = atan2(z - SZ, y - SY); return same('back', [B + fold(x + 12 * a, -206, -142), 268 + fold(a * 170, 6, 262)]); } }));
  for (const s of SIDES) {
    main.push(lathe({ name: 'flange', o: [s * 240, SY, SZ], dir: [s, 0, 0], n: 28, bone: 'spool', profile: [[0, 130], [0, 176], [4, 180], [46, 180], [52, 174], [52, 156], [45, 153], [45, 60]], art: (x, y, z, n) => (abs(n[0]) > 0.6 ? same('side', [SZ + (z - SZ) * 0.96, SY + (y - SY) * 0.96], { tag: 1 }) : same('back', [B - s * 266 + (abs(x) - 266) * 0.8, 397 + 150 * sin(3 * atan2(z - SZ, y - SY))], { shine: 0.3 })) }));
    main.push(lathe({ name: 'hub', o: [s * 280, SY, SZ], dir: [s, 0, 0], n: 16, bone: 'spool', profile: [[4, 62], [14, 58], [16, 38], [26, 34], [28, 25], [72, 25], [74, 20], [60, 16]], art: (x, y, z) => same('side', [SZ + (z - SZ) * 0.95, SY + (y - SY) * 0.95], { shine: 0.35 }) }));
    for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2, p = (r) => [s * 288, SY + r * sin(a), SZ + r * cos(a)]; strip({ name: 'brace', pts: [p(52), p(136)], w: 26, h: 7, out: () => [s, 0, 0], bone: 'spool', art: (x, y, z) => same('side', [z, y], { shine: 0.2 }) }); }
  }
  // bands round it, and an end of it that hangs down
  for (const [a, b] of [[-104, -104], [104, 104], [-104, 104], [104, -104]]) strip({ name: 'band', pts: Array.from({ length: 11 }, (_, i) => { const t = -0.9 + (i / 10) * (a === b ? 2.9 : 1.9), x = mix(a, b, clamp(i / 10)); return [x, SY - 155 * cos(t), SZ - 155 * sin(t)]; }), w: 27, h: 7, out: (p) => [0, p[1] - SY, p[2] - SZ], bone: 'torso', art: 'hide' });
  main.push(bar({ name: 'end', pts: curve([[-60, 470, 975], [-100, 410, 962], [-113, 440, 958], [-112, 540, 985], [-110, 640, 1010], [-106, 706, 1004]], 4), r: 11, n: 6, bone: (t) => two('torso', 'end', step(0.35, 0.6, t)), art: stuff('rope', 90) }));

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), limb = (rows, wrap = 1e4) => (x, y, z) => { const r = line(rows, y); return max((hypot(x / r, z / (r * 1.14)) - 1) * r - 2.6 * abs(sin(y * 0.17 + x * 0.06)) * step(wrap, wrap + 6, y), rows[0][0] - y, y - rows.at(-1)[0]); };
    add({ name: 'cap', side: s, box: [96, 222, 385, 500, 1310, 1480], cell: 5, tris: 300, skin: () => two('torso', 'sh' + n, 0.6), art: (x, y, z, nn, as) => (nn[1] > 0.6 ? stuff('cloth', 110)(x, y, z, nn) : as), prims: [form((q, y, z) => { const d = (hypot((q - 140) / 60, max(0, 452 - y) / 58, (z - 1394) / 66) - 1) * 58; return max(abs(d) - 4.5, y - 450 - rag(z + q, 24, 16) - 14 * bump(z - 1394, 40), 98 - q); }, { side: s })] });
    add({ name: 'upper', side: s, box: [110, 300, 380, 660, 1320, 1470], cell: 4.6, tris: 560, skin: 'ua' + n, prims: [along('ua' + n, limb([[-10, 34], [20, 44], [60, 43], [110, 35], [160, 32], [205, 33], [222, 28]]))] });
    add({ name: 'band', side: s, box: [160, 280, 480, 620, 1320, 1470], cell: 4.4, tris: 160, skin: 'ua' + n, prims: [along('ua' + n, (x, y, z) => max(abs(hypot(x, z / 1.14) - 38 - 2 * sin(y * 0.5)) - 3, abs(y - 120 - 0.24 * x) - 17))] });
    add({ name: 'fore', side: s, box: [210, 380, 600, 810, 1330, 1500], cell: 4.4, tris: 640, skin: 'la' + n, prims: [along('la' + n, limb([[-8, 28], [24, 36], [60, 37], [110, 32], [160, 26], [192, 24]], 78))] });
    hand({ s, palm: [[338, 795, 1465], [350, 868, 1490]], w: 32, t: 13, r: 8.5, tris: 760, claw: 0.7, art: (x, y, z, nn, as) => (s > 0 ? as : { ...as, s: as.s }), fingers: [[[352, 870, 1512], [352, 905, 1520], [346, 948, 1522]], [[358, 874, 1496], [360, 915, 1502], [352, 962, 1505]], [[358, 872, 1478], [360, 912, 1480], [353, 955, 1482]], [[355, 868, 1463], [357, 900, 1462], [350, 940, 1462]], [[334, 815, 1490], [312, 845, 1510], [300, 880, 1514], [298, 902, 1512]]] });
  }

  /* ---------- skirt, pouches ---------- */
  const R = (a, y) => reach(loft([[750, 0, 126, 1268, 1480], [850, 0, 142, 1256, 1482], [1000, 0, 176, 1246, 1480], [1180, 0, 196, 1232, 1478]], { fat: 2.1 }), a, y, 1378);
  skirt({ y0: 764, y1: 1186, R, zc: 1378, nu: 10, nv: 44, bone: sway(0.12), views: ['skirtF', 'skirtS', 'skirtB'], fold: 6 });
  for (const s of SIDES) add({ name: 'pouch', side: s, box: [110, 200, 730, 870, 1290, 1420], cell: 5, tris: 240, skin: () => two('hips', 'sk' + LR(s), 0.35), art: (x, y, z, n, as) => ({ f: as.f, s: as.s, b: as.b }), prims: [form((q, y, z) => hypot(max(abs(q - 156) - 22, 0), max(abs(y - 798) - 42, 0), max(abs(z - 1355) - 42, 0)) - 11 - 3 * step(815, 806, y), { side: s })] });
  for (const [x, y0, l] of [[-43, 776, 142], [80, 750, 108]]) strip({ name: 'tongue', pts: [0, 0.5, 1].map((u) => [x + 4 * u, y0 + l * u, 1490 + 8 * u]), w: 27, h: 5, out: () => [0, 0, 1], bone: (p, u) => two('hips', 'front', step(0, 0.6, u)), art: (X, y, z, n, as) => same('front', as.f) });

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), own = (x, y, z, nn, as) => ({ f: [C + (s < 0 ? -1 : 1) * abs(x), max(y, 960)], s: [z, max(y, 965)], b: [B - (s < 0 ? -1 : 1) * abs(x), max(y, 1040)] });
    const th = loft([[830, 82, 56, 1310, 1450], [950, 104, 48, 1330, 1448], [1030, 118, 43, 1346, 1442], [1100, 126, 36, 1342, 1434], [1150, 128, 34, 1334, 1410], [1200, 132, 36, 1316, 1398]]), sh = loft([[1170, 133, 44, 1298, 1400], [1220, 134, 42, 1298, 1392], [1280, 135, 36, 1300, 1374], [1350, 135, 30, 1298, 1358], [1400, 135, 34, 1288, 1364], [1420, 136, 36, 1286, 1370]]);
    add({ name: 'thigh', side: s, box: [20, 178, 830, 1200, 1300, 1460], cell: 5.4, tris: 520, skin: (x, y) => two('th' + n, 'sn' + n, step(1080, 1140, y)), art: (x, y, z, nn, as) => (y < 1040 ? stuff('cloth', 110)(x, y, z, nn) : own(x, y, z, nn, as)), prims: [form((q, y, z) => max(th(q, y, z) - 6 * step(1045 + rag(q + z, 24, 8), 1036 + rag(q + z, 24, 8), y) - 5 * bump(y - 1108, 22) * bump(q - 126, 22) * step(1400, 1425, z), y - 1198), { side: s })] });
    add({ name: 'shin', side: s, box: [70, 196, 1160, 1425, 1270, 1420], cell: 4.6, tris: 640, skin: 'sn' + n, art: own, prims: [form((q, y, z) => max(sh(q, y, z) - 9 * step(1228 + rag(q + z, 26, 16), 1216 + rag(q + z, 26, 16), y) - 2.6 * abs(sin(y * 0.1 + q * 0.05)), 1176 + rag(q + z, 31, 5) - y, y - 1418), { side: s })] });
    main.push(foot({ s, e: 0.94, turn: 0.34, tris: 640, heel: 36, ball: 20, high: [[-60, 60], [-20, 72], [30, 60], [90, 38], [130, 24]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? stuff('skin')(x, y, z, nn) : { f: [as.f[0], min(y, 1462)], s: [z, min(y, 1464)], b: [as.b[0], min(y, 1456)] }) }));
  }

  /* ---------- what stands on the drum ---------- */
  const T = 'torso';
  candle({ at: [-163, 240, 1112], h: 62, r: 16, bone: T, seed: 3, drips: 5, run: 40 });
  candle({ at: [96, 242, 1106], h: 62, r: 15, bone: T, seed: 4, drips: 5, run: 40 });
  candle({ at: [126, 330, 1330], h: 52, r: 15, bone: T, seed: 5, drips: 4, run: 34 });
  candle({ at: [96, 346, 1352], h: 32, r: 11, bone: T, seed: 6, drips: 3, run: 24 });
  const gilt = stuff('brass'), turned = (o, profile, n = 12) => main.push(lathe({ name: 'brass', o, dir: [0, -1, 0], n, bone: T, profile, art: gilt }));
  turned([-98, 246, 1168], [[0, 26], [5, 26], [8, 10], [26, 8], [32, 14], [44, 33], [58, 35], [62, 38], [68, 36], [76, 20], [82, 8], [110, 5], [116, 0]]);
  main.push(bar({ name: 'brass', pts: S.hoop([-98, 92, 1168], [0.4, 0, 1], 13, 10), r: 3.4, n: 4, close: true, bone: T, art: gilt }));
  for (const s of SIDES) main.push(bar({ name: 'brass', pts: curve([[-98 + s * 36, 184, 1168], [-98 + s * 30, 150, 1168], [-98 + s * 8, 118, 1168], [-98, 104, 1168]], 3), r: 3, n: 4, bone: T, art: gilt }));
  turned([-102, 290, 1270], [[0, 20], [8, 18], [12, 9], [44, 7], [50, 12], [54, 0]], 8);
  for (const d of [[0, 0, 1], [0.8, 0.25, 0.5], [0.1, 1, 0.3]]) main.push(bar({ name: 'brass', pts: S.hoop([-102, 186, 1270], d, d[1] > 0.9 ? 36 : 45, 16), r: 3.6, n: 4, close: true, bone: T, art: gilt }));
  main.push(bar({ name: 'brass', pts: [[-140, 226, 1262], [-66, 146, 1280]], r: 3, n: 4, bone: T, art: gilt }));
  main.push(lathe({ name: 'brass', o: [-102, 197, 1270], dir: [0, -1, 0], n: 8, bone: T, profile: [[0, 0], [3, 8], [11, 11], [19, 8], [22, 0]], art: gilt }));

  /* ---------- his lighter: a brass flask with a hammer on it, that he grips at its middle ---------- */
  const [GX, GY, GZ] = rig.gear, k = 0.62, at = (x, y, z = 0) => [GX + x * k, GY + y * k, GZ + z * k];
  main.push(lathe({ name: 'flask', o: at(0, 0), dir: [0, -1, 0], n: 12, bone: 'gear', art: (x, y, z) => same('tool', [2575 + clamp((x - GX) / k * 0.9, -24, 24), 800 + clamp((y - GY) / k, -100, 130)], { shine: 0.4 }), profile: [[-128, 0], [-124, 10], [-112, 12], [-110, 28], [-98, 30], [-94, 25], [70, 25], [74, 31], [84, 31], [86, 12], [112, 12], [114, 7], [138, 6], [140, 0]].map(([a, r]) => [a * k, r * k]) }));
  main.push(bar({ name: 'arm', pts: [at(30, -60), at(52, -78), at(44, -120), at(20, -150)], r: 5 * k, n: 5, bone: 'gear', art: gilt }));
  main.push(bar({ name: 'hammer', pts: [at(46, -158), at(-6, -146)], r: [9 * k, 13 * k], n: 4, bone: 'gear', art: stuff('iron', 60) }));
  flame(at(0, -140), 34, 'gear');
  return { main, glow };
}
await sculptLocal(import.meta.url, 'wickrunner', make, { shadow: 900 });
