// The Marble Usher of the Halcyon Shelf, after his turnaround: a jointed figure of white marble in a blue robe and stoles, a gilded sun behind his
// head and another on his staff. In the picture of his side he looks to the left; tools/locals.py turns it round, and z here is counted after that.
// Run tools/locals.py usher first. Writes js/mesh/foe_usher.js.
import { sculptLocal, Raw, curve, pipe, loft, line, step, mix, clamp, bump, smin, smax, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';

function make({ rig, K, sil, lum, form, along, part, raw, cloth, hand, lathe, bar, at }) {
  const main = [], add = (o) => main.push(part(o)), two = (a, b, t) => ({ [a]: 1 - t, [b]: t });
  const C = rig.front, B = rig.back, same = (view, f, more) => ({ f, view, s: f, sv: view, b: f, bv: view, ...more });
  const fold = (v, l, r) => { const w = r - l, t = ((((v - l) / w) % 2) + 2) % 2; return l + (t > 1 ? 2 - t : t) * w; };
  // blue leather with nothing on it, from the middle of his back
  const blue = (x, y, z) => { const Y = y < 548 ? fold(y, 548, 640) : min(y, 655), X = (v) => B + fold(v, -52, 52); return { x: [X(x), Y], z: [X((z - 1415) * 0.8), Y] }; };
  // a closed or open sheet going round, with (u, v) at hand for the painting
  const sheet = (o) => cloth({ ...o, art: (x, y, z, n, as, v) => o.art(x, y, z, n, as, Math.floor(v / (o.nv + 1)) / o.nu, (v % (o.nv + 1)) / o.nv) });

  /* ---------- trunk, belt ---------- */
  const trunk = loft([[430, 0, 100, 1335, 1470], [480, 0, 126, 1320, 1502], [540, 0, 130, 1312, 1534], [600, 0, 126, 1310, 1539], [655, 0, 124, 1310, 1541], [690, 0, 120, 1310, 1532]], { fat: 2.2 }), low = (x, y) => two('hips', 'torso', step(745, 680, y));
  add({ name: 'trunk', box: [-138, 138, 425, 690, 1300, 1550], cell: 6, tris: 700, skin: low, art: (x, y, z, n, as) => {
    const c = blue(x, y, z), mid = abs(x) < 74 && y > 480;
    return { f: mid ? as.f : c.x, view: mid ? 'front' : 'back', s: c.z, sv: 'back', b: c.x, bv: 'back', tag: mid };
  }, prims: [form((x, y, z) => max(trunk(abs(x), y, z) - 2.5 * sin(x * 0.09 + 1) * step(610, 650, y), 428 - y, y - 688))] });
  const belt = loft([[660, 0, 123, 1306, 1538], [755, 0, 128, 1300, 1534]], { fat: 2.2 }), purple = (x, y, z, n, as) => {
    const s = [fold(z, 1466, 1487), y], mid = abs(x) < 74;
    return { f: mid ? as.f : [fold(x, 1466, 1487), y], view: mid ? 'front' : 'side', s, sv: 'side', b: abs(x) < 58 ? as.b : [B - fold(x, -56, 56), y], tag: mid };
  };
  add({ name: 'belt', box: [-142, 142, 660, 760, 1288, 1556], cell: 4.4, tris: 900, skin: 'hips', art: purple, prims: [
    form((x, y, z) => { const q = abs(x), a = atan2(x, z - 1415); return max(abs(belt(q, y, z) - 2 * sin(y * 0.42 + 0.9 * sin(a * 3)) + 3) - 8, abs(y - (z > 1415 ? 712 : 704)) - (z > 1415 ? 43 : 35)); }),
    form((x, y, z) => max(abs(belt(abs(x), y, z) - 7) - 3.5, abs(y - (z > 1415 ? 706 + 0.16 * clamp(x, -80, 80) : 700)) - 12)),
  ] });
  main.push(lathe({ o: [54, 718, 1536], dir: [0.2, 0, 1], n: 16, bone: 'hips', profile: [[0, 18], [8, 18], [11, 15], [9, 11], [13, 8], [14, 0]], art: (x, y, z, n, as) => same('front', as.f, { shine: 0.2 }) }));
  main.push(cloth({ name: 'tongue', nu: 5, nv: 2, P: (u, v) => [42 + 26 * v, 736 + 122 * u, 1553 + 7 * u - 3 * (2 * v - 1) ** 2], bone: (u) => two('hips', 'front', step(0.1, 0.4, u)), art: (x, y, z, n, as) => same('front', as.f) }));

  /* ---------- hood ---------- */
  const hood = loft([[194, 0, 6, 1412, 1446], [200, 0, 24, 1400, 1460], [213, 0, 42, 1386, 1470], [235, 0, 56, 1374, 1478], [260, 0, 62, 1366, 1482], [300, 0, 67, 1362, 1484], [350, 0, 79, 1351, 1486], [376, 0, 84, 1342, 1486], [394, 0, 82, 1328, 1494], [420, 0, 96, 1318, 1506], [450, 0, 108, 1309, 1518], [480, 0, 115, 1303, 1528], [540, 0, 120, 1303, 1536]], { soft: 5 });
  add({ name: 'hood', box: [-124, 124, 190, 545, 1292, 1540], cell: 4.6, tris: 1400, skin: (x, y) => two('torso', 'head', step(415, 350, y)),
    art: (x, y, z, n, as) => {
      // his pauldrons cover the edges of it in the picture of his back
      const w = line([[366, 90], [378, 68], [470, 68], [484, 100]], y), b = [B - clamp(x, -w, w), y];
      return z > 1455 && abs(x) < 80 ? { ...as, b, s: [C + Math.sign(x) * 46, y], sv: 'front' } : hypot((500 - y) / 137, (z - 1392) / 90) < 1.06 ? { ...as, b, s: [B - clamp((1400 - z) * 0.6, -50, 50), y], sv: 'back', tag: 1 } : { ...as, b, s: [min(z, 1430), y] };
    }, prims: [form((x, y, z) => {
      const q = abs(x), a = abs(atan2(q, z - 1415)), hem = line([[0, 462], [0.7, 470], [1.57, 478], [2.1, 486], [2.6, 512], [PI, 534]], a),
        face = max(1452 - z, y - 392, q - line([[205, 30], [235, 54], [300, 58], [340, 52], [362, 36], [384, 0]], y)),
        fold1 = 5 * sin((y + 0.0024 * q * q) * 0.17) * step(376, 392, y) * step(490, 470, y) + 2.5 * sin(a * 9 + y * 0.02) * step(300, 340, y) * step(1.3, 2, a);
      return max(abs(hood(q * (1 + 0.24 * step(1425, 1490, z) * step(395, 440, y)), y, z) - fold1 + 4) - 5, y - hem, 194 - y, -face);
    })] });
  const shade = loft([[230, 0, 46, 1400, 1470], [300, 0, 56, 1400, 1478], [360, 0, 48, 1400, 1478], [400, 0, 40, 1400, 1480]]);
  add({ name: 'dark', box: [-60, 60, 230, 400, 1400, 1490], cell: 8, tris: 120, skin: 'head', art: (x) => same('front', [C + x * 0.5, 393]), prims: [form((x, y, z) => max(shade(x, y, z), 232 - y, y - 396))] });

  /* ---------- the mask ---------- */
  const face = loft([[205, 0, 5, 1474, 1489], [212, 0, 32, 1455, 1503], [228, 0, 48, 1440, 1519], [250, 0, 56, 1438, 1530], [280, 0, 57.5, 1438, 1534], [300, 0, 56, 1440, 1532], [320, 0, 51, 1442, 1529], [345, 0, 38, 1450, 1524], [365, 0, 21, 1462, 1520], [380, 0, 5, 1482, 1510]], { soft: 5, fat: 2.1 });
  add({ name: 'mask', box: [-62, 62, 202, 384, 1435, 1545], cell: 3, tris: 1100, skin: 'head', art: (x, y, z, n, as) => ({ ...as, s: [max(z, 1482), y] }), prims: [
    form((x, y, z) => { const q = abs(x); return max(face(q, y, z), 205 - y, y - 379) + 5 * bump(q - 25, 15) * bump(y - 296, 9) * step(1490, 1510, z) - 2.5 * step(0.42, 0.3, lum('front', C + x, y)) * step(280, 262, y) * step(1470, 1500, z); }),
    form((x, y, z) => { const t = clamp((y - 288) / 40); return (hypot(x / (4.5 + 3 * t), (z - 1525) / (6 + 7 * t), max(0, y - 326) / 6, max(0, 288 - y) / 14) - 1) * 6; }, { k: 0.012 }),
  ] });

  // sharp ones, each with four sides, thinner front to back
  const spikes = (list, at3, bone, art) => { for (const [a, b, r] of list) { const o = at3(a), e = at3(b); main.push(lathe({ o, dir: e.map((v, i) => v - o[i]), n: 6, bone, art, profile: [[0, r], [hypot(...e.map((v, i) => v - o[i])) - 1, 0.7]] })); } };
  /* ---------- gold about his head ---------- */
  const arch = (q, y) => (y < 256 ? (hypot(q / 61, (256 - y) / 53) - 1) * 57 : q - 61 - (y - 256) * 0.1), gold = (x, y, z, n, as) => ({ ...as, shine: 0.25 });
  add({ name: 'tiara', box: [-74, 74, 192, 300, 1445, 1500], cell: 3, tris: 700, skin: 'head', art: gold, prims: [form((x, y, z) => { const q = abs(x), w = abs(z - 1472); return max(abs(arch(q, y) - 1.5) - 3.5 - 2 * step(13, 16, w), w - 20, y - 296); })] });
  add({ name: 'strap', box: [-76, 76, 238, 300, 1350, 1450], cell: 3.4, tris: 420, skin: 'head', art: gold, prims: [form((x, y, z) => max(abs(hood(abs(x), y, z) - 3) - 3.5, abs(y - mix(277, 257, step(1362, 1430, z)) ) - 10.5, z - 1446))] });
  for (const s of SIDES) main.push(lathe({ o: [s * 62, 294, 1465], dir: [s, 0, 0.1], n: 16, bone: 'head', profile: [[0, 17], [9, 17], [12, 14.5], [9, 12], [12, 6], [13, 0]], art: (x, y, z, n, as) => ({ ...as, shine: 0.25 }) }));
  { // the sun behind it, as thick as its picture is bright
    const Z = 1456;
    add({ name: 'halo', box: [-168, 168, 66, 300, Z - 20, Z + 20], cell: 2.7, tris: 2600, skin: 'head', art: (x, y, z, n, as) => ({ ...as, s: as.f, sv: 'front', shine: 0.25 }), prims: [form((x, y, z) => {
      const q = abs(x), d = max(sil(C + x, y), -arch(q, y) - 1, y > 262 ? y - 266 - 0.9 * (q - 62) : -9, y - 296, hypot(x, min(0, y - 254)) - 127), t = 1.8 + min(4.5, max(0, -d) * 0.8) + 5 * (lum('front', C + x, y) - 0.35) * step(2, 6, -d);
      return max(d, (abs(z - Z) - t) * 0.8);
    })] });
    spikes([[[0, 128], [0, 68], 8.5], [[0, 122], [-24, 113], 5], [[0, 122], [24, 113], 5], ...SIDES.flatMap((s) => [[[45, 139], [57, 115], 5], [[70, 185], [117, 135], 6.5], [[100, 210], [137, 197], 5], [[96, 254], [167, 254], 7.5], [[45, 160], [33, 181], 4.5], [[88, 212], [74, 223], 4.5]].map(([a, b, r]) => [[a[0] * s, a[1]], [b[0] * s, b[1]], r]))],
      (p) => [p[0], p[1], Z], 'head', (x, y, z, n, as) => same('front', as.f, { shine: 0.25 }));
  }
  // the ends of his headcloth
  for (const s of SIDES) main.push(sheet({ name: 'lappet', nu: 10, nv: 2, out: s, P: (u, v) => { const y = 300 + 212 * u, a = line([[300, 55], [400, 50], [512, 49]], y), b = line([[300, 72], [400, 78], [470, 82], [488, 80], [512, 50]], y); return [s * mix(a, b, v), y - 14 * v * step(0.9, 1, u), line([[300, 1476], [350, 1482], [400, 1500], [450, 1524], [512, 1543]], y) - 12 * v * step(0, 0.5, u) - 14 * v]; }, bone: (u) => two('head', 'torso', step(0.1, 0.55, u)),
    art: (x, y, z, n, as) => ({ ...as, s: as.f, sv: 'front', b: as.f, bv: 'front' }) }));

  /* ---------- collar, pauldrons, medals ---------- */
  add({ name: 'gorget', box: [-110, 110, 425, 512, 1430, 1556], cell: 3.6, tris: 620, skin: 'torso', art: (x, y, z, n, as) => { const f = [C + clamp(x, -48, 48), y]; return { f, s: f, sv: 'front', b: f, bv: 'front', shine: 0.25 }; }, prims: [form((x, y, z) => {
    const q = abs(x), t = line([[0, 449], [48, 439], [100, 425]], q), b = line([[0, 505], [30, 500], [56, 488], [100, 462]], q);
    return max(abs(hood(q, y, z) - 7) - 4 - 2.5 * step(8, 5, min(y - t, b - y)), t - y, y - b, 1440 - z, q - 62);
  })] });
  for (const s of SIDES) {
    const n = LR(s), top = (q) => line([[95, 362], [106, 366], [112, 386], [121, 393], [160, 398], [188, 402], [198, 404]], q);
    add({ name: 'pauldron', side: s, box: [76, 204, 356, 492, 1290, 1496], cell: 3.8, tris: 850, skin: () => two('torso', 'sh' + n, 0.4), art: (x, y, z, nn, as) => { const Y = max(y, top(abs(x)) + 9); return nn[1] > 0.6 ? same('front', [C - abs(x), Y], { tag: 1, shine: 0.25 }) : { f: [as.f[0], Y], s: [z, max(y, 372)], b: [as.b[0], Y], shine: 0.25 }; }, prims: [form((q, y, z) => {
      const H = 500 - top(q), W = 87 + 14 * step(135, 90, q) * step(1400, 1440, z), d = (hypot((500 - y) / H, (z - 1392) / W) - 1) * W * 0.92, inn = (107 - 0.26 * (y - 365) - q) * 0.96, out = (q - 197 + 0.64 * (y - 406)) * 0.84, e = max(inn, out, y - 484);
      return max(abs(d) - 4 - 2.5 * step(-9, -6, e), e);
    }, { side: s })] });
    main.push(lathe({ o: [s * 103, 487, 1498], dir: [s * 0.3, 0, 1], n: 18, bone: 'torso', profile: [[-4, 25], [6, 25], [9, 22], [6, 19], [6, 12], [9, 4], [10, 0]], art: (x, y, z, nn, as) => same('front', [C + s * 103 + (x - s * 103) * 0.97, y], { shine: 0.25 }) }));

    /* ---------- the flounce over his shoulder, the sleeve ---------- */
    main.push(cloth({ name: 'flounce', nu: 7, nv: 44, out: s, P: (u, v) => {
      const a = v * 2 * PI, o = cos(a), f = sin(a), hem = 574 - 25 * o - 6 * (1 - abs(f)) + 14 * f * f * (o < 0.4 ? 1 : 0.6), y = mix(418, hem, u), outer = line([[418, 176], [450, 192], [490, 214], [548, 252], [600, 262]], y), inner = 100 + 26 * u, c = (outer + inner) / 2, w = (outer - inner) / 2, r = 1 + 0.055 * sin(a * 12 + 0.6) * step(0.15, 0.7, u);
      return [s * (c + o * w * r), y, 1392 + f * mix(66, 91, u) * r];
    }, bone: (u) => two('torso', 'ua' + n, mix(0.45, 0.7, u)), art: (x, y, z, nn, as) => ({ ...as, f: [min(C - abs(x), 460), y], b: [min(B - abs(x), 1906), y] }) }));
    const rings = [[[174, 470, 1390], [-24, 6, -24], [-24, 0, 24]], [[188, 548, 1386], [-31, 9, -31], [-31, 0, 31]], [[222, 622, 1381], [-40, 22, -39], [-39, 1, 39]], [[250, 698, 1391], [-47, 48, -48], [-40, 2, 40]], [[270, 762, 1401], [-52, 74, -56], [-40, 3, 40]]].map((r) => r.flat()), R = curve(rings, 8),
      sleeve = (k) => (u, v) => { const t = clamp(u) * (R.length - 1), i = min(R.length - 2, Math.floor(t)), r = R[i].map((e, j) => mix(e, R[i + 1][j], t - i)), a = v * 2 * PI, c = -cos(a) * k, d = sin(a) * k, w = 1 + 0.035 * sin(a * 5 + u * 9) * step(0.1, 0.4, u) * step(1, 0.75, u); return [s * (r[0] + (r[3] * c + r[6] * d) * w), r[1] + (r[4] * c + r[7] * d) * w, r[2] + (r[5] * c + r[8] * d) * w]; },
      hangs = (u) => { const a = step(0.36, 0.56, u), b = step(0.55, 0.95, u); return { ['ua' + n]: 1 - a, ['la' + n]: a * (1 - b), ['sl' + n]: a * b }; }, P = sleeve(1), Q = sleeve(0.94);
    main.push(sheet({ name: 'sleeve', nu: 14, nv: 22, out: -s, P: (u, v) => P(0.18 + 0.82 * u, v), bone: (u) => hangs(0.18 + 0.82 * u),
      // the picture's edge falls a little inside ours
      art: (x, y, z, nn, as, u, v) => { const t = 0.18 + 0.82 * u, p = P(t - 0.07 * step(0.5, 1, t), v), Y = max(p[1], line([[130, 608], [170, 597], [215, 580], [250, 566]], abs(p[0]))); return { f: [C - abs(p[0]), Y], s: [p[2], max(p[1], 568 + 0.2 * max(0, abs(p[2] - 1390) - 30))], b: [B - abs(p[0]), Y] }; } }));
    main.push(cloth({ name: 'lining', nu: 5, nv: 18, out: s, P: (u, v) => Q(0.5 + 0.495 * u, v), bone: (u) => hangs(0.5 + 0.5 * u), art: (x, y, z) => same('lining', [fold(x + z, -46, 46), fold(y, -46, 46)]) }));
    main.push(bar({ name: 'rim', pts: Array.from({ length: 22 }, (_, i) => P(1, i / 22).map((v, k) => (k ? v : v))), r: 3.6, n: 5, close: true, bone: 'sl' + n, art: (x, y, z, nn, as) => ({ ...as, shine: 0.2 }) }));

    /* ---------- arm and hand of marble ---------- */
    add({ name: 'forearm', side: s, box: [225, 352, 600, 800, 1350, 1475], cell: 4, tris: 420, skin: 'la' + n, art: (x, y, z, nn, as) => (y < 712 || (y < 745 && nn[2] < -0.3) ? same('stone', [fold(x + z, -90, 90), fold(y, -90, 90)]) : as), prims: [
      along('la' + n, (x, y, z) => { const r = hypot(x, z); return max(r - line([[20, 24], [90, 28], [150, 25], [170, 25], [176, 27], [180, 27]], y), 20 - y, y - 180); })] });
    add({ name: 'wrist', side: s, box: [312, 350, 765, 805, 1430, 1475], cell: 3.4, tris: 90, skin: 'la' + n, prims: [along('la' + n, (x, y, z) => hypot(x, y - 186, z) - 19)] });
    main.push(hand({ s, back: [[788, 1434, 1474], [820, 1434, 1500], [850, 1440, 1516], [880, 1444, 1516], [920, 1456, 1498]], mid: [1468, 846], palm: ['smooth', 0, 0], k: 1.2, cell: 3, tris: 1400, flat: 0.3, deep: -10, within: 82 }));
  }

  /* ---------- the robe, open in front and spread on the floor behind him ---------- */
  const rows = [[745, 0, 128, 1306, 1530], [850, 0, 152, 1303, 1536], [1000, 0, 181, 1299, 1536], [1100, 0, 193, 1284, 1532], [1200, 0, 212, 1262, 1531], [1300, 0, 229, 1235, 1532], [1350, 0, 241, 1215, 1534], [1378, 0, 253, 1194, 1536], [1400, 0, 277, 1168, 1540], [1420, 0, 306, 1138, 1544], [1437, 0, 328, 1108, 1550]], robe = loft(rows, { soft: 5 }), Z = 1415, TOP = 734,
    out = (d, a, y) => { let r = 100; for (let i = 0; i < 30; i++) r -= d(abs(sin(a) * r), y, Z + cos(a) * r) * 0.9; return r; },
    // how far round from the front its edges stand, for them to be where they are painted
    edge = (y) => { const q = line([[734, 44], [980, 75], [1200, 110], [1280, 117], [1350, 133], [1420, 155], [1450, 178], [1467, 196]], y); let a = 0.2, b = 1.5; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; sin(m) * out(robe, m, min(y, 1437)) < q ? (a = m) : (b = m); } return a; },
    // where the painter ended it, in each view
    hemF = (x) => line([[190, 1465], [245, 1451], [290, 1451], [328, 1434]], abs(x)), hemB = (x) => line([[0, 1474], [120, 1467], [250, 1454], [330, 1437]], abs(x)), hemS = (z) => line([[1106, 1437], [1150, 1454], [1260, 1463], [1390, 1469], [1480, 1458], [1550, 1465]], z);
  const lie = (a) => 1467 - 16 * max(bump(abs(a) - PI, 0.35), bump(abs(a) - 1.62, 0.32));
  main.push(sheet({ name: 'robe', nu: 20, nv: 52, P: (u, v) => {
      const y0 = TOP + (1467 - TOP) * u, e = edge(y0), a = e + (2 * PI - 2 * e) * v, A = a > PI ? a - 2 * PI : a, y = TOP + (lie(A) - TOP) * u,
        r = out(robe, a, min(y + (1437 - lie(A)) * u * step(0.85, 1, u) * 0.6, 1437)) + 9 * sin(a * 11 + 0.7 * sin(a * 3)) * step(0.35, 0.95, u) * step(0, 0.05, min(v, 1 - v));
      return [sin(a) * r, min(1467, y + 4 * sin(a * 7) * step(0.9, 1, u)), Z + cos(a) * r];
    }, bone: (u, v) => { const a = 0.6 + (2 * PI - 1.2) * v, h = step(0, 0.28, u), b = step(0.2, -0.75, cos(a)) * (1 - 0.35 * abs(sin(a))), l = clamp(0.5 + 1.4 * sin(a)); return { hips: 1 - h, back: h * b, skL: h * (1 - b) * l, skR: h * (1 - b) * (1 - l) }; },
    art: (x, y, z, n, as, u, v) => {
      const t = step(0.6, 1, u), e = edge(TOP + (1467 - TOP) * u), a = e + (2 * PI - 2 * e) * v, w = line(rows.map((r) => [r[0], r[2] - 5]), y), X = clamp(x, -w, w), zz = clamp(z, line(rows.map((r) => [r[0], r[3] + 5]), y), line([[1200, 1521], [1300, 1524], [1400, 1530], [1465, 1543]], y)), Y = (h) => max(y, 750) + (h - 8 - lie((a > PI ? a - 2 * PI : a))) * t;
      return { f: [C + X, Y(hemF(x))], view: 'robeF', s: [zz, Y(hemS(zz))], sv: 'robeS', b: [B - X, Y(hemB(x))], bv: 'robeB' };
    } }));
  const inner = loft([[745, 0, 100, 1330, 1522], [1000, 0, 118, 1320, 1528], [1200, 0, 122, 1310, 1540], [1350, 0, 128, 1305, 1550], [1400, 0, 136, 1300, 1560], [1440, 0, 152, 1290, 1574]]);
  main.push(sheet({ name: 'under', nu: 12, nv: 22, P: (u, v) => { const a = 3.9 * (v - 0.5), y = 750 + 706 * u, r = out(inner, a, y) + 5 * sin(a * 8 + 1) * step(0.3, 0.9, u); return [sin(a) * r, y + 4 * sin(a * 5) * step(0.9, 1, u), Z + cos(a) * r]; },
    bone: (u, v) => { const h = step(0, 0.25, u), s = step(0.24, 0.05, abs(v - 0.5)); return { hips: 1 - h, front: h * s, skL: h * (1 - s) * (v > 0.5 ? 1 : 0), skR: h * (1 - s) * (v > 0.5 ? 0 : 1) }; },
    art: (x, y, z, n, as, u, v) => same('under', [C + 430 * (v - 0.5) * (abs(v - 0.5) > 0.25 ? 0.5 / (abs(v - 0.5) * 2) : 1), y < 1212 ? fold(y, 1212, 1300) : min(y, 1452)]) }));

  /* ---------- what hangs over it ---------- */
  main.push(cloth({ name: 'tabard', nu: 12, nv: 4, P: (u, v) => [-76 + 152 * v, 746 + 578 * u, 1541 + 22 * u - 9 * (2 * v - 1) ** 2 + 3 * u * sin(v * 9 + 3 * u)], bone: (u) => two('hips', 'front', step(0, 0.18, u)), art: (x, y, z, n, as) => same('tabard', as.f) }));
  for (const s of SIDES) {
    main.push(cloth({ name: 'stole', nu: 14, nv: 3, out: s, P: (u, v) => { const q = 69 + 102 * v, y = 482 + 728 * u; return [s * q, y, 1540 - 0.55 * (q - 72) + line([[480, -38], [515, -14], [560, 4], [660, 6], [760, 7], [1210, 26]], y) + 2 * sin(u * 14 + v * 3)]; }, bone: (u) => { const a = step(0.28, 0.4, u), b = step(0.4, 0.6, u); return { torso: 1 - a, hips: a * (1 - b), front: b * 0.7, ['sk' + LR(s)]: b * 0.3 }; }, art: (x, y) => same('stoleF', [C - abs(x), y]) }));
    main.push(cloth({ name: 'stoleB', nu: 14, nv: 3, out: -s, P: (u, v) => { const q = 56 + 106 * v, y = 482 + 728 * u; return [s * q, y, line([[480, 1304], [620, 1300], [700, 1292], [750, 1285], [900, 1270], [1000, 1259], [1150, 1241], [1210, 1238]], y) + 0.002 * (q - 40) ** 2]; }, bone: (u) => { const t = step(0.33, 0.45, u), h = step(0, 0.12, u); return { torso: 1 - h, cape: h * (1 - t), train: h * t }; }, art: (x, y) => same('stoleB', [B - abs(x), y]) }));
    // the sash, looped from the front of his belt to the back
    const path = curve([[0.33, 762], [0.6, 822], [0.95, 890], [1.3, 925], [1.65, 938], [1.95, 922], [2.25, 880], [2.55, 822], [2.82, 760]].map(([a, y]) => { const r = out(robe, a, y) + 3; return [sin(a) * r, y, Z + cos(a) * r]; }), 6);
    main.push(sheet({ name: 'sash', nu: 26, nv: 4, out: s, P: (u, v) => {
      const t = clamp(u) * (path.length - 1), on = (d) => { const c = max(0, min(path.length - 1, t + d)), i = min(path.length - 2, Math.floor(c)); return path[i].map((e, k) => mix(e, path[i + 1][k], c - i)); }, p = on(0), before = on(-1.5), T = on(1.5).map((e, k) => e - before[k]), l = hypot(...T), N = [p[0] / 190, 0.12, (p[2] - Z) / 125], m = hypot(...N),
        W = [(T[1] * N[2] - T[2] * N[1]) / l / m, (T[2] * N[0] - T[0] * N[2]) / l / m, (T[0] * N[1] - T[1] * N[0]) / l / m], w = (v - 0.5) * mix(54, 74, sin(PI * clamp(u))), o = 5 * sin(v * 8 + 1) + 5;
      return [s * (p[0] - W[0] * w + (N[0] / m) * o), p[1] - W[1] * w, p[2] - W[2] * w + (N[2] / m) * o];
    }, bone: (u) => { const m = sin(PI * u); return { hips: 1 - 0.65 * m, ['sk' + LR(s)]: 0.65 * m }; }, art: (x, y, z, n, as, u, v) => same('sash', [fold(u * 470 + 40, 3, 229), 4 + 66 * v]) }));
  }

  /* ---------- beads ---------- */
  const beads = (pts, r, gap, bone, end = 0) => {
    const Q = curve(pts, 6), L = [0], m = new Raw(false);
    for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(...Q[i].map((v, k) => v - Q[i - 1][k])));
    const P = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / (L[i] - L[i - 1]); return Q[i - 1].map((v, k) => mix(v, Q[i][k], t)); }, shiny = (x, y, z, nn) => same('front', [C + 103 + 5 * nn[0], 489 - 5 * nn[1]], { shine: 0.4 });
    const ball = (c, r, a, b, w) => { const g = []; for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) { const e = (i / b) * PI, t = (j / a) * 2 * PI, N = [sin(e) * cos(t), cos(e), sin(e) * sin(t)]; g.push(m.v(at(c[0] + r * N[0], c[1] - r * N[1], c[2] + r * N[2]), N, 0x808080, w)); } for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const p = i * (a + 1) + j, q = p + a + 1; if (i) m.t(g[p], g[p + 1], g[q]); if (i < b - 1) m.t(g[p + 1], g[q + 1], g[q]); } };
    const w = (t) => Object.entries(bone(t)).filter(([, v]) => v > 0.004).map(([k, v]) => [rig.BONES[k], v]), n = Math.round(L.at(-1) / gap);
    for (let i = 0; i <= n; i++) ball(P((i / n) * L.at(-1)), i === n && end ? end : r, i === n && end ? 12 : 5, i === n && end ? 8 : 3, w(i / n));
    main.push(raw(m.mesh, { name: 'beads', art: shiny }), bar({ pts: Q, r: 1.3, n: 3, bone, art: shiny }));
  };
  beads([[-77, 497, 1530], [-55, 530, 1545], [-25, 550, 1550], [5, 555, 1551], [35, 548, 1549], [58, 528, 1544], [76, 497, 1530]], 4, 9.5, () => ({ torso: 1 }));
  const swing = (t) => ({ hips: 0.35, skL: 0.65 });
  beads([[188, 958, 1440], [196, 998, 1410], [199, 1022, 1367], [197, 1003, 1332], [190, 958, 1317]], 4, 10.5, swing);
  beads([[178, 950, 1450], [184, 1020, 1450], [190, 1094, 1450]], 4, 10.5, swing, 13);
  beads([[160, 930, 1483], [168, 994, 1483]], 3.6, 10, swing, 7);

  /* ---------- shoes ---------- */
  for (const s of SIDES) add({ name: 'shoe', side: s, box: [60, 142, 1405, 1472, 1432, 1610], cell: 4, tris: 300, skin: 'ft' + LR(s), art: (x, y, z, n, as) => ({ ...as, s: [mix(1552, 1604, clamp((z - 1440) / 165)), max(y, 1432)], f: [as.f[0], max(y, 1434)] }), prims: [form((q, y, z) => {
    const w = line([[1436, 24], [1480, 31], [1540, 33], [1580, 23], [1607, 4]], z), h = line([[1436, 50], [1500, 56], [1540, 42], [1580, 23], [1607, 8]], z);
    return max((hypot((q - 101) / w, max(0, 1467 - y) / h) - 1) * min(w, h) * 0.8, y - 1467, 1436 - z, z - 1607);
  }, { side: s })] });

  /* ---------- his staff: its picture stands at x 2495.5, and he grips it at y 735 ---------- */
  const [GX, GY, GZ] = rig.gear, up = GY - 735, sx = 2495.5, art = (view) => (x, y, z) => { const Y = y - up; return same(view, [sx + (x - GX), Y], { s: [sx + (view === 'sun' ? x - GX : z - GZ), Y], shine: 0.25 }); };
  add({ name: 'sun', box: [GX - 104, GX + 104, up + 155, up + 404, GZ - 18, GZ + 18], cell: 2.7, tris: 1900, skin: 'gear', art: art('sun'), prims: [form((x, y, z) => {
    const Y = y - up, X = sx + x - GX, d = max(sil(X, Y), Y - 401, hypot(X - sx, Y - 262) - (Y > 330 ? 400 : 102), 158 - Y), r = abs(hypot(x - GX, Y - 262) - 88), t = 1.8 + min(10, max(0, -d) * 0.95) + 3.5 * (lum('sun', X, Y) - 0.35) - 2 * step(8, 4, r);
    return max(d, (abs(z - GZ) - t) * 0.75);
  })] });
  const onStaff = ([x, y]) => [GX + x, up + y, GZ];
  spikes([[[0, 166], [0, 84], 13], ...SIDES.flatMap((s) => [[[62 * s, 196], [122 * s, 141], 13], [[96 * s, 263], [172 * s, 263], 12], [[64 * s, 330], [122 * s, 387], 12]])], onStaff, 'gear', art('sun'));
  for (const s of SIDES) for (const p of [[[40, 174], [45, 158], [50, 145], [55, 130]], [[92, 224], [104, 219], [116, 209], [132, 208]], [[92, 302], [104, 307], [116, 316], [132, 319]]]) main.push(bar({ pts: curve(p.map(([a, b]) => onStaff([a * s, b])), 3), r: [7, 6.5, 6, 5.6, 5.2, 4.8, 4.2, 3.4, 2.4, 0.8], n: 5, bone: 'gear', art: art('sun') }));
  main.push(lathe({ name: 'staff', o: [GX, up, GZ], dir: [0, 1, 0], n: 10, bone: 'gear', art: art('staff'), profile: [[394, 24], [397, 19], [403, 19], [408, 21], [413, 19], [445, 21], [462, 16], [472, 20], [477, 21], [481, 18], [487, 22], [492, 19], [500, 15.5], [514, 14.5], [527, 19.5], [533, 18], [541, 15], [550, 13], [634, 13], [644, 18], [650, 16], [656, 13], [1160, 12.5], [1169, 16.5], [1176, 13], [1316, 12.5], [1323, 15.5], [1328, 15], [1333, 17.5], [1339, 14], [1357, 14.5], [1373, 22.5], [1383, 13], [1394, 16.5], [1402, 14], [1410, 11.5], [1450, 1.5]] }));
  for (const e of SIDES) main.push(bar({ pts: curve([[14, 414], [26, 407], [35, 414], [35, 426], [26, 438], [19, 450], [24, 460], [29, 456]].map(([a, b]) => [GX + e * a, b + up, GZ]), 3), r: 3.6, n: 5, bone: 'gear', art: art('staff') }));
  return { main };
}
await sculptLocal(import.meta.url, 'usher', make, { shadow: 1200 });
