// The Moonhook, after concept-art/items/turnaround_sword_moonhook.jpg: a sickle moon for a point, another for a guard, and the moon's phases let into
// its blade in gold. Written in the painting's own pixels, as tools/headsman.mjs is. Run tools/skin_storm.py moonhook first.
import { sculptField, reader, depthOf, finish, save, Raw, clamp, step, mix, line, max, min, abs, hypot, sin, cos, atan2, PI, capsule, ball, outline, links, hangs } from './gear.mjs';

const U = 0.001, X0 = 633, Y0 = 1045, SIDE = 1360, see = reader('moonhook'), t = Date.now();
const lum = (view, x, y) => { const c = see(view, x, y); return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };

/* ---------- the blade ---------- */
// the hook keeps its shape; what is below it is longer than he is painted
const KX = 1.9e-3, KZ = 1.75e-3, UP = [[1050, -0.02], [985, 0.09], [470, 1.33], [60, 1.33 + 410 * KX]], DOWN = UP.map(([y, m]) => [m, y]),
  toM = (y) => line([...UP].reverse(), y), toP = (m) => line(DOWN, m);
const L = [[850, 552], [905, 533], [908, 540], [925, 550], [950, 562], [990, 567], [1010, 567]], R = [[850, 716], [905, 737], [908, 730], [925, 719], [950, 709], [990, 703], [1010, 703]],
  within = depthOf('moonhook', (x, y, v) => (y > 855 ? x > line(L, y) && x < line(R, y) : v), 1), HALF = 21;
// the panel with the moons in it, between two lines of gold
const polygon = (P) => (x, y) => { let d = 1e9, on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], ex = bx - ax, ey = by - ay, u = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); d = min(d, hypot(x - ax - ex * u, y - ay - ey * u)); if (by > y !== ay > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) on = !on; } return on ? d : -d; },
  panel = polygon([[597, 1010], [597, 700], [593, 560], [582, 490], [567, 445], [545, 400], [517, 362], [521, 300], [537, 240], [562, 190], [597, 152], [640, 129], [700, 121], [756, 131], [700, 143], [660, 167], [624, 215], [602, 262], [597, 310], [607, 350], [636, 395], [665, 424], [694, 437], [684, 480], [674, 550], [669, 640], [669, 1010]]);
const steel = (x, y) => {
  const d = within(x, y), p = panel(x, y), l = lum('front', x, y), a = step(-1.5, 1, p), rim = a * step(9.5, 7.5, p), floor = a - rim, dark = step(0.15, 0.05, l) * step(4, 9, d) * (1 - a);
  return max(0.8, HALF * min(1, 0.03 + max(0, d) / 34) + 2.5 * rim - floor * (6 - 6.5 * step(0.16, 0.36, l)) - 4 * dark);
};
// off the very edge, where the painter's pixels are half night
const inner = (x, y) => { const d = within(x, y); if (d > 3) return [x, y]; const gx = within(x + 1, y) - within(x - 1, y), gy = within(x, y + 1) - within(x, y - 1), l = hypot(gx, gy) || 1; return [x + (gx / l) * (3 - d), y + (gy / l) * (3 - d)]; };
const blade = {
  name: 'blade', cell: 0.0052, tris: 5600, span: 1.12, center: [0.09, 1.0, 0], slack: 0.02,
  prims: [sculptField((a, b, c) => { const x = a / KX + X0, y = toP(b), z = c / KZ; return max((abs(z) - steel(x, y)) * KZ * 0.8, -within(x, y) * KX, (y - 1030) * KX); })],
  art: (a, b, c) => { const [x, y] = inner(a / KX + X0, toP(b)); return { f: [x, y], s: [SIDE + c / KZ, min(y, 855)] }; },
};

/* ---------- the guard ---------- */
const form = (f, o = {}) => sculptField((x, y, z) => f(x / U + X0, Y0 - y / U, z / U) * U, o),
  part = ({ mid: [x, y, z = 0], reach, cell = 3, ...o }) => ({ cell: cell * U, span: (reach + 4 * cell) * U, center: [(x - X0) * U, (Y0 - y) * U, z * U], slack: 4 * cell * U, tris: 400, art: (a, b, c) => { const p = [a / U + X0, Y0 - b / U]; return { f: p, s: [SIDE + c / U, p[1]] }; }, ...o }),
  both = (f) => (x, y, z) => f(abs(x - X0), y, abs(z)), toFit = { k: [1.8, 1.7, 1.7] };
// a crescent: inside one ring and outside another, positive inside
const moon = (q, y) => min(181 - hypot(q, y - 888), hypot(q, y - 832) - 178),
  thick = (q) => line([[0, 41], [60, 37], [115, 29], [150, 20], [172, 9], [182, 3]], q),
  crescent = (q, y, z) => { const e = moon(q, y), f = step(6.5, 10, e); return max(-e * 0.95, (z - thick(q) * min(1, 0.62 + 0.38 * step(0, 5, e)) + 4 * f) * 0.75); },
  peakE = outline([[-1, 912], [0, 912], [4, 932], [13, 957], [27, 978], [45, 991], [64, 999], [64, 1014], [-1, 1014]], -500, 500, { round: 0 }),
  peak = (q, y, z) => { const e = peakE(q, y, 0); return max(e, (z - line([[912, 33], [960, 40], [1005, 46]], y) + 0.42 * min(q, 30) - 3 * step(-3, -1, e)) * 0.8); };
const guard = [
  part({ name: 'crescent', mid: [X0, 965], reach: 205, cell: 2.5, tris: 2100, prims: [form(both(crescent)), ...[[55, 1034], [102, 1017], [136, 990]].map(([q, y]) => form(both(ball(q, y, thick(q) - 3, 7.5, 7.5, 7))))] }),
  part({ name: 'peak', mid: [X0, 962], reach: 82, cell: 2.2, tris: 520, prims: [form(both(peak))] }),
  part({ name: 'boss', mid: [X0, 1040], reach: 58, cell: 2, tris: 420, prims: [form(both(ball(0, 1040, 38, 15.5, 15.5, 13))), form(both((q, y, z) => hypot(hypot(q, y - 1040) - 20, z - 39) - 4))] }),
];
// what was painted there is a picture of its own; the one of the blade has only the blade in it
const own = (f) => (...p) => ({ ...f(...p), view: 'guard', bv: 'guard' });
for (const q of guard) Object.assign(q, { map: toFit, art: own(q.art) });

/* ---------- the hilt ---------- */
const lathe = (P) => (a, y, z) => { const r = hypot(a - X0, z); return max((r - line(P, y)) * 0.75, P[0][0] - y, y - P.at(-1)[0]); },
  // the chain hangs over the top of the grip: there it is as it is further along
  bound = (a, b, c) => { const y = Y0 - b / U, v = y < 1205 ? 2 * 1205 - y : y; return { f: [a / U + X0, v], s: [SIDE + abs(c) / U, v] }; };
const hilt = [
  part({ name: 'collar', mid: [X0, 1080], reach: 42, cell: 2, tris: 340, map: { k: [1.45, 1.7, 1.45] }, prims: [form(lathe([[1056, 34], [1070, 33], [1077, 35], [1080, 38], [1092, 38], [1095, 33]]))] }),
  part({ name: 'grip', mid: [X0, 1240], reach: 150, cell: 2.2, tris: 1500, map: { k: [1.14, 1.9, 1.14], o: [0, 0.0095, 0] }, art: bound, prims: [form((x, y, z) => { const r = hypot(x - X0, z), w = step(0.5, 0.85, abs(z) / (r || 1)), v = y < 1205 ? 2410 - y : y, E = (c) => step(0.05, 0.22, c); return max((r - 26.5 - 3.2 * (w * E(lum('front', x, v)) + (1 - w) * E(lum('side', SIDE + abs(z), v)))) * 0.7, 1090 - y, y - 1392); })] }),
  part({ name: 'pommel', mid: [X0, 1432], reach: 66, cell: 2.2, tris: 900, map: { k: [1.4, 1.5, 1.4], o: [0, -0.131, 0] }, prims: [form((x, y, z) => { const f = abs(z) > abs(x - X0) ? lum('front', x, y) : lum('side', SIDE + z, y); return lathe([[1384, 33], [1387, 36], [1393, 36], [1397, 31], [1410, 34], [1424, 40], [1433, 47], [1437, 53], [1443, 55], [1447, 53], [1449, 46], [1455, 44], [1466, 37], [1476, 25], [1482, 8]])(x, y, z) + 2.4 * step(0.3, 0.14, f) * step(1399, 1403, y) * step(1432, 1428, y); })] }),
];

/* ---------- chains ---------- */
const iron = (x, y, z, n) => ({ view: 'chain', f: [8, 4 + 50 * clamp(0.42 + 0.45 * n[1] + 0.25 * abs(n[2])) ** 1.3] }),
  chained = (name, f) => { const m = new Raw(false); f(m); return { name, raw: m.mesh, art: iron }; };
const chains = chained('chains', (m) => {
  const w = [0.046, -0.107];
  links(m, hangs([-0.205, 0.022, 0.012], [-0.03, -0.112, 0.036], 0.03), 6, 0.0395, 0.56, 0.165, 10, 5); // from the one horn of the guard, round the grip
  links(m, (a) => { const b = -0.6 + a * 2 * PI; return [w[0] * sin(b), w[1] + 0.008 * cos(b), w[0] * cos(b)]; }, 8, 0.037, 0.56, 0.165, 10, 5);
  links(m, hangs([0.036, -0.1, 0.02], [0.214, 0.018, 0.008], 0.034), 6, 0.0385, 0.56, 0.165, 10, 5); // and up to the other
});
// what is left of it, the last link broken open; and a moon. Both hung from the origin
const loose = chained('loose', (m) => { const l = 0.3, k = 0.043; links(m, hangs([0, 0.006, 0], [0, -l, 0], 0), 7, k * 1.05, 0.56, 0.165, 10, 5); m.tube([[-0.0125, -0.034], [-0.014, -0.012], [-0.007, 0], [0.007, 0], [0.014, -0.012], [0.0135, -0.022]].map(([x, d]) => [x, -l - 0.004 + d, 0]), 0.0066, 5, 0x888888); });
const charm = (() => {
  const k = 1.75e-3, c = [0, -0.095, 0], C = [771, 1118], m = (x, y) => min(26 - hypot(x - 770, y - 1119), hypot(x - 781, y - 1112) - 17.5);
  return [chained('short', (q) => links(q, hangs([0, 0.004, 0], [0, -0.052, 0], 0), 2, 0.034, 0.56, 0.165, 10, 5)), {
    name: 'moon', cell: 0.0028, span: 0.066, center: c, slack: 0.01, tris: 360, prims: [sculptField((x, y, z) => { const e = m(x / k + C[0], C[1] - (y - c[1]) / k); return max(-e, abs(z) / k - 1 - min(4.2, max(0, e) * 1.1)) * k * 0.7; }), sculptField(ball(-0.004, -0.0505, 0, 0.0065))],
    art: (x, y) => ({ f: [x / k + C[0], max(1091, C[1] - (y - c[1]) / k)] }),
  }];
})();

const out = {};
for (const [k, parts] of [['main', [blade, ...guard, ...hilt, chains]], ['bell', [loose]], ['charm', charm]]) { const [o, M] = finish('moonhook', parts); out[k] = o; console.log(`moonhook.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); }
// for what js/sword.js lays over it, as in tools/bellringer.mjs
const place = ([x, y]) => [(x - X0) * KX, toM(y), steel(x, y) * KZ + 0.0025].map((v) => +v.toFixed(4)), side = (y, x0) => { const q = (s) => { let x = x0; while (within(x, y) > 0 && x > 445 && x < 930) x += s; return x; }; return [q(-1), q(1)]; };
out.edge = [[980, 633], [905, 633], [860, 633], [650, 633], [520, 630], [440, 630], [400, 600], [380, 540], [300, 540], [230, 560], [180, 590], [140, 640], [110, 680], [90, 690], [80, 690]].map(([y, x]) => { const [l, r] = side(y, x); return [place([l, y])[1], place([l, y])[0], place([r, y])[0]]; });
out.cracks = [[[561, 648], [572, 661], [582, 675], [592, 688]], [[662, 634], [670, 646], [680, 656], [690, 668], [698, 680]], [[514, 258], [518, 272], [524, 288], [529, 302]], [[567, 467], [574, 453], [583, 443]], [[708, 84], [700, 96], [690, 105]], [[804, 112], [812, 126], [820, 142]]].map((c) => c.map(place));
// the second is a moon
out.hang = [[0.047, -0.115, 0.004], [0.21, 0.012, 0.008, 'charm']];
out.plain = [0.31, -0.05, 0.2, -0.79];
save('blade_moonhook', out, t);
