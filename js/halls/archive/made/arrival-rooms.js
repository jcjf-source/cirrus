// What fills the rooms of Admissions and The Stacks: pools, candle beds, things that stand about, cranes and wheels out in the ink, floors.
// Whatever blocks the way (pool, prop, vigil) has its grey twin in ../arrival.js and is drawn here at the same place and size.
import { motion } from '../craft.js';
import { KIT, inkwell } from './kit.js';
import { WATER } from './ground.js';
import { STILL, within, raw, face, frameOf, taper, puddle, pile, heap, scatter, scrolls, open, clerk, brazier, links, gear, pipe, banner, jib, chair, barrel, crate, table, forme, lay, inlay, vigil as candles, tome, rivets, pick, at, angle, len, lerp, box2, sides, E, m, INK, DARK, TAU } from './arrival-parts.js';
import { GAPS, FRAME, SINK, BOARD, settled } from './arrival-wells.js';
import { winch, lantern } from './arrival-stacks.js';
import { balusters, row } from './arrival-shelves.js';

const { sin, cos, PI, min, max, round, floor, abs } = Math;
const S = PI, I = DARK.strap, J = DARK.steel, B = DARK.brass, F = DARK.fine, D = DARK.foot, IRON = m('iron', [0.2, 0.185, 0.165]), RED = m('lacquer', 'red');

/* ---------- pieces that block ---------- */
// A well: a square mouth in the floor, framed with heavy timbers that lie almost flush, its sides of boards and stone, and black ink standing
// in it (the opening itself is cut by the kit, see arrival-wells.js). rails: a balustrade round it, where the painting has one
export function pool(k, p, a = 0, w = 5, d = 4, rails) {
  const { q, V } = frameOf(k, p, a), t = FRAME, h = 0.16, x = w / 2 - t, z = d / 2 - t, TIMBER = m('walnut', [0.22, 0.142, 0.096]);
  inlay(k, box2(p, w + 0.5, d + 0.5, a), [[0, 0.09, 0, F]]);
  for (const s of sides) { k.box(q(0, s * (z + t / 2)), w, t, -0.1, h + 0.1, TIMBER, a); k.box(q(s * (x + t / 2), 0), t, 2 * z - 0.02, -0.1, h + 0.09, TIMBER, a); }
  // its sides: the timber, a dark joint, planks that the ink has blackened, the wet line over it
  within(k, () => k.floor(box2(p, 2 * x, 2 * z, a), 0.012 - SINK, STILL));
  const wall = (A, B, n) => { const G = (y0, y1, c, tone, inn = 0) => face(k, [[A, y0], [B, y0], [B, y1], [A, y1]].map(([[u, v], y]) => V(u + n[0] * inn, y, v + n[1] * inn)), [cos(a) * n[0] - sin(a) * n[1], 0, sin(a) * n[0] + cos(a) * n[1]], c, tone);
    G(-0.34, h - 0.02, TIMBER, 0.62, 0.012); G(-0.42, -0.34, DARK.recess, 0.5, 0.01); G(-0.98, -0.42, m('stone', [0.15, 0.143, 0.13]), 0.8, 0.02); G(-SINK, -0.98, m('stone', [0.05, 0.048, 0.046]), 0.7, 0.022); };
  wall([-x, -z], [x, -z], [0, 1]); wall([-x, z], [x, z], [0, -1]); wall([-x, -z], [-x, z], [1, 0]); wall([x, -z], [x, z], [-1, 0]);
  // a beam goes across under the floor, near one end, and iron straps hold the corners
  k.box(q(x * 0.42, 0), 0.2, 2 * z, -0.5, 0.24, m('walnut', [0.13, 0.085, 0.058]), a); for (const u of sides) for (const v of sides) { raw(k, q(u * (w / 2 - 0.23), v * (d / 2 - 0.23)), 0.56, 0.56, h, 0.014, I, a); for (const e of sides) k.rivet(V(u * (w / 2 - 0.23) + e * 0.17, h + 0.014, v * (d / 2 - 0.23)), [0, 1, 0], 0.036, J); }
  if (rails) { const e = 0.2, c = [q(-w / 2 + e, -d / 2 + e), q(w / 2 - e, -d / 2 + e), q(w / 2 - e, d / 2 - e), q(-w / 2 + e, d / 2 - e)]; for (let i = 0; i < 4; i++) balusters(k, c[i], c[(i + 1) % 4], h, 0.86, { step: 0.34, post: 2.4 }); }
  for (const [u, v, n] of [[-1, -1, 4], [1, 1, 5]]) { const c = q(u * (w / 2 - 0.55), v * (d / 2 - 0.23)); for (let i = 0; i < n; i++) taper(k, at(c, a, -u * i * 0.27, (rails ? -v * 0.14 : 0) + 0.12 * (pick(i, p[0]) - 0.5)), h, 0.18 + 0.36 * pick(p[0], i, v), 0.07 + 0.035 * pick(i, v, p[1]), i === 1 ? 1 : 0); puddle(k, at(c, a, -u * 0.4), h + 0.004, 0.4, u + p[0]); }
}
export function vigil(k, path, w = 1.25) { candles(k, path.map((v, i) => { const [A, b] = i ? [path[i - 1], v] : [v, path[1]]; return at(v, angle(A, b), 0, -0.3); }), w - 0.1, k.folder !== 'admissions' ? 2.6 : path[0][0] > 120 && path[0][0] < 200 ? 4.6 : 3.2, round(abs(path[0][0]))); const A = path[0], b = path[1], a = angle(A, b); if (len(A, b) > 6) scatter(k, at(A, a, len(A, b) * 0.6, w + 0.5), 1, 3, 5); }

// A book trolley: two shelves between turned posts, on brass castors
function cart(k, p, a) {
  const f = { ...frameOf(k, p, a), a }, { q, V } = f, w = 2.3, d = 0.86; for (const y of [0.3, 0.98]) { k.box(q(0, 0), w, d, y, 0.07, DARK.post, a); for (const s of sides) raw(k, q(0, s * d / 2), w, 0.04, y - 0.02, 0.14, DARK.cap, a); }
  for (const x of sides) { for (const z of sides) { k.spindle(V(x * (w / 2 - 0.08), 0.2, z * (d / 2 - 0.08)), V(x * (w / 2 - 0.08), 1.22, z * (d / 2 - 0.08)), [[0.03, 0], [0.05, 0.05], [0.035, 0.14], [0.045, 0.5], [0.035, 0.7], [0.05, 0.92], [0, 1]], DARK.cap, { n: 7 }); const c = q(x * (w / 2 - 0.08), z * (d / 2 - 0.08)); gear(k, c, 0.13, 0.13, a + PI / 2, { teeth: 0, spokes: 4, c: F, w: 0.05 }); } k.box(q(x * (w / 2 + 0.02), 0), 0.05, d, 1.05, 0.34, DARK.post, a); }
  row(k, f, -w / 2 + 0.1, w / 2 - 0.35, 0.37, 0.56, 0.32, p[0], 2); row(k, f, -w / 2 + 0.1, w * 0.1, 1.05, 0.55, 0.3, p[1], 2); pile(k, q(w * 0.32, 0), a + 0.2, 3, 0.6, 1.05, p[0]); k.lying(q(0.35, 0.1), a, 1.06, 0.34);
}
// A small screw press for seals: two cheeks, a head, a brass screw with its bar, the plate it brings down on a block
function press(k, p, a) {
  const f = { ...frameOf(k, p, a), a }, { q, V } = f; k.box(p, 2.1, 1.5, 0, 0.22, D, a); k.box(p, 1.8, 1.2, 0.22, 0.6, DARK.post, a); k.box(p, 1.94, 1.34, 0.8, 0.12, DARK.cap, a); k.box(p, 1.2, 1.0, 0.92, 0.1, IRON, a); for (const s of sides) { k.box(q(s * 0.76, 0), 0.28, 0.5, 0.9, 1.5, IRON, a); rivets(k, V(s * 0.76, 1.05, 0.255), V(s * 0.76, 2.25, 0.255), f.n, 0.035, J, 0.4); }
  k.box(p, 1.96, 0.62, 2.3, 0.34, IRON, a); k.lathe(p, 2.62, [[0.3, 0], [0.3, 0.06], [0.2, 0.12], [0.17, 0.12]], F, { n: 14 });
  motion(k, p, 0, a, 'slide', 0.42, () => { k.lathe(p, 1.36, [[0, 0], [0.42, 0], [0.42, 0.08], [0.2, 0.16], [0.11, 0.2], ...Array.from({ length: 16 }, (_, i) => [i % 2 ? 0.125 : 0.095, 0.24 + i * 0.09]), [0.11, 1.7], [0, 1.72]], B, { n: 14 }); for (let i = 0; i < 2; i++) { const t = a + 0.5 + i * PI / 2, A = at(p, t, -0.95), C = at(p, t, 0.95); k.tube([[A[0], k.y + 2.98, A[1]], [C[0], k.y + 2.98, C[1]]], 0.04, F, { n: 6 }); for (const e of [A, C]) k.lathe(e, 2.9, [[0, 0], [0.1, 0.04], [0.1, 0.12], [0, 0.17]], F, { n: 8 }); } }, 0.5, 0.13);
  k.lying(q(0, 0.05), a, 1.03, 0.6, 'struck'); for (const [x, z] of [[-0.3, 0.42], [0.42, 0.4]]) inkwell(k, q(x, z), 1.02, a, 0.8); taper(k, q(-0.76, 0.42), 0.92, 0.3, 0.07, 1);
}
// What stands about. The sizes are those of SIZE in ../arrival.js
export function prop(k, p, a, kind) {
  const { q } = frameOf(k, p, a), n = round(abs(p[0] * 3 + p[1]));
  if (kind === 'table') { table(k, q(0, -0.45), a, 2.8, 1.35); inkwell(k, q(0.55, -0.65), 1.02, a, 0.9); taper(k, q(1.2, -0.2), 1.02, 0.36, 0.07, 1); pile(k, q(-1.05, 0.85), a + 0.4, 4, 0.72, 0, n); scatter(k, q(0.2, 1.4), 0.9, 3, n); }
  else if (kind === 'heap') { heap(k, q(0, -0.25), a, 1.35, 3, n); tome(k, q(1.2, 0.6), a + 1, 0, 0.8, 0.16, n); taper(k, q(-1.35, 0.7), 0, 0.42, 0.09, 1); puddle(k, q(-1.35, 0.7), 0.008, 0.3, n); }
  else if (kind === 'crates') { crate(k, q(-0.72, -0.3), a + 0.04, 1.45, 1.0, 0.82); crate(k, q(0.74, -0.34), a - 0.08, 1.2, 0.9, 0.62); crate(k, q(-0.66, -0.34), a + 0.3, 1.0, 0.7, 0.46, 0.86); scrolls(k, q(0.76, -0.32), a, 0.66, 5, 1.0, 0.085); pile(k, q(0.5, 0.62), a, 3, 0.74, 0, n); taper(k, q(1.35, 0.5), 0, 0.34, 0.08, 1); scatter(k, q(-0.6, 0.9), 0.8, 3, n); }
  else if (kind === 'tubs') { barrel(k, q(-0.66, -0.15), 0, 0.5); barrel(k, q(0.44, -0.28), 0, 0.44); barrel(k, q(0.1, 0.5), 0, 0.33); scrolls(k, q(-0.8, 0.66), a + 0.5, 0, 3, 0.95, 0.08); }
  else if (kind === 'cart') cart(k, p, a); else if (kind === 'press') press(k, p, a); else if (kind === 'engine') k.whole(() => engine(k, p, a));
}
// The winding engine in the corners of the crossing: a frame of iron on a stone bed, two posts up to the galleries, ropes that go on up
function engine(k, p, a) {
  const f = { ...frameOf(k, p, a), a }, { q, V } = f; k.box(p, 4.5, 2.2, 0, 0.36, D, a); k.box(q(0, -0.2), 4.1, 1.5, 0.36, 0.3, D, a); for (const x of [-1.75, 1.75]) { k.box(q(x, -0.3), 0.42, 0.5, 0.6, 8.6, IRON, a); for (const y of [0.62, 4.8, 8.9]) k.box(q(x, -0.3), 0.62, 0.7, y, 0.32, IRON, a); k.beam(Array.from({ length: 6 }, (_, i) => { const t = (i / 5) * PI / 2; return V(x - Math.sign(x) * 1.7 * (1 - cos(t)), 8.9 - 1.7 * (1 - sin(t)), -0.3); }), 0.2, 0.2, IRON, { up: f.n }); }
  k.box(q(0, -0.3), 4.6, 0.6, 9.2, 0.4, IRON, a); k.box(q(0, -0.55), 3.1, 0.12, 0.7, 7.6, DARK.deep, a); for (const y of [2.6, 6.4]) k.box(q(0, -0.42), 3.2, 0.2, y, 0.3, IRON, a);
  const g = { ...f, V: (x, y, z = 0) => V(x, y, z - 0.35), q: (x, z = 0) => q(x, z - 0.35) }, c = winch(k, g, 3.4, 1.08, p[0]); links(k, c, [c[0], k.y + 8.7, c[2]], 0.3, 0.024); gear(k, q(-0.86, 0.24), 8.75, 0.44, a, { teeth: 0, c: F, spokes: 5 });
  pipe(k, [V(1.2, 0.4, 0.5), V(1.2, 1.3, 0.5), V(1.5, 1.6, 0.4), V(2.1, 1.6, 0.4), V(2.1, 0.4, 0.4)], 0.13, F); lantern(k, q(1.75, 0.35), 5.4, 7.2, 1.3, a); k.bar3(V(1.75, 7.2, -0.2), V(1.75, 7.2, 0.45), 0.08, 0.08, I);
}

/* ---------- floors ---------- */
const NIGHT = m('stone', [0.13, 0.125, 0.118]), FLAG = m('flag', [0.33, 0.295, 0.245]), GREY = m('stone', [0.215, 0.2, 0.176]), SLAB = m('flag', [0.29, 0.268, 0.232]), DIM = m('brass', [0.25, 0.172, 0.085]), WARM = m('flag', [0.25, 0.215, 0.168]), RUG = m('plank', [0.235, 0.158, 0.108]);
// The same for a stroke that bends: through points of the square, cut as one plate, with a dark bed under it
function bowed(k, p, a, size, P) {
  const n = P.length, at_ = ([x, z]) => at(p, a, x * size, (0.5 - z) * size), N = P.map((q, i) => { const A = P[max(0, i - 1)], C = P[min(n - 1, i + 1)], l = len(A, C); return [-(C[1] - A[1]) / l, (C[0] - A[0]) / l]; });
  const edge = (w, e) => { const S_ = (s) => P.map((q, i) => { const o = i === 0 ? -e : i === n - 1 ? e : 0; return at_([q[0] + N[i][0] * s * w / 2 + N[i][1] * o, q[1] + N[i][1] * s * w / 2 - N[i][0] * o]); }); return [...S_(1), ...S_(-1).reverse()]; };
  k.floor(edge(0.2, 0.022), 0.041, m('plank', [0.05, 0.036, 0.027])); k.floor(edge(0.155, 0), 0.046, CAST, { tone: 1.0 });
}
const CAST = m('arrival-cast', [0.135, 0.1, 0.06]); // smooth metal, trodden bright
const LOOP = [[0, 0.56, 0, F], [0, 0.42, 0.003, DARK.deep], [0, 0.17, 0.006, RED]];
const rect = (p, a, w, d) => box2(p, w, d, a);
// a chequer of two stuffs between thin laths. rule: which one lies at i, j
function chequer(k, p, a, n, l, d, rule) { for (let j = 0; j < l; j++) for (let i = 0; i < n; i++) { const c = rule(i, j); if (c) k.floor(rect(at(p, a, (i - (n - 1) / 2) * d, (j - (l - 1) / 2) * d), a, d - 0.09, d - 0.09), 0.019, c, { tone: 0.82 + 0.3 * pick(i, j, p[0]), turn: (i + j) % 2 === 0 }); } k.floor(rect(p, a, n * d + 0.16, l * d + 0.16), 0.0155, m('iron', [0.05, 0.045, 0.04])); inlay(k, rect(p, a, n * d + 0.2, l * d + 0.2), [[0, 0.16, 0, F]]); }
// strokes of brass let into a field of stone. list: [x0, z0, x1, z1] over a square of 1, z up the letter
function letterFloor(k, p, a, size, strokes) { for (const [w, y, c] of [[0.2, 0.0, DARK.deep], [0.155, 0.003, CAST]]) for (const [x0, z0, x1, z1] of strokes) { const A = at(p, a, x0 * size, (0.5 - z0) * size), C = at(p, a, x1 * size, (0.5 - z1) * size); raw(k, lerp(A, C, 0.5), len(A, C) + w * size * 0.62, w * size, -0.02, 0.042 + y, c, angle(A, C), 0.8); } }
// Boards that rotted and were never made good: a true hole (arrival-wells.js cuts it), the boards broken off at both its ends, one that still hangs
// in it, the joists they lay on, and the ink a man's arm further down. y: the height of the boards
const BLACK = m('plank', [0.017, 0.013, 0.011]), LIP = m('plank', [0.36, 0.262, 0.183]), SPLINTER = m('plank', [0.72, 0.55, 0.39]), JOIST = m('walnut', [0.2, 0.135, 0.092]), UNDER = m('walnut', [0.026, 0.019, 0.015]), NEW = m('plank', [0.42, 0.315, 0.225]), BOARDS = m('plank', [0.31, 0.216, 0.151]);
function gap(k, g, y = 0.0155) {
  const [, , way, l, n, seed] = g, p = settled(g), a = way === 'x' ? 0 : E, { q, V } = frameOf(k, p, a), h = (n * BOARD) / 2, T_ = 0.12, N = (x, z) => [cos(a) * x - sin(a) * z, 0, sin(a) * x + cos(a) * z], turn = way === 'z';
  const wall = (A, B, y0, y1, n_, c, t) => face(k, [V(A[0], y0, A[1]), V(B[0], y0, B[1]), V(B[0], y1, B[1]), V(A[0], y1, A[1])], N(...n_), c, t);
  for (const s of sides) { // the four sides: the thickness of the boards, then the dark between the joists
    const e = s * (h - 0.004), x = s * (l / 2 - 0.004); wall([-l / 2, e], [l / 2, e], y - T_, y, [0, -s], LIP, 1.1); wall([-l / 2, e], [l / 2, e], -SINK, y - T_, [0, -s], UNDER, 0.7); wall([x, -h], [x, h], -SINK, y - T_, [-s, 0], UNDER, 0.55);
  }
  for (let x = -l / 2 + 0.3 + 0.3 * pick(seed, 1); x < l / 2; x += 1.05) k.box(q(x, 0), 0.15, 2 * h, y - T_ - 0.24, 0.24, JOIST, a);
  within(k, () => { k.floor(box2(p, l, 2 * h, a), 0.012 - SINK, STILL); for (let j = 0; j < n; j++) {
    const z0 = -h + j * BOARD, z1 = z0 + BOARD, edge = j === 0 || j === n - 1; for (const s of sides) {
      const r = pick(seed, j, s), out = l * (edge ? 0.12 + 0.3 * r : 0.03 + 0.15 * r), X = (d) => s * (l / 2 - d), tip = [0, 1, 2, 3, 4, 5].map((i) => [X(out + (i % 2 ? 0.05 + 0.24 * pick(i, j, seed) : -0.1 * pick(seed, i, j))), z0 + 0.012 + ((BOARD - 0.024) * i) / 5]);
      k.floor([[X(0), z0 + 0.012], ...tip, [X(0), z1 - 0.012]].map((v) => q(...v)), y, BOARDS, { turn, tone: 0.8 + 0.34 * pick(j, seed, s) });
      k.floor([[X(max(0, out - 0.12 - 0.1 * r)), z0 + 0.012], ...tip, [X(max(0, out - 0.06 - 0.16 * pick(j, s, 7))), z1 - 0.012]].map((v) => q(...v)), y + 0.003, SPLINTER, { turn, tone: 0.62 + 0.2 * r }); // paler where it split
      for (let i = 0; i < 5; i++) { const [A, B] = [tip[i], tip[i + 1]], d = [B[1] - A[1], A[0] - B[0]], f = -s * Math.sign(d[0]) || 1, L_ = Math.hypot(...d); wall(A, B, y - T_, y - 0.002, [d[0] * f / L_, d[1] * f / L_], SPLINTER, 0.75 + 0.5 * pick(i, j, s)); } // fresh wood where it broke
      for (const [z, f] of [[z0 + 0.012, -1], [z1 - 0.012, 1]]) wall([X(0), z], [X(out), z], y - T_, y, [0, f], LIP, 0.6);
    }
  } });
  // the one that still hangs in there by a nail
  const s = pick(seed, 5) > 0.5 ? 1 : -1, z = (pick(seed, 6) - 0.5) * (n - 1) * BOARD; k.bar3(V(s * (l / 2 - 0.25), y - 0.09, z), V(s * (l / 2 - 0.25 - l * 0.5), y - 0.5, z + 0.1), 0.24, 0.05, m('plank', [0.34, 0.25, 0.175]));
  k.box(q(-s * l * 0.32, -(h + 0.42)), 0.9 + 0.5 * pick(seed, 7), 0.25, y + 0.004, 0.045, LIP, a + 0.5 * (pick(seed, 9) - 0.3)); // and a piece that was put aside
}
// Boards that were made good: paler, nailed down, and now and then one that was only laid over the place. w, d: a field of boards along x of a
export function mended(k, p, a, w, d, n, seed = 1) {
  const turned = abs(sin(a)) > 0.7, snap = (q) => { const v = turned ? q[0] : q[1], s = round(v / BOARD) * BOARD; return turned ? [s, q[1]] : [q[0], s]; };
  for (let i = 0; i < n; i++) {
    const r = pick(seed, i, 1), c = snap(at(p, a, (pick(i, seed, 2) - 0.5) * w * 0.8, (pick(seed, i, 3) - 0.5) * d * 0.8)), l = 1.1 + 1.7 * pick(i, seed, 4), F_ = (x, z) => at(c, a, x, z);
    if (r > 0.8) { k.box(c, l, BOARD * 0.86, 0.016, 0.04, LIP, a + 0.4 * (pick(seed, 8, i) - 0.5)); continue; }
    for (const o of r > 0.5 ? [0, 1] : [0]) { const z = o * BOARD, u = o * 0.7; k.floor([F_(u - l * 0.8, z + 0.012), F_(u + l * 0.8, z + 0.012), F_(u + l * 0.8, z + BOARD - 0.012), F_(u - l * 0.8, z + BOARD - 0.012)], 0.0215, NEW, { turn: -a, tone: 0.7 + 0.25 * pick(i, o) }); for (const e of sides) for (const v of [0.09, 0.21]) k.floor(rect(F_(u + e * (l * 0.8 - 0.1), z + v), a, 0.045, 0.045), 0.024, BLACK); }
  }
}
// A floor in fields between dark beams, as in painting 03. xs, zs: where the beams lie. map: x and z are boards that way, f is flags
function fields(k, xs, zs, map, seed = 1, wear = 1) {
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
    const t = map[j][i], c = [(xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2], w = xs[i + 1] - xs[i], d = zs[j + 1] - zs[j], P = rect(c, 0, w, d), tone = 0.84 + 0.3 * pick(i, j, seed); if (t === '.') continue;
    if (t === 'f') k.floor(P, 0.0155, FLAG, { tone, turn: (i + j) % 2 === 0 }); else { k.floor(P, 0.0155, m('plank', [0.31, 0.216, 0.151]), { tone, turn: t === 'z' }); if ((i + j + seed) % 2) mended(k, c, t === 'x' ? 0 : E, t === 'x' ? w : d, t === 'x' ? d : w, wear, seed * 9 + i * 3 + j * 5); }
  }
  const [x0, x1, z0, z1] = [xs[0], xs.at(-1), zs[0], zs.at(-1)]; for (const [o, y, c, t] of [[0.27, 0.026, BLACK, 1], [0.19, 0.0275, m('plank', [0.19, 0.128, 0.088]), 1]]) { for (const x of xs) k.floor([[x - o, z0 - o], [x + o, z0 - o], [x + o, z1 + o], [x - o, z1 + o]], y, c, { turn: true, tone: t }); for (const z of zs) k.floor([[x0 - o, z - o], [x1 + o, z - o], [x1 + o, z + o], [x0 - o, z + o]], y + 0.0004, c, { tone: t }); }
}
const floors = {
  'intake-quay'(k, p) { k.floor(rect(p, 0, 12.4, 9.4), 0.017, FLAG); inlay(k, rect(p, 0, 12.4, 9.4), [[0, 0.5, 0, DARK.post], [0, 0.12, 0.004, F]]); forme(k, [p[0], p[1]], 0, 3, 2, 3.0, { seed: 4 }); },
  'ledger-well'(k, p) { fields(k, [-142, -132.6, -120.6], [-21.6, -11.4, 0, 11.6, 21.8], ['xf', 'zx', 'xz', 'fx'], 3); fields(k, [-103.4, -95.2, -82.4], [-21.6, -11.4, 0, 11.6, 21.8], ['zx', 'xz', 'zf', 'xz'], 5); chequer(k, p, 0, 6, 6, 2.6, (i, j) => ((i + j) % 2 ? NIGHT : WARM)); },
  'pigeon-north'(k) { fields(k, [-42.2, -33.4, -23.2, -12.6, -2.4, 6.4], [-109, -101.6, -90.2, -82.4], ['xzfxz', 'fxzxf', 'zfxzx'], 7); },
  'stamp-south'(k, p) { forme(k, p, 0, 6, 5, 1.9, { seed: 21, beam: 0.12 }); },
  'corner-letter-a'(k, p) { const o = at(p, 0, 1, -0.6); k.floor(rect(p, 0, 16, 14), 0.017, SLAB); inlay(k, rect(p, 0, 16, 14), [[0, 0.44, 0, DARK.post], [0, 0.1, 0.004, B]]); letterFloor(k, o, E, 9.4, [[-0.42, 0, 0, 1], [0.42, 0, 0, 1], [-0.26, 0.34, 0.26, 0.34]]); },
  'admissions-court'(k, p) { for (const [x, z, w, d] of []) { void x; void z; void w; void d; } fields(k, [130, 138, 145.7], [10.5, 19.4], ['xz'], 11); fields(k, [170.3, 178, 186], [10.5, 19.4], ['zx'], 12); fields(k, [145.7, 153.4, 162.6, 170.3], [10.5, 18.4], ['zfz'], 14); fields(k, [131, 138.4, 145.7], [-15.4, -7.6], ['zx'], 13); fields(k, [170.3, 177.6, 185], [-15.4, -7.6], ['xz'], 15); inlay(k, rect([p[0], p[1] + 1.2], 0, 25.2, 18.3), [[0, 0.62, 0, DARK.deep], [0, 0.12, 0.006, F]]); for (const s of sides) inlay(k, rect([p[0] + s * 20.6, p[1] + 3], 0, 7.0, 7.0), [[0, 0.5, 0, DARK.deep], [0, 0.1, 0.006, F]]); forme(k, [p[0], p[1] + 1.2], 0, 7, 5, 3.42, { seed: 9 }); for (const s of sides) forme(k, [p[0] + s * 20.6, p[1] + 3], 0, 2, 2, 3.0, { seed: 30 + s }); },
  'folio-entry'() {},
  'west-aisle'(k, p) { KIT.tiles(k, p, 0, 3, 6); inlay(k, rect(p, 0, 9.3, 17.8), [[0, 0.3, 0, DARK.post]]); }, // and the drains along both sides: the ink is very near
  'sightline-bay'(k, p) { chequer(k, p, 0, 5, 5, 3.0, (i, j) => (i === 2 || j === 2 ? FLAG : (i + j) % 2 ? RUG : WARM)); inlay(k, rect(p, 0, 9, 9), [[0, 0.1, 0.004, B]]); },
  'upper-catwalk-hall'(k, p) { KIT.tiles(k, p, 0, 7, 2, 2.83); for (const s of sides) { const c = at(p, 0, 0, s * 5.6); k.floor(rect(c, 0, 20, 4.6), 0.017, RUG); inlay(k, rect(c, 0, 20, 4.6), [[0, 0.12, 0.004, F]]); } },
  'cross-index-deck'(k, p) { k.floor(rect(p, 0, 15, 15), 0.017, m('flag', [0.27, 0.25, 0.225])); inlay(k, rect(p, 0, 15, 15), [[0, 0.44, 0, DARK.post], [0, 0.1, 0.004, B]]); letterFloor(k, [p[0], p[1] - 0.4], 0, 9.4, []); bowed(k, [p[0], p[1] - 0.4], 0, 9.4, [...Array.from({ length: 41 }, (_, i) => { const t = (0.23 + (1.57 * i) / 40) * PI; return [0.02 + 0.42 * cos(t), 0.5 + 0.5 * sin(t)]; }), [0.4, 0.32], [0.41, 0.4], [0.41, 0.52]]); letterFloor(k, [p[0], p[1] - 0.4], 0, 9.4, [[0.41, 0.5, 0.1, 0.5]]); },
  // painting 03: boards inside a stepped border of brass and red, flags all round, a patch of stone where the fights begin
  'stacks-crossing'(k, p) {
    const x = 17.2, z0 = -157, z1 = -119.4, c = 3.6, e = 3.4, L = [[-x + c, z0], [x - c, z0], [x - c, z0 + e], [x, z0 + e], [x, z1 - e], [x - c, z1 - e], [x - c, z1], [-x + c, z1], [-x + c, z1 - e], [-x, z1 - e], [-x, z0 + e], [-x + c, z0 + e]];
    k.floor(rect([0, -138], 0, 46.4, 51), 0.0155, FLAG, { holes: [L.slice().reverse()] }); k.floor(L, 0.0155, m('plank', [0.33, 0.24, 0.17]), { turn: false }); inlay(k, L, LOOP);
    // the patch: rows of flags, each as long as somebody had stones for
    const ST = m('flag', [0.35, 0.315, 0.262]), rows = [[-143.9, -1.6, 2.4], [-142.5, -4.4, 3.6], [-141.1, -6.0, 5.8], [-139.7, -7.4, 6.6], [-138.3, -7.0, 8.0], [-136.9, -8.2, 7.4], [-135.5, -6.6, 6.0], [-134.1, -5.2, 5.4], [-132.7, -2.8, 3.8], [-131.3, -0.8, 2.2]];
    for (const [z, l, r] of rows) { k.floor([[l - 0.14, z - 0.12], [r + 0.14, z - 0.12], [r + 0.14, z + 1.52], [l - 0.14, z + 1.52]], 0.0185, BLACK); } for (const [z, l, r] of rows) k.floor([[l, z], [r, z], [r, z + 1.4], [l, z + 1.4]], 0.0225, ST);
    for (const [x_, z] of [[11.4, -150.6], [-13, -128.4], [2, -124]]) mended(k, [x_, z], 0, 5, 4, 1, x_ + 40);
    for (const s of sides) for (const z of [-154.6, -139, -122.6]) { const c = [s * 20.2, z]; k.floor(rect(c, 0, 4.4, 5.6), 0.0185, BLACK); forme(k, c, 0, 2, 3, 1.9, { seed: z + s, beam: 0.12, y: 0.024 }); }
 for (const s of sides) for (const z of [-146, -131]) k.box([s * 20.2, z], 6, 0.26, -0.02, 0.04, DARK.cap, 0);
  },
};
export function tiles(k, p, a, n, l, d) { const f = floors[k.part.id]; for (const g of GAPS[k.part.id] ?? []) gap(k, g); return f ? f(k, p) : KIT.tiles(k, p, a, n, l, d); }

/* ---------- out over the ink ---------- */
// A chain that is a chain for the first metres and a rod after that: nobody sees more
const hook = (k, p, y, top = 46) => { k.chain(p, min(top, y + 9), y, I, 0.34, 0.026); if (top > y + 9) raw(k, p, 0.05, 0.05, y + 9, top - y - 9, I); };
const fire = (k, p, y, r = 0.95) => { brazier(k, p, y, 0, r); hook(k, p, y + 2.1 * r + 0.1); };
const sheet = (k, p, a, y, w, h, kind, seed) => { const top = y + h + 0.14 + w * 0.42 + 0.2; banner(k, p, a, y, w, h, top, kind, seed); hook(k, p, top); };
// A crane on a pier of its own beside the deck: a trussed arm that reaches in, a sheet of struck names on it and a hook. l: how far it reaches
export function crane(k, ...a) { k.whole(() => swung(k, ...a)); }
function swung(k, p, a, y = 11.5, l = 10, { page = true, w = 3.5, h = 5, tail = 3 } = {}) {
  const foot = WATER - k.y - 0.4; k.box(p, 3, 3, foot, -0.6 - foot, DARK.wall, a); k.box(p, 3.3, 3.3, -0.7, 0.5, D, a); k.box(p, 1.4, 1.4, -0.2, y + 2.6, IRON, a); for (const e of [-0.2, 3.2, y - 0.6, y + 2.2]) k.box(p, 1.8, 1.8, e, 0.42, IRON, a); for (const s of sides) for (const e of [0.6, 1.6, 2.6, 4.4, 5.6, 6.8, 8]) if (e < y - 1) for (const z of sides) k.rivet([at(p, a, s * 0.45, z * 0.7)[0], k.y + e, at(p, a, s * 0.45, z * 0.7)[1]], [-sin(a) * z, 0, cos(a) * z], 0.07, J);
  const tip = jib(k, p, a, y, l, 1.6), { V } = frameOf(k, p, a); links(k, V(0, y + 2.7), V(l * 0.86, y + 0.9), 0.4, 0.03, 0.7); gear(k, at(p, a, 0.1, 0.92), 2.1, 0.62, a, { teeth: 14, c: F }); gear(k, at(p, a, 0.1, 0.92), 3.05, 0.34, a, { teeth: 8, c: F });
  if (page) { const Y = y - h - 0.14 - w * 0.42 - 1.6; banner(k, at(tip, a, -0.4), abs(cos(a)) > 0.7 ? 0 : a, Y, w, h, y - 0.1, 'struck', p[0]); } else k.chain(tip, y, y - tail, I, 0.36, 0.03);
}
// Great wheels standing half in the ink, turning over. They work something under the floor. y: the height of the axle over the floor
export function wheels(k, p, a, y = -0.9, r = 2.7, seed = 0) {
  const foot = WATER - k.y - 0.3, q = (x, z = 0) => at(p, a, x, z), r2 = r * 0.4, d = r + r2 - 0.16 * r * 0.9; for (const z of [-0.75, 0.75]) for (const x of [0, d]) { k.slab(box2(q(x, z), 1.5, 0.34, a), foot, y - foot, IRON, box2(q(x, z), 0.6, 0.3, a)); k.lathe(q(x, z), y - 0.2, [[0, 0], [0.3, 0], [0.3, 0.42], [0, 0.5]], J, { n: 10 }); }
  motion(k, p, y, a, 'spin', 0.13, () => gear(k, p, y, r, a, { teeth: 40, c: IRON, spokes: 8 }), seed); motion(k, q(d), y, a, 'spin', -0.13 * 40 / 16, () => gear(k, q(d), y, r2, a, { teeth: 16, c: F, spokes: 5 }), seed);
}
// Pipes that come up out of the ink beside a deck, go along it and in under the floor. a: along the edge, its left hand to the room
export function pipes(k, p, a, l = 7, r = 0.3, out = 1) { const { V } = frameOf(k, p, a), y = WATER - k.y - 0.4; for (const [e, z] of [[0, 0], [1.1, 0.7]]) pipe(k, [V(-l / 2 + e, y, z), V(-l / 2 + e, -2.4 + e * 0.5, z), V(-l / 2 + e + 0.5, -1.8 + e * 0.5, z), V(l / 2 - e - 0.5, -1.8 + e * 0.5, z), V(l / 2 - e, -2.0 + e * 0.5, z), V(l / 2 - e, -2.4 + e * 0.4, z - out * 1.6)], r - e * 0.06, m('iron', [0.24, 0.18, 0.13])); }

/* ---------- on the desks of the kit ---------- */
// what somebody was doing there: an open book, a green lamp, tools, a chair pushed back. side: where the chair stands
function work(k, p, a, w, d, { seat = 1, lamp = true, x = 0.1 } = {}) { const h = 1.495, { q } = frameOf(k, p, a); open(k, q(-x * w, 0.1 * d), a + 0.08, h, 0.95); if (lamp) clerk(k, q(0.1 * w, -0.26 * d), h, a, 1.25); tome(k, q(0.24 * w, 0.16 * d), a + 0.5, h, 0.6, 0.14, w); if (seat) chair(k, q(-x * w, seat * (d / 2 + 0.5)), a + (seat > 0 ? PI : 0) + 0.3); scatter(k, q(0.3 * w, seat * (d / 2 + 1.1)), 1.1, 4, round(abs(p[0]))); }

/* ---------- room by room ---------- */
export const admissions = {
  'intake-quay'(k) { work(k, [-206, -11], 0, 9.4, 3.34, { seat: -1 }); fire(k, [-187, -12], 7.4); fire(k, [-225.4, 11], 8.2, 0.85); crane(k, [-177.4, -14], S, 11.4, 6.6, { page: false, tail: 4 }); wheels(k, [-176.8, 13], E, -1.1, 2.5, 1); pipes(k, [-199, -20.4], 0, 9);
    for (const z of [-4.4, 4.4]) for (let i = 0; i < 4; i++) { const q = [-200.6 + i * 2.5, z * 1.35]; k.lathe(q, 0, [[0, 0], [0.26, 0], [0.26, 0.05], [0.05, 0.12], [0.035, 0.9], [0.08, 0.96], [0.05, 1.04], [0, 1.08]], F, { n: 9 }); if (i) links(k, [q[0] - 2.5, k.y + 0.92, q[1]], [q[0], k.y + 0.92, q[1]], 0.16, 0.02, 0.24, m('lacquer', 'cord')); } },
  'ledger-well'(k) { work(k, [-115, 21], S, 8.8, 2.83); fire(k, [-138.6, -18.6], 7.6); fire(k, [-85, 0.4], 8.2); fire(k, [-106, -21.6], 9.2, 0.8); sheet(k, [-145, 9], E, 3.4, 3.4, 5.2, 'struck', 3); sheet(k, [-79.4, -13.4], -E * 0.9, 3.0, 3.6, 5.6, 'struck', 5); wheels(k, [-146.4, 14], E, -0.9, 2.8, 2); pipes(k, [-119, -24.6], 0, 10); },
  'pigeon-north'(k) { work(k, [-20, -77.4], S, 8.46, 3.61); scatter(k, [-26, -108.6], 2.6, 8, 3); scatter(k, [-12, -108.4], 2, 6, 7); fire(k, [5.4, -101], 7.4, 0.85); sheet(k, [-47.4, -84], E, 2.8, 3.2, 5, 'struck', 2); for (const [x, z] of [[-33, -110.2], [-29.2, -110], [-9.6, -110.1]]) scrolls(k, [x, z], 0.1 * x, 0, 6, 1.2, 0.1); crane(k, [11.4, -112], S * 0.86, 10.8, 7, { w: 2.8, h: 4 }); },
  'stamp-south'(k) { for (const s of sides) work(k, [-20 + 17 * s, 102], s * E, 9.6, 3.9, { seat: -1 }); work(k, [-20, 77.3], 0, 9.4, 3.1, { lamp: false }); fire(k, [-45, 92.4], 7, 0.9); fire(k, [5.5, 105], 7, 0.9); scatter(k, [-20, 84], 2.6, 7, 4); wheels(k, [-52.6, 104], E, -1, 2.6, 4); pipes(k, [-20, 73.6], 0, 12); sheet(k, [-20, 72.8], 0, 2.6, 4.2, 6, 'struck', 8); },
  'slip-vault'(k) { lantern(k, [-20, 160], 5.2, 7.9, 1.6); for (const [x, z, a] of [[-29, 160, 0.2], [-10.6, 161, 0.8]]) pile(k, [x, z], a, 5, 0.9, 0, x); scatter(k, [-20, 157], 5, 14, 6); candles(k, [[-24, 170.2], [-16, 170.2]], -0.7, 2.2, 5); k.floor(rect([-20, 160.6], 0, 8, 6), 0.017, RUG); inlay(k, rect([-20, 160.6], 0, 8, 6), [[0, 0.12, 0.004, F]]); },
  'corner-letter-a'(k) { fire(k, [80, -16.4], 7.2); fire(k, [45, 9.6], 7.8, 0.85); sheet(k, [60, 23.6], 0, -4, 3.2, 4.4, 'struck', 6); crane(k, [91.4, -15], S, 10.8, 7.4, { w: 3 }); wheels(k, [92, 15], E, -1.2, 2.6, 6); scatter(k, [60, -14.4], 2.4, 7, 2); pipes(k, [62, -22.4], 0, 9); },
  'admissions-court'(k) {
    for (const x of [147, 175.3]) work(k, [x, 25.1], S, 7.32, 3.17); fire(k, [146, -24.2], 6.6, 1.05); fire(k, [170.2, -23.8], 6.6, 1.05); fire(k, [186.4, 9.6], 7.6, 0.9); crane(k, [121.6, -13.6], 0, 12.2, 9.4, { w: 3.6, h: 5.2 }); crane(k, [194.6, 10.4], S, 11.6, 6.6, { w: 3.2, h: 4.6 }); sheet(k, [146, -30.4], 0, 5.4, 3.4, 5.2, 'struck', 11); sheet(k, [170.4, -30.4], 0, 5.9, 3.2, 4.8, 'struck', 13);
    wheels(k, [121.4, 13.4], E, -1.1, 2.9, 3); wheels(k, [167, 31.6], 0, -1.3, 2.9, 7); pipes(k, [146, 29.8], 0, 9, 0.32, -1); pipes(k, [180, -29.8], 0, 9); scatter(k, [165, -17.6], 2.2, 6, 5); scatter(k, [150.6, -17.8], 1.8, 5, 2);
  },
  'spiral-split'(k) { // the rule leaves by a square spiral of brass
    const p = [246, 0], P = []; let d = 7.4; const D4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 11; i++) { const [x, z] = D4[i % 4]; P.push([p[0] + x * d, p[1] + z * d * 0.94]); if (i % 2) d -= 1.25; } k.floor(rect(p, 0, 16.6, 15.8), 0.017, SLAB); inlay(k, rect(p, 0, 16.6, 15.8), [[0, 0.44, 0, DARK.post], [0, 0.1, 0.004, B]]); inlay(k, P, [[0, 0.42, 0, DARK.deep], [0, 0.2, 0.006, B]], false);
    for (const s of sides) work(k, [246, s * 11.6], s < 0 ? 0 : S, 8.27, 3.11, { x: 0.02 }); fire(k, [228, 0], 9.4, 0.9); fire(k, [264.6, 0], 9.8, 0.9); lantern(k, [234.4, -11], 4.6, 13, 1.4); lantern(k, [234.4, 11], 4.6, 13, 1.4); scatter(k, [237, -9], 2, 6, 3); crane(k, [221.6, -13.6], 0, 11, 6.4, { w: 2.8, h: 4 }); for (const s of sides) hook(k, [234.4, s * 11], 13); },
};
export const stacks = {
  'folio-entry'(k) { fire(k, [-18.4, 199], 7.6, 0.9); fire(k, [18.4, 199], 7.6, 0.9); for (const s of sides) lantern(k, [s * 16.2, 212], 5.4, 7, 1.3); sheet(k, [0, 187], 0, 1.4, 3.8, 5.8, 'struck', 2); pipes(k, [0, 189.4], 0, 10); scatter(k, [4, 200], 2.2, 6, 4); for (const s of sides) pile(k, [s * 16.4, 205.6], s, 6, 0.9, 0, 5 + s); },
  'west-aisle'(k) { for (const z of [101, 132]) work(k, [-102, z], W, 7.84, 3.42); fire(k, [-79, 95], 8.4); fire(k, [-79, 146], 8.8); fire(k, [-112, 146], 9.4, 0.85); lantern(k, [-66, 117.4], 5.4, 9, 1.5); heap(k, [-106.6, 128.6], E, 1.3, 2, 9); sheet(k, [-58.6, 134], E, 2.4, 3.6, 5.6, 'struck', 4); sheet(k, [-104, 87.6], 0, 2.4, 3.6, 5.6, 'struck', 9); crane(k, [-56.4, 104], S, 13, 8, { w: 3.2, h: 4.8 }); },
  'sightline-bay'(k) { for (const s of sides) work(k, [104, 92 + 16 * s], s * E, 7.85, 3); fire(k, [70, 86], 7.2, 0.9); fire(k, [110.6, 92], 8.6, 0.9); sheet(k, [62.6, 78], -E, 2, 3.6, 5.6, 'struck', 3); heap(k, [111.4, 88.6], -E, 1.1, 2, 4); scatter(k, [100, 84.6], 2.2, 6, 3); pipes(k, [101, 63.4], 0, 8); lantern(k, [72.6, 73.8], 5, 9, 1.4); hook(k, [72.6, 73.8], 9); },
  'ladder-vault'(k) { lantern(k, [160, 92], 5.2, 7.9, 1.6); k.floor(rect([161, 92], 0, 8, 7), 0.017, RUG); inlay(k, rect([161, 92], 0, 8, 7), [[0, 0.12, 0.004, F]]); for (const z of [83.2, 101]) pile(k, [160.4, z + 1.4], 0.3, 7, 0.9, 0, z); scatter(k, [158, 92], 4, 12, 3); heap(k, [171.6, 92 - 3.4], -E, 1, 2, 5); },
  'upper-catwalk-hall'(k) { fire(k, [-52.1, -34], 7, 0.9); fire(k, [-51.4, -12], 7, 0.9); lantern(k, [-95.4, -35], 5.4, 7.8, 1.4); sheet(k, [-46.6, -42], -E, 2.4, 3.6, 5.6, 'struck', 7); heap(k, [-94.6, -12], -E, 1.2, 2, 4); pile(k, [-95.2, -28], 0.2, 6, 0.95, 0, 4); scatter(k, [-90, -16], 2.6, 8, 2); crane(k, [-78, -53.4], 0, 11, 8, { page: false, tail: 5 }); pipes(k, [-80, -49.8], 0, 10); },
  'cross-index-deck'(k) { work(k, [62, -14], S, 8.1, 3); fire(k, [54, -20], 7.4, 0.9); lantern(k, [87.6, -44], 5.2, 6.2, 1.3); sheet(k, [84, -56.6], 0, 2, 3.8, 5.8, 'struck', 5); crane(k, [44.6, -44], 0, 11.4, 6.6, { w: 3, h: 4.4 }); scatter(k, [86, -28], 2.2, 7, 6); pile(k, [88.2, -36], 0.4, 6, 0.9, 0, 2); heap(k, [88, -22.6], -E, 1.1, 2, 7); },
  'stacks-crossing'(k) { for (const s of sides) { fire(k, [s * 14.6, -162.6], 7.4, 1.05); scatter(k, [s * 19.4, -152], 1.8, 5, 4 + s); pile(k, [s * 22.4, -148.4], s, 5, 0.9, 0, 7 + s); pile(k, [s * 21.9, -132.4], s + 1, 4, 0.9, 0, 2 + s); lantern(k, [s * 25.4, -116], 5.2, 9, 1.4); hook(k, [s * 25.4, -116], 9); } fire(k, [0, -112.6], 7.8, 0.95); pipes(k, [0, -108.4], 0, 9, 0.3, -1); },
  'catalogue-approach'(k) { const p = [0, -217]; chequer(k, p, PI / 4, 5, 5, 2.2, (i, j) => ((i + j) % 2 ? NIGHT : FLAG)); for (const s of sides) { fire(k, [s * 13.2, -207], 8, 0.9); pile(k, [s * 14.6, -212], s, 6, 0.9, 0, 3 + s); sheet(k, [s * 13, -239], 0, 3, 3.2, 5, 'struck', 6 + s); } scatter(k, [10, -226], 2, 6, 3); scatter(k, [-9, -208], 1.8, 5, 8); },
};
// On a bridge, along its rails: a few candles that have grown together, on every other one papers. Only where it is level. No other stuffs: a bridge is seen from every room, and each stuff is a draw
export function road(k, b) {
  const a = angle(b.A, b.C), L = b.s1 - b.s0, was = k.y, G = (t) => k.c.lay.ground(...at(b.A, a, t));
  for (let i = 0, n = max(2, round(L / 8.5)); i < n; i++) {
    const t = b.s0 + (L * (i + 0.3 + 0.4 * pick(i, b.A[0], L))) / n, y = G(t); if (abs(G(t - 1.6) - y) + abs(G(t + 1.6) - y) > 0.01 || t < b.s0 + 2 || t > b.s1 - 2) continue; const s = i % 2 ? 1 : -1, p = at(b.A, a, t, s * (b.w - 0.62)), r = pick(b.A[1], i, 5); k.y = was + y;
    if (r < 0.7) { for (let j = 0; j < 4; j++) taper(k, at(p, a, (j - 1.5) * 0.3, -s * 0.16 * pick(j, i)), 0, 0.2 + 0.36 * pick(j, L, i), 0.075, j === 1 ? 1 : 0); puddle(k, p, 0.012, 0.5, i); }
    if (b.id.at(-1) % 2 === 0) scatter(k, at(p, a, 1.6, -s * 0.6), 0.8, 2, i);
  }
  k.y = was;
}
const W = -E; void floor; void max; void TAU;
