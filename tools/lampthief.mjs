// The Lamp Thief of the Thousand Lamps, after its turnaround: a porcelain puppet under a torn hood, with a basket of stolen lamps on its back and both
// hands free for the next. Run tools/pages.py lampthief first. Writes js/mesh/foe_lampthief.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, smax, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, foot, lathe, bar } = S, { main, glow, add, same, stuff, strip, hand, lantern, globe, phial, links, skirt, sway, reach, lit, flame } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    weave = stuff('cloth', 120), hose = stuff('hose', 90), hide = stuff('hide', 60), brass = stuff('brass', 60),
    rag = (x, w, l) => l * abs((((x / w) % 1) + 1) % 1 - 0.5) * 2 + 0.5 * l * sin(x * 0.27);
  // seen from the front and the back as painted; from the side in plain cloth
  const clad = (f) => (x, y, z, n, as) => ({ ...as, ...(f && f(x, y, z, n, as)), s: weave(x, y, z, [n[0], 0, n[2]]).f, sv: 'cloth', ...(n[1] > 0.8 && weave(x, y, z, n)) });

  /* ---------- trunk ---------- */
  const body = loft([[380, 0, 70, 1230, 1420], [420, 0, 128, 1216, 1438], [470, 0, 146, 1212, 1444], [560, 0, 140, 1210, 1444], [640, 0, 132, 1210, 1438], [690, 0, 132, 1206, 1430], [770, 0, 138, 1200, 1430], [830, 0, 142, 1200, 1428]], { fat: 2.2 });
  add({ name: 'trunk', box: [-160, 160, 376, 830, 1190, 1460], cell: 6.6, tris: 760, skin: (x, y) => two('hips', T, step(765, 700, y)), art: clad((x, y) => ({ f: [C + clamp(x, -118, 118), clamp(y, 440, 790)], b: [B + clamp(x, -90, 90), clamp(y, 500, 690)], bv: 'pack' })), prims: [form((x, y, z) => max(body(abs(x), y, z) - 2.5 * sin(y * 0.11 + x * 0.05) * step(630, 690, y), 384 - y, y - 826))] });
  const belt = (y0, tilt, w, r) => add({ name: 'belt', box: [-165, 165, 660, 810, 1186, 1452], cell: 4.8, tris: 420, skin: 'hips', art: (x, y, z, n, as) => ({ f: as.f, s: hide(x, y, z, n).f, sv: 'hide', b: hide(x, y, z, n).f, bv: 'hide' }), prims: [form((x, y, z) => max(abs(body(abs(x), y, z) - r) - 5, abs(y - y0 - tilt * x) - w))] });
  belt(700, -0.03, 19, 5); belt(752, 0.14, 19, 11);

  /* ---------- hood and mask ---------- */
  const hood = loft([[130, 0, 12, 1370, 1440], [150, 0, 48, 1322, 1490], [180, 0, 76, 1300, 1526], [202, 0, 86, 1296, 1542], [250, 0, 97, 1298, 1530], [300, 0, 104, 1300, 1510], [350, 0, 112, 1290, 1492], [400, 0, 122, 1262, 1480], [450, 0, 132, 1240, 1478]], { soft: 5 }),
    hole = (x, y) => (hypot(x / 80, (y - 318) / (y < 318 ? 122 : 108)) - 1) * 80;
  add({ name: 'hood', box: [-140, 140, 124, 455, 1230, 1560], cell: 5, tris: 1500, skin: (x, y, z) => two(T, 'head', step(440, 350, y)), art: (x, y, z, n, as) => ({ ...as, f: [clamp(as.f[0], C - 100, C + 100), y], b: y > 285 ? weave(x, y, z, n).f : as.b, bv: y > 285 ? 'cloth' : 'back' }), prims: [form((x, y, z) => max(abs(hood(abs(x), y, z) + 5 + 4 * sin((y + 0.004 * x * x) * 0.12) * step(370, 410, y)) - 5.5, 128 + 0.008 * x * x - y, y - 452, -max(hole(x + 3 * sin(y * 0.2), y + 5 * sin(x * 0.23)), 1452 - z)))] });
  add({ name: 'peak', box: [-46, 46, 140, 240, 1256, 1345], cell: 5, tris: 160, skin: 'head', prims: [form((x, y, z) => { const t = clamp((1330 - z) / 62), cy = 172 + 48 * t * t; return hypot(x * 0.9, y - cy, max(0, 1268 - z)) - mix(36, 3, t); })] });
  add({ name: 'dark', box: [-100, 100, 180, 440, 1360, 1480], cell: 11, tris: 120, skin: 'head', art: stuff('dark', 24), prims: [form((x, y, z) => (hypot(x / 90, (y - 315) / 118, (z - 1400) / 66) - 1) * 66)] });
  const face = loft([[196, 0, 18, 1468, 1500], [208, 0, 42, 1460, 1512], [240, 0, 64, 1456, 1524], [285, 0, 73, 1456, 1527], [330, 0, 68, 1458, 1527], [360, 0, 50, 1462, 1525], [384, 0, 28, 1470, 1518], [396, 0, 12, 1485, 1510]], { soft: 5 });
  add({ name: 'mask', box: [-78, 78, 192, 402, 1450, 1552], cell: 3.6, tris: 860, skin: 'head', art: (x, y, z, n, as) => ({ ...as, s: [max(z, 1470), clamp(y, 220, 388)], b: [B, 200], shine: 0.4 }), prims: [form((x, y, z) => {
    const q = abs(x), eye = (hypot((q - 37) / 21, (y - 288) / 11) - 1) * 11;
    return max(face(q, y, z) - 5 * bump(q - 40, 26) * bump(y - 268, 14) * step(1500, 1515, z), 196 + 0.01 * x * x - y, y - 397, -max(eye, 1506 - z));
  }), form((x, y, z) => (hypot(x / (5 + 0.13 * max(0, y - 285)), (y - 312) / 36, (z - 1522 - 0.22 * (y - 300)) / 15) - 1) * 6, { k: 0.012 }), form((x, y, z) => (hypot(x / 21, (y - 353) / 8, (z - 1522) / 9) - 1) * 7, { k: 0.008 })] });

  /* ---------- the cape about its shoulders ---------- */
  const cape = loft([[352, 0, 92, 1236, 1462], [390, 0, 132, 1218, 1474], [430, 0, 172, 1206, 1470], [480, 0, 212, 1196, 1462], [560, 0, 250, 1188, 1456]], { soft: 4, fat: 2.1 });
  add({ name: 'cape', box: [-262, 150, 352, 575, 1176, 1486], cell: 6, tris: 1100, skin: (x) => two(T, 'shR', 0.7 * step(110, 200, -x)), art: clad((x, y) => ({ f: [max(as0(x), 262), y], b: [B - x, y] })), prims: [form((x, y, z) => max(abs(cape(abs(x) * (x > 0 ? 1.12 : 1), y, z) + 5 * sin((y - 0.0028 * x * x) * 0.13 + 1)) - 5.5, 356 - y, y - (x < 0 ? 508 + 0.06 * abs(x + 120) : 520 + 0.1 * x) - rag(x + 0.9 * z, 34, 20) + 40 * step(110, 145, x), x - 140))] });
  function as0(x) { return C + x; }

  /* ---------- straps ---------- */
  const onto = (pts, dy = 0) => pts.map(([x, y]) => { const t = atan2(x, 110), r = max(reach(body, t, clamp(y, 390, 820), 1322), y < 540 ? reach(cape, t, clamp(y, 356, 560), 1322) : 0) + 5; return [r * sin(t), y, 1322 + r * cos(t)]; }),
    run = (a, b, n = 9) => onto(Array.from({ length: n }, (_, i) => [mix(a[0], b[0], i / (n - 1)), mix(a[1], b[1], i / (n - 1))])), out = (p) => [p[0], 0, p[2] - 1322], asPainted = (x, y, z, n, as) => ({ ...as, s: hide(x, y, z, n).f, sv: 'hide', b: hide(x, y, z, n).f, bv: 'hide' });
  strip({ name: 'strap', pts: [[-104, 352, 1240], [-116, 346, 1330], ...run([-112, 370], [150, 770], 12)], w: 34, h: 8, out: (p) => [p[0], p[1] < 380 ? -120 : 0, p[2] - 1322], bone: (p) => two('hips', T, step(760, 700, p[1])), art: asPainted });
  strip({ name: 'strap', pts: run([-138, 660], [30, 540]), w: 28, h: 7, out, bone: T, art: asPainted });
  strip({ name: 'strap', pts: [[122, 368, 1236], [126, 352, 1320], [128, 372, 1420], [130, 430, 1464], [132, 500, 1460], [134, 590, 1430], [132, 640, 1360], [128, 650, 1230]], w: 34, h: 8, out: (p) => [p[1] > 560 ? 120 : 10, p[1] < 380 ? -100 : 0, p[2] - 1322], bone: T, art: asPainted });

  /* ---------- its right arm in a torn sleeve, its left in quilting; under them porcelain and brass ---------- */
  const tube = (rows, wide = 1.1) => (x, y, z) => { const r = line(rows, y); return max((hypot(x / r, z / (r * wide)) - 1) * r, rows[0][0] - y, y - rows.at(-1)[0]); };
  add({ name: 'sleeve', side: -1, box: [120, 400, 392, 760, 1210, 1420], cell: 5.6, tris: 900, skin: (x, y) => two('uaR', 'laR', step(600, 660, y)), art: clad(), prims: [
    along('uaR', (x, y, z) => { const r = line([[-20, 54], [40, 66], [120, 64], [200, 66], [260, 78]], y); return max(abs((hypot(x / r, z / (r * 1.12)) - 1) * r + 3 * sin(y * 0.12 + x * 0.05)) - 5, -24 - y, y - 212 - rag(1.4 * x + z, 30, 22) - 36 * bump(z + 40, 60)); }),
    along('uaR', (x, y, z) => (hypot(x / 52, (y + 4) / 50, z / 60) - 1) * 50, { k: 0.01 }),
  ] });
  add({ name: 'cap', side: 1, box: [112, 320, 380, 640, 1200, 1412], cell: 5.6, tris: 620, skin: () => two(T, 'uaL', 0.8), art: (x, y, z, n, as) => ({ ...as, f: [max(as.f[0], 648), y] }), prims: [
    along('uaL', (x, y, z) => { const r = line([[-30, 50], [20, 68], [90, 70], [190, 78]], y); return max(abs((hypot(x / r, z / (r * 1.14)) - 1) * r) - 5, -30 - y, y - 128 - rag(z + 0.8 * x, 32, 22) - 24 * step(0, 60, x)); }),
    form((q, y, z) => max(abs((hypot((q - 152) / 58, (y - 440) / 56, (z - 1308) / 74) - 1) * 56) - 5, y - 446), { side: 1, k: 0.01 }),
  ] });
  for (const s of SIDES) {
    const n = LR(s), [EX, EY, EZ] = rig.arm[1], shiny = (x, y, z, nn, as) => ({ ...as, shine: 0.4 });
    if (s > 0) add({ name: 'upper', side: s, box: [150, 320, 430, 640, 1220, 1380], cell: 5, tris: 300, skin: 'ua' + n, art: shiny, prims: [along('ua' + n, tube([[10, 38], [120, 42], [170, 46], [186, 40], [196, 34]]))] });
    main.push(lathe({ name: 'elbow', o: [s * (EX - 34), EY - 6, EZ], dir: [s, 0.18, 0], n: 14, bone: 'la' + n, art: (x, y, z, nn) => (abs(nn[0]) > 0.6 && s > 0 ? same('side', [1286 + (z - EZ) * 0.92, 621 + (y - EY) * 0.92], { shine: 0.5 }) : brass(x, y, z, nn)), profile: [[0, 0], [2, 26], [12, 32], [22, 32], [24, 25], [34, 25], [36, 32], [58, 32], [64, 27], [66, 0]] }));
    add({ name: 'fore', side: s, box: [220, 440, 610, 805, 1230, 1450], cell: 4.6, tris: 660, skin: 'la' + n, art: (x, y, z, nn, as) => ({ ...as, s: [z, y], shine: 0.4 }), prims: [along('la' + n, (x, y, z) => { const r = line([[-6, 40], [24, 49], [60, 47], [110, 37], [155, 32], [172, 40], [184, 38]], y); return max((hypot(x / r, z / (r * 1.14)) - 1) * r, 4 + 0.35 * z - y, y - 180, -(y - 20) - 30 + 0 * x); })] });
    main.push(lathe({ name: 'wrist', o: [s * 371, 772, 1386], dir: [s * 0.5, 0.75, 0.5], n: 8, bone: 'la' + n, art: brass, profile: [[0, 24], [12, 24], [14, 28], [22, 28], [24, 22], [40, 22]] }));
    hand({ s, palm: [[384, 806, 1408], [400, 862, 1436]], w: 36, t: 17, r: 11, tris: 940, claw: 0.72, cell: 3.8, art: (x, y, z, nn, as) => ({ ...as, shine: 0.35 }), fingers: [
      [[404, 862, 1470], [410, 905, 1484], [404, 958, 1494]], [[410, 868, 1448], [414, 916, 1458], [402, 966, 1464]], [[408, 870, 1424], [412, 918, 1430], [398, 966, 1434]], [[402, 864, 1404], [404, 906, 1406], [390, 948, 1408]], [[372, 812, 1434], [346, 846, 1452], [334, 876, 1456], [330, 900, 1452]]] });
  }

  /* ---------- skirt, bags ---------- */
  const flare = loft([[770, 0, 140, 1194, 1430], [900, 0, 170, 1172, 1428], [1040, 0, 208, 1156, 1420], [1230, 0, 238, 1150, 1408]], { fat: 2.1 });
  skirt({ y0: 782, y1: 1226, R: (a, y) => reach(flare, a, y, 1312), zc: 1312, nu: 10, nv: 46, bone: sway(0.12), views: ['skirtF', 'skirtS', 'skirtB'], fold: 7 });
  const box3 = (q, y, z, c, h, r) => hypot(max(abs(q - c[0]) - h[0], 0), max(abs(y - c[1]) - h[1], 0), max(abs(z - c[2]) - h[2], 0)) - r;
  add({ name: 'satchel', side: 1, box: [136, 290, 716, 942, 1122, 1344], cell: 6, tris: 520, skin: () => two('hips', 'skL', 0.35), art: (x, y, z, n) => { const Y = clamp(y, 768, 918), k = clamp((x - 160) / 90); return n[1] > 0.75 ? hide(x, y, z, n) : { f: [C + mix(178, 246, k), Y], s: [clamp(z, 1148, 1314), Y], b: [B - mix(172, 240, k), Y] }; }, prims: [form((q, y, z) => box3(q - 0.16 * (y - 830), y, z, [204, 832, 1230], [20, 72, 72], 24) - 4 * step(842, 832, y + 0.001 * (z - 1230) ** 2), { side: 1 })] });
  add({ name: 'pouch', side: -1, box: [72, 172, 742, 866, 1392, 1482], cell: 5, tris: 260, skin: () => two('hips', 'front', 0.2), art: (x, y, z, n, as) => ({ f: as.f, s: hide(x, y, z, n).f, sv: 'hide' }), prims: [form((q, y, z) => box3(q, y, z, [129, 800, 1432], [20, 32, 12], 18) - 3 * step(798, 790, y), { side: -1 })] });
  add({ name: 'pouch', side: -1, box: [140, 224, 724, 862, 1262, 1400], cell: 5, tris: 240, skin: () => two('hips', 'skR', 0.35), art: (x, y, z, n, as) => ({ f: as.f, b: as.b, s: [z - 90, y + 45] }), prims: [form((q, y, z) => box3(q - 0.12 * (y - 790), y, z, [180, 792, 1330], [12, 40, 34], 20), { side: -1 })] });
  strip({ name: 'tongue', pts: [[34, 770, 1452], [36, 850, 1450], [38, 932, 1446]], w: 32, h: 5, out: () => [0, 0, 1], bone: (p, u) => two('hips', 'front', step(0, 0.5, u)), art: (x, y, z, n, as) => same('front', [as.f[0], min(y, 926)]) });
  const pale = ['glass', 2062, 512, 45];
  phial({ at: [134, 832, 1420], r: 32, bone: { hips: 0.6, skL: 0.4 }, glass: pale, neck: 0.9 });

  /* ---------- legs: trousers on its right, porcelain on its left ---------- */
  for (const s of SIDES) {
    const n = LR(s), r = s < 0, [KQ, KY, KZ] = rig.leg[1], [AQ, AY, AZ] = rig.leg[2], own = (x, y, z, nn, as) => ({ f: [as.f[0], max(y, 1000)], s: [z, max(y, 1000)], b: y < 1150 ? hose(x, y, z, nn).f : as.b, bv: y < 1150 ? 'hose' : 'back', shine: 0.4 });
    if (r) add({ name: 'trouser', side: s, box: [22, 228, 830, 1225, 1230, 1420], cell: 6, tris: 760, skin: (x, y) => two('th' + n, 'sn' + n, step(1080, 1130, y)), art: (x, y, z, nn, as) => ({ ...hose(x, y, z, nn), f: [C + clamp(x, -188, -88), clamp(y, 955, 1200)], view: 'front' }), prims: [form((q, y, z) => { const d = loft([[830, 84, 66, 1246, 1396], [1000, 128, 64, 1250, 1396], [1070, 142, 62, 1254, 1398], [1130, 146, 62, 1240, 1392], [1240, 150, 70, 1216, 1392]])(q, y, z) + 4 * sin(y * 0.1 + q * 0.05); return y > 1130 ? max(abs(d) - 5, y - 1168 - rag(q + z, 32, 24)) : max(d - 5, 834 - y); }, { side: s })] });
    else add({ name: 'thigh', side: s, box: [22, 214, 830, 1088, 1240, 1410], cell: 6, tris: 420, skin: 'th' + n, art: own, prims: [form((q, y, z) => max(loft([[830, 84, 56, 1262, 1392], [1000, 134, 52, 1300, 1396], [1060, 144, 50, 1316, 1398], [1090, 148, 48, 1322, 1396]])(q, y, z), 834 - y, y - 1084 + 0.012 * (q - 148) ** 2), { side: s })] });
    main.push(lathe({ name: 'knee', o: [s * (KQ - 50), KY + 2, KZ], dir: [s, 0, 0], n: 14, bone: 'sn' + n, art: (x, y, z, nn) => (abs(nn[0]) > 0.6 ? same('side', [1325 + (z - KZ), 1103 + (y - KY - 2)], { shine: 0.5 }) : brass(x, y, z, nn)), profile: [[0, 0], [1, 24], [8, 29], [18, 29], [20, 22], [78, 22], [80, 29], [94, 29], [100, 24], [101, 0]] }));
    if (!r) add({ name: 'cap', side: s, box: [96, 204, 1066, 1156, 1330, 1412], cell: 4.6, tris: 240, skin: 'sn' + n, art: own, prims: [form((q, y, z) => (hypot((q - 150) / 36, (y - 1110) / 40, (z - 1364) / 38) - 1) * 36 + 0.1 * abs(q - 150), { side: s })] });
    const sh = loft([[1118, 150, 44, 1262, 1362], [1160, 150, 48, 1250, 1372], [1200, 150, 47, 1244, 1346], [1250, 152, 38, 1246, 1318], [1300, 154, 31, 1246, 1306], [1340, 156, 34, 1238, 1312]]);
    add({ name: 'shin', side: s, box: [92, 208, 1116, 1350, 1226, 1380], cell: 4.8, tris: 660, skin: 'sn' + n, art: (x, y, z, nn, as) => ({ f: [as.f[0], max(y, 1180)], s: [z, y], b: as.b, shine: 0.4 }), prims: [form((q, y, z) => max(sh(q, y, z), 1128 - 0.012 * (q - 150) ** 2 * -1 - y, y - 1344, -max((hypot((q - 156) / 17, max(0, 1232 - y) / 17) - 1) * 17, z - 1262) + 6), { side: s })] });
    main.push(lathe({ name: 'piston', o: [s * 156, 1222, 1262], dir: [0, 1, 0], n: 7, bone: 'sn' + n, art: (x, y, z, nn) => same('back', [B - s * 156 + (x - s * 156), y]), profile: [[0, 0], [2, 13], [30, 14], [32, 9], [80, 9], [82, 13], [112, 13]] }));
    main.push(lathe({ name: 'ankle', o: [s * (AQ - 38), AY + 4, AZ + 2], dir: [s, 0, 0], n: 12, bone: 'ft' + n, art: (x, y, z, nn) => (abs(nn[0]) > 0.6 ? same('side', [1255 + (z - AZ - 2), 1354 + (y - AY - 4)], { shine: 0.5 }) : brass(x, y, z, nn)), profile: [[0, 0], [1, 20], [8, 24], [16, 24], [18, 19], [58, 19], [60, 24], [70, 24], [76, 20], [77, 0]] }));
    const paw = foot({ s, e: 0.94, turn: 0.34, tris: 800, heel: 36, ball: 14, high: [[-60, 62], [-20, 74], [20, 66], [70, 44], [110, 22]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? stuff('bone', 60)(x, y, z, nn) : { f: [as.f[0], min(y, 1428)], s: [z, min(y, 1426)], b: [as.b[0], min(y, 1428)], shine: 0.35 }) });
    main.push(paw);
    for (const u of [-34, -10, 14, 36]) { const c = cos(0.34), i = sin(0.34), P = (a, h, w) => [s * (AQ + a * c + w * i), 1434 - h, AZ - a * i + w * c], l = 164 - 0.45 * abs(u + 16); main.push(bar({ name: 'claw', pts: [P(u, 13, l - 18), P(u * 1.05, 17, l + 4), P(u * 1.1, 11, l + 20), P(u * 1.15, 1, l + 32)], r: [10, 9, 6, 0.6], n: 5, bone: 'ft' + n, art: brass })); }
  }

  /* ---------- the basket, and all it has taken ---------- */
  const load = loft([[398, 0, 152, 1016, 1216], [430, 0, 156, 1012, 1216], [500, 0, 146, 1012, 1212], [600, 0, 140, 1006, 1210], [670, 0, 124, 1018, 1208], [705, 0, 92, 1048, 1200], [722, 0, 50, 1090, 1180]], { fat: 2.4 });
  add({ name: 'pack', box: [-175, 175, 392, 726, 990, 1230], cell: 7, tris: 720, skin: T, art: (x, y, z, n, as) => ({ f: hide(x, y, z, n).f, view: 'hide', b: [as.b[0], max(y, 420)], bv: 'pack', s: [B - 60 + 0.75 * (z - 1100), max(y, 420)], sv: 'pack' }), prims: [form((x, y, z) => max(load(abs(x), y, z), y - 718, 406 - y, -max(load(abs(x), y, z) + 14, y - 440)))] });
  main.push(bar({ name: 'rim', pts: Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 2 * PI, r = reach(load, a, 420, 1114); return [r * sin(a), 412 + 10 * cos(a), 1114 + r * cos(a)]; }), r: 13, n: 5, close: true, bone: T, art: hide }));
  for (const [x, y, z] of [[69, 236, 1166], [-149, 262, 1146]]) lantern({ at: [x, y, z], h: 176, r: 40, n: 6, bone: T });
  for (const [x, y, z, r] of [[106, 372, 1140, 46], [20, 384, 1064, 46], [-42, 330, 1130, 42], [-76, 396, 1052, 38]]) phial({ at: [x, y, z], r, bone: T, glass: pale, neck: 0.8, cork: r > 42 && z > 1100 });
  const G = 'pack';
  for (const [x, y, z, r, tail] of [[198, 474, 1124, 60, false], [50, 446, 944, 64, false], [-194, 492, 1112, 58, false], [112, 676, 1046, 32, true]]) {
    globe({ at: [x, y, z], r, bone: G, ribs: 2, tail });
    links([x * 0.92, r > 40 ? 412 : 560, z + (r > 40 ? 10 : 0)], [x, y - r * 0.2, z], G);
  }
  for (const [x, y, z, r] of [[-82, 512, 974, 46], [118, 502, 1070, 26], [65, 842, 1012, 23], [-106, 822, 1026, 22]]) { phial({ at: [x, y, z], r, bone: G, glass: pale, neck: 0.8 }); links([x, y > 600 ? 640 : 420, z + 6], [x, y - r * 1.7, z], G); }
  // on its chain from the torn sleeve
  links([-255, 700, 1330], [-255, 814, 1330], 'lamp');
  globe({ at: [-255, 824, 1330], r: 38, bone: 'lamp', ribs: 3 });
  // the flame between its hands
  const [GX, GY, GZ] = rig.gear;
  for (const [x, y, z, h] of [[0, 34, 0, 104], [-14, 34, 8, 66], [15, 34, 4, 72], [2, 34, -14, 60]]) flame([GX + x, GY + y, GZ + z], h, 'gear', h * 0.24);
  return { main, glow };
}
await sculptLocal(import.meta.url, 'lampthief', make, { shadow: 900 });
