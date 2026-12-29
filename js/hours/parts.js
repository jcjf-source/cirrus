// The three pieces that every stage of the Court of Hours is put together from (A, B and C of its modelling pack):
//   sector   15 degrees of the outside rim of the dial; two make an hour
//   bay      eight metres of the ivory gallery, repeated along x
//   yoke     a hanging weight: its hanger, and the arm and bob that swing under it
import { T, pbr } from '../gfx.js';
import { Kit, place, M, tint, block, slab, courses, plate, turned, ball, sweep, arc, ringOf, plan, hoop, torus, rod, tube, bar, circle, cog, strip, scroll, hand, chain, vine, rivets, sides, both, times, rich, disc, PI, TAU, sin, cos, hypot } from './carve.js';

/* ---------- mouldings: [out from the wall, up] ---------- */
const foot = (h, d) => [[0, 0], [d, 0], [d, h * 0.42], [d * 0.86, h * 0.48], [d * 0.86, h * 0.56], [d * 0.62, h * 0.66], [d * 0.36, h * 0.78], [d * 0.3, h], [0, h]];
const cap = (h, d) => [[0, 0], [d * 0.18, 0], [d * 0.24, h * 0.2], [d * 0.5, h * 0.34], [d * 0.58, h * 0.52], [d * 0.9, h * 0.62], [d, h * 0.7], [d, h * 0.94], [d * 0.92, h], [0, h]];
const crown = (h, d) => [[0, 0], [d * 0.2, 0], [d * 0.2, h * 0.14], [d * 0.42, h * 0.3], [d * 0.46, h * 0.44], [d * 0.84, h * 0.5], [d * 0.84, h * 0.72], [d, h * 0.86], [d, h], [0, h]];
export const MOULD = { foot, cap, crown };
// round a rectangular pier: its middle, its size, over y
export const collar = (K, x, y, z, w, d, outline, m, o) => sweep(K, plan([[x + w / 2, z - d / 2], [x - w / 2, z - d / 2], [x - w / 2, z + d / 2], [x + w / 2, z + d / 2]], y, true), outline, m, { closed: true, hard: true, ...o });
// the same with its back in a wall
export const front = (K, x, y, z, w, d, outline, m, o) => sweep(K, plan([[x - w / 2, z - d], [x - w / 2, z], [x + w / 2, z], [x + w / 2, z - d]], y), outline, m, { hard: true, ...o });

export const arched = (w, h, n = 8) => { const r = w / 2; return [[-r, 0], [r, 0], [r, h - r], ...times(n - 1, (i) => { const a = (PI * (i + 1)) / n; return [cos(a) * r, h - r + sin(a) * r]; }), [-r, h - r]]; };
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);

/* ---------- figures and small ornament ---------- */
// Somebody robed, who holds a book or an hourglass; seen from thirty metres
export function figure(K, h, m = M.pale, hold = 0) {
  const k = h / 1.8, S = new Kit();
  turned(S, [[0.3, 0], [0.31, 0.06], [0.25, 0.4], [0.2, 0.85], [0.185, 1.0], [0.22, 1.2], [0.24, 1.36], [0.17, 1.46], [0.07, 1.5], [0.06, 1.55]], m, { n: 14, ripple: 0.055 });
  ball(S, [0, 1.66, 0.01], 0.115, m, 10); turned(S, [[0.13, 1.6], [0.15, 1.7], [0.1, 1.79], [0, 1.82]], m, { n: 10, p: [0, 0, -0.03] });
  both((s) => { tube(S, [[s * 0.21, 1.36, 0.0], [s * 0.3, 1.12, 0.06], [s * 0.2, 1.0, 0.22], [s * 0.04, 1.08, 0.27]], 0.065, m, { n: 6, size: (t) => 1.2 - 0.4 * t }); });
  if (hold) turned(S, [[0.09, -0.12], [0.09, -0.09], [0.02, 0], [0.09, 0.09], [0.09, 0.12]], M.gold, { n: 8, p: [0, 1.1, 0.32] }); else block(S, [0, 1.12, 0.29], [0.26, 0.2, 0.05], tint(m, 0.9), { b: 0.015 });
  K.put(S, place(0, 0, 0, 0, k));
  return K;
}
// A round-headed niche in a pier's face, with somebody in it
export function niche(K, x, y, z, w, h, hold) {
  plate(K, moved(arched(w + 0.24, h + 0.22, sides(10, 6)), x, y - 0.1), z, z + 0.07, M.pale, { holes: [moved(arched(w, h, sides(10, 6)), x, y + 0.0001)], back: false });
  slab(K, x, y - 0.12, z + 0.06, w + 0.3, 0.14, 0.2, M.pale, { b: 0.03 });
  const F = new Kit(); figure(F, h * 0.84, M.pale, hold); K.put(F, place(x, y + 0.02, z - w * 0.24, 0, 1));
}
// A leaf-shaped plaque of scrolls
export function plaque(K, x, y, z, h, m = M.brass) {
  const w = h * 0.2;
  both((s) => { scroll(K, [x + s * 0.01, y + h * 0.08, z], h * 0.16, 1.2, s > 0 ? PI : 0, m, { s: -s, w: h * 0.05, d: 0.05 }); scroll(K, [x + s * 0.01, y - h * 0.12, z], h * 0.12, 1.1, s > 0 ? PI : 0, m, { s, w: h * 0.045, d: 0.05 }); });
  plate(K, [[x, y + h * 0.5], [x - w * 0.42, y + h * 0.3], [x - w * 0.2, y - h * 0.1], [x, y - h * 0.5], [x + w * 0.2, y - h * 0.1], [x + w * 0.42, y + h * 0.3]], z, z + 0.05, m, { back: false, b: 0.02 });
  disc(K, w * 0.4, z + 0.06, 0.05, M.gold, { n: 10, p: [x, y + h * 0.02, z + 0.06] });
}
// A pier's sunk panel: a frame standing proud of a darker face
export function panel(K, x, y, z, w, h, { m = M.pale, ground = M.marble, t = 0.09, head = false, out = 0.05 } = {}) {
  const O = head ? arched(w, h, sides(10, 6)) : [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], I = head ? moved(arched(w - 2 * t, h - 2 * t, sides(10, 6)), 0, t) : [[-w / 2 + t, t], [w / 2 - t, t], [w / 2 - t, h - t], [-w / 2 + t, h - t]];
  plate(K, moved(O, x, y), z, z + out, m, { holes: [moved(I, x, y)], back: false, b: 0.022 });
  if (ground) plate(K, moved(I, x, y), z - 0.02, z + 0.012, ground, { back: false, b: 0.004 });
}
// A column with a swelling shaft, a gilt collar and a leafed capital. h: its whole height
export function column(K, x, y, z, h, r, { m = M.pale, flutes = false, g = M.brass, leaf = M.gold } = {}) {
  const c = r * 2.3, b = r * 1.1, q = [x, y, z];
  slab(K, x, y, z, r * 2.9, b * 0.36, r * 2.9, m, { b: 0.02 });
  turned(K, [[r * 1.4, b * 0.36], [r * 1.42, b * 0.5], [r * 1.3, b * 0.62, g], [r * 1.12, b * 0.7, g], [r * 1.2, b * 0.85, g], [r * 1.1, b, g], [r, b * 1.12]], m, { n: 14, p: q });
  turned(K, [[r, b * 1.12], [r * 1.03, h * 0.36], [r * 0.86, h - c - 0.05]], m, { n: flutes ? 28 : 14, ripple: flutes ? 0.035 : 0, p: q });
  turned(K, [[r * 0.98, h - c - 0.08], [r * 1.08, h - c - 0.04], [r * 0.98, h - c]], g, { n: 14, p: q });
  turned(K, [[r * 0.9, h - c], [r * 1.0, h - c * 0.55], [r * 1.5, h - c * 0.16], [r * 1.55, h - c * 0.12]], g, { n: 14, p: q });
  const n = sides(8, 6); // two rows of leaves, each curling outwards
  for (const [y0, l, k] of [[h - c, c * 0.5, 0], [h - c * 0.62, c * 0.5, 0.5]]) for (let i = 0; i < n; i++) { const a = ((i + k) / n) * TAU, P = [[r * 0.98, 0], [r * 1.18, l * 0.55], [r * 1.42, l * 0.95], [r * 1.62, l * 0.86]].map(([d, v]) => [x + sin(a) * d, y + y0 + v, z + cos(a) * d]); strip(K, P, r * 0.66, r * 0.16, k ? leaf : g, [sin(a), 0, cos(a)], (t) => 1.05 - 0.5 * t); }
  slab(K, x, y + h - c * 0.14, z, r * 3.1, c * 0.14, r * 3.1, m, { b: 0.02 });
}
export function finial(K, x, y, z, h, m = M.gold) {
  const r = h * 0.16;
  turned(K, [[r, 0], [r * 1.1, h * 0.04], [r * 0.5, h * 0.1], [r * 0.4, h * 0.16], [r, h * 0.26], [r * 1.05, h * 0.33], [r * 0.6, h * 0.44], [r * 0.24, h * 0.5], [r * 0.34, h * 0.55], [r * 0.16, h * 0.62], [0, h]], m, { n: 10, p: [x, y, z] });
}
export function baluster(h) {
  const K = new Kit(), r = h * 0.15;
  slab(K, 0, 0, 0, r * 1.9, h * 0.1, r * 1.9, M.pale, { b: 0 });
  turned(K, [[r * 0.62, h * 0.1], [r * 0.5, h * 0.18], [r, h * 0.4], [r * 0.42, h * 0.7], [r * 0.7, h * 0.88]], M.pale, { n: 7 });
  slab(K, 0, h * 0.9, 0, r * 1.8, h * 0.1, r * 1.8, M.pale, { b: 0 });
  return K;
}
// A balustrade along x between two places, standing on y
export function balustrade(K, x0, x1, y, z, h = 0.95, { m = M.pale, posts = true } = {}) {
  const w = x1 - x0, n = Math.max(1, Math.round(w / 0.4)), B = baluster(h * 0.66);
  slab(K, (x0 + x1) / 2, y, z, w, h * 0.17, 0.34, m, { b: 0.03 }); slab(K, (x0 + x1) / 2, y + h * 0.83, z, w, h * 0.17, 0.38, m, { b: 0.045 });
  for (let i = 0; i < n; i++) K.put(B, place(x0 + ((i + 0.5) / n) * w, y + h * 0.17, z));
  if (posts) for (const x of [x0, x1]) { slab(K, x, y, z, 0.42, h * 1.06, 0.44, m, { b: 0.03 }); slab(K, x, y + h * 1.06, z, 0.54, 0.1, 0.56, m, { b: 0.03 }); }
}

/* ---------- B: the gallery bay ---------- */
// 8 x 12 x 3 from the middle of its foot. Six metres open, eight high under the crown. Its ends at x = -4 and 4 meet the next bay.
// A bearing block for the yoke is let into the crown at (0, 8, 0).
export function bay({ depth = 12, back = true, holds = 0, head = true, straps = true, left = true, right = true, attic = true } = {}) {
  const K = new Kit(), Y = 5, r = 3, n = sides(26, 14), z = 0.72;
  both((s) => {
    if (s < 0 ? !left : !right) return;
    const X = s * 3.5;
    // the pier, its own foundation below the floor, its pedestal and its two tall panels
    slab(K, X, 0, 0, 1, Y, 1.62, M.ivory, { b: 0.02 });
    slab(K, X, -depth + 6, -0.1, 1.0, depth - 6, 1.9, M.wall, { b: 0.05 });
    const ends = (w, d, o, y, m) => sweep(K, plan(s > 0 ? [[X - w / 2, -d], [X - w / 2, d], [X + 0.5, d]] : [[X - 0.5, d], [X + w / 2, d], [X + w / 2, -d]], y), o, m, { hard: true });
    ends(1, 0.81, foot(0.46, 0.17), 0, M.pale); slab(K, X, 0.46, 0.04, 1.0, 0.86, 1.72, M.ivory, { b: 0.02 }); ends(1, 0.9, cap(0.17, 0.1), 1.3, M.pale);
    panel(K, X, 0.56, 0.9, 0.74, 0.68, { t: 0.07 });
    panel(K, X + s * 0.12, 1.62, 0.81, 0.66, 2.75, { head: true, t: 0.08 }); plaque(K, X + s * 0.12, 3.4, 0.83, 1.15);
    // the band at the springing, with its gilt frieze
    ends(1, 0.81, cap(0.17, 0.12), 4.5, M.pale); slab(K, X, 4.67, 0, 1.03, 0.36, 1.7, M.bronze, { b: 0.01 }); vine(K, X - 0.46, X + 0.46, 4.85, 0.87, 0.3, M.gold, 2); ends(1, 0.83, cap(0.22, 0.2), 5.02, M.pale);
    // the corner column, just clear of the way through
    column(K, s * 3.17, 1.47, 0.93, 3.05, 0.125); slab(K, s * 3.17, 1.34, 0.93, 0.34, 0.14, 0.34, M.pale, { b: 0.02 });
    // the pier above, with somebody in it
    slab(K, X, 5.2, -0.2, 1, 3.72, 1.1, M.ivory, { b: 0.02 }); plate(K, [[X - 0.5, 5.2], [X + 0.5, 5.2], [X + 0.5, 8.95], [X - 0.5, 8.95]], 0.3, 0.75, M.ivory, { holes: [moved(arched(0.58, 1.96, sides(10, 6)), X + s * 0.1, 5.55)], back: false }); niche(K, X + s * 0.1, 5.55, 0.74, 0.56, 1.95, holds); panel(K, X + s * 0.12, 7.72, 0.74, 0.62, 0.86, { t: 0.07 });
    // the bronze strap that ties the cornice down
    if (straps) tube(K, [[s * 4, 9.72, 1.3], [s * 4, 9.6, 1.36], [s * 4, 9.0, 1.12], [s * 4, 8.5, 0.92], [s * 4, 8.2, 0.88]], bar(0.24, 0.08, 0.015), M.bronze, { up: [0, 0, 1] }); if (straps) for (const [y, q] of [[9.62, 1.36], [8.3, 0.88]]) block(K, [s * 4, y, q], [0.36, 0.26, 0.16], M.brass, { b: 0.04 });
    if (attic) { slab(K, X, 9.72, -0.05, 1, 1.9, 1.5, M.ivory, { b: 0.02 }); panel(K, X, 9.98, 0.7, 0.72, 1.32, { t: 0.09 }); ends(1, 0.74, cap(0.3, 0.16), 11.55, M.pale); slab(K, X, 11.85, -0.05, 1.04, 0.15, 1.62, M.pale, { b: 0.04 }); }
  });
  // the wall over the arch: a face of ivory cut to the curve, and the ring of the arch itself, stone by stone
  const open = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * (r + 0.3), Y + sin(a) * (r + 0.3)]; });
  for (const [q0, q1, bk] of [[-0.62, 0.62, true]]) plate(K, [[-3.02, 9.02], [-3.02, 6.0], ...open.filter(([x, y]) => y > 6.0 && Math.abs(x) < 3.02).reverse(), [3.02, 6.0], [3.02, 9.02]], q0, q1, M.ivory, { back: bk, b: 0.02 });
  const v = 17;
  for (let i = 0; i < v; i++) if (i !== 8) { const g = 0.0035, a0 = (PI * i) / v + g, a1 = (PI * (i + 1)) / v - g; sweep(K, arc(r + 0.25, a0, a1, sides(3, 2), [0, Y, 0]), [[-0.25, -0.76], [0.23, -0.76], [0.25, -0.74], [0.25, 0.74], [0.23, 0.76], [-0.22, 0.76], [-0.25, 0.73]], tint(M.ivory, 0.94 + 0.09 * ((i * 7) % 5) / 4)); }
  sweep(K, arc(r + 0.53, 0.06, PI - 0.06, n, [0, Y, 0.62]), [[-0.05, 0], [0.09, 0], [0.09, 0.1], [0.05, 0.2], [-0.05, 0.22]], M.pale);
  sweep(K, arc(r + 0.12, 0, PI, n, [0, Y, 0.76]), [[-0.05, 0], [0.03, 0], [0.02, 0.05], [-0.04, 0.05]], M.brass);
  plate(K, [[-0.27, 7.92], [0.27, 7.92], [0.4, 9.0], [-0.4, 9.0]], -0.86, 1.0, M.pale, { b: 0.04 }); plaque(K, 0, 8.5, 1.0, 0.8);
  // spandrels: slate let into the wall, wheels at work in front of it
  both((s) => {
    const c = times(9, (i) => { const a = 0.93 - (i / 8) * 0.62; return [s * cos(a) * 3.72, Y + sin(a) * 3.72]; }), P = [[s * 2.98, 8.72], [s * 2.22 - s * 0.72, 8.72], ...c.filter((q) => Math.abs(q[0]) < 2.98 && q[1] < 8.7)], G = [[P.reduce((a, q) => a + q[0], 0) / P.length, P.reduce((a, q) => a + q[1], 0) / P.length]][0], I = P.map((q) => [q[0] + (G[0] - q[0]) * 0.13, q[1] + (G[1] - q[1]) * 0.13]);
    plate(K, P, 0.62, 0.7, M.brass, { holes: [I], back: false, b: 0.015 }); plate(K, I, 0.6, 0.63, M.slate, { back: false, b: 0.002 });
    cog(K, 0.42, 16, 0.07, M.bronze, { p: [s * 2.52, 8.22, 0.7], spokes: 5 }); cog(K, 0.25, 10, 0.06, M.brass, { p: [s * 1.97, 8.43, 0.69], spokes: 4, turn: 0.2 }); cog(K, 0.2, 9, 0.06, M.brass, { p: [s * 2.76, 7.68, 0.69], spokes: 4 });
  });
  // the cornice, its dentils, and the arcade of slate windows over it
  const run = [[-4, 0.72], [4, 0.72]];
  sweep(K, plan(run, 9.0), [[0, 0], [0.1, 0], [0.1, 0.1], [0.16, 0.16], [0.16, 0.24], [-0.6, 0.24], [-0.6, 0]], M.pale, { hard: true });
  slab(K, 0, 9.2, -0.08, 8, 0.3, 1.66, M.ivory, { b: 0.01 }); const nd = rich() ? 26 : 16;
  for (let i = 0; i < nd; i++) block(K, [-4 + ((i + 0.5) * 8) / nd, 9.34, 0.84], [4.4 / nd, 0.2, 0.2], M.pale, { b: 0.015 });
  sweep(K, plan(run, 9.46), crown(0.28, 0.62), M.pale, { hard: true }); slab(K, 0, 9.46, -0.2, 8, 0.27, 1.86, M.ivory, { b: 0.01 });
  if (attic) {
    slab(K, 0, 9.7, -0.18, 6.02, 1.86, 0.5, M.slate, { b: 0.01 });
    for (let i = 0; i < 6; i++) { const x = -2.5 + i, H = moved(arched(0.62, 1.3, sides(8, 5)), x, 9.98); plate(K, [[x - 0.5, 9.72], [x + 0.5, 9.72], [x + 0.5, 11.56], [x - 0.5, 11.56]], 0.07, 0.42, M.ivory, { holes: [H], back: false, b: 0.03 }); if (rich()) block(K, [x, 11.38, 0.44], [0.13, 0.24, 0.1], M.pale); }
    for (let i = 0; i < 5; i++) turned(K, [[0.1, 9.98], [0.075, 10.05], [0.07, 10.86], [0.12, 10.98]], M.pale, { n: 8, p: [-2 + i, 0, 0.45] });
    sweep(K, plan([[-3, 0.42], [3, 0.42]], 11.56), cap(0.29, 0.2), M.pale, { hard: true }); slab(K, 0, 11.56, -0.05, 6.02, 0.28, 0.94, M.pale, { b: 0.02 });
  }
  if (head) { // the bearing that carries a weight, and its crank over the crown
    slab(K, 0, 8.0, 0, 1.5, 0.22, 1.2, M.iron, { b: 0.03 }); block(K, [0, 10.62, 0.56], [0.62, 1.05, 0.12], M.bronze, { b: 0.03 }); rivets(K, [[-0.22, 10.2, 0.62], [0.22, 10.2, 0.62], [-0.22, 11.04, 0.62], [0.22, 11.04, 0.62]], 0.05, M.gold);
    tube(K, [[0, 10.95, 0.62], [0, 11.08, 0.86], [0, 10.8, 1.06], [0, 10.2, 1.12], [0, 9.8, 1.2], [0, 9.3, 1.36], [0, 9.05, 1.3]], bar(0.22, 0.13, 0.02), M.bronze, { up: [0, 0, 1] }); turned(K, [[0.24, -0.2], [0.24, 0.1], [0.2, 0.13], [0.2, 0.1], [0.1, 0.1], [0.1, 0.2], [0, 0.2]], M.brass, { axis: 'z', p: [0, 10.92, 0.86] });
  }
  if (back) { // the way the clockmakers go, behind and above
    slab(K, 0, 9.05, -1.06, 8, 0.26, 0.9, M.old, { b: 0.03 }); courses(K, [0, 9.31, -1.36], [8, 1.1, 0.26], M.wall, { long: 1.3, high: 0.55 }); slab(K, 0, 10.41, -1.36, 8, 0.14, 0.4, M.pale, { b: 0.03 });
    for (const x of [-2.6, 2.6]) { tube(K, [[x, 8.1, -0.7], [x, 8.5, -0.82], [x, 8.85, -1.05], [x, 9.0, -1.42]], bar(0.2, 0.1), M.bronze, { up: [0, 1, 0] }); rod(K, [x, 9.05, -0.8], [x, 8.0, -0.72], bar(0.24, 0.1), M.bronze); }
  }
  return K;
}

/* ---------- C: the weight ---------- */
// Hangs from its top, 0.8 m above the pin. The bob is five metres under the pin, a metre in radius, and the whole of it swings through 0.48 rad either way.
export const PIN = 0.8, SWING = 0.48;
export function hanger() {
  const K = new Kit();
  slab(K, 0, -0.16, 0, 1.6, 0.16, 1.0, M.iron, { b: 0.03 }); slab(K, 0, -0.2, 0, 0.7, 0.26, 1.06, M.iron, { b: 0.03 }); rivets(K, [], 0, M.gold);
  both((s) => { // two cheeks with the pin through them
    plate(K, [[-0.36, -0.16], [-0.3, -0.42], [-0.17, -0.6], ...times(9, (i) => { const a = PI + 0.5 + (i / 8) * (PI - 1); return [cos(a) * 0.25, -PIN + sin(a) * 0.25]; }), [0.17, -0.6], [0.3, -0.42], [0.36, -0.16]], s * 0.3 - 0.055, s * 0.3 + 0.055, M.iron, { b: 0.02 });
    turned(K, [[0.17, 0.0], [0.17, 0.12], [0.12, 0.17], [0, 0.18]], M.gold, { axis: 'z', n: 14, p: [0, -PIN, s > 0 ? 0.36 : -0.54] });
    for (const x of [-0.62, 0.62]) turned(K, [[0.06, 0], [0.06, 0.05], [0, 0.06]], M.steel, { n: 6, p: [x, -0.0, s * 0.34] });
  });
  rod(K, [0, -PIN, -0.4], [0, -PIN, 0.4], 0.1, M.steel, 10);
  return K;
}
// its own origin is the pin
export function weight(k = 1) {
  const K = new Kit(), L = 5;
  both((s) => { turned(K, [[0.2, -0.05], [0.2, 0.05]], M.brass, { axis: 'z', p: [0, 0, s * 0.16], n: 14 }); disc(K, 0.2, s * 0.16, 0.12, M.brass, { p: [0, 0, s * 0.16] }); });
  // the fork, the tapering arm between its two bright edges, and the straps across it
  plate(K, [[-0.3, 0.02], [-0.16, 0.12], [0.16, 0.12], [0.3, 0.02], [0.26, -0.42], [0.13, -0.66], [0.13, -0.95], [-0.13, -0.95], [-0.13, -0.66], [-0.26, -0.42]], -0.1, 0.1, M.iron, { holes: [circle(0.12, 10)] });
  const y0 = -0.78, y1 = -3.72, w0 = 0.15, w1 = 0.27;
  plate(K, [[-w0, y0], [-w1, y1], [w1, y1], [w0, y0]], -0.085, 0.085, M.iron, { b: 0.02 });
  both((s) => plate(K, [[s * w0, y0], [s * w1, y1], [s * (w1 + 0.075), y1], [s * (w0 + 0.06), y0]], -0.13, 0.13, M.brass, { b: 0.025 }));
  for (const [y, w] of [[-1.02, 0.52], [-3.62, 0.76]]) { block(K, [0, y, 0], [w, 0.2, 0.36], M.brass, { b: 0.035 }); both((s) => { rivets(K, [[-w * 0.36, y, 0.18], [w * 0.36, y, 0.18]].map((p) => [p[0], p[1], p[2]]), 0.035, M.gold); plate(K, [[-0.1, y], [0.1, y], [0.1, y + s * 0.18], [0, y + s * 0.3], [-0.1, y + s * 0.18]], 0.1, 0.17, M.bronze, { back: false }); }); }
  both((s) => tube(K, [[s * 0.2, -3.66, 0], [s * 0.24, -3.85, 0], [s * 0.42, -4.1, 0], [s * 0.62, -4.2, 0]], bar(0.16, 0.1), M.iron, { up: [0, 0, 1] }));
  // the bob: two hoops, a rosette of twelve petals sawn between them, and its boss
  const S = new Kit(), pet = (r0, r1, w, n) => { const o = [], j = sides(10, 6); for (let i = 0; i <= j; i++) { const a = -PI / 2 + (i / j) * PI; o.push([r1 - w + cos(a) * w, sin(a) * w]); } o.push([r0, w * 0.18], [r0, -w * 0.18]); return o; };
  plate(S, circle(0.82, sides(48, 24)), -0.07, 0.07, M.bronze, { holes: times(12, (i) => { const a = (i / 12) * TAU, c = cos(a), q = sin(a); return pet(0.27, 0.7, 0.13, 12).map(([x, y]) => [x * c - y * q, x * q + y * c]); }), b: 0.02, edge: M.brass });
  hoop(S, 0.72, 1.0, 0.2, M.bronze, { n: 48, b: 0.06 }); both((s) => { torus(S, 0.98, 0.035, M.gold, { p: [0, 0, s * 0.15], n: 44, k: 5 }); torus(S, 0.74, 0.03, M.gold, { p: [0, 0, s * 0.2], n: 40, k: 5 }); rivets(S, circle(0.86, 12).map(([x, y]) => [x, y, s * 0.2]), 0.035, M.gold); });
  turned(S, [[0, -0.34], [0.1, -0.34], [0.16, -0.26], [0.29, -0.2], [0.29, 0.2], [0.16, 0.26], [0.1, 0.34], [0, 0.35]], M.brass, { axis: 'z', n: 18 }); both((s) => turned(S, [[0.1, 0], [0.12, 0.05], [0.06, 0.09], [0.07, 0.14], [0, 0.17]], M.gold, { axis: 'x', n: 8, p: [s > 0 ? 0.98 : -1.15, 0, 0] }));
  K.put(S, place(0, -L, 0)); slab(K, 0, -4.12, 0, 0.34, 0.5, 0.22, M.bronze, { b: 0.03 });
  turned(K, [[0.13, 0], [0.13, -0.08], [0.07, -0.14], [0.11, -0.22], [0.08, -0.3], [0, -0.56]].reverse(), M.gold, { n: 10, p: [0, -L - 0.99, 0] });
  return K;
}

/* ---------- A: fifteen degrees of the rim ---------- */
// Between 19 and 22 metres from the middle of the dial. Its origin is the middle of the upper inner edge; the middle of the dial lies at z = +19, so out is -z.
// flush: without the coping, where a road leaves. cut: which of its ends has been sawn off and shows what is inside
export const RIM = [19, 22];
export function sector({ flush = false, cut = 0, turn = PI / 12 } = {}) {
  const K = new Kit(), h = turn / 2, n = sides(6, 3), F = (r, a0 = -h, a1 = h, k = n) => times(k + 1, (i) => { const a = a0 + ((a1 - a0) * i) / k; return { o: [sin(a) * r, 0, RIM[0] - cos(a) * r], x: [sin(a), 0, -cos(a)], y: [0, 1, 0] }; }),
    band = (r0, r1, y, m, t = 0.05, a0 = -h, a1 = h) => sweep(K, F((r0 + r1) / 2, a0, a1), [[(r0 - r1) / 2, y - t], [(r1 - r0) / 2, y - t], [(r1 - r0) / 2, y - 0.012], [(r1 - r0) / 2 - 0.012, y], [(r0 - r1) / 2 + 0.012, y], [(r0 - r1) / 2, y - 0.012]], m, { ends: true });
  // the slab: marble between two bands of enamel, each held in brass
  const end = flush ? 22 : 21.45;
  sweep(K, F(19), [[-0.06, -0.34], [2.99, -0.34], [2.99, -0.06], [0, -0.06], [-0.1, -0.1], [-0.12, -0.2], [-0.06, -0.26]], M.ivory);
  band(19.0, 19.34, 0, M.pale, 0.1); band(19.34, 19.4, 0.012, M.gold, 0.08); band(19.4, 19.84, 0, M.enamel, 0.08); band(19.84, 19.9, 0.012, M.gold, 0.08);
  band(19.9, 20.72, 0, M.marble, 0.08, -h, -0.002); band(19.9, 20.72, 0, M.marble, 0.08, 0.002, h); band(20.72, 20.78, 0.012, M.gold, 0.08); band(20.78, 21.3, 0, M.enamel, 0.08); band(21.3, 21.36, 0.012, M.gold, 0.08); band(21.36, end, 0, M.pale, 0.1);
  // the hour is cut right across, the minutes only a little way
  const tick = (a, r0, r1, w) => { const q = (r0 + r1) / 2, S = new Kit(); block(S, [0, 0, 0], [w, 0.06, r1 - r0], M.gold, { b: 0.01 }); K.put(S, place(sin(a) * q, -0.008, RIM[0] - cos(a) * q, -a)); };
  tick(0, 19.4, 21.33, 0.09); for (const k of [-1.25, -0.25 - 0.0, 0.75].concat([1.25]).filter((k) => Math.abs(k * PI / 30) < h && Math.abs(k) > 0.3)) { tick((k * PI) / 30, 20.8, 21.3, 0.05); tick((k * PI) / 30, 19.42, 19.82, 0.04); tick((k * PI) / 30, 20.4, 20.72, 0.045); }
  if (!flush) { sweep(K, F(21.72), [[-0.24, -0.02], [-0.18, 0.05], [-0.16, 0.3], [-0.24, 0.36], [-0.27, 0.42], [-0.27, 0.52], [-0.24, 0.55], [0.24, 0.55], [0.27, 0.52], [0.27, -0.2], [-0.24, -0.2]], M.pale); sweep(K, F(21.54, -0.002, 0.002, 1), [[-0.02, 0.0], [0.0, 0.0], [0.0, 0.5], [-0.02, 0.5]], M.old, { ends: false }); }
  // under it: a moulded string, a panelled drum, a wheel half sunk in each panel and iron clamps that hold the whole to the rock
  sweep(K, F(19.1), [[0, -0.34], [0.5, -0.34], [0.5, -0.6], [0.16, -0.6], [0.1, -0.5], [0, -0.44]], M.pale); sweep(K, F(19.3), [[0, -0.6], [0.5, -0.6], [0.5, -1.5], [0, -1.5]], M.marble);
  sweep(K, F(19.2), [[0, -1.44], [0.6, -1.44], [0.6, -1.85], [-0.08, -1.85], [-0.08, -1.66], [0.02, -1.58]], M.pale); sweep(K, F(19.27), [[-0.02, -1.42], [0.06, -1.42], [0.06, -1.34], [-0.02, -1.34]], M.brass, { ends: false });
  const nt = rich() ? 26 : 0; for (let i = 0; i < nt; i++) { const a = -h + ((i + 0.5) / nt) * 2 * h, S = new Kit(); block(S, [0, 0, 0], [0.09, 0.12, 0.1], M.brass, { b: 0.012 }); K.put(S, place(sin(a) * 19.24, -0.66, RIM[0] - cos(a) * 19.24, -a)); }
  for (const a of [-h / 2, h / 2]) { const S = new Kit(); cog(S, 0.46, 18, 0.08, M.bronze, { spokes: 6 }); K.put(S, place(sin(a) * 19.24, -0.8, RIM[0] - cos(a) * 19.24, -a)); }
  for (const a of [-h * 0.86, 0, h * 0.86]) { const S = new Kit(); tube(S, [[0, -0.02, 0.1], [0, -0.1, 0.16], [0, -0.5, 0.14], [0, -0.75, 0.02], [0, -1.2, -0.12], [0, -1.55, 0.02], [0, -1.8, 0.14]], bar(0.17, 0.08), M.iron, { up: [0, 0, 1] }); block(S, [0, -0.26, 0.16], [0.26, 0.4, 0.14], M.brass, { b: 0.03 }); block(S, [0, -1.72, 0.13], [0.2, 0.22, 0.1], M.iron, { b: 0.02 }); K.put(S, place(sin(a) * 19, 0, RIM[0] - cos(a) * 19, -a)); }
  // the vault behind it, and what a sawn end shows
  sweep(K, F(20), [[0, -0.34], [1.9, -0.34], [1.6, -0.62], [0.95, -0.85], [0.4, -1.4], [0.2, -1.85], [-0.2, -1.85], [-0.2, -0.34]], M.wall);
  if (cut) { const a = cut * h, S = new Kit(); cog(S, 0.36, 14, 0.12, M.brass, { p: [0.75, -0.62, 0] }); cog(S, 0.26, 11, 0.12, M.bronze, { p: [0.2, -0.95, 0], turn: 0.1 }); block(S, [0.55, -0.66, -0.02], [1.6, 0.7, 0.06], M.slate); K.put(S, place(sin(a) * 19.5, 0, RIM[0] - cos(a) * 19.5, (cut > 0 ? PI / 2 : PI / 2) - a)); }
  return K;
}

/* ---------- faces of clocks ---------- */
// Batons and no numerals, for the game writes its own. r: to the outside of its frame
export function face(K, r, [x, y, z] = [0, 0, 0], { hands = [0.9, 2.3], ground = M.pale, heart = M.enamel, frame = M.brass, missing = -1 } = {}) {
  const S = new Kit(), n = sides(32, 20);
  hoop(S, r * 0.87, r, r * 0.09, frame, { n, b: r * 0.03 }); torus(S, r * 0.985, r * 0.022, M.gold, { p: [0, 0, r * 0.08], n, k: 4 }); disc(S, r * 0.88, 0, r * 0.06, ground, { n, p: [0, 0, 0] });
  hoop(S, r * 0.5, r * 0.54, r * 0.045, M.gold, { n: 24, b: 0.01 }); disc(S, r * 0.5, 0, r * 0.075, heart, { n: 24, p: [0, 0, 0] });
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, big = i % 5 === 0; if (big ? i / 5 === missing : !rich()) continue; const l = big ? r * 0.2 : r * 0.05, q = new Kit(); block(q, [0, 0, 0], [big ? r * (i % 15 ? 0.05 : 0.085) : r * 0.016, l, 0.03], big ? M.slate : M.bronze, { b: 0 }); S.put(q, place(sin(a) * (r * 0.83 - l / 2), cos(a) * (r * 0.83 - l / 2), r * 0.035, 0, 1, 0, -a)); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; strip(S, [[sin(a) * r * 0.12, cos(a) * r * 0.12, r * 0.04], [sin(a) * r * 0.46, cos(a) * r * 0.46, r * 0.04]], r * 0.05, r * 0.02, M.brass, [0, 0, 1], (t) => 1.1 - 0.8 * t); }
  if (hands) for (const [i, a] of hands.entries()) { const H = new Kit(); hand(H, r * (i ? 0.8 : 0.56), r * (i ? 0.06 : 0.085), i ? M.gold : M.brass, { d: r * 0.05 }); S.put(H, place(0, 0, r * (0.09 + i * 0.05), 0, 1, 0, -a)); }
  K.put(S, place(x, y, z));
}

/* ---------- hourglasses ---------- */
// Glass is thin, and shows mostly by what it catches
let pane;
export function glassMat() {
  if (pane) return pane;
  pane = pbr({ transparent: true, opacity: 0.26, roughness: 0.16, metalness: 0.35, depthWrite: false, side: T.DoubleSide }, 'soft');
  pane.userData.keep = true;
  return pane;
}
const AIR = { c: [new T.Color(0x9fb8c4), new T.Color(0xe6f1f2)], band: 'plain', across: 6 };
// h: over all. level: how much is left to run, 0..1. Two kits: what is solid, and the glass
export function hourglass(h, level = 0.6, { posts = 4, broken = false } = {}) {
  const K = new Kit(), G = new Kit(), R = h * 0.27, y0 = h * 0.1, y1 = h * 0.9, mid = h / 2, r = R * 0.78, n = sides(28, 14);
  for (const [y, s] of [[0, 1], [h, -1]]) { turned(K, s > 0 ? [[R * 1.16, 0], [R * 1.16, h * 0.022], [R * 1.05, h * 0.034], [R * 1.05, h * 0.05], [R * 1.12, h * 0.06], [R, h * 0.08], [R * 0.7, h * 0.1], [0, h * 0.1]] : [[0, -h * 0.1], [R * 0.7, -h * 0.1], [R, -h * 0.08], [R * 1.12, -h * 0.06], [R * 1.05, -h * 0.05], [R * 1.05, -h * 0.034], [R * 1.16, -h * 0.022], [R * 1.16, 0], [R * 0.9, h * 0.004], [0, h * 0.012]], M.bronze, { n, p: [0, y, 0] }); hoop2(K, R * 1.07, y + s * h * 0.042, h * 0.012); }
  for (let i = 0; i < posts; i++) { const a = PI / 4 + (i / posts) * TAU, x = sin(a) * R * 0.98, z = cos(a) * R * 0.98, q = h * 0.013; turned(K, [[q, y0 * 0.7], [q * 1.7, y0 * 1.2], [q, y0 * 1.7], [q * 0.9, h * 0.3], [q * 1.5, h * 0.36], [q * 1.1, h * 0.44], [q * 2, h * 0.5], [q * 1.1, h * 0.56], [q * 1.5, h * 0.64], [q * 0.9, h * 0.7], [q, h - y0 * 1.7], [q * 1.7, h - y0 * 1.2], [q, h - y0 * 0.7]], M.brass, { n: 8, p: [x, 0, z] }); }
  const wall = (t) => { const u = Math.abs(t * 2 - 1); return r * (0.09 + 0.91 * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, u / 0.62)) ** 2)) * (u > 0.62 ? Math.sqrt(1 - ((u - 0.62) / 0.5) ** 2) : 1)); }, at = (t) => y0 + (y1 - y0) * t;
  turned(G, times(sides(26, 16) + 1, (i) => { const t = (i / sides(26, 16)) * (broken ? 0.94 : 1); return [wall(t), at(t)]; }), AIR, { n, ...(broken && { arc: TAU * 0.8, from: 0.5 }) });
  // what has run through lies in a cone; what has not sinks in the middle
  const top = 0.55 + 0.33 * level, low = 0.05 + 0.33 * (1 - level), P = (a, b, k) => times(k + 1, (i) => { const t = a + ((b - a) * i) / k; return [wall(t) * 0.965, at(t)]; });
  if (level > 0.02) turned(K, [...P(0.5, top, 7), [wall(top) * 0.6, at(top) - h * 0.018], [0, at(top) - h * 0.045]], M.sand, { n: 18 });
  turned(K, [...P(0.005, low, 6), [wall(low) * 0.4, at(low) + h * 0.05], [0, at(low) + h * 0.075]], M.sand, { n: 18 });
  if (level > 0.02) rod(K, [0, at(low), 0], [0, mid, 0], h * 0.0035, M.sand, 5);
  return { K, G };
}
const hoop2 = (K, r, y, t) => turned(K, [[r, y - t], [r + t, y], [r, y + t]], M.gold, { n: 28 });
// Sand lying where it ran: a low heap, w by d, no higher than h
export function drift(K, x, z, w, d, h, seed = 1) {
  const n = sides(18, 10), S = new Kit(), f = (i) => 1 + 0.16 * sin(i * 1.9 + seed) + 0.1 * sin(i * 3.7 + seed * 2);
  turned(S, [[1, 0], [0.8, 0.16], [0.52, 0.52], [0.28, 0.84], [0.1, 0.98], [0, 1]], M.sand, { n });
  for (let i = 0; i < S.pos.length; i += 3) { const a = Math.atan2(S.pos[i], S.pos[i + 2]), k = f(a * 2.2 * 1) ; S.pos[i] *= k; S.pos[i + 2] *= k; }
  K.put(S, place(x, 0, z, seed, [w / 2, h, d / 2]));
}
// a flat slab cut to any plan: [x, z] corners
export const flag = (K, P, y0, y1, m, o) => { const S = new Kit(); plate(S, P.map(([x, z]) => [x, -z]), y0, y1, m, { back: false, ...o }); K.put(S, place(0, 0, 0, 0, 1, -PI / 2)); };
// Stones where a wall was broken off
export function ragged(K, x, y, z, h, d, s, m = M.ivory, seed = 1) { const n = Math.round(h / 0.62); for (let i = 0; i < n; i++) { const w = 0.35 + 0.55 * Math.abs(sin(i * 2.3 + seed)); block(K, [x + (s * w) / 2, y + ((i + 0.5) * h) / n, z], [w, h / n - 0.02, d * (0.86 + 0.14 * sin(i * 5.1 + seed))], tint(m, 0.93 + 0.07 * sin(i * 3.3)), { b: 0.05 }); } }
