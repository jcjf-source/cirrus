// The three great works at the end of the walk: the Twins' beam (hours.b), Noon Gate (hours.gate) and the solar armillary behind Meridian (hours.ruler).
import { Kit, place, M, tint, block, slab, courses, plate, turned, ball, sweep, arc, ringOf, plan, hoop, torus, rod, tube, bar, circle, cog, strip, scroll, hand, vine, sides, both, times, rich, disc, chain, PI, TAU, sin, cos } from './carve.js';
import { MOULD, collar, front, arched, niche, panel, plaque, column, finial, balustrade, baluster, bay, ragged } from './parts.js';
import { spike } from './street.js';

const { foot, cap, crown } = MOULD;
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);
// One ray of a sun: four-sided and sharp, or a flame. a: clockwise from straight up
export function ray(K, [x, y, z], r, l, w, a, m = M.gold, wavy = false) {
  const S = new Kit();
  if (wavy) tube(S, times(9, (i) => { const t = i / 8; return [sin(t * 7.5) * w * 0.42 * (0.4 + t), r + t * l, 0]; }), [[w * 0.5, 0], [0, w * 0.28], [-w * 0.5, 0], [0, -w * 0.28]], m, { up: [0, 0, 1], size: (t) => Math.max(0.03, 1 - t * 0.97), ends: false });
  else turned(S, [[w * 0.34, r], [w * 0.62, r + l * 0.1], [w * 0.5, r + l * 0.2], [0.012, r + l]], m, { n: 4 });
  K.put(S, place(x, y, z, 0, [1, 1, 0.55], 0, -a));
}
const dome = (K, x, y, z, r) => { turned(K, [[r * 1.12, 0], [r * 1.12, r * 0.12], [r, r * 0.16], [r * 0.98, r * 0.42], [r * 0.8, r * 0.82], [r * 0.45, r * 1.12], [r * 0.12, r * 1.24]], M.brass, { n: 24, p: [x, y, z] }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; strip(K, [[r * 1.0, r * 0.16], [r * 0.99, r * 0.42], [r * 0.81, r * 0.82], [r * 0.46, r * 1.12]].map(([q, v]) => [x + sin(a) * q, y + v, z + cos(a) * q]), 0.09, 0.05, M.gold, [sin(a), 0, cos(a)]); } finial(K, x, y + r * 1.2, z, r * 1.35); };

/* ---------- 07: the beam of the Twins ---------- */
export const TWINS = { x: 8, y: 13.5, z: 1.45, k: 1.2 };
export function twinBeam() {
  const K = new Kit(), X = 13.6;
  both((s) => {
    const x = s * X;
    // the tower: 2.5 m square, in four stages, on a foundation of its own
    slab(K, x, -9, 0, 3.3, 9, 3.3, M.wall, { b: 0.08 }); collar(K, x, 0, 0, 2.6, 2.6, foot(0.7, 0.3), M.pale); slab(K, x, 0, 0, 2.6, 4.6, 2.6, M.ivory, { b: 0.03 }); panel(K, x, 0.95, 1.3, 1.7, 3.1, { t: 0.12 }); plaque(K, x, 2.6, 1.34, 1.9);
    collar(K, x, 4.4, 0, 2.6, 2.6, cap(0.22, 0.2), M.pale); collar(K, x, 4.62, 0, 2.6, 2.6, [[0, 0], [0.05, 0], [0.05, 0.34], [0, 0.34]], M.bronze); vine(K, x - 1.25, x + 1.25, 4.79, 1.37, 0.3, M.gold, 5); collar(K, x, 4.96, 0, 2.6, 2.6, cap(0.26, 0.24), M.pale);
    slab(K, x, 5.2, 0, 2.36, 4.4, 1.7, M.ivory); plate(K, [[x - 1.18, 5.2], [x + 1.18, 5.2], [x + 1.18, 9.6], [x - 1.18, 9.6]], 0.85, 1.2, M.ivory, { holes: [moved(arched(1.1, 3.1, sides(12, 7)), x, 5.75)], back: false }); niche(K, x, 5.75, 1.19, 1.08, 3.1, s > 0 ? 1 : 0); both((q) => column(K, x + q * 1.0, 5.22, 1.34, 4.1, 0.13));
    collar(K, x, 9.4, 0, 2.5, 2.6, cap(0.22, 0.2), M.pale); collar(K, x, 9.62, 0, 2.5, 2.6, [[0, 0], [0.05, 0], [0.05, 0.3], [0, 0.3]], M.bronze); vine(K, x - 1.2, x + 1.2, 9.77, 1.37, 0.26, M.gold, 5); collar(K, x, 9.92, 0, 2.5, 2.6, cap(0.26, 0.24), M.pale); slab(K, x, 9.5, 0, 2.5, 0.65, 2.5, M.ivory);
    // the lantern, open on every side
    for (const [w, r] of [[0, 0], [1, PI / 2]]) { const S = new Kit(); for (const z of [-1.1, 0.78]) plate(S, [[-1.1, 0], [1.1, 0], [1.1, 3.2], [-1.1, 3.2]], z, z + 0.32, M.ivory, { holes: [moved(arched(0.95, 2.35, sides(12, 7)), 0, 0.35)] }); K.put(S, place(x, 10.15, 0, r)); }
    collar(K, x, 13.2, 0, 2.3, 2.3, crown(0.42, 0.4), M.pale); slab(K, x, 13.2, 0, 2.3, 0.42, 2.3, M.ivory); dome(K, x, 13.62, 0, 1.02); for (const a of [-1, 1]) for (const b of [-1, 1]) spike(K, x + a * 1.12, 13.62, b * 1.12, 0.3, 1.15);
    // the buttress outside, a wheel on the tower's flank and the weight that drives it
    const B = new Kit(); plate(B, [[0, 0], [1.35, 0], [1.35, 2.2], [0.9, 2.5], [0, 3.6]], -0.8, 0.8, M.ivory, { b: 0.05 }); K.put(B, place(x + s * 1.3, 0, 0, s > 0 ? 0 : PI)); slab(K, x + s * 1.95, -8, 0, 1.7, 8.05, 2.0, M.wall); slab(K, x + s * 1.95, 2.16, 0, 1.4, 0.14, 1.9, M.pale);
    cog(K, 1.55, 30, 0.22, M.bronze, { p: [x + s * 1.1, 8.0, -1.55], back: true }); rod(K, [x + s * 1.1, 8, -1.6], [x + s * 1.1, 8, -0.6], 0.12, M.iron); chain(K, [x + s * 1.05, 4.9, 1.62], [x + s * 1.05, 9.3, 1.62], M.bronze, { r: 0.12 }); turned(K, [[0, -0.9], [0.26, -0.85], [0.3, -0.7], [0.3, -0.1], [0.22, 0], [0.08, 0.12], [0, 0.14]], M.steel, { n: 12, p: [x + s * 1.05, 4.75, 1.62] });
    // the arched girder, pierced all along, from the tower to the crown
    const at = (t, o = 0) => { const a = t * PI / 2, rx = 12.35 + o, ry = 5.1 + o; return [s * cos(a) * rx, 6.3 + sin(a) * ry]; }, n = 14, up = times(n + 1, (i) => at(i / n, 0.0)), dn = times(n + 1, (i) => at(i / n, -0.75));
    const holes = times(11, (i) => { const [a, b] = [at(((i + 0.75) / 11.5) * 0.93, -0.375)]; return circle(0.17, 8, a); });
    for (const z of [-0.62, 0.42]) { plate(K, [...up, ...[...dn].reverse()], z, z + 0.2, M.bronze, { holes, b: 0.03 }); for (const L of [up, dn]) tube(K, L.map(([a, b]) => [a, b, z + 0.1]), bar(0.34, 0.16), M.brass, { up: [0, 0, 1] }); }
    for (let i = 0; i < 6; i++) { const [a, b] = at(((i + 0.6) / 6.6) * 0.86, 0); const h = 11.95; if (b < h - 0.3) for (const z of [-0.5, 0.5]) { rod(K, [a, b, z], [a, h, z], bar(0.16, 0.12), M.brass); const c = at(((i + 1.6) / 6.6) * 0.86, 0); if (i < 5) rod(K, [a, h, z], [c[0], Math.min(c[1], h), z], bar(0.13, 0.1), M.bronze); } }
  });
  // the transom: two trussed frames with a floor of marble between them
  for (const z of [-0.72, 0.72]) { for (const [y, h] of [[11.95, 0.34], [13.35, 0.34]]) { block(K, [0, y, z], [24.9, h, 0.36], M.bronze, { b: 0.04 }); block(K, [0, y + (y > 12 ? 0.2 : -0.2), z], [24.9, 0.07, 0.46], M.gold, { b: 0.02 }); } const n = 18; for (let i = 0; i < n; i++) { const a = -12.4 + (i * 24.8) / n, b = a + 24.8 / n; rod(K, [a, 12.1, z], [b, 13.2, z], bar(0.13, 0.13), M.brass); rod(K, [a, 13.2, z], [b, 12.1, z], bar(0.13, 0.1), M.bronze); if (i) block(K, [a, 12.65, z], [0.16, 1.1, 0.24], M.bronze); } }
  slab(K, 0, 13.52, 0, 24.9, 0.1, 1.5, M.pale);
  // brackets for the two weights
  both((s) => { const x = s * TWINS.x; slab(K, x, 13.5, 0.75, 2.4, 0.34, 2.9, M.iron, { b: 0.05 }); for (const q of [-0.85, 0.85]) tube(K, [[x + q, 13.55, 1.9], [x + q, 13.0, 1.2], [x + q, 12.2, 0.9]], bar(0.2, 0.16), M.bronze, { up: [0, 1, 0] }); both((q) => chain(K, [x + q * 1.0, 13.45, 1.9], [x + q * 2.6, 12.0, 0.95], M.steel, { r: 0.1, sag: 0.35 })); });
  return K;
}
// What turns in the middle of it. Each: where, how large, how many teeth; their speeds follow from the teeth
export const TRAIN = [[0, 12.75, 0.0, 2.5, 48, 0], [-3.32, 12.75, 1.05, 1.0, 19, 0], [3.32, 12.75, 1.05, 1.0, 19, 0], [-5.05, 13.35, 0.98, 0.98, 18, 0], [5.05, 13.35, 0.98, 0.98, 18, 0]];
export const wheelOf = (r, teeth) => cog(new Kit(), r, teeth, 0.24, r > 2 ? M.bronze : M.brass, { spokes: r > 2 ? 8 : 6, back: true });
// a graduated ring, thin enough to see past: r 1
export function orbit(r, w, m = M.brass, scale = true) {
  const K = new Kit(), d = w * 0.42; hoop(K, r - w, r, d, m, { n: 72, b: w * 0.16 });
  for (const s of [1, -1]) { hoop(K, r - w * 0.72, r - w * 0.28, 0.012, M.enamel, { p: [0, 0, s * d], n: 60, b: 0.004 }); if (scale) for (let i = 0; i < 48; i++) { if (i % 4 && !rich()) continue; const a = (i / 48) * TAU, S = new Kit(); block(S, [r - w / 2, 0, s * (d + 0.012)], [i % 4 ? w * 0.4 : w * 0.7, i % 4 ? 0.03 : 0.07, 0.03], M.gold, { b: 0 }); K.put(S, place(0, 0, 0, 0, 1, 0, a)); } }
  return K;
}
export function sunBall(r) {
  const K = new Kit(); ball(K, [0, 0, 0], r, M.gold, 26);
  for (let i = 0; i < 6; i++) { const S = new Kit(); torus(S, r * 1.005, r * 0.018, M.bronze, { n: 36, k: 4 }); K.put(S, place(0, 0, 0, (i * PI) / 6)); } for (const v of [-0.55, 0, 0.55]) { const q = r * Math.sqrt(1 - v * v) * 1.005, S = new Kit(); torus(S, q, r * 0.018, M.bronze, { n: 36, k: 4 }); K.put(S, place(0, v * r, 0, 0, 1, PI / 2)); }
  return K;
}

/* ---------- 08: Noon Gate ---------- */
export const NOON = { hub: [0, 12.5, 0.2], clock: [11.5, 0.9, 2.05] };
export function noonGate(clock = true) {
  const K = new Kit(), n = sides(34, 20), E = (r, o = 0) => times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * (8 + o), 5 + sin(a) * (5 + o)]; });
  // the great arch: ten metres clear in the middle and sixteen across
  plate(K, [[-8.4, 11.4], [-8.4, 5], ...E(0, 0.4).slice(1, -1).reverse(), [8.4, 5], [8.4, 11.4]], -1.6, 1.6, M.ivory, { b: 0.03 });
  const F = (o) => E(0, o).map(([x, y], i) => { const a = (PI * i) / n, q = [cos(a) * 5, sin(a) * 8], l = Math.hypot(...q); return { o: [x, y, 0], x: [q[0] / l, q[1] / l, 0], y: [0, 0, 1] }; });
  sweep(K, F(0.3), [[-0.3, -1.85], [0.3, -1.85], [0.3, 1.85], [-0.12, 1.85], [-0.3, 1.7]], M.pale); sweep(K, F(0.75), [[-0.16, 1.6], [0.2, 1.6], [0.2, 1.74], [0.1, 1.9], [-0.16, 1.96]], M.brass); sweep(K, F(0.02), [[-0.04, 1.2], [0.05, 1.2], [0.05, 1.62], [-0.04, 1.6]], M.gold);
  for (let i = 0; i < 25; i++) { const a = (PI * (i + 0.5)) / 25, S = new Kit(); if (i === 12) continue; block(S, [0, 0, 1.87], [0.36, 0.42, 0.1], i % 2 ? M.brass : M.bronze, { b: 0.03 }); K.put(S, place(cos(a) * 8.3, 5 + sin(a) * 5.3, 0, 0, 1, 0, Math.atan2(sin(a) * 8, cos(a) * 5))); }
  both((s) => { const P = [[s * 8.0, 8.4], [s * 8.0, 11.0], [s * 3.0, 11.0], ...times(7, (i) => { const a = 0.98 - (i / 6) * 0.34; return [s * cos(a) * 9.35, 5 + sin(a) * 6.35]; })].filter(([x, y]) => Math.abs(x) <= 8 && y <= 11), c = [s * 6.6, 10.2]; plate(K, P, 1.58, 1.68, M.enamel, { back: false, edge: M.brass, b: 0.05 }); cog(K, 0.62, 20, 0.1, M.bronze, { p: [s * 7.2, 10.2, 1.74], spokes: 6 }); cog(K, 0.36, 13, 0.1, M.brass, { p: [s * 6.2, 10.45, 1.74], spokes: 5 }); scroll(K, [s * 5.4, 10.6, 1.7], 0.3, 1.3, s > 0 ? PI / 2 : PI / 2, M.gold, { s: s }); });
  // two towers, each seven metres wide
  both((s) => {
    const x = s * 11.5; slab(K, x, -9, 0, 7.2, 9.1, 5.4, M.wall, { b: 0.08 }); slab(K, x, 0, -0.4, 6.8, 10.2, 3.2, M.ivory, { b: 0.04 }); collar(K, x, 0, -0.2, 6.8, 3.7, foot(0.55, 0.2), M.pale);
    courses(K, [x, 0.4, -2.05], [6.8, 9.5, 0.2], M.wall, { long: 1.7, high: 0.75 });
    for (const q of [-2.62, 2.62]) { const c = x + q; slab(K, c, 0, 2.25, 1.5, 0.9 + 0.7, 2.1, M.ivory, { b: 0.03 }); collar(K, c, 0, 2.25, 1.5, 2.1, foot(0.4, 0.16), M.pale); collar(K, c, 1.4, 2.25, 1.5, 2.1, cap(0.24, 0.14), M.pale); panel(K, c, 0.52, 3.3, 1.0, 0.76, { t: 0.1 }); block(K, [c, 0.9, 3.34], [0.26, 0.26, 0.08], M.gold, { b: 0.03 }); column(K, c, 1.62, 2.5, 8.0, 0.42, { flutes: true }); slab(K, c, 1.6, 1.3, 1.0, 8, 0.4, M.pale); }
    slab(K, x, 0, 1.9, 3.7, NOON.clock[1] - 0.05, 2.1, M.pale, { b: 0.05 });
    panel(K, x, 1.4, 1.2, 3.3, 7.9, { head: true, t: 0.16, ground: M.enamel, m: M.brass, out: 0.12 }); if (!clock || s < 0) { plaque(K, x, 5.6, 1.24, 4.4); niche(K, x, 1.5, 1.5, 1.3, 2.9, 1); }
    // the entablature breaks forward over the columns
    const run = [[x - 3.5, -1.9], [x - 3.5, 3.05], [x - 1.75, 3.05], [x - 1.75, 1.7], [x + 1.75, 1.7], [x + 1.75, 3.05], [x + 3.5, 3.05], [x + 3.5, -1.9]];
    for (const [y, o, m] of [[9.62, cap(0.28, 0.12), M.pale], [9.9, [[0, 0], [0.05, 0], [0.05, 0.56], [0, 0.56]], M.bronze], [10.46, crown(0.5, 0.5), M.pale]]) sweep(K, plan(run, y), o, m, { hard: true });
    slab(K, x, 9.62, -0.15, 7, 1.34, 3.7, M.ivory, { b: 0.01 }); for (const q of [-2.62, 2.62]) { slab(K, x + q, 9.62, 2.35, 1.75, 1.34, 1.4, M.ivory, { b: 0.01 }); vine(K, x + q - 0.8, x + q + 0.8, 10.18, 3.12, 0.42, M.gold, 3); } vine(K, x - 1.7, x + 1.7, 10.18, 1.77, 0.42, M.gold, 6);
    // the attic, with its volute, and a wheel let into its shoulder
    slab(K, s * 9.6, 10.95, 0.2, 2.9, 2.9, 3.1, M.ivory, { b: 0.04 }); panel(K, s * 9.6, 11.3, 1.75, 2.0, 2.0, { t: 0.14 }); plaque(K, s * 9.6, 12.3, 1.8, 1.5); collar(K, s * 9.6, 13.6, 0.2, 2.9, 3.1, crown(0.36, 0.3), M.pale); slab(K, s * 9.6, 13.9, 0.2, 3.1, 0.24, 3.3, M.pale); spike(K, s * 9.6, 14.14, 0.2, 0.9, 2.4);
    const V = new Kit(); plate(V, [[0, 0], [2.7, 0], [2.7, 0.5], [2.3, 0.62], [1.5, 0.85], [0.9, 1.3], [0.55, 2.0], [0.5, 2.5], [0, 2.5]], -0.7, 0.7, M.pale, { b: 0.06 }); for (const z of [0.7]) { scroll(V, [2.42, 0.42, z], 0.42, 1.5, 0, M.gold, { w: 0.1 }); scroll(V, [0.62, 2.2, z], 0.3, 1.3, 0, M.gold, { w: 0.08, s: -1 }); }
    for (let i = 0; i < V.pos.length; i += 3) if (s < 0) { V.pos[i] *= -1; V.nor[i] *= -1; } if (s < 0) for (let i = 0; i < V.idx.length; i += 3) [V.idx[i + 1], V.idx[i + 2]] = [V.idx[i + 2], V.idx[i + 1]];
    K.put(V, place(s * 11.05, 10.95, 0.6)); cog(K, 1.35, 28, 0.24, M.bronze, { p: [s * 12.9, 12.2, -0.5], spokes: 6, back: true }); for (const [q, z] of [[14.7, 1.2], [14.7, -1.4]]) spike(K, s * q, 10.96, z, 0.44, 1.7);
  });
  sweep(K, plan([[-8, 1.6], [8, 1.6]], 11.0), crown(0.42, 0.4), M.pale, { hard: true }); slab(K, 0, 11.0, -0.1, 16.4, 0.42, 3.3, M.ivory); plate(K, [[-0.75, 9.9], [0.75, 9.9], [1.05, 11.55], [-1.05, 11.55]], -1.9, 2.25, M.pale, { b: 0.07 }); plaque(K, 0, 10.75, 2.26, 1.4);
  // the half sun. Its rim has been cut through at noon, and the piece is gone
  const [hx, hy, hz] = NOON.hub, gap = 0.155, a0 = -0.06, a1 = PI / 2 - gap;
  both((s) => { const A = (r) => (s > 0 ? [a0, a1] : [PI - a1, PI - a0]);
    hoop(K, 5.1, 6.1, 0.55, M.brass, { p: [hx, hy, hz], a0: A()[0], a1: A()[1], n: 30, b: 0.08 }); hoop(K, 5.3, 5.9, 0.03, M.enamel, { p: [hx, hy, hz + 0.56], a0: A()[0], a1: A()[1], n: 26, b: 0.006 }); for (const r of [5.18, 6.02]) hoop(K, r - 0.05, r + 0.05, 0.06, M.gold, { p: [hx, hy, hz + 0.56], a0: A()[0], a1: A()[1], n: 26, b: 0.02 });
    hoop(K, 3.75, 4.15, 0.26, M.bronze, { p: [hx, hy, hz], a0: A()[0], a1: A()[1] + 0.06 * 0, n: 26, b: 0.05 }); hoop(K, 3.9, 4.0, 0.05, M.gold, { p: [hx, hy, hz + 0.27], a0: A()[0], a1: A()[1], n: 24, b: 0.01 });
    for (let i = 0; i < 6; i++) { const a = PI / 2 - s * (0.4 + i * 0.235), S = new Kit(); block(S, [5.6, 0, 0.6], [0.5, i % 2 ? 0.09 : 0.16, 0.06], M.gold, { b: 0.01 }); K.put(S, place(hx, hy, hz, 0, 1, 0, a)); }
    for (let i = 0; i < 8; i++) { const a = s * (0.27 + i * 0.185), big = i % 2 === 1; ray(K, [hx, hy, hz], 5.95, big ? 2.55 - (i % 4 === 3 ? 0.5 : 0) : 1.75, big ? 0.78 : 0.62, a, M.gold, !big); }
    for (const a of [0.42, 0.98, 1.42]) { const S = new Kit(); block(S, [0, 3.75, 0], [0.24, 2.9, 0.22], M.bronze, { b: 0.04 }); disc(S, 0.24, 0, 0.36, M.gold, { n: 12, p: [0, 4.6, 0] }); K.put(S, place(hx, hy, hz, 0, 1, 0, -s * a)); }
    // the cut itself: bright metal, as sharp as on the day it was made
    const C = new Kit(); block(C, [5.6, 0, 0], [0.92, 0.03, 0.98], M.gold, { b: 0 }); K.put(C, place(hx, hy, hz, 0, 1, 0, PI / 2 - s * gap));
    // and what holds a broken crest up, from behind
    rod(K, [hx, hy, hz - 1.0], [s * 8.6, 7.4, -2.3], bar(0.6, 0.3), M.iron); for (let i = 1; i < 6; i++) { const t = i / 6; block(K, [hx + (s * 8.6 - hx) * t, hy + (7.4 - hy) * t, hz - 1.15 + (-1.3 - hz) * t], [0.34, 0.34, 0.34], M.steel, { b: 0.04 }); } });
  hoop(K, 1.75, 2.1, 0.3, M.brass, { p: [hx, hy, hz], n: 36, b: 0.05 }); for (let i = 0; i < 8; i++) ray(K, [hx, hy, hz], 0.6, 1.3, 0.3, (i / 8) * TAU + PI / 8, M.gold); turned(K, [[0.62, -1.2], [0.62, 0.5], [0.42, 0.7], [0.3, 1.0], [0, 1.05]], M.gold, { axis: 'z', n: 20, p: [hx, hy, hz] });
  for (const [l, w, a, z] of [[4.9, 0.36, -0.62, 0.86], [3.5, 0.44, 0.95, 0.74]]) { const S = new Kit(); hand(S, l, w, M.brass, { d: 0.14, eye: 0.68, tail: 0.3 }); K.put(S, place(hx, hy, hz + z, 0, 1, 0, -a)); }
  return K;
}

/* ---------- 09: the solar armillary ---------- */
export const SUN = [0, 12, 0], RINGS = [[7.75, 0.62], [6.5, 0.5], [5.2, 0.44], [3.9, 0.4]];
export function solarFrame() {
  const K = new Kit(), F = 2.4, [, cy] = SUN, r = 9.35, n = 48;
  // the round terrace, open at the front where the steps come up
  turned(K, [[8.6, -9], [8.6, -0.6], [8.9, -0.5], [8.9, -0.1], [8.3, 0.1], [8.15, 0.3], [8.15, 1.7], [8.3, 1.86], [8.5, 2.05], [8.5, 2.3], [8.4, F], [0, F]], M.ivory, { n: 56 }); turned(K, [[8.16, 1.36], [8.24, 1.38], [8.24, 1.62], [8.16, 1.64]], M.bronze, { n: 56 });
  for (const q of [1.02, 2.3, 4.0, 5.3]) turned(K, [[8.16, 0.42], [8.22, 0.44], [8.22, 1.26], [8.16, 1.28]], M.pale, { n: 6, arc: 0.5, from: q - 0.25 });
  for (let i = 0; i < 8; i++) slab(K, 0, -0.2, 6.4 + (7 - i) * 0.25, 4.6, 0.2 + ((i + 1) * F) / 8 - 0.0, 0.5, M.pale, { b: 0.03 }); both((s) => { slab(K, s * 2.55, -0.4, 7.3, 0.5, 2.9, 2.6, M.ivory); const S = new Kit(); balustrade(S, -1.1, 0.9, 0, 0, 0.95); K.put(S, place(s * 2.55, F + 0.02, 7.1, PI / 2)); turned(K, [[0.16, 0], [0.2, 0.08], [0.1, 0.18], [0.36, 0.5], [0.4, 0.6], [0.3, 0.6]], M.gold, { n: 12, p: [s * 2.55, F + 1.1, 8.15] }); });
  { const q = baluster(0.63), a0 = 0.42, a1 = 1.36, R = 8.1, m = sides(16, 9); both((s) => { for (let i = 0; i <= m; i++) { const a = s * (a0 + ((a1 - a0) * i) / m); K.put(q, place(sin(a) * R, F + 0.16, cos(a) * R, a)); } for (const [y, w, h] of [[F, 0.34, 0.16], [F + 0.79, 0.4, 0.16]]) turned(K, [[R - w / 2, y], [R + w / 2, y], [R + w / 2, y + h], [R - w / 2, y + h], [R - w / 2, y]], M.pale, { n: 14, arc: a1 - a0, from: s > 0 ? a0 : -a1 }); }); }
  // a dial inlaid in the terrace, seen through the rings
  for (const [a, b, m] of [[3.2, 3.32, M.gold], [3.32, 4.3, M.enamel], [4.3, 4.42, M.gold], [6.6, 6.7, M.gold]]) turned(K, [[b, F + 0.03], [a, F + 0.03]], m, { n: 48 }); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, S = new Kit(); block(S, [0, F + 0.04, i % 2 ? 3.8 : 5.0], [i % 2 ? 0.07 : 0.09, 0.03, i % 2 ? 0.8 : 3.0], M.gold, { b: 0 }); K.put(S, place(0, 0, 0, a)); }
  // the two legs and the arch between them
  both((s) => { const x = s * r;
    slab(K, x, -8, 0, 2.7, 10.4, 3.2, M.wall, { b: 0.08 }); slab(K, x, F, 0, 1.75, cy - F, 1.9, M.ivory, { b: 0.03 }); collar(K, x, F, 0, 1.75, 1.9, foot(0.7, 0.3), M.pale); collar(K, x, F + 1.7, 0, 1.75, 1.9, cap(0.24, 0.16), M.pale); panel(K, x, F + 0.8, 0.95, 1.1, 0.85, { t: 0.1 });
    plate(K, [[x - 0.88, F + 1.95], [x + 0.88, F + 1.95], [x + 0.88, F + 5.3], [x - 0.88, F + 5.3]], 0.94, 1.34, M.ivory, { holes: [moved(arched(0.95, 2.5, sides(12, 7)), x, F + 2.3)], back: false }); niche(K, x, F + 2.3, 1.33, 0.93, 2.5, s > 0 ? 1 : 0); panel(K, x, F + 5.6, 0.95, 1.1, 2.0, { t: 0.1, ground: M.enamel, m: M.brass }); plaque(K, x, F + 6.6, 0.98, 1.5);
    collar(K, x, cy - 1.75, 0, 1.75, 1.9, cap(0.26, 0.2), M.pale); collar(K, x, cy - 1.49, 0, 1.75, 1.9, [[0, 0], [0.06, 0], [0.06, 0.5], [0, 0.5]], M.bronze); vine(K, x - 0.85, x + 0.85, cy - 1.24, 1.02, 0.4, M.gold, 3); collar(K, x, cy - 0.99, 0, 1.75, 1.9, crown(0.5, 0.36), M.pale); slab(K, x, cy - 0.55, 0, 2.0, 0.6, 2.1, M.ivory);
    // the pin that the rings hang from
    rod(K, [s * (r - 0.8), cy, 0], [s * 7.6, cy, 0], 0.22, M.gold, 12); 
    cog(K, 2.15, 38, 0.3, M.bronze, { p: [s * 11.7, cy + 1.75, -0.75], spokes: 6, back: true }); cog(K, 1.45, 27, 0.26, M.brass, { p: [s * 11.05, cy + 5.15, -0.75], spokes: 6, back: true }); rod(K, [s * 11.7, cy + 1.75, -1.1], [s * 11.7, cy + 1.75, 0.2], 0.2, M.iron); rod(K, [s * 11.05, cy + 5.15, -1.1], [s * 8.8, cy + 5.15, -0.6], 0.16, M.iron);
    // a bay of the gallery beside it, and the end of the wall where the rest has fallen
    const B = bay({ attic: false, straps: false, back: false, depth: 12, holds: s > 0 ? 1 : 0 }), S = new Kit(); slab(S, 0, 9.74, -0.1, 8, 0.7, 1.7, M.ivory); K.put(B, place(s * 13.05, F, 0, 0, 0.7)); K.put(S, place(s * 13.05, F, 0, 0, 0.7)); balustrade(K, s * 13.05 - 2.4, s * 13.05 + 2.4, F + 7.3, 0.3, 0.8); slab(K, s * 13.4, -8, 0, 5.4, 7.2, 2.9, M.wall, { b: 0.06 }); slab(K, s * 13.4, -0.9, 0, 5.3, 3.3, 2.8, M.ivory, { b: 0.03 }); collar(K, s * 13.4, F - 0.34, 0, 5.3, 2.8, cap(0.34, 0.18), M.pale); collar(K, s * 13.4, -0.9, 0, 5.3, 2.8, foot(0.6, 0.2), M.pale); for (const q of [-1.3, 1.3]) panel(K, s * 13.4 + q, 0.0, 1.4, 2.1, 1.7, { t: 0.1 }); slab(K, s * 13.4, F - 0.24, 0, 5.6, 0.26, 3.1, M.pale); ragged(K, s * 15.75, F + 3.3, 0, 4.4, 1.1, s, M.ivory, s * 3); });
  // stone behind, brass before, a sun at the crown and its rays
  const v = 29; for (let i = 0; i < v; i++) { const a = (PI * i) / v + 0.003, b = (PI * (i + 1)) / v - 0.003; sweep(K, arc(r, a, b, 2, SUN), [[-0.8, -0.95], [0.8, -0.95], [0.85, -0.9], [0.85, 0.7], [0.8, 0.75], [-0.8, 0.75], [-0.85, 0.7], [-0.85, -0.9]], tint(M.ivory, 0.93 + 0.08 * ((i * 5) % 4) / 3)); }
  hoop(K, r - 0.7, r + 0.72, 0.12, M.brass, { p: [0, cy, 0.86], a0: 0, a1: PI, n: 48, b: 0.04 }); hoop(K, r - 0.36, r + 0.36, 0.02, M.enamel, { p: [0, cy, 0.985], a0: 0, a1: PI, n: 48, b: 0.005 }); for (const q of [-0.78, -0.42, 0.42, 0.78]) sweep(K, arc(r + q, 0, PI, n, [0, cy, 0.96]), bar(0.09, 0.14, 0.02), M.gold);
  for (let i = 0; i < 24; i++) { const a = (PI * (i + 0.5)) / 24, S = new Kit(); if (i % 2) block(S, [r, 0, 1.0], [0.56, 0.1, 0.05], M.gold, { b: 0.01 }); else plate(S, [[r - 0.28, 0], [r, -0.14], [r + 0.28, 0], [r, 0.14]], 0.98, 1.04, M.gold, { back: false, b: 0.02 }); K.put(S, place(0, cy, 0, 0, 1, 0, a)); }
  for (let i = -6; i <= 6; i++) { const big = i % 2 === 0; ray(K, [0, cy, 0], r + 0.7, big ? 2.5 + (i === 0 ? 0.85 : 0) - Math.abs(i) * 0.09 : 1.45, big ? 0.72 : 0.5, i * 0.175); }
  ball(K, [0, cy + r, 1.05], 0.5, M.gold, 18); for (let i = 0; i < 12; i++) ray(K, [0, cy + r, 1.0], 0.5, i % 2 ? 0.42 : 0.6, 0.2, (i / 12) * TAU, M.gold);
  // under the rings, the shaft that drives them; behind, the gantry it is mended from
  turned(K, [[1.5, F], [1.5, F + 0.2], [1.1, F + 0.35], [0.9, F + 0.8, M.brass], [0.5, F + 1.0, M.gold], [0.3, F + 1.2, M.brass], [0.26, cy - 7.75]], M.pale, { n: 24 }); turned(K, [[0.26, cy + 7.6], [0.34, cy + 8.0], [0.3, cy + 8.6]], M.gold, { n: 12 });
  for (const x of [-3, 3]) { rod(K, [x, F, -6.6], [x * 0.5, cy - 2.2, -6.9], bar(0.4, 0.4), M.iron); rod(K, [x, F, -6.6], [-x * 0.5, cy - 3, -6.9], bar(0.2, 0.2), M.steel); } slab(K, 0, cy - 2.3, -6.9, 4.6, 0.24, 1.6, M.iron); cog(K, 1.9, 34, 0.3, M.bronze, { p: [0, cy - 4.4, -6.2], back: true }); slab(K, 0, -4, -6.9, 8.4, F + 4.1, 2.2, M.wall);
  return K;
}
