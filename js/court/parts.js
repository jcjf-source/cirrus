// The things that stand in the painted stages of the Court of Hours. Each is a function that gives one Kit: metres, its foot at y = 0 in the
// middle, its face towards +z. js/court/yard.js asks for them by name ('gear:18:1.6' calls gear(18, 1.6)) and builds each only once.
import { rng } from '../gfx.js';
import { Kit, place, tint, block, slab, courses, plate, turned, ball, sweep, arc, ringOf, hoop, torus, rod, tube, bar, circle, cog, strip, scroll, hand, chain, vine, rivets, sides, both, times, disc, along, round2, PI, TAU, sin, cos, hypot, abs, min, max } from '../hours/carve.js';
import { MOULD, collar, arched, figure, panel, column, finial, face, hourglass as glassOf } from '../hours/parts.js';
import { S } from './stone.js';

const { cap, crown, foot } = MOULD, H = PI / 2;
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);
const pillar = (K, x, y, z, h, r, o) => column(K, x, y, z, h, r, { m: S.pale, g: S.bronze, leaf: S.bronze, ...o });
// a square pier with a foot, a sunk panel on each side one sees, and a moulded head. ring: bronze under the head
function pierOn(K, x, y, z, w, h, d = w, { m = S.stone, ring = true, panels = true, head = true, footed = true } = {}) {
  slab(K, x, y, z, w, h, d, m, { b: 0.05 });
  if (footed) collar(K, x, y, z, w, d, foot(min(0.8, h * 0.13), w * 0.13), S.pale);
  if (panels) for (const a of [0, H, PI, -H]) { const q = a % PI ? w : d, l = a % PI ? d : w, P = new Kit(); panel(P, 0, h * 0.2, q / 2, l * 0.66, h * 0.56, { m: S.stone, ground: S.shade, t: w * 0.07, head: h > w * 2.2, out: 0.05 }); K.put(P, place(x, y, z, a)); }
  if (ring) collar(K, x, y + h * 0.83, z, w, d, [[0, 0], [0.05, 0], [0.07, w * 0.05], [0.05, w * 0.12], [0, w * 0.12]], S.bronze);
  if (head) { collar(K, x, y + h - w * 0.32, z, w, d, crown(w * 0.32, w * 0.17), S.pale); slab(K, x, y + h, z, w * 1.36, w * 0.1, d + w * 0.36, S.pale, { b: 0.05 }); }
}
// stones broken off at any height: ragged courses
function broken(K, x, y, z, w, h, d, seed = 1, m = S.stone) { const R = rng(seed), n = max(1, Math.round(h / 0.5)); for (let i = 0; i < n; i++) { const k = 1 - (i / n) * R(0.3, 0.75); block(K, [x + (R() - 0.5) * w * (1 - k), y + ((i + 0.5) * h) / n, z + (R() - 0.5) * d * 0.1], [w * k, h / n - 0.015, d * R(0.86, 1)], m, { b: 0.06, tone: R(0.9, 1.06) }); } }

/* ---------- balustrades ---------- */
export const RAIL = 1.02;
function baluster(h) { const K = new Kit(), r = h * 0.155; slab(K, 0, 0, 0, r * 1.9, h * 0.1, r * 1.9, S.pale, { b: 0 }); turned(K, [[r * 0.62, h * 0.1], [r * 0.5, h * 0.18], [r, h * 0.42], [r * 0.4, h * 0.72], [r * 0.7, h * 0.9]], S.pale, { n: 7 }); slab(K, 0, h * 0.9, 0, r * 1.8, h * 0.1, r * 1.8, S.pale, { b: 0 }); return K; }
let one; export const oneBaluster = () => (one ??= baluster(RAIL * 0.66));
// two metres of it. torn: 1 the coping is gone, 2 a gap in the middle
export function rail(torn = 0) {
  const K = new Kit(), h = RAIL, n = 5; slab(K, 0, 0, 0, 2, h * 0.17, 0.36, S.stone, { b: 0.035 });
  for (let i = 0; i < n; i++) { const x = -1 + ((i + 0.5) * 2) / n; if (torn && (i + torn) % (torn + 1) === 0) { slab(K, x, h * 0.17, 0, 0.2, 0.1 + 0.1 * (i % 2), 0.2, S.pale, { b: 0.02 }); continue; } K.put(oneBaluster(), place(x, h * 0.17, 0, 0, torn && i === 1 ? 0.8 : 1)); }
  const top = (x, w, r = 0, y = 0) => { const q = new Kit(); slab(q, 0, 0, 0, w, h * 0.09, 0.36, S.stone, { b: 0.02 }); slab(q, 0, h * 0.08, 0, w, h * 0.1, 0.46, S.pale, { b: 0.045 }); K.put(q, place(x, h * 0.83 + y, 0, 0, 1, 0, r)); };
  if (!torn) top(0, 2); else if (torn === 1) top(-0.62, 0.76, 0.03); else { top(-0.72, 0.56); top(0.7, 0.6, -0.04); block(K, [0.05, 0.08, 0.5], [0.7, 0.17, 0.4], S.stone, { b: 0.05 }); }
  return K;
}
export function post(tall = 0) { const K = new Kit(), w = 0.56, h = RAIL * 1.1 + tall; slab(K, 0, 0, 0, w, h, w, S.stone, { b: 0.035 }); collar(K, 0, 0, 0, w, w, foot(0.2, 0.07), S.pale); for (const a of [0, H, PI, -H]) { const P = new Kit(); panel(P, 0, 0.28, w / 2, w * 0.62, h - 0.52, { m: S.stone, ground: S.shade, t: 0.05, out: 0.03 }); K.put(P, place(0, 0, 0, a)); } collar(K, 0, h - 0.16, 0, w, w, cap(0.16, 0.09), S.pale); turned(K, [[w * 0.88, 0], [w * 0.88, 0.07], [w * 0.3, 0.2], [0, 0.21]], S.pale, { n: 4, from: PI / 4, p: [0, h, 0] }); return K; }

/* ---------- arcades ---------- */
// One arch between two half piers, w wide and h high. look: 0 whole, 1 its cornice broken, 2 nothing left above the piers. fill: 1 a balustrade in it, 2 machinery, 3 a blind wall
export function bay(w = 3, h = 6.4, look = 0, fill = 1) {
  const K = new Kit(), p = 0.62, d = 0.95, spring = h * 0.55, r = w / 2 - p / 2 - 0.04, top = h * 0.8, R = rng(w * 91 + h * 7 + look);
  both((s) => { const x = (s * w) / 2;
    slab(K, x, 0, 0, p, look === 2 ? spring * 0.8 : top, d, S.stone, { b: 0.04 }); collar(K, x, 0, 0, p, d, foot(0.42, 0.1), S.pale); if (look === 2) { broken(K, x, spring * 0.8, 0, p, 1, d, x * 9 + 3); return; }
    pillar(K, x, 0.42, d / 2 + 0.05, top - 0.5, 0.17); collar(K, x, spring - 0.12, 0, p, d, cap(0.2, 0.09), S.pale); collar(K, x, spring - 0.26, 0, p, d, [[0, 0], [0.04, 0], [0.04, 0.12], [0, 0.12]], S.bronze); });
  if (fill) { slab(K, 0, 0, 0, w - p, 0.16, d * 0.6, S.stone, { b: 0.03 }); }
  if (fill === 1 || fill === 2) { const n = Math.round((w - p) / 0.38), l = w - p; for (let i = 0; i < n; i++) K.put(oneBaluster(), place(-l / 2 + ((i + 0.5) * l) / n, 0.16, 0)); slab(K, 0, 0.83, 0, l, 0.16, 0.4, S.pale, { b: 0.04 }); }
  if (fill === 2) { cog(K, r * 0.95, 18, 0.16, S.bronze, { p: [r * 0.2, spring * 0.62, -0.36], trim: S.brass }); cog(K, r * 0.55, 12, 0.14, S.brass, { p: [-r * 0.62, spring * 1.05, -0.5], spokes: 5, trim: S.bronze }); }
  if (fill === 3) { slab(K, 0, 0, -0.2, w - p, top, 0.3, S.wall, { b: 0 }); panel(K, 0, 0.7, -0.05, r * 1.4, spring * 1.1, { m: S.stone, ground: S.shade, head: true }); }
  if (look === 2) return K;
  const n = sides(14, 8), A = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * r, spring + sin(a) * r]; });
  plate(K, [[-w / 2, top], [-w / 2, spring], ...A.reverse(), [w / 2, spring], [w / 2, top]], -d * 0.42, d * 0.42, S.stone, { b: 0.02, edge: S.wall });
  for (const z of [1, -1]) sweep(K, arc(r + 0.13, 0, PI, n, [0, spring, z * d * 0.42]), [[-0.13, -0.02 * z], [0.13, -0.02 * z], [0.13, 0.07 * z], [0.03, 0.12 * z], [-0.13, 0.08 * z]], S.pale); block(K, [0, spring + r + 0.16, 0], [0.34, 0.5, d + 0.12], S.pale, { b: 0.05 });
  // the entablature: a frieze with bronze leafwork, and what the weather has left of the cornice
  slab(K, 0, top, 0, w, h * 0.09, d + 0.06, S.pale, { b: 0.02 }); slab(K, 0, top + h * 0.09, 0, w, h * 0.055, d - 0.02, S.shade, { b: 0.01 }); for (const z of [1, -1]) { const V = new Kit(); vine(V, -w / 2 + 0.05, w / 2 - 0.05, 0, d / 2, h * 0.05, S.bronze); K.put(V, place(0, top + h * 0.118, 0, z > 0 ? 0 : PI)); }
  const y = top + h * 0.145, k = 4; for (let i = 0; i < k; i++) { const x = -w / 2 + ((i + 0.5) * w) / k, gone = look === 1 && R() < 0.62, l = w / k - 0.02; if (!gone) { slab(K, x, y, 0, l, h * 0.055 - 0.02, d + 0.34, S.pale, { b: 0.05 }); if (R() < (look ? 0.35 : 1)) slab(K, x, y + h * 0.055 - 0.02, 0, l, h * 0.02 + R() * 0.12 * !!look, d + 0.16, S.stone, { b: 0.05 }); } else slab(K, x, y, R(-0.1, 0.1), l * R(0.5, 0.95), h * R(0.015, 0.05), d * R(0.6, 1), S.stone, { b: 0.05 }); }
  return K;
}
export function pier(w = 1.3, h = 6, look = 0) { const K = new Kit(); if (look) { pierOn(K, 0, 0, 0, w, h * 0.72, w, { head: false, ring: false }); broken(K, 0, h * 0.72, 0, w, h * 0.28, w, look * 13); } else pierOn(K, 0, 0, 0, w, h); return K; }
// one free-standing round arch on two piers: w clear between them, h to the crown. torn: how much of its right side has fallen, 0..1
export function ruin(w = 4, h = 7, d = 1.4, torn = 0.3, seed = 3) {
  const K = new Kit(), R = rng(seed), p = d * 0.85, spring = h - w / 2, X = w / 2 + p / 2; both((s) => { const short = s > 0 && torn > 0.6; pierOn(K, s * X, 0, 0, p, short ? spring * (1.35 - torn) : spring, d, { head: !short }); if (short) broken(K, s * X, spring * (1.35 - torn), 0, p, 0.9, d, seed); });
  const n = 15, end = PI * torn * 0.9, t = d * 0.62; for (let i = 0; i < n; i++) { const a0 = (PI * i) / n + 0.006, a1 = (PI * (i + 1)) / n - 0.006; if (a0 < end) continue; const e = R(-0.05, 0.08); sweep(K, arc(w / 2 + t / 2, a0, a1, 3, [0, spring, 0]), [[-t / 2, -d / 2], [t / 2 + e, -d / 2], [t / 2 + e, d / 2], [-t / 2, d / 2]], tint(S.stone, R(0.92, 1.06)), { hard: false }); }
  for (const z of [1, -1]) sweep(K, arc(w / 2 + t * 0.8, max(0.06, end), PI - 0.05, 16, [0, spring, (z * d) / 2]), [[-0.08, -0.02 * z], [0.08, -0.02 * z], [0.08, 0.1 * z], [-0.08, 0.06 * z]], S.pale);
  // the wall that is left on its shoulders
  both((s) => { if (s > 0 && torn > 0.25) return; for (let j = 0; j < 5; j++) { const y = spring + 0.2 + j * 0.62, q = w / 2 + t, u = y - spring, inn = u < q ? Math.sqrt(q * q - u * u) : 0, out = X + p / 2 - j * R(0.02, 0.3); if (out - inn > 0.3) block(K, [(s * (inn + out)) / 2, y, 0], [out - inn, 0.6, d * 0.9], S.stone, { b: 0.05, tone: R(0.92, 1.05) }); } });
  if (torn < 0.45) for (let i = 0; i < 5; i++) { const x = -X + (i * w) / 4.4; if (R() < 0.8) slab(K, x, h + t + R(-0.05, 0.02), 0, w / 4.6, R(0.25, 0.5), d * R(0.8, 1.15), S.pale, { b: 0.06 }); }
  return K;
}
// what has fallen: a scatter of broken blocks, r metres about
export function rubble(r = 1.2, seed = 1) { const K = new Kit(), R = rng(seed * 77); for (let i = 0; i < 9; i++) { const a = R(TAU), q = r * Math.sqrt(R()), s = R(0.18, 0.55) * (i < 3 ? 1.5 : 1), P = new Kit(); block(P, [0, 0, 0], [s * R(0.8, 1.6), s * R(0.4, 0.8), s], tint(S.stone, R(0.86, 1.05)), { b: s * 0.12 }); K.put(P, place(sin(a) * q, s * 0.26, cos(a) * q, R(TAU), 1, R(-0.25, 0.25), R(-0.3, 0.3))); } return K; }

/* ---------- bronze ---------- */
export function gear(teeth = 18, r = 1, d = 0, spokes = 6, m = 'bronze') { const K = new Kit(); cog(K, r, teeth, d || max(0.12, r * 0.13), S[m], { spokes, trim: m === 'bronze' ? S.brass : S.bronze, back: true }); return K; }
// one that lies on the floor
export function wheel(teeth = 20, r = 1.5) { const K = new Kit(); K.put(gear(teeth, r, 0.18), place(0, 0.12, 0, 0, 1, -H)); return K; }
// a toothed ring lying level
export function ringGear(r = 1.3, teeth = 30, h = 0.16) { const K = new Kit(), O = [], P = new Kit(); for (let i = 0; i < teeth; i++) for (const [a, q] of [[0.02, 0.93], [0.2, 1], [0.5, 1], [0.68, 0.93]]) O.push([cos(((i + a) / teeth) * TAU) * r, sin(((i + a) / teeth) * TAU) * r].map((v) => v * q)); plate(P, O, -h / 2, h / 2, S.bronze, { holes: [circle(r * 0.8, sides(30, 16))], b: 0.02 }); both((s) => hoop(P, r * 0.83, r * 0.87, 0.02, S.gilt, { p: [0, 0, (s * h) / 2], n: 30, b: 0.01 })); K.put(P, place(0, 0, 0, 0, 1, -H)); return K; }
// four faces that lean together. w0, w1: how wide below and above
function taper(K, y0, y1, w0, w1, m, n = 4) { turned(K, [[w0 / 2 / cos(PI / n), y0], [w1 / 2 / cos(PI / n), y1]], m, { n, from: PI / n }); }
export function obelisk(h = 7.4, torn = 0, dark = 1) {
  const K = new Kit(), w = h * 0.185, b = h * 0.24, st = dark ? S.slate : S.shade; slab(K, 0, 0, 0, w * 1.55, b * 0.16, w * 1.55, S.bronze, { b: 0.05 }); slab(K, 0, b * 0.16, 0, w * 1.2, b * 0.62, w * 1.2, S.slate, { b: 0.05 });
  for (const a of [0, H, PI, -H]) { const P = new Kit(); panel(P, 0, b * 0.24, w * 0.6, w * 0.98, b * 0.46, { m: S.bronze, ground: S.ink, t: 0.07 }); cog(P, w * 0.27, 14, 0.07, S.brass, { p: [0, b * 0.47, w * 0.63], trim: S.gilt }); K.put(P, place(0, 0, 0, a)); }
  collar(K, 0, b * 0.76, 0, w * 1.2, w * 1.2, cap(b * 0.24, 0.16), S.bronze); const y = b, top = h * 0.88, at = (v) => w * (1 - 0.34 * ((v - y) / (top - y)));
  const cut = torn ? y + (top - y) * 0.52 : top; taper(K, y, cut, at(y), at(cut), st);
  if (torn) { const T = new Kit(); taper(T, 0, top - cut, at(cut), at(top), st); taper(T, top - cut, h - cut, at(top) * 1.02, 0.001, S.brass); K.put(T, place(w * 0.13, cut - 0.03, 0, 0.12, 1, 0.02, -0.055)); block(K, [w * 0.1, cut, 0], [w * 0.7, 0.16, w * 0.7], S.shade, { b: 0.05 }); } else taper(K, top, h, at(top) * 1.03, 0.001, S.brass);
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) rod(K, [(sx * at(y)) / 2, y, (sz * at(y)) / 2], [(sx * at(cut)) / 2, cut, (sz * at(cut)) / 2], bar(0.07, 0.07, 0.02), S.bronze);
  return K;
}
const clockOn = (K, x, y, z, r, a = 0, hands) => { const F = new Kit(); face(F, r, [0, 0, 0], { ground: S.face, heart: S.face, frame: S.bronze, ...(hands && { hands }) }); K.put(F, place(x, y, z, a)); };
// the bronze clock that stands by the stairs, with its rings and wheels
export function clockPillar(h = 7.2) {
  const K = new Kit(), w = h * 0.2, b = h * 0.16, y1 = h * 0.62, y2 = h * 0.82; slab(K, 0, 0, 0, w * 1.6, b * 0.3, w * 1.6, S.dark, { b: 0.05 }); slab(K, 0, b * 0.3, 0, w * 1.3, b * 0.7, w * 1.3, S.bronze, { b: 0.05 }); slab(K, 0, b, 0, w, y1 - b, w, S.dark, { b: 0.04 });
  for (const a of [0, H, PI, -H]) { const P = new Kit(); panel(P, 0, b + 0.15, w / 2, w * 0.86, y1 - b - 0.3, { m: S.bronze, ground: S.ink, t: 0.1, head: true, out: 0.07 }); for (let i = 0; i < 3; i++) hoop(P, w * 0.13, w * 0.18, 0.04, S.brass, { p: [0, b + 0.7 + i * w * 0.62, w / 2 + 0.03], n: 12, b: 0.01 }); cog(P, w * 0.24, 12, 0.08, S.brass, { p: [0, y1 - w * 0.62, w / 2 + 0.05], trim: S.gilt }); K.put(P, place(0, 0, 0, a)); clockOn(K, sin(a) * w * 0.66, (y1 + y2) / 2 + 0.06, cos(a) * w * 0.66, w * 0.47, a, [1.9, 3.1]); }
  collar(K, 0, y1 - 0.24, 0, w, w, cap(0.26, w * 0.2), S.bronze); slab(K, 0, y1, 0, w * 1.28, y2 - y1, w * 1.28, S.bronze, { b: 0.06 }); collar(K, 0, y2 - 0.1, 0, w * 1.28, w * 1.28, crown(0.26, w * 0.16), S.brass); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { pillar(K, x * w * 0.64, y1, z * w * 0.64, y2 - y1, w * 0.07, { m: S.bronze }); finial(K, x * w * 0.62, y2 + 0.14, z * w * 0.62, w * 0.55, S.brass); }
  turned(K, [[w * 0.86, 0], [w * 0.5, w * 0.24], [w * 0.3, w * 0.4], [0.05, w * 0.46]], S.dark, { n: 4, from: PI / 4, p: [0, y2 + 0.15, 0] }); torus(K, w * 0.33, w * 0.045, S.brass, { p: [0, y2 + w * 0.82, 0], n: 20, k: 5 }); rod(K, [0, y2 + w * 0.4, 0], [0, h * 1.03, 0], 0.045, S.brass, 6); return K;
}
export function lantern(h = 2.2) { const K = new Kit(), w = h * 0.16; slab(K, 0, 0, 0, w * 1.9, h * 0.34, w * 1.9, S.stone, { b: 0.04 }); slab(K, 0, h * 0.34, 0, w * 2.3, h * 0.06, w * 2.3, S.pale, { b: 0.03 }); const y = h * 0.4, l = h * 0.32; for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) rod(K, [x * w * 0.55, y, z * w * 0.55], [x * w * 0.8, y + l, z * w * 0.8], bar(0.05), S.bronze); slab(K, 0, y, 0, w * 1.4, 0.05, w * 1.4, S.bronze); block(K, [0, y + l * 0.45, 0], [w * 0.7, l * 0.6, w * 0.7], S.sand); turned(K, [[w * 1.35, 0], [w * 1.3, 0.05], [w * 0.4, h * 0.12], [w * 0.16, h * 0.16], [w * 0.2, h * 0.19], [0, h * 0.27]], S.dark, { n: 4, from: PI / 4, p: [0, y + l, 0] }); return K; }
// a lens of bronze that hangs from a chain; its own origin is the ring at its top
export function bob(r = 1, ball_ = 0) { const K = new Kit(); if (ball_) { ball(K, [0, -r * 1.5, 0], r, S.bronze, 18); torus(K, r * 1.01, r * 0.06, S.brass, { p: [0, -r * 1.5, 0] }); K.put((() => { const q = new Kit(); torus(q, r * 1.01, r * 0.06, S.brass); return q; })(), place(0, -r * 1.5, 0, 0, 1, H)); } else { turned(K, [[0, -r * 0.34], [r * 0.5, -r * 0.27], [r * 0.86, -r * 0.1], [r, 0], [r * 0.86, r * 0.1], [r * 0.5, r * 0.27], [0, r * 0.34]], S.bronze, { axis: 'z', n: 26, p: [0, -r * 1.55, 0] }); hoop(K, r * 0.8, r * 1.0, r * 0.16, S.brass, { p: [0, -r * 1.55, 0], n: 28 }); hoop(K, r * 0.45, r * 0.52, r * 0.3, S.brass, { p: [0, -r * 1.55, 0], n: 20 }); }
  turned(K, [[0, 0], [r * 0.2, -r * 0.1], [r * 0.14, -r * 0.3], [r * 0.3, -r * 0.42], [r * 0.26, -r * 0.6]].reverse(), S.bronze, { n: 8 }); turned(K, [[0, -r * 2.95], [r * 0.12, -r * 2.68], [r * 0.2, -r * 2.5]], S.brass, { n: 8 }); return K; }
export function armillary(r = 3) {
  const K = new Kit(), ring = (q, a, b, w = 0.2, m = S.brass) => { const P = new Kit(); hoop(P, q - r * 0.06, q, (w * r) / 6, m, { n: 44, b: 0.02 }); K.put(P, place(0, 0, 0, a, 1, b)); }; ring(r, 0.2, 0.15); ring(r * 0.93, 1.2, 0.3); ring(r * 0.86, -0.6, 0.6, 0.2, S.bronze); ring(r * 0.95, 0.4, 1.35);
  { const P = new Kit(); hoop(P, r * 1.05, r * 1.28, r * 0.05, S.bronze, { n: 48, b: 0.03 }); both((s) => { torus(P, r * 1.06, 0.05, S.gilt, { p: [0, 0, s * r * 0.05], n: 40, k: 4 }); torus(P, r * 1.27, 0.05, S.gilt, { p: [0, 0, s * r * 0.05], n: 40, k: 4 }); }); K.put(P, place(0, 0, 0, 0.35, 1, 1.18)); }
  ball(K, [0, 0, 0], r * 0.31, S.gilt, 22); torus(K, r * 0.32, r * 0.025, S.bronze, { n: 24, k: 5 }); const A = new Kit(); rod(A, [0, -r * 1.5, 0], [0, r * 1.4, 0], r * 0.03, S.brass, 6); turned(A, [[0, -r * 1.75], [r * 0.12, -r * 1.45], [r * 0.03, -r * 1.42]], S.brass, { n: 4 }); K.put(A, place(0, 0, 0, 0, 1, 0, 0.42)); return K;
}
// a flat arch of bronze, engraved: r0..r1, from a0 to a1, d deep
function archBar(K, r0, r1, a0, a1, d, { y = 0, m = S.bronze, marks = 0 } = {}) {
  const n = max(4, Math.round(sides(40, 20) * ((a1 - a0) / PI))), P = [0, y, 0]; hoop(K, r0, r1, d / 2, m, { p: P, n, a0, a1, b: 0.05 });
  both((s) => { for (const r of [r0 + 0.12, r1 - 0.12]) sweep(K, arc(r, a0, a1, n, [0, y, (s * d) / 2]), [[-0.08, -0.02 * s], [0.08, -0.02 * s], [0.06, 0.09 * s], [-0.06, 0.09 * s]], S.brass); });
  for (let i = 1; i < marks; i++) { const a = a0 + ((a1 - a0) * i) / marks, q = (r0 + r1) / 2, L = new Kit(); both((s) => { block(L, [0, 0, (s * d) / 2], [i % 3 ? 0.1 : 0.2, (r1 - r0) * 0.45, 0.08], S.gilt, { b: 0.01 }); }); K.put(L, place(cos(a) * q, y + sin(a) * q, 0, 0, 1, 0, a - H)); }
}
// The gate of the First Dial: two rings of bronze on stone pylons, the outer one broken at its crown, and the train that drove them
export function greatArch(X = 8.2, tall = 10.6, r = 9.3) {
  const K = new Kit(); both((s) => {
    slab(K, s * X, 0, 0, 5, 0.7, 4.2, S.stone, { b: 0.08 }); slab(K, s * X, 0.7, -0.2, 3.3, tall - 0.7, 2.8, S.stone, { b: 0.05 }); panel(K, s * X, 1.6, 1.2, 1.5, tall * 0.55, { m: S.stone, ground: S.shade, head: true, t: 0.16, out: 0.08 }); panel(K, s * X, tall * 0.76, 1.2, 1.7, 1.0, { m: S.pale, ground: S.stone, t: 0.12 });
    for (const x of [-1.95, 1.95]) for (const z of [1.35, -1.3]) pillar(K, s * X + x, 0.7, z, tall * 0.8 - 0.7, 0.36, { flutes: false });
    collar(K, s * X, tall * 0.8, 0, 4.7, 3.6, cap(0.3, 0.12), S.pale); slab(K, s * X, tall * 0.8, 0, 4.7, 0.95, 3.6, S.stone, { b: 0.03 }); for (const z of [1.83, -1.83]) { const V = new Kit(); vine(V, -2.25, 2.25, 0, 0, 0.5, S.bronze, 6); K.put(V, place(s * X, tall * 0.8 + 0.6, z, z > 0 ? 0 : PI)); } collar(K, s * X, tall * 0.8 + 0.9, 0, 4.7, 3.6, crown(0.5, 0.5), S.pale); slab(K, s * X, tall * 0.8 + 1.4, 0, 5.4, tall * 0.2 - 1.4, 4.3, S.pale, { b: 0.1 }); });
  const y = tall; archBar(K, r - 1.5, r, 0.02, PI * 0.4, 1.3, { y, marks: 9 }); archBar(K, r - 1.5, r, PI * 0.61, PI - 0.02, 1.3, { y, marks: 9 }); archBar(K, r - 3.5, r - 2.7, 0, PI, 0.9, { y, marks: 24 });
  for (const a of [0.42, 0.8, 1.2, PI - 1.2, PI - 0.8, PI - 0.42]) rod(K, [cos(a) * (r - 2.8), y + sin(a) * (r - 2.8), 0], [cos(a) * (r - 1.4), y + sin(a) * (r - 1.4), 0], bar(0.3, 0.4), S.bronze);
  both((s) => { const a = s > 0 ? PI * 0.4 : PI * 0.61, p = [cos(a) * (r - 0.6), y + sin(a) * (r - 0.6), 0]; slab(K, p[0], p[1] - 0.4, 0, 1.0, 1.2, 1.5, S.bronze, { b: 0.08 }); turned(K, [[0.5, 0], [0.55, 0.15], [0.25, 0.3], [0.2, 0.9], [0, 1.6]], S.brass, { n: 4, from: PI / 4, p: [p[0], p[1] + 0.8, 0] }); });
  slab(K, 0, y + r - 3.9, 0, 1.3, 1.9, 1.3, S.bronze, { b: 0.1 }); cog(K, 1.25, 14, 0.5, S.brass, { p: [0, y + r - 3.0, 0.4], trim: S.gilt }); turned(K, [[0.5, 0], [0.3, 0.4], [0, 1.1]], S.brass, { n: 4, p: [0, y + r - 2.05, 0] });
  // half arches that lean against the outside of the pylons
  both((s) => { const Q = new Kit(); hoop(Q, 5.4, 6.8, 0.42, S.bronze, { a0: 0, a1: H, n: 40 }); for (const q of [5.55, 6.65]) sweep(Q, arc(q, 0, H, 14, [0, 0, 0.42]), [[-0.08, 0], [0.08, 0], [0.06, 0.1], [-0.06, 0.1]], S.brass); K.put(Q, place(s * (X + 2.2), tall * 0.28, -0.6, s > 0 ? 0 : PI)); });
  return K;
}
// the gnomon of the First Dial, cracked through in three places. It rises from its point at z = +7 to its height at z = -7
export function gnomon(L = 14, h = 10.6) {
  const K = new Kit(), Q = new Kit(), w = 0.36, at = (t) => [-L / 2 + t * L, t * h]; // drawn in the plane of its blade: x along the floor, y up
  slab(Q, 0.2, 0, 0, L + 0.6, 0.45, 1.5, S.bronze, { b: 0.08 }); both((s) => rod(Q, [-L / 2, 0.46, s * 0.62], [L / 2 + 0.4, 0.46, s * 0.62], bar(0.14, 0.08), S.gilt));
  // the web below its edge, sawn into arcs
  const arcOut = (cx, cy, r, a0, a1, n = 9) => times(n + 1, (i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + cos(a) * r, cy + sin(a) * r]; });
  plate(Q, [[-L * 0.42, 0.4], [-L * 0.03, 0.4], ...arcOut(L * 0.12, L * 0.2, L * 0.15, PI * 1.35, PI * 0.78), [L * 0.1, L * 0.41], [L * 0.075, h * 0.6], [-L * 0.2, h * 0.32]], -w, w, S.dark, { holes: [circle(L * 0.045, 16, [-L * 0.15, L * 0.105])], b: 0.05, edge: S.brass });
  both((s) => { const Z = s * (w + 0.02), up = [0, 0, s]; for (const [x, y, r, a] of [[-0.15, 0.105, 0.085, 0], [-0.25, 0.05, 0.05, 2], [-0.05, 0.19, 0.07, 1], [0.0, 0.27, 0.05, 3]]) { const P = times(22, (i) => { const t = i / 21, q = a + t * 9 * s, l = r * L * (1 - 0.85 * t); return [x * L + cos(q) * l, y * L + sin(q) * l, Z]; }); strip(Q, P, 0.13, 0.07, S.gilt, up); } });
  // its edge: five lengths of gold, out of line with one another
  for (const [a, b, dy, lean, m] of [[0, 0.2, 0, 0, S.brass], [0.205, 0.42, 0.1, 0.012, S.bronze], [0.43, 0.56, -0.22, -0.02, S.brass], [0.57, 0.8, 0.12, 0.01, S.bronze], [0.8, 1.02, 0, 0, S.brass]]) { const [x0, y0] = at(a), [x1, y1] = at(b), l = hypot(x1 - x0, y1 - y0), P = new Kit(), t = 0.75 + 0.25 * a; block(P, [0, 0, 0], [l, t, 1.05], m, { b: 0.1 }); for (const s of [1, -1]) for (const h of [-0.3, 0.3]) block(P, [0, h * t, s * 0.52], [l * 0.92, 0.09, 0.08], S.gilt, { b: 0.02 }); for (let i = 0; i < 4; i++) block(P, [(i / 4 - 0.375) * l, t / 2, 0], [0.08, 0.05, 0.8], S.dark, { b: 0.01 }); block(P, [0, -t * 0.55, 0], [l * 0.96, t * 0.4, 1.0], S.dark, { b: 0.05 }); if (a < 0.6) both((s) => block(P, [l * 0.44, 0, s * 0.3], [l * 0.2, t * 0.6, 0.6], S.brass, { b: 0.14 })); Q.put(P, place((x0 + x1) / 2, (y0 + y1) / 2 + dy, 0, 0, 1, 0, Math.atan2(y1 - y0, x1 - x0) + lean)); }
  plate(Q, [[L * 0.36, 0.4], [L * 0.52, 0.4], [L * 0.52, 0.9], ...arcOut(L * 0.42, L * 0.24, L * 0.16, -0.95, -1.75), [L * 0.3, 1.9], [L * 0.31, 2.6], [L * 0.22, 1.5], [L * 0.16, 0.4]], -0.5, 0.5, S.brass, { b: 0.08, edge: S.gilt });
  K.put(Q, place(0, 0, 0, H)); return K;
}

/* ---------- buildings ---------- */
export function pinnacle(h = 6, w = 0.9) { const K = new Kit(); pierOn(K, 0, 0, 0, w, h * 0.52, w, { panels: false }); taper(K, h * 0.52, h * 0.95, w * 0.92, 0.12, S.stone); collar(K, 0, h * 0.52, 0, w, w, cap(0.2, 0.12), S.pale); finial(K, 0, h * 0.92, 0, h * 0.12, S.bronze); return K; }
// A square clock tower. look: 0 a dome of lead, 1 a pointed roof
export function tower(h = 18, w = 4, look = 0) {
  const K = new Kit(), y1 = h * 0.5, y2 = h * 0.74, W = w * 1.1; slab(K, 0, -2, 0, w * 1.5, 2.6, w * 1.5, S.wall, { b: 0.08 }); slab(K, 0, 0.6, 0, w, y1 - 0.6, w, S.wall, { b: 0.03 });
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { slab(K, x * w * 0.5, 0, z * w * 0.5, w * 0.26, y1, w * 0.26, S.stone, { b: 0.05 }); slab(K, x * w * 0.53, 0, z * w * 0.53, w * 0.34, y1 * 0.4, w * 0.34, S.stone, { b: 0.08 }); }
  for (const a of [0, H, PI, -H]) { const P = new Kit(); panel(P, 0, 0.8, w * 0.5, w * 0.52, y1 * 0.34, { m: S.pale, ground: S.ink, head: true, t: w * 0.06, out: 0.3 }); plate(P, [[-w * 0.42, y1 * 0.4], [w * 0.42, y1 * 0.4], [0, y1 * 0.56]], w * 0.5, w * 0.58, S.pale, { back: false }); panel(P, 0, y1 * 0.56, w * 0.5, w * 0.34, y1 * 0.36, { m: S.stone, ground: S.ink, head: true, t: w * 0.05, out: 0.15 }); hoop(P, w * 0.07, w * 0.11, 0.1, S.bronze, { p: [0, y1 * 0.78, w * 0.53], n: 12 }); K.put(P, place(0, 0, 0, a)); clockOn(K, sin(a) * (W / 2 + 0.05), (y1 + y2) / 2 + h * 0.01, cos(a) * (W / 2 + 0.05), w * 0.42, a, [1.9, 3.1]); const D = new Kit(); plate(D, [[-w * 0.5, 0], [w * 0.5, 0], [0, w * 0.34]], W / 2 - 0.1, W / 2 + 0.14, S.pale, { back: false }); K.put(D, place(0, y2, 0, a)); }
  collar(K, 0, y1 - 0.5, 0, w, w, cap(0.6, w * 0.17), S.pale); slab(K, 0, y1, 0, W, y2 - y1, W, S.stone, { b: 0.06 }); collar(K, 0, y2 - 0.3, 0, W, W, crown(0.55, w * 0.13), S.pale); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { pillar(K, x * W * 0.5, y1, z * W * 0.5, y2 - y1 - 0.2, w * 0.055); finial(K, x * W * 0.5, y2 + 0.25, z * W * 0.5, w * 0.42, S.bronze); }
  if (look) { taper(K, y2 + 0.25, h * 0.96, W * 0.98, 0.15, S.lead); finial(K, 0, h * 0.94, 0, h * 0.09, S.brass); } else { const r = W * 0.43; turned(K, [[r * 1.12, 0], [r * 1.12, 0.3], [r, 0.4], [r, h * 0.035], [r * 1.08, h * 0.04], [r * 0.98, h * 0.075], [r * 0.74, h * 0.115], [r * 0.4, h * 0.145], [r * 0.2, h * 0.155], [r * 0.2, h * 0.185], [r * 0.26, h * 0.19], [r * 0.07, h * 0.215], [0, h * 0.26]], S.bronze, { n: 16, p: [0, y2 + 0.2, 0] }); }
  return K;
}
// a wall with buttresses and long windows, for halls and backgrounds: w wide, h high, n windows
export function nave(w = 12, h = 7, n = 4, d = 1.2, dark = 1) { const K = new Kit(), s = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * s; plate(K, [[x - s / 2, 0], [x + s / 2, 0], [x + s / 2, h], [x - s / 2, h]], -d / 2, d / 2, S.wall, { holes: [moved(arched(s * 0.46, h * 0.66, sides(10, 6)), x, h * 0.14)], b: 0.02 }); if (dark) slab(K, x, h * 0.1, -d * 0.3, s * 0.6, h * 0.75, 0.1, S.ink, { b: 0 }); slab(K, x, h * 0.1, d / 2, s * 0.62, 0.2, 0.3, S.pale, { b: 0.04 }); rod(K, [x, h * 0.14, 0], [x, h * 0.78, 0], bar(0.12), S.bronze); } for (let i = 0; i <= n; i++) { const x = -w / 2 + i * s; slab(K, x, 0, d / 2, s * 0.24, h * 0.94, 0.7, S.stone, { b: 0.06 }); slab(K, x, 0, d / 2 + 0.2, s * 0.3, h * 0.42, 0.9, S.stone, { b: 0.1 }); } slab(K, 0, h * 0.94, 0, w + 0.5, h * 0.06, d + 0.8, S.pale, { b: 0.08 }); return K; }
export function statue(h = 3, hold = 0) { const K = new Kit(); pierOn(K, 0, 0, 0, h * 0.42, h * 0.3, h * 0.42, { ring: false }); const F = new Kit(); figure(F, h * 0.68, S.pale, hold); K.put(F, place(0, h * 0.34, 0)); return K; }
export function urn(h = 1) { const K = new Kit(); turned(K, [[h * 0.2, 0], [h * 0.2, h * 0.08], [h * 0.07, h * 0.16], [h * 0.08, h * 0.24], [h * 0.3, h * 0.5], [h * 0.32, h * 0.68], [h * 0.2, h * 0.8], [h * 0.27, h * 0.9], [h * 0.2, h * 0.92], [0, h * 0.86]], S.bronze, { n: 12 }); return K; }
export { pierOn, broken, taper, clockOn, archBar, pillar, panel, moved, glassOf, figure, arched, finial };
