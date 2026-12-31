// The timber and rope of the theatre and the library: winches, cranes and scaffolds. Sizes are those of the props sheets.
import { TAU } from '../../gfx.js';
import { taper } from '../vigil/candles.js';
import { SIDES } from '../vigil/masonry.js';
import { brass, bronze, flax, iron, oak, pine, steel, tar } from '../vigil/props.js';
import { gear } from '../processional/engines.js';

const { sin, cos, PI, max, round } = Math, H = PI / 2;
// a rope, straight or slack. a, b in the frame of F
export function rope(F, a, b, { sag = 0, r = 0.028, n = sag ? 10 : 1 } = {}) { let was = a; for (let i = 1; i <= n; i++) { const t = i / n, p = a.map((v, j) => v + (b[j] - v) * t - (j === 1 ? 4 * sag * t * (1 - t) : 0)); F.rod(was, p, r, flax, 6); was = p; } }
export function sheave(F, p, r, turn = 0) { const G = F.child(p, turn); G.ring([0, 0, 0], r, r * 0.17, iron, 0, 22, 6); G.rod([0, 0, -r * 0.2], [0, 0, r * 0.2], r * 0.3, brass, 12); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; G.rod([0, 0, 0], [cos(a) * r, sin(a) * r, 0], r * 0.09, iron, 5); } for (const s of SIDES) G.box([0, r * 0.35, s * r * 0.34], [r * 0.5, r * 2.3, r * 0.1], iron, 0, 0.01); }
export function hook(F, p, k = 1) { const G = F.child(p, 0); G.rod([0, 0.3 * k, 0], [0, 0.05 * k, 0], 0.045 * k, iron, 8); let was = [0, 0.05 * k, 0]; for (let i = 1; i <= 8; i++) { const a = (i / 8) * 4.1, q = [sin(a) * 0.15 * k * -1 , (-0.1 + 0.15 * cos(a)) * k, 0]; G.rod(was, q, 0.042 * k * (1 - i * 0.06), iron, 7); was = q; } }
// a drum of rope between two cheeks, along x
export function ropeDrum(F, p, r, len) { const G = F.child(p, 0); G.rod([-len / 2, 0, 0], [len / 2, 0, 0], r * 0.86, oak, 18); const n = max(6, round(len / 0.1)); for (let i = 0; i < n; i++) G.ring([((i + 0.5) / n - 0.5) * len * 0.96, 0, 0], r * (0.92 + 0.02 * sin(i * 2)), 0.052, flax, [0, H, 0], 22, 5); for (const s of SIDES) { G.rod([s * (len / 2), 0, 0], [s * (len / 2 + 0.09), 0, 0], r * 1.42, oak, 24); G.ring([s * (len / 2 + 0.045), 0, 0], r * 1.42, 0.045, iron, [0, H, 0], 28, 6); } }

// The counterweight winch of the lamp hoist: a trestle of oak, 3.4 m wide, its drum along it, wheel and crank at one end
export function winch(q, x, z, y, yaw, { h = 4.1 } = {}) {
  const { M } = q, F = M.child([x, y, z], yaw); for (const v of SIDES) F.beam([-1.7, 0.13, v * 0.66], [1.7, 0.13, v * 0.66], 0.24, 0.24, tar, 0.03);
  for (const s of SIDES) { F.beam([s * 1.3, 0.13, -0.95], [s * 1.3, 0.13, 0.95], 0.26, 0.28, oak, 0.03); F.beam([s * 1.3, 0.2, 0], [s * 1.3, h, 0], 0.3, 0.32, oak, 0.03); for (const v of SIDES) { F.beam([s * 1.3, 0.24, v * 0.85], [s * 1.3, 1.9, v * 0.12], 0.18, 0.18, tar, 0.02); F.box([s * 1.3, 0.95, v * 0.17], [0.34, 0.09, 0.03], iron, 0, 0.01); } F.beam([s * 1.24, h - 0.85, 0], [s * 0.62, h - 0.1, 0], 0.18, 0.18, tar, 0.02); F.box([s * 1.3, h - 0.18, 0], [0.4, 0.5, 0.4], iron, 0, 0.03); }
  F.beam([-1.95, h, 0], [1.95, h, 0], 0.34, 0.36, oak, 0.03); F.rod([-1.75, 1.42, 0], [2.0, 1.42, 0], 0.075, steel, 10); ropeDrum(F, [-0.12, 1.42, 0], 0.5, 1.7); const G = F.child([1.52, 1.42, 0], [0, H, 0]); gear(G, 0.7, { tone: iron, d: 0.14 }); const K = F.child([1.52, 2.36, 0], [0, H, 0]); gear(K, 0.26, { tone: bronze, d: 0.14 }); F.rod([1.2, 2.36, 0], [1.95, 2.36, 0], 0.05, steel, 8); F.rod([1.95, 2.36, 0], [1.95, 1.86, 0.2], 0.05, iron, 8); F.rod([1.9, 1.86, 0.2], [2.35, 1.86, 0.2], 0.055, pine, 8);
  for (const u of [-0.5, 0.35]) { sheave(F, [u, h - 0.42, 0], 0.2, H); rope(F, [u, 1.9, 0.12], [u, h - 0.42, 0.2]); } rope(F, [-0.5, h - 0.3, -0.18], [0.35, h - 0.3, -0.18], { sag: 0.55 }); rope(F, [-1.75, h - 0.1, 0], [-1.75, 1.9, 0]); F.lathe([-1.75, 1.25, 0], [[0, 0], [0.13, 0.03], [0.14, 0.5], [0.06, 0.6], [0, 0.66]], iron, 12);
  taper(q, ...F.world([1.3, 0.27, 0.72]), 0.06, 0.3, { halo: true });
}
// A crane of oak on a square foot, 7.5 m high. yaw 0: its boom reaches along x
export function crane(q, x, z, y, yaw, reach = 8.5) {
  const { M } = q, F = M.child([x, y, z], yaw); for (const v of SIDES) { F.beam([-1.6, 0.2, v * 1.1], [1.6, 0.2, v * 1.1], 0.36, 0.36, tar, 0.03); F.beam([v * 1.1, 0.42, -1.6], [v * 1.1, 0.42, 1.6], 0.34, 0.3, tar, 0.03); } F.box([0, 0.6, 0], [1.3, 0.4, 1.3], oak, 0, 0.04); F.box([0, 3.9, 0], [0.72, 7.2, 0.72], oak, 0, 0.05);
  for (const Y of [1.1, 3.0, 5.9, 7.2]) F.box([0, Y, 0], [0.82, 0.16, 0.82], iron, 0, 0.02); for (const s of SIDES) { F.beam([s * 1.45, 0.5, 0], [s * 0.3, 2.9, 0], 0.26, 0.28, oak, 0.03); F.beam([0, 0.5, s * 1.45], [0, 2.9, s * 0.3], 0.28, 0.26, oak, 0.03); }
  for (const s of SIDES) F.beam([-1.5, 6.5, s * 0.42], [reach + 0.35, 6.5, s * 0.28], 0.34, 0.2, oak, 0.03); for (let u = 1.2; u < reach; u += 1.6) F.box([u, 6.5, 0], [0.16, 0.26, 0.66], tar, 0, 0.02); F.beam([0.25, 3.3, 0], [reach * 0.58, 6.35, 0], 0.3, 0.34, oak, 0.03); F.beam([-0.2, 3.6, 0], [-1.35, 6.35, 0], 0.24, 0.26, oak, 0.03); F.rod([0, 7.5, 0], [reach, 6.7, 0], 0.045, iron, 8); F.rod([0, 7.5, 0], [-1.45, 6.7, 0], 0.045, iron, 8); F.lathe([0, 7.5, 0], [[0.4, 0], [0.44, 0.08], [0.2, 0.2], [0.1, 0.5], [0, 0.62]], iron, 4);
  ropeDrum(F.child([0, 2.3, 0.85], 0), [0, 0, 0], 0.42, 0.9); for (const s of SIDES) F.beam([s * 0.6, 2.3, 0.2], [s * 0.6, 2.3, 1.2], 0.14, 0.2, iron, 0.02); gear(F.child([0.78, 2.3, 0.85], [0, H, 0]), 0.56, { tone: iron, d: 0.12 }); rope(F, [0, 2.7, 0.85], [0, 6.55, 0.1]); rope(F, [0, 6.62, 0], [reach - 0.2, 6.66, 0]);
  sheave(F, [reach, 6.45, 0], 0.36); for (const s of SIDES) rope(F, [reach + s * 0.3, 6.45, 0], [reach + s * 0.2, 3.95, 0]); sheave(F, [reach, 3.8, 0], 0.26); hook(F, [reach, 3.15, 0], 1.3); F.rod([-1.3, 6.4, 0], [-1.3, 5.6, 0], 0.03, iron, 6); F.box([-1.3, 5.2, 0], [0.7, 0.8, 0.7], iron, 0, 0.05);
}
// A scaffold two floors high along x: posts, decks, braces, a rail and a ladder
export function scaffold(q, x, z, y, yaw, L, d = 2, { floors = [2.8, 5.4], ladder = 1 } = {}) {
  const F = q.M.child([x, y, z], yaw), n = max(2, round(L / 2.6)), top = floors.at(-1) + 1.1; for (let i = 0; i <= n; i++) for (const s of SIDES) { const u = (i / n - 0.5) * L; F.beam([u, 0, (s * d) / 2], [u, top, (s * d) / 2], 0.18, 0.18, i % 2 ? tar : oak, 0.02); for (const Y of floors) F.box([u, Y - 0.1, (s * d) / 2], [0.24, 0.3, 0.24], iron, 0, 0.02); if (i < n && s < 0) F.beam([u, 0.2 + (i % 2) * (floors[0] - 0.5), (s * d) / 2 - 0.1], [u + L / n, floors[0] - 0.3 - (i % 2) * (floors[0] - 0.5), (s * d) / 2 - 0.1], 0.13, 0.06, oak, 0.01); }
  for (const Y of floors) { for (const s of SIDES) F.beam([-L / 2 - 0.2, Y - 0.12, (s * d) / 2], [L / 2 + 0.2, Y - 0.12, (s * d) / 2], 0.2, 0.14, oak, 0.02); for (let i = 0; i <= n; i++) F.beam([(i / n - 0.5) * L, Y - 0.12, -d / 2], [(i / n - 0.5) * L, Y - 0.12, d / 2], 0.14, 0.12, tar, 0.02); const b = round(d / 0.26); for (let j = 0; j < b; j++) F.box([0.02 * sin(j * 5), Y + 0.02, ((j + 0.5) / b - 0.5) * d], [L + 0.25 + 0.2 * sin(j * 3), 0.055, d / b - 0.018], j % 3 ? pine : oak, 0, 0.008); for (const f of [0.55, 1.0]) F.beam([-L / 2, Y + f, d / 2], [L / 2, Y + f, d / 2], 0.09, 0.07, oak, 0.01); }
  if (ladder) { const u = L * 0.32 * ladder, v = d / 2 + 0.5, t = floors.at(-1) + 0.7; for (const s of SIDES) F.beam([u + s * 0.24, 0, v + 0.35], [u + s * 0.24, t, d / 2 + 0.06], 0.08, 0.06, oak, 0.01); for (let Y = 0.35; Y < t; Y += 0.34) { const k = Y / t, w = (v + 0.35) * (1 - k) + (d / 2 + 0.06) * k; F.rod([u - 0.24, Y, w], [u + 0.24, Y, w], 0.026, pine, 6); } }
  return F;
}
