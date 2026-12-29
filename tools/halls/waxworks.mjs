// The waxworks (stages/02): the two long walls of the hall in two storeys, the double staircase with a gallery at its far end, the ribs of the vault, the troughs that
// carry the wax and what has run down a column and a pier. They stand in one place only, so all are made in the metres of the hall: north is -z.
import { MeshoptSimplifier } from 'meshoptimizer';
import { PI, TAU, abs, cos, hypot, max, min, mix, sin, unit } from '../propkit.mjs';
import { SQUARE, both, clamp, ease, plate, rivet, round, socket, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond as laid, grime, slab as cut, stack as pile } from '../props_lamps9.mjs';
import { BZ, D, IR, WD } from '../props_halls1.mjs';

const { sqrt, atan2 } = Math, o = { reach: 1, deep: 0.35, rays: 10, origin: 'base', ground: false };
// These are large and stand far off: great stones, few of them, and edges only where a stone is thick enough to show one
const bond = (g, { h = 0.66, len = 1.2, ...q }) => laid(g, { h: h * 1.12, len: len * 1.2, ...q });
const stack = (g, a, b, y0, y1, { h = 0.8, len = 1.2, ...q } = {}) => pile(g, a, b, y0, y1, { h: h * 1.25, len: len * 1.4, ...q });
const slab = (g, p, s, q = {}) => cut(g, p, s, { bevel: min(...s) < 0.45 && !q.bevel ? 0 : 0.05, ...q, ...(q.cuts ? { cuts: max(1, Math.round(q.cuts * 0.55)) } : {}) });
const mould = (g, [x, y, z], [w, d], steps) => { for (const [e, h] of steps) { slab(g, [x, y + h / 2, z], [w + 2 * e, h, d + 2 * e]); y += h; } };
// all that is made in work gets a colour of its own
const hued = (g, k, work) => { const n = g.c.length; work(); for (let i = n; i < g.c.length; i++) g.c[i] *= k[(i - n) % 3]; };
const iron = { ...IR, c: 0.5 }, dark = { ...IR, c: 0.32 }, wood = { ...WD, c: 0.5 };
// a round shaft in few drums, under a flared head cut with leaves
const post = (g, [x, y, z], r, h, { n = 9, k = 3, foot = true, head = r * 3 } = {}) => g.at({ p: [x, y, z] }, () => {
  const a = foot ? r * 1.5 : 0, b = h - head, L = (b - a) / k; if (foot) g.lathe([[r * 1.6, 0], [r * 1.6, a * 0.4], [r * 1.25, a * 0.55], [r * 1.4, a * 0.75], [r, a]], { n, ...D, T: 1.4 });
  if (n < 12) times(k, (i) => g.at({ p: [0, a + i * L, 0] }, () => g.lathe([[r * 0.97, 0], [r, 0.04], [r * 0.985, L]], { n, ...D, T: 2.4, c: g.R(0.86, 1.03) })));
  else { g.lathe([[r * 0.965, a], [r * 0.965, b]], { n: 16, ...D, T: 2, c: 0.4 }); times(k, (i) => { const j = 0.012, q = r * g.R(0.985, 1.008), e = min(0.05, L * 0.05); g.at({ p: [g.R(-0.012, 0.012), a + i * L, g.R(-0.012, 0.012)], r: [0, g.R(TAU), 0] }, () => { g.lathe([[q * 0.95, j], [q * 0.985, j + e * 0.35], [q, j + e], [q * 0.994, L * 0.5], [q, L - j - e], [q * 0.982, L - j - e * 0.3], [q * 0.95, L - j]], { n, ...D, T: 1.5, c: g.R(0.88, 1.02), ripple: 0.006 }); }); }); }
  if (n < 12) { g.lathe([[r, b], [r * 1.2, b + head * 0.1], [r * 1.02, b + head * 0.18], [r * 1.22, b + head * 0.48], [r * 1.62, b + head * 0.8]], { n: n + (n % 2), ripple: 0.13, ...D, T: 1 }); g.box([0, h - head * 0.1, 0], [r * 3.4, head * 0.2, r * 3.4], { ...D, bevel: 0.03, T: 2 }); return; }
  // a ring, a bell with two rows of leaves that curl over, scrolls under the corners of the slab
  const u = head / 1.5, R = r / 0.6, at = (q, y) => [0, b + y * u, q * R]; g.lathe([[r, b - 0.02], [r * 1.16, b + 0.02 * u], [r * 1.2, b + 0.08 * u], [r * 1.14, b + 0.14 * u], [r * 0.98, b + 0.17 * u], [r * 1.0, b + 0.5 * u], [r * 1.12, b + 0.9 * u], [r * 1.36, b + 1.2 * u], [r * 1.42, b + 1.24 * u]], { n: 16, ...D, T: 1, c: 0.62 });
  const leaf = (a, w, P) => g.at({ r: [0, a, 0] }, () => sweep(g, P.map(([q, y]) => at(q, y)), [[-w / 2 * R, 0], [0, 0.035 * R], [w / 2 * R, 0], [0, -0.045 * R]], { ...D, up: [1, 0, 0], T: 1, c: 1.12 }));
  times(8, (i) => leaf((i / 8) * TAU, 0.34, [[0.56, 0.16], [0.62, 0.36], [0.68, 0.52], [0.8, 0.6], [0.84, 0.52]])); times(8, (i) => leaf(((i + 0.5) / 8) * TAU, 0.3, [[0.56, 0.3], [0.64, 0.62], [0.72, 0.82], [0.88, 0.9], [0.92, 0.8]]));
  times(8, (i) => { const k = i % 2 ? 1.06 : 0.86; g.at({ r: [0, (i / 8) * TAU, 0] }, () => g.tube([[0.6, 0.66], [0.72 * k, 1.0], [0.95 * k, 1.18], [1.08 * k, 1.06], [0.99 * k, 0.94], [0.9 * k, 1.02], [0.96 * k, 1.07]].map(([q, y]) => at(q, y)), 0.055 * R, { n: 4, ...D, T: 1, c: 1.05 })); });
  g.box([0, h - head * 0.08, 0], [r * 3.1, head * 0.16, r * 3.1], { ...D, bevel: 0.03, T: 2 });
});
const LEDGE = 12.2, LOW = 6.3, HIGH = 16.3, TOP = 21.7;

/* ---------- walls: x along them, their face at z = 0, looking to +z ---------- */
// One storey. cells: [from, to, middle of the arch, half its width, where it springs]; without an arch only the first two
function storey(g, y0, y1, cells, { Z = 1.7, ring = 0.55, h = 0.66, len = 1.2, back = false, n = 13, c = 1 } = {}) {
  const spans = (y) => { const out = []; for (const [a, b, m, w, s] of cells) { if (m === undefined) { out.push([a, b]); continue; } const k = y < s ? w : y - s < w + ring - 0.06 ? sqrt((w + ring - 0.06) ** 2 - (y - s) ** 2) : 0; if (k) out.push([a, m - k], [m + k, b]); else out.push([a, b]); } return out.reduce((L, q) => { const p = L.at(-1); if (p && q[0] - p[1] < 0.01) p[1] = q[1]; else L.push([...q]); return L; }, []).filter(([a, b]) => b - a > 0.16); };
  bond(g, { y0, y1, h, len, wild: 0.03, lo: 0.8 * c, hi: c, spans, at: (x, y) => [[x, y, 0], [0, 0, 1]] });
  if (back) bond(g, { y0, y1, h: h * 1.3, len: len * 1.4, wild: 0.03, spans, at: (x, y) => [[x, y, -Z], [0, 0, -1]] });
  for (const [a, b, m, w, s] of cells) {
    if (m === undefined) { g.box([(a + b) / 2, (y0 + y1) / 2, -Z / 2], [b - a, y1 - y0, Z - 0.09], { ...D, T: 7, bevel: 0, c: 0.5 }); continue; }
    for (const [p, q] of [[a, m - w], [m + w, b]]) if (q - p > 0.1) g.box([(p + q) / 2, (y0 + s) / 2, -Z / 2], [q - p - 0.06, s - y0, Z - 0.09], { ...D, T: 7, bevel: 0, c: 0.5 });
    plate(g, [...times(13, (k) => { const [x, y, u, v] = round(w, s)(k / 12); return [m + x + u * 0.3, y + v * 0.3]; }), [b, s], [b, y1], [a, y1], [a, s]], -Z + 0.05, -0.05, { ...D, T: 6, bevel: 0, c: 0.5 });
    both((e) => bond(g, { y0, y1: s, h, len: Z * 0.8, spans: () => [[-Z, 0]], at: (u, y) => [[m + e * w, y, u], [-e, 0, 0]] }));
    const way = (k) => (t) => { const [x, y, u, v] = round(w, s)(t); return [m + x + u * k, y + v * k, u, v]; };
    voussoirs(g, way(0), n, ring, -Z - (back ? 0.08 : -0.1), 0.1, { ...D, segs: 1, bevel: Z > 1 ? 0.04 : 0, gap: 0.014, wild: 0.015, T: 2.6, c: 1.02 * (c < 0.5 ? 0.5 : 1) });
    for (const [k, q, z, dim = 1] of [[ring + 0.06, 0.16, 0.13], [ring * 0.48, 0.09, 0.13], [ring * 0.24, 0.05, 0.105, 0.3], [ring * 0.8, 0.05, 0.105, 0.3]].slice(0, Z < 0.7 && n < 12 ? 2 : 4)) sweep(g, times(13, (i) => { const [x, y] = way(k)(i / 12); return [x, y, z]; }), SQUARE(q, 0.16), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c: 1.04 * dim * (c < 0.5 ? 0.5 : 1) });
    if (n > 11) for (const [k, q] of [[0.035, 0.07], [ring * 0.62, 0.055]]) g.tube(times(15, (i) => { const [x, y] = way(k)(i / 14); return [x, y, 0.13]; }), q, { n: 6, ...D, T: 1.6, c: c < 0.5 ? 0.5 : 0.98 });
  }
}
// What carries an arch, each a model of its own, its middle at x = 0: low, one thick shaft on a plinth in front of the corner; high, a pair of thin ones, before and behind
const low = (g) => { slab(g, [0, 0.35, -0.02], [1.24, 0.7, 1.24]); slab(g, [0, 0.75, -0.02], [1.08, 0.14, 1.08]); post(g, [0, 0.8, -0.02], 0.42, LOW - 1.12, { n: 16, k: 4, head: 0.84 }); slab(g, [0, LOW - 0.16, -0.14], [1.4, 0.3, 1.8]); slab(g, [0, LOW - 0.37, -0.16], [1.22, 0.14, 1.62]); };
const pair = (g) => { const h = HIGH - LEDGE; for (const z of [-0.26, -1.4]) { slab(g, [0, 0.16, z], [0.62, 0.32, 0.62]); post(g, [0, 0.3, z], 0.29, h - 0.62, { n: 12, k: 1, head: 0.8 }); } slab(g, [0, h - 0.16, -0.8], [1.0, 0.32, 2.12]); slab(g, [0, h - 0.38, -0.82], [0.82, 0.12, 1.94]); };
// the ledge between the storeys, and the course under the vault
const ledge = (g, a, b, { z = 0, back = 1.7 } = {}) => { const m = (a + b) / 2, L = b - a, k = max(1, Math.round(L / 1.9)); slab(g, [m, LEDGE - 0.16, z - back / 2 + 0.2], [L, 0.32, back + 0.44], { cuts: k }); slab(g, [m, LEDGE - 0.42, z + 0.1], [L, 0.26, 0.56], { cuts: k }); slab(g, [m, LEDGE - 1.16, z + 0.08], [L, 0.2, 0.34], { cuts: k }); slab(g, [m, LEDGE - 1.34, z + 0.04], [L, 0.16, 0.2], { cuts: k }); };
const course = (g, a, b, y = TOP, z = 0) => { const m = (a + b) / 2, L = b - a, k = max(1, Math.round(L / 2.2)); slab(g, [m, y + 0.15, z + 0.1], [L, 0.3, 0.4], { cuts: k }); slab(g, [m, y + 0.4, z + 0.16], [L, 0.22, 0.62], { cuts: k }); };
// the great shaft on a pier, from the floor to the first capital, and the bundle over it that goes up into the vault
const giant = (g, { r = 0.56, z = 0.5, top = HIGH } = {}) => {
  slab(g, [0, 0.45, z - 0.1], [1.9, 0.9, 1.7]); slab(g, [0, 0.98, z - 0.1], [1.66, 0.18, 1.5]); post(g, [0, 1.05, z], r, top - 1.35, { n: 20, k: 11, head: 1.0 }); mould(g, [0, top - 0.34, z - 0.35], [1.5, 1.7], [[0, 0.16], [0.14, 0.22]]);
  for (const e of [-1, 1]) stack(g, [e * 0.62, -0.02], [0.5, 0.5], 1, top - 0.3, { h: 0.9, len: 1, sides: '+z' + (e > 0 ? '+x' : '-x') });
  for (const [a, b, q] of [[-0.42, 0.3, 0.2], [0, 0.52, 0.25], [0.42, 0.3, 0.2]]) post(g, [a, top + 0.02, b], q, TOP + 0.9 - top, { n: 9, foot: false, head: 0.7 }); mould(g, [0, TOP + 0.7, 0.25], [1.5, 1.1], [[0, 0.18], [0.2, 0.26]]);
};
const smut = (g, k = 0.2) => grime(g, ([x, y, z]) => (y < 0.7 ? 0.22 : 0) + k * clamp((y - 13) / 9) + 0.16 * clamp(sin(x * 1.7 + z * 1.3) * sin(y * 0.9 + z * 0.4)));

/* ---------- the wall at the left ---------- */
const west = (g) => {
  g.at({ p: [-19, 0, 0], r: [0, PI / 2, 0] }, () => { // u = -z
    const L = [[-13.6, -6.2, -9.6, 2.9, LOW], [-6.2, 3.5, -1.55, 3.55, LOW], [3.5, 17, 12.6, 3.1, LOW], [17, 34.6, 27.6, 3.4, LOW]], U = [[-13.6, -6.3, -10.2, 2.5, HIGH], [-6.3, 4.3, -1.3, 3.3, HIGH], [4.3, 17, 10.4, 3.2, HIGH], [17, 34.6, 25.8, 3.5, HIGH]];
    storey(g, 0, LEDGE - 0.3, L, { Z: 0.42 }); storey(g, LEDGE, TOP, U, { h: 0.74, len: 1.35 }); for (const [m, w] of [[-9.6, 2.9], [-1.55, 3.55], [12.6, 3.1], [27.6, 3.4]]) { const way = (k) => (t) => { const [x, y, u, v] = round(w - 0.02, LOW)(t); return [m + x + u * k, y + v * k, u, v]; }; voussoirs(g, way(-0.3), 13, 0.42, -1.3, -0.4, { ...D, segs: 1, bevel: 0.05, T: 2.4, c: 0.95 }); sweep(g, times(13, (i) => { const [x, y] = way(-0.3)(i / 12); return [x, y, -0.36]; }), SQUARE(0.12, 0.12), { ...D, up: [0, 0, 1], cap: false, T: 2.4 }); } for (const [m, d] of [[-9.6, 2.7], [-1.55, 3.3], [12.6, 2.9]]) for (const e of [-1, 1]) { const x = m + e * d; slab(g, [x, 0.4, -0.55], [0.86, 0.8, 0.8]); post(g, [x, 0.75, -0.55], 0.28, LOW - 1.05, { n: 12, k: 4, head: 0.8 }); slab(g, [x, LOW - 0.16, -0.5], [1.0, 0.3, 0.9]); } storey(g, TOP + 0.5, 24, [[-13.6, 34.6]], { h: 0.9, len: 1.9, c: 0.8 });
   
    ledge(g, -13.6, 34.6); course(g, -13.6, 34.6);
    // what is dark behind the arches
    for (const [a, b, y0, y1, z] of [[3.4, 36, 0, 11.6, -4.6], [-13.6, 36, LEDGE, 23, -4.4]]) g.box([(a + b) / 2, (y0 + y1) / 2, z], [b - a, y1 - y0, 0.3], { ...D, T: 5, bevel: 0, c: 0.6 });
    g.box([11, LEDGE - 0.35, -3], [49, 0.3, 3.2], { ...D, T: 5, bevel: 0, c: 0.4 }); g.box([11, 23, -3], [49, 0.3, 3.2], { ...D, T: 5, bevel: 0, c: 0.3 });
  });
  g.at({ p: [-19, 0, -34.6], r: [0, atan2(12.4, 1.7), 0] }, () => { const U = [[0, 7.9, 4, 2.4, HIGH], [7.9, 12.5, 10.5, 1.4, HIGH]]; storey(g, 0, LEDGE - 0.3, [[0, 12.5]], { h: 0.9, len: 1.8 }); storey(g, LEDGE, TOP, U, { h: 0.9, len: 1.7, n: 11 }); storey(g, TOP + 0.5, 24, [[0, 12.5]], { h: 0.9, len: 1.9, c: 0.8 }); ledge(g, 0, 12.5); course(g, 0, 12.5); g.box([6, 17, -4], [12, 10, 0.3], { ...D, T: 5, bevel: 0, c: 0.34 }); });
  g.at({ p: [-23.02, 0, 0], r: [0, PI / 2, 0] }, () => { storey(g, 0, 6.4, [[-5.0, 0.6, -2.2, 2.2, 3.5]], { Z: 0.8, back: true, h: 0.6, len: 1.0, n: 13 }); both((e) => slab(g, [-2.2 + e * 2.5, 3.4, -0.3], [0.9, 0.22, 1.1])); });
  smut(g);
};

/* ---------- the arcade at the right, open to the night ---------- */
const COL = [14.7, -10.6];
const outer = [-6.1, 2.85, 10.5, 18.4];
const east = (g) => {
  g.at({ p: [15, 0, 0], r: [0, -PI / 2, 0] }, () => { // u = z
    const S = { back: true }, L = [[-1.7, 9.42, 5.28, 2.75, LOW], [9.42, 18.7, 13.55, 3.05, LOW]], U = [[-1.7, 9.42, 5.5, 2.85, HIGH], [9.42, 18.7, 13.85, 3.0, HIGH]];
    storey(g, 0, LEDGE - 0.3, L, { ...S, Z: 0.95 }); storey(g, LEDGE, TOP, U, { ...S, h: 0.74, len: 1.35 });
    // over the column nothing stands between the floor and the vault but two wide arches
    storey(g, HIGH - 0.1, TOP, [[-10.6, -1.7, -5.55, 3.72, HIGH - 0.1], [-22.8, -10.6, -16.2, 4.2, HIGH - 0.1]], { ...S, h: 0.74, len: 1.35, ring: 0.8, n: 15 });
    const N = [[-33.5, -22.8, -28.2, 3.0, HIGH], [-40.5, -33.5, -37, 2.2, HIGH], [-47, -40.5, -43.8, 2.0, HIGH]]; storey(g, 0, LEDGE - 0.3, [[-33.5, -22.8, -28.2, 3.0, LOW], [-47, -33.5]], { h: 0.8, len: 1.5 }); storey(g, LEDGE, TOP, N, { h: 0.85, len: 1.6, n: 11 }); storey(g, TOP + 0.5, 24, [[-47, 18.7]], { h: 0.9, len: 1.9, c: 0.8 });
    stack(g, [-21.9, -0.85], [2.6, 1.7], 0, LEDGE - 0.3, { h: 0.7, len: 1.2 }); stack(g, [-22.2, -0.85], [1.9, 1.7], LEDGE, HIGH - 0.4, { h: 0.7, len: 1.2 }); slab(g, [0.2, HIGH - 0.2, -0.8], [4, 0.34, 2.2], { cuts: 2 }); stack(g, [-1.3, -0.85], [0.9, 1.7], LEDGE, HIGH - 0.3, { h: 0.7 });
    ledge(g, -1.7, 18.7); ledge(g, -47, -20.6); course(g, -47, 18.7);
    // a bracket in the vault where no pier stands
    for (const x of [-10.6]) { for (const [y, w, d] of [[22.3, 1.9, 1.2], [21.9, 1.6, 0.95], [21.4, 1.2, 0.7], [20.8, 0.8, 0.45]]) slab(g, [x, y, d / 2], [w, 0.46, d]); }
    // its rail, between the piers and out along the edge
  hued(g, [0.62, 0.64, 0.7], () => { for (const [a, b] of [[-4.75, 1.5], [4.2, 9.15], [11.85, 17.05]]) rails(g, [b, 0, -5.8], [a, 0, -5.8], { h: 1.2 }); rails(g, [-6.6, 0, -5.8], [-12.2, 0, -5.8], { h: 1.2 }); rails(g, [-13.4, 0, -5.9], [-19.6, 0, -7], { h: 1.2 }); newel(g, -12.8, 0, -5.8, 1.6, 0.95); });
  // the way outside: its vault and the row of piers towards the clouds
    g.box([8.9, 10.7, -3.9], [20.2, 0.4, 7], { ...D, T: 4, bevel: 0, c: 0.4 });
    for (let i = 1; i < 4; i++) voussoirs(g, (t) => { const [x, y, u, v] = round(2.95, LOW + 0.05)(t); return [(outer[i - 1] + outer[i]) / 2 + x, y, u, v]; }, 11, 0.6, -6.2, -4.7, { ...D, segs: 1, bevel: 0, T: 2.6, c: 0.85 });
    g.at({ p: [0, 0, -6.2] }, () => storey(g, LOW + 0.05, 11.6, [1, 2, 3].map((i) => [outer[i - 1], outer[i], (outer[i - 1] + outer[i]) / 2, 2.95, LOW + 0.05]), { Z: 0.6, h: 0.8, len: 1.4, ring: 0.6, back: true, n: 11, c: 0.8 }));
    for (const x of outer) { slab(g, [x, 0.5, -5.4], [2.1, 1.0, 1.9]); slab(g, [x, 1.08, -5.4], [1.8, 0.18, 1.7]); stack(g, [x, -5.4], [1.3, 1.5], 1, LOW - 0.3, { h: 0.8, len: 1.2 }); slab(g, [x, LOW - 0.14, -5.4], [2.3, 0.32, 2.2]); slab(g, [x, LOW - 0.36, -5.4], [2.0, 0.14, 1.9]); }
    for (const x of [9.42, 18.3]) sweep(g, times(11, (i) => { const [a, y] = round(1.75, LOW)(i / 10); return [x, y, -3.05 + a]; }), SQUARE(0.8, 0.6), { ...D, up: [1, 0, 0], cap: false, T: 2.4, c: 0.7 });
  });
  // the column that stands alone
  hued(g, [0.92, 1.0, 1.1], () => g.at({ p: [COL[0], 0, COL[1]] }, () => { slab(g, [0, 0.45, 0], [2.6, 0.9, 2.6]); g.lathe([[1.24, 0.9], [1.24, 1.0], [1.12, 1.04], [1.14, 1.16], [1.0, 1.22], [1.02, 1.32], [0.92, 1.42]], { n: 26, ...D, T: 1.4 }); post(g, [0, 1.1, 0], 0.84, 14.7, { foot: false, n: 22, k: 9, head: 2.1 }); mould(g, [0, 15.72, 0], [2.7, 2.7], [[0.05, 0.16], [0.2, 0.26]]); }));
  // a wall that ran out from the third pier, broken off
  g.at({ p: [0, 0, -20.2] }, () => {
    storey(g, 0, LEDGE - 0.9, [[14.6, 23.3, 17.55, 2.7, 5.9]], { Z: 1.3, ring: 0.5, back: true, h: 0.62, len: 1.0 }); slab(g, [18.9, LEDGE - 0.72, -0.5], [8.7, 0.34, 1.9], { cuts: 4 }); slab(g, [18.8, LEDGE - 1.0, -0.4], [8.5, 0.2, 1.5], { cuts: 3 }); slab(g, [18.8, LEDGE - 1.7, 0.06], [8.5, 0.18, 0.3], { cuts: 3 });
    for (let i = 0; i < 19; i++) { const y = 0.32 + i * 0.63, end = 25.1 - 1.5 * clamp((y - 4) / 8) + 0.3 * sin(i * 1.3) + g.R(-0.3, 0.25); let x = 23.1; while (x < end) { const n = min(g.R(0.45, 1.05), end - x + 0.12), last = x + n >= end; g.at({ p: [x + n / 2, y, -0.65 + g.R(-0.03, 0.03)], r: last ? [g.R(-0.04, 0.04), g.R(-0.1, 0.1), g.R(-0.05, 0.05)] : [0, g.R(-0.02, 0.02), 0] }, () => slab(g, [0, last ? g.R(-0.05, 0) : 0, 0], [n - 0.012, last ? g.R(0.5, 0.61) : 0.618, 1.35 + g.R(-0.08, 0.08)], { bevel: last ? g.R(0.06, 0.12) : 0.035, c: g.R(0.74, 0.95) })); x += n; } g.box([(23.1 + end) / 2 - 0.15, y, -0.65], [end - 23.1 - 0.3, 0.64, 1.1], { ...D, T: 2, bevel: 0, c: 0.4 }); }
    for (const [x, y] of [[23.6, 12.0], [24.3, 12.0], [24.0, 12.5]]) slab(g, [x, y, -0.6], [g.R(0.7, 1.2), 0.5, 1.2], { bevel: 0.1 });
    // where the arcade has lost its corner
    for (let i = 0; i < 15; i++) { const y = 6.4 + (i % 8) * 0.62, x = 14.55 + 0.35 * sin(i * 2.3) + (i > 7 ? 0.5 : 0); g.at({ p: [x, y, 0.35 + 0.25 * sin(i * 1.7)], r: [g.R(-0.07, 0.07), g.R(-0.25, 0.25), g.R(-0.08, 0.08)] }, () => slab(g, [0, 0, 0], [g.R(0.7, 1.05), g.R(0.55, 0.66), g.R(0.8, 1.1)], { bevel: 0.1, c: g.R(0.6, 0.85) })); }
  });
  // the buttress behind it
  hued(g, [0.6, 0.53, 0.47], () => { for (const [x, z] of [[20.1, -26.0], [21.6, -26.3]]) { slab(g, [x, 0.45, z], [1.2, 0.9, 1.2]); post(g, [x, 0.85, z], 0.4, 6.2, { n: 12, head: 0.9 }); } slab(g, [20.8, 7.2, -26.3], [2.8, 0.36, 1.9]); }); stack(g, [20.8, -26.3], [2.0, 1.8], 7.3, 15.4, { h: 0.6, len: 1.0 }); mould(g, [20.8, 15.4, -26.3], [2.0, 1.8], [[0.1, 0.2], [0.24, 0.2]]); stack(g, [20.6, -26.4], [1.7, 1.6], 15.8, 20.8, { h: 0.9, len: 1.3 }); mould(g, [20.6, 20.8, -26.4], [1.7, 1.6], [[0.2, 0.24], [0.06, 0.4]]); stack(g, [20.5, -26.5], [1.2, 1.3], 21.4, 28.6, { h: 0.9, len: 1.1 });
  smut(g, 0.12);
};

/* ---------- the far end: stairs, landing, gallery ---------- */
const UP = 2.9, SIDE = 5, GAL = 10;
// a solid slope with a coping, from a to b along z or x; h: how high it stands over the line from its foot to its head
const parapet = (g, [x0, y0, z0], [x1, y1, z1], { w = 0.6, h = 1.05, down = 0.6 } = {}) => { const along = abs(x1 - x0) > abs(z1 - z0); g.at(along ? {} : { r: [0, PI / 2, 0] }, () => { const [a, b, c] = along ? [x0, x1, z0] : [-z0, -z1, x0]; plate(g, [[a, y0 - down], [b, y1 - down], [b, y1 + h - 0.16], [a, y0 + h - 0.16]], c - w / 2, c + w / 2, { ...D, T: 3, bevel: 0.03, c: 0.9 }); plate(g, [[a, y0 + h - 0.18], [b, y1 + h - 0.18], [b, y1 + h + 0.06], [a, y0 + h + 0.06]], c - w / 2 - 0.12, c + w / 2 + 0.12, { ...D, T: 3, bevel: 0.05 }); }); };
const TURN = [[0.1, 0], [0.055, 0.09], [0.125, 0.27], [0.05, 0.53], [0.09, 0.64]], baluster = (g, x, y, z, h) => g.at({ p: [x, y, z], s: [1.25, h / 0.64, 1.25] }, () => g.lathe(TURN, { n: 5, ...D, T: 0.9, c: g.R(0.86, 1) }));
const rails = (g, a, b, { h = 1.15 } = {}) => { const L = hypot(b[0] - a[0], b[2] - a[2]), n = max(2, Math.round(L / 0.52)), at = (t, y = 0) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t], up = [0, 1, 0]; times(n, (i) => { const p = at((i + 0.5) / n, 0.14); baluster(g, ...p, h - 0.34); }); sweep(g, [at(0, h - 0.1), at(1, h - 0.1)], SQUARE(0.42, 0.22), { ...D, up, T: 3 }); sweep(g, [at(0, 0.07), at(1, 0.07)], SQUARE(0.44, 0.2), { ...D, up, T: 3, c: 0.95 }); };
const newel = (g, x, y, z, h = 1.75, w = 0.84) => { slab(g, [x, y + 0.16, z], [w + 0.22, 0.32, w + 0.22]); slab(g, [x, y + h / 2, z], [w, h - 0.3, w]); for (const q of [1]) slab(g, [x, y + h / 2, z + q * w / 2], [w * 0.62, h * 0.5, 0.06], { c: 0.7 }); mould(g, [x, y + h - 0.24, z], [w, w], [[0.06, 0.08], [0.16, 0.14], [0.02, 0.1]]); };
const steps = (g, x0, x1, z0, y0, n, rise, run, { deep = 0, k = 3 } = {}) => times(n, (i) => { const y = y0 + i * rise, z = z0 - (i + 0.5) * run - deep / 2, h = min(0.075, rise * 0.4); g.box([(x0 + x1) / 2, y + (rise - h) / 2, z - 0.05], [x1 - x0, rise - h, run + deep], { ...D, T: 7, bevel: 0, c: 0.42 }); slab(g, [(x0 + x1) / 2, y + rise - h / 2, z], [x1 - x0, h, run + 0.1 + deep], { cuts: k, T: 6, skip: '-y-z', c: g.R(0.8, 0.9) }); });
const stairs = (g) => {
  steps(g, -4.0, 2.4, -20.35, 0, 13, UP / 13, 0.462); both((s) => { const x = s < 0 ? -4.35 : 2.75; newel(g, x, 0, -20.3, 2.05, 0.86); parapet(g, [x, 0.7, -20.7], [x, UP + 0.55, -26.3], { w: 0.62, down: 1.8 }); stack(g, [x, -23.6], [0.6, 5.6], 0, 0.8, { sides: '+x-x', h: 0.7 }); newel(g, s < 0 ? -4.55 : 2.95, UP, -26.65, 1.75, 0.9); });
  // walls under the stairs that go to either side: their face is at z = -26.5
  const foot = (x) => (x < -4.6 ? UP + clamp((-4.7 - x) / 4.6) * 2.1 : UP + clamp((x - 3.1) / 4.6) * 2.1), Q = [9.9, 1.35, 1.9], hole = (y, x) => (abs(x - Q[0]) < (y < Q[2] ? Q[1] : sqrt(max(0, (Q[1] + 0.35) ** 2 - (y - Q[2]) ** 2))) && y < Q[2] + Q[1] + 0.35);
  for (const [a, b] of [[-18.6, -4.4], [2.8, 14.9]]) { bond(g, { y0: 0, y1: SIDE - 0.3, h: 0.5, len: 0.95, wild: 0.025, spans: (y) => { const out = []; let from = null; for (let x = a; x <= b; x += 0.06) { const on = foot(x) - 0.25 > y && !(a > 0 && hole(y, x)); if (on && from === null) from = x; if (!on && from !== null) { out.push([from, x]); from = null; } } if (from !== null) out.push([from, b]); return out.filter(([p, q]) => q - p > 0.2); }, at: (x, y) => [[x, y, -26.5], [0, 0, 1]] }); }
  plate(g, [[-18.6, 0], [-4.4, 0], [-4.4, UP - 0.2], [-9.3, SIDE - 0.2], [-18.6, SIDE - 0.2]], -27, -26.56, { ...D, T: 5, bevel: 0, c: 0.4, noBack: true }); plate(g, [[2.8, 0], [8.4, 0], [8.4, SIDE - 0.2], [7.7, SIDE - 0.2], [2.8, UP - 0.2]], -27, -26.56, { ...D, T: 5, bevel: 0, c: 0.4, noBack: true });
  voussoirs(g, (t) => { const [x, y, u, v] = round(Q[1], Q[2])(t); return [Q[0] + x, y, u, v]; }, 9, 0.38, -27.6, -26.38, { ...D, bevel: 0.03, T: 2 }); both((e) => slab(g, [Q[0] + e * 1.55, 0.95, -27], [0.42, 1.9, 1.3])); g.box([Q[0], 1.6, -28.6], [3.6, 3.4, 0.2], { ...D, T: 3, bevel: 0, c: 0.2 }); slab(g, [Q[0] - 2.35, SIDE / 2, -26.3], [0.8, SIDE, 0.6]);
  both((s) => {
    const n = 9, x0 = s < 0 ? -4.7 : 3.1, X = (t) => x0 + s * 4.6 * t; times(n, (i) => slab(g, [X((i + 0.5) / n), UP + (i + 0.5) * 2.1 / n - 0.1, -28.75], [4.6 / n + 0.06, 2.1 / n + 0.2, 3.7], { bevel: 0.03, T: 3, c: g.R(0.9, 1.04) }));
    sweep(g, [[X(0), UP - 0.05, -26.5], [X(1), SIDE - 0.05, -26.5]], SQUARE(0.5, 0.32), { ...D, up: [0, 1, 0], T: 3 }); for (const z of [-26.55, -30.9]) rails(g, [X(0.05), UP + 0.15 + 0.1, z], [X(0.96), SIDE + 0.1, z]); newel(g, x0, UP, -30.9, 1.75, 0.85); newel(g, X(1.05), UP - 0.9 + 2.1, -26.6, 2.65, 0.9); newel(g, X(1.05), SIDE, -30.9, 1.6, 0.85); slab(g, [X(1.05), 2, -26.45], [0.9, 4, 0.5], { cuts: 1 });
    // the landing at the side, and its rail
    const a = X(1.0), b = s < 0 ? -18.4 : 14.8; slab(g, [(a + b) / 2, SIDE - 0.14, -26.65], [abs(b - a), 0.32, 0.8], { cuts: 4 }); 
    // the flight that goes on up to the gallery
    const [p, q] = s < 0 ? [-14.2, -9.7] : [8.8, 13.4], inner = s < 0 ? q + 0.3 : p - 0.3, away = s < 0 ? p - 0.3 : q + 0.3, m = 21; steps(g, p, q, -36, SIDE, m, 5 / m, 10.2 / m, { k: 2 });
    g.at({ p: [inner, 0, 0], r: [0, s < 0 ? PI / 2 : -PI / 2, 0] }, () => { const U = (z) => (s < 0 ? -z : z), A = U(-36), B = U(-46.2), at = (u, y) => [[u, y, 0], [0, 0, 1]], lo = min(A, B), hi = max(A, B), line = (u) => SIDE + 5 * clamp((U(-36) - u) / (U(-36) - U(-46.2))); bond(g, { y0: UP, y1: GAL, h: 0.7, len: 1.4, spans: (y) => { let k = lo, j = hi; for (let u = lo; u <= hi; u += 0.05) if (line(u) >= y) { k = u; break; } for (let u = hi; u >= lo; u -= 0.05) if (line(u) >= y) { j = u; break; } return j - k > 0.2 ? [[k, j]] : []; }, at }); });
    for (const x of [inner, away]) { rails(g, [x, SIDE + 0.25, -36.2], [x, GAL + 0.2, -46.2]); newel(g, x, SIDE, -35.8, 1.6, 0.8); newel(g, x, GAL, -46.5, 1.6, 0.8); }
  });
  // the wall of the door, the gallery over it
  const M = -1.62, R = 1.5, SP = 6.35, Z = -37.6; g.at({ p: [0, 0, Z] }, () => {
    storey(g, UP, GAL - 0.4, [[-6.6, 3.0, M, R + 0.62, SP]], { Z: 1.6, ring: 0.42, h: 0.46, len: 0.8 }); const way = (k) => (t) => { const [x, y, u, v] = round(R, SP)(t); return [M + x + u * k, y + v * k, u, v]; }; voussoirs(g, way(0), 13, 0.3, -1.3, -0.5, { ...D, T: 2, segs: 1, bevel: 0, c: 0.8 }); voussoirs(g, way(0.31), 13, 0.3, -1.0, -0.22, { ...D, T: 2, segs: 1, bevel: 0, c: 0.9 });
    both((e) => { for (const [w, z, r] of [[R + 0.12, -0.75, 0.17], [R + 0.45, -0.42, 0.19], [R + 0.85, -0.05, 0.23]]) { slab(g, [M + e * w, UP + 0.3, z], [0.5, 0.6, 0.5]); post(g, [M + e * w, UP + 0.55, z], r, SP - UP - 0.75, { n: 9, head: 0.55 }); } slab(g, [M + e * (R + 0.62), SP - 0.12, -0.5], [1.5, 0.24, 1.6]); });
    for (const [a, b] of [[-6.6, M - 2.3], [M + 2.3, 3.0]]) slab(g, [(a + b) / 2, SP - 0.16, 0.08], [b - a, 0.2, 0.3], { cuts: 2, bevel: 0.04 });
    slab(g, [-1.8, GAL - 0.52, 0.05], [9.6, 0.24, 0.4], { cuts: 5 }); slab(g, [-1.8, GAL - 0.2, 0.0], [9.6, 0.42, 1.1], { cuts: 5 });
    // the two piers and the great arch between them
    for (const [x, w, top] of [[-7.15, 1.35, 20.1], [3.65, 1.45, 19.2]]) { stack(g, [x, -0.6], [w, 1.7], UP - 0.4, GAL - 0.5, { h: 0.5, len: 0.8 }); mould(g, [x, GAL - 0.6, -0.5], [w, 1.8], [[0.1, 0.2], [0.2, 0.3]]); slab(g, [x, GAL + 0.55, -0.4], [w + 0.1, 1.1, 1.7]); mould(g, [x, GAL + 1.05, -0.4], [w + 0.1, 1.7], [[0.08, 0.12], [0.16, 0.14]]); stack(g, [x, -0.7], [w - 0.15, 1.5], GAL + 1.3, top - 1.5, { h: 0.5, len: 0.85 }); mould(g, [x, top - 1.5, -0.7], [w - 0.15, 1.5], [[0.05, 0.3], [0.14, 0.5], [0.26, 0.4], [0.4, 0.3]]);
      const e = x < 0 ? 1 : -1; post(g, [x + e * (w / 2 + 0.3), GAL + 0.1, -0.7], 0.3, top - GAL - 0.4, { n: 12, head: 1.0 }); slab(g, [x + e * (w / 2 + 0.3), top - 0.15, -0.7], [1, 0.3, 1.4]); }
    storey(g, 19.6, 31.5, [[-7.9, 4.4, M - 0.1, 4.5, 19.75]], { Z: 1.4, ring: 0.8, h: 0.95, len: 1.9, n: 17, c: 0.45 });
  });
  // the sides of that bay, and the end wall with an arch over the head of either stair
  for (const [x, e] of [[-7.8, -1], [4.35, 1]]) g.at({ p: [x, 0, 0], r: [0, e * PI / 2, 0] }, () => { const [a, b] = e > 0 ? [38, 47] : [-47, -38]; storey(g, GAL, 31.5, [[a, b]], { Z: 0.6, h: 1.0, len: 2.1, c: 0.8 }); });
  g.at({ p: [0, 0, -47] }, () => {
    const W = [[-17.4, -7.8, -11.2, 3.05, 16.2]], E = [[4.4, 15, 9.8, 3.05, 16.7]]; for (const [C, m, w, s] of [[W, -11.2, 3.05, 16.2], [E, 9.8, 3.05, 16.7]]) { storey(g, GAL - 0.2, 20.8, C, { Z: 1.4, h: 0.85, len: 1.6, n: 13, c: 0.92 }); storey(g, 21.4, 31.5, [C[0].slice(0, 2)], { Z: 1, h: 1.0, len: 2.1, c: 0.8 }); course(g, C[0][0], C[0][1], 20.8); both((e) => { for (const [d, z] of [[0.05, -0.3], [0.7, 0.1]]) post(g, [m + e * (w + d), GAL, z], 0.27, s - GAL - 0.3, { n: 9, head: 0.8 }); slab(g, [m + e * (w + 0.4), s - 0.16, -0.4], [1.7, 0.32, 1.7]); }); }
    // the apse behind the gallery
    storey(g, GAL, 26, [[-7.7, 4.3, -1.6, 3.7, 17.4]], { Z: 1.3, h: 1.0, len: 1.9, n: 15, c: 0.8 }); g.box([-1.6, 16, -3.6], [9, 13, 0.2], { ...D, T: 5, bevel: 0, c: 0.3 }); for (const e of [-1, 0, 1]) g.tube(times(8, (i) => { const a = (i / 7) * PI / 2; return [-1.6 + e * 3.3 * cos(a), 14 + 6.2 * sin(a), -3.3 + 2.0 * sin(a)]; }), 0.16, { n: 5, ...D, c: 0.55 }); 
    both((e) => { if (e < 9) return; sweep(g, times(9, (i) => { const a = (i / 8) * 1.35; return [-1.6 + e * 4.4 * cos(a), 18.4 + 5.2 * sin(a), 0.4 + 7.6 * sin(a) * 0.9]; }), SQUARE(0.34, 0.4), { ...D, up: [0, 1, 0], T: 3, c: 0.8 }); });
    // smaller arches farther in, on either side
    g.at({ p: [0, 0, -4.2] }, () => storey(g, GAL - 0.2, 19.5, [[-18.6, -14, -15.9, 1.3, 14.4], [-14, -8.2, -11.4, 1.7, 14.4]], { Z: 0.6, ring: 0.45, h: 0.8, len: 1.3, n: 11, c: 0.95 })); g.at({ p: [0, 0, -16.9] }, () => storey(g, GAL - 0.2, 22.5, [[4.6, 9.4, 7.0, 1.6, 15], [9.4, 14.2, 11.8, 1.6, 15], [14.2, 19.2, 16.7, 1.6, 15]], { Z: 0.5, ring: 0.45, h: 0.8, len: 1.3, n: 11, c: 0.95 })); for (const m of [7, 11.8, 16.7]) both((e) => { slab(g, [m + e * 1.85, GAL + 0.3, -16.65], [0.8, 0.6, 0.7]); post(g, [m + e * 1.85, GAL + 0.55, -16.6], 0.25, 4.2, { n: 12, head: 0.7 }); slab(g, [m + e * 1.85, 14.9, -16.7], [0.95, 0.26, 0.8]); });
    slab(g, [-1.6, GAL + 0.6, 2.4], [2.6, 1.2, 1.1]); slab(g, [-1.6, GAL + 1.28, 2.4], [2.9, 0.16, 1.3]);
  });
  smut(g, 0.1);
};
// The vault rests on the walls at y = 22.4 and is 10 m high in the middle. arc(t, z): a place on it
const arc = (t, z) => { const a = PI * (1 - t); return [-2 + 17 * cos(a), 22.4 + 10 * sin(a), z]; };
const ribs = (g) => {
  const R = (P, w = 0.62, d = 0.8, c = 0.85) => sweep(g, P, [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d * 0.1], [w * 0.22, -d / 2], [-w * 0.22, -d / 2], [-w / 2, -d * 0.1]], { ...D, up: [0, 1, 0.001], T: 3, cap: false, c }), Z = [0.7, -10.6, -22.8, -33.4, -47], n = 18;
  for (const z of Z) R(times(n + 1, (i) => arc(0.01 + 0.98 * i / n, z)), 0.8, 0.8, 0.6);
  for (let i = 1; i < Z.length; i++) { const [a, b] = [Z[i - 1], Z[i]]; both((s) => R(times(n + 1, (k) => arc(0.01 + 0.98 * k / n, s > 0 ? a + (b - a) * k / n : b + (a - b) * k / n)), 0.42, 0.5, 0.5)); both((s) => R(times(9, (k) => { const t = k / 8; return arc(s > 0 ? t * 0.5 : 1 - t * 0.5, a + (b - a) * (0.5 + (s > 0 ? 0.0 : 0)) + 0); }), 0.3, 0.36, 0.45)); }
  R([arc(0.5, 1.2), arc(0.5, -47)], 0.45, 0.5, 0.5); // along the crown
};

/* ---------- from outside: the hall's wall over the mould room, and what is left of that room's roof ---------- */
const outside = (g) => {
  g.at({ p: [-23.95, 0, 0], r: [0, -PI / 2, 0] }, () => { // u = z
    const B = [-34.6, -25, -15.4, -5.8, 3.9, 13.7], cells = times(5, (i) => [B[i], B[i + 1], (B[i] + B[i + 1]) / 2, 2.5, 16.8]);
    storey(g, 11.5, 22.4, cells, { Z: 0.36, h: 0.95, len: 1.9, n: 11, c: 0.8 }); storey(g, -1.2, 11.5, [[-34.6, -3.9]], { Z: 0.36, h: 1.05, len: 2.2, c: 0.72 }); storey(g, 22.6, 24, [[-34.6, 13.7]], { Z: 0.36, h: 0.9, len: 1.9, c: 0.75 });
    for (const u of B) { const y0 = u < -4 ? -1.2 : 11.5; stack(g, [u, 0.3], [1.5, 0.9], y0, 19.6, { h: 0.9, len: 1.4, sides: '+z+x-x' }); slab(g, [u, 19.8, 0.24], [1.7, 0.36, 1.0], { bevel: 0.06 }); slab(g, [u, 20.5, 0.1], [1.2, 1.1, 0.6], { bevel: 0.08 }); }
    for (const [y, h, d] of [[11.55, 0.34, 0.46], [22.45, 0.4, 0.6], [24.05, 0.3, 0.8]]) slab(g, [-10.45, y, d / 2 - 0.1], [48.6, h, d], { cuts: 22, bevel: 0.04 });
  });
  g.at({ p: [-21.3, 0, 13.95] }, () => { storey(g, -0.4, 11.5, [[-2.6, 2.3, -0.1, 1.15, 5.6]], { Z: 0.5, h: 0.8, len: 1.3 }); storey(g, 11.5, 24, [[-2.6, 2.3, -0.1, 1.1, 16.6]], { Z: 0.5, h: 0.8, len: 1.3 }); for (const y of [2.8, 14]) g.box([-0.1, y + 3, -0.6], [2.6, y < 9 ? 9 : 8, 0.2], { ...D, T: 4, bevel: 0, c: 0.25 }); for (const [y, h, d] of [[11.55, 0.34, 0.5], [22.45, 0.4, 0.6]]) slab(g, [-0.1, y, d / 2 - 0.1], [5.1, h, d], { cuts: 3, bevel: 0.04 }); });
  stack(g, [-22.9, 19.2], [0.9, 10.6], -7, -0.1, { h: 0.9, len: 1.5, sides: '-x+z' }); stack(g, [-21.1, 24.0], [4.4, 0.6], -7, -0.1, { h: 0.9, len: 1.5, sides: '+z-x' });
  slab(g, [-22.95, 0.08, 19.2], [0.8, 0.2, 10.4], { cuts: 5 }); rails(g, [-22.95, 0.16, 14.6], [-22.95, 0.16, 23.6], { h: 1.2 }); rails(g, [-22.6, 0.16, 23.9], [-19.4, 0.16, 23.9], { h: 1.2 }); newel(g, -22.95, 0, 23.9, 1.7, 0.9); newel(g, -19.0, 0, 23.9, 1.7, 0.9);
  // the wall tops of the mould room are broken: courses that end where they please
  const torn = (n, at, turn, high) => times(n, (i) => { const k = Math.round(high(i / n) + g.R(-0.6, 0.6)); times(max(0, k), (j) => { const [x, z] = at((i + 0.5 + g.R(-0.1, 0.1)) / n); g.at({ p: [x, 10.78 + j * 0.56, z], r: [g.R(-0.03, 0.03), turn + g.R(-0.09, 0.09), g.R(-0.04, 0.04)] }, () => slab(g, [0, 0, 0], [g.R(0.95, 1.3), g.R(0.5, 0.58), g.R(0.6, 0.8)], { bevel: g.R(0.05, 0.11), c: g.R(0.62, 0.95) })); }); });
  torn(14, (t) => [-38.2 + 14.6 * t, -3.6], 0, (t) => 2.6 - 2.4 * t + 1.1 * sin(t * 11)); torn(14, (t) => [-38.3, -3.4 + 15.8 * t], PI / 2, (t) => 2.7 - 3.2 * t + 0.9 * sin(t * 13));
  // rafters that still lean on the north wall, most of them snapped; laths and slates on two or three
  const R0 = [10.7, -3.7], R1 = [14.4, 4.6], up = (x, t, d = 0) => [x, R0[0] + (R1[0] - R0[0]) * t + d * 0.91, R0[1] + (R1[1] - R0[1]) * t - d * 0.41], L = [1, 0.94, 1, 0.62, 0.86, 0.34, 0.5, 0.22];
  L.forEach((q, i) => { const x = -37.4 + i * 1.95; sweep(g, [up(x, -0.04), up(x + 0.03, q * 0.5, -0.03), up(x, q, q < 0.9 ? -0.12 : 0)], SQUARE(0.24, 0.32), { ...wood, c: g.R(0.6, 0.85), up: [0, 1, 0] }); if (q < 0.9) times(3, (h) => sweep(g, [up(x + (h - 1) * 0.07, q - 0.03, -0.1), up(x + (h - 1) * 0.11, q + g.R(0.03, 0.09), -0.16)], SQUARE(0.06, 0.09), { ...wood, c: 1, up: [0, 1, 0] })); });
  sweep(g, [[-38.3, 14.2, 4.7], [-35.5, 14.16, 4.72], [-33.2, 14.0, 4.7]], SQUARE(0.3, 0.42), { ...wood, c: 0.7, up: [0, 1, 0] }); sweep(g, [[-38.2, 10.6, 4.7], [-38.2, 14.1, 4.7]], SQUARE(0.34, 0.34), { ...wood, c: 0.6, up: [1, 0, 0] });
  times(11, (j) => { const t = 0.04 + j * 0.088, end = -37.6 + [9.4, 9.8, 8.1, 7.6, 7.9, 5.6, 5.9, 4.2, 3.6, 3.9, 2.0][j] + g.R(-0.4, 0.4); let x = -37.9; while (x < end) { const w = g.R(0.8, 1.7), a = up(x, t, 0.2), b = up(min(x + w, end + 0.3), t + g.R(-0.004, 0.004), 0.2 + g.R(-0.02, 0.03)); if (g.R() > 0.09) sweep(g, [a, b], SQUARE(0.7, 0.07), { ...wood, c: g.R(0.45, 0.85), up: [0, 0.91, -0.41] }); x += w; } });
  stack(g, [-38.2, 12.7], [1.5, 1.4], -1, 9.7, { h: 0.7, len: 1.0 }); mould(g, [-38.2, 9.7, 12.7], [1.5, 1.4], [[0.06, 0.2], [0.18, 0.24]]); slab(g, [-38.3, 10.4, 12.6], [1.1, 0.6, 1], { bevel: 0.1 });
  times(24, (i) => slab(g, [-21.75, 24.05, -33.6 + i * 2], [4.7, 0.3 + g.R(0, 0.12), 1.97], { bevel: 0, c: g.R(0.5, 0.75) }));
  smut(g, 0.1);
};

/* ---------- iron: two troughs, the wheels their chains run over, a crane ---------- */
// from the lip a up to b, r thick; straps at those places, and the chains go up from them
const trough = (g, a, b, r, straps, hue = [1.7, 1.42, 1.02]) => {
  const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), yaw = atan2(b[0] - a[0], b[2] - a[2]), pitch = Math.asin((b[1] - a[1]) / L);
  hued(g, hue, () => g.at({ p: a, r: [-pitch, yaw, 0] }, () => { // +z from the lip upwards
    const C = (q, y = 0.16) => times(11, (i) => { const t = PI + (i / 10) * PI; return [cos(t) * r * q, sin(t) * r * q * 1.3 + r * y]; }), rust = { tile: 'copper', c: 1.0, T: 1.4 };
    plate(g, [...C(1, 0.28), ...C(0.86, 0.34).reverse()], 0, L, { ...rust, bevel: 0.015 }); for (const z of [0.09, L * 0.17, L * 0.5, L - 0.09]) plate(g, [...C(1.1, 0.34), ...C(0.98, 0.3).reverse()], z - 0.07, z + 0.07, { ...rust, c: 1.25 });
    plate(g, C(0.97, 0.3), L - 0.1, L, { ...rust, c: 0.4 }); both((s) => sweep(g, [[s * r * 0.95, r * 0.36, 0], [s * r * 0.95, r * 0.36, L]], SQUARE(0.16, 0.1), { ...rust, up: [0, 1, 0] }));
    // flat straps, riveted: straight up from the sides to a bar across, with an eye at either end of it
    for (const z of straps) { const P = [[-r * 0.98, r * 2.05], [-r * 1.13, r * 0.9], ...C(1.13, 0.2), [r * 1.13, r * 0.9], [r * 0.98, r * 2.05]].map(([x, y]) => [x, y, z]), Q = { tile: 'bronze', T: 1, c: 0.7 }; sweep(g, P, SQUARE(0.36, 0.06), { ...Q, up: () => [0, 0, 1] }); g.box([0, r * 2.05, z], [r * 2.1, 0.1, 0.36], { ...Q, bevel: 0.015 }); both((s) => { for (const [a, b] of [[1.17, 0.95], [1.17, 0.4], [1.08, 1.7]]) rivet(g, [s * r * a, r * b, z], [s, 0, 0], 0.055, 'iron'); g.tube(times(9, (i) => { const q = (i / 8) * TAU; return [s * r * 0.86 + cos(q) * 0.13, r * 2.05 + 0.2 + sin(q) * 0.18, z]; }), 0.045, { n: 6, ...iron, c: 0.8 }); }); }
  }));
};
const wheel = (g, p, r, yaw, up = 1.6) => g.at({ p, r: [0, yaw, 0] }, () => { const Q = (q, z = 0) => times(21, (i) => { const a = (i / 20) * TAU; return [cos(a) * q, sin(a) * q, z]; }); for (const z of [-0.13, 0.13]) g.tube(Q(r, z), 0.07, { n: 4, ...dark }); g.tube(Q(r * 0.9), 0.11, { n: 4, ...dark }); g.tube(Q(r * 0.24), 0.1, { n: 3, ...dark }); times(6, (i) => { const a = (i / 6) * TAU; g.tube([[0, 0, 0], [cos(a) * r * 0.88, sin(a) * r * 0.88, 0]], 0.065, { n: 4, ...dark }); }); both((s) => g.box([0, up / 2, s * 0.26], [0.26, up + 0.5, 0.08], { ...dark })); g.box([0, up + 0.3, 0], [0.7, 0.3, 0.8], { ...dark }); });
const works = (g) => {
  trough(g, [-9.75, 4.35, -7.9], [-17.6, 6.35, -15.0], 0.86, [3.6, 8.2]); trough(g, [8.19, 4.72, -18.6], [13.9, 5.98, -19.5], 0.62, [1.9, 4.6], [0.95, 0.92, 0.86]);
  // the arm on the wall that the upper end hangs from, and the one on the pier at the right
  g.box([-16.95, 9.6, -14.5], [3.9, 0.3, 0.34], { ...wood, bevel: 0.03 }); sweep(g, [[-18.8, 7.0, -14.5], [-15.9, 9.5, -14.5]], SQUARE(0.26, 0.26), { ...wood, up: [0, 0, 1] }); g.box([-18.7, 8.2, -14.5], [0.3, 3.4, 0.34], { ...wood }); wheel(g, [-15.4, 8.6, -14.5], 0.46, 0.35, 0.7);
  g.box([13.4, 9.1, -19.6], [4.2, 0.26, 0.3], { ...wood, c: 0.6 }); sweep(g, [[15, 6.9, -19.6], [12.6, 9.0, -19.6]], SQUARE(0.24, 0.24), { ...wood, c: 0.6, up: [0, 0, 1] }); wheel(g, [12.5, 8.3, -19.6], 0.34, 0.35, 0.5);
  wheel(g, [-14.8, 18.1, -10.1], 0.76, 0.35, 1.5); wheel(g, [11.2, 23.0, -22.2], 1.15, 0.35, 1.8); g.box([-16.9, 19.9, -10.1], [4.4, 0.4, 0.5], { ...wood }); g.box([13.0, 25.0, -22.2], [4.4, 0.4, 0.5], { ...wood });
  // the crane outside, out of use
  both((s) => sweep(g, [[23.0, 3.4, -20.2 + s * 0.3], [28.8, 5.9, -20.4 + s * 0.12]], SQUARE(0.2, 0.34), { ...D, c: 0.8, up: [0, 1, 0] })); times(6, (i) => { const t = (i + 0.5) / 6; g.box([23 + 5.8 * t, 3.4 + 2.5 * t, -20.3], [0.12, 0.14, 0.6], { ...D, c: 0.7 }); }); wheel(g, [28.8, 5.8, -20.4], 0.34, 0, 0.0); g.tube([[23, 6.0, -20.3], [28.9, 6.2, -20.4]], 0.035, { n: 3, ...iron });
};

/* ---------- what the work is done with ---------- */
const rust = { ...IR, c: 0.95 }, plain = { ...IR, c: 0.36 }, oak = { ...WD, T: 0.8, c: 1 }, IVORY = { tile: 'wax', T: 1.2, c: [0.86, 0.82, 0.72] };
// A pot on its stand over a fire: 3.9 m to the rim, ky squeezes it
const brown = { tile: 'bronze', T: 1.3, c: [0.42, 0.36, 0.31] }, pot = (g, p, k, ky, yaw) => g.at({ p, r: [0, yaw, 0], s: [k, k * ky, k] }, () => {
  g.lathe([[1.9, 2.3], [2.0, 2.31], [2.03, 2.36], [2.0, 2.41], [1.92, 2.42]], { n: 48, ...brown }); g.lathe([[1.66, 1.46], [1.9, 1.46], [1.93, 1.55], [1.9, 1.64], [1.66, 1.64], [1.66, 1.46]], { n: 44, ...brown, c: [0.32, 0.29, 0.27] });
  g.lathe([[1.62, 0], [2.0, 0], [2.0, 0.14], [1.9, 0.2], [1.66, 0.2], [1.6, 0.1]], { n: 36, ...brown, c: [0.3, 0.27, 0.25] }); g.lathe([[0, 0.05], [1.0, 0.09], [1.64, 0.04]], { n: 20, tile: 'ash', T: 1.5, c: 0.5 });
  times(4, (i) => g.at({ r: [0, (i / 4) * TAU + PI / 4, 0] }, () => { sweep(g, [[0, 1.72, 1.74], [0, 1.88, 1.86], [0, 1.8, 1.99], [0, 1.45, 1.99], [0, 0.95, 1.95], [0, 0.5, 2.02], [0, 0.18, 2.2], [0, 0.07, 2.55]], SQUARE(0.36, 0.12), { ...brown, T: 2.2, c: [0.33, 0.31, 0.3], up: [1, 0, 0].reverse() }); }));
  times(4, (i) => g.at({ r: [0, (i / 4) * TAU, 0] }, () => { g.box([0, 3.66, 1.64], [0.24, 0.32, 0.24], { ...brown, bevel: 0.04, c: 1.0 }); g.lathe([[0, 0], [0.12, 0], [0.1, 0.1], [0, 0.12]].map(([a, b]) => [a, 3.74 + b]), { n: 6, ...brown }); g.tube(times(21, (q) => { const a = (q / 20) * TAU; return [sin(a) * 0.36, 3.3 + cos(a) * 0.36, 1.85 - 0.16 * cos(a)]; }), 0.06, { n: 8, ...brown, c: [0.62, 0.54, 0.47] }); }));
  times(9, (i) => { const a = (i / 9) * TAU + g.R(-0.15, 0.15), q = g.R(1.25, 1.55), k = g.R(0.09, 0.14), y = g.R(0.16, 0.24), P = [1, 0.72, 0.42, 0.1].map((t) => [sin(a) * q * t, y + 0.24 * (1 - t), cos(a) * q * t]), hot = [[0.62, 0.42, 0.3], [0.9, 0.5, 0.26], [2.2, 0.8, 0.24]]; times(3, (h) => g.tube([P[h], P[h + 1]], k, { n: 7, tile: 'wood', T: 0.6, c: hot[h], cap: h === 0 })); });
  times(26, (i) => { const a = i * 2.4, q = 0.2 * sqrt(i); g.at({ p: [sin(a) * q, 0.12, cos(a) * q] }, () => g.lathe([[0, 0.1], [0.1, 0.07], [0.15, 0]], { n: 5, tile: 'char', T: 0.6, c: i < 16 ? [3.2, 1.0, 0.3] : [1.2, 0.5, 0.3] })); });
});
const beam = (g, [x, y, z], [L, h, w], c = 1) => { const n = max(1, Math.round(L / 1.1)), u0 = g.R(0, 0.85), flip = g.R() < 0.5, V = (i) => ((i % 2 > 0) !== flip ? 0.97 : 0.03), X = (i) => x - L / 2 + (L * i) / n, b = min(0.02, h * 0.2);
  for (const [P, q, k] of [[(X) => [[X, y + h / 2, z + w / 2 - b], [X, y + h / 2, z - w / 2 + b]], w, 1], [(X) => [[X, y - h / 2, z + w / 2], [X, y + h / 2 - b, z + w / 2]], h, 0.8], [(X) => [[X, y + h / 2 - b, z - w / 2], [X, y - h / 2, z - w / 2]], h, 0.8], [(X) => [[X, y + h / 2 - b, z + w / 2], [X, y + h / 2, z + w / 2 - b]], 0.04, 1.35], [(X) => [[X, y + h / 2, z - w / 2 + b], [X, y + h / 2 - b, z - w / 2]], 0.04, 1.35]]) for (let i = 0; i < n; i++) { const [A, B] = P(X(i)), [D2, C2] = P(X(i + 1)), u1 = u0 + min(0.12, q / 2.6); g.quad([A, D2, C2, B], [g.uv('wood', u0, V(i)), g.uv('wood', u0, V(i + 1)), g.uv('wood', u1, V(i + 1)), g.uv('wood', u1, V(i))], { c: [c * k * 1.12, c * k * 0.94, c * k * 0.78] }); }
  for (const e of [-1, 1]) g.quad([[x + e * L / 2, y - h / 2, z + w / 2], [x + e * L / 2, y - h / 2, z - w / 2], [x + e * L / 2, y + h / 2, z - w / 2], [x + e * L / 2, y + h / 2, z + w / 2]], g.patch('wood', w, h, 0.9), { c: c * 0.9 }); };
const table = (g, x, z, yaw, L, W, h = 1.1, k = 1) => g.at({ p: [x, 0, z], r: [0, yaw, 0] }, () => {
  const n = W > 2 ? 6 : 4; times(n, (i) => beam(g, [g.R(-0.04, 0.04), h - 0.07, (i + 0.5 - n / 2) * W / n], [L + g.R(-0.05, 0.05), 0.14, W / n - 0.034], k * g.R(0.85, 1.4)));
  both((s) => { both((t) => g.box([s * (L / 2 - 0.3), (h - 0.14) / 2, t * (W / 2 - 0.18)], [0.24, h - 0.14, 0.24], { ...oak, bevel: 0.03, c: k * 0.85 })); beam(g, [0, h - 0.25, s * (W / 2 - 0.16)], [L - 0.5, 0.2, 0.1], k); beam(g, [0, 0.3, s * (W / 2 - 0.18)], [L - 0.5, 0.15, 0.12], k); g.box([s * (L / 2 - 0.3), 0.42, 0], [0.12, 0.15, W - 0.4], { ...oak, c: k * 0.8, bevel: 0.02 }); });
});
// a block to cast in: ribs down its sides, holes in its top
const block = (g, x, y, z, yaw, L, W, h, n, m, { round: disc = false, rods = 0, c = 1.5 } = {}) => g.at({ p: [x, y, z], r: [0, yaw, 0] }, () => {
  const Q = { tile: 'worn', T: 1.5 }, dark = { tile: 'iron', T: 1, c: 0.1, bevel: 0 }, k = c * 0.36, top = h > 0.5 ? 0.17 : 0.13, flat = h < 0.4, A = L + 0.1, B = W + 0.1;
  if (flat) { g.box([0, (h - top) / 2 + 0.01, 0], [L - 0.1, h - top + 0.04, W - 0.1], { tile: 'iron', T: 1.2, c: k * 0.8, bevel: 0.03 }); }
  else {
    g.box([0, h / 2 - 0.04, 0], [L - 0.24, h - 0.16, W - 0.24], { ...dark, c: 0.14 }); g.box([0, 0.06, 0], [L + 0.08, 0.13, W + 0.08], { ...Q, c: k * 0.85, bevel: 0.035 });
    // thick half-round ribs down its sides, worn and none quite like the next
    const rib = (a, b, w, t) => g.at({ p: [a, 0.1, b], r: [0, t, g.R(-0.012, 0.012)] }, () => { const q = g.R(0.86, 1.05); g.lathe([[w, 0], [w * 1.02, 0.05], [w * 0.92 * q, (h - top) * 0.45], [w * 0.98, h - top - 0.1], [w * 1.03, h - top - 0.06]], { n: 9, ...Q, c: k * g.R(0.8, 1.12), T: 1.1 }); }), N = max(3, Math.round(L / 0.36)), M = max(2, Math.round(W / 0.38));
    times(N, (i) => both((e) => rib(((i + 0.5) / N - 0.5) * (L - 0.04), e * (W / 2 - 0.11), L / N * 0.4, 0))); times(M, (i) => both((e) => rib(e * (L / 2 - 0.11), ((i + 0.5) / M - 0.5) * (W - 0.04), W / M * 0.4, PI / 2)));
  }
  const a = A / (n + 0.16), b = B / (m + 0.16), y0 = h - top / 2, T = flat ? { tile: 'iron', T: 1.3 } : Q, bar = flat ? 0.34 : 0.36; // what the bars of its lid leave open is the holes
  if (disc) { g.box([0, y0, 0], [A, top, B], { ...T, c: k, bevel: 0.035 }); times(n, (i) => times(m, (j) => g.at({ p: [(i + 0.5 - n / 2) * a, h, (j + 0.5 - m / 2) * b] }, () => { const q = min(a, b); g.lathe([[0, 0.005], [q * 0.32, 0.005]], { n: 16, ...dark, c: 0.05 }); g.lathe([[q * 0.31, 0.004], [q * 0.34, 0.016], [q * 0.39, 0.014], [q * 0.42, 0]], { n: 16, ...T, c: k * 1.15 }); if (i * 3 + j < rods * 2 && (i * 3 + j) % 2 === 0) { g.tube([[0, -0.1, 0], [0.02, 0.2, 0.01], [0.05, 0.42, 0]], 0.03, { n: 6, tile: 'wood', T: 0.6, c: 0.55 }); g.tube([[0.047, 0.38, 0], [0.056, 0.46, 0]], 0.042, { n: 6, tile: 'wood', T: 0.6, c: 0.7, cap: true }); } }))); }
  else {
    times(n + 1, (i) => g.box([(i - n / 2) * a, y0, 0], [a * bar, top, B - 0.02], { ...T, c: k * g.R(0.9, 1.08), bevel: 0.03 })); times(m + 1, (j) => g.box([0, y0 - 0.006, (j - m / 2) * b], [A - 0.02, top, b * bar], { ...T, c: k * g.R(0.9, 1.08), bevel: 0.03 }));
    if (flat) times(n, (i) => times(m, (j) => { const X = (i + 0.5 - n / 2) * a, Z = (j + 0.5 - m / 2) * b, w = a * (1 - bar) / 2 + 0.01, d = b * (1 - bar) / 2 + 0.01, w1 = w * 0.72, d1 = d * 0.72, y1 = h - 0.02, y2 = h - top + 0.01, U = g.patch('iron', w, d, 1); for (const [P, e] of [[[[-w, y1, d], [w, y1, d], [w1, y2, d1], [-w1, y2, d1]], 0.4], [[[w, y1, -d], [-w, y1, -d], [-w1, y2, -d1], [w1, y2, -d1]], 0.9], [[[w, y1, d], [w, y1, -d], [w1, y2, -d1], [w1, y2, d1]], 0.55], [[[-w, y1, -d], [-w, y1, d], [-w1, y2, d1], [-w1, y2, -d1]], 0.7], [[[-w1, y2, d1], [w1, y2, d1], [w1, y2, -d1], [-w1, y2, -d1]], 0.45]]) g.quad(P.map(([p, q, r]) => [X + p, q, Z + r]), U, { c: k * e }); }));
    else g.box([0, h - top - 0.04, 0], [A - 0.16, 0.02, B - 0.16], { ...dark, c: 0.05 });
  }
});
const cask = (g, x, y, z, r, h, k = 1, open = false) => g.at({ p: [x, y, z], r: [0, g.R(TAU), 0] }, () => {
  const n = 15, q = (t) => r * (0.82 + 0.72 * t * (1 - t)), W = 1.72 * PI * r / n; // staves with a dark joint between them, held by broad hoops
  g.lathe([[r * 0.78, 0.02], [r * 0.93, h * 0.5], [r * 0.76, h * 0.96]], { n: 15, tile: 'wood', T: 1, c: 0.12 }); times(n, (i) => g.at({ r: [0, (i / n) * TAU, 0] }, () => { const H = h * (open ? g.R(0.95, 1.04) : 1), c = k * g.R(0.8, 1.2), u0 = g.R(0, 0.88), v0 = g.R(0, 0.25), Uv = (u, t) => g.uv('wood', u0 + u * min(0.1, W / 2.6), v0 + t * min(0.75, H / 1.3)); for (let j = 0; j < 5; j++) { const [a, b] = [j / 5, (j + 1) / 5], w = (t) => W * (q(t) / r) / 2 * 0.93, P = (t, s, d = 0) => [s * w(t), t * H, q(t) - d]; g.quad([P(a, -1, 0.012), P(a, 0), P(b, 0), P(b, -1, 0.012)], [Uv(0, a), Uv(0.5, a), Uv(0.5, b), Uv(0, b)], { c: c * 0.92 }); g.quad([P(a, 0), P(a, 1, 0.012), P(b, 1, 0.012), P(b, 0)], [Uv(0.5, a), Uv(1, a), Uv(1, b), Uv(0.5, b)], { c }); } g.box([0, H - 0.02, q(1) - 0.035], [W * 0.78, 0.05, 0.07], { tile: 'wood', T: 0.9, c: c * 1.1, bevel: 0.01 }); }));
  for (const t of [0.09, 0.3, 0.7, 0.9]) { const e = q(t) + 0.008, w = min(0.055, h * 0.045); g.lathe([[e - 0.01, t * h - w], [e + 0.022, t * h - w], [e + 0.026, t * h], [e + 0.022, t * h + w], [e - 0.01, t * h + w]], { n: 20, tile: 'iron', T: 1, c: 0.7 }); } g.lathe([[r * 0.8, h * (open ? 0.7 : 0.94)], [0, h * (open ? 0.7 : 0.94)]], { n: 14, tile: 'wood', T: 1, c: k * (open ? 0.25 : 0.7) });
});
// stone as it comes from the quarry, hewn round by use: w, h, d
const boulder = (g, [x, y, z], [w, h, d], yaw, seed, c = 0.6, tris = 700, b = 0.09) => g.at({ p: [x, y, z], r: [0, yaw, 0] }, () => { const f = (X, Y, Z) => { const n = b / 0.09 * 0.032 * wave(X * 2.2 + 9, seed, Z * 2.2 + Y * 1.7) + 0.02 * wave(X * 6 + Y * 5, seed + 1, Z * 6 - Y * 3), q = [abs(X) - w / 2 + b, abs(Y) - h / 2 + b, abs(Z) - d / 2 + b]; return hypot(...q.map((v) => max(v, 0))) + min(max(...q), 0) - b + n; }; const from = g.p.length; void from; cast(g, f, [-w / 2 - 0.12, -h / 2 - 0.12, -d / 2 - 0.12], [w / 2 + 0.12, h / 2 + 0.12, d / 2 + 0.12], [0.045, 0.045, 0.045], tris, (p, m) => m[1] < -0.8, (p, m, shut) => { const q = c * (0.8 + 0.35 * max(0, m[1]) + 0.08 * wave(p[0] * 4, seed + 3, p[2] * 4 + p[1] * 3) + 0.1 * wave(p[0] * 15, seed + 4, p[2] * 15 + p[1] * 11)) * (1 - 0.5 * shut); return [q * 1.05, q * 1.02, q * 0.98]; }, (p, m) => (abs(m[1]) > 0.6 ? [p[0], p[2]] : abs(m[0]) > abs(m[2]) ? [p[2], p[1]] : [p[0], p[1]]).map((v) => 0.5 + v / 3.4), 'worn'); });
// a standing light for thirteen candles: a ring of eight, four above it, one on top
const tree = (g) => { const k = { ...BZ, c: 0.4 }, ringOf = (q, y) => times(25, (i) => { const a = (i / 24) * TAU; return [sin(a) * q, y, cos(a) * q]; });
  for (const [r0, r1, a, b] of [[0.05, 0.05, 0.3, 3.4]]) g.tube([[0, a, 0], [0, b, 0]], 0.055, { n: 9, ...k }); for (const [y, e] of [[0.72, 1.25], [0.95, 0.8], [1.45, 1], [1.95, 0.8], [2.12, 1.2], [2.95, 1.1]]) g.lathe([[0.05, y - 0.08], [0.085 * e, y - 0.05], [0.115 * e, y - 0.02], [0.115 * e, y + 0.02], [0.085 * e, y + 0.05], [0.05, y + 0.08]], { n: 11, ...k, c: 0.62 }); times(6, (i) => g.at({ r: [0, (i / 6) * TAU, 0] }, () => { const C = [0.22, 2.38], q = times(15, (j) => { const a = -1.9 + j * 0.48, e = 0.13 * (1 - j / 20); return [0, C[1] + sin(a) * e, C[0] + 0.05 + cos(a) * e]; }); g.tube([[0, 2.12, 0.05], [0, 2.2, 0.16], ...q], 0.017, { n: 5, ...k }); g.tube([[0, 2.5, 0.34], [0, 2.56, 0.48], [0, 2.6, 0.6]], 0.02, { n: 5, ...k }); }));
  times(3, (i) => g.at({ r: [0, (i / 3) * TAU + 0.5, 0] }, () => { g.tube([[0, 0.7, 0.03], [0, 0.52, 0.2], [0, 0.4, 0.36], [0, 0.2, 0.5], [0, 0.06, 0.66], [0, 0.05, 0.82], [0, 0.15, 0.9], [0, 0.24, 0.84], [0, 0.22, 0.75], [0, 0.16, 0.77]], 0.045, { n: 7, ...k }); g.tube([[0, 0.5, 0.05], [0, 0.34, 0.16], [0, 0.3, 0.28], [0, 0.37, 0.31], [0, 0.4, 0.25]], 0.028, { n: 5, ...k }); g.tube([[0, 2.3, 0.04], [0, 2.5, 0.2], [0, 2.42, 0.32], [0, 2.32, 0.26]], 0.025, { n: 5, ...k }); }));
  sweep(g, ringOf(0.62, 2.62), SQUARE(0.03, 0.14), { ...k, c: 0.7, up: [0, 1, 0], cap: false }); for (const y of [2.55, 2.69]) g.tube(ringOf(0.63, y), 0.02, { n: 5, ...k, c: 0.85 }); times(24, (i) => { const a = ((i + 0.5) / 24) * TAU; rivet(g, [sin(a) * 0.637, 2.62, cos(a) * 0.637], [sin(a), 0, cos(a)], 0.026, 'bronze'); }); times(4, (i) => { const a = (i / 4) * TAU; g.tube([[0, 2.5, 0], [sin(a) * 0.4, 2.62, cos(a) * 0.4], [sin(a) * 0.62, 2.62, cos(a) * 0.74]], 0.026, { n: 5, ...k }); });
  const cup = (x, y, z, down) => g.at({ p: [x, y, z] }, () => { g.lathe([[0.02, -0.07], [0.05, -0.05], [0.11, -0.02], [0.12, 0.02], [0.1, 0.01], [0, 0]], { n: 9, ...k }); if (down) g.lathe([[0, -0.32], [0.03, -0.26], [0.03, -0.06]], { n: 5, ...k }); }); times(8, (i) => { const a = ((i + 0.5) / 8) * TAU; cup(sin(a) * 0.62, 2.78, cos(a) * 0.62, true); }); times(4, (i) => { const a = ((i + 0.5) / 4) * TAU; cup(sin(a) * 0.36, 3.14, cos(a) * 0.36); g.tube([[0, 2.9, 0], [sin(a) * 0.24, 2.92, cos(a) * 0.24], [sin(a) * 0.36, 3.12, cos(a) * 0.36]], 0.022, { n: 5, ...k }); }); cup(0, 3.5, 0);
};
const jug = (g, x, z, h, k = 1) => g.at({ p: [x, 0, z] }, () => g.lathe([[h * 0.24, 0], [h * 0.36, h * 0.2], [h * 0.38, h * 0.45], [h * 0.24, h * 0.72], [h * 0.13, h * 0.82], [h * 0.17, h * 0.95], [h * 0.1, h * 0.96]], { n: 14, ...D, bevel: 0, c: [k * 0.62, k * 0.5, k * 0.38] }));
const tub = (g, p, yaw) => g.at({ p, r: [0, yaw, 0] }, () => {
  for (const y of [0.3, 1.5]) g.lathe([[1.6, y], [1.66, y + 0.02], [1.66, y + 0.14], [1.6, y + 0.16]], { n: 40, ...plain }); times(7, (i) => g.at({ r: [0, (i / 7) * TAU, 0] }, () => { g.box([0, 0.36, 1.78], [0.2, 0.72, 0.34], { ...plain, bevel: 0.04 }); }));
  g.lathe([[1.42, 2.2], [1.46, 2.36], [1.56, 2.41], [1.68, 2.38], [1.74, 2.28], [1.7, 2.16]], { n: 40, ...IVORY, c: 0.62, ripple: 0.012 });
});
const RUNS = [[-6.72, -5.6, [[-16.7, -10.75], [-9.35, -3.8], [3, 10.62], [12.25, 19.4]]], [5.2, 6.72, [[-16.4, -10], [-7.9, -4.2], [4.1, 9.9], [11.6, 16.5]]]];
const tools = (g) => {
  pot(g, [-14.09, 0, 7.4], 0.96, 1.09, -0.13); pot(g, [-13.5, 0, -19.3], 1.04, 0.84, 0.4); pot(g, [8.0, 0, -18.5], 0.93, 0.79, 0.2);
  tub(g, [-9.3, 0, -7.3], 0.3);
  g.R(); g.R(); g.R();
  table(g, 8.75, 6.25, -PI / 2 + 0.03, 4.0, 1.5); table(g, 8.85, 12.55, -PI / 2 + 0.06, 3.65, 1.6); table(g, -8.6, 8.42, PI / 2, 4.5, 1.65, 1.05, 1.05); table(g, 8.6, -11.0, -PI / 2 + 0.25, 3.6, 1.35, 1.0, 0.8); table(g, -14.9, 13.3, -0.1, 4.7, 2.2, 1.15, 1.5);
  hued(g, [1.12, 0.92, 0.74], () => block(g, 8.35, 0, 16.3, -PI / 2 + 0.2, 1.5, 1.27, 1.08, 4, 3, { c: 1.35 })); hued(g, [1.0, 0.92, 0.82], () => { block(g, -11.0, 0, -5.55, -0.5, 1.75, 1.05, 1.05, 4, 2, { c: 1.05 }); block(g, -12.15, 0, -7.0, -0.42, 1.75, 1.1, 1.12, 4, 2, { c: 0.95 }); block(g, -11.45, 0, 14.75, -0.2, 1.38, 1.36, 1.02, 3, 3, { round: true, rods: 4, c: 1.2 }); block(g, -4.5, 0, 17.65, 0.25, 0.85, 1.0, 0.75, 2, 2, { c: 0.8 }); block(g, 9.2, 0, -14.6, 0.3, 1.3, 1.1, 1.1, 3, 2); });
  hued(g, [0.92, 0.98, 1.08], () => { block(g, -14.5, 1.15, 13.2, -0.28, 1.4, 1.2, 0.36, 4, 3, { c: 3.4 }); block(g, -13.45, 1.15, 13.3, -0.24, 0.62, 1.2, 0.34, 2, 3, { c: 3.2 }); });
  // the rack of dipped candles
  g.at({ p: [-9.43, 0, 14.05], r: [0, 0.27, 0] }, () => { const L = 1.36, k = { ...IR, c: 0.42 };
    both((s) => { sweep(g, [[s * L, 0, 0.62], [s * L, 0.5, 0.5], [s * L, 1.02, 0.42]], SQUARE(0.09, 0.09), { ...k, up: [1, 0, 0] }); sweep(g, [[s * L, 0, 0.1], [s * L, 1.98, 0]], SQUARE(0.09, 0.09), { ...k, up: [1, 0, 0] }); sweep(g, [[s * L, 0, -0.62], [s * L, 0.4, -0.35], [s * L, 0.8, 0]], SQUARE(0.07, 0.07), { ...k, up: [1, 0, 0] }); g.box([s * L, 1.0, 0.2], [0.07, 0.07, 0.5], k); g.box([s * L, 0.1, 0], [0.07, 0.07, 1.2], k); });
    for (const [y, z, n, l] of [[1.94, 0.0, 12, 0.66], [1.86, 0.2, 0, 0], [1.02, 0.42, 12, 0.66], [0.94, 0.2, 0, 0]]) { g.box([0, y, z], [2 * L + 0.24, 0.07, 0.07], { ...k, bevel: 0.012 }); times(n, (i) => { const x = ((i + 0.5) / n - 0.5) * 2.5 + g.R(-0.03, 0.03), h = l + g.R(-0.1, 0.14), o = i % 2 ? 0.05 : -0.05; g.tube([[x, y + 0.02, z - 0.06], [x, y + 0.1, z - 0.03], [x, y + 0.11, z + 0.03], [x, y + 0.03, z + 0.07], [x, y - 0.13, z + o]], 0.013, { n: 4, ...k, c: 1.3 }); g.at({ p: [x, y - 0.12 - h, z + o], r: [g.R(-0.05, 0.05), g.R(TAU), g.R(-0.05, 0.05)] }, () => g.lathe([[0, 0], [0.034, 0.03], [0.047, 0.12], [0.044, h * 0.6], [0.036, h - 0.04], [0.008, h]], { n: 7, ...IVORY, c: [1.25, 1.0, 0.7] })); }); } });
  // casks, jugs, billets, two courses of dressed stone
  cask(g, -16.8, 0, 9.85, 0.98, 1.5, 0.8, true); cask(g, -18.0, 0, 3.9, 0.46, 1.15, 0.95, true); jug(g, -17.0, 3.6, 0.85); jug(g, -16.35, 4.2, 0.8, 0.9); cask(g, 8.13, 0, 9.2, 0.42, 0.85, 0.9, true); cask(g, 8.75, 0, 17.6, 0.68, 1.15, 0.8); for (const [x, y, z] of [[-6.2, 0, -23.4], [-7.1, 0, -23.2], [-6.6, 0.95, -23.3], [-5.3, 0, -23.8], [11.4, 0, -14.4], [12.6, 0, -14.1]]) cask(g, x, y, z, 0.48, 0.95, 0.7);
  for (const [x, z, y, l, w, t, a, e] of [[-9.95, 9.1, 0.5, 1.0, 0.62, 0.3, 0.5, 0.1], [-9.7, 9.5, 0.3, 0.9, 0.42, 0.9, -0.4, -0.12], [-10.3, 9.95, 0.14, 0.7, 0.26, 1.5, 0.5, 0.0]]) g.at({ p: [x, y, z], r: [e, a, t] }, () => { const P = [[-w * 0.5, -w * 0.3], [w * 0.1, -w * 0.52], [w * 0.52, -w * 0.12], [w * 0.36, w * 0.36], [-w * 0.2, w * 0.5]], n = P.length, R = (y0, q) => P.map(([u, v], i) => [u * q + g.R(-0.03, 0.03), y0 + 0.05 * sin(i * 2.3), v * q + g.R(-0.03, 0.03)]), L = [R(-l / 2, 1), R(-l / 6, 0.94), R(l / 6, 1.02), R(l / 2, 0.86)]; for (let j = 1; j < 4; j++) for (let i = 0; i < n; i++) { const i1 = (i + 1) % n; g.quad([L[j - 1][i], L[j - 1][i1], L[j][i1], L[j][i]], g.patch('wood', 0.3, 0.32, 0.8), { c: [2.9, 2.0, 1.4].map((v) => v * (i < 2 ? 0.7 : 0.95) * g.R(0.9, 1.05)) }); } for (let i = 1; i < n - 1; i++) g.quad([L[3][0], L[3][i], L[3][i + 1], L[3][0]], g.patch('wood', 0.2, 0.2, 0.8), { c: 1.1 }); });
  { const [x, z] = onFloor(872, 1178); g.box([x, 0.05, z], [0.9, 0.08, 0.14], { ...oak, c: 0.5 }); }
  [[5.2, 0.21, 17.75, 0.98, 1.05, 0.04], [6.2, 0.21, 17.7, 0.98, 1.05, -0.02], [5.12, 0.63, 17.72, 1.0, 1.1, 0.12], [6.18, 0.63, 17.7, 1.02, 1.04, -0.07]].forEach(([x, y, z, w, d, a], i) => boulder(g, [x, y, z], [w, 0.43, d], a, 60 + i, 0.52));
  // a stool, billets under the table
  g.at({ p: [8.06, 0, -7.33] }, () => { g.lathe([[0, 0.62], [0.36, 0.62], [0.36, 0.72], [0, 0.72]], { n: 12, ...oak }); times(3, (i) => { const a = i * 2.1; g.tube([[sin(a) * 0.4, 0, cos(a) * 0.4], [sin(a) * 0.2, 0.64, cos(a) * 0.2]], 0.045, { n: 5, ...oak }); }); }); times(6, (i) => g.tube([[7.6 + g.R(-0.2, 0.2), 0.08 + 0.05 * i, 8.5 + g.R(-0.3, 0.3)], [8.6 + g.R(-0.2, 0.2), 0.08 + 0.04 * i, 9.0 + g.R(-0.3, 0.3)]], 0.06, { n: 5, ...oak, c: 0.6, cap: true }));
};
const kerbs = (g) => {
  for (const [a, b, L] of RUNS) for (const [p, q] of L) { both((s) => { const x = s < 0 ? a : b; let k = p - 0.38; while (k < q + 0.3) { const n = min(g.R(0.8, 1.5), q + 0.4 - k); if (n < 0.3) break; boulder(g, [x + s * (0.27 + g.R(-0.03, 0.03)), g.R(-0.03, 0.03), k + n / 2], [0.56, 0.32, n - 0.01], g.R(-0.03, 0.03), k * 7 + x, g.R(0.56, 0.74), 240, 0.035); k += n; } g.box([x + s * 0.05, -0.22, (p + q) / 2], [0.1, 0.5, q - p], { ...D, T: 2, bevel: 0, c: [1.1, 0.72, 0.42] }); }); for (const z of [p - 0.05, q + 0.05]) g.box([(a + b) / 2, -0.2, z], [b - a, 0.5, 0.1], { ...D, T: 2, bevel: 0, c: 0.55 }); for (const z of [p - 0.2, q + 0.2]) boulder(g, [(a + b) / 2, 0.0, z], [b - a, 0.32, 0.44], 0, z * 5 + a, 0.66, 260, 0.05); }
  for (const [x, z0, z1] of [[-6.16, 10.55, 12.3], [6.09, 9.85, 11.65], [-6.16, -10.8, -9.3]]) { slab(g, [x, 0.09, (z0 + z1) / 2], [1.95, 0.14, z1 - z0], { bevel: 0.05, T: 2.6, c: 0.8, cuts: 3 }); for (const z of [z0 + 0.1, z1 - 0.1]) slab(g, [x, 0.17, z], [2.15, 0.12, 0.2], { bevel: 0.04, T: 2, c: 0.8 }); }
};
/* ---------- the wax that has run ---------- */
// Everything here is laid out where it is painted: u and v are a column and a row of the painting (2576 by 1449), seen from EYE and turned 22 degrees.
// The skins are fields (as in wax.mjs), meshed in one piece each: runs melt into one another, and what is thin ends in a round edge on the stone.
await MeshoptSimplifier.ready;
const EYE = [-10.79, 7.6, 28.21], TC = cos(22 * PI / 180), TS = sin(22 * PI / 180), FOC = 1490, deepAt = (x, z) => (x - EYE[0]) * TS - (z - EYE[2]) * TC, px = (x, z) => deepAt(x, z) / FOC, high = (x, z, v) => EYE[1] - (v - 557) * px(x, z);
const acrossX = (u, x) => { const t = (u - 1288) / FOC; return EYE[2] + (x - EYE[0]) * (t * TS - TC) / (TS + t * TC); }, acrossZ = (u, z) => { const t = (u - 1288) / FOC; return EYE[0] + (z - EYE[2]) * (TS + t * TC) / (t * TS - TC); };
const onFloor = (u, v, y = 0) => { const d = (EYE[1] - y) * FOC / (v - 557), s = (u - 1288) * d / FOC; return [EYE[0] + s * TC + d * TS, EYE[2] + s * TS - d * TC]; };
const melt = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - (h * h * k) / 4; };
const hash = (i, j, s) => { const v = sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const wave = (x, s, y = 0) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h); return mix(mix(hash(i, j, s), hash(i + 1, j, s), a), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); };
const ivory = ([r, g, b]) => [r, max(g, r * 0.84), max(b, r * 0.77)], { exp } = Math;
// A field into triangles. c: the size of a cell; n: how many triangles are kept; hid(p, normal): what nobody sees; hue(p, normal, how shut in): its colour
function cast(g, f, lo, hi, c, tris, hid, hue, flat, tile = 'wax') {
  const n = lo.map((v, k) => Math.ceil((hi[k] - v) / c[k]) + 2), o = lo.map((v, k) => v - c[k] * 0.5), V = new Float32Array(n[0] * n[1] * n[2]), at = (i, j, k) => i + n[0] * (j + n[1] * k), edge = (i, m) => i === 0 || i === m - 1;
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) V[at(i, j, k)] = edge(i, n[0]) || edge(j, n[1]) || edge(k, n[2]) ? 1 : f(o[0] + i * c[0], o[1] + j * c[1], o[2] + k * c[2]);
  const id = new Map(), pos = [], T = [], vert = (i, j, k) => {
    const q = at(i, j, k); if (id.has(q)) return id.get(q); const s = [0, 0, 0]; let m = 0;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const e = a | b, u = V[at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))], v = V[at(i + (e & 1), j + ((e >> 1) & 1), k + (e >> 2))]; if (u < 0 !== v < 0) { const t = u / (u - v); s[0] += (a & 1) + (b === 1 ? t : 0); s[1] += ((a >> 1) & 1) + (b === 2 ? t : 0); s[2] += (a >> 2) + (b === 4 ? t : 0); m++; } }
    id.set(q, pos.length / 3); pos.push(...[i, j, k].map((v, h) => o[h] + (v + s[h] / m) * c[h])); return id.get(q);
  }, quad = (v, ...Q) => { const [a, b, d, e] = Q.map((p) => vert(...p)); v ? T.push(a, b, d, a, d, e) : T.push(a, d, b, a, e, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const v = V[at(i, j, k)] < 0;
    if (v !== V[at(i + 1, j, k)] < 0) quad(v, [i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]);
    if (v !== V[at(i, j + 1, k)] < 0) quad(v, [i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]);
    if (v !== V[at(i, j, k + 1)] < 0) quad(v, [i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]); }
  const slope = (x, y, z, e = 0.009) => [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map((v) => v / 2 / e), P = new Float32Array(pos), N = P.length / 3, A = new Float32Array(N * 4), E = max(0.016, c[0] * 0.6);
  for (let i = 0; i < N; i++) {
    let p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (let k = 0; k < 2; k++) { const s = slope(...p), l = max(0.25, s[0] ** 2 + s[1] ** 2 + s[2] ** 2), d = max(-0.015, min(0.015, f(...p) / l)); p = p.map((v, h) => v - s[h] * d); } P.set(p, i * 3);
    const a = slope(...p, E), b = slope(...p, E * 2.6), m = unit(a.map((v, h) => v * 0.5 + b[h])); let shut = 0; for (const [h, w] of [[0.04, 0.3], [0.09, 0.4], [0.18, 0.3]]) shut += w * clamp(1 - f(p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h) / h); A.set([...m, shut], i * 4);
  }
  const keep = []; for (let t = 0; t < T.length; t += 3) if (![0, 1, 2].every((k) => { const v = T[t + k]; return hid([P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], [A[v * 4], A[v * 4 + 1], A[v * 4 + 2]]); })) keep.push(T[t], T[t + 1], T[t + 2]);
  const J = keep.length / 3 > tris ? MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(keep), P, 3, A, 4, [0.1, 0.1, 0.1, 0.16], null, tris * 3, 0.2, [])[0] : keep, to = new Map(), near = new Map();
  for (let t = 0; t < J.length; t += 3) for (let k = 0; k < 3; k++) { const v = J[t + k]; if (!near.has(v)) near.set(v, new Set()); near.get(v).add(J[t + (k + 1) % 3]).add(J[t + (k + 2) % 3]); }
  for (let k = 0; k < 2; k++) { const was = A.slice(); for (const [v, L] of near) { const m = [0, 0, 0, 0]; for (const q of L) for (let h = 0; h < 4; h++) m[h] += was[q * 4 + h] / L.size; const d = unit([0, 1, 2].map((h) => was[v * 4 + h] * 0.5 + m[h] * 0.5)); A.set([...d, was[v * 4 + 3] * 0.85 + m[3] * 0.15], v * 4); } }
  const spot = g.uv('wax', 0.6, 0.45), all = flat ? (q) => q : ivory; for (const v of J) if (!to.has(v)) { const p = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], m = [A[v * 4], A[v * 4 + 1], A[v * 4 + 2]]; to.set(v, g.v(p, m, flat ? g.uv(tile, ...flat(p, m)) : spot, { c: all(hue(p, m, A[v * 4 + 3])) })); }
  for (let t = 0; t < J.length; t += 3) g.i.push(to.get(J[t]), to.get(J[t + 1]), to.get(J[t + 2]));
}
// cool old ivory: brown in its folds, a wet light where it is round, less of both far down; k as a whole
const tint = (p, m, shut, k = 1, low = 0, sheen = 0) => { const w = clamp(shut * 1.15), q = k * (mix(1, 0.3, w) * mix(1, 0.8, clamp(m[1])) * mix(1, 0.86, low) + (0.42 * max(0, m[1] * 0.6 + m[2] * 0.8) ** 12 + 0.5 * sheen) * (1 - w)) * (1 + 0.1 * wave((p[0] - p[2]) * 9, 5, p[1] * 1.3 + p[2] * 2)); return [0.52 * q, 0.468 * q * mix(1, 0.93, w), 0.395 * q * mix(1, 0.8, w) * mix(1, 1.08, low)]; };

// Over a ledge. side: 'x' or 'z', the wall's face at q, looking along out; y: its top. candles: [u, half its width in px, how high]; webs: [u, half width, row it reaches, how pointed];
// tips: [u, row of its end, half its width]; all as painted
function over(g, side, q, out, y, { seed = 1, candles = [], webs = [], tips = [], ends, k = 1, tris = 2400, thick = 0.06 }) {
  const place = (u) => (side === 'x' ? [q, acrossX(u, q)] : [acrossZ(u, q), q]), O = place((ends[0] + ends[1]) / 2), yaw = side === 'x' ? out * PI / 2 : 0, along = (u) => { const [X, Z] = place(u); return side === 'x' ? -(Z - O[1]) * out : X - O[0]; }, half = (u, w) => abs(along(u + w) - along(u - w)) / 2, drop = (u, v) => y - high(...place(u), v);
  const [E0, E1] = [along(ends[0]), along(ends[1])].sort((a, b) => a - b), R = g.R, I = tips.map(([u, v, w], i) => ({ u: along(u), len: drop(u, v), r: w * px(...place(u)), w: i * 2.4 + seed, lean: 0.03 * sin(i * 3.1 + seed) })), W = webs.map(([u, w, v, p = 0.8]) => [along(u), half(u, w), drop(u, v), p]), C = candles.map(([u, w, h]) => { const m = px(...place(u)); return [along(u), -0.2, max(0.05, w * m), h * m]; });
  for (let u = E0 + 0.1; u < E1 - 0.08; u += R(0.34, 0.8)) if (!I.some((p) => abs(p.u - u) < p.r + 0.09)) I.push({ u, len: R(0.12, 0.5), r: R(0.03, 0.055), w: u * 9, lean: R(-0.02, 0.02) });
  const web = (u) => { let d = 0.05 + 0.1 * max(0, wave(u * 4, seed + 2) + 0.6); for (const [c, w, h, p] of W) { const t = 1 - abs(u - c) / w; if (t > 0) d = max(d, h * t ** p); } for (const p of I) { const t = 1 - abs(u - p.u) / (p.r * 2.6 + 0.05); if (t > 0) d = max(d, min(p.len * 0.6, 0.07 + p.r * 3) * t ** 0.7); } return d * (1 + 0.2 * wave(u * 7, seed) + 0.1 * wave(u * 17, seed + 9)) * ease(E0 - 0.02, E0 + 0.14, u) * ease(E1 + 0.02, E1 - 0.14, u); };
  const folds = (u, s) => { const a = u + 0.13 * wave(u * 3.7, seed + 10) + 0.06 * wave(s * 1.4 + 3, seed + 1, u * 2.3); return 0.75 * sqrt(sin(PI * a / 0.21 + 1.6 * wave(a * 3.1, seed + 3)) ** 2 + 0.03) + 0.25 * sqrt(sin(PI * a / 0.11 + 2 * wave(a * 4.3, seed + 4)) ** 2 + 0.08); };
  const B = 0.05, field = (x, h, z) => {
    const a = z + B, b = h + B, n = hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - B, s = a > b ? -h : z, f = folds(x, s); let d, t;
    { const e = min(x - E0, E1 - x) * 1.2, w = web(x), far = 0.5 + 0.18 * wave(x * 3, seed + 5), lie = min(1, max(0, min(e, z + far) * 7)); const up = lie * (0.045 + 0.035 * wave(x * 5, seed + 7, z * 5) + 0.03 * wave(x * 13, seed + 6, z * 9)) - (1 - lie) * 0.04, v = max(0, s) / max(w, 0.03), down = w > 0.03 && v < 1 ? (thick * (0.55 + 0.75 * f) + 0.05 * min(1, w) * (1 - v)) * (1 - v ** 3) : -max(0.02, (v - 1) * max(w, 0.03)) * 1.2; t = s < -0.05 ? up : s > 0.05 ? down : mix(up, down, (s + 0.05) * 10); }
    d = max(n - t, -n - 0.045);
    for (const p of I) { const v = max(-h - 0.03, 0), kk = v / p.len; if (kk > 1.1 || abs(x - p.u) > 0.5) continue; const j = min(1, kk), r = p.r * (0.8 * (1 - 0.62 * j) * (1 + 0.14 * sin(v * 6 + p.w)) + 0.7 * exp(-v / (0.08 + p.len * 0.12))) + 0.006, e = hypot(x - p.u - p.lean * j - 0.018 * sin(v * 4 + p.w), z - r * 0.55 + 0.015, max(0, v - p.len + r), h > -0.05 ? h + 0.05 : 0) - r; d = melt(d, e, 0.06); }
    for (const [cx, cz, r, hh] of C) { const X = x - cx, Z = z - cz, m = hypot(X, Z); if (m > r * 4.5) continue; const w = atan2(X, Z), foot = exp(-max(0, h) / (r * 0.8)); d = melt(d, max((m - r * (0.9 + foot * (0.55 + 0.25 * sin(3 * w + cx * 9)))) * 0.85, h - min(hh * 0.3, 0.3), -h - 0.03), 0.09); }
    return d;
  };
  const lo = [E0 - 0.15, -max(...I.map((p) => p.len)) - 0.1, -0.85], hi = [E1 + 0.15, 0.4, 0.38];
  g.at({ p: [O[0], y, O[1]], r: [0, yaw, 0] }, () => cast(g, field, lo, hi, [0.026, 0.045, 0.028], tris, (p, m) => p[1] < 0 && p[2] < 0.02 && m[2] < -0.3 || p[1] < -0.02 && p[1] > -0.3 && p[2] < -0.03, (p, m, shut) => { let w = 0; for (const [cx, cz, r] of C) w = max(w, exp(-(((p[0] - cx) ** 2 + (p[2] - cz) ** 2) / (r * 3.2) ** 2 + max(0, -p[1]) * 5))); const q = tint(p, m, max(shut, 0.75 * clamp((0.55 - folds(p[0], -p[1])) * 2) * ease(0.02, -0.3, p[1])), k, clamp(-p[1] / 3), ease(0.7, 1, folds(p[0], -p[1])) * ease(0, 0.6, wave(p[0] * 6, seed + 11, p[1] * 2.5)) * 0.8); return [q[0] * (1 + 0.7 * w), q[1] * (1 + 0.36 * w), q[2]]; }));
}

// Down something that stands: a shaft of radius r on a block half as wide as h (turned with the hall), whose top is at top; the wax spreads over its edge at lip.
// strokes: [thickness, [u, v, half its width in px], ...], one run each; they melt together
function down(g, [X, Z], r, [h, k0, top], strokes, { seed = 1, tris = 5000, k = 1, soft = 0.09, lay = 0.05, raw = false, fine = [], flare = [0.45, 0.3], cut = 0.8, veil }) {
  for (const [u0, u1, v0, v1, n] of fine) for (let i = 0; i < n; i++) { const u = mix(u0, u1, (i + 0.5) / n) + g.R(-1.5, 1.5), a = mix(v0, v1, g.R(0, 0.35)), b = mix(v0, v1, g.R(0.6, 1)), w = g.R(1.6, 3.4); strokes = [...strokes, [g.R(0.1, 0.17), [u, a, w * 0.6], [u + g.R(-2, 2), mix(a, b, 0.5), w], [u + g.R(-3, 3), b, w * 1.25]]]; }
  const BP = (Array.isArray(r) ? r : [[top + 0.55, r]]), face = atan2(EYE[0] - X, EYE[2] - Z), sq = (a) => { const w = a + face, s = abs(sin(w)) / h, c = abs(cos(w)) / k0; return 1 / hypot(s ** 5, c ** 5) ** 0.2; }, base = (a, y) => { const q = min(sq(a), max(h, k0) * 1.3); let b = BP[0][1]; for (let i = 1; i < BP.length; i++) if (y < BP[i - 1][0]) b = mix(BP[i - 1][1], BP[i][1], ease(BP[i - 1][0], BP[i][0], y)); return mix(b, q, ease(top + 0.3, top - 0.04, y)) + flare[0] * max(0, 1 - y / flare[1]) ** 2; };
  const uc = 1288 + FOC * ((X - EYE[0]) * TC + (Z - EYE[2]) * TS) / deepAt(X, Z), S = strokes.map(([T, ...P]) => { const L = raw ? P : P.map(([u, v, w]) => { let y = high(X, Z, v), m = px(X, Z); for (let i = 0; i < 3; i++) { const b = base(0, max(0, y)); m = px(X + sin(face) * b, Z + cos(face) * b); y = EYE[1] - (v - 557) * m; } const b = base(0, max(0, y)) + T * 0.6; return [Math.asin(max(-0.985, min(0.985, (u - uc) * m / b))), y, w * m]; }); return { T, L, y0: min(...L.map((p) => p[1] - p[2])) - 0.4, y1: max(...L.map((p) => p[1] + p[2])) + 0.4 }; });
  const spot = ([u, v]) => { let y = high(X, Z, v), m = px(X, Z), b = 1; for (let i = 0; i < 4; i++) { b = base(0, max(0, y)); m = px(X + sin(face) * b * 0.8, Z + cos(face) * b * 0.8); y = EYE[1] - (v - 557) * m; } return [Math.asin(max(-0.99, min(0.99, (u - uc) * m / b))), y]; };
  const V = veil && { top: veil.top.map(spot).sort((p, q) => p[0] - q[0]), low: (veil.low ?? []).map(([u, v, w]) => [...spot([u, v]), w]) }, line = (L, a) => { if (a <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (a < L[i][0]) return mix(L[i - 1][1], L[i][1], ease(L[i - 1][0], L[i][0], a)); return L.at(-1)[1]; };
  if (V) { const Q = times(veil.n, (i) => { const a = mix(-1.5, 1.5, (i + g.R(0.1, 0.9)) / veil.n), t = line(V.top, a), y0 = mix(t - 0.12, 0.3, g.R(0, 0.75) ** 1.3), y1 = max(0.05, y0 - g.R(0.5, 1.9)), w = g.R(0.05, 0.15), T = g.R(0.07, 0.17); return { T, L: [[a, y0, w * 1.15], [a + g.R(-0.03, 0.03), mix(y0, y1, 0.4), w], [a + g.R(-0.05, 0.05), mix(y0, y1, 0.8), w * 0.72], [a + g.R(-0.05, 0.05), y1, w * 0.95]], y0: y1 - 0.5, y1: y0 + 0.5 }; }); S.push(...Q); S.push({ T: 0, L: [[0, 0, 0.1], [0, 0, 0.1]], y0: -9, y1: max(...V.top.map((q) => q[1])) }); }
  const sheet = (a, y) => { const T0 = line(V.top, a) + 0.09 * wave(a * 6, seed + 31) + 0.05 * wave(a * 17, seed + 32), down = T0 - y; if (down < -0.4) return -0.3; let gap = 9; for (const [b, v, w] of V.low) gap = min(gap, hypot((a - b) * 1.1 / w, max(0, y - v) / 0.16) * w - w); const in0 = min(down, gap), grow = clamp(down / max(0.5, T0)); return in0 < 0 ? in0 * 0.6 : (0.05 + 0.15 * grow ** 1.4) * sqrt(1 - (1 - min(1, in0 / 0.13)) ** 2) * (1 + 0.5 * wave(a * 3.3, seed + 33, y * 1.7) + 0.25 * wave(a * 7.3, seed + 34, y * 2.6)); };
  const folds = (a, y) => { const q = a + 0.1 * wave(a * 3, seed, y * 0.9) + 0.05 * wave(y * 2.2, seed + 1); return 0.7 * sqrt(sin(PI * q / 0.2 + 1.4 * wave(a * 3, seed + 2, y * 0.6)) ** 2 + 0.04) + 0.3 * sqrt(sin(PI * q / 0.1 + 2 * wave(a * 4, seed + 3, y)) ** 2 + 0.08); };
  const skin = (a0, y, b) => { const a = a0 + (0.05 * wave(y * 1.1, seed + 7) + 0.025 * wave(y * 3.1, seed + 8)) / b; let t = -0.3; for (const { T, L, y0, y1 } of S) { if (y < y0 || y > y1) continue; let best = -0.3; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], ax = (a - p[0]) * b, bx = (q[0] - p[0]) * b, dy = q[1] - p[1], v = y - p[1], s = clamp((ax * bx + v * dy) / (bx * bx + dy * dy + 1e-9)), w = mix(p[2], q[2], s), e = hypot(ax - bx * s, v - dy * s) / w; best = max(best, e < 1 ? T * min(1, 0.25 + w * 6) * sqrt(1 - e * e) : -(e - 1) * w); } t = -melt(-t, -best, soft); } if (V) t = -melt(-t, -sheet(a, y), 0.05); return t > 0 ? t * (0.9 + (V ? 0.1 : 0.2) * folds(a * b, y) + 0.22 * wave(a * b * 2.1, seed + 12, y * 1.5) + 0.16 * wave(a * b * 6, seed + 13, y * 2.2)) + lay * min(1, t * 12) * (0.6 + 0.5 * wave(a * b * 3, seed + 4, y * 1.6)) : t; };
  const field = (x, y, z) => { const q = hypot(x, z), a = atan2(x, z), b = base(a, max(0, y)), n = q - b; if (n > 0.75 || n < -0.3) return abs(n); return max((n - skin(a, y, b)) * 0.8, -n - 0.05, -y - 0.02); };
  const W = max(h, k0) * 1.3 + 0.85, y1 = max(...S.map((s) => s.y1)); g.at({ p: [X, 0, Z], r: [0, face, 0] }, () => cast(g, field, [-W, -0.03, -0.3], [W, y1, W], raw ? [0.032, 0.05, 0.034] : [0.024, 0.04, 0.026], tris, (p, m) => m[0] * p[0] + m[2] * p[2] < -0.25 * hypot(p[0], p[2]) || p[1] < 0.01, (p, m, shut) => { const w = atan2(p[0], p[2]), a = w * hypot(p[0], p[2]), f = folds(a, p[1]), t = skin(w, p[1], base(w, max(0, p[1]))), kk = k * (0.5 + 0.8 * clamp(-0.55 * m[0] + 0.5 * m[1] + 0.67 * m[2])) * (raw ? 1 : 0.55 + 0.45 * ease(0.02, 0.13, t)) * (1 + 0.16 * wave(a * 7, seed + 21, p[1] * 1.1) + (raw ? 0 : 0.2 * wave(a * 19, seed + 22, p[1] * 1.6))); return tint(p, m, max(shut, cut * clamp((0.66 - f) * 1.9) * (1 - 0.8 * clamp(m[1]))), kk, 0, ease(0.7, 1, f) * ease(0, 0.6, wave(a * 4, seed + 11, p[1] * 2)) * 0.8); }));
}

// On the floor: it has run together and crept out in tongues with a thick round rim. runs: [thickness, [u, v, half width in px], ...] as painted; holes: [u, v, half width, half height]
function pool(g, runs, { seed = 1, holes = [], tris = 1500, k = 1.25, y = 0 }) {
  const at = (u, v) => onFloor(u, v, y), O = at(runs[0][1][0], runs[0][1][1]), L = runs.map(([T, ...P]) => ({ T, P: P.map(([u, v, w]) => { const [a, b] = at(u, v); return [a - O[0], b - O[1], w * px(a, b) * (1 + 0.016 * deepAt(a, b))]; }) })), H = holes.map(([u, v, w, e]) => { const [a, b] = at(u, v), [, c] = at(u, v + e); return [a - O[0], b - O[1], w * px(a, b), abs(c - b) * 0.95]; });
  const inside = (x, z) => { let t = -0.4; for (const { P } of L) for (let i = 1; i < P.length || i === 1; i++) { const p = P[i - 1], q = P[i] ?? P[0], X = q[0] - p[0], Y = q[1] - p[1], s = clamp(((x - p[0]) * X + (z - p[1]) * Y) / (X * X + Y * Y + 1e-9)); t = -melt(-t, hypot(x - p[0] - X * s, z - p[1] - Y * s) - mix(p[2], q[2], s), 0.24); } t += 0.05 * wave(x * 4, seed, z * 4) + 0.035 * wave(x * 10, seed + 1, z * 10); for (const [a, b, w, e] of H) t = min(t, (hypot((x - a) / w, (z - b) / e) - 1) * min(w, e) + 0.03 * wave(x * 8, seed + 2, z * 8)); return t; };
  const top = (x, z) => { const t = inside(x, z); return t < 0 ? t * 0.5 : 0.006 + 0.016 * sqrt(min(1, t / 0.07)) + 0.022 * ease(0.12, 0.6, t) * (1 + 0.6 * wave(x * 3, seed + 3, z * 3)) + 0.006 * wave(x * 9, seed + 4, z * 9); };
  const all = L.flatMap((q) => q.P), lo = [min(...all.map((p) => p[0] - p[2])) - 0.12, -0.02, min(...all.map((p) => p[1] - p[2])) - 0.12], hi = [max(...all.map((p) => p[0] + p[2])) + 0.12, 0.09, max(...all.map((p) => p[1] + p[2])) + 0.12];
  g.at({ p: [O[0], y + 0.015, O[1]] }, () => cast(g, (a, b, c) => { const t = inside(a, c); return max((b - top(a, c)) * 0.8, -t * 0.8, -b - 0.012); }, lo, hi, [0.045, 0.014, 0.045], tris, (p) => p[1] < 0.002, (p, m) => { const t = inside(p[0], p[2]), thin = ease(0.5, 0.06, t), rim = exp(-(((t - 0.05) / 0.04) ** 2)), q = k * (mix(0.84, 0.42, thin) + 0.16 * rim + 0.34 * ease(0.86, 1, 1 - abs(wave(p[0] * 2.1 + 0.8 * wave(p[2] * 2, seed + 8), seed + 7, p[2] * 2.1))) + 0.16 * wave(p[0] * 2.4 + wave(p[2] * 3, seed + 6), seed + 5, p[2] * 6)) * mix(0.7, 1, clamp(m[1])); return [0.46 * q, 0.4 * q, 0.34 * q]; }));
}

const ledges = (g) => {
  const E = (o) => over(g, 'x', 14.56, -1, LEDGE, o), W = (o) => over(g, 'x', -18.56, 1, LEDGE, o), N = (o) => over(g, 'z', -37.03, 1, GAL + 0.01, o);
  E({ seed: 11, ends: [1896, 2040], tris: 3200, candles: [[1933, 7, 13], [1953, 8, 27], [1962, 6, 16], [1985, 9, 40], [2004, 7, 17]], webs: [[1945, 26, 505, 0.42], [1902, 9, 420, 0.5], [1982, 18, 415, 0.7], [2003, 18, 425, 0.8], [2024, 14, 372], [1965, 74, 382, 0.25]], tips: [[1903, 447, 5], [1911, 425, 2.4], [1924, 485, 4.6], [1937, 583, 3.4], [1948, 526, 8], [1944, 556, 2.6], [1957, 480, 6], [1980, 456, 5.5], [1999, 463, 5], [2017, 405, 2.6], [2026, 385, 2.6]] });
  E({ seed: 23, ends: [2064, 2126], tris: 1300, candles: [[2097, 8, 26], [2121, 9, 37]], webs: [[2086, 20, 392, 0.8], [2096, 34, 352, 0.3]], tips: [[2075, 384, 2.6], [2085, 444, 4], [2098, 366, 3], [2111, 373, 3]] });
  E({ seed: 37, ends: [2302, 2530], tris: 3800, candles: [[2356, 11, 23], [2393, 14, 51], [2421, 11, 25], [2500, 11, 23], [2532, 13, 46]], webs: [[2392, 30, 440, 0.55], [2333, 26, 345, 0.6], [2416, 20, 335, 0.6], [2443, 14, 305], [2478, 18, 318], [2388, 90, 306, 0.22]], tips: [[2319, 362, 3.4], [2329, 409, 5], [2350, 381, 5], [2374, 395, 5], [2386, 526, 6], [2395, 432, 8], [2416, 385, 5], [2444, 356, 4.6], [2476, 360, 4], [2468, 306, 3], [2512, 300, 3.6]] });
  E({ seed: 41, ends: [1312, 1375], tris: 1300, candles: [[1332, 4, 14], [1338, 4, 17], [1378, 4, 17]], webs: [[1326, 14, 515, 0.6], [1362, 9, 505, 0.7]], tips: [[1327, 540, 3], [1340, 520, 2.4], [1320, 500, 2.4], [1361, 520, 2.8]] });
  E({ seed: 43, ends: [1241, 1296], tris: 1200, candles: [[1256, 3, 14], [1264, 4, 18], [1287, 4, 15]], webs: [[1251, 11, 535, 0.5]], tips: [[1251, 572, 3], [1256, 540, 3.4], [1262, 512, 2.4], [1267, 516, 2]] });
  E({ seed: 47, ends: [1193, 1226], tris: 700, candles: [[1206, 3, 10]], webs: [[1201, 8, 525, 0.6]], tips: [[1200, 540, 2.4], [1206, 520, 2.4]] });
  W({ seed: 53, ends: [64, 176], tris: 3400, candles: [[73, 12, 22], [106, 13, 36], [128, 6, 10]], k: 1.35, webs: [[145, 20, 350, 0.5], [122, 9, 318, 0.6], [165, 8, 318, 0.6], [120, 62, 262, 0.25]], tips: [[83, 293, 2.6], [103, 328, 3], [123, 385, 4.4], [150, 450, 4.6], [140, 380, 7], [158, 352, 5], [169, 385, 3.4]] });
  W({ seed: 59, ends: [250, 347], tris: 2600, candles: [[260, 6, 15], [290, 5, 12], [303, 7, 25], [319, 5, 12]], k: 1.35, webs: [[334, 13, 420, 0.5], [281, 8, 362, 0.6], [314, 10, 378, 0.7], [300, 60, 352, 0.2]], tips: [[279, 393, 2.6], [286, 394, 2.4], [308, 390, 2], [319, 410, 2.6], [330, 447, 3.2], [338, 512, 3], [335, 440, 5], [344, 430, 2.8]] });
  W({ seed: 61, ends: [398, 448], tris: 1500, candles: [[396, 4, 15], [411, 5, 15], [423, 4, 13]], k: 1.3, webs: [[437, 11, 470, 0.4]], tips: [[422, 446, 2], [430, 470, 2.6], [437, 555, 2.6], [441, 520, 3], [446, 470, 2.4]] });
  W({ seed: 67, ends: [474, 502], tris: 900, candles: [[480, 3, 12], [487, 3, 12]], k: 1.3, webs: [[495, 7, 468, 0.6]], tips: [[488, 475, 2], [494, 500, 2.4], [499, 482, 2]] });
  N({ seed: 71, ends: [803, 874], tris: 2200, candles: [[830, 4, 14], [848, 4, 24], [855, 4, 14]], webs: [[833, 15, 545, 0.6], [818, 14, 520, 0.7], [854, 9, 520], [836, 34, 512, 0.25]], tips: [[809, 523, 2], [818, 557, 2.8], [832, 590, 3], [837, 568, 2.6], [842, 552, 2.4], [855, 551, 2.6], [861, 526, 2], [867, 517, 2]] });
  N({ seed: 73, ends: [958, 1018], tris: 1800, candles: [[975, 4, 12], [988, 4, 8]], webs: [[990, 13, 530, 0.6], [977, 9, 515], [1008, 9, 514]], tips: [[965, 528, 2], [971, 529, 2], [977, 535, 2.4], [985, 540, 2.6], [992, 573, 2.8], [998, 550, 2.4], [1003, 536, 2], [1008, 528, 2], [1012, 526, 2]] });
  over(g, 'z', -19.77, 1, 11.65, { seed: 79, ends: [1494, 1560], tris: 1900, candles: [[1497, 4, 10], [1509, 4, 10], [1525, 4, 16], [1535, 4, 9]], webs: [[1528, 13, 512, 0.45], [1510, 10, 488, 0.6], [1546, 8, 490]], tips: [[1502, 480, 2], [1509, 500, 2.4], [1517, 502, 2.4], [1526, 559, 3], [1534, 527, 3], [1545, 500, 2.4]] });
  over(g, 'x', 8.01, -1, 1.12, { seed: 87, ends: [2048, 2098], tris: 900, webs: [[2075, 18, 1012, 0.5]], tips: [[2056, 1000, 3], [2063, 1012, 3], [2073, 1036, 3.6], [2080, 1049, 4], [2089, 1016, 3]] });
  over(g, 'x', 7.99, -1, 1.12, { seed: 89, ends: [1800, 1840], tris: 900, webs: [[1818, 13, 925, 0.5]], tips: [[1808, 938, 2.4], [1812, 948, 2.6], [1820, 961, 3], [1828, 938, 2.4]] });
  // high up, over the course under the vault
  over(g, 'x', 14.52, -1, TOP + 0.52, { seed: 83, ends: [1451, 1494], tris: 1500, k: 0.75, webs: [[1472, 15, 178, 0.45], [1488, 6, 160]], tips: [[1456, 190, 2.4], [1462, 160, 2.4], [1471, 236, 4.2], [1476, 185, 4], [1489, 185, 2.8]] });
};
const PIER = [14.36, 0.6], shafts = (g) => {
  { const Q = [[-1.42, 1.0], [-1.02, 0.42], [-0.86, 1.35], [-0.74, 0.55], [-0.3, 1.15], [-0.2, 0.7], [0.12, 0.3], [0.42, 1.45], [0.52, 0.8], [0.9, 0.36], [1.12, 1.05], [1.45, 0.6]]; down(g, [-9.3, -7.3], 1.66, [1, 1, -9], [[0.14, ...times(15, (i) => [(i - 7) / 7 * 1.75, 2.28 + 0.03 * sin(i * 2), 0.13 + 0.03 * sin(i * 3.1)])], ...Q.map(([a, l], i) => [0.09, [a, 2.25, 0.2], [a + 0.01, 2.25 - l * 0.3, 0.085], [a, 2.25 - l * 0.85, 0.045], [a, 2.25 - l, 0.05 + 0.012 * (i % 3)]])], { seed: 15, tris: 4200, raw: true, k: 0.95, soft: 0.07, lay: 0.03 }); }
  slab(g, [14.55, 0.8, 0.7], [1.8, 1.6, 2.0], { bevel: 0.05, T: 2.2, c: 0.8 });
  hued(g, [0.84, 0.85, 0.92], () => down(g, PIER, [[2.1, 0.78], [1.6, 0.98]], [1.12, 1.14, 1.62], [
    [0.12, [1804, 612, 8], [1801, 650, 10], [1800, 700, 11], [1799, 760, 10], [1795, 800, 16]], [0.1, [1834, 676, 13], [1832, 700, 16], [1812, 716, 13], [1808, 760, 10]], [0.14, [1853, 742, 9], [1850, 775, 10], [1846, 804, 14]],
    [0.24, [1826, 672, 10], [1836, 690, 11]], [0.24, [1806, 662, 9], [1808, 684, 10]], [0.22, [1852, 744, 9], [1856, 762, 9]], [0.2, [1818, 742, 9], [1822, 764, 10]],
    [0.13, [1776, 808, 9], [1800, 805, 14], [1830, 803, 16], [1854, 806, 15], [1870, 814, 9]], [0.12, [1784, 812, 6], [1785, 850, 5], [1784, 892, 7]], [0.12, [1822, 814, 6], [1823, 850, 5], [1822, 894, 8]], [0.14, [1858, 810, 9], [1859, 850, 9], [1862, 895, 15]], [0.16, [1870, 814, 8], [1874, 850, 9], [1884, 895, 16]]],
    { seed: 5, tris: 14000, soft: 0.07, k: 0.84, cut: 0.42, flare: [0.5, 0.35], veil: { n: 16, top: [[1788, 612], [1795, 602], [1803, 602], [1812, 610], [1819, 640], [1829, 652], [1843, 660], [1850, 684], [1858, 722], [1866, 738], [1874, 752]], low: [[1801, 868, 0.09], [1812, 862, 0.1], [1833, 860, 0.12], [1846, 874, 0.05]] } }));
  hued(g, [0.95, 0.86, 0.86], () => down(g, COL, [[1.45, 0.92], [1.3, 1.02], [1.16, 1.14], [0.92, 1.24]], [1.34, 1.34, 0.94], [
    [0.12, [1614, 672, 6], [1616, 702, 10], [1617, 735, 14], [1617, 765, 19], [1620, 788, 24]], [0.1, [1609, 706, 6], [1605, 735, 8], [1602, 765, 9], [1600, 786, 11]], 
    [0.2, [1621, 706, 7], [1625, 728, 9]], [0.26, [1624, 738, 9], [1630, 760, 12]], [0.3, [1628, 766, 13], [1634, 790, 15]], [0.18, [1604, 742, 7], [1602, 764, 8]],
    [0.14, [1607, 788, 7], [1609, 815, 8], [1603, 838, 12]], [0.14, [1629, 788, 6], [1632, 815, 8], [1640, 838, 14]], [0.12, [1537, 786, 6], [1536, 815, 5], [1533, 834, 9]]],
    { seed: 9, tris: 13000, k: 0.68, soft: 0.05, flare: [0.6, 0.4], cut: 0.32, veil: { n: 18, top: [[1552, 764], [1560, 766], [1570, 770], [1582, 766], [1590, 742], [1596, 706], [1600, 680], [1606, 664], [1624, 660]], low: [[1572, 806, 0.16], [1586, 802, 0.2]] } }));
};
const puddles = (g) => {
  // round the column and the pier
  pool(g, [[1, [1535, 830, 26], [1590, 832, 30], [1650, 829, 24], [1702, 826, 8]], [1, [1590, 836, 22], [1620, 843, 15], [1656, 848, 6]], [1, [1540, 834, 22], [1505, 844, 13], [1470, 850, 8]], [1, [1570, 842, 14], [1588, 852, 7]]], { seed: 3, tris: 2600, k: 0.95 });
  pool(g, [[1, [1690, 890, 24], [1730, 886, 24], [1790, 884, 24]], [1, [1690, 890, 16], [1656, 878, 7]], [1, [1690, 897, 16], [1662, 902, 7]], [1, [1880, 902, 14], [1950, 898, 14], [2005, 903, 8]], [1, [1950, 902, 9], [1960, 920, 5], [1985, 925, 3]], [1, [1790, 884, 10], [1880, 900, 12]]], { seed: 5, tris: 2400, k: 0.95 });
  // under the candles: at the right channel, at the left one, before the painter
  pool(g, [[1, [2190, 1256, 26], [2130, 1230, 26], [2060, 1175, 24], [1990, 1155, 20], [1955, 1150, 10]], [1, [2100, 1236, 14], [2060, 1232, 9], [2028, 1234, 7]], [1, [1990, 1165, 14], [1972, 1184, 12], [2010, 1192, 7], [2060, 1196, 5]], [1, [2160, 1262, 22], [2110, 1280, 12], [2076, 1282, 6]], [1, [2230, 1286, 26], [2270, 1304, 22], [2300, 1318, 8]], [1, [2200, 1290, 20], [2190, 1330, 19], [2205, 1344, 10]], [1, [2262, 1310, 14], [2268, 1330, 14], [2262, 1356, 5], [2258, 1376, 4]], [1, [2070, 1186, 16], [2092, 1212, 10]]], { seed: 7, tris: 5200, holes: [[2032, 1183, 22, 11], [2078, 1206, 15, 8], [2072, 1190, 9, 4], [2098, 1254, 30, 9], [2158, 1300, 20, 12], [2220, 1330, 14, 8]] });
  for (const [u, v, w] of [[2026, 1248, 12], [2052, 1258, 9], [2100, 1332, 12], [2108, 1354, 7], [2310, 1370, 6]]) pool(g, [[1, [u - w * 0.4, v - 1, w * 0.6], [u + w * 0.6, v + 1, w * 0.5]]], { seed: u, tris: 160 });
  pool(g, [[1, [1080, 1034, 14], [1130, 1034, 18], [1170, 1044, 12], [1190, 1052, 5]], [1, [1130, 1030, 12], [1170, 1024, 5], [1210, 1024, 3]], [1, [1090, 1042, 12], [1130, 1054, 9], [1170, 1064, 6], [1168, 1082, 5]], [1, [1062, 1030, 8], [1052, 1060, 5], [1068, 1076, 5]]], { seed: 13, tris: 1900 });
  pool(g, [[1, [1340, 1352, 26], [1385, 1376, 28], [1440, 1356, 14], [1455, 1344, 6]], [1, [1390, 1390, 22], [1360, 1418, 16], [1370, 1436, 8]], [1, [1310, 1352, 14], [1300, 1390, 8], [1312, 1430, 6]], [1, [1410, 1402, 20], [1440, 1420, 12]]], { seed: 17, tris: 2000 });
  pool(g, [[1, [1500, 1346, 14], [1550, 1356, 20], [1590, 1390, 22], [1600, 1420, 24], [1590, 1446, 24]], [1, [1590, 1392, 16], [1640, 1412, 11], [1702, 1420, 6]], [1, [1500, 1346, 10], [1478, 1356, 5]], [1, [1540, 1346, 8], [1542, 1332, 4]]], { seed: 19, tris: 2200 });
  pool(g, [[1, [1575, 976, 14], [1610, 984, 12], [1640, 990, 5]], [1, [1590, 990, 10], [1620, 1006, 5], [1660, 1007, 3]], [1, [1560, 970, 10], [1530, 958, 5]], [1, [1580, 988, 8], [1568, 996, 4]]], { seed: 29, tris: 1300 }); pool(g, [[1, [1680, 1012, 5], [1710, 1020, 4], [1722, 1027, 2]]], { seed: 31, tris: 260 });
  pool(g, [[1, [965, 890, 12], [1000, 890, 9], [1022, 886, 4]], [1, [985, 896, 8], [1010, 904, 4]]], { seed: 37, tris: 700 }); pool(g, [[1, [860, 898, 10], [850, 906, 7], [830, 900, 6]]], { seed: 39, tris: 400 }); pool(g, [[1, [1050, 902, 5], [1070, 898, 3]]], { seed: 38, tris: 200 });
  pool(g, [[1, [905, 798, 9], [940, 798, 7], [960, 796, 4]], [1, [925, 800, 6], [920, 806, 3]]], { seed: 41, tris: 500 }); pool(g, [[1, [925, 822, 6], [942, 821, 4]]], { seed: 43, tris: 200 }); pool(g, [[1, [1150, 797, 8], [1180, 797, 5], [1200, 800, 3]]], { seed: 45, tris: 300 }); pool(g, [[1, [1190, 818, 7], [1215, 820, 4]]], { seed: 46, tris: 200 });
  pool(g, [[1, [1335, 864, 9], [1360, 862, 8], [1382, 866, 5]], [1, [1330, 866, 6], [1312, 870, 3]]], { seed: 47, tris: 500 }); pool(g, [[1, [780, 946, 9], [810, 942, 7], [832, 940, 3]], [1, [790, 950, 6], [770, 956, 4]]], { seed: 49, tris: 500 }); pool(g, [[1, [660, 926, 8], [690, 930, 4]]], { seed: 51, tris: 300 });
  pool(g, [[1, [1030, 1340, 14], [1015, 1356, 10], [1050, 1396, 18], [1070, 1404, 6]]], { seed: 53, tris: 700 }); pool(g, [[1, [2150, 1008, 14], [2190, 1016, 12]]], { seed: 55, tris: 300 }); pool(g, [[1, [2290, 1006, 18], [2330, 1004, 10], [2345, 1012, 5]], [1, [2280, 1010, 12], [2262, 1018, 5]]], { seed: 57, tris: 700 }); pool(g, [[1, [210, 1072, 14], [235, 1070, 6]]], { seed: 59, tris: 300 });
};

export const HALLS = [(make) => {
  make('halls', 'hallWorksWest', (g) => west(g), o);
  make('halls', 'hallWorksEast', (g) => east(g), o);
  make('halls', 'hallWorksStair', (g) => { hued(g, [0.86, 0.82, 0.78], () => stairs(g)); ribs(g); }, o);
  make('halls', 'hallWorksGiant', (g) => { giant(g); smut(g); }, o); make('halls', 'hallWorksPair', (g) => pair(g), o); make('halls', 'hallWorksLow', (g) => { low(g); smut(g); }, o);
  make('halls', 'hallWorksIron', (g) => works(g), o);
  make('halls', 'hallWorksTree', (g) => tree(g), { ...o, ground: true });
  make('halls', 'hallWorksWaxLedge', (g) => ledges(g), o); make('halls', 'hallWorksWaxStone', (g) => shafts(g), o); make('halls', 'hallWorksWaxFloor', (g) => hued(g, [1.15, 1.14, 1.16], () => puddles(g)), o);
  make('halls', 'hallWorksKerb', (g) => kerbs(g), o); make('halls', 'hallWorksOuter', (g) => outside(g), o);
  make('halls', 'hallWorksTools', (g) => tools(g), { ...o, ground: true });
}];
