// The Headsman's Argument, after concept-art/items/turnaround_sword_headsman.jpg: a square-ended slab of a blade with three holes through it, nailed
// into a guard of red iron and gold thorns, and a chain that ends in a sun. Written in the painting's own pixels; X0 and Y0 are where his others have
// the middle of the guard. Run tools/skin_storm.py headsman first.
import { sculptField, reader, depthOf, finish, save, Raw, clamp, step, mix, line, max, min, abs, hypot, sin, cos, atan2, PI, capsule, ball, outline, links, hangs } from './gear.mjs';

const U = 0.001, X0 = 367.5, Y0 = 1045, SIDE = 898, see = reader('headsman'), t = Date.now();
const lum = (view, x, y) => { const c = see(view, x, y); return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; },
  gold = (x, y) => { const [r, g, b] = see('front', x, y); return step(0.4, 0.62, (r - b) / max(r, 0.01)) * step(0.2, 0.4, 0.3 * r + 0.59 * g + 0.11 * b); };

/* ---------- the blade ---------- */
// where each height of the painting comes to on the finished blade, in metres: longer than he is painted, but the holes stay round
const KX = 1.82e-3, KZ = 1.7e-3, UP = [[1060, -0.03], [1000, 0.105], [440, 1.4], [165, 1.4 + 275 * KX], [60, 1.4 + 275 * KX + 0.26]], DOWN = UP.map(([y, m]) => [m, y]),
  toM = (y) => line([...UP].reverse(), y), toP = (m) => line(DOWN, m);
const within = depthOf('headsman', (x, y, v) => (y > 775 ? x > line([[775, 241], [1000, 235]], y) && x < line([[775, 493], [1000, 498]], y) : v)),
  HOLES = [210, 297, 380], HALF = 24,
  // the slit that joins the holes, and the hollow below them
  slit = (x, y) => line([[116, -3], [150, 2.5], [185, 5], [446, 5]], y) - abs(x - X0) - max(0, y - 446),
  hollow = (x, y) => min(29 - hypot(x - X0 - 3, min(0, y - 466) * 0.95), 1100 - y),
  hole = (x, y) => min(...HOLES.map((c) => hypot(x - X0, y - c)));
const steel = (x, y) => {
  const d = within(x, y), h = hole(x, y), a = step(-1.5, 1.5, hollow(x, y)), s = step(-1.5, 1, slit(x, y)), ring = step(29.5, 26.5, h), dark = step(0.17, 0.06, lum('front', x, y)) * step(5, 11, d) * (1 - max(a, s, ring));
  return max(0.8, HALF * min(1, 0.02 + max(0, d) / 47) - max(6.5 * a, 10 * s, 6 * ring) - 5.5 * dark);
};
// off the very edge, where the painter's pixels are half night
const inner = (x, y) => { const d = within(x, y); if (d > 3) return [x, y]; const gx = within(x + 1, y) - within(x - 1, y), gy = within(x, y + 1) - within(x, y - 1), l = hypot(gx, gy) || 1; return [x + (gx / l) * (3 - d), y + (gy / l) * (3 - d)]; };
const blade = {
  name: 'blade', cell: 0.0054, tris: 5000, span: 1.13, center: [0, 1.06, 0], slack: 0.02,
  prims: [sculptField((a, b, c) => { const x = a / KX + X0, y = toP(b), z = c / KZ; return max((abs(z) - steel(x, y)) * KZ * 0.8, -within(x, y) * KX, (19.5 - hole(x, y)) * KX * 0.95, (y - 1050) * KX); })],
  // the walls of the holes are as the rims of them
  art: (a, b, c) => { let x = a / KX + X0, y = toP(b); for (const h of HOLES) { const r = hypot(x - X0, y - h); if (r < 25 && r > 1) [x, y] = [X0 + ((x - X0) * 25) / r, h + ((y - h) * 25) / r]; } [x, y] = inner(x, y); return { f: [x, y], s: [SIDE + c / KZ, min(y, 788)] }; },
};

/* ---------- the guard ---------- */
const form = (f, o = {}) => sculptField((x, y, z) => f(x / U + X0, Y0 - y / U, z / U) * U, o),
  part = ({ mid: [x, y, z = 0], reach, cell = 3, ...o }) => ({ cell: cell * U, span: (reach + 4 * cell) * U, center: [(x - X0) * U, (Y0 - y) * U, z * U], slack: 4 * cell * U, tris: 400, art: (a, b, c) => { const p = [a / U + X0, Y0 - b / U]; return { f: p, s: [SIDE + c / U, p[1]] }; }, ...o }),
  both = (f) => (x, y, z) => f(abs(x - X0), y, abs(z)), // the same on either side and either face
  toFit = { k: [1.76, 1.65, 1.65] };
const poly = (P) => { const f = outline(P, -500, 500, { round: 0 }); return (q, y) => f(q, y, 0); };
const block = (q, y, z) => { const s = line([[156, 0.8], [172, 1], [190, 0.76]], q), Y = abs(y - 1029) / s, Z = z / s; return max(Y - 55, Z - 39, (Y - 27 + (Z - 39) * 1.65) * 0.52, 157 - q, q - 190); },
  bar = (q, y, z) => { const e = max(q - 170, abs(y - 1027.5) - 28), f = step(56, 60, q) * step(152, 148, q) * step(19, 16, abs(y - 1028)); return max(e, z - 30 + 5 * f); },
  starE = (q, y) => (q / 57) ** 0.72 + (abs(y - 1027) / (y < 1027 ? 96 : 69)) ** 0.72,
  star = (q, y, z) => { const m = starE(q, y); return max((m - 1) * 26, z - (m > 0.8 ? 47 : m > 0.7 ? mix(41, 47, (m - 0.7) / 0.1) : mix(66, 45, m / 0.7))) * 0.62; },
  crownE = poly([[-1, 861], [0, 861], [5, 885], [12, 915], [22, 938], [34, 951], [66, 932], [58, 958], [66, 976], [90, 987], [145, 990], [145, 1010], [-1, 1010]]),
  crown = (q, y, z) => { const e = crownE(q, y); return max(e, (z - 27 - min(12, max(0, -e) * 1.1) * step(1000, 940, y) - 7 * gold(X0 + q, y) - 5 * step(1010, 960, y)) * 0.7); },
  hookE = poly([[104, 798], [109, 838], [116, 868], [130, 882], [178, 891], [130, 900], [119, 908], [113, 928], [113, 972], [121, 994], [91, 994], [97, 972], [97, 928], [92, 907], [82, 893], [94, 877], [100, 838]]),
  hook = (q, y, z) => { const e = hookE(q, y); return max(e * 0.9, (z - min(33, line([[798, 24], [850, 26], [890, 33]], y) + min(6, max(0, -e) * 0.9), max(0, 178 - q) * 0.72)) * 0.7); };
const guard = [
  part({ name: 'bar', mid: [X0, 1028], reach: 195, cell: 2.5, tris: 1500, prims: [form(both(bar)), form(both(block)), ...[72, 131].map((q) => form(both(ball(q, 1028, 27, 9.5, 9.5, 9))))] }),
  part({ name: 'crown', mid: [X0, 940], reach: 150, cell: 2.4, tris: 1700, prims: [form(both(crown)), ...[[24, 957], [52, 985]].map(([q, y]) => form(both(ball(q, y, 33, 6, 6, 6))))] }),
  part({ name: 'star', mid: [X0, 1015], reach: 100, cell: 2.1, tris: 900, prims: [form(both(star)), ...[[36, 1009], [36, 1049]].map(([q, y]) => form(both(ball(q, y, 31, 5.5, 5.5, 6))))] }),
  ...[-1, 1].map((s) => part({ name: 'hook', mid: [X0 + s * 125, 895], reach: 104, cell: 2.3, tris: 560, prims: [form(both(hook)), form(both(ball(107, 891, 37, 7.5, 7.5, 7)))] })),
  // steel spikes off the ends of it, and thorns underneath
  ...[-1, 1].map((s) => part({ name: 'spike', mid: [X0 + s * 228, 1028], reach: 50, cell: 2.4, tris: 150, prims: [form(both((q, y, z) => { const a = atan2(y - 1028, z), r = hypot(y - 1028, z) * cos((((a + 6.9) % (PI / 3)) - PI / 6)); return max((r - (270 - q) * 0.215) * 0.95, 184 - q); }))] })),
  part({ name: 'thorns', mid: [X0, 1080], reach: 105, cell: 2.2, tris: 220, prims: [form(both((q, y, z) => max((hypot(q - 95, z) + 0.26 * (y - 1106)) * 0.95, 1052 - y)))] }),
];
// what was painted there is a picture of its own; the one of the blade has only the blade in it
const own = (f) => (...p) => ({ ...f(...p), view: 'guard', bv: 'guard' });
for (const q of guard) Object.assign(q, { map: toFit, art: own(q.art) });

/* ---------- the hilt ---------- */
const lathe = (R, x = X0, z0 = 0) => (a, y, z) => { const r = hypot(a - x, z - z0); return max((r - line(R, y)) * 0.75, R[0][0] - y, y - R.at(-1)[0]); },
  facets = (R, n) => (x, y, z) => { const a = atan2(x - X0, z), q = PI / n, r = hypot(x - X0, z) * cos((((a + 4 * PI + q) % (2 * q)) - q)); return max((r - line(R, y)) * 0.8, R[0][0] - y, y - R.at(-1)[0]); },
  // its chain hangs over the top of the grip: there, and down that side, it is as it is further along
  bound = (a, b, c) => { const y = Y0 - b / U, v = y < 1172 ? 2 * 1172 - y : y; return { f: [a / U + X0, v], s: [SIDE + abs(c) / U, v] }; };
const hilt = [
  part({ name: 'collar', mid: [X0, 1076], reach: 48, cell: 2, tris: 420, map: { k: [1.5, 1.65, 1.5] }, prims: [form(lathe([[1050, 48], [1062, 42], [1074, 38], [1083, 39], [1086, 44], [1093, 44], [1097, 40]]))] }),
  part({ name: 'grip', mid: [X0, 1236], reach: 146, cell: 2.2, tris: 1500, map: { k: [1.14, 1.95, 1.14], o: [0, 0.0137, 0] }, art: bound, prims: [form((x, y, z) => { const r = hypot(x - X0, z), w = step(0.5, 0.85, abs(z) / (r || 1)), v = y < 1172 ? 2344 - y : y, L = (c) => step(0.1, 0.34, c); return max((r - 26.5 - 3.4 * (w * L(lum('front', x, v)) + (1 - w) * L(lum('side', SIDE + abs(z), v)))) * 0.7, 1090 - y, y - 1384); })] }),
  part({ name: 'pommel', mid: [X0, 1432], reach: 66, cell: 2.3, tris: 700, map: { k: [1.45, 1.5, 1.45], o: [0, -0.1355, 0] }, prims: [form(lathe([[1377, 30], [1379, 32.5], [1384, 31], [1391, 31], [1395, 33], [1399, 31]])), form(facets([[1397, 33], [1402, 37], [1451, 53], [1481, 30], [1489, 26]], 8))] }),
];

/* ---------- the chain ---------- */
const iron = (x, y, z, n) => ({ view: 'chain', f: [8, 4 + 50 * clamp(0.42 + 0.45 * n[1] + 0.25 * abs(n[2])) ** 1.3] });
const wound = (() => { const m = new Raw(false); links(m, (a) => [0.046 * sin(a * 2 * PI), -0.108 + 0.012 * cos(a * 2 * PI + 0.6), 0.046 * cos(a * 2 * PI)], 8, 0.038, 0.56, 0.17, 10, 5); return { name: 'wound', raw: m.mesh, art: iron }; })();
// and the rest of it, hung from the origin, with a sun at its end
const loose = (() => {
  const L = 0.25, R = 23 * 1.7e-3, c = [0, -L - R - 0.012, 0], m = new Raw(false), s = new Raw(false);
  links(m, hangs([0, 0.004, 0], [0, -L, 0], 0), 6, 0.0455, 0.56, 0.165, 10, 5);
  s.tube(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 2 * PI; return [c[0] + R * sin(a), c[1] + R * cos(a), 0]; }), 0.0085, 6, 0x888888, 0, true);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI, at = (r) => [c[0] + r * sin(a), c[1] + r * cos(a), 0]; s.tube([at(R + 0.003), at(R + 0.012), at(R + 0.03)], [0.0085, 0.0065, 0.0004], 5, 0x888888); }
  // the sun is painted, turned the same way
  return [{ name: 'loose', raw: m.mesh, art: iron }, { name: 'sun', raw: s.mesh, art: (x, y) => { const p = [x - c[0], c[1] - y].map((v) => v / 1.7e-3), r = hypot(...p) || 1, q = clamp(r, 20.5, 27) / r; return { f: [477.5 + p[0] * q, 1318 + p[1] * q] }; } }];
})();

const out = {};
for (const [k, parts] of [['main', [blade, ...guard, ...hilt, wound]], ['bell', loose]]) { const [o, M] = finish('headsman', parts); out[k] = o; console.log(`headsman.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); }
// for what js/sword.js lays over it, as in tools/bellringer.mjs
const place = ([x, y]) => [(x - X0) * KX, toM(y), steel(x, y) * KZ + 0.0025].map((v) => +v.toFixed(4)), side = (y) => { const q = (s) => { let x = X0; while (within(x, y) > 0) x += s; return x; }; return [q(-1), q(1)]; };
out.edge = [1010, 780, 600, 440, 250, 180, 130, 100, 86].map((y) => { const [l, r] = side(y); return [place([l, y])[1], place([l, y])[0], place([r, y])[0]]; });
out.cracks = [[[256, 254], [274, 270], [298, 290], [322, 308], [343, 330]], [[250, 466], [274, 492], [300, 518], [330, 540], [352, 554]], [[486, 384], [470, 412], [446, 436], [420, 458], [400, 476]], [[284, 768], [298, 744], [316, 720], [338, 694]], [[X0, 126], [X0, 145], [X0, 165], [X0, 180]], [[X0, 236], [X0, 254], [X0, 270]], [[X0, 322], [X0, 338], [X0, 354]], [[422, 206], [436, 226], [450, 246]]].map((c) => c.map(place));
out.hang = [[0.046, -0.112, 0.006]];
out.plain = [0.31, -0.02, 0.09, -0.79];
save('blade_headsman', out, t);
