// The Wax Knight of the Thousand Lamps, after his turnaround: old plate with candles burnt down all over it, a cracked shield that he mends with wax, and
// a mace whose spikes burn. Run tools/pages.py waxknight first. Writes js/mesh/foe_waxknight.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, smax, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold } from './mobkit.mjs';

function make(S) {
  const { rig, form, along, cloth, foot, lathe, bar, hand } = S, { main, glow, add, same, stuff, candle, strip, plate, skirt, sway, reach, flame } = kit(S), C = rig.front, B = rig.back,
    mail = stuff('mail', 170), iron = stuff('iron', 60), T = 'torso';

  /* ---------- breastplate ---------- */
  const body = loft([[338, 0, 78, 1082, 1200], [380, 0, 112, 1050, 1262], [440, 0, 146, 1034, 1292], [500, 0, 163, 1028, 1314], [560, 0, 169, 1026, 1330], [610, 0, 169, 1028, 1338], [660, 0, 160, 1036, 1330], [700, 0, 148, 1046, 1314], [740, 0, 146, 1052, 1306]], { fat: 2.3 });
  add({ name: 'trunk', box: [-182, 182, 330, 745, 1015, 1352], cell: 6.6, tris: 1100, skin: (x, y) => two('hips', T, step(738, 712, y)), art: (x, y, z, n, as) => (n[1] > 0.75 ? iron(x, y, z, n) : { ...as, s: [z, clamp(y, 440, 735)], sv: 'flank', shine: 0.3 }), prims: [form((x, y, z) => max(body(abs(x), y, z) + 0.06 * min(abs(x), 60) * step(1250, 1300, z) - 5 * step(632 + 0.0011 * x * x * 0, 640, y - 0.05 * abs(x)) * step(1200, 1260, z), 340 + 0.001 * x * x - y, y - 742))] });
  const gorget = loft([[334, 0, 84, 1068, 1240], [400, 0, 92, 1062, 1290], [440, 0, 108, 1058, 1312], [510, 0, 150, 1040, 1336]], { fat: 2.1 });
  add({ name: 'gorget', box: [-134, 134, 330, 512, 1050, 1345], cell: 5.6, tris: 560, skin: T, art: (x, y, z, n, as) => (n[2] > 0 && z < 1225 ? iron(x, y, z, n) : { ...as, s: [max(z, 1262), clamp(y, 415, 470)], shine: 0.35 }), prims: [form((x, y, z) => { const f = step(1190, 1260, z); return max(abs(gorget(abs(x), y, z) + 0.05 * min(abs(x), 60) * f) - 5, mix(336, 402 + 0.12 * abs(x), f) - y, y - mix(436 - 0.35 * abs(x), 508 - 0.62 * abs(x), f)); })] });

  /* ---------- helm ---------- */
  const helm = loft([[212, 0, 26, 1180, 1246], [226, 0, 44, 1160, 1258], [250, 0, 58, 1146, 1274], [285, 0, 67, 1137, 1290], [330, 0, 68, 1136, 1300], [370, 0, 64, 1140, 1301], [415, 0, 50, 1150, 1290]], { fat: 2.1, soft: 5 }), slit = (x, y) => max(abs(y - 311 + 0.05 * abs(x)) - 5, abs(x) - 48);
  add({ name: 'helm', box: [-80, 80, 206, 420, 1125, 1312], cell: 4.6, tris: 1100, skin: 'head', art: (x, y, z, n, as) => ({ ...as, f: [as.f[0], max(y, 222)], s: [z, max(y, 222)], b: [as.b[0], clamp(y, 222, 330)], shine: 0.35 }), prims: [form((x, y, z) => {
    const f = step(1180, 1225, z);
    return max(helm(abs(x), y, z) + 0.42 * min(abs(x), 62) * step(1225, 1285, z) * step(255, 285, y) - 4 * step(268, 274, y - 0.35 * abs(x)) * step(1195, 1203, z), 212 + 0.006 * x * x - y, y - mix(334, 410 - 0.3 * abs(x), f), -max(slit(x, y), 1262 - z));
  }), form((x, y, z) => hypot((abs(x) - 68) / 6, (y - 291) / 9, (z - 1207) / 9) * 7 - 7)] });
  main.push(lathe({ name: 'neck', o: [0, 345, 1190], dir: [0, 1, 0], n: 14, bone: () => two('head', T, 0.5), profile: [[0, 56], [42, 60], [80, 78]], art: mail }));

  /* ---------- arms ---------- */
  for (const s of SIDES) {
    const n = LR(s), own = (x, y, z, nn, as) => ({ ...as, shine: 0.32 });
    // pauldron: a dome with a scalloped hem, and the upright plate that guards his neck
    add({ name: 'pauldron', side: s, box: [92, 292, 350, 535, 984, 1272], cell: 6, tris: 860, skin: () => two(T, 'sh' + n, 0.72), art: own, prims: [form((q, y, z) => {
      const d = (hypot((q - 188) / 92, min(0, y - 472) / 108, (z - 1128) / 136) - 1) * 100, e = abs(z - 1128), hem = 462 + 58 * step(35, 112, e) - 14 * bump(e - 72, 16) + 0.05 * (188 - q);
      return max(abs(d + 4) - 5 - 3 * step(hem - 11, hem - 7, y), y - hem, 98 - q);
    }, { side: s })] });
    add({ name: 'guard', side: s, box: [104, 176, 312, 450, 996, 1276], cell: 4.8, tris: 360, skin: () => two(T, 'sh' + n, 0.5), art: (x, y, z, nn, as) => ({ ...as, shine: 0.3 }), prims: [form((q, y, z) => {
      const r = hypot((z - 1136) / 140, (y - 462) / 146), u = (450 - y) / 130; return max((r - 1) * 140, (0.68 - r) * 140, abs(q - mix(118, 152, u)) - 5, y - 446);
    }, { side: s })] });
    main.push(lathe({ name: 'sleeve', o: [s * rig.arm[0][0], rig.arm[0][1] + 10, rig.arm[0][2]], dir: [s * (rig.arm[1][0] - rig.arm[0][0]), rig.arm[1][1] - rig.arm[0][1], rig.arm[1][2] - rig.arm[0][2]], n: 12, bone: 'ua' + n, profile: [[0, 40], [30, 58], [65, 57], [100, 56], [135, 55], [170, 54]], art: mail }));
    const saw = (y, h, k) => k * (((y / h) % 1) + 1) % k;
    add({ name: 'lames', side: s, box: [176, 340, 470, 600, 1020, 1212], cell: 5, tris: 640, skin: 'ua' + n, art: own, prims: [along('ua' + n, (x, y, z) => { const t = clamp((y - 46) / 100), j = (((y - 46) / 29) % 1 + 1) % 1; return max(abs((hypot(x / 60, z / 78) - 1) * 62 - 5 * j + 3 * t) - 4.5, 34 - y, y - 135 - 10 * step(-10, 40, x), -x - 26); })] });
    const [EX, EY, EZ] = rig.arm[1];
    add({ name: 'couter', side: s, box: [190, 375, 545, 715, 1008, 1200], cell: 5, tris: 620, skin: () => two('ua' + n, 'la' + n, 0.5), art: own, prims: [
      form((q, y, z) => { const a = q - EX + 4, b = y - EY - 8, c = z - EZ + 4; return max((hypot(a / 66, b / 66, c / 84) - 1) * 66 - 2, -(a * 0.35 + b * -0.1 + 46), abs(0.42 * a + 0.9 * b) - 50 + 0.0022 * c * c * (c > 0 ? 1 : 0)); }, { side: s }),
      form((q, y, z) => { const a = q - 318, b = y - 602, c = z - 1108; return max(abs(a - 0.36 * b) - 5, hypot(b * 1.05, c) - 56 - 9 * cos(4 * atan2(c, b))); }, { side: s, k: 0.004 }),
    ] });
    add({ name: 'vambrace', side: s, box: [250, 440, 605, 810, 1040, 1230], cell: 5.4, tris: 660, skin: 'la' + n, art: own, prims: [
      along('la' + n, (x, y, z) => { const r = line([[8, 46], [50, 50], [110, 45], [150, 42], [172, 50]], y); return max((hypot(x / r, z / (r * 1.14)) - 1) * r, 10 - y, y - 172); }),
      along('la' + n, (x, y, z) => { const r = line([[-22, 66], [30, 60], [110, 50], [150, 48], [176, 60]], y); return max(abs((hypot(x / r, z / (r * 1.16)) - 1) * r) - 4.5, -14 - 0.3 * z - y, y - 172, -x - 6); }, { k: 0.003 }),
    ] });
    add({ name: 'cuff', side: s, box: [300, 440, 755, 850, 1090, 1260], cell: 4.6, tris: 260, skin: 'ha' + n, art: own, prims: [along('la' + n, (x, y, z) => { const r = line([[160, 36], [225, 50]], y); return max(abs((hypot(x / r, z / (r * 1.15)) - 1) * r) - 5, 162 - y, y - 222 + 6 * abs(((z / 26 % 1) + 1) % 1 - 0.5) * 2, -x - 14); })] });
    main.push(hand({ s, back: [[790, 1140, 1215], [830, 1147, 1232], [860, 1152, 1244], [900, 1158, 1244]], mid: [1198, 845], palm: ['hide', 0, 0], k: 1.45, cell: 4.4, tris: 820, flat: 0.2, deep: 10, within: 90 }));
  }

  /* ---------- waist ---------- */
  const fauld = loft([[690, 0, 146, 1050, 1318], [740, 0, 150, 1046, 1324], [775, 0, 164, 1034, 1334], [815, 0, 176, 1024, 1342]], { fat: 2.2 });
  add({ name: 'belt', box: [-164, 164, 680, 752, 1036, 1336], cell: 5, tris: 480, skin: 'hips', art: (x, y, z, n, as) => ({ ...as, s: [max(z, 1222), y] }), prims: [form((x, y, z) => { const f = step(1200, 1300, z); return max(abs(fauld(abs(x), 700, z) + 0.04 * min(abs(x), 60) * f - 2) - 6, abs(y - mix(716, 737 - 0.22 * abs(x), f)) - 13); })] });
  add({ name: 'fauld', box: [-186, 186, 700, 815, 1015, 1350], cell: 6, tris: 640, skin: 'hips', art: (x, y, z, n, as) => ({ ...as, s: [z < 1160 ? 1060 : 1300, y], shine: 0.35 }), prims: [form((x, y, z) => { const f = step(1130, 1230, z); return max(abs(fauld(abs(x), y, z) + 0.05 * min(abs(x), 70)) - 5, y - mix(812 - 0.2 * abs(x), 798 - 0.26 * abs(x), f), 706 - y); })] });
  // the plate before his lap
  plate({ outline: [[-62, 790], [0, 770], [62, 790], [60, 830], [47, 862], [47, 892], [0, 936], [-47, 892], [-47, 862], [-60, 830]], mid: [0, 850], rings: 2, at: (x, y) => [x, y, 1346 - 0.28 * abs(x) + 0.03 * (y - 790)], thick: 8, bone: { hips: 0.55, front: 0.45 }, art: (x, y) => same('front', [C + x, y], { shine: 0.35 }) });
  // three plates on each hip
  const tas = loft([[745, 0, 164, 1056, 1300], [850, 0, 192, 1048, 1308], [980, 0, 224, 1044, 1312]], { fat: 2.6 });
  for (const s of SIDES) {
    add({ name: 'tasset', side: s, box: [76, 240, 738, 985, 1036, 1322], cell: 5.8, tris: 1000, skin: () => two('hips', 'sk' + LR(s), 0.7), art: (x, y, z, n, as) => ({ ...as, sv: 'hip', s: [clamp(z, 1062, 1294), y], shine: 0.32 }), prims: [form((q, y, z) => { const j = [0, 1, 2].reduce((m, i) => { const a = 748 + i * 62, b = i === 2 ? 948 + 26 * (1 - abs(z - 1178) / 116) : a + 74; return min(m, max(abs(tas(q, y, z) + (2 - i) * -4 - 0.05 * (y - a)) - 4, a - y, y - b)); }, 1e4); return max(j, 82 + 0.2 * (y - 745) - q); }, { side: s })] });
    for (const [a, b, v] of [[[92, 722, 1322], [112, 800, 1318], 'front'], [[92, 700, 1044], [116, 782, 1040], 'back']]) strip({ name: 'tab', pts: [a, a.map((e, i) => mix(e, b[i], 0.5)), b].map(([q, y, z]) => [s * q, y, z]), w: 25, h: 7, out: () => [s * 0.3, 0, v === 'front' ? 1 : -1], bone: 'hips', art: (x, y, z, n, as) => (v === 'front' ? same('front', as.f) : same('back', as.b)) });
  }
  const under = loft([[770, 0, 146, 1064, 1296], [1000, 0, 186, 1062, 1296]], { fat: 2.2 });
  skirt({ y0: 775, y1: (a) => 975 + 9 * sin(a * 26), R: (a, y) => reach(under, a, y, 1178), zc: 1178, nu: 6, nv: 40, bone: sway(0.25), views: [], art: (x, y, z, n) => mail(x, y, z, n), fold: 3, name: 'mail' });
  // the cloth before and behind him
  const tab = (view, [x0, x1, y0, y1], z, bone, F, out) => main.push(cloth({ name: 'tabard', nu: 7, nv: 8, out, P: (u, v) => [mix(x0, x1, v), mix(y0, y1, u), z(u, v)], bone: (u) => two('hips', bone, step(0, 0.3, u)), art: (x, y) => same(view, [F(x), y]) }));
  tab('tabF', [-74, 74, 852, 1188], (u, v) => 1322 - 8 * u + 7 * sin(v * 13) * u, 'front', (x) => C + x, 1);
  tab('tabB', [-88, 88, 802, 1184], (u, v) => 1036 - 6 * u + 8 * sin(v * 12) * u, 'back', (x) => B - x, 1);

  /* ---------- legs ---------- */
  for (const s of SIDES) {
    const n = LR(s), own = (x, y, z, nn, as) => ({ f: [as.f[0], max(y, 952)], s: [z, max(y, 985)], b: [as.b[0], max(y, 985)], shine: 0.32 }), [, KY, KZ] = rig.leg[1];
    const th = loft([[860, 106, 76, 1080, 1262], [1000, 132, 68, 1098, 1262], [1070, 140, 62, 1108, 1252], [1120, 143, 56, 1108, 1240]]);
    add({ name: 'cuisse', side: s, box: [22, 214, 860, 1125, 1072, 1272], cell: 6.4, tris: 460, skin: 'th' + n, art: own, prims: [form((q, y, z) => max(th(q, y, z) - 4 * step(985, 990, y + 0.2 * abs(q - 132)) * step(1160, 1200, z), y - 1118, 864 - y), { side: s })] });
    add({ name: 'poleyn', side: s, box: [62, 226, 1020, 1210, 1086, 1290], cell: 5.2, tris: 700, skin: () => two('th' + n, 'sn' + n, 0.5), art: own, prims: [
      form((q, y, z) => { const a = q - 145, b = y - KY - 2; return max((hypot(a / 70, b / 70, (z - 1190) / 78) - 1) * 70 + 0.12 * abs(a) - 4, 1104 - z, y - 1168, 1040 + 0.12 * abs(a) - y); }, { side: s }),
      form((q, y, z) => { const a = q - 145, e = 1196 - 0.62 * abs(a); return max(abs((hypot(a / 70, (z - 1168) / 64) - 1) * 66 - 3 - 0.1 * abs(y - 1120)) - 4, e - 44 - y, y - e, 1168 - z); }, { side: s, k: 0.004 }),
      form((q, y, z) => { const b = y - 1086, c = z - 1150; return max(abs(q - 210 + 0.0009 * c * c - 0.1 * abs(b)) - 5, hypot(b, c * 1.05) - 50 - 9 * cos(4 * atan2(b, c) + 0.6)); }, { side: s, k: 0.004 }),
    ] });
    const sh = loft([[1132, 146, 60, 1080, 1212], [1185, 147, 64, 1064, 1218], [1240, 150, 60, 1066, 1206], [1300, 153, 50, 1080, 1194], [1340, 155, 52, 1076, 1202], [1378, 158, 64, 1062, 1218]]);
    add({ name: 'greave', side: s, box: [74, 236, 1130, 1385, 1052, 1230], cell: 5.6, tris: 700, skin: 'sn' + n, art: own, prims: [form((q, y, z) => max(sh(q, y, z) + 0.07 * min(50, abs(q - 151)) * step(1150, 1200, z), 1138 - y, y - mix(1352, 1380 - 0.5 * abs(q - 157) * 0.4, step(1070, 1130, z))), { side: s })] });
    const boot = foot({ s, e: 1.06, turn: 0.2, tris: 560, heel: 46, ball: 6, high: [[-60, 74], [-20, 84], [30, 74], [80, 52], [130, 28]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? iron(x, y, z, nn) : { f: [as.f[0], min(y, 1446)], s: [z, min(y, 1444)], b: [as.b[0], min(y, 1446)], shine: 0.3 }), extra: [
      form((q, y, z) => { const c = cos(0.2), i = sin(0.2), u = (q - 156) * c - (z - 1128) * i, w = (q - 156) * i + (z - 1128) * c, t = clamp((w - 60) / 130), r = mix(52, 5, t ** 1.4); return max(hypot(u / 1, max(0, 1455 - y) * mix(0.72, 1.3, t)) - r - 2, w - 190, 40 - w, y - 1455); }, { side: s, k: 0.006 }),
    ] });
    boot.prims.splice(1, 5); // no toes: it is a shoe
    main.push(boot);
  }

  /* ---------- what burns on him ---------- */
  candle({ at: [4, 226, 1216], h: 56, r: 24, bone: 'head', seed: 2, drips: 7, run: 44 });
  for (const s of SIDES) {
    const n = 'sh' + LR(s), k = s < 0;
    candle({ at: [s * (k ? 212 : 204), 372, 1112], h: k ? 36 : 54, r: 16, bone: n, seed: 3 + s, drips: 2, run: 30 });
    candle({ at: [s * (k ? 236 : 226), 384, 1164], h: 26, r: 14, bone: n, seed: 6 + s, drips: 1, run: 28 });
    candle({ at: [s * 254, 414, 1062], h: 26, r: 12, bone: n, seed: 9 + s, drips: 1, run: 28, away: [s, 0, -0.4] });
    candle({ at: [s * 194, 386, 1200], h: 22, r: 13, bone: n, seed: 12 + s, drips: 1, run: 28, away: [0, 0, 1] });
    candle({ at: [s * 84, 372, 1062], h: k ? 24 : 54, r: 16, bone: T, seed: 15 + s, drips: 2, run: 30, away: [0, 0, -1] });
  }
  candle({ at: [150, 792, 1296], h: 26, r: 12, bone: { hips: 0.4, skL: 0.6 }, seed: 21, drips: 1, run: 28, away: [0, 0, 1] });
  candle({ at: [178, 776, 1286], h: 30, r: 13, bone: { hips: 0.4, skL: 0.6 }, seed: 22, drips: 1, run: 28, away: [1, 0, 0.6] });

  /* ---------- his shield, as it is painted; what it has of wax is drawn by js/locals_night.js ---------- */
  const [SX, SY, SZ] = rig.more.shield, side = [[0, -234], [52, -184], [84, -168], [152, -158], [153, -122], [136, -98], [128, -52], [139, -20], [158, 2], [139, 28], [130, 74], [129, 130], [146, 168], [116, 214], [62, 262], [0, 291]],
    outline = [...side, ...side.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
  plate({ name: 'shield', outline, mid: [0, 10], rings: 6, thick: 14, bone: 'shield', art: (x, y) => same('shield', [2277 + x, 1158 + y], { shine: 0.35 }), at: (x, y) => { const a = abs(x); return [SX + x, SY + y, SZ - 0.0021 * x * x + 34 * max(0, 1 - a / 84) * max(0, 1 - abs(y - 4) / 66) + 9 * max(0, 1 - a / 14) + 7 * step(20, 6, abs(y - 2)) - 0.0003 * y * y]; } });
  strip({ name: 'strap', pts: [[SX - 70, SY - 30, SZ - 24], [SX - 30, SY - 30, SZ - 54], [SX + 30, SY - 30, SZ - 54], [SX + 70, SY - 30, SZ - 24]], w: 30, h: 6, out: () => [0, 0, -1], bone: 'shield', art: 'hide' });
  for (const [x, y, h, r, l] of [[-86, -170, 34, 13, 0], [41, -206, 44, 15, 1], [74, -172, 36, 12, 1], [-49, -34, 40, 11, 0], [48, -46, 42, 12, 1], [92, 4, 34, 10, 0], [82, 218, 44, 11, 0]]) candle({ at: [SX + x, SY + y, SZ + (abs(x) < 60 && y > -60 && y < 60 ? 26 : 4)], h, r, bone: 'shield', seed: x + y + 300, drips: 0, light: !!l });

  /* ---------- his mace ---------- */
  const [GX, GY, GZ] = rig.gear, mace = (x, y) => same('mace', [2548 + clamp(x, -92, 92), 1290 + y], { shine: 0.35 }), at = (x, y, z) => [GX + x, GY + y, GZ + z], turned = (profile, n = 12) => main.push(lathe({ name: 'mace', o: at(0, 0, 0), dir: [0, -1, 0], n, bone: 'gear', profile, art: (x, y, z) => mace((x - GX) * 0.92, y - GY) }));
  turned([[-162, 0], [-150, 14], [-134, 24], [-118, 20], [-114, 14], [-110, 18], [-102, 18], [-98, 14], [48, 14], [50, 19], [64, 19], [66, 13], [170, 13], [172, 17], [180, 17], [182, 13], [240, 13], [242, 20], [250, 20], [252, 18], [310, 19], [314, 23], [324, 22], [326, 18], [440, 18], [444, 17], [448, 18], [450, 0]]);
  turned([[440, 18], [450, 18], [488, 0]], 4);
  for (const d of [0, 1]) for (const s of SIDES) {
    // two hammer heads, and two flanges
    const P = (o, u, v) => (d ? [v, u, s * o] : [s * o, u, v]), R = d ? [[12, 40, 6], [30, 46, 7], [38, 44, 7], [40, 0, 0]] : [[12, 30, 16], [40, 26, 17], [62, 44, 24], [84, 52, 28], [92, 42, 24], [92, 0, 0]], m = [];
    add({ name: 'head', box: [GX - 104, GX + 104, GY - 440, GY - 316, GZ - 60, GZ + 60], cell: 4.4, tris: d ? 90 : 300, skin: 'gear', art: (x, y, z) => mace(d ? 0.25 * (z - GZ) : x - GX, y - GY), prims: [form((x, y, z) => { const a = (d ? z - GZ : x - GX) * s, b = y - GY + 375, c = d ? x - GX : z - GZ, u = line(R.map((r) => [r[0], r[1]]), a), w = line(R.map((r) => [r[0], r[2]]), a); return max(abs(b) + (d ? 0 : 0.35 * abs(c)) - u - 5, abs(c) - w, 8 - a, a - R.at(-1)[0]) * 0.8; })] });
    if (!d) { main.push(lathe({ name: 'spike', o: at(s * 88, -375, 0), dir: [s, 0, 0], n: 5, bone: 'gear', profile: [[0, 13], [38, 0]], art: (x, y) => mace(x - GX, y - GY) })); flame(at(s * 104, -372, 0), 62, 'gear', 15); flame(at(s * 96, -392, 14), 40, 'gear', 9); flame(at(s * 96, -388, -14), 44, 'gear', 9); }
  }
  for (const [h, a] of [[262, 0], [288, PI / 4]]) for (let i = 0; i < 4; i++) { const t = a + (i * PI) / 2; main.push(lathe({ name: 'stud', o: at(17 * cos(t), -h, 17 * sin(t)), dir: [cos(t), 0, sin(t)], n: 4, bone: 'gear', profile: [[0, 7], [14, 0]], art: iron })); }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'waxknight', make, { shadow: 900 });
