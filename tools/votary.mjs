// The Gilded Votary, after his turnaround: a porcelain mask with nothing on it, half a sun behind it, white plate mended with gold, wings of brass and
// feathers, and a halberd. Four of him may stand about at once, so there are fewer triangles to him than to those of one realm.
// Run tools/pages.py votary first. Writes js/mesh/foe_votary.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar, hand } = S, { main, add, same, stuff, plate, skirt, sway, reach } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    mail = stuff('mail', 150), iron = stuff('iron', 60), gold = stuff('gold', 60);

  /* ---------- breastplate and collar ---------- */
  const body = loft([[372, 0, 62, 1252, 1398], [400, 0, 92, 1238, 1412], [440, 0, 122, 1222, 1428], [500, 0, 134, 1210, 1450], [560, 0, 134, 1206, 1466], [600, 0, 132, 1208, 1467], [650, 0, 122, 1222, 1460], [690, 0, 117, 1230, 1450], [730, 0, 124, 1228, 1448], [770, 0, 134, 1224, 1446]], { fat: 2.25 });
  add({ name: 'trunk', box: [-148, 148, 366, 775, 1192, 1482], cell: 6.4, tris: 1150, skin: (x, y) => two('hips', T, step(735, 700, y)),
    art: (x, y, z, n, as) => (hypot(x, z - 1330) < (z > 1300 ? 100 : 84) && y < 430 ? mail(x, y, z, n) : { f: [C + clamp(x, -130, 130), max(y, 425)], s: [clamp(z, 1200, 1464), clamp(y, 400, 760)], sv: y > 688 ? 'side' : 'flank', b: [B - clamp(x, -120, 120), y], shine: 0.32 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1330, 1420, z), rib = f * step(590, 625, y) * step(690, 665, y); return max(body(a, y, z) + 0.07 * min(a, 60) * f - 3 * rib * cos(a / 7.5) - 3 * f * bump(hypot(a - 66, y - 520) - 46, 9) - 5 * f * bump(a, 12) * step(455, 480, y) * step(610, 580, y), 374 + 0.0012 * x * x - y, y - 772); })] });
  const collar = loft([[340, 0, 80, 1246, 1408], [400, 0, 88, 1236, 1422], [440, 0, 116, 1222, 1438], [500, 0, 146, 1206, 1462]], { fat: 2.1 });
  add({ name: 'gorget', box: [-130, 130, 338, 492, 1206, 1460], cell: 5, tris: 620, skin: T, art: (x, y, z, n, as) => (n[2] > 0 && z < 1325 ? { ...iron(x, y, z, n) } : { f: [C + clamp(x, -88, 88), clamp(y, 352, 478)], s: [max(z, 1396), clamp(y, 408, 460)], b: [B - clamp(x, -62, 62), clamp(y, 356, 416)], shine: 0.35 }),
    prims: [form((x, y, z) => { const a = abs(x), f = step(1300, 1385, z); return max(abs(collar(a, y, z) + 0.06 * min(a, 60) * f) - 5 - 2 * bump(y - mix(352, 412 - 0.62 * max(0, a - 18), f), 6), mix(349, 410 - 0.62 * max(0, a - 18), f) - y, y - mix(416 - 0.35 * a, 484 - 0.55 * a, f)); })] });

  /* ---------- head ---------- */
  const face = loft([[214, 0, 12, 1350, 1376], [224, 0, 32, 1340, 1392], [244, 0, 47, 1330, 1408], [270, 0, 55, 1326, 1422], [300, 0, 57, 1326, 1429], [330, 0, 53, 1328, 1429], [355, 0, 42, 1332, 1421], [375, 0, 28, 1340, 1411], [390, 0, 12, 1350, 1402]], { soft: 5 }),
    eye = (x, y) => max(0, 1 - hypot((abs(x) - 27) / 21, (y - 299) / 11) ** 2);
  add({ name: 'mask', box: [-64, 64, 210, 394, 1360, 1444], cell: 3.6, tris: 700, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -54, 54), clamp(y, 224, 383)], view: 'mask', s: [clamp(z, 1374, 1424), clamp(y, 230, 380)], b: iron(x, y, z, n).f, bv: 'iron', shine: 0.45 }),
    prims: [form((x, y, z) => max(face(abs(x), y, z) + 7 * eye(x, y) - 5 * bump(x, 7) * step(286, 330, y) * step(368, 340, y), 1370 - z, 217 - y, y - 388))] });
  const cap = loft([[212, 0, 18, 1312, 1368], [222, 0, 40, 1292, 1384], [245, 0, 54, 1276, 1390], [280, 0, 60, 1269, 1392], [310, 0, 60, 1269, 1390], [335, 0, 59, 1266, 1388], [345, 0, 62, 1258, 1386]], { fat: 2.05, soft: 4 });
  add({ name: 'cap', box: [-70, 70, 206, 350, 1250, 1382], cell: 5, tris: 320, skin: 'head', art: (x, y, z, n, as) => ({ f: iron(x, y, z, n).f, view: 'iron', s: [clamp(z, 1274, 1322), clamp(y, 222, 334)], b: [B - clamp(x, -52, 52), clamp(y, 222, 340)], shine: 0.4 }),
    prims: [form((x, y, z) => max(abs(cap(abs(x), y, z)) - 5 - 2 * bump(x, 4), 209 - y, y - mix(343, 292, step(1300, 1318, z)), z - 1374))] });
  add({ name: 'coif', box: [-60, 60, 280, 440, 1268, 1400], cell: 7, tris: 260, skin: (x, y) => two('head', T, step(345, 415, y)), art: mail, prims: [form((x, y, z) => max((hypot(x / mix(50, 58, step(350, 420, y)), (z - 1334) / mix(48, 58, step(350, 420, y))) - 1) * 50, 286 - y, y - 434))] });
  // the gold round the edge of it
  main.push(bar({ name: 'rim', close: true, bone: 'head', n: 4, r: 4.4, pts: Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 2 * PI, s = sin(a), c = cos(a); return [58.5 * s * (c < 0 ? 1 - 0.13 * c * c : 1), 303 - (c > 0 ? 88 : 84) * c, 1369 + 9 * c * c * (c < 0 ? 1 : 0.3)]; }), art: gold }));

  /* ---------- half a sun ---------- */
  const HY = 262, sun = (x, y) => same('halo', [C + x, y]), at = (r, t, z = 1341) => [r * sin(t), HY - r * cos(t), z], arc = (r, a, b, w, n) => main.push(bar({ name: 'halo', pts: Array.from({ length: n + 1 }, (_, i) => at(r, mix(a, b, i / n))), r: w, n: 5, bone: 'head', art: sun }));
  for (const d of [-1, 1]) main.push(cloth({ name: 'sun', nu: 1, nv: 1, out: d, P: (u, v) => [mix(-198, 198, v), mix(48, 326, u), 1341 + 3 * d], bone: () => ({ head: 1 }), art: sun }));
  arc(121, -2.0, 2.0, 7, 26); arc(83, -2.0, 2.0, 6.5, 20);
  for (const [t, a, b, w] of [[0, 46, 208, 12], [0.4, 92, 162, 7], [0.82, 80, 196, 11], [1.19, 74, 160, 7], [1.565, 58, 194, 11], [1.98, 74, 150, 8]]) for (const s of t ? SIDES : [1]) main.push(bar({ name: 'ray', pts: [at(a, s * t), at(mix(a, 124, 0.7), s * t), at(b, s * t)], r: [w * 0.45, w, 0.5], n: 4, bone: 'head', art: sun }));

  /* ---------- wings ---------- */
  const lie = (q, y) => 1202 - 0.36 * (q - 60) - 0.03 * max(0, y - 420) + 10 * sin(clamp((q - 60) / 400) * PI);
  for (const s of SIDES) {
    const n = LR(s), bone = (q) => two('wi' + n, 'wj' + n, step(130, 230, q)), wing = (x, y) => same('wing', [B - abs(x), y], { shine: 0.35 });
    // feathers, and the short ones over them behind
    main.push(cloth({ name: 'feathers', nu: 7, nv: 9, out: s, P: (u, v) => { const q = mix(32, 470, v), y = mix(272, 750, u); return [s * q, y, lie(q, y)]; }, bone: (u, v) => bone(mix(32, 470, v)), art: wing }));
    main.push(cloth({ name: 'coverts', nu: 3, nv: 7, out: -s, P: (u, v) => { const q = mix(84, 390, v), y = mix(412, mix(505, 548, v), u); return [s * q, y, lie(q, y) - 16 + 9 * u * u]; }, bone: (u, v) => bone(mix(84, 390, v)), art: wing }));
    // the brass that carries them
    const pts = curve([[92, 455], [140, 432], [178, 402], [190, 362], [186, 326], [214, 306], [262, 330], [308, 382], [350, 450], [388, 514]], 2), R = [21, 20, 19, 18, 17, 16, 15, 17, 24, 22, 20, 22, 21, 20, 19, 17, 14, 10, 1];
    main.push(bar({ name: 'arm', pts: pts.map(([q, y]) => [s * q, y, lie(q, y) + 1]), r: R, n: 7, bone: (t) => bone(line([[0, 92], [0.4, 185], [1, 388]], t)), art: (x, y) => { const q = abs(x); return wing(clamp(q, 40, 385), y); } }));
    for (const [q, y, r, w] of [[196, 330, 16, 8], [246, 400, 24, 8], [222, 368, 18, 7], [290, 440, 20, 7]]) main.push(bar({ name: 'scroll', close: true, pts: S.hoop([s * q, y, lie(q, y)], [0, 0, 1], r, 8), r: w, n: 3, bone: bone.bind(null, q), art: wing }));
    main.push(bar({ name: 'spur', pts: [[212, 306], [216, 290], [221, 274]].map(([q, y]) => [s * q, y, lie(q, y)]), r: [13, 9, 1], n: 5, bone: 'wj' + n, art: wing }));
    // where it is bolted to his back
    plate({ name: 'bolt', outline: [[84, 416], [60, 420], [40, 446], [33, 482], [42, 520], [63, 560], [76, 536], [80, 505], [92, 480], [112, 462], [104, 436]].map(([q, y]) => [s * q, y]), mid: [s * 66, 474], rings: 2, thick: -22, at: (x, y) => [x, y, 1186 + 0.16 * (abs(x) - 60) + 0.0035 * ((abs(x) - 64) ** 2 + 0.2 * (y - 480) ** 2)], bone: { [T]: 0.8, ['wi' + n]: 0.2 }, art: wing, rear: 'gold' });
  }

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), [EX, EY, EZ] = rig.arm[1], own = (x, y, z, nn, as) => ({ f: [C + x, y], s: as.s, b: [C + x, y], bv: 'front', shine: 0.33 }),
      // the lion on it, as far as it stands out
      lion = (y, z) => 7 * max(0, 1 - hypot((z - 1290) / 46, (y - 428) / 46) ** 2) + 7 * bump(z - 1290, 10) * bump(y - 430, 18) + 4 * bump(hypot(z - 1290, y - 444) - 6, 9) - 4 * bump(abs(z - 1290) - 17, 6) * bump(y - 416, 6);
    add({ name: 'pauldron', side: s, box: [92, 268, 368, 536, 1176, 1412], cell: 5, tris: 840, skin: () => two(T, 'sh' + n, 0.72),
      // the wheel is painted over it, and is a thing of its own
      art: (x, y, z, nn, as) => { const a = own(x, y, z, nn, as); return y > 452 ? { ...a, f: [C + s * max(abs(x), 154), y], b: [C + s * max(abs(x), 154), y] } : a; }, prims: [form((q, y, z) => {
      const d = (hypot((q - 150) / 97, min(0, y - 476) / 100, (z - 1296) / 106) - 1) * 98, e = abs(z - 1292), hem = 482 + 40 * step(40, 96, e) + 26 * step(236, 180, q) * step(236, 160, q);
      return max(abs(d + 4) - 5 - 4 * step(hem - 16, hem - 10, y) - lion(y, z) * step(150, 215, q), y - hem, 100 - q);
    }, { side: s })] });
    add({ name: 'guard', side: s, box: [84, 146, 334, 456, 1180, 1412], cell: 4.6, tris: 260, skin: () => two(T, 'sh' + n, 0.5), art: (x, y, z) => ({ f: [C + x, clamp(y, 350, 440)], s: [z, clamp(y, 350, 455)], b: [C + x, clamp(y, 350, 440)], bv: 'front', shine: 0.3 }), prims: [form((q, y, z) => {
      const r = hypot((z - 1296) / 106, (y - 450) / 106), u = (450 - y) / 105; return max((r - 1) * 106, (0.66 - r) * 106, abs(q - mix(99, 131, u)) - 5 - 3 * step(0.93, 0.97, r), y - 450);
    }, { side: s })] });
    // a wheel of gold before the joint
    const N = [s * 0.32, 0, 1], wheel = (x, y) => ({ ...same('front', [C + s * clamp(abs(x), 86, 149), y]), shine: 0.4 });
    main.push(lathe({ name: 'wheel', o: [s * 113, 494, 1412], dir: N, n: 18, bone: T, art: wheel, profile: [[-16, 30], [6, 35], [14, 35], [17, 31], [12, 27], [13, 9], [20, 7], [25, 0]] }));
    main.push(lathe({ name: 'sleeve', o: [s * rig.arm[0][0], rig.arm[0][1] + 14, rig.arm[0][2]], dir: [s * (EX - rig.arm[0][0]), EY - rig.arm[0][1], EZ - rig.arm[0][2]], n: 10, bone: 'ua' + n, profile: [[0, 38], [40, 52], [90, 50], [140, 48], [185, 45]], art: mail }));
    add({ name: 'lames', side: s, box: [152, 292, 474, 608, 1200, 1372], cell: 4.6, tris: 480, skin: 'ua' + n, art: own, prims: [along('ua' + n, (x, y, z) => { const t = clamp((y - 40) / 110), j = (((y - 44) / 25) % 1 + 1) % 1; return max(abs((hypot(x / 56, z / 64) - 1) * 58 - 6 * j + 5 * t) - 4.5, 36 - y, y - 146 - 8 * step(-10, 40, x), -x - 20); })] });
    add({ name: 'couter', side: s, box: [166, 316, 560, 706, 1184, 1352], cell: 4.8, tris: 520, skin: () => two('ua' + n, 'la' + n, 0.5), art: own, prims: [
      form((q, y, z) => { const a = q - EX, b = y - EY - 4, c = z - EZ; return max(abs((hypot(a / 58, b / 62, c / 66) - 1) * 60) - 5, -(a * 0.45 + 34), abs(0.4 * a + 0.92 * b) - 40 + 0.004 * c * c * (c > 0 ? 1 : 0) - 3 * step(20, 50, abs(c))); }, { side: s }),
      form((q, y, z) => { const a = q - 284, b = y - 620, c = z - 1290; return max(abs(a - 0.34 * b - 0.004 * c * c * 0.6) - 5, hypot(b * 1.05, c) - 36 - 7 * cos(4 * atan2(c, b))); }, { side: s, k: 0.005 }),
    ] });
    add({ name: 'vambrace', side: s, box: [220, 400, 640, 806, 1220, 1400], cell: 4.8, tris: 500, skin: 'la' + n, art: own, prims: [
      along('la' + n, (x, y, z) => { const r = line([[-10, 40], [40, 44], [110, 38], [165, 34]], y); return max((hypot(x / r, z / (r * 1.08)) - 1) * r, -8 - y, y - 165); }),
      along('la' + n, (x, y, z) => { const r = line([[-6, 52], [40, 50], [110, 44], [150, 44], [172, 52]], y), top = 34 - 46 * max(0, 1 - abs(z) / 52); return max(abs((hypot(x / r, z / (r * 1.1)) - 1) * r) - 4.5 - 2.5 * step(164, 168, y), top - y, y - 172, -x - 4); }, { k: 0.003 }),
    ] });
    main.push(hand({ s, back: [[792, 1304, 1364], [822, 1308, 1376], [845, 1310, 1384], [905, 1322, 1384]], mid: [1342, 846], palm: ['steel', 0, 0], k: 1.32, cell: 4.2, tris: 780, flat: 0.2, deep: 10, within: 86 }));
  }

  /* ---------- waist ---------- */
  const fauld = loft([[686, 0, 124, 1222, 1458], [735, 0, 134, 1218, 1460], [780, 0, 150, 1214, 1458], [840, 0, 166, 1210, 1458]], { fat: 2.2 });
  add({ name: 'belt', box: [-142, 142, 664, 760, 1204, 1478], cell: 4.6, tris: 480, skin: (x, y) => two('hips', T, 0.4), art: (x, y, z, n, as) => ({ f: [C + clamp(x, -122, 122), y], s: [clamp(z, 1352, 1448), y], b: [B - clamp(x, -118, 118), y], shine: 0.3 }), prims: [form((x, y, z) => { const a = abs(x), f = step(1320, 1420, z), d = fauld(a, 700, z) + 0.05 * min(a, 60) * f; return max(min(max(abs(d) - 6, abs(y - mix(680, 698 - 0.2 * a, f)) - 11), max(abs(d - 2) - 6, abs(y - mix(702, 728 - 0.24 * a, f)) - 14))); })] });
  add({ name: 'fauld', box: [-176, 176, 696, 840, 1194, 1476], cell: 5.6, tris: 600, skin: 'hips', art: (x, y, z, n, as) => ({ f: as.f, s: [clamp(z, 1405, 1446), y], b: as.b, shine: 0.33 }), prims: [form((x, y, z) => { const a = abs(x), f = step(1290, 1390, z), low = 832 - 0.36 * a; return max(abs(fauld(a, y, z) + 0.05 * min(a, 70) - 4 * step(1290, 1240, z) * step(770 - 0.36 * a, 786 - 0.36 * a, y)) - 5, y - mix(low, 790 - 0.05 * a, f), 706 - y); })] });
  // the slack belt over it, and what hangs from that
  const reachF = (x, y) => { let z = 1400; while (fauld(abs(x), y, z) < 0 && z < 1500) z++; return z; }, sash = (P, r) => main.push(bar({ name: 'strap', pts: P.map(([x, y, o = 5]) => [x, y, reachF(x, min(y, 840)) + o]), r, n: 5, bone: 'hips', art: (x, y) => same('front', [C + x, y]) }));
  sash([[-126, 716], [-96, 728], [-52, 748], [0, 768], [40, 782], [66, 790]], 8.5);
  sash([[126, 716], [100, 730], [66, 752], [36, 766]], 8);
  const tas = loft([[735, 0, 152, 1216, 1452], [850, 0, 182, 1212, 1458], [950, 0, 204, 1210, 1458]], { fat: 2.6 });
  for (const s of SIDES) add({ name: 'tasset', side: s, box: [62, 222, 722, 956, 1200, 1470], cell: 5.2, tris: 800, skin: () => two('hips', 'sk' + LR(s), 0.7), art: (x, y, z, n, as) => ({ f: as.f, sv: 'hip', s: [clamp(z, 1248, 1430), y], b: as.b, shine: 0.33 }), prims: [form((q, y, z) => {
    const e = abs(z - 1338), j = [0, 1, 2].reduce((m, i) => { const a = 728 + i * 50 + 6 * step(40, 90, e), b = i === 2 ? 880 + 62 * max(0, 1 - e / 104) : a + 62; return min(m, max(abs(tas(q, y, z) + (2 - i) * -4 - 0.06 * (y - a)) - 4 - 2.5 * step(b - 8, b - 4, y), a - y, y - b)); }, 1e4);
    return max(j, 76 + 0.34 * (y - 742) - q);
  }, { side: s })] });
  const under = loft([[780, 0, 142, 1226, 1438], [980, 0, 172, 1224, 1434]], { fat: 2.2 });
  skirt({ y0: 782, y1: (a) => 948 + 24 * abs((((a / (2 * PI)) * 14) % 1) * 2 - 1), R: (a, y) => reach(under, a, y, 1330), zc: 1330, nu: 4, nv: 56, bone: sway(0.25), views: [], art: (x, y, z) => same('mail', [fold(atan2(x, z - 1330) * (504 / PI), -72, 72), (y - 877) * 0.75]), fold: 2, name: 'mail' });

  /* ---------- cloth ---------- */
  main.push(cloth({ name: 'tabard', nu: 9, nv: 8, out: 1, P: (u, v) => { const x = mix(-78, 78, v); return [x, mix(788, 1352, u), 1462 - 0.0016 * x * x + 10 * step(0, 0.2, u) - 14 * u + 9 * sin(v * 11) * u]; }, bone: (u) => two('hips', 'front', step(0, 0.3, u)), art: (x, y) => same('tabard', [C + x, y]) }));
  const L = (P, y) => line(P, y);
  for (const s of SIDES) {
    // round each hip from behind to before, a sheet to each view
    const edge = (y, v) => { const back = [L([[800, 74], [900, 88], [1000, 110], [1100, 140], [1200, 170], [1300, 193], [1360, 193]], y), L([[800, 1218], [1000, 1200], [1200, 1158], [1300, 1134], [1360, 1126]], y)], out = [L([[800, 158], [940, 184], [1000, 206], [1100, 236], [1200, 268], [1300, 291], [1360, 296]], y), L([[800, 1290], [1000, 1262], [1200, 1218], [1360, 1206]], y)], front = [L([[850, 124], [900, 130], [1000, 170], [1100, 203], [1200, 228], [1300, 242], [1360, 243]], y), L([[850, 1348], [950, 1342], [1050, 1320], [1150, 1301], [1250, 1293], [1360, 1294]], y)];
        return [0, 1].map((k) => (1 - v) ** 2 * back[k] + 2 * v * (1 - v) * (2 * out[k] - (back[k] + front[k]) / 2) + v * v * front[k]); },
      sheet = (view, a, b, nv, art) => main.push(cloth({ name: 'skirt', nu: 9, nv, out: s, P: (u, w) => { const v = mix(a, b, w), y = mix(796, 1366, u), [q, z] = edge(y, v), f = 7 * sin(v * 19) * u; return [s * (q + f), y, z - f * 0.5]; }, bone: (u) => { const h = step(0, 0.25, u); return { hips: 1 - h, ['sk' + LR(s)]: h }; }, art }));
    sheet('clothB', 0, 0.42, 4, (x, y) => same('clothB', [B - abs(x), y]));
    sheet('clothS', 0.42, 0.8, 4, (x, y, z) => same('clothS', [mix(z, 0.5 * z + 640, 0.2), y]));
    sheet('clothF', 0.8, 1, 2, (x, y) => same('clothF', [C - abs(x), y]));
    // the rag of a cloak: one long end of it on either side
    main.push(cloth({ name: 'cape', nu: 13, nv: 4, out: -s, P: (u, v) => { const y = mix(500, 1238, u), a = L([[500, 1168], [600, 1164], [700, 1142], [800, 1120], [900, 1082], [1000, 1038], [1100, 1006], [1240, 1004]], y), b = L([[500, 1212], [700, 1198], [800, 1182], [900, 1158], [1000, 1134], [1100, 1118], [1240, 1100]], y); return [s * mix(L([[500, 116], [700, 186], [800, 222], [1000, 312], [1240, 340]], y), L([[500, 60], [700, 88], [1000, 150], [1240, 180]], y), v) , y, mix(a, b, v) + 8 * sin(v * 9 + 1) * u]; }, bone: (u) => { const c = step(0, 0.12, u), t = step(0.3, 0.55, u); return { [T]: 1 - c, cape: c * (1 - t), train: c * t }; },
      art: (x, y, z, nn, as, i) => { const v = (i % 5) / 4, a = L([[500, 1168], [600, 1164], [700, 1142], [800, 1120], [900, 1082], [1000, 1038], [1100, 1006], [1240, 1004]], y), b = L([[500, 1212], [700, 1198], [800, 1182], [900, 1158], [1000, 1134], [1100, 1118], [1240, 1100]], y); return same('cape', [mix(a, b, v), y]); } }));
  }

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), clear = [[950, 1346], [1050, 1330], [1150, 1308], [1250, 1300], [1335, 1296], [1350, 1240]], own = (x, y, z, nn, as) => ({ f: [C + s * max(abs(x), 78), max(y, 958)], s: [max(z, L(clear, y)), max(y, 958)], b: [B - s * clamp(abs(x), 48, L([[1000, 106], [1100, 128], [1180, 160], [1200, 170]], y)), max(y, 985)], shine: 0.33 });
    const th = loft([[860, 96, 74, 1236, 1408], [1000, 108, 60, 1264, 1406], [1070, 114, 54, 1280, 1396]]);
    add({ name: 'cuisse', side: s, box: [14, 186, 860, 1092, 1226, 1420], cell: 6.2, tris: 300, skin: 'th' + n, art: own, prims: [form((q, y, z) => { const e = y + 0.45 * abs(q - 106) * (z > 1320 ? 1 : 0); return max(th(q, y, z) - 5 * step(975, 980, e) * step(1310, 1350, z) + 5 * step(1036, 1041, e) * step(1310, 1350, z), y - 1090, 866 - y); }, { side: s })] });
    add({ name: 'poleyn', side: s, box: [44, 200, 1018, 1218, 1258, 1430], cell: 4.8, tris: 640, skin: () => two('th' + n, 'sn' + n, 0.5), art: own, prims: [
      form((q, y, z) => { const a = q - 121, b = y - 1110; return max((hypot(a / 56, b / 74, (z - 1340) / 74) - 1) * 60 + 0.14 * abs(a) - 3, 1286 - z, y - 1168, 1048 + 0.3 * abs(a) - y); }, { side: s }),
      form((q, y, z) => { const a = q - 121, e = 1030 + 0.55 * abs(a); return max(abs((hypot(a / 60, (z - 1338) / 62) - 1) * 60 - 2) - 5, e - y, y - e - 30, 1330 - z); }, { side: s, k: 0.003 }),
      form((q, y, z) => { const a = q - 121, e = 1203 - 0.72 * abs(a); return max(abs((hypot(a / 58, (z - 1326) / 60) - 1) * 58 - 2 - 0.08 * (e - y)) - 4.5, e - 48 - y, y - e, 1322 - z); }, { side: s, k: 0.003 }),
      form((q, y, z) => { const b = y - 1106, c = z - 1318; return max(abs(q - 176 + 0.0012 * c * c - 0.08 * abs(b)) - 5, hypot(b * 0.95, c) - 42 - 8 * cos(4 * atan2(b, c) + 0.5)); }, { side: s, k: 0.004 }),
    ] });
    const sh = loft([[1150, 122, 50, 1262, 1384], [1200, 122, 51, 1252, 1370], [1250, 123, 47, 1250, 1350], [1310, 128, 40, 1254, 1342], [1345, 131, 41, 1250, 1346], [1392, 136, 52, 1236, 1356]]);
    add({ name: 'greave', side: s, box: [66, 202, 1150, 1402, 1226, 1392], cell: 5, tris: 560, skin: 'sn' + n, art: own, prims: [form((q, y, z) => { const e = mix(1392 - 0.2 * abs(q - 135), 1362 + 0.75 * abs(q - 135), step(1290, 1320, z)); return max(sh(q, y, z) + 0.09 * min(46, abs(q - 130)) * step(1290, 1340, z) - 4 * step(e - 11, e - 6, y), 1160 - y, y - e); }, { side: s })] });
    const boot = foot({ s, e: 1.02, turn: 0.26, tris: 460, heel: 43, ball: 6, high: [[-60, 74], [-20, 88], [30, 78], [80, 54], [130, 32]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? iron(x, y, z, nn) : { f: [as.f[0], min(y, 1466)], s: [z, min(y, 1462)], b: [as.b[0], min(y, 1466)], shine: 0.33 }), extra: [
      form((q, y, z) => { const c = cos(0.26), i = sin(0.26), u = (q - 135) * c - (z - 1290) * i, w = (q - 135) * i + (z - 1290) * c, t = clamp((w - 60) / 122), r = mix(50, 5, t ** 1.4); return max(hypot(u, max(0, 1474 - y) * mix(0.72, 1.3, t)) - r - 2, w - 184, 40 - w, y - 1474); }, { side: s, k: 0.006 }),
    ] });
    boot.prims.splice(1, 5); // no toes: it is a shoe
    main.push(boot);
  }

  /* ---------- his halberd, at the height it is painted ---------- */
  const [GX, , GZ] = rig.gear, M = 2494, pole = (x, y) => same('halberd', [M + x, y], { shine: 0.35 }), G = (x, y, z = 0) => [GX + x - M, y, GZ + z];
  const turned = (P, n = 10) => main.push(lathe({ name: 'pole', o: [GX, 0, GZ], dir: [0, 1, 0], n, bone: 'gear', profile: P.map(([y, r]) => [y, r]), art: (x, y, z) => pole((abs(x - GX) > abs(z - GZ) ? x - GX : z - GZ) * 0.86, y) }));
  turned([[396, 14], [410, 16], [413, 24], [421, 24], [424, 17], [444, 18], [456, 26], [466, 19], [494, 19], [498, 14], [504, 19], [514, 19], [520, 13], [894, 13], [897, 17], [904, 17], [907, 14], [1080, 14], [1082, 12], [1284, 12], [1290, 14], [1300, 18], [1306, 17], [1312, 12], [1330, 16], [1338, 22], [1343, 13], [1364, 14], [1378, 26], [1383, 22], [1470, 0]]);
  // what winds about it
  for (const [y0, y1, w] of [[545, 740, 1.55], [1072, 1286, 1.6]]) for (const s of SIDES) main.push(bar({ name: 'vine', pts: Array.from({ length: 16 }, (_, i) => { const a = s * (PI / 2 + (i / 15) * w * 2 * PI); return [GX + 16 * sin(a), mix(y0, y1, i / 15), GZ + 16 * cos(a)]; }), r: 3.2, n: 3, bone: 'gear', art: gold }));
  // blades: thin at the edge, thickest along a line down the middle of each
  const blade = (O, spine, thick, name) => { for (const d of SIDES) main.push(cloth({ name, nu: 1, nv: O.length - 1, out: d, cut: false, P: (u, v) => { const t = v * (O.length - 1), i = clamp(Math.floor(t), 0, O.length - 2), on = (k) => mix(mix(spine[i][k], spine[i + 1][k], t - i), mix(O[i][k], O[i + 1][k], t - i), u); return G(on(0), on(1), d * thick * (1 - u)); }, bone: () => ({ gear: 1 }), art: (x, y) => pole(x - GX, y) })); };
  // each half of a blade: its edge, and the ridge it falls away from
  for (const e of SIDES) blade([[2494, 54], [2494 + e * 13, 118], [2494 + e * 17, 200], [2494 + e * 32, 258], [2494 + e * 14, 264], [2494 + e * 8, 300]], [54, 118, 200, 250, 264, 300].map((y) => [2494, y]), 13, 'spear');
  const crest = [[2572, 158], [2580, 200], [2594, 236], [2612, 290], [2616, 340], [2612, 392], [2596, 440], [2586, 480], [2599, 530]];
  blade([[2572, 156], [2584, 196], [2604, 236], [2626, 290], [2632, 340], [2626, 392], [2606, 440], [2596, 484], [2600, 532]], crest, 8, 'edge');
  blade([[2572, 156], [2563, 192], [2564, 230], [2592, 290], [2600, 340], [2592, 392], [2572, 440], [2574, 492], [2600, 532]], crest, 8, 'edge');
  const horn = [[2354, 374], [2384, 348], [2410, 342], [2440, 346], [2478, 347]];
  blade([[2354, 374], [2376, 340], [2404, 322], [2440, 312], [2476, 330]], horn, 11, 'hook');
  blade([[2354, 374], [2390, 362], [2420, 364], [2442, 380], [2476, 366]], horn, 11, 'hook');
  for (const d of [-1, 1]) main.push(cloth({ name: 'open', nu: 1, nv: 1, out: d, P: (u, v) => [GX + mix(2425, 2612, v) - M, mix(212, 480, u), GZ + 6 * d], bone: () => ({ gear: 1 }), art: (x, y) => same('open', [M + x - GX, y]) }));
  const branch = (P, r) => main.push(bar({ name: 'branch', pts: curve(P, 3).map(([x, y]) => G(x, y)), r, n: 4, bone: 'gear', art: (x, y) => pole(x - GX, y) }));
  branch([[2508, 312], [2540, 306], [2560, 276], [2564, 232]], 7); branch([[2508, 372], [2540, 374], [2562, 404], [2566, 462]], 7); branch([[2500, 341], [2550, 341], [2598, 341]], 7);
  add({ name: 'socket', box: [GX - 34, GX + 34, 262, 408, GZ - 26, GZ + 26], cell: 4.4, tris: 260, skin: 'gear', art: (x, y) => pole(x - GX, y), prims: [form((x, y, z) => { const a = abs(x - GX), r = line([[266, 6], [300, 15], [340, 27], [372, 17], [385, 22], [404, 15]], y); return max(a + 0.7 * abs(z - GZ) - r, 268 - y, y - 404) * 0.8; })] });
  return { main };
}
await sculptLocal(import.meta.url, 'votary', make, { shadow: 800 });
