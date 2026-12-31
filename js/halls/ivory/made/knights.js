// The kneeling guard: ivory plate over a red coat, a long cloak, both hands on the rim of a tall shield or on the pommel of a sword.
// One man is made at his own size, 1.9 m if he stood up, and set down in the ranks as often as the plan has room for him.
import { C, mark } from '../stone.js';
import { INK } from './materials.js';
import { WORKS } from './made.js';
import { stamp } from './stamp.js';
import { add, at, cross, pick, sub, unit } from './bench.js';
import { c } from './parts.js';

const { sin, cos, PI, max, min, floor, abs, hypot, sqrt, round } = Math, TAU = 2 * PI, S = [-1, 1];
const PLUME = c('cloth', 'velvet', 1.5), PLATE = c('plate'), DIM = c('plate', 'plate', 0.62), GOLD = c('metal', 'gold'), MAIL = c('metal', 'iron', 1.6), COAT = c('cloth', 'velvet'), CLOAK = c('cloth', 'velvet', 0.62), CAPE = c('cloth', 'cape', 0.62), STEEL = c('metal', 'steel', 1.9), DARK = c('metal', 'iron', 0.5), HIDE = c('wood', 'hide');
// part of an egg round the axis d: from t0 to t1 (0: its tip, 1: the far end)
export function egg(k, o, [rx, ry, rz], d, t0, t1, coat, { n = 10, m = 6, up = [0, 0, 1] } = {}) { d = unit(d); const u = unit(cross(up, d)), v = cross(d, u); k.sheet(Array.from({ length: m + 1 }, (_, i) => { const t = (t0 + ((t1 - t0) * i) / m) * PI, r = sin(t), h = cos(t); return Array.from({ length: n }, (_, j) => { const e = (j / n) * TAU; return [0, 1, 2].map((q) => o[q] + d[q] * h * ry + (u[q] * cos(e) * rx + v[q] * sin(e) * rz) * r); }); }), coat, { around: true }); }
const loop = (k, P, r, coat, n = 3) => k.tube(P, r, coat, { n, closed: true });
const oval = (o, rx, rz, y, n = 18, dip = () => 0) => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; return [o[0] + cos(t) * rx, y + dip(t), o[2] + sin(t) * rz]; });
// plates that lap over each other round a line of ovals [y, rx, rz, z]
const hull = (k, R, coat, n = 16) => k.sheet(R.map(([y, rx, rz, z = 0]) => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; return [cos(t) * rx, y, z + sin(t) * rz]; })), coat, { around: true, flip: false });
const limb = (k, A, B, r0, r1, coat) => { const D = sub(B, A); k.tube([0, 0.12, 0.35, 0.65, 0.9, 1].map((t) => add(A, D, t)), (t) => (r0 + (r1 - r0) * t) * (0.82 + 0.24 * sin(PI * min(1, t * 1.25 + 0.08))), coat, { n: 7, cap: false }); };
// a joint: a cup, its gold rim, and a wing on its outer side
const joint = (k, o, r, out, coat) => { egg(k, o, [r, r * 1.05, r], out, 0, 0.62, coat, { n: 8, m: 3 }); const u = unit(out), v = unit(cross(u, [0, 1, 0.01])), w = cross(u, v); loop(k, Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * TAU; return [0, 1, 2].map((q) => o[q] + u[q] * r * 0.1 + (v[q] * cos(t) + w[q] * sin(t)) * r * 1.0); }), r * 0.1, GOLD); };

const helm = (k, o, lean, kind) => { // its axis leans forward
  const d = unit([0, cos(lean), sin(lean)]), f = unit([0, -sin(lean), cos(lean)]), P = (x, y, z) => [o[0] + 0.95 * x, o[1] + 0.95 * (d[1] * y + f[1] * z), o[2] + 0.95 * (d[2] * y + f[2] * z)];
  k.sheet([[-0.13, 0.085, 0.1, 0.012], [-0.09, 0.098, 0.118, 0.014], [-0.02, 0.106, 0.134, 0.014], [0.05, 0.106, 0.132, 0.004], [0.1, 0.094, 0.112, -0.006], [0.14, 0.062, 0.074, -0.012], [0.158, 0.02, 0.026, -0.016], [0.16, 0.001, 0.001, -0.016]].map(([y, rx, rz, z]) => Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * TAU, s = sin(t), beak = s > 0 ? 0.03 * s ** 6 * (y < 0.03 ? 1 : 0.2) : 0; return P(cos(t) * rx, y, z + s * rz + beak); })), PLATE, { around: true, flip: false });
  for (const s of S) k.beam([P(s * 0.016, 0.022, 0.166), P(s * 0.07, 0.03, 0.118), P(s * 0.1, 0.036, 0.05)], 0.014, 0.017, DARK, { up: d }); // the slit
  k.beam([P(0, -0.1, 0.156), P(0, 0.02, 0.182), P(0, 0.07, 0.146), P(0, 0.125, 0.086)], 0.016, 0.014, GOLD, { up: f }); loop(k, Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * TAU; return P(cos(t) * 0.112, 0.062, sin(t) * 0.137); }), 0.0075, GOLD); loop(k, Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * TAU; return P(cos(t) * 0.094, -0.118, 0.012 + sin(t) * 0.108); }), 0.009, GOLD);
  // a crest of red horsehair from the brow to the nape
  k.tube(Array.from({ length: 8 }, (_, i) => { const t = 0.5 + (i / 7) * 2.7; return P(0, 0.02 + sin(t) * 0.172, cos(t) * 0.15 - 0.01 - 0.02 * i / 7); }), (t) => 0.016 + 0.022 * sin(PI * min(1, t * 1.1)), PLUME, { n: 6 });
  if (kind === 1) k.sheet(Array.from({ length: 9 }, (_, i) => { const t = -0.35 + (i / 8) * 2.5, c0 = [0.133 * cos(t), 0.158 * sin(t)], h = 0.05 * sin((i / 8) * PI) + 0.012; return [P(0, 0.0 + c0[1], c0[0]), P(0, c0[1] + sin(t) * h, c0[0] + cos(t) * h)]; }), PLATE, { both: true }); // a comb
  else if (kind === 2) for (let i = -2; i <= 2; i++) k.tube([P(i * 0.036, 0.09, 0.1 - abs(i) * 0.02), P(i * 0.045, 0.16, 0.096 - abs(i) * 0.02), P(i * 0.062, 0.23 - abs(i) * 0.02, 0.07)], (t) => 0.011 * (1 - t) + 0.001, GOLD, { n: 5 }); // a crown of thorns
};
const torso = (k, z = 0, lean = 0.1) => {
  const Z = (y) => z + (y - 0.6) * lean; hull(k, [[0.74, 0.135, 0.105], [0.8, 0.15, 0.118], [0.92, 0.182, 0.148], [1.02, 0.19, 0.15], [1.1, 0.165, 0.118], [1.15, 0.09, 0.08]].map(([y, a, b]) => [y, a, b, Z(y)]), PLATE, 14);
  for (let i = 0; i < 4; i++) { const y = 0.75 - i * 0.065, r = 0.138 + i * 0.022; hull(k, [[y - 0.075, r + 0.026, r * 0.9 + 0.024], [y - 0.07, r + 0.03, r * 0.9 + 0.027], [y + 0.004, r, r * 0.86]].map(([h, a, b]) => [h, a, b, Z(h)]), i % 2 ? DIM : PLATE, 12); }
  loop(k, oval([0, 0, Z(0.745)], 0.147, 0.124, 0.752, 10), 0.014, GOLD); loop(k, oval([0, 0, Z(1.13)], 0.1, 0.092, 1.128, 9), 0.013, GOLD);
  k.beam([[0, 0.79, Z(0.79) + 0.122], [0, 0.92, Z(0.92) + 0.156], [0, 1.04, Z(1.04) + 0.15]], 0.02, 0.016, GOLD, { up: [0, 0, 1] }); for (const s of S) k.tube([[s * 0.015, 0.9, Z(0.9) + 0.152], [s * 0.09, 0.975, Z(0.97) + 0.135], [s * 0.15, 1.08, Z(1.06) + 0.075]], 0.008, GOLD, { n: 3 });
};
const arm = (k, s, sh, el, ha) => {
  limb(k, sh, el, 0.058, 0.05, DIM); limb(k, el, ha, 0.058, 0.04, PLATE); joint(k, el, 0.062, unit([s * 0.7, -0.2, -0.6]), PLATE);
  // three lames over the shoulder, the uppermost with a raised gold rim
  for (let i = 0; i < 3; i++) { const o = [sh[0] + s * 0.012 * i, sh[1] + 0.03 - 0.042 * i, sh[2]], r = 0.138 - 0.012 * i, d = unit([s * (0.62 + 0.12 * i), 0.78 - 0.16 * i, 0]); egg(k, o, [r, r * 0.92, r * 1.06], d, 0, 0.52, i % 2 ? DIM : PLATE, { n: 10, m: 3 }); if (i !== 1) { const u = unit(cross([0, 0, 1], d)), v = cross(d, u); loop(k, Array.from({ length: 9 }, (_, j) => { const t = (j / 9) * TAU; return [0, 1, 2].map((q) => o[q] + (u[q] * cos(t) * r + v[q] * sin(t) * r * 1.06) * 1.0); }), 0.008, GOLD); } }
  egg(k, ha, [0.045, 0.055, 0.045], [0, 1, 0.3], 0, 1, DIM, { n: 6, m: 3 }); k.tube([add(ha, sub(el, ha), 0.12), add(ha, sub(el, ha), 0.34)], (t) => 0.046 + 0.03 * t, PLATE, { n: 7 });
};
const leg = (k, hip, knee, ankle, toe) => { limb(k, hip, knee, 0.095, 0.07, DIM); limb(k, knee, ankle, 0.068, 0.046, PLATE); joint(k, knee, 0.082, unit(add(unit(sub(knee, hip)), unit(sub(knee, ankle)))), PLATE); const d = sub(toe, ankle); k.sheet([0, 0.35, 0.7, 1].map((t, i) => { const o = add(ankle, d, t), w = [0.05, 0.056, 0.05, 0.012][i], h = [0.06, 0.05, 0.036, 0.012][i], s = unit(cross(d, [0, 1, 0])), u = unit(cross(s, d)); return Array.from({ length: 8 }, (_, j) => { const e = (j / 8) * TAU; return [0, 1, 2].map((q) => o[q] + s[q] * cos(e) * w + u[q] * sin(e) * h); }); }), PLATE, { around: true }); };
// from the shoulders over the back and out across the floor
const cloak = (k, z, foot = 0.62, seed = 1, coat = CLOAK) => k.sheet(Array.from({ length: 9 }, (_, i) => { const t = i / 8, y = 1.12 * (1 - t) ** 1.15 + 0.012, back = z - 0.09 - 0.1 * sin(t * PI * 0.8) - foot * t ** 2.4, w = 0.17 + 0.09 * t + 0.07 * t * t; return Array.from({ length: 15 }, (_, j) => { const u = (j / 14) * 2 - 1, fold = 0.03 * (0.25 + t) * sin(u * 11 + seed * 2 + t * 2) + 0.012 * sin(u * 23 + seed); return [u * w * (1 + 0.03 * sin(t * 9 + seed)), max(0.01, y + (i ? 0.01 * sin(u * 9 + seed * 3) * t : 0)), back + (1 - sqrt(max(0, 1 - u * u * 0.86))) * (0.2 + 0.06 * t) + fold]; }); }), coat, { both: false, flip: true, tone: (u, v) => 0.86 + 0.2 * abs(sin(v * 17 + seed)) - 0.25 * u * u });
const skirt = (k, z, y0, y1, r0, r1, seed) => k.sheet(Array.from({ length: 5 }, (_, i) => { const t = i / 4; return Array.from({ length: 24 }, (_, j) => { const e = (j / 24) * TAU, r = r0 + (r1 - r0) * t + 0.016 * t * sin(e * 9 + seed); return [cos(e) * r, y0 + (y1 - y0) * t, z + sin(e) * r * 0.94]; }); }), COAT, { around: true, flip: true });

// a tall shield: [half width, height] from its foot up, a little bowed. nick: a bite out of its rim
export function shield(k, o, lean, s, { nick = false, face = PLATE, h = 1.18 } = {}) {
  const prof = (t) => 0.235 * (t < 0.55 ? Math.pow(t / 0.55, 0.72) : 1) * (t > 0.93 ? 1 - (t - 0.93) * 1.2 : 1), P = (u, t, d) => { const y = t * h, x = u * s, z = 0.055 * (1 - (u / 0.24) ** 2) + d; return [o[0] + x, o[1] + y * cos(lean) - z * sin(lean), o[2] - y * sin(lean) * 1 + z * cos(lean)]; }, bite = (u, t) => (nick && u > 0.1 && t > 0.7 && t < 0.88 ? 1 - (0.085 - abs(t - 0.79)) * 5.4 : 1), n = 9, m = 6;
  const row = (d) => Array.from({ length: n + 1 }, (_, i) => { const t = 0.02 + (i / n) * 0.98; return Array.from({ length: m + 1 }, (_, j) => { const u = ((j / m) * 2 - 1) * prof(t); return P(u * bite(u, t), t, d); }); });
  k.sheet(row(0.016), face, { flip: true }); k.sheet(row(-0.012), HIDE, { flip: false });
  const R = [...Array.from({ length: 13 }, (_, i) => [1, i / 12]), ...Array.from({ length: 13 }, (_, i) => [-1, 1 - i / 12])].map(([q, t]) => { t = 0.02 + t * 0.98; const u = q * prof(t); return P(u * bite(u, t), t, 0.002); }); k.tube(R, 0.017, GOLD, { n: 4, closed: true });
  const C2 = 0.63; k.beam([P(0, 0.08, 0.026), P(0, 0.4, 0.028), P(0, C2 - 0.09, 0.028)], 0.02, 0.018, GOLD, { up: [0, 0, 1] }); for (const r of [0.062, 0.088]) loop(k, Array.from({ length: 10 }, (_, i) => { const e = (i / 10) * TAU; return P(cos(e) * r, C2 + (sin(e) * r) / h, 0.024); }), 0.0075, GOLD); for (let i = 0; i < 8; i++) { const e = (i / 8) * TAU; k.tube([P(cos(e) * 0.095, C2 + (sin(e) * 0.095) / h, 0.024), P(cos(e) * (i % 2 ? 0.14 : 0.17), C2 + (sin(e) * (i % 2 ? 0.14 : 0.17)) / h, 0.022)], (t) => 0.011 * (1 - 0.8 * t), GOLD, { n: 3, cap: false }); }
}
// a sword that points at `to`, its pommel at `o`
export function blade(k, o, to, l = 0.95, w = 0.05) { const D = sub(to, o), d = unit(D), sd = unit(cross(d, abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), f = cross(sd, d), P = (t, u = 0, v = 0) => [0, 1, 2].map((q) => o[q] + d[q] * t + sd[q] * u + f[q] * v), n = [0, 0.86, 1].map((t) => t); k.lump(P(0), [0.03, 0.03, 0.03], 2, GOLD, { detail: 1, base: -2 }); k.tube([P(0.02), P(0.09), P(0.17)], (t) => 0.013 + 0.004 * sin(t * PI), HIDE, { n: 6 }); k.tube([P(0.185, -0.14, 0), P(0.175, -0.05), P(0.175, 0.05), P(0.185, 0.14)], (t) => 0.012 + 0.006 * abs(t - 0.5), GOLD, { n: 6 }); for (const s of S) k.sheet(n.map((t) => { const y = 0.18 + t * l, a = t === 1 ? 0.002 : w * (0.5 - 0.1 * t); return [P(y, -a), P(y, 0, s * 0.009 * (t === 1 ? 0 : 1)), P(y, a)]; }), STEEL, { flip: s > 0 }); }

/* ---------- three kneeling men, one who stands, one who sits ---------- */
const kneel = (v) => (k) => {
  const z = 0.02; leg(k, [-0.1, 0.5, z], [-0.14, 0.09, 0.2], [-0.14, 0.09, -0.24], [-0.14, 0.02, -0.4]); leg(k, [0.11, 0.52, z], [0.17, 0.53, 0.38], [0.17, 0.1, 0.33], [0.17, 0.035, 0.56]);
  skirt(k, z + 0.02, 0.62, 0.2, 0.16, 0.27, v); torso(k, z, 0.17); cloak(k, z + 0.06, 0.26 + 0.08 * v, v + 1, v % 2 ? CAPE : CLOAK);
  if (v === 2) { for (const s of S) arm(k, s, [s * 0.225, 1.06, z + 0.07], [s * 0.3, 0.82, 0.2], [s * 0.035, 0.86 + 0.02 * s, 0.42]); blade(k, [0, 1.0, 0.45], [0, 0.0, 0.5], 0.82, 0.1); helm(k, [0, 1.25, z + 0.17], 0.5, v); }
  else { arm(k, -1, [-0.225, 1.06, z + 0.07], [-0.31, 0.83, 0.2], [-0.07, 0.96 + 0.04 * v, 0.44]); arm(k, 1, [0.225, 1.06, z + 0.07], [0.33, 0.84, 0.24], [0.11, 1.0 + 0.02 * v, 0.44]); shield(k, [0, 0, 0.6], 0.1, 1, { nick: v === 3 }); helm(k, [0, 1.25, z + 0.14 + 0.02 * v], 0.32 + 0.12 * v, v % 3); }
};
const stand = (v) => (k) => {
  for (const s of S) leg(k, [s * 0.1, 0.92, 0], [s * 0.13, 0.52, 0.05], [s * 0.14, 0.1, -0.02], [s * 0.17, 0.03, 0.2]); const up = k.warp({ o: [0, 0.4, 0] }); skirt(up, 0.02, 0.62, 0.16, 0.16, 0.25, v); torso(up, 0, 0.05); helm(up, [0, 1.26, 0.06], 0.16, v);
  k.sheet(Array.from({ length: 12 }, (_, i) => { const t = i / 11, y = 1.52 * (1 - t) + 0.02, w = 0.18 + 0.2 * t; return Array.from({ length: 17 }, (_, j) => { const u = (j / 16) * 2 - 1; return [u * w, y, -0.1 - 0.12 * t + (1 - sqrt(1 - u * u * 0.86)) * 0.22 + 0.035 * (0.2 + t) * sin(u * 12 + v + t)]; }); }), CLOAK, { flip: true, tone: (u, q) => 0.86 + 0.2 * abs(sin(q * 17)) - 0.2 * u });
  for (const s of S) arm(up, s, [s * 0.225, 1.06, 0.03], [s * 0.3, 0.82, 0.14], [s * 0.035, 0.76 + 0.02 * s, 0.36]); blade(k, [0, 1.26, 0.37], [0, 0, 0.4], 1.07, 0.06);
};
const sit = (k) => { for (const s of S) leg(k, [s * 0.1, 0.52, 0], [s * 0.17, 0.54, 0.42], [s * 0.17, 0.1, 0.4], [s * 0.19, 0.03, 0.62]); skirt(k, 0.06, 0.62, 0.34, 0.16, 0.24, 2); torso(k, 0, 0.12); cloak(k, 0, 0.02, 3); for (const s of S) arm(k, s, [s * 0.225, 1.06, 0.05], [s * 0.32, 0.82, 0.16], [s * 0.04, 0.8 + 0.02 * s, 0.46]); blade(k, [0, 0.94, 0.48], [0, 0, 0.52], 0.76); helm(k, [0, 1.25, 0.12], 0.4, 2); };
// an empty suit on its stand
const hung = (k) => { for (const s of S) leg(k, [s * 0.1, 0.92, 0], [s * 0.12, 0.52, 0.03], [s * 0.12, 0.1, -0.01], [s * 0.13, 0.03, 0.17]); const up = k.warp({ o: [0, 0.4, 0] }); torso(up, 0, 0.02); helm(up, [0, 1.25, 0.03], 0.1, 1); for (const s of S) arm(up, s, [s * 0.225, 1.06, 0], [s * 0.3, 0.78, 0.03], [s * 0.28, 0.5, 0.1]); };
export const MAN = { hung, helm: (k) => helm(k, [0, 0.16, 0], 0, 1), shield: kneel(1), plain: kneel(0), sword: kneel(2), nicked: kneel(3), stand: stand(2), stood: stand(1), sit };
export function knight(k, kind, p, y, a, s = 1) { const w = pick(p[0], p[1], y), lit = 0.86 + 0.24 * w; k.low(p, () => stamp(k, 'knight ' + kind, MAN[kind], [p[0], k.y + y, p[1]], a + (w - 0.5) * 0.1, s, { tint: (m) => (m === 'cloth' || m === 'wood' ? 0.8 + 0.4 * pick(p[1], p[0]) : lit) })); }

/* ---------- the ranks ---------- */
const usual = (p) => { const t = pick(p[0], p[1]); return t < 0.16 ? 'shield' : t < 0.24 ? 'plain' : 'sword'; };
WORKS.guard = (k, p, a, y = 0, s = 1, nick = false) => knight(k, nick ? 'nicked' : usual(p), at(p, a, 0, -0.12 * s), y, a, 1.86 * s);
// Low plinths of slate with a pale moulded rim and little arches along their sides. Where the plan has one giant there are four men
WORKS.rank = (k, p, a, n, o = {}) => {
  const { s = 1, pitch = 3.86 * s, depth = 4.13 * s, h = 0.84, y = 0, rows = 1, nick = -1, empty = -1, reverse = false } = o, W = n * pitch, D = rows * depth, big = s > 1.25, f = reverse ? PI : 0;
  WORKS.base(k, p, a, W, D, h, y, C.slate);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * pitch, v = (j - (rows - 1) / 2) * depth, q = at(p, a, u, v), none = i === empty && !j;
    if (none) { WORKS.clasp(k, q, a, y + h, s); continue; }
    if (big) { knight(k, nick === i ? 'nicked' : usual(q), q, y + h, a + f, 1.86 * s); continue; }
    for (let g = 0; g < 4; g++) { const e = at(q, a, (g % 2 ? 1 : -1) * pitch * 0.25, (g > 1 ? 1 : -1) * depth * 0.24 - 0.1), first = nick === i && !j && g === 2; if (!first && pick(e[0], e[1], 5) < 0.035) { blade(k, [e[0], k.y + y + h + 0.05, e[1]], [e[0] + 0.8, k.y + y + h + 0.03, e[1] + 0.5], 0.8); continue; } knight(k, first ? 'nicked' : usual(e), e, y + h, a + f, 1.58 * min(1.1, s)); }
  }
};
// where one of them is gone: two knee marks in the dust, a paler stone, and a bronze fastening torn open
WORKS.clasp = (k, p, a, y, s = 1) => {
  const P = (u, v, h) => { const q = at(p, a, u * s, v * s); return [q[0], k.y + y + h, q[1]]; }, flat = (W, D, h, coat) => k.polygon([P(-W, -D, h), P(-W, D, h), P(W, D, h), P(W, -D, h)], coat); flat(1.3, 1.45, 0.008, c('inset', 'worn', 0.55)); for (const u of S) k.polygon(Array.from({ length: 14 }, (_, i) => { const t = (-i / 14) * TAU; return P(u * 0.42 + cos(t) * 0.24, u * 0.5 + sin(t) * 0.52, 0.016); }), c('inset', 'pale', 0.8));
  k.tube(Array.from({ length: 13 }, (_, i) => { const t = -2.4 + (i / 12) * 3.9; return P(-0.6 + sin(t) * 0.5, 1.1, 0.5 + cos(t) * 0.5); }), 0.075 * s, c('metal', 'bronze'), { n: 7 }); k.box(at(p, a, -0.6 * s, 1.12 * s), 1.4 * s, 0.5 * s, y, 0.14, C.bronze, a); k.box(at(p, a, 0.55 * s, 0.95 * s), 0.7 * s, 0.3 * s, y + 0.01, 0.12, C.gold, a + 0.4);
};
void INK; void mark; void round; void floor; void hypot; void MAIL; void max;
