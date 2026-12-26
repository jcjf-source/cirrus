// The Thornbound Gardener of the Painted Orchards, after his turnaround: a jointed figure of white marble in a torn blue shirt and an apron with stars on
// it, a frayed straw hat, and briars wound about every part of him, in flower. A ring of thorns stands behind his shoulder; he carries two dibbers.
// The picture of his side looks to the left; tools/locals.py turns it round and takes the painted briars off him, and z here is counted after that.
// Run tools/locals.py gardener first. Writes js/mesh/foe_gardener.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';

function make({ rig, K, lum, form, along, part, cloth, hand, foot, lathe, bar, leaf, bloom, briar, one }) {
  const main = [], add = (o) => main.push(part(o)), two = (a, b, t) => ({ [a]: 1 - t, [b]: t }), C = rig.front, B = rig.back,
    fold = (v, l, r) => { const w = r - l, t = ((((v - l) / w) % 2) + 2) % 2; return l + (t > 1 ? 2 - t : t) * w; };
  // from a bone's own space to the painting's: x across it and away from him, y along it from its joint, z out of its back
  const onBone = (bone) => { const F = rig.FRAMES[rig.BONES[bone]], s = bone.endsWith('R') ? -1 : 1, d = bone.startsWith('ha') ? 1 : -1; return ([x, y, z]) => { const p = F.o.map((o, i) => o / K + F.x[i] * s * x + F.y[i] * d * y + F.z[i] * z); return [p[0], rig.floor - p[1], rig.side + p[2]]; }; };

  /* ---------- trunk ---------- */
  const rows = [[338, 0, 52, 1258, 1345], [348, 0, 84, 1244, 1356], [360, 0, 112, 1232, 1370], [376, 0, 130, 1222, 1383], [400, 0, 138, 1212, 1392], [450, 0, 139, 1204, 1400], [500, 0, 136, 1203, 1404], [560, 0, 131, 1206, 1407], [600, 0, 126, 1210, 1408], [635, 0, 112, 1214, 1402], [700, 0, 114, 1212, 1404]],
    trunk = loft(rows, { fat: 2.25, soft: 6 }), wide = (y) => line(rows.map((r) => [r[0], r[2]]), y),
    vee = (x, y) => max(abs(x) - line([[340, 58], [400, 54], [450, 50]], y), 335 - y, y - 470),
    // from the middle of him outward at an angle: 0 before him, his left at 90 degrees
    out = (d, a, y, zc = 1315) => { let lo = 0, hi = 260; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; d(abs(sin(a) * m), y, zc + cos(a) * m) < 0 ? (lo = m) : (hi = m); } return lo; },
    skin0 = (x, y) => two('hips', 'torso', step(690, 625, y));
  add({ name: 'trunk', box: [-146, 146, 336, 698, 1194, 1420], cell: 5.4, tris: 1150, skin: skin0,
    art: (x, y, z, n, as) => ({ f: [C + clamp(x, -126, 126), max(y, 350)], s: [z < 1345 ? fold(z, 1345, 1372) : min(z, 1376), clamp(y, 380, 632)], b: [B - clamp(x, -126, 126), clamp(y, 338, 622)], tag: y > 350 && vee(x, y) < 0 }),
    prims: [form((x, y, z) => max(trunk(abs(x), y, z) + 7 * step(5, -4, vee(x, y)) * step(1330, 1350, z) - 9 * (lum('back', B - x, clamp(y, 340, 620)) - 0.2) * step(1290, 1240, z), 338 - y, y - 696))] });
  const neck = loft([[250, 0, 42, 1262, 1344], [300, 0, 45, 1262, 1352], [335, 0, 50, 1258, 1360], [365, 0, 56, 1250, 1374], [398, 0, 56, 1250, 1382]], { soft: 6 });
  add({ name: 'neck', box: [-62, 62, 248, 400, 1240, 1392], cell: 4.2, tris: 520, skin: (x, y) => two('torso', 'head', step(362, 300, y)), art: (x, y, z, n, as) => ({ f: [as.f[0], max(y, 338)], s: as.s, b: [1276 + 0.5 * (50 - abs(x)), clamp(y, 264, 330)], bv: 'side' }), prims: [form((x, y, z) => max(neck(abs(x), y, z) - 9 * (lum('front', C + x, max(y, 338)) - 0.3) * step(1300, 1330, z), 250 - y, y - 398))] });
  { // the collar: round from the point of it on his right, behind his neck and to the point on his left
    const T = [0, 0.35, 0.6, 0.8, 1], In = [[0, 303, 1244], [40, 306, 1258], [55, 316, 1300], [51, 356, 1354], [44, 432, 1398]], Out = [[0, 337, 1210], [62, 342, 1218], [106, 358, 1282], [120, 386, 1376], [56, 446, 1409]], at = (L, t, k) => line(T.map((q, i) => [q, L[i][k]]), t);
    main.push(cloth({ name: 'collar', cut: false, nu: 4, nv: 32, out: -1, P: (u, v) => { const e = 2 * v - 1, t = min(1, abs(e)), s = Math.sign(e) * min(1, abs(e) / 0.02), p = [0, 1, 2].map((k) => mix(at(In, t, k), at(Out, t, k), u)), lift = 5 * sin(PI * clamp(u) * 0.8); return [s * p[0], p[1] - lift * (1 - t * 0.6), p[2] + lift * 0.4 * t]; }, bone: () => ({ torso: 1 }), art: (x, y, z, n, as) => (z > 1315 ? { ...as, s: as.f, sv: 'front', b: as.f, bv: 'front', tag: 1 } : { f: as.b, view: 'back', s: [clamp(z, 1250, 1360), y], b: as.b, tag: 2 }) }));
  }

  /* ---------- apron ---------- */
  const zFront = (x, y, off) => { let z = 1330; const q = min(abs(x), wide(y) - 4); while (z < 1480 && trunk(q, y, z) < 0) z++; return z + off; }, zBack = (x, y, off) => { let z = 1300; const q = min(abs(x), wide(y) - 4); while (z > 1150 && trunk(q, y, z) < 0) z--; return z - off; };
  main.push(cloth({ name: 'bib', nu: 11, nv: 9, P: (u, v) => { const y = 436 + 226 * u, x = mix(-121, 119, v); return [x, y, zFront(x, min(y, 640), 6) + 13 * bump(y - 612, 42) + 3 * sin(v * 9 + u * 4) * step(0, 0.3, u)]; }, bone: (u, v) => skin0(0, 436 + 226 * u), art: (x, y, z, n, as) => one('bib', as.f) }));
  for (const [x0, x1, w] of [[-86, -84, 9], [80, 78, 11]]) main.push(cloth({ name: 'strap', cut: false, nu: 6, nv: 1, P: (u, v) => { const y = mix(362, 462, u), x = mix(x0, x1, u) + mix(-w, w, v); return [x, y, zFront(x, y, 9)]; }, bone: () => ({ torso: 1 }), art: (x, y, z, n, as) => one('front', [as.f[0], clamp(y, 372, 440)]) }));
  // a rope over his right shoulder, and three turns of it for a belt
  main.push(bar({ name: 'rope', pts: curve([[-104, 352, 1226], [-120, 344, 1262], [-126, 348, 1310], [-128, 372, 1364], [-121, 410, zFront(-121, 410, 8)], [-110, 460, zFront(-110, 460, 8)], [-101, 520, zFront(-101, 520, 7)]], 3), r: 9, n: 6, bone: 'torso', art: (x, y, z, n) => one('front', [462 + 6 * n[0], clamp(fold(y, 368, 420), 366, 422)]) }));
  const twist = (x, y, y0) => one('front', [C + fold(x, -105, -10), y0 - 1 + 6 * y]);
  for (const [y0, tilt, off, y1] of [[633, 1, 15, 636], [648, -2, 15, 650], [640, 9, 21, 650]]) main.push(bar({ name: 'rope', close: true, n: 5, r: 7.5, bone: 'hips', pts: Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 2 * PI, r = out(trunk, a, 636) + off * (0.75 + 0.25 * cos(a)); return [sin(a) * r, y0 + tilt * sin(a + 0.6), 1315 + cos(a) * r]; }), art: (x, y, z, n) => twist(abs(n[0]) > 0.75 ? z - 1315 : x, -n[1], y1) }));

  /* ---------- the skirt of his shirt ---------- */
  const W = [[640, 118], [700, 132], [750, 144], [800, 156], [850, 165], [900, 172], [950, 179], [1000, 187], [1050, 197], [1100, 205], [1200, 214]], F0 = [[640, 92], [700, 103], [800, 107], [1200, 108]], B0 = [[640, 106], [750, 109], [850, 115], [1000, 123], [1200, 132]],
    skirt = (a, y, off = 0) => { const c = cos(a), e = off + 0.028 * line(W, y) * sin(a * 13 + y * 0.004) * step(660, 800, y); return [sin(a) * (line(W, y) + e), y, 1318 + c * (line(c > 0 ? F0 : B0, y) + e)]; },
    hung = (a, y) => { const h = step(650, 745, y), q = abs(atan2(sin(a), cos(a))), f = 0.6 * step(0.5, 0.2, q), b = step(1.95, 2.5, q) * (1 - 0.45 * step(0.3, 0.9, abs(sin(a)))); return { hips: 1 - h, front: h * f, back: h * b, ['sk' + (sin(a) < 0 ? 'R' : 'L')]: h * (1 - f - b) }; };
  main.push(cloth({ name: 'apron', nu: 17, nv: 10, P: (u, v) => { const y = 650 + 488 * u, x = mix(-109, 109, v), w = line(W, y); return [x, y, 1318 + line(F0, y) * Math.sqrt(1 - (x / w) ** 2) + 9 + 6 * sin(v * 14 + 1.5 * sin(u * 4)) * step(0, 0.3, u)]; }, bone: (u) => two('hips', 'front', step(0, 0.2, u)), art: (x, y, z, n, as) => one('apron', as.f) }));
  for (const s of SIDES) {
    const n = LR(s);
    main.push(cloth({ name: 'flap', nu: 18, nv: 14, out: s, P: (u, v) => skirt(s * mix(s < 0 ? 0.3 : 0.02, 2.2, v), 648 + 552 * u), bone: (u, v) => hung(s * mix(s < 0 ? 0.3 : 0.02, 2.2, v), 648 + 552 * u), art: (x, y, z, nn, as) => ({ f: as.f, view: 'skirtF', s: as.s, sv: 'skirtS', b: as.b, bv: 'skirtB' }) }));
  }
  main.push(cloth({ name: 'back', nu: 18, nv: 18, out: 1, P: (u, v) => skirt(mix(1.86, 2 * PI - 1.86, v), 648 + 552 * u), bone: (u, v) => hung(mix(1.86, 2 * PI - 1.86, v), 648 + 552 * u), art: (x, y, z, n, as) => one('skirtB', as.b) }));
  // the pouch at his left hip
  add({ name: 'pouch', box: [128, 182, 700, 814, 1212, 1290], cell: 4, tris: 300, skin: () => two('hips', 'skL', 0.35), art: (x, y, z, n, as) => ({ f: [1864 + (x - 155) * 0.5, clamp(y, 732, 798)], view: 'back', s: [1866 + (z - 1250) * 0.55, clamp(y, 732, 798)], sv: 'back', b: [B - clamp(x, 142, 176), clamp(y, 732, 798)] }), prims: [form((x, y, z) => { const m = line([[704, 144], [760, 154], [808, 160]], y), d = [abs(x - m) - line([[704, 9], [750, 15], [808, 17]], y) + 7, abs(y - 757) - 50 + 7, abs(z - 1250) - line([[704, 28], [808, 33]], y) + 7], flap = max(y - 750 - 0.004 * (z - 1250) ** 2 * -1, 704 - y); return hypot(...d.map((v) => max(0, v))) + min(0, max(...d)) - 7 - 3 * step(3, -3, flap); })] });
  main.push(bar({ name: 'tie', pts: [[112, 652, 1330], [130, 690, 1300], [143, 716, 1270]], r: 5, n: 5, bone: 'hips', art: () => one('front', [668, 410]) }), bar({ name: 'tie', pts: [[116, 652, 1250], [132, 690, 1240], [145, 714, 1240]], r: 5, n: 5, bone: 'hips', art: () => one('front', [668, 410]) }));

  /* ---------- head ---------- */
  const head = loft([[146, 0, 50, 1262, 1396], [180, 0, 58, 1254, 1420], [205, 0, 59, 1252, 1424], [228, 0, 58, 1252, 1423], [246, 0, 57, 1254, 1428], [262, 0, 55, 1260, 1428], [276, 0, 51, 1268, 1424], [290, 0, 45, 1285, 1423], [304, 0, 36, 1312, 1416], [313, 0, 24, 1350, 1408], [319, 0, 8, 1382, 1398]], { soft: 1.5, keel: 4, kw: 26 });
  add({ name: 'mask', box: [-64, 64, 146, 322, 1300, 1436], cell: 3.4, tris: 1250, skin: 'head', art: (x, y, z, n, as) => { const Y = y < 197 ? fold(y, 197, 207) : y, f = [C + clamp(x, -56, 55), Y]; return x < (y < 213 ? 70 : 40) ? one('front', f, { tag: 1 }) : { f, s: [max(z, 1368), y < 199 ? fold(y, 199, 208) : y], tag: 2 }; }, prims: [form((x, y, z) => { const q = abs(x), eye = (hypot((q - 33) / 17, (y - 227) / 9) - 1) * 9; const nose = max(q - 3.5 - 0.22 * (y - 214), z - 1424 - 0.27 * (y - 214), (y - 255) * 0.8, 214 - y); return max(min(head(q, y, z), max(nose, 1380 - z)) + 12 * step(1.5, -3, eye) * step(1370, 1385, z), 1322 - z, 147 - y, y - 319); })] });
  add({ name: 'hood', box: [-76, 76, 146, 322, 1236, 1376], cell: 4.4, tris: 620, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + Math.sign(x) * clamp(abs(x), 60, 66), clamp(y, 210, 300)], s: [clamp(z, 1262, 1360), clamp(y, 212, 300)], b: [1262 + 0.6 * (70 - abs(x)), clamp(y, 212, 252)], bv: 'side' }), prims: [form((x, y, z) => max(head(abs(x), y, z) - 7 + 2 * sin(z * 0.16 + y * 0.03), z - 1368 + 0.0016 * (y - 230) ** 2, y - line([[1245, 254], [1300, 268], [1330, 290], [1367, 316]], z), 147 - y))] });

  /* ---------- his hat ---------- */
  const HZ = 1328, brimY = (a, t) => 169 - 13 * cos(a) + t ** 1.25 * (50 - 28 * cos(a)), crown = loft([[87, 0, 16, 1318, 1350], [90, 0, 34, 1306, 1364], [96, 0, 46, 1292, 1376], [108, 0, 58, 1276, 1386], [128, 0, 68, 1258, 1398], [150, 0, 73, 1248, 1404], [205, 0, 78, 1244, 1408]], { soft: 2 });
  add({ name: 'crown', box: [-80, 80, 86, 196, 1240, 1412], cell: 4.6, tris: 620, skin: 'head', art: (x, y, z, n, as) => (n[1] > 0.7 ? one('straw', [165 + x * 0.7, 10 + abs(z - 1326) * 0.6], { tag: 1 }) : { f: [as.f[0], max(y, 100)], s: [z, max(y, 100)], b: [as.b[0], max(y, 100)] }), prims: [form((x, y, z) => max(crown(abs(x), y, z), 87.5 - y, y - brimY(atan2(x, z - HZ), 0) - 4))] });
  for (const [view, o, drop] of [['straw', 1, 0], ['under', -1, 2.5]]) main.push(cloth({ name: 'brim', nu: 3, nv: 48, out: -o, P: (u, v) => { const a = v * 2 * PI, t = clamp(u), r = 62 + 150 * u; return [sin(a) * r * 1.0, brimY(a, t) + drop + 5 * sin(a * 5 + 1) * t * t + 3 * sin(a * 11) * t * t, HZ + cos(a) * r]; }, bone: () => ({ head: 1 }), art: (x, y, z, n, as, i) => one(view, [abs((((i % 49) / 48) * 4 % 2) - 1) * 326 + 2, 2 + (Math.floor(i / 49) / 3) * 146]) }));

  /* ---------- legs ---------- */
  const thigh = loft([[752, 88, 48, 1240, 1372], [860, 96, 46, 1252, 1376], [950, 99, 44, 1270, 1374], [1000, 99, 43.5, 1272, 1370], [1050, 99, 43, 1280, 1364], [1070, 99, 41, 1284, 1358]], { fat: 2.15 }),
    shin = loft([[1092, 107, 38, 1262, 1350], [1112, 107, 40, 1250, 1346], [1135, 108, 42, 1240, 1339], [1160, 108.5, 43, 1233, 1329], [1200, 108.5, 42.5, 1231, 1321], [1235, 109, 38.5, 1236, 1313], [1265, 110.5, 34.5, 1240, 1310], [1300, 112, 30, 1243, 1308], [1335, 113.5, 28, 1243, 1308], [1360, 115, 30, 1240, 1310], [1388, 115, 34, 1236, 1312]], { fat: 2.1, keel: 3, kw: 12 });
  for (const s of SIDES) {
    const n = LR(s), own = (x, y, z, nn, as) => as, knee = [1300, 1085];
    add({ name: 'thigh', side: s, box: [36, 150, 756, 1074, 1236, 1398], cell: 5.4, tris: 480, skin: 'th' + n, art: (x, y, z) => { const Y = fold(y, 962, 1050), q = clamp(abs(x), 62, 138); return { f: [C - q, max(y < 950 ? Y : y, 945)], s: [fold(z, 1262, 1300), 1150 + (Y - 962) * 0.5], b: [B + q, clamp(Y, 966, 1046)] }; }, prims: [form((q, y, z) => { const c = (q - 106) / 36, hem = z > 1322 ? mix(1064, 1042 + 24 * min(1, c * c), step(1322, 1342, z)) : mix(1064, 1048, step(1305, 1282, z)); return max(thigh(q, y, z), 760 - y, (y - hem) * 0.8); }, { side: s })] });
    add({ name: 'kneecap', side: s, box: [68, 146, 1046, 1132, 1300, 1376], cell: 3.6, tris: 260, skin: () => two('th' + n, 'sn' + n, 0.5), art: (x, y, z) => ({ f: [C - abs(x), y], s: [1330, clamp(y, 1070, 1110)] }), prims: [form((q, y, z) => { const c = abs(q - 106), v = abs(y - 1088); return max(c - 34, (hypot(c / 35, v / 41) - 1) * 34, 1318 - z, z - 1368 + 0.75 * max(0, c - 15) + 0.4 * max(0, v - 18), c * 0.72 + v * 0.7 - 42); }, { side: s })] });
    main.push(lathe({ name: 'knee', o: [s * 70, knee[1], knee[0]], dir: [s, 0, 0], n: 12, bone: 'sn' + n, profile: [[0, 24], [16, 26], [18, 21], [24, 21], [26, 26], [48, 26], [50, 21], [54, 21], [56, 26.5], [66, 26.5], [68, 24], [67, 13], [69, 0]], art: (x, y, z, nn, as) => (abs(nn[0]) > 0.7 ? one('side', [z, y], { tag: 1 }) : one('back', [B + abs(x), clamp(y, 1066, 1104)])) }));
    add({ name: 'shin', side: s, box: [60, 160, 1092, 1396, 1222, 1356], cell: 4.4, tris: 700, skin: 'sn' + n, art: own, prims: [form((q, y, z) => { const c = clamp(abs(q - 107) / 40), top = 1106 + (z > 1300 ? 28 : 18) * (1 - c * c) * max(step(1316, 1332, z), step(1284, 1264, z)), d = q - 115, hem = 1391 - 12 * (1 - clamp(abs(d) / 32) ** 2) * step(1285, 1305, z); return max(shin(q, y, z), top - y, y - hem); }, { side: s })] });
    main.push(lathe({ name: 'ankle', o: [s * 91, 1402, 1266], dir: [s, 0, 0], n: 12, bone: 'ft' + n, profile: [[0, 18], [10, 20], [12, 15], [34, 15], [36, 20], [46, 20], [48, 16], [47, 12], [49, 0]], art: (x, y, z, nn, as) => (abs(nn[0]) > 0.7 ? one('side', [z, y], { tag: 1 }) : one('back', [B + clamp(abs(x), 96, 134), clamp(y, 1388, 1404)])) }));
    main.push(foot({ s, e: 0.87, turn: 0.1, tris: 580, heel: 37, ball: 17, high: [[-60, 46], [-40, 66], [0, 76], [36, 84], [60, 78], [90, 60], [118, 44], [140, 34]], art: (x, y, z, nn, as) => ({ f: [as.f[0], clamp(y, 1398, 1462)], s: [z, max(y, 1396)], b: [B - Math.sign(x) * clamp(abs(x), 96, 172), max(y, 1406)] }) }));
  }

  /* ---------- arms ---------- */
  const foreR = (y) => line([[-10, 21], [16, 32], [45, 37], [80, 36], [120, 32], [160, 26.5], [185, 25.5], [198, 27]], y);
  for (const s of SIDES) {
    const n = LR(s), as = (x, y, z, nn, p) => p, S = rig.arm[0], E = rig.arm[1], d = [E[0] - S[0], E[1] - S[1], E[2] - S[2]], l = hypot(...d), D = d.map((v) => v / l);
    // sleeves: from over his shoulder to a torn hem past the middle of the arm
    const rx = [[-62, 3], [-52, 22], [-38, 34], [-20, 41], [10, 43], [45, 45], [85, 49], [135, 55], [200, 61]], rz = [[-62, 3], [-52, 30], [-38, 45], [-20, 53], [10, 57], [45, 58], [85, 61], [135, 65], [200, 68]];
    main.push(cloth({ name: 'sleeve', nu: 11, nv: 18, out: -s, P: (u, v) => { const a = -62 + 256 * u, w = 2 * PI * v, c = cos(w), i = sin(w), e = 1 + 0.04 * sin(w * 6 + a * 0.02) * step(20, 110, a), X = line(rx, a) * c * e, Z = line(rz, a) * i * e, q = S[0] + D[0] * a + D[1] * X; return [s * q, S[1] + D[1] * a - D[0] * X, S[2] + D[2] * a + Z]; },
      bone: (u) => { const a = -62 + 256 * u, t = step(-45, 0, a), k = step(-10, 45, a); return { torso: 1 - t * 0.75 - 0.25 * k, ['sh' + n]: t * 0.75 * (1 - k), ['ua' + n]: k }; },
      art: (x, y, z, nn, p) => ({ f: [p.f[0], y], view: 'sleeve' + n, s: p.s, sv: 'sleeveS', b: p.b, bv: 'sleeveB' + n }) }));
    add({ name: 'upper', side: s, box: [138, 268, 392, 604, 1218, 1330], cell: 4.6, tris: 460, skin: 'ua' + n, art: (x, y, z, nn, p) => ({ f: [C - Math.sign(s) * -1 * abs(x), max(y, 520)], s: [z, max(y, 520)], b: [B - x, max(y, 540)] }), prims: [along('ua' + n, (x, y, z) => { const r = line([[-20, 26], [28, 32], [95, 35], [135, 33.5], [162, 31], [176, 27]], y); return max((hypot(x / r, (z + 1) / (r * 1.06)) - 1) * r, -16 - y, y - 172 + 24 * bump(x, 24) * step(-6, 12, z)); })] });
    main.push(lathe({ name: 'elbow', o: [s * 215, 590, 1253], dir: [s, -0.1, 0], n: 12, bone: 'la' + n, profile: [[0, 0], [0, 15], [6, 21], [12, 17], [14, 23], [22, 23], [24, 18], [30, 18], [32, 23], [40, 23], [42, 17], [48, 19], [52, 12], [54, 0]], art: (x, y, z, nn, p) => (abs(nn[0]) > 0.85 ? one('side', [z, y], { tag: 1 }) : one('front', [C + s * clamp(abs(x), 222, 260), clamp(y, 572, 606)])) }));
    add({ name: 'fore', side: s, box: [212, 372, 580, 772, 1206, 1350], cell: 4.2, tris: 660, skin: 'la' + n, art: as, prims: [along('la' + n, (x, y, z) => { const r = foreR(y); return max((hypot(x / r, z / (r * 1.06)) - 1) * r, 10 - y - 16 * step(6, 22, abs(x)) * step(10, -8, z), y - 196 + 8 * bump(x, 22) * step(0, 14, z)); })] });
    main.push(lathe({ name: 'wrist', o: [s * 338, 742, 1301], dir: [s * 0.45, 1, 0.24], n: 10, bone: 'ha' + n, profile: [[0, 17], [10, 20], [16, 17], [26, 16]], art: (x) => one('front', [352 + clamp(abs(x) - 346, -9, 9), 757]) }));
    main.push(hand({ s, back: [[780, 1285, 1345], [800, 1285, 1358], [830, 1282, 1367], [850, 1286, 1370], [905, 1298, 1372]], mid: [1322, 818], palm: ['stone', 0, 0], k: 1.2, cell: 3.2, tris: 980, flat: 0.3, deep: -10, within: 82 }));
  }

  /* ---------- places on him, for what grows there: as they are in the picture from in front, from behind and from his left ---------- */
  const Fr = (px, py, off = 5, r) => { const x = px - C; if (py < 640) return [x, py, zFront(x, py, off + (py > 446 && abs(x) < 100 ? 8 : 0)), r]; const w = line(W, py) + 5, q = x / w, z = abs(q) < 1 ? 1318 + (line(F0, py) + off + (abs(x) < 112 ? 12 : 4)) * Math.sqrt(1 - q * q) : 1318; return [x, py, z, r]; },
    Bk = (px, py, off = 5, r) => { const x = B - px; if (py < 640) return [x, py, zBack(x, py, off), r]; const w = line(W, py) + 5, q = x / w; return [x, py, abs(q) < 1 ? 1318 - (line(B0, py) + off + 4) * Math.sqrt(1 - q * q) : 1318, r]; },
    list = (f, off, r0, r1, ...P) => P.map((p, i) => f(p[0], p[1], off, mix(r0, r1, i / (P.length - 1)))),
    away = (p) => [p[0], 0, (p[2] - 1315) * 1.2], hips = (p) => hung(atan2(p[0], p[2] - 1318), p[1]);
  let seed = 1;
  const grow = (pts, o = {}) => main.push(...briar({ pts, seed: seed++, away, bone: 'torso', ...o }));

  /* ---------- on his chest, shoulders and back ---------- */
  grow([[-196, 382, 1272], [-218, 396, 1318], [-206, 420, 1352], ...list(Fr, 9, 6, 6, [425, 438], [462, 428], [505, 437], [545, 412], [576, 420], [610, 440], [645, 428], [672, 418]), [112, 402, 1396], [124, 372, 1372], [126, 350, 1330], [118, 336, 1280], ...list(Bk, 8, 6, 5, [1914, 372], [1922, 402])], { frond: 150 });
  grow(list(Fr, 7, 4, 6, [542, 442], [575, 434], [610, 415], [650, 400], [676, 384]).concat([[108, 352, 1350], [116, 340, 1290], [100, 334, 1240]]), { spike: 18 });
  grow([[-46, 304, 1320, 3.5], [-38, 330, 1362, 4], [0, 341, 1372, 4], [36, 331, 1364, 4], [50, 306, 1326, 4], [44, 284, 1276, 3]], { thorn: 0 });
  grow([[-112, 330, 1282, 7], ...list(Bk, 7, 7.5, 6, [2125, 362], [2090, 392], [2074, 420], [2060, 455], [2040, 500], [2020, 540], [1995, 580], [1960, 604], [1912, 624])], { frond: 120, spike: 17 });
  grow(list(Bk, 9, 4, 6, [1896, 342], [1945, 340], [1972, 362], [1990, 398], [2020, 410], [2060, 425], [2110, 428], [2140, 408]).concat([[-160, 398, 1222, 6], [-196, 420, 1216, 6], [-224, 418, 1244, 6], [-216, 396, 1284, 5]]), { frond: 130 });
  grow(list(Bk, 8, 5, 5, [1938, 430], [1980, 446], [2000, 475], [1998, 505], [1985, 525], [1950, 546], [1900, 552]));
  grow(list(Bk, 12, 5, 4, [1930, 560], [2000, 526], [2050, 510], [2085, 490], [2104, 480]), { frond: 90 });
  grow(list(Bk, 12, 3.5, 2, [2108, 500], [2110, 540], [2122, 566], [2112, 574]), { thorn: 0 });
  grow([[-108, 344, 1246, 5], ...list(Bk, 6, 5, 4.5, [2158, 380], [2135, 418], [2112, 450])], { spike: 12 });

  /* ---------- about his hips, and hanging down ---------- */
  const low = { bone: hips };
  grow(list(Fr, 7, 6, 6, [560, 640], [585, 657], [640, 690], [675, 720], [700, 732], [740, 722], [748, 695], [728, 662]), { ...low, spike: 17 });
  grow(list(Fr, 8, 5, 6, [702, 644], [670, 680], [640, 702], [600, 725], [530, 748], [490, 752], [456, 746], [442, 722], [440, 698], [452, 674], [474, 652]), { ...low, frond: 120, spike: 17 });
  grow(list(Fr, 6, 5, 1.6, [492, 754], [452, 784], [428, 800], [408, 836], [416, 872], [412, 900], [396, 928]), { ...low, thorn: 80 });
  grow(list(Fr, 8, 4.5, 1.4, [652, 694], [660, 740], [658, 775], [640, 810], [633, 840], [618, 862], [606, 880], [580, 884], [570, 903]), { ...low, thorn: 110, frond: 95, size: 38 });
  grow(list(Fr, 7, 3.5, 1.4, [656, 780], [675, 808], [700, 825], [710, 850], [700, 880], [682, 885]), { ...low, thorn: 0 });
  grow(list(Fr, 8, 5, 1.6, [700, 730], [716, 762], [738, 792], [752, 820], [768, 850], [778, 880], [784, 918]), { ...low, thorn: 70, frond: 90 });
  grow(list(Bk, 6, 6, 6, [1878, 728], [1920, 706], [1960, 680], [1990, 654], [2040, 634], [2085, 628]), { ...low, spike: 17 });
  grow(list(Bk, 9, 6, 5, [1942, 638], [1980, 660], [2020, 685], [2070, 705], [2110, 710], [2148, 730], [2176, 724], [2180, 698], [2150, 682], [2115, 680]), { ...low, frond: 110 });
  grow(list(Bk, 6, 5, 1.4, [1968, 688], [1957, 740], [1946, 770], [1956, 810], [1950, 850], [1920, 880], [1900, 900], [1896, 925], [1884, 946]), { ...low, thorn: 90, frond: 80 });
  grow(list(Bk, 6, 5, 1.6, [2138, 720], [2150, 770], [2186, 790], [2202, 815], [2216, 855], [2208, 885], [2222, 930]), { ...low, thorn: 80, frond: 110 });
  grow(list(Bk, 6, 4.5, 1.4, [1880, 796], [1860, 838], [1866, 876], [1846, 922]), { ...low, thorn: 60, frond: 60, size: 38 });

  /* ---------- round his arms and legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), la = onBone('la' + n), O = la([0, 90, 0]), turn = (rows) => rows.map(([y, deg, off, r]) => { const a = (deg / 180) * PI, q = foreR(y) + off; return [...la([q * cos(a), y, 1.06 * q * sin(a)]), r]; }), far = { bone: 'la' + n, away: (p) => { const c = la([0, clamp(hypot(p[0] - s * 243, p[1] - 587, p[2] - 1252) * 0.98, 0, 200), 0]); return p.map((v, i) => v - c[i]); } };
    grow(turn(s < 0 ? [[-14, 150, 6, 4], [10, 60, 4, 5.5], [40, 40, 5, 5.5], [70, 90, 5, 5.5], [100, 150, 5, 5], [130, 215, 5, 5], [160, 270, 5, 4], [184, 300, 5, 2]] : [[-12, -60, 6, 4], [10, 20, 5, 5.5], [40, 65, 5, 5.5], [72, 120, 5, 5.5], [104, 165, 5, 5], [140, 200, 5, 5], [172, 240, 5, 4], [190, 280, 6, 2]]), { ...far, frond: 110 });
    grow(turn(s < 0 ? [[36, 215, 5, 3.5], [60, 170, 5, 5], [90, 110, 5, 5], [118, 45, 5, 5], [140, -30, 5, 5], [150, -80, 5, 4]] : [[52, 190, 10, 2.5], [66, 150, 5, 4.5], [84, 95, 5, 5], [112, 30, 5, 5], [140, -30, 5, 5], [160, -100, 5, 4]]), { ...far, frond: 80 });
    const R0 = s < 0 ? [-322, 584, 1268] : [312, 586, 1196], face = s < 0 ? [-0.7, -0.5, 0.5] : [0.65, -0.35, -0.65];
    grow([[...la([foreR(24) + 3, 24, s < 0 ? 8 : -20]), 4.5], R0.map((v, i) => v - face[i] * 14 + (i === 1 ? 14 : 0)).concat(4), R0.map((v, i) => v - face[i] * 3).concat(3.4)], { bone: 'la' + n, thorn: 0 });
    main.push(...bloom({ at: R0, face, size: 28, bone: 'la' + n }));
    for (const t of [-1, 0.2, 1.4]) main.push(leaf({ at: R0.map((v, i) => v - face[i] * 6), dir: [s * (0.6 - 0.5 * abs(t)), 0.6 + 0.2 * t, t * 0.7], up: face, bone: 'la' + n, size: 40 }));
    // round his shins, and rooted in his feet
    const leg = (rows) => rows.map(([y, deg, off, r]) => { const a = (deg / 180) * PI, Y = min(y, 1386), q0 = line([[1092, 107], [1200, 108.5], [1300, 112], [1388, 115]], y), z0 = line([[1092, 1302], [1160, 1281], [1300, 1276], [1388, 1274]], y); let lo = 0, hi = 90; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; shin(q0 + cos(a) * m, Y, z0 + sin(a) * m) < 0 ? (lo = m) : (hi = m); } return [s * (q0 + cos(a) * (lo + off)), y, z0 + sin(a) * (lo + off), r]; }), at = { bone: 'sn' + n, away: (p) => [p[0] - s * 110, 0, p[2] - 1278] };
    grow(leg([[1086, 200, 6, 4], [1112, 240, 5, 5.5], [1140, 285, 5, 6], [1172, 345, 5, 6], [1205, 50, 5, 6], [1232, 90, 5, 6], [1262, 140, 5, 6], [1290, 190, 5, 5.5], [1316, 250, 5, 5.5], [1336, 310, 5, 5], [1350, 0, 5, 4.5]].map((r, i) => [r[0], r[1] + (i > 3 ? 360 : 0), r[2], r[3]])), { ...at, frond: 120, size: 38 });
    grow(leg([[1192, 200, 5, 4], [1222, 165, 5, 5.5], [1254, 115, 5, 5.5], [1282, 60, 5, 5.5], [1305, 5, 5, 5.5], [1325, -60, 5, 5], [1345, -120, 5, 5], [1370, -170, 6, 4]]), { ...at, frond: 160, size: 36 });
    const R = { bone: 'ft' + n, thorn: 0, n: 4 };
    grow([[s * 148, 1372, 1268, 3.5], [s * 158, 1396, 1290, 5], [s * 132, 1408, 1318, 5], [s * 104, 1424, 1318, 5], [s * 82, 1446, 1300, 4.5], [s * 58, 1461, 1322, 3], [s * 34, 1463, 1330, 1.2]], { ...R, thorn: 60 });
    grow([[s * 82, 1376, 1262, 4], [s * 70, 1402, 1240, 4], [s * 58, 1434, 1232, 3.5], [s * 40, 1458, 1214, 2.5], [s * 30, 1463, 1186, 1]], R);
    grow([[s * 60, 1432, 1232, 3], [s * 66, 1454, 1204, 2.4], [s * 58, 1463, 1176, 1]], R);
    grow([[s * 146, 1382, 1240, 4], [s * 156, 1412, 1222, 3.5], [s * 162, 1446, 1200, 2.6], [s * 186, 1463, 1184, 1]], R);
  }

  /* ---------- on his hat ---------- */
  const hat = { bone: 'head', away: (p) => [p[0], -30, p[2] - HZ] }, ringed = (k, r, ph) => Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * 2 * PI + ph; return [sin(a) * (r + 2 * sin(a * 3)), brimY(a, 0) - 7 + k * 8 * sin(a * 3 + ph), HZ + cos(a) * (r + 5), 4.6]; });
  grow(ringed(1, 79, 0.3), { ...hat, fine: 2, spike: 16, thorn: 62 });
  grow(ringed(-1, 80, 1.9), { ...hat, fine: 2, spike: 14, thorn: 80, frond: 170, size: 38 });
  for (const P of [[[-64, 150, 1370, 4], [-72, 124, 1366, 3.4], [-88, 104, 1362, 2.6], [-106, 98, 1364, 2], [-112, 80, 1366, 1]], [[-76, 152, 1350, 3.6], [-90, 128, 1346, 3], [-106, 122, 1340, 2.2], [-116, 136, 1338, 1.6], [-132, 138, 1332, 0.8]], [[74, 154, 1366, 3.6], [94, 142, 1364, 3], [108, 139, 1362, 2.2], [120, 154, 1360, 1.6], [136, 146, 1356, 0.8]], [[40, 140, 1382, 3.6], [32, 112, 1376, 3], [42, 92, 1352, 2.4], [26, 82, 1332, 1.8], [10, 88, 1320, 0.8]], [[-40, 128, 1262, 3.4], [-34, 104, 1262, 2.8], [-44, 82, 1270, 2], [-56, 70, 1274, 0.8]], [[-20, 118, 1392, 3], [-34, 92, 1376, 2.4], [-46, 76, 1380, 1.6], [-32, 64, 1386, 0.8]], [[78, 150, 1288, 3.4], [88, 126, 1280, 2.6], [92, 104, 1290, 1.8], [84, 92, 1298, 0.8]]]) grow(P, { ...hat, thorn: 46, spike: 8, frond: 60, size: 24 });
  // strands that hang from under the brim
  for (const P of [[[-82, 160, 1398, 5], [-110, 172, 1432, 5], [-118, 206, 1452, 4.6], [-120, 250, 1456, 4], [-114, 290, 1452, 3.6], [-120, 330, 1456, 2.6], [-112, 374, 1450, 1]], [[-116, 238, 1454, 3], [-106, 280, 1446, 3], [-88, 294, 1432, 3], [-74, 262, 1416, 2.8], [-68, 214, 1400, 2.6], [-60, 186, 1390, 2]], [[-70, 210, 1396, 3], [-80, 248, 1404, 2.6], [-74, 284, 1408, 2], [-78, 322, 1410, 0.8]], [[66, 188, 1392, 3], [84, 226, 1400, 2.8], [78, 262, 1398, 2], [70, 302, 1400, 0.8]], [[-96, 214, 1218, 3], [-112, 262, 1206, 3], [-106, 300, 1202, 2.4], [-114, 348, 1204, 0.8]], [[-100, 262, 1212, 2.4], [-92, 296, 1210, 2], [-98, 322, 1206, 0.8]]]) grow(P, { bone: 'head', thorn: 60, spike: 9, frond: 120, size: 26 });

  /* ---------- the ring of thorns behind his shoulder ---------- */
  const H = [146, 425, 1168], e1 = [0.965, 0, -0.262], e3 = [0.262, 0, 0.965], ring = (t, r, w) => [H[0] + e1[0] * cos(t) * r + e3[0] * w, H[1] - sin(t) * r, H[2] + e1[2] * cos(t) * r + e3[2] * w], gold = (x, y, z, n) => one('gilt', [clamp(30 + 28 * n[1], 2, 58), 0], { shine: 0.4 });
  for (const ph of [0, PI]) main.push(bar({ name: 'hoop', close: true, n: 4, r: Array.from({ length: 48 }, (_, i) => 4.4 + 0.8 * sin(i * 1.7 + ph)), bone: 'hoop', pts: Array.from({ length: 48 }, (_, i) => { const t = (i / 48) * 2 * PI; return ring(t, 122 + 5.5 * cos(7 * t + ph) + 3 * sin(3 * t), 5.5 * sin(7 * t + ph)); }), art: gold }));
  for (const [deg, l, lean, w] of [[88, 40, 0.1, 0], [122, 22, -0.3, 3], [145, 42, 0.25, 0], [38, 24, 0.4, 2], [8, 20, 0.3, -2], [-6, 46, -0.1, 0], [-28, 20, 0.4, 3], [-48, 24, -0.4, 0], [-62, 48, 0.3, 0], [-86, 22, 0.3, -3], [-108, 34, -0.2, 0], [-132, 20, 0.2, 3], [168, 24, 0.3, 0], [195, 34, -0.2, 0], [64, 18, 0.4, -3], [220, 22, 0.2, 0]]) { const t = (deg / 180) * PI; main.push(bar({ name: 'spike', pts: [ring(t, 121, w * 0.5), ring(t + (lean * l) / 420, 128 + l * 0.35, w), ring(t + (lean * l) / 130, 128 + l, w * 2)], r: [6, 3.4, 0.2], n: 4, bone: 'hoop', art: gold })); }
  for (const deg of [20, 74, 108, 156, 184, 208, 250, 285, 320, 345]) { const t = (deg / 180) * PI; main.push(bar({ name: 'spike', pts: [ring(t, 121, 2), ring(t + 0.1, 100, 4)], r: [4, 0.2], n: 3, bone: 'hoop', art: gold })); }

  /* ---------- roses ---------- */
  const rose = (at, face, size, bone, L = [], o = {}) => { main.push(...bloom({ at, face, size, bone, ...o })); for (const d of L) main.push(leaf({ at: at.map((v, i) => v - face[i] * 5), dir: d, up: face, bone, size: 42 })); };
  rose([118, 434, 1400], [0.5, -0.1, 0.85], 26, 'torso', [[-0.3, 1, 0.1], [0.4, 0.9, -0.2]]);
  grow([[118, 342, 1296, 5], [134, 336, 1282, 4.4], [146, 338, 1266, 4]], { thorn: 0 });
  rose([149, 335, 1264], [0.45, -0.75, 0.3], 27, 'torso', [[0.2, -0.3, -0.9], [0.9, 0.2, -0.4]]);
  rose(Bk(1940, 425, 16).slice(0, 3), [0.15, -0.1, -1], 28, 'torso', [[-0.8, -0.6, 0], [0.8, 0.6, 0], [0, 1, 0], [-0.8, 0.7, 0]]);
  rose(Bk(2105, 478, 16).slice(0, 3), [-0.2, -0.1, -1], 24, 'torso', [[0.8, -0.2, 0], [0.2, 1, 0], [-0.7, 0.8, 0]]);
  rose([148, 754, 1396], [0.55, -0.05, 0.8], 29, hips, [[-0.7, 0.2, 0.3], [-0.4, 1, 0.1], [0.4, 0.9, -0.2]]);
  rose(Fr(640, 776, 16).slice(0, 3), [-0.1, -0.25, 1], 19, hips, [[-0.6, 0.8, 0]], { open: 0.3 });
  rose(Bk(2100, 682, 16).slice(0, 3), [-0.25, -0.35, -1], 21, hips, [[0.9, -0.4, 0], [0.4, 1, 0], [-0.4, 1, 0]], { open: 0.6 });
  rose(Bk(1932, 815, 14).slice(0, 3), [0.3, -0.35, -1], 20, hips, [[-1, 0.3, 0]], { open: 0.3 });

  /* ---------- his dibbers: a leather grip, a square shaft, a point ---------- */
  const g = 0.9, dibber = (bone, put, inv, sd) => {
    const o = put([0, 0, 0]), t = put([0, 1, 0]).map((v, i) => v - o[i]), art = (x, y, z) => { const [a, b] = inv([x, y, z]); return one('knife', [2535 + clamp(a / g, -26, 26), 862 + b / g], { shine: 0 }); };
    const turned = (P, n) => main.push(lathe({ name: 'dibber', o, dir: t, n, bone, profile: P.map(([y, r]) => [(y - 862) * g, r * g]), art }));
    turned([[705, 0], [706, 18], [712, 28], [726, 28], [738, 19], [756, 15], [757, 19], [766, 19.5], [775, 16], [776, 14.5], [860, 15.5], [955, 15], [958, 20], [968, 22], [971, 29], [981, 29.5], [986, 24], [1000, 17], [1022, 15.5]], 10);
    turned([[1000, 17], [1050, 16], [1262, 14.5], [1272, 15], [1279, 27], [1290, 26], [1380, 15], [1466, 0.4]], 4);
    // a briar has got hold of these as well
    const wind = (rows) => rows.map(([y, deg, q, r]) => { const a = (deg / 180) * PI; return [...put([cos(a) * q, (y - 862) * g, sin(a) * q]), r]; }), far = (p) => { const [a, , c] = inv(p); return put([a, 0, c]).map((v, i) => v - o[i]); };
    main.push(...briar({ pts: wind([[968, 40, 32, 2.5], [1000, -20, 26, 4], [1040, -80, 23, 4.6], [1080, -160, 22, 5], [1125, -250, 22, 5], [1165, -330, 24, 5], [1205, -400, 24, 4.6], [1245, -470, 26, 4], [1290, -520, 36, 3], [1330, -500, 40, 1.4]]), seed: sd, bone, away: far, thorn: 60, frond: 110, size: 34 }));
    main.push(...briar({ pts: wind([[1112, 10, 20, 4.6], [1068, 20, 34, 4.6], [1010, 24, 56, 4.4], [950, 26, 66, 4], [890, 20, 56, 3.4], [835, 12, 42, 2.6], [790, 0, 24, 1.6]]), seed: sd + 1, bone, away: far, thorn: 66, frond: 100, size: 28, spike: 13 }));
    const p = wind([[1108, 190, 34, 1]])[0].slice(0, 3); main.push(...bloom({ at: p, face: far(p), size: 22, bone, open: 0.7 }));
    const e = wind([[928, 26, 74, 1]])[0].slice(0, 3); main.push(...bloom({ at: e, face: far(e), size: 17, bone, open: 0.1 }));
  };
  const G = rig.gear;
  dibber('gear', ([a, b, c]) => [G[0] + a, G[1] - b, G[2] + c], ([x, y, z]) => [x - G[0], G[1] - y, z - G[2]], 71);
  { // in his left hand, wherever that is: the bone's own y runs from the pommel to the point
    const q = rig.FRAMES[rig.BONES.haL], m = [q.x, q.y, q.z].map((v) => [v[0], -v[1], v[2]]), o = [q.o[0] / K, rig.floor - q.o[1] / K, rig.side + q.o[2] / K];
    dibber('haL', (v) => o.map((e, i) => e + v[0] * m[0][i] + v[1] * m[1][i] + v[2] * m[2][i]), (p) => { const d = p.map((v, i) => v - o[i]); return m.map((a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]); }, 83);
  }
  return { main };
}
await sculptLocal(import.meta.url, 'gardener', make, { shadow: 1300 });
