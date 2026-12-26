// The Bellringer, after concept-art/items/turnaround_sword_bellringer.jpg: a broken slab of a blade, gothic bronze let into it, a chapel for a
// guard with a bell in its niche, and a cracked bell for a pommel. Sculpted in the painting's own pixels, a thousandth of a metre each; the
// hilt is drawn in from there to what two fists can hold. The blade runs along +Y from the guard. Run tools/gear.py bellringer first.
import { sculptField, reader, maps, finish, save, Raw, clamp, step, mix, line, max, min, abs, hypot, sin, cos, atan2, PI, capsule, ball, outline, links, hangs, insetOf } from './gear.mjs';

const U = 0.001, X0 = 652.5, Y0 = 1069, SIDE = 1360,
  see = reader('bellringer'), rows = maps('bellringer').blade,
  form = (f, o = {}) => sculptField((x, y, z) => f(x / U + X0, Y0 - y / U, z / U) * U, o),
  // a part, in pixels: its middle and how far it reaches
  part = ({ mid: [x, y, z = 0], reach, cell = 3, flat, ...o }) => ({
    cell: cell * U, span: (reach + 4 * cell) * U, center: [(x - X0) * U, (Y0 - y) * U, z * U], slack: 4 * cell * U, tris: 400,
    art: (a, b, c) => { const p = [a / U + X0, Y0 - b / U]; return { f: p, s: [SIDE + c / U, p[1]] }; }, ...o,
  });
// gold stands proud and what is dark lies deep
const relief = (x, y) => { const [r, g, b] = see('front', x, y), l = 0.3 * r + 0.59 * g + 0.11 * b; return { gold: step(0.42, 0.62, (r - b) / max(r, 0.01)) * step(0.22, 0.42, l), dark: step(0.17, 0.07, l) }; };

/* ---------- the blade ---------- */
// how far inside its outline a place is, looked up: the chips of the painting are the chips of the steel
const within = insetOf(rows.map((r, k) => [[X0, 44], ...r.filter((p) => p[0] > 60).map(([y, x]) => [x + (k ? -1.5 : 1.5), y]), [r.at(-1)[1], 1040]]), { x: 520, y: 30, w: 272, h: 992 }, 44);
// the bronze panel down its middle, arched at the top; positive inside
const panel = (x, y) => { const q = abs(x - X0); return min(line([[140, -2], [160, 8], [185, 24], [215, 38], [250, 47], [300, 49], [1100, 49]], y) - q, 60); };
const HALF = 23;
const steel = (x, y) => {
  const d = within(x, y), p = panel(x, y), { gold, dark } = relief(x, y), i = step(-1, 4, p);
  return max(2.4, HALF * min(1, 0.05 + max(0, d) / 46) + 2.5 * step(-9, -3, p) * step(2, -1, p) - i * 6.5 + i * 5.5 * gold - (i ? 1.5 : 5) * dark * step(4, 10, d));
};
const blade = part({ name: 'blade', mid: [X0, 525], reach: 500, cell: 2.9, tris: 5200, prims: [form((x, y, z) => { const d = within(x, y); return max((abs(z) - steel(x, y)) * 0.8, -d, y - 1030); })] });

/* ---------- the guard ---------- */
const arch = [[575, 1072], [575, 1000], [580, 983], [592, 959], [611, 936], [632, 919], [645, 907], [652.5, 896]],
  chapel = outline([...arch, ...arch.slice(0, -1).reverse().map(([x, y]) => [2 * X0 - x, y])], -40, 40, { round: 3 }),
  // its niche: how far inside
  niche = (x, y) => { const q = abs(x - X0); return min(line([[994, 0], [1000, 12], [1008, 21], [1014, 26], [1200, 26]], y) - q, 1053 - y); },
  curl = [[660, 892], [662, 881], [669, 877], [675, 882], [673, 889]];
const both = (f) => (x, y, z) => f(x, y, abs(z)), sides = (f) => (x, y, z) => f(X0 + abs(x - X0), y, abs(z));
const guard = [
  part({ name: 'chapel', mid: [X0, 985], reach: 100, cell: 2.1, tris: 2900, prims: [
    form((x, y, z) => {
      const e = chapel(x, y, z), n = step(0, 3, niche(x, y)), { gold, dark } = relief(x, y), l = step(8, 14, min(x - 575, 731 - x, y - 905, 1056 - y));
      return max(e, (abs(z) - 40 + n * 17 + (1 - n) * l * (11 * dark + 4 * (1 - gold))) * 0.7);
    }),
    form((x, y, z) => max(abs(x - X0) - 80, abs(y - 1064) - 8, abs(z) - 43)),
    // crockets up its gables
    ...[[643, 919], [673, 918.6], [606.5, 940], [586, 965], [572.5, 993]].map(([x, y]) => form(sides(ball(X0 + abs(x - X0), y, 33, 6.5, 6.5, 6.5)), { k: 0.002 })),
  ] }),
  part({ name: 'lily', mid: [X0, 880], reach: 40, cell: 1.8, tris: 700, prims: [
    form(both(outline([[652.5, 849], [660, 870], [656, 895], [649, 895], [645, 870]], 18, 31, { round: 1.5 }))),
    ...curl.slice(1).map((p, i) => form(sides(capsule([...curl[i], 25], [...p, 25], 3.6, 3.4)), { k: 0.002 })), form(sides(capsule([X0, 903, 26], [663, 903, 26], 4.4)), {}),
  ] }),
  part({ name: 'arms', mid: [X0, 1040], reach: 205, cell: 2.6, tris: 1500, prims: [
    form((x, y, z) => {
      const q = abs(x - X0), up = line([[78, 1015], [160, 1015], [172, 1011], [184, 1001], [201, 999]], q), dn = line([[78, 1067], [160, 1067], [172, 1071], [184, 1079], [201, 1083]], q),
        { dark, gold } = relief(x, y), f = step(86, 90, q) * step(172, 166, q) * step(up + 6, up + 11, y) * step(dn - 6, dn - 11, y);
      return max(up - y, y - dn, q - 201, 70 - q, (abs(z) - mix(22, 26, step(180, 186, q)) + f * (5.5 - 4 * gold + 1.5 * dark)) * 0.75);
    }),
  ] }),
];
const lathe = (R, x = X0, z0 = 0) => (a, y, z) => { const r = hypot(a - x, z - z0); return max((r - line(R, y)) * 0.75, R[0][0] - y, y - R.at(-1)[0]); };
// the bell in the niche, one to each face
guard.push(part({ name: 'niche bells', mid: [X0, 1025], reach: 62, cell: 1.8, tris: 620, prims: [
  form(both(lathe([[1005, 4], [1008, 9], [1014, 12], [1030, 13.5], [1038, 17], [1044, 21], [1048, 21]], X0 + 0.5, 34))), form(both(ball(653, 1049, 34, 5.5))), form(both(capsule([X0, 996, 34], [X0, 1007, 34], 2.6))),
] }));

/* ---------- the hilt ---------- */
const toFit = { k: [1.8, 2.2, 1.75] };
for (const q of [blade, ...guard]) q.map = toFit;
const hilt = [
  part({ name: 'collar', mid: [X0, 1083], reach: 52, cell: 2, tris: 620, map: { k: [1.36, 2.15, 1.36] }, prims: [form((x, y, z) => { const a = atan2(x - X0, z); return lathe([[1060, 52], [1072, 48], [1080, 38], [1086, 34.5], [1088, 38], [1094, 39], [1098, 36], [1101, 30]])(x, y, z) + 1.6 * abs(sin(a * 7)) * step(1072, 1075, y) * step(1087, 1084, y); })] }),
  // leather, and the cords crossed over it
  part({ name: 'grip', mid: [X0, 1197], reach: 108, cell: 2.1, tris: 1700, map: { k: [1.2, 2.69, 1.2], o: [0, 0.013, 0] }, prims: [
    // the cords stand up where they are painted
    form((x, y, z) => { const r = hypot(x - X0, z), w = step(0.55, 0.85, abs(z) / (r || 1)), lum = (c) => step(0.2, 0.36, 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]), up = w * lum(see('front', x, y)) + (1 - w) * lum(see('side', SIDE + z, y)); return max((r - 27.5 - 3.6 * up) * 0.7, 1090 - y, y - 1303); }),
  ] }),
  part({ name: 'pommel', mid: [X0, 1385], reach: 118, cell: 2.6, tris: 1900, map: { k: [1.42, 1.42, 1.42], o: [0, -0.276, 0] }, prims: [
    form((x, y, z) => {
      const a = atan2(x - X0, z), out = lathe([[1293, 31], [1297, 33.5], [1303, 33], [1308, 28], [1316, 30], [1324, 40], [1334, 48], [1342, 51.5], [1345, 56], [1350, 56], [1353, 52], [1378, 54], [1400, 60], [1416, 69], [1424, 78], [1429, 79], [1433, 78], [1438, 82], [1443, 81], [1448, 85], [1459, 91.5], [1464, 90], [1467, 86]])(x, y, z),
        // hollow, and split from the lip half way up
        hollow = lathe([[1370, 1], [1390, 40], [1410, 52], [1430, 66], [1450, 78], [1475, 86]])(x, y, z),
        cx = line([[1388, 664], [1402, 670], [1412, 679], [1424, 683], [1436, 692], [1450, 697], [1470, 704]], y), split = z > 0 ? max(abs(x - cx) - line([[1388, 0.2], [1410, 2.6], [1440, 4.5], [1470, 7]], y), 1388 - y) : 9,
        chip = hypot(x - 621, y - 1467, z - 80) - 9;
      return max(out, -hollow, -split * 0.8, -chip) + 0 * a;
    }),
  ] }),
  part({ name: 'clapper', mid: [664, 1470], reach: 36, cell: 2.4, tris: 260, map: { k: [1.42, 1.42, 1.42], o: [0, -0.276, 0] }, prims: [form(ball(672, 1478, 6, 18.5)), form(capsule([X0, 1430, 0], [670, 1465, 5], 4.5), { k: 0.003 })] }),
];

/* ---------- chains ---------- */
// plain bronze, off the end of the guard
const bronze = (x, y, z, n, v) => ({ f: [459 + 3 * sin(v * 0.7), 1040 + 26 * sin(v * 0.13)] });
const chained = (name, f) => { const m = new Raw(false); f(m); return { name, raw: m.mesh, art: bronze }; };
const swag = chained('swag', (m) => { links(m, hangs([-0.205, 0.004, 0], [-0.034, -0.1, 0.012], 0.03), 9, 0.026); links(m, hangs([0.034, -0.1, 0.012], [0.25, 0.004, 0], 0.045), 11, 0.026); });
// the end of a cord come loose
const fray = (() => {
  const m = new Raw(false), T = [];
  // three torn strips, each ending in a point
  for (const [len, out, w, z] of [[0.27, 0.055, 0.0085, 0.012], [0.2, 0.075, 0.007, 0.004], [0.23, 0.03, 0.007, 0.02]]) {
    const g = [];
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) { const u = i / 6; g.push(m.v([0.028 + out * u ** 0.8 + s * w * (1 - u) ** 0.7 + 0.004 * sin(u * 9 + len * 40), -0.27 - len * u, z + 0.008 * sin(u * 5 + out * 90)], [0.3, 0, 1], 0x888888)); T.push([mix(686, 703, u) + s * 3, mix(1200, 1268, u)]); }
    for (let i = 0; i < 6; i++) { const a = i * 2; m.t(g[a], g[a + 1], g[a + 3]); m.t(g[a], g[a + 3], g[a + 2]); }
  }
  return { name: 'fray', raw: m.mesh, art: (x, y, z, n, v) => ({ f: T[v] }) };
})();
// a small bell on its chain, hung from the origin
const small = () => {
  const k = 1.6, y0 = 1078, art = (x, y) => ({ f: [x / U + 484, y0 - y / U] }),
    f = (g, o) => sculptField((x, y, z) => g(x / U, y0 - y / U, z / U) * U, o),
    bell = { name: 'bell', cell: 1.7 * U, span: 34 * U, center: [0, -0.092, 0], slack: 6 * U, tris: 420, map: { k: [k, k, k] }, art, prims: [f(lathe([[1144, 3], [1149, 6], [1153, 10], [1160, 11.5], [1170, 13], [1178, 17], [1183, 19.5], [1187, 19]], 0)), f(ball(0, 1188, 0, 5))] };
  return [bell, chained('chain', (m) => links(m, hangs([0, 0.004, 0], [0, (y0 - 1149) * U * k, 0], 0), 5, 0.0265))];
};

const t = Date.now(), out = {};
for (const [k, parts] of [['main', [blade, ...guard, ...hilt, swag, fray]], ['bell', small()]]) {
  const [o, M] = finish('bellringer', parts);
  out[k] = o;
  console.log(`bellringer.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`);
}
// for what js/sword.js lays over it: the edges of the blade from the guard up, and the cracks that may burn. In metres
const place = ([x, y]) => [+((x - X0) * U * 1.8).toFixed(4), +((Y0 - y) * U * 2.2).toFixed(4)];
out.edge = [1012, 960, 900, 780, 660, 540, 420, 320, 252, 180, 110, 46].map((y) => { const [l, r] = rows.map((q) => line(q, y)); return [place([l, y])[1], place([l, y])[0], place([r, y])[0]]; });
out.cracks = [[[550, 786], [570, 772], [592, 757], [618, 728], [640, 708], [668, 706], [690, 712], [712, 690], [742, 668], [752, 646]], [[556, 352], [572, 368], [598, 388]], [[708, 352], [724, 380], [748, 414]], [[556, 508], [578, 540], [592, 566], [614, 586]], [[597, 150], [610, 174], [622, 188]], [[708, 150], [698, 176], [690, 192]], [[728, 806], [746, 836], [738, 862]]].map((c) => c.map((p) => { const [x, y] = place(p); return [x, y, +(steel(...p) * U * 1.75 + 0.002).toFixed(4)]; }));
out.hang = [[-0.304, -0.002, 0], [0.308, -0.002, 0], [0.15, -0.093, 0.004]];
// the niche: its middle, floor, depth, half its width, its height. And how it looks from afar: half the guard, its foot and its top, the end of the hilt
out.niche = [0, 0.036, 0.0445, 0.042, 0.19];
out.plain = [0.36, -0.02, 0.15, -0.86];
save('blade_bellringer', out, t);
