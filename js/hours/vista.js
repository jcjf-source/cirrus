// The rest of the city, a long way off: towers that all tell another time, the viaducts between them, and on the horizon the rim of a dial
// too large for anybody to have read. It is only ever seen through mist, so it is cut from very little.
import { Kit, place, M, tint, block, slab, turned, hoop, rod, bar, both, disc, TAU, PI, sin, cos } from './carve.js';
import { MOULD, collar } from './parts.js';

// A clock tower, 22 metres from its corbels to its spike; its face is 8.86 up, 2.4 in front. dial: false leaves the face to somebody else
export function tower({ dial = true, dome = false, time = [2, 7] } = {}) {
  const K = new Kit(), w = 5.2, d = 4.4;
  slab(K, 0, -30, 0, w + 0.5, 30.2, d + 0.5, M.wall, { b: 0.08 }); collar(K, 0, 0, 0, w + 0.5, d + 0.5, MOULD.cap(0.5, 0.4), M.pale);
  slab(K, 0, 0, 0, w, 5.9, d, M.ivory, { b: 0.04 }); collar(K, 0, 5.4, 0, w, d, MOULD.cap(0.5, 0.35), M.pale); collar(K, 0, 5.9, 0, w, d, [[0, 0], [0.12, 0], [0.12, 0.3], [0, 0.3]], M.bronze);
  for (let i = 0; i < 4; i++) { const S = new Kit(), q = i % 2 ? w : d, u = i % 2 ? d : w; for (const x of [-1, 0, 1]) { block(S, [x * u * 0.27, 2.6, q / 2 + 0.02], [u * 0.15, 3.4, 0.12], M.night, { b: 0 }); turned(S, [[0, 0.06], [u * 0.075, 0.06]], M.night, { axis: 'z', n: 10, p: [x * u * 0.27, 4.3, q / 2 + 0.02] }); block(S, [x * u * 0.27, 0.8, q / 2 + 0.12], [u * 0.2, 0.16, 0.3], M.pale, { b: 0.02 }); } K.put(S, place(0, 0, 0, (i * PI) / 2)); }
  slab(K, 0, 6.1, 0, w - 0.3, 6, d - 0.3, M.slate); both((s) => { for (const z of [1, -1]) slab(K, s * (w / 2 - 0.28), 6.1, z * (d / 2 - 0.28), 0.62, 5.9, 0.62, M.ivory, { b: 0.04 }); });

  collar(K, 0, 11.6, 0, w, d, MOULD.crown(0.6, 0.6), M.pale); slab(K, 0, 11.6, 0, w, 0.62, d, M.ivory);
  if (dome) { turned(K, [[2.35, 12.2], [2.35, 13.4], [2.6, 13.5], [2.6, 13.7], [2.4, 13.75], [2.3, 14.8], [1.8, 16.0], [0.9, 16.9], [0.3, 17.2]], M.slate, { n: 16 }); turned(K, [[2.42, 13.5], [2.66, 13.52], [2.66, 13.7], [2.42, 13.72]], M.gold, { n: 16 }); }
  else { turned(K, [[3.6, 12.2], [2.75, 14.6], [2.6, 14.7], [2.2, 14.7]], M.roof, { n: 4, p: [0, 0, 0], from: PI / 4 }); collar(K, 0, 14.6, 0, 3.7, 3.7, [[0, 0], [0.12, 0], [0.12, 0.18], [0, 0.18]], M.brass); turned(K, [[2.6, 14.75], [0.3, 17.4]], M.roof, { n: 4, from: PI / 4 }); }
  turned(K, [[0.4, 17.0], [0.5, 17.2], [0.24, 17.5], [0.3, 17.8], [0.02, 21.4]], M.gold, { n: 6 }); for (const x of [-1, 1]) for (const z of [-1, 1]) turned(K, [[0.38, 12.2], [0.42, 12.4], [0.2, 12.6], [0.3, 12.9], [0.02, 15.1]], M.gold, { n: 5, p: [x * 2.75, 0, z * 2.35] });
  hoop(K, 1.95, 2.35, 0.14, M.brass, { p: [0, 8.86, d / 2], n: 28, b: 0.04 });
  if (dial) { const F = new Kit(); turned(F, [[1.95, 0], [0, 0.02]], M.marble, { axis: 'z', n: 24 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; block(F, [sin(a) * 1.6, cos(a) * 1.6, 0.03], [i % 3 ? 0.1 : 0.2, i % 3 ? 0.1 : 0.2, 0.04], M.night, { b: 0 }); } for (const [a, l, t] of [[(time[0] / 12) * TAU, 1.0, 0.16], [(time[1] / 12) * TAU, 1.5, 0.1]]) rod(F, [-sin(a) * 0.3, -cos(a) * 0.3, 0.07], [sin(a) * l, cos(a) * l, 0.07], bar(t, 0.05), M.night); for (const [r, q] of [[0, 0], [PI / 2, (w - d) / 2], [-PI / 2, (w - d) / 2]]) K.put(F, place(sin(r) * (d / 2 + 0.05 + q), 8.86, cos(r) * (d / 2 + 0.05), r)); }
  return K;
}
// one span of a viaduct, l long, its road at 0
export function viaduct(l, n = 3) {
  const K = new Kit(), q = l / n; block(K, [0, -0.5, 0], [l, 1, 2.6], M.ivory, { b: 0 }); block(K, [0, 0.12, 0], [l, 0.3, 3], M.pale, { b: 0.05 });
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * q - l / 2; hoop(K, q / 2 - 0.7, q / 2 + 0.3, 1.1, M.ivory, { p: [x, -q / 2 - 1, 0], a0: 0, a1: PI, n: 10, b: 0.05 }); }
  for (let i = 0; i <= n; i++) slab(K, i * q - l / 2, -34, 0, 1.6, 34, 2.3, M.wall, { b: 0.05 }); return K;
}
// The rim of the old dial, stood on its edge: r across, broken off short of noon
function wreck(r) {
  const K = new Kit(), A = [[-0.32, 1.32], [1.5, 2.16], [2.3, PI + 0.3]];
  for (const [a, b] of A) { hoop(K, r * 0.9, r, 1.6, M.marble, { a0: a, a1: b, n: 30, b: 0.3 }); hoop(K, r * 0.925, r * 0.975, 0.2, M.enamel, { p: [0, 0, 1.6], a0: a + 0.01, a1: b - 0.01, n: 30, b: 0 }); for (const q of [0.905, 0.985]) hoop(K, r * q, r * (q + 0.012), 0.4, M.brass, { p: [0, 0, 1.6], a0: a, a1: b, n: 30, b: 0 }); }
  for (let i = -1; i <= 13; i++) { const a = (i * PI) / 12, S = new Kit(); if (!A.some(([u, v]) => a > u + 0.03 && a < v - 0.03)) continue; block(S, [r * 0.86, 0, 0], [r * (i % 3 ? 0.07 : 0.16), i % 3 ? 0.7 : 1.5, 1.2], M.brass, { b: 0.1 }); K.put(S, place(0, 0, 0, 0, 1, 0, a)); }
  for (const [a, l, w] of [[2.0, 0.78, 2.2], [0.72, 0.56, 3.0]]) { const S = new Kit(); rod(S, [0, 0, 0], [r * l * 0.8, 0, 0], bar(w * 0.55, 1), M.bronze); turned(S, [[w * 1.0, 0], [w * 0.2, r * l * 0.25]], M.bronze, { axis: 'x', n: 4, p: [r * l * 0.78, 0, 0] }); K.put(S, place(0, 0, 2.2, 0, 1, 0, a)); } disc(K, 4.5, -1, 3, M.brass, { n: 20 }); return K;
}
// groups of it, each to be one mesh: [kit, x, y, z, yaw], from the middle of the last floor
// dial: where the old rim stands, clockwise from noon, how far off and how large
export function city([dial, far, size] = [-0.74, 168, 1], rim = true) {
  const kinds = [tower({ time: [10, 2] }), tower({ dome: true, time: [4, 11] }), tower({ time: [7, 5] })], out = [];
  const at = (K, a, r, y, k, i) => K.put(kinds[i], place(sin(a) * r, y, -cos(a) * r, -a, k));
  const west = new Kit(), east = new Kit(), noon = new Kit();
  [[-1.5, 92, -13, 1.5, 1], [-1.36, 80, -25, 1.0, 0], [-1.27, 118, -14, 2.2, 2], [-1.13, 88, -27, 1.05, 0], [-1.05, 132, -24, 1.5, 1]].forEach(([a, r, y, k, i]) => at(west, a, r, y, k, i));
  [[0.98, 96, -29, 1.1, 2], [1.06, 134, -14, 2.4, 0], [1.2, 86, -20, 1.3, 1], [1.3, 116, -26, 1.45, 2]].forEach(([a, r, y, k, i]) => at(east, a, r, y, k, i));
  [[-0.42, 158, -34, 1.6, 0], [-0.33, 176, -24, 2.1, 1], [0.46, 164, -30, 1.7, 1], [0.57, 150, -40, 1.7, 2]].forEach(([a, r, y, k, i]) => at(noon, a, r, y, k, i));
  const join = (K, a0, r0, a1, r1, y) => { const p = [sin(a0) * r0, -cos(a0) * r0], q = [sin(a1) * r1, -cos(a1) * r1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); K.put(viaduct(l, Math.max(2, Math.round(l / 9))), place((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, -Math.atan2(q[1] - p[1], q[0] - p[0]))); };
  join(west, -1.5, 92, -1.36, 80, -17); join(west, -1.36, 80, -1.13, 88, -17); join(east, 0.98, 96, 1.2, 86, -19); if (rim) noon.put(wreck(58), place(sin(dial) * far, -14 * size, -cos(dial) * far, -dial * 0.8, size)); return [west, east, noon];
}
