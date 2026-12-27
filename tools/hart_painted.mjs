// The Dawnhart, after his turnaround (concept-art/mobs/turnarounds/turnaround_04_dawnhart.jpg): a stag of cracked porcelain mended with gold, in blackened
// barding, with rings of light and bells in his antlers. What he was before is tools/hart.mjs, and still stands in for him.
// Run tools/pages.py hart first. Writes js/mesh/foe_hart.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, smin, smax } from './locals.mjs';
import { ball, capsule } from './turnaround.mjs';
import { kit, unit, cross } from './mobkit.mjs';

const exp = Math.exp, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* ---------- a body that lies along z: rows of [z, top, bottom, half its width] ---------- */
const rowsAt = (R) => (z) => {
  if (z <= R[0][0]) return R[0];
  for (let i = 1; i < R.length; i++) if (z < R[i][0]) { // round between them, not straight
    const t = (z - R[i - 1][0]) / (R[i][0] - R[i - 1][0]), a = R[max(0, i - 2)], b = R[i - 1], c = R[i], d = R[min(R.length - 1, i + 1)];
    return b.map((v, k) => { const lo = min(v, c[k]), hi = max(v, c[k]), p = 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t ** 3); return k ? clamp(p, lo - 4, hi + 4) : z; });
  }
  return R.at(-1);
};
const barrel = (R, fat = 2.2) => {
  const at = rowsAt(R), z0 = R[0][0], z1 = R.at(-1)[0];
  return (x, y, z) => {
    const [, t, b, w] = at(clamp(z, z0, z1)), h = (b - t) / 2, c = (b + t) / 2, X = abs(x) / w, Y = abs(y - c) / h, k = (X ** fat + Y ** fat) ** (1 / fat), g = hypot(X / w, Y / h),
      d = g < 1e-6 ? -min(w, h) : ((k * (k - 1)) / g) * 0.8, out = max(z0 - z, z - z1);
    return out > 0 ? hypot(max(d, 0), out) : max(d, out);
  };
};
const TRUNK = [[126, 800, 890, 28], [138, 775, 945, 66], [160, 752, 982, 98], [200, 731, 998, 121], [250, 717, 998, 129], [300, 712, 996, 127], [350, 712, 1000, 125], [400, 716, 1013, 126], [450, 721, 1022, 129], [500, 721, 1028, 131], [550, 714, 1033, 132], [600, 702, 1036, 133], [650, 695, 1038, 132], [700, 705, 1030, 123], [750, 745, 1004, 102], [790, 790, 950, 74], [815, 830, 890, 40]],
  // his neck stands: [y, 0, half its width, back, front]
  NECK = [[500, 0, 50, 742, 840], [540, 0, 57, 722, 842], [600, 0, 64, 684, 843], [650, 0, 73, 652, 842], [700, 0, 86, 618, 844], [760, 0, 103, 565, 843], [820, 0, 117, 525, 836], [880, 0, 126, 505, 820], [940, 0, 126, 510, 795], [1000, 0, 104, 530, 752], [1036, 0, 66, 560, 712]],
  HEAD = [[752, 488, 560, 40], [775, 472, 592, 60], [805, 462, 614, 69], [835, 460, 622, 71], [858, 474, 624, 68], [880, 490, 626, 62], [902, 512, 629, 52], [925, 533, 632, 42], [950, 556, 637, 35.5], [970, 574, 643, 33.5], [984, 588, 642, 29], [993, 600, 630, 19]];
const TINES = {
  // [out, y, z, how thick] from the root to the tip
  beam: [[58, 462, 818, 23], [68, 446, 806, 22], [90, 424, 785, 23], [120, 408, 755, 23], [160, 394, 712, 24], [200, 376, 676, 26], [232, 345, 650, 27], [252, 308, 625, 28], [264, 278, 602, 29]],
  tines: [
    [[72, 440, 812, 20], [80, 415, 845, 17], [81, 388, 878, 14], [78, 350, 895, 11], [71, 306, 880, 2]],
    [[105, 415, 772, 19], [132, 392, 790, 17], [155, 352, 806, 14], [163, 315, 807, 10], [160, 266, 797, 2]],
    [[196, 382, 684, 23], [248, 386, 692, 20], [288, 370, 700, 18], [311, 335, 705, 15], [315, 298, 705, 11], [312, 258, 700, 2]],
    [[256, 288, 612, 26], [261, 245, 612, 20], [255, 200, 616, 17], [241, 158, 621, 13], [218, 126, 628, 8], [186, 98, 633, 2]],
    [[252, 280, 622, 20], [236, 240, 645, 15], [205, 218, 656, 12], [178, 196, 660, 8], [156, 166, 661, 2]],
    [[218, 226, 652, 11], [213, 200, 650, 7], [207, 172, 648, 1.5]],
    [[262, 280, 598, 26], [292, 250, 562, 21], [322, 220, 536, 17], [336, 185, 519, 13], [334, 152, 512, 9], [324, 116, 514, 2]],
    [[290, 262, 570, 16], [301, 232, 528, 11], [298, 198, 503, 2]],
    [[268, 286, 594, 25], [312, 288, 538, 19], [350, 290, 498, 16], [376, 270, 458, 11], [391, 226, 429, 2]],
    [[334, 292, 512, 14], [348, 305, 466, 11], [352, 302, 432, 7], [348, 284, 399, 2]],
  ],
};
const run = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(...sub(P[i], P[i - 1]).slice(0, 3))); return L; };
const horns = [TINES.beam, ...TINES.tines].map((p) => {
  const P = curve(p, 4), L = run(P), m = P.reduce((a, q) => a.map((v, k) => v + q[k] / P.length), [0, 0, 0]), far = max(...P.map((q) => hypot(...sub(q.slice(0, 3), m)) + q[3])),
    near = (x, y, z) => { let b = [1e9]; for (let j = 1; j < P.length; j++) { const u = P[j - 1], v = P[j], e = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], t = clamp(((x - u[0]) * e[0] + (y - u[1]) * e[1] + (z - u[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2)), d = hypot(x - u[0] - e[0] * t, y - u[1] - e[1] * t, z - u[2] - e[2] * t) - mix(u[3], v[3], t); if (d < b[0]) b = [d, j, t]; } return b; }, X = [];
  for (let j = 1; j < P.length; j++) { const e = unit(sub(P[j], P[j - 1]).slice(0, 3)), a = X.at(-1) ?? [0.2, 0.3, 1], k = dot(a, e); X.push(unit(a.map((v, i) => v - e[i] * k))); }
  return { P, L, X, m, far, near };
});
// how far inside a drawn outline a place is, below 0 inside
const inside = (P) => (x, y) => {
  let d = 1e9, on = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[j], [bx, by] = P[i], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
    d = min(d, (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2);
    if (ay > y !== by > y && x < ax + (ex * (y - ay)) / ey) on = !on;
  }
  return on ? -Math.sqrt(d) : Math.sqrt(d);
};
const away = (P) => (x, y) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], ex = P[i][0] - ax, ey = P[i][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); d = min(d, hypot(x - ax - ex * t, y - ay - ey * t)); } return d; };

function make(S) {
  const { form, part, cloth, lathe, bar, one, rig, K } = S, { main, glow, add, stuff, lit, plate } = kit(S), C = rig.front, B = rig.back, gold = stuff('gold', 60), J = Object.fromEntries(Object.entries(rig.bones).map(([k, v]) => [k, v.slice(0, 3)]));
  /* ---------- whose he is, all along him ---------- */
  const along = (P, v) => { const i = P.findIndex(([, a]) => v < a); if (!i) return { [P[0][0]]: 1 }; if (i < 0) return { [P.at(-1)[0]]: 1 }; if (P[i][0] === P[i - 1][0]) return { [P[i][0]]: 1 }; const t = step(0, 1, (v - P[i - 1][1]) / (P[i][1] - P[i - 1][1])); return { [P[i - 1][0]]: 1 - t, [P[i][0]]: t }; };
  const spine = (x, y, z) => {
    if (z < 560) return along([['hips', 270], ['loin', 380], ['loin', 430], ['chest', 545]], z);
    const k = step(585, 690, z), t = (((y - 815) * -265 + (z - 690) * 105) / 81250) * k - 0.3 * (1 - k);
    return along([['chest', -0.12], ['n1', 0.16], ['n2', 0.45], ['n3', 0.72], ['head', 1.0]], t);
  };

  /* ---------- his coat ---------- */
  const TA = rowsAt(TRUNK), trunk = barrel(TRUNK, 2.25), tube = loft(NECK, { fat: 2.1, soft: 12 }), neck = (x, y, z) => smax(tube(x, y, z), max(502 - y, y - 1034), 12), backOf = (y) => line(NECK.map((r) => [r[0], r[3]]), y), topAt = (z) => (z < 545 ? TA(z)[1] : line([[545, 714], [590, 703], [618, 696], [652, 650], [684, 600], [722, 540], [742, 500]], z));
  const thigh = ball(84, 895, 232, 52, 116, 82), blade = ball(92, 915, 662, 50, 118, 66), hide = (x, y, z) => {
    const q = abs(x);
    let d = smin(trunk(x, y, z), neck(x, y, z), 34);
    d = smin(smin(d, thigh(q, y, z), 24), blade(q, y, z), 26);
    d = smax(d, -(hypot(x / 15, (z - 118) / 24, max(0, 900 - y) / 20, max(0, y - 1000) / 14) - 1) * 15, 16);
    d = smax(d, -capsule([0, 1010, 800], [0, 900, 842], 6, 10)(x, y, z), 26); // between the two halves of his chest
    return smax(d, -(hypot((q - 122) / 22, (y - 985) / 60, (z - 355) / 28) - 1) * 20, 26);
  };
  // how wide he is painted from in front, inside of what he wears
  const broad = (y) => line([[640, 66], [700, 72], [750, 96], [800, 102], [830, 104], [880, 122], [940, 138], [1000, 120], [1040, 92]], y);
  const wide = (z, y) => { const t = topAt(z); return max(y, t + 7); };
  const coat = (x, y, z, n) => {
    const s = [clamp(z, 134, 836), clamp(max(wide(z, y), topAt(z) + 7 + 0.55 * abs(x)), 0, (z < 300 ? 1010 : TA(z)[2] - 8))];
    if (n[2] < -0.35 && z < 250) return { f: s, view: 'side', s, b: [B - clamp(x, -132, 132), clamp(y, 760, 1010)], tag: 'b' };
    if (n[2] > 0.3 && z > 660) return { f: [C + clamp(x, -broad(y), broad(y)), clamp(y, 655, 1038)], s, b: s, bv: 'side', tag: 'f' };
    return { ...one('side', s), tag: 's' };
  };
  add({ name: 'body', box: [-150, 150, 520, 1062, 112, 862], cell: 7, tris: 2700, skin: spine, art: (x, y, z, n) => coat(x, y, z, n), prims: [form(hide)] });

  /* ---------- his head ---------- */
  const skull = barrel(HEAD, 2.35), EYE = [58, 534, 868];
  const face = (x, y, z) => {
    const q = abs(x);
    let d = skull(x, y, z);
    d = smin(d, ball(52, 512, 858, 14, 9, 28)(q, y, z), 10); // his brow
    d = smin(d, ball(50, 580, 838, 20, 38, 34)(q, y, z), 18); // his cheek
    d = smax(d, -ball(66, 534, 872, 14, 11, 18)(q, y, z), 7);
    d = smax(d, -capsule([60, 558, 895], [44, 590, 945], 12, 7)(q, y, z), 16); // hollow below it
    d = smax(d, -capsule([27, 604, 1000], [21, 598, 978], 9, 5)(q, y, z), 4);
    d = smax(d, -capsule([36, 624, 930], [14, 627, 1000], 2.4, 3)(q, y, z), 4); // his mouth
    return d;
  };
  add({ name: 'head', box: [-80, 80, 448, 652, 742, 1000], cell: 4.4, tris: 1350, skin: 'head', prims: [form(face)], art: (x, y, z, n) => {
    const w = line([[455, 40], [480, 56], [500, 66], [560, 66], [590, 40], [605, 32], [640, 26]], y), top = line(HEAD.map((r) => [r[0], r[1]]), z), s = [clamp(z, line([[508, 800], [522, 768]], y), 986), clamp(y, max(top + 5, 476), 640)];
    // the crown of him is painted from in front as well as his brow; the back of it, from behind
    return n[2] < -0.2 ? { f: s, view: 'side', s, b: [B - clamp(x, -60, 60), clamp(y, 462, 520)], tag: 'b' } : { f: [C + clamp(x, -w, w), clamp(y + (n[1] > 0.4 ? 10 : 0), 460, 642)], s, b: s, bv: 'side', tag: 'f' };
  } });
  for (const s of SIDES) {
    glow.push(lathe({ name: 'eye', o: [s * (EYE[0] - 5), EYE[1], EYE[2]], dir: [s, -0.05, 0.62], n: 10, bone: 'head', profile: [[0, 12], [6, 9.5], [9, 5], [10, 0]], art: () => one('eye', [0, 0]) }));
    // a lid of gold round each
    main.push(bar({ name: 'lid', close: true, bone: 'head', n: 4, r: 2.6, pts: Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * 2 * PI, u = 15.5 * cos(t), v = 9.5 * sin(t) - 0.2 * u; return [s * (EYE[0] + 1 - 0.5 * u - 0.12 * abs(v)), EYE[1] - v, EYE[2] + 3 + 0.85 * u]; }), art: () => one('horn', [-20, 0]) }));
    // his ears: a hollow leaf each
    const a = [60, 496, 790], b = [155, 440, 744], d = unit(sub(b, a)), F = unit([0.25, 0.1, 0.95]), up = unit(cross(d, F)), L = hypot(...sub(b, a));
    add({ name: 'ear', side: s, box: [46, 164, 426, 526, 720, 818], cell: 3.8, tris: 260, skin: 'ear' + LR(s), art: (x, y, z, n) => { const q = clamp(abs(x), 72, 148) * Math.sign(x), o = [abs(q), clamp(y, line([[72, 478], [110, 460], [148, 444]], abs(q)), line([[72, 502], [110, 498], [132, 482], [148, 456]], abs(q))), z]; return { f: [C + q, o[1]], s: [clamp(z, 742, 786), clamp(y, 450, 500)], b: [B - q, o[1]] }; }, prims: [form((q, y, z) => {
      const p = [q - a[0], y - a[1], z - a[2]], t = dot(p, d), u = dot(p, up), w = dot(p, F), e = clamp(t / L, -0.2, 1), W = 29 * max(0.03, sin(PI * clamp(0.2 + 0.8 * e) ** 0.85) ** 0.75 * (1 - 0.35 * max(0, e) ** 3)), shell = (hypot(u / W, w / (W * 0.6)) - 1) * W * 0.6;
      return max(smax(shell, -(hypot(u / (W - 4), (w - 7) / (W * 0.6)) - 1) * W * 0.58, 3), t - L, -t - 14) * 0.8;
    }, { side: s })] });
  }

  /* ---------- his legs: rows of [y, how far out, half its width, back, front] ---------- */
  const FORE = [[930, 92, 46, 585, 715], [1000, 90, 41, 597, 703], [1050, 84, 38, 607, 702], [1100, 81, 31, 615, 695], [1148, 77.5, 26, 621, 688], [1172, 77.5, 28, 622, 692], [1198, 77.5, 23.5, 622, 687], [1222, 78, 18, 628, 680], [1260, 78.5, 16, 634, 678], [1300, 79, 17, 633, 680], [1340, 81.5, 22, 628, 688], [1370, 81, 26, 631, 698], [1402, 82, 29.5, 647, 722]],
    HIND = [[865, 78, 48, 152, 325], [930, 86, 52, 148, 318], [985, 85, 46, 158, 306], [1030, 80, 40, 153, 292], [1060, 77, 37, 142, 275], [1092, 74, 35, 127, 250], [1120, 72, 34, 105, 226], [1146, 72, 33.5, 105, 204], [1180, 72, 30, 112, 186], [1220, 73, 26, 118, 176], [1270, 74, 24, 124, 174], [1310, 75, 25, 126, 180], [1345, 76, 28, 126, 192], [1370, 77, 30.5, 132, 204], [1402, 78, 33, 148, 222]];
  const at = (R, y) => { let i = 1; while (i < R.length - 1 && R[i][0] < y) i++; const t = clamp((y - R[i - 1][0]) / (R[i][0] - R[i - 1][0])); return R[i].map((v, k) => mix(R[i - 1][k], v, t)); };
  for (const s of SIDES) for (const [R, fore] of [[FORE, true], [HIND, false]]) {
    const n = LR(s), skin = fore ? (x, y) => along([['sf' + n, 1138], ['kf' + n, 1206], ['kf' + n, 1318], ['ff' + n, 1362]], y)
      : (x, y, z) => (y < 1068 ? along([['sh' + n, 945], ['kh' + n, 1025]], y - (z - 220) * 0.25) : along([['kh' + n, 1106], ['ch' + n, 1160], ['ch' + n, 1322], ['fh' + n, 1368]], y)), l = loft(R, { fat: 2.15, soft: 7 });
    add({ name: 'leg', side: s, box: [22, 146, fore ? 890 : 835, 1412, fore ? 575 : 92, fore ? 732 : 336], cell: 5.2, tris: fore ? 680 : 800, skin, art: (x, y, z) => {
      const [, c, w, z0, z1] = at(R, y), q = s * (c + clamp(abs(x) - c, 5 - w, w - 5)), S1 = [clamp(z, z0 + 6, z1 - 6), y], back = { f: [B - q, clamp(y, 0, 1402)], view: 'back', b: [B - q, clamp(y, 0, 1402)] };
      return fore ? { f: [C + q, y], s: S1, b: [C + q, y], bv: 'front' } : { ...back, s: S1 };
    }, prims: [form((q, y, z) => {
      let d = max(l(q, y, z), y - 1406, R[0][0] - 10 - y);
      if (fore) d = smin(d, max(ball(90, 930, 648, 46, 62, 60)(q, y, z), y - 1000), 14);
      else d = smax(d, -capsule([102, 1118, 172], [100, 1040, 200], 8, 13)(q, y, z), 12); // hollow before the tendon of his hock
      return d;
    }, { side: s })] });
    // cloven, with two more above that never touch the ground
    const zz = fore ? 646 : 148, cx = fore ? 83 : 77.5;
    add({ name: 'hoof', side: s, box: [cx - 38, cx + 38, 1386, 1434, zz - 8, zz + 84], cell: 4.4, tris: 230, skin: (fore ? 'ff' : 'fh') + n, prims: [-1, 1].map((e) => form((q, y, z) => {
      const x = (q - cx - e * (16 + 0.04 * (z - zz))) * e, u = z - zz, top = line([[0, 1404], [36, 1394], [58, 1402], [80, 1421]], u), W = 15 * Math.sqrt(max(0.02, 1 - (max(0, u - 24) / 58) ** 2)) * (0.72 + 0.3 * clamp((y - 1396) / 30));
      return max(hypot(max(abs(x) - W + 4, 0), max(top - y + 4, 0)) - 4 + min(0, max(abs(x) - W + 4, top - y + 4)), y - 1430, -u, u - 80);
    }, { side: s })), art: (x, y, z) => { const p = [(fore ? 650 : 152) + clamp(z - zz, 4, 66), clamp(y, 1407, 1426)], q = s * (cx + clamp((abs(x) - cx) * 0.82, -26, 26)), f = [C + q * (fore ? 1 : 1.07), clamp(y, 1404, 1426)], b = [B - q, clamp(y, 1408, 1422)]; return { f, s: p, b }; } });
    for (const e of SIDES) main.push(bar({ name: 'dew', pts: [[s * (cx - 2 + e * 14), 1360, zz - 14], [s * (cx - 2 + e * 15), 1376, zz - 24], [s * (cx - 2 + e * 14), 1390, zz - 18]], r: [9, 8, 0.5], n: 5, bone: (fore ? 'ff' : 'fh') + n, art: () => one('back', [B - 77, 1420]) }));
  }
  add({ name: 'tail', box: [-42, 42, 742, 902, 66, 168], cell: 5.5, tris: 300, skin: (x, y, z) => { const t = step(766, 792, y + (130 - z) * 0.3); return { hips: 1 - t, tail: t }; }, art: (x, y, z) => { const p = [B - clamp(x, -26, 26), clamp(y, 758, 890)]; return { f: p, view: 'tail', s: [clamp(z, 92, 140), clamp(y, 782, 872)], b: p, bv: 'tail' }; },
    prims: [form((q, y, z) => { const r = loft([[746, 0, 14, 134, 164], [765, 0, 26, 112, 160], [800, 0, 34, 94, 142], [838, 0, 31, 84, 122], [868, 0, 19, 78, 106], [894, 0, 3, 77, 88]])(q, y, z); return max(r + 2.4 * abs(sin(q * 0.19 + 0.5)) * step(770, 830, y), 746 - y, y - 898); })] });

  /* ---------- his armour: each plate as it is drawn on his side, lifted off his back where it stands up from it ---------- */
  // P: [z, y] all round it; t: how thick; ridge: lines of [z, y] that stand proud. nape: who looks from behind sees that view
  const shell = ({ name, P, t = 7, lift = 20, ridge = [], tris, cell = 5, nape, skin = spine, rim = 4, from = 0 }) => {
    const D = inside(P), z0 = min(...P.map((p) => p[0])), z1 = max(...P.map((p) => p[0])), y0 = min(...P.map((p) => p[1])), y1 = max(...P.map((p) => p[1])),
      crest = (z) => { let y = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = [P[j], P[i]]; if (a[0] > z !== b[0] > z) y = min(y, mix(a[1], b[1], (z - a[0]) / (b[0] - a[0]))); } return y; },
      tall = Array.from({ length: Math.ceil(z1 - z0) + 1 }, (_, i) => crest(clamp(z0 + i, z0 + 0.5, z1 - 0.5))), crown = (z) => tall[clamp(Math.round(z - z0), 0, tall.length - 1)], R = ridge.map(away);
    add({ name, box: [-172, 172, y0 - 8, y1 + 8, z0 - 8, z1 + 8], cell, tris, skin, art: (x, y, z, n) => {
      const p = [clamp(z, z0 + 2, z1 - 2), crown(z) < topAt(z) + 14 ? max(y, crown(z) + 5 + 0.42 * max(0, abs(x) - 8)) : y];
      // the very edge of it is painted thin: what stands up in the middle of his back looks further in
      for (let i = 0; i < 14 && D(...p) > -8; i++) p[1] += p[1] < crown(z) + 30 ? 3 : 0;
      const o = { ...one('plate', p), shine: 0.12, tag: 's' };
      return nape && n[2] < -0.35 && (name === 'collar' || abs(x) > 48) ? { ...o, b: [B - clamp(x, -140, 140), min(clamp(y, ...nape), z < 345 ? line([[0, 716], [55, 728], [72, 786], [104, 794], [122, 812]], abs(x)) : 1e3)], bv: 'nape', tag: 'b' } : o;
    }, prims: [form((x, y, z) => {
      const d = D(z, y);
      if (d > 14) return d;
      const up = max(0, topAt(z) - crown(z)), h = hide(x, y + up * exp(-((x / lift) ** 2)), z);
      if (h > 40) return h * 0.6;
      let r = t + rim * bump(d + 4, 5);
      for (const f of R) r += 3.4 * bump(f(z, y), 4.5);
      // solid down to his back, or one could look in under it
      return max(h - r, d, -(up > 1 ? hide(x, y, z) : h) - 5, from - abs(x)) * (up > 6 ? 0.62 : 0.85);
    })] });
  };
  // four hoops of it down his neck, each over the one above it
  shell({ name: 'collar', t: 4, tris: 260, nape: [530, 800], P: [[712, 528], [722, 545], [750, 572], [777, 592], [771, 622], [757, 633], [722, 612], [690, 580]] });
  shell({ name: 'collar', t: 8, tris: 270, nape: [530, 800], P: [[689, 571], [722, 603], [757, 629], [757, 655], [738, 671], [700, 650], [664, 614]] });
  shell({ name: 'collar', t: 12, tris: 330, nape: [530, 800], P: [[664, 606], [700, 645], [739, 667], [736, 702], [706, 727], [688, 702], [654, 668], [638, 636]] });
  shell({ name: 'shoulder', t: 11, tris: 900, lift: 26, nape: [530, 800], P: [[587, 600], [612, 610], [632, 636], [636, 668], [648, 700], [682, 732], [735, 757], [736, 788], [758, 803], [757, 816], [741, 816], [723, 822], [717, 850], [704, 836], [682, 826], [681, 802], [662, 786], [640, 783], [628, 794], [600, 771], [605, 746], [590, 712], [567, 667], [588, 658]], ridge: [[[605, 640], [625, 700], [668, 746], [728, 772]]] });
  shell({ name: 'saddle', t: 6, tris: 780, lift: 30, P: [[371, 692], [389, 720], [425, 735], [470, 755], [517, 788], [566, 755], [570, 700], [585, 738], [601, 785], [575, 811], [562, 822], [564, 836], [518, 866], [477, 830], [449, 821], [432, 791], [409, 791], [413, 768], [411, 748], [394, 736]], ridge: [[[517, 800], [517, 850]]] });
  shell({ name: 'seat', t: 14, tris: 640, lift: 30, P: [[403, 697], [446, 707], [500, 709], [530, 690], [537, 660], [545, 639], [557, 660], [560, 700], [568, 735], [567, 753], [517, 789], [470, 756], [424, 736]] });
  shell({ name: 'croup', t: 8, tris: 1000, lift: 26, nape: [706, 802], P: [[172, 658], [190, 688], [215, 706], [250, 702], [266, 668], [286, 694], [317, 700], [309, 720], [318, 750], [338, 772], [331, 786], [308, 809], [285, 798], [262, 803], [240, 799], [210, 829], [204, 806], [153, 803], [165, 785], [166, 768], [134, 733], [160, 737], [190, 727], [188, 700]], ridge: [[[200, 705], [228, 750], [235, 768], [256, 774], [262, 798]]] });
  // what hangs of it down his girth, and the girth
  shell({ name: 'girth', t: 3, rim: 2, cell: 6, tris: 260, P: [[532, 845], [562, 840], [580, 1060], [548, 1060]], from: 30 });
  shell({ name: 'drop', t: 7, tris: 340, from: 60, P: [[489, 846], [518, 866], [552, 846], [550, 882], [540, 903], [518, 934], [500, 905], [491, 885]], ridge: [[[492, 884], [518, 902], [548, 884]]] });
  shell({ name: 'strap', t: 5, rim: 2, tris: 200, from: 40, P: [[738, 800], [792, 836], [776, 866], [735, 834]] });
  // the plate on his chest is drawn from in front
  const chestP = [[0, 836], [20, 848], [60, 837], [79, 819], [101, 862], [62, 893], [41, 905], [29, 930], [34, 951], [22, 966], [22, 990], [9, 1046], [0, 1054], [-9, 1046], [-22, 990], [-22, 966], [-34, 951], [-29, 930], [-41, 905], [-62, 893], [-101, 862], [-79, 819], [-60, 837], [-20, 848]], CD = inside(chestP), scroll = away([[14, 860], [16, 930], [26, 950]]);
  add({ name: 'peytral', box: [-108, 108, 812, 1060, 690, 880], cell: 4.8, tris: 760, skin: (x, y, z) => spine(x, y, min(z, 720)), art: (x, y) => ({ ...one('chest', [C + x, y]), shine: 0.12 }), prims: [form((x, y, z) => {
    const d = CD(x, y);
    if (d > 14) return d;
    const h = hide(x, y, z);
    return h > 40 ? h * 0.6 : max(h - 10 - 4 * bump(d + 4, 5) - 6 * bump(x, 9) * step(1000, 940, y) - 2.5 * bump(scroll(abs(x), y), 5), d, -h - 5, 712 - z) * 0.8;
  })] });

  /* ---------- a place on his coat ---------- */
  const legs = loft(HIND, { fat: 2.15, soft: 7 }), skinAt = (y, z, s = 1, off = 0) => { let x = 170; for (let i = 0; i < 60; i++) { const d = min(hide(x, y, z), y > 850 && z < 330 ? legs(x, y, z) : 1e3) - off; if (d < 0.4 || x < 1) break; x -= max(0.4, d * 0.8); } return [s * x, y, z]; },
    chestAt = (x, y, off = 0) => { let z = 880; for (let i = 0; i < 60; i++) { const d = hide(x, y, z) - off; if (d < 0.4 || z < 600) break; z -= max(0.4, d * 0.8); } return [x, y, z]; }, rumpAt = (x, y, off = 0) => { let z = 60; for (let i = 0; i < 60; i++) { const d = min(hide(x, y, z), legs(abs(x), y, z)) - off; if (d < 0.4 || z > 300) break; z += max(0.4, d * 0.8); } return [x, y, z]; };
  // gold that is still molten: wide in the middle, out from his skin by a hair
  const vein = (pts, W, out) => lit((v, t) => {
    const P = curve(pts, 2), L = P.length, g = P.map((p, i) => {
      const T = unit(sub(P[min(L - 1, i + 1)], P[max(0, i - 1)])), o = out(p), n = unit(cross(T, o)), w = line(W, i / (L - 1)) * (0.62 + 0.16 * sin(i * 2.7)), b = spine(...p);
      return [-1, 0, 1].map((k) => v(p.map((e, c) => e + n[c] * k * w + o[c] * (k ? 0 : 1.6)), (k ? [0.46, 0.11, 0.01] : [0.82, 0.4, 0.08]), b));
    });
    for (let i = 1; i < L; i++) for (const k of [0, 1]) { t(g[i - 1][k], g[i][k], g[i][k + 1]); t(g[i - 1][k], g[i][k + 1], g[i - 1][k + 1]); }
  }, 'vein', true);
  for (const s of SIDES) {
    const side = (P, W) => vein(P.map(([z, y]) => skinAt(y, z, s, 1.6)), W, () => [s, 0, 0.2]), front = (P, W) => vein(P.map(([x, y]) => chestAt(s * x, y, 1.6)), W, () => [s * 0.4, 0, 1]);
    side([[757, 737], [784, 746], [792, 778], [799, 812], [804, 846]], [[0, 1], [0.4, 5], [1, 13]]);
    side([[610, 800], [630, 838], [645, 878], [660, 904], [690, 934], [716, 947], [752, 934]], [[0, 1], [0.5, 4.5], [1, 1.5]]);
    side([[660, 904], [646, 926], [650, 950]], [[0, 4], [1, 0.6]]);
    side([[453, 868], [456, 886], [432, 910], [430, 932], [446, 964], [450, 992]], [[0, 0.8], [0.45, 5], [1, 1]]);
    side([[186, 826], [201, 880], [216, 912], [248, 934]], [[0, 0.8], [0.6, 4], [1, 2.5]]);
    front(s > 0 ? [[74, 884], [56, 916], [48, 948], [31, 994], [23, 1026]] : [[74, 886], [62, 912], [60, 936], [36, 984], [21, 1026]], s > 0 ? [[0, 4], [0.45, 15], [1, 4]] : [[0, 4], [0.35, 14], [0.7, 5], [1, 4]]);
    front([[60, 916], [82, 916], [97, 926]], [[0, 8], [0.5, 4], [1, 1]]);
    front([[66, 936], [76, 950], [73, 980]], [[0, 7], [0.5, 4], [1, 0.8]]);
  }

  /* ---------- his antlers ---------- */
  for (const s of SIDES) {
    const all = [TINES.beam, ...TINES.tines].flat(), lo = [0, 1, 2].map((i) => min(...all.map((p) => p[i])) - 26), hi = [0, 1, 2].map((i) => max(...all.map((p) => p[i])) + 26);
    add({ name: 'antler', side: s, box: [lo[0], hi[0], lo[1], 476, lo[2], hi[2]], cell: 5.4, tris: 1850, slack: 0.03, skin: 'head', prims: [form((q, y, z) => {
      let d = 1e3;
      for (const t of horns) { const e = hypot(q - t.m[0], y - t.m[1], z - t.m[2]) - t.far; if (e < d + 20) d = e > 40 ? min(d, e) : smin(d, t.near(q, y, z)[0], 14); }
      return d;
    }, { side: s })], art: (x, y, z) => {
      const q = abs(x);
      let b = [1e9], w = 0;
      horns.forEach((t, i) => { const e = t.near(q, y, z), d = e[0] + (i ? 4 : 0); if (d < b[0]) [b, w] = [[d, e[1], e[2]], i]; });
      const { P, L, X } = horns[w], [, j, t] = b, u = P[j - 1], v = P[j], e = unit(sub(v, u).slice(0, 3)), c = u.map((a, i) => mix(a, v[i], t)), A = X[j - 1], o = [q - c[0], y - c[1], z - c[2]], g = abs(atan2(dot(o, cross(e, A)), dot(o, A))) / PI, l = mix(L[j - 1], L[j], t) / L.at(-1);
      // the farther from his brow, the brighter
      const from = w ? line([[1, 0.12], [2, 0.18], [3, 0.3], [4, 0.42], [10, 0.45]], w) : 0;
      return { ...one('horn', [clamp((w ? mix(from, 1, l) : l * 0.45) * 320, 3, 317) - 160, 58 * g - 29]), tag: 'h' + w };
    } });
    // the burr
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 2 * PI, c = cos(a), k = sin(a), r = 6.5 + 2 * sin(i * 2.4 + s); main.push(lathe({ name: 'burr', o: [s * 58 + 22 * c, 466 - s * 7 * c + 4 * k, 818 + 23 * k], dir: [c, 0.12, k], n: 5, bone: 'head', profile: [[-3, r], [r * 0.6, r * 0.8], [r * 1.05, 0]], art: () => one('horn', [14 * (i % 3) - 110, 4 * i - 20]) })); }
  }
  // rings of light about them: from the middle, the way it faces, how wide
  for (const [o, d, r] of [[[246, 184, 632], [-0.5, 0.95, 0.35], 54], [[336, 228, 540], [0.5, 0.85, 0.3], 34], [[164, 318, 806], [-0.12, 1, 0.42], 38], [[-81, 352, 893], [-0.55, 0.95, 0.25], 38], [[-248, 196, 616], [0.4, 0.95, -0.3], 40]]) glow.push(bar({ name: 'halo', pts: S.hoop(o, d, r, 18), r: 3.1, n: 4, close: true, bone: 'head', art: () => one('halo', [0, 0]) }));

  /* ---------- what hangs ---------- */
  // a chain is two strips of paint through one another, a link in the one where the other shows its edge
  const chain = (pts, bone, fine = 3, r = 7.6) => {
    const P = curve(pts, fine), L = run(P), n = P.length - 1, W = typeof bone === 'string' ? () => ({ [bone]: 1 }) : bone, dirs = P.map((p, i) => unit(sub(P[min(n, i + 1)], P[max(0, i - 1)]))),
      // which way across it: level, and then square to that
      A = dirs.map((d) => unit(hypot(d[0], d[2]) > 0.2 ? [-d[2], 0, d[0]] : [0.8, 0, 0.6]));
    for (const k of [0, 1]) main.push(cloth({ name: 'chain', nu: 1, nv: n, P: (u, v) => { const i = clamp(Math.floor(v * n), 0, n - 1), f = v * n - i, a = k ? unit(cross(dirs[i], A[i])) : A[i], b = k ? unit(cross(dirs[i + 1], A[i + 1])) : A[i + 1]; return P[i].map((e, c) => mix(e, P[i + 1][c], f) + mix(a[c], b[c], f) * (2 * u - 1) * r); }, bone: (u, v) => W(v),
      art: (x, y, z, nn, as, i) => one('chain', [2 + ((L[i % (n + 1)] * 1.54 + 20 * k) % 1e4), (i > n ? 1 : -1) * 11]) }));
  };
  const hung = (a, b, sag, bone, up = 'head') => chain([0, 0.25, 0.5, 0.75, 1].map((t) => a.map((v, k) => mix(v, b[k], t) + (k === 1 ? sag * 4 * t * (1 - t) : 0))), (t) => { const w = clamp(5 * t * (1 - t)) ** 0.7; return { [up]: 1 - w, [bone]: w }; }, 2);
  const turned = (o, bone, profile, n = 7, dir = [0, 1, 0]) => main.push(lathe({ name: 'turned', o, dir, n, bone, profile, art: gold })), ring = (o, d, r, w, bone, n = 14) => main.push(bar({ name: 'ring', pts: S.hoop(o, d, r, n), r: w, n: 4, close: true, bone, art: gold }));
  const bell = ([x, y, z], k, bone) => { turned([x, y, z], bone, [[0, 2], [3, 6], [7, 9], [18, 11], [27, 14], [34, 21], [37, 21], [35, 16], [30, 0]].map((p) => p.map((v) => v * k))); turned([x, y + 33 * k, z], bone, [[0, 2], [4, 5], [9, 3], [11, 0]].map((p) => p.map((v) => v * k)), 5); };
  const wheel = ([x, y, z], r, bone, hub) => { const d = [0.55, 0, 1], a = unit([1, 0, -0.55]); ring([x, y, z], d, r, 3.4, bone, 16); for (const s of SIDES) main.push(bar({ name: 'ring', pts: [a.map((v, k) => [x, y, z][k] + s * v * (r - 4)), a.map((v, k) => [x, y, z][k] + s * v * (r + 13))], r: [3.6, 0.6], n: 4, bone, art: gold })); turned([x, y + r - 3, z], bone, [[0, 3], [6, 5], [26, 0]], 4); turned([x, y - r - 6, z], bone, [[0, 3], [7, 3.6]], 5); if (hub) { turned([x - 0.5 * 9, y, z - 9], bone, [[0, 0], [9, 9], [18, 0]], 4, d); for (const q of [[[x, y - r, z], [x, y + r, z]], [a.map((v, k) => [x, y, z][k] - v * r), a.map((v, k) => [x, y, z][k] + v * r)]]) main.push(bar({ name: 'ring', pts: q, r: 2, n: 3, bone, art: gold })); } };
  const drop = (n, dy) => { const p = J[n]; return [p[0], p[1] + dy, p[2]]; };
  ring(drop('bR', -6), [0.2, 1, 0], 21, 2.6, 'head', 9); chain([drop('bR', 8), drop('bR', 55), drop('bR', 102)], 'bR', 1); bell(drop('bR', 102), 0.98, 'bR');
  chain([drop('rR', 6), drop('rR', 80), drop('rR', 162)], 'rR', 1); wheel(drop('rR', 194), 26, 'rR');
  chain([drop('cR', 6), drop('cR', 30), drop('cR', 56)], 'cR', 1, 6); bell(drop('cR', 54), 0.52, 'cR');
  ring(drop('bL', -4), [1, 0.2, -0.6], 20, 2.6, 'head', 9); chain([drop('bL', 12), drop('bL', 55), drop('bL', 98)], 'bL', 1); bell(drop('bL', 98), 0.95, 'bL');
  chain([drop('sL', 6), drop('sL', 60), drop('sL', 118)], 'sL', 1, 6); bell(drop('sL', 116), 0.55, 'sL');
  ring(drop('oL', -8), [0.3, 1, 0], 22, 2.6, 'head', 9); chain([drop('oL', 8), drop('oL', 55), drop('oL', 106)], 'oL', 1); wheel(drop('oL', 132), 26, 'oL', true);
  chain([drop('cL', 6), drop('cL', 30), drop('cL', 56)], 'cL', 1, 6); bell(drop('cL', 54), 0.52, 'cL');
  hung([-364, 300, 520], [-300, 378, 690], 78, 'wR'); hung([-268, 378, 694], [-150, 400, 722], 88, 'rR'); hung([140, 384, 734], [264, 376, 692], 88, 'sL'); hung([226, 392, 682], [336, 300, 512], 84, 'wL');
  // round his neck, and a jewel on it
  const NC = [[93, 700, 757], [84, 716, 798], [60, 732, 830], [30, 741, 846]].map(([x, y, z]) => (z > 820 ? chestAt(x, y, 5) : skinAt(y, z, 1, 5)));
  for (const s of SIDES) chain([...NC, chestAt(0, 744, 6)].map((p) => [p[0] * s, p[1], p[2]]), (t) => spine(0, mix(700, 742, t), mix(757, 838, t)), 2);
  plate({ name: 'jewel', outline: [[0, 706], [9, 726], [27, 737], [9, 750], [0, 771], [-9, 750], [-27, 737], [-9, 726]], mid: [0, 738], rings: 2, thick: 10, at: (x, y) => [x, y, chestAt(x, y, 7)[2] + (hypot(x, y - 738) < 3 ? 5 : 0)], bone: spine(0, 738, 838), art: (x, y) => one('chest', [C + x, y], { shine: 0.3 }), rear: 'gold' });
  for (const s of SIDES) {
    const n = LR(s), swag = (P, off = 6) => { const Q = P.map(([z, y]) => skinAt(y, z, s, off)); chain(Q, (t) => spine(0, 860, mix(P[0][0], P.at(-1)[0], t)), 2); };
    swag([[280, 836], [312, 872], [352, 888], [400, 878], [447, 826]]); swag([[326, 804], [360, 820], [412, 798]]); swag([[553, 826], [580, 850], [612, 860], [650, 850], [676, 830]]); swag([[557, 838], [585, 880], [618, 896], [655, 886], [690, 842]]);
    // his haunch: a boss, and what hangs from it goes round behind him
    const b = skinAt(820, 264, s, 4);
    main.push(lathe({ name: 'boss', o: b, dir: [s, -0.1, 0], n: 9, bone: 'hips', art: gold, profile: [[-6, 20], [6, 20], [9, 17], [8, 11], [13, 8], [14, 0]] }));
    chain([skinAt(832, 250, s, 6), skinAt(862, 215, s, 6), skinAt(874, 170, s, 6), rumpAt(s * 74, 873, 6), rumpAt(s * 34, 868, 6)], 'hips', 2);
    chain([skinAt(838, 255, s, 6), skinAt(885, 225, s, 6), skinAt(928, 180, s, 6), rumpAt(s * 80, 938, 6), rumpAt(s * 40, 946, 6), rumpAt(s * 1, 948, -4)], 'hips', 2);
    const cone = (o, bone, k) => turned(o, bone, [[0, 3], [3, 13], [8, 17], [12, 16], [13, 12], [34, 7], [52, 0]].map((p) => p.map((v) => v * k)), 6);
    J['cn' + n][0] = skinAt(870, 257, s, 14)[0]; J['ln' + n][0] = skinAt(880, 716, s, 16)[0]; J['m' + n][0] = skinAt(950, 517, s, 12)[0];
    chain([drop('cn' + n, 0), drop('cn' + n, 45), drop('cn' + n, 90)], 'cn' + n, 1); cone(drop('cn' + n, 88), 'cn' + n, 1);
    chain([drop('ln' + n, -4), drop('ln' + n, 12), drop('ln' + n, 26)], 'ln' + n, 1);
    turned(drop('ln' + n, 24), 'ln' + n, [[0, 3], [16, 9], [30, 18], [36, 19], [40, 14], [80, 5], [96, 0]], 6);
    // two chains and the star on the ends of them
    for (const z of [-14, 14]) { const [x, y, c] = J['m' + n]; chain([[x, y - 4, c + z], [x, y + 72, c + z], [x, y + 150, c + z]], 'm' + n, 1); }
    const X = J['m' + n][0];
    for (const o of [-5, 5]) main.push(cloth({ name: 'star', nu: 1, nv: 1, out: o, P: (u, v) => [X + o, mix(1057, 1147, u), mix(481, 559, v)], bone: () => ({ ['m' + n]: 1 }), art: (x, y, z) => one('medal', [z, y]) }));
    turned([X, 1058, 518], 'm' + n, [[0, 2], [22, 5], [42, 10], [50, 9], [88, 0]], 4);
  }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'hart', make, { shadow: 800, low: { center: [0, 1.5, 0.1], span: 1.9 } });
