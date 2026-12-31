// Where the ink stands in the floors. Basins with steps down into them where the grey wells block the way; iron bars, flush with the
// floor, over the rest, which is walked on. And the places where a rail has gone and a rope between two stones takes its place, so that
// the drowned stairs behind it show.
import { E, S, at, len, lerp, sides } from '../craft.js';
import { cluster } from './kit.js';
import { balustrade } from './ground.js';
import { pick } from './bench.js';
import { m, place, OAK, EDGE, IRON, STEEL, OLD, ROPE, SHADE } from './reading-tools.js';

const { round, max, min, abs, PI } = Math;
const DEEP = 1.05, KERB = 0.44; // how deep the ink stands under the floor, how broad the kerb of a basin
const basin = (p, w, d, a = 0) => ({ p, w: w - 2 * KERB, d: d - 2 * KERB, a, depth: DEEP, rim: 0 });
const barred = (p, w, d) => ({ p, w, d, a: 0, depth: 1.5, rim: 0.2, bars: true });
export const OPEN = {
  'lamp-crossing': [basin([14, -36], 7.22, 4.76), basin([26, -36], 7.22, 4.76)],
  'great-reading-nave': [basin([130.5, 64], 13.73, 4.17, E)],
  'folio-pier': [barred([-9.6, -207], 4.2, 7.4), barred([9.6, -207], 4.2, 7.4)],
  'thread-west': [barred([-107.4, -102], 3.6, 11)],
  'glue-east': [barred([92, -101.6], 14.6, 2.7), barred([92, -74.4], 14.6, 2.7)],
  'signature-hub': [basin([0, -16], 10.83, 4.19), barred([-12.9, 14.6], 4.6, 4.2), barred([12.9, 14.6], 4.6, 4.2)],
  'sewing-frame-court': [basin([-14, 140], 8.51, 4.47), basin([14, 140], 8.51, 4.47), ...sides.flatMap((s) => [barred([s * 10.35, 107.3], 1.3, 17.4), barred([s * 10.35, 128.7], 1.3, 17.4)])],
};
const wetStone = (f) => m('stone', [0.15, 0.148, 0.14], f);

// A basin in the floor: a kerb of long stones under a worn timber edge, strapped with iron, and steps that go down into the ink
export function well(k, p, a, w = 5, d = 4) {
  const V = place(k, p, a), B = (x, z, l, q, y, h, c) => k.box(at(p, a, x, z), l, q, y, h, c, a), seed = p[0] + p[1], W = w - 2 * KERB, D = d - 2 * KERB;
  for (const s of sides) {
    const n = max(3, round(w / 1.9)); for (let i = 0; i < n; i++) B(((i + 0.5) / n - 0.5) * w, s * (d - KERB) / 2, w / n - 0.012, KERB, -0.1, 0.36, m('stone', 'stone', 0.84 + 0.36 * pick(i, s, seed)));
    for (let i = 0; i < 2; i++) B(s * (w - KERB) / 2, (i - 0.5) * D / 2, KERB, D / 2 - 0.012, -0.1, 0.36, m('stone', 'stone', 0.84 + 0.36 * pick(i, s, seed + 3)));
    B(0, s * (d - KERB) / 2, w + 0.06, KERB + 0.08, 0.26, 0.13, OAK); B(s * (w - KERB) / 2, 0, KERB + 0.08, D - 0.08, 0.26, 0.128, OAK);
    for (const u of [-1, -0.34, 0.34, 1]) B(u * (w / 2 - 0.3), s * (d - KERB) / 2, 0.16, KERB + 0.14, 0.2, 0.2, STEEL);
    for (const u of sides) k.rivet(V(u * (w / 2 - 0.3), 0.4, s * (d - KERB) / 2), [0, 1, 0], 0.04, IRON);
  }
  // steps along the far side and at one end, the lowest already drowned
  const far = Math.cos(a) * -1 < 0 ? -1 : 1; for (let i = 0; i < 2; i++) { const y = -0.3 - 0.42 * i, run = 0.36; B(0, far * (D / 2 - run * (i + 0.5)), W - 0.02, run + 0.02, y - 0.5, 0.5, wetStone(0.8 - 0.3 * i)); }
  for (let i = 0; i < 3; i++) { const y = -0.3 - 0.3 * i, run = 0.5; B(-W / 2 + run * (i + 0.5), 0, run + 0.02, D - 0.02, y - 0.5, 0.5, wetStone(0.95 - 0.25 * i)); }
  // a ladle on a chain, a ring for the lid, and what is burning on the corners
  k.tube(Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * PI * 2; return V(W / 2 - 0.03, -0.34 + Math.cos(t) * 0.16, 0.2 * D + Math.sin(t) * 0.16); }), 0.03, IRON, { n: 6, closed: true });
  for (const [x, z, weight] of [[-1, -1, 0.9], [1, -1, 0.8], [1, 1, 0.8], [-1, 1, 0.6]]) { const u = x * (w / 2 - 0.72), v = z * (d - KERB) / 2, h = 0.34 + 0.2 * pick(x, z, seed); k.whole(() => { cluster(k, at(p, a, u, v), a, 0.38, [[0, 0, h, 0.075], [0.21, 0.03, h * 0.62, 0.065], [-0.17, -0.04, h * 0.42, 0.07]]); }); }
}
// the bars, and a frame of old brass and wet stone that holds them
export function bars(k, room = k.part.id) {
  for (const { p, w, d, bars } of OPEN[room] ?? []) {
    if (!bars) continue; const along = d > w, L = along ? d : w, M = along ? w : d, a = along ? E : 0, n = max(3, round(L / 0.36)); // bars run the short way
    for (let i = 1; i < n; i++) k.box(at(p, a, (i / n - 0.5) * L), 0.1, M + 0.06, -0.07, 0.084, m('iron', 'steel', 0.72 + 0.3 * pick(i, p[0])), a);
    for (const v of M > 2 ? [-0.25, 0.25] : [0]) k.box(at(p, a, 0, v * M), L, 0.12, -0.13, 0.13, IRON, a);
    for (const s of sides) { k.box(at(p, a, 0, s * (M / 2 + 0.05)), L + 0.24, 0.12, -0.04, 0.066, OLD, a); k.box(at(p, a, s * (L / 2 + 0.05)), 0.12, M, -0.04, 0.066, OLD, a); }
    // steps under the bars at one end, and the ink over the lowest of them
    if (M > 2) for (let i = 0; i < 4; i++) k.box(at(p, a, -L / 2 + 0.45 * (i + 0.5)), 0.47, M - 0.02, -0.9 - 0.32 * i, 0.5, wetStone(1.5 - 0.25 * i), a);
  }
}

/* ---------- rails ---------- */
const point = (q) => [q.x, q.y];
// takes every whole piece of the rail along p, q out of what the common deck has laid down
function clear(k, p, q) {
  const n = len(p, q), u = [(q[0] - p[0]) / n, (q[1] - p[1]) / n], near = (x, z) => { const t = (x - p[0]) * u[0] + (z - p[1]) * u[1], v = abs((z - p[1]) * u[0] - (x - p[0]) * u[1]); return v < 0.32 && t > -0.32 && t < n + 0.32; };
  for (const [key, l] of k.root.lots) {
    if (!/^structure\|(walnut|stone)$/.test(key) || !l.runs) continue; const R = l.runs, gone = new Uint8Array(l.n); let any = false;
    for (let i = 0; i < R.length; i++) { const a = R[i], b = R[i + 1] ?? l.n; let out = b > a; for (let j = a; out && j < b; j++) { const y = l.P[j * 3 + 1] - k.y; out = y > -0.02 && y < 1.4 && near(l.P[j * 3], l.P[j * 3 + 2]); } if (out) { gone.fill(1, a, b); any = true; } }
    if (!any) continue; let m = 0; for (let i = 0; i < l.m; i += 3) if (!gone[l.I[i]]) { l.I[m] = l.I[i]; l.I[m + 1] = l.I[i + 1]; l.I[m + 2] = l.I[i + 2]; m += 3; } l.m = m;
  }
}
// The rail that passes over c, open for w metres. rope: false leaves the gap to something that stands in it
export function gap(k, c, w, rope = true) {
  if (k.muted) return; for (const e of k.c.lay.edges) {
    if (e.source.item.id !== k.part.id) continue; const p = point(e.a), q = point(e.b), n = len(p, q), t = ((c[0] - p[0]) * (q[0] - p[0]) + (c[1] - p[1]) * (q[1] - p[1])) / (n * n); if (t <= 0 || t >= 1 || len(lerp(p, q, t), c) > 1.2) continue;
    clear(k, p, q); const t0 = max(0, t - w / 2 / n), t1 = min(1, t + w / 2 / n), A = lerp(p, q, t0), C = lerp(p, q, t1); if (t0 > 0) balustrade(k, p, A); if (t1 < 1) balustrade(k, C, q); if (!rope) return;
    // low stones, iron round their heads, with a rope from ring to ring
    const N = max(2, round(len(A, C) / 2.7)), at3 = (s, y) => { const [x, z] = lerp(A, C, s); return [x, k.y + y, z]; }; for (let i = 1; i < N; i++) k.lathe(lerp(A, C, i / N), 0, [[0.24, 0], [0.22, 0.1], [0.16, 0.16], [0.14, 0.46], [0.2, 0.52], [0.2, 0.6], [0.1, 0.68], [0, 0.7]], m('stone', 'stone', 0.9 + 0.3 * pick(i, c[0])), { n: 9 });
    for (let i = 0; i < N; i++) k.tube(Array.from({ length: 9 }, (_, j) => { const f = j / 8; return at3((i + f) / N, 0.5 - 0.3 * 4 * f * (1 - f) * (0.7 + 0.5 * pick(i, c[1]))); }), 0.036, ROPE, { n: 6 });
    return;
  }
  throw Error('No rail at ' + c);
}
