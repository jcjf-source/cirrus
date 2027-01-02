// The last taper: one giant candle in a lotus of bronze, on four round steps that its own wax has run down. Built from the sheet of props and
// the painting in plans/03-thousand-lamps/the-last-taper. Metres from the floor of the choir.
import { T, TAU, rng } from '../gfx.js';
import { stone as note } from './fit.js';
import { bank } from './wax.js';
import { craft, wax } from './craft.js';
import { hole } from '../props.js';

const { sin, cos, PI, abs, max, min, hypot, round, sqrt, exp, atan2 } = Math, H = Math.PI / 2;
export const STEPS = { r: [6.5, 5.72, 4.94, 4.16], h: 0.3 }, TOP = STEPS.r.length * STEPS.h; // four steps, and the round floor on top of them
const smooth = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// how high one stands, `d` metres from the middle
export const climb = (d) => TOP * (1 - smooth(STEPS.r.at(-1) - 0.25, STEPS.r[0] + 0.15, d));

// A sheet of n by m quads. f(u, v) gives [x, y, z, heat, tone]. round: its two sides are the same line
export function sheet(n, m, f, { round: closed = false, flip = false } = {}) {
  const pos = [], heat = [], tone = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [x, y, z, h = 0, k = 1] = f(i / n, j / m, i, j); pos.push(x, y, z); heat.push(h); tone.push(k); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(...(flip ? [a, b + 1, b, a, a + 1, b + 1] : [a, b, b + 1, a, b + 1, a + 1])); }
  const g = new T.BufferGeometry(); for (const [k, A, q] of [['position', pos, 3], ['heat', heat, 1], ['tone', tone, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(A, q)); g.setIndex(I); g.computeVertexNormals();
  if (closed) { const N = g.attributes.normal; for (let j = 0; j <= m; j++) { const a = j, b = n * (m + 1) + j, v = [0, 1, 2].map((q) => N.getComponent(a, q) + N.getComponent(b, q)), l = hypot(...v) || 1; for (const i of [a, b]) N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } } return g;
}
// a string that hangs or runs: points, and how thick it is from one end (0) to the other (1)
export function strand(P, r, h = 0.1, m = 8) {
  return sheet(m, P.length - 1, (u, v, _, j) => { const p = P[j], q = P[min(P.length - 1, j + 1)], o = P[max(0, j - 1)], d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], l = hypot(...d) || 1, t = d.map((x) => x / l), a = u * TAU, k = r(v);
    let s = abs(t[1]) > 0.9 ? [1, 0, 0] : [-t[2], 0, t[0]]; { const e = s[0] * t[0] + s[1] * t[1] + s[2] * t[2]; s = s.map((x, i) => x - e * t[i]); const w = hypot(...s); s = s.map((x) => x / w); } const b = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
    return [0, 1, 2].map((i) => p[i] + (s[i] * cos(a) + b[i] * sin(a)) * k).concat(typeof h === 'function' ? h(v) : h); }, { round: true });
}
// One stone of a round step: from r0 to r1 and from a0 to a1, h high. Its upper edge is moulded, worn, and here and there chipped
export function segment(r0, r1, a0, a1, h, { nose = 0.06, seed = 1, wear = 0.02, y = 0 } = {}) {
  const pos = [], nor = [], tone = [], n = max(2, round(((a1 - a0) * r1) / 0.22)), R = rng(seed * 131 + 7), chip = R() < 0.35 ? R(0.15, 0.85) : 9, deep = R(0.03, 0.07);
  const L = (i) => { const t = i / n, dent = wear * (0.5 + 0.5 * sin(t * 9 + seed) * sin(t * 4 + seed * 2)) + deep * exp(-((((t - chip) * (a1 - a0) * r1) / 0.12) ** 2)), q = r1 - dent; return [[r0, 0], [q - nose, 0], [q - nose, h * 0.56], [q - nose * 0.55, h * 0.62], [q, h * 0.68], [q, h * 0.9 - dent * 0.6], [q - 0.035, h - dent * 0.8], [r0, h]]; };
  const at = ([r, q], a) => [sin(a) * r, y + q, cos(a) * r], tri = (A, B, C, k) => { const u = B.map((v, i) => v - A[i]), v = C.map((v, i) => v - A[i]), N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...N) || 1; pos.push(...A, ...B, ...C); for (let i = 0; i < 3; i++) nor.push(N[0] / l, N[1] / l, N[2] / l); tone.push(k, k, k); };
  for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, P = L(i), Q = L(i + 1); for (let j = 0; j < P.length - 1; j++) { const k = j === 5 ? 1.35 : j === 4 ? 1.12 : j < 2 ? 0.82 : 1, [A, B, C, D] = [at(P[j], a), at(Q[j], b), at(Q[j + 1], b), at(P[j + 1], a)]; if (j) (tri(A, B, C, k), tri(A, C, D, k)); } }
  for (const [i, a, s] of [[0, a0, 1], [n, a1, -1]]) { const P = L(i).map((p) => at(p, a)); for (let j = 1; j < P.length - 1; j++) s > 0 ? tri(P[0], P[j], P[j + 1], 0.8) : tri(P[0], P[j + 1], P[j], 0.8); }
  const g = new T.BufferGeometry(); for (const [k, A, q] of [['position', pos, 3], ['normal', nor, 3], ['tone', tone, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(A, q)); return g;
}
// a ring of such stones
export function course(S, x, y, z, r0, r1, h, n, { tone = 0.6, seed = 1, skip = () => false, turn = 0, ...more } = {}) {
  let a = turn; const cuts = Array.from({ length: n }, () => S.R(0.8, 1.2)), sum = cuts.reduce((p, q) => p + q); cuts.forEach((c, i) => { const b = a + (c / sum) * TAU; if (!skip((a + b) / 2)) { if (S.fit) S.block(x + sin((a + b) / 2) * (r0 + r1) / 2, y + h / 2, z + cos((a + b) / 2) * (r0 + r1) / 2, (b - a) * r1, h, r1 - r0, (a + b) / 2, tone); else S.add(segment(r0, r1, a + 0.007 / r1, b - 0.007 / r1, h, { seed: seed * 31 + i, ...more }), [x, y + S.R(-0.006, 0.006), z], { tone: tone * S.R(0.88, 1.1), jit: 0.06 }); } a = b; });
}

/* ---------- the lotus ---------- */
const curve = (P) => (t) => { const k = max(0, min(P.length - 1.0001, t * (P.length - 1))), i = k | 0, f = k - i, q = (j) => P[max(0, min(P.length - 1, j))], c = (n) => { const [a, b, d, e] = [q(i - 1)[n], q(i)[n], q(i + 1)[n], q(i + 2)[n]]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); }; return [c(0), c(1)]; };
// A petal is a shell with a rounded rim, a rib down its middle and veins beside that. spine: [radius, height] from its foot to its tip
function petal(spine, a0, half, { thick = 0.05, seed = 1, curl = 0.1, bend = 0, fine = false } = {}) {
  const f = curve(spine), R = rng(seed * 91 + 5), lean = R(-0.03, 0.03), dent = [R(0.3, 0.8), R(-0.6, 0.6), R(0.02, 0.05)], wide = (v) => half * (0.62 + 0.38 * sin(min(1, v * 1.9) * H)) * max(0, 1 - max(0, (v - 0.34) / 0.66) ** 2.1) ** 0.86 + 0.004;
  // beaten in from behind: a line that follows the rim, and the veins of a leaf
  const work = (u, v) => { const b = abs(u), q = v * 6.4 - b * 2.1 - 0.5 * b * b, on = smooth(0.06, 0.16, b) * (1 - smooth(0.62, 0.74, b)) * smooth(0.08, 0.2, v) * (1 - smooth(0.72, 0.9, v)); return exp(-(((b - 0.82) / 0.045) ** 2)) * smooth(0.04, 0.16, v) * (1 - smooth(0.9, 1, v)) + 0.6 * on * exp(-(((q - Math.floor(q) - 0.5) / 0.11) ** 2)); };
  return sheet(fine ? 72 : 40, fine ? 56 : 30, (s, v) => {
    const q = s * TAU, u = cos(q), side = sin(q), off = (side < 0 ? -1 : 1) * abs(side) ** 0.45, [r, y] = f(v), [r1, y1] = f(min(1, v + 0.01)), [r2, y2] = f(max(0, v - 0.01)), l = hypot(r1 - r2, y1 - y2) || 1, n = [(y1 - y2) / l, -(r1 - r2) / l];
    const rib = side > 0 ? 0.034 * exp(-((u / 0.07) ** 2)) * (1 - v) + 0.02 * work(u, v) : -0.03 * exp(-((u / 0.08) ** 2)) * (1 - v) - 0.022 * work(u, v), bead = 0.018 * smooth(0.78, 0.95, abs(u)) * smooth(0.02, 0.1, abs(side)), out = off * thick * (1 - 0.72 * v) + (side > 0 ? 1 : -1) * bead + rib + curl * (abs(u) ** 2.4 * v - 0.9 * u * u * (1 - v)) - dent[2] * exp(-(((v - dent[0]) / 0.14) ** 2) - ((u - dent[1]) / 0.3) ** 2);
    const rr = r + n[0] * out, a = a0 + lean * v + (u * wide(v)) / max(0.35, r) + bend * v * v; const hollow = side > 0 ? 0.62 + 0.3 * smooth(0.86, 1, abs(u)) + 0.25 * exp(-((u / 0.09) ** 2)) + 0.4 * min(1, work(u, v)) : 0.66 + 0.3 * smooth(0.86, 1, abs(u)) + 0.4 * min(1, work(u, v)); return [sin(a) * rr, y + n[1] * out, cos(a) * rr, 0, hollow * (0.7 + 0.4 * v)];
  }, { round: true, flip: true });
}
const lathe = (P, n, bulge = () => 0, m = P.length * 5, flip = false) => { const f = curve(P); return sheet(n, m, (u, v) => { const a = u * TAU, [r, y] = f(v), k = r + bulge(a, v, y); return [sin(a) * k, y, cos(a) * k, 0, 1]; }, { round: true, flip }); };
const GILT = [0.96, 1.06, 0.92]; // rubbed gold is yellower than the light that falls on it
const RIM = 2.42, SEAT = 2.0; // how high its petals go, and where the candle stands in it
export function lotus(B, x, y, z, k = 1) {
  const put = (g, tone = 1) => B.add('bronze', k === 1 ? g : g.scale(k, k, k), [x, y, z], { tone, size: 2, what: 'lotus' }), leaf = (n, d) => (a, v) => d * (abs(cos((a * n) / 2)) ** 0.7 - 0.5) * sin(min(1, v * 1.02) * PI) ** 0.6;
  B.part(() => {
    put(lathe([[1.16, 0], [1.2, 0.03], [1.2, 0.12], [1.15, 0.15]], 72), 0.8); put(lathe([[1.15, 0.13], [1.12, 0.19], [1.04, 0.2], [1.02, 0.23]], 72), 1.1); // the foot: a plate, a string of beads, and leaves that fall over it
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; put(new T.SphereGeometry(0.052, 10, 8).translate(sin(a) * 1.07, 0.235, cos(a) * 1.07), 1.15); }
    put(lathe([[1.0, 0.22], [0.98, 0.3], [0.84, 0.42], [0.6, 0.56], [0.46, 0.7], [0.4, 0.84], [0.4, 0.92]], 120, leaf(16, 0.075), 30), 0.95);
    put(lathe([[0.4, 0.9], [0.5, 0.93], [0.54, 1.0], [0.5, 1.07], [0.4, 1.1]], 64), 1.15); put(lathe([[0.38, 1.08], [0.4, 1.15], [0.5, 1.22], [0.66, 1.3], [0.92, 1.44], [1.22, 1.66], [1.44, 1.94], [1.52, 2.16], [1.5, 2.2]], 120, leaf(20, 0.05), 34), 0.8); // the stem's knot, and the bowl
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; // three rows: leaves that hang, the great petals, and between them those that still stand up
      put(petal([[0.5, 1.2], [0.74, 1.25], [0.98, 1.3], [1.12, 1.24], [1.18, 1.12]], a + 0.31, 0.27, { thick: 0.035, seed: i + 60, curl: 0.03 }), GILT.map((v) => v * 2));
      put(petal([[0.56, 1.22], [1.04, 1.36], [1.48, 1.64], [1.78, 1.98], [1.95 + 0.03 * sin(i * 3.7), 2.3], [2.16 + 0.05 * sin(i * 2.4), 2.53 + 0.05 * sin(i * 2.4)], [2.4 + 0.07 * sin(i * 1.9), 2.6 + 0.06 * sin(i * 4.1)]], a + 0.03 * sin(i * 5.3), 0.66, { seed: i, curl: 0.09, bend: 0.03 * sin(i * 1.7), fine: true }), GILT.map((v) => v * 2.4));
      put(petal([[0.9, 1.48], [1.26, 1.72], [1.52, 2.04], [1.64, 2.4], [1.72, 2.7 + 0.05 * sin(i * 3.1)], [1.84, 2.96 + 0.08 * sin(i * 3.1)]], a + TAU / 20 + 0.03 * sin(i * 2.9), 0.52, { seed: i + 20, thick: 0.042, curl: 0.05 }), GILT.map((v) => v * 2.4)); }
  });
}

/* ---------- the candle ---------- */
// Everything it has lost runs down it: a few long runs that carry most of the wax, and many short ones from its rim
export function candle(B, x, y, z, { r = 0.8, h = 3.6, seed = 3, runs = 17, cool = 0.2, reach = 1.5, foot = 0, hot = 1, deep = 1 } = {}) {
  const R = rng(seed * 77 + 3), L = Array.from({ length: runs }, (_, i) => ({ a: (i / runs) * TAU + R(-0.13, 0.13), l: h * (i % 3 === 0 ? R(0.72, 1.02) : R(0.14, 0.6)), w: (i % 3 === 0 ? R(0.1, 0.17) : R(0.06, 0.11)) / r * 0.8, d: (i % 3 === 0 ? R(0.075, 0.12) : R(0.045, 0.08)) * deep * r / 0.8, p: R(TAU), from: h }));
  const near = (a, b) => abs(((((a - b) % TAU) + TAU + PI) % TAU) - PI), notch = (a) => L.reduce((s, q) => s + (q.from === h ? q.d * 0.9 * exp(-((near(a, q.a) / (q.w * 1.3)) ** 2)) : 0), 0), rim = (a) => h * (1 + 0.012 * sin(a * 2 + seed) + 0.008 * sin(a * 5 + seed)) - notch(a) * 0.9;
  const skin = (a, q) => { let k = r * (1 + 0.012 * sin(a * 3 + q * 1.3 + seed) + 0.008 * sin(a * 7 - q * 2)); for (const s of L) { const e = near(a, s.a + 0.05 * sin(q * 2.1 + s.p)), end = s.from - s.l; if (e > s.w * 3 || q > s.from + 0.05 || q < end - 0.2) continue; const drop = exp(-(((q - end - 0.05) / (0.1 * r / 0.8)) ** 2)), on = smooth(end - 0.09, end + 0.03, q) * (s.from === h ? 1 : 1 - smooth(s.from - 0.3, s.from, q)); k += s.d * on * (0.8 - 0.25 * (1 - smooth(0, 0.9 * s.l, s.from - q)) + 0.24 * drop) * exp(-((e / (s.w * (1 + 0.12 * drop + 0.35 * smooth(0.5, 0, (s.from - q) / s.l)))) ** 2)); } return k + 0.62 * r * exp(-q / (0.17 * r)) * (0.75 + 0.35 * sin(a * 4 + seed) + 0.2 * sin(a * 9)) + foot * exp(-q / (0.3 * r)) * (1 + 0.25 * sin(a * 5 + seed)); };
  B.add('wax', sheet(132, 92, (u, v) => { const a = u * TAU, t = v * 1.16, H = rim(a); let q, k, heat;
    if (t < 1) { q = H * t; k = skin(a, q); heat = hot * max(cool, exp(-(H - q) / (reach * r / 0.8))) * (0.92 + 0.08 * sin(a * 5 + q)) * (deep > 1 ? 1.12 - 0.5 * smooth(0.02, 0.2, k / r - 1) : 1); if (t > 0.97) k -= (r * 0.045 * (t - 0.97)) / 0.03; } else { const e = (t - 1) / 0.16; k = (r * 0.93) * (1 - e) ** 0.8; q = H - r * 0.32 * smooth(0, 0.55, e) - 0.004; heat = (hot > 0.5 ? 1 : hot) * (0.86 + 0.14 * e); } return [sin(a) * k, q, cos(a) * k, heat, deep > 1 ? 0.62 + 0.38 * smooth(-0.03, 0.14, k / r - 1) : 1]; }, { round: true }), [x, y, z], { size: 2 });
  // what froze before it reached the bowl hangs from the thick runs in beads, one under another
  if (deep > 1) for (const s of L) if (s.l > h * 0.3 && s.l < h * 0.96) { const q0 = h - s.l, a = s.a + 0.05 * sin(q0 * 2.1 + s.p), k0 = r + s.d * 0.62, l = R(0.16, 0.42) * r; B.add('wax', strand([0, 0.3, 0.6, 0.85, 1].map((t) => [sin(a) * (k0 - 0.02 * t), q0 + 0.1 - l * t, cos(a) * (k0 - 0.02 * t)]), (v) => s.w * r * (v > 0.99 ? 0.12 : v > 0.7 ? 0.62 : 0.74 - 0.36 * v), hot * cool, 7), [x, y, z], { size: 2 }); }
  B.add('wood', strand(Array.from({ length: 8 }, (_, i) => [0.03 * r * sin(i * 0.9), h - r * 0.36 + i * 0.075 * r, 0.02 * r * i * 0.4]), (v) => 0.045 * r * (1 - 0.4 * v)), [x, y, z], { tone: 0.12 }); // the wick
}

/* ---------- what has run out of it ---------- */
// Wax on a floor is a film (craft.js). All that is said of it here is how far inside its edge a place lies, in metres (outside it is less than 0), and from
// that come its round lip, and a later run that lies on the first with a lip of its own
const join = (a, b, r = 0.14) => { const t = max(0, r - abs(a - b)) / r; return max(a, b) + t * t * r * 0.25; };
const body = (d, x, z) => { const o = max(0, min(1, d / 0.17)), q = max(0, min(1, (d - 0.3 + 0.34 * (value(x * 1.3 + 21, z * 1.3) - 0.5)) / 0.15)); return 0.72 * sqrt(o * (2 - o)) + 0.28 * sqrt(q * (2 - q)) + 0.16 * (value(x * 2.1, z * 2.1 + 9) - 0.5) * smooth(0.1, 0.4, d); };
// it lies flat enough to walk on, and is lit as if it were `k` times as thick
const fuller = (g, lift) => { const P = g.attributes.position, was = P.array.slice(); lift(P.array); g.computeVertexNormals(); P.array.set(was); return g; };
// Wax that has run down the steps at the angle a, in many narrow streams. runs: [how far to one side, half its width, how far it got], in metres. Each
// spreads on a step until it finds a way over the edge, goes over that thin, and hangs there in a drop or two
function cascade(B, x, y, z, { a: a0, runs, seed = 1, from = 2.5 }) {
  if (B.fit) return; const P = [[from, TOP]]; STEPS.r.toReversed().forEach((r, i) => { const h = TOP - i * STEPS.h; P.push([r - 0.1, h], [r + 0.015, h - 0.02], [r + 0.045, h - 0.08], [r + 0.03, h - STEPS.h + 0.03], [r + 0.09, h - STEPS.h + 0.005]); }); P.at(-1)[1] += 0.05; P.push([STEPS.r[0] + 1.5, 0.05]); // over the inlaid ring, which lies a little above the floor
  const Q = []; let L = 0; P.forEach((p, i) => { if (!i) return; const o = P[i - 1], l = hypot(p[0] - o[0], p[1] - o[1]), n = max(1, round(l / 0.055)), N = [-(p[1] - o[1]) / l, (p[0] - o[0]) / l]; for (let j = 0; j < n; j++) Q.push([o[0] + ((p[0] - o[0]) * j) / n, o[1] + ((p[1] - o[1]) * j) / n, L + (l * j) / n, N[0], N[1]]); L += l; }); Q.push([...P.at(-1), L, 0, 1]);
  const edges = STEPS.r.toReversed().map((r) => Q.find((q) => q[0] >= r - 0.02)[2]), face = Q.map(([, , , n]) => (n > 0.6 ? 1 : 0));
  // how broad it lies there: thin over an edge and down the face, widest where it met the next step, and how far it has gone sideways
  const broad = Q.map(([, , s], j) => { const e = edges.filter((v) => v <= s).at(-1); return face[j] ? 0.86 : e === undefined ? 1.15 : 0.9 + 0.5 * exp(-(((s - e - 0.42) / 0.2) ** 2)); });
  const M = runs.map(([o, w, end], i) => ({ o, w, end, p: seed * 2.7 + i * 1.9 })), mid = (m, s) => m.o * (0.84 + 0.2 * smooth(0, 4, s)) + 0.34 * (value(s * 1.1 + m.p, m.p) - 0.5) * smooth(0, 0.8, s), W = max(...M.map((m) => abs(m.o) + m.w * 2)) + 0.5, cols = Math.ceil((2 * W) / 0.045);
  const lies = (d, s, j) => { let k = -1; for (const m of M) { if (s > m.end + 0.3) continue; const w = m.w * broad[j] * (0.75 + 0.5 * value(s * 1.7 + m.p, m.p * 3)) * (1 + 0.25 * smooth(m.end - 0.5, m.end - 0.1, s)), o = hypot(d - mid(m, s), max(0, s - m.end + w, w * 0.8 + 0.5 * value(m.p * 7, 3) - s)); k = join(k, w - o); } return k + 0.2 * (value(d * 2.1 + seed * 5, s * 1.4) - 0.5) + (face[j] ? 0.2 * (value(d * 3.1, seed + s * 0.5) - 0.42) : 0); };
  const F = [], g = sheet(cols, Q.length - 1, (_, __, i, j) => { const q = Q[j], d = (i / cols) * 2 * W - W, f = lies(d, q[2], j), h = body(f, d, q[2]), t = 0.012 + 0.04 * h, a = a0 + d / max(2, q[0]); F.push([sin(a) * q[3], q[4], cos(a) * q[3], h]); return [sin(a) * (q[0] + q[3] * t), q[1] + q[4] * t, cos(a) * (q[0] + q[3] * t), f, face[j] ? 2.3 : 1]; }, { flip: true }), H = g.attributes.heat, I = []; fuller(g, (P) => F.forEach(([u, v, w, h], i) => { P[i * 3] += u * h * 0.07; P[i * 3 + 1] += v * h * 0.07; P[i * 3 + 2] += w * h * 0.07; }));
  for (let i = 0; i < g.index.count; i += 3) { const t = [0, 1, 2].map((k) => g.index.getX(i + k)); if (max(...t.map((k) => H.getX(k))) > -0.16) I.push(...t); } g.setIndex(I); B.add('film', g, [x, y, z], { size: 2, tone: [1, 0.94, 0.82] });
  // what hangs from each edge where a stream went over it: no two alike, and none at most places
  const R = rng(seed * 313 + 9); STEPS.r.toReversed().forEach((r, n) => { const h = TOP - n * STEPS.h; for (const m of M) { if (edges[n] > m.end - 0.15) continue; for (let j = 0, N = 1 + R() * 1.6; j < N; j++) { const d = mid(m, edges[n]) + (R() - 0.5) * m.w * 1.1, l = R() < 0.3 ? STEPS.h - 0.03 : 0.07 + 0.15 * R(), t = 0.014 + 0.02 * R() + 0.03 * m.w, full = l > 0.25, a = a0 + d / r;
    B.add('wax', strand([0, 0.2, 0.5, 0.8, 0.93, 1].map((v) => { const q = r + 0.035 + 0.02 * v, b = a + 0.006 * sin(v * 4 + j); return [sin(b) * q, h + 0.008 - l * v, cos(b) * q]; }), (v) => t * (v > 0.98 ? (full ? 1.7 : 0.2) : 1.5 - 1.1 * v + (v > 0.7 ? 0.4 : 0)) * 1.7, 0.3, 6), [x, y, z], { size: 2, tone: 1.9 }); } } });
}
// The great candle is what the whole choir is about. Like all else it opens where it hides the hero, but no wider than
// he is, and its head is not taken off as that of a pier is
let uncut;
function standing(c, build) {
  const K = craft(c), n = c.w.g.children.length; build(K); K.mesh(); if (c.w.fit) return;
  if (!uncut) { const m = wax(), { onBeforeCompile } = m; uncut = m.clone(); uncut.userData.keep = true; uncut.onBeforeCompile = (s, r) => { onBeforeCompile.call(uncut, s, r); s.uniforms.thin = { value: 0 }; const v = new T.Vector3(); s.uniforms.hole = { get value() { return v.set(1.002, min(hole.value.y, 0.88), hole.value.z); } }; }; uncut.customProgramCacheKey = () => 'hall wax stands'; }
  for (const m of c.w.g.children.slice(n)) if (m.name === 'wax') m.material = uncut;
}
export function altar(c, S, X, B, [x, z], y) {
  const { fit } = c.w, bronze = SEAT + y + TOP, R = X.R;
  STEPS.r.forEach((r, i) => course(S, x, y + i * STEPS.h, z, max(0.1, r - 1.15), r, STEPS.h, [30, 26, 23, 19][i], { tone: 0.6 - 0.02 * i, seed: i + 2, nose: 0.07 })); course(S, x, y + TOP - 0.28, z, 2.3, 3.1, 0.286, 13, { tone: 0.55, seed: 9, nose: 0.01, wear: 0.004 }); course(S, x, y + TOP - 0.28, z, 0.2, 2.3, 0.292, 9, { tone: 0.62, seed: 11, nose: 0.01, wear: 0.004, turn: 0.3 }); S.part('paving', () => S.add(new T.CylinderGeometry(3.2, 3.2, TOP - 0.1, 40), [x, y + TOP / 2 - 0.05, z], { tone: 0.4 })); c.mark('rose', x, z, 6.1, { y: y + TOP + 0.012, yaw: 0.2 });
  if (fit) note(fit, [-1.2, 0, -1.2], [1.2, 2, 1.2], new T.Matrix4().elements, [x, y + TOP, z], { what: 'lotus' }); lotus(B, x, y + TOP, z); standing(c, (K) => candle(K, x, bronze, z, { foot: 0.34, cool: 0.3, reach: 0.95, runs: 23, hot: 0.36, deep: 1.75 }));
  // the bowl is full of it, and between the petals it hangs over
  const lobe = (a) => (0.5 - 0.5 * cos(a * 10)) ** 1.6 * (0.55 + 0.45 * sin(a * 3 + 1)); B.add('wax', sheet(160, 22, (u, v) => { const a = u * TAU, k = 0.7 + 0.78 * v + 0.08 * lobe(a) * smooth(0.55, 1, v); return [sin(a) * k, 0.3 - 0.1 * smooth(0, 0.5, v) + 0.16 * lobe(a) * smooth(0.6, 0.9, v) - 0.12 * smooth(0.9, 1, v) + 0.02 * sin(a * 7 + v * 5), cos(a) * k, 0.34 - 0.2 * v]; }, { round: true, flip: true }), [x, bronze, z], { size: 2 });
  // the wax comes down the steps in front in one broad run from under two heaps of candles, and only one side of it got as far as the floor; a smaller one
  // went over the left side, and what is behind stopped on the first steps. [at, seed, strands, half as broad, each, how far on one side, on the other]
  const FALLS = [[-0.06, 1, 11, 2.35, 0.36, 5.9, 2.7], [-1.34, 5, 5, 0.85, 0.3, 3.9, 2.4], [1.36, 3, 4, 0.7, 0.28, 2.0, 2.6], [2.5, 4, 4, 0.7, 0.28, 1.9, 2.5]];
  for (const [a, seed, n, half, w, far, short] of FALLS) cascade(B, x, y, z, { a, seed, runs: Array.from({ length: n }, (_, i) => { const u = ((i + 0.3 + 0.4 * hash(i, seed)) / n) * 2 - 1, t = smooth(-0.55, 0.75, u); return [u * half, w * (0.75 + 0.5 * hash(seed * 3, i + 5)), (far + (short - far) * t) * (seed === 1 && (i === 2 || i === 3) ? 1 : 0.72 + 0.34 * hash(i * 7, seed + 2))]; }) });
  const way = (a, d, b = 0) => [x + sin(a) * d + cos(a) * b, z + cos(a) * d - sin(a) * b], r0 = STEPS.r[0];
  stream(B, [[0.15, 0.1], [1.2, -0.1], [2.3, 0.5], [3.5, 0.4], [4.7, 1.2], [6.4, 1.1]].map(([d, b]) => way(-0.34, r0 + d, b)), y, { wide: 0.5, seed: 3, tone: [1, 0.9, 0.74] });
  // the candles that people have stood round it: thick ones first, in the wax of all the others
  for (const [a, n] of [[-0.44, 9], [0.5, 8], [1.36, 8], [2.35, 6], [-1.34, 9], [-2.3, 6]]) { const px = x + sin(a) * 3.55, pz = z + cos(a) * 3.55, T0 = y + TOP; bank(X, px, T0 - 0.03, pz, 1.7, 1.1, 0.34, 0, { yaw: a }); c.solid(px, pz, 1.05, 0.72, a, { y: T0, h: 1.6 }); const put = []; for (let i = 0; i < n * 5 && put.length < n; i++) { const u = R(-0.72, 0.72), v = R(-0.36, 0.36), big = put.length < 2, r = big ? R(0.14, 0.2) : R(0.07, 0.12), q = [px + cos(a) * u + sin(a) * v, pz - sin(a) * u + cos(a) * v, r]; if (put.some((p) => hypot(p[0] - q[0], p[1] - q[1]) < p[2] + r + 0.05)) continue; put.push(q); X.candle(q[0], T0 + 0.1 + 0.16 * (1 - (u / 0.8) ** 2), q[1], r, big ? R(0.95, 1.45) : r * R(2.6, 6), { on: 'wax', cool: 0.12 }); } }
  // its flame, and the light of it on everything round it
  const top = bronze + 3.6; (c.w.wicks ??= []).push([x + 0.02, top + 0.16, z + 0.02, 1.55]); c.w.halos.push([x, top + 0.9, z, 3.6, 0xc07a38], [x, top - 0.4, z, 6, 0x8a4818], [x, top + 0.9, z, 1.3, 0xffd898]); c.w.lamps.push([x, top + 0.7, z + 0.4, 10, y, 0xffb765, 27], [x, y + 3.2, z + 3.4, 1.0, y, 0xffb060, 9]);
}
// Wax that ran over a floor and set there, as thick as a hand. L: strokes, [[x, z], ...] with how wide they are (metres to each side, or a function of
// 0 to 1). Where strokes meet they run together. Its rim is round and full, a later flow lies on the first one, and its skin was pushed into ropes that
// bend the way it went
const hash = (x, y) => { const v = sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }, value = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
export function pour(B, y, L, { seed = 1, thick = 0.14, tone = 1, far, heat = 0.03, film = false, step = film ? 0.07 : 0.08 } = {}) {
  if (B.fit) return; const S = L.map(({ P, w, k }) => { const f = P.length > 1 ? curve(P) : () => P[0], n = P.length > 1 ? 7 * P.length : 1; let d = 0; return Array.from({ length: n + 1 }, (_, i) => [...f(i / n), typeof w === 'function' ? w(i / n) : w, typeof k === 'function' ? k(i / n) : (k ?? min(1, 0.35 + (typeof w === 'function' ? w(i / n) : w)))]).map((q, i, A) => { if (i) d += hypot(q[0] - A[i - 1][0], q[1] - A[i - 1][1]); return [q[0], q[1], q[2], d, q[3]]; }); }), all = S.flat(), wide = max(...all.map((q) => q[2])) * 1.5, x0 = min(...all.map((q) => q[0])) - wide, z0 = min(...all.map((q) => q[1])) - wide, nx = Math.ceil((max(...all.map((q) => q[0])) + wide - x0) / step), nz = Math.ceil((max(...all.map((q) => q[1])) + wide - z0) / step);
  const uneven = (x, z) => 0.66 * (value(x * 0.9 + seed * 7, z * 0.9) - 0.5) + 0.5 * (value(x * 2.2, z * 2.2 + seed * 5) - 0.5) + 0.12 * (value(x * 5.3 + seed, z * 5.3) - 0.5);
  // how deep a place lies in the wax (1 the middle, 0 its edge), how far along the stroke, and how far to one side in metres
  const lies = (x, z) => { let k = -1, s_ = 0, e = 0, w = 1; for (const s of S) for (let i = 0; i < s.length - 1; i++) { const [a, b, w0, d0] = s[i], [c, d, w1, d1] = s[i + 1]; if (abs(x - a) > wide + 1 || abs(z - b) > wide + 1) continue; const u = c - a, v = d - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))), o = hypot(x - a - u * t, z - b - v * t), f = 1 - o / (w0 + (w1 - w0) * t); if (f > k) { k = f; s_ = d0 + (d1 - d0) * t; e = o; w = w0 + (w1 - w0) * t; } } return [k + uneven(x, z), s_, e, w]; };
  // and for a film how far inside its edge
  const thin = (x, z) => { let k = -1, broad = 0.1; for (const s of S) for (let i = 0; i < max(1, s.length - 1); i++) { const [a, b, w0] = s[i], [c, d, w1] = s[i + 1] ?? s[i]; if (abs(x - a) > wide + 1 || abs(z - b) > wide + 1) continue; const u = c - a, v = d - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))), w = w0 + (w1 - w0) * t, e = w - hypot(x - a - u * t, z - b - v * t); if (e > k) broad = w; k = join(k, e); } return k + min(1, 0.2 + broad * 1.6) * (0.34 * (value(x * 0.9 + seed * 7, z * 0.9) - 0.5) + 0.26 * (value(x * 2.3, z * 2.3 + seed * 5) - 0.5)); };
  const pos = [], hot = [], K = [], F = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    if (film) { const x = x0 + i * step, z = z0 + j * step, k = thin(x, z); pos.push(x, 0.01 + 0.035 * body(k, x, z), z); hot.push(k); K.push(1); F.push(k + 0.18); continue; }
    const x = x0 + i * step, z = z0 + j * step, [f, s, e, w] = lies(x, z), m = f * w, inner = f - 0.42 + 0.5 * (value(x * 1.4 + 31, z * 1.4 + seed) - 0.5), rope = sin(s * 7.5 - e * e * 5.5 + 3.4 * value(x * 1.1, z * 1.1 + 4)) * smooth(0.12, 0.45, f) * (0.45 + 0.55 * value(x * 0.6 + 8, z * 0.6)), h = f <= 0 ? max(-0.06, m * 0.9) : thick * (0.66 * smooth(-0.05, 0.2, m) ** 0.8 * (1 - 0.2 * smooth(0.25, 0.6, f)) + 0.5 * smooth(0, 0.16, inner * w) + 0.2 * rope);
    pos.push(x, h, z); F.push(f); hot.push(heat * smooth(0, 0.5, f)); K.push((0.5 + 0.34 * smooth(0, 0.2, m) + 0.2 * rope - 0.12 * smooth(0.3, 0.7, f) + 0.2 * smooth(0, 0.12, inner * w)) * (far ? 1 - 0.5 * smooth(far[2], far[3], hypot(x - far[0], z - far[1])) : 1));
  }
  const I = [], N = nz + 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * N + j, b = a + N; if (max(F[a], F[b], F[a + 1], F[b + 1]) < 0) continue; I.push(a, b + 1, b, a, a + 1, b + 1); } if (!I.length) return;
  const g = new T.BufferGeometry(); for (const [k, A, q] of [['position', pos, 3], ['heat', hot, 1], ['tone', K, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(A, q)); g.setIndex(I); film ? fuller(g, (P) => { for (let i = 1; i < P.length; i += 3) P[i] *= 3; }) : g.computeVertexNormals(); B.add(film ? 'film' : 'wax', g, [0, y, 0], { size: 2.6, tone });
}
// a pool with a heavy middle (rx by rz metres), or a stream along the places in P. A stream is broad where it starts and uneven on its way; now and
// then it parts and leaves a strip of stone bare, thin fingers leave it, and it ends in them
const COLD = [0.8, 0.74, 0.69];
export const drift = (B, x, y, z, rx, rz, { yaw = 0, tone = COLD, ...more } = {}) => { more.film ??= (more.thick ?? 0) < 0.2; if (more.film) y += 0.05; const long = max(rx, rz), w = min(rx, rz) * 0.92, a = rx > rz ? [cos(yaw), -sin(yaw)] : [sin(yaw), cos(yaw)], d = long - w, s = more.seed ?? 1; pour(B, y, [{ P: [[x - a[0] * d, z - a[1] * d], [x + a[0] * d, z + a[1] * d]], w: more.film ? w * 0.8 : w }, ...(more.film ? Array.from({ length: 5 }, (_, i) => finger([x + a[0] * d * (hash(i, s) * 2 - 1), z + a[1] * d * (hash(i, s) * 2 - 1)], (i + hash(s, i)) / 5 * TAU, w * (1.1 + 0.9 * hash(i + 3, s)), w * (0.24 + 0.2 * hash(i, s + 4)), i + s)) : [])], { tone, thick: 0.1, ...more }); };
// A tongue from a place, towards a (0 is +z), l long and w wide where it leaves: it wanders, and ends round
const finger = ([x, z], a, l, w, seed) => { const P = [[x, z]]; let b = a; for (let i = 0; i < 4; i++) { b += (hash(i, seed + 0.5) - 0.5) * 0.9; P.push([P[i][0] + (sin(b) * l) / 4, P[i][1] + (cos(b) * l) / 4]); } return { P, w: (t) => w * (1 - 0.4 * t) * (0.85 + 0.3 * value(t * 4 + seed, seed)) + 0.05 }; };
export const stream = (B, P, y, { wide = 1.1, tone = COLD, seed = 1, ...more } = {}) => {
  const f = curve(P), n = P.length - 1, at = (t, o = 0) => { const [a, b] = f(t), [c, d] = f(min(1, t + 0.02)), [e, g] = f(max(0, t - 0.02)), l = hypot(c - e, d - g) || 1; return [a - ((d - g) / l) * o, b + ((c - e) / l) * o, atan2(c - e, d - g)]; }, N = n * 3, off = (t, q) => wide * 1.5 * (value(t * n * 0.9 + q * 9, seed + q) - 0.5) * smooth(0, 0.12, t);
  const strands = [[1, 0, 1, 0.72], [2, 0.08, 0.66, 0.5]].map(([q, t0, t1, w]) => ({ P: Array.from({ length: N + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / N; return at(t, off(t, q)).slice(0, 2); }), w: (t) => wide * w * (0.55 + 0.9 * value(t * n * 1.3 + seed * 3, q * 5)) * (1 - 0.35 * smooth(0.6, 1, t)) * (1 + 0.4 * (1 - smooth(0, 0.15, t))) + 0.06 }));
  const fingers = Array.from({ length: n + 2 }, (_, i) => { const t = min(0.97, (i + hash(i, seed)) / (n + 1)), s = hash(i, seed + 3) < 0.5 ? -1 : 1, [a, b, yaw] = at(t, off(t, 1)); return finger([a, b], yaw + s * (0.3 + 0.4 * hash(seed, i)), wide * (1.3 + 1.3 * hash(i * 3, seed)), wide * (0.4 + 0.25 * hash(i, seed + 7)), i + seed * 5); });
  const drops = Array.from({ length: n }, (_, i) => ({ P: [at((i + hash(i, 2)) / n, (hash(seed, i * 3) - 0.5) * wide * 4).slice(0, 2)], w: 0.09 + 0.1 * hash(i, seed) ** 2 }));
  pour(B, y + 0.05, [...strands, ...fingers, ...drops], { tone, seed, thick: 0.06, film: true, ...more });
};
// Wax that ran in over a floor from the heaps of candles at its edge. Of all the places round p (a shape of the plan) it takes the few where most candles burn
// and no two alike: a thick foot along the edge, a long tongue or two and short ones, all of them frayed. n: how many; r: how wide the foot, y: the floor;
// keep: where there must be none. Gives back where they are
export function weep(c, p, y, n, { r = 1.5, keep = () => false, seed = 1, apart = 0.6, far = 40, tone = [0.84, 0.77, 0.69], reach = 1.7 } = {}) {
  if (c.w.fit) return []; const ok = (a, b) => c.lay.shapeOf(a, b) && abs(c.lay.ground(a, b) + 0.05 - y) < 0.07 && !keep(a, b), wicks = c.w.wicks ?? [], L = [];
  for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, u = sin(a), v = cos(a); let d = 6; while (d < far && ok(p.x + u * d, p.z + v * d)) d += 0.15; if (d >= far) continue; d -= 0.25; const q = [p.x + u * d, p.z + v * d]; L.push({ a, d, q, score: wicks.reduce((s, [x, h, z]) => { const e = hypot(x - q[0], z - q[1]); return s + (h > y && h < y + 5 ? exp(-((e / 1.5) ** 2)) : 0); }, 0) * (1 - 0.4 * v) }); } // rather on the far side, where the camera sees it
  const near = (a, b) => abs(((((a - b) % TAU) + TAU + PI) % TAU) - PI), put = []; for (const o of L.sort((a, b) => b.score - a.score)) { if (put.length === n || o.score < 0.8) break; if (put.some((q) => near(q.a, o.a) < apart)) continue; put.push(o); }
  const B = craft(c); put.forEach(({ a, q }, i) => { const k = r * [1.3, 0.8, 1.05, 0.65][i % 4], s = seed * 11 + i * 3, t = [cos(a), -sin(a)], into = a + PI, S = [], lay = (o) => { const P = []; for (const e of o.P) { if (!ok(...e)) break; P.push(e); } if (P.length > 1) S.push({ ...o, P }); };
    const foot = (u, v = 0) => [q[0] + t[0] * u - sin(a) * v, q[1] + t[1] * u - cos(a) * v], m = 5; S.push({ P: Array.from({ length: m }, (_, j) => foot(((j / (m - 1)) * 2 - 1) * k * 1.15, 0.12 * k * hash(j, s))), w: (w) => k * (0.22 + 0.42 * sin(w * PI) * (0.7 + 0.5 * value(w * 5, s))) });
    for (let j = 0; j < 6; j++) { const long = j === 3 ? 1.9 : j === 1 || j === 4 ? 1.15 : 0.45 + 0.5 * hash(j, s), u = ((j + hash(s, j)) / 6) * 2 - 1, l = finger(foot(u * k), into - u * 0.7, k * long * reach, k * (long > 1 ? 0.36 : 0.26), s + j); lay(l); if (long > 1) if (ok(...l.P[2])) lay(finger(l.P[2], into + (hash(2, s + j) < 0.5 ? -1 : 1) * 0.9, k * 0.9, k * 0.22, s + j * 5)); }
    for (let j = 0; j < 4; j++) { const e = foot((hash(j, s + 1) * 2 - 1) * k * 1.5, k * (0.8 + 2.4 * hash(s, j + 2))); if (ok(...e)) S.push({ P: [e], w: 0.1 + 0.16 * hash(j, s + 4) ** 2 }); }
    pour(B, y, S, { seed: s, tone, film: true }); c.w.lamps.push([q[0], y + 1.1, q[1], 0.9, y - 0.05, 0xffb060, 6.5]); }); B.mesh(); return put.map(({ q, a, score }) => ({ x: q[0], z: q[1], a, score }));
}
