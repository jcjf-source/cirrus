// The Guest Beneath the Table, after its turnaround: a banquet table laid for a feast that has been going on too long. Under the cloth it is a carcass of
// gilt works with cherubs' faces in it, a mouth in a picture frame with a candelabrum burning in the throat, four wings, and eight jointed marble arms to go about on.
// The picture of its side looks to the left; tools/skin_banquet.py turns it round, and z here is counted after that. Run that first. Writes js/mesh/boss_banquet.js.
import { sculptLocal, curve, loft, line, step, mix, clamp, outline, block, ball, smax, smin, Raw, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';

const unit = (v) => { const l = hypot(...v) || 1; return v.map((e) => e / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  add3 = (a, b, k = 1) => a.map((e, i) => e + b[i] * k), fold = (v, l, r) => { const w = r - l, t = ((((v - l) / w) % 2) + 2) % 2; return l + (t > 1 ? 2 - t : t) * w; },
  luck = (seed) => { let i = 0; return () => { const v = sin(seed * 78.233 + ++i * 37.719) * 43758.5453; return v - Math.floor(v); }; };
// the way the lips run, seen from above: [q, z], and how far along each is
const lip = (P) => {
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const at = (s) => { let i = 1; while (i < P.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]), d = unit([P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]]); return { p: [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)], n: [-d[1], d[0]] }; };
  return {
    long: L.at(-1), at,
    near(q, z) {
      let best = [1e9, 0];
      for (let i = 1; i < P.length; i++) {
        const [ax, az] = P[i - 1], ex = P[i][0] - ax, ez = P[i][1] - az, t = clamp(((q - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), d = hypot(q - ax - ex * t, z - az - ez * t);
        if (d < best[0]) best = [d, L[i - 1] + t * (L[i] - L[i - 1])];
      }
      return best;
    },
  };
};
const UP = lip([[0, 1764], [20, 1763], [40, 1757], [58, 1746], [72, 1732], [84, 1713], [95, 1688], [104, 1655], [110, 1605]]), LOW = lip([[0, 1728], [18, 1727], [36, 1721], [52, 1711], [66, 1697], [80, 1672], [92, 1640], [101, 1605], [106, 1572]]),
  upTop = [[0, 590], [14, 594], [24, 608], [40, 612], [60, 626], [80, 645], [121, 668], [168, 706], [218, 750]], upLow = [[0, 662], [38, 657], [77, 672], [121, 704], [168, 745], [218, 785]],
  lowTop = [[0, 994], [36, 988], [74, 962], [120, 925], [162, 890], [203, 868]], lowLow = [[0, 1053], [12, 1050], [24, 1030], [38, 1022], [55, 1012], [74, 1006], [120, 985], [162, 962], [203, 945]];

function make({ rig, K, read, form, part, cloth, chain, lathe, bar, hoop, leaf, one }) {
  const main = [], glow = [], glass = [], put = (...q) => main.push(...q.flat()), sculpt = (o) => main.push(part(o)), lum = (view, x, y) => { const c = read(view, x, y); return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; };
  // smooth little balls want smooth normals: away from the middle
  const smoothed = (m, o) => { const c = [o[0] * K, (rig.floor - o[1]) * K, (o[2] - rig.side) * K]; for (let v = 0; v < m.raw.p.length; v += 3) unit([0, 1, 2].map((i) => m.raw.p[v + i] - c[i])).forEach((e, i) => { m.raw.n[v + i] = e; }); return m; };
  const two = (a, b, t) => ({ [a]: 1 - t, [b]: t });
  // a stuff by the yard, folded back and forth, on whatever faces any way
  const yard = (view, w, h, k = 1, shine = 0) => (x, y, z, n) => ({ f: [fold(x * k, -w, w), fold((y - 900) * k, -h, h)], s: [fold(z * k, -w, w), fold((y - 900) * k, -h, h)], b: [fold(x * k, -w, w), fold((y - 900) * k, -h, h)], view, sv: view, bv: view, shine });
  const gold = yard('gold', 98, 58), iron = yard('iron', 98, 58), pewter = yard('pewter', 78, 48, 1, 0.35), china = yard('china', 78, 48), marble = yard('marble', 146, 146), steel = yard('steel', 46, 28, 1, 0.3);

  /* ---------- the table and its cloth ---------- */
  const X = 243, Z0 = 1015, Z1 = 1705, RC = 24, W1 = X - RC, D1 = (Z1 - Z0) / 2 - RC, MID = (Z0 + Z1) / 2, Q4 = (PI / 2) * RC, ROUND = 4 * (W1 + D1) + 4 * Q4;
  // once round its edge from the middle of its back, by its left side: where, and which way is out
  const edge = (v) => {
    let d = (((v % 1) + 1) % 1) * ROUND;
    const legs = [[W1, [0, -1], (t) => [t, Z0]], [Q4, 0, [W1, MID - D1], -PI / 2], [2 * D1, [1, 0], (t) => [X, MID - D1 + t]], [Q4, 0, [W1, MID + D1], 0], [2 * W1, [0, 1], (t) => [W1 - t, Z1]], [Q4, 0, [-W1, MID + D1], PI / 2], [2 * D1, [-1, 0], (t) => [-X, MID + D1 - t]], [Q4, 0, [-W1, MID - D1], PI], [W1, [0, -1], (t) => [-W1 + t, Z0]]];
    for (const [l, n, f, a0] of legs) {
      if (d <= l) { if (n) return { p: f(d), n }; const a = a0 + (d / l) * (PI / 2), c = [cos(a), sin(a)]; return { p: [f[0] + c[0] * RC, f[1] + c[1] * RC], n: c }; }
      d -= l;
    }
    return { p: [0, Z0], n: [0, -1] };
  };
  const linen = (x, y, z) => { const p = [x + 49, z - Z0]; return one('linen', p); };
  put(cloth({ name: 'top', nu: 4, nv: 60, out: 1, P: (u, v) => { const { p } = edge(v), k = 0.004 + 0.996 * u; return [p[0] * k, 559 + 2 * k ** 6 - 1.2 * sin(p[0] * 0.05 * k) * sin(p[1] * 0.031 * k), MID + (p[1] - MID) * k]; }, bone: () => ({ table: 1 }), art: linen }));
  const corner = (n) => (4 * n[0] * n[0] * n[1] * n[1]) ** 0.7;
  put(cloth({ name: 'skirt', nu: 9, nv: 104, out: -1, P: (u, v) => {
    const { p, n } = edge(v), c = corner(n), long = 248 + 66 * step(0.02, 0.5, c), d = long * u * (0.4 + 0.6 * u), s = v * ROUND,
      front = step(0.75, 0.98, n[1]) * step(178, 96, abs(p[0])) * step(0, 44, d),
      wave = step(10, 150, d) * (5 * sin(s * 0.052) + 4 * sin(s * 0.031 + 1.3) + 3 * sin(s * 0.11)) * (1 - 0.7 * front) + 9 * c * step(30, 200, d) * sin(s * 0.16),
      out = line([[0, 0], [5, 4], [14, 8], [45, 19], [130, 31], [200, 43], [320, 52]], d) + wave;
    return [p[0] + n[0] * out, 561 + d, p[1] + n[1] * out * (n[1] > 0 ? 0.5 : 1) + 24 * front * (1 - 0.25 * step(60, 170, d))];
  }, bone: (u, v) => {
    const { p, n } = edge(v), k = step(0.02, 0.3, u), f = max(0, n[1]) ** 2, b = min(0, n[1]) ** 2, s = n[0] ** 2, t = f + b + s, jaw = 0.75 * step(0.75, 0.98, n[1]) * step(190, 100, abs(p[0])) * k;
    return { table: (1 - k) * (1 - jaw), clF: ((k * f) / t) * (1 - jaw), clB: (k * b) / t, [n[0] > 0 ? 'clL' : 'clR']: (k * s) / t, snout: jaw };
  }, art: (x, y, z, n, as, i) => {
    // on a flat side only the picture of that side, whichever way a fold of it may turn. At the corners one goes over into the other
    const Y = max(y, 572 + (y - 561) * 0.4), at = (p) => [p[0], Y], e = edge((i % 105) / 104).n, f = at(as.f), s = at(as.s), b = at(as.b), all = (p, view) => ({ f: p, s: p, b: p, view, sv: view, bv: view, tag: view });
    return e[1] > 0.97 ? all(f, 'clothF') : e[1] < -0.97 ? all(b, 'clothB') : abs(e[0]) > 0.97 ? all(s, 'clothS') : { f, s, b, view: 'clothF', sv: 'clothS', bv: 'clothB', tag: 'c' };
  } }));
  // and one whole piece more before its mouth, that is there only for as long as it passes for a table. It is made of the painting of its back
  put(cloth({ name: 'apron', nu: 6, nv: 22, out: -1, P: (u, v) => { const x = mix(244, -244, v), d = 256 * u, r = step(10, 150, d); return [x * (1 + 0.05 * r), 560 + d, 1716 + line([[0, 0], [14, 7], [45, 15], [130, 24], [256, 32]], d) + r * (5 * sin(x * 0.052) + 4 * sin(x * 0.083 + 1.3))]; }, bone: () => ({ apron: 1 }), art: (x, y) => one('clothB', [rig.back - x, max(y, 572 + (y - 561) * 0.4)]) }));
  main.push({ ...part({ name: 'ghost', box: [-250, 250, 555, 770, 1000, 1720], cell: 12, tris: 40, skin: 'table', prims: [form(block(0, 665, 1360, 246, 100, 350, 20))] }), ghost: true });

  /* ---------- the carcass ---------- */
  const rows = [[738, 0, 150, 1130, 1625], [790, 0, 172, 1108, 1640], [860, 0, 178, 1098, 1635], [920, 0, 160, 1112, 1600], [965, 0, 128, 1150, 1540], [1000, 0, 84, 1200, 1500], [1022, 0, 30, 1290, 1420]], trunk = loft(rows, { fat: 2.7, soft: 8 });
  const gullet = ball(0, 825, 1650, 122, 116, 215);
  sculpt({ name: 'carcass', box: [-200, 200, 730, 1030, 1070, 1660], cell: 7, tris: 2300, skin: (x, y) => ({ hull: 1 }),
    prims: [form((x, y, z) => { const d = max(trunk(abs(x), y, z), y - 1024, 736 - y, z > 1420 ? -gullet(x, max(y, 825), z) : -1e3); if (d > 30) return d; const l = abs(x) > 120 || z > 1160 ? lum('mech', z, y) : lum('back', rig.back - x, y); return d + 6 - 26 * clamp(l, 0, 0.6); }, { range: [0, 1] })],
    art: (x, y, z, n) => { const m = [clamp(z, 1084, 1636), clamp(y, 744, 1020)], t = [clamp(1360 + x * 1.2, 1084, 1636), m[1]], plate = abs(x) < 112 && n[2] < -0.3;
      // what looks up has no picture: it gets the works at its side, laid over
      if (abs(n[1]) > 0.5 && y < 850 || y < 772) return { ...one('mech', [fold(z + 0.5 * x, 1290, 1500), 790 + fold(abs(x) + (y - 740) * 1.2, 0, 100)]), tag: 't' };
      return { f: t, view: 'mech', s: m, sv: 'mech', b: plate ? [rig.back - x, max(746, y)] : t, bv: plate ? 'back' : 'mech', tag: plate ? 'p' : 'm' }; } });
  // the hasp that shuts it behind
  const behind = (x, y) => one('back', [rig.back - clamp(x, -52, 46), clamp(y, 812, 980)]);
  sculpt({ name: 'hasp', box: [-60, 60, 805, 990, 1070, 1125], cell: 4, tris: 420, skin: 'hull', prims: [form(block(0, 900, 1096, 33, 78, 14, 4)), form((x, y, z) => max(hypot(y - 831, z - 1092) - 19, abs(x) - 45) + 2 * step(26, 30, abs(x)) * step(46, 40, abs(x)) * 0, { k: 0.004 }), form(block(0, 905, 1083, 19, 58, 5, 3))], art: (x, y, z, n) => (n[2] < -0.3 ? behind(x, y) : gold(x, y, z, n)) });
  // rings for its shoulders, a hoop of gilt and one of iron inside it
  for (const s of SIDES) for (const [o, d, r, t] of [[[182, 866, 1482], [1, 0, 0.12], 62, 7], [[134, 926, 1366], [0.8, 0.6, 0.1], 43, 6], [[168, 934, 1296], [1, 0.1, -0.1], 46, 5.5], [[104, 942, 1128], [0.55, 0, -0.85], 52, 8]]) {
    const O = [o[0] * s, o[1], o[2]], D = [d[0] * s, d[1], d[2]], u = unit(D);
    put(bar({ name: 'ring', pts: hoop(add3(O, u, -4), D, r, 16), r: t, n: 5, bone: 'hull', close: true, art: gold }), lathe({ name: 'socket', o: add3(O, u, -16), dir: D, n: 12, bone: 'hull', art: iron, profile: [[4, r - 4], [10, r - 10], [14, r * 0.62], [20, r * 0.5], [22, 0.1]] }));
  }
  // cogs, behind and at its side
  for (const [o, d, r] of [[[78, 862, 1092], [0.1, 0, -1], 29], [[-78, 862, 1092], [-0.1, 0, -1], 29], [[176, 824, 1180], [1, 0, -0.1], 38], [[-176, 824, 1180], [-1, 0, -0.1], 38]]) {
    const u = unit(d), a = unit(cross(u, [0, 1, 0])), P = (t, q) => o.map((e, i) => e + q * (a[i] * cos(t) + [0, 1, 0][i] * sin(t)));
    put(bar({ name: 'cog', pts: hoop(o, d, r, 14), r: 5, n: 4, bone: 'hull', close: true, art: abs(o[0]) > 100 ? gold : iron }), Array.from({ length: 5 }, (_, i) => bar({ name: 'cog', pts: [P((i / 5) * PI, -r), P((i / 5) * PI, r)], r: 2.8, n: 3, bone: 'hull', art: abs(o[0]) > 100 ? gold : iron })), Array.from({ length: 12 }, (_, i) => bar({ name: 'cog', pts: [P((i / 6) * PI, r + 2), P((i / 6) * PI, r + 11)], r: [4, 2.6], n: 3, bone: 'hull', art: abs(o[0]) > 100 ? gold : iron })), lathe({ name: 'cog', o: add3(o, u, -4), dir: d, n: 8, bone: 'hull', art: gold, profile: [[0, 9], [9, 8], [13, 4], [14, 0.1]] }));
  }
  // the broken sword that somebody left in it
  for (const s of SIDES.slice(1)) put(bar({ name: 'blade', pts: [[196 * s, 846, 1218], [204 * s, 822, 1190], [206 * s, 818, 1184], [218 * s, 786, 1144], [230 * s, 752, 1104], [234 * s, 738, 1096]], r: [5, 5, 11, 11, 11, 1], n: 4, bone: 'hull', art: steel }));

  /* ---------- faces ---------- */
  // o: the middle of it; a: which way it looks, from straight ahead round to its left; tile and the middle of the face there; wide and high; hair of gold round it
  const face = ({ o, a, tile, at, w, h, bone, s, flip = 1, tris = 270, disc = 0 }) => {
    const F = [sin(a), 0, cos(a)], R = [-cos(a) * flip, 0, sin(a) * flip];
    sculpt({ name: 'face', side: s, box: [o[0] - w - 16, o[0] + w + 16, o[1] - h - 14, o[1] + h + 14, o[2] - w - 16, o[2] + w + 16], cell: 4, tris, skin: bone,
      prims: [form((x, y, z) => { const p = [x - o[0], y - o[1], z - o[2]], l = p[0] * R[0] + p[2] * R[2], f = p[0] * F[0] + p[2] * F[2], e = hypot(l / w, p[1] / h, f / (w * 0.95)), L = lum(tile, at[0] + clamp(l, -w, w), at[1] + clamp(p[1], -h, h));
        const nose = 7 * Math.exp(-((l / 5) ** 2) - ((p[1] - h * 0.12) / 9) ** 2), curls = p[1] < -h * 0.42 ? 4 * abs(sin(l * 0.22) * sin(p[1] * 0.2 + 1)) : 0, cheek = 2.5 * Math.exp(-(((abs(l) - w * 0.45) / 8) ** 2) - ((p[1] - h * 0.32) / 10) ** 2);
        return (e - 1) * w - (f > 0 ? nose + curls + cheek + 5 * (L - 0.45) : curls); }, { side: s })],
      art: (x, y, z) => { const p = [x * s - o[0], y - o[1], z - o[2]], l = p[0] * R[0] + p[2] * R[2]; return one(tile, [at[0] + clamp(l * 0.88, -w * 0.86, w * 0.86), at[1] + clamp(p[1] * 0.95, -h * 0.92, h * 0.92)]); } });
    if (disc) { const O = [o[0] * s, o[1], o[2]], D = [F[0] * s, 0, F[2]]; put(bar({ name: 'frame', pts: hoop(add3(O, D, -4), D, disc, 16), r: 6, n: 4, bone, close: true, art: gold })); }
  };
  // rays behind a head
  const halo = (o, a, r, bone, s) => {
    const F = [sin(a) * s, 0, cos(a)], R = [cos(a) * s, 0, -sin(a)], P = (t, q) => add3(add3(add3([o[0] * s, o[1], o[2]], F, -16), R, q * cos(t)), [0, -1, 0], q * sin(t));
    put(bar({ name: 'halo', pts: Array.from({ length: 10 }, (_, i) => P(-0.25 + (i / 9) * (PI + 0.5), r)), r: 2.6, n: 3, bone, art: gold }), Array.from({ length: 7 }, (_, i) => bar({ name: 'halo', pts: [P(0.05 + (i / 6) * (PI - 0.1), r - 8), P(0.05 + (i / 6) * (PI - 0.1), r + 15)], r: [2.4, 0.6], n: 3, bone, art: gold })));
  };
  const plume = (o, a, size, turn, bone, s) => { // a small wing at a head. a: which way it is spread
    const R = [sin(a) * s, 0, cos(a)];
    put(cloth({ name: 'plume', nu: 3, nv: 3, P: (u, v) => { const q = (1 - u) * 58, w = v * 72, c = cos(turn), d = sin(turn), X1 = (u * 1.0) * size, Y1 = (v - 0.75) * size * 1.2; return [o[0] * s + R[0] * (X1 * c - Y1 * d) + 5 * s * sin(u * 3), o[1] + X1 * d + Y1 * c, o[2] + R[2] * (X1 * c - Y1 * d)]; }, bone: () => ({ [bone]: 1 }), art: (x, y, z, n, as, i) => one('feather', [1542 - 54 * ((Math.floor(i / 4)) / 3), 771 + 70 * ((i % 4) / 3)]) }));
  };
  for (const s of SIDES) {
    const c = 'ch' + LR(s);
    face({ o: [152, 842, 1556], a: 0.75, tile: 'face1', at: [1567, 835], w: 30, h: 40, bone: c, s });
    halo([152, 828, 1550], 0.75, 46, c, s);
    plume([176, 806, 1530], 2.2, 60, -0.35, c, s);
    face({ o: [128, 948, 1566], a: 0.7, tile: 'face2', at: [1566, 943], w: 27, h: 33, bone: 'hull', s, tris: 200 });
    halo([128, 938, 1560], 0.7, 36, 'hull', s);
    plume([148, 928, 1546], 2.1, 44, -0.3, 'hull', s);
    face({ o: [176, 822, 1323], a: 1.57, tile: 'face3', at: [1323, 820], w: 29, h: 33, bone: 'hull', s, disc: 38 });
    face({ o: [172, 850, 1262], a: 1.7, tile: 'face4', at: [1262, 846], w: 26, h: 36, bone: 'hull', s });
    face({ o: [138, 836, 1124], a: 2.75, tile: 'face5', at: [2106, 826], w: 27, h: 36, bone: 'hull', s, flip: -1 });
    plume([112, 806, 1104], -1.4, 52, -0.3, 'hull', s);
  }

  /* ---------- its mouth ---------- */
  const wall = (R, top, low, th, tile) => (x, y, z) => { const [d, s] = R.near(abs(x), z), t = line(top, s), b = line(low, s); return smax(d - th - 9 * (lum(tile, rig.front + x, y) - 0.3), max(t - y, y - b), 7); };
  // and its scrolls, that stand out to either side
  const scroll1 = outline([[74, 676], [106, 690], [136, 706], [144, 742], [138, 771], [122, 773], [114, 748], [100, 738], [88, 706]], 1656, 1678, { round: 5 }), scroll2 = outline([[74, 962], [96, 935], [116, 908], [114, 878], [104, 866], [95, 880], [86, 920], [70, 950]], 1636, 1656, { round: 5 });
  const crown = (x, y, z, n) => { const g = gold(x, y, z, n), X = clamp(x, -144, 144); return abs(n[0]) > 0.75 && abs(x) > 80 ? { ...g, tag: 'g' } : { ...g, f: [rig.front + X, max(y, line([[0, 592], [14, 597], [24, 612], [40, 617], [60, 632], [80, 651], [121, 690], [144, 700]], abs(X)))], view: 'crown', tag: 'c' }; };
  sculpt({ name: 'frame', box: [-148, 148, 582, 792, 1590, 1786], cell: 3.8, tris: 1500, skin: 'snout', prims: [form(wall(UP, upTop, upLow, 9, 'crown')), form(ball(0, 598, 1768, 12, 11, 9), { k: 0.004 }), form(ball(0, 632, 1772, 11, 13, 9), { k: 0.004 }), form((x, y, z) => scroll1(abs(x), y, z), { k: 0.004 })], art: crown });
  const chin = (x, y, z, n, as) => ({ ...as, bv: 'gold', b: [fold(x, -98, 98), fold(y - 900, -58, 58)] });
  sculpt({ name: 'chin', box: [-124, 124, 860, 1062, 1560, 1750], cell: 3.8, tris: 1500, skin: 'jaw', prims: [form(wall(LOW, lowTop, lowLow, 9, 'front')), form(ball(0, 1012, 1736, 10, 13, 9), { k: 0.004 }), form((x, y, z) => scroll2(abs(x), y, z), { k: 0.004 })], art: chin });
  // gums, drawn up round each tooth
  const gum = (name, R, y0, bone, box, down, at) => sculpt({ name: 'gum', box, cell: 4.2, tris: 760, skin: bone,
    prims: [form((x, y, z) => { const [d, s] = R.near(abs(x) + 5, z + 8), Y = y0(s), near = min(...at.map((t) => abs(s - t[0]) / t[2])), r = 10 + 3.5 * cos(min(1, near) * PI); return hypot(d, (y - Y) * 0.8) - r; })],
    art: (x, y, z, n) => { const [, s] = R.near(abs(x), z), Y = y0(s); return one('gum', [fold(s * 1.3, -96, 96), clamp((y - Y) * down * 2.4, -48, 48)]); } });
  // [how far along the lip, how long, half as wide, how blunt]
  const upTeeth = [[12, 34, 10.5, 1], [32, 32, 8, 0.2], [51, 36, 8, 0.1], [73, 64, 10.5, 0], [94, 38, 8, 0], [111, 36, 7.5, 0], [128, 32, 7, 0], [146, 26, 6.5, 0], [164, 20, 6, 0]],
    lowTeeth = [[10, 30, 9, 1], [30, 36, 8.5, 0.1], [53, 66, 10.5, 0], [77, 42, 8.5, 0], [97, 34, 7.5, 0], [114, 30, 7, 0], [131, 26, 6.5, 0], [148, 21, 6, 0], [164, 17, 5.5, 0]],
    upGum = (s) => line(upLow, s) + 5, lowGum = (s) => line(lowTop, s) - 5;
  gum('up', UP, upGum, 'snout', [-128, 128, 642, 805, 1590, 1784], 1, upTeeth);
  gum('low', LOW, lowGum, 'jaw', [-124, 124, 845, 1010, 1555, 1748], -1, lowTeeth);
  const tooth = (R, s, side, y, long, wide, blunt, bone, up) => {
    const { p, n } = R.at(s), N = [n[0], n[1]], T = [N[1], -N[0]], m = new Raw(false), rings = [], RN = 5, bend = long > 50 ? 9 : 4, b = [[rig.BONES[bone], 1]];
    for (const [t, k] of [[-0.12, 0.92], [0.14, 1], [0.5, 0.8], [0.82, 0.42], [1, 0.06]]) {
      const w = wide * mix(k, max(k, 0.82), blunt), off = -5 - bend * t * t, c = [p[0] + N[0] * off, y + (up ? -1 : 1) * t * long * (blunt > 0.5 ? 0.95 : 1), p[1] + N[1] * off];
      rings.push(Array.from({ length: RN + 1 }, (_, j) => { const a = (j / RN) * 2 * PI + 0.6, e = [T[0] * cos(a) * w + N[0] * sin(a) * w * 0.72, T[1] * cos(a) * w + N[1] * sin(a) * w * 0.72], q = [(c[0] + e[0]) * side, c[1], c[2] + e[1]]; return m.v([q[0] * K, (rig.floor - q[1]) * K, (q[2] - rig.side) * K], [e[0] * side, (up ? 1 : -1) * wide * 0.25, e[1]], 0x808080, b); }));
    }
    for (let i = 0; i < 4; i++) for (let j = 0; j < RN; j++) (m.t(rings[i][j], rings[i][j + 1], rings[i + 1][j + 1]), m.t(rings[i][j], rings[i + 1][j + 1], rings[i + 1][j]));
    put({ name: 'tooth', raw: m.mesh, art: (x, y1, z, nn, i) => one('ivory', [3 + 58 * ((i % (RN + 1)) / RN), 4 + 119 * [0, 0.2, 0.5, 0.8, 1][Math.floor(i / (RN + 1))]]) });
  };
  for (const s of SIDES) {
    for (const [a, l, w, b] of upTeeth) tooth(UP, a, s, upGum(a) + 6, l, w, b, 'snout', false);
    for (const [a, l, w, b] of lowTeeth) tooth(LOW, a, s, lowGum(a) - 6, l, w, b, 'jaw', true);
  }
  // inside: a palate, a tongue, cheeks, and a throat that has a light of its own
  const lining = (R, y0, dip, ends) => (u, v) => { const s = u * R.long * 0.98, { p } = R.at(s), e = 2 * v - 1; return [p[0] * e, y0(s) + dip * (1 - e * e) * step(0, 0.25, u), p[1] - 6]; };
  const inner = { hot: true, cut: false };
  const flesh = (f) => (x, y, z, n, as, i) => one('throat', f(x, y, z));
  put(cloth({ name: 'palate', nu: 8, nv: 8, P: lining(UP, (s) => upGum(s) - 4, -26), bone: () => ({ snout: 1 }), art: flesh((x, y, z) => [rig.front + x * 0.92, 694 + (1764 - z) * 0.42]), ...inner }));
  put(cloth({ name: 'tongue', nu: 8, nv: 8, P: lining(LOW, (s) => lowGum(s) + 4, 22), bone: () => ({ jaw: 1 }), art: flesh((x, y, z) => [rig.front + x * 0.92, 982 - (1728 - z) * 0.5]), ...inner }));
  put(cloth({ name: 'throat', nu: 6, nv: 20, P: (u, v) => { const a = v * 2 * PI, k = line([[0, 1], [0.25, 0.86], [0.55, 0.68], [0.85, 0.52], [1, 0.004]], u), top = cos(a) > 0; return [sin(a) * 110 * k, 825 - cos(a) * (top ? 96 : 92) * line([[0, 1], [0.25, 0.95], [0.55, 0.85], [0.85, 0.7], [1, 0.004]], u), 1606 - line([[0, 0], [0.85, 128], [1, 150]], u)]; },
    bone: (u, v) => { const c = cos(v * 2 * PI), k = step(0.75, 0, u) * step(0, 0.5, abs(c)); return { hull: 1 - k, [c > 0 ? 'snout' : 'jaw']: k }; }, art: flesh((x, y, z) => [rig.front + x * 0.88, 825 + (y - 825) * 0.8]), ...inner }));
  for (const s of SIDES) put(cloth({ name: 'cheek', nu: 6, nv: 6, P: (u, v) => { const zz = mix(1668, 1572, v), a = UP.near(108, zz)[1], b = LOW.near(104, zz - 8)[1], pu = UP.at(a).p, pl = LOW.at(b).p, k = sin(u * PI); return [(mix(pu[0], pl[0], u) - 9 * k - 3 * cos(v * 6 * PI) * k) * s, mix(upGum(a) + 4, lowGum(b) - 4, u), mix(pu[1], pl[1], u) - 26 * k * (1 - v) * 1.1]; }, bone: (u) => two('snout', 'jaw', step(0.1, 0.9, u)), art: (x, y, z, n, as, i) => one('front', [568 + 30 * ((i % 7) / 6), 764 + 122 * (Math.floor(i / 7) / 6)]), cut: false }));

  /* ---------- lights ---------- */
  const wax = (o, r, long, bone) => lathe({ name: 'wax', o, dir: [0, -1, 0], n: 7, bone, profile: [[0, r * 1.25], [long * 0.3, r], [long - 2, r * 0.95], [long, r * 0.6], [long - 3, 0.1]], cut: true, art: (x, y, z, n) => one('wax', [608 + 4.4 * clamp(n[0] + n[2] * 0.6, -1, 1), 394 + 34 * (1 - clamp((o[1] - y) / long))]) });
  const flame = (o, h, bone) => {
    const m = new Raw(false), N = 6, b = [[rig.BONES[bone], 1]], rows = [[0, 0.5, 0x7a2c08], [0.22, 1, 0xe8901c], [0.5, 0.82, 0xffc452], [0.78, 0.4, 0xffe49a], [1, 0.03, 0xffd070]];
    const R = rows.map(([t, r, c]) => Array.from({ length: N + 1 }, (_, j) => { const a = (j / N) * 2 * PI, x = cos(a) * r * h * 0.2, z = sin(a) * r * h * 0.2; return m.v([(o[0] + x) * K, (rig.floor - o[1] + t * h) * K, (o[2] + z - rig.side) * K], [cos(a), 0.3, sin(a)], c, b); }));
    for (let i = 0; i < 4; i++) for (let j = 0; j < N; j++) (m.t(R[i][j], R[i][j + 1], R[i + 1][j + 1]), m.t(R[i][j], R[i + 1][j + 1], R[i + 1][j]));
    glow.push({ name: 'flame', raw: m.mesh });
  };
  const brass = () => (x, y, z, n) => ({ ...gold(x, y, z, n), shine: 0.25 });
  const cup = (o, bone, art) => lathe({ name: 'cup', o, dir: [0, -1, 0], n: 8, bone, art, profile: [[0, 3], [2, 11], [4, 11], [5, 5], [13, 6.5], [13, 0.1]] });
  // o: its foot. arms: [across, forward, how high its cup is, how long the candle]
  const stick = (o, h, arms, bone, top = 40, k = 1) => {
    const art = brass(o, h), at = (a, y) => [o[0], o[1] - y, o[2]];
    put(lathe({ name: 'stick', o, dir: [0, -1, 0], n: 8, bone, art, profile: [[0, 21 * k], [4, 20 * k], [10, 9 * k], [18, 4.5 * k], [h * 0.3, 3.6 * k], [h * 0.42, 7.5 * k], [h * 0.52, 6 * k], [h * 0.6, 3 * k], [h * 0.68, 7 * k], [h * 0.76, 3.4 * k], [h * 0.9, 5 * k], [h, 3 * k]] }));
    put(cup(at(0, h), bone, art), wax(at(0, h + 12), 6.2 * k, top, bone));
    flame(at(0, h + 14 + top), 25 * k, bone);
    for (const [ax, az, y, long] of arms) {
      const c = [o[0] + ax, o[1] - y, o[2] + az];
      put(bar({ name: 'arm', pts: curve([[o[0], o[1] - h * 0.74, o[2]], [o[0] + ax * 0.35, o[1] - h * 0.86, o[2] + az * 0.35], [o[0] + ax * 0.66, o[1] - h * 0.66, o[2] + az * 0.66], [o[0] + ax * 0.97, o[1] - y + 14, o[2] + az * 0.97], c], 2), r: 2.8 * k, n: 4, bone, art }), cup(c, bone, art), wax([c[0], c[1] - 12, c[2]], 5.4 * k, long, bone));
      flame([c[0], c[1] - 14 - long, c[2]], 20 * k, bone);
    }
  };
  stick([139, 559, 1498], 111, [[31, 26, 96, 34], [-31, -26, 96, 34]], 'cdA', 42);
  stick([-137, 559, 1173], 95, [[-31, -26, 84, 26], [31, 26, 84, 30]], 'cdB', 38, 0.95);
  stick([0, 922, 1636], 92, [[38, 18, 66, 28], [-38, 18, 66, 28], [30, -24, 76, 25], [-30, -24, 76, 25]], 'lamp', 32, 0.95);

  /* ---------- the feast ---------- */
  const F = 'food', round = (tile, c, r0) => (x, y, z, n) => { const p = (a) => [c[0] + r0 * 0.93 * clamp(a, -0.95, 0.95), c[1] - r0 * 0.93 * clamp(n[1], -0.95, 0.95)]; return { f: p(n[0]), s: p(n[2]), b: p(-n[0]), view: tile, sv: tile, bv: tile }; };
  const orb = (o, r, n, rows) => ({ o: [o[0], o[1] + r, o[2]], dir: [0, -1, 0], n, bone: F, profile: Array.from({ length: rows + 1 }, (_, i) => { const a = (i / rows) * PI; return [r - r * cos(a), max(0.05, r * sin(a))]; }) });
  const fruit = ([x, z, r = 18, kind = 'apple', lift = 0]) => {
    const c = { apple: [372, 546, 18], red: [2297, 545, 16], peach: [2730 - 1380, 530, 16], green: [491, 531, 14] }[kind], q = orb([x, 558 - lift - r * 0.92, z], r, 9, 5);
    q.profile = q.profile.map(([a, b], i) => [i === 5 ? a - r * 0.2 : a * 0.94, b]);
    put({ ...smoothed(lathe({ name: 'fruit', ...q, art: null }), [x, 558 - lift - r * 0.92, z]), art: round(kind, c, c[2]), cut: true }, bar({ name: 'stalk', pts: [[x, 558 - lift - r * 1.6, z], [x + 2, 558 - lift - r * 2, z + 2]], r: [1.3, 0.8], n: 3, bone: F, art: iron }));
  };
  const grape = (o, r, tile) => { const m = smoothed(lathe({ name: 'grapes', ...orb(o, r, 5, 4), art: null }), o); return { ...m, cut: tile !== 'grape', art: (x, y, z, n) => { const p = [clamp(n[0] * 0.8 - n[2] * 0.3, -0.95, 0.95) * 19, -n[1] * 18]; return one(tile, p); } }; };
  const bunch = (x, z, n, tile, { dir = 0, lift = 0, r = 6.6, wide = 26, seed = 1 } = {}) => {
    const rnd = luck(seed), done = [];
    for (let i = 0; i < n * 8 && done.length < n; i++) {
      const a = rnd() * 2 * PI, q = Math.sqrt(rnd()), l = cos(a) * q * wide * 1.5, w = sin(a) * q * wide * (0.85 - (0.35 * l) / wide / 1.5), h = lift + r * 0.8 + rnd() * (1 - q) * 26, p = [x + l * cos(dir) + w * sin(dir), 559 - h, z - l * sin(dir) + w * cos(dir)];
      if (done.every((d) => hypot(d[0] - p[0], d[1] - p[1], d[2] - p[2]) > r * 1.5)) { done.push(p); put(grape(p, r * (0.88 + 0.24 * rnd()), tile)); }
    }
    put(bar({ name: 'stalk', pts: curve([[x, 559 - lift - 24, z], [x - 9 * cos(dir), 559 - lift - 36, z + 9 * sin(dir)], [x - 20 * cos(dir), 559 - lift - 40, z + 20 * sin(dir)]], 2), r: [2, 1.8, 1.6, 1.3, 0.8], n: 3, bone: F, art: iron }));
    for (let i = 0; i < 2; i++) { const a = dir + 2.3 + i * 1.2; put(leaf({ at: [x - 14 * cos(dir), 559 - lift - 24, z + 14 * sin(dir)], dir: [cos(a) * 0.8, -0.9, sin(a) * 0.8], size: 34, bone: F, tile: 'vine', from: [428, 505], to: [397, 509], wide: 14 })); }
  };
  const plate = (x, z, r, art) => put(lathe({ name: 'plate', o: [x, 559, z], dir: [0, -1, 0], n: 18, bone: F, art, profile: [[0, r * 0.62], [3, r * 0.7], [9, r], [10.5, r * 0.98], [6, r * 0.7], [5, 0.1]] }));
  plate(0, 1612, 56, pewter); plate(20, 1366, 58, pewter); plate(70, 1212, 48, china);
  bunch(-34, 1618, 20, 'grape', { lift: 8, dir: 0.3, seed: 3 }); bunch(12, 1590, 13, 'pale', { lift: 16, dir: 2.2, seed: 5, wide: 20 });
  [[24, 1628, 17, 'green', 8], [32, 1606, 17, 'apple', 26], [50, 1622, 15, 'red', 8], [-97, 1640, 18, 'apple'], [62, 1374, 18, 'apple', 8], [40, 1350, 17, 'peach', 26], [22, 1378, 17, 'apple', 9], [90, 1220, 17, 'red', 7], [196, 1064, 17, 'peach'], [110, 1052, 18, 'apple'], [-37, 1046, 17, 'red'], [-168, 1050, 16, 'red'], [-196, 1450, 17, 'apple']].forEach(fruit);
  bunch(-16, 1392, 18, 'grape', { lift: 8, dir: 1, seed: 8 }); bunch(188, 1604, 26, 'amber', { dir: -0.5, seed: 11, wide: 28 }); bunch(58, 1196, 14, 'berry', { lift: 8, dir: 2, seed: 14, wide: 20, r: 5 }); bunch(-150, 1300, 16, 'pale', { dir: 0.8, seed: 21, wide: 24 }); bunch(140, 1100, 14, 'amber', { dir: 3, seed: 25, wide: 20 });
  // goblets, some of them on their sides
  const bowl = (x, y, z, n) => { const p = (a) => [560 + 16 * clamp(a, -1, 1), clamp(484 + 38 * ((n[1] + 1) / 2) * 0.2 + 12, 484, 524)]; return { f: p(n[0]), s: p(n[2]), b: p(-n[0]), view: 'goblet', sv: 'goblet', bv: 'goblet', shine: 0.25 }; };
  const goblet = (o, dir, k = 1, art = bowl) => put(lathe({ name: 'goblet', o, dir, n: 10, bone: F, art, profile: [[0, 14], [3, 13], [6, 4], [16, 2.6], [22, 5], [26, 3.4], [32, 8], [38, 14], [52, 17], [72, 19], [71, 17], [44, 12], [38, 0.1]].map(([a, r]) => [a * k, r * k]) }));
  goblet([92, 559, 1450], [0, -1, 0]); goblet([-100, 559, 1420], [0, -1, 0], 0.95); goblet([-150, 545, 1632], [-0.9, -0.08, 0.35], 1); goblet([130, 546, 1652], [-0.25, -0.03, 1], 0.9); goblet([-20, 546, 1120], [0.8, -0.05, -0.4], 1);
  // and one glass, bitten down to two points. It is seen through, so it is drawn by itself (js/boss_banquet.js); its colour says only how near an edge is
  {
    const m = new Raw(false), b = [[rig.BONES[F], 1]], o = [190, 559, 1130], N = 32, k = 0.95, CLEAR = 0x707070, EDGE = 0xffffff, LIP = 1.7,
      R = [[33, 2.2], [35, 6], [38.5, 10.5], [43, 14.4], [49, 17.3], [56, 18.6], [64, 18.5], [74, 17.4], [84, 16]],
      // how high it still stands, by degrees round from its front
      TOP = [[0, 79], [11, 82], [22, 77], [40, 72], [56, 64], [66, 54], [80, 48], [96, 49], [112, 53], [130, 61], [146, 65], [168, 75], [180, 73], [196, 69], [220, 65], [236, 55], [254, 51], [272, 46], [288, 52], [304, 59], [318, 70], [338, 73], [350, 80], [360, 79]],
      ring = (f, c) => Array.from({ length: N + 1 }, (_, j) => { const g = (j / N) * 2 * PI, [h, r, up, w = 1] = f(g), q = [sin(g), cos(g)]; return m.v([(o[0] + q[0] * r * k) * K, (rig.floor - o[1] + h * k) * K, (o[2] + q[1] * r * k - rig.side) * K], [q[0] * w, up, q[1] * w], c, b); }),
      join = (A, B) => { for (let j = 0; j < N; j++) (m.t(A[j], A[j + 1], B[j + 1]), m.t(A[j], B[j + 1], B[j])); }, turned = (rows) => rows.map(([h, r, up, c = CLEAR]) => ring(() => [h, r, up], c)).reduce((A, B) => (join(A, B), B));
    turned([[0.6, 15.5, -0.2, EDGE], [1.8, 15.5, 0.6, EDGE], [2.4, 13, 3], [4, 6, 3], [7, 2.8, 1], [11, 2.2, 0.2], [17, 2.9, 0], [20, 2.2, 0.2], [21, 3.4, -0.5], [23, 4, 0, EDGE], [25, 3.4, 0.5], [26, 2, 0.2], [30, 1.9, 0], [33, 2.2, -0.6]]);
    const top = (g) => line(TOP, (g * 180) / PI), wall = Array.from({ length: 9 }, (_, i) => ring((g) => { const h = mix(33, top(g) - LIP, (i / 8) ** 0.9), r = line(R, h), up = (line(R, h - 1) - line(R, h + 1)) / 2; return [h, r, up]; }, CLEAR));
    for (let i = 1; i < 9; i++) join(wall[i - 1], wall[i]);
    // the broken edge catches the light all the way round
    const e0 = ring((g) => [top(g) - LIP, line(R, top(g) - LIP) + 0.35, 0.1], EDGE), e1 = ring((g) => [top(g), line(R, top(g)) + 0.1, 1.2], EDGE), e2 = ring((g) => [top(g) - LIP, line(R, top(g) - LIP) - 0.9, 0.1, -1], EDGE);
    join(e0, e1); join(e1, e2);
    glass.push({ name: 'glass', raw: m.mesh });
  }
  // somebody was at tea
  put(lathe({ name: 'saucer', o: [188, 559, 1420], dir: [0, -1, 0], n: 14, bone: F, art: china, profile: [[0, 26], [4, 32], [9, 43], [10, 42], [5, 24], [5, 0.1]] }), lathe({ name: 'cup', o: [188, 554, 1432], dir: [0, -1, 0], n: 12, bone: F, profile: [[0, 11], [3, 12], [8, 19], [18, 24], [29, 26], [28, 23], [12, 15], [10, 0.1]], art: (x, y, z, n) => ({ ...one('cup', [2730 - 1262 + 20 * clamp(n[2] * 0.9 + n[0] * 0.3, -1, 1), clamp(y - 1, 524, 551)]) }) }), bar({ name: 'cup', pts: curve([[188, 531, 1406], [188, 530, 1394], [188, 540, 1392], [188, 547, 1410]], 2), r: 2.4, n: 4, bone: F, art: china }));

  /* ---------- wings: painted feathers on a bone of gilt, and a second layer of them ---------- */
  for (const s of SIDES) {
    const n = LR(s), P = (z, y, off = 0) => { const t = clamp((1250 - z) / 280, -0.2, 1.2); return [(250 + (1250 - z) * 0.7 + off + 14 * sin(t * PI) - 0.05 * (y - 640)) * s, y, z]; };
    const wing = (off, z1, y0, y1) => cloth({ name: 'wing', nu: 7, nv: 5, out: s, P: (u, v) => P(mix(1256, z1, u), mix(y0, y1, v), off * sin(clamp(u + 0.12) * PI * 0.8)), bone: (u) => { const t = step(0.25, 0.65, (u * (1256 - z1)) / 290); return { ['wa' + n]: 1 - t, ['wb' + n]: t }; }, art: (x, y, z) => one('wing', [z, y]) });
    put(wing(0, 966, 562, 742), wing(13, 1080, 562, 742));
    put(bar({ name: 'pinion', pts: [P(1250, 658, 6), P(1236, 640, 9), P(1222, 612, 10), P(1208, 584, 9), P(1184, 573, 8), P(1140, 582, 6), P(1100, 594, 4)], r: [13, 12, 9.5, 8, 6.5, 4.5, 2], n: 6, bone: (t) => two('wa' + n, 'wb' + n, step(0.5, 0.95, t)), art: gold }));
    const L = (z, y, off = 0) => [(276 + (1446 - z) * 0.35 + off) * s, y, z];
    put(cloth({ name: 'little', nu: 4, nv: 4, out: s, P: (u, v) => L(mix(1452, 1302, u), mix(658, 806, v), 10 * sin(u * PI)), bone: () => ({ ['ws' + n]: 1 }), art: (x, y, z) => one('little', [z, y]) }), bar({ name: 'pinion', pts: [L(1450, 764, 5), L(1442, 726, 8), L(1430, 702, 8), L(1398, 688, 6)], r: [6, 8, 6, 2.5], n: 5, bone: 'ws' + n, art: gold }));
  }

  /* ---------- eight arms ---------- */
  // from A to B. shape: [how far along, how thick] ...; pic: where the like of it is painted, [view, from, to, half as wide there]
  const limb = ({ name, bone, s, A, B, shape, pic, tris, flat = 1 }) => {
    const D = add3(B, A, -1), l = hypot(...D), d = D.map((v) => v / l), e1 = unit(add3([-d[1], d[0], 0], d, 0)), g = hypot(d[0], d[1]) > 0.2 ? e1 : [1, 0, 0], e2 = cross(d, g), r = (t) => line(shape, t), R = max(...shape.map((q) => q[1])) + 6,
      [view, p0, p1, wide] = pic, dd = [p1[0] - p0[0], p1[1] - p0[1]], L = hypot(...dd), pp = [-dd[1] / L, dd[0] / L], box = [0, 1, 2].flatMap((i) => [min(A[i], B[i]) - R, max(A[i], B[i]) + R]);
    const local = (x, y, z) => { const p = [x - A[0], y - A[1], z - A[2]]; return [dot(p, d) / l, dot(p, g), dot(p, e2)]; };
    sculpt({ name, side: s, box, cell: 4.6, tris, skin: bone,
      prims: [form((x, y, z) => { const [t, a, b] = local(x, y, z), w = r(clamp(t, 0.01, 0.99)), chip = 3.5 * abs(sin(atan2(a, b) * 2.5 + A[1])); return smax(hypot(a * flat, b) - w, max(-t * l + chip, (t - 1) * l + chip), 6); }, { side: s })],
      art: (x, y, z) => { const [t, a, b] = local(x * s, y, z), T = clamp(t, 0.02, 0.98), w = r(T), at = (q) => { const o = clamp(q / w, -0.96, 0.96) * wide; return [p0[0] + dd[0] * T + pp[0] * o, p0[1] + dd[1] * T + pp[1] * o]; }; return { f: at(a), s: at(b), b: at(-a), view, sv: view, bv: view }; } });
  };
  const joint = (o, r, bone) => put(smoothed(lathe({ name: 'joint', o: [o[0], o[1] + r, o[2]], dir: [0, -1, 0], n: 10, bone, art: yard('bronze', 46, 28, 1, 0.3), profile: Array.from({ length: 6 }, (_, i) => [r - r * cos((i / 5) * PI), max(0.1, r * sin((i / 5) * PI))]) }), o));
  const F2 = (x) => 2730 - x, upperPic = ['side', [F2(1568), 942], [F2(1648), 902], 23];
  const PICS = [
    { up: ['front', [652, 848], [760, 945], 30], low: ['front', [777, 985], [768, 1092], 25], R: [37, 34, 24], r: [27, 33, 20], j: 25, w: 15, dir: [0.12, 1], reach: 140, size: 1, t: 340 },
    { up: ['side', [F2(1360), 975], [F2(1388), 1030], 20], low: ['side', [F2(1388), 1062], [F2(1338), 1118], 15], R: [23, 21, 17], r: [16, 19, 12], j: 15, w: 9, dir: [-0.2, 1], reach: 66, size: 0.6, t: 220 },
    { up: upperPic, low: ['side', [F2(1512), 915], [F2(1545), 1072], 23], R: [36, 33, 24], r: [22, 27, 17], j: 22, w: 13, dir: [1, -0.1], reach: 84, size: 0.86, t: 300 },
    { up: upperPic, low: ['side', [F2(1668), 915], [F2(1706), 1076], 23], R: [37, 34, 24], r: [22, 27, 17], j: 22, w: 13, dir: [0.2, -1], reach: 86, size: 0.86, t: 300 },
  ];
  // a hand flat on the floor: a palm that comes down from the wrist, four fingers and a thumb, dark at every joint
  const hand = (i, s, W, { dir, reach: R, size: e, t: tris }) => {
    const d = unit([dir[0], 0, dir[1]]), c = [d[2], 0, -d[0]], H = rig.floor - W[1], n = LR(s), inner = i === 0 || i === 1 ? -1 : i === 2 ? 1 : -1, P = (a, w, h) => [W[0] + d[0] * a + c[0] * w, rig.floor - h, W[2] + d[2] * a + c[2] * w],
      kn = 0.4 * R, digits = [-28, -10, 9, 27].map((w, k) => { const f = [-0.42, -0.14, 0.12, 0.38][k], l = R * [0.9, 1, 0.98, 0.86][k]; return [P(kn, w * e, H * 0.52), P(mix(kn, l, 0.5), (w + 40 * f) * e, H * 0.42 + 5 * e), P(l, (w + 92 * f) * e, 4.5 * e)]; }), th = inner * -1,
      thumb = [P(0.14 * R, 24 * e * th, H * 0.66), P(0.36 * R, 48 * e * th, H * 0.42), P(0.6 * R, 66 * e * th, 4.5 * e)], all = [...digits, thumb], w0 = P(-4, 0, H * 1.0), rr = [10.5 * e, 9.2 * e, 5.4 * e];
    const cap = (A, B, ra, rb) => (x, y, z) => { const D = add3(B, A, -1), q = [x - A[0], y - A[1], z - A[2]], t = clamp(dot(q, D) / dot(D, D)), g = min(t, 1 - t) * hypot(...D); return hypot(...add3(q, D, -t)) - mix(ra, rb, t) + 2.2 * e * step(7 * e, 0, g); };
    const pts = [w0, ...all.flat()], box = [0, 1, 2].flatMap((k) => [min(...pts.map((p) => p[k])) - 14 * e, max(...pts.map((p) => p[k])) + 14 * e]);
    sculpt({ name: 'hand', side: s, box, cell: 3.7 * Math.sqrt(e), tris: Math.round(680 * (0.5 + 0.5 * e)),
      skin: (x, y, z) => { const a = (x * s - W[0]) * d[0] + (z - W[2]) * d[2], w = ((x * s - W[0]) * c[0] + (z - W[2]) * c[2]) * th, t = step(0.36 * R, 0.5 * R, a) * (w > 34 * e ? 0 : 1); return two('h' + (i + 1) + n, 'k' + (i + 1) + n, t); },
      prims: [
        form((x, y, z) => { const q = [x - W[0], 0, z - W[2]], a = dot(q, d), w = dot(q, c), t = clamp((a + 6) / (kn + 8)), h = rig.floor - y - mix(H * 0.98, H * 0.52, t), wide = mix(17, 37, step(0, 0.75, t)) * e, th = mix(15, 11, t) * e; return smax((hypot(w / wide, h / th) - 1) * th, max(-a - 6, a - kn - 3), 5); }, { side: s }),
        ...all.flatMap((q) => [form(cap(q[0], q[1], rr[0], rr[1]), { side: s, k: 0.004 }), form(cap(q[1], q[2], rr[1], rr[2]), { side: s, k: 0.004 })]),
      ],
      art: (x, y, z) => {
        const p = [x * s, y, z], a = dot(add3(p, W, -1), d), w = dot(add3(p, W, -1), c);
        // along which finger, how far, and on which side of it
        let best = [1e9];
        all.forEach((q, k) => [0, 1].forEach((j) => { const D = add3(q[j + 1], q[j], -1), v = add3(p, q[j], -1), t0 = dot(v, D) / dot(D, D), t = clamp(t0), o = add3(v, D, -t), l = hypot(...o); if (l < best[0]) best = [l, k, (j + clamp(t0, j ? 0 : -0.2, 1)) / 2, dot(o, unit(cross(D, [0, 1, 0]))) / rr[0]]; }));
        return best[0] < 13 * e && (best[1] === 4 || a > kn - 4) ? { ...one('digit', [60 + 44 * clamp(best[3], -1, 1), 14 + 122 * clamp(best[2], -0.1, 1)]), tag: 'd' + best[1] } : { ...one('marble', [fold(w * 1.1 + i * 47 + s * 30, -146, 146), fold(a * 1.1 + (rig.floor - y) * 0.7 + i * 61, -146, 146)]), tag: 'm' }; } });
  };
  for (const s of SIDES) rig.arms.forEach(([S, E, W], i) => {
    const n = LR(s), q = PICS[i], u = 'u' + (i + 1) + n, f = 'f' + (i + 1) + n, h = 'h' + (i + 1) + n, su = unit(add3(E, S, -1)), sl = unit(add3(W, E, -1)), g = q.j;
    limb({ name: 'upper', bone: u, s, A: add3(S, su, i === 1 ? 6 : -4), B: add3(E, su, -g * 0.62), shape: [[0, q.R[0] * 0.8], [0.18, q.R[0]], [0.6, q.R[1]], [0.88, q.R[2]], [1, q.R[2] * 1.04]], pic: q.up, tris: 190 });
    limb({ name: 'fore', bone: f, s, A: add3(E, sl, -g * 0.95), B: add3(W, sl, -q.w * 0.75), shape: [[0, q.r[0] * 0.62], [0.08, q.r[0] * 0.86], [0.2, q.r[0] * 1.04], [0.4, q.r[1]], [0.66, mix(q.r[1], q.r[2], 0.55)], [0.9, q.r[2]], [1, q.r[2] * 1.1]], pic: q.low, tris: 230 });
    joint([(E[0] - su[0] * 7) * s, E[1] - su[1] * 7, E[2] - su[2] * 7], g * 0.98, f);
    // the head of the first is a great round thing in its ring
    if (i === 0) put(smoothed(lathe({ name: 'joint', o: [S[0] * s, S[1] + 47, S[2]], dir: [0, -1, 0], n: 12, bone: u, art: marble, profile: Array.from({ length: 7 }, (_, j) => [47 - 47 * cos((j / 6) * PI), max(0.1, 47 * sin((j / 6) * PI))]) }), [S[0] * s, S[1], S[2]]));
    joint([W[0] * s, W[1], W[2]], q.w, h);
    hand(i, s, W, q);
    // a splinter that stands out where it is cracked
    if (i === 0 || i === 3) { const m = add3(E, add3(W, E, -1), 0.3), o = i ? [0.3, 0.1, -1] : [1, -0.1, 0.2]; put(bar({ name: 'splinter', pts: [add3(m, o, q.r[1] * 0.7), add3(add3(m, o, q.r[1] + 24), [0, -14, 0])].map((p) => [p[0] * s, p[1], p[2]]), r: [6, 0.6], n: 4, bone: f, art: marble })); }
  });

  /* ---------- chains and rags ---------- */
  const ch = (pts, bone, l = 23) => put(chain({ name: 'chain', pts, l, w: 0.62, sides: 3, around: 5, bone, art: iron }));
  for (const s of SIDES) {
    const n = LR(s), hang = (z, z2, low) => ch(curve([[205 * s, 555, z + 14], [236 * s, 553, z + 4], [256 * s, 575, z], [270 * s, 610, mix(z, z2, 0.4)], [282 * s, 650, mix(z, z2, 0.8)], [290 * s, low, z2]], 3), (t) => two('table', 'cl' + n, step(0.2, 0.6, t)));
    hang(1530, 1523, 676); hang(1408, 1366, 694);
    // wound about its arm, and down from there
    const [S, E] = rig.arms[0], m = add3(S, add3(E, S, -1), 0.45), d = unit(add3(E, S, -1));
    put(chain({ name: 'chain', pts: [...hoop([m[0] * s, m[1], m[2]], [d[0] * s, d[1], d[2]], 38, 14)], l: 22, w: 0.62, sides: 3, around: 6, bone: () => ({ ['u1' + n]: 1 }), art: iron }));
    ch([[(m[0] + 8) * s, m[1] + 26, m[2] + 30], [(m[0] + 10) * s, m[1] + 80, m[2] + 32], [(m[0] + 10) * s, m[1] + 140, m[2] + 32]], () => ({ ['u1' + n]: 1 }));
  }
  ch(curve([[190, 553, 1034], [150, 552, 1022], [146, 566, 1000], [128, 606, 988], [96, 634, 982], [66, 622, 984], [48, 588, 994], [38, 560, 1008], [0, 553, 1030]], 3), (t) => two('table', 'clB', step(0.12, 0.3, t) * step(0.9, 0.75, t)));
  for (const z of [1545, 1160]) ch(curve([[64, 1000, z], [40, 1062, z + 6], [0, 1090, z + 8], [-40, 1062, z + 6], [-64, 1000, z]], 4), (t) => two('hull', 'belly', sin(t * PI)));
  const rag = (P, bone, k = 1) => put(cloth({ name: 'rag', nu: 5, nv: 6, P, bone, art: (x, y, z, n, as, i) => one('rag', [4 + 182 * ((i % 7) / 6), 2 + 236 * (Math.floor(i / 7) / 5) * k]) }));
  for (const s of SIDES) {
    const n = LR(s), [S, E] = rig.arms[2];
    // over its arm, and down on either side
    const D = unit(add3(E, S, -1)), across = unit(cross(D, [0, -1, 0])), over = cross(across, D);
    rag((u, v) => { const c = add3(S, add3(E, S, -1), mix(-0.05, 0.8, v)), a = mix(-PI / 2, PI / 2, clamp((u - 0.22) / 0.36)), r = 42 - 6 * v + 3 * sin(v * 13), down = u < 0.22 ? (0.22 - u) * 160 : max(0, u - 0.58) * 230, p = add3(add3(c, over, (over[1] < 0 ? 1 : -1) * r * cos(a)), across, (across[2] > 0 ? 1 : -1) * (r * sin(a) + 11 * sin(v * 15) * abs(u - 0.4))); return [p[0] * s, p[1] + down, p[2]]; }, () => two('hull', 'u3' + n, 0.85));
    rag((u, v) => [(150 - 34 * v - 13 * sin(v * 14) * (0.3 + u)) * s, 955 + 100 * u + 14 * v, 1416 + 62 * (v - 0.5) * (1 - 0.35 * u) + 9 * sin(v * 11 + 1) * u], (u) => two('hull', 'belly', 0.6 * u));
  }
  // where an edge is drawn together to a point it has no way to face. It looks as its neighbours do: without that the game sees black there, and glare round it
  for (const { raw: m } of main) if (m) {
    const lost = (v) => hypot(m.n[v * 3], m.n[v * 3 + 1], m.n[v * 3 + 2]) < 0.2 || !(m.n[v * 3] === m.n[v * 3]), P = (v) => m.p.slice(v * 3, v * 3 + 3), sum = {};
    for (let t = 0; t < m.i.length; t += 3) {
      const q = [m.i[t], m.i[t + 1], m.i[t + 2]];
      if (!q.some(lost)) continue;
      let d = cross(add3(P(q[1]), P(q[0]), -1), add3(P(q[2]), P(q[0]), -1));
      const near = q.filter((v) => !lost(v)).reduce((a, v) => add3(a, m.n.slice(v * 3, v * 3 + 3)), [0, 0, 0]);
      d = hypot(...near) > 0.2 ? unit(near) : hypot(...d) > 1e-12 ? unit(d) : [0, 0, 0];
      for (const v of q) if (lost(v)) sum[v] = add3(sum[v] ?? [0, 0, 0], d);
    }
    for (let v = 0; v < m.p.length / 3; v++) if (lost(v)) (hypot(...(sum[v] ?? [0, 0, 0])) > 0.1 ? unit(sum[v]) : [0, 0, 1]).forEach((e, i) => { m.n[v * 3 + i] = e; });
  }
  return { main, glow, glass };
}
await sculptLocal(import.meta.url, 'banquet', make, { as: 'boss_banquet', shadow: 1400, low: { cell: 0.075, span: 2.4, center: [0, 1.35, 0], slack: 0.2 } });
