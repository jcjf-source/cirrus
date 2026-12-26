// The Gleaner, who hunts in the Painted Orchards, after his turnaround (concept-art/bosses/roster/02_painted_orchards/turnarounds): a tall figure of cracked
// porcelain, hollow under the ribs, with a wicker basket for a head and a fire of fruit in it, another basket on his back, and a scythe wound with briars.
// The picture of his side looks to the left; tools/skin_gleaner.py turns it round, and z here is counted after that. The scythe is where it is painted, 3020
// to the left. Run tools/skin_gleaner.py first. Writes js/mesh/boss_gleaner.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, outline, block, ball, smax } from './locals.mjs';

const RAW = 0.2, MATTE = 0.1; // for what is brown and must not be taken for gold, and for fruit, which is neither (js/boss_gleaner.js)
function make({ rig, K, lum, form, along, part, cloth, hand, foot, lathe, bar, leaf, briar, one }) {
  const main = [], glow = [], add = (o) => main.push(part(o)), two = (a, b, t) => ({ [a]: 1 - t, [b]: t }), C = rig.front, B = rig.back,
    fold = (v, l, r) => { const w = r - l, t = ((((v - l) / w) % 2) + 2) % 2; return l + (t > 1 ? 2 - t : t) * w; }, all = (n) => () => ({ [n]: 1 });
  /* ---------- things by the yard ---------- */
  // a place t along a line, and on past its ends
  const run = (Q) => { const n = Q.length - 1; return (t) => { const f = clamp(Math.floor(t * n), 0, n - 1), k = t * n - f; return Q[f].map((v, i) => v + (Q[f + 1][i] - v) * k); }; },
    far = (Q) => { const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(...[0, 1, 2].map((k) => Q[i][k] - Q[i - 1][k]))); return L; },
    unit = (v) => { const l = hypot(...v) || 1; return v.map((e) => e / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // a strap, w to either side of a line, flat against whatever faces `out(p)`
  const strap = ({ pts, w = 10, out, bone, fine = 4, art, name = 'strap', ends = 1 }) => {
    const Q = curve(pts, fine), P = run(Q), L = far(Q), n = Q.length - 1;
    main.push(cloth({ name, cut: false, nu: n, nv: 2, out: ends, P: (u, v) => { const p = P(u), t = unit(P(u + 0.01).map((e, k) => e - P(u - 0.01)[k])), o = unit(out(p)), s = unit(cross(t, o)), e = 2 * v - 1; return p.map((q, k) => q + s[k] * e * w + o[k] * 2.5 * (1 - e * e)); }, bone: (u) => bone(u),
      art: art ?? ((x, y, z, nn, as, i) => one('leather', [fold(L[Math.floor(i / 3)], 5, 195), ((i % 3) - 1) * 26], { shine: MATTE })) }));
  };
  // rope: the twist is in the tile
  const rope = ({ pts, r, n = 6, bone, lay = 1, fine = 0, name = 'rope' }) => { const Q = fine ? curve(pts, fine) : pts, L = far(Q); main.push(bar({ name, pts: Q, r, n, bone, art: (x, y, z, nn, as, i) => one('rope', [fold(L[Math.floor(i / (n + 1))] * lay, 2, 198), ((i % (n + 1)) / n) * 46 - 23], { shine: MATTE }) })); };
  const withy = ({ pts, r, n = 4, bone, seed = 0, to = main, tile = 'withy' }) => { const L = far(pts); to.push(bar({ name: 'withy', pts, r, n, bone, art: (x, y, z, nn, as, i) => one(tile, [fold(L[Math.floor(i / (n + 1))] + seed * 37, 2, 198), 17 * sin(((i % (n + 1)) / n) * 2 * PI)], { shine: MATTE }) })); };

  /* ---------- the basket that is his head: h up it from its foot, a round it from before him towards his left, r out from its middle ---------- */
  const TILT = 0.245, ct = cos(TILT), st = sin(TILT), O = [0, 396, 1310], at = (h, a, r) => [r * sin(a), O[1] - ct * h + st * r * cos(a), O[2] + st * h + ct * r * cos(a)], D = PI / 180,
    turn = (a) => fold(a, 0, PI), hoodArt = (h, a) => [clamp((turn(a) / PI) * 399, 1, 398), clamp((1 - h / 246) * 261, 1, 260)],
    band = ({ h0, h1, r0, r1 = r0, nu = 2, nv = 36, bulge = 0, matte = true, name = 'weave' }) => main.push(cloth({ name, cut: false, nu, nv, P: (u, v) => at(mix(h0, h1, u), -v * 2 * PI, mix(r0, r1, u) + bulge * sin(PI * u)), bone: all('head'), art: (x, y, z, n, as, i) => { const j = Math.floor(i / (nv + 1)) / nu; return one('hood', hoodArt(mix(h0, h1, j), ((i % (nv + 1)) / nv) * 2 * PI), { shine: matte ? MATTE : 0 }); } }));
  band({ h0: 243, h1: 199, r0: 105, r1: 103, bulge: 2, nu: 3 });
  band({ h0: 92, h1: 27, r0: 101, r1: 102, bulge: 1.5, nu: 3 });
  band({ h0: 183, h1: 158, r0: 107.5, nu: 1, name: 'belt' });
  band({ h0: 30, h1: -2, r0: 104, r1: 109, nu: 2, matte: false, name: 'band' });
  const ring = (h, r, wob = 0, k = 0, n = 36, a0 = 0, a1 = 2 * PI) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return at(h + wob * sin(a * 5 + k), a, r + 1.6 * sin(a * 9 + k * 2) * (wob ? 1 : 0)); });
  rope({ pts: ring(244, 106), r: 7.5, bone: 'head', lay: 0.8 });
  for (const [h, r, w, k, t] of [[199, 104, 1.4, 1, 3.6], [205, 103, 1.6, 4, 3.6], [90, 102, 1.6, 2, 3.6], [84, 103, 1.4, 5, 3.6]]) withy({ pts: ring(h, r, w, k), r: t, bone: 'head', seed: k });
  // and a broken one half way, open before him and behind
  for (const [a0, a1, k] of [[9, 168, 1], [192, 351, 3]]) withy({ pts: ring(123, 103, 3, k, 16, a0 * D, a1 * D), r: Array.from({ length: 17 }, (_, i) => 3.4 - 1.6 * max(0, abs(i - 8) - 6) / 2), bone: 'head', seed: k });
  for (let i = 0; i < 18; i++) {
    const a = i * 20 * D, b = a + 0.02 * sin(i * 7), l = 264 + 5 * sin(i * 2.7);
    withy({ pts: [at(82, a, 98), at(120, b, 100), at(160, a, 102), at(206, b, 99)], r: 4.6, bone: 'head', seed: i });
    withy({ pts: [at(228, a, 107), at(246, a, 109), at(l, a, 111), at(l + 0.4, a, 111)], r: [4.6, 4.6, 4.3, 0.2], bone: 'head', seed: i + 5 });
  }
  main.push(cloth({ name: 'floor', cut: false, nu: 1, nv: 18, out: -1, P: (u, v) => at(8, v * 2 * PI, 6 + 98 * u), bone: all('head'), art: () => one('front', [505, 446], { shine: MATTE }) }));
  // the point of gold before his throat
  main.push(bar({ name: 'point', n: 4, pts: [at(38, 0, 104), at(20, 0, 107), at(10, 0, 110), at(-16, 0, 113)], r: [0.5, 9, 13, 0.4], bone: 'head', art: (x, y, z, n, as) => one('front', [as.f[0], clamp(mix(392, 436, (y - 384) / 56), 394, 434)]) }));
  // its lid: the half that is seen from before him, and the same again behind
  main.push(cloth({ name: 'lid', cut: false, nu: 5, nv: 30, out: 1, P: (u, v) => { const r = 101 * mix(0.02, 1, u); return at(246 + 52 * (1 - u * u) * (0.75 + 0.25 * (1 - u)), v * 2 * PI, r); }, bone: all('lid'), art: (x, y, z, n, as, i) => { const u = Math.floor(i / 31) / 5, a = fold(((i % 31) / 30) * 2 * PI, -PI / 3, PI / 3); return one('front', [C + 97 * max(u, 0.12) * sin(a), 128 + 12 * u * u + 27 * u * cos(a)], { shine: MATTE }); } }));
  rope({ pts: [[-34, 118, 1374], [-33, 100, 1380], [-24, 86, 1385], [-9, 78, 1388], [9, 78, 1388], [24, 86, 1385], [33, 100, 1380], [35, 118, 1374]], r: 5.5, bone: 'lid', fine: 2, lay: 1.2 });
  // the fire in it: apples and pears, as they are painted
  const inside = (c, r, hue, sy = 1) => glow.push(lathe({ name: 'ember', o: [c[0], c[1] - r * sy, c[2]], dir: [0, 1, 0.1], n: 10, bone: 'head', profile: Array.from({ length: 6 }, (_, i) => { const t = (i / 5) * PI; return [r * sy * (1 - cos(t)), r * sin(t)]; }), art: (x, y, z) => { const q = (x - c[0]) / r, w = (z - c[2]) / r, e = (y - c[1]) / r, a = fold(atan2(q, w), -PI / 2, PI / 2); return one('fire', [hue * 80 + 40 + 36 * clamp((a / PI) * 2, -1, 1), 40 + 36 * clamp(e, -1, 1)]); } }));
  const E = (h, a, r) => at(h, a * D, r);
  inside(E(126, -38, 66), 30, 1);
  inside(E(100, -14, 66), 30, 0);
  inside(E(122, 26, 62), 35, 2);
  inside(E(98, 52, 66), 29, 1);
  inside(E(94, -62, 64), 30, 0);
  inside(E(92, 16, 66), 28, 1);
  inside(E(132, -4, 34), 33, 0);
  inside(E(100, 96, 66), 31, 2);
  inside(E(118, 128, 62), 32, 0);
  inside(E(126, 80, 56), 31, 1);
  inside(E(108, 180, 62), 33, 1);
  inside(E(100, 212, 66), 31, 0);
  inside(E(102, 262, 64), 32, 0);
  inside(E(96, 236, 60), 27, 1);

  /* ---------- the basket on his back: down it, and round it from his left by way of behind ---------- */
  const PX = (y) => line([[372, 150], [404, 145], [688, 107]], y), PZ = (y) => line([[372, 116], [404, 112], [688, 82]], y), zc = (y) => 1050 - (8 * (y - 372)) / 316, sack = (y, a, o = 0) => [(PX(y) + o) * cos(a), y, zc(y) - (PZ(y) + o) * sin(a)];
  main.push(cloth({ name: 'sack', cut: false, nu: 7, nv: 40, out: -1, P: (u, v) => sack(mix(388, 680, u), v * 2 * PI, 1.5 * sin(PI * u)), bone: all('pack'), art: (x, y, z, n, as, i) => one('sack', [clamp((fold(((i % 41) / 40) * 2 * PI, 0, PI) / PI) * 479, 1, 478), ((y - 372) / 316) * 339], { shine: MATTE }) }));
  const oval = (y, o, n = 40, f = () => 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 * PI; return sack(y + f(a), a, o); });
  rope({ pts: oval(384, 2), r: 12.5, n: 8, bone: 'pack', lay: 0.45, name: 'rim' });
  rope({ pts: oval(678, 0), r: 9.5, n: 7, bone: 'pack', lay: 0.5, name: 'rim' });
  main.push(cloth({ name: 'floor', cut: false, nu: 1, nv: 20, out: 1, P: (u, v) => { const p = sack(500, v * 2 * PI, -2); u = mix(0.03, 1, u); return [p[0] * u, 500, mix(zc(500), p[2], u)]; }, bone: all('pack'), art: (x, y, z) => one('sack', [100 + x * 0.6, 290 + (z - 1050) * 0.45], { shine: MATTE }) }), cloth({ name: 'foot', cut: false, nu: 1, nv: 20, out: -1, P: (u, v) => { const p = sack(680, v * 2 * PI, -2); u = mix(0.03, 1, u); return [p[0] * u, 680, mix(zc(680), p[2], u)]; }, bone: all('pack'), art: (x, y, z) => one('sack', [100 + x * 0.6, 290 + (z - 1050) * 0.45], { shine: MATTE }) }));
  // rope round it, tied behind
  rope({ pts: oval(452, 7, 40, (a) => 57 * max(0, sin(a)) ** 1.5), r: 5.6, bone: 'pack' });
  rope({ pts: [[10, 500, 931], [16, 516, 924], [2, 526, 922], [-14, 516, 924], [-8, 500, 930], [6, 498, 922], [10, 514, 916], [-4, 522, 918]], r: 6, bone: 'pack', fine: 2 });
  for (const P of [[[4, 514, 926], [20, 526, 922], [30, 548, 926], [33, 578, 932], [35, 606, 936]], [[-6, 514, 926], [-16, 532, 922], [-24, 556, 926], [-26, 584, 932], [-29, 610, 936]]]) {
    rope({ pts: P, r: 5.6, bone: (t) => two('pack', 'tie', step(0, 0.35, t)), fine: 2 });
    const e = P.at(-1); for (const [dx, dz] of [[-6, 0], [0, 4], [6, 0], [1, -4]]) withy({ pts: [e, [e[0] + dx, e[1] + 9, e[2] + dz], [e[0] + dx * 1.5, e[1] + 20, e[2] + dz * 1.3]], r: [3.4, 2.6, 0.4], n: 3, bone: 'tie', seed: dx });
  }
  /* ---------- and what he has gathered in it ---------- */
  // the painted cheek of it, all the way round
  const cheek = (x, z, view) => { const a = view === 'side' ? atan2(z, x) : view === 'back' ? atan2(-x, -z) : atan2(x, z); return sin(fold(a, -PI / 2, PI / 2)) * min(1, hypot(x, z) / 12); };
  const apple = (c, r, view, [px, py, pr], lean = [0.15, 1, 0.1]) => {
    main.push(lathe({ name: 'apple', o: c.map((v, k) => v - unit(lean)[k] * r * 0.9), dir: lean, n: 11, bone: 'heap', profile: [[0.1, 0], [0.02, 0.24], [0.1, 0.52], [0.36, 0.84], [0.78, 1], [1.2, 0.93], [1.58, 0.62], [1.74, 0.2]].map(([a, b]) => [a * r, b * r]), art: (x, y, z) => one(view, [px + pr * 0.86 * cheek(x - c[0], z - c[2], view), py + ((pr * 0.86) / r) * clamp(y - c[1], -r, r)], { shine: RAW }) }));
    withy({ pts: [c.map((v, k) => v - unit(lean)[k] * r * 0.8), c.map((v, k) => v - unit(lean)[k] * r * 1.12 + [2, 0, 1][k]), c.map((v, k) => v - unit(lean)[k] * r * 1.42 + [7, 0, 3][k])], r: [1.8, 1.8, 2.4], n: 3, bone: 'heap', seed: r });
  };
  apple([32, 334, 1072], 34, 'side', [1072, 336, 30]);
  apple([72, 364, 1108], 31, 'side', [1107, 364, 26], [-0.25, 1, 0.15]);
  apple([92, 354, 1138], 30, 'side', [1142, 352, 24], [-0.3, 1, -0.25]);
  apple([-92, 362, 1034], 32, 'back', [1976, 362, 27], [-0.3, 1, -0.1]);
  apple([28, 366, 992], 33, 'back', [1858, 364, 26], [0.2, 1, 0.15]);
  apple([92, 374, 1062], 26, 'side', [1050, 370, 18]);
  apple([-22, 350, 1106], 30, 'side', [1076, 354, 20], [0.2, 1, -0.2]);
  apple([-106, 368, 1104], 29, 'front', [388, 372, 20], [0.2, 1, 0.1]);
  apple([84, 368, 968], 23, 'side', [974, 366, 14]);
  apple([-48, 372, 1138], 27, 'side', [1142, 352, 22]);
  const pear = (c, lean, view, px, sgn) => {
    const L = unit(lean), S0 = c.map((v, k) => v - L[k] * 44);
    main.push(lathe({ name: 'pear', o: S0, dir: lean, n: 12, bone: 'heap', profile: [[0, 0], [1, 7], [8, 13], [22, 18], [38, 27], [54, 35], [68, 34], [80, 22], [84, 6]], art: (x, y, z) => one(view, [px + 0.84 * hypot(x - c[0], z - c[2]) * cheek(x - c[0], z - c[2], view), clamp(y, 318, 366)], { shine: RAW }) }));
    withy({ pts: [S0, S0.map((v, k) => v - L[k] * 12 + [0, 0, -3][k]), S0.map((v, k) => v - L[k] * 28 + [3, 0, -8][k])], r: [2.4, 2, 2.8], n: 4, bone: 'heap', seed: 3 });
    return S0;
  };
  const P1 = pear([104, 350, 1016], [-0.12, 1, 0.22], 'back', 1922, -1), P2 = pear([-40, 348, 1002], [0.1, 1, 0.08], 'back', 1922, -1);
  const leafy = (p, dir, up, size) => main.push(leaf({ at: p, dir, up, size, bone: 'heap' }));
  leafy([P1[0] + 4, P1[1] - 18, P1[2] - 8], [0.55, 0.45, -0.75], [0.5, -0.4, -0.3], 48);
  leafy([88, 372, 1118], [0.75, 0.75, -0.05], [0.8, -0.6, 0.1], 44);
  leafy([128, 372, 968], [0.7, 0.6, -0.6], [0.6, -0.3, -0.7], 40);
  leafy([P2[0] - 4, P2[1] - 14, P2[2]], [-0.8, 0.2, -0.5], [-0.2, -0.9, -0.4], 38);

  /* ---------- trunk: a breast of porcelain, broken open under the ribs; what is in it; gold about his waist ---------- */
  const chest = loft([[418, 0, 66, 1176, 1284], [440, 0, 100, 1160, 1306], [480, 0, 117, 1150, 1320], [540, 0, 118, 1148, 1333], [590, 0, 113, 1152, 1335], [622, 0, 104, 1168, 1324], [644, 0, 90, 1190, 1304], [660, 0, 76, 1205, 1290]], { fat: 2.2, soft: 6 }),
    hollow = (x, y) => y - line([[-112, 652], [-84, 640], [-66, 612], [-44, 590], [-14, 578], [18, 577], [40, 588], [58, 606], [72, 612], [86, 630], [112, 652]], x),
    skin0 = (x, y) => two('hips', 'torso', step(738, 660, y));
  add({ name: 'chest', box: [-126, 126, 424, 662, 1140, 1344], cell: 5, tris: 1500, skin: 'torso', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -112, 110), clamp(y, 440, 646)], s: [clamp(z, 1150, 1330), clamp(y, 440, 646)], b: [1310 - 0.5 * abs(x), clamp(y, 500, 640)], bv: 'side' }),
    prims: [form((x, y, z) => { const q = abs(x), d = chest(q, y, z) + 9 * step(0.34, 0.14, lum('front', C + clamp(x, -112, 110), y)) * step(1262, 1290, z) * step(500, 520, y) * step(-30, 10, x); return max(smax(d, z > 1222 ? hollow(x, y) : -99, 5), -(chest(q, y, z) + 15) * step(560, 580, y) - 99 * step(580, 560, y), 426 - y, y - 660); })] });
  const belly = loft([[556, 0, 74, 1182, 1282], [600, 0, 84, 1180, 1300], [640, 0, 84, 1180, 1298], [680, 0, 82, 1178, 1292], [720, 0, 90, 1170, 1294], [760, 0, 100, 1155, 1296]], { fat: 2.2, soft: 6 });
  add({ name: 'belly', box: [-106, 106, 560, 760, 1150, 1312], cell: 5, tris: 900, skin: skin0, art: (x, y, z, n, as) => ({ f: [as.f[0], clamp(y, 586, 712)], s: [clamp(z, 1232, 1288), clamp(y, 650, 706)], b: [C + 0.6 * x, 640], bv: 'front' }), prims: [form((x, y, z) => { const c = lum('front', C + x, clamp(y, 590, 712)); return max(belly(abs(x), y, z) + 13 * step(0.34, 0.1, c) * step(1240, 1270, z) * step(740, 700, y), 562 - y, y - 758); })] });
  const neck = loft([[384, 0, 74, 1218, 1370], [410, 0, 72, 1212, 1356], [440, 0, 84, 1196, 1330], [472, 0, 96, 1186, 1318]], { soft: 5 });
  add({ name: 'neck', box: [-100, 100, 392, 470, 1180, 1376], cell: 6, tris: 300, skin: (x, y) => two('torso', 'head', step(430, 398, y)), art: (x, y) => one('front', [500 + x * 0.35, 444], { shine: MATTE }), prims: [form((x, y, z) => max(neck(abs(x), y, z), 393 - y, y - 468))] });

  /* ---------- his shawl: over his right shoulder and arm, and what is left of it over his left ---------- */
  const S0 = rig.arm[0], E0 = rig.arm[1], armAt = (y) => [0, 1, 2].map((k) => mix(S0[k], E0[k], (y - S0[1]) / (E0[1] - S0[1]))),
    arm = (x, y, z) => { const c = armAt(clamp(y, 440, 640)); return min(ball(S0[0], S0[1] - 4, S0[2], 46, 48, 50)(abs(x), y, z), (hypot((abs(x) - c[0]) / 39, (z - c[2]) / 43) - 1) * 38); },
    body = (x, y, z) => { const a = chest(abs(x), max(y, 422), z) - 4, b = x < 0 && y > 415 ? arm(x, y, z) : 99, c = neck(abs(x), clamp(y, 388, 470), z) - 6, k = 34, m = min(a, c), h = max(k - abs(m - b), 0) / k; return min(m, b) - h * h * k * 0.25; },
    cast = (x, y, dir, z0 = 1222) => { let z = z0 + dir * 150; for (let i = 0; i < 60; i++) { const d = body(x, y, z); if (d < 0.6) return z; z -= dir * max(1, d * 0.7); if ((z - z0) * dir < 0) return z0; } return z0; },
    shoulder = (x, y) => { const k = step(112, 168, -x), l = step(455, 505, y), r = step(590, 650, y) * step(188, 165, -x) * step(70, 95, -x); return { torso: (1 - k) * (1 - r), shR: k * (1 - l) * (1 - r), uaR: k * l * (1 - r), rag: r }; };
  {
    const top = (x) => line([[-262, 520], [-215, 470], [-182, 425], [-150, 408], [-118, 398], [-98, 399], [-80, 428], [-50, 452], [0, 463], [60, 449], [92, 428], [112, 397], [152, 400]], x), drape = (x, y) => { const Y = min(y, 600), z = cast(x, Y, 1); return z + 6 + 16 * step(470, 520, y) * step(-150, -90, x) * step(120, 60, x) + 13 * (lum('shawlF', C + x, y) - 0.2) * step(1, 0, 0); };
    main.push(cloth({ name: 'shawl', nu: 17, nv: 26, P: (u, v) => { const x = mix(-262, 152, v), y = mix(top(x), 697, u); return [x, y, drape(x, y)]; }, bone: (u, v) => { const x = mix(-262, 152, v); return shoulder(x, mix(top(x), 697, u)); }, art: (x, y, z, n, as) => one('shawlF', as.f) }));
    main.push(cloth({ name: 'shawl', nu: 14, nv: 9, out: -1, P: (u, v) => { const x = mix(-262, -112, v), y = mix(max(404, top(x)), 697, u); return [x, y, cast(x, min(y, 600), -1) - 6]; }, bone: (u, v) => { const x = mix(-262, -112, v); return shoulder(x, mix(max(404, top(x)), 697, u)); }, art: (x, y, z, n, as) => one('shawlB', as.b) }));
    for (const s of SIDES) main.push(cloth({ name: 'shawl', nu: 9, nv: 11, out: -s, P: (u, v) => { const z = mix(1132, 1284, v), t = line([[1132, 424], [1150, 402], [1190, 384], [1240, 396], [1284, 440]], z), y = mix(t, 616, u), q = 66 + 84 * (1 - (1 - clamp((y - t) / 62)) ** 2); return [s * (q + (u < 0 ? u * 200 : 0)), y, z]; }, bone: all('torso'), art: (x, y, z, n, as) => (abs(n[0]) < 0.42 && z > 1225 ? one('shawlF', [C - 70 + 0.2 * (z - 1200), 505 + 0.1 * (y - 400)]) : one('shawlS', as.s)) }));
  }

  /* ---------- straps ---------- */
  const awayT = (p) => [p[0], 0, (p[2] - 1225) * 1.1], up = (p) => [p[0] * 0.9, -90, (p[2] - 1225) * 0.8], hold = (a, b) => (t) => two('head', 'torso', step(a, b, t));
  strap({ pts: [[73, 352, 1357], [78, 376, 1352], [86, 410, 1342], [95, 446, 1328], [103, 480, 1318]], w: 11, out: (p) => [p[0], -20, 60], bone: hold(0.1, 0.75) });
  strap({ pts: [[103, 474, 1318], [110, 505, 1310], [116, 545, 1296], [122, 578, 1270], [124, 600, 1232], [122, 618, 1190], [112, 634, 1150], [92, 646, 1128]], w: 12, out: awayT, bone: (t) => two('torso', 'pack', step(0.75, 1, t)), ends: 1 });
  strap({ pts: [[104, 338, 1302], [112, 362, 1288], [121, 386, 1268], [124, 398, 1258]], w: 10, out: awayT, bone: hold(0, 0.9) });
  strap({ pts: [[104, 480, 1320], [112, 446, 1312], [120, 418, 1290], [124, 396, 1262], [126, 384, 1228], [124, 376, 1190], [124, 374, 1158]], w: 10, out: (p) => [p[0], -70 * step(1300, 1250, p[2]), (p[2] - 1225) * 1.1], bone: (t) => two('torso', 'pack', step(0.8, 1, t)), ends: 1 });
  strap({ pts: [[-104, 340, 1302], [-112, 368, 1288], [-119, 398, 1262], [-122, 392, 1220], [-124, 382, 1180], [-124, 374, 1156]], w: 9, out: up, bone: (t) => ({ head: 1 - step(0, 0.4, t), torso: step(0, 0.4, t) - step(0.8, 1, t), pack: step(0.8, 1, t) }), ends: -1 });
  for (const s of SIDES) strap({ pts: [[s * 111, 228, 1356], [s * 112, 256, 1318], [s * 118, 296, 1270], [s * 126, 334, 1220], [s * 134, 368, 1168]], w: 6.5, out: (p) => [p[0], -30, 0], bone: (t) => two('head', 'pack', step(0.2, 1, t)), ends: s });
  const buckle = (c, w, h, face, bone, lean = 0) => { const f = unit(face), a = unit(cross([0, -1, 0], f)), b = cross(f, a), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const X = i * w * cos(lean) - j * h * sin(lean), Y = i * w * sin(lean) + j * h * cos(lean); return c.map((v, k) => v + a[k] * X + b[k] * Y); }); main.push(bar({ name: 'buckle', close: true, pts: Q, r: 3.2, n: 4, bone, art: (x, y, z, n) => one('gilt', [55 + 40 * n[0], 14 * n[1]], { shine: 0.4 }) })); };
  buckle([105, 476, 1324], 14, 17, [0.6, 0, 0.8], 'torso', 0.15);
  buckle([128, 396, 1264], 13, 15, [0.9, -0.4, 0.4], 'torso', 0.4);
  for (const s of SIDES) buckle([s * 113, 226, 1360], 10, 11, [s, -0.1, 0], 'head', 0.2);

  /* ---------- his kilt ---------- */
  const W = [[690, 96], [740, 112], [800, 134], [850, 150], [900, 159], [1000, 174], [1100, 195], [1290, 236]], F0 = [[690, 82], [760, 98], [850, 104], [1290, 104]], B0 = [[690, 78], [740, 87], [850, 106], [950, 116], [1050, 122], [1150, 134], [1290, 146]], Z = 1217,
    skirt = (a, y, off = 0) => { const c = cos(a), wide = line(W, y) * (sin(a) < 0 ? 0.95 : 1), e = off + 0.03 * wide * sin(a * 12 + y * 0.004) * step(780, 900, y), q = (v) => Math.sign(v) * abs(v) ** 0.78; return [q(sin(a)) * (wide + e) * 0.97, y, Z + q(c) * (line(c > 0 ? F0 : B0, y) + e)]; },
    hung = (a, y) => { const h = step(710, 810, y), q = abs(atan2(sin(a), cos(a))), f = 0.55 * step(0.6, 0.2, q), b = step(1.95, 2.5, q) * (1 - 0.45 * step(0.3, 0.9, abs(sin(a)))); return { hips: 1 - h, front: h * f, back: h * b, ['sk' + (sin(a) < 0 ? 'R' : 'L')]: h * (1 - f - b) }; };
  for (const s of SIDES) main.push(cloth({ name: 'flap', nu: 18, nv: 14, out: s, P: (u, v) => skirt(s * mix(0.12, 2.15, v), 702 + 542 * u), bone: (u, v) => hung(s * mix(0.12, 2.15, v), 702 + 542 * u), art: (x, y, z, nn, as) => ({ f: as.f, view: 'skirtF', s: as.s, sv: 'skirtS', b: as.b, bv: 'skirtB' }) }));
  main.push(cloth({ name: 'back', nu: 18, nv: 18, out: 1, P: (u, v) => skirt(mix(1.9, 2 * PI - 1.9, v), 702 + 582 * u, 4), bone: (u, v) => hung(mix(1.9, 2 * PI - 1.9, v), 702 + 582 * u), art: (x, y, z, n, as) => ({ f: as.b, view: 'skirtB', s: abs(n[0]) > 0.8 ? as.s : as.b, sv: abs(n[0]) > 0.8 ? 'skirtS' : 'skirtB', b: as.b, bv: 'skirtB' }) }));
  main.push(cloth({ name: 'tabard', nu: 18, nv: 9, P: (u, v) => { const y = 738 + 536 * u, x = mix(-75, 91, v), w = line(W, min(y, 900)); return [x, y, Z + line(F0, y) * (1 - abs(x / w) ** 2.56) ** 0.39 + 9 + 6 * sin(v * 11 + 1.5 * sin(u * 4)) * step(0.05, 0.4, u)]; }, bone: (u) => two('hips', 'front', step(0.02, 0.24, u)), art: (x, y, z, n, as) => one('tabard', as.f) }));
  main.push(cloth({ name: 'sash', nu: 4, nv: 36, out: 1, P: (u, v) => { const a = v * 2 * PI, y = 694 + 88 * u, p = skirt(a, 730, 14 + 6 * sin(a * 7 + 2) * u); return [p[0] * mix(0.86, 1, clamp(u * 2.4)), y, Z + (p[2] - Z) * mix(0.86, 1, clamp(u * 2.4))]; }, bone: all('hips'), art: (x, y, z, n, as) => ({ f: as.f, view: 'sashF', s: as.s, sv: 'sashS', b: as.b, bv: 'sashB' }) }));
  const round = (f, off) => Array.from({ length: 37 }, (_, i) => { const a = (i / 36) * 2 * PI, y = f(a), p = skirt(a, y, off); return p; });
  strap({ name: 'belt', pts: round((a) => 735 + 4 * cos(a), 9), fine: 1, w: 9.5, out: (p) => [p[0], 0, p[2] - Z], bone: all('hips'), ends: 1 });
  strap({ name: 'belt', pts: round((a) => 767 + 34 * sin(a), 15), fine: 1, w: 9.5, out: (p) => [p[0], 0, p[2] - Z], bone: all('hips'), ends: 1 });
  buckle([54, 785, Z + 114], 13, 12, [0.2, 0, 1], 'hips', 0.2);
  strap({ name: 'end', pts: [[46, 776, Z + 118], [43, 820, Z + 120], [41, 870, Z + 121], [40, 910, Z + 121], [40, 948, Z + 119]], fine: 1, w: 9, out: () => [0, 0, 1], bone: (t) => two('hips', 'front', step(0, 0.4, t)), art: (x, y, z, n, as) => one('front', [clamp(as.f[0], 533, 549), clamp(y, 800, 946)], { shine: y > 926 ? 0 : MATTE }), ends: -1 });
  add({ name: 'pouch', box: [108, 188, 746, 862, 1154, 1256], cell: 4.2, tris: 420, skin: () => two('hips', 'skL', 0.35), art: (x, y, z, n, as) => ({ f: [clamp(as.f[0], 612, 680), clamp(y, 760, 850)], s: [1166 + 0.45 * (z - 1160), clamp(y, 762, 850)], b: [clamp(as.b[0], 1712, 1758), clamp(y, 762, 850)] }),
    prims: [form((x, y, z) => { const m = line([[750, 142], [810, 152], [858, 156]], y), w = line([[750, 17], [800, 24], [858, 25]], y), d = [abs(x - m) - w + 8, abs(y - 806) - 50 + 8, abs(z - 1204) - 43 + 8], flap = max(y - 806 + 0.006 * (z - 1204) ** 2, 754 - y); return hypot(...d.map((v) => max(0, v))) + min(0, max(...d)) - 8 - 4 * step(3, -3, flap) * step(m - 6, m + 6, x); })] });

  /* ---------- legs ---------- */
  const thigh = loft([[836, 92, 30, 1186, 1262], [900, 98, 36, 1178, 1282], [950, 102, 38, 1180, 1286], [1010, 105, 35.5, 1186, 1283], [1050, 109, 38, 1187, 1284], [1085, 110, 40, 1186, 1284]], { fat: 2.15 }),
    shin = loft([[1118, 111, 37, 1186, 1272], [1150, 112, 39, 1176, 1268], [1195, 113.5, 40.5, 1161, 1256], [1230, 115, 36, 1163, 1246], [1265, 117.5, 28.5, 1165, 1237], [1300, 119.5, 24.5, 1163, 1229], [1335, 120, 25.5, 1159, 1225], [1365, 120, 32, 1156, 1226], [1386, 120, 34, 1154, 1228]], { fat: 2.1, keel: 3, kw: 12 }),
    knee = [1236, 1108];
  for (const s of SIDES) {
    const n = LR(s);
    add({ name: 'thigh', side: s, box: [44, 154, 838, 1098, 1160, 1298], cell: 5.2, tris: 520, skin: 'th' + n, art: (x, y, z, nn, as) => { const Y = y < 1000 ? fold(y, 1000, 1062) : y; return { f: [as.f[0], Y], s: [fold(z, 1246, 1280), max(1034, y < 1034 ? fold(y, 1034, 1076) : y)], b: [B + 103, clamp(fold(y, 1030, 1056), 1030, 1056)] }; }, prims: [form((q, y, z) => { const c = clamp(abs(q - 109) / 38), hem = z > 1240 ? mix(1092, 1070 + 24 * c * c, step(1240, 1262, z)) : mix(1092, 1052 + 22 * c * c, step(1226, 1200, z)); return max(thigh(q, y, z), 842 - y, (y - hem) * 0.8); }, { side: s })] });
    add({ name: 'kneecap', side: s, box: [76, 146, 1072, 1154, 1226, 1300], cell: 3.6, tris: 280, skin: () => two('th' + n, 'sn' + n, 0.5), art: (x, y, z, nn, as) => ({ f: [as.f[0], clamp(y, 1082, 1138)], s: [clamp(z, 1260, 1284), clamp(y, 1088, 1140)] }), prims: [form((q, y, z) => max((hypot((q - 111) / 27, (y - 1111) / 33, max(0, z - 1262) / 26) - 1) * 26, 1240 - z), { side: s })] });
    main.push(lathe({ name: 'knee', o: [s * 72, knee[1], knee[0]], dir: [s, 0, 0], n: 14, bone: 'sn' + n, profile: [[0, 0], [0, 25], [16, 27], [18, 22], [25, 22], [27, 27], [50, 27], [52, 22], [58, 22], [60, 27], [76, 25], [77, 0]], art: (x, y, z, nn) => (abs(nn[0]) > 0.7 ? one('side', [z, y - 1], { tag: 1 }) : one('back', [B + clamp(abs(x), 78, 136), clamp(y + 4, 1090, 1138)])) }));
    add({ name: 'shin', side: s, box: [68, 160, 1112, 1396, 1146, 1282], cell: 4.4, tris: 860, skin: 'sn' + n, art: (x, y, z, nn, as) => ({ f: as.f, s: [z, y < 1200 && z < 1240 ? fold(y, 1200, 1236) : y], b: [B - x, y] }), prims: [form((q, y, z) => { const c = clamp(abs(q - 111) / 39), top = 1128 + 27 * (1 - c * c) * max(step(1240, 1256, z), step(1210, 1190, z)), hem = 1390 - 13 * (1 - clamp(abs(q - 120) / 33) ** 2) * step(1195, 1215, z); return max(shin(q, y, z) + 8 * step(0.3, 0.1, lum(z < 1200 ? 'back' : 'front', z < 1200 ? B - s * q : C + s * q, y)) * step(1200, 1212, y) * step(1300, 1285, y) * step(24, 34, abs(z - 1205)), top - y, y - hem); }, { side: s })] });
    main.push(lathe({ name: 'ankle', o: [s * 93, 1400, 1182], dir: [s, 0, 0], n: 12, bone: 'ft' + n, profile: [[0, 0], [0, 12], [2, 20], [12, 20], [14, 16], [38, 16], [40, 20], [50, 20], [52, 12], [53, 0]], art: (x, y, z, nn) => (abs(nn[0]) > 0.7 ? one('side', [z, y], { tag: 1 }) : one('back', [B + clamp(abs(x), 100, 134), clamp(y, 1391, 1404)])) }));
    main.push(foot({ s, e: 0.92, turn: 0.2, tris: 640, heel: 43, ball: 11, high: [[-60, 44], [-40, 60], [0, 72], [36, 80], [60, 72], [90, 56], [118, 42], [140, 32]], art: (x, y, z, nn, as) => (nn[1] < -0.75 ? one('stone', [clamp((x - s * 100) * 0.8, -60, 60), clamp((z - 1200) * 0.5, -60, 60)]) : { f: [as.f[0], clamp(y, 1392, 1464)], s: [z, max(y, 1402)], b: [B - x, max(y, 1412)] }) }));
  }

  /* ---------- arms: the left one is bare to the shoulder, and the right as it is ---------- */
  const foreR = (y) => line([[8, 27], [26, 35], [60, 34], [100, 28], [140, 23.5], [172, 22.5], [196, 26]], y);
  for (const s of SIDES) {
    const n = LR(s), bare = (x, y, z, nn, p) => ({ f: [C + abs(x), y], s: p.s, b: [B - abs(x), y] });
    add({ name: 'shoulder', side: s, box: [120, 214, 412, 520, 1170, 1274], cell: 4.6, tris: 420, skin: 'sh' + n, art: (x, y, z, nn, p) => ({ f: [C + clamp(abs(x), 158, 194), clamp(y, 440, 500)], s: [z, clamp(y, 424, 508)], b: [B - clamp(abs(x), 146, 198), y] }), prims: [form((q, y, z) => ball(167 + 0.12 * (y - 464), 462, 1224, 34, 48, 44)(q, y, z), { side: s })] });
    main.push(lathe({ name: 'socket', o: [s * 160, 494, 1216], dir: [s * 0.38, 0.9, -0.2], n: 10, bone: 'ua' + n, profile: [[0, 20], [24, 22], [40, 18]], art: (x, y, z, nn) => one('iron', [35 + 30 * nn[0], 16 * nn[2]]) }));
    add({ name: 'upper', side: s, box: [140, 290, 486, 660, 1130, 1270], cell: 4.4, tris: 560, skin: 'ua' + n, art: bare, prims: [along('ua' + n, (x, y, z) => { const r = line([[36, 28], [60, 30], [100, 28], [140, 26], [168, 30], [182, 30]], y); return max((hypot(x / r, z / (r * 1.1)) - 1) * r, 42 - y + 0.25 * abs(x), y - 180 + 16 * bump(x, 18) * step(-4, 12, z)); })] });
    main.push(lathe({ name: 'elbow', o: [s * 211, 650, 1180], dir: [s * 0.92, -0.38, 0], n: 14, bone: 'la' + n, profile: [[0, 0], [0, 23], [14, 25], [16, 20], [22, 20], [24, 25], [40, 25], [42, 20], [48, 20], [50, 25], [64, 23], [64, 0]], art: (x, y, z, nn) => (abs(nn[0]) > 0.75 ? one('side', [clamp(z, 1162, 1202), clamp(y, 618, 650)], { tag: 1 }) : one('front', [C + clamp(abs(x), 218, 262), clamp(y, 626, 652)])) }));
    add({ name: 'fore', side: s, box: [212, 366, 640, 824, 1130, 1300], cell: 4.2, tris: 760, skin: 'la' + n, prims: [along('la' + n, (x, y, z) => { const r = foreR(y); return max((hypot(x / r, z / (r * 1.05)) - 1) * r, 14 - y + 13 * bump(x, 16), y - 196 + 8 * bump(x, 18) * step(0, 14, z)); })] });
    main.push(lathe({ name: 'wrist', o: [s * 326, 794, 1252], dir: [s * 0.45, 0.85, 0.34], n: 10, bone: 'ha' + n, profile: [[0, 16], [8, 20], [16, 19], [24, 20], [32, 16]], art: (x, y, z, nn) => one('side', [1258 + 16 * nn[2], 818 + 8 * nn[1]]) }));
    main.push(hand({ s, back: [[832, 1240, 1288], [850, 1242, 1300], [872, 1244, 1305], [890, 1246, 1306], [925, 1250, 1312]], mid: [1272, 866], palm: ['stone', 0, 0], k: 1.0, cell: 2.8, tris: 820, flat: 0.3, deep: -8, within: 70 }));
  }

  /* ---------- his scythe, 3020 to the left of where it is painted ---------- */
  const X = 3020, GZ = rig.gear[2], edgeL = [[2084, 402], [2098, 350], [2125, 300], [2165, 250], [2215, 210], [2270, 185], [2340, 168], [2433, 160], [2437, 175], [2451, 187], [2490, 188], [2490, 232], [2462, 225], [2441, 232], [2428, 248], [2425, 269], [2375, 252], [2368, 243], [2355, 251], [2305, 253], [2297, 246], [2285, 257], [2236, 270], [2232, 265], [2228, 273], [2188, 291], [2140, 325], [2110, 360]],
    edgeR = [[2505, 192], [2535, 198], [2550, 196], [2558, 188], [2600, 209], [2640, 243], [2662, 275], [2630, 256], [2590, 245], [2560, 247], [2549, 253], [2545, 240], [2530, 232], [2505, 234]];
  for (const [P, box, t] of [[edgeL, [2078, 2494, 154, 408], 1000], [edgeR, [2502, 2668, 182, 282], 380]]) {
    const o = outline(P, GZ - 8, GZ + 8, { round: 0.8, bevel: 30 }), low = (x, y) => step(0.3, 0.5, lum('blade', x, y));
    add({ name: 'blade', box: [box[0] - X, box[1] - X, box[2], box[3], GZ - 12, GZ + 12], cell: 3.6, tris: t, skin: 'gear', art: (x, y) => one('blade', [x + X, y], { shine: 0.3 }), prims: [form((x, y, z) => o(x + X, y, z) + 1.6 * (1 - low(x + X, y)))] });
  }
  const mid = (y) => line([[146, 2497], [270, 2496], [375, 2488], [480, 2470], [600, 2454], [720, 2450], [820, 2450], [950, 2464], [1080, 2471], [1180, 2466], [1290, 2448], [1380, 2432], [1460, 2422]], y), thick = (y) => line([[146, 17], [150, 20], [170, 20], [300, 18], [375, 18], [420, 17], [600, 16], [800, 15], [960, 15], [984, 17.5], [1180, 17], [1190, 15.5], [1290, 18], [1340, 24], [1410, 34], [1425, 35], [1440, 29], [1456, 8]], y), px = (x, y, k = 0.92) => [clamp(mid(y) + (x + X - mid(y)) * k, 2384, 2536), clamp(y, 144, 1458)];
  const S1 = [146, 150, 200, 260, 320, 385, 440, 500, 560, 620, 680, 740, 800, 860, 920, 975, 984, 1040, 1100, 1160, 1184, 1190, 1240, 1290, 1340, 1380, 1410, 1425, 1440, 1456];
  main.push(bar({ name: 'shaft', n: 9, pts: S1.map((y) => [mid(y) - X, y, GZ + 3 * sin(y * 0.012)]), r: S1.map(thick), bone: 'gear', art: (x, y) => one('shaft', px(x, y), { shine: y > 384 && y < 1300 ? MATTE : 0 }) }));
  main.push(lathe({ name: 'collar', o: [2498 - X, 166, GZ], dir: [0, 1, 0], n: 14, bone: 'gear', profile: [[0, 20], [0, 27], [9, 28], [13, 23], [30, 22], [80, 22], [84, 27], [94, 28], [98, 22]], art: (x, y) => one('shaft', px(x, y, 0.9), { shine: 0.15 }) }), lathe({ name: 'collar', o: [2489 - X, 360, GZ], dir: [-0.05, 1, 0], n: 12, bone: 'gear', profile: [[0, 19], [4, 23], [12, 24], [18, 23], [20, 18]], art: (x, y) => one('shaft', px(x, y, 0.9), { shine: 0.15 }) }));
  let seed = 3;
  for (const P of [
    [[2470, 262, 14], [2456, 274, 16], [2472, 291, 27], [2500, 301, 28], [2522, 320, 14], [2530, 345, -4], [2521, 372, -18], [2496, 394, -26]],
    [[2512, 280, -18], [2527, 298, 2], [2512, 318, 24], [2480, 338, 28], [2458, 355, 16], [2447, 378, 0], [2456, 402, -16], [2478, 420, -24], [2492, 432, -4], [2466, 440, 18], [2474, 455, 25], [2490, 480, 21], [2498, 510, 5], [2489, 535, -12], [2470, 552, -22]],
    [[2446, 582, -22], [2427, 598, -6], [2419, 630, 8], [2430, 665, 21], [2455, 690, 25], [2470, 710, 18], [2478, 732, 2], [2466, 754, -18]],
    [[2444, 774, -20], [2427, 798, -2], [2430, 835, 14], [2450, 860, 24], [2475, 888, 22], [2487, 915, 6], [2480, 948, -16]],
    [[2458, 1112, -22], [2441, 1146, -4], [2450, 1180, -20]],
    [[2478, 1200, -16], [2493, 1235, 4], [2482, 1265, 19], [2450, 1290, 26], [2420, 1305, 18], [2407, 1322, 2], [2414, 1352, -18]],
    [[2444, 1246, -20], [2424, 1268, -4], [2423, 1290, 14], [2445, 1320, 30], [2466, 1345, 24], [2470, 1372, 2], [2452, 1398, -26]],
  ]) main.push(...briar({ pts: P.map(([x, y, z], i) => [x - X, y, GZ + z, i === 0 || i === P.length - 1 ? 3 : 5]), seed: seed++, bone: 'gear', away: (p) => [p[0] + X - mid(p[1]), 0, p[2] - GZ], thorn: 42, spike: 15, bark: 'bark', horn: 'bark', fine: 2 }));

  /* ---------- only for his shadow ---------- */
  add({ name: 'shade', ghost: true, box: [-130, 130, 70, 440, 1180, 1500], cell: 9, tris: 100, skin: 'head', prims: [form((x, y, z) => { const dy = O[1] - y, dz = z - O[2], h = ct * dy + st * dz, f = -st * dy + ct * dz; return max(hypot(x, f) - 90, 12 - h, h - 236); })] });
  add({ name: 'shade', ghost: true, box: [-160, 160, 310, 700, 930, 1180], cell: 9, tris: 100, skin: 'pack', prims: [form((x, y, z) => max((hypot(x / PX(y), (z - zc(y)) / PZ(y)) - 0.86) * 100, 372 - y, y - 670))] });
  return { main, glow };
}
await sculptLocal(import.meta.url, 'gleaner', make, { shadow: 1600, as: 'boss_gleaner' });
