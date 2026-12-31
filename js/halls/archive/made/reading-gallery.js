// What closes the great nave in: walls with galleries standing in the ink all round its rim, gates over the roads that come in, and a boarded
// vault with ribs over the arches. It is there for the eye alone: it stands off the floor, blocks nothing and throws no shadow.
import { angle, at, len, lerp, sides } from '../craft.js';
import { KIT, CORNICE, spandrel } from './kit.js';
import { LEADED } from './reading-floors.js';
import { pick } from './bench.js';
import { aloft, plain, m, OAK, DEEP, SHADE, EDGE, OLD, STONE, PALE } from './reading-tools.js';

const { sin, PI, max, min } = Math;
const WALL = m('ashlar', 'ashlar'), DIM = m('ashlar', [0.15, 0.142, 0.13]), BEAM = m('walnut', 'oak'), DRESS = m('stone', [0.17, 0.16, 0.142]);
const FLOOR = 10.4; // the gallery

// high over the hall a rail needs its uprights and no more, and a shelf of books is one picture (kit: real books only under 6.4 m)
function parapet(k, p, q, y) { const n = max(2, Math.round(len(p, q) / 0.8)); k.bar(p, q, 0.2, y, 0.1, BEAM); k.bar(p, q, 0.24, y + 1.02, 0.12, EDGE); k.bar(p, q, 0.1, y + 0.74, 0.07, BEAM); for (let i = 0; i <= n; i++) { const [x, z] = lerp(p, q, i / n); if (i % 4 === 0) k.bar3([x, k.y + y + 0.1, z], [x, k.y + y + 1.04, z], 0.17, 0.17, OAK); else k.tube([[x, k.y + y + 0.08, z], [x, k.y + y + 0.42, z], [x, k.y + y + 1.04, z]], (t) => (t === 0.5 ? 0.075 : 0.035), OAK, { n: 5, cap: false }); } }
function shelves(k, p, a, w, y, h, seed) { const was = k.y; k.y -= 7; try { KIT.contents(plain(k), p, a, w, y + 7, h, 'books', seed); } finally { k.y = was; } }
// a pier of dressed stone, its shaft in long courses
function post(k, p, a, h, w, d) { const B = (x, z, y, e, c) => k.box(p, x, z, y, e, c, a); B(w + 0.5, d + 0.5, 0, 0.7, DRESS); B(w + 0.24, d + 0.24, 0.7, 0.3, DRESS); const n = Math.ceil((h - 2.2) / 3.2), e = (h - 2.2) / n; for (let i = 0; i < n; i++) B(w, d, 1 + i * e, e - 0.03, m('ashlar', [0.2, 0.188, 0.166], 0.8 + 0.3 * pick(i, p[0], p[1]))); for (const y of [FLOOR - 0.9, h - 1.2]) { B(w + 0.24, d + 0.24, y, 0.3, DRESS); B(w + 0.5, d + 0.5, y + 0.3, 0.4, DRESS); } }
// an arch of dressed stone: one stepped face, and a keystone
const arch = (k, p, a, y, r, d, w) => { const q = d / 2, n = max(8, Math.round(7 + r * 1.3)); k.sweep(p, a, y, r, [[-0.1, -q], [-0.1, q + 0.1], [w * 0.3, q + 0.1], [w * 0.36, q], [w * 0.8, q], [w, q - 0.14], [w, -q]], DRESS, { n, tone: (t) => 0.82 + 0.26 * ((Math.round(t * n) * 7) % 5) / 4 }); k.section(p, a, [[-0.5, y + r + 0.24], [0.5, y + r + 0.24], [0.32, y + r - w - 0.1], [-0.32, y + r - w - 0.1]], d + 0.3, DRESS); };
// a balcony on brackets, its rail towards the hall
function balcony(k, t, a, span, y, out = 2.3) {
  k.box(at(t, a, 0, out / 2 - 1), span, out + 2, y - 0.5, 0.5, BEAM, a); k.box(at(t, a, 0, out + 0.02), span, 0.2, y - 0.72, 0.62, EDGE, a);
  const n = max(2, Math.round(span / 3)); for (let i = 0; i <= n; i++) { const q = at(t, a, (i / n - 0.5) * (span - 1.6)), V = (z, h) => { const [x, w] = at(q, a, 0, z); return [x, k.y + h, w]; }; k.bar3(V(0.4, y - 2.1), V(out - 0.2, y - 0.55), 0.26, 0.24, DEEP); }
  parapet(k, at(t, a, -span / 2, out - 0.12), at(t, a, span / 2, out - 0.12), y);
}
// one bay between A and B, seen from the hall with A on the left. kind: 'books' or 'window' above
function bay(k, A, B, h, kind, seed) {
  const a = angle(A, B), span = len(A, B), t = lerp(A, B, 0.5), half = span / 2 - 0.9, r = min(half, 4.6), low = FLOOR - 0.9 - r - 0.5, top = h - 1.6 - r, V = (x, z) => at(t, a, x, z);
  k.box(V(0, -1.2), span + 1, 5.4, -6, 6.4, DIM, a); k.box(V(0, 1.55), span, 0.5, 0.1, 0.36, PALE, a); k.box(V(0, -3), span, 0.6, 0.4, h - 0.6, DIM, a);
  shelves(k, V(0, -1.9), a, 2 * half, 0.5, FLOOR - 1.9, seed); arch(k, t, a, low, r, 1.6, 0.6); spandrel(k, t, a, half + 0.3, low, r, FLOOR - 0.5, 0.5, WALL);
  balcony(k, t, a, span, FLOOR); arch(k, t, a, top, r, 1.6, 0.6); spandrel(k, t, a, half + 0.3, top, r, h - 0.6, 0.5, WALL);
  if (kind === 'books') shelves(k, V(0, -1.9), a, 2 * half, FLOOR + 0.1, top + r - FLOOR - 0.6, seed + 5); else { for (const x of [-0.5, 0, 0.5]) k.box(V(x * r, -2.2), x ? 0.16 : 0.3, 0.3, FLOOR + 1.6, top + r - FLOOR - 1.6, STONE, a); k.box(V(0, -2.2), 2 * r, 0.7, FLOOR + 1.3, 0.34, PALE, a); k.box(V(0, -2.2), 2 * r, 0.3, top, 0.24, STONE, a); }
  if (half > 3) KIT.lamp(k, V(seed % 2 ? 1.6 : -1.4, 0.9), FLOOR + 0.02, 2, a);
}
// a gate as wide as the road: a broad arch, over it the gallery goes on behind three small ones
function gate(k, A, B, h) {
  const a = angle(A, B), span = len(A, B), t = lerp(A, B, 0.5), half = span / 2 - 1.3, r = half, rise = FLOOR + 2.4, spring = rise - 0.9 - r, V = (x, z) => at(t, a, x, z);
  arch(k, t, a, spring, r, 3.2, 0.9); for (const v of [1.3, -1.3]) spandrel(k, t, a, half + 0.4, spring, r, rise, v, WALL, 20); k.box(V(0, 0), span, 3.1, rise - 0.2, 0.7, BEAM, a);
  const n = 3, w = span / n, q = w / 2 - 0.55, top = h - 1.5 - q; k.box(V(0, -2.6), span, 0.5, rise + 0.4, h - rise - 1, DIM, a); parapet(k, V(-span / 2, 1.4), V(span / 2, 1.4), rise + 0.5);
  for (let i = 0; i < n; i++) { const c = V((i - 1) * w, 0); arch(k, c, a, top, q, 1.3, 0.45); spandrel(k, c, a, w / 2, top, q, h - 0.6, 0.4, WALL); if (i) k.box(at(c, a, -w / 2), 0.9, 1.3, rise + 0.5, top - rise - 0.5, OAK, a); shelves(k, at(c, a, 0, -1.9), a, 2 * q, rise + 0.6, top + q - rise - 1.2, i + 3); }
}
// lights of the upper bays, in a mesh of their own
function pane(k, A, B, h, glow) {
  const a = angle(A, B), t = lerp(A, B, 0.5), r = min(len(A, B) / 2 - 0.9, 4.6), y0 = FLOOR + 1.6, y1 = h - 1.7, P = (x, y) => { const q = at(t, a, x, -2.34); return [q[0], k.y + y, q[1]]; }; k.card([P(-r, y0), P(r, y0), P(r, y1), P(-r, y1)], [0, 0, 1, 1], [LEADED, [glow, glow * 1.02, glow * 1.05]], 1);
}
// walls: [A, B, kind, height]. Neighbours share the pier between them
export function gallery(k, walls) {
  aloft(k, () => {
    const seen = new Set(); for (const [i, [A, B, kind, h]] of walls.entries()) {
      const a = angle(A, B); k.whole(() => (kind === 'gate' ? gate(k, A, B, h) : bay(k, A, B, h, kind, i + 1)), { host: true });
      for (const q of [A, B]) { const key = q.map((v) => v.toFixed(1)).join(); if (seen.has(key)) continue; seen.add(key); KIT.foot(k, q, 3.4, 4.6, a); post(k, q, a, h, 2.1, 3.2); KIT.sconce(k, at(q, a, 0, 1.26), a, 3.2, 1.25); }
      const w = len(A, B); k.mould(at(A, a, -0.6, 1.5), at(B, a, 0.6, 1.5), h - 0.5, CORNICE.map(([o, y]) => [o * 1.5, y * 1.4]), BEAM); k.box(at(lerp(A, B, 0.5), a, 0, -0.6), w + 1.2, 4.2, h - 0.5, 0.5, SHADE, a);
    }
  });
  for (const [A, B, kind, h] of walls) if (kind === 'window') pane(k, A, B, h, 0.55);
}

/* ---------- the vault ---------- */
// bow(t, r): how the great arches run, over z = Z. Between them boards on ribs that cross, open along both sides for the high windows
export function shell(k, bow, Z, X, side = 0.98) {
  const P = (x, t, r) => { const [u, y] = bow(t, r); return [x, k.y + y, Z - u]; }, n = 14, T = (i) => (i / n) * 2 * side - side, R = (e) => 0.35 + 1.5 * sin(PI * e);
  for (let i = 1; i < X.length; i++) {
    const [x0, x1] = [X[i - 1], X[i]], N = 6, rows = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, e) => P(x0 + ((x1 - x0) * e) / N, T(j), R(e / N))));
    k.sheet(rows, m('ashlar', [0.17, 0.158, 0.142]), { tone: (t, s) => 0.75 + 0.35 * sin(PI * s) });
    // two ribs from corner to corner and one along the crown
    const rib = (f) => { const M = 12, L = Array.from({ length: M + 1 }, (_, j) => { const e = j / M, t = f(e); return P(x0 + (x1 - x0) * e, t, R(e) - 0.28); }); k.beam(L, 0.42, 0.5, m('stone', 'stone', 0.8), { up: [0, 1, 0.01] }); };
    for (const s of sides) { rib((e) => s * side * (1 - e)); rib((e) => s * side * e); } rib(() => 0); k.lathe([(x0 + x1) / 2, Z], P(0, 0, R(0.5) - 0.9)[1] - k.y, [[0, 0], [0.35, 0.06], [0.6, 0.24], [0.6, 0.4]], OLD, { n: 12 });
  }
  // the walls are carried up under the vault at both its ends
  for (const x of [X[0] + 0.3, X.at(-1) - 0.3]) { const L = Array.from({ length: 25 }, (_, j) => { const [, y, z] = P(x, (j / 24) * 2 * side - side, 0.4); return [y, z]; }), foot = k.y + 24.4; k.sheet([L.map(([y, z]) => [x, max(foot, y), z]), L.map(([, z]) => [x, foot, z])], WALL, { both: true }); }
  // the smaller ribs that stand between the great arches and the end walls, and the wall plates they all rest on
  for (const x of X.slice(1, -1)) k.beam(Array.from({ length: 25 }, (_, j) => P(x, (j / 24) * 2 * side - side, 0.1)), 0.9, 0.8, m('stone', 'pale', 0.72), { up: [1, 0, 0.01] });
  for (const s of sides) { const [, y, z] = P(0, s * side, 0.2); k.box([(X[0] + X.at(-1)) / 2, z], X.at(-1) - X[0], 0.9, y - k.y - 0.5, 0.9, OAK, 0); k.box([(X[0] + X.at(-1)) / 2, z - s * 0.5], X.at(-1) - X[0], 0.24, y - k.y - 0.62, 0.3, EDGE, 0); }
}

