// What still stands on the other rocks: churches without a roof, towers and gabled fronts, with light behind a window here and there. All of it is
// seen from a long way off, so it is a wall with real openings, buttresses, and a broken edge against the sky, and little more.
import { INK } from './materials.js';
import { PRO, shade } from './bench.js';
import { circle, lancet, outline, pinnacle, roseWindow, spirelet } from './parts.js';

const { sin, max, min, round, floor, PI } = Math, H = PI / 2, SIDES = [-1, 1];
const luck = (seed) => { let n = 0; return (a = 0, b = 1) => { const v = sin(++n * 78.233 + seed * 12.9898) * 43758.5453; return a + (b - a) * (v - floor(v)); }; };
const at = (P, z) => P.map(([x, y]) => [x, y, z]);

// a wall from x0 to x1 that has lost its top. tops: how high it is at each bay
function wall(F, x0, x1, base, tops, d, { R, y, lit = 0, tall = 0.62, z = 0 }) {
  const n = tops.length, s = (x1 - x0) / n, edge = [[x1, base]]; for (let i = n - 1; i >= 0; i--) { const m = 4; for (let j = m; j > 0; j--) { const x = x0 + (i + j / m) * s, h = tops[i] + (j < m && j > 0 ? R(-0.7, 0.5) : R(-1.2, 0)); edge.push([x, h], [x - s / m + 0.02, h + R(-0.25, 0.25)]); } } edge.push([x0, base]);
  const holes = [], windows = []; tops.forEach((t, i) => { const w = min(s * 0.42, 3.4), h = (t - y) * tall, x = x0 + (i + 0.5) * s; if (h < 4 || t - y < 6) return; const o = [x, y + 1.6, w, h]; windows.push(o); if (R() >= lit) holes.push(outline(w, o[1], o[1] + h * 0.6, h * 0.4, 0, 5).map(([a, b]) => [a + x, b])); else o.lit = true; });
  F.plate(edge, z + d / 2, d, INK.stone, { holes, coat: 'wall' });
  for (const o of windows) { const [x, y0, w, h] = o; if (o.lit) { lancet(F.child([x, 0, z + d / 2 - 0.05]), { w, y: y0, h, far: true }); continue; } const O = outline(w, y0, y0 + h * 0.6, h * 0.4, 0.14, 5); for (const q of SIDES) F.draw(at(O.map(([a, b]) => [a + x, b]), z + q * d * 0.5), PRO.mould(0.42, 0.44), INK.pale, { face: [0, 0, q], ends: false }); F.draw([[x, y0, z], [x, y0 + h * 0.94, z]], PRO.bar(0.2, 0.3), INK.pale, { ends: false }); F.draw(at(outline(w, y0 + h * 0.5, y0 + h * 0.52, w * 0.3, -w * 0.25, 4).map(([a, b]) => [a + x - w * 0.24, b]).slice(1, -1), z), PRO.bar(0.12, 0.2), INK.pale, { ends: false }); }
  F.draw([[x0, y + 0.8, z + d / 2], [x1, y + 0.8, z + d / 2]], PRO.mould(0.5, 0.5), INK.pale, { ends: false });
}
const buttress = (F, x, z, base, top, w, whole) => { F.loft([x, base, z], w, w * 1.5, [[0.16, 0], [0.16, (top - base) * 0.55], [0, (top - base) * 0.58], [0, top - base - 0.4], [0.12, top - base - 0.2], [0.12, top - base]], INK.stone, { coat: 'wall' }); if (whole) pinnacle(F.child([x, 0, z]), w * 0.8, top - 0.2, top + w * 2.2, w * 2.4, { far: true }); };
const front = (F, x, w, base, y, top, seed, { d = 1.6, lit = true, z = 0, whole = true } = {}) => { // a gable with a wheel of glass in it
  const G = F.child([x, 0, z]), R = luck(seed + 5), r = w * 0.2, cy = top - w * 0.12, peak = top + w * 0.62, P = whole ? [[w / 2, base], [w / 2, top], [0, peak], [-w / 2, top], [-w / 2, base]] : [[w / 2, base], [w / 2, top], [w * 0.2, top + w * 0.36], [w * 0.13, top + w * 0.3], [w * 0.02, top + w * 0.41], [-w * 0.08, top + w * 0.2], [-w * 0.2, top + w * 0.24], [-w * 0.3, top - 2], [-w * 0.42, top - 1.4], [-w / 2, top - 5], [-w / 2, base]];
  const door = min(w * 0.3, 6), h = min((cy - r - y) * 0.72, door * 2.6); G.plate(P, d / 2, d, INK.stone, { holes: lit ? [] : [circle(0, cy, 0, r, 20).map(([a, b]) => [a, b])], coat: 'wall' }); roseWindow(G.child([0, 0, lit ? d / 2 : 0]), { y: cy, r, far: true, glass: lit }); if (h > 5) lancet(G.child([0, 0, d / 2]), { w: door, y: y + 0.4, h, far: true, blind: !lit });
  for (const s of whole ? SIDES : [1]) G.draw([[s * (w / 2 + 0.3), top, 0], [0, peak + 0.5, 0]], PRO.bar(0.7, d + 0.6), INK.pale); G.draw([[-w / 2, y + (cy - r - y) * 0.9, d / 2], [w / 2, y + (cy - r - y) * 0.9, d / 2]], PRO.mould(0.6, 0.5), INK.pale, { ends: false }); for (const s of SIDES) buttress(G, s * (w / 2 + 0.7), 0, base, top + R(-1, 2), 2, whole || s > 0);
};

export function nave(F, w, L, base, top, seed) {
  const R = luck(seed), n = max(3, round(L / 7.5)), y = top - min(22, w * 1.1 + 6), s = L / n, heights = () => { const cut = R(0.25, 0.8) * n; return Array.from({ length: n }, (_, i) => (i < cut ? top - R(0, 2) : top - R(4, 12))); };
  F.box([0, base, 0], [L, y - base, w], INK.dark, { coat: 'wall', b: 0.3 }); const tall = []; for (const z of SIDES) { const T = heights(); tall.push(T); wall(F, -L / 2, L / 2, y - 0.5, T, 1.3, { R, y, lit: z > 0 ? 0.3 : 0, z: z * (w / 2 - 0.7) }); for (let i = 0; i <= n; i++) { const t = max(T[min(i, n - 1)], T[max(0, i - 1)]); buttress(F, -L / 2 + i * s, z * (w / 2 + 0.6), base, t - 1, 1.5, t > top - 3); } }
  // what bore the roof: a wall with an arch in it from side to side where both of them still stand, and elsewhere only the first stones of a rib on the wall
  let kept = 0; for (let i = 1; i < n; i++) {
    const x = -L / 2 + i * s, G = F.child([x, 0, 0], H), up = tall.map((T) => min(T[i - 1], T[i])), luck_ = R(); if (min(...up) > top - 3.4 && luck_ < 0.6 && kept < 2) { kept++; const a = w / 2 - 1.3, sp = top - 9, b = min(w * 0.5, 13), d = 1.5, A = outline(2 * a, sp - 0.6, sp, b, 0, 9), W = w / 2 - 0.5, peak = sp + b + 2.4, whole = luck_ < 0.3, E = whole ? [[W, top - 1.5], [0, peak + w * 0.14], [-W, top - 1.5]] : [[W, top - 1.5], [W * 0.5, peak - 1.2], [W * 0.42, peak - 2], [W * 0.16, peak], [-W * 0.02, peak - 0.9], [-W * 0.3, peak - 0.5], [-W * 0.42, peak - 1.9], [-W * 0.6, peak - 2.2], [-W, top - 3]];
      G.plate([[W, sp - 0.6], ...E, [-W, sp - 0.6], ...A.slice(1, -1).reverse().map(([u, v]) => [u, v])], d / 2, d, INK.stone, { coat: 'wall' }); for (const z of SIDES) G.draw(at(A, z * (d / 2 + 0.1)), PRO.mould(0.7, 0.6), INK.pale, { face: [0, 0, z], ends: false }); if (whole) for (const q of SIDES) G.draw([[q * (W + 0.2), top - 1.3, 0], [0, peak + w * 0.14 + 0.5, 0]], PRO.bar(0.6, d + 0.6), INK.pale); continue; }
    SIDES.forEach((z, k) => { const t = up[k] - 2.2, Q = G.child([-z * (w / 2 - 1.5), 0, 0], 0), m = 2 + round(R(2)); for (let q = 0; q <= m; q++) { const e = q / m, out = 0.5 + 1.5 * e ** 1.4; Q.box([(z * out) / 2, t - 3 + q * 0.72, 0], [out + 0.5, 0.74, 1.5 - 0.1 * q], q === m ? INK.stone : INK.pale, { coat: 'carved', b: 0.08, a: q === m ? R(-0.1, 0.1) : 0 }); } });
  }
  for (const e of SIDES) front(F.child([(e * L) / 2, 0, 0], e * H), 0, w, y - 0.5, y, top, seed + e, { whole: R() < 0.6, lit: R() < 0.7 });
}
export function keep(F, w, base, top, seed) {
  const R = luck(seed), spire = R() < 0.55, storey = min(15, w * 1.15); F.loft([0, base, 0], w, w, [[0.4, 0], [0.4, (top - base) * 0.4], [0, (top - base) * 0.42], [0, top - base]], INK.stone, { coat: 'wall' });
  for (let y = top - storey, k = 0; y > base && k < 2; y -= storey, k++) { F.loft([0, y + storey - 0.7, 0], w, w, [[0, 0], [0.35, 0.3], [0.35, 0.6], [0, 0.8]], INK.pale); for (const i of [0, 1, 3]) { const G = F.child([0, 0, 0], i * H).child([0, 0, w / 2]), m = w > 11 ? 2 : 1, a = w * (m > 1 ? 0.24 : 0.34); for (let j = 0; j < m; j++) lancet(G.child([(j - (m - 1) / 2) * w * 0.42, 0, 0]), { w: a, y: y + 2, h: storey * 0.66, far: true, blind: R() > (k ? 0.1 : 0.4) }); } }
  for (const s of SIDES) for (const t of SIDES) pinnacle(F.child([s * w * 0.48, 0, t * w * 0.48]), w * 0.2, base, top + R(1, 4), w * 0.62, { far: true });
  if (spire) { F.loft([0, top - 0.2, 0], w * 0.8, w * 0.8, [[0, 0], [0, 1.6], [0.2, 1.8], [0.2, 2.2]], INK.stone, { coat: 'wall' }); spirelet(F, [0, top + 1.9, 0], w * 0.76, w * 1.9, { n: 6 }); }
  else for (let i = 0; i < 4; i++) { const G = F.child([0, 0, 0], i * H), m = 6; for (let j = 0; j < m; j++) { const h = R(0.4, 3.6); G.box([((j + 0.5) / m - 0.5) * w, top - 0.2, w / 2 - 0.6], [w / m + 0.02, h, 1.2], shade(INK.stone, R(0.85, 1.05)), { coat: 'wall', b: 0.08 }); } }
}
export function facade(F, w, h, y, base, seed) { front(F, 0, w * 0.52, base, y, y + h * 0.62, seed, { lit: true }); for (const s of SIDES) keep(F.child([s * w * 0.4, 0, -0.8]), w * 0.2, base, y + h * (0.75 + 0.1 * s), seed + s); }
// a bridge of tall arches that has lost some of them. blocked(x): a floor of the level lies there, so that no pier may stand
export function aqueduct(F, L, top, base, broken, seed, blocked) {
  const R = luck(seed), n = max(2, round(L / 11)), s = L / n, w = 2.6, up = (s - w) * 0.62, spring = top - 2.6 - up, stands = Array.from({ length: n + 1 }, (_, i) => !blocked(-L / 2 + i * s)), whole = Array.from({ length: n }, (_, i) => (i + 1) % broken !== 0 && stands[i] && stands[i + 1]);
  for (let i = 0; i <= n; i++) { if (!stands[i]) continue; const x = -L / 2 + i * s, both = whole[i - 1] || whole[i], h = both ? top - 0.2 : spring + R(-3, up * 0.7); F.loft([x, base, 0], w, w * 1.1, [[0.4, 0], [0.4, (spring - base) * 0.5], [0.06, (spring - base) * 0.53], [0.06, spring - base - 0.6], [0.34, spring - base - 0.2], [0.34, spring - base + 0.3], [0, spring - base + 0.5], [0, h - base]], INK.stone, { coat: 'wall' }); if (both && i % 2 === 0) pinnacle(F.child([x, 0, 0]), 1.3, top - 0.4, top + 2.6, 3, { far: true }); }
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * s; if (!whole[i]) { for (const [k, q] of [[i, 1], [i + 1, -1]]) { if (!stands[k]) continue; const O = outline(s - w, spring, spring, up, 0.3, 6).slice(1, -1), half = (q > 0 ? O.slice().reverse() : O).slice(0, 3 + floor(R(3))); F.draw(half.map(([a, b]) => [a + x, b, 0]), PRO.bar(0.8, 1.7), INK.pale, { joint: 1 }); } continue; }
    F.plate([[x - s / 2, spring], [x - (s - w) / 2, spring], ...outline(s - w, spring, spring, up, 0, 7).slice(1, -1).reverse(), [x + (s - w) / 2, spring], [x + s / 2, spring], [x + s / 2, top], [x - s / 2, top]].map(([a, b], j, P) => (j > 1 && j < P.length - 4 ? [a + x, b] : [a, b])), 1, 2, INK.stone, { coat: 'wall' });
    for (const z of SIDES) F.draw(outline(s - w, spring, spring, up, 0.2, 7).slice(1, -1).map(([a, b]) => [a + x, b, z]), PRO.mould(0.5, 0.4), INK.pale, { face: [0, 0, z] }); F.box([x, top - 0.1, 0], [s + 0.02, 0.5, 2.7], INK.pale, { b: 0.08 }); if (R() < 0.6) F.box([x + R(-1, 1), top + 0.38, 0], [s * R(0.3, 0.7), R(0.5, 1), 0.5], INK.stone, { coat: 'wall', b: 0.05 });
  }
}
