// The flagship's best: gilded sterns, the captain's gallery and its double stair, the great hull laid plank by plank, and the sea wall's stone.
import { TAU } from '../../../gfx.js';
import { angle, at, box2, len, lerp, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { add, cross, mix3, pick, sub, unit } from './bench.js';
import { INK, coat } from './materials.js';
import { B, Ch, F, OLD, W, curve, fitStone, lantern, place, shade } from './parts.js';
import { bent } from './timber.js';
import { gunGate } from './gun-decks.js';
import { vesperCrown } from './battery.js';
import { drift, plankInk } from './shore.js';

const { sin, cos, max, min, abs, floor, ceil, round, PI } = Math;
const GILT = ['brass', [0.6, 0.39, 0.15]], GOLD = GILT, DARK = shade(W('timber'), 0.75), BLACK = ['wood', [0.05, 0.045, 0.045]], YELLOW = ['wood', [0.5, 0.33, 0.13]], LIT = ['ember', [0.62, 0.26, 0.062]], DIM = ['iron', [0.05, 0.065, 0.07]];

/* ---------- carved work. P(across, up, out) says where ---------- */
// a flat pane that is brighter in its middle, as glass is with a lamp behind it
const pane = (k, E, o, [mat, ink], glow) => { const L = k.lot(mat), N = unit(cross(sub(E[1], E[0]), sub(E[2], E[0]))).map((v) => -v), put = (p, t) => L.v(p, N, ink, t, p[0] + p[2], p[1]), c = put(o, glow ? 1.15 : 1), R = E.map((p) => put(p, glow ? 0.3 : 0.85)); for (let i = 0; i < R.length; i++) L.t(c, R[(i + 1) % R.length], R[i]); };
// a window or door with a round head: its panes, bars, gilded moulding and sill
export function arched(k, P, u, y, v, w, h, { lit = true, bars = 2, door = false, gilt = GILT } = {}) {
  const r = w / 2, spring = h - r, edge = (R, n = 10) => [[-R, 0], ...Array.from({ length: n + 1 }, (_, i) => { const t = PI - (PI * i) / n; return [R * cos(t), spring + R * sin(t)]; }), [R, 0]];
  pane(k, edge(r).map(([x, q]) => P(u + x, y + q, v + 0.02)), P(u, y + spring * 0.5, v + 0.02), door ? shade(W('oak'), 0.55) : lit ? LIT : DIM, lit && !door);
  if (door) { for (const x of [-0.5, 0, 0.5]) k.beam([P(u + x * r, y, v + 0.04), P(u + x * r, y + spring + r * 0.8, v + 0.04)], 0.03, 0.03, BLACK, { up: unit(sub(P(0, 0, 1), P(0, 0, 0))) }); for (const f of [0.25, 0.7]) k.beam([P(u - r, y + h * f, v + 0.06), P(u + r, y + h * f, v + 0.06)], 0.05, 0.1, F('iron')); }
  else { for (let i = 1; i <= bars; i++) { const x = -r + (w * i) / (bars + 1); k.tube([P(u + x, y, v + 0.06), P(u + x, y + spring + Math.sqrt(r * r - x * x), v + 0.06)], 0.035, DARK, { n: 4, cap: false }); } for (const f of [0.3, 0.58, 0.82]) { const q = h * f, x = q > spring ? Math.sqrt(max(0, r * r - (q - spring) ** 2)) : r; k.tube([P(u - x, y + q, v + 0.06), P(u + x, y + q, v + 0.06)], 0.03, DARK, { n: 4, cap: false }); } }
  k.tube(edge(r + 0.07, 12).map(([x, q]) => P(u + x, y + q, v + 0.08)), 0.085, gilt, { n: 6 }); k.beam([P(u - r - 0.2, y - 0.06, v + 0.12), P(u + r + 0.2, y - 0.06, v + 0.12)], 0.26, 0.13, gilt); k.lump(P(u, y + h + 0.1, v + 0.1), [0.15, 0.17, 0.1], u + y, gilt, { detail: 2, base: -1 });
  if (lit && !door && k.layer !== 'surrounds') k.c.fires.push([...P(u, y + h / 2, v + 0.9), 0.24, 4]);
}
// a scroll: a tail that curls up into itself
export const scroll = (k, P, u, y, v, s, dir = 1, c = GILT) => { const Q = [[-1.5, -0.5], [-0.9, -0.28], [-0.35, -0.42]]; for (let i = 0; i <= 14; i++) { const t = -PI * 0.6 + (i / 14) * PI * 3, r = 0.46 * (1 - (0.82 * i) / 14); Q.push([0.12 + r * cos(t), r * sin(t)]); } k.tube(Q.map(([x, q]) => P(u + x * s * dir, y + q * s, v)), (t) => s * (0.05 + 0.075 * sin(PI * min(1, t * 1.2 + 0.1))), c, { n: 6 }); };
const turned = (k, o, h, s = 1, c) => k.lathe([o[0], o[2]], o[1] - k.y, [[0.075, 0], [0.075, 0.08], [0.045, 0.11], [0.09, 0.34], [0.05, 0.56], [0.036, 0.78], [0.062, 0.86], [0.075, 0.9], [0.075, 1]].map(([r, t]) => [r * s, t * h]), c, { n: 8 });
// a rail along points, on turned balusters
export function balustrade(k, path, h, { c = shade(W('oak'), 0.8), cap = GILT, gap = 0.42, posts = true } = {}) {
  let run = gap / 2; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]); while (run < l) { turned(k, mix3(a, b, run / l), h - 0.1, 1, c); run += gap; } run -= l; }
  k.beam(path.map((p) => [p[0], p[1] + h, p[2]]), 0.26, 0.16, cap); k.beam(path.map((p) => [p[0], p[1] + 0.05, p[2]]), 0.24, 0.12, DARK); if (posts) for (const p of [path[0], path.at(-1)]) newel(k, p, h);
}
export const newel = (k, p, h) => { const q = [p[0], p[2]], y = p[1] - k.y; k.box(q, 0.34, 0.34, y, h + 0.12, DARK); k.lathe(q, y + h + 0.12, [[0, 0], [0.23, 0], [0.23, 0.07], [0.1, 0.12], [0.17, 0.26], [0.12, 0.4], [0, 0.46]], GILT, { n: 10 }); };
const banner = (k, o, w, l, side, ink, s) => k.sheet(Array.from({ length: 12 }, (_, i) => { const t = i / 11; return Array.from({ length: 7 }, (_, j) => { const u = (j / 6 - 0.5) * w * (1 - 0.35 * t), tear = i === 11 ? 0.8 * pick(j, s) : 0; return [o[0] + side[0] * u + 0.5 * t * sin(t * 5 + s) * side[2], o[1] - (l - tear) * t, o[2] + side[2] * u + 0.35 * sin(u * 3 + t * 5 + s) * t]; }); }), ['cloth', ink], { both: true });

WORKS['helm-wheel'] = (k, p, a, y) => { const P = place(k, p, a), z = unit(sub(P(0, 0, 1), P(0, 0, 0))), ring = (R, n = 40) => Array.from({ length: n }, (_, i) => P(R * cos((i / n) * TAU), y + R * sin((i / n) * TAU))); k.tube(ring(1.5), 0.13, shade(W('oak'), 1.05), { n: 9, closed: true, face: z, wide: 1.5 }); for (const s of [-1, 1]) for (const R of [1.38, 1.62]) k.tube(ring(R).map((v) => add(v, z, s * 0.15)), 0.028, GILT, { n: 5, closed: true }); k.spindle(P(0, y, -0.34), P(0, y, 0.34), [[0, 0], [0.2, 0.03], [0.36, 0.14], [0.4, 0.5], [0.36, 0.86], [0.2, 0.97], [0, 1]], GILT, { n: 20 });
  for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU, q = (r) => P(r * cos(t), y + r * sin(t)); k.spindle(q(0.32), q(2.08), [[0.075, 0], [0.055, 0.12], [0.1, 0.28], [0.06, 0.42], [0.075, 0.6], [0.075, 0.74], [0.045, 0.79], [0.085, 0.88], [0.07, 0.96], [0, 1]], W('oak'), { n: 9 }); } };

/* ---------- the captain's gallery ---------- */
WORKS.gallery = (k, p, a = 0, y = 0) => {
  const Q = place(k, p, a), P = (u, h, v = 0) => Q(u, y + h, v), box = (x, z, w, d, b, h, c) => k.box(at(p, a, x, z), w, d, y + b, h, c, a), up = unit(sub(P(0, 0, 1), P(0, 0, 0)));
  box(0, -0.25, 17.9, 9.4, 0, 6.3, DARK); for (let i = 0; i < 15; i++) box(0, 4.6, 18, 0.36, i * 0.42, 0.405, plankInk(0.2 + 0.5 * pick(i, 3), 0.3 + 0.4 * pick(i))); box(0, -0.41, 17.9, 9.3, 6.23, 0.52, W('oak'));
  const bow = (u, d) => 4.86 + d * (0.35 + 0.65 * cos((u / 9) * PI * 0.5)) + 0.14 * abs(sin((u / 9) * PI * 2.5)), line = (d, h, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const u = -9 + (18 * i) / n; return P(u, h, bow(u, d)); });
  for (const [h, d, t] of [[3.42, 1.15, 0.36], [6.42, 0.75, 0.42]]) { const lo = line(d, h), hi = line(d, h + t), back = line(0, h + t).map((_, i) => P(-9 + (18 * i) / 30, h + t, 4.4)), under = back.map((v) => [v[0], v[1] - t, v[2]]); k.sheet([lo, hi], DARK, { both: true }); k.sheet([hi, back], shade(W('oak'), 0.9), { both: true }); k.sheet([under, lo], shade(DARK, 0.8), { both: true }); for (const [e, r] of [[0.03, 0.075], [t - 0.02, 0.095]]) k.tube(line(d + 0.03, h + e), r, GILT, { n: 7 }); for (let i = 0; i < 11; i++) { const u = -8.2 + i * 1.64; scroll(k, P, u, h + t * 0.5, bow(u, d) + 0.05, 0.24, i % 2 ? 1 : -1); } }
  balustrade(k, line(1.05, 3.78), 0.98); for (const s of [-1, 1]) balustrade(k, line(0.62, 6.84).filter((_, i) => (s < 0 ? i <= 13 : i >= 17)), 1.2);
  for (let i = -2; i <= 2; i++) { const x = i * 3.48; if (i) arched(k, P, x, 0.72, 4.8, 1.55, 2.3, { bars: 2, lit: abs(i) === 2 }); else { arched(k, P, -0.62, 0.06, 4.8, 1.12, 2.9, { door: true }); arched(k, P, 0.62, 0.06, 4.8, 1.12, 2.9, { door: true }); } arched(k, P, x, 4.02, 4.8, 1.3, 1.95, { bars: 1, lit: i % 2 === 0 }); }
  for (let i = -3; i <= 3; i++) { const x = i === -3 ? -8.75 : i === 3 ? 8.75 : (i + (i > 0 ? -0.5 : i < 0 ? 0.5 : 0)) * 3.48; if (!i) continue; box(x, 4.86, 0.3, 0.24, 0, 3.4, shade(W('oak'), 0.75)); box(x, 4.92, 0.42, 0.34, 0, 0.3, DARK); box(x, 4.92, 0.42, 0.34, 2.62, 0.16, GILT); k.beam(curve([P(x, 2.3, 4.95), P(x, 2.75, 5.12), P(x, 3.18, 5.55), P(x, 3.42, bow(x, 1.05))], 4), 0.22, 0.24, GILT, { up }); box(x, 4.88, 0.24, 0.2, 3.8, 2.6, DARK); box(x, 4.92, 0.34, 0.28, 6.1, 0.14, GILT); if (abs(i) === 1) lantern(k, P(x, 1.65, 5.24), 0.62, { a, strength: 0.7, reach: 4.5, real: true }); }
  // the cabin behind the helm, low, with a carved crest
  box(0, -3.1, 17.9, 3.72, 6.54, 1.44, shade(W('oak'), 0.7)); for (let i = -3; i <= 3; i++) if (i) arched(k, P, i * 2.35, 6.85, -1.2, 0.95, 0.95, { bars: 1, lit: true }); box(0, -3.05, 18.1, 4, 7.95, 0.2, GILT); box(0, -3.05, 17.7, 3.7, 8.15, 0.16, DARK); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) scroll(k, P, s * (1.6 + i * 2), 8.5, -1.3, 0.55 - i * 0.05, s); k.lump(P(0, 8.62, -1.3), [0.55, 0.62, 0.22], 5, GILT, { detail: 4, base: -1 });
  // the helm
  box(0, -0.32, 2.12, 1.64, 6.7, 0.24, DARK); box(0, -0.32, 1.7, 1.3, 6.94, 0.5, W('oak')); box(0, -0.32, 1.86, 1.44, 7.4, 0.12, GILT); for (const s of [-1, 1]) { k.beam(curve([P(s * 0.62, 7.5, -0.3), P(s * 0.44, 8.6, -0.3), P(s * 0.4, 9.6, -0.3), P(s * 0.3, 10.6, -0.3)], 4), 0.5, 0.36, W('oak'), { up: unit(sub(P(1, 0, 0), P(0, 0, 0))) }); } k.spindle(P(0, 10.4, -0.7), P(0, 10.4, 1.1), [[0, 0], [0.3, 0], [0.3, 0.3], [0.16, 0.36], [0.16, 1]], F('iron'), { n: 12 }); WORKS['helm-wheel'](k, at(p, a, 0, 1.09), a, y + 10.4);
  for (const s of [-1, 1]) {
    WORKS.lamp(k, at(p, a, s * 7.82, 3.61), 2.91, 0.93, y + 6.84); const x = s * 12; box(x, -4.26, 6, 1.48, 0, 6.58, DARK); box(x, -3.92, 6.18, 2.15, 6.52, 0.25, W('oak'));
    for (let i = 0; i < 21; i++) { const z = 4.8 - i * 0.384, h = (i + 1) * 0.317, r = pick(i, s); box(x, z, 5.7, 0.37, 0, h - 0.07, shade(DARK, 0.7)); box(x + 0.05 * (r - 0.5), z + 0.04, 5.86, 0.45, h - 0.075, 0.075, plankInk(0.35 + 0.6 * r, r)); }
    for (const side of [-1, 1]) { const u = x + side * 2.8, rail = [P(u, 0.35, 5.0), P(u, 6.7, -2.95)]; k.prism([P(u - 0.13, 0, 5.1), P(u + 0.13, 0, 5.1), P(u + 0.13, 0, -3.1), P(u - 0.13, 0, -3.1)], [P(u - 0.13, 0.42, 5.1), P(u + 0.13, 0.42, 5.1), P(u + 0.13, 6.86, -3.1), P(u - 0.13, 6.86, -3.1)], shade(W('oak'), 0.62)); k.beam([P(u + side * 0.14, 0.3, 5.1), P(u + side * 0.14, 6.7, -3.1)], 0.05, 0.12, GILT); balustrade(k, rail, 1.05, { gap: 0.4, posts: false }); newel(k, P(u, 0, 5.12), 1.6); newel(k, P(u, 6.6, -3), 1.25); }
    for (const u of [s * 5.44, s * 8.84, s * 14.7]) WORKS.lamp(k, at(p, a, u, -3.92), 3.18, 0.84, y + 6.79);
    if (k.part.id === 'quarterdeck') {
      // This is the surviving stern. The grounded ships elsewhere
      // retain just the short roots of their frames.
      if (s === 1) vesperCrown(k, P, up, banner);
      continue;
    }
    const heights = s > 0 ? [15.83, 14.93, 11.34, 12.52] : [15.91, 13.84, 14.49, 10.71]; // the crown of ribs
    for (const [i, h] of heights.entries()) { const X = 14.11 - 3.24 * i, z = -3.24 - 0.4 * i, top = 9.61 + (h - 9.6) * 0.51, path = curve([P(s * X, 5.9, z), P(s * (X + 0.5), 8.2, z - 0.35), P(s * (X + 0.34), 9.8, z - 0.4), P(s * (X - 0.32), top + 0.5, z - 0.17), P(s * (X - (h > 12 ? 2.56 : 1.12)), h + 0.6, z + 0.65)], 5); bent(k, path, (t) => [0.95 - 0.55 * t, 0.8 - 0.42 * t], shade(W('timber'), 1.05), up, { seed: h, split: 0.9 }); bent(k, path.slice(2, -3).map((v) => add(v, up, 0.42)), (t) => [0.3 - 0.12 * t, 0.1], GILT, up); for (const f of [4, 9, 14]) bent(k, [mix3(path[f], path[f + 1], 0.1), mix3(path[f], path[f + 1], 0.4)], () => [1.02 - 0.027 * f, 0.9 - 0.02 * f], GILT, up); if (i > 0) { k.beam([P(s * (X - 0.16), 9.41, z - 0.29), P(s * (X + 3.45), 9.41, z + 0.03)], 0.34, 0.42, DARK); if (h > 12) k.beam([P(s * (X - 0.23), top - 0.1, z - 0.34), P(s * (X + 3.12), top + 0.1, z)], 0.28, 0.34, DARK); } if (i === 0 || i === 2) banner(k, path[path.length - 5], 1.3, 3.6 + i * 0.5, unit(sub(P(1, 0, 0), P(0, 0, 0))), [0.23, 0.13, 0.22], i + s); }
    for (const [z0, y0, z1, y1, u] of [[-1.68, 4.4, 1.01, 14.52, 14.4], [2.86, 1.2, 3.95, 10.6, 14.4]]) bent(k, curve([P(s * u, y0, z0), P(s * (u + 0.55), (y0 + y1) * 0.45, z0 + (z1 - z0) * 0.35), P(s * (u + 0.5), y0 + (y1 - y0) * 0.72, z0 + (z1 - z0) * 0.7), P(s * (u - 1.1), y1, z1)], 5), (t) => [0.78 - 0.4 * t, 0.72 - 0.3 * t], shade(W('timber'), 1.05), unit(sub(P(0, 0, 1), P(0, 0, 0))), { seed: y1, split: 0.8 });
    k.beam([P(s * 14.67, 9.39, -3.59), P(s * 14.8, 7.69, 3.78)], 0.3, 0.4, DARK); WORKS.cable(k, at(p, a, 11.8 * s, -2.76), at(p, a, 14.46 * s, 3.69), y + 15.4, y + 8.41, 0.92, 0.08);
  }
};
/* ---------- a ship's stern with a cannon laid across it ---------- */
WORKS['gilt-stern'] = (k, s) => {
  // Register both galleries to the two hulls. Scale about the deck,
  // so the keel and cradle stay seated at the yard's own elevation.
  const w=1.72, h=1.24, centre=11.1;
  k.heavy.push([s*centre,-130,6.54]);
  const o=[s*(8-(centre-8)/(w-1)), k.y*(1-h), -130];
  poop(k.warp({o,scale:[w,h,1]}),[8*s,-130],s);
  gunGate(k,s,centre);
};
function poop(k, p, s, { gilt = GOLD, old = false } = {}) {
  const GILT = gilt, OCHRE = old ? shade(W('oak'), 1.05) : YELLOW, P = (u, y, v = 0) => [p[0] + s * u, k.y + y, p[1] + v], R = (u, y, v = 0) => [p[0] + u, k.y + y, p[1] + v], prof = curve([[0.35, -1.4], [1.5, 0], [2.55, 2], [3.05, 4], [3, 6.8], [2.72, 9.2], [2.5, 11.1]], 5), wide = (y) => { let i = 1; while (i < prof.length - 1 && prof[i][1] < y) i++; const [a, b] = [prof[i - 1], prof[i]], t = max(0, min(1, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * t; };
  const n = 31; for (let i = 0; i < n; i++) { const y0 = -1.3 + (i * 12.4) / n, y1 = y0 + 12.4 / n - 0.012, w0 = wide(y0), w1 = wide(y1), d = 3.62 + 0.06 * pick(i, s), low = y0 < 3.4, band = y0 > 4.1 && y0 < 6.7, c = low ? shade(W('timber'), 0.6 + 0.4 * pick(i, s)) : band ? shade(OCHRE, 0.75 + 0.35 * pick(i, 4)) : shade(BLACK, 1.4 + 0.8 * pick(i, 5)), L = (w, y) => [R(-w, y, -d), R(w, y, -d), R(w, y, d), R(-w, y, d)]; k.prism(L(w0, y0), L(w1, y1), c); }
  // galleries: a bowed floor, a gilt balustrade and a row of windows behind each
  for (const [y, h, m] of [[3.95, 1.95, 4], [6.75, 1.85, 4], [9.35, 1.35, 3]]) { const w = wide(y + 0.8) + 0.12, front = (o, q) => Array.from({ length: 15 }, (_, i) => { const t = (i / 14) * 2 - 1; return R(t * (w + 0.12), q, 3.7 + o * (1 - 0.55 * t * t)); });
    for (let i = 0; i < m; i++) arched(k, R, ((i + 0.5) / m - 0.5) * 2 * (w - 0.15), y + 0.42, 3.7, ((2 * w - 0.3) / m) * 0.66, h - 0.3, { lit: !old && pick(i, y, s) < 0.5, bars: 1, gilt }); for (let i = 0; i <= m; i++) { const u = (i / m - 0.5) * 2 * (w - 0.15); k.box([p[0] + u, p[1] + 3.8], 0.2, 0.22, y + 0.3, h + 0.35, GILT); }
    k.sheet([front(0.75, y - 0.05), front(0.75, y + 0.25)], BLACK, { both: true }); k.sheet([front(0.75, y + 0.25), front(0, y + 0.25)], W('oak'), { both: true }); k.sheet([front(0, y - 0.5), front(0.75, y - 0.05)], GILT, { both: true, tone: (t, v) => 0.6 + 0.5 * abs(sin(v * PI * 7)) }); for (const q of [-0.03, 0.25]) k.tube(front(0.78, y + q), 0.07, GILT, { n: 6 }); if (y < 9) { const path = front(0.62, y + 0.25); balustrade(k, path, 0.72, { c: GILT, cap: GILT, gap: 0.3, posts: false }); } for (const e of [-1, 1]) { const x = e * (w + 0.1); k.tube(curve([R(x, y - 0.6, 3.55), R(x + e * 0.32, y + 0.3, 3.7), R(x + e * 0.12, y + 1.2, 3.75), R(x, y + 2, 3.6)], 4), (t) => 0.2 - 0.1 * abs(t - 0.4), GILT, { n: 7 }); } }
  // the taffrail: an arch of carving round a crest, with three lanterns on it
  const arch = (f, o, v) => Array.from({ length: 17 }, (_, i) => { const t = PI - (i / 16) * PI; return R(cos(t) * (2.55 + o), 11.05 + sin(t) ** 0.8 * (1.9 + o) * f, v); }); k.sheet([arch(0, 0, 3.66), arch(0.5, 0, 3.72), arch(1, 0, 3.66)], shade(BLACK, 1.6), { both: true }); k.sheet([arch(1, 0, 3.66), arch(1, 0, 2.9)], DARK, { both: true }); k.tube(arch(1, 0.05, 3.7), 0.15, GILT, { n: 8 }); k.tube(arch(0.78, -0.42, 3.76), 0.05, GILT, { n: 6 }); k.tube(Array.from({ length: 22 }, (_, i) => R(0.62 * cos((i / 22) * TAU), 11.95 + 0.62 * sin((i / 22) * TAU), 3.82)), 0.09, GILT, { n: 7, closed: true }); k.lump(R(0, 11.95, 3.8), [0.4, 0.46, 0.18], 3 + s, GILT, { detail: 4, base: -1 });
  for (const e of [-1, 1]) { scroll(k, R, e * 1.35, 11.6, 3.82, 0.62, e); scroll(k, R, e * 1.75, 6.5, 3.86, 0.34, e); scroll(k, R, e * 1.2, 3.5, 3.8, 0.5, e); k.tube(curve([R(e * 2.4, 0.2, 3.5), R(e * 2.75, 1.8, 3.75), R(e * 3.05, 3.3, 3.8)], 4), 0.13, GILT, { n: 7 }); lantern(k, R(e * 2.24, 11.75, 3.3), 1.1, { strength: 0.9 }); k.tube([R(e * 2.24, 10.9, 3.3), R(e * 2.24, 11.8, 3.3)], 0.09, GILT, { n: 6 }); }
  lantern(k, R(0, 13.15, 3.5), 1.35, { strength: 1.1 }); k.tube([R(0, 12.6, 3.5), R(0, 13.2, 3.5)], 0.12, GILT, { n: 6 });
  k.beam([R(0, -3, 4.05), R(0, 3.4, 3.95)], 0.42, 0.7, DARK, { up: [0, 0, 1] }); for (const h of [-0.2, 1.2, 2.6]) k.box([p[0], p[1] + 4], 0.52, 0.8, h, 0.14, F('rust')); // the rudder and its straps
  if (old) return;
  // Snapped ribs stay inside the shoulders of the last gangway.
  for (let i=0;i<9;i++) {
    const y=.6+i*.95, u=wide(y), l=min(3.32-u,.5+pick(i,s)), v=-2.8+5*pick(s,i,2);
    k.beam([P(-u+.4,y,v),P(-u-l,y-.12,v+.2)],.24,.36,shade(W('timber'),.7+.5*pick(i)),{taper:t=>1-.55*t});
  }
  for (let i = 0; i < 3; i++) { const x = s * (10.61 + 1.67 * i), h = 5.14 + ((i + s + 1) % 3) * 1.13; bent(k, curve([[x, k.y - 0.6, -133.52], [x + 1.6 * s, k.y + h * 0.4, -135], [x + 2.2 * s, k.y + h, -137.22]], 5), (t) => [0.85 - 0.4 * t, 0.8 - 0.3 * t], shade(W('bone'), 0.7), [1, 0, 0], { seed: i, split: 0.8 }); }
}
// the same after end, stripped by salt, on each side of a wreck that broke in two
WORKS.sternWing = (k, p, a, s) => {
  // Lean with the broken mast across the transom. The keel stays
  // square on its existing skid, even at its exposed outer corner.
  const b=k.warp({o:[p[0],0,p[1]], scale:s>0?[1.42,1.16,.72]:[1.36,1,.72],
    turn:a, roll:s>0?-.03:-.055, pitch:s>0?.045:-.15});
  poop(b, p, s, { gilt: ['brass', [0.42, 0.34, 0.19]], old: true }); const up = (rows, c = 0x806e5e) => WORKS.rib(k, p, a, rows, c); for (const e of [-1, 1]) up([[4.6 * e, 1.6, 0, 1.1, 1], [5.5 * e, 2.4, 3.2, 1, 0.9], [6 * e, 2.6, 7, 0.85, 0.8], [5.7 * e, 2, 10.6, 0.6, 0.6]]); up(s < 0 ? [[-2.8, 0, 8.6, 1.1, 1.1], [-4.1, 0.3, 11.7, 0.85, 0.9], [-4.6, 0.43, 14.4, 0.6, 0.6]] : [[0.4, 0, 8.6, 1.3, 1.2], [-3.4, -0.3, 13.6, 1, 0.9], [-7.2, -0.5, 18.8, 0.7, 0.6]]); for (let i = 0; i < 7; i++) { const e = -s, P = place(k, p, a), y = 1.5 + i * 1.25, l = 1 + 2.4 * pick(i, s); k.beam([P(e * 3.6, y, 2 - 4 * pick(i, 3)), P(e * (4.6 + l), y - 0.3, 2.2 - 4 * pick(i, 3))], 0.26, 0.44, shade(W('timber'), 0.7 + 0.5 * pick(i)), { taper: (t) => 1 - 0.5 * t }); } };
// what holds the leaning light up: its own fallen stone, and the rock it was built on
WORKS['tower-foot'] = (k, p, a) => {
  // The leaning tower has a square plinth. Bed the heavy rubble
  // within its four faces so the visitor can pass under the gallery.
  const { w, h } = k.c.lay.items.get('z-fallen-tower'), fit = fitStone(p, a, w, h);
  // On the seaward side the square shoe projects past the round deck.
  // Run its battered plinth down through the waterline.
  const edge=at(p,a,0,-h/2);
  (k.c.wet??=[]).push([...edge,6.2]);
  k.c.sea?.shadow(...edge,7,3.1,-a);
  for(const [i,count] of [4,5].entries()) {
    const d=(w-.08)/count;
    for(let j=0;j<count;j++){
      const base=at(edge,a,(j-(count-1)/2)*d,1.79-.12*(1-i));
      k.box(base,d-.03,3.52,-1.56+.79*i,.805,shade(['stone',INK.wall],.48+.21*pick(i,j,18)),a);
    }
  }
  k.heavy.push([...p, Math.hypot(w, h) / 2 + 1.1]);
  for (let i = 0; i < 26; i++) {
    const t = (i / 26) * TAU + .2 * pick(i), u = cos(t), v = sin(t);
    const r = .8 + 1.5 * pick(i, 3) ** 1.4;
    const face = max(abs(u), abs(v));
    if (i % 3 === 2) {
      // One sheared ashlar, sliced across the joint. The walking
      // surface carries only the fallen, low half beyond the plinth.
      const q = at(p, a, u * (w / 2 - .65 * r) / face, v * (h / 2 - .45 * r) / face);
      const stone = shade(['stone', INK.stone], .7 + .4 * pick(i, 4));
      k.box(q, r * 1.3, r * .9, -.15, r * .78, stone, a);
      const chip = at(p, a, u * (w / 2 + .32) / face, v * (h / 2 + .32) / face);
      k.box(chip, r * .79, r * .49, -.08, .16 + .09 * pick(i, 4), stone, a + t * 3);
    } else {
      const q = at(p, a, u * (w / 2 - .27 * r) / face, v * (h / 2 - .27 * r) / face);
      k.lump(k.v(q, -.1), [r * 1.25, r * (.85 + .6 * pick(i, 5)), r], i,
        shade(['stone', INK.wall], .55), { detail: 5, a: t, rough: .1, base: -.2, fit });
    }
  }
};
/* ---------- the great hull ---------- */
WORKS['hull-bay'] = (k, l, q, h, H, first) => { const a = angle(l, q), d = len(l, q), S = [[-5, -9], [-2.2, -5.4], [-0.24, -3], [1.4, -0.7], [3.1, 0.52]], P = (t, y, v) => { const [x, z] = at(l, a, d * t, v); return [x, k.y + y, z]; }, n = 17, seed = pick(l[0], l[1]);
  k.sheet([-0.02, 1.02].map((t) => [...S.map(([y, v]) => P(t, y, v - 0.16)), P(t, h + (H - h) * t, 0.1)]), shade(W('tar'), 0.4), { along: true });
  for (let i = 0; i < n; i++) { const row = (f) => { if (f < 0.24) { const x = (f / 0.24) * 4, j = min(3, floor(x)), [y, v] = [0, 1].map((e) => S[j][e] + (S[j + 1][e] - S[j][e]) * (x - j)); return [y, y, v]; } const g = (f - 0.24) / 0.76; return [3.1 + (h - 3.1) * g, 3.1 + (H - 3.1) * g, 0.52 + 0.24 * sin(PI * min(1, g * 1.1)) - 0.5 * max(0, g - 0.78) / 0.22]; }, [y0, Y0, v0] = row(i / n), [y1, Y1, v1] = row((i + 1) / n), r = pick(i, seed), wale = i === 4 || i === 8 || i === 13, o = wale ? 0.34 : 0.1 * r, c = i < 4 ? shade(W('tar'), 1 + 0.5 * r) : i > 15 ? shade(W('oak'), 0.7) : shade(W('timber'), (wale ? 0.4 : 0.6) + 0.42 * r), cuts = 5;
    for (let j = 0; j < cuts; j++) { const t0 = (j ? (j + 0.5 * pick(i, j, seed) - 0.25) / cuts : -0.026) + 0.0006, t1 = (j < cuts - 1 ? (j + 1 + 0.5 * pick(i, j + 1, seed) - 0.25) / cuts : 1.026), tone = 0.74 + 0.5 * pick(i, j, 8), Y = (u, b, B2) => b + (B2 - b) * u; if (i > 4 && i < 16 && !wale && drift(l[0] * 0.31 + j * 2.3, l[1] * 0.31 + i * 0.7, 23) > 0.66) { if (pick(i, j, 31) < 0.45) k.beam([P(t0, Y(t0, y1, Y1), v1 + 0.2), P(t0 + (t1 - t0) * 0.8, Y(t1, y0, Y0) - 1.1, v0 + 0.5)], 0.5, 0.09, shade(c, tone)); continue; } k.sheet([t0, t1].map((u) => [P(u, Y(u, y0, Y0) + 0.01, v0 + o - 0.1), P(u, Y(u, y0, Y0) + 0.025, v0 + o + 0.03), P(u, Y(u, y1, Y1) - 0.03, v1 + o), P(u, Y(u, y1, Y1) - 0.012, v1 + o - 0.1)]), shade(c, tone), { along: true }); } }
  { const rail = [-0.01, 0.34, 0.67, 1.01].map((t) => P(t, h + (H - h) * t + 1.55, 0.2)); k.beam(rail, 0.42, 0.26, shade(W('oak'), 0.75)); k.beam(rail.map(([x, y, z]) => [x, y - 0.75, z]), 0.16, 0.16, shade(W('timber'), 0.9)); const m = max(3, round(d / 1.5)); for (let i = 0; i <= m; i++) { const t = i / m, y = h + (H - h) * t; k.beam([P(t, y - 0.3, 0.2), P(t, y + 1.5, 0.2)], 0.22, 0.24, shade(W('timber'), 0.85), { up: unit(sub(P(1, 0, 0), P(0, 0, 0))) }); } }
  for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; k.beam([P(t, 1.2, 0.16), P(t, h - 1, 0.3)], 0.5, 0.3, shade(W('bone'), 0.42), { up: unit(sub(P(1, 0, 0), P(0, 0, 0))) }); }
  for (const [f, dy] of [[0, -3.7], [0, -2.95]]) { void f; k.beam([P(-0.01, h + dy, 0.82), P(1.01, H + dy, 0.82)], 0.12, 0.15, GILT); } void first;
  for (let i = 0; i < 9; i++) { const t = (i + 0.5 + 0.5 * (pick(i, seed) - 0.5)) / 9, y = 2.6 + pick(seed, i) * (h - 5), L = 1 + 2.4 * pick(i, 6); k.sheet([[0, 0.34], [0.5, 0.22], [1, 0.02]].map(([f, w]) => [P(t - w / d, y - L * f, 0.88), P(t + w / d, y - L * f, 0.88)]), ['iron', [0.42, 0.19, 0.09]], { both: false }); } };
WORKS.rider = (k, p, q, w, y0, y1, d, c, i) => { if (i % 3) return; const A = [p[0], k.y + y0, p[1]], Z = [q[0], k.y + y1, q[1]]; k.beam([A, mix3(A, Z, 0.5), Z], w, 0.42, shade(coat(c), 0.75), { up: unit([Z[0] - A[0] + 0.001, 0, Z[2] - A[2]]) }); };
/* ---------- cut stone ---------- */
WORKS.ashlar = (k, p, a, w, d, y, h, row = 0, scale = 1) => { const n = max(1, round(w / (1.83 * scale))), far = k.layer === 'surrounds'; k.box(p, w - 0.06, d - 0.26, y, h, shade(['stone', INK.wall], 0.45), a);
  for (let i = 0; i < n; i++) { const edge = (j) => (j === 0 ? 0 : j === n ? w : ((j + (row % 2 ? 0.21 : -0.21) + 0.18 * (pick(j, row, p[0]) - 0.5)) * w) / n), x = edge(i), u = edge(i + 1), r = pick(i, row, p[1]), c = [INK.stone, INK.wall, [0.38, 0.38, 0.34], [0.34, 0.35, 0.33], [0.42, 0.4, 0.34]][floor(r * 5)]; if (r > 0.985 && !far) continue; k.box(at(p, a, (x + u - w) * 0.5), u - x - 0.045, d - 0.1 * r, y + 0.018, h - 0.036, ['stone', c.map((v) => v * (0.72 + 0.42 * pick(r, row)) * (far ? 0.42 + 0.02 * Math.min(y, 14) : 1))], a + (far ? 0 : 0.006 * (r - 0.5)));
    if (!far && pick(i, row, 7) < 0.13) for (const s of [-1, 1]) if (pick(i, s, row) < 0.6) weep(k, at(p, a, (x + u - w) * 0.5 + 0.3 * (r - 0.5), (s * d) / 2), y + h * 0.95, min(y + h, (0.6 + 1.6 * pick(r, s)) * scale), a, s, r * 40); } };
// salt that ran down a wall and dried there, in teeth
// water running back down a wall
export function runoff(k, p, a, y, l, w, seed, s = 1) { const P = place(k, p, a); k.sheet(Array.from({ length: 7 }, (_, i) => Array.from({ length: 7 }, (_, j) => P((j / 6 - 0.5) * w * (0.7 + 0.5 * (i / 6)) + 0.12 * sin(i * 2 + seed), y - (l * i) / 6, s * (0.12 + 0.05 * i)))), ['fall', [1, 1, 1]], { uv: (i, j) => [((j / 6) * w) / 2.6 + pick(seed), (i * l) / 60], tone: (u, v) => min(1, 0.3 + 5 * u) * (1 - 0.75 * u) * max(0, 1 - (2 * v - 1) ** 2) }); }
export const weep = (k, p, y, l, a, s, seed) => { if (k.c.lay.port?.slug === 'high-water') return runoff(k, p, a, y, l * 1.8, 0.9 + 1.4 * pick(seed, 5), seed, s); for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 0.13 + 0.06 * (pick(seed, i) - 0.5), L = l * (0.3 + 0.7 * pick(i, seed, 2)), P = place(k, p, a); k.tube([P(u, y, 0), P(u + 0.01, y - L * 0.4, 0.05 * s), P(u, y - L, 0.03 * s)], (t) => 0.085 * (1 - t) ** 0.7 + 0.008, Ch('salt'), { n: 5, cap: false }); } k.lump(place(k, p, a)(0, y, 0), [0.45, 0.1, 0.13], seed, Ch('salt'), { detail: 2, a, base: -0.6 }); };
void OLD; void box2; void lerp; void rad; void ceil;
