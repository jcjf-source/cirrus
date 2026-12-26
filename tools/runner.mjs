// The Dovecote Runner of the Halcyon Shelf, after his turnaround: a jointed runner of white marble in rags, a brass dovecote strapped to his back with
// the doves still in it, and the crown of light that he holds up to call them. In the picture of his side he looks to the left; tools/locals.py turns
// it round, and z here is counted after that. Run tools/locals.py runner first. Writes js/mesh/foe_runner.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';

function make({ rig, K, lum, form, along, trim, part, cloth, foot, lathe, bar, hoop }) {
  const main = [], glow = [], add = (o) => main.push(part(o)), two = (a, b, t) => ({ [a]: 1 - t, [b]: t });
  const C = rig.front, B = rig.back, same = (view, f, more) => ({ f, view, s: f, sv: view, b: f, bv: view, ...more });
  const fold = (v, l, r) => { const w = r - l, t = ((((v - l) / w) % 2) + 2) % 2; return l + (t > 1 ? 2 - t : t) * w; };
  const stone = (x, y, z, n) => same('stone', (abs(n[1]) > 0.7 ? [x, z] : abs(n[0]) > 0.7 ? [z, y] : [x, y]).map((v) => fold(v, -96, 96)));
  const near = (P, x, y) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], u = c - a, v = e - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v)); d = min(d, hypot(x - a - u * t, y - b - v * t)); } return d; };

  /* ---------- trunk: marble, open below the ribs, and what is wound about it ---------- */
  const trunk = loft([[346, 0, 66, 1512, 1604], [358, 0, 92, 1498, 1622], [372, 0, 118, 1488, 1634], [390, 0, 126, 1480, 1646], [410, 0, 128, 1474, 1658], [440, 0, 126, 1470, 1669], [490, 0, 121, 1470, 1682], [540, 0, 117, 1470, 1681], [575, 0, 114, 1471, 1676], [605, 0, 112, 1474, 1668], [640, 0, 106, 1480, 1656], [670, 0, 110, 1478, 1662]], { fat: 2.3, soft: 5 }),
    bands = [[[[528, 352], [560, 395], [612, 452], [690, 506], [745, 534], [790, 545]], 27], [[[706, 352], [672, 408], [622, 470], [560, 560], [512, 628]], 21], [[[596, 484], [660, 566], [728, 628]], 24]],
    wound = (x, y) => { let d = 1e9; for (const [P, w] of bands) d = min(d, near(P, C + x, y) - w); return d; },
    // the arch under his ribs
    open = (x, y) => max(hypot(x / 62, min(0, y - 612) / 56) - 1, (y - 655) / 40);
  const cream = (x, y, z, n, as) => { const s = [z > 1606 ? z : fold(z, 1612, 1662), y]; const f = [C + clamp(x, -118, 118), max(y, 358) + 0.3 * max(0, 1636 - z) * step(415, 372, y)]; return y < 400 && z > 1490 ? same('front', f, { tag: 1 }) : z < 1518 ? same('linen', [fold(x, -46, 46), fold(y, -46, 46)], { tag: 2 }) : { f, s: abs(x) < 70 ? as.f : s, sv: abs(x) < 70 ? 'front' : 'side', b: as.f, bv: 'front', tag: abs(x) < 70 }; };
  add({ name: 'trunk', box: [-136, 136, 340, 668, 1462, 1700], cell: 5.4, tris: 1950, skin: (x, y) => two('hips', 'torso', step(690, 640, y)), art: cream, prims: [
    form((x, y, z) => {
      const q = abs(x), f = step(1580, 1630, z), d = trunk(q, y, z), o = open(x, y);
      return max(d + 18 * step(0.02, -0.14, o) * f - 6 * step(3, -4, wound(x, y)) * f - 5 * step(560, 585, y + 0.25 * (z - 1600)) * step(1640, 1600, z) - 5 * (lum('front', C + x, y) - 0.5) * f * step(0.05, 0.12, abs(o)), 342 - y, y - 664);
    }),
    // muscle
    ...SIDES.map((s) => form((q, y, z) => (hypot((q - 62) / 50, (y - 478) / 44, (z - 1642) / 34) - 1) * 34, { side: s, k: 0.02 })),
  ] });
  // straps: over his shoulders, past the buckle and round under his arms to the cage
  const over = [[1470, 356], [1510, 350], [1556, 347], [1590, 362], [1612, 398], [1626, 440], [1624, 500], [1600, 540], [1560, 585], [1516, 622], [1470, 645]];
  const hide = (x, y, z, n) => { const on = z > 1600 && y > 400; return same('front', on ? [728 + clamp((abs(x) - line([[350, 100], [440, 111], [500, 116], [650, 118]], y)) * 0.7 + (1632 - z) * 0.45, -11, 12), y] : [730 + clamp(near(over, z, y) * Math.sign(z - 1556) * 0.8, -11, 11), clamp(470 + fold(z, 0, 90), 385, 620)], { tag: on }); };
  for (const s of SIDES) add({ name: 'strap', side: s, box: [68, 142, 338, 652, 1462, 1690], cell: 3.4, tris: 460, skin: 'torso', art: hide, prims: [
    form((q, y, z) => { const d = trunk(q, y, z) - 8, m = line([[350, 100], [440, 111], [500, 116], [650, 118]], y); return max(abs(d) - 4, near(over, z, y) - 14, z > 1596 || y < 420 ? max(q - m - 8, m - q - 14) : -9); }, { side: s })] });
  { // the end of one, and the gold plate, on his right
    const on = (q, y, o) => { let z = 1560; while (z < 1720 && trunk(q, y, z) < o) z++; return z; };
    main.push(cloth({ name: 'tongue', nu: 5, nv: 1, P: (u, v) => { const y = 478 + 78 * u, q = line([[478, 110], [520, 118], [556, 132]], y) + 24 * (0.5 - v); return [-q, y, on(min(q, 118), y, 15) + 2 + 4 * u]; }, bone: () => ({ torso: 1 }), art: (x, y, z, n, as) => same('front', as.f) }));
    main.push(cloth({ name: 'plate', nu: 2, nv: 6, P: (u, v) => { const q = mix(126, 72, v), y = 438 + 8 * bump(v - 0.18, 0.3) - 5 * v + 17 * (u - 0.5); return [-q, y, on(q, y, 14) + 3 * sin(PI * u)]; }, bone: () => ({ torso: 1 }), art: (x, y, z, n, as) => same('front', as.f) }));
  }

  /* ---------- neck and head ---------- */
  const neck = loft([[250, 0, 24, 1538, 1586], [300, 0, 32, 1531, 1594], [330, 0, 38, 1524, 1606], [352, 0, 46, 1516, 1612], [372, 0, 60, 1510, 1620], [396, 0, 60, 1510, 1640]], { soft: 6 });
  add({ name: 'neck', box: [-70, 70, 248, 398, 1500, 1650], cell: 4.4, tris: 460, skin: (x, y) => two('torso', 'head', step(372, 318, y)), art: (x, y, z, n, as) => (z < 1535 ? { ...as, b: [clamp(z, 1536, 1600), y], bv: 'side' } : { ...as, f: [as.f[0], max(y, 338)] }), prims: [form((x, y, z) => { const q = abs(x); return max(neck(q, y, z) - 4 * step(4, 9, abs(q - 26)) * step(330, 345, y) - 5 * (lum('front', C + x, max(y, 340)) - 0.4), 252 - y, y - 396); })] });
  const head = loft([[149.5, 0, 1, 1584, 1590], [151, 0, 13, 1569, 1604], [154, 0, 24, 1557, 1616], [159, 0, 34, 1545, 1629], [166, 0, 43.5, 1534, 1641], [178, 0, 53, 1523, 1654], [200, 0, 61.5, 1516, 1667], [225, 0, 63, 1514, 1675], [250, 0, 61, 1516, 1677], [268, 0, 58, 1528, 1677], [290, 0, 52, 1552, 1673], [310, 0, 44, 1590, 1667], [324, 0, 33, 1626, 1663], [332, 0, 18, 1640, 1656], [335, 0, 6, 1645, 1652]], { soft: 1.5, keel: 4, kw: 30 });
  add({ name: 'head', box: [-68, 68, 148, 338, 1508, 1684], cell: 3.6, tris: 1500, skin: 'head', art: (x, y, z, n, as) => ({ ...as, b: [1520 + 0.55 * (62 - abs(x)), min(y, 262)], bv: 'side' }), prims: [form((x, y, z) => max(head(abs(x), y, z), 149.5 - y, y - 335, (y - mix(262, 330, step(1530, 1640, z))) * 0.7))] });
  for (const s of SIDES) main.push(lathe({ o: [s * 56, 251, 1577], dir: [s, 0, 0], n: 18, bone: 'head', profile: [[0, 25], [9, 25], [12, 22], [10.5, 20], [12, 17], [13, 0]], art: (x, y, z, n, as) => same('side', as.s) }));

  /* ---------- hips, belts ---------- */
  const hips = loft([[636, 0, 100, 1486, 1656], [652, 0, 108, 1480, 1664], [690, 0, 117, 1474, 1674], [720, 0, 130, 1470, 1682], [750, 0, 143, 1468, 1682], [774, 0, 141, 1474, 1674], [790, 0, 124, 1494, 1660]], { fat: 2.2, soft: 6 });
  add({ name: 'hips', box: [-155, 155, 634, 794, 1458, 1696], cell: 5, tris: 1250, skin: (x, y) => two('hips', 'torso', step(680, 640, y)), art: (x, y, z, n, as) => (z < 1515 && abs(x) < 118 ? same('linen', [fold(x, -46, 46), fold(y, -46, 46)], { tag: 1 }) : { f: as.f, s: as.s, sv: 'hipS', b: [B - x, max(y, 754)] }), prims: [
    form((x, y, z) => max(hips(abs(x), y, z) - 14 * (lum('front', C + x, y) - 0.42) * step(1590, 1640, z) - 9 * (lum('hipS', z, y) - 0.42) * step(1640, 1600, z) * step(1480, 1500, z), 638 - y, y - 790))] });
  main.push(bar({ pts: Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * 2 * PI; return [-86 + 10 * cos(t) + 4 * sin(t), 714 + 15 * sin(t), 1690 + 2 * cos(t)]; }), r: 2.6, n: 5, close: true, bone: 'hips', art: () => same('front', [540, 703], { shine: 0.35 }) }));
  const brass = (x, y, z, n, as) => same('front', [as.f[0] + 2 * n[0], y], { shine: 0.3 }), swing = (t) => two('hips', 'skR', 0.3 + 0.7 * t);
  main.push(bar({ name: 'chain', pts: curve([[-88, 724, 1692], [-96, 760, 1688], [-114, 790, 1678], [-140, 806, 1660], [-156, 803, 1642], [-160, 812, 1636], [-176, 842, 1628]], 3), r: 3.4, n: 4, bone: swing, art: brass }),
    bar({ name: 'chain', pts: curve([[-86, 726, 1693], [-104, 780, 1688], [-128, 824, 1674], [-148, 840, 1656], [-157, 826, 1642], [-158, 806, 1640]], 3), r: 3.4, n: 4, bone: swing, art: brass }),
    bar({ pts: hoop([-183, 858, 1626], [0.3, 0, 1], 12, 12), r: 2, n: 4, close: true, bone: 'skR', art: brass }));

  /* ---------- his skirt ---------- */
  const dim = (x, y) => 1684 - 0.0034 * x * x + line([[748, -3], [800, 3], [900, 2], [1230, -8]], y);
  main.push(cloth({ name: 'loin', nu: 16, nv: 9, P: (u, v) => { const y = 748 + 480 * u, x = mix(-88, 74, v); return [x, y, dim(x, y) + 9 * sin(v * 15 + 1.6 * sin(u * 4)) * step(0, 0.25, u)]; }, bone: (u) => two('hips', 'front', step(0, 0.16, u)), art: (x, y, z, n, as) => same('loin', as.f) }));
  for (const s of SIDES) {
    const n = LR(s), long = s < 0 ? 1146 : 990, wide = s < 0 ? [[748, 130], [775, 146], [800, 160], [875, 168], [925, 192], [975, 217], [1025, 278], [1050, 308], [1100, 340], [1150, 345]] : [[748, 130], [775, 143], [800, 149], [830, 157], [875, 164], [925, 175], [990, 177]];
    main.push(cloth({ name: 'flap', nu: s < 0 ? 16 : 11, nv: 16, out: s, P: (u, v) => {
      const y = 748 + (long - 748) * u, a = mix(0.36, 2.25, v), w = line(wide, y), e = 1 + 0.035 * sin(a * 13 + 1.4 * u) * step(0.05, 0.4, u), c = cos(a);
      return [s * w * sin(a) * e, y, 1574 + c * ((c > 0 ? 106 : 100) - 14 * step(785, 748, y)) * e - max(0, w - 180) * 0.35 * sin(a)];
    }, bone: (u, v) => { const h = step(0, 0.2, u), t = s < 0 ? step(0.45, 1, u) * 0.7 : 0; return { hips: 1 - h, ['sk' + n]: h * (1 - t), ...(t && { tail: h * t }) }; },
      art: (x, y, z, nn, as) => (nn[2] > 0.36 || (s < 0 && y > 890) ? same('flapF', as.f, { tag: 1 }) : same('skirtS', as.s)) }));
  }
  const R = [[748, -128], [775, -146], [800, -161], [870, -167], [925, -190], [950, -207], [1000, -240], [1050, -304], [1100, -340], [1285, -354]], L = [[748, 130], [775, 142], [800, 147], [830, 156], [900, 167], [990, 170], [1285, 40]];
  main.push(cloth({ name: 'back', nu: 22, nv: 20, out: -1, P: (u, v) => { const y = 748 + 532 * u, x = mix(line(R, y), line(L, y), v), e = min(1, abs(x / 152)); return [x, y, line([[748, 1484], [785, 1466], [800, 1462], [900, 1460], [1000, 1450], [1100, 1438], [1280, 1428]], y) + 84 * e ** 3 - 0.34 * max(0, -x - 160) + 7 * sin(x * 0.075 + 1.5 * sin(u * 3)) * step(0, 0.3, u)]; },
    bone: (u, v) => { const y = 748 + 532 * u, x = mix(line(R, y), line(L, y), v), h = step(0, 0.14, u), t = step(-90, -230, x) * step(0.2, 0.5, u) * 0.85, l = 0.45 * step(50, 140, abs(x)) * (1 - t); return { hips: 1 - h, back: h * (1 - t - l), tail: h * t, [x < 0 ? 'skR' : 'skL']: h * l }; },
    art: (x, y, z, n, as) => same('skirtB', as.b) }));

  /* ---------- legs ---------- */
  const thigh = loft([[770, 86, 50, 1484, 1640], [860, 94, 50, 1500, 1652], [925, 98, 45, 1518, 1649], [950, 99, 44, 1522, 1642], [975, 99, 43.5, 1524, 1637], [1000, 99, 43, 1525, 1630], [1025, 99, 42, 1527, 1624], [1050, 99, 42, 1536, 1618], [1070, 99, 40, 1540, 1612]], { fat: 2.15 }),
    shin = loft([[1092, 108, 38, 1524, 1604], [1125, 108, 41, 1507, 1604], [1150, 110, 44, 1497, 1596], [1175, 111, 46, 1490, 1588], [1200, 112, 45.5, 1489, 1583], [1225, 114, 41, 1493, 1578], [1250, 118, 34, 1498, 1573], [1275, 120, 29.5, 1500, 1569], [1300, 121, 27, 1502, 1566], [1325, 122, 26.5, 1502, 1564], [1350, 123.5, 29, 1500, 1570], [1375, 125, 33.5, 1504, 1578]], { fat: 2.1, keel: 3, kw: 12 });
  for (const s of SIDES) {
    const n = LR(s), own = (x, y, z, nn, as) => ({ f: [C + abs(x), y], s: as.s, b: [B + abs(x), y] });
    add({ name: 'thigh', side: s, box: [30, 150, 775, 1078, 1476, 1660], cell: 5, tris: 560, skin: 'th' + n, art: (x, y, z, nn, as) => { const Y = y < 912 ? fold(y, 912, 990) : y; return { f: [C + clamp(abs(x), 62, 140), y < 880 ? fold(y, 880, 960) : y], s: [clamp(z, 1530, 1642), Y], b: [1530 + fold(abs(x), 60, 140) * 0.5 - 20, Y], bv: 'side' }; }, prims: [
      form((q, y, z) => { const c = (q - 108) / 36, hem = z > 1560 ? mix(1062, 1040 + 26 * min(1, c * c), step(1590, 1612, z)) : mix(1062, 1048, step(1555, 1530, z)); return max(thigh(q, y, z), 778 - y, (y - hem) * 0.8); }, { side: s })] });
    add({ name: 'kneecap', side: s, box: [70, 146, 1048, 1134, 1560, 1630], cell: 3.6, tris: 260, skin: () => two('th' + n, 'sn' + n, 0.5), art: own, prims: [form((q, y, z) => { const c = abs(q - 108), v = abs(y - 1090); return max(c - 35, (hypot(c / 36, v / 41) - 1) * 34, 1572 - z, z - 1623 + 0.75 * max(0, c - 15) + 0.4 * max(0, v - 18), c * 0.72 + v * 0.7 - 42); }, { side: s })] });
    main.push(lathe({ name: 'knee', o: [s * 72, 1079, 1556], dir: [s, 0, 0], n: 12, bone: 'sn' + n, profile: [[0, 24], [16, 26], [18, 21], [24, 21], [26, 26], [48, 26], [50, 21], [54, 21], [56, 26.5], [66, 26.5], [68, 24], [67, 13], [69, 0]], art: (x, y, z, nn, as) => (abs(nn[0]) > 0.7 ? same('side', as.s, { tag: 1 }) : { f: [C + 74, 1084], s: [1555, 1100], b: [B - 100 + clamp((abs(x) - 106) * 0.9, -30, 30), clamp(y, 1062, 1098)] }) }));
    add({ name: 'shin', side: s, box: [60, 164, 1090, 1382, 1482, 1610], cell: 4.4, tris: 700, skin: 'sn' + n, art: own, prims: [form((q, y, z) => { const c = clamp(abs(q - 108) / 40), top = mix(1104, 1134 - 34 * c * c, step(1570, 1590, z)) + 8 * step(1530, 1510, z), d = q - 125, hem = 1376 - 12 * (1 - clamp(abs(d) / 30) ** 2) * step(1545, 1565, z); return max(shin(q, y, z), top - y, y - hem); }, { side: s })] });
    main.push(lathe({ name: 'ankle', o: [s * 101, 1390, 1524], dir: [s, 0, 0], n: 12, bone: 'ft' + n, profile: [[0, 18], [10, 20], [12, 15], [34, 15], [36, 20], [46, 20], [48, 16], [47, 12], [49, 0]], art: (x, y, z, nn, as) => (abs(nn[0]) > 0.7 ? same('side', as.s, { tag: 1 }) : same('front', [748 + clamp(abs(x) - 124, -10, 10), 1373])) }));
    main.push(foot({ s, e: 0.82, turn: 0.3, tris: 640, heel: 37, ball: 17, high: [[-60, 46], [-40, 70], [0, 80], [36, 92], [60, 90], [90, 66], [118, 46], [140, 34]], art: (x, y, z, nn, as) => ({ f: [C + abs(x), clamp(y, 1384, 1451)], s: [z, max(y, 1388)], b: [B + clamp(abs(x), 108, 150), max(y, 1392)] }) }));
  }

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), up = (x, y, z, nn, as) => ({ f: [C - abs(x), y], s: as.s, b: [B + abs(x), y] }), low = s < 0 ? (x, y, z, nn, as) => ({ f: [C - abs(x), y], s: [y > 655 && y < 745 ? 1555 : z, y > 655 && y < 745 ? 780 : y], sv: y > 655 && y < 745 ? 'skirtB' : 'side', b: [B + abs(x), y], tag: y > 655 && y < 745 }) : (x, y, z, nn, as) => ({ f: [C + abs(x), y], s: as.s, b: [B + abs(x), y] });
    add({ name: 'cap', side: s, box: [128, 220, 368, 494, 1484, 1606], cell: 4, tris: 620, skin: () => two('torso', 'sh' + n, 0.65), art: (x, y, z, nn, as) => (nn[1] > 0.75 ? same('side', [z, max(388, 432 - abs(z - 1546))], { tag: 1 }) : up(x, y, z, nn, as)), prims: [form((q, y, z) => { const d = (hypot(max(0, q - 146) / 64, min(0, y - 444) / 68, (z - 1546) / 55) - 1) * 56, hem = 486 - 0.34 * (212 - q) - 6 * bump(z - 1546, 50); return max(abs(d + 5) - 5, y - hem, 136 - q + 0.12 * (y - 430)); }, { side: s })] });
    main.push(lathe({ o: [s * 116, 440, 1545], dir: [s, 0, 0], n: 10, bone: 'torso', profile: [[0, 30], [8, 34], [14, 28], [20, 34], [28, 34], [32, 28], [44, 26], [60, 0]], art: () => same('front', [480, 468]) }));
    add({ name: 'upper', side: s, box: [138, 256, 440, 610, 1475, 1600], cell: 4.2, tris: 620, skin: 'ua' + n, art: up, prims: [along('ua' + n, (x, y, z) => { const r = line([[14, 20], [28, 31], [50, 35], [95, 34], [135, 31], [160, 29], [172, 25]], y); return max((hypot(x / r, (z + 1) / (r * 1.2)) - 1) * r, 14 - y, y - 168 + 24 * bump(x, 24) * step(-6, 12, z)); })] });
    main.push(lathe({ o: [s * 212, 603, 1527], dir: [s, -0.12, 0], n: 12, bone: 'la' + n, profile: [[0, 0], [0, 15], [6, 20], [12, 16], [14, 22], [22, 22], [24, 17], [30, 17], [32, 22], [40, 22], [42, 16], [48, 18], [50, 12], [52, 0]], art: (x, y, z, nn, as) => (abs(x) > 256 ? same('side', as.s) : same('front', [C - clamp(abs(x), 218, 254), clamp(y, 588, 622)])) }));
    add({ name: 'fore', side: s, box: [215, 345, 592, 780, 1500, 1620], cell: 4, tris: 620, skin: 'la' + n, art: low, prims: [
      along('la' + n, (x, y, z) => { const r = line([[-8, 20], [16, 30], [45, 34], [80, 33], [120, 27], [155, 22], [170, 25], [180, 24]], y); return max((hypot(x / r, z / (r * 1.14)) - 1) * r, 10 - y - 16 * step(6, 22, abs(x)) * step(10, -8, z), y - 178); }),
      ...(s < 0 ? [along('laR', (x, y, z) => { const r = line([[16, 30], [45, 34], [80, 33], [120, 27], [155, 22]], y) + 5 + 2 * sin(y * 0.5 + x * 0.09); return max((hypot(x / r, z / (r * 1.14)) - 1) * r, abs(y - 100 + 0.5 * x) - 22); })] : []),
    ] });
    main.push(lathe({ name: 'wrist', o: [s * 312, 762, 1584], dir: [s * 0.42, 1, 0.2], n: 9, bone: 'ha' + n, profile: [[0, 15], [8, 17], [14, 15], [22, 14]], art: (x) => same('front', [748 + clamp(abs(x) - 316, -10, 10), 1373]) }));
    // a hand, half open: the back of it outward, his thumb before
    const P = (list, r) => form((q, y, z) => { let d = 1e9; for (let i = 1; i < list.length; i++) { const A = list[i - 1], E = list[i], e = E.map((v, k) => v - A[k]), t = clamp(((q - A[0]) * e[0] + (y - A[1]) * e[1] + (z - A[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2)); d = min(d, hypot(q - A[0] - e[0] * t, y - A[1] - e[1] * t, z - A[2] - e[2] * t) - r * (1 - 0.1 * (i - 1 + t))); } return d; }, { side: s, k: 0.004 });
    add({ name: 'hand', side: s, box: [278, 372, 768, 918, 1562, 1664], cell: 3, tris: 900, skin: 'ha' + n, art: (x, y, z, nn, as) => ({ f: [C + abs(x), y], s: nn[0] * s < -0.2 ? [clamp(z, 1580, 1622), clamp(y, 782, 822)] : as.s, b: [B + abs(x), y], tag: nn[0] * s < -0.2 }), prims: [
      form((q, y, z) => { const m = line([[775, 318], [800, 325], [835, 344]], y), w = line([[775, 13], [800, 15], [835, 11]], y), a = line([[775, 1573], [840, 1569]], y), b = line([[775, 1622], [800, 1634], [840, 1643]], y); return max((hypot((q - m) / w, 0) - 1) * w, a - z, z - b, 776 - y, y - 842); }, { side: s, k: 0.004 }),
      P([[349, 836, 1633], [355, 862, 1640], [348, 884, 1645], [338, 902, 1644]], 8.4), P([[350, 838, 1615], [356, 866, 1621], [349, 892, 1625], [338, 912, 1624]], 8.6), P([[350, 838, 1597], [355, 866, 1601], [348, 890, 1603], [338, 906, 1602]], 8.2), P([[348, 836, 1579], [352, 860, 1581], [345, 878, 1582], [337, 891, 1581]], 7.4),
      P([[318, 790, 1632], [302, 812, 1646], [294, 836, 1650], [291, 856, 1649]], 9),
    ] });
  }
  // over his left arm, and hanging from it
  const ring = curve([[74, 1688, 486, 540], [120, 1662, 500, 566], [168, 1622, 511, 590], [212, 1592, 512, 580], [246, 1574, 506, 588], [266, 1540, 508, 592], [252, 1500, 508, 584], [205, 1482, 516, 572], [140, 1478, 520, 566]], 6);
  main.push(cloth({ name: 'drape', nu: 5, nv: 26, P: (u, v) => { const t = clamp(v) * (ring.length - 1), j = min(ring.length - 2, Math.floor(t)), q = ring[j].map((e, k) => mix(e, ring[j + 1][k], t - j)), g = 5 * sin(u * 9 + v * 4); return [q[0] + g * 0.4, mix(q[2], q[3], u) , q[1] + (v < 0.6 ? g : -g) + (v < 0.5 ? 5 : 0)]; },
    bone: (u, v) => two('torso', 'uaL', step(0.05, 0.32, v) * step(1.05, 0.8, v)), art: (x, y, z, n, as) => ({ f: as.f, view: 'drape', s: [C + clamp(x, 0, 245) - 0.5 * max(0, 1575 - z), y], sv: 'drape', b: as.b, bv: 'drapeB' }) }));
  main.push(cloth({ name: 'ragL', nu: 18, nv: 4, out: -1, P: (u, v) => { const y = 535 + 521 * u, x = mix(278, 174, v); return [x, y, 1484 + 0.004 * (x - 226) ** 2 - 14 * step(0, 0.12, u) + 10 * sin(u * 8) * u + 5 * sin(v * 6 + u * 5)]; }, bone: (u) => two('uaL', 'ragL', step(0.03, 0.16, u)), art: (x, y, z, n, as) => same('ragL', as.b) }));
  main.push(cloth({ name: 'ragR', nu: 14, nv: 4, P: (u, v) => { const x = mix(357, 156, u), y0 = line([[156, 772], [200, 752], [236, 702], [274, 688], [300, 680], [358, 662]], x), y1 = line([[156, 810], [200, 806], [246, 792], [256, 750], [274, 724], [300, 716], [358, 706]], x); return [x - C, mix(y0, y1, v), 1612 - 34 * u + 9 * sin(u * 9 + v) * step(0.1, 0.4, u) + 4 * sin(v * 6)]; }, bone: (u) => two('laR', 'ragR', step(0.2, 0.45, u)), art: (x, y, z, n, as) => same('ragR', as.f) }));

  /* ---------- the dovecote: its middle, and half its width and depth ---------- */
  const Z = 1350, HX = 126, HZ = 114;
  // each side of it, u to the right along it as we face that side: how the picture of it goes, and where it is
  const face = [
    { at: (u, y, o = 0) => [HX + o, y, Z - u], pic: (u, y) => ['side', [Z - u, y]], w: HZ, n: [1, 0, 0] }, { at: (u, y, o = 0) => [-HX - o, y, Z + u], pic: (u, y) => ['side', [Z - u, y]], w: HZ, n: [-1, 0, 0] },
    { at: (u, y, o = 0) => [-u, y, Z - HZ - o], pic: (u, y) => ['back', [B + u, y]], w: HX, n: [0, 0, -1] }, { at: (u, y, o = 0) => [u, y, Z + HZ + o], pic: (u, y) => ['back', [B + u, y]], w: HX, n: [0, 0, 1] },
  ];
  const local = (F, x, z) => (F.w === HX ? (F.n[2] < 0 ? -x : x) : F.n[0] > 0 ? Z - z : z - Z), all = (x, y, z, n) => { const F = abs(n[0]) > abs(n[2]) ? face[n[0] > 0 ? 0 : 1] : face[n[2] < 0 ? 2 : 3], [v, p] = F.pic(local(F, x, z), y); return same(v, p, { shine: 0, tag: face.indexOf(F) }); };
  const box = (hx, hz, y0, y1, r = 1.5) => (x, y, z) => { const d = [abs(x) - hx + r, abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r, abs(z - Z) - hz + r]; return hypot(...d.map((v) => max(0, v))) + min(0, max(...d)) - r; };
  // flat things laid out by hand: rows of [half width, half depth, y] going down
  const shell = (rows, o = {}) => { for (const F of face) for (let i = 0; i < rows.length - 1; i++) { const [a, b, y0] = rows[i], [c, d, y1] = rows[i + 1], X = F.w === HX, w0 = X ? a : b, w1 = X ? c : d, o0 = (X ? b : a) - (X ? HZ : HX), o1 = (X ? d : c) - (X ? HZ : HX); if (abs(y0 - y1) + abs(o0 - o1) + abs(w0 - w1) < 0.1) continue; main.push(cloth({ name: 'shell', cut: false, nu: 1, nv: o.nv ?? 2, out: -1, P: (u, v) => F.at(mix(-1, 1, v) * mix(w0, w1, u), mix(y0, y1, u), mix(o0, o1, u)), bone: () => ({ cage: 1 }), art: (x, y, z, n) => { const [V, p] = F.pic(local(F, x, z), clamp(mix(y0, y1, 0.5) + (y - mix(y0, y1, 0.5)) * 0.9, 0, 2e3)); return same(V, p, { shine: 0 }); } })); } };
  // cornice, rail and foot
  shell([[126, 112, 358], [137, 127, 360], [138, 128, 366], [136, 126, 372], [131, 120, 375], [129, 118, 385], [126, 114, 386], [118, 106, 386]]);
  shell([[118, 106, 529], [127, 115, 529], [127, 115, 545], [118, 106, 545]]);
  shell([[118, 106, 673], [126, 114, 673], [126, 114, 684], [132, 121, 686], [132, 121, 692], [128, 116, 693], [128, 116, 709], [135, 124, 712], [135, 124, 718], [120, 108, 718]]);
  main.push(cloth({ name: 'floor', cut: false, nu: 1, nv: 1, out: 1, P: (u, v) => [mix(-120, 120, v), 676, mix(Z - 108, Z + 108, u)], bone: () => ({ cage: 1 }), art: (x, y, z, n) => same('back', [B + x * 0.8, 680]) }), cloth({ name: 'under', cut: false, nu: 1, nv: 1, out: -1, P: (u, v) => [mix(-122, 122, v), 717, mix(Z - 110, Z + 110, u)], bone: () => ({ cage: 1 }), art: (x) => same('back', [B + x * 0.8, 680]) }));
  // posts, feet and finials at the corners
  for (const a of SIDES) for (const b of SIDES) {
    const X = a * 117.5, Q = Z + b * 105.5;
    // its four sides, as whichever side of the house they lie on is painted
    for (const F of face) {
      const G = F.n[0] ? face[a > 0 ? 0 : 1] : face[b < 0 ? 2 : 3];
      main.push(cloth({ name: 'post', cut: false, nu: 1, nv: 1, out: -1, P: (u, v) => { const e = mix(-8.5, 8.5, v), y = mix(386, 673, u); return F.n[0] ? [X + F.n[0] * 8.5, y, Q - F.n[0] * e] : [X + F.n[2] * e, y, Q + F.n[2] * 8.5]; }, bone: () => ({ cage: 1 }), art: (x, y, z) => { const [V, p] = G.pic(clamp(local(G, x, z), 3 - G.w, G.w - 3), y); return same(V, p, { shine: 0 }); } }));
    }
    main.push(lathe({ o: [a * 124, 361, Z + b * 113], dir: [0, -1, 0], n: 8, bone: 'cage', profile: [[0, 8], [4, 8], [6, 5], [12, 8.5], [18, 9], [24, 5], [27, 6], [29, 4], [36, 5], [48, 0.6]], art: (x, y, z, n) => same('side', [1472 - 8 + clamp((x - a * 124) + (z - Z - b * 113), -6, 6) - 6, y], { shine: 0.2 }) }));
    add({ name: 'foot', box: [...[a * 88, a * 142].sort((p, q) => p - q), 714, 748, ...[Z + b * 76, Z + b * 130].sort((p, q) => p - q)], cell: 3.4, tris: 130, skin: 'cage', art: all, prims: [form((x, y, z) => {
      const e = line([[716, 0], [738, 0], [746, 5]], y), p = 132 + e - abs(x), q = 121 + e - abs(z - Z), r = line([[716, 40], [724, 25], [736, 16], [746, 18]], y);
      return max(-p, -q, 716 - y, y - 745, min(max(p - 14, q - r), max(q - 14, p - r)));
    })] });
  }
  // bars, columns and arches on every side, over two floors
  const thin = (pts, r, F, more = {}) => main.push(bar({ name: 'bars', pts, r, n: 3, bone: 'cage', art: (x, y, z) => { const [V, p] = F.pic(local(F, x, z), y); return same(V, p, { shine: 0 }); }, ...more }));
  for (const F of face) for (const [top, spring, foot0] of [[388, 434, 529], [546, 592, 673]]) {
    const e = F.w - 17, m = F.w === HX ? 39 : 35.5, bays = [[-e, -m - 4], [-m + 4, m - 4], [m + 4, e]];
    for (const g of SIDES) main.push(lathe({ o: F.at(g * m, spring - 3, -9), dir: [0, 1, 0], name: 'column', n: 6, bone: 'cage', profile: [[0, 8], [4, 8], [7, 5], [foot0 - spring - 6, 4.6], [foot0 - spring - 3, 7], [foot0 - spring + 3, 7]], art: (x, y, z) => { const [V, p] = F.pic(g * m + 0.6 * clamp(local(F, x, z) - g * m, -5, 5), y); return same(V, p, { shine: 0 }); } }));
    for (const [l, r] of bays) {
      const c = (l + r) / 2, h = (r - l) / 2, arch = (t) => { const k = min(1, abs(t)); return [c + t * h, spring - (spring - top - 6) * (1 - k ** 1.9) ** 0.72]; };
      for (const t of [-0.5, 0, 0.5]) { const u = c + t * h; thin([F.at(u, arch(t)[1] + 1, -10), F.at(u, foot0 + 1, -10)], 2.7, F); }
      thin(Array.from({ length: 9 }, (_, i) => { const [u, y] = arch(sin((i / 4 - 1) * PI / 2)); return F.at(u, y, -5); }), 3.4, F);
      // what fills the corners over it
      main.push(cloth({ name: 'tracery', cut: false, nu: 1, nv: 8, out: -1, P: (u, v) => { const [q, y] = arch(sin((2 * clamp(v) - 1) * PI / 2)), wide = c + (-1 + 2 * v) * (h + 5); return F.at(mix(wide, q, u), mix(top - 3, y, u), -7); }, bone: () => ({ cage: 1 }), art: (x, y, z) => { const [V, p] = F.pic(local(F, x, z), y); return same(V, p, { shine: 0.1 }); } }));
    }
    // a sill for them to come and go by
    if (top > 500) main.push(bar({ pts: [F.at(-m - 2, 642, 0), F.at(m + 2, 642, 0)], r: 5, n: 4, bone: 'cage', art: (x, y, z) => { const [V, p] = F.pic(local(F, x, z), 642); return same(V, p, { shine: 0 }); } }));
  }
  // the roof, a door in each side of it
  const dome = loft([[300, 0, 64, Z - 62, Z + 62], [306, 0, 72, Z - 70, Z + 70], [316, 0, 86, Z - 82, Z + 82], [330, 0, 98, Z - 92, Z + 92], [345, 0, 107, Z - 100, Z + 100], [360, 0, 112, Z - 104, Z + 104]], { fat: 5, soft: 3 }), low = box(118, 106, 316, 368, 5), gable = (u, y) => max(abs(u) - 21, 314 - y + 0.05 * u * u, y - 360);
  add({ name: 'roof', box: [-134, 134, 298, 362, Z - 122, Z + 122], cell: 4.4, tris: 950, skin: 'cage', art: (x, y, z, n) => { const F = abs(x) / HX > abs(z - Z) / HZ ? face[x > 0 ? 0 : 1] : face[z < Z ? 2 : 3], [V, p] = F.pic(local(F, x, z), y); return same(V, p, { shine: 0, tag: face.indexOf(F) }); }, prims: [form((x, y, z) => {
    const w = z - Z, d = min(dome(abs(x), y, z), low(x, y, z)), a = max(gable(w, y), abs(x) - 124), b = max(gable(x, y), abs(w) - 112), hole = min(max(abs(w) - 13, 326 - y + 0.06 * w * w, y - 357, 106 - abs(x)), max(abs(x) - 13, 326 - y + 0.06 * x * x, y - 357, 94 - abs(w)));
    return max(min(d, a, b), -hole, 300 - y, y - 361);
  })] });
  // the lantern on top of that
  const ledge = (y0, y1, a) => shell([[a - 6, a - 6, y0], [a, a, y0], [a, a, y1], [a - 6, a - 6, y1]], { nv: 1 });
  ledge(296, 303, 65); ledge(252, 262, 65);
  const lantern = face.flatMap((F) => [-0.92, -0.62, -0.31, 0, 0.31, 0.62].map((t) => [F, t]));
  for (const [F, t] of lantern) {
    const pt = (r, y) => { const p = F.at(t * r, y, 0); return F.n[0] ? [F.n[0] * r, y, p[2]] : [p[0], y, Z + F.n[2] * r]; }, art = (x, y, z) => { const [V, p] = F.pic(clamp(local(F, x, z), -62, 62), y); return same(V, p, { shine: 0.2 }); };
    main.push(bar({ name: 'lantern', pts: [pt(58, 262), pt(58, 297)], r: 2.5, n: 3, bone: 'cage', art }));
    main.push(bar({ pts: [[58, 252], [56, 240], [49, 226], [36, 213], [16, 204]].map(([r, y]) => pt(r, y)), name: 'lantern', r: 2.5, n: 3, bone: 'cage', art }));
  }
  for (const a of SIDES) for (const b of SIDES) main.push(lathe({ o: [a * 58, 253, Z + b * 58], dir: [0, -1, 0], n: 5, bone: 'cage', profile: [[0, 5], [5, 3], [10, 4], [20, 0.5]], art: all }));
  main.push(lathe({ o: [0, 208, Z], dir: [0, -1, 0], n: 12, bone: 'cage', profile: [[-3, 20], [2, 20], [6, 14], [14, 7], [17, 8], [22, 4], [24, 0]], art: (x, y, z) => same('side', [Z + x * 0.7 + (z - Z) * 0.7, y], { shine: 0.2 }) }));
  main.push(bar({ pts: hoop([0, 176, Z], [0, 0, 1], 14, 16), r: 2.8, n: 5, close: true, bone: 'cage', art: (x, y, z, n, as) => same('back', as.b, { shine: 0.3 }) }));
  // cords about it, and a ribbon
  const cord = (pts) => main.push(bar({ pts, r: 3.4, n: 5, bone: 'cage', art: (x, y, z, n) => same('front', [735 + 4 * n[1], 455]) }));
  for (const F of face.slice(0, 3)) { cord([F.at(-F.w - 1, 433, 5), F.at(F.w + 1, 527, 5)]); cord([F.at(-F.w - 1, 527, 6), F.at(F.w + 1, 433, 6)]); }
  main.push(cloth({ name: 'ribbon', nu: 12, nv: 4, out: -1, P: (u, v) => [mix(176, 58, v), 496 + 190 * u, Z - HZ - 13 - 14 * u - 7 * sin(v * 5 + u * 4)], bone: () => ({ cage: 1 }), art: (x, y, z, n, as) => same('ribbon', as.b) }));
  // where his straps are made fast
  for (const s of SIDES) main.push(bar({ pts: [[s * 100, 358, 1478], [s * 100, 352, 1462], [s * 100, 356, 1452]], r: 7, n: 6, bone: 'torso', art: () => same('front', [730, 430]) }), bar({ pts: [[s * 117, 632, 1486], [s * 119, 652, 1462], [s * 119, 660, 1452]], r: 9, n: 6, bone: 'torso', art: () => same('side', [1462, 652], { shine: 0.2 }) }));

  /* ---------- the doves in it ---------- */
  const dove = ([x, y, z], yaw, wing) => { const c = cos(yaw), si = sin(yaw), to = (X, Y, W) => { const a = X - x, b = W - z; return [a * c - b * si, Y - y, a * si + b * c]; }, soft = (d, o, r) => (hypot(...d.map((v, i) => (v - o[i]) / r[i])) - 1) * min(...r);
    add({ name: 'dove', box: [x - 46, x + 46, y - 40, y + 34, z - 46, z + 46], cell: 3.4, tris: 200, skin: 'bird', art: (X, Y, W) => { const d = to(X, Y, W); return same('loin', [616 + clamp(d[0] - d[1] * 0.5, -40, 40), 985 - d[2] * 0.9]); }, prims: [form((X, Y, W) => { const d = to(X, Y, W), k = (a, b) => { const h = max(0, 6 - abs(a - b)) / 6; return min(a, b) - h * h * 1.5; };
      return k(k(soft(d, [0, 0, 0], [14, 15, 25]), soft(d, [0, -20, 20], [9.5, 10, 11])), min(max(hypot(d[0], (d[1] + 18) * 1.2) - max(0, 38 - d[2]) * 0.45, d[2] - 37, 28 - d[2]), max(abs(d[1] - 9 - (-d[2] - 20) * 0.25) - 3, abs(d[0]) - 9, -d[2] - 42, d[2] + 10), wing ? max(abs(abs(d[0]) - 8 + d[1] * 0.3) - 3, hypot((d[1] + 20) / 24, (d[2] + 6) / 15) * 15 - 15) : max(abs(abs(d[0]) - 13) - 3, hypot(d[1] / 9, (d[2] + 7) / 20) * 9 - 9))); })] }); };
  dove([-14, 474, 1318], 2.6, false); dove([52, 484, 1384], 0.5, true); dove([20, 648, 1300], 2.2, false); dove([-50, 646, 1394], -1.2, false);
  main.push(bar({ pts: [[-112, 492, Z - 20], [112, 492, Z - 20]], r: 3, n: 5, bone: 'cage', art: () => same('side', [1395, 463]) }));

  /* ---------- the crown: it lies at the height of rig.crown, and is all light ---------- */
  const [, CY, CZ] = rig.more.crown, up = CY - 316, gold = (a, y, r = 1) => same('crown', [2465 + 78 * sin(a) * r, y]), G = (a, r, y) => [r * sin(a), y + up, CZ + r * cos(a)], lit = { bone: 'crown' };
  const out = (y) => line([[214, 88], [262, 93], [300, 82], [320, 77]], y);
  glow.push(cloth({ name: 'band', cut: false, nu: 3, nv: 40, P: (u, v) => G(v * 2 * PI, out(298 + 24 * u), 298 + 24 * u), bone: () => ({ crown: 1 }), art: (x, y, z) => { const a = fold(atan2(x, z - CZ), -PI / 4, PI / 4); return gold(a, y - up); } }), cloth({ name: 'band', cut: false, nu: 1, nv: 40, out: -1, P: (u, v) => G(v * 2 * PI, out(298 + 24 * u) - 4, 298 + 24 * u), bone: () => ({ crown: 1 }), art: (x) => same('crown', [2465 + x * 0.7, 330]) }));
  for (const [y, r] of [[299, 2.6], [324, 4]]) glow.push(bar({ pts: Array.from({ length: 32 }, (_, i) => G((i / 32) * 2 * PI, out(y) + 1, y)), r, n: 4, close: true, ...lit, art: () => same('crown', [2465, 322]) }));
  const spike = (a, rows, tilt = 0.1) => glow.push(lathe({ o: G(a, out(300), 300), dir: [sin(a) * tilt, -1, cos(a) * tilt], n: 4, ...lit, profile: rows, art: (x, y) => same('crown', [2465, clamp(y - up, 218, 300)]) }));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI, big = i % 2 === 0, h = i === 0 ? 1.18 : big ? 1.04 : 0.92;
    spike(a, [[0, 6], [18, 5], [30, 3.6], [33, 6], [36, 6], [38, 3.4], [50, 3], [57, 9 + (i === 0 ? 5 : 0)], [60, 8], [86, 0.5]].map(([y, r]) => [y * h, r]), 0.17);
    spike(a + PI / 8, [[0, 3.4], [12, 2.6], [15, 6.5], [18, 5], [32, 0.5]], 0.12);
    // swags from one to the next, and a curl on either side of the tall ones
    glow.push(bar({ pts: Array.from({ length: 9 }, (_, j) => { const t = j / 8, y = 296 - 27 * (2 * t - 1) ** 2 * abs(2 * t - 1); return G(a + (t * PI) / 4, out(y), y); }), r: 3, n: 4, ...lit, art: () => same('crown', [2440, 295]) }));
    if (big) for (const e of SIDES) glow.push(bar({ pts: Array.from({ length: 8 }, (_, j) => { const t = (j / 7) * 4.4 - 1.2, r = 9 - j * 0.7; return G(a + e * (0.045 + (10 - r * cos(t)) / 88), out(262) , 262 - r * sin(t)); }), r: 2, n: 4, ...lit, art: () => same('crown', [2479, 255]) }));
  }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'runner', make, { shadow: 1300 });
