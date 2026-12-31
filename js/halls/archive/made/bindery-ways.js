// The decks of the bridges in the Bindery and the Margins, laid over the plain boards of ground.js: chequered iron, iron stairs, pale stone
// steps, a trough for thread, and the way that is paved with the boards of a giant book.
import { INK, CORD, FLAX, HIDE, POOL, TAU, m, frame, rope, pick } from './bindery-stuff.js';
import { DARK } from './kit.js';
import { WATER } from './ground.js';
import { IRON, STEEL, BRASS, OLD, OAK, PALE, reel, cords, mast } from './bindery-tools.js';
import { tapers } from './bindery-books.js';
import { at, angle, box2, sides } from '../craft.js';

const { min, max, abs, floor, round, ceil, PI } = Math, S = DARK, E = PI / 2;
export const place = (b, t, v = 0) => { const a = angle(b.A, b.C), s = b.s0 + (b.s1 - b.s0) * t, part = b.parts.find(([l, h]) => s >= l && s <= h) ?? b.parts.at(-1), [l, h, y, z] = part; return { p: at(b.A, a, s, v), a, y: y + ((z - y) * (s - l)) / (h - l || 1), flat: abs(y - z) < 0.01 }; };
// The side that never stands between the camera and the walker
export const away = (b) => { const a = angle(b.A, b.C), v = at([0, 0], a, 0, 1); return v[1] > 0 ? -1 : 1; };
export const free = (k, p, r) => ![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].some(([x, z]) => k.c.lay.shapeOf(p[0] + x * r, p[1] + z * r));

// Every level piece of a way, from room to room: { s, e, y, step, rise } in metres along it. ground.js lays its treads by the same sum
export const treads = (b) => b.parts.flatMap(([t0, t1, y, h], i) => {
  const l = i ? t0 : 0, u = i === b.parts.length - 1 ? b.L : t1, f = (s) => max(s, b.s0 - 0.15), g = (e) => min(e, b.s1 + 0.15); if (abs(y - h) < 0.01) return [{ s: f(l), e: g(u), y, step: false, rise: 0 }];
  return Array.from({ length: b.steps }, (_, j) => ({ s: f(l + ((u - l) * j) / b.steps), e: g(l + ((u - l) * (j + 1)) / b.steps), y: y + ((h - y) * (j + 0.5)) / b.steps, step: true, rise: (h - y) / b.steps }));
}).filter((q) => q.e - q.s > 0.05);
const onDeck = (draw) => (k, b) => { const was = k.layer, a = angle(b.A, b.C); k.layer = 'deck'; try { draw(k, b, a, (t, v = 0) => at(b.A, a, t, v)); } finally { k.layer = was; } };
const quad = (pos, s, e, v0, v1) => [pos(s, v0), pos(e, v0), pos(e, v1), pos(s, v1)];
// The front of a step, facing whoever climbs it, and the worn bar on its edge
function edge(k, pos, q, w, face, bar) { if (!q.step) return; const up = q.rise > 0, t = up ? q.s - 0.036 : q.e + 0.036, h = abs(q.rise); k.bar(pos(t, -w), pos(t, w), 0.03, q.y - h, h + 0.014, face); const n = t + (up ? 0.05 : -0.05); k.bar(pos(n, -w), pos(n, w), 0.12, q.y + 0.006, 0.016, bar); }

/* ---------- iron ---------- */
const PLATE = [0.3, 0.285, 0.265], grid = (k, a, C, y, tone) => k.card(C.map(([x, z]) => [x, k.y + y, z]), [0, 0, 0.5, 1], m('grate', 'grate'), tone);
// Plates bolted to their beams, with a grating down each side. open: how many bays apart the whole width is a grating
export const ironway = ({ open = 0, side = 1.42 } = {}) => onDeck((k, b, a, pos) => {
  const seed = b.A[0], turn = -a;
  for (const [i, q] of treads(b).entries()) {
    const w = q.step ? b.w - 0.14 : b.w - 0.68, L = q.e - q.s, Y = q.y + 0.013;
    if (L < 1.2) { // a stair of iron: chequer between two flat bars
      const tone = 0.86 + 0.26 * pick(i, seed); k.floor(quad(pos, q.s, q.e, -w, w), Y, m('tread', PLATE), { turn, tone }); edge(k, pos, q, w, IRON, PALE); for (const s of sides) k.bar(pos(q.s, s * (w - 0.1)), pos(q.e, s * (w - 0.1)), 0.16, Y - 0.006, 0.014, STEEL); continue;
    }
    const n = max(1, round(L / 2.83)), d = L / n; k.floor(quad(pos, q.s, q.e, -w, w), q.y + 0.004, m('walnut', 'recess')); edge(k, pos, q, w, IRON, PALE);
    for (let j = 0; j < n; j++) {
      const s = q.s + j * d, e = s + d, gap = 0.022, bay = open && j % open === (open >> 1), tone = 0.82 + 0.34 * pick(j, i, seed), c = w - side;
      const strips = bay ? Array.from({ length: ceil((2 * w) / 1.42) }, (_, u) => [-w + (u * 2 * w) / ceil((2 * w) / 1.42), -w + ((u + 1) * 2 * w) / ceil((2 * w) / 1.42)]) : [[-w, -c], [c, w]];
      for (const [v0, v1] of strips) grid(k, a, [pos(s + gap, v1), pos(s + gap, v0), pos(e - gap, v0), pos(e - gap, v1)].reverse(), Y, 0.95 + 0.2 * pick(j, v0));
      if (!bay) { const mid = (pick(j, seed) - 0.5) * 1.6; for (const [v0, v1] of [[-c, mid], [mid, c]]) k.floor(quad(pos, s + gap, e - gap, v0 + gap, v1 - gap), Y, m('tread', PLATE), { turn, tone: tone * (v0 < 0 ? 1 : 0.93) }); for (const v of [-c + 0.16, mid - 0.16, mid + 0.16, c - 0.16]) for (const t of [s + 0.17, (s + e) / 2, e - 0.17]) { const p = pos(t, v); k.rivet([p[0], k.y + Y, p[1]], [0, 1, 0], 0.05, STEEL); } }
      k.bar(pos(s, -w), pos(s, w), 0.13, Y - 0.006, 0.015, STEEL);
    }
    for (const s of sides) { k.bar(pos(q.s, s * c1(w, side)), pos(q.e, s * c1(w, side)), 0.12, Y - 0.006, 0.017, STEEL); k.bar(pos(q.s, s * w), pos(q.e, s * w), 0.14, Y - 0.006, 0.018, IRON); }
  }
});
const c1 = (w, side) => w - side;

/* ---------- a trough for thread ---------- */
// Iron plates in long, low steps. Along both sides runs a gutter of black ink with the cords that are being dyed in it
export const threadway = onDeck((k, b, a, pos) => {
  const w = b.w - 0.16, seed = b.A[0], turn = -a, T = treads(b), v0 = w - 1.55, v1 = w - 0.45;
  for (const [i, q] of T.entries()) {
    const Y = q.y + 0.013, n = max(1, round((q.e - q.s) / 1.9)), d = (q.e - q.s) / n; edge(k, pos, q, w, IRON, PALE);
    for (let j = 0; j < n; j++) { const s = q.s + j * d, mid = (pick(i, j) - 0.5) * 2; for (const [u, v] of [[-v0, mid], [mid, v0]]) k.floor(quad(pos, s + 0.015, s + d - 0.015, u + 0.015, v - 0.015), Y, m('tread', PLATE), { turn, tone: 0.8 + 0.34 * pick(j, i, u) }); for (const v of [-v0 + 0.2, mid - 0.16, mid + 0.16, v0 - 0.2]) for (const t of [s + 0.2, s + d - 0.2]) { const p = pos(t, v); k.rivet([p[0], k.y + Y, p[1]], [0, 1, 0], 0.05, STEEL); } }
    for (const s of sides) { const A = s * v0, B = s * v1, C = s * w; k.floor(quad(pos, q.s, q.e, min(A, B), max(A, B)), q.y + 0.014, POOL); k.floor(quad(pos, q.s, q.e, min(B, C), max(B, C)), Y, m('tread', PLATE), { turn, tone: 0.75 }); for (const v of [A, B]) k.bar(pos(q.s, v), pos(q.e, v), 0.13, Y - 0.01, 0.075, STEEL); for (const t of [q.s + 0.25, q.e - 0.25]) k.bar(pos(t, A), pos(t, B), 0.1, Y - 0.004, 0.05, OLD); }
  }
  for (const s of sides) for (const [i, ink] of [CORD, CORD, FLAX].entries()) { const v = s * (v0 + 0.27 + i * 0.28), P = T.flatMap((q, j) => [0.08, 0.36, 0.64, 0.92].map((t, e) => { const [x, z] = pos(q.s + (q.e - q.s) * t, v + 0.09 * (pick(i, j, e) - 0.5)); return [x, k.y + q.y + 0.075, z]; })); rope(k, P, 0.055, ink, { n: 6 }); }
});

/* ---------- stone ---------- */
// Broad worn steps to the pale arch. The stone grows lighter with every course
export const stoneway = onDeck((k, b, a, pos) => {
  const w = b.w - 0.1, seed = b.A[0], ink = (s, i, j) => { const t = max(0, min(1, (s - b.s0) / (b.s1 - b.s0))), v = 0.72 + 0.5 * pick(i, j, seed); return m('stone', [0, 1, 2].map((e) => (INK.stone[e] * [0.5, 0.45, 0.39][e] * (1 - t) + INK.pale[e] * [0.8, 0.75, 0.68][e] * t) * v)); };
  for (const [i, q] of treads(b).entries()) {
    const n = q.step ? 1 : max(1, round((q.e - q.s) / 1.75)), d = (q.e - q.s) / n; if (!q.step) k.floor(quad(pos, q.s, q.e, -w, w), q.y + 0.004, m('walnut', 'recess'));
    for (let j = 0; j < n; j++) {
      const c = 3 + (floor(pick(i, j, seed) * 2)), o = [-w, ...Array.from({ length: c - 1 }, (_, u) => -w + (2 * w * (u + 1 + 0.34 * (pick(u, j, i) - 0.5))) / c), w], s = q.s + j * d + (q.step ? (q.rise > 0 ? -0.05 : 0) : 0.028), e = q.s + (j + 1) * d + (q.step ? (q.rise < 0 ? 0.05 : 0) : -0.028);
      for (let u = 0; u < c; u++) k.slab(box2(pos((s + e) / 2, (o[u] + o[u + 1]) / 2), e - s, o[u + 1] - o[u] - 0.05, a), q.step ? q.y - abs(q.rise) : q.y - 0.03, q.step ? abs(q.rise) + 0.018 : 0.05, ink(s, i + u, j));
    }
  }
});

/* ---------- the folio bridge ---------- */
const cover = (k, pos, y, s, e, v0, v1, ink, tone) => { const c = m('tome', HIDE[ink].map((v) => v * 1.15)), V = (t, v) => { const [x, z] = pos(t, v); return [x, k.y + y, z]; }; k.card([V(s, v0), V(s, v1), V(e, v1), V(e, v0)], [0.004, 0.002, 0.496, 0.998], c, tone); };
// Every long step is a board of a book: two covers open on either side of their spine, bare planks between raised bands, nailed hide
export const folioway = onDeck((k, b, a, pos) => {
  const w = b.w - 0.16, T = treads(b), HIDES = ['madder', 'bark', 'slate', 'oxblood', 'moss', 'tan'], V = (y) => (t, v) => { const [x, z] = pos(t, v); return [x, k.y + y, z]; };
  for (const [i, q] of T.entries()) {
    const y = q.y + 0.013, L = q.e - q.s, W = w - 0.35, kind = i % 3; edge(k, pos, q, w, S.cap, OLD); if (L < 3) continue;
    if (kind === 0) { // both boards and the spine between them, let into a frame of oak
      const s = q.s + 0.55, e = q.e - 0.55, h = HIDES[(i / 3) % 6 | 0], back = 0.95, tone = 0.8 + 0.2 * pick(i, 2); cover(k, pos, y, s, e, -W, -back, h, tone); cover(k, pos, y, e, s, W, back, h, tone * 0.94); const P = V(y + 0.004); k.card([P(s, -back + 0.08), P(s, back - 0.08), P(e, back - 0.08), P(e, -back + 0.08)], [i % 2 ? 0.75 : 0.5, 0.004, i % 2 ? 1 : 0.75, 0.996], m('tome', HIDE[h].map((v) => v * 1.15)), tone * 1.08);
      for (const v of [-W, -back, back, W]) k.bar(pos(s, v), pos(e, v), 0.14, q.y, 0.026, S.cap); for (const t of [s, e]) k.bar(pos(t, -W), pos(t, W), 0.18, q.y, 0.026, S.cap); for (const t of [s, e]) for (const v of [-W, W]) { const f = Math.sign((s + e) / 2 - t), g = -Math.sign(v), C = [[0, 0], [1.1, 0], [0.86, 0.22], [0.4, 0.4], [0.22, 0.86], [0, 1.1]].map(([u, o]) => pos(t + f * u, v + g * o)); k.slab(f * g > 0 ? C : C.reverse(), q.y + 0.008, 0.024, OLD); }
    } else if (kind === 1) { // planks, and the raised bands of a spine across them
      const n = 3; for (let j = 0; j < n; j++) { const t = q.s + (L * (j + 0.5)) / n; k.slab(box2(pos(t), 0.72, 2 * w, a), q.y - 0.01, 0.03, m('leather', HIDE[HIDES[(i + j) % 6]].map((v) => v * 0.95))); for (const s of sides) k.bar(pos(t + s * 0.46, -w), pos(t + s * 0.46, w), 0.09, q.y, 0.022, j === 1 ? BRASS : OLD); for (let u = -5; u <= 5; u++) { const p = pos(t, (u * (w - 0.4)) / 5); k.rivet([p[0], k.y + q.y + 0.02, p[1]], [0, 1, 0], 0.075, OLD); } }
    } else { // offcuts of hide nailed down edge to edge
      const n = max(2, round(L / 2.2)), d = L / n, c = 5, u = (2 * W) / c; for (let j = 0; j < n; j++) for (let e = 0; e < c; e++) { const A = q.s + j * d + 0.02, B = A + d - 0.04, l = -W + e * u + 0.02, ink = HIDE[['bark', 'tan', 'bark', 'madder', 'oxblood', 'bark'][floor(pick(i, j, e) * 6)]], v = 0.6 + 0.2 * pick(e, j, i); k.floor(quad(pos, A, B, l, l + u - 0.04), y, m('leather', ink.map((x, o) => (x * 0.35 + [0.15, 0.09, 0.06][o] * 0.65) * v * 1.3))); for (const [t, o] of [[A + 0.12, l + 0.12], [A + 0.12, l + u - 0.16], [B - 0.12, l + 0.12], [B - 0.12, l + u - 0.16]]) { const p = pos(t, o); k.rivet([p[0], k.y + y, p[1]], [0, 1, 0], 0.045, OLD); } }
      for (const s of sides) k.bar(pos(q.s, s * W), pos(q.e, s * W), 0.14, q.y, 0.026, S.cap);
    }
  }
});
// Painting 02: a reel on a platform of its own beside the way, its cords running up into the dark. up: which way they go, along the bridge
export const perch = (list, ink = CORD) => (k, b) => { const s = away(b); for (const [i, t] of list.entries()) {
  const g = place(b, t), p = at(g.p, g.a, 0, s * (b.w + 3.1)); if (!free(k, p, 2.6)) continue; const F = frame(k, p, g.a, g.y);
  F.box(0, 0, 5.2, 4.4, -0.5, 0.2, S.cap); for (let j = 0; j < 8; j++) F.box(-2.28 + j * 0.65, 0, 0.62, 4.6, -0.3, 0.16, j % 3 ? OAK : S.post); for (const x of [-2.1, 2.1]) for (const z of [-1.7, 1.7]) { F.box(x, z, 0.4, 0.4, WATER - 0.5 - g.y - 0, g.y - WATER, S.post); F.bar([x, -2.4, z], [x * 0.4, -0.55, z], 0.2, 0.22, S.cap); }
  const P = (u, v) => F.q(u, v); k.y += g.y - 0.14; try { reel(k, P(0, 0), g.a, { R: 1.55, L: 2.5, ink: i % 2 ? FLAX : ink, high: 2.15, tail: true }); tapers(k, P(2.15, -s * 1.6), i, 0, 5, 1, i * 3 + 1); tapers(k, P(-2.2, -s * 1.5), i, 0, 3, 0.8, i * 5 + 2); } finally { k.y -= g.y - 0.14; }
  for (const [e, l, h] of [[-1, -10 - 2 * pick(i, t), 10.5], [1, 11 + 2 * pick(t, i), 12]]) { const tie = mast(k, F.q(l, s * 4.6), g.a + 0.3 * e, WATER - 0.6 - k.y, g.y + h); if (tie) cords(k, [[F.P(e * 0.5, 3.6, 0), tie(-e), 0.9], [F.P(e * 0.2, 3.5, 0.2), tie(e), 1.3]], 0.055, i % 2 ? FLAX : ink); }
} };
void TAU; void E;
