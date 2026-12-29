// The Snuffer Court: a round court under a ruined arcade with a walk along its top. An iron bell as large as a house hangs from a girder between
// two piers, over the last fire that it has not yet put out. Everything is measured from the painting (stages/09).
import { SIDES } from '../hall_mason.js';
import { T, TAU, box, cyl, rng } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { Kit } from '../props.js';
import { paint, stone } from '../terrace_parts.js';
import { lit, paving } from '../hall_floor.js';
import { propMat } from '../realmprops.js';

const { sin, cos, abs, atan2, hypot, PI, max, min, round } = Math, clamp = (v) => Math.max(0, Math.min(1, v));
const UP = 1.15, WALK = UP + 10; // the floor behind the arcade, and the walk on top of it
// the columns of the arcade, from the left end round the back to the right
const WEST = [[-17.35, -15.1], [-14.3, -19.4], [-10.7, -23.1]], LINK = [[-10.7, -23.1], [-9.3, -27.4], [-7.7, -31.8]];
const NORTH = [[-7.7, -31.8], [-3.3, -31.6], [1.2, -31], [5.5, -30.4], [9.9, -30], [14.1, -29.3], [18.1, -27.8], [21.4, -25]], EAST = [[23.9, -15.2], [23.9, -10.6], [23.9, -5.4], [23.4, -0.6], [21.4, 3.7]];
const PIERS = [[-7.5, -18.5], [20.3, -6.7]], AXIS = atan2(-11.8, 27.8), BELL = [6.65, -12.5], FIRE = [7.4, -19.4];
// the painted edge at the front: a post at each corner
const E_ = [18.85, 8.4], F_ = [12.5, 14.9], G_ = [4.6, 18.3], H_ = [-3.45, 17.75], I_ = [-11.6, 14.2], J_ = [-18.7, 8.7], K_ = [-21.0, 2.9], L_ = [-19.9, 0.5];

// the sides of a convex floor from its corners, clockwise from above
const sides = (V) => V.map(([x, z], i) => { const [u, v] = V[(i + 1) % V.length], l = hypot(u - x, v - z), n = [(v - z) / l, -(u - x) / l]; return [(atan2(n[0], n[1]) * 180) / PI, n[0] * x + n[1] * z]; });
const room = (o, name, V, more) => { const x = V.reduce((s, p) => s + p[0], 0) / V.length, z = V.reduce((s, p) => s + p[1], 0) / V.length; return o.poly(name, x, z, sides(V.map(([u, v]) => [u - x, v - z])), more); };

export function plan(o) {
  o.rect('The silent bridgehead', -14.6, 31.2, 13, 11, 1.5, { turn: -25.5 });
  const court = o.poly('The Snuffer Court', 0, 0, sides([[-10.4, -15.25], [9.6, -9.3], [18.2, -6], [18.9, 0.9], E_, F_, G_, H_, I_, [-15.8, 10.8], [-15.8, -11.5]]), { boss: true, enter: [0.5, 8] });
  const fire = room(o, 'The last fire', [[-4.6, -30.2], [5, -29.2], [14, -28], [20, -24.4], [18.2, -14.6], [9.9, -11.6], [-0.2, -14.6], [-4.6, -19.6]]);
  const west = room(o, 'The aisle of saints', [[-27.2, -14.2], [-19.4, -22.6], [-14.4, -26.2], [-12, -25], [-10.4, -20.1], [-24.6, -4], [-27.2, -4]]);
  const store = room(o, 'The store of dead candles', [[24.8, -25], [34, -25], [27.8, -7.5], [23.9, 1.4], [21.3, 1.4], [21.3, -11]]);
  const terrace = room(o, 'The further terrace', [[34, -14], [36.6, -14], [31.6, 9.4], [21, 9.4]]);
  o.path(0, court, 4.35, { to: { x: -2.6, z: 5.9 } });
  for (const i of [fire, west, store]) o.P[i].y = UP;
  o.path(court, fire, 3.55, { from: { x: 1.65, z: 0 }, to: { x: 6.4, z: -15.95 } });
  o.path(court, west, 4.1, { from: { x: -5, z: -7.6 }, to: { x: -24, z: -7.6 } });
  o.path(court, west, 2.75, { from: { x: -2.2, z: -10.1 }, to: { x: -16.8, z: -19.7 } });
  o.path(court, store, 2.75, { from: { x: 5, z: -1.9 }, to: { x: 22.6, z: -1.9 } });
  o.path(store, terrace, 1.7, { from: { x: 25, z: -9 }, to: { x: 33, z: -9 }, lead: 0 });
  o.start = court;
  o.view = { room: court, clear: 11.6, pitch: 0.4, radius: 24, shot: { yh: 560, f: 1660, h: 10.6, at: [1230, 996] } };
}

export function build(c) {
  toned(c);
  const { P, R, at, put, solid } = c, [quay, court, fire, west, store, terrace] = P, { block, slope, mesh } = mason(c);
  const facing = (a, b) => atan2(-(b[1] - a[1]), b[0] - a[0]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], far = (a, b) => hypot(b[0] - a[0], b[1] - a[1]);
  const px = (u, v, y = 0) => at.floor(u, v, y);
  // Light that has no flame of its own: what the painting shows of the fire's and the candles' glow on the stone. It goes only into the field of candlelight
  const extra = [], glow = (x, y, z, s) => extra.push([x, y, z, s]); let near = (F) => F; Object.defineProperty(c.w, 'near', { configurable: true, get: () => (F) => [...near(F), ...extra], set: (f) => { near = f; } });
  // a coursed wall with a cornice, its face on the line from a to b, looking to the right of the way from b to a
  const wall = (a, b, y0, h, fill = true) => { const L = far(a, b), k = h / 7.6, n = max(1, round(L / 2 / k)), yaw = facing(a, b); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put('hallEdge', x, z, yaw, k, y0 + h, L / n / 2); } const [x, z] = mix(a, b, 0.5); if (fill) block(x - sin(yaw) * 0.6, y0 + h / 2 - 0.05, z - cos(yaw) * 0.6, max(0.3, L - 1.6), h - 0.1, 0.4, 0.55, yaw); };

  const pool = []; c.pool = (x, z, k, y = 0) => pool.push([x, z, R(TAU), k, y]); c.pooled = pool;
  /* ---------- the floors. The steps are laid here, as wide as they are painted ---------- */
  const place = c.w.night.place; c.w.night.place = function (kind, ...a) { return kind === 'hallSteps' ? undefined : place.call(this, kind, ...a); };
  c.ground((e, q, way) => {
    if (q === quay) return c.rail(e, { wax: 0.55, runs: 0.6 });
    
  });
  c.w.night.place = place;
  // eleven of a tread, six risers: from the middle of the lowest one, going up towards d
  const post2 = (x, z, r, y0, y1, tone = 1) => { const C = [0x5a5142, 0x7c705d].map((q) => new T.Color(q).multiplyScalar(tone).getHex()), at2 = (g, y) => c.kit.add(g, C, { p: [x, y, z] }); at2(cyl(r, r * 1.03, y1 - y0, 18), (y0 + y1) / 2); at2(cyl(r * 1.25, r * 1.5, r * 0.7, 18), y0 + r * 0.35); at2(cyl(r * 1.6, r * 1.6, r * 0.3, 18), y0 + r * 0.15); at2(cyl(r * 1.55, r * 1.05, r * 1.9, 18), y1 - r * 1.15); at2(cyl(r * 1.12, r * 1.12, r * 0.22, 18), y1 - r * 2.2); at2(box(r * 3.4, r * 0.5, r * 3.4), y1); };
  const flight = (x, z, dx, dz, W, { rise = UP, n = 6, curbs = SIDES } = {}) => {
    const l = hypot(dx, dz), d = [dx / l, dz / l], yaw = atan2(d[0], d[1]), h = rise / n, t = h * 2, m = max(1, round(W / 2.3));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = ((j + 0.5) / m - 0.5) * W, s = (i + 0.5) * t + 0.09; block(x + d[0] * s + d[1] * u, h * (i + 1) / 2, z + d[1] * s - d[0] * u, W / m - 0.015, h * (i + 1), t + 0.12, R(1.2, 1.45), yaw, 0.88); }
    const run = n * t, a = atan2(rise, run);
    for (const s of curbs) { const u = s * (W / 2 + 0.28), X = x + d[0] * run / 2 + d[1] * u, Z = z + d[1] * run / 2 - d[0] * u; slope(X, rise / 2 + 0.12, Z, 0.56, 0.5, run / cos(a) + 0.4, a, 1.1, yaw); block(x - d[0] * 0.12 + d[1] * u, 0.31, z - d[1] * 0.12 - d[0] * u, 0.62, 0.62, 0.5, 1.1, yaw); solid(X, Z, 0.45); solid(X + d[0] * 0.8, Z + d[1] * 0.8, 0.45); solid(X - d[0] * 0.8, Z - d[1] * 0.8, 0.45); }
  };
  flight(4.6, -10.8, 0.285, -0.958, 7.8); flight(-15.8, -7.6, -1, 0, 8.2); flight(-10.55, -15.55, -0.836, -0.55, 5.5); flight(18.62, -1.9, 1, 0, 5.4); flight(19.3, 4.3, 1, 0.05, 4.2, { curbs: [] }); flight(31, -9.2, -1, 0, 3.4);

  // the floor goes on past where one can walk, up to what is painted round it
  c.deck(-0.012, [-15.9, 11], J_, K_, L_, [-17, -1.6], [-15.7, -1.6]); c.deck(-0.012, [-15.9, -11], [-13.4, -13.6], [-9, -20.4], [-4, -21], [-0.6, -16.4], [0.6, -11.6], [-10.4, -15]);
  c.deck(-0.012, [9, -9.7], [9, -12], [15.4, -14.4], [22, -11.5], [21, -5], [18.1, -5.8]); c.deck(-0.012, [18.8, 0.8], [21.4, 0.8], [21.4, 9.3], [18.8, 8.5]);
  // what is raised, and the wall that holds it up
  c.deck(-0.06, [-20, -1.6], [-29.5, -2.4], [-29.5, -15], [-20, -26], [-8, -35.5], [22, -30.5], [24, -26], [34, -26], [38.4, -15], [33.4, 10.3], [20.4, 9.9], [18, 2], [18, -8], [0, -8], [-15, -2]);
  const raise = (...Q) => c.deck(UP - 0.012, ...Q), ledge = (a, b) => { const L = far(a, b), n = max(1, round(L / 1.5)), yaw = facing(a, b); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put('hallEdge', x, z, yaw, 0.75, UP, L / n / 2); } };
  raise([-0.4, -11.9], [-1.4, -16], [-6, -18.4], [-9, -25], [-8.6, -37.5], [25, -32], [24, -20], [21.6, -10.4], [15.4, -13.8], [9.1, -10], [8.3, -11.8], [0.9, -14.3]);
  c.deck(-0.05, [-21, 3], [-21, -3], [-14, -3], [-14, 3]); raise([-20.4, -2.4], [-29, -2.4], [-29, -16], [-20.5, -25], [-14.5, -29], [-7, -22], [-10.2, -20.2], [-12.4, -16.9], [-14.6, -13.4], [-18, -12], [-18, -2.4]); raise([20.8, -5], [20.8, 6.4], [24.4, 2], [30, -8], [35, -26], [24, -26], [21, -11]);
  ledge([-1.4, -16], [-0.5, -11.9]); ledge([-0.5, -11.9], [1.1, -11.4]); ledge([-6.2, -18.6], [-1.4, -16]); ledge([8.6, -9.5], [9.2, -9.9]); ledge([9.2, -9.9], [15.4, -13.8]); ledge([15.4, -13.8], [19, -10.6]);
  ledge([-20, -0.2], [-17.9, -2.8]); { const L = 9.4; for (let i = 0; i < 5; i++) put('hallEdge', -29.4 + (i + 0.5) * L / 5, -0.3, facing([-29.4, -0.4], [-20, -0.2]), 0.42, UP, L / 10); } wall([-37, -0.75], [-20.6, -0.55], -8.2, 8.1); ledge([-17.4, -11.9], [-14.7, -13.2]); ledge([-9.8, -19.8], [-7.5, -19.8]);

  /* ---------- the floor: the great rings, and a sill across the bridge ---------- */
  { const m = new T.Mesh(new T.CircleGeometry(11.68, 96).rotateX(-PI / 2), rings()); m.name = 'rings'; c.add(m); m.position.set(0, 0.022, 0); m.receiveShadow = true; m.renderOrder = -1; c.w.g.addEventListener('removed', () => { m.material.map.dispose(); m.material.normalMap?.dispose(); }); }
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
      if (closed(i)) wall(p, q, UP, WALK - UP); else { rails(p, q, UP); put('hallColumn', ...q, 0, 0.72, UP); }
    }
    return O;
  };
  arcade(WEST, { closed: () => false, open: true }); arcade(LINK, { back: 4, open: true, closed: () => false }); const N = arcade(NORTH, { back: 4.4 }); arcade(EAST.slice(1, 4), { back: 4.2, open: true, closed: () => false }); for (const [a, b] of [[NORTH.at(-1), [23.7, -20.3]], [[23.7, -20.3], EAST[0]], [EAST[0], EAST[1]]]) { bay('hallSnuffArch', a, b, UP, 4.4); solid(...b, 0.6); } wall([N.at(-1)[0] - 0.6, N.at(-1)[1] - 0.2], [25.2, -25.2], UP, WALK - UP); wall([24, -25.6], [35.6, -25.6], UP, WALK - UP); put('hallPier', 24.4, -26, 0.4, 0.78, UP); bay('hallSnuffArch', EAST[3], EAST[4], UP, 4.4);
  // the wide arch over the long steps, and a saint on either side of it
  const wide = [[-20.35, -5.05], [-18.3, -10.65]]; bay('hallSnuffWide', ...wide, UP, 5.9, 1.03); for (const p of wide) solid(...p, 0.9);
  const saint = (x, z, yaw, k = 1, y = UP) => put('hallSnuffSaint', x, z, yaw, k, y);
  saint(-20.15, -3.3, 1.3); saint(-18.2, -13.0, 1.25, 0.94, UP); for (const [x, z] of [[-20, -3], [-17.7, -13]]) solid(x, z, 1.2); 
  bay('hallSnuffWide', [-14.6, -26], [-10.4, -22.6], UP, 5.9, 0.98); solid(-14.6, -26, 0.8);
  wall([-28.4, -13], [-23.6, -17.8], UP, WALK - UP); wall([-23.6, -17.8], [-19.8, -22.6], UP, WALK - UP);
  // its left end, cut open: an arch towards us, then the wall with another saint
  bay('hallSnuffWide', [-28.0, -2.6], [-22.5, -2.6], UP + 0.3, 5.9, 0.99); bay('hallSnuffWide', [-28.0, -3.95], [-22.5, -3.95], UP + 0.3, 5.9, 0.99); for (const x of [-28.3]) put('hallPier', x, -2.7, 0, 0.77, UP); block(-24.6, UP + 0.18, -2.6, 7, 0.4, 1.7, 1); wall([-33.4, -2.3], [-28.6, -2.3], WALK - 11.6, 11.6); saint(-27.9, 0.6, 0.2, 0.96, UP - 0.4); wall([-29, 0.8], [-26.9, 0.8], -1.2, 2.2);

  const embers = (x, z, y, k, big = 0.66) => { const F = c.w.flames.at(-1), [, fy, , fs] = F; F[3] = fs * big; for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; c.w.flames.push([x + sin(a) * 0.32 * k, fy - 0.02, z + cos(a) * 0.32 * k, fs * R(0.26, 0.38)]); } (c.lit ??= new Kit()).add(cyl(0.6 * k, 0.5 * k, 0.05 * k, 14), [0x8a3410, 0xe07a24], { p: [x, y + 0.8 * k, z] }); glow(x, y + 1.3 * k, z + 0.9 * k, 0.7); };
  /* ---------- the gantry, the bell and the last fire ---------- */
  for (const [x, z] of PIERS) { solid(x, z, 2.2, 14); }
  { const [x, z] = mix(...PIERS, 0.5); put('hallSnuffGantry', x, z, AXIS, 1, 0); }
  put('hallSnuffBell', ...BELL, AXIS, 1, 9.05); { const k = (c.lit ??= new Kit()), dim = (q, f) => ((((q >> 16) * f) | 0) << 16) | ((((q >> 8) & 255) * f) << 8) | ((q & 255) * f); for (let i = 0; i < 56; i++) { const a = (i / 56) * TAU, f = 0.3 + 0.7 * max(0, cos(a)) ** 1.4 * R(0.8, 1); for (const [q, h, y, lo, hi] of [[4.0, 0.12, 9.03, 0x9a6630, 0x5a3818], [3.94, 0.14, 8.92, 0xb0783a, 0x7a4c20], [3.84, 0.14, 8.79, 0xd49448, 0x96602c], [3.7, 0.1, 8.68, 0xffd08a, 0xe0a050]]) k.add(box(q * TAU / 56 + 0.02, h, 0.1), [dim(lo, f), dim(hi, f)], { p: [BELL[0] + sin(a) * q, y, BELL[1] + cos(a) * q], r: [0, a, 0] }); } } c.lamp(BELL[0], 8.4, BELL[1] + 0.6, 0.5, 0xffa552);
  const along = (t, y, d = 0) => { const [x, z] = mix(...PIERS, t); return [x + sin(AXIS) * d, y, z + cos(AXIS) * d]; }, eye = (s) => [BELL[0] + s * 3.3 * cos(AXIS), 11.8, BELL[1] - s * 3.3 * sin(AXIS)], neck = [BELL[0], 17.8, BELL[1]];
  c.slack(along(0.275, 20, 0.5), eye(-1), 2.2, 0.28); c.slack(along(0.725, 20, 0.5), eye(1), 2.2, 0.28); c.slack(along(0.285, 20, 0.3), neck, 2.2, 0.25); c.slack(along(0.715, 20, 0.3), neck, 2.2, 0.25);
  c.slack(along(0.235, 19.6), along(0.085, 16), 3.6, 0.25); c.slack(along(0.765, 19.6), along(0.9, 17.4), 3.2, 0.25);
  const drum = (u, off) => { const [x, z] = at.away(u, off); { const a = AXIS, y = WALK + 1.05, lie = (q, r, l, C) => c.kit.add(cyl(r, r, l, 20), C, { p: [x + cos(a) * q, y, z - sin(a) * q], r: [0, a, PI / 2] }); for (const e of SIDES) { lie(e * 1.0, 1.0, 0.16, [0x5a4433, 0x5a4433]); lie(e * 1.0, 0.78, 0.2, [0x77604a, 0x77604a]); lie(e * 1.22, 0.3, 0.3, [0x3a2c22, 0x3a2c22]); c.kit.add(box(0.3, 1.1, 1.5), [0x3a2e25, 0x54443a], { p: [x + cos(a) * e * 1.25, WALK + 0.45, z - sin(a) * e * 1.25], r: [0, a, 0] }); } for (let i = 0; i < 9; i++) lie((i - 4) * 0.205, 0.66 + (i % 2) * 0.05, 0.2, i % 2 ? [0x8a7256, 0x8a7256] : [0x6a563f, 0x6a563f]); } return [x, WALK + 1.6, z]; };
  const d1 = drum(1207, 69), d2 = drum(1690, 64); c.slack(along(0.25, 19.6), d1, 0.05, 0.25); c.slack(along(0.75, 19.6), d2, 0.05, 0.25); c.slack(along(0.13, 20.4), [d1[0] - 4.2, WALK, d1[2]], 0.05, 0.2); c.slack(along(0.885, 20.4), [d2[0] + 4.4, WALK, d2[2] + 1], 0.05, 0.2);
  { const [x, z] = at.away(1240, 66); c.slack([x, WALK + 0.6, z], [x + 0.05, at.height(x, z, 645), z], 0.02, 0.2); }
  put('hallDais', FIRE[0], FIRE[1], 0, 0.86, UP - 0.2); solid(...FIRE, 4); put('hallFire', FIRE[0], FIRE[1], 0.3, 2.05, UP + 0.46); embers(FIRE[0], FIRE[1], UP + 0.46, 2.05, 1); c.lamp(FIRE[0], UP + 3.2, FIRE[1] + 1.2, 3.4, 0xffa552, 15); c.halo(FIRE[0], UP + 3.4, FIRE[1], 9, 0xffa040);

  /* ---------- what still stands on the walk ---------- */
  const T1 = WALK - 0.28, up = (kind, a, b, k) => bay(kind, a, b, T1, 4.4, k), stub = (x, z, yaw, k, y = T1) => put('hallSnuffFall', x + 2.12 * k * cos(yaw), z - 2.12 * k * sin(yaw), yaw, k, y); // its standing pier at (x, z)
  up('hallSnuffUp', [-27.4, 1.0], [-26.9, -3.6], 1.1); rails([-27.2, 0.9], [-26.7, -3], T1, 1.3); put('hallPier', -30.2, -1.5, 0, 0.98, WALK - 3.7); put('hallPier', -28.9, 0.9, 0.1, 0.66, T1 - 0.1); for (const [x, z, y] of [[-28.9, 0.9, 19.6], [-30.2, -1.5, 20.6]]) { block(x, y, z, 1.9, 0.34, 2.5, 1.2); block(x, y + 0.32, z, 2.3, 0.3, 2.9, 1.3); } { const [x, z] = at.away(250, 43); put('hallBlocks', x, z, 0.3, 0.5, T1); put('hallBlocks', x - 0.4, z - 0.1, 2.6, 0.42, T1 + 0.75); put('hallBlocks', x - 0.6, z, 1.1, 0.34, T1 + 1.4); }
  up('hallSnuffUp', [-14.2, -25.6], [-9.9, -21.4], 1.2); stub(-14.4, -25.8, -0.9 + PI, 1.2); up('hallSnuffUp', [-8.1, -34.4], [-3.05, -34.7], 1.2); up('hallSnuffUp', [-3.05, -34.7], [2.1, -34.6], 1.2); stub(2.1, -34.6, 0, 1.2);
  up('hallSnuffUp', [22, -24.4], [25.4, -20], 1.2); stub(22, -24.4, -0.9 + PI, 1.2);
  up('hallSnuffUp', [22.8, -10.6], [28.7, -12.8], 1.42); up('hallSnuffUp', [28.8, -12.5], [29.3, -6.2], 1.42); stub(29.3, -6.2, -PI / 2 + 0.08, 1.42);
  // what carries them: an arch across the store, and the door to the terrace
  bay('hallSnuffWide', [23.9, -10.8], [28.7, -12.8], UP, 5.9, 0.98); bay('hallSnuffWide', [28.7, -12.8], [29.3, -6.2], UP, 5.9, 0.98); solid(28.9, -13, 1.5); solid(29.2, -5.8, 0.9);

  /* ---------- the great pier at the right, its arch, and the terrace behind it ---------- */
  bay('hallSnuffWide', [21.35, 8.1], [29, 8.1], -0.35, 5.9, 1.3); put('hallPier', 29.9, 8, 0, 0.93, -0.1); solid(19.2, 7.8, 1.2); solid(21, 7.8, 1.3); solid(28.9, 8, 1.4);
  wall([18.5, 2.8], [18.5, 6], 7.1, 5, false); block(21, 9.6, 5.2, 4.6, 5, 2.2, 0.6); block(25.6, 11.8, 7.9, 8.4, 0.5, 2.4, 1);
  { const [x, z] = at.away(2565, 31.5); put('hallStub', x, z, 0.3, 0.46, 12.1); rails([22.6, 7.8], [25.9, 7.8], 12.05, 1.3); } block(19.6, -7.2, 7.8, 3, 14, 1.6, 0.45);
  wall([24.4, 2.4], [29.3, -6.2], 0, UP, false); wall([29.3, -6.2], [24.4, 2.4], 0, UP, false); rails([29.2, -5.6], [24.6, 2.4], UP, 1.3); wall([35.4, -24], [28.7, -12.8], 0, WALK, false); wall([28.7, -12.8], [35.4, -24], 0, WALK, false);
  solid(36.1, -12.4, 1); for (const [x, z, q, h] of [[36.1, -12.4, 0.62, 6.4], [34.3, -3.4, 0.55, 6.5]]) { post2(x, z, q, 0, h); block(x, 0.2, z, q * 3.6, 0.4, q * 3.6, 0.9, 0.2); put('hallBlocks', x + 0.2, z, x, 0.42, h + 0.2); } post2(34.9, -2.2, 0.46, 0, 6.5); bay('hallSnuffWide', [32.2, 8], [33.6, 1.4], 0, 5.9, 1.15); for (const [x, z] of [[35.6, -2.4], [33.3, 0.9]]) { put('hallPier', x, z, -1.3, 0.88, 0); solid(x, z, 1.2); } rails([35.9, -11], [35.1, -3.6], 0, 1.35); rails([34.6, -2], [32.6, 5], 0, 1.35); rails([32, 7], [31.8, 9.8], 0, 1.35);

  /* ---------- the balustrades ---------- */
  const K = 1.35, post = (p, y = 0, kind = 'hallPost', k = 1.18) => { put(kind, ...p, facing(I_, H_) * 0 + atan2(p[0], p[1]), k, y); solid(p[0], p[1], 0.6); }, short = (a, b, d = 0.5) => { const l = far(a, b); return [mix(a, b, d / l), mix(b, a, d / l)]; };
  const fence = (a, b, y = 0, ends = true) => { const [p, q] = ends ? short(a, b) : [a, b]; rails(p, q, y, K); };
  // outside of the floor: a ledge, a band of carving and the courses under it
  const under = (a, b, v = 0.25, k = 1.3, deep = true) => { const L = far(a, b), n = max(1, round(L / 2 / k)), yaw = facing(b, a) + PI; for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put('hallEdge', x + sin(yaw) * v, z + cos(yaw) * v, yaw, k, 0.02, L / n / 2); } for (let i = 0; deep && i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put('hallEdge', x - sin(yaw) * 0.25 + sin(yaw) * v, z - cos(yaw) * 0.25 + cos(yaw) * v, yaw, k, -9.6, L / n / 2); } };
  const D = [-0.43, 0.903], far1 = (p, l) => [p[0] + D[0] * l, p[1] + D[1] * l], h1 = far1(H_, 9.2), i1 = far1(I_, 11.6);
  for (const [a, b] of [[F_, E_], [G_, F_], [H_, G_], [J_, I_], [i1, I_], [H_, h1]]) { const ab = a === H_ && b === h1 ? [a, b] : [a, b]; fence(...ab); }
  for (const [a, b] of [[G_, F_], [F_, E_], [H_, G_], [J_, I_], [K_, J_]]) under(a, b, a === K_ ? 0.05 : 0.72, 1.3); under(i1, I_, 0); under(H_, h1, -0.3);
  for (const p of [E_, F_, G_, H_, I_, J_, K_]) post(p); post(L_, UP - 0.2); fence(K_, J_); fence(K_, L_, 0.7); fence([-24.9, -0.9], L_, UP); for (const [y, h, d, q] of [[-0.12, 0.24, 1.2, 0.75], [-0.62, 0.8, 0.9, 0.5], [-1.08, 0.2, 1.05, 0.7], [-1.6, 0.9, 0.86, 0.45]]) for (let i = 0; i < 6; i++) block(21.9 + i * 1.8, y, 9.4, 1.785, h, d, q * R(0.9, 1.05)); fence([24.2, 9.9], [31.8, 9.9], 0, false); under(E_, [21.2, 9.65], 0.3);
  fence([-6, -18.6], [-1.8, -16.6], UP); post([-1.55, -16.4], UP, 'hallPost', 1.25); post([15.4, -14], UP, 'hallPost', 1.25); fence([15.8, -13.8], [19, -11.2], UP);
  // under the terrace and the court the arches go on down into the cloud
  bay('hallSnuffWide', [20.5, 9.2], [26.9, 9.2], -11.9, 5.9, 1.08); bay('hallSnuffWide', [13.6, 14], [18.8, 8.6], -11.6, 5.9, 1.15); under([31.8, 9.8], [36.9, -13.8], 0, 0.8, false); put('hallColumn', 31.4, 9.2, 0, 0.98, -12.4);

  /* ---------- iron: candelabra, braziers, racks ---------- */
  for (const [u, v, top, y, turn] of [[437, 1122, 925, 0, 0.2], [2003, 1118, 930, 0, 0.9], [1092, 866, 728, 0, 0], [1366, 796, 703, UP, 0.4], [1606, 800, 708, UP, 0], [1843, 892, 738, 0, 0.6], [766, 880, 772, 0, 1]]) { const [x, z] = px(u, v, y), k = (at.height(x, z, top) - y) / 2.95; const n = c.w.halos.length, m = (c.w.wicks ??= []).length; put('lampCandelabra', x, z, turn, k, y); solid(x, z, 0.4); for (const h of c.w.halos.slice(n)) h[3] *= 0.1; for (const h of c.w.wicks.slice(m)) h[3] *= 0.34; }
  for (const [u, v, k] of [[547, 1212, 1.02], [1916, 1166, 1.02], [800, 906, 0.94], [1053, 882, 0.8], [1816, 943, 0.88]]) { const [x, z] = px(u, v); put('hallFire', x, z, R(TAU), k); solid(x, z, 0.8 * k); embers(x, z, 0, k); }
  for (const [u, v, yaw, w] of [[1289, 800, 0.1, 5], [1664, 812, -0.5, 5]]) rack(c, ...px(u, v, UP), yaw, w, UP);

  /* ---------- wax, where it is painted ---------- */
  // on the ledge of the walk. off: how far that ledge is from the eye in each column
  const OFF = [[0, 41.6], [420, 41.6], [500, 45.5], [645, 50.2], [740, 55], [850, 59], [962, 62], [1100, 71.6], [1283, 70.6], [1590, 69], [1795, 64.6], [1880, 60], [2022, 50.4], [2110, 45], [2160, 31.6], [2576, 31.4]];
  const lip = (u, more = 0) => { let i = 1; while (i < OFF.length - 1 && OFF[i][0] < u) i++; const [a, b] = [OFF[i - 1], OFF[i]]; return at.away(u, a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]) + more); };
  const step = (u) => (u > 2150 ? 12.1 : WALK - 0.02), candle = candles(c);
  for (const [u, top, foot, w, back] of [[172, 497, 515, 14], [197, 480, 519, 16], [217, 508, 518, 12], [235, 488, 520, 15], [278, 482, 520, 14], [306, 495, 520, 13], [450, 488, 516, 15], [475, 484, 518, 16], [500, 508, 519, 14], [606, 516, 528, 11], [624, 516, 528, 11],
    [727, 520, 532, 12], [743, 506, 531, 12], [765, 520, 532, 11], [787, 526, 536, 10], [854, 528, 540, 8], [921, 531, 539, 8], [930, 519, 539, 10], [948, 523, 540, 10], [1117, 528, 544, 10], [1108, 531, 544, 8], [1153, 540, 546, 8], [1166, 531, 545, 9], [1272, 528, 545, 8], [1282, 523, 545, 9], [1292, 534, 545, 8],
    [1750, 522, 540, 9], [1766, 513, 540, 13], [1779, 537, 541, 7], [1835, 513, 533, 9], [1848, 508, 533, 11], [2027, 511, 520, 9], [2058, 496, 516, 12], [2076, 481, 515, 18], [2094, 500, 513, 12], [2113, 487, 511, 17], [2165, 466, 489, 13], [2181, 457, 488, 13], [2199, 437, 488, 20], [2235, 461, 488, 17], [2269, 473, 488, 14],
    [110, 438, 448, 11, 1.4], [144, 440, 450, 12, 1.4], [571, 478, 487, 10, 1.4], [588, 483, 492, 10, 1.4], [702, 485, 493, 9, 1.4], [715, 488, 496, 9, 1.4], [872, 492, 505, 8, 1.4], [1250, 499, 510, 7, 1.4], [1767, 493, 505, 8, 1.4], [1783, 488, 500, 8, 1.4], [1866, 484, 497, 8, 1.4], [2384, 424, 438, 12, 1.4], [2403, 427, 436, 10, 1.4]]) {
    const [x, z] = lip(u, back ? 1.35 : 0.35), y = step(u) + (back ?? 0), m = at.metre(x, z); candle(x, z, y, (foot - top) * m, (w * m) / 2);
  }
  for (const [u0, u1] of [[92, 186], [376, 440], [552, 606], [684, 756], [812, 878], [1100, 1172], [1246, 1350], [1575, 1665], [1745, 1885], [2026, 2150]]) { const q = (u) => lip(u, 1.35); rails(q(u0), q(u1), step(u0) + 0.001, 1.32); }
  for (const [u, w, n] of [[172, 105, 3.4], [205, 60, 1.6], [488, 92, 3.0], [632, 48, 1.9], [755, 90, 2.9], [938, 50, 1.7], [1160, 42, 2.2], [1287, 50, 2.6], [1732, 62, 3.4], [1846, 58, 2.5], [2015, 40, 1.4], [2062, 62, 2.9], [2092, 40, 3.6], [2148, 36, 3.4]]) {
    const [x, z] = lip(u), l = hypot(x, z), f = u < 430 ? [0, 1] : [-x / l, -z / l]; put('hallSnuffDrip', x + f[0] * 0.25, z + f[1] * 0.25, atan2(...f), max(w * at.metre(x, z) / 2, n / 2.5) * 0.92, step(u));
  }
  // on the floors: the column, the rows of its top and its foot, how wide it is, and the height it stands on
  for (const [y, L] of [[UP, [[167, 862, 925, 27], [197, 902, 925, 15], [210, 915, 928, 13], [307, 862, 870, 8], [480, 860, 920, 16], [452, 908, 928, 12], [490, 868, 910, 10], [516, 882, 902, 12], [530, 897, 905, 8], [501, 895, 905, 8], [511, 828, 842, 8], [525, 833, 843, 7], [560, 822, 838, 9], [570, 828, 838, 7], [659, 868, 873, 7],
      [715, 815, 855, 13], [699, 845, 863, 9], [707, 848, 863, 8], [730, 840, 858, 12], [756, 838, 848, 8], [763, 833, 845, 7], [784, 837, 846, 8], [804, 833, 843, 8], [817, 830, 842, 8], [791, 798, 808, 7], [801, 793, 806, 7], [810, 793, 806, 7], [972, 792, 820, 11], [994, 798, 822, 10], [946, 812, 823, 7], [1010, 787, 822, 7],
      [1219, 808, 823, 9], [1232, 798, 825, 12], [1249, 810, 832, 10], [1263, 820, 834, 7], [1275, 820, 834, 8], [1539, 837, 855, 9], [1559, 834, 855, 9], [1568, 834, 858, 12], [1592, 825, 857, 14], [1611, 828, 855, 12], [1916, 860, 882, 8], [1944, 825, 884, 13], [1963, 840, 890, 13], [1976, 866, 893, 11], [1991, 881, 896, 8], [2023, 884, 902, 12],
      [2061, 912, 935, 10], [2079, 914, 940, 10], [2104, 940, 967, 12], [2122, 889, 947, 13]]],
    [0, [[524, 950, 975, 13], [548, 952, 975, 14], [573, 962, 975, 10], [594, 947, 962, 9], [602, 952, 964, 7], [746, 888, 900, 10], [762, 888, 910, 10], [840, 888, 896, 6], [853, 878, 888, 8], [1020, 852, 868, 8], [1030, 846, 866, 8], [1193, 872, 890, 9], [1219, 868, 893, 11], [1233, 870, 882, 8], [1535, 894, 920, 11], [1552, 900, 920, 9], [1571, 894, 920, 10], [1592, 896, 917, 9], [1615, 905, 917, 7], [1636, 903, 917, 7], [1882, 913, 928, 9], [1859, 922, 943, 10],
      [353, 1016, 1040, 13], [374, 1040, 1060, 13], [386, 1041, 1058, 12], [2026, 1097, 1117, 14], [2051, 1086, 1111, 14], [2076, 1077, 1108, 20], [2104, 1061, 1092, 19], [2046, 1110, 1122, 15], [2092, 1088, 1105, 10], [2392, 907, 925, 10], [2412, 899, 935, 14], [2449, 922, 950, 14], [2454, 945, 972, 10], [2466, 942, 970, 14], [2479, 965, 980, 10], [2514, 967, 993, 14], [2536, 950, 993, 22], [2554, 990, 1001, 10],
      [186, 1358, 1399, 21], [223, 1346, 1396, 26], [256, 1302, 1371, 25], [304, 1305, 1352, 19], [333, 1319, 1336, 21], [1166, 1289, 1324, 17], [1195, 1308, 1327, 12], [1301, 1302, 1333, 18], [1339, 1311, 1333, 13], [1643, 1261, 1299, 19], [1679, 1268, 1299, 17], [1717, 1240, 1280, 16], [2303, 1086, 1124, 16], [2338, 1064, 1121, 24], [2367, 1099, 1130, 19], [2385, 1117, 1130, 14], [2415, 1102, 1133, 21]]],
    [K * 1.03, [[300, 925, 940, 11], [355, 918, 930, 8], [291, 1058, 1068, 12], [317, 1070, 1080, 8], [389, 1091, 1124, 20], [409, 1111, 1127, 17], [170, 1235, 1264, 24], [204, 1205, 1249, 30], [239, 1214, 1233, 20], [645, 1399, 1428, 26], [716, 1339, 1383, 30], [748, 1343, 1361, 20], [1031, 1205, 1244, 21], [1061, 1225, 1244, 19], [1082, 1236, 1244, 8], [1127, 1214, 1249, 21], [1685, 1192, 1217, 23], [1739, 1183, 1208, 20], [1769, 1167, 1199, 23], [1802, 1141, 1196, 33], [1835, 1167, 1189, 20], [2151, 1027, 1073, 21], [2132, 1067, 1080, 9]]],
    [UP + 1.2, [[340, 890, 930, 19]]], [UP + 1.75, [[2035, 771, 788, 6], [2043, 768, 788, 7], [2053, 770, 788, 6], [2064, 774, 788, 6]]], [UP + 1.35, [[593, 769, 780, 6], [600, 770, 780, 6], [612, 766, 780, 6], [618, 764, 780, 6], [1718, 740, 748, 6], [1726, 738, 748, 6], [1734, 741, 748, 6], [1197, 727, 740, 6], [1206, 725, 740, 6], [1216, 728, 740, 6]]]]) L.forEach(([u, top, foot, w], i) => {
      const [x, z] = y === UP && u < 215 ? at.away(u, 41.1) : px(u, foot, y), m = at.metre(x, z); candle(x, z, y, (foot - top) * m, (w * m) / 2); if (y < UP + 0.1 && i % 3 === 0) c.pool(x, z, y ? 0.45 : 0.6, y); if (y < 0.1 && w > 12 && hypot(x, z) > 12.5) solid(x, z, 0.4);
    });
  for (const [u, v, k] of [[600, 968, 1.5], [540, 990, 1.6], [470, 1030, 1.7], [660, 1070, 1.6], [820, 1025, 1.3], [760, 915, 1.3], [870, 890, 1], [1210, 895, 1.4], [1240, 905, 1.1], [1600, 915, 1.5], [1720, 895, 1], [1890, 950, 1.3], [1880, 1015, 1.2], [600, 1200, 1.6], [1440, 1180, 1.6], [1500, 1165, 1.2], [1870, 1180, 1.4], [300, 1365, 1.9], [390, 1345, 1.5], [230, 1420, 1.6], [2440, 940, 1.2], [2500, 995, 1.5], [2350, 1130, 1.6], [440, 1140, 1.4]]) { const [x, z] = px(u, v); c.pool(x, z, k * 0.55); }
  { const d = [0.285, -0.958]; for (const e of SIDES) for (let i = 0; i < 6; i++) { if (i === (e > 0 ? 1 : 4)) continue; const t = 0.02 + i * UP / 3, u = e * (3.6 - 0.35 * R()); put('hallSnuffDrip', 4.98 + d[0] * t - d[1] * u, -10.68 + d[1] * t + d[0] * u, atan2(-d[0], -d[1]), 0.24 + 0.22 * R(), (i + 1) * UP / 6 + 0.015); } }
  // hanging from the rails and the ledges. n: which way it hangs
  pools(c);
  const drip = (x, z, yaw, k, y) => put('hallSnuffDrip', x, z, yaw, k, y), hang = (a, b, t, k, { y = K * 1.03, v = 0.2 } = {}) => { const [x, z] = mix(a, b, t), yaw = facing(a, b); drip(x + sin(yaw) * v, z + cos(yaw) * v, yaw, k, y); };
  hang(J_, I_, 0.88, 0.6); hang(J_, I_, 0.3, 0.55); hang(J_, I_, 0.16, 0.6);
  for (const [x, z, yaw, k] of [[-1.2, -15.2, -1.2, 0.5], [-0.75, -13.4, -1.3, 0.7], [10.2, -10.3, 0.5, 0.75], [11.6, -11.2, 0.5, 0.9], [16, -13.2, -0.7, 0.55], [-4.4, -17.5, -0.4, 0.55], [-18.6, -2.2, 0.9, 0.9], [-16.4, -12.2, 0.8, 0.8], [-8.6, -19.5, 0.4, 0.8], [19.2, -5.6, -0.4, 0.8]]) drip(x, z, yaw, k, UP + 0.03);

  /* ---------- the smoke of the fire, the rocks in the sky, light on the stone ---------- */
  plume(c, FIRE[0], FIRE[1] - 6); heaven(c, at); for (const [u, v, w, h, a, seed, off, k] of [[20, 1330, 460, 520, 0.6, 0.1, 39], [2510, 1420, 460, 420, 1.7, 0.15, 30.85, 0.5], [2130, 1450, 420, 260, 0.9, 0.3, 40]]) cloud(c, at, u, v, w, h, a, seed, off, k);
  for (const [u, v, w, off, tilt] of [[345, 368, 92, 95, 0.2], [301, 745, 44, 90, -0.4], [2460, 300, 66, 90, 0.5], [2458, 788, 108, 76, 0.1], [2494, 335, 16, 90, 1], [2430, 397, 18, 92, 0.4], [2503, 318, 9, 92, 0]]) { const [x, z] = at.away(u, off), y = at.height(x, z, v), k = (w * off) / 1660 / 2; boulder(c, x, y, z, k, tilt); }
  // Hidden in the masonry, and seen only by what it lights
  for (let x = -19; x <= 19; x += 2.2) for (let z = -14; z <= 17; z += 2.2) if (hypot(x, z) < 20) glow(x, 1.3, z, 0.32 + 0.4 * clamp((2 - z) / 14) + 0.1 * clamp((4 - x) / 14));
  for (const [x, z] of [[-7, 19], [-9, 21], [-11, 23], [-13, 27], [-9, 26], [-12, 19], [-14, 30]]) glow(x, 1.3, z, 0.3);
  for (let x = -5; x <= 21; x += 2.2) for (let z = -33; z <= -10; z += 2.2) if (hypot(x - 8, (z + 21) * 1.1) < 13) glow(x, UP + 1.5, z, 0.6 + 1.5 * clamp(1 - hypot(x - FIRE[0], z - FIRE[1]) / 9));
  { const B = out(NORTH, 2.6); for (let i = 1; i < B.length; i++) for (const t of [0.2, 0.7]) for (const y of [1.6, 4.4]) { const [x, z] = mix(B[i - 1], B[i], t); glow(x, UP + y, z, 0.12 + 0.55 * clamp(1 - hypot(x - 7.4, z + 32) / 13)); } const E = out(EAST.slice(1, 4), 2.4); for (let i = 1; i < E.length; i++) for (const y of [1.6, 4]) glow(...((p) => [p[0], UP + y, p[1]])(mix(E[i - 1], E[i], 0.5)), 0.7); }
  for (const [x, z, y, k] of [[-24, -7, 2, 1], [-22, -11, 2, 1], [-19, -16, 2, 1], [-16, -20.5, 2, 0.8], [-24.5, -12, 2.6, 1], [-16, -8, 1.6, 1], [-18, -6, 1.8, 1], [-11.6, -15.6, 1.6, 0.8], [-13, -17, 1.8, 0.8], [-13.5, -13, 3.4, 0.9], [-16, -11, 3.4, 0.8], [-9, -15, 4, 0.8], [-5, -16.4, 4, 0.9], [-9, -12, 3.2, 0.5], [17, -9, 3.4, 1], [17.6, -5, 3.4, 1], [23, -10, 2.6, 0.9], [24, -4, 2.4, 0.9], [21, -2, 1.8, 0.8]]) glow(x, UP + y, z, k);
  for (const [V, k] of [[WEST, 0.12], [NORTH, 0.6], [EAST, 0.4]]) for (const [x, z] of V) { const l = hypot(x, z); glow(x - (x / l) * 2, WALK - 1, z - (z / l) * 2, k); glow(x + (x / l) * 1.2, WALK + 0.9, z + (z / l) * 1.2, k); }
  for (const [x, z, y] of [[-18.9, -2.6, 2.6], [-17, -12.4, 2.6], [-26.6, 2.2, 1.6]]) glow(x, UP + y, z, 0.6);
  for (const [x, z, k] of [[5, -9, 0.7], [4.4, -6.8, 0.55], [3.8, -4.6, 0.45], [3.2, -2.4, 0.35], [2.6, 0, 0.25]]) glow(x, 1.1, z, k);
  for (const [x, z, p] of [[7.4, -15.6, 1.8], [2, -19, 1.6], [13, -19, 1.6]]) c.lamp(x, UP + 3, z, p, 0xffc27c);
  { const [x, z] = px(2050, 788, UP + 1.75); block(x + 0.1, UP + 0.86, z - 0.3, 2.6, 1.74, 1.1, 1.4, 0.3); solid(x, z, 1.3); }
  for (const [u, v, h, w] of [[606, 780, 1.35, 1.7], [1726, 748, 1.35, 1.3], [1206, 740, 1.35, 1.3]]) { const [x, z] = px(u, v, UP + h); block(x, UP + h - 0.09, z - 0.2, w, 0.16, 0.8, 1.2, 0.1); block(x, UP + h - 0.32, z - 0.35, w * 0.6, 0.32, 0.4, 0.9, 0.1); }
  rooms(c, { rails, saint, wall, glow, bay, block, candle });
  mesh(); if (c.lit) { const m = new T.MeshBasicMaterial({ vertexColors: true }), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose()); }
}

// What the stage has besides the painted court
function rooms(c, { saint, glow, bay, wall, block, candle }) {
  const { R, put, solid } = c;
  c.base = 0;
  // the last fire: saints in the niches behind the columns, and an altar
  for (const [x, z, yaw] of [[3.6, -34.6, 0], [20.8, -30.2, -0.6]]) saint(x, z, yaw, 1.05); block(10.6, UP + 0.7, -32.6, 4.6, 1.4, 1.5, 1, 0.05); block(10.6, UP + 1.45, -32.6, 5, 0.24, 1.8, 1.2, 0.05); saint(10.6, -34, -0.05, 1.05); for (const [x, h, r] of [[8.6, 0.5, 0.12], [11.9, 0.9, 0.14], [12.3, 0.6, 0.12], [12.6, 0.6, 0.12]]) candle(x, -32.3, UP + 1.57, h, r);
  // the aisle of saints
  for (const [x, z, yaw] of [[-23.0, -16.9, 0.75], [-26.9, -13.2, 0.8]]) { saint(x, z, yaw, 1.1); solid(x, z, 1.3); } put('hallAltar', -21.4, -19.2, 0.78, 1.15, UP); solid(-21.4, -19.2, 1.8);
  for (const [x, z, n] of [[-25.6, -12.6, 2]]) c.crowd(x, z, n, 1, UP);
  for (const [x, z, a] of [[-24.4, -14.4, 1], [-17.6, -21.4, 2]]) put('lampRemains', x, z, a, 1, UP);
  // the store: what the bell has put out, stacked like cordwood
  const log = (x, z, y, L, r, yaw) => c.kit.add(cyl(r * 0.96, r, L, 10), [0x5e4f3a, 0xa8946f], { p: [x, y, z], r: [PI / 2, 0, -yaw, 'XYZ'] }), pile = (x, z, yaw, rows, L = 2.7, r = 0.3) => { for (let j = 0; j < rows; j++) for (let i = 0; i < rows - j; i++) { const u = (i - (rows - j - 1) / 2) * r * 2.02, v = R(-0.2, 0.2); log(x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v, UP + r + j * r * 1.76, L * R(0.85, 1.05), r * R(0.88, 1), yaw); } for (const f of [-0.7, 0.7]) solid(x + sin(yaw) * f, z + cos(yaw) * f, r * rows * 0.9); };
  pile(27, -22.8, 0, 7); pile(31.4, -18.4, 0.35, 4, 2.4, 0.26); pile(32.4, -23.4, 0.1, 5, 2.4, 0.26); pile(26.9, -2.2, 0.5, 3, 2.2, 0.24);
  rack(c, 25.9, -16.6, PI / 2, 3.6, UP, 0); rack(c, 25.2, -20.6, PI / 2, 3, UP, 0.03); for (const [x, z] of [[29.9, -16.4], [30.6, -15.4], [27.9, -14.6]]) { put('hallBarrel', x, z, x, 1.05, UP); solid(x, z, 0.6); }
  put('hallTub', 30, -23.8, 0.4, 0.8, UP); solid(30, -23.8, 1.1); for (const [x, z, a] of [[29.2, -20.6, 0], [28.2, -17.6, 2], [26.4, -5.2, 1], [25, 0.2, 3]]) put('lampRemains', x, z, a, 1.1, UP);
  for (const [x, z, h, r] of [[29.3, -21.3, 0.5, 0.13], [29.6, -21.0, 0.3, 0.12], [25.4, -13.4, 0.6, 0.14], [27.6, -3.8, 0.45, 0.12]]) candle(x, z, UP, h, r); c.pool(29.4, -21.2, 0.6, UP); c.pool(28, -17.4, 0.7, UP);
  for (const [x, z] of [[29, -20], [27, -18], [30.6, -17.6], [27, -14], [26, -8], [27.4, -9.6], [25.4, -4.6], [24, -0.6], [28, -23], [31, -21], [29.6, -22], [27.6, -21.6], [25.6, -18]]) glow(x, UP + 1.5, z, 1.2); for (const [x, z] of [[34.4, -16], [35.2, -19], [33, -13.4], [36, -22]]) glow(x, 2, z, 0.7);
  for (const [x, z, y, k] of [[-21.4, -17.6, 2.4, 1], [-24.4, -14.6, 2.6, 0.9], [-22.6, -15.2, 1.4, 0.8], [-25.4, -9.4, 1.4, 0.6], [-20, -18.8, 1.4, 0.7]]) glow(x, UP + y, z, k); for (const [x, z, h, q] of [[-22.7, -18.2, 1.0, 0.2], [-22.2, -18.9, 0.6, 0.16], [-20.2, -20.1, 0.9, 0.2], [-19.8, -19.4, 0.5, 0.15], [-25.6, -13.4, 0.7, 0.17], [-22.4, -16.0, 0.4, 0.14]]) candle(x, z, UP, h, q); c.pool(-21.6, -18, 0.8, UP);
  for (const [x, z, h, q] of [[28.5, 6.2, 0.8, 0.18], [28.9, 5.4, 0.45, 0.14], [30.6, 4.7, 0.6, 0.16], [31.3, 5.1, 0.35, 0.13], [28.2, 7.4, 0.3, 0.13]]) candle(x, z, 0, h, q); glow(28.8, 2.4, 5, 0.8); glow(30, 1.2, 4.4, 0.7);
  // the terrace: an older bell, set down over a fire that nobody lit again
  put('hallSnuffer', 30.4, 7.0, 0.6, 0.92, 0); solid(30.4, 7, 1.9); for (const [x, z, a] of [[28.1, 7.6, 0], [31.6, 4.7, 2], [29.2, 5, 1]]) put('lampRemains', x, z, a, 1.1, 0); c.pool(28.6, 6.4, 1, 0); c.pool(30.8, 4.6, 0.8, 0); for (const [x, z] of [[33.6, -9], [33, -4], [32.4, 0], [31, 4], [28.6, 6], [31.6, -7], [29.4, 1.6]]) glow(x, 1.4, z, 0.7);
  put('hallAltar', 35.4, -12.6, -1.2, 0.8, 0); solid(35.4, -12.6, 1.3); for (const [x, z, n] of [[34.6, -11.4, 3], [31.6, 8.6, 2]]) c.crowd(x, z, n, 0.8, 0);
  // the bridgehead: the bell that is rung for those who come over
  put('hallSnuffer', -19.4, 29.4, 0.3, 0.5, 0); solid(-19.4, 29.4, 1.1);  for (const [x, z, a] of [[-17.8, 29.8, 1], [-10.4, 34, 2]]) put('lampRemains', x, z, a, 1, 0);
}

/* ---------- the floor of the court ---------- */
// Old flags of every size round the rings, no edge of them straight, some of them split and some gone. Fifteen metres a sheet, which repeats
function broken() {
  const S = 2048, M = S / 15, k = paint(S), Q = rng(5511), nx = 26, ny = 15, w = S / nx, h = S / ny, V = Array.from({ length: ny }, () => Array.from({ length: nx }, () => [Q(-0.3, 0.3) * w, Q(-0.24, 0.24) * h])), at = (r, i) => { const [a, b] = V[((r % ny) + ny) % ny][((i % nx) + nx) % nx]; return [i * w + a, r * h + b]; };
  k.fillStyle = '#2b211a'; k.fillRect(0, 0, S, S);
  for (let r = 0; r < ny; r++) for (let i = r % 2; i < nx + (r % 2);) {
    let n = Q() < 0.3 ? 3 : 2; if (i + n > nx + (r % 2) - 1) n = nx + (r % 2) - i; const T0 = Array.from({ length: n + 1 }, (_, j) => at(r, i + j)), B0 = Array.from({ length: n + 1 }, (_, j) => at(r + 1, i + n - j)), P = [...T0, ...B0], cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, v = Q(0.76, 1.06), seed = Q(1e6) | 0;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0]) { if (cx + dx < -300 || cx + dx > S + 300 || cy + dy < -200) continue; const q = rng(seed); k.save(); k.translate(dx, dy); k.beginPath();
      P.forEach((p, j) => { const o = P[(j + 1) % P.length]; for (let t = 0; t < 4; t++) { const x = p[0] + ((o[0] - p[0]) * t) / 4, y = p[1] + ((o[1] - p[1]) * t) / 4, l = hypot(x - cx, y - cy), g = 1 - (q(1, 3.6) + (q() < 0.1 ? q(5, 14) : 0)) / l; k.lineTo(cx + (x - cx) * g, cy + (y - cy) * g); } }); k.closePath(); const e = q(-6, 6); k.fillStyle = `rgb(${(118 * v + e) | 0},${(106 * v + e) | 0},${(94 * v + e * 0.7) | 0})`; k.fill(); k.lineWidth = 3; k.strokeStyle = `rgba(190,164,128,${q(0.08, 0.26)})`; k.stroke(); k.clip();
      for (let t = 0; t < 7; t++) { const x = cx + q(-w * n / 2, w * n / 2), y = cy + q(-h / 2, h / 2), a = q(20, 90), g = k.createRadialGradient(x, y, 0, x, y, a); g.addColorStop(0, q() < 0.6 ? `rgba(24,16,11,${q(0.05, 0.15)})` : `rgba(190,160,120,${q(0.05, 0.16)})`); g.addColorStop(1, 'rgba(24,16,11,0)'); k.fillStyle = g; k.fillRect(x - a, y - a, 2 * a, 2 * a); }
      if (q() < 0.42) { let x = cx + q(-w, w), y = cy - h * 0.7; k.lineWidth = q(1.5, 3.5); k.strokeStyle = 'rgba(24,16,12,.85)'; k.beginPath(); k.moveTo(x, y); while (y < cy + h * 0.7) { x += q(-26, 26); y += q(10, 34); k.lineTo(x, y); } k.stroke(); if (q() < 0.4) { k.beginPath(); k.moveTo(x, y - h * 0.6); k.lineTo(x + q(40, 120), y - h * q(0.2, 0.9)); k.stroke(); } } k.restore(); }
    i += n; }
  for (let i = 0; i < 90000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(210,186,150,${Q(0.03, 0.12)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); }
  const m = lit(stone(k, 1.3), 'hall flags'); m.roughness = 0.72; m.color.setScalar(1.18); return m;
}
// Worked stone without a joint in it, for steps and sills: eight metres a sheet
function dressed() {
  const S = 1024, k = paint(S), Q = rng(8841); k.fillStyle = '#7a6e61'; k.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const r = Q(30, 160), x = Q(r, S - r), y = Q(r, S - r), g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, Q() < 0.6 ? `rgba(24,17,12,${Q(0.06, 0.2)})` : `rgba(200,180,150,${Q(0.05, 0.14)})`); g.addColorStop(1, 'rgba(24,17,12,0)'); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 26; i++) { let x = Q(60, S - 60), y = Q(60, S - 60); k.lineWidth = Q(1, 2); k.strokeStyle = 'rgba(24,16,12,.55)'; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) k.lineTo(x = clamp((x + Q(-26, 26)) / S) * S, y = clamp((y + Q(4, 22)) / S) * S); k.stroke(); }
  for (let i = 0; i < 60000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(214,194,164,${Q(0.03, 0.14)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); }
  const m = lit(stone(k, 1.4), 'hall flags'); m.roughness = 0.75; return m;
}
// Broken flags laid in rounds between four kerbs, one of which is carved
function rings() {
  const R = rng(9709), S = 2048, c = paint(S), M = 12.15; c.translate(S / 2, S / 2); c.scale(S / 2 / M, S / 2 / M); c.fillStyle = '#241d18'; c.beginPath(); c.arc(0, 0, M - 0.05, 0, TAU); c.fill();
  const tone = (k) => { const v = R(-5, 5); return `rgb(${(120 * k + v) | 0},${(108 * k + v) | 0},${(95 * k + v * 0.8) | 0})`; };
  const course = (r0, r1, n, lo = 0.82, hi = 1.04, gap = 0.022, rough = 0.16) => { let a = R(TAU); const end = a + TAU; while (a < end - 1e-3) { let w = (TAU / n) * R(0.55, 1.5); if (end - a - w < (TAU / n) * 0.5) w = end - a; const b = a + w, cut = r1 - r0 > 1.3 && R() < 0.55 ? [r0, r0 + (r1 - r0) * R(0.35, 0.65), r1] : [r0, r1];
    for (let i = 1; i < cut.length; i++) { const p = cut[i - 1] + gap, q = cut[i] - gap, m = 5, j = () => R(-rough, rough) * 0.5; c.beginPath(); for (let k = 0; k <= m; k++) { const t = a + gap / q + ((w - (2 * gap) / q) * k) / m, r = q + (k % m ? j() * 0.5 : -Math.abs(j())); c.lineTo(cos(t) * r, sin(t) * r); } for (let k = m; k >= 0; k--) { const t = a + gap / p + ((w - (2 * gap) / p) * k) / m, r = p + (k % m ? j() * 0.5 : Math.abs(j())); c.lineTo(cos(t) * r, sin(t) * r); } c.closePath(); c.fillStyle = tone(R(lo, hi)); c.fill(); c.lineWidth = 0.03; c.strokeStyle = `rgba(206,182,148,${R(0.05, 0.2)})`; c.stroke();
      if (R() < 0.4) { let t = a + w * R(0.2, 0.8), r = p; c.lineWidth = 0.025; c.strokeStyle = 'rgba(16,11,9,.85)'; c.beginPath(); c.moveTo(cos(t) * r, sin(t) * r); while (r < q) { r += (q - p) * R(0.15, 0.4); t += R(-0.35, 0.35) / q; c.lineTo(cos(t) * min(r, q), sin(t) * min(r, q)); } c.stroke(); } }
    a = b; } };
  const line = (r, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }, kerb = (r0, r1, n) => { course(r0, r1, n, 0.9, 1.08, 0.02, 0.02); for (const r of [r0, r1]) { line(r, 0.06, 'rgba(16,11,8,.8)'); line(r + (r === r0 ? 0.08 : -0.08), 0.035, 'rgba(200,180,148,.26)'); } };
  course(0, 0.95, 3); course(0.9, 2.15, 7); kerb(2.15, 2.35, 9); course(2.35, 3.05, 12); kerb(3.05, 3.3, 14); course(3.3, 4.55, 15); course(5.15, 7.0, 22); course(7.55, 9.4, 26); course(9.4, 11.35, 30); kerb(4.55, 5.15, 26); kerb(7.0, 7.55, 28); kerb(11.35, 12.1, 40);
  for (let i = 0; i < 120; i++) { c.save(); c.rotate((i / 120) * TAU); c.translate(4.85, 0); c.lineWidth = 0.03; c.strokeStyle = 'rgba(16,11,8,.8)'; c.strokeRect(-0.13, -0.08, 0.26, 0.16); c.restore(); }
  c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60000; i++) { const a = R(TAU), d = Math.sqrt(R()) * M; c.fillStyle = R() < 0.6 ? `rgba(20,14,10,${R(0.06, 0.3)})` : `rgba(210,190,160,${R(0.03, 0.12)})`; c.fillRect(cos(a) * d, sin(a) * d, R(0.006, 0.024), R(0.006, 0.02)); }
  for (let i = 0; i < 45; i++) { const a = R(TAU), d = Math.sqrt(R()) * M, x = cos(a) * d, y = sin(a) * d, r = R(0.5, 2.2), g = c.createRadialGradient(x, y, 0, x, y, r); const k = R() < 0.7; g.addColorStop(0, k ? `rgba(18,12,9,${R(0.1, 0.3)})` : `rgba(190,160,120,${R(0.04, 0.12)})`); g.addColorStop(1, 'rgba(18,12,9,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const m = lit(stone(c, 2, true), 'hall rings'); m.color.setScalar(0.84); return m;
}

// Wax that has run out over the floor and gone cold: thin, dull, with long fingers. Laid when everything has said where
function pools(c) {
  const S = 512, k = paint(S), R = rng(77); k.translate(S / 2, S / 2); k.scale(S / 4.4, S / 4.4); const blob = (x, y, r, col) => { k.fillStyle = col; k.beginPath(); const n = 26, w = Array.from({ length: n }, () => R(0.86, 1.08)); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, q = r * w[i % n]; k[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q * 0.8); } k.fill(); };
  const P = []; for (let i = 0; i < 34; i++) { const a = R(TAU), d = R(0.95) ** 0.7; P.push([cos(a) * d * 1.35 + 0.12 * sin(a * 3), sin(a) * d * 0.72, R(0.1, 0.34)]); } for (let i = 0; i < 16; i++) { const a = R(TAU); let x = cos(a) * 1.25, y = sin(a) * 0.68, r = R(0.07, 0.17); for (let j = 0; j < 4; j++) { P.push([x, y, r]); x += cos(a) * r; y += sin(a) * r * 0.7; r *= 0.86; } } for (let i = 0; i < 9; i++) { const a = R(TAU); P.push([cos(a) * R(1.5, 1.85), sin(a) * R(0.9, 1.2), R(0.03, 0.09)]); }
  for (const [x, y, r] of P) blob(x, y, r + 0.035, 'rgba(74,68,60,.45)'); for (const [x, y, r] of P) blob(x, y, r, 'rgba(126,119,108,.62)'); for (const [x, y, r] of P) blob(x - 0.03, y - 0.04, r * 0.55, 'rgba(158,150,136,.28)');
  const m = lit(stone(k, 0.9, true), 'hall rings'), L = c.pooled; m.polygonOffset = true; m.polygonOffsetFactor = -2; const o = new T.InstancedMesh(new T.PlaneGeometry(4.4, 4.4).rotateX(-PI / 2), m, 160), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
  const lay = ([x, z, a, s, y]) => { if (o.count < 160) o.setMatrixAt(o.count, M.compose(new T.Vector3(x, y + 0.034 + o.count * 0.0003, z), Q.setFromAxisAngle(up, a), new T.Vector3(s, 1, s))), o.count++; }; L.forEach(lay); L.push = (...q) => q.forEach(lay);
}

// How light and how warm the stone is painted, place by place, as seen from where the painter stood: 24 by 14 soft patches,
// each a factor from 0 to 2 for red, green and blue, laid over whatever stone, wax and iron the stage puts there
const TONE = '/f399v39naiogICAgICAgICAgICAgICAfH5+c3d4fYCBhomJhIWFf395eHRvcm1naGhnQEpMPU5SbnZ7dXx/en1/f3+AgICA/f39/f39/f39mKCmgICAgICAgICAfX1+am9wKTU6jKOm/P3p+vz4r6mHxqeEXEw9PTYwPkdITGJrVWp/TWRwVm1+en6AgICA/f39/f39/f39psXbiI+WkpyneH6FYWlrLjpEOkVF/f3d/f39/f39/f39/f3z/f39/f39TFpeV2Ronrm1TmVvWW6EdHV2e3d3/f39/f39tvT9ICUsZn+ZlLjfKzVBICEmMTo+Q0tIbXNnICAi+P39/f39/f36c2hRPEpOR1BSX19XU1lVU1pcV1lhST84YmJe/f39/f39Tlx1MTlHk6zPYnKOWFVj3tLOQkA+kot+2u3xICAg4O3u/f39/f39IiAgUFJSPz9CsZJ3+t69VVdhU1xpYnWBX3F+2/39WnGHISkxV26D/f390/39j6bQnajIWVhT2ruS9uXEemZR/fe2/f39/f34q49yj4hze3JgZ2FQ/OO8Njo+JzI6P1BfLz5GPlFcJzI5MkBLP1Be2vv9KzVBV2qDe4idISEgcF5LtZh5c2BMnYRpmH1ltZV5Z1ZFemdRZlVELCwkZmJTLTY/Mj9LMT9KJCkgRFpaQk5LqbGrOElRVWl3ICAgWl1ibV5TRTouxKOCnINog29XwqOBg25YrJBzf2tVaFhGfGdTQTUrOjk0LDpAKzdBICUnICAgS2BwnKOacGNXRj88vcjYQ1JlkKCyfoeTanmLmJqVl5uVgYuUbXN2VllWWVpgSEtQPj8/kHxh6sKclYFtOjozICAoYHeQKSciOElTMD9H1NPatairsMr2XXGMTV90dI+uWGuDVWd/aX+ccICgt77H/f32ur2/X2ZtW2FoSEtUVlRZ1ayOd2FPVVtakLLYWk5DJSknICAgP0lPnq3LOERVJy46PElaVGV+V2qDZHqWfpy9ja3SxNjr5O/sYWx8P0hXTFNkNDxMMzhIjX51YVFBfGdTW1dYX1pRPU1aiYJ0JiowNkRQWWyGVGR+Tl90RVVnX3aPY3uVWm+GXnSMbHyNb32OZHKCTlhlLjNAXWR1wqyZP01ZJi8sQU5Gh6KseIWDi6/RfG9u6NPTb4KfS1xwe5e5Wm6GjbDUjqyslZ2PbXJ2gY2XmJqZdnp2bHBue5KYLDdDOEVUISkpJjM2ICEmKzdAOklXKjU/jLbObnyH/f39/fr1iZ6l0OXrXm+Liqm6ICMgNDwwVmdvR1haJy4sKDQ2ICMjIyw0ZoKaQlRiICglPU5KNEFOcIyoXHGKYG58';
function toned(c) {
  const W = 24, H = 14, raw = TONE ? Uint8Array.from(atob(TONE), (q) => q.charCodeAt(0)) : new Uint8Array(W * H * 3).fill(128), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const made = new Map(), stone = new Set([propMat('lamps'), paving()]);
  const flags = broken(), plain = dressed(); c.w.g.addEventListener('removed', () => { for (const m of [flags, plain]) { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); } });
  const dim = new Map(), own = (first, k = 1) => { const m = tint(first === paving() ? flags : first); if (k === 1) return m; if (!dim.has(m)) { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.color.multiply(new T.Color(k, k * 1.08, k * 1.12)); dim.set(m, q); } return dim.get(m); }, tint = (base) => { if (!made.has(base)) { const m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile.call(base, s, r); s.uniforms.toneMap2 = { value: tex };  s.fragmentShader = 'uniform sampler2D toneMap2;\n' + s.fragmentShader.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, `{ vec3 e = vCandle - vec3(1.41, 10.6, 40.36); float d = max(4., -e.z); outgoingLight *= 2. * texture2D(toneMap2, vec2(1288. + 1660. * e.x / d, 560. - 1660. * e.y / d) / vec2(2576., 1449.)).rgb; }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => base.customProgramCacheKey() + ' toned'; made.set(base, m); } return made.get(base); };
  c.w.g.addEventListener('childadded', ({ child }) => { const still = /^hall(Snuff(Gantry|Bell|Up|Fall|Arch|Wide|Saint)|Pier|Edge|Column|Stub)/.test(child.name); child.traverse((o) => { if (still) o.castShadow = false; if (o.isMesh && child.name !== 'hallSnuffBell' && (stone.has(o.material) || o.name === 'rings')) o.material = own(o.name === 'flags' && o.userData.plain ? plain : o.material, /^hall(Rail|Post)$/.test(child.name) ? 0.66 : 1); }); });
  c.w.g.addEventListener('removed', () => { tex.dispose(); for (const m of [...made.values(), ...dim.values()]) m.dispose(); });
}

// A broken piece of rock that hangs in the sky: flat on top, ragged below
function boulder(c, x, y, z, k, seed) {
  const g = new T.IcosahedronGeometry(1, 2), P = g.attributes.position, n = (a, b, d) => { const q = sin(a * 12.9 + b * 78.2 + d * 37.7 + seed * 9.1) * 43758.5; return q - Math.floor(q); };
  for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), d = P.getZ(i), f = 0.72 + 0.5 * n(round(a * 9), round(b * 9), round(d * 9)); let Y = b * f; Y = Y > 0.3 ? 0.3 + (Y - 0.3) * 0.12 : Y * 1.25; const t = 1 - 0.55 * clamp(-Y); P.setXYZ(i, a * f * t + (Y < 0 ? Y * 0.12 : 0), Y, d * f * t); }
  c.kit.add(g, [0x687180, 0xb8bfca], { p: [x, y, z], r: [0, seed * 7, seed * 0.25], s: k * 1.05, flat: true });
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
const SKY = 'KEBsJDxoITdcJDZdIDpeHjhcHzteHzdeIzhiIjdgITliKDxkJztjKD9kKz9nLUFoLkVtMEpqL0lsLkdpL0hqMkttNU5zMkltNEtvNE9vPVd3aoOdf5CnaHJ/cHyKeIWVfIycbH2VWXSRTGeKRWKGSmeJWXSZUW2PVnabZZW/WX6kW36lWYGpVHacUXCWUXCYMEx4LERwJDZeIzhcHzhfHzdhHjZbITZfITZeIjhfIzldJjxjKT9iKUBmLEJlLkdqL0lsMUdtMUprMElrMUpsNExxN1B0NEtxNk1yOlV4PVV7gZOwgIudaXF+cX2MeoeYhZOldIymXn+pVnabUXCXYnqcc5bAcJO8YoCoVXacWXukWH2lWXqkUXOZU3KYWHefQFyIQl2QQVuGO1h+Kj9qKkBmJDtjMUhwLENmK0FkKEFjKkBhLUNkMUlrMU1sM09tOFRzN1JxNlJ0OVFyOVh2OVh8P1h/PFZ8O1V6V2+SlqXAg5Kte4idcX2Pcn6PfImYgJKpb4ytPUFOLCw1T2SBbY62aI2yYIKpWn+lV3qiVnqjWH2kV3mkWHmfWnihY4etSGOOT2yaRF6GSWCJXXybYYKmTGmLWHSWV3OVWHedZYWxO1Z2MEZkNE1oOFJxOVR2P1h7P1t+OFJ0OFFzPFZ/P1h+QViDQVSFQVeAXHGVeYqpe4qldoWccH6Ta3eKX2l6MTI8Ul11OkFQKio1UmeDcJS8aYqyWnuhWHmeU3WcVHCJWXqhXH+lYIWpcJi+dp3CSWKJSmKJRFt/OU1sPlNyR116UGiFUWqKSmOBVnGRZ4SrYnylMkhkN09qOlBwPVN2QV1/RF6DRlNhQlJnQ0tZS1ZpTWGFS2GLTmWMX3Wad4ioeIikdIOcbn2UaXiOZHOJWmqBbIGhkLXnYXaWYXmZaYeraIesZIOnYoKlYoCjXXeVY32encLoia3SlrzifKTJSmCESmCDS1+AP1NxN0pkNEVfNkhhOk9lPFFoXXeZYX6fYoKjP1V1Ok1yPFB0PVN4Pld6QFZ3RFRqR1duTFtyU2WBWnaeUmyWTWWKXHefjJq6eoqncoKcbHyVaHmRboGaaYCecoiodI+zaIGiZ4GhaoaobIqta4mrbIqsdZO2W3GIP0lSc5W8U2V5ZoaoaousSl6ASl6AR1p9Q1V0PU5rM0RdSlRoOUpiPlFrU2mHXXaWWnOXbI6wZYOmRVuBR1yARVdzKSs1Qk9iTFx0UmWAWW6MXnaYWnKWWXCSXXSXc4Skc4Ogb3+ZaHmSXG6HS152RFhyW3KOZH2cZn+eaYOibYmpcpCycIytbompZoKgXG+FQ0pSZ4muZYWpZYaraYqtS118TV5+VGSFSFl3QFJvRll0RVBkTV97TmJ8UmWCVGaIVmyPVWuNYXeZWW+MZHuZZX6cT15zUGB2VGaAV26OYXiWaYChYHiZYXSQZ3qZboCdb4Cbbn6YaXmRV2qCTGB4S2F6UWqEWnOPZHyZaoKgb4modpS0dI6tdo6tgJW0bICbY3iRcJK5bpG1bZG2bY2wSlp3S1t4TFx5Slp2S1t2WGeBU2R/VWV+UmN8UmJ9T197UmN9WGmDWmqFXG2HYXSPZnmVXW6GW2yEXG+IX3WQbIOgg5y8gZWxfImmcYGdb4Cbb3+acICYdoSaW3KKV2uDV2uDYXKLYXeRZXuXaoCccIWieYqldYqndYuodouocIWhbYOfcYmodYijcYyscYytSFdxSVdxSVdxSVdwS1lyUV94V2aBVGN8U2J6U2J7VGN8V2Z/XGuDYnCHbHiNcICXaXqSZHSMYnOKYnSNZnmTbYGcdound4qldYahcYGcb3+abn6YbX2Wa3yUYnWNXnGJXnGJYXSNY3eRZnuVan6ZboKdcoWgc4eic4ikc4ikcYeicYaicoildImlc4upc4yqRlRrRlNrRlNqRVJpRlNpSVZsTltyUF50UmB3VGJ5V2V8W2h/X22EZXKIa3iNbXuRanmQZ3eNZnaNZnePaHqTbH+YcIOdcoSecYKcb4CZbn6XbH2Va3uTaXmRZHaOYnSMYXSMY3WOZHeQZ3qTaX2XbH+ab4KccISfcYWgcoahcoeicoejc4mkdIqldYyodo2pRFBlRFBlQ09jQUxgPkldP0teR1NnTVltUV5yVWJ2WWV6XWp/Ym6DZ3SJbXqPb3yRa3mOaXeMaHeNaHiOaXqRa3yUbn+Xbn+Ybn+XbX2WbHyVa3uTaXqRZ3iQZXaOZHWNY3WNZHWOZXePZnmSaHuUan2XbX+ZboGbcIOdcYWfcoahc4ijdImjc4mjeI6oeZCqQ05gQk1gQUtePUdZMjtMNT9PQ05eS1ZoUV1vVmF0WmZ5Xmp+Y2+CanWJdH+UdYKWbHiLaXeKaHeLaXiNaXmPa3uRbHyTbHyUbHyUbHuTa3qSanmRaHiQZ3eOZXaNZHWMZHWMZHWNZXaOZneQZ3mSaXuUa32WbX+YboGbcIOdcoagdYmjdYulbIKafpStfpOsQUtcQktcQUtbQUpZP0lXPkhVRE5bTFZlUlxtV2FzW2Z4X2p8Y26AZ3KDa3SDaXJ/ZW99aHSFaHaJaXeLaXiNanmPa3qQa3qRa3qRanmQaXmQaHiPZ3eOZnaNZXWMZHSLZHSLZHSLZHWMZXaNZnePZ3iRaXqTa3yVbX+Yb4Kbc4afeIymgZeygZWwl6zEgpeuQElYQUpYQ0tZRk5bTVNeSE5YSE5ZTldlVF1sWGJyXGZ3YGp7Y25+ZnCBaHKCaHKBZ3KBaHSFaHWHaXaJaXeLaXiNaniOaniOaXiOaXiOaHeNZ3aNZnWMZXWLZHSKZHOKY3OJY3OKY3OKZHSLZHWMZnaNZ3ePaXmRa3yUbn+YcoScdomieI6nWmZ4X2+CcoSbPkZTQEdVQkpXRk5aTFNfUFlmT1dkUltoVl9uWmRzXmd3YWt7Y25+ZXCAZ3GBaHKCaHODaHSFaHWHaHWIaXaKaXeLaXeMaXeMaHeMaHaMZ3aLZnWLZnSKZHOJZHOJY3KIYnKIYnGHYnGIYnGIY3KJY3OKZXSLZnaNaHiQa3yTcICYd4ehhZWweoqneIindoahO0JNPURQQUhTRUxYS1JeT1dkUlpnVl5rWWJwXGZ0X2l4Ymx7ZG5+ZnCAZ3GBaHKCaHODaHSFaHSGaXWIaHWJaXaKaHaKaHaKZ3WKZ3WKZnSKZnSJZHOIZHKHY3GHYnGGYXCFYW+FYG+FYW+FYW+FYXCGYnGGY3KIZXSKaHeNa3qScH+Yd4agfIqng5GueIahNTtFOT9JPkRPREpVSlFdUFdkVVxpWWFuXGVyX2h2Ymt5ZG18ZW9+Z3GAaHKCaHODaHOEaHSFaXSGaHWHaHWIaHWIaHWJZ3WJZ3SJZnSIZnOIZHKHZHKGY3GGYnCFYW+EYG6DX22CX22CXmyBXmyBXmyBX22CX22CYW+EY3CGZXOJaHaNbHqRb3yVcX6XbnuULDE5MzlCOj9JQkdSS1FcUlllWF9sXGRxYGh1Ymt5ZG17Zm9+Z3GAaHKBaHOCaXODaXSEaXSFaXSGaXWGaHSHaHWHZ3SIZ3SIZnOHZnOHZXKGZHGGY3CFYm+EYW6DYG2CX2yBXmuAXWp/XGl+XGl9W2h8W2h8W2h8XGl9XWp+Xmt/YG2BYm6DY2+EY2+FYm6EGh8jLzQ8NTlCP0NNTVJdVl1oXWRwYWl1ZGx5Zm58Z3B+aHGAaXKBaXOCaXSDaXSEaXSFaXSFaXSGaXSGaHSGaHSHZ3SHZ3OGZnOGZXKGZHGFY3CEYm+DYW6CYG2BXmt/XWp+XGl9W2h7WmZ6WWV5WGR3V2N2V2N1V2N1V2N1V2N2WGN2WGN2V2J1V2F0VmBzMTM+Oj5ILC84ODpDUldhXmRvZGt2Z297aXF9anJ/anOBa3SCa3SDa3SDa3WEanWFanWFanWFaXWGaXSGaHSGaHSGZ3OGZnOGZXKFZXGFY3CEY2+DYW6CYG2AX2t/Xmp+XGh8W2d6WWV4WGN2VmF0VGByU15wUl1uUVxtUVtsUFtsUFprTlhpTFZmSlNiSVFha3SCW2JvV2BqXWNtZmx2a3J8bnWAb3aCb3aDbneEbneEbXaEbXaFbHaFbHaFa3aFa3WFanWGanWGaXSGaHSGaHOFZ3OFZnKFZXGEZHCDY2+DYm6CYW2AX2t/Xmp9XGh8W2d6WWR3V2J1VWByU15wUVtsT1lqTVZnS1VlSlRjSlNiSVJgRk9dQUlXPENQOkFNu9XvbneIgIiUgIeRfoSPfIKNeYCLd36KdX2Jc3uIcnqHcHmHb3iGbniGbXeGbHaGbHaGa3WGanWGaXSGaHSFaHOFZ3KFZnKEZXGDZHCDY2+CYW6BYGx/X2t+XWl8W2d6WWV4WGN1VWByU11vUFprTVZnSlNjR1BfRU5cRE1aRExaQ0tYP0dTNz5IKzA5KS429f7+xNfyusLOpay1lpymjJKchIuWf4aSe4KOeICMdX2Kc3uJcXqIcHmHbniHbXeHbHaGa3aGanWGaXSGaXSFaHOFZ3KEZnGEZXCDY2+CYm6BYW2AYGt+Xmp8XGh7WmZ4WWN2VmFzVF5wUVpsTVdnSVJiRU1cQEdVPkVSPURQP0dTQEhUPURPMTc/EBEVFxge7P7+6vT7/v7+xcrQqa+4mZ+pjpWfho2YgIeTe4OQeICNdX6Lc3yKcXqJb3mIbniHbXeHbHaGa3WGanWGaXSFaHOFZ3KEZnGDZHCCY2+CYm6AYWx/X2t9Xml8XGd6WmV3WGJ1VWBxUlxuT1hpS1RkRk5eQEZUNz1JNTtFMzlDO0JMQUpUQ0xXP0dPHyIpHyIo6P7+/P7+5uruyc7UsrjAoKewlJulipKdg4uXfoaSeoKPdn+MdH2LcnuJcHmIbniIbXeHbHaGa3WGanWGaXSFaHOEZ3KEZnGDZHCCY2+BYm2AYGx/X2p9XWl7W2d5WWR2V2J0VV9wUlttTldoS1JjRUxbPUJQJio1Ky84ISQpOD9IR1BbT1xpOkFMISUsJywzrND01OTz1d7nxs3VtLrDpKq0l56ojZSfhY2Yf4eTe4OQd4CNdH2LcnuKcHqJb3iIbXeHbHaHa3aGanWGaXSFaHOEZ3KEZnGDZHCCY2+BYm2AYGx+X2p9XWh7W2Z5WWR2V2FzVF5wUVtsTldoS1JjSE5eSExcNDhFMDQ+LzQ8PkVOUltnTllkQkhRLTE5NTpA';
function heaven(c, at) {
  const W = 48, H = 27, raw = SKY ? Uint8Array.from(atob(SKY), (q) => q.charCodeAt(0)) : new Uint8Array(W * H * 3).fill(60), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H), off = 172, k = off / at.f, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=(u*1.5-.25)*vec2(1.8,1.); vec2 w=vec2(t*.0009,0.);
      float a=texture2D(N,q*.8+w).r, b=texture2D(N,q*2.1+a*.3+w*2.).r, d=texture2D(N,q*5.3+b*.25).r, n=a*.45+b*.35+d*.2;
      vec3 s=texture2D(S,u*1.5-.25+(vec2(b,a)-.5)*.035).rgb*.5; s.b=max(s.b,s.r*1.22); s.r=max(s.r,s.b*.38); float l=dot(s,vec3(.3,.5,.2)), lo=smoothstep(.07,.2,l);
      s=2.6*vec3(1.13,.92,.69)*pow(s,vec3(2.2))*(1.+(n-.5)*mix(.7,1.3,lo)); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.72,1.,e.x))*(1.-smoothstep(.72,1.,e.y));
      gl_FragColor=vec4(s,edge*mix(.6,.94,lo));
      #include <colorspace_fragment>
    }` });
  tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(2576 * 1.5 * k, 1449 * 1.5 * k), m), [x, z] = at.away(1288, off); p.position.set(x, at.height(x, z, 724), z); p.renderOrder = 0.4; c.w.g.add(p);
  { const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 700; i++) { const u = Q(2576), v = 520 * Q() ** 1.3, j = (min(H - 1, (v / 1449 * H) | 0) * W + min(W - 1, (u / 2576 * W) | 0)) * 3, l = (raw[j] + raw[j + 1] + raw[j + 2]) / 6, b = (Q() ** 5 * 1.1 + 0.16) * clamp(1.35 - l / 62); if (b < 0.06) continue; const [X, Z] = at.away(u, off - 2); pos.push(X, at.height(X, Z, v), Z); col.push(b, b, b * 1.06); }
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
      vec3 col=mix(vec3(.075,.07,.07),vec3(.21,.185,.17),smoothstep(.38,.7,b*.6+d*.4)); col*=mix(1.15,.55,smoothstep(.3,.8,y)); col+=vec3(.16,.08,.02)*smoothstep(.35,0.,y);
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
  return {
    block: (x, y, z, w, h, d, tone = 1, yaw = 0, riser = 1, tile = 8) => put(box(w, h, d), x, y, z, tone, yaw, 0, riser, tile), slope: (x, y, z, w, h, d, a, tone = 1, yaw = 0) => put(box(w, h, d), x, y, z, tone, yaw, -a, 0.8),
    mesh() { const g = new T.BufferGeometry(); for (const [k, A] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, paving()); m.receiveShadow = true; m.name = 'flags'; m.userData.plain = true; c.w.g.add(m); },
  };
}
// One candle of the size it is painted, burning. All of them are one mesh
const WAX = [0x84522f, 0xf6c48c];
const candles = (c) => (x, z, y, h, r, on = true) => {
  const { R, w } = c, a = R(TAU), t = (r *= 0.9) * R(0.86, 0.98), kit = (c.lit ??= new Kit()); kit.add(cyl(t, r * 1.04, h, 10), on ? WAX : [0x5c4128, 0xba9262], { p: [x, y + h / 2, z], r: [R(-0.03, 0.03), a, R(-0.03, 0.03)] }); kit.add(cyl(r * 1.15, r * 1.7, h * 0.12, 9), on ? [0x6b5136, 0x9a7c54] : [0x3a2a1c, 0x6e563c], { p: [x, y + h * 0.05, z], r: [0, a, 0] });
  for (let i = 0; i < 3; i++) { const b = a + i * 2.1 + R(0.8), l = h * R(0.25, 0.7); kit.add(cyl(r * 0.16, r * 0.24, l, 5), on ? [0x9c7448, 0xf2cc96] : [0x4e3a26, 0xa48660], { p: [x + sin(b) * r * 0.98, y + h - l / 2, z + cos(b) * r * 0.98] }); }
  kit.add(cyl(0.014, 0.018, 0.12, 4), 0x120d0a, { p: [x, y + h + 0.05, z] }); if (!on) return;
  const k = min(1.5, 0.55 + r * 3.2); (w.wicks ??= []).push([x, y + h + 0.06, z, 0.21 * k]); w.halos.push([x, y + h + 0.2, z, 0.95 * k, 0xffb05a]);
};
// Three shelves of candles that have been put out, and a few that have not
function rack(c, x, z, yaw, W, y, burning = 0.05) {
  const { R } = c, candle = candles(c), at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], IRON = [0x33271c, 0x66503a], bar = (w, h, d, u, Y, v) => { const [X, Z] = at(u, v); c.kit.add(box(w, h, d), IRON, { p: [X, y + Y, Z], r: [0, yaw, 0], tex: ['vein', 1] }); };
  for (let i = 0; i < 3; i++) { const Y = 0.62 + i * 0.72, v = 0.62 - i * 0.6; bar(W, 0.09, 0.5, 0, Y, v); bar(W, 0.12, 0.05, 0, Y - 0.06, v + 0.25); const n = round(W / 0.34); for (let j = 0; j < n; j++) { const [X, Z] = at(((j + 0.5) / n - 0.5) * (W - 0.15) + R(-0.05, 0.05), v + R(-0.1, 0.1)); candle(X, Z, y + Y + 0.05, R(0.2, 0.52), R(0.07, 0.11), R() < burning); } }
  for (const u of [-W / 2 + 0.1, 0, W / 2 - 0.1]) { for (let i = 0; i < 3; i++) bar(0.1, 0.62 + i * 0.72, 0.1, u, (0.62 + i * 0.72) / 2, 0.62 - i * 0.6); bar(0.08, 0.08, 1.5, u, 0.12, 0); }
  for (const u of [-W / 3, 0, W / 3]) c.solid(...at(u, 0), 0.9);
}
