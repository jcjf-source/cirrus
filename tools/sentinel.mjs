// The Weeping Sentinel, after his turnaround: a statue that was chained up and is walking about. A pauldron and a wing of marble on his right, a wing of
// nothing but light on his left, a blindfold with gold running out from under it, half a ring of thorns, and a column for a club.
// Run tools/pages.py sentinel first. Writes js/mesh/foe_sentinel.js.
import { sculptLocal, Raw, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, fold, HOT } from './mobkit.mjs';

function make(S) {
  const { rig, K, form, along, cloth, foot, lathe, bar, chain, at } = S, { main, glow, add, same, stuff, plate, slab, hand } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    marble = stuff('marble', 52), linen = stuff('linen', 46), iron = stuff('iron', 60), shiny = (key, shine, f = stuff(key, 60)) => (...a) => ({ ...f(...a), shine }), gold = shiny('gold', 0.55), brass = shiny('brass', 0.25), L = line;
  // what the light falls out of: a thin crooked line of it. bone: a name, or how much of which at each place
  const bolt = (pts, r, bone, c = HOT, n = 3) => {
    const m = new Raw(false), of = (p) => Object.entries(typeof bone === 'string' ? { [bone]: 1 } : bone(p)).filter(([, w]) => w > 0.004).map(([k, w]) => [rig.BONES[k], w]);
    m.tube(pts.map((p) => at(...p)), pts.map((_, i) => (Array.isArray(r) ? r[i] : r) * K), n, c, (t) => of(pts[Math.round(t * (pts.length - 1))]), false);
    glow.push({ raw: m.mesh, name: 'bolt' });
  };

  /* ---------- trunk: bare on his left, a tunic over his right shoulder ---------- */
  const body = loft([[398, 0, 48, 1168, 1260], [412, 0, 74, 1158, 1270], [428, 0, 96, 1150, 1280], [445, 0, 113, 1140, 1295], [460, 0, 128, 1128, 1308], [500, 0, 132, 1120, 1322], [560, 0, 126, 1122, 1336], [620, 0, 122, 1130, 1342], [656, 0, 127, 1136, 1347], [682, 0, 116, 1146, 1338], [710, 0, 116, 1150, 1334], [790, 0, 130, 1142, 1334]], { fat: 2.2 }),
    // the tunic lies a little out from him, as far as its hem runs across him before and behind
    trunk = (x, y, z) => {
      const a = abs(x), f = step(1240, 1300, z), t = step(3, -3, z > 1235 ? (x + 14) * 0.62 - (y - 505) : (x + 60) * 0.72 - (y - 480)), pec = f * bump(hypot((a - 58) / 62, (y - 512) / 44), 1);
      const folds = t * 1.8 * sin((x * 0.55 + y * 0.83) * 0.16 + 1.2 * sin(x * 0.03)) * step(440, 490, y) * step(700, 670, y);
      return body(a, y, z) - 9 * pec * (1 - 0.6 * t) + 5 * f * bump(a, 11) * step(470, 490, y) * step(620, 570, y) * (1 - t) - 5 * t - folds + 4 * (1 - f) * bump(a, 14) * step(620, 560, y);
    };
  add({ name: 'trunk', box: [-150, 150, 396, 790, 1100, 1365], cell: 6, tris: 1040, skin: (x, y) => two('hips', T, step(735, 690, y)),
    art: (x, y, z, n, as) => (y < 440 && n[1] > 0.35 ? marble(x, y, z, n) : { f: [C + clamp(x, -118, 118), clamp(y, 420, 690)], s: [clamp(z, 1160, 1338), clamp(y, 440, 690)], sv: x < 0 ? 'flank' : 'bare', b: [B - clamp(x, -114, 114), clamp(y, 425, 690)] }),
    prims: [form((x, y, z) => max(trunk(x, y, z), 400 - y, y - 786))] });
  const neckD = loft([[340, 0, 42, 1178, 1262], [385, 0, 40, 1174, 1262], [410, 0, 46, 1166, 1270], [432, 0, 66, 1156, 1284], [450, 0, 84, 1150, 1292]]);
  add({ name: 'neck', box: [-90, 90, 340, 450, 1145, 1300], cell: 5.4, tris: 320, skin: (x, y) => two('head', T, step(360, 415, y)), art: (x, y, z, n, as) => (z < 1190 || abs(x) > 62 ? marble(x, y, z, n) : { f: [C + clamp(x, -44, 44), clamp(y, 408, 440)], s: [clamp(z, 1232, 1262), clamp(y, 350, 388)] }),
    prims: [form((x, y, z) => max(neckD(abs(x), y, z), 344 - y, y - 446))] });
  // a gold collar, cut to a point
  const skinD = (x, y, z) => min(trunk(x, y, z), neckD(abs(x), y, z));
  add({ name: 'collar', box: [-78, 78, 398, 502, 1240, 1340], cell: 4, tris: 520, skin: T, art: (x, y, z, n, as) => ({ f: [C + clamp(x, -64, 64), y], shine: 0.35 }), prims: [form((x, y, z) => {
    const a = abs(x), top = L([[0, 446], [22, 438], [44, 430], [62, 412], [72, 400]], a), low = L([[0, 497], [20, 478], [48, 462], [60, 452], [70, 430]], a); return max(abs(skinD(x, y, z) - 3) - 4 - 2.5 * max(bump(y - top - 4, 6), bump(y - low + 4, 6)), top - y, y - low, 1238 - z);
  })] });

  /* ---------- head ---------- */
  const skull = loft([[215, 0, 30, 1200, 1290], [240, 0, 50, 1180, 1312], [265, 0, 54, 1178, 1317], [300, 0, 55, 1180, 1314], [330, 0, 53, 1195, 1309], [352, 0, 46, 1222, 1305], [372, 0, 33, 1248, 1304], [388, 0, 14, 1268, 1300]], { fat: 2.15, soft: 5 }),
    face = (x, y, z) => { const a = abs(x), f = step(1262, 1300, z); return skull(a, y, z) - f * (17 * bump(a, 11 + 5 * step(318, 334, y)) * step(300, 334, y) * step(342, 335, y) + 5 * bump(a, 20) * (bump(y - 346, 5) + bump(y - 356, 6)) - 4 * bump(a, 18) * bump(y - 351, 3) + 5 * bump(a, 18) * bump(y - 376, 12) + 4 * bump(hypot(a - 34, (y - 330) * 0.8), 20)) + 4 * f * bump(hypot((a - 22) / 1.5, y - 318), 11); };
  add({ name: 'face', box: [-60, 60, 228, 394, 1205, 1336], cell: 3.4, tris: 800, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -42, 42), clamp(y, 246, 383)], s: [clamp(z, 1256, 1316), clamp(y, 262, 372)] }), prims: [form((x, y, z) => max(face(x, y, z), 1212 - z, 232 - y, y - 389))] });
  const mane = loft([[205, 0, 12, 1215, 1275], [212, 0, 38, 1194, 1291], [228, 0, 56, 1180, 1305], [250, 0, 66, 1171, 1318], [270, 0, 70, 1167, 1321], [295, 0, 73, 1165, 1302], [320, 0, 71, 1164, 1262], [345, 0, 73, 1156, 1240], [378, 0, 82, 1146, 1234], [402, 0, 78, 1142, 1218], [424, 0, 50, 1140, 1190], [442, 0, 14, 1140, 1168]], { fat: 2.1, soft: 5 }),
    hair = (x, y, z) => {
      const a = abs(x), t = atan2(a, z - 1230), wave = 3.4 * sin(t * 13 + 2.2 * sin(y * 0.09) + (y - 250) * 0.03) + 2 * sin(y * 0.2 + t * 6) * step(280, 330, y), d = mane(a, y, z) - wave * step(212, 235, y) + 3 * bump(a, 5) * step(262, 240, y);
      // parted over his forehead, and tucked behind his ears
      return max(d, 207 - y, y - 441, min(z - 1236, y - (246 + 0.5 * a), 54 - a + 0.1 * (y - 262)), min(z - 1246, y - 316));
    };
  add({ name: 'hair', box: [-94, 94, 200, 446, 1132, 1330], cell: 4.4, tris: 1020, skin: (x, y) => two('head', T, 0.55 * step(360, 430, y)), art: (x, y, z, n, as) => (n[1] > 0.72 && y < 236 ? { ...stuff('hair', 46)(x, y, z, n) } : { f: [C + clamp(x, -68, 68), clamp(y, 212, 408)], s: [clamp(z, 1172, 1312), clamp(y, 218, 356)], b: [B - clamp(x, -66, 66), clamp(y, 216, 432)] }), prims: [form(hair)] });
  add({ name: 'blindfold', box: [-78, 78, 262, 330, 1225, 1332], cell: 3.6, tris: 300, skin: 'head', art: (x, y, z) => ({ f: [C + clamp(x, -52, 52), clamp(y, 278, 309)], s: [clamp(z, 1262, 1318), clamp(y, 292, 317)] }), prims: [form((x, y, z) => { const c = mix(306, 294, step(1250, 1310, z)); return max(abs(min(skull(abs(x), y, z), max(mane(abs(x), y, z) + 3, z - 1262)) - 3 - 1.5 * sin(y * 0.55 + z * 0.05)) - 3.5, abs(y - c) - 18, 1232 - z); })] });
  // the knot of it behind
  for (const s of SIDES) main.push(bar({ name: 'knot', pts: [[0, 302, 1160], [s * 14, 294, 1153], [s * 32, 298, 1156], [s * 50, 306, 1163]], r: [6, 7, 9, 6], n: 5, bone: 'head', art: (x, y) => ({ f: [B - x, y], view: 'back' }) }));
  main.push(bar({ name: 'knot', pts: [[0, 290, 1158], [0, 300, 1152], [0, 312, 1158]], r: [4, 8, 4], n: 5, bone: 'head', art: linen }));
  const wide = (y, z) => { let q = 95; while (q > 0 && hair(q, y, z) > 0) q -= 1; return q; };
  // laurel, two leaves at a time
  for (const s of SIDES) {
    const stem = Array.from({ length: 10 }, (_, i) => { const t = i / 9, z = mix(1176, 1298, t), y = mix(286, 234, t) - 6 * sin(PI * t); return [s * (wide(y, z) + 3), y, z]; });
    main.push(bar({ name: 'stem', pts: stem, r: 2.4, n: 3, bone: 'head', art: gold }));
    stem.forEach(([x, y, z], i) => { for (const e of [-1, 1]) if (i) { const d = [y + e * 11 - 5, z + 12], f = [y + e * 17 - 9, z + 25], q = (p, k) => { const w = wide(p[0], min(p[1], 1312)); return [s * ((w > 20 ? w : abs(x)) + k), ...p]; }; main.push(bar({ name: 'leaf', pts: [[x, y, z], q(d, 6), q(f, 5)], r: [1.5, 7, 0.4], n: 3, bone: 'head', art: gold })); } });
  }

  /* ---------- the ring of thorns behind it ---------- */
  const HY = 248, HZ = (y) => 1157 - 0.2 * (y - HY), round = (r, t, o = 0) => { const y = HY - r * cos(t); return [r * sin(t), y, HZ(y) + o]; }, halo = (x, y) => same('halo', [B - x, y]);
  for (const d of [-1, 1]) main.push(cloth({ name: 'halo', nu: 1, nv: 1, out: d, P: (u, v) => { const y = mix(92, 404, u); return [mix(-156, 156, v), y, HZ(y) + 3 * d]; }, bone: () => ({ head: 1 }), art: halo }));
  const arc = (r, a, b, w, n) => main.push(bar({ name: 'arc', pts: Array.from({ length: n + 1 }, (_, i) => round(r, mix(a, b, i / n))), r: w, n: 4, bone: 'head', art: halo }));
  arc(80, -PI, PI, 5.5, 26);
  for (const [a, b, n] of [[-0.92, 0.4, 9], [0.62, 0.95, 3], [1.28, 1.88, 5], [2.12, 2.6, 4], [-1.88, -1.28, 5], [-2.6, -2.12, 4], [2.75, 3.53, 5]]) arc(b > 2.7 ? 104 : 117, a, b, 5, n);
  for (const [t, d] of [[0, 153], [0.785, 145], [1.571, 152], [2.36, 141], [PI, 152], [-2.36, 141], [-1.571, 150], [-0.785, 145]]) main.push(bar({ name: 'thorn', pts: [round(57, t), round(98, t), round(d, t)], r: [0.8, 11, 0.5], n: 4, bone: 'head', art: halo }));

  /* ---------- wings ---------- */
  const lie = (q, y) => 1130 - 0.42 * (q - 40) - 0.0005 * max(0, q - 200) ** 2 - 0.05 * max(0, y - 520) + 12 * sin(clamp((q - 40) / 360) * PI);
  const wb = (n) => (q) => two('wi' + n, 'wj' + n, step(140, 240, q));
  {
    const bone = wb('R'), P = (o) => (u, v) => { const q = mix(32, 414, v), y = mix(221, 964, u); return [-q, y, lie(q, y) + o + 3 * sin(q * 0.16) * step(480, 640, y)]; };
    main.push(cloth({ name: 'wing', nu: 9, nv: 12, out: -1, P: P(6), bone: (u, v) => bone(mix(32, 414, v)), art: (x, y) => same('wingF', [B + abs(x), y]) }));
    main.push(cloth({ name: 'wing', nu: 9, nv: 12, out: 1, P: P(-6), bone: (u, v) => bone(mix(32, 414, v)), art: (x, y) => same('wing', [B + abs(x), y]) }));
    // short feathers over the long ones; the scallops at the foot of them stand off
    main.push(cloth({ name: 'covert', nu: 6, nv: 10, out: 1, P: (u, v) => { const q = mix(32, 404, v), y = mix(221, 590, u); return [-q, y, lie(q, y) - 9 - 13 * step(0.35, 0.9, u)]; }, bone: (u, v) => bone(mix(32, 404, v)), art: (x, y) => same('covert', [B + abs(x), y]) }));
    // the bone of it, thick as an arm
    const pts = curve([[42, 452], [84, 430], [128, 408], [166, 366], [188, 312], [198, 270], [222, 250], [262, 264], [300, 306], [336, 368], [364, 440], [384, 510]], 2), R = [16, 22, 26, 27, 27, 27, 27, 28, 28, 29, 28, 26, 24, 21, 19, 17, 14, 12, 10, 8, 6, 4, 1];
    main.push(bar({ name: 'arm', pts: pts.map(([q, y]) => [-q, y, lie(q, y)]), r: R, n: 9, bone: (t) => bone(L([[0, 42], [0.35, 180], [0.55, 222], [1, 384]], t)), art: (x, y) => same('wing', [B + clamp(abs(x), 48, 396), max(y, 234)]) }));
  }
  {
    // the other one burnt away, or never was. Two sheets of fire, and what runs through it
    const bone = wb('L'), P = (o) => (u, v) => { const q = mix(86, 434, v), y = mix(192, 958, u); return [q, y, lie(q, y) + o + 9 * sin(q * 0.045 + y * 0.013)]; };
    for (const d of [-1, 1]) main.push(cloth({ name: 'fire', nu: 9, nv: 8, out: d, P: P(4 * d), bone: (u, v) => bone(mix(86, 434, v)), art: (x, y) => same('fire', [B - x, y], { shine: 0.9 }) }));
    // one more behind, turned a little: from the side there is something to it
    main.push(cloth({ name: 'fire', nu: 7, nv: 6, out: -1, P: (u, v) => { const q = mix(86, 400, v), y = mix(205, 860, u); return [q, y, lie(q, y) - 14 - 34 * sin(PI * clamp(v * 1.1)) * (0.4 + 0.6 * u)]; }, bone: (u, v) => bone(mix(86, 400, v)), art: (x, y, z, n, as, i) => { const v = (i % 7) / 6, u = Math.floor(i / 7) / 7; return same('fire', [B - mix(86, 434, v), mix(192, 958, u)], { shine: 0.8 }); } }));
    const vein = (G, r0, r1, k = 1, F = curve(G.map((p) => [...p, 0]), 2).map(([x, y], i, l) => [x + (i && i < l.length - 1 ? 5 * sin(i * 2.4 + G[0][1]) : 0), y + 4 * sin(i * 1.7)])) => bolt(F.map(([x, y]) => { const q = x - C; return [q, y, lie(q, y) + 9 * sin(q * 0.045 + y * 0.013)]; }), F.map((_, i) => mix(r0, r1, i / (F.length - 1))), (p) => bone(p[0]), HOT.map((v, i) => v * k * [0.9, 0.78, 0.6][i]));
    vein([[560, 412], [590, 398], [618, 372], [636, 330], [630, 280], [652, 246], [692, 246], [735, 284], [795, 288], [832, 272]], 9, 1);
    vein([[735, 284], [745, 340], [760, 400], [800, 430], [846, 448], [866, 500]], 7, 1);
    vein([[636, 342], [668, 326], [684, 352], [694, 390], [680, 420], [663, 442], [640, 468]], 5, 1.5);
    vein([[694, 350], [735, 366], [757, 396], [750, 450], [740, 510], [726, 560], [738, 640], [742, 710]], 5, 1);
    vein([[800, 430], [812, 480], [800, 560], [788, 620], [794, 660], [826, 716], [816, 800], [801, 852]], 7, 0.8);
    vein([[752, 508], [788, 526], [800, 560]], 4, 4); vein([[680, 420], [708, 468], [714, 530], [702, 600]], 4, 0.6);
    vein([[812, 480], [836, 560], [846, 636], [874, 656], [880, 700], [870, 750]], 5, 0.5); vein([[600, 392], [640, 396], [664, 440], [672, 500], [682, 552]], 4, 0.6);
    // where it breaks out of him
    const zB = (x, y) => { let z = 1060; while (skinD(x, y, z) > 0 && z < 1240) z += 1; return z; };
    for (const F of [[[1716, 430], [1742, 470], [1752, 498], [1738, 524], [1726, 546]], [[1752, 498], [1782, 516], [1800, 546]], [[1742, 470], [1700, 456], [1672, 470]]]) bolt(F.map(([x, y]) => [B - x, y, zB(B - x, y)]), F.map((_, i) => mix(4, 1.2, i / (F.length - 1))), T, HOT.map((v) => v * 0.7));
    // and holds on to him, however he bends
    for (const F of [[[38, 452], [70, 432], [104, 410], [150, 392], [176, 340]], [[62, 486], [86, 458], [118, 428], [158, 424]], [[46, 424], [78, 408], [112, 396], [140, 372]]]) bolt(F.map(([q, y], i) => [q, y, i ? lie(q, y) + (i === 1 ? -6 : 0) : zB(q, y) + 6]), F.map((_, i) => [4, 6, 6, 5, 2][i]), (p) => (p[0] < 65 ? { [T]: 1 } : bone(p[0])), [0.8, 0.42, 0.1], 4);
  }

  /* ---------- what he weeps ---------- */
  const before = (x, y, all = true) => { let z = 1400; while (min(skinD(x, y, z), all ? face(x, y, z) : 1e3) > 0 && z > 1200) z -= 0.7; return z; }, tear = [0.5, 0.23, 0.035];
  for (const [F, r] of [[[[428, 313], [427, 340], [427, 362]], 2.6], [[[427, 392], [424, 412], [410, 432], [406, 452], [403, 474]], 3], [[[401, 492], [399, 540], [400, 600], [402, 682]], 2.4], [[[484, 313], [482, 336], [480, 356]], 2.6], [[[477, 394], [476, 420], [483, 446], [488, 476]], 3], [[[488, 500], [487, 545], [481, 584]], 2.6], [[[455, 590], [454, 640], [455, 684]], 2.2]])
    bolt(F.map(([x, y]) => [x - C, y, before(x - C, y) + (y > 425 && y < 475 ? 6 : 0.5)]), r, (p) => two('head', T, step(370, 405, p[1])), tear);

  /* ---------- arms ---------- */
  const armD = loft([[394, 100, 12, 1180, 1218], [403, 108, 28, 1166, 1230], [416, 117, 39, 1152, 1246], [430, 127, 44, 1145, 1250], [460, 138, 48, 1137, 1254], [500, 147, 43, 1134, 1251], [550, 161, 38, 1138, 1242], [600, 181, 40, 1144, 1235], [640, 201, 41, 1150, 1238], [670, 216, 39, 1160, 1244], [700, 229, 36, 1176, 1250], [735, 247, 28, 1198, 1257], [775, 263, 24, 1206, 1262]], { fat: 2.1, soft: 7 }), [SH, EL, WR] = rig.arm;
  for (const s of SIDES) {
    const n = LR(s), skin = (x, y) => (y < 545 ? two('sh' + n, 'ua' + n, step(430, 540, y)) : two('ua' + n, 'la' + n, step(EL[1] - 32, EL[1] + 38, y)));
    add({ name: 'arm', side: s, box: [66, 300, 398, 782, 1125, 1272], cell: 5.4, tris: 540, skin, art: (x, y, z, nn, as) => { const a = abs(x), m = marble(x, y, z, nn), i = L([[430, 96], [500, 120], [600, 146], [700, 194], [775, 240]], y); return { f: [C + (s < 0 && y > 612 ? -1 : 1) * max(a, i), max(y, 428)], ...(y > 592 ? { s: [clamp(z, 1160, 1246), y] } : { s: m.f, sv: 'marble' }), b: [B - max(a, i), max(y, 470)] }; },
      prims: [form((q, y, z) => max(armD(q, y, z) - 4 * bump(y - 455, 55) * step(135, 180, q) - 4 * bump(y - 555, 60) * bump(z - 1238, 40) - 3 * bump(y - 660, 40) * step(210, 240, q), y - 778), { side: s })] });
    // a band round the upper arm, an iron one round the wrist and the eye it is chained by
    const strap = (bone, y0, y1, rx, rz, w, view, [bx, by], k, name) => add({ name, side: s, box: bone[0] === 'u' ? [96, 236, y0 - 30, y1 + 40, 1110, 1275] : [190, 318, y0 - 34, y1 + 34, 1160, 1300], cell: 4, tris: 180, skin: bone, art: (x, y, z, nn, as) => { const c = L([[555, 163], [755, 256]], (y0 + y1) / 2), d = L([[555, 1190], [755, 1230]], (y0 + y1) / 2), u = clamp(((abs(x) - c) / rx) * k, -k, k), v = clamp(((z - d) / rz) * k, -k, k), h = clamp((y - (y0 + y1) / 2) * 0.9, -14, 14) ; if (view === 'band') return { ...iron(x, y, z, nn), shine: 0.1 }; return { f: [bx + u, by + h + u * (view === 'cuff' ? -0.1 : view === 'band' ? 0.4 : -0.16)], view, s: [bx + v, by + h + v * (view === 'cuff' ? -0.1 : view === 'band' ? 0.4 : -0.16)], sv: view, shine: view === 'gilt' ? 0.4 : 0.15 }; }, prims: [
      along(bone, (x, y, z) => { const m = hypot((x - w) / rx, z / rz), e = y - (((y0 + y1) / 2 - rig.arm[bone[0] === 'u' ? 0 : 1][1]) / L([[0, 0.955], [1, 0.888]], bone[0] === 'u' ? 0 : 1)); return max(abs((m - 1) * rx) - 4.5 - 2 * step((y1 - y0) / 2 - 7, (y1 - y0) / 2 - 3, abs(e)), abs(e) - (y1 - y0) / 2); }),
    ] });
    if (s < 0) strap('uaR', 532, 588, 47, 58, -4, 'band', [286, 566], 34, 'band'); else strap('uaL', 528, 586, 46, 58, -4, 'gilt', [622, 554], 36, 'band');
    strap('la' + n, 735, 780, 37, 38, 0, 'cuff', [722, 757], 24, 'cuff');
    main.push(bar({ name: 'eye', close: true, pts: S.hoop([s * 222, 772, 1246], [0.2, 0, 1], 11, 7), r: 3, n: 3, bone: 'la' + n, art: iron }));
    // rivets on the black one
    if (s < 0) for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, F = rig.FRAMES[rig.BONES.uaR], e = [0, 1, 2].map((k) => F.o[k] + F.x[k] * 52 * K * sin(a) + F.z[k] * 63 * K * cos(a) - F.y[k] * 121 * K), p = [e[0] / K, rig.floor - e[1] / K, rig.side + e[2] / K]; main.push(bar({ name: 'rivet', pts: [p, p.map((v, k) => v + 9 * (F.x[k] * sin(a) + F.z[k] * cos(a)) * (k === 1 ? -1 : 1))], r: [5.5, 1.5], n: 5, bone: 'uaR', art: iron })); }
    // a chain wound round the forearm
    const F = rig.FRAMES[rig.BONES['la' + n]], wound = (t) => { const a = t * 2 * PI * 1.25 + 2.4, y = mix(38, 92, t), r = L([[30, 45], [100, 41]], y), p = [0, 1, 2].map((k) => F.o[k] + F.x[k] * r * K * sin(a) * s + F.z[k] * (r + 5) * K * cos(a) - F.y[k] * y * K); return [p[0] / K, rig.floor - p[1] / K, rig.side + p[2] / K]; };
    main.push(chain({ name: 'chain', pts: Array.from({ length: 15 }, (_, i) => wound(i / 14)), l: 30, around: 5, bone: () => ({ ['la' + n]: 1 }), art: brass }));
    if (s < 0) main.push(S.hand({ s, back: [[785, 1224, 1264], [820, 1230, 1290], [850, 1236, 1302], [895, 1252, 1302]], mid: [1262, 836], palm: ['marble', 0, 0], k: 1.3, cell: 4.2, tris: 720, flat: 0.2, deep: 10, within: 88 }));
    else hand({ s, palm: [[262, 782, 1240], [280, 842, 1262]], w: 38, t: 17, r: 11, cell: 3.6, tris: 520, art: (x, y, z, nn, as) => ({ f: [C + clamp(x, 238, 298), clamp(y, 790, 905)], s: [clamp(z, 1232, 1305), clamp(y, 790, 890)], b: [B - clamp(x, 240, 296), clamp(y, 790, 900)] }), fingers: [
      [[283, 840, 1236], [288, 866, 1236], [278, 884, 1238], [264, 890, 1240]], [[284, 846, 1254], [290, 876, 1256], [278, 897, 1258], [262, 902, 1260]], [[283, 846, 1274], [289, 876, 1277], [277, 898, 1279], [260, 905, 1280]], [[279, 842, 1292], [284, 868, 1296], [274, 888, 1298], [259, 895, 1299]], [[258, 796, 1272], [246, 820, 1290], [240, 840, 1296], [237, 858, 1296]]] });
  }
  /* the shoulder he has armour for */
  {
    const s = -1, own = (x, y, z, nn, as) => ({ f: [C + clamp(x, -218, -112), clamp(y, 385, 524)], s: [clamp(z, 1124, 1266), clamp(y, 372, 524)], b: [C + clamp(x, -218, -112), clamp(y, 385, 524)], bv: 'front', shine: 0.3 });
    add({ name: 'pauldron', side: s, box: [84, 246, 372, 540, 1096, 1296], cell: 4.8, tris: 700, skin: () => two(T, 'shR', 0.72), art: own, prims: [form((q, y, z) => {
      const e = abs(z - 1196), dome = (hypot((q - 128) / 96, min(0, y - 482) / 112, (z - 1196) / 84) - 1) * 92, low = 484 + 9 * max(0, 1 - e / 22) - 4 * step(50, 74, e), c = 1.2 * sin(z * 0.11) * sin(y * 0.1) * step(480, 460, y);
      const a = max(abs(dome) - 5 - 4 * step(low - 14, low - 8, y) - c, y - low), b = max(abs(dome + 9 + 0.12 * (y - 480)) - 5 - 3 * step(low + 27, low + 33, y), 470 - y, y - low - 40, e - 66);
      return max(min(a, b), 98 - q);
    }, { side: s })] });
    // an arch of plate between it and his neck
    add({ name: 'guard', side: s, box: [84, 142, 352, 472, 1096, 1296], cell: 4.4, tris: 220, skin: () => two(T, 'shR', 0.5), art: (x, y, z) => ({ f: [C + clamp(x, -126, -96), clamp(y, 374, 470)], s: [clamp(z, 1130, 1262), clamp(y, 374, 455)], b: [C + clamp(x, -126, -96), clamp(y, 374, 470)], bv: 'front', shine: 0.3 }), prims: [form((q, y, z) => { const r = hypot((z - 1194) / 88, (y - 468) / 108); return max((r - 1) * 90, (0.7 - r) * 90, abs(q - mix(100, 112, (468 - y) / 108)) - 5 - 3 * step(0.93, 0.97, r), y - 470); }, { side: s })] });
    const N = [-0.42, 0, 1];
    main.push(lathe({ name: 'medal', o: [-91, 459, 1290], dir: N, n: 16, bone: T, art: (x, y) => ({ ...same('front', [C + clamp(x, -114, -69), y]), shine: 0.45 }), profile: [[-14, 20], [4, 25], [11, 25], [13, 20], [9, 17], [12, 10], [18, 6], [20, 0]] }));
  }

  /* ---------- waist ---------- */
  const fauld = loft([[676, 0, 120, 1144, 1342], [705, 0, 124, 1142, 1342], [735, 0, 131, 1136, 1342], [800, 0, 150, 1124, 1342]], { fat: 2.25 }), beltArt = (x, y, z, n, as) => ({ f: [C + clamp(x, -122, 122), y], s: [clamp(z, 1262, 1336), y], sv: 'side', b: [B - clamp(x, -118, 118), y], shine: 0.2 });
  add({ name: 'belt', box: [-148, 148, 672, 752, 1115, 1362], cell: 4.6, tris: 440, skin: (x, y) => two('hips', T, 0.4 * step(730, 690, y)), art: beltArt, prims: [form((x, y, z) => { const d = fauld(abs(x), y, z); return min(max(abs(d) - 6 - 2.5 * cos((y - 684) * 0.5), abs(y - 688) - 11), max(abs(d - 2) - 6 - 3 * step(9, 12, abs(y - 712)), abs(y - 712) - 14), max(abs(d - 3) - 6, abs(y - 735) - 9 )); })] });
  add({ name: 'buckle', box: [-48, 48, 670, 762, 1325, 1372], cell: 4, tris: 240, skin: 'hips', art: (x, y) => ({ ...same('front', [C + clamp(x, -38, 38), clamp(y, 684, 750)]), shine: 0.4 }), prims: [form((x, y, z) => { const a = abs(x), o = y < 716 ? hypot(a, y - 716) - 38 : max(a * 0.72 + (y - 716) * 0.75 - 29, a - 38); return max(o, abs(z - 1348 + 0.004 * x * x) - 7 - 7 * clamp(-o / 34)); })] });
  add({ name: 'fauld', box: [-160, 160, 730, 800, 1110, 1358], cell: 6, tris: 140, skin: 'hips', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -145, 145), clamp(y, 742, 768)], sv: 'hip', s: [clamp(z, 1150, 1320), y], b: [B - clamp(x, -145, 145), clamp(y, 742, 765)] }), prims: [form((x, y, z) => max(abs(fauld(abs(x), y, z)) - 5, 734 - y, y - 792))] });
  // plates that hang from it: a pointed one before and behind him, with a gable over it, and one round either hip
  const edge = (P, at3, bone, art, r = 4.5) => main.push(bar({ name: 'edge', pts: P.map(([x, y]) => at3(x, y)), r, n: 4, bone: typeof bone === 'string' ? bone : () => bone, art }));
  for (const [e, view, M, zf, long, half, g, gh] of [[1, 'front', C, (x) => 1351 - 0.0014 * x * x, 954, 55, 814, 92], [-1, 'back', B, (x) => 1112 + 0.0016 * x * x, 944, 63, 789, 112]]) {
    const at3 = (o) => (x, y) => [x * e, y, zf(x) + e * (o - 0.05 * (y - 800))], art = (x, y) => ({ ...same(view, [M + x, y]), shine: 0.3 }), bone = { hips: 0.6, [e > 0 ? 'front' : 'back']: 0.4 }, O = [[-half - 1, 768], [0, 768], [half + 1, 768], [half, 850], [half - 2, 906], [0, long], [2 - half, 906], [-half, 850]];
    plate({ name: 'plate', outline: O, mid: [0, 850], rings: 2, fine: 2, thick: 9, at: at3(0), bone, art, rear: 'linen' });
    const px = (x, y) => art(x * e, y);
    edge([[half + 1, 770], [half, 850], [half - 2, 906], [0, long], [2 - half, 906], [-half, 850], [-half - 1, 770]], at3(1), bone, px);
    const G = [[-gh, 744], [0, 744], [gh, 744], [gh - 6, 762], [0, g], [6 - gh, 762]];
    plate({ name: 'gable', outline: G, mid: [0, 762], rings: 2, fine: 2, thick: 9, at: at3(9), bone: 'hips', art, rear: 'linen' });
    edge([[gh, 744], [gh - 6, 762], [0, g], [6 - gh, 762], [-gh, 744]], at3(10), 'hips', px);
  }
  const tas = loft([[730, 0, 134, 1130, 1340], [800, 0, 154, 1116, 1344], [850, 0, 167, 1110, 1346], [945, 0, 190, 1102, 1348]], { fat: 2.35 }), inner = (y) => L([[735, 74], [790, 79], [818, 86], [848, 114], [896, 116], [945, 184]], y);
  for (const s of SIDES) add({ name: 'tasset', side: s, box: [58, 208, 728, 958, 1086, 1366], cell: 5, tris: 560, skin: () => two('hips', 'sk' + LR(s), 0.55), art: (x, y, z, n, as) => ({ f: as.f, sv: 'hip', s: [clamp(z, 1128, 1336), y], b: as.b, shine: 0.3 }), prims: [form((q, y, z) => {
    const i = inner(y), o = min(q - i, 948 - y - 0.12 * abs(z - 1224), (y - 738 - 0.3 * max(0, 135 - q)));
    return max(abs(tas(q, y, z)) - 4.5 - 3 * step(12, 8, o), -o);
  }, { side: s })] });

  /* ---------- cloth ---------- */
  const E = (y, s) => [L(s < 0 ? [[770, 80], [900, 76], [985, 122], [1030, 136], [1085, 164], [1145, 198], [1260, 204], [1325, 206]] : [[770, 84], [900, 84], [985, 126], [1030, 146], [1085, 168], [1145, 206], [1215, 270], [1325, 276]], y), L([[770, 1326], [900, 1304], [985, 1274], [1030, 1236], [1090, 1180], [1145, 1146], [1260, 1128], [1325, 1126]], y)],
    D = (y, s) => [L(s < 0 ? [[770, 142], [900, 170], [1000, 175], [1050, 182], [1100, 206], [1150, 230], [1200, 247], [1325, 262]] : [[770, 142], [900, 170], [1000, 178], [1050, 190], [1100, 235], [1150, 268], [1200, 290], [1325, 300]], y), L([[770, 1232], [900, 1226], [1000, 1214], [1100, 1166], [1200, 1124], [1325, 1112]], y)],
    Z = (y) => L([[770, 1140], [900, 1118], [1000, 1106], [1100, 1086], [1150, 1066], [1250, 1038], [1325, 1032]], y), hang = (n) => (u) => { const h = step(0, 0.3, u); return { hips: 1 - h, [n]: h }; };
  for (const s of SIDES) {
    const n = LR(s);
    main.push(cloth({ name: 'flap', nu: 12, nv: 5, out: s, P: (u, v) => { const y = mix(772, 1322, u), [a, b] = E(y, s), [c, d] = D(y, s), t = (v * PI) / 2, f = 5 * sin(v * 9) * step(0.2, 0.7, u); return [s * (a + (c - a) * sin(t) - f), y, d + (b - d) * cos(t) + f]; }, bone: hang('sk' + n),
      art: (x, y) => same('clothF', [C + x, y]) }));
    // behind him, and the inside of that, which is what one sees between his legs
    for (const [o, view] of [[0, 'clothB'], [5, 'lining']]) main.push(cloth({ name: 'train', nu: o ? 7 : 11, nv: o ? 5 : 8, out: o ? s : -s, P: (u, v) => { const y = mix(772, 1322, u), [c, d] = D(y, s), b = Z(y), t = (v * PI) / 2, k = sin(t) ** 0.85, f = (7 * sin(v * 17 + 1) + 4 * sin(v * 29)) * step(0.1, 0.8, u); return [s * (c - o * 3) * cos(t), y, d - (d - b) * k - f * k + o * 1.6]; },
      bone: (u, v) => { const h = step(0, 0.3, u), b = step(0.15, 0.85, v); return { hips: 1 - h, ['sk' + n]: h * (1 - b), back: h * b }; }, art: (x, y, z, nn, as) => (o ? same(view, [B - x, y]) : { ...same(view, [B - x, y]), s: as.s, sv: 'clothS' }) }));
  }
  main.push(cloth({ name: 'panel', nu: 13, nv: 7, out: 1, P: (u, v) => { const y = mix(786, 1328, u), a = L([[786, -92], [940, -86], [1000, -78], [1060, -74], [1110, -82], [1160, -98], [1200, -118], [1280, -160], [1328, -158]], y), b = L([[786, 94], [930, 96], [965, 80], [985, 68], [1020, 58], [1050, 46], [1105, 38], [1190, 26], [1256, 4], [1328, -26]], y), x = mix(a, b, v); return [x, y, 1337 - 0.0016 * x * x * (1 - u) + (6 * sin(v * 13 + u * 3) + 3 * sin(v * 23)) * step(0.15, 0.6, u) + 8 * step(0.5, 1, u)]; }, bone: hang('front'), art: (x, y) => same('clothF', [C + x, y]) }));

  /* ---------- legs ---------- */
  const legD = loft([[850, 90, 62, 1168, 1318], [950, 94, 54, 1172, 1308], [1000, 97, 47, 1177, 1298], [1060, 98, 42, 1184, 1280], [1100, 97, 40, 1174, 1264], [1150, 99, 41, 1161, 1252], [1190, 100, 38, 1158, 1246], [1240, 106, 32, 1165, 1237], [1300, 110, 27, 1170, 1233], [1352, 111, 28, 1166, 1236]], { fat: 2.1 });
  for (const s of SIDES) {
    const n = LR(s), [, KN, AN] = rig.leg;
    add({ name: 'leg', side: s, box: [20, 168, 850, 1356, 1140, 1330], cell: 5.8, tris: 600, skin: (x, y) => (y < 940 ? two('hips', 'th' + n, step(860, 925, y)) : two('th' + n, 'sn' + n, step(KN[1] - 38, KN[1] + 36, y))),
      // the left one is painted better, and does for both
      art: (x, y, z, nn, as) => { const Y = max(y, 990), q = clamp(abs(x), L([[990, 62], [1065, 56], [1150, 64], [1250, 84], [1350, 86]], Y), L([[990, 126], [1150, 131], [1350, 134]], Y)), side = [clamp(z, L([[990, 1235], [1100, 1190], [1150, 1172], [1250, 1174]], Y), L([[990, 1288], [1100, 1248], [1300, 1226]], Y)), max(Y, 1060)]; return { f: [C + q, Y], s: side, b: y > 1236 ? [B - s * q, min(y, 1296)] : [1210 + clamp(0.6 * (abs(x) - 100), -28, 28), side[1]], bv: y > 1236 ? 'back' : 'side' }; },
      prims: [form((q, y, z) => { const e = q - 98, f = step(1230, 1262, z), b = 1 - step(1180, 1215, z); return max(legD(q, y, z) - 8 * f * bump(hypot(e, (y - 1064) * 0.8), 28) + 3 * f * (bump(abs(e) - 24, 9) * bump(y - 1068, 30)) - 4 * b * (bump(abs(e) - 17, 16) * bump(y - 1165, 55)) + 3 * b * bump(y - 1078, 20) - 3 * f * bump(e, 9) * step(1100, 1150, y) * step(1290, 1240, y), y - 1354, 852 - y); }, { side: s })] });
    main.push(foot({ s, e: 0.83, turn: 0.24, tris: 430, high: [[-60, 70], [-24, 104], [16, 98], [50, 62], [90, 40], [130, 26]], art: (x, y, z, nn, as) => (nn[1] < -0.6 ? marble(x, y, z, nn) : { f: [as.f[0], clamp(y, 1348, 1424)], s: [clamp(z, 1172, 1340), clamp(y, 1348, 1420)], b: [B - x, clamp(y, 1348, 1414)] }), extra: [form((q, y, z) => (hypot((q - 111) / 27, (z - 1202) / 35) - 1) * 28 + max(0, y - 1385) + max(0, 1335 - y), { side: s, k: 0.02 })] }));
    // irons
    main.push(lathe({ name: 'shackle', o: [s * 111, 1303, 1201], dir: [0, 1, 0], n: 14, bone: 'sn' + n, profile: [[2, 30], [0, 38], [4, 41], [9, 38], [34, 38], [39, 42], [43, 39], [41, 30]], art: (x, y, z) => { const k = (v) => 567 + clamp(v * 0.86, -34, 34); return { f: [k(abs(x) - 111), clamp(y, 1305, 1341)], view: 'shackle', s: [k(z - 1201), clamp(y, 1305, 1341)], sv: 'shackle', shine: 0.12 }; } }));
    main.push(bar({ name: 'eye', close: true, pts: S.hoop([s * 153, 1318, 1192], [0.3, 0, 1], 11, 7), r: 3.4, n: 3, bone: 'sn' + n, art: iron }));
    main.push(chain({ name: 'chain', pts: curve([[156, 1326, 1190], [163, 1360, 1178], [180, 1396, 1160], [206, 1417, 1142], [240, 1420, 1126], [272, 1420, 1108]].map(([q, y, z]) => [s * q, y, z]), 3), l: 32, around: 5, bone: (t) => two('tr' + n, 'fl' + n, step(0.12, 0.55, t)), art: brass }));
  }
  // and what is left of another round his left calf
  main.push(chain({ name: 'chain', pts: Array.from({ length: 17 }, (_, i) => { const t = i / 16, a = 1.9 - t * 4.6, y = mix(1128, 1236, t), z0 = L([[1100, 1218], [1150, 1206], [1240, 1201]], y); let r = 20; while (legD(100 + sin(a) * r, y, z0 + cos(a) * r) < 0 && r < 80) r++; return [100 + sin(a) * (r + 5), y, z0 + cos(a) * (r + 5)]; }), l: 31, around: 5, bone: () => ({ snL: 1 }), art: brass }));

  /* ---------- chains ---------- */
  // from the front or the back until it meets him; or round a side
  const on = (d, o) => ([x, y, w]) => { if (typeof w === 'number') return [x, y, w]; const s = w === 'b' ? 1 : -1; let z = s > 0 ? 1050 : 1420; while (d(x, y, z) > 0 && abs(z - 1235) > 4) z += s; return [x, y, z - s * o]; };
  const wrap = (pts, bone, d = trunk, o = 7, l = 35) => main.push(chain({ name: 'chain', pts: curve(pts.map(on(d, o)), 4), l, around: 5, bone: typeof bone === 'function' ? bone : () => ({ [bone]: 1 }), art: brass }));
  const chest = (x, y, z) => min(trunk(x, y, z), neckD(abs(x), y, z) - 4);
  wrap([[104, 392, 1206], [98, 402, 1262], [84, 428, 'f'], [62, 458, 'f'], [32, 492, 'f'], [-2, 526, 'f'], [-56, 580, 'f'], [-104, 620, 'f'], [-131, 634, 1240], [-116, 640, 'b'], [-64, 590, 'b'], [-14, 535, 'b'], [46, 462, 'b'], [84, 415, 'b'], [104, 392, 1200]], T, chest);
  wrap([[-91, 470, 1294], [-56, 482, 'f'], [-16, 516, 'f'], [44, 552, 'f'], [98, 594, 'f'], [130, 610, 1240], [118, 610, 'b'], [66, 570, 'b'], [6, 537, 'b'], [-49, 486, 'b'], [-90, 440, 'b']], T, chest);
  // round the wing, twice
  const pinned = (P) => main.push(chain({ name: 'chain', pts: curve(P.map(([q, y, f]) => [-q, y, f === 0 ? lie(q, y) : lie(q, y) + f * L([[0, 14], [180, y < 400 ? 34 : 15], [300, 16], [400, 10]], q) - (f < 0 && y > 380 ? 9 : 0)]), 3), l: 40, around: 5, bone: (t) => { const n = P.length - 1, i = min(n - 1, Math.floor(t * n)); return wb('R')(mix(P[i][0], P[i + 1][0], t * n - i)); }, art: brass }));
  pinned([[140, 368, 0], [170, 398, 1], [220, 448, 1], [270, 492, 1], [330, 520, 1], [398, 532, 0], [345, 522, -1], [290, 496, -1], [240, 452, -1], [180, 402, -1], [140, 368, 0]]);
  pinned([[334, 324, 0], [310, 366, 1], [270, 412, 1], [222, 446, 1], [150, 500, 1], [62, 526, 1], [118, 520, -1], [174, 496, -1], [240, 452, -1], [304, 382, -1], [334, 324, 0]]);
  // from the buckle, over the plates and round to the small of his back
  for (const s of SIDES) wrap([[32, 712, 1356], [76, 756, 1364], [118, 788, 1346], [158, 806, 1292], [172, 812, 1230], [164, 806, 1160], [124, 786, 1106], [70, 752, 1098], [24, 714, 'b']].map(([x, y, z]) => [s * x, y, z]), (t) => { const m = sin(PI * t) ** 1.5; return two('hips', 'sk' + LR(s), 0.5 * m); }, fauld, 9);
  wrap([[-24, 712, 'b'], [-70, 708, 'b'], [-108, 708, 'b'], [-133, 708, 1236]], 'hips', (x, y, z) => fauld(abs(x), y, z), 9); wrap([[24, 712, 'b'], [70, 708, 'b'], [108, 708, 'b'], [133, 708, 1236]], 'hips', (x, y, z) => fauld(abs(x), y, z), 9);
  // from there to his wrists: they are hung anew every moment, js/local_sentinel.js
  for (const s of SIDES) main.push(chain({ name: 'slack', pts: [[s * 121, 612, 1140], [s * 121, 1012, 1146]], l: 34, around: 5, bone: (t) => { const n = LR(s), i = min(3, Math.floor(t * 4)), f = t * 4 - i, e = f < 0.25 && i ? 0.5 - 2 * f : 0, g = f > 0.75 && i < 3 ? 2 * f - 1.5 : 0; return { [`c${n}${i + 1}`]: 1 - e - g, ...(e && { [`c${n}${i}`]: e }), ...(g && { [`c${n}${i + 2}`]: g }) }; }, art: brass }));
  main.push(chain({ name: 'end', pts: [[229, 790, 1239], [229, 918, 1242]], l: 34, around: 5, bone: () => ({ dg: 1 }), art: brass }));

  /* ---------- his column, with the heavy end up: that is the way he points it ---------- */
  const [GX, , GZ] = rig.gear, M = 2449, U = (y) => 1080 - y, col = (x, y, z) => ({ f: [M + x - GX, U(y)], view: 'column', s: [M + z - GZ, U(y)], sv: 'column', b: [M - x + GX, U(y)], bv: 'column' }), turned = (P, n = 12, art = col) => main.push(lathe({ name: 'column', o: [GX, 1080, GZ], dir: [0, -1, 0], n, bone: 'gear', art, profile: P }));
  turned([[258, 0], [259, 34], [264, 38], [288, 37], [300, 24], [308, 20], [608, 21]], 8);
  turned([[604, 30], [606, 38], [616, 36], [630, 52], [640, 57]], 14, (x, y, z) => ({ ...col(x, y, z), shine: 0.45 }));
  // sixteen flutes, a bite out of it, and cracks
  add({ name: 'shaft', box: [GX - 92, GX + 92, U(1302), U(634), GZ - 92, GZ + 92], cell: 5.6, tris: 860, skin: 'gear', art: (x, y, z, n) => (n[1] < -0.7 ? marble(x, y, z, n) : col(GX + (x - GX) * 0.96, y, GZ + (z - GZ) * 0.96)), prims: [form((x, h, z) => {
    const y = U(h), a = x - GX, c = z - GZ, r = hypot(a, c), t = atan2(a, c), R = L([[638, 72], [645, 79], [662, 77], [670, 70], [690, 71], [1290, 81], [1300, 86]], y), fl = step(676, 696, y) * step(1292, 1272, y), chip = hypot((a + 76) / 34, (y - 846) / 30, (c - 26) / 44), rim = y < 668 ? 5 * bump(sin(t * 3 + 1), 0.35) + 4 * bump(sin(t * 2 - 1), 0.2) : 0;
    return max((r - R - 1.5 * cos(t * 16) * fl + rim + 2.5 * fl * (1 - abs(cos(t * 8)))) * 0.92, (1 - chip) * 30, 640 - y, y - 1298);
  })] });
  turned([[1294, 78], [1300, 88], [1310, 94], [1320, 90], [1326, 86], [1334, 96], [1346, 104], [1356, 104], [1362, 96]], 18);
  add({ name: 'plinth', box: [GX - 132, GX + 132, U(1420), U(1352), GZ - 132, GZ + 132], cell: 6.4, tris: 180, skin: 'gear', art: (x, y, z, n) => (abs(n[1]) > 0.6 ? marble(x, y, z, n) : col(x, y, z)), prims: [form((x, h, z) => { const y = U(h), a = abs(x - GX), c = abs(z - GZ); return max(max(a, c) - 121 + 3 * sin(y * 0.2 + x * 0.06 + z * 0.05), (a + c) * 0.71 - 152 - 6 * sin(x * 0.03 + z * 0.02), 1358 - y, y - 1412); })] });
  // iron round the foot of it, with teeth
  turned([[1070, 78], [1070, 86], [1074, 90], [1112, 91], [1116, 87], [1116, 78]], 16, (x, y, z) => ({ ...iron(x, y, z, [abs(x - GX) > abs(z - GZ) ? 1 : 0, 0, 1]), shine: 0.12 }));
  const spike = (o, dir, l, r) => main.push(lathe({ name: 'spike', o, dir, n: 6, bone: 'gear', art: (x, y, z, n) => ({ ...iron(x, y, z, n), shine: 0.2 }), profile: [[-6, r * 1.35], [0, r * 1.3], [4, r], [l, 0]] }));
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI; spike([GX + 88 * sin(a), U(1093), GZ + 88 * cos(a)], [sin(a), 0, cos(a)], 44, 12); }
  slab({ name: 'hook', box: [GX - 98, GX - 58, U(1190), U(1112), GZ - 34, GZ + 34], bone: 'gear', art: (x, y, z, n) => iron(x, y, z, n), top: 'iron' });
  spike([GX - 96, U(1144), GZ], [-1, 0, 0], 62, 17);
  main.push(chain({ name: 'chain', pts: Array.from({ length: 49 }, (_, i) => { const t = i / 48, a = -PI / 2 + t * 4 * PI, y = L([[0, 682], [0.25, 842], [0.5, 1000], [0.75, 1152], [1, 1268]], t), r = (abs(y - 1093) < 32 ? 97 : L([[680, 76], [1290, 86]], y) + 4); return [GX + r * sin(a), U(y), GZ + r * cos(a)]; }), l: 43, around: 5, bone: () => ({ gear: 1 }), art: brass }));
  return { main, glow };
}
await sculptLocal(import.meta.url, 'sentinel', make, { shadow: 800 });
