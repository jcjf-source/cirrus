// The Silent Sea: the bow of a flagship that was run ashore, a bell buoy with no water under it, and what the pearl divers prayed to.
// After concept-art/realms/05_silent_sea, options a, b and c
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, sin, sub, unit } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, chain, clamp, ease, hoop, plate, ring, rivet, sag, skin, socket, sweep, times } from './propkit2.mjs';

const FE = { tile: 'iron', T: 0.9 }, RU = { tile: 'rust', T: 0.8 }, AU = { tile: 'gold', T: 0.8 }, VE = { tile: 'verdigris', T: 1 }, WO = { tile: 'wood', T: 1.3 }, DK = { tile: 'dark', T: 1.2 };
const SALT = (p, n) => { const k = 0.84 + 0.2 * n[1]; return [k, k * 1.01, k * 1.03]; };
// salt, drifted up against whatever stands in it: heaps of it, flat where they meet the ground
function drift(g, seed, heaps, { tris = 1400, cell = 0.075 } = {}) { const L = new Lump(seed); for (const [x, z, rx, h, rz] of heaps) L.blob([x, 0, z], [rx, h, rz], 0.3); L.warp = (x, y, z) => 0.02 * sin(x * 5 + z * 3) + 0.012 * sin(z * 11 - x * 4); L.cut([0, 0, 0], [0, -1, 0]).cast(g, { cell, tris, tile: 'salt', T: 1.5, look: SALT }); }
// salt that has grown into blocks
function crystals(g, seed, spots) { const R = g.R; for (const [x, y, z, s] of spots) for (let i = 0; i < 4; i++) g.at({ p: [x + R(-1, 1) * s, y + s * 0.2, z + R(-1, 1) * s], r: [R(-0.6, 0.6), R(TAU), R(-0.6, 0.6)] }, () => g.box([0, 0, 0], times(3, () => s * R(0.6, 1.2)), { tile: 'salt', T: 1, bevel: 0.01, c: 1.05 })); }
function barnacles(g, n, where) { for (let i = 0; i < n; i++) { const [p, N, s = 1] = where(i), y = unit(N), a = Math.atan2(y[0], y[2]), r = g.R(0.03, 0.065) * s; g.at({ p, r: [Math.acos(clamp(y[1], -1, 1)), a, 0] }, () => g.lathe([[r, -0.015], [r * 0.62, r * 0.8], [r * 0.34, r * 0.72], [0, r * 0.3]], { n: 6, tile: 'shell', T: 0.5, ripple: 0.1, c: 1.05 })); } }
// an anchor as tall as l: its ring at the top, its crown at the origin
function anchor(g, l) {
  const w = l * 0.34, arm = curve([[-w, l * 0.3, 0], [-w * 0.8, l * 0.1, 0], [0, -0.02, 0], [w * 0.8, l * 0.1, 0], [w, l * 0.3, 0]], 4);
  sweep(g, [[0, 0, 0], [0, l * 0.5, 0], [0, l * 0.93, 0]], SQUARE(0.17, 0.13), { ...FE, size: (t) => 1.15 - 0.4 * t }); sweep(g, arm, SQUARE(0.17, 0.13), { ...FE, size: (t) => 1.15 - 0.9 * abs(t - 0.5) });
  both((s) => g.at({ p: [s * w * 0.93, l * 0.27, 0], r: [0, 0, s * -0.36] }, () => plate(g, [[0, 0.3], [-0.17, 0.05], [-0.13, -0.13], [0.13, -0.13], [0.17, 0.05]], -0.1, -0.03, { ...RU, bevel: 0.015 })));
  g.at({ p: [0, l * 0.82, 0], r: [PI / 2, 0, 0] }, () => g.lathe([[0.02, -l * 0.3], [0.08, -l * 0.29], [0.06, -l * 0.26], [0.1, 0], [0.06, l * 0.26], [0.08, l * 0.29], [0.02, l * 0.3]], { n: 8, ...DK })); ring(g, hoop(0.17, 0, 14, 'z').map((p) => add(p, [0, l * 0.93 + 0.14, 0])), 0.035, { n: 5 });
}
// A lantern on its own foot, its glass standing at the origin: h high
function lantern(g, r, h) {
  g.lathe([[r * 1.25, -0.1], [r * 1.3, -0.04], [r * 1.05, 0]], { n: 12, ...VE }); g.lathe([[r * 0.8, 0], [r * 0.92, h * 0.35], [r * 0.86, h * 0.75], [r * 0.6, h]], { n: 12, tile: 'lamp', T: 0.9, c: 1.15 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, q = (k, y) => [sin(a) * k, y, cos(a) * k]; g.tube([q(r * 1.02, -0.02), q(r * 1.06, h * 0.5), q(r * 0.95, h)], 0.022, { n: 4, tile: 'verdigris' }); } ring(g, hoop(r * 1.06, h * 0.5, 14), 0.02, { tile: 'verdigris' });
  g.lathe([[r * 1.2, h - 0.03], [r * 1.24, h + 0.02], [r * 0.9, h + r * 0.45], [r * 0.4, h + r * 0.75], [r * 0.24, h + r * 0.82], [r * 0.3, h + r * 1.05], [0, h + r * 1.3]], { n: 12, ...VE }); socket(g, 'lamp', [0, h * 0.5, 0], { radius: r });
}

/* ---------- the prow. u: 0 at her stem, 1 where she broke; t: 0 at the keel, 1 at the rail ---------- */
const H = 4.3, STEM = (t) => 1.0 + 1.75 * t ** 1.7, side = (s, u, t, out = 0) => { const w = (0.1 + 2.05 * u ** 0.62 * (0.12 + 0.88 * t ** 0.62)) + out; return [s * w, H * t + 0.35 * t * (1 - u) ** 2, mix(STEM(t), -3.1, u) + out * 0.25]; };
const ROWS = 12;
function feather(g, a, d, l, w, n, c = 1) { // gold, laid along d from a, facing n
  const D = unit(d), X = unit(cross(D, n)), V = [[0, 0.5], [0.3, 1], [0.75, 0.85], [1, 0.05]], at = (k, s) => add(add(add(a, D, V[k][0] * l), X, s * w * V[k][1]), n, s ? 0.0 : 0.045);
  for (const s of [1, -1]) for (let k = 1; k < 4; k++) g.quad([at(k - 1, 0), at(k, 0), at(k, s), at(k - 1, s)], g.patch('gold', w, l / 3, 0.7), { n: unit(add(n, X, s * 0.5)), c: c * (s > 0 ? 1.08 : 0.9) });
}
function hull(g) {
  const R = g.R;
  both((s) => {
    for (let k = 0; k < ROWS; k++) {
      const t0 = k / ROWS, t1 = (k + 1) / ROWS, end = 0.93 - 0.2 * abs(sin(k * 2.3 + s)) - (k > 9 ? 0.12 : 0), gaps = s > 0 ? { 5: [0.36, 0.55], 6: [0.42, 0.62] }[k] : { 3: [0.5, 0.62], 7: [0.3, 0.44] }[k], tile = k === 8 || k === 9 ? 'paint' : k % 5 === 2 ? 'dark' : 'wood', c = R(1.0, 1.22);
      for (const [a, b] of gaps ? [[0, gaps[0]], [gaps[1], end]] : [[0, end]]) {
        const n = max(3, Math.round((b - a) * 13)), ragged = [a ? R(-0.03, 0.03) : 0, b < 1 ? R(-0.04, 0.04) : 0], at = (e, out) => (i, j) => { const f = j / n, u = mix(a, b, f) + (j === 0 ? ragged[0] : j === n ? ragged[1] * (i ? 1 : -1) : 0); return side(s, u, i ? t1 + 0.006 : t0, out + (i ? 0.0 : 0.055) * e); };
        const uv = (i, j) => { const f = (j / n) * (b - a) * 3.4 + k * 0.37, q = ((f % 2) + 2) % 2; return g.uv(tile, i ? 0.05 + 0.3 * (k % 3) : 0.3 + 0.3 * (k % 3), q > 1 ? 2 - q : q); };
        skin(g, 2, n + 1, at(1, 0), { uv, out: () => [s, 0.12, 0.35], c }); skin(g, 2, n + 1, at(0, -0.07), { uv, out: () => [-s, 0, -0.2], c: c * 0.62 });
        skin(g, 2, n + 1, (i, j) => { const p = at(1, 0)(0, j); return i ? p : side(s, clamp(mix(a, b, j / n), 0, 1), t0, -0.07); }, { uv, out: () => [0, -1, 0], c: 0.4 });
        for (const [j, z] of [[0, 1], [n, -1]]) if (j ? true : a) { const p = [at(1, 0)(0, j), at(1, 0)(1, j), at(0, -0.07)(1, j), at(0, -0.07)(0, j)]; g.quad(p, g.patch('dark', 0.1, 0.3), { n: [0, 0, z], c: 1.2 }); }
        for (let j = 1; j < n; j += 2) rivet(g, add(side(s, mix(a, b, j / n), mix(t0, t1, 0.3)), [s * 0.045, 0, 0]), [s, 0, 0.3], 0.024, 'iron');
      }
    }
    // her ribs. Behind the break they stand by themselves, and no two are as long
    for (const [u, top] of [[0.22, 1], [0.38, 1], [0.54, 1.02], [0.7, 1.05], [0.86, s > 0 ? 1.16 : 0.92], [1.0, s > 0 ? 0.88 : 1.12], [1.13, s > 0 ? 1.02 : 0.6]]) { const n = 9, P = times(n, (i) => { const t = mix(0.02, top, i / (n - 1)); return add(side(s, u, min(t, 1), -0.17), [t > 1 ? -s * (t - 1) * 1.6 : 0, max(0, t - 1) * H, 0]); }); sweep(g, P, SQUARE(0.17, 0.2), { tile: u > 0.8 ? 'wood' : 'dark', T: 1.3, up: [0, 0, 1], size: (t) => 1.15 - 0.35 * t }); }
    // rails: two mouldings, gilt on the upper as far as it lasted
    for (const [t, w, tile, e] of [[1.0, 0.17, 'gold', 0.74], [0.66, 0.13, 'dark', 0.78]]) sweep(g, times(13, (i) => side(s, (i / 12) * e, t, 0.045)), RIB(w, 0.2, 0.32), { tile, T: 0.9, up: [0, 1, 0] });
    for (let i = 1; i < 8; i++) { const p = side(s, i * 0.085, 1, -0.03); g.lathe; g.at({ p }, () => g.lathe([[0.06, 0], [0.04, 0.06], [0.07, 0.2], [0.04, 0.36], [0.06, 0.42]], { n: 7, ...WO })); }
    sweep(g, times(9, (i) => add(side(s, 0.02 + i * 0.077, 1, -0.03), [0, 0.46, 0])), SQUARE(0.16, 0.1), { ...DK, up: [0, 1, 0] });
    // the eye her chain comes out of
    const e = side(s, 0.17, 0.74, 0.05), n = unit([s, 0.1, 0.75]); g.at({ p: e, r: [PI / 2 - 0.1, Math.atan2(n[0], n[2]), 0] }, () => g.lathe([[0.1, -0.03], [0.24, -0.02], [0.26, 0.05], [0.18, 0.1], [0.12, 0.05], [0.1, -0.03]], { n: 14, ...FE })); g.at({ p: add(e, n, 0.02), r: [PI / 2 - 0.1, Math.atan2(n[0], n[2]), 0] }, () => g.lathe([[0.13, 0], [0, 0.005]], { n: 10, ...DK, c: 0.2 }));
  });
  // the stem and the keel, and the deck she carried
  sweep(g, [...times(3, (i) => [0, 0, -3.9 + i * 2.2]), ...times(9, (i) => [0, H * (i / 8) * 1.05 + 0.02 + 0.34 * (i / 8), STEM(i / 8) + 0.08])], SQUARE(0.3, 0.34), { ...DK, up: (i) => (i < 3 ? [0, 1, 0] : [0, 0.4, 1]) });
  for (let k = -6; k <= 6; k++) { const x = k * 0.27, from = STEM(0.86) - 0.25 - abs(k) * 0.33, to = -0.9 - R(1.1), y = H * 0.87; if (from - to < 0.4 || k === 3) continue; g.box([x, y, (from + to) / 2], [0.25, 0.07, from - to], { ...WO, bevel: 0.012, c: R(0.85, 1.1) }); }
  for (const z of [1.1, 0.1, -0.8]) { const w = 1.75 - max(0, z) * 0.55; g.box([0, H * 0.87 - 0.12, z], [w * 2, 0.17, 0.17], { ...DK, bevel: 0.02 }); }
  // the bowsprit, broken off short, and its last irons
  const a = [0, H * 0.93, 0.9], b = [0, H * 1.36, 4.15]; g.tube([a, [0, H * 1.145, 2.5], b], (t) => 0.2 - 0.05 * t, { n: 10, ...WO }); const d = unit(sub(b, a)); for (let i = 0; i < 7; i++) { const q = i * 0.9, l = R(0.12, 0.42); g.tube([add(b, [cos(q) * 0.08, sin(q) * 0.08, -0.02]), add(add(b, [cos(q) * 0.1, sin(q) * 0.1, 0]), d, l)], (t) => 0.055 * (1 - t) + 0.004, { n: 4, ...WO, c: 1.15 }); }
  for (const t of [0.35, 0.62, 0.92]) { const p = [0, 1, 2].map((k) => mix(a[k], b[k], t)); g.at({ p, r: [Math.acos(d[1]), 0, 0] }, () => g.lathe([[0.19, -0.06], [0.215, -0.05], [0.215, 0.05], [0.19, 0.06]], { n: 10, ...FE })); }
  both((s) => g.tube(sag([0, H * 1.32, 3.85], side(s, 0.16, 1.02), 0.12, 6), 0.028, { n: 4, tile: 'rope', T: 0.4 })); g.tube(sag([0.03, H * 1.3, 3.7], [0.1, H * 0.84, 3.35], -0.02, 5), 0.026, { n: 4, tile: 'rope', T: 0.4 });
}
// She went before them, with her hands over her eyes
function figurehead(g) {
  g.at({ p: [0, 2.6, 2.32], r: [0.42, 0, 0], s: 1.12 }, () => {
    const L = new Lump(2101), AUC = (p, n) => 0.86 + 0.22 * n[1] + 0.1 * n[2];
    L.run([[0, -1.3, -0.62], [0, -0.75, -0.28], [0, -0.2, -0.04], [0, 0.16, 0.06]], (t) => 0.12 + 0.17 * sin(min(1, t * 1.15) * 1.7), 0.1).blob([0, 0.42, 0.1], [0.235, 0.29, 0.17], 0.12).blob([0, 0.62, 0.08], [0.3, 0.1, 0.13], 0.1).run([[0, 0.66, 0.08], [0, 0.84, 0.12]], 0.075, 0.05).blob([0, 0.99, 0.15], [0.135, 0.18, 0.16], 0.03);
    both((s) => { L.blob([s * 0.1, 0.45, 0.21], [0.1, 0.1, 0.1], 0.08).run([[s * 0.3, 0.62, 0.08], [s * 0.43, 0.48, 0.3], [s * 0.36, 0.66, 0.42]], (t) => 0.088 - 0.03 * t, 0.04).run([[s * 0.36, 0.66, 0.42], [s * 0.2, 0.9, 0.37], [s * 0.05, 1.02, 0.31]], (t) => 0.062 - 0.012 * t, 0.03); L.run([[s * 0.1, 1.1, 0.05], [s * 0.19, 0.92, -0.04], [s * 0.24, 0.66, -0.12], [s * 0.2, 0.35, -0.16]], (t) => 0.1 - 0.05 * t, 0.06); });
    L.warp = (x, y, z) => (y < 0.2 ? 0.016 * sin(Math.atan2(x, z + 0.2) * 13 + y * 3) * ease(0.25, -0.2, y) : y > 0.95 && z < 0.12 ? 0.012 * sin(x * 60 + y * 20) : 0);
    L.cast(g, { cell: 0.033, tris: 4200, tile: 'gold', T: 0.9, look: AUC });
    // a crown of the points of a compass
    g.at({ p: [0, 1.13, 0.1], r: [-0.25, 0, 0] }, () => { ring(g, hoop(0.17, 0, 14), 0.022, { n: 5, tile: 'gold' }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.tube([[sin(a) * 0.17, 0, cos(a) * 0.17], [sin(a) * 0.26, i % 2 ? 0.12 : 0.24, cos(a) * 0.26]], (t) => 0.03 * (1 - t) + 0.003, { n: 4, ...AU }); } });
  });
  // her wings are laid back along the planks
  both((s) => { for (const [row, n, l, w, lift] of [[0, 9, 1.75, 0.17, 0.1], [1, 8, 1.1, 0.15, 0.16], [2, 7, 0.62, 0.13, 0.22]]) for (let i = n - 1; i >= 0; i--) { const f = i / (n - 1), u = 0.07 + 0.05 * (1 - f), t = mix(0.52, 0.84, f), p = side(s, u, t, lift + 0.02 * (i % 2)), q = side(s, u + 0.16, t + mix(-0.035, 0.2, f), lift + 0.1 + 0.02 * (i % 2)); feather(g, p, sub(q, p), l * mix(0.68, 1, f), w, unit([s, 0.25, 0.42]), 0.94 + row * 0.06); } g.tube(times(6, (i) => side(s, 0.12 - i * 0.012, mix(0.5, 0.86, i / 5), 0.24)), (t) => 0.1 + 0.05 * t, { n: 7, ...AU, cap: true }); });
}

/* ---------- the pearl ---------- */
const RAD = 1.95, EDGE = 1.32, FL = 15;
// one valve, its hinge at the origin, opening up +y, hollow towards +z. k: how deep
const valve = (k) => (f, v, d) => { const a = mix(-EDGE, EDGE, f), rib = cos(a * FL * 1.18), r = v * RAD * (1 - 0.1 * (a / EDGE) ** 2) * (1 + 0.045 * rib * v ** 3), pinch = 1 - 0.32 * (1 - v) ** 2; return [sin(a) * r * pinch * 1.05, cos(a) * r + 0.05, -k * sin(min(1, v * 0.93) * PI) ** 0.75 * cos(a * 0.75) + 0.052 * rib * v + 0.26 * v ** 5 + d]; };
function shell(g, k) {
  const at = valve(k), N = FL * 4, M = 11, w = (i) => (i / (M - 1)) ** 0.8, sc = (v) => 0.93 + 0.1 * v;
  skin(g, M, N + 1, (i, j) => at(j / N, w(i), 0), { uv: (i, j) => g.uv('nacre', 0.5 + (j / N - 0.5) * (0.2 + 0.8 * w(i)), 1 - w(i)), out: () => [0, 0.1, 1], c: (i, j) => sc(w(i)) * (1 + 0.07 * cos(mix(-EDGE, EDGE, j / N) * FL * 1.18)) });
  skin(g, M, N + 1, (i, j) => at(j / N, w(i), -0.07 - 0.05 * (1 - w(i))), { uv: (i, j) => g.uv('shell', 0.5 + (j / N - 0.5) * (0.3 + 0.7 * w(i)), 1 - w(i)), out: () => [0, -0.1, -1], c: (i, j) => 0.9 + 0.14 * cos(mix(-EDGE, EDGE, j / N) * FL * 1.18) });
  skin(g, 2, N + 1, (i, j) => at(j / N, 1, i ? 0 : -0.07), { tile: 'shell', T: 0.6, out: (p) => [p[0], p[1], 0], c: 1.12 });
  both((s) => { const f = s > 0 ? 1 : 0; skin(g, M, 2, (i, j) => at(f, w(i), j ? 0 : -0.09), { tile: 'shell', T: 0.6, out: () => [s, -0.4, 0] }); plate(g, [[0, 0.02], [s * 0.72, 0.1], [s * 0.6, 0.42], [s * 0.18, 0.62]], -0.13, -0.03, { tile: 'shell', T: 0.9, bevel: 0.02 }); });
}
function coral(g, p, d, l, r, deep) { const e = add(add(p, d, l), [g.R(-0.08, 0.08), 0.02, g.R(-0.08, 0.08)]); g.tube([p, add(add(p, d, l * 0.5), [g.R(-0.04, 0.04), 0, g.R(-0.04, 0.04)]), e], (t) => r * (1 - 0.35 * t), { n: 5, tile: 'coral', T: 0.5, cap: !deep }); if (deep) for (let i = 0; i < (deep > 2 ? 3 : 2); i++) { const a = g.R(TAU); coral(g, e, unit(add(d, [cos(a) * 0.75, 0.25, sin(a) * 0.75])), l * g.R(0.62, 0.85), r * 0.65, deep - 1); } }
const ball = (g, r, tile, n = 20, c = 1) => g.lathe(times(n / 2 + 1, (i) => { const a = -PI / 2 + (i / (n / 2)) * PI; return [max(0, cos(a) * r), sin(a) * r]; }), { n, tile, T: r * 3.2, c });
function conch(g, s) { const P = times(46, (i) => { const t = i / 45, a = t * TAU * 3.4, r = 0.5 * (1 - t) ** 1.35; return [cos(a) * r, 0.42 * t * 2.1, sin(a) * r]; }); g.at({ s }, () => { g.tube(P, (t) => 0.4 * (1 - t) ** 1.25 + 0.012, { n: 9, tile: 'shell', T: 0.9 }); for (let i = 1; i < 13; i++) { const p = P[i * 2], q = unit([p[0], 0.5, p[2]]), k = (1 - (i * 2) / 45) ** 1.3; g.tube([add(p, q, 0.36 * k), add(p, q, 0.62 * k)], (t) => 0.1 * k * (1 - t) + 0.004, { n: 5, tile: 'shell', T: 0.5, c: 1.12 }); } }); }

const TILT = [0.13, 0, -0.2], FOOT = [0, 0.18, 0], tipped = (p) => { const [a, , c] = TILT, x = p[0] * cos(c) - p[1] * sin(c), y = p[0] * sin(c) + p[1] * cos(c), z = p[2]; return add(FOOT, [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)]); }, HANG = tipped([0, 3.0, 0]);
export const SEA = [(make) => {
  make('sea', 'seaProw', (g) => {
    g.at({ p: [0.15, -0.1, -0.35], r: [-0.05, -0.62, 0.11] }, () => { hull(g); figurehead(g); socket(g, 'gaze', [0, 3.7, 2.9]); });
    drift(g, 2111, [[0.2, 0, 2.6, 0.62, 2.4], [-1.6, 1.7, 1.7, 0.42, 1.2], [1.5, -1.9, 2.0, 0.75, 1.5], [-0.8, 2.6, 1.2, 0.25, 0.8], [2.4, 0.6, 1.1, 0.34, 1.2]], { tris: 1900, cell: 0.09 }); crystals(g, 2113, [[2.3, 0.35, 0.9, 0.22], [-2.3, 0.3, 1.9, 0.18], [0.6, 0.35, 2.3, 0.14]]);
    // her anchor never touched the bottom
    g.at({ p: [1.75, 0.2, 2.05], r: [-0.42, 0.45, 0.2] }, () => anchor(g, 2.0)); chain(g, curve([[-0.05, 3.15, 1.85], [0.55, 1.9, 2.15], [1.2, 0.75, 2.35], [1.65, 0.4, 1.9], [2.0, 1.0, 1.55], [2.02, 1.98, 1.42]], 4), { L: 0.32, r: 0.042, n: 5 });
    for (const [x, z, a, l] of [[-2.6, 0.7, 0.5, 1.5], [-1.0, 3.0, 1.9, 1.1], [2.9, -0.6, -0.5, 1.3]]) g.at({ p: [x, 0.22, z], r: [0.09, a, 0.12] }, () => g.box([0, 0, 0], [l, 0.09, 0.27], { ...WO, bevel: 0.014 }));
    socket(g, 'mist', [0, 0.4, 0.6], { radius: 2.4 });
  }, { origin: 'base', reach: 0.9, deep: 0.5, rays: 28 });
}, (make) => {
  make('sea', 'seaBuoy', (g) => {
    drift(g, 2121, [[0.1, 0, 1.9, 0.5, 1.7], [-1.0, 0.9, 1.2, 0.3, 0.9], [1.2, -0.5, 1.2, 0.36, 1.1]]); crystals(g, 2123, [[-1.35, 0.25, 0.95, 0.17], [1.5, 0.25, 0.5, 0.2]]);
    g.at({ p: FOOT, r: TILT }, () => {
      // the drum: red lead above, and a green line where the sea came up to
      g.lathe([[0.7, -0.15], [1.18, 0.12], [1.3, 0.3], [1.3, 0.3], [1.3, 0.62]], { n: 22, ...VE, c: 0.85 }); for (const P of [[[1.3, 0.62], [1.38, 0.64], [1.38, 0.64], [1.38, 0.8], [1.38, 0.8], [1.3, 0.82]], [[1.3, 0.82], [1.3, 1.22], [1.3, 1.22], [1.24, 1.29]], [[1.24, 1.29], [1.24, 1.29], [1.16, 1.29], [1.16, 1.29], [1.16, 1.25]]]) g.lathe(P, { n: 24, ...RU }); g.lathe([[1.16, 1.25], [0.6, 1.27], [0, 1.28]], { n: 24, ...FE }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = (r, y) => [sin(a) * r, y, cos(a) * r]; g.bar(q(1.31, 0.82), q(1.31, 1.22), 0.07, FE); g.bar(q(1.14, 1.27), q(0.3, 1.29), 0.05, FE); }
      for (let i = 0; i < 22; i++) { const a = ((i + 0.5) / 22) * TAU; rivet(g, [sin(a) * 1.37, 0.72, cos(a) * 1.37], [sin(a), 0, cos(a)], 0.04, 'iron'); }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; ring(g, hoop(0.17, 0, 12, 'x').map(([x, y, z]) => { const r = 1.36 + y; return [sin(a) * r + cos(a) * x + cos(a) * z, 1.0 + (z * 0), cos(a) * r - sin(a) * z]; }), 0.04, { n: 5 }); }
      // the cage: four legs, two hoops and the braces between
      const leg = (i, t) => { const a = (i / 4) * TAU + PI / 4, r = mix(0.98, 0.42, t); return [sin(a) * r, mix(1.3, 3.55, t), cos(a) * r]; };
      for (let i = 0; i < 4; i++) { sweep(g, [leg(i, 0), leg(i, 0.5), leg(i, 1)], SQUARE(0.12, 0.12), { ...FE, up: [0, 0, 1] }); const p = leg(i, 0.02); g.box([p[0], 1.37, p[2]], [0.3, 0.07, 0.3], { ...FE, bevel: 0.015 }); if (i !== 0) { g.bar(leg(i, 0.02), leg((i + 1) % 4, 0.34), 0.055, FE); g.bar(leg((i + 1) % 4, 0.02), leg(i, 0.34), 0.055, FE); } }
      for (const [t, r] of [[0.36, 0.04], [0.98, 0.05]]) ring(g, hoop(mix(0.98, 0.42, t) + 0.02, mix(1.3, 3.55, t), 20), r, { n: 5 });
      g.lathe([[0.1, 3.42], [0.55, 3.5], [0.66, 3.55], [0.66, 3.63], [0.3, 3.7]], { n: 16, ...VE }); both((s) => g.bar([s * 0.5, 3.03, 0], [s * 0.1, 3.03, 0], 0.09, FE)); g.bar([0, 3.05, 0], [0, 3.45, 0], 0.07, FE);
      g.at({ p: [0, 3.78, 0] }, () => lantern(g, 0.34, 0.72)); // and the cross of iron that was to be seen by day
      g.tube([[0, 4.9, 0], [0, 5.55, 0]], 0.03, { n: 5, tile: 'iron' }); for (const a of [0, PI / 2]) g.at({ p: [0, 5.45, 0], r: [0, a, 0] }, () => { plate(g, [[-0.3, 0.3], [-0.2, 0.3], [0.3, -0.2], [0.3, -0.3], [0.2, -0.3], [-0.3, 0.2]], -0.02, 0.02, { ...FE, bevel: 0.006 }); plate(g, [[0.3, 0.3], [0.2, 0.3], [-0.3, -0.2], [-0.3, -0.3], [-0.2, -0.3], [0.3, 0.2]], -0.02, 0.02, { ...FE, bevel: 0.006 }); });
      // what grew on it, all from below the line
      barnacles(g, 70, (i) => { const a = g.R(TAU), y = g.R(0.2, 0.64); return [[sin(a) * 1.29, y, cos(a) * 1.29], [sin(a), 0.1, cos(a)], g.R(0.8, 1.7)]; });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + g.R(0.4), l = g.R(0.35, 0.7), o = [sin(a), 0, cos(a)], X = [cos(a), 0, -sin(a)], n = 5; skin(g, n, 3, (r, j) => add(add([0, 0.62 - (r / (n - 1)) * l, 0], o, 1.34 + 0.05 * sin(r * 1.7 + i)), X, (j - 1) * 0.075 * (1 - (r / n) ** 2) + 0.05 * sin(r * 1.2 + i * 2)), { tile: 'weed', T: 0.6, out: () => o, thin: 1 }); }
    });
    chain(g, curve([[-1.32, 0.95, 0.62], [-1.75, 0.3, 1.05], [-1.7, 0.2, 1.55], [-1.0, 0.2, 1.9], [-0.1, 0.12, 1.85], [0.7, 0.1, 2.1], [1.45, 0.1, 1.75]], 4), { L: 0.32, r: 0.042, n: 5 });
    // the stone it was tied to
    const S = new Lump(2125); S.slab([1.75, 0.24, 1.55], [0.85, 0.62, 0.75], 0.08, 0).cut([2.1, 0.5, 1.9], [1, 0.8, 0.7]).cut([1.4, 0.5, 1.2], [-1, 1.2, -0.6]).cut([0, 0, 0], [0, -1, 0]).cast(g, { cell: 0.05, tris: 260, tile: 'salt', T: 1, sharp: true, look: (p, n) => 0.5 + 0.12 * n[1] }); ring(g, hoop(0.16, 0, 12, 'z').map((p) => add(p, [1.62, 0.62, 1.72])), 0.035, { n: 5 });
  }, { origin: 'base', reach: 0.6, deep: 0.5, rays: 28 });
  make('sea', 'seaBuoy', (g) => g.at({ r: TILT }, () => {
    g.lathe([[0.4, -0.98], [0.44, -0.97], [0.37, -0.78], [0.29, -0.52], [0.25, -0.3], [0.16, -0.17], [0.05, -0.12], [0.05, 0.02], [0, 0.03]], { n: 18, ...VE, c: 1.08 }); g.lathe([[0.2, -0.3], [0.25, -0.55], [0.38, -0.95], [0.4, -0.98]].reverse(), { n: 18, ...VE, c: 0.45 }); for (const [r, y] of [[0.395, -0.88], [0.3, -0.56], [0.255, -0.34]]) ring(g, hoop(r + 0.012, y, 18), 0.017, { tile: 'gold' });
    g.tube([[0, -0.3, 0], [0.05, -1.02, 0]], 0.025, { n: 5, tile: 'iron' }); g.at({ p: [0.05, -1.05, 0] }, () => ball(g, 0.085, 'iron', 8)); socket(g, 'ring', [0, -0.95, 0]);
  }), { part: 'bell', at: HANG, axis: [0, 0, 1], range: [-0.24, 0.24], ground: false, reach: 0.3, deep: 0.3 });
}, (make) => {
  const HINGE = [0, 0.92, -0.95];
  make('sea', 'seaPearl', (g) => {
    drift(g, 2131, [[0, 0.1, 2.3, 0.5, 1.9], [-1.5, 0.9, 1.2, 0.3, 0.9], [1.6, 0.6, 1.2, 0.34, 1.0], [0, -0.6, 1.8, 0.8, 1.2]]);
    // the lower half, open like two hands
    g.at({ p: HINGE, r: [-PI / 2 - 0.24, 0, PI] }, () => shell(g, 0.62));
    // the pearl. Whoever knelt here has left what they had
    g.at({ p: [0, 1.28, 0.12] }, () => ball(g, 0.6, 'nacre', 28, 1.16)); socket(g, 'pearl', [0, 1.28, 0.12], { radius: 0.6 });
    for (const [x, y, z, r] of [[-0.74, 0.69, 0.3, 0.17], [-0.62, 0.68, 0.56, 0.11], [0.76, 0.68, 0.34, 0.14], [0.98, 0.74, 0.1, 0.1], [0.6, 0.68, 0.6, 0.09]]) g.at({ p: [x, y + 0.3, z] }, () => ball(g, r, 'nacre', 14, 1.14));
    for (const [x, y, z, l, r] of [[-1.75, 0.25, -0.35, 0.5, 0.085], [-1.45, 0.3, -0.95, 0.62, 0.1], [1.75, 0.3, -0.7, 0.58, 0.1]]) for (let i = 0; i < 2; i++) coral(g, [x + i * 0.12, y, z + i * 0.1], unit([(x > 0 ? 0.3 : -0.3) + i * 0.3, 1, 0.15 - i * 0.4]), l, r, 3);
    g.at({ p: [1.72, 0.46, 0.95], r: [1.25, 0.7, 0.2] }, () => conch(g, 0.85));
    // a diver's helmet, set down with its window to the light
    g.at({ p: [-1.55, 0.56, 1.02], r: [-0.2, 0.42, 0.14] }, () => { g.lathe([[0.46, -0.32], [0.5, -0.28], [0.44, -0.2], [0.3, -0.16], [0.36, -0.08], [0.39, 0.06], [0.36, 0.22], [0.24, 0.36], [0.08, 0.42], [0.08, 0.48], [0, 0.49]], { n: 18, ...VE, c: 1.05 }); for (const [a, r] of [[0, 0.17], [1.35, 0.12], [-1.35, 0.12]]) g.at({ r: [0, a, 0] }, () => g.at({ p: [0, 0.08, 0.35], r: [PI / 2, 0, 0] }, () => { g.lathe([[r + 0.03, 0], [r + 0.03, 0.07], [r - 0.02, 0.08], [r - 0.03, 0.045]], { n: 14, ...AU }); g.lathe([[r - 0.02, 0.045], [0, 0.06]], { n: 12, tile: 'dark', T: 1, c: 0.55 }); for (const x of [-0.33, 0.33]) g.bar([x * r * 2, 0.07, -r], [x * r * 2, 0.07, r], 0.018, AU); })); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; rivet(g, [sin(a) * 0.47, -0.24, cos(a) * 0.47], [sin(a), 0.8, cos(a)], 0.028, 'gold'); } });
    g.tube(curve([[-1.75, 0.6, 0.72], [-2.1, 0.4, 0.6], [-2.35, 0.3, 1.0], [-2.0, 0.2, 1.6], [-1.3, 0.2, 1.75], [-0.8, 0.24, 1.55], [-0.55, 0.22, 1.85]], 4), 0.045, { n: 6, tile: 'rope', T: 0.4 });
    // the post they hung a light on, to be found again by
    g.at({ p: [1.55, 0.1, -1.25], r: [0, -0.5, -0.05] }, () => { sweep(g, [[0, 0, 0], [0.03, 1.6, 0], [0, 3.1, 0]], SQUARE(0.17), { ...WO, size: (t) => 1.1 - 0.25 * t }); g.bar([-0.12, 2.95, 0], [0.85, 2.95, 0], 0.11, DK); g.bar([0.04, 2.42, 0], [0.52, 2.92, 0], 0.08, DK); chain(g, [[0.74, 2.9, 0], [0.74, 2.62, 0]], { L: 0.13, r: 0.016 }); g.at({ p: [0.74, 2.12, 0] }, () => lantern(g, 0.16, 0.32)); for (const y of [1.2, 1.28, 1.36]) ring(g, hoop(0.125, y, 10), 0.03, { n: 5, tile: 'rope' }); });
    barnacles(g, 14, () => { const a = g.R(-1.2, 1.2), r = g.R(1.5, 1.9); return [[sin(a) * r, g.R(0.3, 0.5), cos(a) * r - 0.6], [sin(a) * 0.5, 1, cos(a) * 0.5], g.R(0.8, 1.5)]; });
  }, { origin: 'base', reach: 0.6, deep: 0.45, rays: 30 });
  make('sea', 'seaPearl', (g) => g.at({ r: [-0.3, 0, 0], s: 1.12 }, () => { shell(g, 0.62); barnacles(g, 22, () => { const f = g.R(0.1, 0.9), v = g.R(0.35, 0.95), p = valve(0.62)(f, v, -0.1); return [p, [p[0] * 0.3, 0, -1], g.R(1, 1.7)]; }); }), { part: 'lid', at: HINGE, axis: [1, 0, 0], range: [0, 0.75], ground: false, reach: 0.5, deep: 0.4 });
}];
