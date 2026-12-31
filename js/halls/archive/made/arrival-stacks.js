// The end of the stacks, 37 x 17.5 x 5 m: the hero of the second level, from its turnaround (sheet 04). Five bays of 7.4 m: four of books in two
// storeys under a stone vault, the fifth open to the lamps of the Reading Room side. The books stand in a channel of ink, as in the painting.
// x runs along its front, z out of it: the cases stand at 0.5, their posts at 0.95, the eaves hang out to 2.45, the kerb of the channel is at 2.5.
import { motion } from '../craft.js';
import { STILL, raw, face, rivets, frameOf, sconce, taper, puddle, pile, links, gear, table, pipe, pick, at, sides, E, m, INK, DARK, TAU } from './arrival-parts.js';
import { vault, cove, cheek, sweepBand } from './arrival-shapes.js';
import { cases, post, gallery, balusters, strip, row } from './arrival-shelves.js';

const { sin, cos, PI, min, max, abs } = Math;
const N = 5, BAY = 7.4, L = N * BAY, W = 1.36, Z = 0.5, CAP = 13.0, EAVE = 16.45, TOP = 17.5, DECK = 8.2, R = 2.42;
const S = m('arrival-rubble', [0.3, 0.285, 0.255]), D = m('stone', [0.3, 0.285, 0.255]), PLAIN = m('stone', [0.26, 0.248, 0.222]), I = DARK.strap, J = DARK.steel, B = DARK.brass, F = DARK.fine;
const EDGE = { wall: 0.6, lip: 2.45, cap: CAP, eave: EAVE };

// A lantern on a chain. y: its foot, hook: where the chain ends. Its flame is behind four small panes
export function lantern(k, p, y, hook, s = 1, a = 0) {
  const w = 0.34 * s, h = 0.52 * s; for (const [e, d, c] of [[0, 1, I], [h + 0.05 * s, 1.1, I]]) k.box(p, w * d, w * d, y + e, 0.05 * s, c, a); k.slab([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(p, a, x * w * 0.56, z * w * 0.56)), y + h + 0.1 * s, 0.16 * s, I, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(p, a, x * w * 0.16, z * w * 0.16)));
  for (const x of sides) for (const z of sides) raw(k, at(p, a, x * w * 0.46, z * w * 0.46), 0.035 * s, 0.035 * s, y + 0.05 * s, h, I, a); k.lathe(p, y + 0.05 * s, [[0.07 * s, 0], [0.06 * s, 0.2 * s], [0, 0.21 * s]], m('wax', 'tallow'), { n: 8 }); k.flame(p, y + 0.28 * s, 0.24 * s, 1);
  if (hook > y + h) k.chain(p, hook, y + h + 0.24 * s, I, 0.22, 0.018);
}
// A ladder on wheels: its foot stands out at z1, its hooks go over a rail at z0, y1 high
function ladder(k, f, x, y0, y1, z0, z1, w = 0.82) {
  const { V, q } = f, a = f.a, n = 21, P = (s, t) => V(x + s * w / 2, y0 + (y1 - y0) * t, z1 + (z0 - z1) * t), C = m('iron', [0.24, 0.22, 0.2]);
  for (const s of sides) { k.beam([P(s, 0.02), P(s, 1.03)], 0.075, 0.13, C, { up: [f.n[0], 0.01, f.n[2]] }); k.tube([P(s, 1.03), V(x + s * w / 2, y1 + 0.42, z0 - 0.02), V(x + s * w / 2, y1 + 0.42, z0 - 0.22), V(x + s * w / 2, y1 + 0.12, z0 - 0.28)], 0.035, C, { n: 5 }); const c = V(x + s * (w / 2 + 0.08), y0 + 0.1, z1); k.spindle([c[0] - f.u[0] * 0.05, c[1], c[2] - f.u[2] * 0.05], [c[0] + f.u[0] * 0.05, c[1], c[2] + f.u[2] * 0.05], [[0, 0], [0.15, 0.1], [0.17, 0.3], [0.17, 0.7], [0.15, 0.9], [0, 1]], F, { n: 12 }); }
  for (let i = 1; i <= n; i++) k.tube([P(-1, i / (n + 1)), P(1, i / (n + 1))], 0.03, C, { n: 5, cap: false }); void q; void a;
}
// A painted board on an iron arm
function sign(k, f, x, y) { const { V, q } = f, z = 0.95; raw(k, q(x, z + 0.03), 0.16, 0.06, y - 0.9, 1.15, I, f.a); k.bar3(V(x, y, z), V(x, y, z + 1.5), 0.07, 0.07, I); k.tube(Array.from({ length: 7 }, (_, i) => { const t = (i / 6) * PI / 2; return V(x, y - 0.75 * (1 - sin(t)), z + 0.05 + 1.0 * (1 - cos(t))); }), 0.03, I, { n: 5 }); k.rivet(V(x, y, z + 1.52), f.n, 0.07, F);
  for (const e of [0.45, 1.25]) k.link(V(x, y - 0.13, z + e), [0, 1, 0], f.n, 0.14, 0.09, 0.016, J, 4); const g = { ...frameOf(k, q(x, z + 0.85), f.a + E), a: f.a + E }; k.box(q(x, z + 0.85), 0.08, 1.16, y - 0.84, 0.6, DARK.trim, f.a); for (const s of sides) { k.box(g.q(0, s * 0.045), 1.0, 0.03, y - 0.76, 0.44, F, g.a); raw(k, g.q(0, s * 0.062), 0.84, 0.02, y - 0.7, 0.32, DARK.recess, g.a); raw(k, g.q(-0.05, s * 0.072), 0.5, 0.02, y - 0.6, 0.05, B, g.a); raw(k, g.q(0.05, s * 0.072), 0.6, 0.02, y - 0.49, 0.05, B, g.a); } }
// The winding gear at the end of a wall: what lifts the baskets of books. It looks out along the frame g; o: how far out it stands
export function winch(k, g, y, s = 1, seed = 0) {
  const { V, q } = g, a = g.a, Q = (x, z) => { const v = V(x, 0, z); return [v[0], v[2]]; }, G = m('brass', [0.5, 0.33, 0.14]), spin = (x, Y, r, v, z, o) => motion(k, Q(x * s, z * s), y + Y * s, a, 'spin', v, () => gear(k, Q(x * s, z * s), y + Y * s, r * s, a, o), seed);
  for (const x of [-1.25, 1.25]) { raw(k, q(x * s, 0.05), 0.26 * s, 0.3, y - 2.4 * s, 5.4 * s, I, a); for (const e of [-2.2, 0, 2.7]) k.rivet(V(x * s, y + e * s, 0.21), g.n, 0.06 * s, J); } for (const e of [-1.5, 1.9]) raw(k, q(0, 0.05), 2.9 * s, 0.2, y + e * s, 0.24 * s, I, a);
  spin(-0.35, 0, 1.2, 0.16, 0.42, { teeth: 24, c: G, spokes: 6 }); spin(0.93, 0.92, 0.39, -0.16 * 24 / 8, 0.42, { teeth: 8, c: G, spokes: 4, turn: TAU / 16 }); spin(0.93, 0.92, 0.62, -0.16 * 24 / 8, 0.72, { teeth: 0, c: F, spokes: 5 }); spin(0.2, -1.62, 0.52, -0.16 * 24 / 10, 0.42, { teeth: 10, c: F, spokes: 4 });
  const drum = (x, Y, r, l) => k.spindle(V(x * s, y + Y * s, 0.3), V(x * s, y + Y * s, 0.3 + l * s), [[0, 0], [r * 1.35 * s, 0], [r * 1.35 * s, 0.08], [r * s, 0.12], [r * s, 0.88], [r * 1.35 * s, 0.92], [r * 1.35 * s, 1], [0, 1]], G, { n: 18 }); drum(-0.35, 0, 0.42, 1.05); for (let i = 0; i < 5; i++) k.link(V(-0.35 * s, y, 0.3 + (0.26 + i * 0.13) * s), [0, 1, 0], g.u, 0.445 * s, 0.445 * s, 0.035 * s, m('leather', [0.2, 0.15, 0.1]), 14);
  return V(-0.35 * s - 0.44 * s, y, 0.3 + 0.55 * s);
}

export function rollingShelves(k, p, a, s) {
  const build = () => {
    const f = { ...frameOf(k, p, a), a }, { q, V } = f, o = -s, X = (i) => o * (-L / 2 + BAY * i), span = (i) => [min(X(i), X(i + 1)), max(X(i), X(i + 1))], hub = (x, d) => q(x, d), n = f.n;
    /* --- the stone --- */
    const len4 = BAY * 4, mid = o * (-L / 2 + len4 / 2); k.box(q(mid, -1.3), len4 - 0.1, 2.4, 0, EAVE, S, a); // the core behind the books
    k.box(q(0, 0), L, 5.0, EAVE + 0.1, 0.5, D, a); for (let i = 0, x = -L / 2; x < L / 2 - 0.1; i++) { const w = min(L / 2 - x, 2.3 + 1.2 * pick(i, s)); for (const [z, d] of [[1.75, 1.55], [0.1, 1.7], [-1.65, 1.75]]) raw(k, q(x + w / 2, z), w - 0.03, d - 0.03, EAVE + 0.6, TOP - EAVE - 0.68 + 0.04 * pick(i, z), D, a, 0.85 + 0.3 * pick(i, z, 3)); x += w; }
    k.mould(q(-L / 2, 2.42), q(L / 2, 2.42), EAVE - 0.05, [[-0.3, 0], [0, 0.02], [0, 0.14], [0.08, 0.2], [0.08, 0.34], [0.16, 0.42], [0.16, 0.66], [-0.2, 0.68]], D);
    const pierAt = (x) => { // panelled in walnut over a foot of stone, up to the vault
      const e = max(-L / 2 + W / 2, min(L / 2 - W / 2, x)), y = 0.35; post(k, f, e, -0.4, 0.95, W, y, DECK - 0.55, { foot: 1.25, cap: 0.5 }); post(k, f, e, -0.4, 0.95, W, DECK, CAP, { foot: 0, cap: 0.75 });
      raw(k, q(e, 0.28), W + 0.02, 1.34, DECK - 0.56, 0.6, DARK.deep, a); const arc = (w, h, inn) => k.beam(Array.from({ length: 11 }, (_, i) => { const [z, Y] = cove(EDGE, i / 10), t = (i / 10) * PI / 2; return V(e, Y - inn * sin(t), z + 0.35 * (1 - i / 10) - inn * cos(t) * 0.6); }), h, w, D, { up: f.u }); arc(1.16, 0.3, 0); arc(0.8, 0.3, 0.16);
      k.box(q(e, 2.0), W, 1.24, EAVE - 0.08, TOP - EAVE + 0.16, D, a); k.box(q(e, 2.12), W - 0.4, 1.06, EAVE + 0.16, 0.5, PLAIN, a);
    };
    for (let i = 0; i <= N; i++) pierAt(X(i));
    /* --- four bays of books --- */
    for (let i = 0; i < 4; i++) {
      const [x0, x1] = span(i), l = x0 + W / 2 + (x0 < -L / 2 + 0.1 ? W / 2 : 0), r = x1 - W / 2 - (x1 > L / 2 - 0.1 ? W / 2 : 0), c = (l + r) / 2, near = 2;
      cases(k, f, l, r, 0.5, DECK - 0.5, Z, 'books', { n: 2, dado: 1.3, seed: i * 5 + s + 2, level: near, rise: 0.75, post: 0.34 }); cases(k, f, l, r, DECK + 0.02, CAP - 0.42, Z, 'books', { n: 2, dado: 0, seed: i * 7 + s + 40, level: 1, rise: 0.75, post: 0.34 });
      if (i % 2 === (s > 0 ? 0 : 1)) { const e = c + 0.95; raw(k, q(e, Z + 0.1), 1.1, 0.05, 0.82, 0.56, DARK.recess, a); for (let j = 0; j < 7; j++) for (const d of sides) k.bar3(V(e - 0.5 + j * 0.15 + (d > 0 ? 0 : 0.1), 0.86, Z + 0.14), V(e - 0.5 + j * 0.15 + (d > 0 ? 0.1 : 0), 1.34, Z + 0.14), 0.022, 0.022, F); for (const h of [0.8, 1.36]) raw(k, q(e, Z + 0.13), 1.24, 0.07, h, 0.06, F, a); for (const d of sides) raw(k, q(e + d * 0.59, Z + 0.13), 0.07, 0.07, 0.8, 0.6, F, a); }
      k.mould(q(l, Z + 0.02), q(r, Z + 0.02), CAP - 0.42, [[0, 0], [0.06, 0.03], [0.06, 0.14], [0.18, 0.24], [0.18, 0.34], [-0.7, 0.36]], DARK.cap, { caps: false }); raw(k, q(c, 0.2), r - l, 0.7, CAP - 0.12, 0.08, DARK.post, a);
      vault(k, f, EDGE, x0 + W / 2 - 0.12, x1 - W / 2 + 0.12, R, CAP + 0.12, { wall: PLAIN, stone: D, stones: 0 }); sweepBand(k, f, (x0 + x1) / 2, CAP + 0.12, R + 0.02, 0.18, 0.1, 0.5, PLAIN, 0);
      // books put up under the vault, where nobody can reach them again
      pile(k, q(c - 1.45, 0.25), a + 0.1, 3, 0.95, CAP - 0.04, i + s); pile(k, q(c + 1.3, 0.22), a + 0.4, 2, 0.9, CAP - 0.04, i * 3); row(k, f, c - 0.75, c + 0.75 - 0.5 * pick(i, s), CAP - 0.04, 0.92, 0.42, i * 11 + s + 5, 2);
    }
    /* --- the open bay --- */
    { const [x0, x1] = span(4), c = (x0 + x1) / 2, b = { ...frameOf(k, p, a + PI), a: a + PI }, w = BAY - 0.2, floor = 0.34; vault(k, f, EDGE, x0 + W / 2 - 0.12, x1 - W / 2 + 0.12, R, CAP + 0.12, { wall: PLAIN, stone: D, stones: 0 });
      raw(k, q(c, -0.75), w, 3.4, 0, floor, D, a); k.floor([q(x0, -2.45), q(x1, -2.45), q(x1, 0.95), q(x0, 0.95)], floor + 0.005, ['plank', INK.plank]); raw(k, q(c, 0.98), BAY - W, 0.16, 0.2, 0.16, DARK.cap, a);
      raw(k, q(c, -0.95), w, 3.0, DECK - 0.34, 0.34, D, a); k.floor([q(x0, -2.45), q(x1, -2.45), q(x1, 0.6), q(x0, 0.6)], DECK + 0.006, ['plank', INK.deck]); balusters(k, q(x1 - 0.5, -2.3), q(x0 + 0.5, -2.3), DECK, 1.05, {});
      for (const e of sides) { const x = c + e * (BAY / 2 - 0.5); post(k, f, x, -2.46, -1.6, 1.0, 0, DECK - 0.34, { foot: 1.3, cap: 0.6, stone: true }); post(k, f, x, -2.46, -1.6, 1.0, DECK, CAP + 0.1, { foot: 0.6, cap: 0.6, stone: true }); raw(k, q(x, 0.1), 0.6, 0.9, 0, 0.1, D, a); }
      for (const [y0, r, t] of [[CAP + 0.05, 2.7, 0.45], [4.9, 2.68, 0.4]]) sweepBand(k, b, -c, y0, r + t, t, 1.7, 2.46, D, 11); { const r = 3.12; for (const [y0, y1] of [[CAP + 0.05, EAVE + 0.1], [4.9, DECK - 0.3]]) for (const e of sides) { const T = 8, A = Array.from({ length: T + 1 }, (_, i) => { const t = (i / T) * PI / 2; return [c + e * r * cos(t), min(y1, y0 + r * sin(t))]; }); for (let i = 0; i < T; i++) for (const [z, d] of [[-2.4, -1], [-1.75, 1]]) face(k, [V(A[i][0], A[i][1], z), V(A[i + 1][0], A[i + 1][1], z), V(A[i + 1][0], y1, z), V(A[i][0], y1, z)], [n[0] * d, 0, n[2] * d], S, 0.9); face(k, [V(c + e * r, y0, -2.4), V(c + e * BAY / 2, y0, -2.4), V(c + e * BAY / 2, y1, -2.4), V(c + e * r, y1, -2.4)], [-n[0], 0, -n[2]], S); } }
      const was = k.y; k.y += floor; table(k, q(c, -0.7), a, 2.9, 1.35); pile(k, q(c + 2.2, -1.6), a, 5, 0.9, 0, 4); pile(k, q(c - 2.1, 0.1), a + 1, 3, 0.8, 0, 9); k.lying(q(c - 0.9, 0.35), a + 0.5, 0.01, 0.44); k.lying(q(c + 1.5, 0.3), a - 0.7, 0.01, 0.4, 'print'); k.y = was;
      for (const e of sides) sconce(k, q(c + e * (BAY / 2 - 0.5), -1.6), a, 4.0, 3, 1.3); lantern(k, q(c, -0.6), 5.6, DECK - 0.34, 1.5, a); lantern(k, q(c, 0.3), DECK + 3.2, CAP + 2.6, 1.4, a); }
    /* --- ends and back --- */
    { const e = X(0), g = { ...frameOf(k, q(e, 0), a + (e > 0 ? -E : E)), a: a + (e > 0 ? -E : E) }; cheek(k, f, EDGE, e - Math.sign(e) * 0.05, Math.sign(e), S, face); k.box(g.q(0, -0.15), 4.7, 0.4, 0, 0.9, D, g.a); for (const x of [-2.1, 2.05]) if (x * Math.sign(e) > 0 || true) raw(k, g.q(x * 1.02, -0.02), 0.62, 0.3, 0.9, CAP - 0.9, D, g.a); for (const y of [DECK - 0.4, CAP - 0.3]) k.box(g.q(0, 0.02), 4.86, 0.4, y, 0.36, D, g.a); raw(k, g.q(0, -0.06), 3.7, 0.2, 1.2, DECK - 1.8, DARK.deep, g.a);
      const c = winch(k, g, 3.7, 1.02, s); links(k, c, [c[0], k.y + 14.2, c[2]], 0.3, 0.024); k.bar3(g.V(-0.8, 14.7, -0.1), g.V(-0.8, 14.7, 1.3), 0.26, 0.3, I); gear(k, g.q(-0.46, 0.86), 14.35, 0.42, g.a, { teeth: 0, c: F, spokes: 4 }); sconce(k, g.q(1.75, 0.13), g.a, 4.9, 2, 1.2); pipe(k, [g.V(1.5, 0.2, 0.2), g.V(1.5, 1.6, 0.2), g.V(1.1, 1.9, 0.2), g.V(1.1, 2.6, 0.2)], 0.09, F); }
    { const e = X(5), sg = Math.sign(e); cheek(k, f, EDGE, e - sg * 0.05, sg, S, face); for (const y of [DECK - 0.42, CAP - 0.2]) k.box(q(e - sg * 0.3, -0.7), 0.7, 3.4, y, 0.36, D, a); }
    { const b = { ...frameOf(k, p, a + PI), a: a + PI }; for (let i = 0; i <= 4; i++) { const x = max(-L / 2 + 0.7, min(L / 2 - 0.7, -X(i))); k.box(b.q(x, 2.4), 1.5, 0.5, 0, 1.4, D, b.a); raw(k, b.q(x, 2.38), 1.1, 0.4, 1.4, 11.4, D, b.a); for (const [w, h, y] of [[1.3, 0.2, 12.7], [1.5, 0.24, 12.9], [1.24, 3.4, 13.1]]) k.box(b.q(x, 2.4), w, 0.46 + (w - 1.24) * 0.4, y, h, D, b.a); } for (let i = 0; i < 4; i++) { const c = -(X(i) + X(i + 1)) / 2; sweepBand(k, b, c, CAP + 0.1, 3.02, 0.36, 2.4, 2.66, D, 13); sweepBand(k, b, c, 4.9, 3.02, 0.3, 2.4, 2.64, D, 11); sweepBand(k, b, c, CAP + 0.1, 2.68, 0.16, 2.4, 2.72, PLAIN, 0); k.box(b.q(c, 2.5), BAY - 1.1, 0.24, 7.7, 0.4, D, b.a); k.box(b.q(c, 2.5), BAY - 1.1, 0.24, 0, 0.6, D, b.a); } }
    /* --- the channel in front of it --- */
    k.box(q(0, 0.5), L, 1.3, 0, 0.36, D, a); k.floor([q(-L / 2 + 0.3, 1.1), q(L / 2 - 0.3, 1.1), q(L / 2 - 0.3, 2.3), q(-L / 2 + 0.3, 2.3)], 0.07, STILL); k.box(q(0, 2.4), L, 0.34, 0, 0.26, D, a); for (const e of sides) k.box(q(e * (L / 2 - 0.17), 1.7), 0.34, 1.2, 0, 0.26, D, a); balusters(k, q(-L / 2 + 0.12, 2.4), q(L / 2 - 0.12, 2.4), 0.26, 1.0, { step: 0.46, post: BAY / 2 });
    for (let i = 0; i <= N; i++) { const x = max(-L / 2 + 1.2, min(L / 2 - 1.2, X(i) + (i % 2 ? 0.2 : -0.3))); for (let j = 0; j < 5; j++) taper(k, q(x + (j - 2) * 0.3 + 0.1 * pick(j, i), 1.02 - 0.1 * pick(i, j)), 0.36, 0.2 + 0.36 * pick(i, j, s), 0.075 + 0.03 * pick(j, i), j === 2 ? 1 : 0); puddle(k, q(x, 0.98), 0.365, 0.6, i + 3); }
    /* --- the gallery, its rail, its ladders --- */
    gallery(k, f, -L / 2 + 0.04, L / 2 - 0.04, DECK, Z, 2.1, Array.from({ length: N + 1 }, (_, i) => max(-L / 2 + 0.3, min(L / 2 - 0.3, X(i)))), { step: 0.46, n: 4 }); k.tube([V(-L / 2 + 0.2, DECK - 0.42, 2.2), V(L / 2 - 0.2, DECK - 0.42, 2.2)], 0.05, B, { n: 8 }); for (let x = -L / 2 + 0.6; x < L / 2; x += 2.05) raw(k, q(x, 2.14), 0.08, 0.16, DECK - 0.5, 0.16, F, a);
    // two ladders lean out over the channel and roll along their rail: a swing from very far up is a straight line. Their feet stand where the grey ones block
    for (const [j, u] of [[-1, 0.13], [1, 0.09]]) { const x = 9.25 * j + 4.625 * s; motion(k, p, 300, a, 'swing', u, () => ladder(k, f, x, 0, DECK - 0.4, 2.24, 5.5), j, 0.0014); }
    for (const [i, l, w] of [[0.62, 3.1, 1.0], [2.46, 4.0, 0.95], [3.72, 2.6, 0.9]]) strip(k, f, X(i), DECK + 0.98, 2.07, w, l, i * 10 + s); for (const i of [1, 3]) sign(k, f, X(i), 12.0);
    for (const i of [0, 2, 4]) sconce(k, q(max(-L / 2 + W / 2, min(L / 2 - W / 2, X(i))), 0.96), a, 4.9, 3, 1.45); for (const i of [1, 3, 5]) lantern(k, q(max(-L / 2 + 0.5, min(L / 2 - 0.5, X(i))), 1.75), 5.7, DECK - 0.36, 1.35, a); for (const i of [2, 4]) sconce(k, q(X(i), 0.96), a, DECK + 3.0, 2, 1.3); void hub; void rivets; void abs; void J;
  };
  k.whole(() => (s < 0 ? k.hero('stack-end', PI / 2, build) : build()), { host: true });
}
