// The Snuffer Court: a round court under a ruined arcade with a walk along its top. An iron bell as large as a house hangs from a girder between
// two piers, over the last fire that it has not yet put out. Everything is measured from the painting (stages/09).
import { SIDES } from '../hall_mason.js';
import { propMat } from '../realmprops.js';
import { T, TAU, box, cyl, rng } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { Kit, seeThrough } from '../props.js';
import { paint, stone } from '../terrace_parts.js';
import { lit, paving } from '../hall_floor.js';

const { sin, cos, abs, atan2, hypot, PI, max, min, round } = Math, clamp = (v) => Math.max(0, Math.min(1, v));
const UP = 1.15, WALK = UP + 10; // the floor behind the arcade, and the walk on top of it
// the columns of the arcade, from the left end round the back to the right
const WEST = [[-17.35, -15.1], [-14.3, -19.4], [-10.7, -23.1]], LINK = [[-10.7, -23.1], [-9.3, -27.4], [-7.7, -31.8]];
const NORTH = [[-7.7, -31.8], [-3.3, -31.6], [1.2, -31], [5.5, -30.4], [9.9, -30], [14.1, -29.3], [18.1, -27.8], [21.4, -25]], EAST = [[23.9, -15.2], [23.9, -10.6], [23.9, -5.4], [23.4, -0.6], [21.4, 3.7]];
const PIERS = [[-7.5, -18.5], [20.3, -6.7]], AXIS = atan2(-11.8, 27.8), LEAN = -0.13, BELL = [6.42, -13.1], FIRE = [7.4, -19.4];
// the painted edge at the front: a post at each corner
const E_ = [18.85, 8.4], F_ = [12.5, 14.9], G_ = [4.6, 18.3], H_ = [-3.45, 17.75], I_ = [-11.6, 14.2], J_ = [-18.7, 8.7], K_ = [-21.0, 2.9], L_ = [-19.9, 0.5];

// the sides of a convex floor from its corners, clockwise from above
const sides = (V) => V.map(([x, z], i) => { const [u, v] = V[(i + 1) % V.length], l = hypot(u - x, v - z), n = [(v - z) / l, -(u - x) / l]; return [(atan2(n[0], n[1]) * 180) / PI, n[0] * x + n[1] * z]; });
const room = (o, name, V, more, [x, z] = [0, 1].map((k) => V.reduce((s, p) => s + p[k], 0) / V.length)) => o.poly(name, x, z, sides(V.map(([u, v]) => [u - x, v - z])), more);

export function plan(o) {
  o.rect('The silent bridgehead', -14.6, 31.2, 13, 11, 1.5, { turn: -25.5 });
  const court = o.poly('The Snuffer Court', 0, 0, sides([[-10.4, -15.25], [9.6, -9.3], [18.2, -6], [18.9, 0.9], E_, F_, G_, H_, I_, [-15.8, 10.8], [-15.8, -11.5]]), { boss: true, enter: [0.5, 8] });
  const fire = room(o, 'The last fire', [[-4.6, -30.2], [5, -29.2], [14, -28], [20, -24.4], [18.2, -14.6], [9.7, -12.9], [0.9, -15.6], [-4.6, -21]]);
  const west = room(o, 'The aisle of saints', [[-27.2, -14.2], [-19.4, -22.6], [-14.4, -26.2], [-12, -25], [-10.4, -20.1], [-24.6, -4], [-27.2, -4]]);
  const store = room(o, 'The store of dead candles', [[24.8, -34], [40, -34], [40, -21], [28.2, -7.5], [23.9, 1.4], [21.3, 1.4], [21.3, -11]], {}, [32.5, -25]);
  const terrace = room(o, 'The further terrace', [[34, -14], [36.6, -14], [45, -3], [45, 9.4], [21, 9.4]], {}, [37.4, 2]);
  o.path(0, court, 4.35, { to: { x: -2.6, z: 5.9 } });
  for (const i of [fire, west, store]) o.P[i].y = UP;
  o.path(court, fire, 3.55, { from: { x: 0.75, z: 0 }, to: { x: 6.3, z: -17.3 } });
  o.path(court, west, 4.1, { from: { x: -5, z: -7.6 }, to: { x: -24, z: -7.6 } });
  o.path(court, west, 2.75, { from: { x: -2.2, z: -10.1 }, to: { x: -16.8, z: -19.7 } });
  o.path(court, store, 2.75, { from: { x: 5, z: -1.9 }, to: { x: 22.6, z: -1.9 } });
  o.path(store, terrace, 1.95, { from: { x: 25, z: -9.2 }, to: { x: 33, z: -9.2 }, lead: 0 });
  o.start = court;
  o.view = { room: court, clear: 11.6, pitch: 0.4, radius: 24, shot: { yh: 560, f: 1660, h: 10.6, at: [1230, 996] } };
}

export function build(c) {
  still(c);
  const { P, R, at, put, solid } = c, [quay, court, fire, west, store, terrace] = P, { block, cheek, kerb, shard, flag, bed, mesh } = mason(c);
  const facing = (a, b) => atan2(-(b[1] - a[1]), b[0] - a[0]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], far = (a, b) => hypot(b[0] - a[0], b[1] - a[1]);
  const px = (u, v, y = 0) => at.floor(u, v, y), short = (a, b, d = 0.5) => { const l = far(a, b); return [mix(a, b, d / l), mix(b, a, d / l)]; };
  // Light that has no flame of its own: what the painting shows of the fire's and the candles' glow on the stone. It goes only into the field of candlelight
  const extra = [], glow = (x, y, z, s) => extra.push([x, y, z, s]); let near = (F) => F; Object.defineProperty(c.w, 'near', { configurable: true, get: () => (F) => [...near(F), ...extra], set: (f) => { near = f; } });
  // a coursed wall with a cornice, its face on the line from a to b, looking to the right of the way from b to a
  const wall = (a, b, y0, h, fill = true) => { const L = far(a, b), tall = abs(h - (WALK - UP)) < 0.2, k = tall ? h / 8.83 : h / 7.6, n = max(1, round(L / (tall ? 3 : 2) / k)), yaw = facing(a, b); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); tall ? put('hallSnuffWall', x, z, yaw, k, y0, L / n / 3) : put('hallEdge', x, z, yaw, k, y0 + h, L / n / 2); } const [x, z] = mix(a, b, 0.5); if (fill) block(x - sin(yaw) * 0.6, y0 + h / 2 - 0.05, z - cos(yaw) * 0.6, max(0.3, L - 1.6), h - 0.1, 0.4, 0.55, yaw); };

  // wax that has set on a floor: a low smooth cushion with a lobed edge
  const pools = { p: [], n: [], c: [], i: [] }, pool = (x, z, k = 1, y = 0) => {
    const N = 72, M = 6, w = Array.from({ length: 6 }, () => R(TAU)), K2 = k * R(0.95, 1.25), turn = R(TAU), n0 = pools.p.length / 3, reach = (a) => 0.92 + 0.17 * sin(a * 2 + w[0]) + 0.15 * sin(a * 3 + w[1]) + 0.09 * sin(a * 5 + w[2]) + 0.05 * sin(a * 8 + w[3]) + 0.02 * sin(a * 17 + w[4]), put3 = (a, t, q) => { const u = cos(a) * q * 1.3 * K2, v = sin(a) * q * K2; pools.p.push(x + cos(turn) * u + sin(turn) * v, y + 0.02 + 0.045 * (1 - t ** 3), z - sin(turn) * u + cos(turn) * v); const s = 0.05 * t * (1 + sin(a * 9 + t * 7 + w[5])); pools.n.push(cos(a + turn) * s, 1, sin(a + turn) * s); const e = 0.86 + 0.14 * sin(a * 5 + t * 9 + w[5]); pools.c.push(0.4 * e, 0.345 * e, 0.27 * e, t > 0.99 ? 0.12 : 0.74 - 0.2 * t ** 2); };
    put3(0, 0, 0); for (let j = 1; j <= M; j++) for (let i = 0; i < N; i++) { const a = (i / N) * TAU, t = j / M; put3(a, t, t * (1 + (reach(a) - 1) * t)); }
    for (let i = 0; i < N; i++) { const n = (i + 1) % N; pools.i.push(n0, n0 + 1 + n, n0 + 1 + i); for (let j = 0; j < M - 1; j++) { const a = n0 + 1 + j * N + i, b = n0 + 1 + j * N + n; pools.i.push(a, b, a + N, b, b + N, a + N); } }
  };
  const drip = (x, z, yaw, k, y) => put('hallFlowIcicles', x, z, yaw, k * 1.3, y);
  /* ---------- the floors. The steps are laid here, as wide as they are painted ---------- */
  const place = c.w.night.place; c.w.night.place = function (kind, ...a) { return kind === 'hallSteps' ? undefined : place.call(this, kind, ...a); };
  c.ground((e, q, way) => {
    if (q === quay) return c.rail(e, { wax: 0.25, runs: 0.25, heaps: 0.4 });
    
  });
  c.w.night.place = place;
  // eleven of a tread, six risers: from the middle of the lowest one, going up towards d
  const post2 = (x, z, r, y0, y1, tone = 1) => { const C = [0x5a5142, 0x7c705d].map((q) => new T.Color(q).multiplyScalar(tone).getHex()), at2 = (g, y) => c.kit.add(g, C, { p: [x, y, z] }); at2(cyl(r, r * 1.03, y1 - y0, 18), (y0 + y1) / 2); at2(cyl(r * 1.25, r * 1.5, r * 0.7, 18), y0 + r * 0.35); at2(cyl(r * 1.6, r * 1.6, r * 0.3, 18), y0 + r * 0.15); at2(cyl(r * 1.55, r * 1.05, r * 1.9, 18), y1 - r * 1.15); at2(cyl(r * 1.12, r * 1.12, r * 0.22, 18), y1 - r * 2.2); at2(box(r * 3.4, r * 0.5, r * 3.4), y1); };
  const flight = (x, z, dx, dz, W, { rise = UP, n = 6, curbs = SIDES } = {}) => {
    const l = hypot(dx, dz), d = [dx / l, dz / l], yaw = atan2(d[0], d[1]), h = rise / n, t = h * 2, m = max(1, round(W / 2.3));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = ((j + 0.5) / m - 0.5) * W, s = (i + 0.5) * t + 0.09; block(x + d[0] * s + d[1] * u, h * (i + 1) / 2, z + d[1] * s - d[0] * u, W / m - 0.015, h * (i + 1), t + 0.12, R(1.15, 1.4), yaw, 1.4); }
    const run = n * t;
    for (const s of curbs) { const u = s * (W / 2 + 0.28), X = x + d[0] * run / 2 + d[1] * u, Z = z + d[1] * run / 2 - d[0] * u; cheek([x - d[0] * 0.3 + d[1] * u, z - d[1] * 0.3 - d[0] * u], [x + d[0] * run + d[1] * u, z + d[1] * run - d[0] * u], 0.36, rise + 0.36, 0.56, 1.05); solid(X, Z, 0.45); solid(X + d[0] * 0.8, Z + d[1] * 0.8, 0.45); solid(X - d[0] * 0.8, Z - d[1] * 0.8, 0.45); }
  };
  // the round steps up to the fire: rings about one middle, between two cheeks
  const MID = [7.99, -22.54], FRONT = atan2(-0.306, 0.952), RISE = UP / 6, TREAD = 0.383, TOP = 9.9, polar = (q, a) => [MID[0] + sin(FRONT + a) * q, MID[1] + cos(FRONT + a) * q], beside = (s, e) => [MID[0] - 0.306 * s + 0.952 * e, MID[1] + 0.952 * s + 0.306 * e];
  for (let i = 0; i < 6; i++) { const q = TOP + (6 - i) * TREAD, A = Math.asin(4.05 / q); let a = -A; while (a < A - 0.01) { let w = R(0.12, 0.24); if (A - a - w < 0.12) w = A - a; for (let j = 0; j < 2; j++) { const [x, z] = polar(q - 0.27, a + (w * (j + 0.5)) / 2); block(x, (RISE * (i + 1)) / 2, z, (q * w) / 2 + (j ? -0.006 : 0.01), RISE * (i + 1), 0.54, R(0.9, 1.1), FRONT + a + (w * (j + 0.5)) / 2, 1); } a += w; } }
  for (const e of SIDES) { const a = beside(8.75, e * 4.4), b = beside(11.75, e * 4.4); cheek(b, a, 0.42, UP + 0.16, 0.62, 1.05); block(...((p) => [p[0], 0.28, p[1]])(beside(11.95, e * 4.4)), 0.78, 0.56, 0.6, 1.05, FRONT); for (const s of [9, 10.2, 11.4]) solid(...beside(s, e * 4.4), 0.45); }
  const BANK = [[[-6.4, -18.8], [-3.8, -17.4], [-1.4, -16.2], [1.05, -15.1]], [[9.5, -12.6], [11.9, -12.2], [13.7, -12.7], [15.2, -13.8], [17, -12.4], [18.9, -10.4]]];
  for (const V of BANK) for (let i = 1; i < V.length; i++) { const [a, b] = [V[i - 1], V[i]], L = far(a, b), yaw = facing(a, b), n = max(1, round(L / 1.25)); for (let j = 0; j < n; j++) for (const [y, h, d, off, tone] of [[0.11, 0.22, 0.5, 0.02, 0.8], [0.56, 0.68, 0.4, -0.06, 0.95], [1.02, 0.25, 0.7, 0.02, 1.15]]) { const [x, z] = mix(a, b, (j + 0.5) / n); block(x + sin(yaw) * off, y, z + cos(yaw) * off, L / n - 0.012 + (j === 0 || j === n - 1 ? 0.06 : 0), h, d, tone * R(0.9, 1.08), yaw); } }
  flight(-15.8, -7.6, -1, 0, 8.2); flight(-10.55, -15.55, -0.836, -0.55, 5.5); flight(18.62, 1.0, 1, 0, 10.8, { curbs: [] }); flight(31, -9.2, -1, 0, 3.4);

  // the floor goes on past where one can walk, up to what is painted round it
  c.deck(-0.012, [-15.9, 11], J_, K_, L_, [-17, -1.6], [-15.7, -1.6]); c.deck(-0.012, [-15.9, -11], [-13.4, -13.6], [-9, -20.4], [-4, -21], [-0.6, -16.4], [0.6, -11.6], [-10.4, -15]);
  c.deck(-0.012, [9, -9.7], [9, -12], [15.4, -14.4], [22, -11.5], [21, -5], [18.1, -5.8]); c.deck(-0.012, [18.8, 0.8], [21.4, 0.8], [21.4, 9.3], [18.8, 8.5]);
  // what is raised, and the wall that holds it up
  c.deck(-0.06, [-20, -1.6], [-29.5, -2.4], [-29.5, -15], [-20, -26], [-8, -35.5], [22, -30.5], [24, -26], [34, -26], [38.4, -15], [33.4, 10.3], [20.4, 9.9], [18, 2], [18, -8], [0, -8], [-15, -2]);
  const raise = (...Q) => c.deck(UP - 0.012, ...Q), ledge = (a, b) => { const L = far(a, b), n = max(1, round(L / 1.5)), yaw = facing(a, b); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put('hallEdge', x, z, yaw, 0.75, UP, L / n / 2); } };
  raise(...BANK[0], ...[-0.4, -0.2, 0, 0.2, 0.4].map((a) => polar(TOP - 0.1, a)), ...BANK[1], [21.6, -10.4], [24, -20], [26, -34], [-8.8, -40], [-9, -25]);
  c.deck(-0.05, [-21, 3], [-21, -3], [-14, -3], [-14, 3]); raise([-20.4, -2.4], [-29, -2.4], [-29, -16], [-20.5, -25], [-14.5, -29], [-7, -22], [-10.2, -20.2], [-12.4, -16.9], [-14.6, -13.4], [-18, -12], [-18, -2.4]); raise([20.8, -5], [20.8, 6.4], [24.4, 2], [30, -8], [41, -21], [41, -35], [24, -35], [24, -26], [21, -11]);
  raise([-29.4, 0.1], [-20, 0.1], [-20.2, -2.6], [-29.4, -2.6]); c.deck(-0.02, [0.4, -9], [0.4, -15.6], [12.4, -13], [12.4, -8]); ledge([-20, -0.2], [-17.9, -2.8]); { const L = 9.4; for (let i = 0; i < 5; i++) put('hallEdge', -29.4 + (i + 0.5) * L / 5, -0.3, facing([-29.4, -0.4], [-20, -0.2]), 0.42, UP, L / 10); } c.slim = false; for (const [x, y, z, k, a] of [[-24.6, -1.5, -2.2, 3.7, 0.3], [-29.6, -1.9, -2.6, 4.2, 0.8], [-22.6, -3.4, -0.6, 3.0, 0.5]]) boulder(c, x, y, z, k, a, [0x1f1b19, 0x4d4640]); c.slim = true; ledge([-17.4, -11.9], [-14.7, -13.2]); ledge([-9.8, -19.8], [-7.5, -19.8]);

  /* ---------- the floor: the great rings, and a sill across the bridge ---------- */
  floors({ flag, bed, block, R });
  // Kerbs that stand a little out of the floor, a stone at a time. Towards us the outer one is broken, and the flags about it have come loose
  for (const [r0, r1, n] of [[2.15, 2.38, 11], [3.02, 3.32, 15], [4.52, 4.68, 20], [5.02, 5.18, 22], [7.0, 7.55, 24], [11.3, 12.0, 30]]) { let a = R(TAU); const end = a + TAU; while (a < end - 0.01) { let w = (TAU / n) * R(0.6, 1.45); if (end - a - w < (TAU / n) * 0.5) w = end - a; const m = (a + w / 2) % TAU, hurt = r1 > 11 ? abs(m - 0.33) < 0.1 : r1 > 7 && abs(m - 0.72) < 0.12, k = max(2, round((w * r1) / 0.5)), P = [], t = R(0.86, 1.14); for (let q = 0; q <= k; q++) P.push([sin(a + (w * q) / k) * r1, cos(a + (w * q) / k) * r1]); for (let q = k; q >= 0; q--) P.push([sin(a + (w * q) / k) * r0, cos(a + (w * q) / k) * r0]); if (!hurt) flag(P, 0.045 + R(-0.008, 0.008), [t, t * 0.97, t * 0.92], 0.006, 0.004, 0.05); else for (const q of [0.25, 0.7]) shard(sin(a + w * q) * (r0 + 0.35), cos(a + w * q) * (r0 + 0.35), 0.42, 0.07, R(TAU)); a += w; } }
  for (let i = 0; i < 26; i++) { const [x, z] = px(R(1330, 1660), R(1095, 1235)); shard(x, z, R(0.3, 0.75), R(0.025, 0.06), R(TAU)); }
  for (const [u, v, U, V] of [[652, 1242, 836, 1110], [606, 1236, 800, 1112], [1082, 1216, 1152, 1168], [1706, 1044, 1850, 1066], [1690, 1084, 1880, 1108]]) { const a = px(u, v), b = px(U, V), L = far(a, b), n = max(1, round(L / 1.7)); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); block(x, 0.02, z, L / n - 0.015, 0.09, 0.3, R(0.85, 1.05), facing(a, b)); } }
  { const [x, z] = mix(H_, I_, 0.5), yaw = facing(I_, H_); for (const [d, y] of [[-0.6, 0.05], [0.1, 0.1]]) for (const k of [-0.33, 0, 0.33]) block(x + k * 8.6 * cos(yaw) - sin(yaw) * d, y / 2, z - k * 8.6 * sin(yaw) - cos(yaw) * d, 2.8, y, 0.72, 0.95, yaw); }

  /* ---------- the arcade ---------- */
  const bay = (kind, a, b, y, W, k = 1) => { const L = far(a, b), [x, z] = mix(a, b, 0.5); put(kind, x, z, facing(a, b), k, y, L / W); return [x, z]; };
  const out = (V, d) => V.map((p, i) => { const a = V[max(0, i - 1)], b = V[min(V.length - 1, i + 1)], l = far(a, b); return [p[0] + ((b[1] - a[1]) / l) * d, p[1] - ((b[0] - a[0]) / l) * d]; });
  const rails = (a, b, y, K = 1.3, kind = 'hallRail') => { const L = far(a, b), n = max(1, round(L / 2 / K)); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put(kind, x, z, facing(a, b) + (y > 5 ? 0 : PI), K, y, L / n / 2); } };
  // back: how deep the aisle is behind it. closed: which bays have a wall at the back of them
  const arcade = (V, { back = 5, closed = () => true, open = false } = {}) => {
    const O = out(V, back), I = out(V, 1.7);
    for (let i = 1; i < V.length; i++) {
      const a = V[i - 1], b = V[i], p = O[i - 1], q = O[i], yaw = facing(a, b), m = mix(mix(a, b, 0.5), mix(p, q, 0.5), 0.5); bay('hallSnuffArch', a, b, UP, 4.4); solid(b[0], b[1], 0.62);
      if (open) c.deck(WALK - 0.28, a, b, I[i], I[i - 1]); else { block(m[0], WALK - 0.55, m[1], max(far(a, b), far(p, q)) + 0.5, 0.5, back + 0.6, 0.4, yaw); c.deck(WALK - 0.28, a, b, q, p); } if (closed(i)) rails(p, q, WALK - 0.28);
      if (closed(i)) wall(p, q, UP, WALK - UP); else { if (min(p[0], q[0]) > -30.5) rails(p, q, UP); put('hallColumn', ...q, 0, 0.72, UP); }
    }
    return O;
  };
  put('hallColumn', ...WEST[0], 0, 0.45, UP); solid(...WEST[0], 0.6); arcade(WEST, { closed: () => false, open: true }); arcade(LINK, { back: 4, open: true, closed: () => false }); const N = arcade(NORTH, { back: 6.2 }); { const B = out(NORTH, 5.7); for (let i = 1; i < B.length; i++) bay('hallSnuffArch', B[i - 1], B[i], UP, 4.4); } arcade(EAST.slice(1, 4), { back: 4.2, open: true, closed: () => false }); for (const [a, b] of [[NORTH.at(-1), [23.7, -20.3]], [[23.7, -20.3], EAST[0]], [EAST[0], EAST[1]]]) { bay('hallSnuffArch', a, b, UP, 4.4); solid(...b, 0.6); } wall([N.at(-1)[0] - 0.6, N.at(-1)[1] - 0.2], [25.2, -25.2], UP, WALK - UP); wall([24.2, -34.8], [41, -34.8], UP, WALK - UP); for (let i = 0; i < 4; i++) bay('hallSnuffArch', [24.4 + i * 4.15, -34.15], [28.55 + i * 4.15, -34.15], UP, 4.4); for (const [x, q, k] of [[26, 0.2, 0.55], [33.6, 3.0, 0.42], [38.8, -0.15, 0.7]]) put('hallBlocks', x, -34.9, q, k, WALK - 0.05); solid(40.9, -34.2, 0.8); wall([22.4, -26.4], [24.4, -34.6], UP, WALK - UP); put('hallPier', 24.4, -26, 0.4, 0.78, UP); bay('hallSnuffArch', EAST[3], EAST[4], UP, 4.4);
  // the wide arch over the long steps, and a saint on either side of it
  const wide = [[-20.35, -5.05], [-18.3, -10.65]]; bay('hallSnuffWide', ...wide, UP, 5.9, 1.03); for (const p of wide) solid(...p, 0.9);
  const saint = (x, z, yaw, k = 1, y = UP) => put('hallSnuffSaint', x, z, yaw, k, y);
  saint(-20.15, -3.3, 0.9); saint(-18.2, -13.0, 0.85, 0.94, UP); for (const [x, z] of [[-20, -3], [-17.7, -13]]) solid(x, z, 1.2); 
  bay('hallSnuffWide', [-14.6, -26], [-10.4, -22.6], UP, 5.9, 0.98); solid(-14.6, -26, 0.8);
  wall([-28.4, -13], [-23.6, -17.8], UP, WALK - UP); wall([-23.6, -17.8], [-19.8, -22.6], UP, WALK - UP);
  rails([-31.4, -10.6], [-27.4, -11.2], UP, 1.3); c.deck(UP - 0.03, [-28.4, -2.4], [-32, -2.4], [-32, -10.6], [-27.3, -11.4], [-26, -14]); // its left end, cut open: an arch towards us, then the wall with another saint
  bay('hallSnuffWide', [-28.0, -2.6], [-22.5, -2.6], UP + 0.3, 5.9, 0.99); bay('hallSnuffWide', [-28.0, -3.95], [-22.5, -3.95], UP + 0.3, 5.9, 0.99); for (const x of [-28.3]) put('hallPier', x, -2.7, 0, 0.77, UP); block(-24.6, UP + 0.18, -2.6, 7, 0.4, 1.7, 1); wall([-33.4, -2.3], [-28.6, -2.3], WALK - 11.6, 11.6); saint(-27.9, 0.6, 0.2, 0.96, UP - 0.4); c.slim = false; boulder(c, -27.6, 0.2, -0.2, 2.5, 0.7, [0x1f1b19, 0x4d4640]); boulder(c, -29.4, -2.4, 0.6, 3.6, 0.2, [0x1a1716, 0x45403b]); c.slim = true;

  const embers = (x, z, y, k, big = 0.66) => { const F = c.w.flames.at(-1), [, fy, , fs] = F; F[3] = fs * big; for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; c.w.flames.push([x + sin(a) * 0.32 * k, fy - 0.02, z + cos(a) * 0.32 * k, fs * R(0.26, 0.38)]); } (c.lit ??= new Kit()).add(cyl(0.42 * k, 0.4 * k, 0.05 * k, 9), [0x5a2c0c, 0xb0682a], { p: [x, y + 0.8 * k, z] }); glow(x, y + 1.3 * k, z + 0.9 * k, 0.12); };
  /* ---------- the gantry, the bell and the last fire ---------- */
  for (const [x, z] of PIERS) { solid(x, z, 2.2, 14); }
  { const [x, z] = mix(...PIERS, 0.5); put('hallSnuffGantry', x, z, AXIS, 1, 0); put('hallSnuffRuins', x, z, AXIS, 1, 0); }
  put('hallSnuffBell', ...BELL, AXIS, 1.04, 8.6); { const k = new Kit(), lip = new T.Matrix4().makeRotationX(LEAN).setPosition(BELL[0], 8.7 + 9.2, BELL[1]), at2 = (q, a, y) => new T.Vector3(sin(a) * q, y - 9.2, cos(a) * q).applyMatrix4(lip); // the glow of the fire inside it
    for (let i = 0; i < 48; i++) for (const [q, y, w, lo, hi] of [[2.65, 0.5, 1.5, 0x6e3a16, 0xa8622a], [3.7, 0.1, 0.52, 0xb0702c, 0xe0a24c]]) { const a = (i / 48) * TAU, p = at2(q, a, y); k.add(box((q * TAU) / 48 + 0.1, 0.02, w), [lo, hi], { p: [p.x, p.y, p.z], r: [LEAN, a, 0] }); } const m = new T.MeshBasicMaterial({ vertexColors: true }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vViewPosition;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvViewPosition = -mvPosition.xyz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vViewPosition;\nvoid main() {\n' + NEAR); }; c.w.g.add(new T.Mesh(k.build(), m)); c.w.g.addEventListener('removed', () => m.dispose()); } c.lamp(BELL[0], 8.4, BELL[1] + 0.6, 0.5, 0xffa552);
  const along = (t, y, d = 0) => { const [x, z] = mix(...PIERS, t); return [x + sin(AXIS) * d, y, z + cos(AXIS) * d]; }, eye = (s) => [BELL[0] + s * 3.3 * cos(AXIS), 11.8, BELL[1] - s * 3.3 * sin(AXIS)], neck = [BELL[0], 17.8, BELL[1]];
  c.slack(along(0.275, 20, 0.5), eye(-1), 2.2, 0.28); c.slack(along(0.725, 20, 0.5), eye(1), 2.2, 0.28); c.slack(along(0.285, 20, 0.3), neck, 2.2, 0.25); c.slack(along(0.715, 20, 0.3), neck, 2.2, 0.25);
  c.slack(along(0.235, 19.6), along(0.085, 16), 3.6, 0.25); c.slack(along(0.765, 19.6), along(0.9, 17.4), 3.2, 0.25);
  const drum = (u, off) => { const [x, z] = at.away(u, off); { const a = AXIS, y = WALK + 1.2, G = 1.24, lie = (q, r, l, C) => c.kit.add(cyl(r * G, r * G, l * G, 20), C, { p: [x + cos(a) * q * G, y, z - sin(a) * q * G], r: [0, a, PI / 2] }); for (const e of SIDES) { lie(e * 1.0, 1.0, 0.16, [0x5a4433, 0x5a4433]); lie(e * 1.0, 0.78, 0.2, [0x77604a, 0x77604a]); lie(e * 1.22, 0.3, 0.3, [0x3a2c22, 0x3a2c22]); c.kit.add(box(0.3, 1.1, 1.5), [0x3a2e25, 0x54443a], { p: [x + cos(a) * e * 1.55, WALK + 0.45, z - sin(a) * e * 1.55], r: [0, a, 0] }); } for (let i = 0; i < 9; i++) lie((i - 4) * 0.205, 0.66 + (i % 2) * 0.05, 0.2, i % 2 ? [0x7c6049, 0x7c6049] : [0x4a392c, 0x4a392c]); } c.kit.add(box(3.3, 0.36, 1.7), [0x3a2e25, 0x5e4a38], { p: [x, WALK + 0.06, z], r: [0, AXIS, 0] }); return [x, WALK + 1.6, z]; };
  const d1 = drum(1207, 69), d2 = drum(1690, 64); c.slack(along(0.25, 19.6), d1, 0.05, 0.25); c.slack(along(0.75, 19.6), d2, 0.05, 0.25); c.slack(along(0.13, 20.4), [d1[0] - 4.2, WALK, d1[2]], 0.05, 0.2); c.slack(along(0.885, 20.4), [d2[0] + 4.4, WALK, d2[2] + 1], 0.05, 0.2);
  { const [x, z] = at.away(1240, 66); c.slack([x, WALK + 0.6, z], [x + 0.05, at.height(x, z, 645), z], 0.02, 0.2); }
  put('hallDais', FIRE[0], FIRE[1], 0, 0.86, UP - 0.2); solid(...FIRE, 4); put('hallSnuffBowl', FIRE[0], FIRE[1], 0.35, 1, UP + 0.46); for (const [a, k] of [[0, 2.7]]) (c.w.flames ??= []).push([FIRE[0] + sin(a) * (k < 2.7 ? 0.5 : 0), UP + 2.45, FIRE[1] + cos(a) * (k < 2.7 ? 0.5 : 0), k]); embers(FIRE[0], FIRE[1], UP + 0.46, 2.3, 1); { for (let i = 0; i < 6; i++) { const a = i * 1.05; c.w.flames.push([FIRE[0] + sin(a) * 0.85, UP + 2.4, FIRE[1] + cos(a) * 0.85, R(0.9, 1.3)]); } } c.lamp(FIRE[0], UP + 3.2, FIRE[1] + 1.2, 2.7, 0xffa552, 15); c.halo(FIRE[0], UP + 3.4, FIRE[1], 9, 0xffa040); c.halo(FIRE[0], UP + 4.2, FIRE[1] + 0.6, 19, 0x8a5624);

  /* ---------- what still stands on the walk ---------- */
  const T1 = WALK - 0.28, up = (kind, a, b, k) => bay(kind, a, b, T1, 4.4, k), stub = (x, z, yaw, k, y = T1) => put('hallSnuffFall', x + 2.12 * k * cos(yaw), z - 2.12 * k * sin(yaw), yaw, k, y); // its standing pier at (x, z)
  rails([-27.75, 0.7], [-27.35, -2.8], T1, 1.3); put('hallPier', -29.3, 0.4, 0, 0.72, T1 - 0.1); for (const [x, z, y] of [[-29.4, 0.4, 19.7]]) { block(x, y, z, 1.6, 0.34, 2.2, 1.2); block(x, y + 0.32, z, 1.9, 0.3, 2.5, 1.3); } 
  up('hallSnuffUp', [-14.2, -25.6], [-9.9, -21.4], 1.2); stub(-14.4, -25.8, -0.9 + PI, 1.2); up('hallSnuffUp', [-8.1, -34.4], [-3.05, -34.7], 1.2); up('hallSnuffUp', [-3.05, -34.7], [2.1, -34.6], 1.2); stub(2.1, -34.6, 0, 1.2);
  up('hallSnuffUp', [22, -24.4], [25.4, -20], 1.2); stub(22, -24.4, -0.9 + PI, 1.2);
  up('hallSnuffUp', [22.8, -10.6], [28.7, -12.8], 1.42); up('hallSnuffUp', [28.8, -12.5], [29.3, -6.2], 1.42);
  // what carries them: an arch across the store, and the door to the terrace
  bay('hallSnuffWide', [23.9, -10.8], [28.7, -12.8], UP, 5.9, 0.98); bay('hallSnuffWide', [28.7, -12.8], [29.3, -6.2], UP, 5.9, 0.98); solid(28.9, -13, 1.5); solid(29.2, -5.8, 0.9);

  /* ---------- the great pier at the right, its arch, and the terrace behind it ---------- */
  bay('hallSnuffGate', [21.35, 8.1], [29, 8.1], -0.35, 5.9, 1.3); put('hallPier', 29.9, 8, 0, 0.93, -0.1); solid(19.2, 7.8, 1.2); solid(21, 7.8, 1.3); solid(28.9, 8, 1.4);
  block(25.6, 11.8, 7.9, 8.4, 0.5, 2.4, 1);
  { const [x, z] = at.away(2565, 31.5); put('hallStub', x, z, 0.3, 0.46, 12.1); rails([22.6, 7.8], [25.9, 7.8], 12.05, 1.3); } block(19.6, -7.2, 7.8, 3, 14, 1.6, 0.45);
  wall([24.4, 2.4], [29.3, -6.2], 0, UP, false); wall([29.3, -6.2], [24.4, 2.4], 0, UP, false); rails([29.2, -5.6], [24.6, 2.4], UP, 1.3); for (const [a, b] of [[[40.6, -21], [29.4, -8.2]], [[40.6, -34.8], [40.6, -21]]]) { wall(a, b, -5, UP + 5, false); wall(b, a, -5, UP + 5, false); rails(...short(a, b, 0.4), UP, 1.3); } for (const p of [[40.6, -21], [35.2, -14.8], [40.6, -28]]) { put('hallPost', ...p, 0.5, 1.25, UP); solid(...p, 0.6); } c.lamp(29.4, UP + 3.4, -18.5, 1.3, 0xffb870); c.lamp(32.6, 3.4, 0.5, 1.2, 0xffb870);
  solid(36.1, -12.4, 1); for (const [x, z, q, h] of [[36.1, -12.4, 0.62, 6.8], [35.3, -2.7, 0.42, 6.2]]) { post2(x, z, q, 0, h); block(x, 0.2, z, q * 3.6, 0.4, q * 3.6, 0.9, 0.2); } for (const [x, z, q] of [[34.3, -3.7, 0.4], [34.1, -2.5, 0.32]]) post2(x, z, q, 0, 6.3); block(34.9, 6.75, -3, 2.9, 0.5, 2.4, 0.8, 0.2); bay('hallSnuffVault', [36.1, -12.6], [34.9, -2.8], 6.95, 9.8); solid(34.6, -3.2, 1.2); rails([36.6, -14.2], [45.4, -3.2], 0, 1.35); rails([45.4, -3.2], [45.4, 9.8], 0, 1.35); rails([45.4, 9.8], [32.2, 9.8], 0, 1.35); for (const p of [[36.6, -14.2], [41, -8.7], [45.4, -3.2], [45.4, 3.4], [45.4, 9.8], [38.8, 9.8]]) { put('hallPost', ...p, 0.5, 1.2, 0); solid(...p, 0.6); }

  // the outer edge of the terrace and the store, and what the arches below stand on
  for (const [a, b] of [[[45.8, 10], [45.8, -3.2]], [[45.8, -3.2], [36.8, -14.6]], [[32, 10.2], [45.8, 10.2]]]) { wall(a, b, -7, 6.95, false); wall(b, a, -7, 6.95, false); } c.deck(-0.012, [33, 9.9], [31, -14.4], [36.8, -14.4], [45.6, -3.2], [45.6, 9.9]);
  for (const [x, z] of [[20.5, 9.2], [26.9, 9.2], [13.6, 14], [18.8, 8.6], [31.4, 9.2]]) block(x, -26, z, 2.2, 29, 2.2, 0.25);

  /* ---------- the balustrades ---------- */
  const K = 1.35, post = (p, y = 0, kind = 'hallPost', k = 1.18) => { put(kind, ...p, facing(I_, H_) * 0 + atan2(p[0], p[1]), k, y); solid(p[0], p[1], 0.6); };
  const fence = (a, b, y = 0, ends = true) => { const [p, q] = ends ? short(a, b, 0.42) : [a, b], L = far(p, q), n = max(1, round(L / 0.72)); for (let i = 0; i < n; i++) { const [x, z] = mix(p, q, (i + 0.5) / n); put('hallSnuffRail', x, z, facing(p, q), 1, y, L / n / 0.7); } };
  // outside of the floor: a ledge, a band of carving and the courses under it
  const under = (a, b, v = 0.25, k = 1.3, deep = true) => { const L = far(a, b), n = max(1, round(L / 2 / k)), yaw = facing(b, a) + PI; for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); if (!deep) { put('hallEdge', x + sin(yaw) * v, z + cos(yaw) * v, yaw, k, 0.02, L / n / 2); continue; } put('hallEdge', x + sin(yaw) * (v - 0.42), z + cos(yaw) * (v - 0.42), yaw, k, -1.5, L / n / 2); } for (let i = 0, N = max(1, round(L / 2)); deep && i < N; i++) { const [x, z] = mix(a, b, (i + 0.5) / N); put('hallSnuffFrieze', x + sin(yaw) * (v - 0.02), z + cos(yaw) * (v - 0.02), yaw, 1, 0.02, L / N / 2); } for (let i = 0; deep && i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put('hallEdge', x - sin(yaw) * 0.25 + sin(yaw) * v, z - cos(yaw) * 0.25 + cos(yaw) * v, yaw, k, -11.0, L / n / 2); } };
  const D = [-0.43, 0.903], far1 = (p, l) => [p[0] + D[0] * l, p[1] + D[1] * l], h1 = far1(H_, 9.2), i1 = far1(I_, 11.6);
  for (const [a, b] of [[F_, E_], [G_, F_], [H_, G_], [J_, I_], [i1, I_], [H_, h1]]) { const ab = a === H_ && b === h1 ? [a, b] : [a, b]; fence(...ab); }
  for (const [a, b] of [[G_, F_], [F_, E_], [H_, G_], [J_, I_], [K_, J_]]) under(a, b, a === K_ ? 0.05 : 0.72, 1.3); under(i1, I_, 0); under(H_, h1, -0.3);
  for (const p of [E_, F_, G_, H_, I_, J_, K_]) post(p); for (const p of [F_, G_, H_, I_]) { const l = hypot(...p), a = atan2(...p), at2 = (q) => [p[0] + (p[0] / l) * q, p[1] + (p[1] / l) * q]; for (const [q, y, h, w, t] of [[0.62, -0.19, 0.46, 1.7, 0.62], [0.56, -0.5, 0.16, 1.5, 0.5], [0.5, -1.0, 0.86, 1.36, 0.4], [0.56, -1.5, 0.18, 1.5, 0.5]]) block(at2(q)[0], y, at2(q)[1], w, h, 1.5, t, a); } post(L_, UP - 0.2); fence(K_, J_); fence(K_, L_, 0.7); fence([-24.9, -0.9], L_, UP); for (const [y, h, d, q] of [[-0.12, 0.24, 1.2, 0.75], [-0.62, 0.8, 0.9, 0.5], [-1.08, 0.2, 1.05, 0.7], [-1.6, 0.9, 0.86, 0.45]]) for (let i = 0; i < 6; i++) block(21.9 + i * 1.8, y, 9.4, 1.785, h, d, q * R(0.9, 1.05)); fence([24.2, 9.9], [31.8, 9.9], 0, false); under(E_, [21.2, 9.65], 0.3);
  fence([-6, -18.6], [-1.8, -16.6], UP); post([-1.55, -16.4], UP, 'hallPost', 1.25); post([15.4, -14], UP, 'hallPost', 1.25); fence([15.8, -13.8], [19, -11.2], UP);
  // under the terrace and the court the arches go on down into the cloud
  bay('hallSnuffWide', [20.5, 9.2], [26.9, 9.2], -11.9, 5.9, 1.08); bay('hallSnuffWide', [13.6, 14], [18.8, 8.6], -11.6, 5.9, 1.15); put('hallColumn', 31.4, 9.2, 0, 0.98, -12.4);

  /* ---------- iron: candelabra, braziers, racks ---------- */
  for (const [u, v, top, y, turn] of [[437, 1122, 925, 0, 0.2], [2003, 1118, 930, 0, 0.9], [1092, 866, 728, 0, 0], [1366, 796, 703, UP, 0.4], [1606, 800, 708, UP, 0], [1843, 892, 738, 0, 0.6], [766, 880, 772, 0, 1]]) { const [x, z] = px(u, v, y); candelabrum(c, x, z, y, (at.height(x, z, top) - y) * 1.03, turn); solid(x, z, 0.4); }
  for (const [u, v, k] of [[547, 1212, 1.02], [1916, 1166, 1.02], [800, 906, 0.94], [1053, 882, 0.8], [1816, 943, 0.88]]) { const [x, z] = px(u, v); put('hallFire', x, z, R(TAU), k); solid(x, z, 0.8 * k); embers(x, z, 0, k); }
  for (const [u, v, yaw, w] of [[1289, 800, 0.1, 5], [1664, 812, -0.5, 5]]) rack(c, ...px(u, v, UP), yaw, w, UP);

  /* ---------- wax, where it is painted ---------- */
  // on the ledge of the walk. off: how far that ledge is from the eye in each column
  const OFF = [[0, 41.6], [420, 41.6], [500, 45.5], [645, 50.2], [740, 55], [850, 59], [962, 62], [1100, 71.6], [1283, 70.6], [1590, 69], [1795, 64.6], [1880, 60], [2022, 50.4], [2110, 45], [2160, 31.6], [2576, 31.4]];
  const lip = (u, more = 0) => { let i = 1; while (i < OFF.length - 1 && OFF[i][0] < u) i++; const [a, b] = [OFF[i - 1], OFF[i]]; return at.away(u, a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]) + more); };
  { const a = lip(2008, 0.5), b = lip(2108, 0.5), m = mix(a, b, 0.5), w = facing(a, b); block(m[0], WALK - 0.15, m[1], far(a, b), 1.0, 1.1, 0.75, w); block(m[0], WALK + 0.4, m[1], far(a, b) + 0.1, 0.16, 1.35, 1, w); }
  const step = (u) => (u > 2150 ? 12.1 : u > 2005 && u < 2140 ? WALK + 0.48 : WALK - 0.02), candle = candles(c);
  for (const [u, top, foot, w, back] of [[235, 488, 520, 15], [278, 482, 520, 14], [306, 495, 520, 13], [606, 516, 528, 11], 
    [854, 528, 540, 8], [1117, 528, 544, 10], [1108, 531, 544, 8], 
    [1766, 513, 540, 13], [1779, 537, 541, 7], [2027, 511, 520, 9], [2094, 500, 513, 12], [2113, 487, 511, 17], [2165, 466, 489, 13], [2181, 457, 488, 13], [2199, 437, 488, 20], [2235, 461, 488, 17], [2269, 473, 488, 14],
    [110, 438, 448, 11, 1.4], [144, 440, 450, 12, 1.4], [571, 478, 487, 10, 1.4], [588, 483, 492, 10, 1.4], [702, 485, 493, 9, 1.4], [715, 488, 496, 9, 1.4], [872, 492, 505, 8, 1.4], [1250, 499, 510, 7, 1.4], [1767, 493, 505, 8, 1.4], [1783, 488, 500, 8, 1.4], [1866, 484, 497, 8, 1.4], [2384, 424, 438, 12, 1.4], [2403, 427, 436, 10, 1.4]]) {
    const [x, z] = lip(u, back ? 1.35 : 0.35), y = step(u) + (back ?? 0), m = at.metre(x, z); candle(x, z, y, (foot - top) * m, (w * m) / 2);
  }
  for (const [u0, u1] of [[92, 186], [376, 440], [552, 606], [684, 756], [812, 878], [1100, 1172], [1246, 1350], [1575, 1665], [1745, 1885], [2026, 2106]]) { const q = (u) => lip(u, 1.35); if (u0 === 376) { const [x, z] = mix(q(u0), q(u1), 0.5); block(x, WALK - 0.3, z, far(q(u0), q(u1)) + 0.6, 0.56, 1.3, 0.8, facing(q(u0), q(u1))); } rails(q(u0), q(u1), u0 === 2026 ? WALK - 0.02 : step(u0) + 0.001, 1.32); }
  for (const [u, w, n, kind = 'hallFlowIcicles'] of [[172, 105, 3.4, 'hallSnuffHangA'], [488, 92, 3.0, 'hallSnuffHangB'], [632, 48, 1.9, 'hallSnuffHangB'], [755, 90, 2.9, 'hallSnuffHangA'], [938, 50, 1.7, 'hallSnuffHangB'], [1160, 42, 2.2, 'hallSnuffHangB'], [1287, 50, 2.6, 'hallSnuffHangA'], [1732, 62, 3.4, 'hallSnuffHangA'], [1846, 58, 2.5, 'hallSnuffHangB'], [2062, 62, 2.9, 'hallSnuffHangB'], [205, 60, 1.6], [2015, 40, 1.4], [2092, 40, 3.6], [2148, 36, 3.4]]) {
    const [x, z] = lip(u), l = hypot(x, z), f = u < 430 ? [0, 1] : [-x / l, -z / l], ice = kind === 'hallFlowIcicles', k = ice ? max((w * at.metre(x, z)) / 1.5, n / 1.76) * 0.95 : max((w * at.metre(x, z)) / 2.3, n / 2.1), v = (u > 2000 && u < 2130 ? 0.5 : u > 400 && u < 700 ? (u < 560 ? 1.9 : 1.7) : 0.3) - (ice ? 0 : 0.225 * k); put(kind, x + f[0] * v, z + f[1] * v, atan2(...f), k, step(u) + (ice ? 0 : 0.01));
  }
  // on the floors: the column, the rows of its top and its foot, how wide it is, and the height it stands on
  for (const [y, L] of [[UP, [[167, 862, 928, 21], [197, 902, 925, 15], [210, 915, 928, 13], [307, 862, 870, 8], [485, 858, 922, 20], [474, 880, 922, 13], [452, 908, 928, 12], [490, 868, 910, 10], [516, 882, 902, 12], [530, 897, 905, 8], [501, 895, 905, 8], [511, 828, 842, 8], [525, 833, 843, 7], [560, 822, 838, 9], [570, 828, 838, 7], [659, 868, 873, 7],
      [715, 815, 855, 13], [699, 845, 863, 9], [707, 848, 863, 8], [730, 840, 858, 12], [756, 838, 848, 8], [763, 833, 845, 7], [784, 837, 846, 8], [804, 833, 843, 8], [817, 830, 842, 8], [791, 798, 808, 7], [801, 793, 806, 7], [810, 793, 806, 7], [972, 792, 820, 11], [994, 798, 822, 10], [946, 812, 823, 7], [1010, 787, 822, 7],
      [1916, 860, 882, 8], [1944, 825, 884, 13], [1963, 840, 890, 13], [1976, 866, 893, 11], [1991, 881, 896, 8], [2023, 884, 902, 12],
      [2061, 912, 935, 10], [2079, 914, 940, 10], [2104, 940, 967, 12], [2122, 889, 947, 13]]],
    [0, [[326, 1000, 1088, 21], [345, 1022, 1088, 16], [312, 1035, 1085, 13], [262, 1040, 1068, 12], [524, 950, 975, 13], [548, 952, 975, 14], [573, 962, 975, 10], [594, 947, 962, 9], [602, 952, 964, 7], [746, 888, 900, 10], [762, 888, 910, 10], [840, 888, 896, 6], [853, 878, 888, 8], [1020, 852, 868, 8], [1030, 846, 866, 8], [1193, 872, 890, 9], [1219, 868, 893, 11], [1233, 870, 882, 8], [1535, 894, 920, 11], [1552, 900, 920, 9], [1571, 894, 920, 10], [1592, 896, 917, 9], [1615, 905, 917, 7], [1636, 903, 917, 7], [1882, 913, 928, 9], [1859, 922, 943, 10],
      [353, 1016, 1040, 13], [374, 1040, 1060, 13], [386, 1041, 1058, 12], [2026, 1097, 1117, 14], [2051, 1086, 1111, 14], [2076, 1077, 1108, 20], [2104, 1061, 1092, 19], [2046, 1110, 1122, 15], [2092, 1088, 1105, 10], [2392, 907, 925, 10], [2412, 899, 935, 14], [2449, 922, 950, 14], [2454, 945, 972, 10], [2466, 942, 970, 14], [2479, 965, 980, 10], [2514, 967, 993, 14], [2536, 950, 993, 22], [2554, 990, 1001, 10],
      [186, 1358, 1399, 21], [223, 1346, 1396, 26], [256, 1302, 1371, 25], [304, 1305, 1352, 19], [333, 1319, 1336, 21], [1166, 1289, 1324, 17], [1195, 1308, 1327, 12], [1301, 1302, 1333, 18], [1339, 1311, 1333, 13], [1643, 1261, 1299, 19], [1679, 1268, 1299, 17], [1717, 1240, 1280, 16]]],
    [K * 1.03, [[300, 925, 940, 11], [355, 918, 930, 8], [291, 1058, 1068, 12], [317, 1070, 1080, 8], [389, 1091, 1124, 20], [409, 1111, 1127, 17], [645, 1399, 1428, 26], [716, 1339, 1383, 30], [748, 1343, 1361, 20], [1030, 1203, 1245, 22], [1061, 1225, 1248, 15], [1081, 1234, 1249, 10], [1127, 1214, 1250, 23], [1679, 1193, 1217, 23], [1739, 1183, 1206, 20], [1768, 1167, 1199, 22], [1802, 1140, 1187, 33], [1835, 1167, 1185, 21]]],
    [UP + 1.75, [[2035, 771, 788, 6], [2043, 768, 788, 7], [2053, 770, 788, 6], [2064, 774, 788, 6]]], [UP + 1.35, [[593, 769, 780, 6], [600, 770, 780, 6], [612, 766, 780, 6], [618, 764, 780, 6], [1718, 740, 748, 6], [1726, 738, 748, 6], [1734, 741, 748, 6], [1197, 727, 740, 6], [1206, 725, 740, 6], [1216, 728, 740, 6]]]]) L.forEach(([u, top, foot, w], i, _, Y0 = y) => { let y = Y0;
      const side = y === UP && u > 1900 && u < 2030, [x, z] = y === UP && u < 215 ? at.away(u, 41.1) : side ? at.away(u, 44.4 + 0.5 * (i % 2)) : px(u, foot, y), m = at.metre(x, z); if (side) y = 1.9; candle(x, z, y, (foot - top) * m, (w * m) / 2); if (y < UP + 0.1 && i % 5 === 0) pool(x, z, y ? 0.5 : 0.65, y); if (y < 0.1 && w > 12 && hypot(x, z) > 12.5) solid(x, z, 0.4);
    });
  for (const [u, v, k] of [[600, 968, 1.3], [470, 1030, 1.5], [660, 1070, 1.3], [820, 1025, 1.0], [760, 915, 1], [1210, 895, 1.1], [1600, 915, 1.2], [1890, 950, 1.1], [1880, 1015, 1], [600, 1200, 1.0], [1430, 1185, 0.85], [1500, 1160, 0.7], [300, 1365, 1.25], [560, 965, 1.2], [500, 1070, 1.1], [400, 1085, 1.2], [2440, 940, 1], [2350, 1130, 1.2]]) pool(...px(u, v), k * 0.8);
  for (const e of SIDES) { const q = TOP + 6 * TREAD, a = (e * 3.35) / q, [x, z] = polar(q, a); put('hallSnuffStep', x, z, FRONT + a, 1, 0); }
  // great candles that have run down over the rails to the floor. flames: where their wicks are, as the model has them
  const melt = (kind, x, z, yaw, k = 1, y = 0) => { put(kind, x, z, yaw, k, y); for (const [u, h, r] of kind.endsWith('A') ? [[-0.1, 0.8, 0.19], [0.3, 0.34, 0.12]] : [[-0.42, 0.36, 0.14], [0.05, 0.55, 0.2], [0.5, 0.26, 0.12]]) { const X = x + cos(yaw) * u * k, Z = z - sin(yaw) * u * k, Y = y + (1.42 + h) * k, f = min(1.5, 0.55 + r * 3.2); (c.w.wicks ??= []).push([X, Y + 0.05, Z, 0.21 * f]); c.w.halos.push([X, Y + 0.2, Z, 0.95 * f, 0xffb05a]); } };
  { const on = (kind, a, b, t, k = 1, y = 0, v = 0) => { const [x, z] = mix(a, b, t), yaw = facing(a, b); melt(kind, x + sin(yaw) * v, z + cos(yaw) * v, yaw, k, y); };
    on('hallSnuffMeltB', I_, i1, 0.33, 1.05); on('hallSnuffMeltA', L_, K_, 0.55, 1.1, 0.35); on('hallSnuffMeltB', K_, J_, 0.42, 1.0); on('hallSnuffMeltA', K_, J_, 0.14, 0.85); }
  // hanging from the rails and the ledges. n: which way it hangs
  const hang = (a, b, t, k, { y = K * 1.03, v = 0.2 } = {}) => { const [x, z] = mix(a, b, t), yaw = facing(a, b); drip(x + sin(yaw) * v, z + cos(yaw) * v, yaw, k, y); };
  hang(J_, I_, 0.88, 0.6); hang(J_, I_, 0.3, 0.55); hang(J_, I_, 0.16, 0.6); hang(h1, H_, 0.6, 0.62); hang(h1, H_, 0.56, 0.5);
  // a tongue of wax over a rail, its middle a part t of the way from a to b
  const flow = (kind, a, b, t, k = K, y = K * 1.05, v = 0) => { const [x, z] = mix(a, b, t), yaw = facing(a, b); put(kind, x + sin(yaw) * v, z + cos(yaw) * v, yaw, k, y); };
  flow('hallSnuffPour', G_, F_, 0.47, 1, 0.02); flow('hallSnuffPourB', H_, G_, 0.27, 1, 0.02); put('hallSnuffHangA', 22.0, 9.76, 0, 1.25, 0.02); flow('hallSnuffHangA', F_, E_, 0.62, 1.1); flow('hallSnuffSheet', F_, E_, 0.66, 0.6, 0.02, 0.36);
   put('hallSnuffHangB', 21.35, 9.72, 0, 1.6, 0.03); put('hallFlowIcicles', 22.7, 10.0, 0, 1.0, 0.0); put('hallSnuffHangA', -25.4, -0.32, 0, 1.75, UP); put('hallSnuffHangB', -24.6, -0.3, 0, 1.2, UP); put('hallFlowFloor', -18.2, 5.6, 0.9, 1.15, 0.01);
  flow('hallFlowRailC', BANK[1][0], BANK[1][1], 0.62, 1.12, UP + 0.03, 0.12); flow('hallFlowIcicles', BANK[1][1], BANK[1][2], 0.3, 0.7, UP, 0.36); flow('hallFlowRailB', BANK[0][2], BANK[0][3], 0.45, 1.0, UP + 0.03, 0.12); flow('hallFlowIcicles', BANK[1][3], BANK[1][4], 0.3, 0.85, UP, 0.36); flow('hallFlowIcicles', BANK[0][0], BANK[0][1], 0.55, 0.8, UP, 0.36);
  for (const [x, z, yaw, k, y = UP + 0.03] of [[-18.6, -2.2, 0.9, 0.9], [-16.4, -12.2, 0.8, 0.8], [-8.6, -19.5, 0.4, 0.8], [18.2, -4.02, 0, 0.75, 1.9], [19.2, -4.0, 0, 0.6, 1.9]]) drip(x, z, yaw, k, y);

  /* ---------- the smoke of the fire, the rocks in the sky, light on the stone ---------- */
  plume(c, FIRE[0], FIRE[1] - 6); heaven(c, at); for (const [u, v, w, h, a, seed, off, k] of [[20, 1290, 520, 560, 1.1, 0.1, 37.5, 0.5], [2510, 1420, 460, 420, 1.7, 0.15, 30.85, 0.5], [2130, 1450, 420, 260, 0.9, 0.3, 40], [290, 760, 260, 330, 0.9, 0.42, 74, 0.55], [2450, 760, 300, 360, 0.9, 0.61, 84, 0.55], [800, 740, 360, 260, 0.9, 0.23, 88, 0.5]]) cloud(c, at, u, v, w, h, a, seed, off, k);
  for (const [u, v, w, off, tilt] of [[345, 368, 92, 95, 0.2], [301, 745, 44, 90, -0.4], [2460, 300, 66, 90, 0.5], [2458, 788, 108, 76, 0.1], [2494, 335, 16, 90, 1], [2430, 397, 18, 92, 0.4], [2503, 318, 9, 92, 0], [2470, 1330, 110, 66, 0.9], [2345, 1370, 34, 62, 0.4]]) { const [x, z] = at.away(u, off), y = at.height(x, z, v), k = (w * off) / 1660 / 2; boulder(c, x, y, z, k, tilt); }
  // Hidden in the masonry, and seen only by what it lights
  for (let x = -19; x <= 19; x += 2.2) for (let z = -14; z <= 17; z += 2.2) if (hypot(x, z) < 20) glow(x, 1.3, z, 0.05 + 0.3 * clamp((2 - z) / 14));
  for (const [x, z] of [[-7, 19], [-9, 21], [-11, 23], [-13, 27], [-9, 26], [-12, 19], [-14, 30]]) glow(x, 1.3, z, 0.08);
  for (let x = -5; x <= 21; x += 2.2) for (let z = -33; z <= -10; z += 2.2) if (hypot(x - 8, (z + 21) * 1.1) < 13) glow(x, UP + 1.5, z, 0.6 + 1.5 * clamp(1 - hypot(x - FIRE[0], z - FIRE[1]) / 9));
  { const B = out(NORTH, 2.6); for (let i = 1; i < B.length; i++) for (const t of [0.2, 0.7]) for (const y of [1.6, 4.4]) { const [x, z] = mix(B[i - 1], B[i], t); glow(x, UP + y, z, 0.55 + 1.3 * clamp(1 - hypot(x - 7.4, z + 32) / 13)); } const E = out(EAST.slice(1, 4), 2.4); for (let i = 1; i < E.length; i++) for (const y of [1.6, 4]) glow(...((p) => [p[0], UP + y, p[1]])(mix(E[i - 1], E[i], 0.5)), 0.7); }
  for (const [x, z, y, k] of [[-24, -7, 2, 1], [-22, -11, 2, 1], [-19, -16, 2, 1], [-16, -20.5, 2, 0.8], [-24.5, -12, 2.6, 1], [-16, -8, 1.6, 1], [-18, -6, 1.8, 1], [-11.6, -15.6, 1.6, 0.8], [-13, -17, 1.8, 0.8], [-13.5, -13, 3.4, 0.9], [-16, -11, 3.4, 0.8], [-9, -15, 4, 0.8], [-5, -16.4, 4, 0.9], [-9, -12, 3.2, 0.5], [17, -9, 3.4, 1], [17.6, -5, 3.4, 1], [23, -10, 2.6, 0.9], [24, -4, 2.4, 0.9], [21, -2, 1.8, 0.8]]) glow(x, UP + y, z, k);
  for (const [V, k] of [[WEST, 0.12], [NORTH, 0.6], [EAST, 0.4]]) for (const [x, z] of V) { const l = hypot(x, z); glow(x - (x / l) * 2, WALK - 1, z - (z / l) * 2, k); glow(x + (x / l) * 1.2, WALK + 0.9, z + (z / l) * 1.2, k); }
  for (const [x, z, y] of [[-18.9, -2.6, 2.6], [-17, -12.4, 2.6], [-26.6, 2.2, 1.6]]) glow(x, UP + y, z, 0.6);
  for (const [x, z, k] of [[5, -9, 1], [4.6, -6.8, 0.9], [4.2, -4.6, 0.85], [4.4, -2.4, 0.8], [5, 0, 0.75], [5.6, 2.4, 0.6], [2, -5, 0.5], [7.5, -4, 0.6], [1, -1, 0.35], [7.6, 5, 0.35]]) glow(x, 1.1, z, k);
  for (const [x, z, p] of [[7.4, -15.6, 1.8], [2, -19, 1.6], [13, -19, 1.6]]) c.lamp(x, UP + 3, z, p, 0xffc27c);
  { const [x, z] = px(2050, 788, UP + 1.75); block(x + 0.1, UP + 0.86, z - 0.3, 2.6, 1.74, 1.1, 1.4, 0.3); solid(x, z, 1.3); }
  for (const [u, v, h, w] of [[606, 780, 1.35, 1.7], [1726, 748, 1.35, 1.3], [1206, 740, 1.35, 1.3]]) { const [x, z] = px(u, v, UP + h); block(x, UP + h - 0.09, z - 0.2, w, 0.16, 0.8, 1.2, 0.1); block(x, UP + h - 0.32, z - 0.35, w * 0.6, 0.32, 0.4, 0.9, 0.1); }
  block(18.9, 0.93, -4.75, 2.9, 1.86, 1.1, 0.95); block(18.9, 1.84, -4.7, 3.1, 0.14, 1.3, 1.15); cheek([16.9, -4.0], [20.6, -4.35], 0.3, 1.78, 0.56, 1.1); solid(18.2, -4.4, 0.7); solid(19.4, -4.4, 0.8); solid(20.4, -4.4, 0.8);
  rooms(c, { pool, rails, saint, wall, glow, bay, block, candle });
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pools.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pools.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(pools.c, 4)); g.setIndex(pools.i); const m = lit(new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.32 }), 'snuffer pools'), o = new T.Mesh(g, m); o.name = 'pools'; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => { g.dispose(); m.dispose(); }); }
  mesh(); if (c.waxes) { const g = new T.BufferGeometry(), m = clear(new T.MeshBasicMaterial({ vertexColors: true })); g.setAttribute('position', new T.Float32BufferAttribute(c.waxes.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c.waxes.c, 3)); g.setIndex(c.waxes.i); const o = new T.Mesh(g, m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => { g.dispose(); m.dispose(); }); } if (c.lit) { const m = clear(new T.MeshBasicMaterial({ vertexColors: true })), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose()); }
}

// What the stage has besides the painted court
function rooms(c, { pool, saint, glow, bay, wall, block, candle }) {
  const { R, put, solid } = c;
  c.base = 0;
  // the last fire: saints in the niches behind the columns, and an altar
  for (const [x, z, yaw] of [[3.6, -36.4, 0], [14.6, -35.2, -0.12], [21.6, -31.6, -0.6]]) saint(x, z, yaw, 1.05); put('hallSnuffAltar', 11.3, -27.4, -0.12, 1, UP); for (const d of [-1.3, -0.4, 0.5, 1.3]) solid(11.3 + d, -27.4 + d * 0.12, 0.8); for (const [x, h, r] of [[9.85, 0.75, 0.12], [12.0, 1.0, 0.15], [12.36, 0.7, 0.13], [12.68, 0.6, 0.13]]) candle(x, -26.95 + (x - 11.3) * 0.12, UP + 1.72, h, r);
  // the aisle of saints
  for (const [x, z, yaw] of [[-23.0, -16.9, 0.75], [-26.9, -13.2, 0.8]]) { saint(x, z, yaw, 1.1); solid(x, z, 1.3); } put('hallAltar', -21.4, -19.2, 0.78, 1.15, UP); solid(-21.4, -19.2, 1.8);
  for (const [x, z, n] of [[-25.6, -12.6, 2]]) c.crowd(x, z, n, 1, UP);
  for (const [x, z, a] of [[-24.4, -14.4, 1], [-17.6, -21.4, 2]]) put('lampRemains', x, z, a, 1, UP);
  // the store: what the bell has put out, stacked like cordwood
  const log = (x, z, y, L, r, yaw) => { c.kit.add(cyl(r * 0.96, r, L, 10), [[0x6a5a44, 0xc4ae88], [0x5a4a36, 0xa89270], [0x74664f, 0xd6c4a2]][min(2, R(3) | 0)], { p: [x, y, z], r: [PI / 2, 0, -yaw, 'XYZ'] }), c.kit.add(cyl(r * 0.5, r * 0.8, 0.07, 9), [0x8a7556, 0xdcc9a4], { p: [x + sin(yaw) * L * 0.505, y - r * 0.08, z + cos(yaw) * L * 0.505], r: [PI / 2, 0, -yaw, 'XYZ'] }), c.kit.add(cyl(0.03, 0.035, 0.24, 5), 0x140e0a, { p: [x + sin(yaw) * (L / 2 + 0.12), y - r * 0.05, z + cos(yaw) * (L / 2 + 0.12)], r: [PI / 2 + 0.3, 0, -yaw, 'XYZ'] }); }, pile = (x, z, yaw, rows, L = 2.7, r = 0.3) => { for (let j = 0; j < rows; j++) for (let i = 0; i < rows - j; i++) { const u = (i - (rows - j - 1) / 2) * r * 2.02, v = R(-0.2, 0.2); log(x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v, UP + r + j * r * 1.76, L * R(0.85, 1.05), r * R(0.88, 1), yaw); } for (const f of [-0.7, 0.7]) solid(x + sin(yaw) * f, z + cos(yaw) * f, r * rows * 0.9); };
  pile(36.6, -31.4, 0.04, 9, 3, 0.36); pile(27.6, -31.2, -0.1, 6); pile(31.4, -31.6, 0.1, 5); pile(38, -24, 1.5, 4, 2.4, 0.28);
  for (const [x, z, a, w] of [[26.4, -26.4, 1.45, 3.6], [25.6, -20.6, 1.4, 3], [35.4, -18.6, -2.3, 3.4]]) rack(c, x, z, a, w, UP, 0.02); for (const [x, z] of [[33, -29.4], [40, -28.4], [27.9, -16.6], [38.6, -21.8]]) { put('hallBarrel', x, z, x, 1.1, UP); solid(x, z, 0.6); }
  put('hallTub', 35.6, -26.6, 0.4, 0.95, UP); solid(35.6, -26.6, 1.3); put('hallTable', 28.4, -22.6, 1.2, 1, UP); solid(28.4, -22.6, 1.1); for (const [x, z, a] of [[30.4, -20.4, 0], [35.4, -22.6, 2], [30.6, -14.4, 1], [25, 0.2, 3]]) put('lampRemains', x, z, a, 1.1, UP);
  for (const [x, z, h, r] of [[33.6, -28.6, 0.9, 0.16], [32.4, -28.8, 0.5, 0.14], [39.2, -28.6, 0.8, 0.16], [39.6, -29.4, 0.4, 0.13], [25.4, -13.4, 0.6, 0.14], [28.2, -22.4, 1.75, 0.09], [38.9, -26.4, 0.7, 0.15]]) candle(x, z, UP, h, r); for (const [x, z, k] of [[33.4, -24.8, 1], [30.6, -28.6, 0.8], [36, -26, 0.7]]) pool(x, z, k, UP); put('hallFlowFloor', 24.9, -30.6, 1.1, 1, UP); put('hallFlowFloor', 38.8, -33.4, -0.4, 1, UP);
  for (const [x, z] of [[33, -29], [30, -27.5], [36, -27.6], [28, -25], [33, -23], [37.6, -25], [31, -19], [27, -18], [27, -14], [26, -8], [25.4, -4.6], [24, -0.6]]) glow(x, UP + 1.5, z, 1); c.lamp(32.8, UP + 3.4, -26.4, 2, 0xffb870, 13); c.lamp(29.6, UP + 3.2, -17.4, 1.2, 0xffb870);
  // the terrace: an older bell, set down over a fire that nobody lit again
  put('hallSnuffer', 39.8, -1.6, 0.6, 1.15, 0); solid(39.8, -1.6, 2.3); for (const [x, z, a] of [[36.8, 0.4, 0], [42.4, 0.6, 2], [38.6, 4.6, 1]]) put('lampRemains', x, z, a, 1.1, 0);
  for (const [x, z, a, k] of [[37.4, -3.4, 0.3, 1], [42.8, -3.0, -0.5, 1], [44, 7.6, -0.9, 1.1], [34.2, 8.2, 0.5, 1]]) { put('hallFlowFloor', x, z, a, k, 0); solid(x, z + 0.3, 0.9); } for (const [x, z, k] of [[39.4, 1.4, 1.3], [42.4, 4.4, 1], [35.6, 4.6, 0.9]]) pool(x, z, k, 0);
  for (const [x, z] of [[43.6, 1.4], [36.4, 6.6]]) { put('lampCandelabra', x, z, x, 1.25, 0); solid(x, z, 0.5); } for (const [x, z] of [[33.6, -9], [33, -4], [37, 1.6], [40, 1.6], [43, 4], [39, 5.6], [35, 5]]) glow(x, 1.4, z, 0.8); c.lamp(39.6, 3.6, 2.2, 1.8, 0xffb870, 12);
  for (const [x, z, y] of [[-27.6, 3.0, 2.4], [-20.6, 0.4, 3.2]]) glow(x, y, z, 0.8);
  for (const [x, z] of [[29.4, 1.6], [31.6, -7]]) glow(x, 1.4, z, 0.5);
  // the bridgehead: the bell that is rung for those who come over
  put('hallSnuffer', -18.6, 29.6, 0.3, 0.85, 0); solid(-18.6, 29.6, 1.7); saint(-8.4, 32.2, -0.1, 0.8, 0); solid(-8.4, 32.2, 1.2); for (const [x, z] of [[-10.6, 32.6], [-16.2, 28.6]]) { candelabrum(c, x, z, 0, 3.7, x); solid(x, z, 0.5); } c.lamp(-17.4, 3.4, 31.6, 1.6, 0xffb870, 11); for (const [x, z] of [[-18, 32], [-15, 31], [-11, 30], [-8.4, 33.6]]) glow(x, 1.6, z, 0.9); put('hallFlowFloor', -20.2, 31.6, 0.5, 1, 0); pool(-15.6, 33, 1.1); pool(-10.2, 30.4, 0.8);  for (const [x, z, a] of [[-17.8, 29.8, 1], [-10.4, 34, 2]]) put('lampRemains', x, z, a, 1, 0);
}

/* ---------- the floor of the court ---------- */
// Worked stone without a joint in it, for steps and sills: eight metres a sheet
function dressed() {
  const S = 1024, k = paint(S), Q = rng(8841); k.fillStyle = '#7a6e61'; k.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const r = Q(30, 160), x = Q(r, S - r), y = Q(r, S - r), g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, Q() < 0.6 ? `rgba(24,17,12,${Q(0.06, 0.2)})` : `rgba(200,180,150,${Q(0.05, 0.14)})`); g.addColorStop(1, 'rgba(24,17,12,0)'); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 26; i++) { let x = Q(60, S - 60), y = Q(60, S - 60); k.lineWidth = Q(1, 2); k.strokeStyle = 'rgba(24,16,12,.55)'; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) k.lineTo(x = clamp((x + Q(-26, 26)) / S) * S, y = clamp((y + Q(4, 22)) / S) * S); k.stroke(); }
  for (let i = 0; i < 60000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(214,194,164,${Q(0.03, 0.14)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); }
  const m = lit(stone(k, 1.4), 'hall flags'), was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.roughness = 0.75; m.customProgramCacheKey = () => key + ' snuffer block'; m.onBeforeCompile = (s, r) => { was.call(m, s, r); seeThrough(s); s.fragmentShader = s.fragmentShader.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, GLEAM); }; return m;
}
// For a plain material: the same hole round whoever stands behind it that the masonry has, so that no candle hangs where its wall has gone
const clear = (m) => { m.onBeforeCompile = (s) => { seeThrough(s); s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vViewPosition;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvViewPosition = -mvPosition.xyz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vViewPosition;\nvoid main() {'); }; m.customProgramCacheKey = () => 'snuffer clear'; return m; };
// The last fire and the braziers in the polish of the flags: each stone lies a little askew, so each throws the light another way
const GLEAM = `if (vCandle.y < 2.6) { vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float flat_ = smoothstep(.75, .95, dot(normal, up)); if (flat_ > 0.) { vec3 V = normalize(vViewPosition), R = reflect(-V, normal), sum = vec3(0.);
  ${[[7.4, 3.6, -19.4, 1.5, 24]].map(([x, y, z, k, d]) => `{ vec3 L = (viewMatrix * vec4(${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}, 1.)).xyz + vViewPosition; float q = length(L); sum += vec3(1., .56, .22) * ${k.toFixed(2)} * pow(max(dot(R, L / q), 0.), 14.) * (1. - smoothstep(${(d * 0.3).toFixed(1)}, ${d.toFixed(1)}, q)); }`).join('\n')}
  vec4 cf = texture2D(candleWide, (vCandle.xz - candleWideBox.xy) * candleWideBox.zw); if (cf.z > .002) { vec3 to = (viewMatrix * vec4(vec3(cf.x, cf.w - vCandle.y * cf.z, cf.y) / cf.z, 0.)).xyz; sum += vec3(1., .6, .27) * .3 * pow(max(dot(R, normalize(to + vec3(1e-4))), 0.), 8.) * cf.z / (1. + cf.z); }
  outgoingLight += sum * flat_ * (.35 + 1.3 * smoothstep(.08, .34, diffuseColor.g)) * .3; } }
#include <opaque_fragment>`;
// Broken flags laid in rounds between four kerbs, one of which is carved
function floors({ flag, bed, block, R }) {
  const near = (P, q) => { let inside = true; for (let i = 0; i < P.length; i++) { const [a, b] = [P[i], P[(i + 1) % P.length]]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) < 0) inside = false; } return inside; }, mid = (P) => [0, 1].map((k) => P.reduce((t, p) => t + p[k], 0) / P.length);
  // what is left of a stone on this side of a line: a to b with the floor at its left, seen from above with z towards us
  const cut = (P, [ax, az], [bx, bz]) => { const side = ([x, z]) => (bx - ax) * (z - az) - (bz - az) * (x - ax), O = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], d = side(p), e = side(q); if (d >= 0) O.push(p); if (d < 0 !== e < 0) { const t = d / (d - e); O.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return O; };
  const split = (P) => { const n = P.length, i = R(n) | 0, j = (i + (n < 5 ? 2 : 1 + (R(n - 2) | 0))) % n, on = (k) => { const a = P[k], b = P[(k + 1) % n], t = R(0.25, 0.75); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; if (i === j) return [P]; const p = on(i), q = on(j), A = [p], B = [q]; for (let k = (i + 1) % n; ; k = (k + 1) % n) { A.push(P[k]); if (k === j) break; } A.push(q); for (let k = (j + 1) % n; ; k = (k + 1) % n) { B.push(P[k]); if (k === i) break; } B.push(p); return [A, B]; };
  // a stone, now and then broken. hurt: 0 sound, 1 a ruin
  const lay = (P, y, hurt = 0.12) => { if (P.length < 3) return; let L = [P]; if (R() < 0.2 + hurt) L = L.flatMap(split); if (R() < hurt * 0.9) L = L.flatMap(split); if (R() < hurt * 0.5) L = L.flatMap(split); const t = R(0.74, 1.14), h = R(), hue = h < 0.2 ? [1.1, 0.95, 0.82] : h < 0.4 ? [0.92, 0.98, 1.05] : [1, 0.98, 0.95]; for (const Q of L) { if (L.length > 1 && R() < hurt * 0.3) continue; const k = t * (L.length > 1 ? R(0.85, 1.1) : 1); flag(Q, y + (L.length > 1 ? R(-0.02, 0.012) : R(-0.012, 0.012)), hue.map((v) => v * k), L.length > 1 ? R(0.012, 0.026) : R(0.008, 0.016), 0.012 + 0.03 * hurt); } };
  // courses of them over a floor. keep: whether one belongs to it; lines: where it is cut off
  const field = ([x0, z0, x1, z1], turn, y, { keep, lines = [], hurt = () => 0.12, size = 1 }) => {
    const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2], D = hypot(x1 - x0, z1 - z0) / 2 + 1, S = sin(turn), C = cos(turn), at = (u, v) => [cx + u * C + v * S, cz - u * S + v * C];
    for (let v = -D; v < D; ) { const h = R(0.85, 1.35) * size; for (let u = -D + R(-1, 0), was = R(-0.1, 0.1); u < D; ) { const w = R(0.95, 1.95) * size, next = R(-0.1, 0.1); let P = [at(u + was, v), at(u + w + next, v + R(-0.03, 0.03)), at(u + w - next, v + h), at(u - was, v + h + R(-0.03, 0.03))].map((p) => p); u += w; was = next; for (const [a, b] of lines) if (P.length) P = cut(P, a, b); if (P.length < 3) continue; const m = mid(P); if (keep(m, P)) lay(P, y, hurt(m)); } v += h; }
  };
  const south = [L_, K_, J_, I_, H_, G_, F_, E_], lines = south.slice(1).map((b, i) => [b, south[i]]), wound = ([x, z]) => 0.1 + 0.75 * max(0, 1 - hypot(x - 7.2, (z - 11.6) * 0.9) / 5.2) + 0.35 * max(0, 1 - hypot(x + 9.6, z - 9) / 4) + 0.35 * max(0, 1 - hypot(x - 15, z + 4) / 4);
  // the court. Where the great ring lies the stones end at its outer kerb
  const RIM = 12.0; bed([[...L_], [...K_], [...J_], [...I_], [...H_], [...G_], [...F_], [...E_], [21.4, 9.2], [22, -11.5], [15.4, -14.4], [-4, -21], [-9, -20.4], [-15.9, -11], [-17, -1.6]].reverse(), -0.032);
  const round_ = (P) => { let near_ = 99, far_ = 0; for (const p of P) { const d = hypot(...p); near_ = min(near_, d); far_ = max(far_, d); } if (near_ >= RIM) return P; if (far_ <= RIM) return []; const m = mid(P), l = hypot(...m), n = [m[0] / l, m[1] / l], q = [n[0] * RIM, n[1] * RIM]; return cut(P, [q[0] - n[1], q[1] + n[0]], [q[0] + n[1], q[1] - n[0]]).length ? cut(P, [q[0] + n[1], q[1] - n[0]], [q[0] - n[1], q[1] + n[0]]) : []; };
  field([-22, -21, 23, 19], 0.13, 0, { lines, hurt: wound, keep: (m, P) => { if (m[1] < -21 || m[0] < -21 || m[0] > 22) return false; if (P.every((p) => hypot(...p) >= RIM)) return true; const Q = round_(P); if (Q.length > 2) lay(Q, 0, wound(m)); return false; } });
  // the bridge that one comes over
  { const D = [-0.43, 0.903], k = (p, l) => [p[0] + D[0] * l, p[1] + D[1] * l], a = k(I_, 12), b = k(H_, 12); bed([I_, H_, b, a], -0.034); field([-19, 13, -2, 30], -0.44, 0, { size: 1.15, lines: [[I_, a], [b, H_], [H_, I_]], hurt: () => 0.22, keep: (m) => m[1] < 28.6 }); }
  // the raised floors: only whole stones, as far as they fit
  const inside = (V) => { const Q = V; return (m, P) => P.every((p) => near(Q, p)); }, UPON = [[[[-4.6, -21.4], [0.4, -17], [2, -13.6], [12, -13.2], [17.4, -14.6], [22, -20], [21.4, -26], [14, -30.4], [-6, -33]], 0.18, 0.07], [[[-29, -2.6], [-20.6, -2.6], [-18.2, -10.8], [-15.6, -13.6], [-10.6, -20.4], [-10, -23], [-14.6, -28], [-28.6, -14]], 0.7, 0.14], [[[24.4, -34], [21.6, -12], [21.2, 6], [24.2, 1.8], [40, -21], [40.4, -34]], 0.05, 0.16]];
  for (const [V, turn, hurt] of UPON) { const x = V.map((p) => p[0]), z = V.map((p) => p[1]); field([min(...x), min(...z), max(...x), max(...z)], turn, UP, { keep: inside(V), hurt: () => hurt }); }
  { const V = [[21.4, 9.4], [45.2, 9.4], [45.2, -3], [36.8, -14], [33.6, -14], [30, -5.8], [24.8, 2.8], [21.4, 6.6]]; bed(V, -0.034); field([21, -14, 46, 10], 0.1, 0, { keep: inside(V), hurt: ([x, z]) => 0.14 + 0.5 * max(0, 1 - hypot(x - 39, z - 3) / 4) }); }
  // the great ring: wedges in rounds
  const wedge = (r0, r1, a0, a1, hurt) => { const n = max(1, round((a1 - a0) * r1 / 0.7)), P = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; P.push([sin(a) * r1, cos(a) * r1]); } if (r0 > 0.05) for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; P.push([sin(a) * r0, cos(a) * r0]); } else P.push([0, 0]); lay(P.reverse(), 0, hurt); };
  const course = (r0, r1, n, hurt = 0.14) => { let a = R(TAU); const end = a + TAU; while (a < end - 1e-3) { let w = (TAU / n) * R(0.6, 1.45); if (end - a - w < (TAU / n) * 0.5) w = end - a; const e = R(-0.04, 0.04); const m = a + w / 2, q = (r0 + r1) / 2; wedge(r0, r1 + (r1 > 10 || r1 < 7 ? 0 : e), a, a + w, hurt + 0.8 * max(0, 1 - hypot(sin(m) * q - 6.4, cos(m) * q - 8.6) / 3.6) + 0.5 * max(0, 1 - hypot(sin(m) * q - 7.6, cos(m) * q + 2.4) / 2.6)); a += w; } };
  course(0, 0.95, 3, 0.5); course(0.97, 2.13, 8, 0.4); course(2.4, 3.0, 13); course(3.34, 4.5, 16, 0.24); course(5.2, 6.98, 25, 0.2); course(7.57, 8.86, 30); course(8.88, 10.1, 36, 0.18); course(10.12, 11.28, 42, 0.2);
  for (let i = 0; i < 116; i++) { const a = (i / 116) * TAU; flag([[-0.1, -0.09], [0.1, -0.09], [0.1, 0.09], [-0.1, 0.09]].map(([u, v]) => [sin(a) * (4.85 + v) + cos(a) * u, cos(a) * (4.85 + v) - sin(a) * u]), 0.012, [0.95, 0.93, 0.9], 0.004, 0); }
}

// Walls, piers and ledges throw no shadow here: they stand behind what is lit, and the moon would stripe the floor with them. The moon and the sky give
// little to what stands towards the bridge or under the floor, which is lit by its candles only. The flags are much of one brown, as old floors are
const SUNK = 0.05; // how much lower than the flags the bed lies that they are laid in
const NEAR = 'if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > smoothstep(14., 24., length(vViewPosition)) * 1.1) discard;';
function still(c) {
  const stone = propMat('lamps'), floor = paving(), made = new Map();
  const DUSK = 'float dusk = mix(1., KEEP, smoothstep(3., 15., vCandle.z)) * mix(mix(.2, .5, smoothstep(17., 20., vCandle.x)), 1., smoothstep(-1.3, .05, vCandle.y)) * mix(1., .5, smoothstep(17., 21., vCandle.x) * smoothstep(3., 7., vCandle.z)); vec3 dim = dusk * mix(vec3(1.), vec3(.74, .84, 1.), smoothstep(8., 14., vCandle.y)) * LEFT * mix(1., .62, max(1. - smoothstep(2.2, 3.4, distance(vCandle.xz, vec2(-7.5, -18.5))), 1. - smoothstep(2.2, 3.4, distance(vCandle.xz, vec2(20.3, -6.7)))) * smoothstep(1., 4., vCandle.y)) * mix(1., .74, smoothstep(11., 17., vCandle.x) * (1. - smoothstep(21., 24., vCandle.x)) * (1. - smoothstep(0., 1., vCandle.y))) * mix(vec3(1.), vec3(1.3, .86, .52), 1. - smoothstep(15., 27., distance(vCandle, vec3(6., 3., -27.)))) * mix(1., .8, (1. - smoothstep(-13., -8., vCandle.x)) * (1. - smoothstep(0., 1., vCandle.y)) * smoothstep(-4., 0., vCandle.z)) * mix(vec3(1.), vec3(1., 1.2, 1.5), (1. - smoothstep(1., 5., vCandle.z)) * smoothstep(22., 25., vCandle.x) * (1. - smoothstep(.2, 1., vCandle.y))); reflectedLight.directDiffuse *= dim; reflectedLight.indirectDiffuse *= dim; reflectedLight.directSpecular *= dim;';
  // the flags: hardly a difference between one and the next. Wax: what hangs is cool, only the candles themselves are warm
  const EVEN = '#include <map_fragment>\n{ vec3 a = textureLod(map, vMapUv, 5.3).rgb, b = textureLod(map, vMapUv, 11.).rgb; diffuseColor.rgb = clamp(diffuseColor.rgb, b * .5, a * 1.06) * mix(vec3(1.), (b + .01) / (a + .01), .8) * vec3(1.15, 1.13, 1.1); }', COOL = '{ float cool = 1. - smoothstep(1., 1.3, vColor.r / max(vColor.b, .01)); outgoingLight *= mix(vec3(1.), mix(vec3(.6, .61, .62), vec3(.98, .87, .72), smoothstep(-.5, 3., vCandle.y)), cool); }\n#include <opaque_fragment>';
  // the stone is worn smooth: its joints and scars are fainter than on the sheet
  const SOFT = '#include <map_fragment>\n{ vec3 a = textureLod(map, vMapUv, 3.2).rgb, b = texture2D(map, vMapUv).rgb; diffuseColor.rgb *= mix(vec3(1.), min((a + .01) / (b + .01), vec3(3.)), .8); }';
  // whoever stands at the fire is looked at from right under the bell, so it melts away when the eye is close to it
  const own = (base, kind) => {
    const key = base.uuid + kind; if (made.has(key)) return made.get(key); const m = base.clone(); made.set(key, m); m.customProgramCacheKey = () => base.customProgramCacheKey() + ' snuffer ' + kind;
    if (kind === 'bell') { m.roughness = 0.62; } m.onBeforeCompile = (s, r) => { base.onBeforeCompile.call(base, s, r); s.vertexShader = s.vertexShader.replace('(modelMatrix*vec4(transformed,1.)).y-hole.z', 'vCandle.y-hole.z'); let f = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + DUSK.replace('LEFT', kind === 'stone' ? 'mix(vec3(.72, .9, 1.), vec3(1.), smoothstep(-23., -19., vCandle.x))' : 'vec3(1.)').replace('KEEP', kind === 'stone' ? '.46' : '1.')); if (kind === 'flags') { f = f.replace('#include <map_fragment>', EVEN); m.normalScale?.multiplyScalar(0.3); } if (kind === 'bell') f = f.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 p = vCandle * 1.1; float n = sin(p.x * 1.7 + 2. * sin(p.y * .9 + p.z)) * sin(p.y * 1.3 + 1.7 * sin(p.z * 1.4 + p.x * .6)) * .5 + .5, f = sin(p.x * 7. + 3. * sin(p.y * 5.)) * sin(p.y * 6. + 2. * sin(p.x * 8. + p.z * 5.)), t = dot(diffuseColor.rgb, vec3(.33)) / max(.02, dot(textureLod(map, vMapUv, 9.).rgb, vec3(.33))); diffuseColor.rgb = mix(vec3(.048, .052, .06), vec3(.17, .092, .05), clamp(smoothstep(.42, .95, n) * .8 + .25 * smoothstep(.2, .9, f * n), 0., 1.)) * (1. + .16 * f) * mix(1., t, .3); }\n' + NEAR); if (kind === 'stone') { f = f.replace('#include <map_fragment>', SOFT); m.normalScale?.multiplyScalar(0.3); } if (kind === 'bell') f = f.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, '{ vec3 V = normalize(vViewPosition); float up = smoothstep(0., 6., vCandle.y - 9.); outgoingLight += vec3(.036, .039, .046) * pow(max(dot(normal, normalize(vec3(.42, .34, .8))), 0.), 22.) + vec3(.03, .024, .02) * pow(max(dot(normal, normalize(vec3(-.5, .3, .75))), 0.), 18.) + vec3(.035, .019, .008) * pow(clamp(1. - dot(normal, V), 0., 1.), 3.); }\n#include <opaque_fragment>'); if (kind === 'wax') f = f.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, COOL); s.fragmentShader = f; }; return m;
  };
  c.w.g.addEventListener('childadded', ({ child }) => {
    if (child.isMesh && child.material === floor) child.position.y -= SUNK;
    const bell = child.name === 'hallSnuffBell', wall = /^hall(Snuff(Gantry|Ruins|Wall|Rail|Bell|Up|Fall|Arch|Wide|Gate|Saint)|Pier|Edge|Column|Stub)/.test(child.name), wax = /^hall(Flow|SnuffSheet|SnuffPour|SnuffHang|SnuffMelt|SnuffStep)/.test(child.name);
    child.traverse((o) => { if (wall) o.castShadow = false; if (!o.isMesh) return; if (o.material === stone) o.material = own(stone, wax ? 'wax' : bell ? 'bell' : 'stone'); else if (o.material === floor) o.material = own(floor, 'flags'); else if (o.isInstancedMesh && o.geometry.parameters?.width === 4.27) o.material.color.setRGB(0.5, 0.47, 0.43); }); // the last: what has run over the floor
  });
  c.w.g.addEventListener('removed', () => { for (const m of made.values()) m.dispose(); });
}

// A broken piece of rock that hangs in the sky: flat on top, ragged below
function boulder(c, x, y, z, k, seed, C = [0x4a5360, 0xa3aab5]) {
  const h = (a, b, d) => { const q = sin(a * 127.1 + b * 311.7 + d * 74.7 + seed * 19.1) * 43758.5453; return q - Math.floor(q); }, mixf = (a, b, t) => a + (b - a) * t;
  const n3 = (a, b, d) => { const [i, j, l] = [a, b, d].map(Math.floor), [u, v, w] = [a - i, b - j, d - l].map((q) => q * q * (3 - 2 * q)); let s = 0; for (const [e, p] of [[0, 1 - w], [1, w]]) s += p * mixf(mixf(h(i, j, l + e), h(i + 1, j, l + e), u), mixf(h(i, j + 1, l + e), h(i + 1, j + 1, l + e), u), v); return s; };
  const g = new T.IcosahedronGeometry(1, 9), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const a = P.getX(i), b = P.getY(i), d = P.getZ(i), way = atan2(a, d), crag = n3(a * 2.1 + 5, b * 0.9 + 5, d * 2.1 + 5), split = abs(n3(sin(way) * 4.5 + 9, b * 1.3 + 9, cos(way) * 4.5 + 9) - 0.5) * 2, fine = n3(a * 9 + 20, b * 6 + 20, d * 9 + 20), f = 0.66 + 0.5 * crag + 0.2 * Math.sqrt(split) + 0.1 * fine;
    let Y = b * f; const deep = clamp(-Y); Y = Y > 0.24 ? 0.24 + (Y - 0.24) * 0.14 + 0.05 * fine : Y * (0.75 + 0.5 * crag); const t = 1 - 0.42 * deep ** 1.6; const chunk = c.slim === false ? 1 : 0.8; P.setXYZ(i, a * f * t * chunk, Y * (chunk < 1 ? 1.12 : 1), d * f * t * chunk);
  }
  g.computeVertexNormals(); c.kit.add(g, C, { p: [x, y, z], r: [0, seed * 7, seed * 0.12], s: k * 1.05, tex: ['vein', 2] });
}

// A bank of cloud behind everything, at a painted place
function cloud(c, at, u, v, w, h, much, seed, off = 170, light = 1) {
  const k = off / at.f, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, a: { value: much }, s: { value: seed }, wh: { value: new T.Vector2(w / 900, h / 900) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform float a; uniform float s; uniform sampler2D N; uniform vec2 wh; void main(){ vec2 q=u*wh+s;
      float x=texture2D(N,q*.7+vec2(t*.0012,0.)).r, y=texture2D(N,q*1.9+x*.25+vec2(t*.002,0.)).r, z=texture2D(N,q*4.6+y*.2).r, n=x*.5+y*.33+z*.17;
      vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.35,1.,e.x))*(1.-smoothstep(.3,1.,e.y)), d=smoothstep(.36,.62,n+.16*edge-.04+max(0.,a-1.)*.3)*edge;
      gl_FragColor=vec4(mix(vec3(.12,.142,.17),vec3(.24,.275,.31),smoothstep(.4,.75,y*.6+z*.4+u.y*.2))*${light.toFixed(2)},min(1.,d*a));
      #include <colorspace_fragment>
    }` });
  const p = new T.Mesh(new T.PlaneGeometry(w * k, h * k), m), [x, z] = at.away(u, off); p.position.set(x, at.height(x, z, v), z); p.renderOrder = 9.5; c.w.g.add(p); c.w.g.addEventListener('removed', () => m.dispose());
}

// The banks of cloud and the clear sky between them, as they are painted: 48 by 27 soft patches, with a grain of moving cloud in them
const SKY = 'KEBsJDxoIztjJjlkIj1kHzxhID5iIDlhJDllIzhiIjpjKDxlJztjJz9jKj5lLUBnLURrL0hoLkdqLUVnLUZnMEhqM0xwMEdqM0psM01sO1V0Zn+YfY2kZnB8b3uJdoSTeomZbH2UWXSRTWeKRWKGSWaHWHOXUWyOVXWaZJO9WX2jWnykWICnU3SaUG+UUG6WMEx4LERwJjljJDpfIDphIDljHzddIjZgIjZfIjhgIzpdJjxiKD5hKT9lK0FjLUZoL0hqMEZrMEhpL0doL0doMkpuNU1xM0luNUtwOVN1PFN5f5Guf4qbaXF+cXyLeoeXg5GjdY6oX4GsV3ieU3KZY3qdc5bAcJO8YX+nVHWbWXqjV3yjWHiiUHGXUnGWV3WeQFyIRGCURWCOPVqCK0FtK0FoJDxkMklxLURnLEJlKEFjKj9gLUJjMEhqMExqM05sN1JxNlFvNVBxOE9wOFZzOFV5PlZ8O1R5OlN4Vm2PlKK8gpGreoeccX2Pcn+QfYqaf5KocY6wP0JPLS03UGaDbo+3aI2yYIKpWX6jVnmhVXmhV3uiVXehVnecWHaeYoarS2eUVHOlSGOMS2KNXn6eYoOnTWmMWHWXWHSWWHeeZYaxOlV1L0ViM0tmN1BuOFJyPVZ3PVl6N09wNk9wOlR7PFV5P1V+PlGAP1R8W2+TeImneomkdoSccH2SaneKXml5LS83T1pyOkFRKio1U2iFcJW9aIqyWXqgV3icUnSbU26IV3efWn2iXoKmbpa7dJvATGaQTWeQR16DOU5tPVJxRlt5T2eDUGiISWJ/VXCQZoOpX3igMEVhNUxmOE1rOk9wPll5QVp9Q1BcQE9jQUlWSFNlS1+CSV+HTGKIXnSYd4iod4ejc4Kcbn2UaXiOZHOJW2qCcIaom8L4ZXydY3yda4mtaYmuZISoYoKlYoCjXHaUYHqbmr/jhqrNk7nefKPITWSLTWSJTWKDQVVzN0ljM0NcNkdgOU5kPFBnXHaYYH2dYH+gPFFwN0lsOU1vOk5yO1J0PVJxQlFmRlVrSlpwUWR/WnWeT2mSSmKGXHifboGfeoqncoGcbHyUaHiQb4KbaoGfepK0boGfbYepaoWmbYqtbo2wbYuubYuudpW4W3GJbIuucpS6bIuuZ4iqbI2uTmOHTmOHTGGGRll6P1FvNUZfTFZrOktkQFRtVGuJYHqaXHabbpG0ZoSoRVqAR1t/RFZxKSs0QU5hS1tzUWV/WW6MXXWYWG+SV22OXnWYc4SkcoOfbn6YZ3iQW2yESFpyRFhxXnWSZ4GhaYOjbIancI2ud5a5co+xb4usZoOhXHCGZoisZ4itZISpZoita4ywT2KDUmSGWmyPTF5+RFZ1SVx4R1JnT2F9UGV/U2eFVmmMWW+TV26QY3qdWnCNY3uZZX6bTl5zUF92VGaAWG+PYnmYa4OkXHKRXG2IZXeVbX6bb3+abX2XaHiQVWh/SFtySmB5UWuEWnSQZX6bbIWjco2sepq7d5KxeJCvgpe2bYKcZHmScpS7b5O3cZa9b5C0Tl99T19+UGF/TV57Tl56W2mEVWeCVmZ/U2V/U2SAUmJ+VWaBW2yHXG2IW22HYHOOZXiUXW6GW2yEXG+JYHaSboSihqDBfI+qdIGcbX2YbX6Zbn6YcH+Yd4WbWnCIVmqBV2qCYXOMYHWPZnyYbIKecoekeound42qd42qd42qcYejboSgcYmocoSfco2tco+vS1p2S1p2S1p1S1lzTFp0UmB5WmmFVWR9VGR8VWR9VmV/WWmCXm6HZHOLb3uRc4SbanuTZHWNYnOLY3WOZnqUboKddoundYiicoKcbn6ZbX2XbX2WbHyVa3yTYnWMXnGIXnGJYXSNY3eQZ3uWa4Cbb4Sfc4eidIikdImmdImmc4ikcoikc4mmdImmdI2rdY6tSFZuSFZuR1VtRlNqRVJoRlNpTVtxUV91U2F4VmR7WWd+XGuCYW+GZ3WLbXqRb36UbHuSaHiOZneOZ3iQaXuTbX+ZcIOdcYKcb4CZbn6XbHyVa3uUanqSaHmRZHaNYnSLYXOMY3WOZHeQZ3qUan6YbYGbcIOecYWgcoeic4ijc4ikc4mldIqmdYyod46reJCsRlJoRVFnRFBlQU1hPEdaNUBQRVFjTVltUl9zVmN4Wmd9XmyBZHCGaXaMcHyScX6UbXuQanmOaXiOaXmPanqSbH2VbX6Xbn6XbX2WbHyUa3uTanqSaXmRZ3ePZXaNY3WMY3WNZHWOZXeQZ3mSaXyVa36YboGbb4OdcYSfcoahc4ijdYqldoyndo2oepGse5KtRE9iQ05hQk1fPklaND1ON0FSRE9fTFhpUl5wV2N2W2d7YGyAZXGFbHeLd4KXeIWZbnqNa3iMaXiMaXiOanmQa3uSbHyTbHyTa3uTa3qSanmRaXmQaHiPZ3eOZXWNZHWMZHWMZHWNZXaOZniQaHqTanyVbH6XboCab4KccYWfdIiidoumeI6pdIqkgZexgJavQkxdQkxdQkxcQkxcQUxbQUtYR1JfTlhnU15vWGN1XGh6YGx+ZXCCaXSGbXeGa3WCZ3J/aXWHaXeKaXiManiOanmPa3qQanqQanqQaXmQaXiPaHeOZ3eNZnWMZXWMZHSLZHSLZHSMZXWNZXaOZ3iQaHmSanuUbH2WboCZcIOcdIeheI2ngZeygZWwl6zEg5evQElYQUpZQ0xaR09cT1ZgSlBaSlBbUFlnVV9uWWR0XWh5YWx9ZG+AZ3KDanSEaXSDaXSDaXWGaXaIaXeKaXeManiNaniOaniOaXiOaXiOaHeNZ3aMZnWMZXWLZHSKZHOKY3OKY3OKZHSLZHWMZXaNZ3eOaHiQanuTbH2Vb4CZcoSed4qjeI6nWmZ4X2+Cc4ScPkVTP0dUQkpXR09bTlViVV9tUlpnVF1qWGFvW2V0X2l5Ymx8ZG9/Z3GBaHODaXSDaXSEaXWGaXaIaXaJaXeKaXeLaXeMaXeMaHeMaHaMZ3aLZnWLZXSKZHOJZHOJY3KIY3KIYnKIY3KIY3KJZHOKZHSLZnWMZ3eOaXmRbH2UcIGZd4ihhZWweoqneIindoahOUBMPEJOQEdSRUxYS1NfUVlmVFxpV19tWmNxXWd1YGp5Y218ZW9/Z3GBaHOCaXOEaXSFaXWGaXWHaXaIaXaJaXaKaHaKaHaKaHWKZ3WKZnSJZnSJZXOIZHKIY3GHYnGGYnCGYXCGYXCGYXCGYXCGYnGHY3KIZHOJZnWLaHiPbHuTcYCYd4agfIqng5GueIahMzhCNjxGPEJMQkhTSlBcUFdjVV1pWWFuXWVzYGl3Ymt6ZG59ZnB/Z3KBaHODaXSEaXSFaXWGaXWHaXWIaXWIaHWJaHWJaHWJZ3WJZnSIZnOIZXKHZHKHY3GGYnCFYW+EYW+EYG6DYG6DX22CX22CX22CYG6DYG+EYnCFZHKHZnSKaXeObXqSb3yVcX6Xb3yUKC00MDU9NjtFPkROSE5ZUVhjV19rXGRxYGh1Ymt5ZG18Zm9+Z3GAaHKCaXODaXSEaXSFaXWGaXWGaXWHaXWHaHWIaHSIZ3SIZnSHZnOHZXKGZHKGY3CFYnCEYW+DYG6CX22BX2yBXmuAXWt/XWp+XGp+XGl+XWp+XWp+Xmt/X2yBYW6DYm+EY2+FZHCFY2+EFhkdKi41LzM7OT1GSU5YVFplW2JuYGh0Y2t4Zm57Z3B+aHGAaXOBanODanSEanSEanWFanWGanWGaXWHaXWHaHSHaHSHZ3OHZnOGZXKGZHGFY3CEY3CEYW6CYG2CX2yAXmt/XWp+XGl9W2d7WmZ6WWV5WWV4WGR3WGR3WGR3WWR3WWR3WWR3WGN2V2J0VmFzKCozMzdAJSYuLjA3TVJbW2FrYml0Zm15aHB9aXJ/anOBa3SCa3SDa3WEa3WEa3WFanWFanWGanWGaXWGaXSGaHSGZ3OGZ3OGZnKFZXGFZHCEY3CDYm6CYW2BX2yAXmt+XWl9W2h7WmZ5WWR4V2N2VmF0VGByVF9xU15vU11vUl1uUVxtUFpqTVdnS1RjSVJhZW16VVxoUlpkWF1mYmhxaW95bHN+bXWAbnaCbnaDbnaEbXaEbXaFbHaFbHaFbHaGa3aGa3WGanWGaXWGaXSGaHSGZ3OGZnKFZnKFZHGEY3CDYm+CYW6BYGyAX2t+XWl8XGd7WmV5WGR2VmF0VF9xUl1vUFtsT1lpTVdoTVZmTFZlS1RjSFBfQ0tYPURRO0FOtc3ma3ODfYWRfYSOe4KLeYCKd36Jdn2IdHyIcnuHcXqHcHmGb3iGbniGbXeGbHeGbHaGa3aGanWGanWGaXSGaHSFZ3OFZnKFZXGEZHCDY2+CYm6BYG2AX2t+Xml9XGh7WmZ5WGR2VmF0VF9xUVttT1hpTFVlSVJiR1BfR1BeR09dRk5cQUpWOT9KKzA5Ki43/v7+0OT+vMTQpau0lZukipGag4qUfoWQeoKNd3+LdH2KcnuJcXqIb3mHbniHbXeHbHeGa3aGa3WGanWGaXSGaHOFZ3OFZnKEZXGDZHCCY2+BYW2AYGx/X2p9XWl8W2d5WWR3V2J0VV9xUlxuT1hpS1RkR09fQ0pZQUhVQEhUQktXQ0xYQEhTMzlBDhATFxke7P7+7ff+/v7+xcnPqK62mJ6njZOehYyXf4eSe4KPd3+MdH2LcnuJcXqIb3mIbniHbXeHbHaGa3aGanWGaXSFaHOFZ3KEZnKEZXGDZG+CYm6BYW2AYGt+Xmp9XGh6W2Z4WGN2VmFzVF1vUVprTVVmSFBgQklYOkBNOD5KNz1HP0dSRk9bSFJdRE1VISQsISQr6P7+/P7+5ertyM3Usbe/oKavk5qkiZGbgoqWfYWReYGOdn+Mc3yKcXuJcHmIbniIbXeHbHaHa3aGanWGaXSFaHOFZ3KEZnGDZXCDZG+CYm6BYW1/X2t+Xml8XGd6WmV4WGN1VmByU1xuUFlqTFRkR05eP0RTLDA8LzM9JCcsPUROTVdkVmNyP0ZTJCgvKy83rND01OTz1d7nxczUs7nCo6mzlp2njJOehIyXf4eTeoKPd3+NdH2LcnuJcHqIb3iIbXeHbHeHa3aGanWGaXSFaHOFZ3KEZnGDZXCDY2+CYm6AYWx/X2t9Xml8XGd6WmV3WGJ0VV9xU1xtT1hpTFRkSU9fSExcNzxIMzhCNDlCRUxWXWd0WGRxSlFbMjY/O0FJ';
function heaven(c, at) {
  const W = 48, H = 27, raw = SKY ? Uint8Array.from(atob(SKY), (q) => q.charCodeAt(0)) : new Uint8Array(W * H * 3).fill(60), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H), off = 172, k = off / at.f, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=(u*1.5-.25)*vec2(1.8,1.); vec2 w=vec2(t*.0009,0.);
      float a=texture2D(N,q*.8+w).r, b=texture2D(N,q*2.1+a*.3+w*2.).r, d=texture2D(N,q*5.3+b*.25).r, n=a*.45+b*.35+d*.2;
      vec3 s=texture2D(S,u*1.5-.25+(vec2(b,a)-.5)*.035).rgb*.5; s.b=max(s.b,s.r*1.22); s.r=max(s.r,s.b*.38); float l=dot(s,vec3(.3,.5,.2)), lo=smoothstep(.07,.2,l);
      s=2.6*vec3(1.13,.92,.69)*pow(s,vec3(2.2))*(1.+(n-.5)*mix(.7,1.7,lo)+(smoothstep(.42,.6,b)-.5)*.16*lo); s=mix(vec3(dot(s,vec3(.3,.5,.2))),s,.8); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.72,1.,e.x))*(1.-smoothstep(.72,1.,e.y));
      gl_FragColor=vec4(s,edge*mix(.6,.94,lo));
      #include <colorspace_fragment>
    }` });
  tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(2576 * 1.5 * k, 1449 * 1.5 * k), m), [x, z] = at.away(1288, off); p.position.set(x, at.height(x, z, 724), z); p.renderOrder = 0.4; c.w.g.add(p);
  { const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 420; i++) { const u = Q(2576), v = 520 * Q() ** 1.3, j = (min(H - 1, (v / 1449 * H) | 0) * W + min(W - 1, (u / 2576 * W) | 0)) * 3, l = (raw[j] + raw[j + 1] + raw[j + 2]) / 6, b = (Q() ** 5 * 1.0 + 0.12) * clamp(1.35 - l / 62); if (b < 0.06) continue; const [X, Z] = at.away(u, off - 2); pos.push(X, at.height(X, Z, v), Z); col.push(b, b, b * 1.06); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sm = new T.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), S = new T.Points(g, sm); S.renderOrder = 0.45; c.w.g.add(S); c.w.g.addEventListener('removed', () => { g.dispose(); sm.dispose(); }); } c.w.g.addEventListener('removed', () => { m.dispose(); tex.dispose(); });
}

// A wide column of smoke, darkest over the fire, that leans to the right as it climbs
function plume(c, x, z) {
  const m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform sampler2D N; void main(){ float y=u.y; vec2 q=vec2(u.x*.9,y*1.15);
      float a=texture2D(N,q*.55+vec2(.02*t*.3,-t*.012)).r, b=texture2D(N,q*1.5+a*.5-vec2(0.,t*.02)).r, d=texture2D(N,q*3.7+b*.4-vec2(0.,t*.03)).r, n=a*.45+b*.36+d*.19;
      float mid=.30+.32*y*y+.07*sin(y*7.)+(a-.5)*.25, w=.08+.27*y, e=1.-smoothstep(.25,1.15,abs(u.x-mid)/w);
      float s=e*smoothstep(.2,.5,n+.24*e)*smoothstep(0.,.12,y)*smoothstep(1.,.8,y);
      vec3 col=mix(vec3(.075,.07,.07),vec3(.15,.13,.12),smoothstep(.42,.72,b*.6+d*.4)); col*=mix(1.05,.5,smoothstep(.3,.8,y)); col+=vec3(.16,.08,.02)*smoothstep(.35,0.,y);
      gl_FragColor=vec4(col,s*.92);
      #include <colorspace_fragment>
    }` });
  const p = new T.Mesh(new T.PlaneGeometry(30, 36), m); p.position.set(x + 8.5, UP + 20, z); p.renderOrder = 6; c.w.g.add(p); c.w.g.addEventListener('removed', () => m.dispose());
}

/* ---------- plain stone, wax and iron made here ---------- */
// Blocks in the stone of the floor, which takes the light of the candles. tone: how pale
function mason(c) {
  const pos = [], nor = [], uv = [], col = [], ix = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
  const put = (g, x, y, z, tone, yaw, pitch = 0, riser = 1, tile = 8) => {
    const P = g.attributes.position, N = g.attributes.normal, n0 = pos.length / 3, a = c.R(1), b = c.R(1); M.compose(v.set(x, y + c.base, z).clone(), Q.setFromEuler(E.set(pitch, yaw, 0, 'YXZ')), one);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = [N.getX(i), N.getY(i), N.getZ(i)], [s, t] = abs(n[1]) > 0.5 ? [v.x, v.z] : abs(n[0]) > 0.5 ? [v.z, v.y] : [v.x, v.y]; uv.push(s / tile + a, t / tile + b); v.applyMatrix4(M); pos.push(v.x, v.y, v.z); v.set(...n).applyQuaternion(Q); nor.push(v.x, v.y, v.z); const q = abs(n[1]) > 0.5 ? tone : tone * riser; col.push(q, q * 0.97, q * 0.92); }
    for (const i of g.index.array) ix.push(n0 + i);
  };
  // a wall beside a flight, from a up to b, its back y0 to y1 high, with a coping on it
  const cheek = ([x0, z0], [x1, z1], y0, y1, w, tone = 1) => { const l = hypot(x1 - x0, z1 - z0), yaw = atan2(x1 - x0, z1 - z0); for (const [W, lo, hi] of [[w, 0, 1], [w + 0.16, 1, 1.02]]) { const g = box(W, 1, l), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const t = P.getZ(i) / l + 0.5, top = y0 + (y1 - y0) * t; P.setY(i, lo ? top + (P.getY(i) > 0 ? 0.03 : -0.13) : P.getY(i) > 0 ? top - 0.05 : -0.02); } g.computeVertexNormals(); put(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, tone * (lo ? 1.1 : 0.9), yaw, 0, 0.85); } };
  const grid = (rows) => { const g = new T.BufferGeometry(), p = rows.flat(2), n = rows[0].length, I = []; for (let i = 1; i < rows.length; i++) for (let j = 1; j < n; j++) { const a = (i - 1) * n + j - 1, b = a + 1, d = i * n + j - 1, e = d + 1; I.push(a, b, e, a, e, d); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); const q = g.toNonIndexed(); q.computeVertexNormals(); q.setIndex([...Array(q.attributes.position.count).keys()]); return q; };
  // one stone of a round kerb: a worn back between two sloping sides
  const kerb = (r0, r1, h, a0, a1, tone) => { const m = max(2, round((a1 - a0) * r1 / 0.5)), e = min(0.05, (r1 - r0) * 0.3), prof = [[r0, 0], [r0 + 0.012, h * 0.7], [r0 + e, h], [r1 - e, h], [r1 - 0.012, h * 0.7], [r1, 0]], row = (a, k = 1) => prof.map(([q, y]) => [sin(a) * q, y * k, cos(a) * q]), rows = [row(a0, 0), row(a0 + 0.006)]; for (let i = 1; i < m; i++) rows.push(row(a0 + ((a1 - a0) * i) / m)); rows.push(row(a1 - 0.006), row(a1, 0)); put(grid(rows.map((q) => q.reverse())), 0, 0.02, 0, tone, 0, 0, 0.75); };
  // a flag that has come loose, or a piece of one
  const shard = (x, z, k, h, a) => { const n = 5 + (c.R() < 0.4), P = Array.from({ length: n }, (_, i) => { const b = -(i / n) * TAU + c.R(-0.35, 0.35), q = k * c.R(0.62, 1.1); return [sin(b) * q, cos(b) * q * 0.75]; }), t = [c.R(-0.05, 0.05), c.R(-0.05, 0.05)], up = (q) => P.map(([u, v]) => [u * q, h + u * t[0] + v * t[1], v * q]), top = up(0.93), foot = P.map(([u, v]) => [u, -0.03, v]), loop = (Q) => [...Q, Q[0]]; put(grid([loop(foot), loop(top)]), x, 0.02, z, 0.9, a, 0, 0.6); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(top.flat(), 3)); g.setIndex(Array.from({ length: n - 2 }, (_, i) => [0, i + 2, i + 1]).flat()); g.computeVertexNormals(); put(g, x, 0.02, z, c.R(0.85, 1.1), a); };
  // One flag of a floor, from its corners (clockwise as seen from above, z towards us). y: how high its top lies; gap: how far it keeps from its neighbours; tilt: how much askew
  const flag = (P0, y, tint, gap = 0.01, tilt = 0.012, deep = 0) => {
    const area = (Q) => Q.reduce((t, p, i) => { const q = Q[(i + 1) % Q.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0); if (abs(area(P0)) < 0.02) return; if (area(P0) < 0) P0 = [...P0].reverse();
    const mx = P0.reduce((t, p) => t + p[0], 0) / P0.length, mz = P0.reduce((t, p) => t + p[1], 0) / P0.length, E = [];
    P0.forEach(([x, z], i) => { const [u, v] = P0[(i + 1) % P0.length], d = hypot(u - x, v - z), n = max(1, round(d / 0.42)); for (let k = 0; k < n; k++) { const f = (k + (k ? c.R(-0.25, 0.25) : 0)) / n; E.push([x + (u - x) * f, z + (v - z) * f, gap + (k ? c.R(0, 0.014) : c.R(0.008, 0.035))]); } });
    E.forEach((q, i) => { const [p, r] = [E[(i + E.length - 1) % E.length], E[(i + 1) % E.length]], l0 = hypot(q[0] - p[0], q[1] - p[1]) || 1, l1 = hypot(r[0] - q[0], r[1] - q[1]) || 1, u = -(q[1] - p[1]) / l0 - (r[1] - q[1]) / l1, v = (q[0] - p[0]) / l0 + (r[0] - q[0]) / l1, l = hypot(u, v) || 1, k = min(1.6, 2 / l); q.push((u / l) * k, (v / l) * k); });
    const a = c.R(-tilt, tilt), b = c.R(-tilt, tilt), loop = (more, h) => E.map(([x, z, g, nx, nz]) => { const X = x + nx * (g + more), Z = z + nz * (g + more); return [X, h === null ? y - 0.05 - deep : y + h + (X - mx) * a + (Z - mz) * b, Z]; }), rows = [loop(0, null), loop(0.004, -0.016), loop(0.032, 0)], uvs = [c.R(1), c.R(1)], turn = c.R(TAU), n = E.length;
    const up = new T.Vector3(-a, 1, -b).normalize(), push = (q, N, k) => { pos.push(q[0], q[1] + c.base, q[2]); nor.push(N.x, N.y, N.z); uv.push((q[0] * cos(turn) + q[2] * sin(turn)) / 8 + uvs[0], (q[2] * cos(turn) - q[0] * sin(turn)) / 8 + uvs[1] + q[1] * 0.1); col.push(tint[0] * k, tint[1] * k, tint[2] * k); return pos.length / 3 - 1; };
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, [x0, , z0] = rows[1][i], [x1, , z1] = rows[1][j], l = hypot(x1 - x0, z1 - z0) || 1, o = new T.Vector3((z1 - z0) / l, 0, -(x1 - x0) / l); for (const [p, q, s0, s1, lift] of [[0, 1, 0.3, 0.5, 0.15], [1, 2, 0.95, 1.12, 0.75]]) { const N = o.clone().setY(lift).normalize(), A = push(rows[p][i], N, s0), B = push(rows[p][j], N, s0), C = push(rows[q][j], N, s1), D = push(rows[q][i], N, s1); ix.push(A, C, B, A, D, C); } }
    const T0 = rows[2].map((q) => push(q, up, c.R(0.86, 1.02))); for (const [i, j, k] of T.ShapeUtils.triangulateShape(rows[2].map(([x, , z]) => new T.Vector2(x, z)), [])) { const [p, q, r] = [rows[2][i], rows[2][j], rows[2][k]]; (q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]) > 0 ? ix.push(T0[i], T0[k], T0[j]) : ix.push(T0[i], T0[j], T0[k]); }
  };
  // what they are laid in: dark, and as flat as it can be
  const bed = (P, y) => { const n0 = pos.length / 3, area = P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0); if (area < 0) P = [...P].reverse(); for (const [x, z] of P) { pos.push(x, y + c.base, z); nor.push(0, 1, 0); uv.push(x / 8, z / 8); col.push(0.26, 0.23, 0.2); } for (const [i, j, k] of T.ShapeUtils.triangulateShape(P.map(([x, z]) => new T.Vector2(x, z)), [])) { const [p, q, r] = [P[i], P[j], P[k]]; (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0 ? ix.push(n0 + i, n0 + k, n0 + j) : ix.push(n0 + i, n0 + j, n0 + k); } };
  return {
    flag, bed,
    block: (x, y, z, w, h, d, tone = 1, yaw = 0, riser = 1, tile = 8) => put(box(w, h, d), x, y, z, tone, yaw, 0, riser, tile), cheek, kerb, shard,
    mesh() { const g = new T.BufferGeometry(); for (const [k, A] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, dressed()); m.receiveShadow = true; m.name = 'flags'; c.w.g.add(m); c.w.g.addEventListener('removed', () => { m.material.map.dispose(); m.material.normalMap?.dispose(); m.material.dispose(); }); },
  };
}
// One candle of the size it is painted, burning. All of them are one mesh
const WAX = [0x70432a, 0xf2b276];
const candles = (c) => (x, z, y, h, r, on = true) => {
  const { R, w } = c, a = R(TAU), kit = (c.lit ??= new Kit()), small = r < 0.1, n = small ? 7 : 12; r *= 0.92;
  { // from the foot up: [how wide, how high, colour]. Its rim is uneven, and where it is low the wax has run
    const g = new T.BufferGeometry(), P = [], C = [], I = [], lean = [R(-0.05, 0.05) * r * 2, R(-0.05, 0.05) * r * 2], runs = Array.from({ length: n }, () => (R() < 0.36 ? R(0.3, 1) : 0)), low = Array.from({ length: n }, (_, i) => 0.05 + 0.08 * (1 + sin((i / n) * TAU + a)) + (runs[i] ? 0.05 : 0)), foot = Array.from({ length: n }, () => R(0.7, 1.5)), grain = Array.from({ length: n }, () => R(0.86, 1.08)), L = min(h, 1.4 * r * 2) * 0.16, one = on ? [[0.2, 0.135, 0.075], [0.3, 0.2, 0.11], [0.5, 0.32, 0.16], [0.78, 0.52, 0.27], [1.0, 0.76, 0.42]] : [[0.1, 0.075, 0.05], [0.16, 0.12, 0.08], [0.24, 0.185, 0.125], [0.33, 0.26, 0.18], [0.42, 0.34, 0.24]];
    const rows = [[2.3, 0.006, 0], [1.55, 0.03 + L * 0.3, 0], [1.2, 0.05 + L, 1], [1.06, 0.3, 1], [1.0, 0.58, 2], [1.0, 0.82, 3], [1.03, 0.96, 4], [0.78, 0.97, 4], [0.3, 0.9, 3]];
    rows.forEach(([q, y0, tint], j) => { for (let i = 0; i < n; i++) { const b = (i / n) * TAU, rim = j > 5 ? 1 - low[i] * min(1, (1.6 * r) / h) * (j < 8 ? 1 : 0.4) : 1, Y = j < 3 ? min(y0, h * 0.4) : max(0.05 + L, y0 * h * rim), t = Y / h, bump = j > 1 && j < 7 && runs[i] > 1 - t ? 1.13 : 1, Q = r * q * bump * (j < 2 ? foot[i] ** (j ? 0.4 : 1) : 1); P.push(cos(b) * Q + lean[0] * t, Y, sin(b) * Q + lean[1] * t); const lit = (0.84 + 0.2 * max(0, sin(b + 0.5))) * grain[i] * (bump > 1 ? 1.1 : 1); C.push(...one[tint].map((v) => v * lit)); } });
    for (let j = 1; j < rows.length; j++) for (let i = 0; i < n; i++) { const p = (j - 1) * n + i, q = (j - 1) * n + ((i + 1) % n); I.push(p, p + n, q, q, p + n, q + n); } const m = P.length / 3; P.push(lean[0], h * 0.88, lean[1]); C.push(...one[3]); for (let i = 0; i < n; i++) { const p = (rows.length - 1) * n; I.push(p + i, m, p + ((i + 1) % n)); }
    const W = (c.waxes ??= { p: [], c: [], i: [] }), n0 = W.p.length / 3; for (let i = 0; i < P.length; i += 3) W.p.push(x + P[i], y + P[i + 1], z + P[i + 2]); W.c.push(...C); for (const k of I) W.i.push(n0 + k); }
  kit.add(cyl(0.014, 0.018, 0.12, 4), 0x120d0a, { p: [x, y + h + 0.05, z] }); if (!on) return;
  const k = min(1.5, 0.55 + r * 3.2); (w.wicks ??= []).push([x, y + h + 0.06, z, 0.21 * k]); w.halos.push([x, y + h + 0.2, z, 0.95 * k, 0xffb05a]);
};
// An iron candle-stand: three feet, eight arms and over them four more, a candle on each and one in the middle
function candelabrum(c, x, z, y, H, turn) {
  const C = [0x4a3826, 0x94744e], candle = candles(c), k = H / 3.6, wide = k > 0.8 ? 0.86 : 0.64, tube = (P, r) => c.kit.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p))), 8, r, 5), C, { p: [0, 0, 0] }), add = (g, h) => c.kit.add(g, C, { p: [x, y + h * k, z] }), n = c.w.halos.length, m = (c.w.wicks ??= []).length;
  add(cyl(0.045 * k, 0.06 * k, 2.6 * k, 8), 1.5); for (const [h, q] of [[0.5, 0.13], [1.2, 0.1], [1.9, 0.14], [2.7, 0.12]]) add(cyl(q * k, q * 0.7 * k, 0.12 * k, 8), h); for (let i = 0; i < 3; i++) { const a = turn + (i * TAU) / 3, p = (q, h) => [x + sin(a) * q * k, y + h * k, z + cos(a) * q * k]; tube([p(0, 0.55), p(0.22, 0.42), p(0.36, 0.1), p(0.52, 0.03)], 0.04 * k); }
  for (const [N, q0, h, h0, l] of [[6, 1.0, 2.15, 1.75, 0.44], [3, 0.52, 2.62, 2.3, 0.44]]) for (let i = 0; i < N; i++) { const q = q0 * wide, a = turn + ((i + 0.5) * TAU) / N, p = (d, e) => [x + sin(a) * d * k, y + e * k, z + cos(a) * d * k], [X, Y, Z] = p(q, h); tube([p(0, h0), p(q * 0.4, h0 - 0.12), p(q * 0.85, h0 + 0.02), p(q, h - 0.06)], 0.024 * k); tube([p(q * 0.2, h0 - 0.02), p(q * 0.45, h0 - 0.3), p(q * 0.75, h0 - 0.2), p(q * 0.62, h0 - 0.06), p(q * 0.5, h0 - 0.16)], 0.018 * k); c.kit.add(cyl(0.12 * k, 0.05 * k, 0.07 * k, 8), C, { p: [X, Y, Z] }); candle(X, Z, Y + 0.03 * k, l * k * c.R(0.8, 1.1), 0.05 * k); }
  candle(x, z, y + 2.8 * k, 0.62 * k, 0.085 * k); for (const q of c.w.halos.slice(n)) q[3] *= 0.55; for (const q of c.w.wicks.slice(m)) q[3] *= 0.8;
}
// Three shelves of candles that have been put out, and a few that have not
function rack(c, x, z, yaw, W, y, burning = 0.05) {
  const { R } = c, candle = candles(c), at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], IRON = [0x4a3424, 0x8c6844], TIER = [[0.55, 0.95], [1.25, 0.2], [1.95, -0.55]], bar = (w, h, d, u, Y, v, tilt = 0) => { const [X, Z] = at(u, v); c.kit.add(box(w, h, d).rotateX(tilt), IRON, { p: [X, y + Y, Z], r: [0, yaw, 0], tex: ['vein', 1] }); };
  for (const [Y, v] of TIER) { bar(W, 0.07, 0.5, 0, Y, v, 0.14); bar(W + 0.1, 0.16, 0.07, 0, Y - 0.02, v + 0.27); const n = round(W / 0.27); for (let j = 0; j < n; j++) { if (R() < 0.08) continue; const [X, Z] = at(((j + 0.5) / n - 0.5) * (W - 0.2) + R(-0.05, 0.05), v + R(-0.12, 0.12)); candle(X, Z, y + Y + 0.03, R() < 0.35 ? R(0.45, 0.72) : R(0.16, 0.4), R(0.065, 0.1), R() < burning); } }
  for (const u of [-W / 2, 0, W / 2]) { const l = hypot(2.1, 2.2); bar(0.12, 0.12, l, u, 1.15, 0.27, Math.atan2(2.1, 2.2)); bar(0.12, 2.0, 0.12, u, 1.0, -0.72); bar(0.12, 0.42, 0.14, u, 0.2, 1.2); bar(0.09, 0.09, 1.9, u, 0.2, 0.24); }
  for (const u of [-W / 3, 0, W / 3]) c.solid(...at(u, 0.2), 1.0);
}
