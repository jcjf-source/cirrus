// The Basin Keeper of the Halcyon Shelf, after his turnaround: a giant of cracked marble under a stone hat, and the basin he carries before him.
// Run tools/locals.py keeper first. Writes js/mesh/foe_keeper.js.
import { sculptLocal, rock, pipe, curve, smax, smin, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, Raw, isMainThread } from './locals.mjs';

function make({ rig, K, lum, form, along, trim, part, raw, cloth, chain, hand, foot, at, toY }) {
  const main = [], add = (o) => main.push(part(o)), two = (a, b, t) => ({ [a]: 1 - t, [b]: t });
  const C = rig.front, B = rig.back;
  // what turns away from the front and the back is painted as his back is, a little further round; and as the bare side of it is, not as the tail
  // that hangs over the other
  const round = (x, y, z, n, as) => ({ ...as, tag: x > 34, b: [x > 34 ? B + x : B - x, y], s: [B + 95 + 0.35 * abs(z - 1105), y], sv: 'back' });

  /* ---------- trunk ---------- */
  const trunk = loft([[400, 0, 100, 1020, 1200], [440, 0, 146, 985, 1222], [500, 0, 166, 968, 1238], [560, 0, 166, 965, 1246], [620, 0, 160, 970, 1248], [680, 0, 152, 990, 1246], [720, 0, 150, 1000, 1246], [800, 0, 154, 992, 1236]], { fat: 2.3 });
  const chest = (x, y) => two('hips', 'torso', step(770, 690, y));
  add({ name: 'trunk', box: [-175, 175, 405, 800, 955, 1255], cell: 6, tris: 1000, skin: chest, art: (x, y, z, n, as) => (y < 455 && z > 1100 && abs(x) < 96 ? { f: [476, 372], s: [476, 372], sv: 'front' } : round(x, y, z, n, as)), prims: [
    form((x, y, z) => { const q = abs(x); return max(trunk(q, y, z), mix(420, 482, step(1130, 1160, z) * step(118, 96, q)) - y, y - 798); }),
    ...SIDES.flatMap((s) => [form(rock(70, 545, 1188, 72, 46, 62, 3), { side: s, k: 0.012 }), form(rock(44, 632, 1206, 42, 34, 44, 5), { side: s, k: 0.012 }), form(rock(38, 690, 1206, 38, 26, 42, 7), { side: s, k: 0.012 }),
      form(rock(84, 560, 1022, 78, 62, 62, 9), { side: s, k: 0.014 }), form(rock(70, 660, 1032, 60, 44, 46, 11), { side: s, k: 0.014 })]),
  ] });
  // the ends of his cowl, that hang before his chest and go under the belt
  for (const s of SIDES) add({ name: 'lappet', side: s, box: [78, 170, 400, 724, 1140, 1275], cell: 5, tris: 260, art: (x, y, z, n, as) => ({ ...as, s: as.f, sv: 'front' }), skin: (x, y) => two('hips', 'torso', step(770, 690, y)), prims: [
    form((q, y, z) => max(abs(trunk(q, y, z) - 8 - 3 * sin(q * 0.17 + y * 0.012)) - 6, abs(q - line([[400, 142], [480, 124], [560, 122], [640, 123], [715, 112]], y)) - line([[400, 36], [480, 36], [715, 38]], y), 410 - y, y - 720, 1130 - z), { side: s })] });

  /* ---------- gorget, medals, belt ---------- */
  const neck = loft([[380, 0, 66, 1070, 1206], [440, 0, 84, 1035, 1226], [500, 0, 118, 1000, 1250], [545, 0, 132, 985, 1264]], { keel: 8, kw: 60 });
  add({ name: 'gorget', box: [-125, 125, 392, 552, 1080, 1285], cell: 4, tris: 700, skin: 'torso', art: (x, y, z, n, as) => (z > 1170 ? { ...as, s: as.f, sv: 'front' } : as), prims: [
    form((x, y, z) => { const q = abs(x); return max(abs(neck(q, y, z) - 3) - 5, line([[0, 486], [40, 474], [78, 456], [120, 452]], q) - y, y - line([[0, 542], [45, 520], [85, 482], [120, 470]], q), 1100 - z); }),
    form((x, y, z) => { const q = abs(x); return max(abs(neck(q, y, z) - 7) - 3, abs(y - line([[0, 537], [45, 515], [85, 478], [120, 467]], q)) - 5, 1130 - z); }),
    form((x, y, z) => { const q = abs(x); return max(abs(neck(q, y, z) + 6) - 5, line([[0, 470], [5, 468], [14, 447], [40, 440], [66, 424], [80, 404], [92, 400]], q) - y, y - 495, 1100 - z); }),
  ] });
  for (const s of SIDES) add({ name: 'medal', side: s, box: [84, 166, 452, 532, 1205, 1275], cell: 3, tris: 260, skin: 'torso', art: (x, y, z, n, as) => ({ f: [as.f[0] - 0.6 * n[0] * 6, y], shine: 0.35 }), prims: [
    form((q, y, z) => {
      const u = q - 125, v = y - 491, r = hypot(u, v), w = z - 1247 + 0.42 * u, a = atan2(v, u), k = min(abs(sin(a)), abs(cos(a)));
      return min(max(hypot(r - 24, w) - 5.5), max(abs(w) - 4, hypot(max(0, r - 26), k * r) - max(0.5, 5.5 - 0.35 * max(0, r - 24)), r - 41), hypot(r, w * 1.1) - 11, max(abs(w) - 3, r - 24, min(abs(sin(a * 4)) * r - 2.6)));
    }, { side: s })] });
  const belt = loft([[690, 0, 156, 990, 1254], [740, 0, 158, 988, 1256], [800, 0, 166, 980, 1254]], { fat: 2.2 });
  add({ name: 'belt', box: [-180, 180, 690, 860, 970, 1285], cell: 4.6, tris: 1000, skin: 'hips', art: round, prims: [
    form((x, y, z) => max(abs(belt(abs(x), y, z) - 2) - 5, abs(y - 749) - 27)),
    form((x, y, z) => max(abs(belt(abs(x), y, z) - 6) - 4, abs(abs(y - 749) - 24) - 4)),
    form((x, y, z) => max(abs(belt(abs(x), y, z) + 1 - 3 * sin(atan2(x, z - 1110) * 9)) - 4, 700 + 5 * sin(x * 0.07) - y, y - 726)),
    form((x, y, z) => { const q = abs(x); return max(abs(belt(q, y, z) - 1 - 2 * sin(atan2(x, z - 1110) * 14)) - 3.5, 770 - y, y - (z > 1150 ? mix(792, 846, clamp(1 - q / 92)) : 792) - 3 * sin(x * 0.21)); }),
    form((x, y, z) => { const r = hypot(x, y - 765); return max(r - 48, abs(z - 1262 - 3 * step(36, 40, r) - 12 * max(0, 1 - (r / 17) ** 2) + r * 0.04) - 7); }),
  ] });

  /* ---------- cowl ---------- */
  const shawl = loft([[290, 0, 62, 1088, 1212], [318, 0, 78, 1080, 1226], [345, 0, 90, 1070, 1236], [362, 0, 116, 1045, 1240], [385, 0, 160, 1005, 1238], [410, 0, 193, 968, 1230], [450, 0, 206, 946, 1238], [500, 0, 200, 936, 1248], [545, 0, 192, 938, 1250]], { fat: 2.05, soft: 7 });
  add({ name: 'cowl', box: [-215, 215, 288, 556, 925, 1262], cell: 5, tris: 1500, art: (x, y, z, n, as) => (z > 1160 && abs(x) < 150 && abs(n[0]) < 0.75 ? { ...as, s: as.f, sv: 'front' } : as), skin: (x, y) => two('torso', 'head', step(392, 335, y)), prims: [
    form((x, y, z) => {
      const q = abs(x), a = abs(atan2(q, z - 1105)),
        low = line([[0, 496], [0.5, 496], [0.62, 484], [0.95, 440], [1.3, 414], [1.6, 408], [1.9, 418], [2.2, 445], [2.5, 492], [2.8, 524], [PI, 542]], a) + 7 * sin(x * 0.31 + z * 0.23) + 4 * sin(x * 0.83 - z * 0.61),
        // folds hang from shoulder to shoulder behind him
        swag = 5 * sin((y + 0.0011 * q * q * 1.4) * 0.105) * step(355, 400, y) * step(1.2, 2, a) + 3 * sin(a * 11 + y * 0.02) * step(1.9, 1.1, a),
        face = max(1165 - z, q - line([[330, 52], [380, 64], [430, 78], [470, 84]], y));
      return max(abs(shawl(q, y, z) - swag + 4) - 5.5, y - low, -face, 290 - y);
    })] });

  /* ---------- head: a mask in the dark, under the hat ---------- */
  add({ name: 'dark', box: [-90, 90, 300, 450, 1080, 1240], cell: 7, tris: 260, skin: 'head', art: () => ({ f: [476, 372] }), prims: [form(loft([[300, 0, 62, 1095, 1206], [360, 0, 74, 1085, 1214], [450, 0, 74, 1060, 1208]]))] });
  add({ name: 'mask', box: [-66, 66, 326, 440, 1140, 1262], cell: 3, tris: 420, skin: 'head', art: (x, y, z, n, as) => ({ ...as, s: as.f, sv: 'front' }), prims: [
    form((x, y, z) => { const q = abs(x), d = loft([[330, 0, 58, 1150, 1240], [380, 0, 55, 1150, 1246], [430, 0, 34, 1160, 1240]], { keel: 10, kw: 40 })(q, y, z); return max(abs(d) - 5, line([[0, 392], [14, 398], [24, 366], [44, 346], [60, 332]], q) - y, y - line([[0, 424], [12, 432], [20, 428], [34, 412], [58, 396]], q), 1150 - z); }),
    form((x, y, z) => max(hypot(x * 0.8, (z - 1228) * 0.7) - 14 + 0.03 * abs(y - 380), 345 - y, y - 422)),
  ] });
  // the hat leans over his face. u across, v out of its plane (down), w along it (forward)
  const T = 0.204, HC = [306, 1173], hatAt = (y, z) => { const dy = y - HC[0], dz = z - HC[1]; return [dy * cos(T) - dz * sin(T), dz * cos(T) + dy * sin(T)]; };
  const notches = [[-0.42, 16, 5], [0.62, 12, 6], [-1.3, 9, 5], [2.2, 12, 6], [-2.5, 10, 5], [1.6, 7, 4], [3.05, 9, 7]];
  add({ name: 'hat', box: [-205, 205, 215, 352, 965, 1378], cell: 4.4, tris: 1400, skin: 'head',
    art: (x, y, z, n, as) => {
      const [v, w] = hatAt(y, z), up = n[1] * cos(T) + n[2] * sin(T);
      // his dome, as if peeled off and laid flat
      const r = hypot(x, w);
      if (v < -21 && r < 75) { const t = (66 * Math.acos(clamp((-v - 22) / 58)) / (PI / 2)) / (r || 1), f = [x * t, w * t]; return { f, view: 'top', s: f, sv: 'top', b: f, bv: 'top' }; }
      if (up > 0.35) return { f: [x, w], view: 'top', s: [x, w], sv: 'top', b: [x, w], bv: 'top' };
      if (up < -0.6) return { f: [B - x * 0.92, 322 - 10 * (w / 200)], view: 'back' };
      return { ...as, s: [clamp(z, 988, 1360), y] };
    },
    prims: [
      form((x, y, z) => {
        const [v, w] = hatAt(y, z), r = hypot(x, w), a = atan2(x, w);
        let rim = 197 + 2 * sin(a * 7) + 1.5 * sin(a * 17);
        for (const [b, d, wide] of notches) rim -= d * max(0, 1 - (abs(((a - b + 3 * PI) % (2 * PI)) - PI) * 197) / (wide * 2.4));
        const top = -7 - 24 * clamp(1 - (r - 66) / 130) - 3 * bump(r - 104, 8);
        return max((top - v) * 0.96, v - 7, r - rim);
      }),
      form((x, y, z) => { const [v, w] = hatAt(y, z); const e = hypot(x / 71, (v + 28) / 52, w / 71); return max((e - 1) * 50, v + 20); }, { k: 0.004 }),
    ] });

  /* ---------- arms ---------- */
  const armD = loft([[415, 176, 40, 1050, 1142], [440, 190, 50, 1000, 1168], [480, 205, 60, 988, 1184], [515, 212, 62, 988, 1184], [548, 215, 60, 1000, 1156], [575, 221, 66, 994, 1156], [605, 230, 68, 1000, 1154], [640, 262, 80, 994, 1146], [680, 290, 76, 998, 1160], [720, 310, 76, 1030, 1168], [760, 337, 66, 1066, 1186], [790, 360, 54, 1090, 1200], [812, 374, 48, 1100, 1206]], { fat: 2.15, soft: 6 }),
    [SH, EL, WR] = rig.arm;
  for (const s of SIDES) {
    const n = LR(s), skin = (x, y) => {
        const q = abs(x), t = y + 0.35 * (q - EL[0]);
        if (y < 548 && t < 560) return two('sh' + n, 'ua' + n, step(430, 540, y));
        if (t < 735) return two('ua' + n, 'la' + n, step(EL[1] - 34, EL[1] + 40, t));
        return two('la' + n, 'ha' + n, step(WR[1] + 6, WR[1] + 34, y));
      },
      art = s < 0 ? undefined : (x, y, z, nn, as) => ({ ...as, sv: 'sideL' }), R = (o, r, k = 0.01) => form(trim(rock(...o, r), { s }), { side: s, k });
    add({ name: 'arm', side: s, box: [120, 425, 405, 815, 975, 1215], cell: 5, tris: 1400, skin, art, prims: [
      form(trim((q, y, z) => max(armD(q, y, z), 412 - y, y - 806), { s, round: 14 }), { side: s }),
      R([214, 480, 1088, 72, 74, 104], 2), R([222, 596, 1060, 58, 62, 74], 4), R([232, 598, 1112, 58, 56, 54], 6), R([286, 676, 1036, 62, 66, 52], 8), R([300, 690, 1100, 70, 80, 60], 10), R([318, 668, 1078, 30, 62, 42], 12, 0.004), R([336, 745, 1112, 54, 62, 62], 14),
    ] });
    // a ring round each wrist: gold on his right, stone on his left
    add({ name: 'ring', side: s, box: [285, 440, 735, 840, 1060, 1225], cell: 3.6, tris: 320, skin: 'la' + n, art, prims: [
      along('la' + n, (x, y, z) => { const L = 165, r = hypot(x / 1.0, z / 1.0); return max(abs(r - 53) - 5 - 3 * step(10, 14, abs(y - L)), abs(y - L) - 19); })] });
    main.push(hand({ s, back: [[812, 1142, 1178], [850, 1124, 1200], [885, 1131, 1222], [900, 1134, 1225], [946, 1140, 1232]], mid: [1172, 880], palm: ['legs', 312, 1010] }));
  }
  const gold = (x = 348, y = 491) => (px, py, pz, n) => ({ f: [x + 6 * n[0], y - 6 * n[1]], shine: 0.35 });

  /* ---------- legs ---------- */
  const hem = loft([[780, 0, 160, 984, 1250], [820, 0, 172, 980, 1250], [900, 0, 190, 972, 1244], [1000, 0, 212, 966, 1228], [1100, 0, 238, 962, 1204], [1210, 0, 262, 956, 1182]]);
  const thigh = loft([[820, 98, 84, 1005, 1212], [900, 106, 84, 1012, 1212], [980, 120, 80, 1025, 1208], [1040, 130, 70, 1036, 1186], [1100, 134, 66, 1040, 1170], [1130, 134, 60, 1040, 1160]], { fat: 2.2 }),
    shin = loft([[1088, 131, 62, 1040, 1168], [1115, 131, 64, 1026, 1168], [1145, 130, 66, 1014, 1168], [1200, 130, 60, 1024, 1152], [1240, 134, 54, 1022, 1148], [1268, 137, 62, 1016, 1146], [1284, 137, 56, 1026, 1130]], { fat: 2.4, soft: 5 }),
    // hidden behind cloth in every picture above his knees
    legArt = (x, y, z, n, as) => {
      const u = 0.55 * (z - 1110), Y = max(y, 806);
      if (y < 1142) { const f = [C - abs(x), Y]; return { f, view: 'legs', s: [345 + u, Y], sv: 'legs', b: y > 1112 ? as.b : f, bv: y > 1112 ? 'back' : 'legs' }; }
      return x < 0 ? as : { ...as, f: [C + x, y] };
    };
  const rock1 = rock(112, 930, 1150, 76, 76, 62, 21), rock2 = rock(140, 1000, 1140, 60, 54, 60, 23);
  for (const s of SIDES) {
    const n = LR(s), [, KN, AN] = rig.leg;
    add({ name: 'thigh', side: s, box: [15, 205, 815, 1135, 1000, 1220], cell: 6.5, tris: 420, art: legArt, skin: (x, y) => (y < 950 ? two('hips', 'th' + n, step(800, 905, y)) : two('th' + n, 'sn' + n, step(KN[1] - 40, KN[1] + 36, y))), prims: [
      form((q, y, z) => { const a = max(thigh(q, y, z), 818 - y, y - 1128), b = rock1(q, y, z), c = rock2(q, y, z); return max(smin(smin(a, b, 14), c, 14), hem(q, y, z) + 13); }, { side: s })] });
    add({ name: 'knee', side: s, box: [65, 200, 1025, 1135, 1095, 1215], cell: 4.4, tris: 240, art: legArt, skin: () => two('th' + n, 'sn' + n, 0.5), prims: [form(rock(134, 1080, 1142, 52, 50, 60, 31, { n: 11, flat: 0.84 }), { side: s })] });
    add({ name: 'shin', side: s, box: [60, 205, 1085, 1290, 1005, 1180], cell: 4.6, tris: 700, art: legArt, skin: (x, y) => two('sn' + n, 'ft' + n, 0.0 * y), prims: [
      form(trim((q, y, z) => max(shin(q, y, z), 1092 + 0.35 * abs(q - 131) - y, y - 1282 + 6 * bump(q - 137, 30)), { s, only: 'side', round: 8 }), { side: s }), form(rock(131, 1170, 1108, 60, 66, 60, 35), { side: s, k: 0.008 }), form(rock(136, 1262, 1080, 60, 24, 66, 37), { side: s, k: 0.004 })] });
    main.push(foot({ s, extra: [form(rock(140, 1292, 1118, 50, 26, 44, 41), { side: s, k: 0.006 })] }));
  }

  /* ---------- cloth, torn by the picture ---------- */
  main.push(cloth({ name: 'loin', nu: 14, nv: 8, P: (u, v) => [-85 + 166 * v, 792 + 438 * u, 1258 - 14 * u - 20 * (2 * v - 1) ** 2 + 7 * u * sin(v * 11 + 2 * u)], bone: (u) => two('hips', 'front', step(0, 0.14, u)),
    art: (x, y, z, n, as) => ({ f: as.f, view: 'loin', b: as.f, bv: 'loin' }) }));
  const // where the skirt is, going round him: found by walking out from his middle
    out = (a, y) => { let r = 100; for (let i = 0; i < 24; i++) r -= hem(abs(sin(a) * r), y, 1105 + cos(a) * r) * 0.9; return r; };
  main.push(cloth({ name: 'skirt', nu: 10, nv: 40, P: (u, v) => {
      const y = 782 + 425 * u, e = mix(0.68, 1.3, max(0, u) ** 0.75), a = e + (2 * PI - 2 * e) * v, r = out(a, y) + 9 * u * sin(a * 13 + 1.4 * sin(u * 4)) * step(0, 0.25, u);
      return [sin(a) * r, y, 1105 + cos(a) * r];
    },
    bone: (u, v) => { const e = 0.8, a = e + (2 * PI - 2 * e) * v, h = step(0, 0.3, u), b = step(0.2, -0.75, cos(a)) * (1 - 0.35 * abs(sin(a))), l = clamp(0.5 + 1.4 * sin(a)); return { hips: 1 - h, back: h * b, skL: h * (1 - b) * l, skR: h * (1 - b) * (1 - l) }; },
    out: 1, art: (x, y, z, n, as) => ({ f: as.f, view: 'skirtF', s: as.s, sv: 'skirtS', b: as.b, bv: 'skirtB' }) }));
  main.push(cloth({ name: 'tail', nu: 10, nv: 5, out: -1, P: (u, v) => [30 + 134 * v, 446 + 326 * u, 962 - 10 * sin(u * 2.4) + 34 * max(0, (v - 0.55) / 0.45) ** 2 - 5 * sin(v * 9 + u * 3) + 16 * step(0.55, 1, u)], bone: (u) => ({ torso: 1 - step(0, 0.12, u), cape: step(0, 0.12, u) * (1 - step(0.4, 0.7, u)), train: step(0.4, 0.7, u) }),
    art: (x, y, z, n, as) => ({ f: as.b, view: 'tail', b: as.b, bv: 'tail' }) }));

  /* ---------- chains ---------- */
  const slung = (s, low, wide) => curve([[s * 92, 778, 1258], [s * 150, low - 48, 1222], [s * wide, low, 1130], [s * (wide - 4), low - 8, 1060], [s * 150, low - 44, 990], [s * 92, 770, 968]], 6);
  for (const s of SIDES) for (const [low, wide] of [[856, 200], [922, 216]]) main.push(chain({ name: 'hipchain', pts: slung(s, low, wide), l: 26, bone: (t) => { const m = sin(PI * t); return { hips: 1 - 0.6 * m, ['sk' + LR(s)]: 0.6 * m }; }, art: gold() }));

  /* ---------- the basin, already where he holds it: u across, w towards us ---------- */
  const GZ = rig.gear[2], BX = 2352.5, DEEP = 0.82,
    outer = [[1056, 238], [1062, 245], [1092, 245], [1098, 232], [1104, 227], [1138, 226], [1146, 224], [1180, 214], [1215, 193], [1245, 160], [1266, 118], [1276, 105], [1284, 104], [1300, 114], [1308, 128], [1314, 131], [1334, 131], [1339, 127]],
    inner = [[1050, 218], [1100, 212], [1150, 196], [1200, 160], [1232, 110], [1246, 1]];
  add({ name: 'basin', box: [-250, 250, 1045, 1345, GZ - 215, GZ + 215], cell: 5, tris: 2100, skin: 'gear',
    art: (x, y, z, n) => {
      const w = z - GZ, r = hypot(x, w / DEEP), inn = r < line(inner, y) + 6 && y < 1250, yy = clamp(y, 1064, 1336);
      if (n[1] < -0.6 && y > 1300) return { f: [312 + 0.6 * x, 1010 + 0.6 * w], view: 'legs' };
      if (inn) return { f: [BX + clamp(x, -205, 205), clamp(1046 + (y - 1060) * 0.16, 1046, 1066)], view: 'basin' };
      if (n[1] > 0.6 && y < 1075) return { f: [BX + 0.92 * x, 1072 + 0.03 * w], view: 'basin', s: [BX - 120 + 0.4 * w, 1074], sv: 'basin' };
      // the angel is before and behind; at the sides, more of its ribs
      return { f: [BX + x, yy], view: 'basin', s: [BX - (92 + 0.62 * abs(w)), yy], sv: 'basin', b: [BX - x, yy], bv: 'basin' };
    },
    prims: [
      form((x, y, z) => {
        const w = (z - GZ) / DEEP, r = hypot(x, w), a = atan2(x, w), lobes = y > 1146 && y < 1262 ? 5.5 * abs(cos(a * 9)) * step(1146, 1160, y) * step(1262, 1240, y) : 0;
        const face = z > GZ && abs(x) < 72 && y > 1100 && y < 1262 ? (lum('basin', BX + x, y) - 0.5) * 16 * step(72, 56, abs(x)) : 0,
          // the rim is chipped
          chip = 7 * bump(a - 1.95, 0.09) + 9 * bump(a + 0.52, 0.12) + 7 * bump(a - 0.5, 0.1) + 6 * bump(a - 2.8, 0.1) + 6 * bump(a + 2.2, 0.08);
        return max((r - line(outer, y) - (abs(x) < 72 && w > 0 ? 0 : lobes) - face) * 0.8, 1060 + chip - y, y - 1339, -(r - line(inner, y)) * 0.8);
      }),
    ] });
  for (const s of SIDES) add({ name: 'handle', side: s, box: [195, 340, 975, 1230, GZ - 30, GZ + 30], cell: 3.6, tris: 560, skin: 'gear', art: (x, y, z, n) => ({ f: [BX + x, y], view: 'basin', s: [BX + s * (302 + 0.3 * (z - GZ)), y], sv: 'basin', b: [BX + x, y], bv: 'basin', shine: 0.3 }), prims: [
    form(pipe(curve([[208, 1057, GZ], [228, 1046, GZ], [238, 1022, GZ], [254, 1004, GZ], [276, 1006, GZ], [298, 1026, GZ], [310, 1062, GZ], [306, 1098, GZ], [290, 1128, GZ], [262, 1146, GZ], [234, 1152, GZ], [214, 1172, GZ], [212, 1192, GZ]], 3), 11.5), { side: s }),
    form(pipe(curve([[250, 1003, GZ], [240, 996, GZ], [237, 990, GZ]], 3), 6), { side: s, k: 0.004 }), form(pipe(curve([[280, 1006, GZ], [292, 1002, GZ], [298, 990, GZ]], 3), 6.5), { side: s, k: 0.004 }), form(pipe(curve([[290, 1130, GZ], [300, 1140, GZ], [303, 1152, GZ]], 3), 6), { side: s, k: 0.004 }),
    form(pipe(curve([[214, 1184, GZ], [214, 1206, GZ], [228, 1217, GZ], [242, 1206, GZ], [236, 1194, GZ]], 3), 8.5), { side: s, k: 0.004 }), form(pipe(curve([[232, 1046, GZ], [246, 1040, GZ], [252, 1050, GZ], [244, 1058, GZ]], 3), 7), { side: s, k: 0.004 }),
  ] });
  { // the water in it
    const m = new Raw(false), g = [], R = 212, y0 = 1092, b = [[rig.BONES.water, 1]], mid = m.v(at(0, y0, GZ), [0, 1, 0], 0x808080, b), N = 28;
    for (const f of [0.5, 1]) for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI; g.push(m.v(at(sin(a) * R * f, y0 - (f < 1 ? 5 * sin(a * 3) : 0), GZ + cos(a) * R * f * DEEP), [0, 1, 0], 0x808080, b)); }
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; m.t(mid, g[i], g[j]); m.t(g[i], g[N + i], g[N + j]); m.t(g[i], g[N + j], g[j]); }
    main.push(raw(m.mesh, { name: 'water', art: (x, y, z) => ({ f: [(x * 140) / R, ((z - GZ) / DEEP * 140) / R], view: 'pool', shine: 0.02 }) }));
  }
  return { main };
}
await sculptLocal(import.meta.url, 'keeper', make);
