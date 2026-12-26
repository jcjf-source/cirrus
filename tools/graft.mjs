// The Grafting Hart (concept-art/enemies/turnarounds/02_painted_orchards/turnaround_08_grafting_hart.jpg): a white stag with an orchard in his antlers.
// python tools/skin_graft.py, then node tools/graft.mjs. Makes js/mesh/foe_graft.js
import { curve, sculptLocal, smin, smax, rock } from './locals.mjs';
import { ball, capsule, clamp, line, loft, mix, step } from './turnaround.mjs';

const { max, min, abs, hypot, sin, cos, atan2, PI, sqrt, floor } = Math, SIDES = [-1, 1], LR = (s) => (s < 0 ? 'R' : 'L');
const unit = (v) => { const l = hypot(...v) || 1; return v.map((e) => e / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const luck = (seed) => { let i = 0; return () => { const v = sin(seed * 78.233 + ++i * 37.719) * 43758.5453; return v - floor(v); }; };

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
const TRUNK = [[112, 846, 900, 22], [122, 806, 985, 66], [148, 780, 1012, 92], [200, 757, 1018, 110], [260, 745, 1012, 118], [330, 747, 1028, 122], [420, 750, 1046, 126], [500, 739, 1052, 131], [570, 722, 1050, 134], [630, 716, 1046, 128], [690, 722, 1030, 112], [740, 745, 1000, 88], [790, 800, 950, 50]],
  NECK = [[630, 716, 1040, 96], [690, 697, 1030, 98], [740, 668, 995, 92], [780, 648, 955, 82], [820, 640, 895, 74], [856, 640, 838, 60], [882, 660, 790, 40]],
  HEAD = [[826, 612, 745, 40], [850, 597, 768, 57], [880, 601, 778, 61], [903, 628, 772, 51], [926, 650, 756, 39], [950, 671, 743, 34], [975, 691, 748, 31], [996, 706, 752, 29], [1009, 722, 746, 20]],
  JAW = [[884, 748, 780, 28], [905, 750, 785, 32], [932, 763, 792, 31], [958, 778, 799, 27], [979, 787, 801, 21], [986, 791, 798, 12]];

/* ---------- his antlers: every path from its root to its tip, [x, y, z, how thick] ---------- */
const ANTLERS = {
  R: { beam: [[-42, 618, 856, 27], [-50, 602, 857, 24], [-74, 576, 850, 25], [-126, 552, 805, 28], [-186, 520, 748, 31], [-224, 470, 692, 35], [-244, 420, 645, 42], [-262, 386, 600, 42], [-290, 378, 552, 33]],
    tines: [
      [[-285, 380, 555, 27], [-338, 396, 495, 18], [-372, 402, 450, 12.5], [-390, 390, 420, 7], [-397, 373, 405, 2]],
      [[-288, 382, 556, 25], [-330, 352, 518, 18], [-357, 320, 492, 13.5], [-357, 288, 483, 9], [-346, 256, 480, 2]],
      [[-260, 390, 602, 31], [-271, 325, 578, 23], [-281, 266, 566, 18.5], [-266, 222, 564, 11.5], [-232, 183, 580, 2]],
      [[-236, 425, 652, 28], [-229, 350, 658, 23], [-220, 303, 668, 20], [-203, 256, 677, 14], [-174, 228, 689, 9], [-140, 208, 707, 2]],
      [[-170, 528, 762, 24], [-215, 537, 737, 23], [-258, 512, 740, 20], [-279, 462, 756, 15.5], [-272, 412, 772, 10], [-250, 373, 783, 2]],
      [[-95, 572, 842, 21], [-146, 562, 858, 19], [-176, 524, 870, 17], [-188, 482, 871, 13], [-186, 450, 866, 9], [-175, 423, 861, 2]],
      [[-52, 590, 858, 21], [-50, 575, 898, 15.5], [-44, 552, 938, 13], [-40, 522, 960, 10.5], [-42, 495, 962, 7.5], [-48, 464, 951, 2]],
    ], gold: [3, 5] },
  L: { beam: [[40, 618, 856, 27], [47, 602, 857, 24], [74, 578, 852, 25], [115, 552, 838, 27], [160, 530, 820, 29], [194, 486, 800, 31], [208, 436, 782, 40], [216, 385, 764, 49], [222, 350, 752, 42]],
    tines: [
      [[212, 378, 752, 27], [166, 366, 702, 19], [128, 350, 658, 14], [102, 328, 632, 9], [91, 301, 614, 2]],
      [[218, 365, 750, 27], [203, 312, 715, 20.5], [180, 268, 682, 15], [152, 240, 661, 9.5], [129, 225, 649, 2]],
      [[222, 368, 754, 29], [245, 312, 744, 22], [262, 262, 739, 17.5], [250, 222, 740, 11], [227, 192, 743, 2]],
      [[212, 412, 772, 28], [264, 402, 778, 21], [308, 374, 783, 17], [333, 330, 781, 12], [330, 281, 776, 2]],
      [[126, 550, 836, 23], [194, 530, 850, 22], [254, 517, 872, 19], [297, 488, 888, 15], [317, 446, 898, 10], [315, 396, 900, 2]],
      [[104, 560, 844, 20], [156, 570, 875, 16], [204, 568, 905, 13.5], [232, 545, 926, 10.5], [243, 520, 935, 7], [245, 496, 936, 2]],
      [[52, 590, 864, 20], [88, 587, 905, 16], [118, 592, 940, 14], [142, 572, 972, 11.5], [152, 540, 990, 8], [153, 506, 996, 2]],
      [[56, 585, 858, 20], [62, 560, 890, 16], [62, 530, 912, 13.5], [56, 490, 918, 9.5], [49, 440, 908, 2]],
    ], gold: [7] },
};
const run = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(...sub(P[i], P[i - 1]).slice(0, 3))); return L; };
const stag = (A) => [A.beam, ...A.tines].map((p, i) => {
  const P = curve(p, i ? 5 : 5), L = run(P), m = P.reduce((a, q) => a.map((v, k) => v + q[k] / P.length), [0, 0, 0]), far = max(...P.map((q) => hypot(...sub(q.slice(0, 3), m)) + q[3])),
    // how far from it, how far along it, and which way round it
    near = (x, y, z) => { let b = [1e9]; for (let j = 1; j < P.length; j++) { const u = P[j - 1], v = P[j], e = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], t = clamp(((x - u[0]) * e[0] + (y - u[1]) * e[1] + (z - u[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2)), d = hypot(x - u[0] - e[0] * t, y - u[1] - e[1] * t, z - u[2] - e[2] * t) - mix(u[3], v[3], t); if (d < b[0]) b = [d, j, t]; } return b; };
  // a frame for each stretch, turned no more than it must be from one to the next
  const X = []; for (let j = 1; j < P.length; j++) { const e = unit(sub(P[j], P[j - 1]).slice(0, 3)), a = X.at(-1) ?? [0.2, 0.3, 1], k = dot(a, e); X.push(unit(a.map((v, i) => v - e[i] * k))); }
  return { P, L, X, m, far, near };
});

function make(S) {
  const { form, part, cloth, lathe, bar, hoop, leaf, bloom, briar, one, plain, rig, K } = S, main = [], glow = [];
  const spots = rig.bones, B = Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, v.slice(0, 3)]));
  /* ---------- whose he is, all along him ---------- */
  const along = (P, v) => { const i = clamp(P.findIndex(([, a]) => v < a), 0, P.length) || (v < P[0][1] ? 0 : P.length); if (!i) return { [P[0][0]]: 1 }; if (i >= P.length) return { [P.at(-1)[0]]: 1 }; if (P[i][0] === P[i - 1][0]) return { [P[i][0]]: 1 }; const t = step(0, 1, (v - P[i - 1][1]) / (P[i][1] - P[i - 1][1])); return { [P[i - 1][0]]: 1 - t, [P[i][0]]: t }; };
  const spine = (x, y, z) => {
    const t = (((y - 860) * -170 + (z - 690) * 155) / 52925) * step(636, 716, z) - 0.3 * (1 - step(636, 716, z));
    return z < 560 ? along([['hips', 230], ['loin', 340], ['loin', 400], ['chest', 520]], z) : along([['chest', -0.14], ['n1', 0.1], ['n2', 0.42], ['n3', 0.72], ['head', 0.98]], t);
  };
  /* ---------- his coat: from the side it runs on up over his back ---------- */
  const TA = rowsAt(TRUNK), NA = rowsAt(NECK), PH = 0.87, wrap = (R, x, y, z) => {
    const [, t, b, w] = R(z), H = (b - t) / 2, c = (b + t) / 2;
    if (y > c) return y;
    const a = atan2((c - y) / H, abs(x) / w), g = a < PH ? sin(a) : sin(PH) + cos(PH) * (a - PH);
    return c - H * g * hypot((c - y) / H, x / w) ** 0.5;
  };
  const coat = (R) => (x, y, z, n, as) => {
    const s = [clamp(z, 121, 1000), wrap(R, x, y, z)], hid = 1 - step(48, 78, abs(x));
    if (n[2] < -0.3 && z < 235) return { ...as, s, tag: 'b' };
    if (n[2] > 0.45) return { ...as, f: [as.f[0], mix(as.f[1], y < 810 ? 810 + (810 - y) * 0.7 : y, hid)], s, tag: 'f' };
    return one('side', s, { tag: 's' });
  };
  const trunk = barrel(TRUNK, 2.25), neck = barrel(NECK, 2.1), hide = (x, y, z) => {
    const q = abs(x);
    let d = smin(trunk(x, y, z), neck(x, y, z), 34);
    d = smin(d, ball(74, 905, 200, 52, 112, 78)(q, y, z), 24); // his thighs
    d = smin(d, ball(88, 912, 612, 56, 112, 62)(q, y, z), 26); // and his shoulders
    d = smax(d, -(hypot(x / 15, (z - 104) / 24, max(0, 890 - y) / 20, max(0, y - 1015) / 14) - 1) * 15, 16);
    return smax(d, -(hypot((q - 118) / 24, (y - 985) / 70, (z - 312) / 30) - 1) * 22, 26); // and before those
  };
  main.push(part({ name: 'body', box: [-150, 150, 640, 1062, 105, 890], cell: 7, tris: 5200, skin: spine, art: (x, y, z, n, as) => coat(z > 690 ? NA : TA)(x, y, z, n, as), prims: [form(hide)] }));

  /* ---------- his head ---------- */
  const gum = (x, z) => one('gum', [clamp(x, -28, 28), clamp((z - 940) * 0.3, -18, 18)], { tag: 'gum' }), EYE = [49, 667, 892];
  const skull = barrel(HEAD, 2.3), face = (x, y, z) => {
    const q = abs(x);
    let d = skull(x, y, z);
    d = smin(d, ball(47, 649, 895, 13, 9, 24)(q, y, z), 9); // his brow
    d = smin(d, ball(40, 706, 905, 20, 34, 40)(q, y, z), 18); // and his cheek
    d = smax(d, -(hypot(q - 59, y - 668, z - 908) - 18), 7);
    d = smax(d, -capsule([18, 727, 1016], [13, 722, 994], 7, 4)(q, y, z), 4);
    d = smax(d, -capsule([48, 688, 925], [38, 705, 965], 13, 7)(q, y, z), 14); // hollow below the eye
    return d;
  };
  main.push(part({ name: 'head', box: [-70, 70, 588, 786, 822, 1016], cell: 4.2, tris: 2300, skin: 'head', prims: [form(face)], art: (x, y, z, n, as) => (n[1] < -0.4 && z > 925 && abs(x) < line([[930, 32], [975, 25], [1000, 17]], z) ? { ...as, s: [as.s[0], min(y, 742)], tag: '' } : n[2] < 0.1 && n[1] > 0.35 && y < 660 && z < 872 ? one('fur', [x, (z - 850) * 1.4 + (y - 600) * 0.5], { tag: 'nape' }) : { ...as, tag: '' }) }));
  main.push(part({ name: 'jaw', box: [-42, 42, 738, 803, 872, 990], cell: 3.8, tris: 620, skin: 'jaw', prims: [form((x, y, z) => smax(barrel(JAW, 2.4)(x, y, z), -ball(0, line([[900, 748], [980, 786]], z) - 6, 936, 19, 13, 44)(x, y, z), 4))], art: (x, y, z, n, as) => (n[1] > 0.45 && z > 912 && abs(x) < line([[930, 26], [980, 16]], z) ? gum(x, z) : { ...as, tag: '' }) }));
  main.push(part({ name: 'palate', box: [-34, 34, 728, 760, 918, 1002], cell: 4.4, tris: 150, skin: 'head', prims: [form(barrel([[920, 736, 752, 30], [950, 730, 746, 28], [975, 734, 751, 24], [998, 740, 755, 17]]))], art: (x, y, z) => gum(x, z) }));
  // the dark behind them, and his tongue
  main.push(part({ name: 'throat', box: [-32, 32, 735, 785, 890, 940], cell: 5, tris: 120, skin: (x, y, z) => ({ head: 0.5, jaw: 0.5 }), prims: [form(ball(0, 758, 906, 30, 22, 28))], art: (x, y, z) => one('gum', [-20, -15]) }));
  main.push(part({ name: 'tongue', box: [-15, 15, 752, 792, 900, 978], cell: 4, tris: 130, skin: 'jaw', prims: [form((x, y, z) => ball(0, line([[905, 764], [970, 783]], z), 938, 12, 6, 36)(x, y, z))], art: (x, y, z) => one('gum', [20, 14]) }));
  const tooth = (bone, A, C, r) => main.push(bar({ name: 'tooth', pts: [A, A.map((v, i) => mix(v, C[i], 0.55) + (i === 2 ? 1.5 : 0)), C], r: [r, r * 0.72, 0.3], n: 5, bone, art: (x, y, z, n, as, i) => one('tooth', [[6, 34, 56][floor(i / 6)], 8 * n[1]]) }));
  for (const s of SIDES) {
    tooth('head', [s * 22, 744, 979], [s * 20, 775, 971], 4.6);
    tooth('head', [s * 15, 747, 992], [s * 14, 760, 994], 3); tooth('head', [s * 5.5, 748, 998], [s * 5, 759, 1000], 3.2);
    tooth('jaw', [s * 17, 788, 966], [s * 18, 762, 975], 4.8); tooth('jaw', [s * 21, 780, 955], [s * 22, 766, 957], 3.2);
    tooth('jaw', [s * 11, 791, 978], [s * 11, 777, 983], 3.2); tooth('jaw', [s * 4, 792, 981], [s * 4, 779, 986], 3.2);
    for (const [y, z] of [[757, 934], [763, 943]]) tooth('jaw', [s * 25, y + 8, z], [s * 25, y - 2, z], 3);
    // his eyes: nothing in them but light
    const n = 14, m = lathe({ name: 'eye', o: [s * 41, 667, 890], dir: [s, 0.02, 0.62], n, bone: 'head', profile: [[1, 11.4], [7, 8.8], [10, 5], [11.2, 0]], art: () => one('eye', [0, 0]) });
    glow.push(m);
  }
  // ears: a hollow leaf each
  for (const s of SIDES) {
    const a = [62, 644, 820], b = [140, 597, 764], d = unit(sub(b, a)), front = unit(cross(d, [0, 1, 0]).map((v) => -v)), F = unit(front.map((v, i) => v + [0, -0.15, 0.25][i])), up = cross(d, F);
    const at = (q, y, z) => { const p = [q - a[0], y - a[1], z - a[2]]; return [dot(p, d), dot(p, up), dot(p, F)]; }, L = hypot(...sub(b, a));
    main.push(part({ name: 'ear', side: s, box: [48, 150, 585, 668, 758, 832], cell: 3.6, tris: 420, skin: 'ear' + LR(s), art: (x, y, z, n, as) => { const l = 634 - (abs(x) - 65) * 0.42, e = y < l ? 2 * l - y : y; return { f: [as.f[0], e], s: [clamp(z, 771, 816), clamp(y, 606, 650)], b: [as.b[0], e] }; }, prims: [form((q, y, z) => {
      const [t, u, w] = at(q, y, z), e = clamp(t / L, -0.2, 1), wide = 30 * max(0.03, sin(PI * clamp(0.2 + 0.8 * e) ** 0.85) ** 0.75 * (1 - 0.35 * max(0, e) ** 3)), r = hypot(u / wide, w / (wide * 0.62)), shell = (r - 1) * wide * 0.62;
      return max(smax(shell, -(hypot(u / (wide - 4), (w - 6) / (wide * 0.62)) - 1) * wide * 0.6, 3), t - L, -t - 14) * 0.8;
    }, { side: s })] }));
  }

  /* ---------- his legs: rows of [y, how far out, half its width, back, front] ---------- */
  const FORE = [[940, 86, 40, 560, 664], [985, 84, 41, 553, 660], [1020, 81, 41, 553, 649], [1060, 77, 38, 560, 643], [1100, 76, 31, 564, 637], [1135, 74, 26, 570, 630], [1160, 73, 25.5, 573, 630], [1180, 72, 23, 577, 629], [1205, 72, 17.5, 580, 620], [1240, 73, 15.5, 582, 618], [1272, 75, 20, 580, 621], [1300, 76, 23.5, 579, 628], [1322, 78, 25.5, 590, 640], [1342, 80, 27.5, 598, 650]],
    HIND = [[908, 70, 28, 152, 255], [955, 78, 37, 142, 270], [985, 85, 43, 142, 292], [1015, 86, 39, 146, 288], [1045, 82, 35, 146, 268], [1075, 79, 30, 134, 246], [1100, 77, 27, 111, 222], [1118, 76, 24.5, 102, 202], [1140, 75.5, 24, 105, 182], [1165, 75, 21.5, 110, 166], [1200, 75.5, 19.5, 116, 163], [1240, 76.5, 18, 122, 169], [1275, 78, 21, 126, 179], [1300, 80, 23.5, 126, 189], [1322, 83, 27, 136, 200], [1342, 86, 28.5, 145, 206]];
  const edges = (R, y) => { let i = 1; while (i < R.length - 1 && R[i][0] < y) i++; const t = clamp((y - R[i - 1][0]) / (R[i][0] - R[i - 1][0])); return R[i].map((v, k) => mix(R[i - 1][k], v, t)); };
  for (const s of SIDES) for (const [R, fore] of [[FORE, true], [HIND, false]]) {
    const n = LR(s), skin = fore ? (x, y) => along([['sf' + n, 1140], ['kf' + n, 1196], ['kf' + n, 1282], ['ff' + n, 1316]], y)
      : (x, y, z) => { const t = y - (z - 200) * 0.25; return y < 1060 ? along([['sh' + n, 960], ['kh' + n, 1030]], t) : along([['kh' + n, 1092], ['ch' + n, 1142], ['ch' + n, 1282], ['fh' + n, 1316]], y); };
    const seen = (x, y, z, m, as) => {
      const [, c, w, z0, z1] = edges(R, y), q = c + clamp(abs(x) - c, 3 - w, w - 3), S1 = [clamp(z, z0 + 5, z1 - 5), y];
      return fore ? { f: [1434 + s * q, y], s: S1, b: [1434 + s * q, y], bv: 'front' } : { f: [2257 - s * q, y + 3], view: 'back', s: S1, b: [2257 - s * q, y + 3] };
    };
    main.push(part({ name: 'leg', side: s, box: [22, 142, fore ? 905 : 890, 1350, fore ? 545 : 95, fore ? 672 : 306], cell: 5, tris: 1150, skin, art: seen, prims: [form((q, y, z) => {
      let d = max(loft(R, { fat: 2.15, soft: 7 })(q, y, z), y - 1346, R[0][0] - 10 - y);
      if (fore) d = smin(d, max(ball(86, 940, 606, 44, 52, 56)(q, y, z), y - 990), 14);
      else d = smax(d, -capsule([76 + 26, 1112, 150], [76 + 24, 1040, 178], 9, 14)(q, y, z), 12); // hollow before the tendon of his hock
      return d;
    }, { side: s })] }));
    // cloven, with two more above that never touch the ground
    const zz = fore ? 600 : 148, cx = fore ? 81 : 88;
    main.push(part({ name: 'hoof', side: s, box: [cx - 34, cx + 34, 1326, 1366, zz - 8, zz + 76], cell: 3.8, tris: 330, skin: (fore ? 'ff' : 'fh') + n, prims: [-1, 1].map((e) => form((q, y, z) => {
      const x = (q - cx - e * (14 + 0.04 * (z - zz))) * e, u = z - zz, top = line([[0, 1336], [34, 1332], [50, 1340], [72, 1357]], u), wide = 13.5 * sqrt(max(0.02, 1 - (max(0, u - 22) / 52) ** 2)) * (0.7 + 0.32 * clamp((y - 1332) / 28));
      return max(hypot(max(abs(x) - wide + 4, 0), max(top - y + 4, 0)) - 4 + min(0, max(abs(x) - wide + 4, top - y + 4)), y - 1363, -u, u - 72);
    }, { side: s })), art: (x, y, z, m, as) => { const p = [(fore ? 602 : 152) + clamp(z - zz, 3, 62), clamp(y, 1340, 1361)]; return { f: fore ? [1434 + s * (82 + clamp((abs(x) - cx) * 0.8, -21, 21)), clamp(y, 1338, 1364)] : p, view: fore ? 'front' : 'side', s: p, b: [2257 - s * (86 + clamp(abs(x) - cx, -24, 24)), clamp(y, 1336, 1360) + 8], bv: 'back' }; } }));
    for (const e of SIDES) main.push(bar({ name: 'dew', pts: [[s * (cx - 4 + e * 11), fore ? 1300 : 1302, fore ? 593 : 142], [s * (cx - 4 + e * 12), fore ? 1314 : 1316, fore ? 586 : 134], [s * (cx - 4 + e * 11), fore ? 1328 : 1330, fore ? 585 : 133]], r: [8, 7, 0.5], n: 6, bone: (fore ? 'ff' : 'fh') + n, art: (x, y, z, m) => one('hoof', [0, 6 - 8 * m[1]]) }));
  }

  const lay = (p, f) => { const { p: P, n: N } = p.raw; for (let i = 0; i < P.length; i += 3) { const e = unit(f(P[i] / K, S.toY(P[i + 1]), S.toZ(P[i + 2]))); N[i] = e[0]; N[i + 1] = -e[1]; N[i + 2] = e[2]; } main.push(p); };
  /* ---------- fur that hangs or stands: strands of it, torn along the edge ---------- */
  main.push(part({ name: 'tail', box: [-38, 38, 784, 922, 68, 160], cell: 5, tris: 380, skin: (x, y, z) => { const t = step(796, 816, y + (120 - z) * 0.3); return { hips: 1 - t, tail: t }; }, art: (x, y, z, n, as) => ({ ...as, s: [clamp(z, 84, 146), clamp(y, 792, 912)], f: as.b, view: 'back' }), prims: [form((q, y, z) => max(789 - y, y - 920, loft([[786, 0, 12, 122, 150], [802, 0, 24, 100, 150], [835, 0, 31, 87, 130], [868, 0, 26, 80, 112], [895, 0, 14, 77, 98], [918, 0, 2, 76, 84]])(q, y, z)))] }));
  const FR = [[910, 776], [884, 812], [868, 850], [853, 896], [820, 946], [786, 992], [752, 1032], [700, 1064]], IN = [[902, 768], [838, 790], [790, 800], [770, 840], [740, 880], [706, 920], [676, 965], [640, 1010]];
  const pick = (P, v) => { const t = clamp(v, -0.01, 1.01) * (P.length - 1), i = clamp(floor(t), 0, P.length - 2); return P[i].map((e, k) => mix(e, P[i + 1][k], t - i)); };
  const mane = (u, v) => { const [z, y] = [0, 1].map((k) => mix(pick(IN, v)[k], pick(FR, v)[k], u)); return [z, y]; };
  for (const [x, back, flare, v0] of [[0, 0, 0, 0], [-26, 10, -10, 0.1], [26, 10, 10, 0.1], [-50, 30, -22, 0.2], [50, 30, 22, 0.2], [-72, 58, -26, 0.32], [72, 58, 26, 0.32]]) lay(cloth({ name: 'mane', nu: 3, nv: 10, out: x < 0 ? -1 : 1, P: (u, v) => { const [z, y] = mane(u, mix(v0, 1, v)); return [x + flare * u * u * step(-0.02, 0.3, v) + 5 * sin(v * 9 + x) * u, y - back * 0.35, z - back]; },
    bone: (u, v) => { const [z, y] = mane(u, mix(v0, 1, v)), w = spine(x, y, z), t = 0.75 * u * step(0.1, 0.5, mix(v0, 1, v)); const o = Object.fromEntries(Object.entries(w).map(([k, e]) => [k, e * (1 - t)])); o.mane = (o.mane ?? 0) + t; return o; },
    art: (X, y, z, n, as, i) => { const u = floor(i / 11) / 3, v = (i % 11) / 10; return one('mane', mane(u, mix(v0, 1, v))); } }), (X) => [clamp(X / 60, -1, 1) + (x ? 0 : 0.001), -0.25, 0.75 - abs(X) / 140]);
  const TOP = [[446, 748], [480, 741], [520, 730], [560, 721], [600, 716], [650, 712], [690, 700], [725, 680], [752, 662], [776, 650]];
  const lock = (a, u) => one('lock', [6 + 408 * abs(((a % 2) + 2) % 2 - 1), 2 + 104 * u]);
  for (const [x, low, tilt, j] of [[0, 0, 0, 0], [-15, 5, -14, 0.31], [15, 5, 14, 0.62]]) lay(cloth({ name: 'crest', nu: 2, nv: 14, out: x < 0 ? -1 : 1, P: (u, v) => { const [z, y] = pick(TOP, v), h = (44 - abs(tilt) * 0.7) * step(-0.05, 0.22, v) * step(1.04, 0.84, v); return [x + tilt * u + 4 * u * sin(v * 23 + x), y + low + 14 - (h + 14) * (u - 0.22 * u * u), z - 40 * u * u - 8 * u]; }, bone: (u, v) => { const [z, y] = pick(TOP, v); return spine(x, y, z); }, art: (X, y, z, n, as, i) => lock(j + (1.1 * (i % 15)) / 14, floor(i / 15) / 2) }), (X) => [X / 34, -1, 0]);
  // and lies in tufts over the back of his neck, each row on the one behind it
  [778, 740, 700, 660, 618, 574, 530].forEach((z, i) => { const w = [46, 52, 58, 62, 62, 54, 44][i], l = 62 + 8 * (i % 2), rnd = luck(i + 3), g = Array.from({ length: 9 }, () => rnd());
    const P = (u, v) => { const x = (2 * v - 1) * w, a = (2 * v - 1), Z = z - l * u * (1 - 0.25 * a * a), k = clamp(v, 0, 1) * 8, j = min(7, floor(k)), j2 = mix(g[j], g[j + 1], k - j); return [x * (1 + 0.1 * u), line(TOP, z) + (line(TOP, Z) - line(TOP, z)) * u + 7 * (1 - 3 * u) + 44 * a * a * (w / 78) - (20 + 16 * j2) * u * u, Z]; };
    lay(cloth({ name: 'tuft', nu: 2, nv: 8, out: -1, P, bone: (u, v) => spine(...P(0, v)), art: (x, y, zz, n, as, q) => lock(i * 0.37 + ((q % 9) / 8) * 0.55, floor(q / 9) / 2) }), (X) => [X / 80, -1, -0.35]); });
  for (const [x, j] of [[-10, 0], [0, 0.4], [10, 0.8]]) lay(cloth({ name: 'chin', nu: 2, nv: 3, out: x < 0 ? -1 : 1, P: (u, v) => [x * (1 - 0.7 * u), 782 + u * (15 + 17 * sin(PI * v)) + 8 * v, 936 + v * 48 - 12 * u], bone: () => ({ jaw: 1 }), art: (X, y, z, n, as, i) => lock(j + (0.2 * (i % 4)) / 3, floor(i / 4) / 2) }), (X) => [X / 8 || 0.2, 0.2, 0.6]);

  /* ---------- the antlers ---------- */
  const along2 = (P, L, d) => { d = clamp(d, 0, L.at(-1)); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / (L[i] - L[i - 1]); return { p: P[i - 1].map((v, k) => mix(v, P[i][k], t)), dir: unit(sub(P[i], P[i - 1]).slice(0, 3)) }; };
  const trees = {};
  for (const [k, A] of Object.entries(ANTLERS)) {
    const T = (trees[k] = stag(A)), all = A.beam.concat(...A.tines), lo = [0, 1, 2].map((i) => min(...all.map((p) => p[i])) - 26), hi = [0, 1, 2].map((i) => max(...all.map((p) => p[i])) + 26);
    const f = (x, y, z) => {
      let d = 1e3;
      T.forEach((t) => { const e = hypot(x - t.m[0], y - t.m[1], z - t.m[2]) - t.far; if (e < d + 20) d = e > 40 ? min(d, e) : smin(d, t.near(x, y, z)[0], 17); });
      // the burr he wears it on
      const q = hypot(x - A.beam[1][0], (y - 610) * 1.5, z - 857), a = atan2(z - 857, x - A.beam[1][0]);
      d = smin(d, q - 27 - 3 * sin(a * 6) - 2 * sin(a * 11 + 1), 5);
      return d + 1.1 * sin(0.11 * x + 0.07 * y) * sin(0.09 * z + 0.08 * y + 2);
    };
    const art = (x, y, z) => {
      let b = [1e9], w = 0;
      T.forEach((t, i) => { const e = t.near(x, y, z); if (e[0] + (i ? 4 : 0) < b[0]) [b, w] = [[e[0] + (i ? 4 : 0), e[1], e[2]], i]; });
      const { P, L, X: XS } = T[w], [, j, t] = b, u = P[j - 1], v = P[j], e = unit(sub(v, u).slice(0, 3)), c = u.map((q, i) => mix(q, v[i], t)), X = unit(XS[j - 1].map((v, i) => mix(mix(XS[max(0, j - 2)][i], v, clamp(t + 0.5)), XS[min(XS.length - 1, j)][i], clamp(t - 0.5)))), Y = cross(e, X), o = [x - c[0], y - c[1], z - c[2]], g = abs(atan2(dot(o, Y), dot(o, X))) / PI, l = mix(L[j - 1], L[j], t), all = L.at(-1);
      if (!w) return one('beam', [(() => { const q = (l * 1.15 + 60) % 780; return q < 390 ? q + 4 : 784 - q; })(), 3 + 104 * g], { tag: 'beam' });
      const gold = A.gold.includes(w - 1) && l / all > (w === 4 ? 0.36 : 0.42) + 0.035 * sin(g * 13 + w) + 0.03 * sin(g * 29);
      const wet = A === ANTLERS.R && w === 5 && l / all < 0.36 + 0.03 * sin(g * 21) && y > c[1] + 5 + 5 * sin(l * 0.2);
      return gold || wet ? one('gold', [clamp((l * 1.5) % 390, 3, 396), 3 + 74 * g], { tag: 'g' + w, shine: 0.5 }) : one('tine', [clamp((l / all) * 396, 3, 396), 3 + 90 * g], { tag: 't' + w });
    };
    main.push(part({ name: 'antler', box: [lo[0], hi[0], lo[1], 636, lo[2], hi[2]], cell: 5.2, tris: 3400, slack: 0.03, skin: 'head', art, prims: [form(f)] }));
  }
  // the burrs he wears them on: a ring of beads each
  for (const s of SIDES) for (let i = 0; i < 13; i++) { const a = (i / 13) * 2 * PI, c = cos(a), q = sin(a), r = 7 + 2.4 * sin(i * 2.4 + s); main.push(lathe({ name: 'burr', o: [s * 43 + 23 * c, 613 - s * 5 * c + 3 * q, 857 + 25 * q], dir: [c, 0.12, q], n: 6, bone: 'head', profile: [[-3, r], [r * 0.45, r * 0.9], [r * 0.95, r * 0.45], [r * 1.1, 0]], art: (x, y, z, n, as, k) => one('beam', [30 + 28 * i + 3 * (k % 7), 40 + 30 * (n?.[1] ?? 0)]) })); }
  const T = trees.R, Lt = trees.L;

  /* ---------- what grows on them ---------- */
  const head = { bone: 'head' }, twig = (pts, o = {}) => main.push(...briar({ name: 'twig', bark: 'dry', pts, thorn: 0, n: 4, fine: 2, ...head, ...o }));
  const coil = (t, from, to, turns, ph, o = {}) => {
    const n = max(6, Math.round(abs(turns) * 7)), pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, { p, dir } = along2(t.P, t.L, mix(from, to, u) * t.L.at(-1)), X = unit(cross(dir, [0.2, 1, 0.1])), Y = cross(dir, X), a = ph + u * turns * 2 * PI, r = p[3] + 5 + 3 * sin(u * 17); return [...[0, 1, 2].map((k) => p[k] + r * (X[k] * cos(a) + Y[k] * sin(a))), (o.r ?? 6) * (1 - 0.35 * abs(2 * u - 1) ** 3)]; });
    main.push(...briar({ name: 'vine', pts, n: 5, fine: 2, thorn: 46, spike: 17, ...head, away: (q) => { const [, j, tt] = t.near(...q), c = t.P[j - 1].map((v, k) => mix(v, t.P[j][k], tt)); return [0, 1, 2].map((k) => q[k] - c[k]); }, ...o }));
    return pts.at(-1);
  };
  const flower = (at, face, size, bone = 'head') => { main.push(bloom({ at, face, size, bone, tile: 'flower', mid: [0, 0], full: 60, n: 8, open: 1.25 })[0]); };
  const bud = (at, dir, size = 9, bone = 'head') => { const D = unit(dir); main.push(lathe({ name: 'bud', o: at, dir: D, n: 5, bone, profile: [[0, 1], [size * 0.5, size * 0.42], [size, size * 0.4], [size * 1.7, 0]], art: (x, y, z) => { const t = dot(sub([x, y, z], at), D) / size; return one('flower', [0, -14 - 24 * clamp(t / 1.7)]); } })); };
  // the right one: a vine of thorns about the beam, another in the fork, and dry twigs
  coil(T[0], 0.3, 0.86, 1.9, 0.6, { r: 6.5, seed: 3 }); coil(T[0], 0.62, 1, -1.3, 2.4, { r: 6, seed: 5 }); coil(T[3], 0.1, 0.62, 1.4, 1, { r: 5, seed: 8, frond: 90, size: 20 }); coil(T[1], 0.05, 0.6, 1.2, 2, { r: 4.6, seed: 9 });
  twig([[-280, 296, 566, 4], [-298, 270, 546, 3.4], [-306, 255, 530, 3], [-312, 236, 520, 2], [-309, 221, 512, 0.8]], { seed: 4 }); twig([[-306, 256, 529, 2.4], [-299, 240, 527, 1.8], [-296, 225, 529, 0.6]], { seed: 5 });
  twig([[-362, 386, 486, 4.4], [-364, 424, 490, 4], [-371, 447, 480, 3.4], [-388, 456, 460, 2.6], [-412, 462, 436, 0.8]], { seed: 6, thorn: 40, spike: 9 }); twig([[-364, 424, 490, 3], [-354, 444, 503, 0.8]], { seed: 7 });
  twig([[-252, 462, 652, 5], [-284, 478, 618, 4.4], [-300, 486, 598, 4], [-318, 488, 578, 3.2], [-338, 499, 552, 2.4], [-358, 503, 523, 0.8]], { seed: 8, thorn: 50, spike: 9 }); twig([[-316, 488, 580, 2.4], [-322, 502, 566, 1.6], [-318, 517, 562, 0.6]], { seed: 9 });
  twig([[-290, 482, 612, 4.2], [-277, 518, 612, 4], [-284, 550, 597, 3.4], [-304, 553, 572, 2.6], [-322, 562, 550, 0.8]], { seed: 10 }); twig([[-284, 550, 597, 2.6], [-287, 582, 591, 0.8]], { seed: 11 }); twig([[-277, 520, 612, 2.4], [-262, 530, 628, 0.8]], { seed: 12 });
  twig([[-140, 566, 802, 5], [-162, 584, 766, 4.2], [-156, 595, 726, 3.4], [-171, 603, 706, 2.6], [-188, 616, 688, 0.8]], { seed: 13, thorn: 55, spike: 9 }); twig([[-170, 602, 706, 2.6], [-160, 626, 694, 1.6], [-162, 642, 688, 0.6]], { seed: 14 });
  twig([[-60, 572, 836, 5], [-78, 536, 822, 5.4], [-72, 505, 816, 4.6], [-57, 485, 812, 3.8], [-62, 455, 810, 2.8], [-67, 407, 808, 0.8]], { seed: 15, thorn: 60, spike: 9 }); twig([[-57, 485, 812, 3], [-30, 479, 816, 2.4], [-8, 458, 822, 0.8]], { seed: 16 }); twig([[-30, 479, 816, 2.2], [-6, 489, 812, 0.8]], { seed: 17 });
  flower([-68, 436, 812], [-0.5, -0.4, 0.8], 15); flower([-47, 446, 814], [0.5, -0.2, 0.9], 16); for (const [p, d] of [[[-80, 450, 812], [-0.8, 0, 0.4]], [[-20, 497, 814], [0.6, 0.5, 0.2]], [[-314, 480, 582], [0, -1, -0.2]], [[-338, 495, 550], [-0.4, -0.8, 0]], [[-334, 322, 518], [0, -1, 0]], [[-250, 490, 628], [0.3, 0.6, 0.5]], [[-300, 470, 580], [-0.3, -0.7, 0.3]]]) bud(p, d);
  // the left one is a graft: earth in the fork of it, and roots, and it flowers
  const earth = [206, 350, 782];
  main.push(part({ name: 'moss', box: [140, 272, 300, 420, 735, 832], cell: 6.5, tris: 420, skin: 'head', art: (x, y, z, n) => one('moss', [clamp((x - 206) * 0.9, -58, 58), clamp((y - 355) * 0.75, -43, 43)]), prims: [form((x, y, z) => rock(206, 356, 784, 50, 38, 30, 7, { k: 8 })(x, y, z) + 5 * sin(x * 0.21) * sin(y * 0.26 + z * 0.2))] }));
  coil(Lt[0], 0.34, 0.95, 1.7, 0.2, { r: 6.5, seed: 21 }); coil(Lt[0], 0.55, 1, -1.2, 1.5, { r: 5.5, seed: 22 }); coil(Lt[4], 0.05, 0.62, 1.3, 1, { r: 4.6, seed: 23 }); coil(Lt[3], 0.12, 0.6, 1.1, 2.6, { r: 4.2, seed: 24 });
  twig([[158, 372, 700, 4.6], [120, 384, 706, 4], [92, 381, 704, 3.4], [78, 366, 700, 2.4], [72, 352, 698, 0.8]], { seed: 25 }); twig([[92, 381, 704, 3], [76, 396, 706, 2.4], [58, 402, 706, 0.8]], { seed: 26 }); twig([[80, 372, 702, 2.4], [66, 374, 704, 1.8], [54, 368, 706, 0.6]], { seed: 27 }); twig([[120, 384, 706, 2.6], [110, 366, 702, 0.8]], { seed: 28 });
  twig([[186, 300, 712, 4], [164, 284, 700, 3.2], [146, 288, 700, 2.4], [128, 274, 698, 0.8]], { seed: 29 }); twig([[190, 296, 724, 3], [200, 270, 728, 2.4], [192, 250, 730, 0.8]], { seed: 30 }); twig([[262, 268, 748, 3.6], [276, 272, 756, 3], [292, 252, 760, 2.4], [290, 222, 764, 0.8]], { seed: 31 }); twig([[280, 270, 757, 2.6], [304, 254, 758, 0.8]], { seed: 32 });
  twig([[196, 460, 812, 6], [180, 470, 822, 6], [158, 482, 826, 5.4], [144, 504, 828, 5], [146, 530, 838, 4]], { seed: 33, thorn: 60, spike: 9, frond: 60, size: 20 }); twig([[92, 560, 856, 5], [84, 530, 846, 5], [100, 520, 842, 4.6], [128, 530, 844, 4]], { seed: 34, frond: 40, size: 18 }); twig([[88, 526, 846, 3], [82, 502, 836, 1.6]], { seed: 35 });
  for (const [p, f, r] of [[[200, 343, 826], [0.05, -0.15, 1], 20], [[234, 393, 832], [0.45, 0, 0.9], 18], [[234, 447, 832], [0.45, 0, 0.9], 18], [[284, 325, 780], [0.6, -0.3, 0.6], 18], [[143, 478, 832], [-0.6, -0.1, 0.8], 16], [[82, 499, 842], [-0.5, -0.5, 0.8], 15], [[212, 318, 816], [0.2, -0.8, 0.6], 13], [[182, 352, 722], [-0.3, -0.3, -0.9], 17], [[222, 344, 728], [0.2, -0.4, -0.9], 18], [[262, 350, 822], [0.8, 0, 0.6], 12], [[160, 340, 806], [-0.8, -0.4, 0.4], 13]]) flower(p, f, r);
  for (const [p, d] of [[[192, 248, 730], [-0.3, -1, 0]], [[200, 262, 728], [0.8, -0.5, 0]], [[304, 254, 758], [0.4, -0.9, 0]], [[293, 268, 758], [1, 0.1, 0]], [[54, 370, 706], [-1, 0, 0]], [[58, 402, 706], [-0.2, 1, 0]], [[138, 392, 760], [-0.4, -0.8, 0.4]]]) bud(p, d);
  const lf = (at, dir, up, size, bone = 'head') => main.push(leaf({ at, dir, up, size, bone }));
  for (const [p, d, u, z] of [[[176, 332, 806], [-0.7, -0.6, 0.3], [0, -0.4, 1], 26], [[190, 326, 812], [-0.1, -0.8, 0.5], [0.3, 0, 1], 24], [[232, 366, 822], [0.8, 0.2, 0.4], [0, -0.3, 1], 26], [[196, 386, 818], [-0.2, 1, 0.3], [0, 0, 1], 24], [[222, 414, 822], [0.3, 0.9, 0.3], [0, 0, 1], 24], [[246, 410, 822], [0.8, 0.5, 0.2], [0, 0, 1], 22], [[272, 340, 786], [0.2, 0.9, 0.4], [0.5, 0, 0.8], 26], [[166, 372, 806], [-0.9, 0.3, 0.2], [0, 0, 1], 22], [[190, 366, 728], [-0.6, 0.6, -0.4], [0, 0, -1], 26], [[226, 370, 730], [0.5, 0.8, -0.3], [0, 0, -1], 26], [[122, 402, 768], [0.8, 0.4, 0.3], [0, -1, 0.4], 24], [[-52, 462, 812], [-0.6, 0.4, 0.4], [0, -1, 0.3], 18]]) lf(p, d, u, z);

  /* ---------- apples, and honey ---------- */
  const honey = (o, l, bone, r = 2.3) => glow.push(lathe({ name: 'drip', o, dir: [0, 1, 0], n: 5, bone, profile: [[0, r * 1.5], [l * 0.1, r], [l * 0.6, r * 0.7], [l - 16, r * 0.8], [l - 6, r * 1.9], [l - 2, r * 1.6], [l, 0]], art: (x, y, z, n) => one('honey', [clamp(((y - o[1]) / l) * 56, 2, 58), 6 * -n[1]]) }));
  const apple = (c, r, bone, drip, stem) => {
    glow.push(lathe({ name: 'apple', o: [c[0], c[1] - r, c[2]], dir: [0, 1, 0], n: 14, bone, profile: [[0.16, 0], [0.02, 0.22], [0.03, 0.42], [0.18, 0.72], [0.45, 0.95], [0.78, 1], [1.15, 0.92], [1.5, 0.7], [1.78, 0.42], [1.86, 0.2], [1.8, 0]].map((q) => q.map((e) => e * r)), art: (x, y, z, n) => { const a = atan2(z - c[2], x - c[0]), q = hypot(x - c[0], z - c[2]) / r; return one('apple', [1654 + 23 * q * sin(a * 2 + c[0]) * 0.95, 616 + clamp((y - c[1]) / r, -0.94, 0.9) * 25]); } }));
    main.push(bar({ name: 'stem', pts: [stem, [mix(stem[0], c[0], 0.6), mix(stem[1], c[1] - r, 0.45), mix(stem[2], c[2], 0.5)], [c[0], c[1] - r * 0.86, c[2]]], r: [2.6, 2, 2.2], n: 4, bone, art: (x, y, z, n) => one('bark', [40, 12 * n[1]]) }));
    honey([c[0], c[1] + r * 0.84, c[2]], drip, bone, 2.6);
    if (r > 25) for (const [dx, l] of [[-9, 14], [9, 20]]) honey([c[0] + dx, c[1] + r * 0.72, c[2] + 4], l, bone, 1.5);
  };
  apple([171, 427, 787], 25, 'a1', 62, B.a1); apple([219, 618, 924], 27, 'a2', 72, B.a2); apple([305, 528, 899], 25, 'a3', 50, B.a3); apple([338, 378, 784], 23, 'a4', 18, B.a4);
  for (const [p, d, u, z, b] of [[[166, 400, 790], [-0.9, -0.5, 0.2], [0, -0.7, 0.7], 32, 'a1'], [[221, 588, 918], [1, 0.45, 0], [0, -0.8, 0.6], 40, 'a2'], [[306, 500, 896], [1, -0.4, 0.1], [0, -0.7, 0.7], 42, 'a3'], [[340, 350, 784], [1, -0.35, 0.1], [0, -0.7, 0.7], 34, 'a4'], [[330, 350, 784], [-0.25, -1, 0.2], [-0.5, 0, 0.8], 30, 'a4']]) lf(p, d, u, z, b);
  honey([-238, 541, 746], 110, 'd1', 3); honey([-216, 543, 752], 26, 'd1', 1.8); honey([-256, 528, 742], 62, 'd1', 1.7); honey([-364, 452, 487], 66, 'd2', 2.3); honey([-350, 406, 494], 22, 'd2', 2.2); honey([109, 594, 957], 78, 'd3', 2.6); honey([136, 584, 965], 38, 'd3', 1.6); honey([-175, 250, 692], 54, 'd4', 2.2); honey([0, 806, 952], 36, 'jaw', 1.4);

  /* ---------- a piece of somebody's gate in the right one, and a wheel of iron with its arrows in the left ---------- */
  const fold = (v) => { const q = ((v % 340) + 340) % 340; return q < 170 ? q + 4 : 344 - q; }, iron = (pts, r, o = {}) => { const L = run(pts); main.push(bar({ name: 'iron', pts, r, n: o.n ?? 4, bone: 'head', art: (x, y, z, n, as, i) => one('iron', [fold(L[min(L.length - 1, floor(i / ((o.n ?? 4) + 1)))] * 1.4 + pts[0][1]), -18 * n[1]], { shine: 0.12 }), ...o })); };
  const gate = (x, y, d = 0) => [x - 1434, y, 672 + (x - 1225) * 0.84 + d], spear = (A, C, l, w) => { const d = unit(sub(C, A)); main.push(lathe({ name: 'spear', o: sub(C, d.map((v) => v * l)), dir: d, n: 4, bone: 'head', profile: [[-l * 0.34, w * 0.34], [-l * 0.3, w * 0.62], [-l * 0.2, w * 0.62], [-l * 0.16, w * 0.34], [0, w * 0.34], [l * 0.05, w], [l, 0]], art: (x, y, z, n) => one('iron', [60 + 100 * clamp(dot(sub([x, y, z], C), d) / l + 1), -20 * n[1]], { shine: 0.2 }) })); };
  iron(curve([gate(1216, 341), gate(1250, 351), gate(1280, 373), gate(1302, 398), gate(1314, 416), gate(1323, 420)], 2), 4.6); iron(curve([gate(1208, 384), gate(1245, 400), gate(1278, 428), gate(1304, 466), gate(1328, 497), gate(1351, 511)], 2), 4.6);
  for (const [a, c, l] of [[[1213, 432], [1246, 336], 0], [[1226, 470], [1297, 322], 27], [[1252, 482], [1323, 357], 27], [[1272, 512], [1309, 441], 18], [[1306, 508], [1332, 456], 20], [[1318, 540], [1353, 474], 20]]) { iron([gate(...a), gate(...c)].map((p, i) => (i && l ? p.map((v, k) => v + (gate(...a)[k] - v) * 0.12) : p)), 3); if (l) spear(gate(...a), gate(...c), l, 7.5); }
  const curl = (x, y, r, a0, a1, tight = 0.35, sq = 1) => iron(Array.from({ length: 10 }, (_, i) => { const t = i / 9, a = mix(a0, a1, t), q = r * mix(1, tight, t); return gate(x + cos(a) * q * sq, y + sin(a) * q); }), 2, { n: 3 });
  curl(1282, 402, 15, -2.6, 3.2); curl(1300, 425, 13, -1.2, -5.8); curl(1253, 384, 15, -1.2, 3.4); curl(1242, 322, 14, 0.4, -2.8, 0.7); curl(1262, 326, 13, 3, 7.6, 0.4);
  const WC = [200, 396, 796], e1 = unit([1, 0, 0.12]), e2 = unit([0, 1, -0.42]), ring = (a, r) => WC.map((v, i) => v + r * (e1[i] * cos(a) + e2[i] * sin(a)));
  main.push(bar({ name: 'wheel', pts: Array.from({ length: 26 }, (_, i) => ring(1.0 + (i / 25) * 4.7, 80)), r: 5.6, n: 5, bone: 'head', art: (x, y, z, n, as, i) => one('iron', [fold(floor(i / 6) * 19), -18 * n[1]], { shine: 0.1 }) }));
  for (const a of [1.2, 1.9, 2.75, 3.3, 3.95, 4.7]) iron([ring(a, 82), ring(a + 0.05, 104)], [4.5, 0.3], { n: 3 });
  const hub = [208, 408, 800];
  for (const [t, b] of [[[106, 287, 720], 1], [[279, 282, 838], 1], [[399, 418, 862], 1.2], [[76, 440, 780], 1.1], [[378, 543, 822], 1.1]]) {
    const d = unit(sub(t, hub)), n = unit(cross(d, [0, 0, 1])), P = (l, w) => hub.map((v, i) => v + d[i] * l + n[i] * w), L = hypot(...sub(t, hub));
    iron([P(20, 0), P(L - 30, 0)], 4.6 * b); spear(hub, t, 38 * b, 9 * b);
    for (const s of SIDES) iron([P(L - 34 * b, 0), P(L - 46 * b, s * 13 * b)], [3.6, 0.3], { n: 3 }); // its barbs
  }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'graft', make, { shadow: 1200 });
