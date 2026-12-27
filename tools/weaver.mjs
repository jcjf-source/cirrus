// The Halo Weaver, after her turnaround: a smiling mask of gold leaf under a white hood, two moons and a spire behind it, four jointed arms of porcelain
// with rings of light about the hands, stoles, a rag of a cloak, and skirts that never touch the floor.
// Run tools/pages.py weaver first. Writes js/mesh/foe_weaver.js.
import { sculptLocal, Raw, pipe, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, two, unit, cross, minus } from './mobkit.mjs';

function make(S) {
  const { rig, form, cloth, lathe, bar } = S, { main, glow, add, same, stuff, strip, plate, skirt, sway, reach } = kit(S), C = rig.front, B = rig.back, T = 'torso',
    gold = stuff('gold', 60), dark = stuff('dark', 60), iron = stuff('iron', 60), L = (P, y) => line(P, y), along = (P, t) => { const k = clamp(t) * (P.length - 1), i = min(P.length - 2, Math.floor(k)); return P[i].map((v, n) => mix(v, P[i + 1][n], k - i)); };

  /* ---------- trunk, neck, collar ---------- */
  const body = loft([[425, 0, 62, 1286, 1398], [450, 0, 102, 1274, 1408], [500, 0, 108, 1266, 1430], [550, 0, 100, 1266, 1447], [600, 0, 95, 1270, 1452], [622, 0, 91, 1278, 1448], [640, 0, 80, 1288, 1436], [690, 0, 87, 1284, 1440], [730, 0, 104, 1284, 1446]], { fat: 2.2, soft: 5 });
  add({ name: 'trunk', box: [-120, 120, 422, 728, 1252, 1462], cell: 6, tris: 620, skin: (x, y) => two('hips', T, step(715, 650, y)),
    art: (x, y, z, n, as) => ({ f: [C + clamp(x, -62, 62), clamp(y, 506, 690)], s: [B + clamp((z - 1356) * 0.75, -72, 72), clamp(y, 512, 692)], sv: 'back', b: [B - clamp(x, -72, 72), clamp(y, 512, 692)] }),
    prims: [form((x, y, z) => { const a = abs(x); return max(body(a, y, z) - 2.5 * bump(y - 606, 14) * sin(x * 0.16), 428 - y, y - 724); })] });
  const nape = loft([[368, 0, 36, 1318, 1394], [400, 0, 42, 1314, 1400], [446, 0, 64, 1302, 1414]]);
  add({ name: 'neck', box: [-76, 76, 366, 452, 1296, 1424], cell: 5, tris: 260, skin: (x, y) => two(T, 'head', step(420, 375, y)), art: (x, y, z, n) => ({ f: [C + clamp(x, -44, 44), clamp(y, 396, 442)], s: dark(x, y, z, n).f, sv: 'dark', b: dark(x, y, z, n).f, bv: 'dark' }),
    prims: [form((x, y, z) => { const a = abs(x), v = step(1340, 1390, z) * step(438, 392, y); return max(nape(a, y, z) + 6 * v * step(20, 10, a) - 2 * bump(a - mix(20, 6, step(392, 438, y)), 4) * v, 370 - y, y - 449); })] });
  add({ name: 'gorget', box: [-84, 84, 436, 530, 1366, 1464], cell: 4, tris: 420, skin: T, art: (x, y, z, n, as) => ({ f: [C + clamp(x, -62, 62), clamp(y, 449, 519)], s: [C + clamp(x, -62, 62), clamp(y, 449, 519)], sv: 'front', shine: 0.35 }),
    prims: [form((x, y, z) => { const a = abs(x), top = 446 - 0.06 * a, low = 523 - 0.62 * a - 5 * bump(a - 40, 14); return max(abs(body(a, y, z) - 5) - 4 - 2.5 * bump(y - top - 4, 4) - 2 * bump(y - low + 5, 4) - 2 * bump(hypot(a - 38, y - 472) - 11, 4), top - y, y - low, a - 78, 1370 - z); })] });

  /* ---------- the mask ---------- */
  const face = loft([[232, 0, 10, 1384, 1408], [242, 0, 28, 1376, 1421], [262, 0, 43, 1372, 1431], [292, 0, 50, 1370, 1434], [312, 0, 50, 1370, 1432], [335, 0, 46, 1370, 1431], [356, 0, 36, 1373, 1428], [374, 0, 23, 1378, 1424], [388, 0, 9, 1388, 1414]], { soft: 4 }),
    eye = (a, y) => max(0, 1 - hypot((a - 27) / 17, (y - 309 + 0.12 * (a - 27)) / 7) ** 2);
  add({ name: 'mask', box: [-60, 60, 226, 394, 1364, 1452], cell: 3, tris: 900, skin: 'head', art: (x, y, z, n, as) => ({ f: [C + clamp(x, -44, 44), clamp(y, 244, 384)], view: 'mask', s: gold(x, y, z, [1, 0, 0]).f, sv: 'gold', b: gold(x, y, z, n).f, bv: 'gold', shine: 0.45 }), prims: [
    form((x, y, z) => { const a = abs(x); return max(face(a, y, z) + 6 * eye(a, y) + 4 * bump(a - 15, 9) * bump(y - 306, 12) - 3 * bump(a - 26, 16) * bump(y - 292, 6) - 3.5 * bump(a - 30, 12) * bump(y - 340, 13), 234 - y, y - 390); }),
    form((x, y, z) => (hypot(x / (4 + 0.13 * max(0, y - 312)), (y - 324) / 22, (z - 1427 - 0.24 * (y - 316)) / 12) - 1) * 4, { k: 0.007 }),
    form((x, y, z) => (hypot(x / 19, (y - 356 + 0.012 * x * x) / 5, (z - 1425 + 0.012 * x * x) / 6) - 1) * 4.5, { k: 0.005 }),
  ] });

  /* ---------- hood ---------- */
  const hood = loft([[222, 0, 14, 1334, 1376], [230, 0, 32, 1312, 1404], [246, 0, 48, 1296, 1420], [275, 0, 58, 1285, 1415], [315, 0, 64, 1280, 1406], [355, 0, 73, 1276, 1404], [390, 0, 86, 1262, 1405], [420, 0, 106, 1250, 1408], [450, 0, 120, 1246, 1416], [480, 0, 124, 1243, 1422], [515, 0, 124, 1243, 1430]], { soft: 6 }),
    gap = (y) => L([[238, 0], [241, 16], [250, 32], [265, 44], [285, 51], [330, 52], [400, 53], [440, 58], [470, 65]], y),
    hem = (a) => L([[0, 474], [0.62, 474], [0.85, 452], [1.57, 432], [2.2, 452], [2.6, 480], [PI, 507]], a);
  add({ name: 'hood', box: [-136, 136, 214, 516, 1232, 1432], cell: 4.4, tris: 1350, skin: (x, y) => two(T, 'head', step(455, 375, y)),
    art: (x, y, z, n, as) => {
      const s = Math.sign(x) || 1, a = abs(x), w = L([[232, 22], [250, 42], [300, 56], [350, 70], [395, 82], [420, 88], [455, 78], [470, 60], [505, 40]], y), b = [B - clamp(x, -w, w), max(y, 236)];
      return { f: y < 335 ? [B + s * min(a, w), max(y, 236)] : [C + s * clamp(a, L([[335, 53], [400, 55], [440, 63], [470, 68]], y), L([[335, 62], [380, 76], [420, 96], [440, 90], [470, 71]], y)), min(y, 466)], view: y < 335 ? 'back' : 'front',
        s: [z, min(y, L([[1262, 455], [1290, 415], [1320, 398], [1360, 415], [1395, 450]], z))], b };
    }, prims: [form((x, y, z) => { const a = abs(x), t = atan2(a, z - 1338), g = L([[0.5, 0], [1.2, 1], [PI, 1]], t) * step(300, 400, y); return max(abs(hood(a, y, z) - 3.5 * g * sin(y * 0.11 + 1.6 * cos(t * 2)) * step(380, 430, y) - 2 * g * sin(t * 13)) - 3.5, z > 1345 ? (gap(y) - a) * 0.9 : -1, 221 - y, y - hem(t) - 3 * sin(t * 9)); })] });
  // gold along the edge of it
  for (const s of SIDES) main.push(bar({ name: 'trim', n: 4, r: 4.6, pts: Array.from({ length: 15 }, (_, i) => { const y = L([[0, 238], [0.12, 243], [0.3, 262], [0.45, 292], [1, 468]], i / 14), q = gap(y) + 0.5; let z = 1440; while (hood(q, y, z) > 2 && z > 1340) z--; return [s * q, y, z]; }), bone: (t) => two(T, 'head', step(0.8, 0.5, t)), art: gold }));

  /* ---------- two moons, a spire, and what shines between them ---------- */
  const HZ = 1346, sun = (x, y) => same('halo', [C + x, y], { shine: 0.35 }), arc = (P, r, z = 0) => { for (const s of SIDES) main.push(bar({ name: 'halo', pts: curve(P, 3).map(([q, y]) => [s * q, y, HZ + z]), r, n: 5, bone: 'head', art: sun })); };
  for (const d of [-1, 1]) main.push(cloth({ name: 'moons', nu: 1, nv: 1, out: d, P: (u, v) => [mix(-210, 210, v), mix(68, 380, u), HZ + 4 * d], bone: () => ({ head: 1 }), art: sun }));
  const thin = (n, w) => Array.from({ length: n }, (_, i) => max(0.6, w * sin((i / (n - 1)) * PI) ** 0.6));
  arc([[46, 102], [92, 130], [126, 172], [142, 216], [143, 256], [134, 290], [121, 318]], thin(19, 7.5)); arc([[48, 104], [80, 136], [97, 172], [98, 204], [84, 232], [56, 246]], thin(16, 7));
  arc([[121, 312], [116, 292], [98, 284], [76, 284], [58, 300]], thin(13, 5));
  arc([[4, 181], [40, 186], [66, 204], [80, 230]], 5); arc([[2, 222], [26, 230], [48, 250], [57, 280], [54, 304]], 6.5);
  for (const [a, b, w] of [[[138, 244], [208, 244], 6], [[124, 186], [168, 157], 5], [[30, 222], [57, 154], 4.5], [[42, 236], [88, 189], 4.5]]) for (const s of SIDES) main.push(bar({ name: 'ray', pts: [0, 0.35, 1].map((t) => [s * mix(a[0], b[0], t), mix(a[1], b[1], t), HZ]), r: [w * 0.8, w, 0.5], n: 4, bone: 'head', art: sun }));
  main.push(lathe({ name: 'spire', o: [0, 0, HZ], dir: [0, 1, 0], n: 6, bone: 'head', art: sun, profile: [[70, 0], [98, 3.5], [122, 6], [130, 11], [135, 5], [146, 5], [156, 13], [166, 6], [196, 6], [212, 11], [226, 4]] }));
  main.push(bar({ name: 'cross', pts: [[-29, 157, HZ], [-12, 156, HZ], [0, 157, HZ], [12, 156, HZ], [29, 157, HZ]], r: [0.6, 5, 8, 5, 0.6], n: 4, bone: 'head', art: sun }));
  for (const s of SIDES) main.push(lathe({ name: 'gem', o: [s * 103, 245, HZ], dir: [0, 0, 1], n: 10, bone: 'head', art: sun, profile: [[-19, 0], [-17, 9], [-11, 15], [-9, 19], [9, 19], [11, 15], [17, 9], [19, 0]] }));

  /* ---------- shoulders ---------- */
  const seen = (x, y, z) => ({ f: [C + x, y], s: [clamp(z, 1262, 1400), y], b: [B - x, y], shine: 0.33 });
  for (const s of SIDES) {
    const n = LR(s), ridge = (a, b) => { const t = (a / 100) * PI, v = b / 60, u = sin(t), q = mix(74 + 34 * u, 92 + 84 * max(0, u) ** 2.2, v); return [s * q, 484 - 68 * u - 10 * v * u ** 3 + 12 * v * (1 - u), 1334 + (80 - 6 * v) * cos(t)]; };
    plate({ name: 'wing', outline: [[0, 0], [100, 0], [100, 60], [0, 60]], fine: 9, mid: [50, 30], rings: 4, thick: 7 * s, at: ridge, bone: { [T]: 0.8, ['ua' + n]: 0.2 }, rear: 'gold', art: (a, b) => { const k = min(a, 100 - a) / 50, v = mix(0.08, 0.92, b / 60); return same('front', [C + s * mix(L([[0, 88], [1, 126]], k), L([[0, 104], [0.6, 142], [1, 166]], k), v), mix(L([[0, 468], [1, 423]], k), L([[0, 486], [0.6, 446], [1, 415]], k), v)], { shine: 0.33 }); } });
    for (const [q, z, d] of [[85, 1416, 1], [79, 1254, -1]]) main.push(lathe({ name: 'boss', o: [s * q, 481, z - 3 * d], dir: [s * 0.22, 0, d], n: 12, bone: T, art: (x, y) => ({ ...seen(x, y, 1330), s: [d > 0 ? C + x : B - x, y], sv: d > 0 ? 'front' : 'back' }), profile: [[-8, 17], [4, 20], [8, 20], [10, 16], [8, 13], [12, 8], [13, 0]] }));
    // a short wide sleeve, bound with gold, and the fold of cloth over it
    const lobe = (u, v, o = 0) => { const t = v * 2 * PI, d = (1 - cos(t)) / 2, k = u ** 0.85, top = [mix(92, 222, k), mix(434, 499, u ** 1.5)], low = [mix(88, 130, k), mix(528, 596, u)], f = (4 * sin(5 * t + 1) + 2 * sin(9 * t)) * u; return [s * (mix(top[0], low[0], d) + f * 0.6 + o * (1 - d)), mix(top[1], low[1], d) - o * (1 - d) - 8 * u * sin(d * PI), 1331 + sin(t) * (mix(50, 62, u) + o)]; },
      art = (x, y, z) => ({ f: [C + s * max(abs(x), 116), y], s: [clamp(z, 1278, 1384), min(y, L([[1278, 588], [1300, 545], [1330, 526], [1360, 545], [1384, 588]], z))], b: [B - s * max(abs(x), 112), y] }), arm = (u) => two(T, 'ua' + n, step(0.15, 0.85, u) * 0.85);
    main.push(cloth({ name: 'sleeve', nu: 6, nv: 22, out: s, P: (u, v) => lobe(u, v), bone: arm, art }));
    main.push(cloth({ name: 'fold', nu: 3, nv: 12, out: s, P: (u, v) => lobe(u * 0.6 - 0.2 * max(0, cos(v * 2 * PI)) * u, 0.68 + v * 0.64, (4 + 5 * u) * sin(v * PI) ** 0.5), bone: (u) => arm(u * 0.62), art }));
    main.push(bar({ name: 'hem', close: true, n: 3, r: 4, bone: () => arm(1), pts: Array.from({ length: 22 }, (_, i) => lobe(1, i / 22)), art }));
  }

  /* ---------- four arms, jointed like a doll's ---------- */
  const limb = (x, y) => ({ f: [C - abs(x), y], view: 'armF', s: [C - abs(x), y], sv: 'armF', b: [B + abs(x), y], bv: 'armB', shine: 0.36 }),
    // a hand, open: palm from A to E, W wide and t thick, turned towards N; and its fingers
    open = ({ s, bone, A, E, N, W, t, fingers, tris }) => {
      const e = minus(E, A), l = hypot(...e), X = e.map((v) => v / l), k = N[0] * X[0] + N[1] * X[1] + N[2] * X[2], Z = unit(N.map((v, i) => v - X[i] * k)), Y = cross(Z, X), all = [A, E, ...fingers.flat()], lo = (i) => min(...all.map((p) => p[i])) - 26, hi = (i) => max(...all.map((p) => p[i])) + 26;
      add({ name: 'hand', side: s, box: [lo(0), hi(0), lo(1), hi(1), lo(2), hi(2)], cell: 3, tris, skin: bone, art: limb, prims: [
        form((q, y, z) => { const p = [q - A[0], y - A[1], z - A[2]], d = (a) => p[0] * a[0] + p[1] * a[1] + p[2] * a[2], u = d(X), v = clamp(u / l), w = mix(0.62, 1, step(0, 0.55, v)) * W; return max((hypot(d(Y) / w, (d(Z) + 3 * bump(d(Y), W * 0.5) * v) / t) - 1) * t * 0.85, -u - 6, u - l - 5); }, { side: s, k: 0.007 }),
        ...fingers.map((P, i) => { const f = pipe(P, P.map((_, j) => mix(i ? 7.4 : 9.4, 4.4, j / (P.length - 1)))); return form(f, { side: s, k: 0.005 }); }),
        form(pipe([A.map((v, i) => v - X[i] * 12), A], 13), { side: s, k: 0.004 }),
      ] });
    },
    // a ring of light round `o`, facing the way `d` points
    ring = (s, o, d, r, bone, turn = 0) => {
      for (const [R, w, n, tip] of [[r, 3, 28, 0], [r * 0.87, 1.7, 22, 0.1]]) {
        const m = new Raw(false), D = unit([s * (d[0] + tip), d[1] + tip, d[2] - tip]), U = unit(cross(D, [0, 0, 1])), V = cross(D, U);
        m.tube(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI + turn; return S.at(...[0, 1, 2].map((k) => (k ? o[k] : s * o[0]) + R * (U[k] * cos(a) + V[k] * sin(a)))); }), w * S.K, 3, tip ? [0.5, 0.2, 0.035] : [0.66, 0.32, 0.075], [[rig.BONES[bone], 1]], true);
        glow.push({ raw: m.mesh, name: 'ring' });
      }
    };
  for (const s of SIDES) for (const low of [0, 1]) {
    const n = LR(s) + (low ? '2' : ''), [P, E, W] = low ? rig.low : rig.arm, at = (a, b, t) => a.map((v, k) => mix(v, b[k], t)), k = low ? 0.92 : 1, near = (P, r) => { const c = (i) => P.map((p) => p[i]); return [0, 1, 2].flatMap((i) => [min(...c(i)) - r, max(...c(i)) + r]); };
    const U = [at(P, E, low ? 0.1 : 0.25), at(P, E, 0.6), at(P, E, 0.9)], up = unit(minus(E, P)), F = [0.04, 0.12, 0.3, 0.52, 0.74, 0.9, 1].map((t) => at(E, W, t)), on = unit(minus(W, E));
    add({ name: 'upper', side: s, box: near(U, 34), cell: 5, tris: 150, skin: 'ua' + n, art: limb, prims: [form((() => { const d = pipe(U, [27, 26, 24].map((r) => r * k)); return (q, y, z) => max(d(q, y, z), (q - E[0]) * up[0] + (y - E[1]) * up[1] + (z - E[2]) * up[2] + 15); })(), { side: s })] });
    main.push(lathe({ name: 'elbow', o: [s * E[0], E[1], E[2]], dir: [s * up[0], up[1], up[2]], n: 10, bone: 'ua' + n, art: (x, y, z) => limb(E[0] + clamp(abs(x) - E[0], -13, 13), E[1] + clamp(y - E[1], -18, 18), z), profile: [[-22, 12], [-15, 20], [-8, 22], [-3, 18], [3, 18], [8, 22], [15, 19], [22, 8]].map(([a, r]) => [a, r * k]) }));
    add({ name: 'fore', side: s, box: near(F, 36), cell: 4.4, tris: 420, skin: 'la' + n, art: limb, prims: [
      form((() => { const d = pipe(F, [21, 26, 28.5, 25, 19.5, 17, 18].map((r) => r * k)), l = hypot(...minus(W, E)); return (q, y, z) => { const u = (q - E[0]) * on[0] + (y - E[1]) * on[1] + (z - E[2]) * on[2]; return max(d(q, y, z) - 2.4 * step(l * 0.6, l * 0.63, u) - 3 * step(l - 9, l - 6, u), 8 - u, u - l - 2); }; })(), { side: s }),
      // the point of the elbow
      ...(low ? [] : [form(pipe([at(E, W, 0.2).map((v, i) => v + [6, 22, -4][i]), [E[0] + 2, E[1] + 31, E[2] - 10]], [10, 2]), { side: s, k: 0.008 })]),
    ] });
    if (low) {
      open({ s, bone: 'ha' + n, A: [310, 703, 1386], E: [364, 728, 1424], N: [-0.15, -0.55, 0.8], W: 24, t: 13, tris: 620, fingers: [[[326, 698, 1394], [352, 684, 1416], [376, 680, 1428], [399, 676, 1436]], [[366, 722, 1424], [386, 738, 1444], [404, 748, 1454], [421, 759, 1460]], [[364, 732, 1422], [382, 742, 1442], [393, 736, 1456], [402, 726, 1460]], [[354, 738, 1418], [366, 750, 1438], [370, 744, 1454]], [[342, 740, 1412], [350, 754, 1430], [352, 748, 1446]]] });
      ring(s, [314, 701, 1390], on, 88, 'ha' + n);
    } else {
      open({ s, bone: 'ha' + n, A: [352, 463, 1406], E: [404, 437, 1424], N: [-0.2, -0.45, 0.85], W: 25, t: 13, tris: 620, fingers: [[[362, 446, 1414], [369, 420, 1426], [376, 402, 1431], [379, 387, 1432]], [[392, 426, 1426], [398, 414, 1444], [393, 412, 1458]], [[402, 428, 1426], [408, 412, 1440], [405, 397, 1448]], [[410, 432, 1424], [424, 416, 1434], [432, 396, 1440], [435, 379, 1441]], [[410, 442, 1420], [430, 424, 1428], [446, 406, 1433], [464, 390, 1434]]] });
      ring(s, [403, 424, 1424], unit([on[0] + 0.06, on[1] - 0.05, on[2]]), 85, 'ha' + n, 1); ring(s, [355, 467, 1402], on, 69, 'ha' + n, 3);
    }
  }

  /* ---------- skirts ---------- */
  const ZC = 1330, gown = loft([[690, 0, 88, 1284, 1442], [750, 0, 122, 1284, 1450], [800, 0, 137, 1278, 1456], [900, 0, 158, 1257, 1465], [1000, 0, 188, 1224, 1474], [1100, 0, 240, 1173, 1482], [1200, 0, 304, 1124, 1492], [1260, 0, 324, 1106, 1500], [1360, 0, 338, 1082, 1508]], { fat: 2.1 }), goes = sway(0.14);
  skirt({ y0: 692, y1: 1354, R: (a, y) => reach(gown, a, y, ZC), zc: ZC, nu: 13, nv: 56, bone: goes, views: ['skirtF', 'skirtS', 'skirtB'], fold: 9, waves: 9 });
  // what lies on them before: a place on the front of them, lift further out
  const lies = (x, y, lift) => { const w = L([[690, 110], [800, 165], [900, 190], [1000, 225], [1100, 285], [1200, 350], [1360, 390]], y), f = L([[690, 1442], [800, 1456], [1000, 1474], [1200, 1492], [1360, 1508]], y); return ZC + (f - ZC) * Math.sqrt(1 - min(0.94, abs(x) / w) ** 2) + lift; },
    hung = (u, x, z) => goes(u, atan2(x, z - ZC)),
    length = (view, l, r, lift, nu = 14, nv = 4) => main.push(cloth({ name: view, nu, nv, out: 1, P: (u, v) => { const a = along(l, u), b = along(r, u), x = mix(a[0] - 5, b[0] + 5, v) - C, y = mix(a[1], b[1], v); return [x, y, lies(x, y, lift * step(0, 0.3, u) + 3 + 7 * sin(v * 5 + u * 3) * u)]; }, bone: (u, v) => { const x = mix(along(l, u)[0], along(r, u)[0], v) - C; return hung(u * 0.9, x, lies(x, along(l, u)[1], 0)); }, art: (x, y) => same(view, [C + x, y]) }));
  length('one', [[463, 758], [463, 830], [463, 900], [462, 1000], [450, 1082], [410, 1132], [380, 1185], [350, 1240], [330, 1290], [330, 1326]], [[592, 758], [582, 820], [566, 885], [549, 980], [542, 1050], [522, 1120], [500, 1170], [486, 1230], [475, 1290], [465, 1326]], 30);
  length('two', [[440, 762], [424, 850], [398, 915], [370, 1000], [340, 1060], [308, 1120], [270, 1190], [244, 1256], [240, 1300], [240, 1358]], [[466, 762], [455, 870], [444, 940], [428, 1010], [406, 1082], [380, 1135], [342, 1185], [322, 1240], [316, 1300], [325, 1358]], 18);
  length('three', [[588, 762], [607, 830], [622, 890], [638, 960], [650, 1040], [678, 1120], [708, 1180], [716, 1240], [715, 1300], [706, 1358]], [[626, 762], [646, 850], [668, 895], [684, 935], [702, 1000], [728, 1090], [758, 1160], [780, 1240], [790, 1290], [792, 1358]], 18);

  /* ---------- belts, chains, charms ---------- */
  add({ name: 'corset', box: [-108, 108, 612, 704, 1268, 1464], cell: 4.6, tris: 620, skin: (x, y) => two('hips', T, 0.4), art: (x, y, z, n) => ({ f: [C + clamp(x, -80, 80), clamp(y, 626, 690)], s: [B + clamp((z - 1356) * 0.8, -78, 78), clamp(y, 634, 688)], sv: 'back', b: [B - clamp(x, -78, 78), clamp(y, 634, 688)], shine: 0.2 }), prims: [
    form((x, y, z) => { const a = abs(x), f = step(1340, 1420, z), top = mix(632, 621 + 14 * step(5, 70, a), f), low = 697, w = bump(y - 670, 13) ** 0.4; return max(abs(body(a, y, z) - 4 - 3 * w - 2 * bump(y - top - 4, 4)) - 4, top - y, y - low); })] });
  main.push(lathe({ name: 'buckle', o: [0, 671, 1444], dir: [0, 0, 1], n: 16, bone: 'hips', art: (x, y) => same('front', [C + clamp(x, -18, 18), y], { shine: 0.3 }), profile: [[-4, 20], [8, 20], [11, 17], [9, 14], [12, 9], [14, 0]] }));
  for (const s of SIDES) {
    const ring = (a, o) => { const y = 726 + s * 48 * sin(a), r = reach(gown, a, y, ZC) + o; return [r * sin(a), y, ZC + r * cos(a)]; }, on = (a, y, o) => { const r = reach(gown, a, y, ZC) + o; return [s * r * sin(a), y, ZC + r * cos(a)]; };
    strip({ name: 'strap', pts: Array.from({ length: 28 }, (_, i) => ring((i / 28) * 2 * PI, s > 0 ? 9 : 14)), w: 27, h: 5, close: true, out: (p) => [p[0], 0, p[2] - ZC], bone: 'hips', art: (x, y, z) => (z > ZC + 40 && abs(x) < 118 ? same('front', [C + x, y]) : z < ZC - 40 && abs(x) < 125 ? same('back', [B - x, y]) : dark(x, y, z, [x, 0, z - ZC])) });
    // coins, before and behind, and a chain between the last of them
    const q0 = (q, y, z, o = 17) => on(atan2(q, (z > ZC ? 1 : -1) * 110), y, o), coins = [[62, 703, 1], [60, 722, 1], [66, 741, 1], [73, 761, 1], [81, 780, 1], [92, 796, 1], [59, 702, -1], [64, 722, -1], [69, 742, -1], [73, 760, -1], [79, 778, -1]];
    for (const [q, y, d] of coins) { const p = q0(q, y, ZC + d); main.push(lathe({ name: 'coin', o: p, dir: [p[0] * 0.6, 0, p[2] - ZC], n: 8, bone: 'hips', art: iron, profile: y < 710 ? [[-3, 7], [0, 12], [4, 12], [4, 7]] : [[-4, 9], [2, 10], [5, 6], [6, 0]] })); }
    main.push(S.chain({ pts: Array.from({ length: 12 }, (_, i) => { const t = i / 11; return on(mix(0.72, PI - 0.66, t), mix(798, 780, t) + 26 * sin(t * PI), 8); }), l: 21, w: 0.62, bone: () => ({ hips: 1 }), sides: 3, around: 5, art: iron }));
    // her left hangs a charm behind her, her right a wheel
    const a = PI - (s > 0 ? 0.62 : 0.68), o = on(a, s > 0 ? 896 : 842, 10), sk = 'sk' + LR(s), spin = (c, r, bone, n = 8, tail = 46, face = 1) => {
      main.push(bar({ name: 'charm', pts: S.hoop(c, [0, 0, 1], r, 10), r: r * 0.17, n: 3, close: true, bone, art: iron }));
      for (let i = 0; i < n; i++) { const t = (i / n) * 2 * PI + PI / 2; main.push(bar({ name: 'spike', pts: [r * 0.95, i ? r * 1.65 : r + tail].map((e) => [c[0] + e * cos(t), c[1] + e * sin(t), c[2]]), r: [r * 0.14, 0.4], n: 3, bone, art: iron })); }
    };
    main.push(S.chain({ pts: [on(PI - 0.62, 786, 12), [o[0], o[1] - (s > 0 ? 18 : 22), o[2]]], l: 21, w: 0.6, bone: () => ({ [sk]: 1 }), sides: 3, around: 5, art: iron }));
    if (s > 0) main.push(lathe({ name: 'charm', o: [o[0], 876, o[2]], dir: [0, 1, 0], n: 6, bone: sk, art: iron, profile: [[-4, 0], [4, 7], [18, 13], [28, 9], [34, 4], [66, 0]] }));
    else { spin(o, 17, sk); main.push(lathe({ name: 'charm', o, dir: [0, 0, 1], n: 8, bone: sk, art: iron, profile: [[-5, 0], [-3, 8], [3, 8], [5, 0]] })); }
    // black tongues of leather, a star at the end of each
    const l = [[430, 790], [411, 850], [380, 888], [338, 920], [310, 956], [291, 998], [295, 1018]], r = [[460, 790], [442, 842], [413, 890], [368, 920], [342, 956], [327, 1008], [320, 1020]], bone = (u) => { const h = step(0, 0.3, u); return { hips: 1 - h, [sk]: h * 0.7, front: h * 0.3 }; };
    main.push(cloth({ name: 'tongue', nu: 10, nv: 2, out: s, P: (u, v) => { const p = along(l, u), q = along(r, u), x = C - mix(p[0] - 2, q[0] + 2, v); return [s * x, mix(p[1], q[1], v), mix(lies(x, p[1], 20), 1448, step(0.25, 0.8, u)) + 5 * sin(v * PI)]; }, bone, art: (x, y) => same('ribbon', [C - abs(x), y]) }));
    spin([s * 233, 1042, 1448], 16, sk, 8, s > 0 ? 50 : 16);
  }
  // what is cut out of the painting link by link: the chains before her, and those on her breast
  main.push(cloth({ name: 'charm', nu: 5, nv: 3, out: 1, P: (u, v) => { const x = mix(484, 580, v) - C, y = mix(742, 960, u); return [x, y, lies(x, y, 38)]; }, bone: (u) => two('hips', 'front', step(0, 0.3, u)), art: (x, y) => same('charm', [C + x, y]) }));
  main.push(lathe({ name: 'medal', o: [-15, 881, lies(-15, 881, 36)], dir: [0, 0, 1], n: 8, bone: 'front', art: (x, y) => same('charm', [515 + clamp(x + 15, -18, 18), clamp(y, 864, 898)]), profile: [[0, 21], [5, 21], [8, 16], [10, 0]] }));
  main.push(cloth({ name: 'chain', nu: 4, nv: 6, out: 1, P: (u, v) => { const x = mix(-54, 54, v), y = mix(494, 608, u); let z = 1470; while (body(abs(x), y, z) > 0 && z > 1380) z--; return [x, y, z + 9]; }, bone: () => ({ [T]: 1 }), art: (x, y) => same('neck', [C + x, y]) }));
  main.push(lathe({ name: 'star', o: [0, 563, 1454], dir: [0, 0, 1], n: 6, bone: T, art: (x, y) => same('neck', [C + x * 0.8, y]), profile: [[0, 10], [5, 7], [7, 0]] }));

  /* ---------- stoles and the rag of a cloak ---------- */
  const outer = [[422, 482], [414, 545], [405, 605], [391, 665], [372, 722], [344, 772], [304, 830], [252, 880], [206, 928], [166, 988], [138, 1030], [112, 1075]], inner = [[468, 498], [463, 560], [453, 620], [437, 688], [416, 745], [391, 798], [352, 856], [302, 908], [262, 964], [235, 1026], [220, 1080], [222, 1168]];
  for (const s of SIDES) {
    const n = LR(s);
    main.push(cloth({ name: 'stole', nu: 17, nv: 4, out: s, P: (u, v) => { const a = along(outer, u), b = along(inner, u), x = C - mix(a[0] - 5, b[0] + 5, v), y = mix(a[1], b[1], v), k = [L([[0, 1410], [0.3, 1412], [0.6, 1408], [1, 1364]], u), L([[0, 1421], [0.2, 1449], [0.35, 1458], [0.6, 1452], [1, 1432]], u)]; return [s * x, y, mix(k[0], k[1], v) + 5 * sin(v * PI) + 6 * sin(u * 9 + v * 2) * u]; },
      bone: (u) => { const a = step(0.02, 0.35, u), b = step(0.4, 0.75, u); return { [T]: 1 - a, ['wi' + n]: a * (1 - b), ['wj' + n]: a * b }; }, art: (x, y) => same('stole', [C - abs(x), y]) }));
    const edge = [[424, 474], [368, 540], [318, 640], [310, 730], [276, 782], [200, 828], [140, 872], [90, 908], [32, 938], [28, 1040]], near = [[466, 474], [448, 560], [434, 680], [428, 760], [414, 830], [400, 878], [386, 920], [374, 960], [364, 990], [358, 1012]];
    // a face to either side: brown within, as pale as the rest of her without
    for (const d of [-1, 1]) main.push(cloth({ name: 'cape', nu: 13, nv: 5, out: -s * d, P: (u, v) => { const a = along(edge, u), b = along(near, u); return [s * (C - mix(a[0], b[0], v)), mix(a[1], b[1], v), mix(L([[0, 1258], [0.35, 1238], [0.6, 1180], [1, 1080]], u), L([[0, 1254], [0.35, 1246], [0.6, 1216], [1, 1168]], u), v) + 15 * sin(v * 9 + 1 + 2 * u) * step(0, 0.5, u) + 2.5 * d]; },
      bone: (u) => { const c = step(0, 0.15, u), t = step(0.35, 0.65, u); return { [T]: 1 - c, cape: c * (1 - t), train: c * t }; }, art: (x, y) => same(d > 0 ? 'cape' : 'capeB', [C - abs(x), y]) }));
  }

  /* ---------- feet, that point at the ground ---------- */
  for (const s of SIDES) {
    const n = LR(s), art = (x, y, z) => ({ f: [C + s * clamp(abs(x), 12, 62), y], view: 'shoeF', s: [z, y], sv: 'shoeS', b: [B - s * clamp(abs(x), 12, 64), y], bv: 'shoeB', shine: 0.33 }), shin = loft([[1150, 39, 26, 1284, 1346], [1240, 38, 17, 1292, 1334], [1290, 38, 22, 1288, 1344], [1312, 38, 28, 1282, 1354]]), sole = loft([[1306, 37, 20, 1290, 1346], [1330, 36, 25, 1272, 1356], [1350, 35, 26, 1262, 1362], [1372, 35, 27, 1284, 1366], [1400, 34, 26, 1312, 1376], [1425, 34, 17, 1342, 1383], [1441, 34, 7, 1364, 1384]], { soft: 4 });
    add({ name: 'shin', side: s, box: [6, 74, 1150, 1320, 1276, 1360], cell: 5.4, tris: 150, skin: 'sn' + n, art: (x, y, z) => art(x, max(y, 1272), clamp(z, 1294, 1338)), prims: [form((q, y, z) => max(shin(q, y, z), 1156 - y, y - 1313 + 0.25 * abs(q - 38)), { side: s })] });
    add({ name: 'shoe', side: s, box: [4, 68, 1300, 1448, 1256, 1390], cell: 4.2, tris: 460, skin: 'ft' + n, art, prims: [form((q, y, z) => max(sole(q, y, z), -max(abs(y - 1369 - 0.2 * (z - 1290)) - 2, z - 1300), 1306 - y, y - 1443), { side: s })] });
  }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'weaver', make, { shadow: 800 });
