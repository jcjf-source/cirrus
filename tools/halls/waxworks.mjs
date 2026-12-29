// The waxworks (stages/02): the two long walls of the hall in two storeys, the double staircase with a gallery at its far end, the ribs of the vault, the troughs that
// carry the wax and what has run down a column and a pier. They stand in one place only, so all are made in the metres of the hall: north is -z.
import { PI, TAU, abs, cos, hypot, max, min, sin } from '../propkit.mjs';
import { SQUARE, both, clamp, plate, rivet, round, socket, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond as laid, grime, slab as cut, stack as pile } from '../props_lamps9.mjs';
import { BZ, D, IR, WD } from '../props_halls1.mjs';

const { sqrt, atan2 } = Math, o = { reach: 1, deep: 0.35, rays: 10, origin: 'base', ground: false };
// These are large and stand far off: great stones, few of them, and edges only where a stone is thick enough to show one
const bond = (g, { h = 0.66, len = 1.2, ...q }) => laid(g, { h: h * 1.12, len: len * 1.2, ...q });
const stack = (g, a, b, y0, y1, { h = 0.8, len = 1.2, ...q } = {}) => pile(g, a, b, y0, y1, { h: h * 1.25, len: len * 1.4, ...q });
const slab = (g, p, s, q = {}) => cut(g, p, s, { bevel: min(...s) < 0.45 && !q.bevel ? 0 : 0.05, ...q, ...(q.cuts ? { cuts: max(1, Math.round(q.cuts * 0.55)) } : {}) });
const mould = (g, [x, y, z], [w, d], steps) => { for (const [e, h] of steps) { slab(g, [x, y + h / 2, z], [w + 2 * e, h, d + 2 * e]); y += h; } };
const iron = { ...IR, c: 0.5 }, dark = { ...IR, c: 0.32 }, wood = { ...WD, c: 0.5 };
// a round shaft in few drums, under a flared head cut with leaves
const post = (g, [x, y, z], r, h, { n = 9, k = 3, foot = true, head = r * 3 } = {}) => g.at({ p: [x, y, z] }, () => {
  const a = foot ? r * 1.5 : 0, b = h - head, L = (b - a) / k; if (foot) g.lathe([[r * 1.6, 0], [r * 1.6, a * 0.4], [r * 1.25, a * 0.55], [r * 1.4, a * 0.75], [r, a]], { n, ...D, T: 1.4 });
  times(k, (i) => g.at({ p: [0, a + i * L, 0] }, () => g.lathe([[r * 0.97, 0], [r, 0.04], [r * 0.985, L]], { n, ...D, T: 2.4, c: g.R(0.86, 1.03) })));
  if (n < 12) { g.lathe([[r, b], [r * 1.2, b + head * 0.1], [r * 1.02, b + head * 0.18], [r * 1.22, b + head * 0.48], [r * 1.62, b + head * 0.8]], { n: n + (n % 2), ripple: 0.13, ...D, T: 1 }); g.box([0, h - head * 0.1, 0], [r * 3.4, head * 0.2, r * 3.4], { ...D, bevel: 0.03, T: 2 }); return; }
  // a ring, a bell with two rows of leaves that curl over, scrolls under the corners of the slab
  const u = head / 1.5, R = r / 0.56, at = (q, y) => [0, b + y * u, q * R]; g.lathe([[r, b - 0.02], [r * 1.16, b + 0.02 * u], [r * 1.2, b + 0.08 * u], [r * 1.14, b + 0.14 * u], [r * 0.98, b + 0.17 * u], [r * 1.0, b + 0.5 * u], [r * 1.12, b + 0.9 * u], [r * 1.36, b + 1.2 * u], [r * 1.42, b + 1.24 * u]], { n: 16, ...D, T: 1, c: 0.62 });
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
    voussoirs(g, way(0), n, ring, -Z - (back ? 0.08 : -0.1), 0.1, { ...D, segs: 1, bevel: Z > 1 ? 0.04 : 0, gap: 0.014, wild: 0.015, T: 2.6, c: 1.02 });
    for (const [k, q, z] of [[ring + 0.06, 0.16, 0.13], [ring * 0.48, 0.09, 0.13]]) sweep(g, times(13, (i) => { const [x, y] = way(k)(i / 12); return [x, y, z]; }), SQUARE(q, 0.16), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c: 1.04 });
  }
}
// What carries an arch, each a model of its own, its middle at x = 0: low, one thick shaft on a plinth in front of the corner; high, a pair of thin ones, before and behind
const low = (g) => { slab(g, [0, 0.35, -0.02], [1.24, 0.7, 1.24]); slab(g, [0, 0.75, -0.02], [1.08, 0.14, 1.08]); post(g, [0, 0.8, -0.02], 0.42, LOW - 1.12, { n: 16, k: 4, head: 0.84 }); slab(g, [0, LOW - 0.16, -0.14], [1.4, 0.3, 1.8]); slab(g, [0, LOW - 0.37, -0.16], [1.22, 0.14, 1.62]); };
const pair = (g) => { const h = HIGH - LEDGE; for (const z of [-0.26, -1.4]) { slab(g, [0, 0.16, z], [0.62, 0.32, 0.62]); post(g, [0, 0.3, z], 0.29, h - 0.62, { n: 12, head: 0.8 }); } slab(g, [0, h - 0.16, -0.8], [1.0, 0.32, 2.12]); slab(g, [0, h - 0.38, -0.82], [0.82, 0.12, 1.94]); };
// the ledge between the storeys, and the course under the vault
const ledge = (g, a, b, { z = 0, back = 1.7 } = {}) => { const m = (a + b) / 2, L = b - a, k = max(1, Math.round(L / 1.9)); slab(g, [m, LEDGE - 0.16, z - back / 2 + 0.2], [L, 0.32, back + 0.44], { cuts: k }); slab(g, [m, LEDGE - 0.42, z + 0.1], [L, 0.2, 0.42], { cuts: k }); slab(g, [m, LEDGE - 1.16, z + 0.08], [L, 0.2, 0.34], { cuts: k }); slab(g, [m, LEDGE - 1.34, z + 0.04], [L, 0.16, 0.2], { cuts: k }); };
const course = (g, a, b, y = TOP, z = 0) => { const m = (a + b) / 2, L = b - a, k = max(1, Math.round(L / 2.2)); slab(g, [m, y + 0.15, z + 0.1], [L, 0.3, 0.4], { cuts: k }); slab(g, [m, y + 0.4, z + 0.16], [L, 0.22, 0.62], { cuts: k }); };
// the great shaft on a pier, from the floor to the first capital, and the bundle over it that goes up into the vault
const giant = (g, { r = 0.56, z = 0.5, top = HIGH } = {}) => {
  slab(g, [0, 0.45, z - 0.1], [1.9, 0.9, 1.7]); slab(g, [0, 0.98, z - 0.1], [1.66, 0.18, 1.5]); post(g, [0, 1.05, z], r, top - 1.35, { n: 20, k: 11, head: 1.3 }); mould(g, [0, top - 0.34, z - 0.35], [1.5, 1.7], [[0, 0.16], [0.14, 0.22]]);
  for (const e of [-1, 1]) stack(g, [e * 0.62, -0.02], [0.5, 0.5], 1, top - 0.3, { h: 0.9, len: 1, sides: '+z' + (e > 0 ? '+x' : '-x') });
  for (const [a, b, q] of [[-0.42, 0.3, 0.2], [0, 0.52, 0.25], [0.42, 0.3, 0.2]]) post(g, [a, top + 0.02, b], q, TOP + 0.9 - top, { n: 9, foot: false, head: 0.7 }); mould(g, [0, TOP + 0.7, 0.25], [1.5, 1.1], [[0, 0.18], [0.2, 0.26]]);
};
const smut = (g, k = 0.2) => grime(g, ([x, y, z]) => (y < 0.7 ? 0.22 : 0) + k * clamp((y - 13) / 9) + 0.16 * clamp(sin(x * 1.7 + z * 1.3) * sin(y * 0.9 + z * 0.4)));

/* ---------- the wall at the left ---------- */
const west = (g) => {
  g.at({ p: [-19, 0, 0], r: [0, PI / 2, 0] }, () => { // u = -z
    const L = [[-13.6, -6.2, -9.6, 2.9, LOW], [-6.2, 3.5, -2.2, 3.0, LOW], [3.5, 17, 12.6, 3.1, LOW], [17, 34.6, 27.6, 3.4, LOW]], U = [[-13.6, -6.3, -10.2, 2.5, HIGH], [-6.3, 4.3, -1.3, 3.3, HIGH], [4.3, 17, 10.4, 3.2, HIGH], [17, 34.6, 25.8, 3.5, HIGH]];
    storey(g, 0, LEDGE - 0.3, L, { Z: 0.42 }); storey(g, LEDGE, TOP, U, { h: 0.74, len: 1.35 }); for (const m of [-9.6, -2.2, 12.6]) for (const e of [-1, 1]) { const x = m + e * (m > 0 ? 3.05 : m < -5 ? 2.85 : 2.95); slab(g, [x, 0.4, -0.55], [0.86, 0.8, 0.8]); post(g, [x, 0.75, -0.55], 0.28, LOW - 1.05, { n: 12, k: 4, head: 0.8 }); slab(g, [x, LOW - 0.16, -0.5], [1.0, 0.3, 0.9]); } storey(g, TOP + 0.5, 24, [[-13.6, 34.6]], { h: 0.9, len: 1.9, c: 0.8 });
   
    ledge(g, -13.6, 34.6); course(g, -13.6, 34.6);
    // what is dark behind the arches
    for (const [a, b, y0, y1, z] of [[3.4, 36, 0, 11.6, -4.6], [-13.6, 36, LEDGE, 23, -4.4]]) g.box([(a + b) / 2, (y0 + y1) / 2, z], [b - a, y1 - y0, 0.3], { ...D, T: 5, bevel: 0, c: 0.34 });
    g.box([11, LEDGE - 0.35, -3], [49, 0.3, 3.2], { ...D, T: 5, bevel: 0, c: 0.4 }); g.box([11, 23, -3], [49, 0.3, 3.2], { ...D, T: 5, bevel: 0, c: 0.3 });
  });
  g.at({ p: [-19, 0, -34.6], r: [0, atan2(12.4, 1.7), 0] }, () => { const U = [[0, 7.9, 4, 2.4, HIGH], [7.9, 12.5, 10.5, 1.4, HIGH]]; storey(g, 0, LEDGE - 0.3, [[0, 12.5]], { h: 0.9, len: 1.8 }); storey(g, LEDGE, TOP, U, { h: 0.9, len: 1.7, n: 11 }); storey(g, TOP + 0.5, 24, [[0, 12.5]], { h: 0.9, len: 1.9, c: 0.8 }); ledge(g, 0, 12.5); course(g, 0, 12.5); g.box([6, 17, -4], [12, 10, 0.3], { ...D, T: 5, bevel: 0, c: 0.34 }); });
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
    // the way outside: its vault and the row of piers towards the clouds
    g.box([8.9, 10.7, -3.9], [20.2, 0.4, 7], { ...D, T: 4, bevel: 0, c: 0.4 });
    for (let i = 1; i < 4; i++) voussoirs(g, (t) => { const [x, y, u, v] = round(2.95, LOW + 0.05)(t); return [(outer[i - 1] + outer[i]) / 2 + x, y, u, v]; }, 11, 0.6, -6.2, -4.7, { ...D, segs: 1, bevel: 0, T: 2.6, c: 0.85 });
    g.at({ p: [0, 0, -6.2] }, () => storey(g, LOW + 0.05, 11.6, [1, 2, 3].map((i) => [outer[i - 1], outer[i], (outer[i - 1] + outer[i]) / 2, 2.95, LOW + 0.05]), { Z: 0.6, h: 0.8, len: 1.4, ring: 0.6, back: true, n: 11, c: 0.8 }));
    for (const x of outer) { slab(g, [x, 0.5, -5.4], [2.1, 1.0, 1.9]); slab(g, [x, 1.08, -5.4], [1.8, 0.18, 1.7]); stack(g, [x, -5.4], [1.3, 1.5], 1, LOW - 0.3, { h: 0.8, len: 1.2 }); slab(g, [x, LOW - 0.14, -5.4], [2.3, 0.32, 2.2]); slab(g, [x, LOW - 0.36, -5.4], [2.0, 0.14, 1.9]); }
    for (const x of [9.42, 18.3]) sweep(g, times(11, (i) => { const [a, y] = round(1.75, LOW)(i / 10); return [x, y, -3.05 + a]; }), SQUARE(0.8, 0.6), { ...D, up: [1, 0, 0], cap: false, T: 2.4, c: 0.7 });
  });
  // the column that stands alone
  g.at({ p: [COL[0], 0, COL[1]] }, () => { slab(g, [0, 0.5, 0], [2.6, 1.0, 2.6]); g.at({ r: [0, PI / 4, 0] }, () => slab(g, [0, 1.1, 0], [2.2, 0.2, 2.2])); post(g, [0, 1.1, 0], 0.92, 14.7, { n: 22, k: 9, head: 2.1 }); mould(g, [0, 15.72, 0], [2.7, 2.7], [[0.05, 0.16], [0.2, 0.26]]); });
  // a wall that ran out from the third pier, broken off
  g.at({ p: [0, 0, -20.2] }, () => {
    storey(g, 0, LEDGE - 0.9, [[14.6, 23.3, 16.75, 1.95, 5.85]], { Z: 1.3, ring: 0.5, back: true, h: 0.62, len: 1.0 }); slab(g, [18.9, LEDGE - 0.72, -0.5], [8.7, 0.34, 1.9], { cuts: 4 }); slab(g, [18.8, LEDGE - 1.0, -0.4], [8.5, 0.2, 1.5], { cuts: 3 }); slab(g, [18.8, LEDGE - 1.7, 0.06], [8.5, 0.18, 0.3], { cuts: 3 });
    for (let i = 0; i < 26; i++) { const y = 0.24 + i * 0.46, end = 25.5 - 1.5 * clamp((y - 4) / 8) + 0.32 * sin(i * 2.1) + g.R(-0.2, 0.2); let x = 23.1; while (x < end) { const n = min(g.R(0.55, 1.0), end - x + 0.25); g.at({ p: [x + n / 2, y, -0.65 + g.R(-0.06, 0.06)], r: [0, g.R(-0.05, 0.05), g.R(-0.03, 0.03)] }, () => slab(g, [0, 0, 0], [n - 0.02, 0.45, 1.35 + g.R(-0.12, 0.2)], { bevel: 0.07, c: g.R(0.72, 1) })); x += n; } }
    for (const [x, y] of [[23.6, 12.0], [24.3, 12.0], [24.0, 12.5]]) slab(g, [x, y, -0.6], [g.R(0.7, 1.2), 0.5, 1.2], { bevel: 0.1 });
    // where the arcade has lost its corner
    for (let i = 0; i < 15; i++) { const y = 6.4 + (i % 8) * 0.62, x = 14.55 + 0.35 * sin(i * 2.3) + (i > 7 ? 0.5 : 0); g.at({ p: [x, y, 0.35 + 0.25 * sin(i * 1.7)], r: [g.R(-0.2, 0.2), g.R(-0.5, 0.5), g.R(-0.25, 0.25)] }, () => slab(g, [0, 0, 0], [g.R(0.6, 1.0), g.R(0.45, 0.7), g.R(0.7, 1.1)], { bevel: 0.13, c: g.R(0.65, 0.9) })); }
  });
  for (const [x, z] of [[18.4, -28.6], [21.4, -28]]) { slab(g, [x, 0.5, z], [1.6, 1, 1.6]); post(g, [x - 0.3, 0.9, z + 0.4], 0.34, 5.1, { n: 8 }); post(g, [x + 0.4, 0.9, z + 0.4], 0.34, 5.1, { n: 8 }); slab(g, [x, 6.1, z], [2, 0.3, 1.7]); }
  // the buttress behind it
  stack(g, [20.8, -26.3], [2.0, 1.8], 0, 15.4, { h: 0.9, len: 1.4 }); mould(g, [20.8, 15.4, -26.3], [2.0, 1.8], [[0.1, 0.2], [0.24, 0.2]]); stack(g, [20.6, -26.4], [1.7, 1.6], 15.8, 20.8, { h: 0.9, len: 1.3 }); mould(g, [20.6, 20.8, -26.4], [1.7, 1.6], [[0.2, 0.24], [0.06, 0.4]]); stack(g, [20.5, -26.5], [1.2, 1.3], 21.4, 28.6, { h: 0.9, len: 1.1 });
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
    storey(g, UP, GAL - 0.4, [[-6.6, 3.0, M, R + 0.62, SP]], { Z: 1.6, ring: 0.42, h: 0.62, len: 1.05 }); const way = (k) => (t) => { const [x, y, u, v] = round(R, SP)(t); return [M + x + u * k, y + v * k, u, v]; }; voussoirs(g, way(0), 13, 0.3, -1.3, -0.5, { ...D, T: 2, segs: 1, bevel: 0, c: 0.8 }); voussoirs(g, way(0.31), 13, 0.3, -1.0, -0.22, { ...D, T: 2, segs: 1, bevel: 0, c: 0.9 });
    both((e) => { for (const [w, z, r] of [[R + 0.12, -0.75, 0.17], [R + 0.45, -0.42, 0.19], [R + 0.85, -0.05, 0.23]]) { slab(g, [M + e * w, UP + 0.3, z], [0.5, 0.6, 0.5]); post(g, [M + e * w, UP + 0.55, z], r, SP - UP - 0.75, { n: 9, head: 0.55 }); } slab(g, [M + e * (R + 0.62), SP - 0.12, -0.5], [1.5, 0.24, 1.6]); });
    slab(g, [-1.8, SP - 0.16, 0.08], [9.6, 0.2, 0.3], { cuts: 5, bevel: 0.04 });
    slab(g, [-1.8, GAL - 0.52, 0.05], [9.6, 0.24, 0.4], { cuts: 5 }); slab(g, [-1.8, GAL - 0.2, 0.0], [9.6, 0.42, 1.1], { cuts: 5 });
    // the two piers and the great arch between them
    for (const [x, w, top] of [[-7.15, 1.35, 26.6], [3.65, 1.45, 26.4]]) { stack(g, [x, -0.6], [w, 1.7], UP - 0.4, GAL - 0.5, { h: 0.7, len: 1.1 }); mould(g, [x, GAL - 0.6, -0.5], [w, 1.8], [[0.1, 0.2], [0.2, 0.3]]); slab(g, [x, GAL + 0.55, -0.4], [w + 0.1, 1.1, 1.7]); mould(g, [x, GAL + 1.05, -0.4], [w + 0.1, 1.7], [[0.08, 0.12], [0.16, 0.14]]); stack(g, [x, -0.7], [w - 0.15, 1.5], GAL + 1.3, top - 1.5, { h: 0.75, len: 1.1 }); mould(g, [x, top - 1.5, -0.7], [w - 0.15, 1.5], [[0.05, 0.3], [0.14, 0.5], [0.26, 0.4], [0.4, 0.3]]);
      const e = x < 0 ? 1 : -1; post(g, [x + e * (w / 2 + 0.3), GAL + 0.1, -0.7], 0.3, top - GAL - 0.4, { n: 12, head: 1.0 }); slab(g, [x + e * (w / 2 + 0.3), top - 0.15, -0.7], [1, 0.3, 1.4]); }
    storey(g, 25.8, 31.5, [[-7.9, 4.4, M - 0.1, 4.5, 26]], { Z: 1.4, ring: 0.8, h: 0.95, len: 1.9, n: 17, c: 0.86 });
  });
  // the sides of that bay, and the end wall with an arch over the head of either stair
  for (const [x, e] of [[-7.8, -1], [4.35, 1]]) g.at({ p: [x, 0, 0], r: [0, e * PI / 2, 0] }, () => { const [a, b] = e > 0 ? [38, 47] : [-47, -38]; storey(g, GAL, 31.5, [[a, b]], { Z: 0.6, h: 1.0, len: 2.1, c: 0.8 }); });
  g.at({ p: [0, 0, -47] }, () => {
    const W = [[-17.4, -7.8, -11.2, 3.05, 16.2]], E = [[4.4, 15, 9.8, 3.05, 16.7]]; for (const [C, m, w, s] of [[W, -11.2, 3.05, 16.2], [E, 9.8, 3.05, 16.7]]) { storey(g, GAL - 0.2, 20.8, C, { Z: 1.4, h: 0.85, len: 1.6, n: 13, c: 0.92 }); storey(g, 21.4, 31.5, [C[0].slice(0, 2)], { Z: 1, h: 1.0, len: 2.1, c: 0.8 }); course(g, C[0][0], C[0][1], 20.8); both((e) => { for (const [d, z] of [[0.05, -0.3], [0.7, 0.1]]) post(g, [m + e * (w + d), GAL, z], 0.27, s - GAL - 0.3, { n: 9, head: 0.8 }); slab(g, [m + e * (w + 0.4), s - 0.16, -0.4], [1.7, 0.32, 1.7]); }); }
    // the apse behind the gallery
    storey(g, GAL, 26, [[-7.7, 4.3, -1.6, 2.6, 17.6]], { Z: 0.6, h: 1.0, len: 1.9, n: 13, c: 0.8 }); g.box([-1.6, 16, -1.6], [6, 12.4, 0.2], { ...D, T: 5, bevel: 0, c: 0.4 }); 
    both((e) => { if (e < 9) return; sweep(g, times(9, (i) => { const a = (i / 8) * 1.35; return [-1.6 + e * 4.4 * cos(a), 18.4 + 5.2 * sin(a), 0.4 + 7.6 * sin(a) * 0.9]; }), SQUARE(0.34, 0.4), { ...D, up: [0, 1, 0], T: 3, c: 0.8 }); });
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

/* ---------- iron: two troughs, the wheels their chains run over, a crane ---------- */
// from the lip a up to b, r thick; straps at those places, and the chains go up from them
const trough = (g, a, b, r, straps) => {
  const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), yaw = atan2(b[0] - a[0], b[2] - a[2]), pitch = Math.asin((b[1] - a[1]) / L);
  g.at({ p: a, r: [-pitch, yaw, 0] }, () => { // +z from the lip upwards
    const C = (q, y = 0.16) => times(11, (i) => { const t = PI + (i / 10) * PI; return [cos(t) * r * q, sin(t) * r * q * 1.02 + r * y]; }), rust = { ...BZ, c: [1.9, 1.5, 1.15], T: 1.6 };
    plate(g, [...C(1, 0.28), ...C(0.86, 0.34).reverse()], 0, L, { ...rust, bevel: 0.015 }); for (const z of [0.09, L * 0.17, L * 0.5, L - 0.09]) plate(g, [...C(1.1, 0.34), ...C(0.98, 0.3).reverse()], z - 0.07, z + 0.07, { ...rust, c: [1.3, 1.0, 0.8] });
    plate(g, C(0.97, 0.3), L - 0.1, L, { ...rust, c: [0.5, 0.35, 0.28] }); both((s) => sweep(g, [[s * r * 0.95, r * 0.36, 0], [s * r * 0.95, r * 0.36, L]], SQUARE(0.16, 0.1), { ...rust, up: [0, 1, 0] }));
    for (const z of straps) { const P = [[-r * 0.3, r * 1.95], [-r * 1.0, r * 1.0], ...C(1.1, 0.2), [r * 1.0, r * 1.0], [r * 0.3, r * 1.95]].map(([x, y]) => [x, y, z]); sweep(g, P, SQUARE(0.26, 0.07), { ...iron, c: 0.75, up: () => [0, 0, 1] }); g.box([0, r * 1.92, z], [r * 0.9, 0.12, 0.24], { ...iron, bevel: 0.02 }); both((s) => { rivet(g, [s * r * 1.2, r * 0.45, z], [s, 0, 0], 0.09, 'iron'); g.tube(times(9, (i) => { const q = (i / 8) * TAU; return [s * r * 0.25 + cos(q) * 0.16, r * 1.92 + 0.22 + sin(q) * 0.2, z]; }), 0.05, { n: 5, ...iron }); }); }
  });
};
const wheel = (g, p, r, yaw, up = 1.6) => g.at({ p, r: [0, yaw, 0] }, () => { const Q = (q, z = 0) => times(21, (i) => { const a = (i / 20) * TAU; return [cos(a) * q, sin(a) * q, z]; }); for (const z of [-0.13, 0.13]) g.tube(Q(r, z), 0.07, { n: 4, ...dark }); g.tube(Q(r * 0.9), 0.11, { n: 4, ...dark }); g.tube(Q(r * 0.24), 0.1, { n: 3, ...dark }); times(6, (i) => { const a = (i / 6) * TAU; g.tube([[0, 0, 0], [cos(a) * r * 0.88, sin(a) * r * 0.88, 0]], 0.065, { n: 4, ...dark }); }); both((s) => g.box([0, up / 2, s * 0.26], [0.26, up + 0.5, 0.08], { ...dark })); g.box([0, up + 0.3, 0], [0.7, 0.3, 0.8], { ...dark }); });
const works = (g) => {
  trough(g, [-9.75, 4.35, -7.9], [-17.6, 6.35, -15.0], 0.86, [3.6, 8.2]); trough(g, [8.19, 4.72, -18.6], [13.9, 5.98, -19.5], 0.62, [1.9, 4.6]);
  // the arm on the wall that the upper end hangs from, and the one on the pier at the right
  g.box([-16.2, 9.6, -14.5], [5.4, 0.3, 0.34], { ...wood, bevel: 0.03 }); sweep(g, [[-18.8, 7.0, -14.5], [-15.9, 9.5, -14.5]], SQUARE(0.26, 0.26), { ...wood, up: [0, 0, 1] }); g.box([-18.7, 8.2, -14.5], [0.3, 3.4, 0.34], { ...wood }); wheel(g, [-15.4, 8.6, -14.5], 0.46, 0.35, 0.7);
  g.box([13.4, 9.1, -19.6], [4.2, 0.26, 0.3], { ...wood, c: 0.6 }); sweep(g, [[15, 6.9, -19.6], [12.6, 9.0, -19.6]], SQUARE(0.24, 0.24), { ...wood, c: 0.6, up: [0, 0, 1] }); wheel(g, [12.5, 8.3, -19.6], 0.34, 0.35, 0.5);
  wheel(g, [-14.8, 18.1, -10.1], 0.76, 0.35, 1.5); wheel(g, [11.2, 23.0, -22.2], 1.15, 0.35, 1.8); g.box([-16.9, 19.9, -10.1], [4.4, 0.4, 0.5], { ...wood }); g.box([13.0, 25.0, -22.2], [4.4, 0.4, 0.5], { ...wood });
  // the crane outside, out of use
  both((s) => sweep(g, [[23.0, 3.4, -20.2 + s * 0.3], [28.8, 5.9, -20.4 + s * 0.12]], SQUARE(0.2, 0.34), { ...D, c: 0.8, up: [0, 1, 0] })); times(6, (i) => { const t = (i + 0.5) / 6; g.box([23 + 5.8 * t, 3.4 + 2.5 * t, -20.3], [0.12, 0.14, 0.6], { ...D, c: 0.7 }); }); wheel(g, [28.8, 5.8, -20.4], 0.34, 0, 0.0); g.tube([[23, 6.0, -20.3], [28.9, 6.2, -20.4]], 0.035, { n: 3, ...iron });
};

/* ---------- what the work is done with ---------- */
const rust = { ...IR, c: [1.1, 0.95, 0.84] }, plain = { ...IR, c: 0.72 }, oak = { ...WD, T: 2.6, c: [1.0, 1.02, 1.0] }, IVORY = { tile: 'wax', T: 1.2, c: [0.86, 0.82, 0.72] };
// A pot on its stand over a fire: 3.9 m to the rim, ky squeezes it
const pot = (g, p, k, ky, yaw) => g.at({ p, r: [0, yaw, 0], s: [k, k * ky, k] }, () => {
  g.lathe([[1.8, 2.06], [1.92, 2.08], [1.96, 2.14], [1.94, 2.22], [1.86, 2.22]], { n: 44, ...rust }); g.lathe([[1.5, 1.2], [1.74, 1.2], [1.76, 1.3], [1.74, 1.4], [1.5, 1.4], [1.5, 1.2]], { n: 40, ...plain });
  g.lathe([[1.62, 0], [2.0, 0], [2.0, 0.14], [1.9, 0.2], [1.66, 0.2], [1.6, 0.1]], { n: 36, ...plain }); g.lathe([[0, 0.05], [1.0, 0.09], [1.64, 0.04]], { n: 20, tile: 'ash', T: 1.5, c: 0.5 });
  times(4, (i) => g.at({ r: [0, (i / 4) * TAU + PI / 4, 0] }, () => { sweep(g, [[0, 1.62, 1.72], [0, 1.35, 1.92], [0, 0.95, 1.92], [0, 0.5, 1.98], [0, 0.18, 2.16], [0, 0.07, 2.5]], SQUARE(0.36, 0.12), { ...plain, up: [1, 0, 0].reverse() }); }));
  times(4, (i) => g.at({ r: [0, (i / 4) * TAU, 0] }, () => { g.box([0, 3.12, 1.86], [0.24, 0.34, 0.2], { ...rust, bevel: 0.04 }); g.lathe([[0, 0], [0.12, 0], [0.1, 0.1], [0, 0.12]].map(([a, b]) => [a, 3.28 + b]), { n: 6, ...rust }); g.tube(times(21, (q) => { const a = (q / 20) * TAU; return [sin(a) * 0.4, 2.76 + cos(a) * 0.4, 1.99 - 0.02 * cos(a)]; }), 0.062, { n: 7, ...plain }); }));
  times(11, (i) => { const a = (i / 11) * TAU + 0.3, q = g.R(1.3, 1.6); g.tube([[sin(a) * q, 0.14, cos(a) * q], [-sin(a) * 0.1, 0.62, -cos(a) * 0.1]], g.R(0.1, 0.15), { n: 7, tile: 'wood', T: 0.8, c: [0.5, 0.36, 0.28], cap: true }); });
  times(6, (i) => socket(g, 'flame', [i ? sin(i * 1.26) * 0.75 : 0, 0.26, i ? cos(i * 1.26) * 0.75 : 0], { size: i ? 2.5 : 2.9 }));
});
const table = (g, x, z, yaw, L, W, h = 1.1, k = 1) => g.at({ p: [x, 0, z], r: [0, yaw, 0] }, () => {
  const n = 4; times(n, (i) => g.box([g.R(-0.04, 0.04), h - 0.07, (i + 0.5 - n / 2) * W / n], [L + g.R(-0.05, 0.05), 0.14, W / n - 0.022], { ...oak, T: 1.3, bevel: 0.025, c: k * g.R(0.85, 1.12) }));
  both((s) => { both((t) => g.box([s * (L / 2 - 0.3), (h - 0.14) / 2, t * (W / 2 - 0.18)], [0.24, h - 0.14, 0.24], { ...oak, bevel: 0.03, c: k * 0.85 })); g.box([0, h - 0.25, s * (W / 2 - 0.16)], [L - 0.5, 0.2, 0.1], { ...oak, c: k * 0.75, bevel: 0.02 }); g.box([0, 0.3, s * (W / 2 - 0.18)], [L - 0.5, 0.15, 0.12], { ...oak, c: k * 0.8, bevel: 0.02 }); g.box([s * (L / 2 - 0.3), 0.42, 0], [0.12, 0.15, W - 0.4], { ...oak, c: k * 0.8, bevel: 0.02 }); });
});
// a block to cast in: ribs down its sides, holes in its top
const block = (g, x, y, z, yaw, L, W, h, n, m, { round: disc = false, rods = 0, c = 1.5 } = {}) => g.at({ p: [x, y, z], r: [0, yaw, 0] }, () => {
  const Q = { ...D, T: 1.6, c: [c * 0.36, c * 0.345, c * 0.33] }, hole = { ...IR, c: 0.06 }, N = max(2, Math.round(L / 0.27)), M = max(2, Math.round(W / 0.27)), top = 0.14; g.box([0, h / 2 - 0.03, 0], [L - 0.16, h - 0.1, W - 0.16], { ...IR, c: 0.16, bevel: 0 }); g.box([0, 0.05, 0], [L + 0.06, 0.1, W + 0.06], { ...Q, bevel: 0.02 });
  times(N + 1, (i) => both((s) => g.box([(i / N - 0.5) * (L - 0.1), h / 2, s * (W / 2 - 0.05)], [0.1, h - 0.16, 0.12], { ...Q, bevel: 0.03, skip: '-y+y' }))); times(M - 1, (i) => both((s) => g.box([s * (L / 2 - 0.05), h / 2, ((i + 1) / M - 0.5) * (W - 0.1)], [0.12, h - 0.16, 0.1], { ...Q, bevel: 0.03, skip: '-y+y' })));
  const A = L + 0.04, B = W + 0.04, a = A / (n + 0.22), b = B / (m + 0.22), y0 = h - top / 2; // bars crossing: what they leave open is the holes
  if (disc) { g.box([0, y0, 0], [A, top, B], { ...Q, bevel: 0.025 }); times(n, (i) => times(m, (j) => g.at({ p: [(i + 0.5 - n / 2) * a, h, (j + 0.5 - m / 2) * b] }, () => { g.lathe([[0, 0.006], [min(a, b) * 0.34, 0.006]], { n: 14, ...hole }); g.lathe([[min(a, b) * 0.34, 0], [min(a, b) * 0.36, 0.025], [min(a, b) * 0.43, 0.02], [min(a, b) * 0.45, 0]], { n: 14, ...Q }); if (i * 3 + j < rods * 2 && (i * 3 + j) % 2 === 0) g.tube([[0, -0.1, 0], [0.02, 0.2, 0.01], [0.05, 0.42, 0]], 0.028, { n: 5, tile: 'wood', T: 0.6, c: 0.4 }); }))); }
  else { times(n + 1, (i) => g.box([(i - n / 2) * a, y0, 0], [a * 0.4, top, B], { ...Q, bevel: 0.02 })); times(m + 1, (j) => g.box([0, y0 - 0.004, (j - m / 2) * b], [A, top, b * 0.4], { ...Q, bevel: 0.02 })); g.box([0, h - top - 0.05, 0], [A - 0.1, 0.02, B - 0.1], { ...hole, bevel: 0 }); }
});
const cask = (g, x, y, z, r, h, k = 1, open = false) => g.at({ p: [x, y, z], r: [0, g.R(TAU), 0] }, () => { const n = 14, q = (t) => r * (0.84 + 0.62 * t * (1 - t)); times(n, (i) => g.at({ r: [0, (i / n) * TAU, 0] }, () => sweep(g, times(6, (j) => [0, (j / 5) * h, q(j / 5) - 0.03]), SQUARE(r * 0.45, 0.06), { ...oak, up: [0, 0, 1], T: 1.4, c: k * g.R(0.72, 1.05) }))); for (const t of [0.08, 0.3, 0.7, 0.92]) { const e = q(t) + 0.005; g.lathe([[e, t * h - 0.04], [e + 0.025, t * h - 0.04], [e + 0.025, t * h + 0.04], [e, t * h + 0.04]], { n: 18, ...IR, c: 0.6 }); } g.lathe([[r * 0.8, h * (open ? 0.7 : 0.94)], [0, h * (open ? 0.7 : 0.94)]], { n: 14, ...oak, c: k * (open ? 0.25 : 0.6) }); });
// a standing light for thirteen candles: a ring of eight, four above it, one on top
const tree = (g) => { const k = { ...BZ, c: 0.62 }, ringOf = (q, y) => times(25, (i) => { const a = (i / 24) * TAU; return [sin(a) * q, y, cos(a) * q]; });
  for (const [r0, r1, a, b] of [[0.05, 0.05, 0.3, 3.4]]) g.tube([[0, a, 0], [0, b, 0]], r0, { n: 8, ...k }); for (const y of [0.75, 1.45, 2.05]) g.lathe([[0.05, y - 0.06], [0.1, y - 0.03], [0.1, y + 0.03], [0.05, y + 0.06]], { n: 10, ...k });
  times(3, (i) => g.at({ r: [0, (i / 3) * TAU + 0.5, 0] }, () => { g.tube([[0, 0.7, 0.03], [0, 0.42, 0.14], [0, 0.2, 0.38], [0, 0.1, 0.62], [0, 0.04, 0.72], [0, 0.1, 0.8], [0, 0.17, 0.74], [0, 0.12, 0.68]], 0.038, { n: 6, ...k }); g.tube([[0, 2.3, 0.04], [0, 2.5, 0.2], [0, 2.42, 0.32], [0, 2.32, 0.26]], 0.025, { n: 5, ...k }); }));
  sweep(g, ringOf(0.62, 2.62), SQUARE(0.03, 0.15), { ...k, up: [0, 1, 0], cap: false }); times(4, (i) => { const a = (i / 4) * TAU; g.tube([[0, 2.5, 0], [sin(a) * 0.4, 2.62, cos(a) * 0.4], [sin(a) * 0.62, 2.62, cos(a) * 0.74]], 0.026, { n: 5, ...k }); });
  const cup = (x, y, z, down) => g.at({ p: [x, y, z] }, () => { g.lathe([[0.02, -0.07], [0.05, -0.05], [0.11, -0.02], [0.12, 0.02], [0.1, 0.01], [0, 0]], { n: 9, ...k }); if (down) g.lathe([[0, -0.32], [0.03, -0.26], [0.03, -0.06]], { n: 5, ...k }); }); times(8, (i) => { const a = ((i + 0.5) / 8) * TAU; cup(sin(a) * 0.62, 2.78, cos(a) * 0.62, true); }); times(4, (i) => { const a = ((i + 0.5) / 4) * TAU; cup(sin(a) * 0.36, 3.14, cos(a) * 0.36); g.tube([[0, 2.9, 0], [sin(a) * 0.24, 2.92, cos(a) * 0.24], [sin(a) * 0.36, 3.12, cos(a) * 0.36]], 0.022, { n: 5, ...k }); }); cup(0, 3.5, 0);
};
const jug = (g, x, z, h, k = 1) => g.at({ p: [x, 0, z] }, () => g.lathe([[h * 0.24, 0], [h * 0.36, h * 0.2], [h * 0.38, h * 0.45], [h * 0.24, h * 0.72], [h * 0.13, h * 0.82], [h * 0.17, h * 0.95], [h * 0.1, h * 0.96]], { n: 14, ...D, bevel: 0, c: [k * 0.62, k * 0.5, k * 0.38] }));
const tub = (g, p, yaw) => g.at({ p, r: [0, yaw, 0] }, () => {
  for (const y of [0.3, 1.5]) g.lathe([[1.6, y], [1.66, y + 0.02], [1.66, y + 0.14], [1.6, y + 0.16]], { n: 40, ...plain }); times(7, (i) => g.at({ r: [0, (i / 7) * TAU, 0] }, () => { g.box([0, 0.36, 1.78], [0.2, 0.72, 0.34], { ...plain, bevel: 0.04 }); }));
  g.lathe([[1.42, 2.2], [1.46, 2.4], [1.6, 2.45], [1.74, 2.38], [1.77, 2.24], [1.71, 2.12]], { n: 40, ...IVORY, ripple: 0.012 }); times(24, (i) => { const a = (i / 24) * TAU + g.R(-0.09, 0.09), l = [1.5, 0.5, 0.9, 0.35, 1.9, 0.6, 1.2, 0.4][i % 8] * g.R(0.8, 1.15), w = g.R(0.06, 0.11), q = (h) => [sin(a) * 1.71, h, cos(a) * 1.71]; g.at({ p: q(2.3 - l) , r: [0, a, 0] }, () => g.lathe([[0, 0], [w * 0.7, 0.05], [w * 0.62, 0.16], [w * 0.6, l * 0.55], [w * 1.2, l * 0.85], [w * 1.7, l]], { n: 7, ...IVORY })); });
});
const RUNS = [[-6.72, -5.6, [[-16.7, -10.75], [-9.35, -3.8], [3, 10.62], [12.25, 19.4]]], [5.5, 6.68, [[-16.4, -10], [-7.9, -4.2], [4.1, 9.9], [11.6, 16.5]]]];
const tools = (g) => {
  pot(g, [-14.09, 0, 7.4], 0.96, 1.04, -0.13); pot(g, [-13.5, 0, -19.3], 1.04, 0.84, 0.4); pot(g, [8.0, 0, -18.5], 0.93, 0.79, 0.2);
  tub(g, [-9.3, 0, -7.3], 0.3);
  // the kerbs of the channels, the walls inside them, the stones that bridge them
  for (const [a, b, L] of RUNS) for (const [p, q] of L) { both((s) => { const x = s < 0 ? a : b; let k = p - 0.38; while (k < q + 0.3) { const n = min(g.R(0.55, 1.2), q + 0.4 - k); if (n < 0.3) break; slab(g, [x + s * (0.27 + g.R(-0.03, 0.05)), 0.02 + g.R(0, 0.06), k + n / 2], [g.R(0.5, 0.66), 0.2, n - 0.03], { bevel: 0.06, T: 2.2, c: g.R(0.66, 0.92), skip: '-y' }); k += n; } g.box([x + s * 0.05, -0.22, (p + q) / 2], [0.1, 0.5, q - p], { ...D, T: 2, bevel: 0, c: 0.55 }); }); for (const z of [p - 0.05, q + 0.05]) g.box([(a + b) / 2, -0.2, z], [b - a, 0.5, 0.1], { ...D, T: 2, bevel: 0, c: 0.55 }); for (const z of [p - 0.2, q + 0.2]) slab(g, [(a + b) / 2, 0.02, z], [b - a, 0.24, 0.42], { bevel: 0.05, T: 2.2, c: 0.78, skip: '-y' }); }
  for (const [x, z0, z1] of [[-6.16, 10.55, 12.3], [6.09, 9.85, 11.65], [-6.16, -10.8, -9.3]]) { slab(g, [x, 0.11, (z0 + z1) / 2], [1.95, 0.16, z1 - z0], { bevel: 0.05, T: 2.6, c: 0.78, cuts: 3 }); for (const z of [z0 + 0.1, z1 - 0.1]) slab(g, [x, 0.17, z], [2.15, 0.15, 0.24], { bevel: 0.04, T: 2, c: 0.78 }); }
  table(g, 8.75, 6.25, -PI / 2 + 0.03, 4.0, 1.5); table(g, 8.95, 12.7, -PI / 2 + 0.02, 4.2, 1.55); table(g, -8.6, 8.55, PI / 2, 2.9, 1.65, 1.05, 0.95); table(g, 8.6, -11.0, -PI / 2 + 0.25, 3.6, 1.35, 1.0, 0.8); table(g, -14.9, 13.3, -0.1, 4.7, 2.2, 1.15, 1.5);
  block(g, 9.0, 0, 15.85, -PI / 2 + 0.2, 1.6, 1.35, 0.98, 4, 3, { c: 2.1 }); block(g, -11.0, 0, -5.55, -0.5, 1.75, 1.05, 1.05, 4, 2, { c: 1.7 }); block(g, -12.15, 0, -7.0, -0.42, 1.75, 1.1, 1.12, 4, 2); block(g, -11.45, 0, 14.75, -0.2, 1.38, 1.36, 1.02, 3, 3, { round: true, rods: 4, c: 1.2 }); block(g, -4.5, 0, 17.65, 0.25, 0.85, 1.0, 0.75, 2, 2, { c: 1.2 }); block(g, 9.2, 0, -14.6, 0.3, 1.3, 1.1, 1.1, 3, 2);
  block(g, -14.55, 1.15, 13.15, -0.28, 1.75, 1.45, 0.24, 4, 3, { c: 1.2 }); block(g, -13.25, 1.15, 13.35, -0.24, 0.72, 1.45, 0.22, 2, 3, { c: 1.2 });
  // the rack of dipped candles
  g.at({ p: [-9.43, 0, 14.05], r: [0, 0.27, 0] }, () => { const L = 1.36, k = { ...IR, c: 0.42 };
    both((s) => { sweep(g, [[s * L, 0, 0.62], [s * L, 0.5, 0.5], [s * L, 1.02, 0.42]], SQUARE(0.09, 0.09), { ...k, up: [1, 0, 0] }); sweep(g, [[s * L, 0, 0.1], [s * L, 1.98, 0]], SQUARE(0.09, 0.09), { ...k, up: [1, 0, 0] }); sweep(g, [[s * L, 0, -0.62], [s * L, 0.4, -0.35], [s * L, 0.8, 0]], SQUARE(0.07, 0.07), { ...k, up: [1, 0, 0] }); g.box([s * L, 1.0, 0.2], [0.07, 0.07, 0.5], k); g.box([s * L, 0.1, 0], [0.07, 0.07, 1.2], k); });
    for (const [y, z, n, l] of [[1.94, 0.0, 12, 0.6], [1.86, 0.2, 0, 0], [1.02, 0.42, 12, 0.6], [0.94, 0.2, 0, 0]]) { g.box([0, y, z], [2 * L + 0.24, 0.07, 0.07], { ...k, bevel: 0.012 }); times(n, (i) => { const x = ((i + 0.5) / n - 0.5) * 2.5 + g.R(-0.03, 0.03), h = l + g.R(-0.1, 0.14), o = i % 2 ? 0.05 : -0.05; g.tube([[x, y + 0.06, z + o * 0.6], [x, y - 0.13, z + o]], 0.012, { n: 3, ...k }); g.at({ p: [x, y - 0.12 - h, z + o], r: [g.R(-0.05, 0.05), g.R(TAU), g.R(-0.05, 0.05)] }, () => g.lathe([[0, 0], [0.034, 0.03], [0.047, 0.12], [0.044, h * 0.6], [0.036, h - 0.04], [0.008, h]], { n: 7, ...IVORY, c: [0.98, 0.78, 0.52] })); }); } });
  // casks, jugs, billets, two courses of dressed stone
  cask(g, -16.8, 0, 9.85, 0.98, 1.5, 0.8, true); cask(g, -18.0, 0, 3.2, 0.46, 1.15, 0.95, true); jug(g, -17.0, 3.6, 0.85); jug(g, -16.35, 4.2, 0.8, 0.9); cask(g, 8.13, 0, 9.72, 0.42, 0.85, 0.9, true); cask(g, 8.75, 0, 17.6, 0.68, 1.15, 0.8); for (const [x, y, z] of [[-6.2, 0, -23.4], [-7.1, 0, -23.2], [-6.6, 0.95, -23.3], [-5.3, 0, -23.8], [11.4, 0, -14.4], [12.6, 0, -14.1]]) cask(g, x, y, z, 0.48, 0.95, 0.7);
  for (const [a, b, q] of [[[-10.7, 0.34, 8.5], [-9.5, 0.4, 9.15], 0.34], [[-10.5, 0.2, 9.2], [-9.6, 0.22, 9.6], 0.2]]) g.tube([a, [(a[0] + b[0]) / 2, a[1] + 0.05, (a[2] + b[2]) / 2 - 0.06], b], q, { n: 11, tile: 'wood', T: 3.4, c: [0.62, 0.52, 0.42], cap: true });
  for (const [x, y, z, w, d, a] of [[5.2, 0.27, 17.75, 0.98, 1.05, 0.04], [6.2, 0.27, 17.7, 0.98, 1.05, -0.02], [5.15, 0.82, 17.7, 0.95, 1.1, 0.12], [6.15, 0.82, 17.72, 1.0, 1.02, -0.05]]) g.at({ p: [x, y, z], r: [0, a, 0] }, () => slab(g, [0, 0, 0], [w, 0.52, d], { bevel: 0.07, T: 2.4, c: g.R(0.62, 0.74) }));
  // a stool, billets under the table
  g.at({ p: [8.06, 0, -7.33] }, () => { g.lathe([[0, 0.62], [0.36, 0.62], [0.36, 0.72], [0, 0.72]], { n: 12, ...oak }); times(3, (i) => { const a = i * 2.1; g.tube([[sin(a) * 0.4, 0, cos(a) * 0.4], [sin(a) * 0.2, 0.64, cos(a) * 0.2]], 0.045, { n: 5, ...oak }); }); }); times(6, (i) => g.tube([[7.6 + g.R(-0.2, 0.2), 0.08 + 0.05 * i, 8.5 + g.R(-0.3, 0.3)], [8.6 + g.R(-0.2, 0.2), 0.08 + 0.04 * i, 9.0 + g.R(-0.3, 0.3)]], 0.06, { n: 5, ...oak, c: 0.6, cap: true }));
};
export const HALLS = [(make) => {
  make('halls', 'hallWorksWest', (g) => west(g), o);
  make('halls', 'hallWorksEast', (g) => east(g), o);
  make('halls', 'hallWorksStair', (g) => { stairs(g); ribs(g); }, o);
  make('halls', 'hallWorksGiant', (g) => { giant(g); smut(g); }, o); make('halls', 'hallWorksPair', (g) => pair(g), o); make('halls', 'hallWorksLow', (g) => { low(g); smut(g); }, o);
  make('halls', 'hallWorksIron', (g) => works(g), o);
  make('halls', 'hallWorksTree', (g) => tree(g), { ...o, ground: true });
  make('halls', 'hallWorksTools', (g) => tools(g), { ...o, ground: true });
}];
