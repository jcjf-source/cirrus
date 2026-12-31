// Small tools shared by the two reading levels: a local frame, paper that follows a path, books that lie open, pens.
import { at } from '../craft.js';
import { T } from '../../../gfx.js';
import { INK } from './materials.js';
import { pick, TAU } from './bench.js';

const { min, max, abs, sin, cos, hypot, PI } = Math;
export const m = (key, ink, f = 1) => [key, (typeof ink === 'string' ? INK[ink] : ink).map((v) => v * f)];
export const OAK = m('walnut', [0.3, 0.185, 0.118]), DEEP = m('walnut', 'walnut'), SHADE = m('walnut', 'umber'), PIT = m('walnut', 'recess'), EDGE = m('walnut', 'burl'), IRON = m('iron', 'iron'), STEEL = m('iron', 'steel'), BRASS = m('brass', 'brass'), OLD = m('brass', 'bronze'), STONE = m('stone', 'stone'), PALE = m('stone', 'pale'), PAPER = m('paper', 'paper'), CREAM = m('paper', 'cream'), WAX = m('wax', 'tallow'), RED = m('lacquer', 'red'), CORD = m('lacquer', 'cord'), INKY = m('ink', 'ink'), COPPER = m('brass', [0.52, 0.2, 0.085]), ROPE = m('linen', [0.42, 0.31, 0.17]);

// x across the front, y over the floor, z towards the reader
export const place = (k, p, a) => (x, y, z = 0) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; };
export const boxes = (k, p, a) => (x, z, w, d, y, h, c, turn = 0) => k.box(at(p, a, x, z), w, d, y, h, c, a + turn);
// boards cut to an outline seen from the side, [[z, y], ...], and `w` broad across the front
export const side = (k, p, a) => (x, w, P, c) => k.section(at(p, a, x, 0), a + PI / 2, P, w, c);

// what hangs over a room or a bridge: beams, ribs and arches throw no bars over a floor people fight on
export const aloft = (k, draw) => k.overhead(draw);
// and what is too small for its shadow to be missed: papers, pens and candles on a table that throws one itself
export const trifles = aloft;
// The same bench for what is only ever seen from far off: its edges are left sharp, its curves have fewer corners, its rivets are left out. A fifth of the triangles
export function plain(k) { const b = Object.create(k); b.prism = (l, h, c, o) => k.prism(l, h, c, { ...o, b: 0 }); b.rivet = () => {}; b.sweep = (p, a, y, r, cut, c, o = {}) => k.sweep(p, a, y, r, cut, c, { ...o, n: o.n > 4 ? Math.min(o.n, 12) : 1 }); return b; }
// From one end of the level to the other the air takes nine tenths of everything: past 300 m a room is not drawn, and past 170 m only what
// it is built of, no wax, paper or brass. From inside `walls` one looks
// out through gates only, there it ends sooner. Asked once per level, of the depth in the picture, by which the haze goes as well
const BUILT = new Set(['walnut', 'stone', 'ashlar', 'masonry', 'iron', 'spines', 'plank', 'pave']);
export function beyond(k, walls) {
  const { c } = k.root, box = new T.Box3(), look = new T.Vector3(), q = new T.Vector3(); let all;
  c.watching.push(({ cam }) => {
    all ??= c.w.g.children.filter((o) => o.isMesh && o.userData.layer === 'structure' && o.userData.part !== 'Bridges').map((o) => { o.geometry.computeBoundingBox(); return [o, o.geometry.boundingBox.clone(), BUILT.has(o.name.split(' / ')[2])]; });
    cam.getWorldDirection(look); const [x0, z0, x1, z1] = walls, { x, z } = cam.position, far = x > x0 && x < x1 && z > z0 && z < z1 ? 225 : 300; for (const [o, b, built] of all) { const deep = q.set(look.x > 0 ? b.min.x : b.max.x, look.y > 0 ? b.min.y : b.max.y, look.z > 0 ? b.min.z : b.max.z).sub(cam.position).dot(look); o.visible = deep < (built ? far : 170); }
  });
}
// runs a grey builder once more for its finished pieces only: what it blocks has been blocked already
export function again(k, draw) { const was = k.still; k.still = true; try { return draw(); } finally { k.still = was; } }

/* ---------- paper ---------- */
// a line through points, measured along itself
export function path(P) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(...P[i].map((v, e) => v - P[i - 1][e]))); const all = L.at(-1);
  return Object.assign((t) => { const s = min(1, max(0, t)) * all; let i = 1; while (i < P.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return P[i - 1].map((v, e) => v + (P[i][e] - v) * f); }, { long: all });
}
// the end of a scroll: from the lowest point of its roll round and round towards the middle
export const curl = (z, y, r, turns = 1.7, dir = 1, n = 22) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), f = -PI / 2 + t * turns * TAU, R = r * (1 - 0.62 * t); return [z + dir * cos(f) * R, y + r + sin(f) * R]; });
// A strip of paper as broad as w that follows [[z, y], ...]
export function strip(k, p, a, x, w, line, kind, { m: rows = 26, seed = 0, skew = 0, tone } = {}) {
  const V = place(k, p, a), run = path(line);
  k.leaf((s, t) => { const [z, y] = run(t), wave = 0.012 * sin(t * 13 + seed) * sin(s * 5 + seed * 3); return V(x + (s - 0.5) * w + skew * t, y + wave * 0.5, z + wave); }, kind, { n: 5, m: rows, seed, tone });
}
// A leaf on a slope: S(u, v, h) gives a place across, down and over the slope
export function pinned(k, S, u, v, w, h, turn, kind, seed = 0, lift = 0.05) {
  const c = cos(turn), d = sin(turn), r = pick(seed, 7);
  k.leaf((s, t) => { const x = (s - 0.5) * w, y = (t - 0.5) * h, e = max(0, (r > 0.5 ? s : 1 - s) + t - 1.35); return S(u + x * c - y * d, v + x * d + y * c, 0.012 + 0.008 * sin(s * 6 + seed) * sin(t * 7) + e * e * lift * 6); }, kind, { n: 4, m: 5, seed });
}
// A great book lying open. S as above; w: across both pages
export function openBook(k, S, u, v, w, turn = 0, { kind = 'print', seed = 0, hide = m('leather', 'leather'), thick = 0.09 } = {}) {
  if (k.muted) return; const h = w * 0.68, c = cos(turn), d = sin(turn), P = (x, y, e) => S(u + x * c - y * d, v + x * d + y * c, e), r = 0.35 + 0.3 * pick(seed, 3), N = 9;
  // boards, a little larger than the leaves
  for (const s of [-1, 1]) { const loop = (e) => [[0.02, -1], [w * 0.525, -1], [w * 0.525, 1], [0.02, 1]].map(([x, y]) => P(s * x, y * h * 0.53, e)), low = loop(0.004), high = loop(0.03); k.prism(...(s > 0 ? [low, high] : [low.reverse(), high.reverse()]), hide); }
  const dome = (x, t) => t * (0.25 + 0.75 * sin(min(1, 0.12 + abs(x) * 2.4) * PI * 0.5)) * (1 - 0.3 * abs(x) ** 3), edge = Array.from({ length: N + 1 }, (_, i) => i / N);
  for (const s of [-1, 1]) {
    const t0 = thick * (s < 0 ? r * 2 : 2 - r * 2), up = (x, y) => P(s * x * w * 0.5, y, 0.03 + dome(x, t0));
    k.leaf((q, t) => up((s > 0 ? q : 1 - q) * 0.985, (t - 0.5) * h * 0.98), kind, { n: 7, m: 4, seed: seed + s });
    for (const e of [-1, 1]) k.sheet([edge.map((x) => P(s * x * w * 0.49, e * h * 0.4925, 0.028)), edge.map((x) => up(x * 0.98, e * h * 0.4925))], CREAM, { flip: s * e < 0, tone: (t) => 0.75 + 0.3 * t });
    k.sheet([[-1, 1].map((e) => P(s * w * 0.49, e * h * 0.4925, 0.028)), [-1, 1].map((e) => up(0.98, e * h * 0.4925))], CREAM, { flip: s > 0, tone: () => 0.8 });
  }
  if (pick(seed, 5) > 0.4) k.tube([P(0.01, -h * 0.45, 0.05 + thick * 0.3), P(0.02, h * 0.3, 0.05 + thick * 0.3), P(0.05, h * 0.56, 0.05), P(0.07, h * 0.7, 0.012)], 0.012, RED, { n: 4 }); // the ribbon
}
// A quill. A and B: its nib and the tip of its feather
export function quill(k, A, B, c = m('linen', 'linen', 0.9)) {
  const D = B.map((v, i) => v - A[i]), l = hypot(...D), flat = hypot(D[0], D[2]) || 1, n = [-D[2] / flat, 0, D[0] / flat], P = (t, w = 0) => A.map((v, i) => v + D[i] * t + n[i] * w * l + (i === 1 ? 0.06 * l * sin(PI * t) : 0));
  k.tube([P(0), P(0.35), P(0.7), P(1)], (t) => 0.011 * l * (1 - 0.6 * t) + 0.002, m('paper', 'porcelain'), { n: 5 });
  k.sheet([0.3, 0.4, 0.55, 0.72, 0.88, 1.01].map((t) => { const w = 0.085 * sin(PI * min(1, (t - 0.26) / 0.78)) + 0.004; return [P(t, -w * 1.25), P(t, 0), P(t + 0.02, w * 0.8)]; }), c, { tone: (t, s) => 0.72 + 0.4 * abs(s - 0.5) + 0.2 * t });
}
// ink that has run out: a flat dark pool with a ragged rim
export function spill(k, p, y, r, seed = 1, c = INKY) {
  const n = 22, ring = (q, N, R) => k.floor(Array.from({ length: N }, (_, i) => at(q, (i / N) * TAU, R((i / N) * TAU))), y, c);
  ring(p, n, (t) => r * (0.62 + 0.24 * sin(t * 2 + seed) + 0.16 * sin(t * 5 + seed * 2.3)));
  for (let i = 0; i < 5; i++) ring(at(p, pick(seed, i) * TAU, r * (1.05 + 0.7 * pick(i, seed))), 8, () => r * (0.05 + 0.1 * pick(seed, i, 3)));
}
