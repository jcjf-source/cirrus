// Pascal, Keeper of the Steps, after his turnaround: marble plate, a capital for a crown, a staircase for a shield. Run tools/shelf.py first.
import { sculpted, studio, loft, plate, block, capsule, ball, thorn, outline, cloth, fist, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, PI, SIDES, LR, Raw, K } from './turnaround.mjs';

const S = studio('pascal'),
  { rig, form, part, at, two } = S;
const MARBLE = { color: [0xb9b0a0, 0xd8d1c4] },
  GOLD = { color: [0x7d5f34, 0xb08a4e] },
  MAIL = { color: [0x2a282a, 0x4a4643] },
  HIDE = { color: [0x3a211b, 0x5e382c] },
  IRON = { color: [0x34343a, 0x55555c] };
const BODY = [1, 1, 1, 'body'],
  TRUNK = [1, 0.8, 1, 'trunk'];

function make() {
  const parts = [];
  const add = (o) => parts.push(part(o));

  /* ---------- the capital he wears for a helm ---------- */
  const face = (ax, az, bx, bz) => {
      const l = hypot(bx - ax, bz - az),
        nx = (az - bz) / l,
        nz = (bx - ax) / l;
      return (q, z) => (q - ax) * nx + (z - az) * nz;
    },
    P1 = face(130, 1067, 0, 1180),
    P2 = face(85, 916, 130, 1067),
    slab = (q, z, inset) => max(P1(q, z) + inset, P2(q, z) + inset, 916 + inset - z) * (1);
  // which way the planes face matters: outside must be positive
  const sg = [P1(0, 1050) > 0 ? -1 : 1, P2(0, 1050) > 0 ? -1 : 1],
    plan = (q, z, inset) => max(sg[0] * P1(q, z) + inset, sg[1] * P2(q, z) + inset, 916 + inset - z);
  const neck = loft([[238, 0, 104, 936, 1158], [250, 0, 95, 943, 1152], [262, 0, 82, 954, 1142], [278, 0, 71, 966, 1134], [297, 0, 64, 973, 1130], [315, 0, 63, 974, 1128], [345, 0, 63, 974, 1126], [378, 0, 63, 976, 1124], [404, 0, 60, 990, 1127]], { fat: 2.1, keel: 9, kw: 60, soft: 5 }); // prettier-ignore
  const HEAD = { skin: 'head', view: BODY };
  add({
    ...HEAD, view: [1, 1, 1, 'crown'], name: 'crown', box: [-134, 134, 162, 250, 912, 1184], cell: 3.6, tris: 1500,
    prims: [
      form((q, y, z) => max(plan(q, z, 2), 188 - y, y - 221), MARBLE),
      form((q, y, z) => max(plan(q, z, 8 + 0.0 * y), 219 - y, y - 226), GOLD),
      // dentils under the slab
      form((q, y, z) => max(plan(q, z, 14 + (y - 224) * 0.7 + 4 * step(0.35, 0.65, abs((((q * 0.9 + z * 0.55) / 11) % 1) * 2 - 1))), 222 - y, y - 240), GOLD),
      form((q, y, z) => max(plan(q, z, 26), 237 - y, y - 247), GOLD),
      // merlons: one over his brow, one over each corner
      form((q, y, z) => max(plan(q, z, 6), 172 - y, y - 192, q - 41, 1092 - z), MARBLE),
      form((q, y, z) => max(plan(q, z, 6), 178 - y, y - 192, 82 - q, abs(z - 1062) - 40), MARBLE),
      form((q, y, z) => max(plan(q, z, 6), 180 - y, y - 192, 30 - q, z - 976), MARBLE),
    ],
  });
  const slitD = (q, y, z) => max(abs(y - 320 + 0.08 * q) - 8 + 0.06 * q, q - 47, 1062 - z);
  add({
    ...HEAD, name: 'helm', box: [-108, 108, 236, 406, 932, 1166], cell: 3.5, tris: 1900,
    prims: [
      form((q, y, z) => max(neck(q, y, z), 240 - y, y - (z > 1064 ? 402 - 0.42 * q : 390)), MARBLE),
      form((q, y, z) => max(neck(q, y, z) - 3, abs(y - 307) - 4, z - 1064), GOLD),
      // the mask, a plate over the rest that comes to a prow
      form((q, y, z) => max(abs(neck(q, y, z) - 1) - 5, 1068 + 0.1 * (y - 330) - z, y - 403 + 0.4 * q, 306 - y), { ...MARBLE }),
      form((q, y, z) => max(abs(neck(q, y, z) - 2) - 5, 1078 - z, y - 318 + 0.1 * q, 252 + 0.62 * q - y), MARBLE),
      form((q, y, z) => max(slitD(q, y, z), -neck(q, y, z) - 16), { ...MAIL, sub: true }),
      ...[0, 1, 2].flatMap((i) => [form(capsule([22 - i * 1.2, 343 + i * 13, 1100], [30, 343 + i * 13, 1160], 2.6), { ...MAIL, sub: true }), form(capsule([33 - i * 1.2, 341 + i * 13, 1090], [44, 341 + i * 13, 1150], 2.6), { ...MAIL, sub: true })]),
    ],
  });

  /* ---------- body ---------- */
  const trunk = loft([[372, 0, 70, 950, 1115], [400, 0, 104, 930, 1128], [440, 0, 126, 910, 1140], [480, 0, 138, 898, 1158], [520, 0, 142, 892, 1167], [600, 0, 142, 892, 1172], [650, 0, 138, 903, 1168], [690, 0, 131, 922, 1157], [730, 0, 134, 918, 1160]], { fat: 2.25, keel: 6, kw: 70 }); // prettier-ignore
  const chest = (q, y) => two('hips', 'torso', step(715, 640, y)),
    armhole = (q, y, z) => 60 - hypot((q - 172) * 0.85, y - 500, (z - 985) * 0.45);
  add({ name: 'torso', box: [-150, 150, 380, 712, 885, 1180], cell: 5, tris: 2300, skin: chest, view: TRUNK, prims: [
    form((q, y, z) => max(trunk(q, y, z), armhole(q, y, z), 392 - y, y - 705), MARBLE),
    form(capsule([0, 330, 1045], [0, 420, 1040], 66, 84), { ...MAIL, k: 0 }),
  ] });
  // what crosses it from the front to the back: the sash, and the strap over it. Their edges, by height
  const sashF = [[440, 92], [500, 86], [550, 47], [600, 6], [650, -35], [685, -66]],
    sashB = [[372, 100], [400, 82], [450, 62], [500, 47], [550, 27], [600, -3], [650, -62], [680, -102]],
    strapF = [[470, 82], [540, 22], [575, -8], [610, -45], [650, -84], [670, -100]],
    strapB = [[440, 74], [500, 38], [550, -5], [600, -65], [650, -138]];
  add({ name: 'sash', box: [-150, 150, 372, 700, 880, 1186], cell: 4.4, tris: 1900, skin: chest, view: TRUNK, prims: [
    form((x, y, z) => {
      const f = step(985, 1085, z),
        edge = mix(line(sashB, y), line(sashF, y), f),
        fold = 3 * sin((x * 0.75 + y * 0.62) * 0.11) + 1.5 * sin((x * 0.5 + y) * 0.21 + 1);
      return max(abs(trunk(abs(x), y, z) - 4 - fold) - 5, (edge - x) * 0.75, 380 - y, y - 697, x > 60 ? 70 - hypot((x - 176) * 0.85, y - 500, (z - 985) * 0.4) : -99);
    }, { color: [0x23243c, 0x343757] }, { whole: true }),
  ] });
  add({ name: 'strap', box: [-150, 150, 440, 690, 880, 1190], cell: 3.8, tris: 900, skin: chest, view: TRUNK, prims: [
    form((x, y, z) => {
      const f = step(985, 1085, z),
        e = mix(line(strapB, y), line(strapF, y), f);
      return max(abs(trunk(abs(x), y, z) - 9) - 4, (abs(x - e) - 11) * 0.72, 452 - y, y - 684);
    }, HIDE, { whole: true }),
  ] });
  const collar = loft([[336, 0, 74, 966, 1128], [372, 0, 87, 950, 1140], [402, 0, 96, 936, 1148]]),
    bib = loft([[380, 0, 84, 940, 1136], [410, 0, 108, 918, 1150], [450, 0, 132, 902, 1164], [500, 0, 146, 890, 1180]], { keel: 5, kw: 50 });
  add({ name: 'gorget', box: [-134, 134, 330, 505, 895, 1188], cell: 4, tris: 1600, skin: (q, y) => two('torso', 'head', 0.25 * step(400, 340, y)), view: TRUNK, prims: [
    form(plate(collar, (q, y, z) => max(341 + 56 * step(1040, 1125, z) - y, y - 402), { th: 9, rim: 3 }), MARBLE),
    form(plate(bib, (q, y, z) => max(388 - y, y - (z > 1030 ? 494 - 0.66 * q : 441 - 0.36 * q), q - 118) * 0.85, { th: 8, rim: 3, wide: 9 }), MARBLE),
  ] });

  /* ---------- belt, and what hangs from it ---------- */
  const hipD = loft([[680, 0, 132, 922, 1160], [712, 0, 134, 915, 1164], [775, 0, 146, 905, 1172]], { keel: 5, kw: 50 });
  add({ name: 'belt', box: [-155, 155, 672, 776, 895, 1190], cell: 4, tris: 1500, skin: 'hips', view: TRUNK, prims: [
    form(plate(hipD, (q, y, z) => max(700 - y, y - (z > 1035 ? 765 - 0.36 * q : 739 - 0.16 * q)), { th: 8, rim: 3 }), MARBLE),
    form((q, y, z) => max(abs(hipD(q, y, z) - 6) - 5, abs(y - 699) - 14), HIDE),
    form((x, y, z) => max(abs(hypot((x + 66) * 0.85, y - 701) - 16) - 4, abs(z - 1164) - 9), GOLD, { whole: true }),
    form((x, y, z) => max(abs(hypot((x - 47) * 0.7, y - 700) - 15) - 4, abs(z - 1172) - 7), GOLD, { whole: true }),
  ] });
  add({ name: 'straps', box: [-90, 66, 700, 948, 1140, 1196], cell: 3.8, tris: 700, skin: (q, y) => two('hips', 'front', step(720, 800, y)), view: [1, 0, 0, 'body'], prims: [
    form((x, y, z) => max(abs(x - 45) - 10 + 0.012 * (y - 700), abs(z - 1180) - 4, 712 - y, y - 942 + 0.9 * abs(x - 45)), HIDE, { whole: true }),
    form((x, y, z) => max(abs(x + 58 - 0.1 * (y - 730)) - 14, abs(z - 1177) - 6, 702 - y, y - 770), HIDE, { whole: true }),
  ] });

  /* ---------- three lames over each hip ---------- */
  const LAMES = [
    { r: [[700, 0, 148, 920, 1152], [798, 0, 184, 908, 1160]], top: 702, low: 797, inn: 96 },
    { r: [[786, 0, 168, 922, 1148], [846, 0, 198, 912, 1152]], top: 786, low: 845, inn: 116 },
    { r: [[836, 0, 180, 928, 1140], [905, 0, 206, 916, 1144]], top: 836, low: 903, inn: 132 },
  ];
  for (const s of SIDES)
    LAMES.forEach((l, i) => {
      const d = loft(l.r, { fat: 2.2 });
      add({ name: 'tasset', side: s, box: [84, 212, l.top - 6, l.low + 14, 925, 1145], cell: 3.9, tris: 520, view: [1, 0.8, 1, 'body'], skin: () => two('hips', 'sk' + LR(s), [0.35, 0.65, 0.85][i]),
        prims: [form(plate(d, (q, y, z) => max(l.top - y, y - l.low - 9 * bump(abs(z - 1030), 42) + 10, l.inn + 0.14 * (l.low - y) - q, abs(z - 1032) - 99), { th: 8, rim: 3, wide: 8 }), MARBLE, { side: s })] });
    });

  /* ---------- the skirt, the tabard, the two pennants: cloth, torn by the picture ---------- */
  const hem = loft([[735, 0, 134, 912, 1140], [800, 0, 165, 903, 1140], [900, 0, 192, 897, 1132], [1000, 0, 211, 893, 1118], [1100, 0, 226, 888, 1104], [1240, 0, 242, 882, 1088]]),
    opens = (y) => line([[740, 1128], [900, 1122], [960, 1098], [1010, 1064], [1090, 1040], [1240, 1030]], y);
  add({ name: 'skirt', box: [-248, 248, 736, 1240, 876, 1142], cell: 6.4, tris: 2600, view: [0.25, 1, 1, 'skirt'],
    skin: (q, y, z, x) => {
      const h = step(745, 900, y),
        b = step(960, 905, z) * (1 - 0.6 * step(60, 170, q));
      const n = clamp(0.5 + x / K / 120);
      return { [rig.BONES.hips]: 1 - h, [rig.BONES.back]: h * b, [rig.BONES.skL]: h * (1 - b) * n, [rig.BONES.skR]: h * (1 - b) * (1 - n) };
    },
    prims: [form((x, y, z) => {
      const q = abs(x),
        a = Math.atan2(x, z - 1010),
        deep = 7 * step(760, 1050, y);
      return max(abs(hem(q, y, z) + deep * (0.5 + 0.5 * sin(a * 17 + 1.2 * sin(y * 0.012)))) - 3.6, 740 - y, y - 1236, z - opens(y), (z > 1100 ? 100 - q : -9)) * 0.8;
    }, { color: [0x3b3230, 0x2b2c47] }, { whole: true })],
  });
  parts.push({ name: 'tabard', view: [1, 0, 0, 'tabard'], raw: cloth(S, { nu: 18, nv: 12, out: 1,
    P: (u, v) => [-80 + 152 * v + (2 * v - 1) * 4 * u, 760 + 476 * u, 1152 + 8 * u - 26 * (2 * v - 1) ** 2 * (1 - 0.5 * u) + 6 * u * sin(v * 17 + 2 * u)],
    bone: (u) => ({ hips: 1 - step(0, 0.16, u), front: step(0, 0.16, u) }) }) });
  for (const s of SIDES)
    parts.push({ name: 'pennant', view: [1, 0, 0, s < 0 ? 'flap' : 'flapL'], raw: cloth(S, { nu: 6, nv: 4,
      P: (u, v) => [(s < 0 ? -152 : 98) + 54 * v, 512 + 184 * u, 1150 + 6 * sin(v * 5 + s) - 10 * u - 0.16 * abs(s < 0 ? -98 - (-152 + 54 * v) : 54 * v)],
      bone: () => ({ torso: 1 }) }) });

  /* ---------- legs ---------- */
  const thigh = loft([[820, 88, 78, 955, 1115], [930, 108, 60, 980, 1112], [1010, 114, 52, 990, 1108], [1090, 117, 44, 985, 1090]]),
    shin = loft([[1080, 118, 48, 985, 1085], [1130, 119, 48, 962, 1076], [1175, 121, 42, 953, 1066], [1215, 123, 38, 952, 1058], [1250, 124, 41, 951, 1054], [1280, 124, 47, 945, 1058], [1304, 124, 54, 938, 1068]], { keel: 5, kw: 26 }),
    knee = loft([[980, 115, 52, 985, 1112], [1040, 116, 54, 985, 1128], [1090, 117, 53, 985, 1112], [1140, 118, 50, 985, 1090]], { keel: 5, kw: 40 }),
    boot = loft([[1255, 124, 36, 962, 1052], [1300, 125, 38, 950, 1068], [1340, 126, 46, 946, 1080]]);
  for (const s of SIDES) {
    const n = LR(s),
      [, KN, AN] = rig.leg;
    const way = (q, z) => abs(Math.atan2(q - 117, z - 1035)) / (PI / 2); // how far round from its front
    add({ name: 'thigh', side: s, box: [20, 170, 800, 1110, 945, 1125], cell: 6, tris: 420, view: [1, 0.6, 0.6, 'body'], skin: (q, y) => (y < 905 ? two('hips', 'th' + n, step(800, 900, y)) : two('th' + n, 'sn' + n, step(KN[1] - 45, KN[1] + 45, y))),
      prims: [form((q, y, z) => max(thigh(q, y, z), 806 - y, y - 1100), MARBLE, { side: s })] });
    add({ name: 'knee', side: s, box: [56, 178, 972, 1148, 1020, 1140], cell: 3.6, tris: 1000, view: BODY, skin: () => two('th' + n, 'sn' + n, 0.5), prims: [
      form(plate(knee, (q, y, z) => max(998 + 34 * way(q, z) - y, y - 1112 + 30 * way(q, z), 1040 - z + 0.2 * abs(y - 1060)), { th: 9, rim: 0 }), MARBLE, { side: s }),
      form((q, y, z) => { const w = way(q, z); return max(abs(knee(q, y, z) - 2) - 6, abs(y - (1002 + 30 * w)) - 12, 1036 - z); }, GOLD, { side: s }),
      form((q, y, z) => { const w = way(q, z); return max(abs(knee(q, y, z) - 1) - 6, abs(y - (1122 - 38 * w)) - 13, 1030 - z); }, GOLD, { side: s }),
    ] });
    add({ name: 'greave', side: s, box: [62, 184, 1092, 1312, 932, 1096], cell: 4, tris: 1100, view: BODY, skin: 'sn' + n, prims: [
      form((q, y, z) => { const e = max(1100 - y, y - (1300 - 12 * abs(z - 1000) / 60 + 4 * bump(z - 1000, 14))); return max(shin(q, y, z) - 3 * step(-9, -6, e), e); }, MARBLE, { side: s }),
      form((q, y, z) => max(abs(shin(q, y, z) - 2) - 3, abs(y - 1245) - 8, z - 1008), HIDE, { side: s }),
    ] });
    const F = rig.FRAMES[rig.BONES['ft' + n]],
      f3 = (q, z) => [((q - 125) * cos(0.1) - (z - 1000) * sin(0.1)), (q - 125) * sin(0.1) + (z - 1000) * cos(0.1)];
    const wide = (w) => 34 + 23 * step(-55, 60, w) - 60 * max(0, (w - 118) / 40) ** 2 - 40 * max(0, (-38 - w) / 22) ** 2;
    const toes = [[-34, 150, 15], [-9, 152, 11.5], [11, 145, 10.5], [29, 135, 10], [45, 122, 10]];
    add({ name: 'foot', side: s, box: [60, 196, 1246, 1370, 930, 1172], cell: 3.4, tris: 1500, view: [1, 1, 1, 'body'], skin: (q, y) => two('sn' + n, 'ft' + n, step(1262, 1306, y)), prims: [
      form((q, y, z) => { const [u, w] = f3(q, z); return max((abs(u) - wide(w)) * 0.8, 1351 - y, y - 1365, w - 158, -w - 62); }, HIDE, { side: s }),
      form((q, y, z) => { const [u, w] = f3(q, z), top = line([[-60, 1300], [30, 1284], [60, 1300], [120, 1332], [150, 1340]], w); const h = 1353 - top; return max((hypot(u / (wide(w) - 5), max(0, 1353 - y) / h) - 1) * 26, y - 1353, w - 118, -w - 55); }, { color: [0xb98a78, 0xd0a592] }, { side: s }),
      form((q, y, z) => max(boot(q, y, z), 1258 - y, y - 1345), { ...HIDE, k: 0.008 }, { side: s }),
      ...toes.map(([u, w, r]) => form((q, y, z) => { const [a, b] = f3(q, z); return capsule([u, 1343, w - 38], [u, 1346, w - 6], r, r * 0.95)(a, y, b); }, { color: [0xb98a78, 0xd0a592], k: 0.004 }, { side: s })),
      // straps over the instep, with a plate on each
      ...[[42, 1290, 17], [92, 1318, 15]].map(([w0, y0, h]) => form((q, y, z) => { const [u, w] = f3(q, z), top = line([[-60, 1300], [30, 1284], [60, 1300], [120, 1332], [150, 1340]], w); return max((hypot(u / (wide(w) + 1), max(0, 1356 - y) / (1360 - top)) - 1) * 26, abs(w - w0 - 0.1 * u) - h, y - 1356); }, HIDE, { side: s })),
    ] });
  }

  /* ---------- arms ---------- */
  const armD = loft([[410, 160, 52, 935, 1035], [520, 200, 48, 935, 1036], [590, 222, 45, 930, 1036], [640, 240, 42, 928, 1032], [690, 262, 42, 942, 1046], [790, 304, 32, 992, 1070]]),
    cop = loft([[580, 226, 50, 914, 1046], [620, 238, 59, 904, 1048], [655, 247, 60, 900, 1046], [702, 262, 50, 922, 1040]]),
    vam = loft([[642, 254, 58, 942, 1048], [700, 274, 58, 946, 1056], [750, 293, 50, 970, 1066], [796, 314, 44, 994, 1078]]),
    REAR = [
      { r: [[430, 186, 66, 908, 1076], [500, 206, 60, 902, 1080]], top: 440, low: 487 },
      { r: [[480, 196, 62, 914, 1062], [550, 214, 53, 908, 1064]], top: 484, low: 527 },
      { r: [[526, 208, 57, 920, 1052], [595, 220, 47, 915, 1054]], top: 524, low: 558 },
    ];
  const [SH, EL, WR] = rig.arm;
  for (const s of SIDES) {
    const n = LR(s),
      skin = (q, y, z) => {
        if (y < 540) return two('sh' + n, 'ua' + n, step(430, 530, y));
        const t = y + 0.32 * (q - EL[0]);
        if (t < 710) return two('ua' + n, 'la' + n, step(EL[1] - 38, EL[1] + 38, t));
        return two('la' + n, 'ha' + n, step(WR[1] - 18, WR[1] + 14, y));
      };
    const slant = (q, y, c) => y + 0.4 * (q - c); // along the arm, not down the page
    add({ name: 'mail', side: s, box: [100, 345, 420, 800, 920, 1080], cell: 5.6, tris: 560, view: BODY, skin, prims: [form((q, y, z) => max(armD(q, y, z), 424 - y, y - 798), MAIL, { side: s })] });
    REAR.forEach((l, i) =>
      add({ name: 'lame', side: s, box: [140, 272, l.top - 30, l.low + 48, 895, 1090], cell: 3.8, tris: 520, view: BODY, skin: () => two('sh' + n, 'ua' + n, [0.6, 0.8, 1][i]),
        prims: [form(plate(loft(l.r), (q, y, z) => max(l.top - slant(q, y, 262), slant(q, y, 262) - l.low, 150 + i * 10 - q), { th: 7, rim: 2.6, wide: 7 }), MARBLE, { side: s })] }));
    const crook = (q, z) => step(-0.2, 0.8, (z - 975) / (hypot(q - 240, z - 975) || 1)); // 1 in the fold of the arm
    add({ name: 'elbow', side: s, box: [160, 330, 568, 712, 890, 1062], cell: 3.9, tris: 1100, view: BODY, skin: () => two('ua' + n, 'la' + n, 0.5), prims: [
      form(plate(cop, (q, y, z) => { const f = crook(q, z), t = slant(q, y, 240); return max(mix(588, 624, f) - t, t - mix(696, 654, f)); }, { th: 8, rim: 3, wide: 7 }), MARBLE, { side: s }),
      form((q, y, z) => { const c = hypot((y - 626) * 0.9, z - 985); return max(abs(cop(q, y, z) - 4 - 0.1 * max(0, 40 - c)) - 5, c - 40, 262 - q); }, { ...MARBLE, k: 0.012 }, { side: s }),
    ] });
    add({ name: 'vambrace', side: s, box: [195, 370, 634, 808, 930, 1092], cell: 3.8, tris: 1300, view: BODY, skin: 'la' + n, prims: [
      form(plate(vam, (q, y, z) => { const t = slant(q, y, 270); return max(692 - t, t - 798); }, { th: 7, rim: 3 }), MARBLE, { side: s }),
      form(plate(loft([[636, 262, 58, 940, 1054], [700, 280, 60, 943, 1062], [750, 298, 54, 966, 1072], [800, 320, 48, 990, 1088]], { fat: 1.9 }), (q, y, z) => max(646 + 0.35 * abs(z - 990) - 0.22 * (q - 300) - y, y - 794 - 0.1 * (q - 320), 252 + 0.42 * (y - 640) - q - 10), { th: 8, rim: 3.4, wide: 8 }), MARBLE, { side: s }),
    ] });
    const H = rig.FRAMES[rig.BONES['ha' + n]];
    parts.push({ ...part({ name: 'hand', side: s, box: [270, 370, 776, 900, 990, 1110], cell: 2.7, tris: 1400, view: [0, 1, 0, 'hand'], skin: 'ha' + n, prims: fist(H, s, { k: 0.98, plate: MARBLE, joint: GOLD, glove: HIDE }) }) });

    /* the shoulder: a dome with a sun on it, and a wall beside his neck */
    const low = (q, z) => 438 + 70 * step(48, 112, abs(z - 985)) - 8 * bump(q - 210, 24),
      dome = (q, y, z) => {
        const f = 9 * step(26, 0, low(q, z) - y),
          a = (q - 158) / (97 + 1.5 * f), b = (y - 470) / 107, c = (z - 985) / (113 + f),
          k = hypot(a, b, c), g = hypot(a / 97, b / 107, c / 113);
        return g < 1e-6 ? -80 : (k * (k - 1)) / g;
      };
    add({ name: 'pauldron', side: s, box: [86, 276, 320, 526, 858, 1116], cell: 3.9, tris: 2300, view: BODY, skin: 'sh' + n, prims: [
      form(plate(dome, (q, y, z) => max((y - low(q, z)) * 0.8, 112 - 24 * step(45, 85, abs(z - 985)) - q), { th: 9, rim: 3.4, wide: 11 }), MARBLE, { side: s }),
      // the ring of the sun
      form((q, y, z) => { const r = hypot(z - 985, (y - 446) * 0.95); return max(abs(dome(q, y, z)) - 6, min(abs(r - 28), abs(r - 60)) - 3.4, y - low(q, z) + 6); }, { ...GOLD, k: 0.003 }, { side: s }),
      form((q, y, z) => {
        const r = hypot((z - 985) / 1.02, y - 462), wide = step(45, 100, abs(z - 985)), x = 101 + (440 - y) * 0.3 + 11 * wide;
        return max((abs(q - x) - 8 - 11 * wide - 2.5 * step(-9, -5, r - 136)) * 0.92, r - 136, 96 - r, y - 446 - 60 * step(0, 90, abs(z - 985)));
      }, GOLD, { side: s }),
    ] });
    // the eight-sided boss that ties it to his chest
    add({ name: 'boss', side: s, box: [74, 160, 452, 536, 1104, 1184], cell: 3, tris: 520, view: [1, 0, 0, 'body'], skin: () => two('torso', 'sh' + n, 0.25), prims: [
      form((q, y, z) => {
        const u = (q - 116) * 0.94 - (z - 1146) * -0.34, w = (z - 1146) * 0.94 + (q - 116) * 0.34, v = y - 494,
          a = Math.atan2(v, u), k = PI / 4, o = cos(((a % k) + k) % k - k / 2) * hypot(u, v);
        return max(o - 35, abs(w) - 6 - 2.5 * step(-9, -6, o - 35) - 7 * max(0, 1 - hypot(u, v) / 12));
      }, GOLD, { side: s }),
    ] });
  }

  /* ---------- chains ---------- */
  const chain = (pts, bone, view = [1, 0, 0, 'body'], w = 5.4) => {
    const m = new Raw(false);
    for (let i = 1; i < pts.length; i++) m.links(at(...pts[i - 1]), at(...pts[i]), 0, w * K, 0x2c2d33, 0x6a6b72, bone.map(([b, v]) => [rig.BONES[b], v]), 17 * K);
    parts.push({ name: 'chain', raw: m.mesh, view });
  };
  chain([[-92, 480, 1168], [-62, 500, 1178], [-30, 512, 1184], [0, 517, 1187], [30, 513, 1185], [60, 502, 1178], [90, 487, 1168]], [['torso', 1]]);
  chain([[92, 478, 885], [62, 503, 884], [30, 517, 882], [0, 521, 881], [-30, 516, 882], [-60, 502, 884], [-88, 483, 888]], [['torso', 1]], [0, 0, 1, 'body']);
  chain([[-60, 768, 1184], [-60, 850, 1186], [-60, 928, 1186]], [['front', 1]]);
  chain([[-44, 768, 1182], [-16, 790, 1186], [20, 803, 1186], [60, 813, 1180], [100, 818, 1168]], [['hips', 0.4], ['front', 0.6]]);
  chain([[150, 790, 905], [110, 798, 896], [70, 790, 894], [20, 772, 893], [-30, 752, 895], [-62, 742, 899]], [['hips', 1]], [0, 0, 1, 'body']);

  /* ---------- the mace ---------- */
  const mx = rig.gear[0],
    mz = rig.gear[2];
  const M = (o) => parts.push({ ...part({ skin: 'gear', view: [1, 1, 1, 'mace'], ...o, box: [mx + o.box[0], mx + o.box[1], o.box[2], o.box[3], mz - o.box[4], mz + o.box[4]] }) }),
    lathe = (rows, n = 0) => (x, y, z) => {
      const u = x - mx, w = z - mz, r = line(rows, y);
      const d = n ? cos((((Math.atan2(w, u) + 9 * PI) % ((2 * PI) / n)) - PI / n)) * hypot(u, w) : hypot(u, w);
      return max((d - r) * 0.7, rows[0][0] - y, y - rows.at(-1)[0]);
    },
    W = { whole: true };
  M({ name: 'shaft', box: [-40, 40, 770, 1360, 40], cell: 3.8, tris: 1100, prims: [
    form(lathe([[860, 15.5], [1300, 16]]), IRON, W),
    form((x, y, z) => lathe([[1140, 17], [1285, 18]])(x, y, z) - 1.4 * abs(sin(y * 0.16 + Math.atan2(x - mx, z - mz) * 0.5)), HIDE, W),
    form(lathe([[782, 35], [796, 35], [797, 27], [846, 24], [847, 27], [862, 26], [872, 16]], 8), GOLD, W),
    form(lathe([[1122, 20], [1126, 23], [1134, 23], [1139, 18]]), GOLD, W),
    form(lathe([[1283, 20], [1287, 23], [1293, 23], [1298, 16]]), GOLD, W),
    form(lathe([[1296, 14], [1322, 34], [1330, 34], [1356, 1]], 8), IRON, W),
  ] });
  M({ name: 'head', box: [-126, 126, 515, 786, 66], cell: 3.6, tris: 2200, prims: [
    form((x, y, z) => max(abs(x - mx) - 100, abs(y - 657) - (48 + 14 * step(40, 100, abs(x - mx))), abs(z - mz) - 33 - 8 * step(40, 95, abs(x - mx))), IRON, W),
    // the sunken panels, before and behind
    form((x, y, z) => max(abs(abs(x - mx) - 53) - 22, abs(y - 655) - 32, 28 - abs(z - mz)), { ...IRON, sub: true }, W),
    form(lathe([[600, 33], [712, 33], [735, 26], [785, 28]], 8), IRON, W),
    form((x, y, z) => max(abs(x - mx) - 22, abs(y - 652) - 56, abs(z - mz) - 44), IRON, W),
    form((x, y, z) => max(abs(abs(x - mx) - 95) - 12, abs(y - 657) - 63, abs(z - mz) - 45), GOLD, W),
    form(lathe([[585, 30], [600, 32]], 8), IRON, W),
    form(lathe([[523, 0.5], [570, 21], [588, 12], [600, 14]], 8), IRON, W),
    ...[622, 657, 692].flatMap((y) => [-1, 1].map((s) => form(thorn([mx + s * 104, y, mz], [mx + s * 123, y, mz], 9), GOLD, W))),
    ...[622, 657, 692].flatMap((y) => [-1, 1].map((s) => form(thorn([mx, y, mz + s * 40], [mx, y, mz + s * 58], 11), GOLD, W))),
  ] });

  /* ---------- the shield: a tower with a stair winding up it. Blocks stand in front of one another, as they are painted ---------- */
  const ox = (px) => px - rig.front,
    bent = (x) => { const p = x + rig.front, l = 2100 + (p < 2100 ? 0 : 0); return p < l ? (p - l) * 1.05 : p > 2140 ? (2140 - p) * 0.3 : 0; },
    fold = (f) => (x, y, z) => f(x, y, z - bent(x)) * 0.72,
    T = (o) => parts.push({ ...part({ skin: 'shield', cell: 4.6, view: [1, 0.12, 1, 'tower'], ...o, box: [ox(o.box[0]), ox(o.box[1]), o.box[2], o.box[3], 850, 1140] }) }),
    // left, right, top, bottom, how far forward
    B = (l, r, t, b, z, c = MARBLE) => form(fold(block(ox((l + r) / 2), (t + b) / 2, (1020 + z) / 2, (r - l) / 2, (b - t) / 2, (z - 1020) / 2, 2.5)), c, W),
    // a flight of n steps, from where it starts to where it ends, over the wall below it
    F = (x0, y0, x1, y1, n, z0, z1) => form(fold((x, y, z) => {
      const u = (x + rig.front - x0) / (x1 - x0), i = Math.floor(clamp(u) * n - 1e-6), top = y0 + ((y1 - y0) * (i + 0.5)) / n;
      return max((top - y) * 0.7, y - max(y0, y1) - 8, abs(u - 0.5) * abs(x1 - x0) - abs(x1 - x0) / 2, z - z0 - (z1 - z0) * (1 - u), 1020 - z);
    }), MARBLE, W),
    BAND = (l, r, y, z) => B(l, r, y - 12, y + 13, z, IRON);
  // each storey is two pieces, with a crack between them that wanders. Whole, nobody sees it
  const crack = (y, m) => ox(m) + 9 * sin(y * 0.071 + m) + 6 * sin(y * 0.19) + 4 * (((y / 23) % 1) - 0.5),
    TT = (m, { name, tris, prims, ...o }) => {
      for (const [n, s] of [['a', 1], ['b', -1]])
        T({ ...o, name: name + n, tris: Math.round(tris * 0.62), skin: 's' + name.slice(-1) + n, prims: [...prims, form((x, y) => s * (crack(y, m) - x) * 0.8, { ...MARBLE, sub: true, k: 0.0005 }, W)] });
    };
  TT(2150, { name: 'tower0', box: [1945, 2445, 1080, 1380], tris: 2600, prims: [
    B(1962, 2415, 1100, 1345, 1060), B(1948, 1985, 1290, 1332, 1072, GOLD), B(2005, 2436, 1318, 1372, 1086, GOLD),
    B(2022, 2136, 1000, 1330, 1112), B(2010, 2142, 1318, 1374, 1124, GOLD), B(2338, 2420, 1130, 1330, 1108), B(2330, 2440, 1315, 1374, 1120, GOLD), B(2332, 2428, 1106, 1140, 1118, GOLD),
    B(1960, 1980, 1085, 1335, 1068), B(1958, 2024, 1082, 1098, 1074), F(2128, 1322, 2332, 1118, 13, 1104, 1080), F(2024, 1300, 1975, 1090, 15, 1080, 1066), BAND(2018, 2136, 1127, 1118), BAND(2134, 2292, 1127, 1078),
  ] });
  TT(2150, { name: 'tower1', box: [2010, 2410, 950, 1130], tris: 1800, prims: [
    B(2030, 2404, 960, 1125, 1052), B(2014, 2144, 956, 996, 1122, GOLD), B(2022, 2136, 985, 1130, 1112), F(2338, 1108, 2140, 960, 12, 1096, 1082), B(2338, 2402, 960, 1112, 1096), BAND(2205, 2342, 970, 1066), BAND(2340, 2406, 970, 1102),
  ] });
  TT(2166, { name: 'tower2', box: [2015, 2415, 670, 965], tris: 2400, prims: [
    B(2030, 2400, 815, 960, 1050), B(2078, 2160, 690, 960, 1100), B(2018, 2080, 803, 818, 1062, GOLD), B(2026, 2080, 812, 960, 1056), B(2325, 2412, 804, 836, 1100, GOLD), B(2338, 2402, 830, 965, 1092),
    F(2152, 964, 2326, 806, 12, 1090, 1070), F(2070, 950, 2030, 815, 11, 1064, 1056), BAND(2070, 2164, 812, 1106), BAND(2162, 2288, 812, 1066),
    B(2072, 2360, 672, 815, 1044), B(2066, 2172, 668, 698, 1104, GOLD), B(2220, 2370, 666, 690, 1076, GOLD), B(2300, 2362, 688, 806, 1066), F(2312, 800, 2165, 672, 11, 1086, 1074),
  ] });
  TT(2204, { name: 'tower3', box: [2085, 2345, 420, 690], tris: 1900, prims: [
    B(2100, 2332, 570, 680, 1040), B(2134, 2200, 470, 680, 1088), B(2130, 2212, 454, 474, 1096, GOLD), B(2200, 2260, 500, 580, 1044), B(2284, 2340, 552, 572, 1070), B(2290, 2334, 565, 680, 1062),
    F(2196, 678, 2288, 556, 10, 1076, 1060), F(2310, 560, 2208, 466, 9, 1070, 1062), F(2140, 640, 2092, 570, 7, 1054, 1048), B(2090, 2136, 568, 580, 1052), BAND(2126, 2206, 562, 1094), BAND(2204, 2270, 562, 1058),
    form(thorn([ox(2150), 456, 1066], [ox(2149), 424, 1066], 15), GOLD, W), form(capsule([ox(2160), 452, 1066], [ox(2182), 452, 1066], 7, 3), GOLD, W),
  ] });
  // what he holds it by
  T({ name: 'grip', skin: 's2b', box: [2150, 2234, 830, 930], view: [0, 0, 0, 'tower'], tris: 260, cell: 4, prims: [form(capsule([ox(2192), 838, 936], [ox(2192), 922, 936], 9), HIDE, W), form(capsule([ox(2192), 838, 936], [ox(2192), 826, 1010], 8), IRON, W), form(capsule([ox(2192), 922, 936], [ox(2192), 934, 1010], 8), IRON, W)] });
  return parts;
}
await sculpted(import.meta.url, 'pascal', make);
