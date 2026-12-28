// The Unsetting: the ring they lit her in, every time. After concept-art/realms/12_the_unsetting/option_c_eternal_noon_ring.jpg
import { PI, TAU, abs, add, cos, curve, max, min, mix, sin, unit } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, chain, ease, ring, rivet, sag, skin, socket, sweep, times } from './propkit2.mjs';

const AU = { tile: 'gold', T: 1 }, FE = { tile: 'iron', T: 0.8 };
const C = 4.15, R0 = 2.72, R1 = 3.34, DEPTH = 0.5, OPEN = [0.62, 1.12]; // where a piece is gone, from the +x side round towards the top
const P = (r, a, z = 0) => [cos(a) * r, sin(a) * r, z], D2 = DEPTH / 2;
// burnt through at the foot, scorched as far up as here
const heat = (a) => { const q = Math.atan2(sin(a + 1.95), cos(a + 1.95)); return 1 - ease(0.45, 1.25, abs(q)); };
// a length of it, from angle a to angle b. Its own middle is the origin, whichever piece it is
function arc(g, a, b, { ends = [1, 1] } = {}) {
  const n = max(2, Math.round((b - a) / 0.075)), A = (i) => mix(a, b, i / n), one = 0.86;
  for (let i = 0; i < n; i++) {
    const x = A(i), y = A(i + 1), h = heat((x + y) / 2), tile = h > 0.62 ? 'ember' : h > 0.28 ? 'char' : null, u = ((((x + y) / 2) % one) + one) % one, q = [clampTo(x, y, one, 0), clampTo(x, y, one, 1)], k = mix(1.1, 0.62, min(1, h * 2.6));
    for (const s of [1, -1]) { const z = s * (D2 - 0.07), uv = tile ? g.patch(tile, 0.5, 0.26, 1.2) : [[q[0], 1], [q[1], 1], [q[1], 0], [q[0], 0]].map(([c, d]) => g.uv('hours', c, d)); g.quad([P(R0 + 0.08, x, z), P(R0 + 0.08, y, z), P(R1 - 0.08, y, z), P(R1 - 0.08, x, z)], uv, { n: [0, 0, s], c: tile ? 1.1 : k }); }
  }
  // its two rims, thick and rounded: gold as far as the gold lasted
  for (const [r, d] of [[R0 + 0.04, -1], [R1 - 0.04, 1]]) { let from = 0; const kind = (i) => (heat((A(i) + A(i + 1)) / 2) > 0.45 ? 'char' : 'gold'); for (let i = 1; i <= n; i++) if (i === n || kind(i) !== kind(from)) { const t = kind(from); sweep(g, times(i - from + 1, (k) => P(r, A(from + k))), [[-0.1, D2 - 0.05], [-0.05, D2], [0.05, D2], [0.1, D2 - 0.05], [0.1, -D2 + 0.05], [0.05, -D2], [-0.05, -D2], [-0.1, -D2 + 0.05]], { tile: t, T: 1.1, up: [0, 0, 1], cap: false, c: t === 'char' ? 1.2 : 1 }); from = i; } }
  // broken ends: torn, and black inside
  ends.forEach((on, e) => { if (!on) return; const x = e ? b : a, s = e ? 1 : -1, m = 5, k = 5, at = (i, j) => { const edge = i === 0 || i === m || j === 0 || j === k, o = edge ? 0 : g.R(0.03, 0.13); return P(mix(R0 - 0.06, R1 + 0.06, i / m), x + (s * o) / 3, mix(-D2, D2, j / k)); }, Q = times(m + 1, (i) => times(k + 1, (j) => at(i, j))); skin(g, m + 1, k + 1, (i, j) => Q[i][j], { tile: 'char', T: 0.8, sharp: true, out: () => [-sin(x) * s, cos(x) * s, 0], c: 1.3 }); });
}
const clampTo = (x, y, one, e) => { const m = (((x + y) / 2 / one) % 1 + 1) % 1, w = (y - x) / one / 2; return min(1, max(0, m + (e ? w : -w))); };
// a ray: a long pyramid with a ridge down its face. k: how much of it is left
function ray(g, a, l, w, { k = 1, tile = 'gold', from = R1, c = 1, wave = 0 } = {}) {
  const X = [cos(a), sin(a), 0], Y = [-sin(a), cos(a), 0], at = (t, s, z) => add(add(add([0, 0, 0], X, from - 0.02 + l * t), Y, s * w * (1 - t) + wave * sin(t * PI) * l), [0, 0, z * (1 - t * 0.85)]), N = wave ? 4 : 1;
  for (let i = 0; i < N; i++) { const t0 = (i / N) * k, t1 = ((i + 1) / N) * k; for (const z of [1, -1]) for (const s of [1, -1]) g.quad([at(t0, 0, z * 0.13), at(t1, 0, z * 0.13), at(t1, s, z * 0.03), at(t0, s, z * 0.03)], g.patch(tile, w, l / N, 1), { n: unit(add(add([0, 0, z], Y, s * 0.55), X, 0.12)), c: c * (s > 0 ? 1.08 : 0.92) }); for (const s of [1, -1]) g.quad([at(t0, s, 0.03), at(t1, s, 0.03), at(t1, s, -0.03), at(t0, s, -0.03)], g.patch(tile, 0.06, l / N, 1), { n: Y.map((v) => v * s), c }); }
  if (k < 1) for (const s of [1, -1]) g.quad([at(k, 0, 0.13), at(k, s, 0.03), at(k, s, -0.03), at(k, 0, -0.13)], g.patch('char', 0.1, 0.1), { n: X, c: 1.2 });
}
function stub(g, x, z, h, lean, seed) { // one of the pillars it used to be chained between
  g.at({ p: [x, 0, z], r: [lean[0], 0, lean[1]] }, () => { g.box([0, 0.1, 0], [1.0, 0.24, 1.0], { tile: 'marble', bevel: 0.04 }); g.lathe([[0.46, 0.22], [0.48, 0.28], [0.44, 0.35], [0.38, 0.38], [0.41, 0.44], [0.37, 0.5]], { n: 18, ...AU }); g.lathe([[0.34, 0.48], [0.335, h - 0.42]], { n: 18, tile: 'marble', T: 1.3 }); g.lathe([[0.34, h - 0.46], [0.39, h - 0.43], [0.39, h - 0.22], [0.34, h - 0.19]], { n: 18, ...AU });
    const L = new Lump(seed); L.put((a, y, b) => max(Math.hypot(a, b) - 0.335, abs(y - h) - 0.3), [-0.34, h - 0.3, -0.34], [0.34, h + 0.3, 0.34], 0); for (let i = 0; i < 4; i++) { const q = i * 1.7 + seed; L.cut([cos(q) * 0.1, h + 0.06 + 0.07 * i, sin(q) * 0.1], [cos(q) * 0.7, 1, sin(q) * 0.7], 0); } L.cast(g, { cell: 0.045, tris: 300, tile: 'marble', T: 1, sharp: true, look: (p, n) => 0.9 + 0.2 * n[1] }); });
}
export const UNSETTING = [(make) => {
  make('unsetting', 'unsettingRing', (g) => {
    // what holds it up: two steps, and a cradle of marble that has split down the middle
    g.box([0, 0.13, 0], [4.7, 0.26, 2.1], { tile: 'marble', cuts: 5, bevel: 0.055 }).box([0, 0.36, 0], [3.7, 0.22, 1.66], { tile: 'marble', cuts: 4, bevel: 0.05 });
    const L = new Lump(1701); L.slab([0, 0.86, 0], [2.9, 0.9, 1.2], 0.04, 0.05).slab([0, 1.32, 0], [3.1, 0.2, 1.34], 0.04, 0.03); L.put((x, y, z) => max(Math.hypot(x, y - C) - R1 - 0.02, abs(z) - D2 - 0.02), [-2, 0.4, -0.4], [2, 2, 0.4], 0.01, true); L.put((x, y, z) => { const w = 0.05 + 0.13 * max(0, y - 0.55); return abs(x + 0.1 + 0.09 * sin(y * 9) + 0.05 * sin(z * 7)) - w; }, [-0.6, 0.62, -0.8], [0.5, 1.6, 0.8], 0.015, true); for (const [p, n] of [[[1.42, 1.36, 0.55], [1, 0.8, 0.9]], [[-1.4, 1.34, -0.6], [-1, 0.7, -0.8]], [[-1.46, 1.3, 0.62], [-0.5, 0.5, 1]]]) L.cut(p, n); L.cast(g, { cell: 0.05, tris: 1900, tile: 'marble', T: 1.4, sharp: false, look: (p, n) => { const k = mix(0.42, 1, ease(0.15, 1.1, Math.hypot(p[0] * 0.8, (p[1] - 0.9) * 0.6))); return [k * (0.94 + 0.12 * n[1]), k * (0.93 + 0.12 * n[1]), k * (0.92 + 0.12 * n[1])]; } });
    both((s) => { for (const z of [0.63, -0.63]) { g.box([s * 1.0, 0.86, z], [0.62, 0.5, 0.06], { ...AU, bevel: 0.02 }); g.at({ p: [s * 1.0, 0.86, z + Math.sign(z) * 0.03], r: [z > 0 ? PI / 2 : -PI / 2, 0, 0] }, () => g.lathe([[0.17, 0], [0.15, 0.04], [0.08, 0.06], [0, 0.075]], { n: 12, ...AU, c: 1.1 })); } });
    // the fire got into the stone
    const E = new Lump(1703); E.blob([-0.1, 0.6, 0.0], [0.62, 0.42, 0.52], 0.1).blob([-0.2, 0.47, 0.72], [0.7, 0.09, 0.24], 0.1).blob([-0.1, 0.94, 0.2], [0.22, 0.24, 0.3], 0.12); E.warp = (x, y, z) => 0.03 * sin(x * 14 + y * 6) * cos(z * 13 + y * 5); E.cut([0, 0.44, 0], [0, -1, 0]).cast(g, { cell: 0.045, tris: 800, tile: 'ember', T: 1, look: () => 1.15 });
    g.at({ p: [0, C, 0] }, () => {
      arc(g, OPEN[1], OPEN[0] + TAU);
      // sixteen rays about it, long and short by turns. Low down they burnt away
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + 0.02, up = sin(a), h = heat(a); if (up < -0.86 || (a > OPEN[0] - 0.05 && a < OPEN[1] + 0.05)) continue; const long = i % 2 === 0; ray(g, a, long ? 0.92 : 0.6, long ? 0.2 : 0.15, { tile: h > 0.4 ? 'char' : 'gold', k: h > 0.5 ? 0.55 : i === 9 ? 0.62 : 1, c: h > 0.4 ? 1.35 : 1.04, wave: long ? 0 : 0.09 }); }
      // clamps at the quarters, with an eye in each for the chain
      for (const a of [PI * 0.5 + 0.06, PI, 0]) g.at({ r: [0, 0, a] }, () => { g.box([(R0 + R1) / 2, 0, 0], [R1 - R0 + 0.22, 0.34, DEPTH + 0.14], { ...FE, bevel: 0.05 }); for (const z of [1, -1]) for (const x of [R0 + 0.06, R1 - 0.06]) rivet(g, [x, 0, z * (D2 + 0.07)], [0, 0, z], 0.06, 'gold'); });
      both((s) => ring(g, times(14, (i) => { const a = (i / 14) * TAU; return [s * (R1 + 0.24) + cos(a) * 0.15, sin(a) * 0.15 - 0.06, 0]; }), 0.045, { n: 6, tile: 'iron' }));
    });
    stub(g, -3.25, -0.35, 1.75, [0.04, 0.09], 1711); stub(g, 3.3, -0.25, 1.25, [-0.05, -0.12], 1713);
    chain(g, sag([-3.6, C - 0.2, 0], [-3.4, 1.42, -0.3], 0.02, 8), { L: 0.36, r: 0.045, n: 5 }); chain(g, curve([[3.6, C - 0.2, 0], [3.64, 2.6, -0.02], [3.6, 1.0, 0.1], [3.52, 0.2, 0.42], [3.1, 0.07, 0.78], [2.6, 0.06, 0.86], [2.3, 0.06, 0.72]], 4), { L: 0.36, r: 0.045, n: 5 });
    // The piece that is missing lies where it fell
    g.at({ p: [1.75, 0.21, 1.42], r: [-PI / 2 + 0.12, 0, 0.35] }, () => g.at({ p: [-2.1, -2.2, 0] }, () => { arc(g, OPEN[0] + 0.05, OPEN[1] - 0.06); ray(g, 0.87, 0.6, 0.15, { wave: 0.09 }); }));
    const S = new Lump(1721); for (const [x, z, r] of [[-1.5, 1.3, 0.2], [-1.95, 1.12, 0.13], [-1.1, 1.42, 0.11], [0.45, 1.24, 0.14], [2.75, 1.5, 0.11], [-2.4, 0.95, 0.18]]) S.rock([x, r * 0.5, z], [r * 1.2, r * 0.8, r], 9); S.cut([0, 0, 0], [0, -1, 0]).cast(g, { cell: 0.036, tris: 420, tile: 'marble', T: 1, sharp: true, look: (p, n) => 0.8 + 0.25 * n[1] });
    socket(g, 'ember', [-0.1, 1.0, 0.5], { radius: 0.5 }); for (const a of [-2.55, -1.35]) socket(g, 'ember', add([0, C, 0], P((R0 + R1) / 2, a, D2)), { radius: 0.3 }); socket(g, 'sun', [0, C, 0], { radius: R0 }); socket(g, 'smoke', [-1.4, C - 2.7, 0]);
  }, { origin: 'base', reach: 0.8, deep: 0.45, rays: 32 });
  // The ring within the ring: hung on two pins, never quite square to it
  make('unsetting', 'unsettingRing', (g) => {
    g.at({ r: [0.34, 0, 0] }, () => { const n = 44, r = 1.92; sweep(g, times(n, (i) => P(r, (i / n) * TAU)), [[-0.1, 0.09], [-0.06, 0.13], [0.06, 0.13], [0.1, 0.09], [0.1, -0.09], [0.06, -0.13], [-0.06, -0.13], [-0.1, -0.09]], { ...AU, up: [0, 0, 1], closed: true }); for (const z of [0.13, -0.13]) ring(g, times(n, (i) => P(r, (i / n) * TAU, z)), 0.03, { n: 4, tile: 'char' });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = i % 3 ? 0.26 : 0.5; g.tube([P(r - 0.08, a), P(r - 0.08 - l, a)], (t) => 0.062 * (1 - t) + 0.004, { n: 4, ...AU }); g.at({ p: P(r + 0.09, a), r: [0, 0, a - PI / 2] }, () => g.lathe([[0.06, 0], [0.05, 0.04], [0, 0.07]], { n: 7, ...AU })); } });
    both((s) => { g.tube([[s * 1.95, 0, 0], [s * 2.78, 0, 0]], 0.062, { n: 8, tile: 'iron' }); g.at({ p: [s * 2.24, 0, 0], r: [0, 0, PI / 2] }, () => g.lathe([[0.06, -0.09], [0.12, -0.05], [0.12, 0.05], [0.06, 0.09]], { n: 10, ...AU })); });
  }, { part: 'inner', at: [0, C, 0], axis: [1, 0, 0], range: [-PI, PI], ground: false, reach: 0.4, deep: 0.3 });
}];
