// The Bellbearer, after his turnaround: white plate over black cloth, a chain round his eyes, and on his back a cracked bell with its clapper still in it, hung from
// chains that go over his shoulders to his breast. The largest of them, and met alone, so he may have more triangles than the rest.
// Run tools/pages.py bellbearer first. Writes js/mesh/foe_bellbearer.js.
import { Raw, sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar, hand, chain, raw } = S, { main, glow, add, same, stuff, candle, skirt, plate, sway, reach, strip } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    mail = stuff('mail', 130), steel = stuff('steel', 60), gold = stuff('gold', 60), hide = stuff('hide', 60), link = stuff('link', 60);

  /* ---------- breastplate, and the black cloth under it ---------- */
  const body = loft([[425, 0, 92, 1232, 1378], [480, 0, 134, 1218, 1398], [540, 0, 150, 1210, 1411], [600, 0, 149, 1212, 1406], [650, 0, 140, 1218, 1392], [690, 0, 131, 1224, 1376], [730, 0, 126, 1228, 1370], [800, 0, 132, 1222, 1370]], { fat: 2.3 }),
    low = (a, z) => mix(692, line([[0, 624], [30, 632], [52, 656], [64, 648], [90, 680], [150, 690]], a), step(1290, 1370, z));
  add({ name: 'trunk', box: [-160, 160, 425, 806, 1195, 1430], cell: 6.4, tris: 850, skin: (x, y) => two('hips', T, step(765, 715, y)),
    art: (x, y, z, n, as) => (y > low(abs(x), z) + 2 ? same('front', [C + clamp(x * 0.4, -34, 34), fold(y, 690, 716)]) : { f: [C + clamp(x, -104, 104), clamp(y, 440, 716)], s: [clamp(z, 1296, 1410), clamp(y, 505, 712)], sv: 'flank', b: steel(x, y, z, n).f, bv: 'steel', shine: 0.3 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1320, 1390, z), e = low(a, z), d = body(a, y, z) + 0.05 * min(a, 60) * f; return max(d + 13 * step(e - 1, e + 3, y) - 3.5 * step(e - 13, e - 9, y) * step(e + 3, e - 1, y) - 5 * f * bump(hypot((a - 54) / 1.6, y - 545 + 0.25 * (a - 54)) - 8, 22) - 5 * f * bump(a, 11) * step(515, 545, y), 432 - y, y - 802); })] });
  const collar = loft([[385, 0, 88, 1240, 1384], [430, 0, 90, 1236, 1390], [470, 0, 106, 1226, 1404], [525, 0, 142, 1212, 1422]], { fat: 2.1 }), brim = (a, z) => mix(388, mix(470, 392, (min(a, 84) / 84) ** 1.7), step(1300, 1370, z));
  add({ name: 'gorget', box: [-136, 136, 375, 528, 1200, 1432], cell: 5, tris: 560, skin: T, art: (x, y, z, n, as) => (n[2] > 0 && z < 1312 ? mail(x, y, z, n) : { f: [C + clamp(x, -84, 84), clamp(y, 394, 512)], s: [clamp(z, 1362, 1402), clamp(y, 462, 505)], sv: 'flank', b: steel(x, y, z, n).f, bv: 'steel', shine: 0.35 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1290, 1380, z), t = brim(a, z); return max(abs(collar(a, y, z) + 0.06 * min(a, 60) * f) - 4.5 - 3 * bump(y - t - 5, 8), t - y, y - mix(470, 519 - 0.55 * a, f)); })] });

  /* ---------- head: bare and white, and not allowed to see ---------- */
  const skull = loft([[282, 0, 16, 1312, 1350], [289, 0, 31, 1292, 1370], [304, 0, 43, 1275, 1384], [335, 0, 50, 1264, 1394], [360, 0, 50, 1264, 1395], [385, 0, 46, 1276, 1390], [405, 0, 42, 1292, 1387], [425, 0, 33, 1312, 1384], [437, 0, 21, 1332, 1380], [445, 0, 8, 1346, 1372]], { soft: 5 }),
    wrap = loft([[330, 0, 53, 1260, 1398], [345, 0, 56, 1257, 1402], [372, 0, 55, 1258, 1402], [390, 0, 50, 1268, 1396]]), tip = (a) => 0.12 * a;
  add({ name: 'face', box: [-58, 58, 278, 452, 1256, 1408], cell: 3.8, tris: 820, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -47, 47), y < 360 ? min(y, 334) : max(y, 389)], view: 'mask', s: [y > 372 ? max(z, 1346) : z, y < 360 ? clamp(y, 290, 330) : max(y, 392)], sv: 'maskS', b: [C + clamp(x, -44, 44), clamp(y, 290, 332)], bv: 'mask', shine: 0.45 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1360, 1380, z), nose = max(hypot(a, 0.5 * max(0, y - 397)) - mix(5, 11, clamp((y - 365) / 32)), y - 401, 355 - y, z - 1388 - 0.38 * (y - 365)); return min(max(skull(a, y, z), 285 - y, y - 444) + 3 * f * bump(hypot((a - 22) / 1.4, y - 386), 14) - 2.5 * f * bump(y - 417, 6) * bump(a, 22) + 1.6 * f * bump(y - 417.5, 2.5) * bump(a, 20) - 3 * f * bump(hypot(a, y - 434), 14), nose * 0.8 + 1); })] });
  add({ name: 'blindfold', box: [-66, 66, 322, 400, 1248, 1410], cell: 4, tris: 420, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -55, 55), clamp(y, 344, 382)], view: 'mask', s: [z, clamp(y, 346, 372)], sv: 'maskS', b: [C + clamp(x, -52, 52), clamp(y, 346, 380)], bv: 'mask' }),
    prims: [form((x, y, z) => { const a = abs(x), t = mix(340, 338 - 0.06 * a, step(1340, 1390, z)), e = mix(381, 383, step(1340, 1390, z)); return max(abs(wrap(a, y, z) + 2.4 * abs(sin((y + 0.2 * x) * 0.21))) - 4, t - y, y - e); })] });
  const about = (r, y, t, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 * PI; return [r * 59 * sin(a), y - t * sin(a) + 5 * cos(2 * a), 1330 + r * 74 * cos(a)]; });
  main.push(chain({ name: 'wound', pts: about(1, 358, 15), l: 18, w: 0.66, sides: 3, around: 4, bone: () => ({ head: 1 }), art: link }));
  add({ name: 'coif', box: [-60, 60, 372, 492, 1262, 1392], cell: 6.5, tris: 240, skin: (x, y) => two('head', T, step(385, 455, y)), art: mail, prims: [form((x, y, z) => { const t = step(390, 470, y); return max((hypot(x / mix(49, 74, t), (z - 1322) / mix(55, 66, t)) - 1) * 54, 376 - y, y - 488, z - 1312 - 0.75 * max(0, y - 392) - 40 * step(20, 48, abs(x))); })] });

  /* ---------- the sun behind his head ---------- */
  const HY = 322, HZ = 1326, sun = (x, y) => same('halo', [C + x, y]), at = (r, t, z = HZ) => [r * sin(t), HY - r * cos(t), z];
  for (const d of SIDES) main.push(cloth({ name: 'sun', nu: 1, nv: 1, out: d, P: (u, v) => [mix(-124, 124, v), mix(182, 404, u), HZ + 4 * d], bone: () => ({ head: 1 }), art: sun }));
  const arc = (r, a, b, w, n) => main.push(bar({ name: 'halo', pts: Array.from({ length: n + 1 }, (_, i) => at(r, mix(a, b, i / n))), r: w, n: 5, bone: 'head', art: sun }));
  arc(86, -PI / 2 - 0.05, PI / 2 + 0.05, 6.5, 24); arc(62, -PI / 2, PI / 2, 5, 18);
  main.push(bar({ name: 'halo', pts: [[-124, HY], [-90, HY], [-50, HY], [50, HY], [90, HY], [124, HY]].map(([x, y]) => [x, y, HZ]), r: [0.6, 6, 6, 6, 6, 0.6], n: 4, bone: 'head', art: sun }));
  for (const s of SIDES) main.push(bar({ name: 'halo', pts: [[88, 325], [90, 360], [77, 399], [40, 402]].map(([x, y]) => [s * x, y, HZ]), r: 5, n: 4, bone: 'head', art: sun }), bar({ name: 'ray', pts: [at(46, s * 0.76), at(90, s * 0.76), at(116, s * 0.76)], r: [5, 6, 0.6], n: 4, bone: 'head', art: sun }));
  main.push(bar({ name: 'ray', pts: [[288, 5], [255, 6], [226, 7], [212, 10], [182, 0.5]].map(([y]) => [0, y, HZ + (y > 280 ? 6 : 0)]), r: [4, 6, 7, 10, 0.5], n: 5, bone: 'head', art: (x, y) => sun(clamp(x, -5, 5), min(y, 262)) }));
  for (let i = -4; i <= 4; i++) if (i && abs(i) !== 2) main.push(bar({ name: 'thorn', pts: [at(88, i * 0.38), at(101, i * 0.38)], r: [4, 0.4], n: 3, bone: 'head', art: gold }));

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), [EX, EY, EZ] = rig.arm[1], own = (x, y, z, nn, as) => ({ f: as.f, s: as.s, b: [B - abs(x), y], shine: 0.32 }), PZ = 1228,
      // the old man with wings in relief on it
      sage = (y, z) => { const e = z - PZ; return 8 * bump(hypot(e, y - 442) - 2, 14) + 8 * max(0, 1 - hypot(e / 18, (y - 482) / 40) ** 2) + 6 * bump(hypot((abs(e) - 50) / 1.9, y - 462 - 0.12 * abs(e)), 18); };
    add({ name: 'pauldron', side: s, box: [108, 312, 362, 590, 1094, 1362], cell: 5.2, tris: 800, skin: () => two(T, 'sh' + n, 0.72),
      art: (x, y, z, nn, as) => { const q = clamp(abs(x), y > 480 ? 182 : 150, 296); return { ...own(x, y, z, nn, as), f: [C + s * q, max(y, 398)], s: [z, max(y, 392)], b: [B - max(q, 148), max(y, 398)] }; }, prims: [form((q, y, z) => {
      const e = abs(z - PZ), d = (hypot((q - 160) / mix(112, 128, step(480, 550, y)), min(0, y - 500) / 104, (z - PZ) / 116) - 1) * 100, hem = 541 + 40 * step(20, 104, e) + 32 * bump(q - 214, 62) * step(20, 70, e);
      return max(abs(d + 4) - 5 - 5 * step(hem - 19, hem - 13, y) - 0.75 * sage(y, z) * step(200, 240, q), y - hem, 118 - q);
    }, { side: s, k: 0.004 })] });
    add({ name: 'guard', side: s, box: [104, 168, 348, 512, 1094, 1362], cell: 4.6, tris: 330, skin: () => two(T, 'sh' + n, 0.45), art: (x, y, z) => ({ f: [C + s * clamp(abs(x), 122, 148), clamp(y, 372, 486)], s: [z, clamp(y, 364, 500)], b: [B - clamp(abs(x), 124, 146), clamp(y, 372, 486)], shine: 0.3 }), prims: [form((q, y, z) => {
      const r = hypot((z - PZ) / 124, (y - 484) / 126), u = (484 - y) / 126; return max((r - 1) * 124, (0.72 - r) * 124, abs(q - mix(122, 146, u)) - 6 - 4 * step(0.92, 0.96, r), y - 505);
    }, { side: s })] });
    const sh = rig.arm[0];
    main.push(lathe({ name: 'sleeve', o: [s * sh[0], sh[1] + 16, sh[2]], dir: [s * (EX - sh[0]), EY - sh[1], EZ - sh[2]], n: 14, bone: 'ua' + n, profile: [[0, 36], [30, 52], [80, 56], [130, 54], [180, 46]], art: mail }));
    main.push(bar({ name: 'strap', close: true, pts: S.hoop([s * mix(sh[0], EX, 0.68), mix(sh[1], EY, 0.68) + 6, mix(sh[2], EZ, 0.68)], [s * (EX - sh[0]), EY - sh[1], EZ - sh[2]], 56, 14), r: 5, n: 4, bone: 'ua' + n, art: hide }));
    add({ name: 'lames', side: s, box: [150, 312, 500, 650, 1130, 1320], cell: 4.6, tris: 400, skin: 'ua' + n, art: own, prims: [along('ua' + n, (x, y, z) => { const t = clamp((y - 50) / 100), j = (((y - 56) / 30) % 1 + 1) % 1; return max(abs((hypot(x / 60, z / 70) - 1) * 63 - 7 * j + 5 * t) - 4.5, 40 - y, y - 145 - 8 * step(-10, 40, x), -x - 22); })] });
    add({ name: 'couter', side: s, box: [160, 330, 580, 750, 1100, 1300], cell: 4.8, tris: 620, skin: () => two('ua' + n, 'la' + n, 0.5), art: own, prims: [
      form((q, y, z) => { const a = q - EX, b = y - EY - 4, c = z - EZ; return max(abs((hypot(a / 60, b / 64, c / 72) - 1) * 62 - 4 * step(0, 1, 5 - abs(abs(0.4 * a + 0.92 * b) - 38))) - 5, -(a * 0.45 + 36), abs(0.4 * a + 0.92 * b) - 44 + 0.003 * c * c * (c > 0 ? 1 : 0) - 6 * step(20, 60, -c)); }, { side: s }),
      form((q, y, z) => { const a = q - 292, b = y - 650, c = z - 1214; return max(abs(a - 0.3 * b + 0.0028 * c * c) - 5, hypot(b * 1.25, c * 0.95) - 44 - 9 * cos(4 * atan2(c, b))); }, { side: s, k: 0.005 }),
    ] });
    add({ name: 'vambrace', side: s, box: [220, 400, 655, 850, 1150, 1330], cell: 4.8, tris: 680, skin: 'la' + n, art: (x, y, z, nn, as) => ({ f: [C + s * max(abs(x), 262), max(y, 690)], s: [z, clamp(y, 692, 822)], b: [B - max(abs(x), 262), max(y, 690)], shine: 0.32 }), prims: [
      along('la' + n, (x, y, z) => { const r = line([[0, 42], [40, 48], [110, 42], [160, 37]], y); return max((hypot(x / r, z / (r * 1.08)) - 1) * r, 2 - y, y - 164); }),
      along('la' + n, (x, y, z) => { const r = line([[10, 60], [50, 56], [110, 48], [146, 46], [168, 58]], y), top = 34 - 34 * max(0, 1 - abs(z) / 58), e = 168 - 8 * bump(z, 30), g = 3 * step(0, 6, top + 11 - y) + 3 * step(e - 13, e - 8, y); return max(abs((hypot(x / r, z / (r * 1.1)) - 1) * r) - 4.5 - g - 4 * step(8, 30, x) * bump(abs(z) - 16, 9) * step(50, 60, y) * step(135, 120, y) - 4 * step(8, 30, x) * bump(hypot(z, y - 44), 14), top - y, y - e, -x - 8); }, { k: 0.003 }),
      ...[34, 122].map((h) => along('la' + n, (x, y, z) => hypot((hypot(x, z / 1.08) - line([[34, 48], [122, 41]], h) - 1) / 1, max(0, abs(y - h) - 5)) - 3, { k: 0.002 })),
    ] });
    const W = rig.arm[2];
    main.push({ ...hand({ s, back: [[830, 1236, 1300], [855, 1234, 1306], [880, 1234, 1308], [945, 1244, 1308]], mid: [1272, 880], palm: ['steel', 0, 0], k: 1.42, cell: 4.2, tris: 820, flat: 0.2, deep: 10, within: 90 }), center: S.at(s * (W[0] + 21), W[1] + 57, W[2] + 17), span: 104 * S.K });
  }

  /* ---------- waist: two belts, a skull, plates on his hips ---------- */
  const fauld = loft([[700, 0, 130, 1218, 1378], [760, 0, 138, 1212, 1382], [800, 0, 146, 1204, 1382], [860, 0, 158, 1196, 1380]], { fat: 2.2 });
  add({ name: 'belt', box: [-160, 160, 700, 832, 1194, 1396], cell: 4.8, tris: 560, skin: (x, y) => two('hips', T, 0.4 * step(770, 750, y)), art: (x, y, z, n, as) => ({ f: [C + s2(x) * clamp(abs(x), 55, 108), y], s: hide(x, y, z, n).f, sv: 'hide', b: hide(x, y, z, n).f, bv: 'hide' }), prims: [form((x, y, z) => {
    const a = abs(x), f = step(1300, 1360, z), d = fauld(a, y, z) + 0.05 * min(a, 60) * f; return min(max(abs(d) - 6, abs(y - mix(738, 744 + 0.02 * a, f)) - 17), max(abs(d - 2) - 6, abs(y - mix(776, 806 - 0.24 * a, f)) - 13)); })] });
  add({ name: 'skull', box: [-56, 56, 706, 828, 1370, 1416], cell: 3.2, tris: 760, skin: 'hips', art: (x, y, z, n, as) => ({ f: [as.f[0], clamp(y, 717, 816)], s: [C + clamp((z - 1395) * 1.5, -40, 40), clamp(y, 722, 812)], sv: 'front', b: as.f, bv: 'front', shine: 0.5 }), prims: [form((x, y, z) => {
    const a = abs(x), r = hypot(x, y - 766), face = min((hypot(a / 27, (y - 762) / 25, (z - 1392) / 21) - 1) * 21, (hypot(a / 15, (y - 786) / 17, (z - 1394) / 15) - 1) * 14), eye = max(hypot((a - 11.5) / 1.15, y - 768) - 7, 1398 - z), nose = max(hypot(a * 1.4, y - 780) - 4, 1400 - z);
    return max(min(max(r - 49, abs(z - 1386) - 5 - 4 * step(39, 42, r)), max(hypot(a, z - 1390) - 7, abs(y - 726) - 14), max(face, -eye, -nose)), 1376 - z); })] });
  const tas = loft([[755, 0, 146, 1172, 1358], [860, 0, 176, 1164, 1356], [960, 0, 198, 1162, 1348]], { fat: 2.6 });
  for (const s of SIDES) {
    const n = LR(s);
    add({ name: 'tasset', side: s, box: [56, 222, 756, 976, 1148, 1370], cell: 5.2, tris: 560, skin: () => two('hips', 'sk' + n, 0.7), art: (x, y, z, nn, as) => ({ f: [C + s * (z > 1330 ? clamp(abs(x), 66, abs(x) > 135 ? 200 : 104) : max(abs(x), 162)), min(y, abs(x) < 135 ? 850 : 946)], sv: 'hip', s: [clamp(z, 1168, 1342), y], b: [B - max(abs(x), 110), y], shine: 0.33 }), prims: [form((q, y, z) => {
      const e = abs(z - 1246), k = mix(107 + 0.33 * (y - 775), 62 + 0.4 * (y - 770), step(1220, 1290, z)), j = [0, 1].reduce((m, i) => { const a = 768 + i * 72, b = i ? 902 + 52 * max(0, 1 - e / 92) : 850 + 28 * max(0, 1 - e / 92); return min(m, max(abs(tas(q, y, z) - (1 - i) * 7 - 0.05 * (y - a)) - 4 - 3.5 * step(b - 10, b - 6, y), a - y, y - b)); }, 1e4);
      return max(j, k - q, y - 858 - 200 * step(1348, 1330, z));
    }, { side: s, k: 0.004 })] });
    // what buckles them on
    for (const z of [1202, 1318]) strip({ name: 'tab', pts: [[s * 153, 752, z], [s * 160, 774, z], [s * 170, 800, z]], w: 20, h: 6, out: () => [s, 0, 0], bone: 'hips', art: 'hide' });
  }
  const under = loft([[780, 0, 138, 1206, 1364], [980, 0, 164, 1202, 1352]], { fat: 2.2 });
  skirt({ y0: 782, y1: () => 958, R: (a, y) => reach(under, a, y, 1276), zc: 1276, nu: 4, nv: 40, bone: sway(0.25), views: [], art: (x, y, z) => same('mail', [fold(atan2(x, z - 1276) * (430 / PI), -62, 62), (y - 870) * 0.66]), fold: 2, name: 'mail' });

  /* ---------- cloth ---------- */
  main.push(cloth({ name: 'tabard', nu: 9, nv: 8, out: 1, P: (u, v) => { const x = mix(-70, 70, v); return [x, mix(786, 1264, u), 1388 - 0.0016 * x * x - 14 * u + 8 * sin(v * 11) * u]; }, bone: (u) => two('hips', 'front', step(0, 0.3, u)), art: (x, y) => same('tabard', [C + x, y]) }));
  plate({ name: 'apron', outline: [[-49, 818], [0, 818], [49, 818], [47, 900], [43, 953], [22, 981], [0, 1007], [-22, 981], [-43, 953], [-47, 900]], mid: [0, 900], rings: 3, thick: 9, bone: { hips: 0.35, front: 0.65 }, art: (x, y) => same('front', [C + x, y], { shine: 0.35 }), rear: 'dim', at: (x, y) => [x, y, 1399 - 0.0022 * x * x - 0.02 * (y - 820) + 4 * max(0, 1 - abs(x) / 7)] });
  // the stoles, from their clasps
  for (const s of SIDES) {
    const n = LR(s), mid = (y) => line([[570, 142], [800, 146], [900, 150], [1080, 153]], y), zed = (y) => line([[570, 1370], [640, 1386], [760, 1388], [860, 1382], [1080, 1366]], y),
      sheet = (d, e) => main.push(cloth({ name: 'stole', nu: 12, nv: 3, out: d, P: (u, v) => { const y = mix(572, 1080, u), w = mix(26, 36, u), x = mid(y) + (v - 0.5) * 2 * w; return [s * x, y, zed(y) - e + 5 * sin(v * 6 + u * 5) * u - 0.004 * (x - mid(y)) ** 2]; },
        bone: (u) => { const h = step(0.28, 0.42, u), l = step(0.42, 0.62, u); return { [T]: 1 - h, hips: h * (1 - l), ['sk' + n]: 0.45 * l, front: 0.55 * l }; }, art: (x, y) => same('stole', [C - abs(x), y]) }));
    sheet(1, 0);
  }
  // a shield for one of them, and a star on a disc for the other
  const onto = (x, y) => same('front', [C + x, y], { shine: 0.42 });
  plate({ name: 'clasp', outline: [[-184, 516], [-172, 507], [-150, 500], [-147, 491], [-128, 496], [-106, 494], [-104, 530], [-108, 556], [-122, 576], [-141, 588], [-160, 574], [-174, 552], [-178, 530]], mid: [-142, 533], rings: 4, thick: 16, bone: T, art: onto, rear: 'gold', at: (x, y) => { const a = abs(x + 142), b = abs(y - 533), r = hypot(a, b); return [x, y, 1390 - 0.0035 * r * r + 0.28 * (-x < 142 ? 142 + x : 0) + 11 * max(0, 1 - (r / 11) ** 2) + 5 * max(0, 1 - min(a, b) / 6)]; } });
  main.push(lathe({ name: 'clasp', o: [143, 539, 1376], dir: [0.18, 0, 1], n: 20, bone: T, art: (x, y) => onto(clamp(x, 101, 185), clamp(y, 499, 580)), profile: [[-8, 36], [2, 42], [12, 42], [16, 37], [11, 33], [13, 14], [14, 0]] }));
  for (let i = 0; i < 4; i++) { const a = (i * PI) / 2; main.push(bar({ name: 'star', pts: [[143, 539, 1391], [143 + 26 * cos(a), 539 + 26 * sin(a), 1390]], r: [7, 0.6], n: 4, bone: T, art: onto })); }
  // black rags from hip to hip round the back of him
  const wide = (y) => line([[770, 118], [860, 152], [950, 190], [1050, 216], [1150, 236], [1270, 254]], y), zf = (y) => line([[770, 1296], [900, 1286], [1000, 1276], [1100, 1262], [1270, 1250]], y), zb = (y) => line([[770, 1170], [850, 1148], [950, 1128], [1050, 1114], [1150, 1104], [1270, 1093]], y),
    round = (a, y, u) => { const f = 6 * sin(a * 13 + 0.7 * sin(a * 3)) * u; return [(wide(y) + f) * sin(a), y, zf(y) - (zf(y) - zb(y) + f) * cos(a)]; }, W = 0.93,
    rags = (from, to, nv, art) => main.push(cloth({ name: 'rags', nu: 9, nv, out: -1, P: (u, v) => round(mix(from, to, v), mix(772, 1268, u), u), bone: (u, v) => { const a = mix(from, to, v), h = step(0, 0.25, u), b = step(1.15, 0.45, abs(a)); return { hips: 1 - h, back: h * b, ['sk' + LR(a)]: h * (1 - b) }; }, art }));
  rags(-W, W, 15, (x, y) => same('clothB', [B - x, y]));
  for (const s of SIDES) rags(s > 0 ? W : -PI / 2 - 0.12, s > 0 ? PI / 2 + 0.12 : -W, 6, (x, y, z) => same('clothS', [clamp(z, 1090, 1290), y]));

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), KX = 119, clear = [[930, 1296], [1030, 1282], [1080, 1272], [1180, 1262], [1230, 1262], [1262, 1180]],
      own = (x, y, z, nn, as) => { const q = abs(x) - KX, u = y < 1088 ? -abs(q) : q; return { f: [C + s * (KX + clamp(u, y < 1000 ? -50 : -44, 48)), max(y, 940)], s: [max(z, line(clear, y)), max(y, 940)], b: [B - clamp(abs(x), 72, 168), max(y, 1192)], shine: 0.32 }; };
    const th = loft([[860, 94, 76, 1186, 1348], [1000, 108, 62, 1202, 1342], [1070, 114, 56, 1212, 1332]]);
    add({ name: 'cuisse', side: s, box: [12, 186, 860, 1090, 1176, 1360], cell: 6.2, tris: 230, skin: 'th' + n, art: own, prims: [form((q, y, z) => { const e = y + 0.45 * abs(q - 106) * (z > 1262 ? 1 : 0); return max(th(q, y, z) - 5 * step(978, 984, e) * step(1240, 1290, z), y - 1088, 866 - y); }, { side: s })] });
    add({ name: 'poleyn', side: s, box: [44, 200, 1012, 1216, 1186, 1360], cell: 4.8, tris: 600, skin: () => two('th' + n, 'sn' + n, 0.5), art: own, prims: [
      form((q, y, z) => { const a = q - KX, b = y - 1105; return max((hypot(a / 58, b / 76, (z - 1268) / 74) - 1) * 60 + 0.16 * abs(a) - 4, 1216 - z, y - 1172, 1046 + 0.3 * abs(a) - y); }, { side: s }),
      form((q, y, z) => { const a = q - KX, e = 1026 + 0.75 * abs(a); return max(abs((hypot(a / 62, (z - 1268) / 66) - 1) * 62 - 2) - 5.5, e - y, y - e - 30, 1252 - z); }, { side: s, k: 0.003 }),
      form((q, y, z) => { const a = q - KX, e = 1203 - 0.95 * abs(a); return max(abs((hypot(a / 60, (z - 1258) / 62) - 1) * 60 - 2 - 0.08 * (e - y)) - 5, e - 34 - y, y - e, 1246 - z); }, { side: s, k: 0.003 }),
      form((q, y, z) => { const b = y - 1102, c = z - 1252; return max(abs(q - 176 + 0.0012 * c * c - 0.08 * abs(b)) - 5, hypot(b * 0.95, c) - 40 - 8 * cos(4 * atan2(b, c) + 0.5)); }, { side: s, k: 0.004 }),
    ] });
    const sh = loft([[1150, 119, 52, 1172, 1300], [1200, 118, 53, 1160, 1288], [1250, 118, 48, 1164, 1276], [1300, 126, 42, 1160, 1274], [1335, 131, 46, 1154, 1278], [1360, 133, 54, 1148, 1284]]);
    add({ name: 'greave', side: s, box: [64, 200, 1150, 1366, 1140, 1296], cell: 5, tris: 410, skin: 'sn' + n, art: own, prims: [form((q, y, z) => { const a = abs(q - 131), e = z > 1212 ? 1306 + 0.72 * a + 26 * step(1262, 1212, z) : 1330 + 0.35 * a + 14 * step(1168, 1212, z); return max(sh(q, y, z) + 0.09 * min(46, abs(q - 124)) * step(1210, 1260, z) - 4 * step(e - 12, e - 7, y), 1158 - y, y - e); }, { side: s })] });
    const TU = rig.toe, AX = rig.leg[2][0], AZ = rig.leg[2][2], boot = foot({ s, e: 1, turn: TU, tris: 480, heel: 46, ball: 6, high: [[-60, 78], [-20, 92], [30, 82], [80, 58], [130, 34]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? steel(x, y, z, nn) : { f: [as.f[0], clamp(y, 1322, 1402)], s: [z, min(y, 1398)], b: [as.b[0], clamp(y, 1352, 1400)], shine: 0.33 }), extra: [
      form((q, y, z) => { const c = cos(TU), i = sin(TU), u = (q - AX) * c - (z - AZ) * i, w = (q - AX) * i + (z - AZ) * c, t = clamp((w - 50) / 122), r = mix(50, 5, t ** 1.4), l = (((w / 26) % 1) + 1) % 1; return max(hypot(u, max(0, 1408 - y) * mix(0.68, 1.3, t)) - r - 2 - 2.5 * l * step(1395, 1375, y) * step(110, 90, w), w - 174, 30 - w, y - 1408); }, { side: s, k: 0.006 }),
    ] });
    boot.prims.splice(1, 5); // no toes: it is a shoe
    main.push(boot);
  }

  /* ---------- the bell ---------- */
  // up its axis from the middle of its mouth, out from that, and round it from what is before him
  const tilt = [0.342, 0.94], BP = (t, r, a) => { const u = r * cos(a); return [r * sin(a), 676 - tilt[1] * t + tilt[0] * u, 995 + tilt[0] * t + tilt[1] * u]; },
    outer = [[0, 215], [5, 221], [22, 217], [36, 204], [50, 200], [72, 184], [77, 188], [120, 169], [125, 173], [133, 166], [170, 152], [220, 142], [275, 136], [310, 134], [322, 133], [376, 129], [389, 127], [412, 116], [456, 76], [468, 50], [472, 0]],
    girth = (t) => line(outer, t),
    // where each view of it shows that place: what the painter could not see is taken from what lies opposite
    toll = (t, a, r = girth(t)) => ({ f: [B - r * sin(a) * 0.985, 710 - 0.985 * t - 0.2 * r * abs(cos(a))], view: 'bellB', b: [B - r * sin(a) * 0.985, 710 - 0.985 * t - 0.2 * r * abs(cos(a))], bv: 'bellB', s: [995 + tilt[0] * t - tilt[1] * r * abs(cos(a)), 676 - tilt[1] * t - tilt[0] * r * abs(cos(a)) + 0.1 * r * abs(sin(a))], sv: 'bellS', shine: 0.5 });
  { const m = new Raw(false), bone = [[rig.BONES.cape, 1]], uv = [], dark = stuff('dim', 90), broken = [[2.6, 62, 0.09, 0.2], [2.42, 34, 0.05, 0.05], [4.28, 30, 0.05, 0.12], [1.25, 14, 0.1, 0.1], [5.5, 20, 0.1, 0.07]],
      // a = 0 before him, his left at a quarter turn; what is missing of the rim there
      turns = [...new Set([...Array.from({ length: 40 }, (_, i) => +((i / 32) * 2 * PI).toFixed(3)), ...broken.flatMap(([a, , l, r]) => [a - l, a - l * 0.35, a, a + r].map((v) => +v.toFixed(3)))])].sort((a, b) => a - b).filter((a, i, A) => !i || a - A[i - 1] > 0.02),
      chip = (a) => { let c = 2 + 2.5 * abs(sin(a * 7.3) + sin(a * 17.1)); for (const [m0, h, l, r] of broken) { const d = a - m0; if (d > -l && d < r) c = max(c, h * (d < 0 ? 1 - (d / l) ** 2 * 0.55 : 1 - 0.8 * d / r)); } return c; },
      put = (t, r, a, k, face) => { const e = 1, [d, h] = k === 'in' ? [-1, 0] : k === 'rim' ? [0, -1] : [1, clamp((girth(t - e) - girth(t + e)) / (2 * e), -1.2, 4)], l = hypot(d, h) || 1, u = (d / l) * cos(a), N = [(d / l) * sin(a), -(h / l) * tilt[1] + u * tilt[0], (h / l) * tilt[0] + u * tilt[1]]; uv.push([t, a, r, k]); return m.v(S.at(...BP(t, r, a)), [N[0], -N[1], N[2]], 0x808080, bone); },
      Tn = (t, a) => { const c = chip(a); return t < 72 ? c + t * (72 - c) / 72 : t; }, grid = (rows, k) => { const g = rows.map(([t0, r0]) => [...turns, 2 * PI].map((a) => { const t = Tn(t0, a); return put(t, k === 'out' ? (t0 < 6 ? girth(t) - (t0 < 1 ? 5 : 0) : r0 && girth(t)) : max(0, girth(t) - r0), a, k); }));
        for (let i = 0; i < g.length - 1; i++) for (let j = 0; j < turns.length; j++) { const a = g[i][j], b = g[i][j + 1], c = g[i + 1][j + 1], d = g[i + 1][j]; k === 'out' ? (m.t(a, b, c), m.t(a, c, d)) : (m.t(a, c, b), m.t(a, d, c)); } };
    grid(outer, 'out');
    grid([[0, 5], [0, 20]], 'rim');
    grid([[0, 20], [60, 20], [130, 18], [230, 17], [390, 16], [430, 200]], 'in');
    faces(m.mesh);
    main.push(raw(m.mesh, { name: 'bell', art: (x, y, z, n, as, i) => { const [t, a, r, k] = uv[i]; return k === 'in' ? dark(r * a * 0.6, t, 0, [0, 0, 1]) : k === 'rim' ? { ...toll(max(t, 12), a), shine: 0.3 } : toll(t, a); } })); }
  // what it was hung from
  add({ name: 'crown', box: [-80, 80, 136, 262, 1096, 1220], cell: 4.4, tris: 460, skin: 'cape', art: (x, y, z) => ({ f: [B - x, 710 - 0.985 * ((z - 995) * tilt[0] - (y - 676) * tilt[1]) - 12], view: 'bellB', b: [B - x, 710 - 0.985 * ((z - 995) * tilt[0] - (y - 676) * tilt[1]) - 12], bv: 'bellB', s: [B + clamp(((z - 995) * tilt[1] + (y - 676) * tilt[0]) * 0.5, -13, 13), 710 - 0.985 * clamp((z - 995) * tilt[0] - (y - 676) * tilt[1], 480, 550)], sv: 'bellB', shine: 0.5 }), prims: [form((x, y, z) => {
    const t = (z - 995) * tilt[0] - (y - 676) * tilt[1], u = (z - 995) * tilt[1] + (y - 676) * tilt[0], a = abs(x), P = [[0, 536], [30, 532], [60, 518], [68, 500], [56, 456]]; let d = 1e9;
    for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], e = [q[0] - p[0], q[1] - p[1]], w = clamp(((a - p[0]) * e[0] + (t - p[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2)); d = min(d, hypot(a - p[0] - e[0] * w, t - p[1] - e[1] * w)); }
    return min(max(d - 12, abs(u) - 20), max(a - 17, abs(u) - 26, t - 560, 452 - t)); })] });
  // its clapper, still in it
  const clap = (t) => BP(t, 0, 0), axis = [0, tilt[1], -tilt[0]], ball = (x, y, z) => { const [, cy, cz] = clap(-62), u = abs(x) > abs(z - cz) ? x : z - cz; return same('bellB', [B + clamp(u, -34, 34), 755 + clamp(y - cy, -34, 48)], { shine: 0.5 }); };
  main.push(lathe({ name: 'clapper', o: clap(300), dir: axis, n: 14, bone: 'shield', art: (x, y, z, n) => (y < 670 ? stuff('dim', 90)(x, y, z, n) : ball(x, y, z)), profile: [[-14, 6], [0, 13], [10, 9], [290, 9], [322, 12], [326, 22], [340, 34], [360, 39], [380, 34], [394, 22], [399, 12], [404, 14], [413, 15], [421, 10], [425, 0]] }));

  /* ---------- the chains: one over each shoulder, and two that cross behind ---------- */
  for (const s of SIDES) {
    const over = curve([[s * 34, 197, 1158], [s * 62, 188, 1168], [s * 88, 212, 1186], [s * 108, 262, 1224], [s * 119, 318, 1282], [s * 118, 372, 1332], [s * 108, 430, 1366], [s * 104, 486, 1400], [s * 82, 526, 1417], [s * 50, 548, 1420]], 5);
    main.push(chain({ name: 'chain', pts: over, l: 36, w: 0.62, sides: 3, around: 5, bone: (t) => two('cape', T, step(0.14, 0.42, t)), art: link }));
    const on = (t, a, r = girth(t) + 7) => BP(t, r, s * a), cross = curve([on(505, PI / 2, 60), on(478, PI / 2, 84), on(440, 1.6), on(385, 1.72), on(345, 2.05), on(305, 2.5), on(268, 2.95, girth(268) + (s > 0 ? 8 : 15)), on(240, 3.35, girth(240) + (s > 0 ? 8 : 15)), on(205, 3.85), on(172, 4.35), on(145, 4.85), on(128, 5.3), on(120, 5.65)], 5);
    main.push(chain({ name: 'chain', pts: cross, l: 38, w: 0.62, sides: 3, around: 5, bone: () => ({ cape: 1 }), art: link }));
    // a hook in his breastplate for it
    main.push(bar({ name: 'hook', close: true, pts: S.hoop([s * 46, 550, 1418], [0.3 * s, 0.2, 1], 11, 9), r: 4, n: 4, bone: T, art: gold }));
  }

  /* ---------- his mace, a lantern with its candles outside, at the height it is painted ---------- */
  const [GX, , GZ] = rig.gear, M = 2432, pole = (x, y) => same('mace', [M + x, y], { shine: 0.3 }),
    turned = (P, n) => main.push(lathe({ name: 'mace', o: [GX, 0, GZ], dir: [0, 1, 0], n, bone: 'gear', profile: P, art: (x, y, z) => { const a = atan2(x - GX, z - GZ), r = hypot(x - GX, z - GZ), q = fold(a, -PI / 4, PI / 4); return pole(r * sin(q) * 1.3, y); } }));
  turned([[222, 0], [226, 14], [234, 31], [242, 30], [246, 40], [262, 66], [283, 100], [297, 117], [301, 125], [313, 125], [318, 114], [345, 99], [385, 86], [430, 80], [446, 82], [450, 90], [460, 90], [466, 82], [482, 86], [502, 76], [520, 58], [534, 40], [539, 42], [549, 42], [553, 34], [560, 34], [564, 39], [573, 37], [580, 23], [1042, 23], [1045, 31], [1055, 31], [1060, 21], [1288, 21], [1292, 31], [1302, 30], [1308, 18], [1326, 28], [1348, 45], [1354, 45], [1368, 29], [1386, 17], [1395, 12], [1412, 0]], 12);
  // ribs at its corners, which end in points over the rim
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, e = i % 2 ? 0.75 : 1, P = [[300, 126], [322, 116], [350, 100], [400, 87], [445, 85]].map(([y, r]) => [GX + r * sin(a), y, GZ + r * cos(a)]); main.push(bar({ name: 'rib', pts: P, r: [9 * e, 10 * e, 8 * e, 7 * e, 6 * e], n: 5, bone: 'gear', art: (x, y) => pole(0, clamp(y, 316, 440)) })); }
  // the thong wound round its grip
  for (const s of SIDES) main.push(bar({ name: 'thong', pts: Array.from({ length: 20 }, (_, i) => { const a = s * (i / 19) * 6 * PI; return [GX + 22 * sin(a), mix(1064, 1284, i / 19), GZ + 22 * cos(a)]; }), r: 3, n: 3, bone: 'gear', art: hide }));
  main.push(bar({ name: 'ring', close: true, pts: S.hoop([GX, 195, GZ], [0, 0, 1], 33, 16), r: 6.5, n: 6, bone: 'gear', art: (x, y) => pole(x - GX, y) }));
  main.push(lathe({ name: 'spike', o: [GX, 0, GZ], dir: [0, 1, 0], n: 7, bone: 'gear', profile: [[144, 0], [160, 11], [165, 12], [170, 8], [197, 7], [203, 10], [226, 9]], art: (x, y) => pole(clamp(x - GX, -8, 8), y) }));
  for (const s of SIDES) main.push(bar({ name: 'spike', pts: [[GX + s * 32, 201, GZ], [GX + s * 40, 201, GZ], [GX + s * 54, 201, GZ]], r: [6, 9, 0.5], n: 5, bone: 'gear', art: (x, y) => pole(x - GX, y) }));
  for (let i = 0; i < 4; i++) for (const [d, r, h] of [[-0.2, 97, 50], [0.24, 100, 42]]) { const a = ((i + 0.5) * PI) / 2 + d; candle({ at: [GX + r * sin(a), 462, GZ + r * cos(a)], h, r: 12, bone: 'gear', drips: 2, run: 44, seed: 40 + i * 3 + r, away: [sin(a), 0, cos(a)] }); }

  /* ---------- what burns on him ---------- */
  for (const s of SIDES) {
    const n = { [T]: 0.28, ['sh' + LR(s)]: 0.72 };
    candle({ at: [s * 200, 410, 1224], h: 42, r: 13, bone: n, seed: 2 + s, drips: 3, run: 40 });
    candle({ at: [s * 226, 424, 1186], h: 34, r: 12, bone: n, seed: 7 + s, drips: 2, run: 36 });
    candle({ at: [s * 226, 424, 1268], h: 34, r: 12, bone: n, seed: 12 + s, drips: 2, run: 36 });
  }
  candle({ at: [-44, 238, 1070], h: 44, r: 15, bone: 'cape', seed: 21, drips: 6, run: 58, away: [-0.3, 0, -1] });
  candle({ at: [-88, 254, 1106], h: 58, r: 15, bone: 'cape', seed: 22, drips: 6, run: 58, away: [-0.8, 0, -0.8] });
  candle({ at: [96, 262, 1130], h: 50, r: 15, bone: 'cape', seed: 25, drips: 5, run: 50, away: [1, 0, -0.3] });
  // cloth is lit from both sides, and which is which goes by the way round its triangles run
  for (const q of main) if (q.raw) faces(q.raw);
  return { main, glow };
}
const s2 = (x) => (x < 0 ? -1 : 1);
// every triangle looks the way its corners do
const faces = ({ p, n, i }) => { for (let k = 0; k < i.length; k += 3) { const [a, b, c] = [0, 1, 2].map((j) => p.slice(i[k + j] * 3, i[k + j] * 3 + 3)), u = b.map((v, j) => v - a[j]), w = c.map((v, j) => v - a[j]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if ([0, 1, 2].reduce((s, j) => s + N[j] * (n[i[k] * 3 + j] + n[i[k + 1] * 3 + j] + n[i[k + 2] * 3 + j]), 0) < 0) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]]; } };
await sculptLocal(import.meta.url, 'bellbearer', make, { shadow: 800 });
