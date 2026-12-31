// Behind the Veil, room by room. Everything is white, cleared and silent over a black pool. The floors differ, the cold does not.
import { at, angle, len, sides, E } from '../craft.js';
import { claim, stillWater, frame, shade, inkCrack, W } from './unwritten-stuff.js';
import { portal } from './unwritten-portal.js';
import { inset } from './ground.js';
import { pick, TAU } from './bench.js';
import * as L from './unwritten-linen.js';

const { sin, cos, max, min, abs, round, floor, PI } = Math, S = PI, UP = [0, 1, 0];
const BOARD = ['unwritten-limed', [0.74, 0.715, 0.66]], TILE = ['unwritten-tile', [0.68, 0.7, 0.725]], SETT = ['unwritten-setts', [0.7, 0.69, 0.66]], FLAG = ['unwritten-chalk', [0.69, 0.675, 0.64]], CAP = W.cap;
const ring = (k, P, d0, d1, y, c, h = 0.012) => { const A = inset(P, d0), B = inset(P, d1); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; k.slab([A[i], A[j], B[j], B[i]], y, h, c); } };
// the floor of the room proper, over the one the shared kit has laid: a coping round it, then its own field
function field(k, c, { rim = FLAG, w = 1.5, turn } = {}) { const P = k.part.outline; k.floor(P, 0.016, rim); if (w) { k.floor(inset(P, w), 0.021, c, { turn }); ring(k, P, w - 0.05, w + 0.05, 0.01, W.deep, 0.015); } else k.floor(P, 0.02, c); }
const quad = (p, w, d, a = 0) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => at(p, a, u, v));
// Clean leaves against the edges and shards where something broke; cracks run in from the rim, never into the middle
function scatter(k, { leaves = 18, drifts = 5, cracks = 6, seed = 1 } = {}) {
  const p = k.part, P = p.outline, o = [p.x, p.z], N = P.length, along = (i, e) => { const j = floor(pick(i, seed, e) * N), t = 0.1 + 0.8 * pick(e, i, seed), q = [0, 1].map((v) => P[j][v] + (P[(j + 1) % N][v] - P[j][v]) * t), l = len(q, o); return { q, d: [(o[0] - q[0]) / l, (o[1] - q[1]) / l], a: angle(P[j], P[(j + 1) % N]) }; };
  for (let i = 0; i < leaves; i++) { const { q, d } = along(i, 1), r = 0.7 + 5.2 * pick(i, 4, seed) ** 2; k.lying([q[0] + d[0] * r, q[1] + d[1] * r], pick(i, 9) * 7, 0.026, 0.42 + 0.3 * pick(i, 5), 'white', i * 7); }
  for (let i = 0; i < drifts; i++) { const { q, d } = along(i, 2), a = Math.atan2(-d[0], d[1]); L.drift(k, [q[0] + d[0] * 0.45, q[1] + d[1] * 0.45], a, 2.6 + 2.4 * pick(i, seed), 1.3, 14 + round(14 * pick(seed, i)), { y: 0.024, rise: 0.3 }); }
  for (let i = 0; i < cracks; i++) { const { q, d } = along(i, 3); inkCrack(k, [q[0] + d[0] * 0.35, p.y + 0.03, q[1] + d[1] * 0.35], [1, 0, 0], [0, 0, 1], UP, i * 3.7 + seed, { l: 3 + 4 * pick(i, seed, 6), t: Math.atan2(d[1], d[0]) + 0.7 * (pick(i, 2, seed) - 0.5), w: 0.011, forks: 2 }); }
}
const chandelier = (k, p, a, y) => L.chandelier(k, p, a, y - 4.5, { s: 1.5, chain: 0.2 });

const dress = {
  'unlettered-entry'(k) { // boards somebody limewashed, bare shelves, the first blank book
    field(k, BOARD, { w: 1.7 }); for (let i = -2; i <= 2; i++) k.bar([k.part.x + i * 7.4, -155], [k.part.x + i * 7.4, -121], 0.22, 0.012, 0.014, ['unwritten-limed', [0.66, 0.64, 0.6]]); scatter(k, { leaves: 26, drifts: 7, seed: 3 });
    L.shards(k, [160, -126], 10, 2.2); L.strip(k, [150.6, -154.9], 0, 1.7, 9.4, 9.3, { roll: 0.36, out: 1.2 }); L.drift(k, [142, -154.6], 0, 7, 1.6, 34, { y: 0.02, rise: 0.36 }); L.openBook(k, [153.4, -152.2], 0.5, 0.02, 1.2);
  },
  'blank-curtain-hall'(k) { // great flags, a square of porcelain let into them, linen from the roof
    field(k, FLAG, { rim: SETT, w: 2 }); const c = [124, -14], q = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, z]) => at(c, E / 2, x, z)); k.floor(q(12.2), 0.026, TILE, { turn: false }); ring(k, q(12.6), 0, 0.34, 0.014, CAP, 0.018); ring(k, q(12.9), 0, 0.05, 0.014, W.deep, 0.014);
    scatter(k, { leaves: 30, drifts: 7, cracks: 8, seed: 5 }); L.shards(k, [145, 5], 16, 3.4); L.strip(k, [150.6, -2.6], E, 1.8, 13, 12.9, { roll: 0.42 }); L.pot(k, [150.9, -31.6], 0.4, { s: 1.15, kind: 2, y: 0.02 });
  },
  'porcelain-west'(k) { // a deck of glazed tiles, broken, under dead chandeliers
    field(k, TILE, { rim: FLAG, w: 1.9 }); for (let i = 0; i < 26; i++) { const t = pick(i, 3) * TAU, r = 12.5 + 12 * pick(i, 5), x = floor((-12 + cos(t) * r) / 0.9) * 0.9, z = floor((-132 + sin(t) * r * 0.8) / 0.9) * 0.9; if (x < -36 || x > 12 || z < -152.6 || z > -112) continue; k.floor([[x + 0.02, z + 0.02], [x + 0.88, z + 0.02], [x + 0.88, z + 0.88], [x + 0.02, z + 0.88]], 0.026, W.deep, { tone: 1.1 + 0.3 * pick(i, 8) }); if (i % 3 === 0) k.slab([[0.1, 0.12], [0.8, 0.2], [0.66, 0.8], [0.2, 0.62]].map(([u, v]) => [x + u, z + v]), 0.026, 0.03, TILE); }
    scatter(k, { leaves: 12, drifts: 3, cracks: 9, seed: 8 }); for (const [x, z, n, r] of [[-30, -141, 26, 4], [6, -128, 30, 4.5], [-33, -131, 24, 3.6], [0, -149, 26, 3.6], [-22, -151, 14, 3], [-14, -114, 12, 3]]) L.shards(k, [x, z], n, r, x + z, 1.25);
    L.pot(k, [-25.4, -152.6], 0.4, { s: 1.35, kind: 0, y: 0.02 }); L.pot(k, [-27.4, -152.9], 1.4, { s: 1.0, kind: 1, y: 0.02, broken: 0.6 }); L.pot(k, [12.7, -147.5], 1.4, { s: 1.3, kind: 2, y: 0.02 });
  },
  'blank-vault'(k) { // white boards, a runner of linen up to the coffer, leaves knee deep in the corners
    field(k, BOARD, { w: 1.2, turn: true }); const F = frame(k, [-12, -198], 0); k.sheet(Array.from({ length: 24 }, (_, i) => Array.from({ length: 9 }, (_, j) => { const z = -8 + (i * 20) / 23, x = (j / 8 - 0.5) * 3.4 + 0.12 * sin(z * 0.7); return F(x, 0.03 + 0.018 * max(0, sin(z * 1.9 + x * 0.6)) + 0.012 * max(0, sin(x * 5 + z)), z); })), W.lawn, { flip: true, uv: (i, j) => [j * 0.4, -i * 0.86], tone: (t, s) => 0.86 + 0.1 * sin(t * 40) * sin(s * 5) });
    scatter(k, { leaves: 34, drifts: 5, cracks: 3, seed: 11 }); for (const [x, z, a, n] of [[-24.6, -209, 0.7, 60], [0.8, -209.2, -0.7, 60], [-25, -197, -E, 26], [1, -196, E, 26]]) L.drift(k, [x, z], a, 4.4, 2.2, n, { y: 0.02, rise: 0.8 }); L.books(k, [-9.6, -203.2], 0.4, 0.02, 3); L.openBook(k, [-14.6, -200.6], -0.4, 0.05, 1.2);
  },
  'still-water-hub'(k) { // an octagon of flags in rings; the glaze in its middle has cracked and the ink is coming up
    const P = k.part.outline; k.floor(P, 0.016, FLAG); k.floor(inset(P, 3.2), 0.021, SETT); k.floor(inset(P, 10), 0.026, TILE); for (const d of [3.2, 10]) { ring(k, P, d - 0.2, d + 0.2, 0.016, CAP, 0.018); for (const e of [-0.24, 0.24]) ring(k, P, d + e - 0.035, d + e + 0.035, 0.016, W.dull, 0.022); }
    for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + 0.2 * sin(i * 3); inkCrack(k, [18, k.part.y + 0.036, 26], [1, 0, 0], [0, 0, 1], UP, i * 5.1, { l: 3.4 + 2.4 * pick(i, 3), t, w: 0.013, forks: 2 }); } scatter(k, { leaves: 20, drifts: 5, cracks: 5, seed: 14 }); L.shards(k, [26, 41.4], 14, 2.8);
  },
  'unwritten-court'(k) { // immaculate setts inside a rim of worn copings
    const p = k.part, c = [p.x, p.z], P = p.outline; k.floor(P, 0.022, SETT); for (let i = 0; i < P.length; i++) { const q = P[i], r = P[(i + 1) % P.length], m = max(1, round(len(q, r) / 1.9)); for (let j = 0; j < m; j++) { const at2 = (t, d) => { const s = [0, 1].map((v) => q[v] + (r[v] - q[v]) * t), l = len(s, c); return [0, 1].map((v) => s[v] + ((c[v] - s[v]) / l) * d); }, g = 0.012 / (len(q, r) || 1), t0 = j / m + g, t1 = (j + 1) / m - g; k.slab([at2(t0, 0.3), at2(t1, 0.3), at2(t1, 1.35), at2(t0, 1.35)], 0, 0.045 + 0.012 * pick(i, j), CAP); } }
    { // near the rim a ring of long flags, and in it the sockets of the letters that were taken up. Inside it there is nothing
      const ringAt = (r0, r1, n, y, ink, gap = 0.012) => { for (let i = 0; i < n; i++) { const t0 = (i / n) * TAU + gap / r0, t1 = ((i + 1) / n) * TAU - gap / r0, m = 0.93 + 0.12 * pick(i, n), q = (r, t) => at(c, t, 0, -r); k.slab([q(r1, t0), q(r1, (t0 + t1) / 2), q(r1, t1), q(r0, t1), q(r0, (t0 + t1) / 2), q(r0, t0)], y, 0.012, [ink[0], ink[1].map((v) => v * m)]); } };
      ringAt(22.6, 24.7, 48, 0.017, ['unwritten-chalk', [0.6, 0.585, 0.55]]); for (const r of [22.47, 24.77]) ringAt(r, r + 0.07, 96, 0.018, ['unwritten-chalk', [0.33, 0.32, 0.31]], 0);
      for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU, q = at(c, a, 0, -23.65); k.floor(quad(q, 0.92, 1.12, a), 0.0315, W.deep, { tone: 0.8 }); k.floor(quad(at(q, a, 0.03, 0.05), 0.78, 0.96, a), 0.033, W.deep, { tone: 0.42 }); for (const x of [-0.27, 0.27]) k.floor(quad(at(q, a, x, 0), 0.09, 0.09, a), 0.0345, W.dull); if (i % 5 === 2) L.drift(k, at(q, a, 0.4, -0.5), a, 1.4, 1, 6, { y: 0.034, rise: 0.1 }); } }
    // quiet wear inside it: one long crack away from the middle, where many feet have trodden the white grey, and what fell from the rim
    { const o = at(c, 2.05, 0, -10.6); for (const [t, l] of [[0.5, 7.5], [2.7, 6], [4.3, 5], [5.4, 3.4], [1.6, 3]]) inkCrack(k, [o[0], k.y + 0.03, o[1]], [1, 0, 0], [0, 0, 1], [0, 1, 0], t * 31, { l, t: t % 1.4 - 0.7 + t, w: 0.017, forks: 3 });
      L.shards(k, o, 9, 1.5, 5, 0.6); for (const [x, z, w, d, e] of [[-7, 4, 9, 4, 0.5], [6, -6, 8, 3.4, -0.4], [2, 9, 10, 4, 0.1], [-11, -7, 6, 4, 1]]) shade(k, [c[0] + x, c[1] + z], e, w * 0.4, d * 0.4, 2.6, 0.11); }
    for (const [d, r, w, l, e] of [[66, 28.4, 4.8, 10.4, 0.2], [-62, 28.6, 4.6, 10.6, -0.25], [148, 28.6, 5, 8.4, 0.3], [-152, 28.4, 4.4, 7.6, -0.2]]) { const a = (d * PI) / 180; L.fallen(k, at(c, a, 0, -r), a + e, w, l, d); }
    scatter(k, { leaves: 40, drifts: 7, cracks: 9, seed: 17 }); for (const [d, r, m, R] of [[39, 26.4, 16, 2.8], [49, 27, 20, 3], [-79, 26.8, 18, 3], [78, 26.8, 18, 3], [-137, 27.2, 14, 2.6]]) L.shards(k, at(c, (d * PI) / 180, 0, -r), m, R, d, 1.15);
    // towers of brass pipe standing in the pool, hung with linen: rank behind rank all round the north, the east and the west
    const hung = (deg, r, h, turn, o = {}) => { const a = (deg * PI) / 180 + turn, q = at(c, (deg * PI) / 180, 0, -r), F = frame(k, q, a), s0 = pick(deg, r) * 20; L.scaffold(k, q, a, h, { arm: o.arm ?? 0, w: 2.8, d: 2.2 }); const w = o.w ?? 3.6; L.curtain(k, at(q, a, 0, 1.24), a, w, h - 0.3, h + 4.5, { seed: s0, sag: 0.35, pool: 1.3, still: false }); L.curtain(k, at(q, a, 0.2 * w * (pick(s0) - 0.5), 1.5), a, w * 0.82, h - 0.2, h * (0.4 + 0.2 * pick(s0, 2)), { seed: s0 + 7, sag: 0.6, hem: 0.6, rings: false }); if (o.arm) L.curtain(k, at(q, a, Math.sign(o.arm) * (1.4 + abs(o.arm) * 0.52), 1.16), a, abs(o.arm) * 0.86, h - 0.55, h * 0.62, { seed: s0 + 3, sag: 0.5, hem: 0.7 }); return F; };
    const T = [[41, 36.8, 13.4, 0.12, { arm: 2.8 }], [73, 37.2, 15, -0.1, { arm: -2.8 }], [100, 37.4, 14, 0.1, { w: 4 }], [-29, 37.6, 14.6, 0.1, { arm: -2.6 }], [-54, 37.2, 13, -0.16, { arm: 2.8 }], [-101, 37.4, 14.4, 0.12, { arm: -2.8 }], [-118, 38.4, 12.6, 0, {}], [118, 38.6, 13.2, 0, { arm: 2.6 }], [30, 45, 19, 0, { w: 5 }], [56, 47, 21, 0, { w: 6 }], [-44, 47, 20, 0, { w: 6 }], [-90, 47, 20, 0, { w: 6 }], [88, 47, 21, 0, { w: 6 }]]; const tops = T.map(([d, r, h, t, o]) => hung(d, r, h, t, o));
    for (const [i, j, drop] of [[0, 8, 3.4], [1, 9, 4], [1, 2, 3.6], [3, 10, 3.8], [4, 5, 5], [5, 6, 3]]) L.swag(k, tops[i](0, T[i][2], 1.2), tops[j](0, T[j][2] - 0.4, 1.2), drop, { depth: 2.6, out: 1, front: -1 });
  },
  'unwritten-exit-sw'(k) { // the lowest floor: the pool has been over it and left its line
    field(k, FLAG, { rim: SETT, w: 2.4 }); const P = k.part.outline; for (let i = 0; i < P.length; i++) { const q = P[i], r = P[(i + 1) % P.length], a = angle(q, r), m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; shade(k, m, a, len(q, r) - 1, 0.2, 2.4, 0.5); }
    scatter(k, { leaves: 22, drifts: 6, cracks: 12, seed: 21 }); L.shards(k, [-161, 141], 16, 3); L.strip(k, [-187, 125.6], -E, 1.7, 8.6, 8.6, { roll: 0.36 }); L.books(k, [-186.8, 111.4], -1.2, 0.02, 4); L.pot(k, [-152.8, 145.2], 1, { s: 1.2, kind: 0, y: 0.02 });
  },
};
// The plain posts of the bridges get the same panelled piers as the halls. Their places come from station() in ../ways.js
function posts(k, b) {
  const l0 = b.s1 - b.s0, a = angle(b.A, b.C) + E, count = max(1, round(l0 / 29)), r = b.w + 1.21, lay = k.c.lay; for (let j = 0; j < count; j++) { const target = b.s0 + ((j + 0.5) / count) * l0, low = j % 2 && count > 2, bays = b.parts.filter(([l, h, y, z]) => y === z && h - l >= 3.64).map(([l, h, y]) => [max(l + 1.82, min(h - 1.82, target)), y]).sort(([u], [v]) => abs(u - target) - abs(v - target)); if (!bays.length || abs(bays[0][0] - target) > min(10, l0 * 0.36)) continue; const [s, y] = bays[0], p = at(b.A, a, 0, -s); if (sides.some((e) => [at(p, a, r * e), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(at(p, a, r * e), a, u * 1.14, v * 1.14))].some((v) => lay.shapeOf(...v)))) continue;
    const h = low ? 2.14 : 11.72; for (const e of sides) L.pier(k, at(p, a, r * e), a, h + (low ? 0.02 : 0.05), 2.42, 2.42, y); if (low) continue; const F = frame(k, p, a); for (const f of sides) L.swag(k, F(-r + 1, y + h + 0.5, f * 0.5), F(r - 1, y + h + 0.5, f * 0.5), 1.7, { depth: 1.3, out: 0.45, front: f, seed: j + f }); }
  const on = (t, v) => at(b.A, angle(b.A, b.C), t, v), Y = (t) => { const q = b.parts.find(([u, v]) => t >= u && t <= v); return q && q[2] === q[3] ? q[2] : null; }, n = round(l0 / 5); for (let i = 0; i < n; i++) { const t = b.s0 + pick(i, b.L) * l0, y = Y(t), v = (pick(b.L, i) > 0.5 ? 1 : -1) * (b.w - 0.5 - 1.6 * pick(i, 3) ** 2); if (y !== null) k.lying(on(t, v), pick(i, 5) * 7, y + 0.012, 0.5, 'white', i); }
  for (let i = 0; i < 3; i++) { const t = b.s0 + ((i + 0.3 + 0.4 * pick(i, b.L, 2)) * l0) / 3, y = Y(t), e = i % 2 ? 1 : -1; if (y !== null) L.drift(k, on(t, e * (b.w - 0.35)), angle(b.A, b.C) + (e > 0 ? S : 0), 3, 1.1, 14, { y: y + 0.012, rise: 0.26 }); }
}
export const white = {
  pieces: { portal, pier: L.pier, veil: L.veil, loom: L.loom, facade: L.facade, enclosure: L.enclosure, wreck: L.wreck, empties: (k, p, a, w, h, d) => L.shelves(k, p, a, w, h, d), chandelier, coffer: L.coffer, beam: (k, p, w, d, y, h) => { k.box(p, w, d, y, h, W.high, 0); k.box(p, w, d + 0.3, y + h, 0.16, W.high, 0); k.box(p, w, d + 0.2, y - 0.02, 0.12, W.high, 0); } },
  rooms: Object.fromEntries(Object.entries(dress).map(([id, draw]) => [id, (k) => { claim(k); draw(k); }])),
  roads: Object.fromEntries(['1', '2', '3', '4', '5', '6', '7', '8', 'sec'].map((i) => ['p-a12-' + i, (k, b) => { claim(k); if (i !== 'sec') posts(k, b); }])),
  back(k) { claim(k); k.after = () => stillWater(k.c); },
  decks: { 'p-a12-8': 'iron' }, plain: ['p-a12-8'], // this one goes down four metres: vault() in ground.js leaves its piers at the height of the upper end, and one lay across the way
  light: { sky: [0x616b72, 0x616b72, 0x616b72], fog: 0x616b72, mist: 26, hemi: [0xdbe3ec, 0xb0aca4], sun: 0xf6f7f8, light: { dir: [-9, 30, -8], sun: 2.3, sky: 2.3 } }, tone: { sat: 0.8, glow: 0.04 },
};
