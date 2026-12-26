// Dame Parasol, after her turnaround: cracked porcelain in lace, a gown that stands by itself, and her parasol, open and shut. Run tools/shelf.py parasol first.
import { sculpted, studio, loft, plate, capsule, ball, thorn, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, Raw, K } from './turnaround.mjs';
import { place, ell, cap } from './sculpt.mjs';

const S = studio('parasol'),
  { rig, form, part, at, two } = S;
const SHELL = { color: [0xa49a8e, 0xd8d0c4] },
  IVORY = { color: [0x8c8272, 0xc4baa6] },
  GOLD = { color: [0x4a3417, 0x9a7640] },
  LACE = { color: [0x151315, 0x2a2627] },
  HAIR = { color: [0x1c1210, 0x3a2620] };
const W = { whole: true };

// a sheet hung round something: P(u, a) in pixels, u from the top down, a from a0 to a1. bone(u, a) => { name: weight }
function drum(name, view, { nu, na, a0 = -PI, a1 = PI, P, bone, facing = 1, color = [0.2, 0.18, 0.16] }) {
  const m = new Raw(false), E = 1e-3, g = [], at3 = (u, a) => at(...P(u, a));
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= na; j++) {
    const u = i / nu, a = mix(a0, a1, j / na), d = (p, q) => q.map((v, k) => v - p[k]),
      U = d(at3(max(0, u - E), a), at3(min(1, u + E), a)), A = d(at3(u, a - E), at3(u, a + E)),
      n = [U[1] * A[2] - U[2] * A[1], U[2] * A[0] - U[0] * A[2], U[0] * A[1] - U[1] * A[0]].map((v) => v * facing),
      w = Object.entries(bone(u, a)).filter(([, v]) => v > 0.004).sort((p, q) => q[1] - p[1]).slice(0, 4), sum = w.reduce((t, q) => t + q[1], 0);
    g.push(m.v(at3(u, a), hypot(...n) < 1e-12 ? [0, 1, 0] : n, color, w.map(([b, v]) => [rig.BONES[b], v / sum])));
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < na; j++) {
    const a = i * (na + 1) + j, b = a + na + 1;
    m.t(g[a], g[a + 1], g[b + 1]);
    m.t(g[a], g[b + 1], g[b]);
  }
  return { name, view, raw: m.mesh };
}
const read = (rows, y) => rows[0].slice(1).map((_, k) => line(rows.map((r) => [r[0], r[k + 1]]), y));

function make() {
  const parts = [], add = (o) => parts.push(part(o));
  /* ---------- her head ---------- */
  const skull = loft([[292, 0, 26, 1102, 1166], [306, 0, 36, 1088, 1182], [330, 0, 40, 1082, 1187], [352, 0, 40.5, 1084, 1186], [374, 0, 39, 1092, 1187], [392, 0, 35, 1108, 1187], [406, 0, 27, 1126, 1187], [416, 0, 18, 1140, 1184], [423, 0, 9, 1152, 1176]], { soft: 5, fat: 2.15 });
  const neck = loft([[404, 0, 25, 1112, 1152], [432, 0, 27, 1108, 1152], [455, 0, 38, 1094, 1152], [472, 0, 72, 1072, 1156]], { soft: 6 });
  add({ name: 'head', box: [-50, 50, 288, 428, 1076, 1212], cell: 2.5, tris: 2400, skin: 'head', view: [1, 1, 1, 'body'], prims: [
    form((q, y, z) => max(skull(q, y, z), 294 - y), SHELL),
    form(capsule([0, 346, 1183], [0, 380, 1194], 3.5, 6), { ...SHELL, k: 0.012 }), form(ball(5, 384, 1191, 5, 4, 6), { ...SHELL, k: 0.006 }),
    form(ball(0, 398, 1187, 14, 3.4, 7), { ...SHELL, k: 0.004 }), form(ball(0, 404.5, 1186, 11, 3.6, 7), { ...SHELL, k: 0.004 }),
    form(ball(19, 357, 1194, 12, 7, 11), { ...SHELL, sub: true, k: 0.01 }), form(ball(19, 357, 1177, 9.5, 6.5, 9), { ...SHELL, k: 0.002 }),
    form(capsule([10, 345, 1186], [30, 346, 1178], 3), { ...SHELL, k: 0.008 }),
  ] });
  add({ name: 'neck', box: [-80, 80, 400, 480, 1064, 1164], cell: 3.4, tris: 700, skin: (q, y) => two('torso', 'head', step(462, 418, y)), view: [1, 1, 1, 'body'], prims: [form((q, y, z) => max(neck(q, y, z), 402 - y, y - 476), LACE)] });
  add({ name: 'hair', box: [-60, 60, 300, 476, 1066, 1150], cell: 4.6, tris: 420, skin: (q, y) => two('torso', 'head', step(470, 420, y)), view: [1, 0.6, 1, 'body'], prims: [form((q, y, z) => max(loft([[300, 0, 38, 1084, 1140], [340, 0, 47, 1074, 1142], [420, 0, 55, 1074, 1136], [470, 0, 58, 1072, 1120]])(q, y, z), 304 - y, y - 470), HAIR)] });
  /* a sun for a crown: rays round a ring, and the fretwork between them */
  const zc = (a) => 1126 + 27 * cos(a), ray = (a, r) => [r * sin(a), 335 - r * cos(a), zc(a)];
  const spikes = [[0, 126], [0.4, 108], [0.8, 111], [1.17, 100], [1.52, 98]];
  add({ name: 'rays', box: [-104, 104, 204, 356, 1108, 1168], cell: 2.4, tris: 1700, skin: 'head', view: [1, 1, 1, 'gold'], prims: [
    ...spikes.map(([a, r]) => form(thorn(ray(a, 52), ray(a, r), a ? 5 : 6), { ...GOLD, k: 0.004 }, W)), ...spikes.slice(1).map(([a, r]) => form(thorn(ray(-a, 52), ray(-a, r), 5), { ...GOLD, k: 0.004 }, W)),
    form((x, y, z) => { const a = atan2(x, 335 - y), r = hypot(x, 335 - y); return max(hypot(r - 53, z - zc(a)) - 4.5, abs(a) - 1.78); }, GOLD, W),
  ] });
  parts.push(drum('fretwork', [1, 0, 1, 'crown'], { nu: 3, na: 26, a0: -1.75, a1: 1.75, P: (u, a) => ray(a, 82 - 32 * u), bone: () => ({ head: 1 }) }));

  /* ---------- bodice ---------- */
  const chest = loft([[452, 0, 56, 1086, 1150], [470, 0, 84, 1068, 1158], [492, 0, 92, 1058, 1174], [515, 0, 88, 1056, 1196], [540, 0, 84, 1058, 1212], [565, 0, 82, 1062, 1219], [595, 0, 77, 1072, 1217], [622, 0, 68, 1082, 1211], [648, 0, 61, 1088, 1207], [672, 0, 70, 1082, 1206], [700, 0, 84, 1068, 1210], [738, 0, 100, 1052, 1220]], { fat: 2.2, soft: 7 });
  add({ name: 'bodice', box: [-110, 110, 448, 744, 1044, 1230], cell: 4.2, tris: 2400, skin: (q, y) => two('hips', 'torso', step(706, 640, y)), view: [1, 0.05, 1, 'body'], prims: [
    form((q, y, z) => max(chest(q, y, z), 454 - y, y - (z > 1130 ? 738 - 0.75 * q : 716 - 0.4 * q)), SHELL),
    // the black sun on it
    form((x, y, z) => max(abs(hypot(x, y - 573) - 14.5) - 2.6, abs(z - 1219) - 4), GOLD, W),
    form(capsule([0, 536, 1212], [0, 735, 1214], 2.6), { ...GOLD, k: 0.004 }, W),
  ] });
  // two ruffles of lace round her shoulders, low over her heart
  for (const [k, y0, long, w0, w1] of [[0, 466, 50, 92, 156], [1, 494, 62, 96, 146]])
    parts.push(drum('ruffle', [1, 0.1, 1, 'gown'], { nu: 5, na: 120, P: (u, a) => {
      const dip = step(0.1, 1, cos(a)), t = u ** 0.8, wave = (4 + 7 * u) * sin(a * 17 + k) * (0.35 + 0.65 * u), w = mix(w0, w1, t) + wave;
      return [w * sin(a), y0 + 62 * dip + long * u - 8 * abs(sin(a)) * (1 - u), 1112 + (mix(56, 74, t) + wave) * cos(a) + 30 * dip];
    }, bone: (u, a) => { const s = step(0.55, 1, abs(sin(a))) * 0.6; return { torso: 1 - s, ['sh' + (a > 0 ? 'L' : 'R')]: s }; } }));

  /* ---------- the gown. Half its width, its back and its front, by height ---------- */
  const ROWS = [[676, 74, 1078, 1207], [700, 104, 1050, 1213], [725, 134, 1022, 1220], [755, 160, 996, 1228], [785, 174, 976, 1233], [815, 184, 962, 1238], [850, 200, 950, 1245], [900, 216, 934, 1253], [950, 225, 926, 1262], [1000, 236, 917, 1271], [1050, 249, 908, 1280], [1100, 262, 898, 1288], [1150, 275, 888, 1294], [1200, 290, 876, 1299], [1240, 306, 850, 1303], [1270, 320, 812, 1306], [1295, 333, 770, 1309], [1320, 341, 741, 1312], [1345, 346, 734, 1315], [1374, 351, 731, 1318]];
  const skirtBones = (y, x, z) => { const h = 0.62 * step(730, 1150, y), b = step(1120, 960, z), f = step(1130, 1260, z), l = clamp(0.5 + x / 150); return { hips: 1 - h, back: h * b, front: h * f, skL: h * (1 - b) * (1 - f) * l, skR: h * (1 - b) * (1 - f) * (1 - l) }; };
  const gown = (y, a, out = 0) => {
    const [w, b, f] = read(ROWS, y), fold = step(760, 1250, y) * (4 + 5 * sin(y * 0.011)) * sin(a * 15 + 0.9 * sin(y * 0.009)) + 7 * step(1230, 1370, y) * sin(a * 23 + 1);
    // swags of black over her hips, that stop at their lace
    out += abs(sin(a)) ** 3 * (step(790, 830, y) * step(975, 950, y) * 9 + 5 * bump(y - 870, 70) * sin((y + 46 * abs(cos(a))) * 0.115));
    return [(w + fold + out) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold + out) * cos(a)];
  };
  parts.push(drum('gown', [1, 1, 1, 'gown'], { nu: 46, na: 96, P: (u, a) => gown(676 + 698 * u, a), bone: (u, a) => { const p = gown(676 + 698 * u, a); return skirtBones(p[1], p[0], p[2]); } }));
  // black under it, so that nobody sees through the tears
  parts.push(drum('petticoat', [0, 0, 0, 'body'], { color: [0.013, 0.01, 0.009], nu: 7, na: 48, P: (u, a) => gown(960 + 410 * u, a, -13), bone: (u, a) => { const p = gown(960 + 410 * u, a); return skirtBones(p[1], p[0], p[2]); } }));
  /* ---------- the veil: round her from behind, open at her face ---------- */
  const VEIL = [[283, 3, 1120, 1132, PI], [287, 24, 1098, 1158, PI], [296, 41, 1082, 1184, PI], [308, 49, 1074, 1194, 2.95], [325, 54, 1066, 1190, 2.5], [352, 62, 1056, 1172, 2.3], [400, 80, 1044, 1158, 2.15], [450, 106, 1029, 1156, 1.95], [500, 132, 1014, 1150, 1.72], [550, 124, 999, 1130, 1.5], [605, 98, 985, 1112, 1.4], [658, 74, 972, 1090, 1.3]];
  parts.push(drum('veil', [1, 1, 1, 'veil'], { nu: 26, na: 38, a0: -1, a1: 1, facing: 1, P: (u, v) => {
    const y = 283 + 375 * u ** 1.25, [w, b, f, A] = read(VEIL, y), a = v * A, fold = step(340, 620, y) * 5.5 * sin(a * 13 + y * 0.004);
    return [-(w + fold) * sin(a), y, (b + f) / 2 - ((f - b) / 2 + fold) * cos(a)];
  }, bone: (u) => { const y = 283 + 375 * u ** 1.25, h = step(330, 440, y), t = step(430, 620, y); return { head: 1 - h, cape: h * (1 - t), train: h * t }; } }));

  /* ---------- arms ---------- */
  const [SH, EL, WR] = rig.arm;
  for (const s of SIDES) {
    const n = LR(s), skin = (q, y) => (y < 612 ? two('sh' + n, 'ua' + n, step(500, 585, y)) : y < 720 ? two('ua' + n, 'la' + n, step(EL[1] - 24, EL[1] + 24, y + 0.3 * (q - EL[0]))) : 'x'),
      bones = (q, y) => { const b = skin(q, y); return b === 'x' ? two('la' + n, 'ha' + n, step(WR[1] - 12, WR[1] + 10, y)) : b; };
    add({ name: 'sleeve', side: s, box: [52, 176, 486, 606, 1040, 1156], cell: 3.7, tris: 900, view: [1, 1, 1, 'arm'], skin: (q, y) => two('sh' + n, 'ua' + n, step(500, 585, y)), prims: [
      form((q, y, z) => { const a = atan2(z - 1100, q - 114); return ball(116, 545, 1100, 49, 44, 48)(q, y, z) - 2.4 * sin(a * 11) * bump(y - 560, 26); }, IVORY, { side: s }),
      form((q, y, z) => max(abs(hypot((q - 126) * 0.95 + (y - 586) * 0.35, z - 1099) - 27) - 5, abs(y - 586 + 0.32 * (q - 126)) - 7), GOLD, { side: s }),
    ] });
    add({ name: 'arm', side: s, box: [92, 238, 566, 790, 1066, 1156], cell: 3.4, tris: 1000, view: [1, 1, 1, 'arm'], skin: bones, prims: [
      form(capsule([122, 578, 1099], EL, 25, 22), SHELL, { side: s }), form(capsule(EL, [186, 716, 1121], 22, 19), SHELL, { side: s }), form(capsule([186, 716, 1121], WR, 19, 13), SHELL, { side: s }),
      form((q, y, z) => { const A = [198, 742, 1127], d = [0.44, 0.86, 0.25], p = [q - A[0], y - A[1], z - A[2]], t = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; return max(abs(hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - 17 + 0.1 * t) - 3, abs(t) - 15); }, GOLD, { side: s }),
    ] });
    // two falls of lace from the elbow, black over ivory
    for (const [y0, len, r0, r1, dx, dz] of [[624, 84, 29, 44, 12, -6], [646, 138, 27, 52, 26, -22]])
      parts.push(drum('fall', [1, 1, 1, 'lace'], { nu: 5, na: 48, P: (u, a) => {
        const wave = 6 * u * sin(a * 7), r = mix(r0, r1, u ** 0.7) + wave, cx = 144 + dx * (1 - u) * 0.6 + 14 * u, cz = 1100 + dz * u;
        return [s * (cx + r * sin(a) * s * s), y0 + len * u * (1 - 0.32 * step(-0.2, 1, sin(a))) - 0.16 * r * sin(a) * (1 - u), cz + r * 0.92 * cos(a)];
      }, facing: s, bone: (u) => two2('ua' + n, 'la' + n, 0.35 + 0.4 * u) }));
    // a bow of black ribbon
    add({ name: 'bow', side: s, box: [128, 212, 598, 648, 1062, 1132], cell: 3, tris: 380, view: [1, 1, 1, 'arm'], skin: () => two('ua' + n, 'la' + n, 0.12), prims: [form(ball(172, 620, 1088, 11, 11, 11), GOLD, { side: s }), form(ball(176, 617, 1072, 8, 12, 20), LACE, { side: s }), form(ball(176, 619, 1108, 8, 11, 19), LACE, { side: s })] });
    /* a doll's hand: jointed, long, closed round the pole. Metres here */
    const H = rig.FRAMES[rig.BONES['ha' + n]], G = { o: H.o, x: H.x.map((v) => -s * v), y: H.y, z: H.z }, J = { color: [0x6a4c22, 0xa8834a], k: 0.001 };
    add({ name: 'hand', side: s, box: [178, 296, 746, 888, 1092, 1196], cell: 2.3, tris: 1200, ao: 1, view: [0, 1, 0, 'hand'], skin: 'ha' + n, prims: grown(1.22, G, [
      ell(0.0135, 0.033, 0.036, { p: [-0.016, 0, -0.016], ...SHELL }), cap([-0.006, 0, -0.056], [-0.012, 0, -0.03], 0.021, 0.022, { ...SHELL, k: 0.01 }),
      ...[0, 1, 2, 3].flatMap((i) => { const y = 0.027 - i * 0.018, f = [0.96, 1.05, 1, 0.86][i]; return [cap([-0.02, y, 0.012], [-0.018 * f, y, 0.04 * f], 0.0085, 0.008, { ...SHELL, k: 0.002 }), cap([-0.014, y, 0.046 * f], [0.014, y, 0.047 * f], 0.0078, 0.0072, { ...SHELL, k: 0.001 }), cap([0.021, y, 0.043 * f], [0.024, y, 0.018], 0.0072, 0.0052, { ...SHELL, k: 0.001 }), ell(0.0092, 0.0092, 0.0092, { p: [-0.019 * f, y, 0.044 * f], ...J }), ell(0.0083, 0.0083, 0.0083, { p: [0.018, y, 0.046 * f], ...J })]; }),
      cap([-0.008, 0.032, -0.03], [0.014, 0.041, 0.002], 0.0105, 0.0088, { ...SHELL, k: 0.006 }), cap([0.017, 0.04, 0.006], [0.02, 0.034, 0.03], 0.0085, 0.006, { ...SHELL, k: 0.001 }),
    ]) });
  }

  /* ---------- the parasol, open: sculpted leaning towards us just as it was painted, and straightened by its bone ---------- */
  const X0 = rig.gear[0], Z0 = rig.gear[2], F = 0.285,
    lean = (r, a, y) => [X0 + r * sin(a), y - F * r * cos(a), Z0 + r * cos(a)],
    shell = [[0, 212], [60, 214], [120, 227], [164, 246], [205, 268], [245, 298], [285, 330], [315, 358], [338, 400]],
    twice = (o) => { // the back half is the front half, turned round
      parts.push(o);
      parts.push({ ...o, name: o.name + '2', raw: o.raw && { ...o.raw, j: o.raw.j.map((b) => (b === rig.BONES.open ? rig.BONES.open2 : b)) }, skin: o.skin && (() => ({ [rig.BONES.open2]: 1 })) });
    },
    lathe = (rows, x0 = X0, n = 0, dent = 0) => (x, y, z) => { const u = x - x0, w = z - Z0, r = hypot(u, w); return max((r - line(rows, y) * (1 - dent * abs(cos(atan2(u, w) * n * 0.5)))) * 0.72, rows[0][0] - y, y - rows.at(-1)[0]); };
  // the canopy itself is laid out flat to be painted, like its under side
  const flat = (up) => (r, a) => [X0 + r * sin(a), 404 - r * cos(a), Z0 - up * (line(shell, r) - 212)],
    scallop = (a) => 1 - 0.05 * (1 - (2 * abs(((a / (PI / 5) + 10) % 1) - 0.5)) ** 2);
  parts.push(drum('lid', [1, 0, 0, 'lid'], { nu: 12, na: 60, P: (u, a) => { const r = 338 * (0.01 + 0.99 * u); return flat(1)(r * (u > 0.8 ? mix(1, scallop(a), (u - 0.8) * 5) : 1), a); }, facing: -1, bone: () => ({ lid: 1 }) }));
  for (let k = -2; k <= 2; k++) { // five of its ten sides
    const a0 = (k - 0.5) * PI / 5, a1 = (k + 0.5) * PI / 5;
    twice(drum('arches', [1, 0, 0, 'arch'], { nu: 3, na: 3, a0: 0, a1: 1, P: (u, v) => { const r = 318 + 26 * u, p = lean(r, a0, 340 + 170 * u), q = lean(r, a1, 340 + 170 * u); return p.map((c, i) => mix(c, q[i], v)); }, bone: () => ({ open: 1 }) }));
  }
  const post = (a, view, P, o) => [
    form(capsule(P(318, a, 405), P(343, a, 492), 10.5, 11), GOLD, W), form(thorn(P(322, a, 412), P(300, a, 302), 10), { ...GOLD, k: 0.004 }, W),
    form(ball(...P(345, a, 496), 17, 6, 17), GOLD, W), form(ball(...P(346, a, 510), 11, 9, 11), GOLD, W), form(thorn(P(346, a, 516), P(351, a, 552), 8), GOLD, W),
  ];
  for (let k = -2; k <= 2; k++) {
    const a = (k + 0.5) * PI / 5, [x, , z] = lean(330, a, 0), y = 425 - F * 330 * cos(a);
    twice(part({ name: 'post', box: [x - 40, x + 40, y - 132, y + 134, z - 40, z + 40], cell: 4, tris: 330, skin: () => ({ [rig.BONES.open]: 1 }), view: [1, 0, 0, 'post'], prims: post(a, 0, lean) }));
    const m = new Raw(false);
    for (const b of [a, a + PI]) m.tube(Array.from({ length: 11 }, (_, i) => { const p = flat(1)(24 + 314 * (i / 10), b); p[2] += 1.5; return at(...p); }), 4.6 * K, 5, 0x8a683a, [[rig.BONES.lid, 1]]);
    parts.push({ name: 'rib', raw: m.mesh, view: [0, 0, 0, 'post'] });
  }
  add({ name: 'finial', box: [X0 - 34, X0 + 34, 128, 226, Z0 - 34, Z0 + 34], cell: 2.8, tris: 420, skin: 'pole', view: [1, 0, 1, 'post'], prims: [form(lathe([[133, 0.5], [166, 7], [172, 5.5], [187, 12.5], [197, 8], [205, 19], [213, 29], [218, 29]]), GOLD, W)] });
  add({ name: 'pole', box: [X0 - 24, X0 + 24, 634, 1046, Z0 - 24, Z0 + 24], cell: 4.4, tris: 700, skin: 'pole', view: [1, 0, 1, 'pole'], prims: [form(lathe([[640, 8], [878, 8], [882, 13], [935, 12], [975, 16], [985, 11], [1000, 15], [1012, 9], [1040, 0.6]]), GOLD, W)] });
  add({ name: 'stem', box: [X0 - 24, X0 + 24, 226, 650, Z0 - 24, Z0 + 24], cell: 4.4, tris: 420, skin: 'pole', view: [0, 0, 0, 'pole'], prims: [form(lathe([[230, 6], [330, 7], [331, 15], [352, 12], [358, 15], [380, 14], [383, 8], [648, 8]]), { color: [0x35241d, 0x5a4030] }, W)] });
  // its under side, a bowl that faced us when it was painted. The light is in it
  {
    const rot = (r, a) => [X0 + r * sin(a), 404 - r * cos(a), Z0 + (line(shell, r) - 212)];
    parts.push(drum('under', [1, 0, 0, 'under'], { nu: 11, na: 40, P: (u, a) => rot(332 * (0.004 + 0.996 * u), a), facing: -1, bone: () => ({ under: 1 }) }));
    const m = new Raw(false);
    for (let k = 0; k < 10; k++) { const a = (k + 0.5) * PI / 5; m.ray(at(...rot(8, a).map((v, i) => (i === 2 ? Z0 + 212 : v))), at(...rot(215, a).map((v, i) => (i === 2 ? v + 4 : v))), 3 * K, 3 * K, [0, 0, 1], 0x5a3c18, 0x7a5a2c, [[rig.BONES.under, 1]], 0.5); }
    parts.push({ name: 'spokes', raw: m.mesh, view: [0, 0, 0, 'pole'] });
  }

  /* ---------- and shut ---------- */
  const X1 = rig.more.shut[0], P1 = (r, a, y) => [X1 + r * sin(a), y, Z0 + r * cos(a)];
  add({ name: 'shut', box: [X1 - 104, X1 + 104, 616, 1080, Z0 - 104, Z0 + 104], cell: 5, tris: 900, skin: 'shut', view: [1, 0, 1, 'shut'], prims: [form(lathe([[620, 0.5], [664, 8], [672, 6], [692, 15], [704, 9], [716, 20], [723, 30], [732, 28], [1000, 88], [1072, 100]], X1, 10, 0.07), GOLD, W)] });
  add({ name: 'haft', box: [X1 - 28, X1 + 28, 1060, 1378, Z0 - 28, Z0 + 28], cell: 3.6, tris: 700, skin: 'shut', view: [1, 0, 1, 'shut'], prims: [form(lathe([[1062, 9], [1220, 9], [1223, 14], [1290, 13], [1300, 20], [1311, 20], [1319, 10], [1331, 17], [1344, 9], [1371, 0.6]], X1), GOLD, W)] });
  parts.push(drum('grille', [1, 0, 1, 'grille'], { nu: 5, na: 30, P: (u, a) => { const r = 106 + 13 * u, k = PI / 10, o = cos(k) / cos(((a + k) % (2 * k) + 2 * k) % (2 * k) - k); return P1(r * o, a, 962 + 186 * u); }, bone: () => ({ shut: 1 }) }));
  for (let k = 0; k < 10; k++) { const a = (k + 0.5) * PI / 5, [x, , z] = P1(114, a, 0); add({ name: 'post', box: [x - 20, x + 20, 955, 1200, z - 20, z + 20], cell: 3.6, tris: 130, skin: 'shut', view: [1, 0, 1, 'shut'], prims: [form(capsule(P1(111, a, 1030), P1(119, a, 1145), 7), GOLD, W), form(thorn(P1(111, a, 1030), P1(107, a, 960), 6), GOLD, W), form(ball(...P1(120, a, 1149), 11, 5, 11), GOLD, W), form(thorn(P1(120, a, 1156), P1(122, a, 1194), 6), GOLD, W)] }); }
  return parts;
}
// the same pieces, k times as large
const grown = (k, G, prims) => place({ o: G.o, x: G.x.map((v) => v / k), y: G.y.map((v) => v / k), z: G.z.map((v) => v / k) }, prims).map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) * k }));
const two2 = (a, b, t) => ({ [a]: 1 - t, [b]: t });
await sculpted(import.meta.url, 'parasol', make);
