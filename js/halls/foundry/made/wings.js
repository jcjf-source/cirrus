// Feathers beaten out of brass, the wings they are riveted into, the mould they are cast in, and the empty knights who were to wear them.
import { F } from '../works.js';
import * as grey from '../wing.js';
import { MAN } from '../../ivory/made/knights.js';
import { stamp } from '../../ivory/made/stamp.js';
import { WORKS } from './made.js';
import { BLACK, BRASS, BRONZE, COPPER, far, GOLD, IRON, LEAD, loop, P3, RIVET, stud } from './iron.js';
import { add, angle, at, c, len, lerp, pick, sub } from './bench.js';

const { sin, cos, PI, max, min, round, abs, hypot, sqrt } = Math, S = [-1, 1];
// How broad a feather is, u of the way from quill to tip, as a share of its broadest. The third primary of the Foundry's wing has a bite in it
const broad = (u) => (u < 0.1 ? 0.1 + 0.5 * u : u < 0.32 ? 0.15 + 0.85 * sin(((u - 0.1) / 0.22) * PI * 0.5) : u < 0.8 ? 1 : max(0.02, sqrt(max(0, 1 - ((u - 0.8) / 0.2) ** 2))));
const bite = (u, state) => (state && u > 0.64 && u < 0.84 ? 1 - (state === 'split' ? 1.15 : state === 'sewn' ? 0.6 : 0.95) * (1 - abs(u - 0.74) / 0.1) : 1);
// map(u, v, z): u along it from 0 to 1, v across and z out of it, both as shares of its length
export function feather3(k, map, _, width, coat, { n = 9, state = null, spine = true, both = true } = {}) {
  const q = far(k), N = state ? n + 8 : n, rows = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, w = width * broad(u); return [-1, -0.45, 0, 0.45, 1].map((e) => { const g = e > 0 ? bite(u, state) : 1; return map(u, e * w * g, 0.02 * (1 - e * e) + 0.006 * sin(u * 40) * abs(e) - 0.012 * abs(e)); }); });
  k.sheet(rows, coat, { along: true, both: both && !q, tone: (u, v) => 0.82 + 0.3 * abs(sin(u * 26 + abs(v - 0.5) * 9)) }); if (!spine || q) return; const P = [0, 0.3, 0.65, 0.96].map((u) => map(u, 0, 0.03)); k.tube(P, ((L) => (t) => L * (0.017 - 0.013 * t))(hypot(...sub(P[3], P[0]))), LEAD, { n: 4, cap: false }); if (state === 'sewn') for (const e of [0.68, 0.74, 0.8]) k.beam([map(e, width * 0.15, 0.04), map(e, width * 1.02, 0.035)], 0.02 * hypot(...sub(P[3], P[0])), 0.02 * hypot(...sub(P[3], P[0])), COPPER, { plain: true });
}
WORKS.feather = (k, p, a, y, L, state = 'cut', flat = false, tone = F.brass) => feather3(k, (u, v, z) => { const x = (u - 0.5) * L; if (flat) { const q = at(p, a, x, v * L); return [q[0], k.y + y + z * L, q[1]]; } return k.up(p, a, x, y + v * L, z * L); }, 1, 0.13, k.coat(tone), { state, n: 14 });
WORKS.wing = (k, p, a, y, w, { side = 1, state = 'cut', flat = false, metal = F.brass, edge = F.gold, dark = F.bronze, open = false, blank = false, glow = false, map: other } = {}) => {
  // points of the wing: u out from the root, v up, z towards whoever looks, all as shares of its span
  const M = other ?? ((u, v, z) => { if (flat) { const q = at(p, a, side * u * w, -v * w); return [q[0], k.y + y + z * w, q[1]]; } return k.up(p, a, side * u * w, y + v * w, z * w); }), [A, B, D] = [blank ? dark : metal, blank ? dark : edge, dark].map((t) => (glow ? c('glow', 'fire', t === dark ? 0.55 : t === edge ? 1.3 : 0.9) : k.coat(t)));
  const arm = [[0, 0], [0.09, 0.17], [0.24, 0.32], [0.42, 0.385], [0.59, 0.42], [0.8, 0.462], [0.99, 0.5]], on = (t) => { const s = min(5.999, t * 6), i = Math.floor(s); return lerp(arm[i], arm[i + 1], s - i); };
  const plume = (o, e, width, z, coat, st) => { const L = len(o, e), g = angle(o, e), lift = 0.02; feather3(k, (u, v, h) => { const q = at(o, g, u * L, v * L); return M(q[0], q[1] - 0.02 * sin(u * PI) * L * 2, z + h * L + lift * u * u); }, 1, width, coat, { n: far(k) ? 5 : 9, state: st, both: !flat }); };
  // ten primaries, a row of secondaries, two rows of coverts. An open wing is ribs alone
  const tips = [[1.01, 0.5], [1.0, 0.385], [0.965, 0.265], [0.91, 0.15], [0.84, 0.045], [0.75, -0.045], [0.65, -0.115], [0.545, -0.165], [0.435, -0.19], [0.325, -0.19]], n = tips.length;
  for (let j = n - 1; j >= 0; j--) { const o = on(max(0.05, 0.62 - j * 0.052)); if (open) { const m = add([...lerp(o, tips[j], 0.5), 0], [0, 0.03, 0]); k.tube([M(...o, 0), M(m[0], m[1], 0), M(...tips[j], 0)], (t) => w * (0.012 - 0.008 * t), B, { n: 5 }); if (j > 1 && j < 8 && pick(j, p[0]) < 0.55) plume(lerp(o, tips[j], 0.1), lerp(o, tips[j], 0.62), 0.13, -0.004, A, null); continue; } plume(o, tips[j], 0.105, 0.004 * j, j % 2 ? B : A, j === 2 ? state : null); }
  if (!open) { for (let j = 0; j < 9; j++) { const o = on(0.06 + j * 0.075); plume(o, [o[0] + 0.05 + 0.24 * (j / 8), o[1] - 0.27 + 0.1 * (j / 8)], 0.15, 0.03 + 0.002 * j, j % 2 ? A : D); } if (!far(k)) for (let j = 0; j < 13; j++) { const o = on(0.05 + j * 0.068); plume(o, [o[0] + 0.03 + 0.12 * (j / 12), o[1] - 0.135 + 0.05 * (j / 12)], 0.2, 0.055, j % 2 ? B : A); } }
  // the leading edge, with its rivets
  const E = Array.from({ length: 13 }, (_, i) => on(i / 12)); k.tube(E.map((q) => M(q[0], q[1], 0.045)), (t) => w * (0.03 - 0.02 * t), glow ? A : k.coat(edge), { n: far(k) ? 5 : 8 }); if (!far(k) && !glow) { for (let i = 1; i < 12; i++) stud(k, M(E[i][0], E[i][1], 0.075), w * 0.011, LEAD); k.lump(M(0.02, 0.04, 0.02), [w * 0.07, w * 0.1, w * 0.06], 3, k.coat(dark), { detail: 2, base: -2 }); }
};
// a knight's empty armour between the two wings, on a chain
export function angel(k, p, a, top, y, s = 3.2, { wings = 1.35, metal = F.brass, edge = F.gold } = {}) { WORKS.chain(k, p, top, y + 1.72 * s, 0.13, a); stamp(k, 'knight hung', MAN.hung, P3(k, p, y), a, s, { tint: (m) => (m === 'plate' ? [0.62, 0.45, 0.28] : 0.8) }); for (const e of S) WORKS.wing(k, at(p, a, e * 0.14 * s, -0.16 * s), a, y + 1.02 * s, wings * s, { side: e, metal, edge }); }
WORKS.suspended = (k, p, a, h, w, opts = {}) => { grey.suspended.grey(k, p, a, h, w, opts); const lift = h - w * (opts.flap ? 0.732 : 0.65); if (!opts.open && !far(k)) stamp(k, 'knight hung', MAN.hung, P3(k, at(p, a, 0, 0.02 * w), lift - w * 0.3), a, w * 0.29, { tint: (m) => (m === 'plate' ? [0.6, 0.42, 0.25] : 0.7) }); };

/* ---------- the mould ---------- */
WORKS.sand = (k, p, a, size) => { const W = 10.3 * size, D = 6.9 * size, n = 34, m = 24; // a bed of black sand, raked, with the shape of the wing pressed into it
  k.sheet(Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const u = (j / n - 0.5) * W, v = (i / m - 0.5) * D, e = min(1, min(W / 2 - abs(u), D / 2 - abs(v)) / 0.5); return k.up(p, a, u, 1.3 * size + 0.1 * e + 0.05 * sin(u * 3.1 + sin(v * 2)) * sin(v * 2.7) * e, v); })), c('sand'), { flip: true, uv: (i, j, q) => [q[0], q[2]] }); };
WORKS.mould = (k, p, a, size = 1, { lit = false, raised = false } = {}) => {
  const t = (x, z = 0) => at(p, a, x * size, z * size); grey.mould.grey(k, p, a, size, { lit, raised }); WORKS.sand(k, p, a, size); for (const s of S) for (let i = 0; i < 9; i++) stud(k, P3(k, t((i / 8 - 0.5) * 10.4, s * 3.9), 1.55 * size), 0.09 * size, BRASS); if (lit) { const g = t(0, 0.4); k.burn(P3(k, g, 3.2 * size), 1.9); for (const s of S) k.c.fires.push([...P3(k, t(s * 3.4, 4.8), 1.6), 1.2, 9]); k.c.sparks.push([g[0], k.y + 1.7 * size, g[1], 4 * size, 4.5, 40]); for (const s of S) k.c.steams.push([...P3(k, t(s * 3), 1.6 * size), 1.1, 6, 1]); }
};
// the print of the wing on the underside of the lid
WORKS.pressed = (k, p, a, size, front, pin, open) => { const sn = sin(open), cs = cos(open), t = (x, z) => at(p, a, x * size, z * size), o = t(-4.43, 1.46), w = 9.02 * size; WORKS.wing(k, p, a, 0, w, { glow: true, state: 'cut', map: (u, v, z) => { const q = at(o, a, u * w, -v * w), dx = q[0] - front[0], dz = q[1] - front[1], d = dz * cos(a) - dx * sin(a), h = -0.51 * size - z * w * 0.8, e = (cs - 1) * d - sn * h; return [q[0] - sin(a) * e, k.y + pin + sn * d + cs * h, q[1] + cos(a) * e]; } }); };
void angle; void BLACK; void BRONZE; void GOLD; void IRON; void RIVET; void loop; void max; void round;
