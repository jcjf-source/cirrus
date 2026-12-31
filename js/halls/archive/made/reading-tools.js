// Small tools shared by the two reading levels: a local frame, paper that follows a path, books that lie open, pens, and geometry
// that is drawn with other settings than the rest of its room.
import { T } from '../../../gfx.js';
import { finishMesh, pack } from '../../pack.js';
import { at } from '../craft.js';
import { INK, material } from './materials.js';
import { pick, TAU } from './bench.js';

const { min, max, abs, sin, cos, hypot, PI } = Math;
export const m = (key, ink, f = 1) => [key, (typeof ink === 'string' ? INK[ink] : ink).map((v) => v * f)];
export const OAK = m('walnut', [0.3, 0.185, 0.118]), DEEP = m('walnut', 'walnut'), SHADE = m('walnut', 'umber'), PIT = m('walnut', 'recess'), EDGE = m('walnut', 'burl'), IRON = m('iron', 'iron'), STEEL = m('iron', 'steel'), BRASS = m('brass', 'brass'), OLD = m('brass', 'bronze'), STONE = m('stone', 'stone'), PALE = m('stone', 'pale'), PAPER = m('paper', 'paper'), CREAM = m('paper', 'cream'), WAX = m('wax', 'tallow'), RED = m('lacquer', 'red'), CORD = m('lacquer', 'cord'), INKY = m('ink', 'ink'), COPPER = m('brass', [0.52, 0.2, 0.085]), ROPE = m('linen', [0.42, 0.31, 0.17]);

// x across the front, y over the floor, z towards the reader
export const place = (k, p, a) => (x, y, z = 0) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; };
export const boxes = (k, p, a) => (x, z, w, d, y, h, c, turn = 0) => k.box(at(p, a, x, z), w, d, y, h, c, a + turn);
// boards cut to an outline seen from the side, [[z, y], ...], and `w` broad across the front
export const side = (k, p, a) => (x, w, P, c) => k.section(at(p, a, x, 0), a + PI / 2, P, w, c);

// what hangs goes away as a whole before the camera, see hearts() in bench.js
function hearts(g, lot, linen) {
  const P = g.attributes.position.array, H = P.slice(); for (const [from, to] of lot.hung ?? []) { const c = [0, 0, 0]; for (let i = from; i < to; i++) for (let e = 0; e < 3; e++) c[e] += P[i * 3 + e] / (to - from); for (let i = from; i < to; i++) for (let e = 0; e < 3; e++) if (!linen || e === 1) H[i * 3 + e] = c[e]; }
  g.setAttribute('heart', new T.BufferAttribute(H, 3));
}
// Everything drawn in here goes into meshes of its own. shadow: false keeps beams and ribs far overhead from ruling black bars over
// a floor people fight on. use: { key: material } puts a painting of our own on what is drawn with that key.
export function apart(k, name, draw, { shadow = true, use = {} } = {}) {
  if (k.muted) return; const was = k.lots; k.lots = new Map();
  try {
    draw();
    for (const [key, lot] of k.lots) {
      if (!lot.m) continue; const [layer, mat] = key.split('|'), far = layer === 'surrounds', g = lot.geometry(); if (mat === 'sheet' || mat === 'linen') hearts(g, lot, mat === 'linen'); const mesh = new T.Mesh(g, use[mat] ?? material(mat));
      mesh.name = k.part.id + ' / ' + name + ' / ' + mat; Object.assign(mesh.userData, { part: k.part.id, layer }); mesh.castShadow = shadow && !far && mat !== 'glow'; mesh.receiveShadow = !far; k.c.w.g.add(mesh); if (far) pack(mesh.geometry); else finishMesh(k.c, mesh);
    }
  } finally { k.lots = was; }
}
// What hangs over a room or a bridge is gathered and drawn at its end in one set of meshes, without a shadow
export function aloft(k, draw) {
  if (k.muted) return; if (!k.high) { k.high = []; const was = k.closing; k.closing = () => { was?.call(k); const L = k.high, y = k.y; k.high = null; k.closing = was; apart(k, 'aloft', () => { for (const [h, f] of L) { k.y = h; f(); } k.y = y; }, { shadow: false }); }; }
  k.high.push([k.y, draw]);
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
