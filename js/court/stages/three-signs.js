// Three Signs: the great dial with its works laid open, and round it three armillary spheres that throw their light on its middle. Behind it stand
// the pavilion of the pendulum, a bronze bridge hung on chains, and the tower where the aqueduct begins.
// The court itself (dial, stairs, terrace, the platform in the east) is the same one on which Yesterday's Champion waits: see behind-the-veil.js.
import { T } from '../../gfx.js';
import { H, SIDES } from '../yard.js';
import { polar, BRASS } from '../floor.js';
import { S } from '../stone.js';
import { Kit, place, block, slab, plate, turned, ball, sweep, arc, hoop, torus, rod, tube, bar, circle, cog, strip, chain, mat, sides, both, times, tint, leaf } from '../../hours/carve.js';
import { MOULD, collar, arched, figure, panel, column, finial } from '../../hours/parts.js';

const { PI, sin, cos, hypot, atan2, max, min, abs } = Math, TAU = PI * 2, D = PI / 180, { cap, crown, foot } = MOULD;
// Everything below is written in the painting's own measure, in which the dial has a radius of nine; G makes metres of it.
export const G = 1.2;
export const EDGE = 15.1, HIGH = 1.8, WELL = 4.95;
export const TERRACE = [-22.6, -22.8], EAST = [28.7, -29.8];
export const SPHERES = [[-12, 12.2, -1], [13, 11, 1], [11.9, -12.1, 1]];
const TOWER = [-1.2, -41.9];
export const shot = (g) => ({ yh: -450, f: 2320, h: 25.9 * g, at: [1292, 704], yaw: 0 });
export const MOSS = mat(0x46442f, 0x7d7a55, 'plain'), UMBER = mat(0x43331f, 0x755d3b, 'plain'), WARMTH = mat(0x745a30, 0xb8945a, 'plain'), OCHRE = mat(0x5c4422, 0x937142, 'plain'); // OCHRE: brass that nobody has rubbed

/* ---------- the plan ---------- */
// the court, the terrace over it and the platform in the east. g: how many metres one measure is
export function court(o, g, name) {
  const a = o.round(name, 0, 0, 32, EDGE * g, { y: 0, enter: [0.6 * g, 10.3 * g] });
  const t = o.poly('The terrace', TERRACE[0] * g, TERRACE[1] * g, [[45, 12.5], [-5, 11.8], [-30, 8.9], [-45, 9.6], [-70, 12], [-95, 12.6], [-115, 12.9], [-135, 13.4], [-158, 14.4], [180, 14.7], [158, 14.2], [135, 12.8], [102, 11.6], [80, 12.4]].map(([w, d]) => [w, d * g]), { y: HIGH * g });
  o.path(a, t, 3.55 * g, { run: 4 * g, lead: 0 });
  return [a, t];
}
export function plan(o) {
  const g = G, [a, t] = court(o, g, 'Three Signs');
  const lobe = (n, i, d = 4.2) => { const [x, z] = SPHERES[i], r = o.round(n, (x + (i ? 0 : -0.1)) * g, (z - 0.2) * g, 8, d * g, { y: 0 }); o.path(a, r, 2.2 * g); return r; };
  lobe('The western witness', 0); lobe('The eastern witness', 1);
  const n = o.rect('The witness at the bridge', 12.2 * g, -12.2 * g, 7.3 * g, 8 * g, 0, { y: 0, turn: -45 }); o.path(a, n, 2.9 * g);
  const e = o.round('The broken round', EAST[0] * g, EAST[1] * g, 12, 9 * g, { y: 0 }); o.path(n, e, 2.9 * g);
  const w = o.round('The end of the arcade', -46 * g, 0.9 * g, 8, 5 * g, { y: HIGH * g }); o.path(t, w, 1.95 * g);
  const h = o.rect('The tower of the works', TOWER[0] * g, TOWER[1] * g, 9.6 * g, 9.6 * g, 0, { y: HIGH * g, turn: 45 }); o.path(t, h, 2.3 * g, { from: { x: -21.9 * g, z: -22.1 * g }, to: { x: -1.7 * g, z: -42.3 * g } });
  const q = o.rect('Where the aqueduct ends', 15.2 * g, -22.8 * g, 4 * g, 3 * g, 0, { y: HIGH * g, turn: 45 }); o.path(h, q, 1.5 * g, { from: { x: -2 * g, z: -40 * g } });
  for (const p of o.P) p.foot = -13; // the mist lies low, so that one sees the rock
  o.start = a; o.view = { room: a, rise: 0, radius: 26, pitch: 0.42, shot: shot(g) };
}

/* ---------- the floor ---------- */
const VEIN = '176,128,66';
// cream marble with ochre in it, and slate with white in it
function cream(s, P, { k = 1.06, cracks = 5, seams = 0 } = {}) {
  const { c, R } = s, X = P.map((p) => p[0]), Z = P.map((p) => p[1]), b = [min(...X), min(...Z), max(...X), max(...Z)];
  s.marble(P, { k, cracks: 0 });
  s.inside(P, () => { for (let i = 0; i < 9; i++) { const x = R(b[0], b[2]), z = R(b[1], b[3]); s.blot(x, z, R(0.4, 1.6), VEIN, R(0.12, 0.4)); }
    for (let i = 0; i < 20; i++) { let x = R(b[0], b[2]), z = R(b[1], b[3]), a = R(TAU); c.beginPath(); c.moveTo(x, z); for (let j = 0; j < 7; j++) { a += R(-0.7, 0.7); x += cos(a) * 0.4; z += sin(a) * 0.4; c.lineTo(x, z); } c.lineWidth = R(0.02, 0.09); c.strokeStyle = `rgba(${R() < 0.65 ? '150,104,48' : '112,104,96'},${R(0.25, 0.62)})`; c.stroke(); }
    for (let i = 0; i < cracks; i++) { const x = R(b[0], b[2]), z = R(b[1], b[3]), a = R(TAU), l = R(0.8, 2.6), C = s.crack(x, z, x + cos(a) * l, z + sin(a) * l, R(0.03, 0.055), 0.16); for (const q of [0.9, -0.8]) { const m = C[(R(0.2, 0.9) * C.length) | 0], t = l * R(0.25, 0.6); s.crack(...m, m[0] + cos(a + q) * t, m[1] + sin(a + q) * t, 0.03, 0.16); } } });
  if (seams) s.inside(P, () => { for (let i = 0; i < seams; i++) { const a = atan2((X[0] + b[2] + b[0]) / 3, -(Z[0] + b[3] + b[1]) / 3) + (i - (seams - 1) / 2) * 0.2; c.beginPath(); c.moveTo(...polar(8, a)); c.lineTo(...polar(16, a)); c.lineWidth = 0.05; c.strokeStyle = 'rgba(84,74,60,.8)'; c.stroke(); } });
}
function slate(s, P, veins = 16) {
  const { c, R } = s, X = P.map((p) => p[0]), Z = P.map((p) => p[1]), b = [min(...X), min(...Z), max(...X), max(...Z)];
  s.marble(P, { col: '#565249', cracks: 0 });
  s.inside(P, () => { for (let i = 0; i < veins; i++) { let x = R(b[0], b[2]), z = R(b[1], b[3]), a = R(TAU); for (let j = 0, n = 4 + R(9) | 0; j < n; j++) { const u = x, v = z; a += R(-0.8, 0.8); x += cos(a) * 0.32; z += sin(a) * 0.32; c.beginPath(); c.moveTo(u, v); c.lineTo(x, z); c.lineWidth = R(0.012, 0.05); c.strokeStyle = `rgba(206,204,192,${R(0.2, 0.62)})`; c.stroke(); } }
    for (let i = 0; i < 12; i++) s.blot(R(b[0], b[2]), R(b[1], b[3]), R(0.4, 1.6), R() < 0.5 ? '112,108,98' : '38,36,34', R(0.1, 0.34)); });
}
// leafwork in brass that fills the cusp where two rounded fields part. a: which way it lies; r0: where it begins; l, w: how long and wide
function cusp(s, a, r0, l, w) {
  const at = (r, u) => { const [x, z] = polar(r, a); return [x + cos(a) * u, z + sin(a) * u]; }, q = (t) => w * (1 - t) ** 1.9 + 0.09, side = (k) => times(9, (i) => at(r0 + (l * i) / 8, k * q(i / 8)));
  const P = [...side(-1), ...side(1).reverse()]; s.inside(P, () => { s.trace(P); s.c.fillStyle = '#6d6759'; s.c.fill(); });
  for (const k of SIDES) { s.line(side(k), 0.11); for (const [r, u, m] of [[0.24, 0.42, 0.24], [0.62, 0.18, 0.14]]) { const c0 = at(r0 + l * r, k * w * u), C = times(12, (i) => { const b = i * 0.62 * k + a, e = m * w * (1 - i / 14); return [c0[0] + sin(b) * e, c0[1] - cos(b) * e]; }); s.line(C, 0.06); } }
  s.line([at(r0, 0), at(r0 + l * 0.5, 0)], 0.07);
}
// The whole of it. discs: where plates of bronze lie
export function dial(s, g, { discs = [] } = {}) {
  const { c } = s; c.scale(g, g); const sq = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]];
  s.flags(sq(23), { w: 1.6, broken: 0.35 }); s.dirt(120, 22, 0.2);
  // the bays: slabs radiating
  const E = 15.2, a0 = 30.5 * D, a1 = 33.5 * D, ang = (r) => a0 + ((a1 - a0) * (r - 9)) / 5.7;
  for (let q = 0; q < 4; q++) { const m = q * H;
    // dark marble along the edge, and the pale fields within, their corners rounded where the leafwork is
    slate(s, [...times(13, (i) => polar(E + 0.4, m - ang(E) + (2 * ang(E) * i) / 12)), ...times(13, (i) => polar(12, m + ang(12) - (2 * ang(12) * i) / 12))], 30);
    for (const k of SIDES) {
      const n = 10, P = [...times(n + 1, (i) => polar(8.9, m + k * (0.12 + ((a0 - 0.12) * i) / n))), ...times(n + 1, (i) => polar(12, m + k * (ang(12) - (ang(12) * i) / n)))];
      cream(s, P, { cracks: 3, seams: 1 });
      // half of an aisle
      const d = m + k * 45 * D, half = 22, A = [polar(8.9, d), polar(half, d), polar(half, d - k * 3.1 / half), polar(E, m + k * ang(E)), polar(8.9, m + k * a0)];
      cream(s, A, { cracks: 4, seams: 1, k: 1.04 });
    } }
  for (let q = 0; q < 4; q++) { const d = q * H + H / 2, [x, z] = polar(1, d), n = [cos(d), sin(d)]; for (const r of [12.2, 15]) { c.beginPath(); c.moveTo(x * r - n[0] * 3, z * r - n[1] * 3); c.lineTo(x * r + n[0] * 3, z * r + n[1] * 3); c.lineWidth = 0.05; c.strokeStyle = 'rgba(84,74,60,.8)'; c.stroke(); } }
  for (let q = 0; q < 4; q++) { const m = q * H;
    s.line(times(25, (i) => polar(12, m - ang(12) + (2 * ang(12) * i) / 24)), 0.17); s.line(times(25, (i) => polar(E - 0.75, m - ang(E) + (2 * ang(E) * i) / 24)), 0.05);
    for (const k of SIDES) { s.line([polar(9, m + k * a0), polar(E, m + k * ang(E))], 0.18); cusp(s, m + k * a0, 9.05, 0.8, 0.5); }
    cusp(s, m + H / 2, 9.05, 1.5, 1.15); cusp(s, m, 9.05, 2.0, 1.3);
    // the wheel let into the slate, with a collar of leafwork
    const [x, z] = polar(12.55, m); c.beginPath(); c.arc(x, z, 1.62, 0, TAU); c.fillStyle = '#4b4940'; c.fill(); s.ring(1.62, 0.13, x, z); for (let i = 0; i < 10; i++) { const p = polar(1.36, (i / 10) * TAU + 0.3), w = 0.22; c.beginPath(); c.arc(x + p[0], z + p[1], w, 0, TAU); c.lineWidth = 0.07; c.strokeStyle = BRASS; c.stroke(); } s.gear(x, z, 1.18, 16, { spokes: 14, fill: '#57482c' }); s.ring(0.36, 0.1, x, z);
  }
  // the rings of the dial, from the outermost inwards
  s.band(8.0, 9.0, '#575349'); s.inside(() => { c.arc(0, 0, 8.9, 0, TAU); c.arc(0, 0, 8.05, 0, TAU, true); }, () => { for (let i = 0; i < 90; i++) { const p = polar(s.R(8, 9), s.R(TAU)); s.crack(...p, p[0] + s.R(-1, 1), p[1] + s.R(-1, 1), 0.02, 0.2); s.blot(...p, s.R(0.3, 0.9), s.R() < 0.5 ? '120,122,122' : '32,34,38', 0.25); } });
  s.spokes(12, 8.1, 8.9, 0.07, 15 * D); s.numerals(8.47, 0.55, { ink: '#a9853f', skip: (i) => i % 3 });
  s.stones(5.85, 8.0, 24, () => s.pale(1.08), 0, { gap: 0.012, lip: 0.02 }); { const ringP = times(48, (i) => polar(7.95, (i / 48) * TAU)); s.inside(ringP, () => { for (let i = 0; i < 70; i++) { const p = polar(s.R(5.9, 7.9), s.R(TAU)); s.blot(...p, s.R(0.3, 1), VEIN, s.R(0.05, 0.22)); } }); }
  s.numerals(6.92, 1.42, { ink: '#765a2c', wide: 1.06 }); for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU; c.save(); c.translate(...polar(6.92, a)); c.rotate(a); s.rose(0, 0, 0.34, 4, 0.24); c.restore(); }
  s.band(4.9, 5.85, '#555148'); s.spokes(24, 5.0, 5.8, 0.06, 7.5 * D);
  s.ring(9.0, 0.24); s.ring(8.0, 0.2); s.ring(5.82, 0.2); s.ring(5.0, 0.16);
  // the small dial in the middle
  s.band(0, 2.95, '#524f47'); s.stones(1.75, 2.75, 12, () => s.dark(0.86), 15 * D, { gap: 0.02 }); s.ring(2.88, 0.16); s.ticks(60, 2.6, 2.78, 0.03, 5, '#a9853f'); s.numerals(2.24, 0.5, { ink: '#b08d48' }); s.ring(1.72, 0.13); s.band(1.0, 1.66, '#5a4b2e'); s.spokes(24, 1.05, 1.62, 0.05); s.ring(1.0, 0.1); s.ring(0.72, 0.08); s.rose(0, 0, 1.0, 8, 0.28); s.medal(0, 0, 0.5, { face: '#8b6a31', marks: 0 });
  for (const [x, z] of discs) { // the plates on which the spheres stand
    c.save(); c.translate(x, z); c.beginPath(); c.arc(0, 0, 2.72, 0, TAU); c.fillStyle = '#7b5f33'; c.fill(); for (let i = 0; i < 22; i++) { const p = polar(s.R(1.5, 2.7), s.R(TAU)); s.blot(...p, s.R(0.3, 0.8), s.R() < 0.5 ? '60,42,20' : '190,150,84', 0.3); } s.ring(2.66, 0.14); s.ring(2.5, 0.05); s.ring(1.95, 0.08); s.numerals(2.24, 0.42, { ink: '#3d2d14' }); s.ticks(60, 2.4, 2.48, 0.03, 5, '#3d2d14'); c.restore(); }
  s.faults(20, 14, 0.045); s.chips(160, 17); s.dirt(70, 16, 0.13);
}
export const round = (s, g = 1) => { s.c.scale(g, g); const q = [[-11, -11], [11, -11], [11, 11], [-11, 11]]; s.flags(q, { w: 1.7, broken: 0.6, k: 1.02 }); s.band(2.3, 3.75, '#565652'); s.stones(2.4, 3.6, 8, () => s.dark(1.15), 0.3); s.band(0, 2.0, '#d8cdb8'); s.stones(0, 1.9, 1, () => s.pale(1.05)); s.ring(3.75, 0.16); s.ring(3.4, 0.05); s.ring(2.35, 0.13); s.ring(1.95, 0.07); s.spokes(8, 2.4, 3.6, 0.09, 0.1); s.faults(16, 9); s.dirt(70, 10, 0.2); };
export const quiet = (s, g = G) => { const q = [[-13, -13], [13, -13], [13, 13], [-13, 13]]; s.c.scale(g, g); s.flags(q, { w: 1.7, long: 1.1, turn: H / 2, broken: 0.35 }); s.dirt(80, 12, 0.24);
  s.band(4.1, 6.0, '#4c4f51'); s.numerals(5.05, 1.25, { ink: '#8d6e39', turn: 0.2 }); s.ring(6.0, 0.17); s.ring(5.75, 0.05); s.ring(4.05, 0.13); s.stones(2.4, 4.0, 10, () => s.pale(1.0)); s.spokes(6, 2.4, 4, 0.08); s.band(1.2, 2.35, '#585a59'); s.ring(2.4, 0.1); s.band(0, 1.2, '#44484b'); s.ring(1.25, 0.09); s.ring(0.8, 0.07); s.ring(0.4, 0.07); s.faults(20, 11); };

/* ---------- what both stages have ---------- */
const wrap = (c, g) => ({ // the builder in the painting's measure
  put: (n, x, y, z, yaw = 0, k = 1, rx = 0, rz = 0) => c.put(n, x * g, y * g, z * g, yaw, Array.isArray(k) ? k.map((v) => v * g) : k * g, rx, rz),
  pix: (u, v, y = 0) => c.pix(u, v, y * g).map((q) => q / g), solid: (x, z, r, h = 0) => c.solid(x * g, z * g, r * g, h * g), shade: (x, y, z, r, a) => c.shadeAt(x * g, y * g, z * g, r * g, a),
  spin: (n, x, y, z, yaw, k, v, p) => c.spin(n, x * g, y * g, z * g, yaw, k * g, v, p), moving: (n, x, y, z, yaw, k, f) => c.moving(n, x * g, y * g, z * g, yaw, k * g, f),
  hang: (a, b, o) => c.hang(a.map((v) => v * g), b.map((v) => v * g), o), up: (x, z, v) => c.at.height(x * g, z * g, v) / g, away: (u, off) => c.at.away(u, off * g).map((q) => q / g),
});
export { wrap };
// Floors with the well of the works open in them, and what turns down there
export function works(c, g, main, { still = [] } = {}) {
  const w = wrap(c, g), Q = c.roomP[0], hole = circle(WELL * g, 40), V = T.ShapeUtils.triangulateShape([...Q].reverse().map((p) => new T.Vector2(...p)), [hole.map((p) => new T.Vector2(...p))]), all = [...[...Q].reverse(), ...hole];
  for (const t of V) c.floor(t.map((j) => all[j]), 0, main);
  c.floor(circle(2.93 * g, 32), 0.012 * g, main);
  c.def('well', () => { const K = new Kit(); turned(K, [[WELL, -0.55], [WELL + 0.02, 0.0]].reverse(), S.dark, { n: 48 }); turned(K, [[0, -0.5], [WELL + 0.05, -0.5]].reverse(), S.ink, { n: 40 }); turned(K, [[2.9, -0.45], [2.96, 0.0], [2.9, 0.03]], S.brass, { n: 40 }); hoopFlat(K, WELL - 0.1, WELL + 0.08, 0.03, S.brass, 56);
    both((s) => { hoopFlat(K, 3.32, 3.5, 0.05, S.brass, 44, [s * 1.32, -0.09, s * 0.35]); });
    for (let i = 0; i < 4; i++) { const a = i * H, P = new Kit(); block(P, [0, -0.06, 3.9], [0.15, 0.12, 2.1], S.brass, { b: 0.02 }); both((s) => { rod(P, [s * 0.03, -0.06, 4.45], [s * 0.4, -0.06, 4.9], bar(0.1), S.brass); }); K.put(P, place(0, 0, 0, a)); }
    return K; });
  w.put('well', 0, 0, 0);
  c.def('flat', (n, r, m) => { const K = new Kit(), P = new Kit(); cog(P, r, n, 0.12, S[m] ?? S.brass, { spokes: r > 0.9 ? 6 : 5, trim: S.gilt }); K.put(P, place(0, 0, 0, 0, 1, -H)); return K; });
  for (const [u, v, r, n, y, m, way] of [[1125, 741, 1.12, 26, -0.16, 'bronze', 1], [1171, 785, 1.02, 22, -0.07, 'brass', -1], [1169, 651, 1.18, 16, -0.16, 'bronze', 1], [1365, 645, 1.45, 30, -0.2, 'bronze', -1], [1450, 672, 0.85, 18, -0.12, 'brass', 1], [1478, 700, 0.6, 14, -0.18, 'bronze', -1], [1395, 795, 1.35, 28, -0.2, 'bronze', 1], [1452, 740, 0.9, 20, -0.12, 'bronze', -1], [1205, 625, 0.7, 14, -0.26, 'bronze', -1], [1230, 800, 0.62, 12, -0.24, 'dark', 1], [1090, 690, 0.8, 16, -0.28, 'dark', -1], [1300, 610, 0.7, 14, -0.3, 'dark', 1]]) { const [x, z] = w.pix(u, v); w.moving(`flat:${n}:${r}:${m}`, x, y, z, 0, 1, (o, t) => { o.rotation.y = way * t * 0.1 / r; }); }
}
export function hoopFlat(K, r0, r1, d, m, n = 40, p = [0, 0, 0]) { const Q = new Kit(); hoop(Q, r0, r1, d, m, { n, b: 0.02 }); K.put(Q, place(...p, 0, 1, -H)); }
// its balustrade: rails round the curve, and a post where the painting has one. at: degrees clockwise from north
export function curb(c, e, k, torn = 0) { const n = max(1, Math.round(e.L / (2.4 * k))), R = c.R; for (let i = 0; i < n; i++) { const [x, z] = e.at(((i + 0.5) / n - 0.5) * e.L, -0.34 * k); c.put('rail' + (R() < torn ? ':1' : ''), x, e.y, z, e.yaw, [e.L / n / 2 + 0.03, k, k]); } c.shadeLine(e.at(-e.L / 2, -0.5), e.at(e.L / 2, -0.5), e.y); }
export function posts(c, g, at) {
  const w = wrap(c, g), k = 1.12; for (const a of at) { const [x, z] = polar(EDGE - 0.3, a * D); w.put('post', x, 0, z, -a * D, [0.86, k * 0.68, 0.86]); if (abs(a) > 90) { const [u, v] = polar(EDGE + 0.12, a * D); w.put('prop', u, 0, v, PI - a * D); } }
}
// The painted rock is bare: only here and there does anything grow on it. Tops that are too green are turned a little from the sky
export function bare(c, warm = 1) { const { nor, col, pos } = c.rock; for (let i = 0; i < nor.length; i += 9) { const m = 0.9 + 0.3 * abs(sin(pos[i] * 1.7 + pos[i + 2] * 2.3)); for (let j = i; j < i + 9; j += 3) { const q = warm * m * (nor[i + 1] > 0.45 ? 1 : 0.74); col[j] *= 1.14 * q; col[j + 1] *= 1.03 * q; col[j + 2] *= 1.02 * q; if (nor[i + 1] > 0.45 && sin(pos[i] * 0.9) + sin(pos[i + 2] * 1.3 + 2) < 1.72) { nor[j] = 0.8; nor[j + 1] = 0.36; nor[j + 2] = 0.48; } } } for (const f of c.green ?? []) f(); }
// moss and short grass: a patch of small tufts, thinner towards its edge
export function moss(c, x, y, z, k, n) { (c.green ??= []).push(() => cushion(c, x, y, z, k, n)); }
function cushion(c, x, y, z, k, n) { const Q = new Kit(); for (let i = 0; i < 170; i++) { const a = i * 2.4 + n, r = 0.062 * Math.sqrt(i) * (1 + 0.3 * sin(a * 3 + n)), h = (0.05 + 0.07 * abs(sin(i * 1.7 + n))) * (1 - i / 260), q = 0.035 + 0.03 * abs(sin(i * 2.2 + n)); turned(Q, [[q * 1.3, -0.02], [0, h]], MOSS, { n: 5, from: i, p: [cos(a) * r * 1.6, 0, sin(a) * r], tone: 0.55 + 0.4 * abs(sin(i * 3.1)) }); } const from = c.rock.nor.length; c.rock.put(Q, place(x, y, z, n, k)); for (let i = from; i < c.rock.nor.length; i += 3) { c.rock.nor[i] = 0.72 + 0.2 * c.rock.nor[i]; c.rock.nor[i + 1] = 0.36; c.rock.nor[i + 2] = 0.5 + 0.2 * c.rock.nor[i + 2]; } }
export function defs(c) {
  c.def('post', () => { const K = new Kit(), q = 0.68, h = 1.16; slab(K, 0, 0, 0, q, h, q, S.stone, { b: 0.04 }); collar(K, 0, 0, 0, q, q, foot(0.2, 0.09), S.pale); for (let i = 0; i < 4; i++) { const P = new Kit(); panel(P, 0, 0.27, q / 2, q * 0.66, h - 0.5, { m: S.pale, ground: S.stone, t: 0.05, out: 0.03 }); K.put(P, place(0, 0, 0, i * H)); } collar(K, 0, h - 0.17, 0, q, q, cap(0.17, 0.1), S.pale); slab(K, 0, h, 0, q + 0.22, 0.1, q + 0.22, S.pale, { b: 0.04 }); turned(K, [[q * 0.66, 0], [q * 0.6, 0.07], [q * 0.2, 0.15], [0, 0.16]], S.pale, { n: 4, from: PI / 4, p: [0, h + 0.1, 0] }); return K; });
  c.def('frieze', () => { const K = new Kit(); block(K, [0, 0, 0], [1.0, 0.44, 0.06], OCHRE, { b: 0.01 }); both((s) => block(K, [0, s * 0.19, 0.03], [1.0, 0.035, 0.05], WARMTH, { b: 0.01 })); for (const x of [-0.25, 0.25]) { sweep(K, times(16, (i) => { const a = (i / 16) * TAU; return { o: [x + cos(a) * 0.2, sin(a) * 0.125, 0.035], x: [cos(a), sin(a), 0], y: [0, 0, 1] }; }), [[-0.022, 0], [0.022, 0], [0.012, 0.03], [-0.012, 0.03]], WARMTH, { closed: true }); turned(K, [[0.06, 0], [0.045, 0.03], [0, 0.04]], WARMTH, { axis: 'z', n: 8, p: [x, 0, 0.03] }); } for (const x of [0, 0.5, -0.5]) for (const s of SIDES) block(K, [x, s * 0.09, 0.035], [0.07, 0.07, 0.03], WARMTH, { b: 0.012 }); return K; });
  c.def('prop', () => { const K = new Kit(); slab(K, 0, -3.2, 0.05, 0.86, 2.6, 0.7, S.stone, { b: 0.04 }); panel(K, 0, -2.6, 0.4, 0.6, 1.5, { m: S.pale, ground: S.wall, t: 0.08 }); collar(K, 0, -0.95, 0.05, 0.86, 0.7, cap(0.36, 0.16), S.pale); collar(K, 0, -3.1, 0.05, 0.86, 0.7, cap(0.3, 0.12), S.pale); slab(K, 0, -4.6, 0.0, 0.7, 1.5, 0.6, S.wall, { b: 0.05 }); block(K, [0, -0.55, 0.1], [0.8, 0.9, 0.66], S.pale, { b: 0.06 }); return K; });
  c.def('lump', () => { const K = new Kit(); block(K, [0, 0, 0], [1.1, 0.8, 0.9], S.stone, { b: 0.12 }); block(K, [0.4, 0.2, 0.3], [0.5, 0.5, 0.5], S.stone, { b: 0.1 }); return K; });
  c.def('bowl', () => { const K = new Kit(); turned(K, [[0.2, 0], [0.2, 0.05], [0.08, 0.1], [0.08, 0.2], [0.2, 0.26], [0.37, 0.4], [0.4, 0.52], [0.43, 0.54], [0.43, 0.6], [0.37, 0.6], [0.3, 0.45], [0, 0.4]], S.bronze, { n: 18 }); torus(K, 0.41, 0.025, S.gilt, { n: 18, k: 4 }); return K; });
  // what is left of an arch: a pier on its foot and the first stones of the curve. s: which way it leans
  c.def('horn', (h, r, a, s = 1) => { const K = new Kit(), t = 0.95; slab(K, 0, 0, 0, 1.7, 1.0, 1.7, S.stone, { b: 0.06 }); collar(K, 0, 0.8, 0, 1.55, 1.55, cap(0.24, 0.12), S.pale); slab(K, 0, 1, 0, 1.3, h - 1, 1.3, S.stone, { b: 0.05 }); panel(K, 0, 1.3, 0.65, 0.84, h - 1.9, { m: S.stone, ground: S.wall, t: 0.12 }); { const P = new Kit(); panel(P, 0, 1.3, 0.65, 0.84, h - 1.9, { m: S.stone, ground: S.wall, t: 0.12 }); K.put(P, place(0, 0, 0, H)); K.put(P, place(0, 0, 0, -H)); } collar(K, 0, h - 0.3, 0, 1.3, 1.3, cap(0.3, 0.14), S.pale);
    const n = 6; for (let i = 0; i < n; i++) { const q0 = (i / n) * a, q1 = ((i + 1) / n) * a - 0.012; sweep(K, arc(r + 0.12, s > 0 ? PI - q0 : q1, s > 0 ? PI - q1 : q0, 3, [s * (r + 0.05), h, 0]), [[-t / 2, -0.52], [t / 2, -0.52], [t / 2 + 0.05 * sin(i * 5), 0.52], [-t / 2, 0.52]], tint(S.stone, 0.94 + 0.1 * abs(sin(i * 2.7)))); } for (let i = 0; i < 3; i++) block(K, [-s * 0.2 + i * s * 0.16, h + 0.35 + i * 0.5, 0], [0.95 - i * 0.26, 0.52, 1.1], S.stone, { b: 0.09 }); return K; });
  // a broken shaft, square and panelled
  c.def('shaft', (h, w = 0.8) => { const K = new Kit(); slab(K, 0, 0, 0, w * 1.45, w * 0.5, w * 1.45, S.stone, { b: 0.05 }); collar(K, 0, w * 0.5, 0, w, w, foot(0.24, 0.12), S.pale); slab(K, 0, w * 0.5, 0, w, h - w * 0.5, w, S.stone, { b: 0.05 }); for (let i = 0; i < 4; i++) { const P = new Kit(); panel(P, 0, w * 0.8, w / 2, w * 0.66, h - w * 1.5, { m: S.pale, ground: S.wall, t: 0.09 }); K.put(P, place(0, 0, 0, i * H)); } block(K, [w * 0.12, h + 0.1, 0], [w * 0.66, 0.34, w * 0.8], S.stone, { b: 0.09 }); return K; });
}
// the four bowls beside the stairs, the platform in the east with its broken arch, and moss where people no longer walk
export function around(c, g, { west = true } = {}) {
  const w = wrap(c, g), Y = HIGH, st = (r, f) => { const s = Math.SQRT1_2; return [-r * s + f * s, -r * s - f * s]; };
  for (const f of SIDES) for (const [r, y] of [[EDGE + 0.05, 0], [EDGE + 4.25, Y]]) { const [x, z] = st(r, f * 3.9); w.put('post', x, y, z, H / 2, [1.02, 0.86, 1.02]); w.put('bowl', x, y + 1.2, z, 0, 1.05); }
  const [ex, ez] = EAST; { const [x, z] = w.pix(2135, 222), [u, v] = w.pix(2283, 252), a = atan2(-(v - z), u - x); w.put('horn:3.5:2.6:1.35:1', x, 0, z, a, [1.12, 1, 1.4]); w.put('horn:3.1:2.6:0.8:-1', u, 0, v, a, [1.12, 1, 1.4]); w.solid(x, z, 1, 6); w.solid(u, v, 1, 6); }
  for (const [u, v, h, y] of [[1905, 292, 4.0, 0.3], [2322, 325, 3.4, 0.1]]) { const [x, z] = w.pix(u, v); w.put(`shaft:${h}`, x, 0, z, 0.7 + y); w.solid(x, z, 0.7, h); w.shade(x, 0, z, 1.3, 0.5); }
  for (const [u, v] of [[1930, 332], [2064, 392]]) { const [x, z] = w.pix(u, v); w.put('post', x, 0, z, H / 2, [0.95, 0.86, 0.95]); w.put('bowl', x, 1.2, z, 0, 0.95); }
  for (const [u, v, k, y = 0] of [[1935, 262, 2.2], [1965, 235, 1.8], [2080, 398, 1.6], [2150, 402, 2.2], [2225, 395, 1.4], [2200, 222, 1.5], [2290, 330, 2], [1955, 345, 1.1], [2250, 262, 1.2], [470, 385, 1, Y], [840, 540, 0.8]]) { const [x, z] = w.pix(u, v, y); moss(c, x * g, y * g, z * g, k * g, u); }
  for (const [u, v, n, k] of [[2110, 385, 2, 0.8], [2205, 215, 5, 0.6]]) { const [x, z] = w.pix(u, v); w.put('rubble:1.2:' + n, x, 0, z, 0, k); }
}

/* ---------- the three witnesses ---------- */
export const flatRing = (K, r0, r1, d, n, { ticks = 72, p = [0, 0, 0], a0, a1 } = {}) => { // engraved, between two bright edges
  hoop(K, r0, r1, d, OCHRE, { n, b: 0.03, p, a0, a1 }); const A = a1 === undefined ? {} : { a0, a1 }; both((s) => { for (const r of [r0 + 0.045, r1 - 0.045]) hoop(K, r - 0.035, r + 0.035, 0.03, S.gilt, { n, b: 0.01, p: [p[0], p[1], p[2] + s * d], ...A }); });
  const lo = a0 ?? 0, hi = a1 ?? TAU; for (let i = 0; i < ticks; i++) { const a = lo + ((i + 0.5) / ticks) * (hi - lo), big = i % 6 === 0, l = (r1 - r0) * (big ? 0.62 : 0.32), q = big ? (r0 + r1) / 2 : r1 - 0.09 - l / 2, B = new Kit(); both((s) => slab(B, 0, -l / 2, s * d, 0.03 + 0.03 * big, l, 0.024, S.dark, { b: 0 })); K.put(B, place(p[0] + cos(a) * q, p[1] + sin(a) * q, p[2], 0, 1, 0, a - H)); } };
const spike = (K, p, dir, l = 1.35) => { const Q = new Kit(); turned(Q, [[0.08, -0.1], [0.08, 0.06], [0.17, 0.1], [0.2, 0.2], [0.13, 0.28], [0.1, 0.36], [0.15, 0.42], [0.24, 0.47], [0.2, 0.56], [0, l]], S.gilt, { n: 10 }); K.put(Q, place(...p, 0, 1, 0, dir - H)); };
const AXIS = 52 * D;
export function witnesses(c, g) {
  c.def('stand', () => { const K = new Kit(); // the bell of the foot, eight ribs over it, and the clamp on top
    hoopFlat(K, 2.58, 2.74, 0.07, WARMTH, 56); turned(K, [[2.12, 0], [2.12, 0.12], [2.0, 0.15], [2.0, 0.34, OCHRE], [2.06, 0.38], [2.06, 0.46], [1.8, 0.5], [1.8, 0.6], [1.5, 0.64], [1.32, 0.8], [1.16, 1.05], [1.06, 1.35], [1.05, 1.55]], OCHRE, { n: 40 });
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; const Q = new Kit(); block(Q, [0, 0.24, 2.01], [0.09, 0.13, 0.05], S.gilt, { b: 0.015 }); K.put(Q, place(0, 0, 0, a)); }
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU, Q = new Kit(); tube(Q, [[0, 0.14, 2.16], [0, 0.42, 2.12], [0, 0.62, 1.84], [0, 0.9, 1.5], [0, 1.25, 1.27], [0, 1.6, 1.2]], bar(0.3, 0.2, 0.03), WARMTH, { up: [0, 1, 0] }); tube(Q, [[0, 0.46, 2.22], [0, 0.72, 1.87], [0, 0.98, 1.6], [0, 1.3, 1.38], [0, 1.58, 1.31]], bar(0.13, 0.05, 0.015), S.dark, { up: [0, 1, 0] }); block(Q, [0, 0.3, 2.2], [0.36, 0.38, 0.24], WARMTH, { b: 0.04 }); K.put(Q, place(0, 0, 0, a));
      const P = new Kit(); plate(P, arched(0.62, 0.78, 8), 0, 0.05, S.gilt, { holes: [arched(0.48, 0.64, 8).map(([x, y]) => [x, y + 0.07])], back: false, b: 0.012 }); plate(P, arched(0.5, 0.68, 8), -0.02, 0.012, S.dark, { back: false, b: 0 }); both((s) => strip(P, times(8, (j) => [s * 0.13 * sin(j * 0.55), 0.14 + j * 0.06, 0.02]), 0.035, 0.02, WARMTH, [0, 0, 1])); K.put(P, place(sin(i / 8 * TAU) * 1.25, 0.76, cos(i / 8 * TAU) * 1.25, (i / 8) * TAU, 1, -0.2)); }
    turned(K, [[1.24, 1.5], [1.34, 1.56], [1.34, 1.66, WARMTH], [1.22, 1.7], [1.18, 1.78], [1.0, 1.82], [1.0, 1.9, WARMTH], [0.86, 1.94], [0.62, 1.98], [0.44, 2.06], [0.4, 2.2], [0, 2.2]], OCHRE, { n: 36 }); return K; });
  c.def('globe', (s) => { const K = new Kit(); // its middle is the middle of the sphere. The meridian stands across x, the yoke across z
    { const L = new Kit(); flatRing(L, 3.14, 3.6, 0.13, 72, { ticks: 72 }); K.put(L, place(0, 0, 0, 0, 1, -H)); } flatRing(K, 2.78, 3.18, 0.16, 72, { ticks: 72 });
    { const Y = new Kit(); flatRing(Y, 3.24, 3.66, 0.17, 40, { ticks: 36, a0: PI + 0.02, a1: TAU - 0.02 }); K.put(Y, place(0, -0.02, 0, H)); } both((q) => { turned(K, [[0.26, -0.1], [0.3, 0], [0.3, 0.14], [0.2, 0.2], [0.17, 0.3], [0.1, 0.36], [0, 0.38]], WARMTH, { axis: 'z', n: 14, p: [0, -0.1, q * 3.62 - (q < 0 ? 0.3 : 0)] }); });
    slab(K, 0, -3.95, 0, 0.62, 0.86, 0.62, WARMTH, { b: 0.07 }); turned(K, [[0.34, 0], [0.34, 0.1], [0.2, 0.18], [0, 0.2]], S.gilt, { n: 12, p: [0, -3.1, 0] });
    spike(K, [s * 3.55, 0, 0], s > 0 ? 0 : PI, 1.5); { const Q = new Kit(); turned(Q, [[0.12, 0], [0.12, 0.1], [0.2, 0.16], [0.2, 0.3], [0.12, 0.36], [0.16, 0.46], [0, 0.62]], WARMTH, { n: 10 }); K.put(Q, place(-s * 3.55, 0, 0, 0, 1, 0, s * H)); }
    { const a = s > 0 ? AXIS : PI - AXIS; spike(K, [cos(a) * 3.12, sin(a) * 3.12, 0], a, 1.45); } return K; });
  c.def('heart', (s) => { const K = new Kit(), ax = s > 0 ? AXIS : PI - AXIS, A = new Kit(), band = (r, w, yaw, tip, m = WARMTH) => { const P = new Kit(); hoop(P, r - 0.07, r + 0.03, w, m, { n: 60, b: 0.02 }); for (const e of SIDES) hoop(P, r, r + 0.05, 0.02, S.gilt, { n: 60, b: 0.008, p: [0, 0, e * w] }); A.put(P, place(0, 0, 0, yaw, 1, tip)); }; // drawn with its axis upright
    band(2.62, 0.1, 0.3, 0.1); band(2.5, 0.11, 1.5, 0.25); band(2.32, 0.1, 2.3, -0.12, OCHRE); band(2.42, 0.1, 0, H + 0.12); band(1.55, 0.07, 0.9, 0.3, OCHRE);
    both((q) => rod(A, [0, q * 2.7, 0], [0, q * 0.72, 0], 0.05, WARMTH, 6)); both((q) => ball(A, [0, q * 0.95, 0], 0.1, S.gilt, 8)); torus(A, 0.8, 0.075, S.gilt, { n: 32, k: 6 }); for (const q of [0.6, 2.4, 4.6]) rod(A, [cos(q) * 0.75, sin(q) * 0.75, 0], [cos(q) * 1.52, sin(q) * 1.52, 0], 0.03, WARMTH, 5); K.put(A, place(0, 0, 0, 0, 1, 0, ax - H)); return K; });
  // the crystal: pale, with the sky in it
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#8fa9b4'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 60; i++) { const a = x.createRadialGradient(0, 0, 0, 0, 0, 1); a.addColorStop(0, ['rgba(236,240,232,.5)', 'rgba(108,140,156,.5)', 'rgba(222,206,170,.4)'][i % 3]); a.addColorStop(1, 'rgba(200,210,210,0)'); x.save(); x.translate((i * 67) % 256, 14 + ((i * 41) % 100)); x.rotate(i); x.scale(34, 9); x.fillStyle = a; x.fillRect(-1, -1, 2, 2); x.restore(); }
  const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; const crystal = new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.34, roughness: 0.12, metalness: 0.1 }), shine = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), glass = new T.SphereGeometry(0.72 * g, 28, 20), spark = new T.CircleGeometry(0.12 * g, 14);
  const w = wrap(c, g), beam = light(c), axis = (s) => new T.Vector3(cos(s > 0 ? AXIS : PI - AXIS), sin(s > 0 ? AXIS : PI - AXIS), 0), Y = 5.3;
  SPHERES.forEach(([px, pz, s], i) => { const k = i === 2 ? 0.92 : 1, yaw = [40, -40, -36][i] * D, ox = [-0.62, 0.55, 0.15][i], y = Y * k, a = axis(s);
    w.put('stand', px, 0, pz, 0.2, [k * 0.94, k * 0.92, k * 0.94]); w.put('globe:' + s, px + ox, y, pz, yaw, k * 0.93); w.moving('heart:' + s, px + ox, y, pz, yaw, k * 0.93, (m, t) => { m.quaternion.setFromAxisAngle(a, sin(t * 0.09 + i) * 0.5); });
    const b = new T.Mesh(glass, crystal), at = [(px + ox) * g, y * g, pz * g]; b.position.set(...at); b.rotation.y = i * 2; c.w.g.add(b); const e = c.at.eye, v = new T.Vector3(e.x, e.y, e.z).sub(b.position).normalize(), q = new T.Mesh(spark, shine); q.position.copy(b.position).addScaledVector(v, 0.725 * g).add(new T.Vector3(0.14, 0.2, 0).multiplyScalar(g)); q.lookAt(e.x, e.y, e.z); c.w.g.add(q);
    w.solid(px, pz, 1.7 * k, 0); w.shade(px, 0, pz, 3.0, 0.6);
    const l = hypot(px, pz), n = [px / l, pz / l]; beam([n[0] * (l - 2.4 * k) * g, n[1] * (l - 2.4 * k) * g], [0, 0], 1.2 * g, i); });
}
// a beam that lies over the floor, brightest along its middle
function light(c) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const x = cv.getContext('2d'), d = x.createImageData(64, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = abs(i - 31.5) / 32, v = j / 255, k = (Math.exp(-u * u * 20) * 0.4 + (1 - u) ** 1.6 * 0.42) * min(1, v * 9, (1 - v) * 14 + 0.3) * (0.9 + 0.1 * sin(i * 1.3)), o = (j * 64 + i) * 4; d.data[o] = 255; d.data[o + 1] = 208 + 34 * k; d.data[o + 2] = 118 + 90 * k * k; d.data[o + 3] = 225 * min(1, k); } x.putImageData(d, 0, 0);
  const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace;
  return (a, b, half, i) => { const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }), l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]], P = [], U = [];
    const quad = (p, q, r, s) => { for (const [v, t] of [[p, [0, 1]], [q, [1, 1]], [r, [1, 0]], [p, [0, 1]], [r, [1, 0]], [s, [0, 0]]]) { P.push(...v); U.push(...t); } };
    quad([a[0] - n[0] * half, 0.1, a[1] - n[1] * half], [a[0] + n[0] * half, 0.1, a[1] + n[1] * half], [b[0] + n[0] * half * 0.7, 0.1, b[1] + n[1] * half * 0.7], [b[0] - n[0] * half * 0.7, 0.1, b[1] - n[1] * half * 0.7]);
    const G_ = new T.BufferGeometry(); G_.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G_.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const o = new T.Mesh(G_, m); o.renderOrder = 6; c.w.g.add(o); c.w.anim.push((t) => { m.color.setScalar(0.9 + 0.1 * sin(t * 0.8 + i * 2)); }); };
}

/* ---------- the pavilion of the pendulum ---------- */
const PIERS = { W: [-25.7, -14.6], E: [-13.3, -26.6], N: [-20.0, -35.0], M: [-27.6, -34.2], P: [-31.0, -18.4] }, SPRING = 10.2, TOP = 20.5;
export function pavilion(c, g, { at: [tx, tz] = TERRACE, low = 2.85, L = 13.6, r: lens = 1.6, piers = PIERS, torn = 1 } = {}) { // at, low, L, r: where the pendulum hangs, how high over the floor, how long and how wide it is
  const w = wrap(c, g);
  c.def('mast', (sd, h, wreck) => { const K = new Kit(), a = sd * 1.0; // a great pier: its foot, its panels, the capital from which the arches rise
    slab(K, 0, 0, 0, sd * 1.42, 1.1, sd * 1.42, S.stone, { b: 0.07 }); collar(K, 0, 1.1, 0, sd * 1.12, sd * 1.12, foot(0.5, 0.2), S.pale); slab(K, 0, 1.1, 0, sd * 1.06, 1.1, sd * 1.06, S.pale, { b: 0.05 }); collar(K, 0, 2.0, 0, sd * 1.06, sd * 1.06, cap(0.26, 0.14), S.pale); slab(K, 0, 2.2, 0, sd, h - 2.2, sd, S.pale, { b: 0.05 });
    for (let i = 0; i < 4; i++) { const P = new Kit(); panel(P, 0, 2.6, a / 2, a * 0.56, h * 0.27, { m: S.pale, ground: S.stone, t: 0.12 }); panel(P, 0, 2.9 + h * 0.27, a / 2, a * 0.56, h * 0.2, { m: S.pale, ground: S.stone, t: 0.12, head: true }); if (i % 2) { const u = 0; column(P, u, 1.12, a / 2 + 0.24, SPRING - 2.9, 0.24, { m: S.pale, g: S.stone, leaf: S.brass }); slab(P, u, SPRING - 1.78, a / 2 + 0.2, 0.7, 1.3, 0.62, S.pale, { b: 0.05 }); both((s) => strip(P, times(12, (j) => { const q = j * 0.52; return [u + s * (0.36), SPRING - 1.15 + 0.4 * sin(q) * (1 - j / 14), a / 2 + 0.2 + 0.2 * cos(q) * (1 - j / 14)]; }), 0.09, 0.05, S.brass, [s, 0, 0])); } K.put(P, place(0, 0, 0, i * H)); }
    collar(K, 0, SPRING - 0.55, 0, a, a, cap(0.5, 0.42), S.pale); slab(K, 0, SPRING - 0.05, 0, a * 1.34, 0.26, a * 1.34, S.pale, { b: 0.05 }); collar(K, 0, 7.0, 0, a, a, cap(0.24, 0.1), S.pale);
    if (wreck) { const gash = (k, m, z) => [[0, 1.2], [0.52, 1.35], [0.4, 2.0], [0.78, 2.5], [0.62, 3.2], [0.9, 3.6], [0.55, 4.2], [0.6, 5.0], [0.28, 5.3], [0.24, 6.3], [0.08, 6.6], [0, 7.2]].map(([x, y]) => [-a / 2 - 0.02 + x * k * a * 0.62, y]); // struck away at one corner: a dark wound, and what is left in it
      for (const [turn, k, flip] of [[0, 1, 1], [-H, 0.8, -1]]) { const P = new Kit(), o = gash(k).map(([x, y]) => [x * flip, y]); plate(P, o, a / 2 - 0.1, a / 2 + 0.075, tint(S.shade, 0.8), { back: false, b: 0.03 }); for (let i = 0; i < 9; i++) { const t = i / 9; block(P, [flip * (-a / 2 + 0.16 + 0.3 * (1 - t) * abs(sin(i * 2.3)) * k), 1.5 + t * 3.6, a / 2 + 0.03], [0.42 - 0.2 * t, 0.42, 0.24], i % 3 ? tint(S.shade, 0.9) : S.stone, { b: 0.09 }); } K.put(P, place(0, 0, 0, turn)); } } return K; });
  // the wall over an arch between two piers, l apart
  c.def('vault', (l, r) => { const K = new Kit(), y = SPRING + 0.2, n = 26, A = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * r, y + sin(a) * min(r, 8.4)]; }), k = min(r, 8.4) / r; plate(K, [[-l / 2, TOP], [-l / 2, y], ...A.reverse(), [l / 2, y], [l / 2, TOP]], -0.7, 0.7, S.wall, { b: 0.03, edge: S.stone });
    both((s) => { for (const [q, h] of [[0.16, 0.2], [0.5, 0.12]]) sweep(K, arc(r + q, 0, PI, n, [0, y, s * 0.7], k), [[-0.16, -0.02 * s], [0.16, -0.02 * s], [0.12, h * s], [-0.12, h * s]], S.pale); }); block(K, [0, y + r * k + 0.3, 0], [0.7, 1.3, 1.8], S.pale, { b: 0.08 });
    slab(K, 0, TOP, 0, l + 1, 0.5, 1.7, S.pale, { b: 0.05 }); slab(K, 0, TOP + 0.5, 0, l + 0.6, 0.6, 1.3, S.dark, { b: 0.03 }); for (let i = 0, m = Math.round(l / 0.9); i < m; i++) both((s) => torus(K, 0.2, 0.05, S.brass, { p: [((i + 0.5) / m - 0.5) * l, TOP + 0.8, s * 0.67], n: 10, k: 4 })); slab(K, 0, TOP + 1.1, 0, l + 1.4, 0.45, 2.1, S.pale, { b: 0.08 }); return K; });
  for (const [n, sd, wreck] of [['W', 2.0, torn], ['E', 1.9, 0], ['N', 2.5, 0], ['M', 2.5, 0], ['P', 1.75, 0]]) { const [x, z] = piers[n]; w.put(`mast:${sd}:${TOP}:${wreck}`, x, HIGH, z, H / 2 * (n === 'N' || n === 'M' ? 0.6 : 1)); w.solid(x, z, sd * 0.82, 16); w.shade(x, HIGH, z, sd * 1.5, 0.6); }
  c.def('portal', (l) => { const K = new Kit(), r = 1.62, y = 6.1, n = 18, A = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * r, y + sin(a) * r]; }); plate(K, [[-l / 2, TOP], [-l / 2, 0], [-r, 0], ...A.reverse(), [r, 0], [l / 2, 0], [l / 2, TOP]], -0.9, 0.9, S.wall, { b: 0.03, edge: S.stone }); for (const z of SIDES) { for (const [q, h] of [[0.18, 0.2], [0.5, 0.12]]) sweep(K, arc(r + q, 0, PI, n, [0, y, z * 0.9]), [[-0.16, -0.02 * z], [0.16, -0.02 * z], [0.12, h * z], [-0.12, h * z]], S.stone); block(K, [0, y + r + 0.4, z * 0.9], [0.6, 1.3, 0.6], S.pale, { b: 0.08 }); both((s) => { slab(K, s * (r + 0.42), 0, z * 0.95, 0.84, 1.6, 0.5, S.stone, { b: 0.05 }); collar(K, s * (r + 0.42), 1.5, z * 0.95, 0.84, 0.5, cap(0.22, 0.12), S.pale); }); } both((s) => { slab(K, s * (r + 0.36), y - 0.4, 0, 0.9, 0.5, 2.5, S.stone, { b: 0.06 }); }); slab(K, 0, TOP, 0, l + 1, 0.5, 2.2, S.pale, { b: 0.05 }); return K; });
  { const p = piers.P, q = piers.W, l = hypot(q[0] - p[0], q[1] - p[1]); w.put(`portal:${l.toFixed(2)}`, (p[0] + q[0]) / 2, HIGH, (p[1] + q[1]) / 2, -atan2(q[1] - p[1], q[0] - p[0])); }
  { c.def('blind', () => { const K = new Kit(); plate(K, arched(3.0, 3.6, 12), -0.3, 0.16, S.stone, { holes: [arched(2.1, 3.0, 12).map(([x, y]) => [x, y + 0.02])], b: 0.05 }); plate(K, arched(2.2, 3.1, 12), -0.3, -0.1, S.shade, { b: 0 }); slab(K, 0, 0, 0, 0.72, 1.7, 0.05, S.ink, { b: 0 }); both((s) => slab(K, s * 0.6, 0, 0, 0.18, 1.9, 0.2, S.stone)); block(K, [0, 3.45, 0.14], [0.4, 0.6, 0.3], S.pale, { b: 0.05 }); return K; }); const a = -5 * D, d = 11.8 + 0.26; w.put('blind', TERRACE[0] + sin(a) * d + cos(a) * 4.0, HIGH - 5.2, TERRACE[1] + cos(a) * d - sin(a) * 4.0, a); }
  // the block the front pier stands on goes down into the drop
  c.def('footing', () => { const K = new Kit(); slab(K, 0, -22, 0, 3.0, 20.4, 3.0, S.wall, { b: 0.05 }); collar(K, 0, -6.4, 0, 3.0, 3.0, cap(0.5, 0.3), S.stone); slab(K, 0, -1.7, 0, 3.5, 0.9, 3.5, S.stone, { b: 0.08 }); slab(K, 0, -0.85, 0, 3.8, 0.95, 3.8, S.pale, { b: 0.08 }); return K; }); w.put('footing', piers.W[0] + 0.3, HIGH, piers.W[1] + 0.3, H / 2);
  for (const [a, b] of ['WE', 'EN', 'NM', 'MP']) { const p = piers[a], q = piers[b], l = hypot(q[0] - p[0], q[1] - p[1]); w.put(`vault:${l.toFixed(2)}:${(l / 2 - 1.25).toFixed(2)}`, (p[0] + q[0]) / 2, HIGH, (p[1] + q[1]) / 2, -atan2(q[1] - p[1], q[0] - p[0])); }
  // the pendulum, on a beam across the vault
  c.def('pendulum', (l, r) => { const K = new Kit(); for (const [x, z] of [[-0.24, 0], [0, 0.1], [0.24, 0]]) rod(K, [x, 0, z], [x, -l + r * 1.35, z], 0.075, OCHRE, 8); for (const t of [0.03, 0.3, 0.56, 0.8]) block(K, [0, -t * l, 0.03], [0.8, 0.26, 0.4], WARMTH, { b: 0.06 }); block(K, [0, -l + r * 1.32, 0], [0.9, 0.5, 0.46], WARMTH, { b: 0.08 }); both((s) => tube(K, [[s * 0.24, -l + r * 1.35, 0], [s * 0.5, -l + r * 1.12, 0], [s * 0.36, -l + r * 0.9, 0]], bar(0.13, 0.2), OCHRE, { up: [0, 0, 1] }));
    turned(K, [[0, -0.5], [r * 0.45, -0.46], [r * 0.8, -0.3], [r * 0.94, -0.16], [r, -0.1], [r, 0.1], [r * 0.94, 0.16], [r * 0.8, 0.3], [r * 0.45, 0.46], [0, 0.5]], WARMTH, { axis: 'z', n: 44, p: [0, -l, 0] }); both((s) => { torus(K, r * 0.97, 0.06, OCHRE, { p: [0, -l, s * 0.13], n: 44 }); torus(K, r * 0.72, 0.03, S.gilt, { p: [0, -l, s * 0.36], n: 36, k: 5 }); torus(K, r * 0.4, 0.025, OCHRE, { p: [0, -l, s * 0.47], n: 24, k: 5 }); }); turned(K, [[0, -r - 0.5], [0.11, -r - 0.2], [0.16, -r - 0.05], [0.12, -r + 0.05]], WARMTH, { n: 8, p: [0, -l, 0] }); return K; });
  w.moving(`pendulum:${L}:${lens}`, tx + 0.1, HIGH + low + L, tz + 0.1, 0.08, 1, (m, t) => { m.rotation.z = 0.12 + 0.05 * sin(t * 0.85); }); c.def('beam', (l) => { const K = new Kit(); block(K, [0, 0, 0], [l, 0.9, 0.9], S.bronze, { b: 0.08 }); both((s) => { block(K, [0, 0, s * 0.46], [l, 0.16, 0.08], S.gilt, { b: 0.02 }); }); cog(K, 1.6, 22, 0.4, S.brass, { p: [0, 0.2, 0.8] }); return K; }); { const a = piers.W, b = piers.N; w.put('beam:21.6', (a[0] + b[0]) / 2, HIGH + low + L, (a[1] + b[1]) / 2, -atan2(b[1] - a[1], b[0] - a[0])); }
}
// a bay of the long arcade in the west: l wide
function gallery(l, h, look = 0) {
  const K = new Kit(), r = l * 0.35, y = h * 0.42, n = 18, A = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * r, y + sin(a) * r]; }), t = h * 0.79; plate(K, [[-l / 2, t], [-l / 2, 0], [-r, 0], ...A.reverse(), [r, 0], [l / 2, 0], [l / 2, t]], -0.55, 0.55, S.wall, { b: 0.03, edge: S.stone });
  for (const z of SIDES) { sweep(K, arc(r + 0.24, 0, PI, n, [0, y, z * 0.55]), [[-0.24, -0.02 * z], [0.24, -0.02 * z], [0.24, 0.16 * z], [0.06, 0.2 * z], [0.0, 0.1 * z], [-0.2, 0.12 * z]], S.stone); block(K, [0, y + r + 0.36, z * 0.55], [0.6, 0.95, 0.5], S.pale, { b: 0.07 });
    both((s) => { const x = s * (r + 0.36); slab(K, x, 0, z * 0.6, 0.72, y, 0.4, S.stone, { b: 0.04 }); slab(K, x, 0, z * 0.6, 0.9, 0.95, 0.56, S.stone, { b: 0.05 }); slab(K, x, y - 0.32, z * 0.6, 0.94, 0.3, 0.62, S.pale, { b: 0.05 }); }); }
  slab(K, 0, 0, 0, r * 2, 0.18, 0.5, S.stone); slab(K, 0, 0.92, 0, r * 2, 0.17, 0.46, S.pale, { b: 0.04 }); for (let i = 0, m = Math.round((r * 2) / 0.42); i < m; i++) turned(K, [[0.09, 0], [0.08, 0.1], [0.15, 0.3], [0.06, 0.55], [0.11, 0.74]], S.pale, { n: 7, p: [((i + 0.5) / m - 0.5) * r * 2, 0.18, 0] });
  slab(K, 0, t, 0, l, h * 0.03, 1.36, S.pale, { b: 0.03 }); slab(K, 0, t + h * 0.03, 0, l, h * 0.09, 1.16, S.dark, { b: 0.01 }); for (const z of SIDES) for (let i = 0, m = Math.round(l / 0.62); i < m; i++) { const x = ((i + 0.5) / m - 0.5) * l, v = t + h * 0.075; torus(K, 0.19, 0.04, S.bronze, { p: [x, v, z * 0.59], n: 10, k: 4 }); for (const s of SIDES) rod(K, [x - 0.31, v - s * 0.27, z * 0.59], [x + 0.31, v + s * 0.27, z * 0.59], bar(0.05), S.bronze); }
  slab(K, 0, t + h * 0.12, 0, l, h * 0.035, 1.5, S.pale, { b: 0.05 }); if (!look) slab(K, 0, t + h * 0.155, 0, l - 0.03, h * 0.045, 1.8, S.stone, { b: 0.08 }); else for (let i = 0; i < 3; i++) slab(K, (i - 1) * l * 0.32, t + h * 0.155, 0.1 * sin(i * 4), l * 0.3, h * (0.05 - 0.018 * i), 1.6 - i * 0.2, S.stone, { b: 0.1 }); return K;
}
export { gallery };

/* ---------- the tower, and the ways to it ---------- */
function tower(c, g) {
  const w = wrap(c, g), [x, z] = TOWER, Y = HIGH, q = 3.45;
  c.def('works', () => { const K = new Kit(), W = 2.7, h = 7.6;
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const P = new Kit(), X = 0; slab(P, X, -4.6, 0, W * 1.2, 0.8, W * 1.2, S.stone, { b: 0.08 }); collar(P, 0, -3.8, 0, W * 1.02, W * 1.02, foot(0.4, 0.2), S.pale); slab(P, 0, -3.9, 0, W, 4.8, W, S.stone, { b: 0.05 }); collar(P, 0, 0.6, 0, W, W, cap(0.45, 0.24), S.pale); slab(P, 0, 1.05, 0, W * 0.94, 11, W * 0.94, S.stone, { b: 0.05 });
      for (let i = 0; i < 4; i++) { const F = new Kit(), point = (w_, h_, y) => [[-w_ / 2, y], [w_ / 2, y], [w_ / 2, y + h_ * 0.78], [w_ * 0.28, y + h_ * 0.92], [0, y + h_], [-w_ * 0.28, y + h_ * 0.92], [-w_ / 2, y + h_ * 0.78]]; for (const [y, H_] of [[-3.0, 3.1]]) { plate(F, point(1.35, H_, y), W / 2, W / 2 + 0.09, S.pale, { holes: [point(1.0, H_ - 0.36, y + 0.16)], back: false, b: 0.03 }); plate(F, point(1.04, H_ - 0.3, y + 0.14), W / 2 - 0.02, W / 2 + 0.012, S.paper, { back: false, b: 0 }); }
        plate(F, point(1.35, 5.9, 1.35), W * 0.47, W * 0.47 + 0.14, S.pale, { holes: [point(0.98, 5.5, 1.53)], back: false, b: 0.03 }); plate(F, point(1.02, 5.6, 1.48), W * 0.47 - 0.02, W * 0.47 + 0.02, S.paper, { back: false, b: 0 }); const M = new Kit(); figure(M, 2.25, S.pale, i % 2); slab(M, 0, -0.16, 0, 0.8, 0.18, 0.6, S.pale, { b: 0.03 }); F.put(M, place(0, 1.7, W * 0.47 + 0.2)); P.put(F, place(0, 0, 0, i * H)); }
      collar(P, 0, 11.3, 0, W * 0.94, W * 0.94, crown(0.7, 0.4), S.pale); turned(P, [[W * 0.62, 12.0], [W * 0.2, 14.4], [0.05, 15.2]], S.lead, { n: 4, from: PI / 4 }); finial(P, 0, 14.9, 0, 1.4, S.brass); K.put(P, place(a * q, 0, b * q)); }
    for (let i = 0; i < 4; i++) { const F = new Kit(), r = 1.75, y = 5.6, n = 18, A = times(n + 1, (j) => { const a = (PI * j) / n; return [cos(a) * r, y + sin(a) * r]; }), l = 2.4; plate(F, [[-l, 11], [-l, y], ...A.reverse(), [l, y], [l, 11]], q - 0.9, q + 0.6, S.wall, { b: 0.03 }); for (const e of [0.18, 0.5]) sweep(F, arc(r + e, 0, PI, n, [0, y, q + 0.6]), [[-0.15, -0.02], [0.15, -0.02], [0.1, 0.14], [-0.1, 0.14]], e < 0.3 ? S.pale : S.bronze); both((s) => { slab(F, s * 1.98, 0, q, 0.5, y, 1.5, S.stone, { b: 0.04 }); slab(F, s * 1.98, y - 0.5, q, 0.66, 0.36, 1.7, S.brass, { b: 0.05 }); slab(F, s * 1.98, y - 0.14, q, 0.72, 0.2, 1.76, S.pale, { b: 0.04 }); }); slab(F, 0, 11, q - 0.1, 5, 0.6, 1.7, S.pale, { b: 0.05 }); K.put(F, place(0, 0, 0, i * H)); }
    turned(K, [[4.6, 11.6], [4.2, 12.4], [3.3, 14.6], [1.6, 16.6], [0.5, 17.2], [0.5, 18], [0.7, 18.1], [0, 20]], S.dome, { n: 16 }); return K; });
  w.put('works', x, Y, z, H / 2); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) w.solid(x + a * q * 1.414, z + b * q * 1.414, 1.8, 14);
  // the train that is seen through its arches
  for (const [u, v, r, n, d, way] of [[1345, 60, 1.75, 26, 1.0, 1], [1322, 128, 1.2, 20, 0.4, -1], [1372, 118, 1.05, 18, 0.2, 1], [1210, 32, 1.5, 24, 1.5, -1]]) { const [gx, gz] = w.away(u, 52.07 - z - d); w.spin(`gear:${n}:${r}:0.24`, gx, w.up(gx, gz, v), gz, u < 1250 ? 0.7 : -0.7, 1, 0.1 * way); } { const [gx, gz] = w.away(1345, 52.07 - z - 1); c.def('frame', () => { const K = new Kit(); for (const s of [-1.3, 0, 1.3]) rod(K, [s, 0, 0], [s, 7, 0], bar(0.16), S.bronze); for (const y of [1.1, 3.4, 5.4]) block(K, [0, y, 0], [2.9, 0.16, 0.16], S.bronze); torus(K, 1.5, 0.07, S.brass, { p: [0, 2.2, 0.1], n: 32 }); torus(K, 1.1, 0.06, S.brass, { p: [0.2, 4.4, 0.1], n: 28 }); return K; }); w.put('frame', gx, Y, gz - 0.6, -0.75); }
  // the bronze bridge: a girder on an arch at either side, rails and posts of bronze, and the chains it hangs on
  const B = c.B.find((b) => b.a === 1 && c.P[b.b].stop.startsWith('The tower')), l = (B.s1 - B.s0) / g, hf = B.w / g, mid = (B.s0 + B.s1) / 2, yaw = -atan2(B.d[1], B.d[0]), bx = (B.A[0] + B.d[0] * mid) / g, bz = (B.A[1] + B.d[1] * mid) / g;
  c.def('girder', () => { const K = new Kit(), L = l + 0.6, n = 22, rise = 2.3, y0 = -0.75, deep = 3.3, A = times(n + 1, (i) => { const t = i / n, u = 2 * t - 1; return [u * L / 2, y0 - 0.35 - (deep - 0.4) * u * u]; }), hole = []; // its belly is an arch; rings of bronze fill the corners
    both((s) => { for (const f of [0.89, 0.7, 0.55, 0.43]) { const q = max(0.16, (deep - 0.4) * f * f * 0.33); hole.push(circle(q, 16, [s * f * L / 2, y0 - 0.12 - q])); } });
    both((z) => { const Q = new Kit(), Z = z * (hf + 0.05); plate(Q, [[-L / 2, y0 + 0.1], ...A, [L / 2, y0 + 0.1]].reverse(), Z - 0.14, Z + 0.14, UMBER, { holes: hole, b: 0.02, edge: UMBER }); sweep(Q, A.map(([x, y], i) => { const p = A[max(0, i - 1)], q = A[min(n, i + 1)], m = hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / m, (q[1] - p[1]) / m]; return { o: [x, y, Z], x: [t[1], -t[0], 0], y: [0, 0, 1] }; }), bar(0.3, 0.55, 0.04), UMBER); K.put(Q, place(0, 0, 0));
      for (const h of hole) { const cx = h.reduce((a, p) => a + p[0], 0) / 16, cy = h.reduce((a, p) => a + p[1], 0) / 16, r = hypot(h[0][0] - cx, h[0][1] - cy); torus(K, r, 0.06, OCHRE, { p: [cx, cy, Z + z * 0.14], n: 20, k: 5 }); }
      block(K, [0, -0.4, Z], [L, 0.55, 0.34], UMBER, { b: 0.04 }); for (const y of [-0.12, -0.68]) block(K, [0, y, Z + z * 0.05], [L, 0.13, 0.42], OCHRE, { b: 0.03 }); for (let i = 0, m = Math.round(L / 0.45); i < m; i++) turned(K, [[0.1, 0], [0.08, 0.05], [0, 0.07]], OCHRE, { axis: 'z', n: 6, p: [((i + 0.5) / m - 0.5) * L, -0.4, Z + z * 0.17 - (z < 0 ? 0.07 : 0)] });
      block(K, [0, 0.06, Z], [L, 0.16, 0.26], UMBER, { b: 0.03 }); block(K, [0, 0.98, Z], [L, 0.16, 0.32], UMBER, { b: 0.04 }); for (let i = 0, m = Math.round(L / 0.42); i < m; i++) turned(K, [[0.07, 0.1], [0.06, 0.2], [0.11, 0.42], [0.05, 0.7], [0.09, 0.92]], UMBER, { n: 6, p: [((i + 0.5) / m - 0.5) * L, 0, Z] });
      for (const t of [-0.27, 0.23]) { slab(K, t * L, -0.8, Z, 0.5, 2.3, 0.5, S.oak, { b: 0.06 }); turned(K, [[0.3, 1.5], [0.26, 1.65], [0, 1.8]], UMBER, { n: 8, p: [t * L, 0, Z] }); torus(K, 0.16, 0.05, S.iron, { p: [t * L, 1.88, Z], n: 12, k: 5 }); } });
    plate(K, [[-0.36, 0.1], [0.36, 0.1], [0.36, -1.7], [0, -2.1], [-0.36, -1.7]].reverse(), hf + 0.2, hf + 0.42, S.oak, { b: 0.05 }); torus(K, 0.2, 0.05, OCHRE, { p: [0, -0.5, hf + 0.44], n: 14 }); torus(K, 0.2, 0.05, OCHRE, { p: [0, -1.1, hf + 0.44], n: 14 });
    for (let i = 0, m = Math.round(L / 0.42); i < m; i++) block(K, [((i + 0.5) / m - 0.5) * L, 0.0, 0], [L / m - 0.02, 0.07, hf * 2], tint(S.oak, 0.85 + 0.3 * abs(sin(i * 2.7))), { b: 0.01 }); for (const t of times(6, (i) => (i + 0.5) / 6 - 0.5)) block(K, [t * L, -0.5, 0], [0.3, 0.4, hf * 2], UMBER); return K; });
  w.put('girder', bx, Y, bz, yaw); const dir = [cos(yaw), -sin(yaw)], n = [dir[1], -dir[0]], onB = (t, f) => [bx + dir[0] * t * (l + 0.6) - n[0] * f * hf, bz + dir[1] * t * (l + 0.6) - n[1] * f * hf];
  for (const [t, f, u, to] of [[-0.27, 1, 1003], [0.23, 1, 1130], [-0.27, -1, 985], [0.23, -1, 1085]].map((q) => [...q, 0])) { const [px, pz] = onB(t, f), d = 52.07 - pz, [qx, qz] = w.away(u, d), py = Y + 1.98, ty = w.up(px, pz, 0), k = (17.5 - py) / (ty - py); w.hang([px, py, pz], [px + (qx - px) * k, 17.5, pz + (qz - pz) * k], { r: 0.24 * g }); }
  // the lens that hangs beneath it
  c.def('lens', (h, r) => { const K = new Kit(); rod(K, [0, 0, 0], [0, -h + r, 0], bar(0.34, 0.2, 0.03), OCHRE); block(K, [0, -h + r * 1.1, 0], [0.7, 0.5, 0.4], OCHRE, { b: 0.1 }); turned(K, [[0, -0.4], [r * 0.6, -0.34], [r * 0.9, -0.18], [r, -0.08], [r, 0.08], [r * 0.9, 0.18], [r * 0.6, 0.34], [0, 0.4]], WARMTH, { axis: 'z', n: 36, p: [0, -h, 0] }); both((s) => { torus(K, r * 0.96, 0.05, OCHRE, { p: [0, -h, s * 0.1], n: 36 }); torus(K, r * 0.6, 0.03, OCHRE, { p: [0, -h, s * 0.34], n: 28, k: 4 }); }); return K; });
  { const [px, pz] = w.away(1078, 52.07 - bz - 1), y = w.up(px, pz, 222), low = w.up(px, pz, 350); w.moving(`lens:${(y - low).toFixed(1)}:1.55`, px, y, pz, 0.1, 1, (m, t) => { m.rotation.z = -0.07 + 0.05 * sin(t * 0.7); }); }
}

/* ---------- arches on tall piers that carry an octagon ---------- */
export function stilts(c, e, g, deep = 30) {
  const K = c.K, L = e.L, n = 14, p = 1.35 * g, r = L / 2 - p * 0.5, y = -2.5 * g, Q = new Kit(), A = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * r, y + sin(a) * r]; }), d = 0.55 * g; plate(Q, [[-L / 2, y], [-L / 2, -1.2 * g], [L / 2, -1.2 * g], [L / 2, y], ...A].reverse(), -d, d * 0.35, S.wall, { b: 0.02, edge: S.under });
  sweep(Q, arc(r + 0.16 * g, 0, PI, n, [0, y, d * 0.35]), [[-0.16, -0.02], [0.18, -0.02], [0.18, 0.13], [0.05, 0.17], [-0.14, 0.1]].map((q) => q.map((v) => v * g)), S.stone); block(Q, [0, y + r + 0.24 * g, d * 0.4], [0.36 * g, 0.62 * g, 0.34 * g], S.pale, { b: 0.05 });
  const [x, z] = e.at(0, -0.12 * g); K.put(Q, place(x, e.y, z, e.yaw + PI)); const F = new Kit();
  for (const s of SIDES) { const [a, b] = e.at(s * L / 2), key = a.toFixed(1) + '/' + b.toFixed(1); if ((c.stood ??= new Set()).has(key)) continue; c.stood.add(key); const turn = s * PI / 8, [u, v] = [a - sin(e.yaw + PI + turn) * 0.6 * g, b - cos(e.yaw + PI + turn) * 0.6 * g], P = new Kit(), W = p * 0.96; slab(P, 0, y - deep * g, 0, W, deep * g, W, S.stone, { b: 0.05 }); slab(P, 0, y, 0, W * 0.96, -y - 1.2 * g, W * 0.96, S.stone, { b: 0.04 }); collar(P, 0, y - 0.32 * g, 0, W, W, cap(0.34 * g, 0.18 * g), S.pale); K.put(P, place(u, e.y, v, e.yaw + PI + turn)); }
}

export function build(c) {
  const g = G, w = wrap(c, g), Y = HIGH, k = 0.74 * g; defs(c);
  c.def('gallery', gallery); c.def('butt', () => { const K = new Kit(); slab(K, 0, 0, 0, 1.5, 14, 1.5, S.wall, { b: 0.05 }); slab(K, 0.5, 0, 0.5, 0.9, 14, 0.9, S.stone, { b: 0.05 }); collar(K, 0, 0, 0, 1.6, 1.6, foot(1.1, 0.24), S.stone); collar(K, 0, 7.4, 0, 1.5, 1.5, cap(0.4, 0.2), S.stone); return K; }); c.def('kerb', () => slab(new Kit(), 0, 0, 0, 1, 0.3, 0.42, S.pale, { b: 0.04 }));
  c.def('column_', () => { const K = new Kit(); column(K, 0, 0, 0, 4, 0.36, { m: S.pale, g: S.stone, leaf: S.stone }); return K; });
  const main = c.painted(46 * g, (s) => dial(s, g, { discs: SPHERES }), { px: c.w.rich ? 3072 : 1400 }), small = c.painted(22 * g, (s) => round(s, g), { seed: 9, px: 1280, at: EAST.map((v) => v * g) }), high = c.painted(26 * g, (s) => quiet(s, g), { seed: 4, px: 1536, at: [TERRACE[0] * g, TERRACE[1] * g] });
  for (const o of c.w.g.children) if (o.renderOrder === 5.5) o.visible = false; // this stage has clouds of its own, where they are painted
  sky(c);
  c.ground({
    paper: (i) => [false, high, main, main, main, small][i],
    rock: (i) => [{ deep: 30 * g, skirt: 1.9 * g, big: 3, out: 1.3 * g }, { deep: 26, skirt: 13, big: 2.6 }, 0, 0, { deep: 20, skirt: 2, big: 2 }, { deep: 17 * g, skirt: 0.9, big: 2.6, point: 0.7 }, { deep: 20, skirt: 5 }, { deep: 17 * g, skirt: 2.6, big: 2.6, point: 0.6 }, 0][i],
    under: (i) => [{ deep: 2.7 * g }, { deep: 14 }, { deep: 1.35, bronze: true }, { deep: 1.35, bronze: true }, { deep: 2.4 }, { deep: 1.1 }, { deep: 6 }, { deep: 1.5 }, { deep: 3 }][i],
    steps: { k: 0.78 * g, n: 11, deep: 6 },
    bridge: (b) => (b.b === 5 ? { span: 9 * g, crown: 1.7, deep: 26, pier: 1.8 } : false),
    edge(e, i, b) {
      if (i === 0) return curb(c, e, k, 0);
      if (i === 2 || i === 3) { stilts(c, e, g); return c.rail(e, { k, torn: 0, every: 50 }); }
      if (i === 5) { const [x, z] = [e.x / g - EAST[0], e.z / g - EAST[1]], a = atan2(x, -z) / D; return a < -10 && a > -75 || a > 95 && a < 125 || a > 62 && a < 95 ? c.rail(e, { k: k * 0.94, torn: 0.3, every: 50 }) : undefined; }
      if (i === 8) return; if (i === 7) return c.rail(e, { k: 1, torn: 0.1 });
      if (b) { if (b.b === 5) c.rail(e, { k, torn: 0, every: 3.4 * g }); else if (b.b === 8) { const [x, z] = e.at(0, -0.16); c.put('kerb', x, e.y, z, e.yaw, [e.L, 1, 1]); for (let q = -e.L / 2 + 1; q < e.L / 2; q += 4.7 * g) { const [x, z] = e.at(q, -0.16); c.put('post', x, e.y - 0.5, z, e.yaw, [1.1, 0.95, 0.8]); } } return; }
      c.rail(e, { k, torn: 0.03, every: 50 });
    },
  });
  { const b = c.B.find((q) => q.b === 6), at = (t) => [b.A[0] + b.d[0] * t, b.A[1] + b.d[1] * t], e = b.s0 + 1.6 * g; c.viaduct(at(e), at(e + 12.4 * g), b.w, Y * g, { span: 12.4 * g, crown: 2.3, pier: 1.8, deep: 34, ends: [true, true] }); c.viaduct(at(e + 12.4 * g), at(b.s1 + 2), b.w, Y * g, { span: 5 * g, crown: 2.3, pier: 1.8, deep: 34 }); }
  { const b = c.B.find((q) => q.b === 8), at = (t) => [b.A[0] + b.d[0] * t, b.A[1] + b.d[1] * t]; c.viaduct(at(b.s0), at(b.s1), 0.95 * g, Y * g, { span: 4.7 * g, crown: 1.5, pier: 1.0, deep: 34 }); }
  works(c, g, main); posts(c, g, [212.5, 188, 164, 146.5, -11, 6, 22, 31, -30, 59, 78, 96, 113, 121, -121, -110, -92, -74, -60]); around(c, g); witnesses(c, g); pavilion(c, g); tower(c, g);

  // the arcade in the west, and the wheels that turn behind and below it
  const B = c.B.find((b) => b.b === 6), n = [-B.d[1], B.d[0]], s = n[0] + n[1] < 0 ? 1 : -1, back = (t, f) => [(B.A[0] + B.d[0] * t) / g + n[0] * s * f, (B.A[1] + B.d[1] * t) / g + n[1] * s * f], yaw = -atan2(B.d[1], B.d[0]);
  for (let i = 0; i < 4; i++) { const [x, z] = back((10.9 + (i + 0.5) * 5.7) * g, 2.6); w.put(`gallery:5.7:8.6:${i % 2}`, x, Y, z, yaw + PI); for (const q of [-2.4, 0, 2.4]) { const [u, v] = back((10.9 + (i + 0.5) * 5.7 + q) * g, 2.6); w.solid(u, v, 0.9, 8); } }
  { const [x, z] = back(10.3 * g, 3.0); w.put('butt', x, Y, z, H / 2); }
  c.def('wheel_', (n_, r, d) => { const K = new Kit(); cog(K, r, n_, d, S.dark, { spokes: 7, trim: S.dark, back: true, hub: 0.2 }); return K; });
  { const at = (u, v, off, r, t, a, way, kind = 'wheel_') => { const [x, z] = w.away(u, off); w.spin(`${kind}:${t}:${r}:${(r * 0.17).toFixed(2)}`, x, w.up(x, z, v), z, a, 1, way * 0.05); }; at(128, 592, 64.5, 3.25, 30, yaw + PI, 1); at(205, 640, 67, 2.9, 34, yaw + PI, -1); at(165, 268, 71, 2.5, 26, yaw + PI, 1); at(150, 30, 70, 1.7, 22, yaw + PI, -1); }
  // the aqueduct that broke off from the platform in the east
  { const a = [31.6, -15.2], d = [Math.SQRT1_2, Math.SQRT1_2], b = [a[0] + d[0] * 18, a[1] + d[1] * 18], n = [d[1], -d[0]], P = (p, f) => [(p[0] + n[0] * f) * g, (p[1] + n[1] * f) * g]; c.floor([P(a, 1.7), P(b, 1.7), P(b, -1.7), P(a, -1.7)], 0); const s = [a[0] + d[0] * 1.6, a[1] + d[1] * 1.6]; c.viaduct(P(s, 0), P(b, 0), 1.75 * g, 0, { span: 5.4 * g, crown: 1.5, pier: 1.3, deep: 26, ends: [false, true] });
    for (const f of SIDES) { const e = c.line(P(a, f * 1.7), P(b, f * 1.7), 0); c.skirt({ ...e, n: e.n.map((v) => v * (f > 0 ? 1 : -1)), at: (u, v = 0) => e.at(u * (f > 0 ? 1 : -1), v * (f > 0 ? 1 : -1)) }, { deep: 1.3 }); const [x, z] = e.at(1.5, 0); c.put('kerb', x, 0, z, e.yaw, [e.L - 3, 1, 1]); for (const q of [-4.5, 0, 4.5]) { const [u, v] = e.at(q, 0); c.put('post', u, -0.5, v, e.yaw, [1.1, 1, 0.9]); } }
    for (let i = 0; i < 12; i++) { const f = (i % 4 - 1.5) * 0.9, t = 0.4 - 0.5 * abs(sin(i * 2.1)), [x, z] = P([a[0] + d[0] * t, a[1] + d[1] * t], f); c.put('lump', x, -0.4 - 0.62 * ((i / 4) | 0), z, i, 0.9 - 0.12 * ((i / 4) | 0)); } const [x, z] = P(a, -1.5); c.roots(x, -1, z, 3, 3, -2); }
  { const [x, z] = w.pix(2300, 425); for (const [q, f, k] of [[0, 0, 1.5], [1.3, 0.5, 1.1], [-0.6, -1.2, 1.2], [1.0, -0.8, 1]]) w.put('lump', x + q * 0.7 + f * 0.5, -0.45, z + q * 0.7 - f * 0.5, q, [1.6 * k, 0.8, 1.6 * k]); }
  // rocks that drift, and what stands on them
  for (const [u, v, off, px, o] of [[60, 700, 50, 225, { deep: 4.4 * g, big: 1.9, grass: false }], [2500, 706, 52, 290, { deep: 4.8 * g, big: 2.1, grass: false }], [1606, 96, 120, 112, { deep: 5, big: 1.7 }], [165, 1105, 37, 108, { deep: 1.7, big: 1.0, grass: false }], [2366, 1240, 37, 92, { deep: 1.5, big: 0.9, grass: false }], [202, 856, 44, 60, { deep: 0.9, big: 0.7, grass: false }], [258, 1275, 33, 42, { deep: 0.5, big: 0.45, grass: false }], [2330, 660, 60, 36, { deep: 0.9, big: 0.5, grass: false }], [2297, 602, 62, 28, { deep: 0.8, big: 0.4, grass: false }], [2388, 1322, 34, 26, { deep: 0.3, big: 0.24, grass: false }], [1522, 122, 118, 12, { deep: 0.5, big: 0.3, grass: false }], [1666, 142, 116, 20, { deep: 1.3, big: 0.5, grass: false }], [252, 1160, 34, 12, { deep: 0.2, big: 0.12, grass: false }]]) { const i = c.isleAt(u, v, off * g, px, o); if (px > 200) for (let j = 0; j < 5; j++) { const [x, z] = w.pix(u + 85 * sin(j * 2.1), v + 24 * cos(j * 3.7), i.y / g); moss(c, x * g, i.y + 0.1, z * g, 0.8 * g, j); } if (u === 2500) { for (const [a, b, h] of [[2437, 690, 2.6], [2492, 712, 1.3], [2527, 728, 1.4]]) { const [x, z] = w.pix(a, b, i.y / g); w.put(`shaft:${h}:0.62`, x, i.y / g, z, 0.3); } const [x, z] = w.pix(2570, 690, i.y / g); w.put('rubble:1.2:4', x, i.y / g, z, 0, 1.4); } if (u === 1606) { c.afar('column_', 1572, 88, off * g, { top: 48 }); c.afar('ruin:2.2:4.4:0.9:0.2:6', 1628, 88, (off + 1) * g, { top: 42, yaw: -0.3 }); } }
  // two stones that lie at the front of the court
  { const [x, z] = polar(EDGE - 0.35, 171 * D); w.put('lump', x + 0.2, 0.16, z - 0.9, 0.4, 0.42); w.put('lump', x + 0.8, 0.1, z - 1.3, 1.4, 0.3); }
  bare(c);
}
export function sky(c) {
  // the gold that lies over the clouds where the sun is
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), a = x.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgb(255,214,140)'); a.addColorStop(0.35, 'rgb(150,118,66)'); a.addColorStop(0.7, 'rgb(46,34,18)'); a.addColorStop(1, 'rgb(0,0,0)'); x.fillStyle = a; x.fillRect(0, 0, 128, 128); const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace;
    const off = 128, [px, pz] = c.at.away(2420, off), y = c.at.height(px, pz, 60), s = (off / c.at.f) * 2900, o = new T.Mesh(new T.PlaneGeometry(s, s * 0.8), new T.MeshBasicMaterial({ map, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, color: new T.Color(0.86, 0.78, 0.46) })); o.position.set(px, y, pz); o.renderOrder = 7; c.w.g.add(o); }
  for (const [u, v, px, off, o] of [[80, 230, 520, 120, { look: 0.3 }], [520, 150, 420, 130, { look: 0.55 }], [1000, 90, 520, 190, { look: 0.05 }], [1500, 170, 560, 170, { look: 0.68 }], [1900, 60, 900, 230, { look: 0.18 }], [2300, 90, 900, 200, { look: 0.42 }], [2480, 280, 700, 150, { look: 0.05 }], [1960, 190, 520, 160, { look: 0.8 }], [2540, 420, 560, 120, { look: 0.3 }],
    [120, 1010, 620, 62, { look: 0.55, solid: 0.8 }], [40, 1290, 560, 50, { look: 0.18, solid: 0.7 }], [330, 1390, 420, 48, { look: 0.8, solid: 0.6 }], [2440, 930, 620, 66, { look: 0.42, solid: 0.8 }], [2480, 1180, 640, 52, { look: 0.05, solid: 0.85 }], [2300, 1400, 560, 46, { look: 0.68, solid: 0.6 }], [2420, 560, 520, 84, { look: 0.3, solid: 0.6 }], [1040, 330, 380, 150, { look: 0.93, solid: 0.8 }], [1500, 400, 460, 150, { look: 0.3, solid: 0.7 }], [1230, 420, 300, 140, { look: 0.55, solid: 0.5 }], [300, 760, 360, 78, { look: 0.93, solid: 0.45 }], [860, 1420, 300, 44, { look: 0.18, solid: 0.45 }], [1700, 1420, 420, 44, { look: 0.55, solid: 0.45 }]]) c.cloud(u, v, px, off, o);
}
