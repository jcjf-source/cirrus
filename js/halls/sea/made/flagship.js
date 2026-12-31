// The great hull at the Citadel, lofted in one piece from a bluff bow round to the low waist: bent strakes, wales, two tiers of guns, what the rocks tore out of her, and the stage built up her side.
import { at, angle, len, lerp } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { cross, mix3, pick, sub, unit } from './bench.js';
import { F, ROPE, W, curve, shade } from './parts.js';
import { drift } from './shore.js';

const { sin, max, min, floor, round, PI } = Math;
const step = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const GILT = ['brass', [0.5, 0.33, 0.14]];

// the line of her side with every corner drawn out into a curve, a point to each metre: [x, z, height of the rail]
function faired(P, H, R = 11) {
  const Q = []; P.forEach((p, i) => { const a = P[i - 1], b = P[i + 1], h = H[i]; if (!a || !b) { Q.push([...p, h]); return; } const la = min(R, len(a, p) * 0.46), lb = min(R, len(p, b) * 0.46), A = [...lerp(p, a, la / len(a, p)), h + ((H[i - 1] - h) * la) / len(a, p)], B = [...lerp(p, b, lb / len(p, b)), h + ((H[i + 1] - h) * lb) / len(p, b)]; for (let e = 0; e <= 10; e++) { const t = e / 10, u = 1 - t; Q.push([0, 1, 2].map((q) => u * u * A[q] + 2 * u * t * [...p, h][q] + t * t * B[q])); } });
  const D = [0]; for (let i = 1; i < Q.length; i++) D.push(D[i - 1] + len(Q[i - 1], Q[i])); const L = D.at(-1), n = round(L); let i = 0;
  return { L, line: Array.from({ length: n + 1 }, (_, j) => { const d = (L * j) / n; while (i < Q.length - 2 && D[i + 1] < d) i++; return mix3(Q[i], Q[i + 1], (d - D[i]) / (D[i + 1] - D[i] || 1)); }) };
}

WORKS.flagship = (k, P, H, stem) => {
  const { L, line } = faired(P, H), N = line.length - 1, near = (s) => max(0, min(N, (s / L) * N)), get = (s) => { const x = near(s), i = min(N - 1, floor(x)); return mix3(line[i], line[i + 1], x - i); };
  const out = (s) => { const a = get(s - 1.5), b = get(s + 1.5), l = len(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  // f: 0 at the keel, 1 at the rail
  const on = (s, f, o = 0) => {
    const [x, z, h] = get(s), m = out(s), round = step(1, 26, Math.abs(s - stem)), big = min(1, h / 24); let y, v;
    if (f < 0.22) { const g = f / 0.22; y = -5 + 8.2 * g; v = -9.5 * (1 - g) ** 1.7 * (0.12 + 0.88 * round) + 0.4 * g; } else { const g = (f - 0.22) / 0.78; y = 3.2 + (h - 3.2) * g; v = 0.4 + 0.75 * sin(PI * min(1, g * 1.3)) - (0.3 + 2.5 * big) * step(0.38, 1, g) * (0.25 + 0.75 * round) + 1.2 * (1 - round) * step(0.5, 1, g); }
    return [x + m[0] * (v + o), k.y + y, z + m[1] * (v + o)];
  }, at_ = (s, y, o = 0) => { const h = get(s)[2]; return on(s, y < 3.2 ? 0.22 * ((y + 5) / 8.2) : 0.22 + (0.78 * (y - 3.2)) / (h - 3.2), o); }, ribUp = (s) => { const m = out(s); return unit([-m[1], 0, m[0]]); };
  const cols = (a, b, gap) => Array.from({ length: max(2, round((b - a) / gap)) + 1 }, (_, i, ) => a + ((b - a) * i) / max(2, round((b - a) / gap)));
  // dark inside
  k.sheet(cols(0, L, 1.6).map((s) => Array.from({ length: 12 }, (_, j) => on(s, j / 11, -0.55))), shade(W('tar'), 0.28), { along: true, both: true });
  for (let s = 1.5; s < L; s += 2.3) k.beam(Array.from({ length: 11 }, (_, j) => on(s, 0.02 + 0.98 * (j / 10) + 0.05 * pick(s) * (j > 9), -0.32)), 0.55, 0.42, shade(W('bone'), 0.3 + 0.22 * pick(s, 2)), { up: ribUp(s) });
  // strakes: long planks that follow the sheer, butted at random, some sprung and some gone
  const n = 25, WALE = [7, 12, 18]; for (let j = 0; j < n; j++) {
    const f0 = j / n, f1 = (j + 1) / n, wale = WALE.includes(j), low = j < 6; let s = 0, i = 0;
    while (s < L - 0.2) {
      const l = min(L - s, wale ? 14 : 5 + 6 * pick(j, i, 1)), e = s + l, r = pick(j, i, 2), m = (s + e) / 2, h = get(m)[2], torn = h > 9 && !wale && j > 4 && j < n - 2 && drift(m * 0.055, j * 0.2, 57) > 0.755; i++;
      const c = shade(low ? W('tar') : W('timber'), (low ? 1.3 : wale ? 0.42 : j > 20 ? 1 : 0.85) * (0.72 + 0.6 * r)), o = (wale ? 0.3 : 0.02 + 0.1 * pick(i, j, 3)), sprung = !wale && !torn && pick(j, i, 4) < 0.05 ? 0.7 : 0;
      const plank = (a, b, bend) => k.sheet(cols(a + 0.03, b - 0.03, 1.3).map((q) => { const u = o + bend * step(a, b, q) ** 2; return [on(q, f0, u - 0.24), on(q, f0 + 0.003, u), on(q, f1 - 0.004, u + (wale ? 0 : -0.05)), on(q, f1 - 0.001, u - 0.24)]; }), c, { along: true, both: true, tone: (u, v, p) => 0.82 + 0.36 * drift(p[0] * 0.3 + p[2] * 0.3, p[1] * 0.12, 9) });
      if (torn) { const a = 0.8 + 1.6 * pick(j, i, 5), b = 0.6 + 1.7 * pick(j, i, 6); if (l > 4.5) { plank(s, s + a, 0.25); plank(e - b, e, 0); } } else plank(s, e, sprung);
      s = e;
    }
  }
  const rail = (f, w, h, c, a = 0, b = L, o = 0.12) => k.beam(cols(a, b, 1.6).map((s) => on(s, f, o)), w, h, c); rail(1, 0.75, 0.34, shade(W('oak'), 0.7));
  const run = (dy, w, h, c, o) => k.beam(cols(0, L, 1.6).map((s) => at_(s, get(s)[2] - dy, o)), w, h, c, {}); run(1.05, 0.14, 0.2, GILT, 0.2); run(3.9, 0.14, 0.18, GILT, 0.28);
  // the bulwark over the rail, broken where the rigging came down through it
  for (let s = 0.6, i = 0; s < L; s += 1.55, i++) if (drift(s * 0.09, 3, 71) < 0.62) { const p = on(s, 1, 0.1); k.beam([p, [p[0], p[1] + 1.5 + 0.12 * pick(i), p[2]]], 0.24, 0.26, shade(W('timber'), 0.7 + 0.4 * pick(i, 3)), { up: ribUp(s) }); if (drift((s + 1.55) * 0.09, 3, 71) < 0.62 && s + 1.55 < L) for (const [y, w] of [[1.5, 0.34], [0.8, 0.16]]) { const q = on(s + 1.55, 1, 0.1); k.beam([[p[0], p[1] + y, p[2]], [q[0], q[1] + y, q[2]]], w, 0.18, shade(W('oak'), 0.75)); } }
  // guns
  const gun = (s, y, i) => { if (Math.abs(s - stem) < 7) return; const A = at_(s - 0.6, y, 0.1), B = at_(s + 0.6, y, 0.1); WORKS.portsAlong(k, [A[0], A[2]], [B[0], B[2]], y, y, 1, 1); if (pick(i, y) < 0.5) for (const e of [-0.5, 0.35]) { const q = at_(s + e, y - 1, 0.16), l = 1 + 2.2 * pick(i, e, y); k.sheet([[0, 0.2], [0.4, 0.13], [1, 0.03]].map(([f, w]) => [at_(s + e - w, y - 1 - l * f, 0.17), at_(s + e + w, y - 1 - l * f, 0.17)]), ['iron', [0.36, 0.16, 0.075]], { both: true }); void q; } };
  for (let s = 4, i = 0; s < L - 6; s += 5.6, i++) { const h = get(s)[2]; if (h > 8) gun(s, h - 2.5, i); if (h > 14) gun(s + 2.8, h * 0.5 + 1.2, i + 50); if (h > 11) gun(s, 4.9, i + 99); }
  // the stem, its knees and what is left of the headrails
  { const S = (f, o) => on(stem, f, o); k.beam(curve([S(0, 0.3), S(0.2, 0.7), S(0.5, 0.9), S(0.8, 1.3), S(1, 2.3)], 4), 0.95, 1.2, shade(W('bone'), 0.5), { up: unit([out(stem)[0], 0, out(stem)[1]]) }); for (const e of [-1, 1]) for (const [f, r] of [[0.72, 9], [0.9, 7]]) k.beam(curve([S(f, 2.4), on(stem + e * r * 0.45, f + 0.02, 1), on(stem + e * r, f + 0.05, 0.2)], 4), 0.34, 0.42, e > 0 && f > 0.8 ? GILT : shade(W('oak'), 0.8)); }
  // channels, with the shrouds still standing up to two broken masts
  for (const [s, top] of [[stem + 26, 24], [stem + 68, 21]]) { const h = get(s)[2], m = out(s), base = get(s), M = [base[0] - m[0] * 9, base[1] - m[1] * 9], y = h - 1.6; k.spindle([M[0], k.y + h - 5, M[1]], [M[0] + 1.6, k.y + h + top, M[1]], [[1.05, 0], [0.95, 0.35], [0.72, 0.8], [0.62, 0.97], [0.12, 1]], shade(W('timber'), 0.8), { n: 14 }); for (const f of [0.3, 0.52, 0.75]) k.spindle([M[0] + 1.6 * f, k.y + h - 5 + (top + 5) * f, M[1]], [M[0] + 1.6 * f + 0.02, k.y + h - 4.6 + (top + 5) * f, M[1]], [[1.02, 0], [1.02, 1]], F('rust'), { n: 14 });
    k.beam(cols(s - 5.5, s + 5.5, 1.6).map((q) => at_(q, y, 0.95)), 1.5, 0.2, shade(W('oak'), 0.7)); const T = [M[0] + 1.15, k.y + h - 5 + (top + 5) * 0.74, M[1]], foot = Array.from({ length: 8 }, (_, i) => at_(s - 5 + (10 * i) / 7, y + 0.15, 1.6)); foot.forEach((p, i) => { if (i === 5) return; k.tube([p, mix3(p, T, 0.5).map((v, q) => (q === 1 ? v - 0.5 : v)), T], 0.075, ROPE, { n: 5, cap: false }); k.lump(p, [0.2, 0.24, 0.2], i, W('tar'), { detail: 2, base: -1 }); }); for (let r = 1; r < 13; r++) { const t = r * 0.062; k.tube(foot.slice(0, 5).map((p) => mix3(p, T, t).map((v, q) => (q === 1 ? v - 2 * t * (1 - t) : v))), 0.035, ROPE, { n: 4, cap: false }); }
    const Y = (u, d) => [M[0] + u * m[1] + 1.2 * 0.5, k.y + h - 5 + (top + 5) * 0.6 + d * u * 0.13, M[1] - u * m[0]]; k.spindle(Y(-10, 1), Y(8, 1), [[0.14, 0], [0.34, 0.5], [0.12, 1]], shade(W('timber'), 0.75), { n: 8 }); k.sheet(Array.from({ length: 7 }, (_, i) => Array.from({ length: 9 }, (_, j) => { const u = -8.5 + (13 * j) / 8, p = Y(u, 1), l = (1.5 + 4 * pick(j, s)) * (i / 6); return [p[0] + m[0] * 0.7 * sin(i * 0.7), p[1] - 0.3 - l, p[2] + m[1] * 0.7 * sin(i * 0.7)]; })), ['cloth', [0.42, 0.41, 0.36]], { both: true }); }
  // ropes and weed hanging down her
  for (let i = 0; i < L / 9; i++) { const s = 6 + pick(i, 8) * (L - 12), h = get(s)[2]; if (h < 12) continue; const l = h * (0.25 + 0.45 * pick(i, 9)); k.tube(Array.from({ length: 6 }, (_, j) => at_(s + 0.35 * sin(j * 1.7 + i), h + 0.2 - (l * j) / 5, 0.5)), 0.06, ROPE, { n: 5 }); }
  return { get, out, on, at_, L };
};
// a stage of scaffolding up the side, with stairs between its floors. o: the middle of it; a: along the hull; top: how high it goes
WORKS.stage = (k, o, a, w, d, floors, y0 = 0) => {
  const P = (u, y, v) => { const [x, z] = at(o, a, u, v); return [x, k.y + y, z]; }, T = (e = 1) => shade(W('timber'), e), top = floors.at(-1); for (const u of [-w / 2, 0, w / 2]) for (const v of [-d / 2, d / 2]) k.beam([P(u, y0, v), P(u, top + 1.2, v)], 0.36, 0.36, T(0.75 + 0.3 * pick(u, v)), { up: [1, 0, 0] });
  floors.forEach((y, i) => { const b = i ? floors[i - 1] : y0; for (let j = 0, n = round(w / 0.42); j < n; j++) { const u = -w / 2 + (w * (j + 0.5)) / n; if (pick(i, j, w) < 0.08) continue; k.beam([P(u, y + 0.09, -d / 2 - 0.3 * pick(j, i)), P(u, y + 0.09, d / 2 + 0.3 * pick(i, j))], 0.36, 0.11, T(0.75 + 0.5 * pick(j, i, 3))); } for (const v of [-d / 2, d / 2]) { k.beam([P(-w / 2 - 0.5, y - 0.12, v), P(w / 2 + 0.5, y - 0.12, v)], 0.24, 0.32, T(0.7)); const e = i % 2 ? 1 : -1; for (const q of [-1, 0]) k.beam([P((q * w) / 2, e > 0 ? b : y, v), P(((q + 1) * w) / 2, e > 0 ? y : b, v)], 0.2, 0.22, T(0.65)); } k.beam([P(-w / 2, y + 1.05, d / 2), P(w / 2, y + 1.05, d / 2)], 0.16, 0.14, T(0.9)); const s = i % 2 ? 1 : -1, A = P((-s * w) / 2, b, d / 2 + 0.75), Z = P((s * w) / 2, y, d / 2 + 0.75), m = round((y - b) / 0.3); for (const v of [0.28, 1.25]) { k.beam([P((-s * w) / 2, b, d / 2 + v), P((s * w) / 2, y, d / 2 + v)], 0.12, 0.34, T(0.8)); } k.beam([P((-s * w) / 2, b + 1, d / 2 + 1.25), P((s * w) / 2, y + 1, d / 2 + 1.25)], 0.12, 0.12, T(0.95)); for (let j = 1; j < m; j++) { const t = j / m, q = mix3(A, Z, t), x = unit(sub(P(0, 0, 1), P(0, 0, 0))); k.beam([[q[0] - x[0] * 0.46, q[1], q[2] - x[2] * 0.46], [q[0] + x[0] * 0.46, q[1], q[2] + x[2] * 0.46]], 0.34, 0.07, T(0.9 + 0.3 * pick(j))); } });
};
void cross; void angle;
