// The Spindle: four walks that cross over the cloud, burning thread drawn across the stones from great spools, a gate-tower at the head of
// one flight of steps and an open shrine at the head of the other. Everything stands where the painting shows it (stages/06), in metres.
import { SIDES } from '../hall_mason.js';
import { T, TAU, box, cyl, rng } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { Kit } from '../props.js';
import { lit } from '../hall_floor.js';
import { paint, stone } from '../terrace_parts.js';

const { sin, cos, abs, atan2, hypot, PI, max, min, round, sqrt } = Math, clamp = (v) => max(0, min(1, v));
const UP = 1.95, DAIS = 2.75; // the gate and the terrace, and the floor of the shrine
const SHOT = { yh: 250, f: 1500, h: 11, at: [1285, 866], yaw: 45 }, LEAN = 0.236;

/* ---------- the painter looked down a little ---------- */
// This painting is the only one whose upright lines draw together below, as they do when one looks down. The camera of the other stages is
// level and shifts its lens. Here it is tilted as well, by asin(LEAN), about the same ring on the floor. u and v are pixels of 2576 x 1449.
function tilted() {
  const { yh, f: F, h: H, at: [cx, cy] } = SHOT, a = (SHOT.yaw * PI) / 180, s = sin(a), k = cos(a), S = LEAN, C = sqrt(1 - S * S), Zl = (F * H) / (cy - yh), f = F * C, h = H * C, X0 = ((cx - 1288) * Zl) / F, Z0 = Zl - H * S, pp = yh + F * S;
  const eye = { x: -X0 * k - Z0 * s, y: h, z: -X0 * s + Z0 * k }, ahead = (x, z) => Z0 + x * s - z * k, world = (X, Z) => { const p = X - X0, D = Z - Z0; return [p * k + D * s, p * s - D * k]; };
  const ray = (u, v) => { const x = (u - 1288) / f, b = (v - pp) / f; return [x, -(b * C + S), C - b * S]; }, on = (u, v, i, c) => { const p = o.far(u, v, 1), e = [eye.x, eye.y, eye.z], t = (c - e[i]) / (p[i] - e[i]); return e.map((q, j) => q + (p[j] - q) * t); };
  const o = {
    eye, f, pp, tilt: Math.asin(S), fov: (Math.atan(724.5 / f) * 360) / PI, shift: 1 - (2 * pp) / 1449,
    see(x, y, z) { const Z = ahead(x, z), q = h - y, d = Z * C + q * S; return [1288 + (f * (X0 + x * k + z * s)) / d, pp + (f * (q * C - Z * S)) / d, d]; },
    floor(u, v, y = 0) { const [x, b, c] = ray(u, v), t = (y - h) / b; return world(x * t, c * t); },
    // a pixel at a distance ahead, across a plane at x = c, across a plane at z = c: [x, y, z]
    far(u, v, Z) { const [x, b, c] = ray(u, v), t = Z / c, [X, z] = world(x * t, Z); return [X, h + b * t, z]; },
    onX: (u, v, c) => on(u, v, 0, c), onZ: (u, v, c) => on(u, v, 2, c),
    height(x, z, v) { const Z = ahead(x, z); return h - (Z * (f * S + (v - pp) * C)) / (f * C - (v - pp) * S); },
    metre: (x, z, y = 0) => (ahead(x, z) * C + (h - y) * S) / f,
  };
  return o;
}
// The game sets its camera up level; just before anything is drawn or left out it is tilted, as far as it stands in the painting
const X = new T.Vector3(1, 0, 0);
function lean(w, shot, views) {
  let banks, hidden = false, count = 0; const prepare = w.night.prepare, dip = new T.Quaternion(), done = new T.Quaternion(9, 9, 9, 9);
  w.night.prepare = (camera, all) => {
    const on = camera.view?.enabled ? clamp(camera.view.offsetY / (shot.shift / 2 / max(1, 1.6 / camera.aspect))) : 0; banks ??= []; if (on > 0 !== hidden || (on > 0 && count !== w.g.children.length)) { count = w.g.children.length; for (const [o, v] of banks) o.visible = v; banks = []; hidden = on > 0; if (hidden) w.g.traverse((o) => { if (o.renderOrder >= 5 && o.renderOrder < 6) { banks.push([o, o.visible]); o.visible = false; } }); } for (const f of views) f(on);
    if (camera.view?.enabled && !done.equals(camera.quaternion)) { const mix = clamp(camera.view.offsetY / (shot.shift / 2 / max(1, 1.6 / camera.aspect))); camera.quaternion.multiply(dip.setFromAxisAngle(X, -shot.tilt * mix)); done.copy(camera.quaternion); camera.updateMatrixWorld(); }
    return prepare(camera, all);
  };
}

/* ---------- the plan ---------- */
// the sides of a convex floor from its corners, clockwise from above
const sides = (V) => V.map(([x, z], i) => { const [u, v] = V[(i + 1) % V.length], l = hypot(u - x, v - z), n = [(v - z) / l, -(u - x) / l]; return [(atan2(n[0], n[1]) * 180) / PI, n[0] * x + n[1] * z]; });
const room = (o, name, V, x, z, more) => o.poly(name, x, z, sides(V.map(([a, b]) => [a - x, b - z])), more);
// a way whose steps are as shallow as they are painted: [from, to, height at its start, at its end], in metres from the point it starts at
const way = (o, a, b, w, from, to, parts) => { o.path(a, b, w, { from, to }); Object.defineProperty(o.B.at(-1), 'parts', { configurable: true, enumerable: true, get: () => parts.map((p) => [...p]), set() {} }); };

export function plan(o) {
  const porch = room(o, 'The rope landing', [[-5.4, 15.7], [5.2, 15.7], [5.2, 26], [3, 28.2], [-3.4, 28.2], [-5.4, 26]], 0, 22);
  const cross = room(o, 'The Spindle', [[-4.7, -3.8], [5.65, -4.5], [5.4, 3.1], [-5.05, 3.2], [-7.7, 2.4], [-7.84, -2.5]], 0, 0, { boss: true, enter: [1.6, 2.4] });
  const yard = room(o, 'The spinners\' yard', [[-9.6, -46], [-5.6, -50.4], [3.6, -50.4], [8.6, -38], [8.6, -35.2], [-11, -35.2], [-11, -44]], -1.4, -42.4, { y: UP });
  const terrace = room(o, 'The wax terrace', [[26.4, -7], [32.8, -12.2], [36.7, -12.2], [36.7, 7.1], [28.7, 7.1], [26.4, 4.6]], 31.6, -2.4, { y: UP });
  const shrine = room(o, 'The shrine of the last thread', [[40.6, -8.2], [55, -8.2], [55, 5.7], [40.6, 5.7]], 47.6, -1.25, { y: DAIS });
  o.path(cross, porch, 4.98, { from: { x: -0.08, z: 0 }, to: { x: -0.08, z: 21 } });
  way(o, cross, yard, 5.2, { x: 0.52, z: 0 }, { x: 0.52, z: -40 }, [[3.9, 17.85, 0, 0], [17.85, 24.2, 0, UP], [24.2, 35.3, UP, UP]]);
  way(o, cross, terrace, 3.9, { x: 0, z: -0.95 }, { x: 31, z: -0.95 }, [[5.4, 20.9, 0, 0], [20.9, 26.2, 0, UP], [26.2, 26.5, UP, UP]]);
  way(o, terrace, shrine, 2.75, { x: 32, z: -1.25 }, { x: 47, z: -1.25 }, [[4.6, 5.0, UP, UP], [5.0, 6.3, UP, DAIS], [6.3, 8.7, DAIS, DAIS]]);
  o.start = cross;
  o.view = { room: cross, pitch: 0.42, radius: 24, shot: { ...SHOT } };
}

const DRIP = { a: ['hallWickFlow', 4.76, 2.28], b: ['hallVigilWax', 2.85, 2.25], c: ['hallSoulRun', 2.8, 2.0], d: ['hallSnuffDrip', 2.54, 1.82], e: ['hallBailiffDrape', 2.15, 2.11] };

/* ---------- the stage ---------- */
export function build(c) {
  const at = Object.assign(c.at, tilted()); const views = []; lean(c.w, at, views); tinted(c);
  const { R, put, solid, kit } = c, { block, slope, ext, pane, curl, mesh } = mason(c, at), candle = candles(c);
  const facing = (a, b) => atan2(-(b[1] - a[1]), b[0] - a[0]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], far = (a, b) => hypot(b[0] - a[0], b[1] - a[1]);
  // Light on the stone from what is only felt: it goes into the field of candlelight and has no flame
  const extra = [], glow = (x, y, z, s) => extra.push([x, y, z, s]); let near = (F) => F; Object.defineProperty(c.w, 'near', { configurable: true, get: () => (F) => [...near(F), ...extra], set: (f) => { near = f; } });

  /* ---------- pieces ---------- */
  // models side by side from a to b, looking to the right of the way
  const line = (kind, a, b, y, size, k = 1, turn = 0) => { const L = far(a, b), n = max(1, round(L / size / k)), yaw = facing(a, b) + turn; for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put(kind, x, z, yaw, k, y, L / n / size); } };
  const wall = (a, b, y, k = 1, deep = 1) => { for (let i = 0; i < deep; i++) line('hallEdge', a, b, y - i * 7.5 * k, 2, k); };
  // what a walk is made of behind its facing: dark, down into the cloud
  const core = (x0, x1, z0, z1, y1, y0 = -34, col = [0x4a4541, 0x8c8278]) => kit.add(box(x1 - x0, y1 - y0, z1 - z0), col, { p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], tex: ['ashlar', 3] });
  const post = (x, z, y = 0, k = 0.87) => { put('hallPost', x, z, 0, k, y); solid(x, z, 0.45); };
  const rail = (a, b, y = 0, gap = 0.36) => { const l = far(a, b), p = mix(a, b, gap / l), q = mix(b, a, gap / l); line('hallRail', p, q, y, 2, 1.12); const n = max(1, round(l / 1.4)); for (let i = 0; i <= n; i++) solid(...mix(p, q, i / n), 0.32); };
  const fence = (V, y = 0) => V.forEach((p, i) => { post(...p, y); if (i) rail(V[i - 1], p, y); });
  // a balustrade beside a flight of steps, from [x, y, z] to [x, y, z]
  const STONE = [0x5a5046, 0x8a7a66], sloped = (a, b) => {
    const L = hypot(b[0] - a[0], b[2] - a[2]), yaw = atan2(b[0] - a[0], b[2] - a[2]), up = atan2(b[1] - a[1], L), m = [0, 1, 2].map((i) => (a[i] + b[i]) / 2), l = hypot(L, b[1] - a[1]), n = round(L / 0.42);
    slope(m[0], m[1] + 0.02, m[2], 0.62, 0.34, l, up, 1, yaw); slope(m[0], m[1] + 1.02, m[2], 0.46, 0.2, l, up, 1.15, yaw); slope(m[0], m[1] + 0.9, m[2], 0.3, 0.12, l, up, 0.95, yaw);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, [x, y, z] = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * t), add = (g, h) => kit.add(g, STONE, { p: [x, y + h, z], tex: ['vein', 1] }); add(cyl(0.11, 0.13, 0.12, 6), 0.22); add(cyl(0.13, 0.07, 0.2, 7), 0.36); add(cyl(0.055, 0.13, 0.3, 7), 0.6); add(cyl(0.12, 0.06, 0.12, 6), 0.8); }
    for (let i = 0; i <= 5; i++) solid(a[0] + ((b[0] - a[0]) * i) / 5, a[2] + ((b[2] - a[2]) * i) / 5, 0.36);
  };
  // steps as wide as W from the middle of the lowest edge, going up towards d
  const flight = (x, z, d, W, y0, y1, run, n) => { const yaw = atan2(...d), h = (y1 - y0) / n, t = run / n, m = max(1, round(W / 1.9)); for (let i = 0; i < n; i++) { let u = -W / 2; for (let j = 0; j < m; j++) { const w = j === m - 1 ? W / 2 - u : (W / m) * R(0.8, 1.2), s = (i + 0.5) * t + 0.05, q = u + w / 2; block(x + d[0] * s + d[1] * q, y0 + (h * (i + 1)) / 2, z + d[1] * s - d[0] * q, w - 0.02, h * (i + 1), t + 0.1, R(1.35, 1.6), yaw, 0.5); u += w; } } };
  // wax over an edge: the models that others made for it. y: the edge
  const hang = (kind, x, z, yaw, long, y) => { const a = c.w.wicks?.length ?? 0, L = ['halos', 'lamps', 'glints'].map((k) => [k, c.w[k].length]); put(DRIP[kind][0], x, z, yaw, long / DRIP[kind][1], y); if (c.w.wicks) c.w.wicks.length = a; for (const [k, n] of L) c.w[k].length = n; }; // without the flames their makers set in them
  const pool = (x, z, k = 1, y = 0) => { c.spill(x, z, k, y); };

  /* ---------- the floors ---------- */
  const place = c.w.night.place; c.w.night.place = function (kind, ...a) { return kind === 'hallSteps' ? undefined : place.call(this, kind, ...a); };
  c.ground(() => {}); c.w.night.place = place;
  flight(0.55, -17.85, [0, -1], 10.0, 0, UP, 6.35, 10); flight(20.9, -0.95, [1, 0], 7.6, 0, UP, 5.3, 10); flight(37, -1.25, [1, 0], 5.5, UP, DAIS, 1.3, 4);
  const seal = runes(c); seal(0, 0, 2.54); seal(0.17, -9.96, 1.7); seal(-0.6, 9.34, 1.75); seal(12.36, -0.82, 1.5);
  seal(0.85, -28.6, 2.4, UP); seal(32.6, -1.9, 2.3, UP);
  for (const [z, y] of [[14.95, 0.1], [15.5, 0.16]]) for (let i = 0; i < 6; i++) block(-4.2 + i * 1.66, y / 2, z, 1.63, y, 0.52, R(1, 1.25)); // the sill
  // floors that are only seen
  const deck = (y, ...Q) => c.deck(y - 0.012, ...Q);
  deck(UP, [-20.5, -36.4], [-5.2, -36.4], [-5.2, -23.4], [-20.5, -23.4]); deck(UP, [-8.6, -24], [-4.4, -24], [-4.4, -21.4], [-8.6, -21.4]); deck(UP, [5.4, -36.6], [21.6, -36.6], [21.6, -24.9], [5.4, -24.9]);
  deck(UP, [26.2, -7.3], [32.8, -12.6], [38, -12.6], [38, -5], [26.2, -5]); deck(UP, [26.2, 3], [38, 3], [38, 7.5], [28.6, 7.5], [26.2, 4.8]); deck(DAIS, [37.9, -9.8], [58, -9.8], [58, 7.2], [37.9, 7.2]);

  /* ---------- the balustrades ---------- */
  const NE = [5.65, -4.48], NW = [-4.71, -3.75], SE = [5.56, 3.07], W1 = [-7.84, -2.5], W2 = [-7.67, 2.36], W3 = [-5.04, 3.22];
  fence([[5.76, -18.42], [5.87, -14.58]]); fence([[6.0, -9.16], NE, [10.91, -4.61], [16.14, -4.91], [21.2, -5.1]]);
  fence([[-4.6, -18.16], [-4.77, -13.28]]); fence([[-4.8, -7.92], NW, W1, W2, W3, [-5.16, 7.4]]); fence([[-5.13, 11.6], [-5.13, 16.4], [-5.5, 21.4], [-5.5, 25.8], [-3.5, 28.3], [3.1, 28.3], [5.4, 26]]);
  fence([SE, [10.14, 3.06], [15.39, 2.87], [21.06, 2.8]]); rail(SE, [5.0, 6.92]); post(5.0, 6.92); fence([[4.8, 11.5], [4.8, 14.3]]);
  sloped([5.76, 0, -18.42], [5.76, UP, -24]); sloped([-4.6, 0, -18.16], [-4.5, UP, -24]); sloped([21.2, 0, -5.1], [26.4, UP, -5.2]); sloped([21.06, 0, 2.8], [26.2, UP, 2.9]);
  fence([[26.4, -5.2], [26.9, -7.27], [32.8, -12.3], [37.4, -12.3]], UP); fence([[26.2, 2.9], [26.2, 4.6], [28.7, 7.2], [33.4, 7.2], [37.4, 7.2]], UP); post(5.76, -24.1, UP); post(-4.5, -24.1, UP);
  // beside the gate and behind it
  rail([-12, -24.2], [-8.4, -24.2], UP); rail([-15.8, -24.2], [-12, -24.2], UP); rail([-19.6, -24.2], [-15.8, -24.2], UP); fence([[-20, -35.8], [-15.6, -35.8], [-11.2, -35.8]], UP);
  fence([[6.6, -25.3], [11.6, -25.3], [16.6, -25.3], [21.3, -25.3]], UP); fence([[21.3, -36], [16, -36], [10.8, -36]], UP); fence([[5.2, -42.2], [6.9, -41.4], [8.4, -38.8], [8.6, -35.6]], UP); fence([[-11.2, -35.8], [-11.2, -44], [-9.7, -46.2], [-5.6, -50.6], [-0.8, -50.6], [3.6, -50.6]], UP);

  /* ---------- what carries it all ---------- */
  core(-6.6, 4.6, -2.6, 2.0, -0.4); core(-3.9, 4.6, -21, -3, -0.5); core(-4.2, 4.2, 2, 5.4); core(-4.2, 4.2, 5, 14.6, -0.4, -1.1); core(-4.2, 4.2, 13.2, 15.4); core(-3.9, 8.4, 15.4, 27, -0.2); core(5, 25.6, -4.2, 1.7, -0.5); core(28, 58, -7, 5.6, UP - 0.4); core(33, 58, -11.4, 0, UP - 0.4); core(-5.2, 8.4, -36, -23, UP - 0.4); core(-4, 7.6, -49, -35, UP - 0.4); core(-10.6, 7.6, -49, -24.6, UP - 0.4, 0.9);
  put('hallSpindleUnder', -4.98, -9.75, -PI / 2, 0.66, 0); wall([-5.05, -23], [-5.05, -12.5], 0, 1.3, 2); wall([-5.05, -7], [-5.05, -3.4], 0, 1.3, 2); wall([-4.9, -12.6], [-4.9, -6.9], -6.5, 1.3, 2);
  wall([-7.75, -2.9], [-7.7, 2.3], 0, 1.05, 4); wall([-7.65, 2.3], [-5.1, 3.2], 0, 1.05, 4);
  put('hallSpindleUnder', -4.62, 9.2, -PI / 2, 1.36, 0); put('hallSpindleUnder', 4.4, 9.2, PI / 2, 1.36, 0); wall([-5.05, 14.9], [-5.1, 26.5], 0, 1.3, 2);
  wall([5.4, 3.05], [13, 3.0], 0, 1.3, 2); put('hallSpindleUnder', 17.3, 2.65, 0, 1.0, 0); wall([21.5, 2.9], [26.4, 2.9], 0.1, 1.3, 2); wall([13, 2.7], [21.5, 2.7], -9.6, 1.3);
  wall([26.2, 2.8], [26.2, 4.7], UP, 1.2, 3); wall([26.2, 4.6], [28.7, 7.2], UP, 1.2, 3); wall([28.6, 7.2], [39, 7.2], UP, 1.2, 3); wall([39, 7.2], [58, 7.2], DAIS, 1.2, 2); wall([32.8, -12.2], [26.4, -7], UP, 1.2, 2);
  // under the arcade beside the gate: one wide arch with the cloud behind it
  put('hallSpindleUnder', -11.65, -24.0, 0, 1.06, 1.66); block(-14, UP - 0.16, -24, 13, 0.3, 1.4, 1.15); wall([-24.5, -23.9], [-16.2, -23.9], 1.66, 1.2, 2); wall([-16.2, -24], [-15.1, -24], -8.9, 1.2, 2); kit.add(box(7, 0.3, 11), [0x1a1816, 0x2a2622], { p: [-12, 1.2, -30], tex: ['ashlar', 2] });
  wall([-8.2, -24], [-8.2, -21.9], UP, 1.1, 1); wall([-8.2, -21.9], [-5.2, -21.9], UP, 1.1, 1); core(-7.3, -5, -24, -22.8, UP - 0.5); wall([-8.4, -24], [-8.4, -21.7], -4.4, 1.2, 3); wall([-8.4, -21.7], [-5.2, -21.7], -4.4, 1.2, 3);
  wall([5.9, -25.3], [11, -25.3], UP, 1.1, 2); put('hallSpindleUnder', 15.3, -25.4, 0, 1.0, 1.6); block(14, UP - 0.16, -25.5, 16.2, 0.3, 1.2, 1); core(6.4, 10.6, -36, -26.3, UP - 0.4);

  /* ---------- the gate ---------- */
  c.base = UP; for (const [z, yaw] of [[-26.65, 0], [-32.4, PI]]) { put('hallSpindleGate', 0.2, z, yaw, 1, 0); for (const s of SIDES) for (const q of [-1.7, 0, 1.7]) solid(0.2 + s * 6.3, z + q, 2.1); } c.base = 0;
  for (const s of SIDES) { core(...(s > 0 ? [5.0, 7.9] : [-7.5, -4.6]), -30.6, -28.4, 12, UP, [0x4a4239, 0x5a5046]); solid(0.2 + s * 6.3, -29.6, 2); ext([[-1.05, 0], [1.05, 0], [1.05, 8.6], [-1.05, 8.6]], [arch(0, 0.52, 0.3, 3.9, 0.7)], 0.2 + s * 4.62, -29.5, (-s * PI) / 2, 0.3, 1, UP); ext([[-0.7, 0.2], [0.7, 0.2], [0.7, 5.2], [-0.7, 5.2]], [], 0.2 + s * 4.72, -29.5, (-s * PI) / 2, 0.05, 0.16, UP); block(0.2 + s * 4.62, UP + 0.25, -29.5, 0.7, 0.5, 2.1, 1); } // a narrow door on either hand
  for (let i = 0; i < 12; i++) { const a0 = (i / 12) * PI, a1 = ((i + 1) / 12) * PI, p = (a) => [0.2 - cos(a) * 4.4, UP + 8.95 + sin(a) * 4.8], A = p(a0), B = p(a1); slope((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.2, -29.5, 2.6, 0.4, hypot(B[0] - A[0], B[1] - A[1]) + 0.12, atan2(B[1] - A[1], B[0] - A[0]), 1, PI / 2); } // the vault between its two arches
  core(-6, 6.4, -30.8, -28.4, 22.6, 16.2, [0x2a2622, 0x3a332b]);
  c.corona(-0.3, -26.1, 11.6, 0.94, 5.6); c.slack([-2.4, 16.6, -26.1], [-2.4, 12.4, -26.1], 0, 0.1);
  { const k = [[-2.4, 12.4], [-2.3, 12.1], [-2.12, 11.95], [-1.95, 12.08], [-1.97, 12.3]]; for (let i = 1; i < k.length; i++) c.iron.add(cyl(0.05, 0.05, far(k[i - 1], k[i]) + 0.05, 6), [0x3a2c22, 0x5a4838], { p: [(k[i][0] + k[i - 1][0]) / 2, (k[i][1] + k[i - 1][1]) / 2, -26.1], r: [0, 0, atan2(k[i][1] - k[i - 1][1], k[i][0] - k[i - 1][0]) - PI / 2] }); }
  // its arcades
  for (const [a, b] of [[-12, -8.2], [-15.8, -12], [-19.6, -15.8], [-23.4, -19.6]]) put('hallSpindleArcade', (a + b) / 2, -24.75, 0, 1, UP);
  put('hallSpindleArcade', 9.9, -27, 0, 1.06, UP); put('hallSpindleArcade', 13.95, -27, 0, 1.06, UP); for (const [x, y, w, h, q] of [[16.4, 9.2, 1.3, 1.5, 0], [17, 8.4, 0.9, 1.1, 0.1], [17.4, 7.6, 0.6, 0.7, 0.2]]) block(x, y, -27, w, h, 1.2, 1, q);
  for (const [a, b] of [[8, 12], [12, 16]]) put('hallSpindleArcade', (a + b) / 2, -34.6, 0, 1.05, UP);
  // the scroll that leans against the tower on either side
  pane(35.3, [[292, 150], [310, 146], [321, 158], [313, 172], [309, 190], [302, 214], [288, 238], [264, 258], [226, 270], [226, 281], [350, 281], [347, 215], [326, 140]], [], 0.8, 1.05); curl(300, 160, 35, 12); curl(322, 262, 34.9, 13); pane(49.5, [[884, 158], [894, 176], [904, 200], [922, 222], [946, 236], [946, 262], [884, 262]], [], 0.8, 1); curl(893, 168, 49, 8);
  // the broken wall behind it, with a door that has been walled up
  { const a = [3.6, -49.4], b = [5.6, -42], y = UP; ext([[0, 0], [7.6, 0], [7.6, 2.6], [7.0, 2.7], [6.9, 4.4], [6.0, 4.6], [5.9, 6.2], [5.0, 6.4], [4.9, 7.6], [3.7, 7.9], [3.6, 9.0], [1.6, 9.4], [0, 10.4]], [arch(2.6, 1.5, 0, 4.2, 0.6)], ...((p) => [p[0], p[1]])(a), facing(a, b), 1.2, 0.95, y); ext([[1, 0], [4.3, 0], [4.3, 6.8], [1, 6.8]], [], a[0] + 0.3, a[1], facing(a, b), 0.4, 0.55, y); for (const t of [0.05, 0.3, 0.55, 0.8, 0.98]) solid(...mix(a, b, t), 0.9); }

  /* ---------- the shrine ---------- */
  c.base = DAIS; put('hallSpindleShrine', 39.3, -1.25, -PI / 2, 1); put('hallSpindleShrine', 56, -2.4, -PI / 2, 1);
  for (const x of [39.3, 56.4]) for (const s of SIDES) { for (const q of [4.6, 6.2, 7.8]) solid(x, -1.25 + s * q, 1.5); put('hallSoulSaint', x - 1.75, (x > 50 ? -2.4 : -1.25) + s * 6.12, -PI / 2, 0.92, 1.12); }
  c.base = 0; vault(c, 40.6, 55.2, -6.6, 4.1, DAIS + 10.9, 3.6);
  // two pedestals of wax before it
  for (const [z0, z1] of [[-10.4, -4.9], [1.8, 7.7]]) { const z = (z0 + z1) / 2, L = z1 - z0; block(38.1, 3.0, z, 1.7, 2.1, L, 1, 0, 0.9, 3); block(38.05, 4.08, z, 2.1, 0.24, L + 0.3, 1.2); block(38.05, 2.1, z, 2.0, 0.3, L + 0.2, 1.1); for (let q = z0 + 0.6; q < z1; q += 1) solid(38, q, 1.05); }
  // the altar, and what stands on it under its cloth of wax
  put('hallAltar', 43.8, -2.4, -PI / 2, 0.88, DAIS); for (const q of [-0.9, 0, 0.9]) solid(43.8, -2.4 + q, 0.9); { const L = [[0.62, 0], [0.5, 0.25], [0.36, 0.7], [0.28, 1.1], [0.3, 1.3], [0.16, 1.45], [0.17, 1.62], [0.1, 1.75], [0, 1.78]].map(([x, y]) => new T.Vector2(x, y)), g = new T.LatheGeometry(L, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = atan2(P.getX(i), P.getZ(i)), k = 1 + 0.12 * sin(a * 7 + P.getY(i) * 2) * clamp(1.2 - P.getY(i)); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); (c.lit ??= new Kit()).add(g, [0x8c7a60, 0xc4b494], { p: [43.8, DAIS + 1.42, -2.4] }); }
  // the niche at the far end, and the masonry it stands in
  pane(76, [[2070, 445], [2072, 208], [2084, 206], [2097, 196], [2103, 180], [2110, 143], [2117, 180], [2124, 172], [2142, 118], [2168, 70], [2260, 60], [2260, 445]], [[[2119, 345], [2118, 290], [2126, 262], [2146, 244], [2160, 256], [2166, 290], [2166, 345]]], 1.4, 0.9); pane(75, [[2074, 445], [2074, 346], [2070, 346], [2070, 338], [2200, 338], [2200, 445]], [], 1.6, 1.1);
  { const [x, y, z] = at.far(2142, 295, 77.2), k = at.metre(x, z, y); (c.lit ??= new Kit()).add(box(64 * k, 118 * k, 0.1), [0x7a5426, 0x3a2814], { p: [x, y, z], r: [0, -PI / 4, 0] }); const [X, Y, Z] = at.far(2143, 344, 75.6); put('hallSoulSaint', X, Z, -PI / 4, (78 * k) / 3.67, Y); core(X + 3, X + 14, -12, 6, DAIS - 0.4); }

  /* ---------- the bare arches north and south of it ---------- */
  pane(61.5, [[1656, 247], [1676, 236], [1760, 198], [1862, 150], [1862, 446], [1838, 446], [1836, 290], [1830, 252], [1809, 222], [1794, 246], [1787, 284], [1784, 446], [1745, 446], [1746, 316], [1743, 280], [1731, 253], [1714, 280], [1711, 316], [1712, 392], [1668, 392], [1671, 316], [1664, 286], [1655, 268]], [], 1.3, 1.1);
  pane(61, [[1648, 392], [1716, 392], [1716, 404], [1708, 410], [1706, 640], [1656, 640], [1656, 410], [1648, 404]], [], 1.9, 0.95); pane(61.2, [[1742, 440], [1788, 440], [1788, 640], [1742, 640]], [], 1.5, 0.95); for (const [u, w, v] of [[1691, 48, 316], [1766, 46, 288]]) pane(60.2, [[u - w / 2, v - 4], [u + w / 2, v - 4], [u + w / 2, v + 5], [u - w / 2, v + 5]], [], 0.3, 1.25);
  pane(44.8, [[2368, 142], [2620, 132], [2620, 300], [2576, 250], [2570, 206], [2556, 190], [2532, 206], [2522, 250], [2496, 456], [2436, 456], [2478, 244], [2468, 206], [2440, 188], [2416, 206], [2405, 244], [2386, 456], [2350, 456]], [], 1.2, 1); for (const [u0, u1, v] of [[2470, 2530, 244], [2360, 2412, 244]]) pane(43.4, [[u0, v - 5], [u1, v - 5], [u1, v + 6], [u0, v + 6]], [], 0.3, 1.2); pane(43.4, [[2360, 136], [2620, 126], [2620, 146], [2360, 154]], [], 0.4, 1.15);
  pane(42.6, [[2255, 452], [2540, 458], [2540, 780], [2434, 780], [2432, 616], [2420, 582], [2394, 566], [2364, 582], [2346, 616], [2340, 780], [2255, 780]], [], 3, 0.8); pane(39.4, [[2255, 448], [2540, 454], [2540, 472], [2255, 466]], [], 3.4, 1.1);

  /* ---------- the spools, the thread and what it is made fast to ---------- */
  const spool = (x, z, yaw, k = 1) => { put('hallSpindleSpool', x, z, yaw, k); for (const q of [-1.6, -0.55, 0.55, 1.6]) solid(x, z + q * k, 1.0); };
  spool(-4.65, -10.6, PI / 2, 0.86); spool(5.3, -11.8, PI / 2, 0.88); spool(-4.95, 9.5, PI / 2, 0.88); spool(4.85, 9.15, PI / 2, 0.88);
  const cleat = (x, z, yaw) => { const I = [0x3a261b, 0x8a6249], add = (g, p, r) => kit.add(g, I, { p: [x + p[0], p[1], z + p[2]], r, tex: ['worn', 1] }); add(box(0.86, 0.09, 1.0), [0, 0.05, 0]); for (const s of SIDES) { add(new T.CylinderGeometry(0.15, 0.4, 0.72, 4, 1).rotateY(PI / 4).scale(0.16, 1, 1), [s * 0.17, 0.44, 0]); add(cyl(0.15, 0.15, 0.1, 12).rotateZ(PI / 2), [s * 0.17, 0.78, 0]); add(cyl(0.07, 0.07, 0.08, 8).rotateZ(PI / 2), [s * 0.25, 0.74, 0]); for (const t of SIDES) add(cyl(0.05, 0.05, 0.05, 6), [s * 0.34, 0.11, t * 0.4]); } add(cyl(0.2, 0.2, 0.14, 14).rotateZ(PI / 2), [0, 0.76, 0]); solid(x, z, 0.5); }; for (const [x, z] of [[-0.29, 4.73], [-0.35, 14.31], [0.02, -5.31], [0.3, -17.11]]) cleat(x, z, 0);
  // burns: [where along it, how far to either side, how hot]
  const fire = [], rope = (a, b, sag, burns = [], r = 0.055) => { const P = a.length ? [0, 0.25, 0.5, 0.75, 1].map((t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? sag * 4 * t * (1 - t) : 0))) : []; c.add(twine(P, r)); if (burns.length) fire.push(twine(P, r * 1.1, burns)); };
  rope([0.3, 0.66, -16.95], [0.02, 0.66, -5.5], 0.22, [[0.2, 0.08, 0.6], [0.45, 0.09, 1], [0.68, 0.07, 0.8], [0.85, 0.04, 0.5]]); rope([-0.3, 0.66, 4.9], [-0.35, 0.66, 14.1], 0.04, [[0.13, 0.05, 0.6], [0.2, 0.06, 1], [0.86, 0.09, 1.2], [0.52, 0.03, 0.5]]);
  rope([4.6, 1.95, -12.9], [-4.0, 1.75, -9.6], 0.35, [[0.45, 0.04, 0.5]], 0.045); rope([4.6, 1.9, -10.8], [-4.0, 1.75, -11.6], 0.35, [[0.4, 0.04, 0.5]], 0.045); rope(at.onX(1877, 857, 4.2), at.onX(1554, 1099, -4.3), 0.12, [[0.6, 0.06, 1], [0.5, 0.03, 0.5]]); rope(at.onX(1977, 888, 4.2), at.onX(1704, 1157, -4.3), 0.12, [[0.42, 0.06, 1.2], [0.3, 0.05, 0.7]]);
  rope([-5.72, 1.3, 10.35], [-5.9, -4.6, 10.35], 0); rope([-5.35, 1.1, -9.8], [-5.5, -1.6, -9.8], 0, [], 0.045);
  for (const [x, z, a, n] of [[-4.95, 10.4, -0.7, 2], [-4.95, 8.7, 0.6, 1], [4.85, 8.4, -0.9, 2], [5.3, -11.4, -0.8, 1]]) for (let i = 0; i < n; i++) fire.push(twine([0, 0.2, 0.4, 0.6, 0.8].map((t) => [x + sin(a - t) * 0.73, 1.13 + cos(a - t) * 0.73, z + i * 0.16]), 0.055, [[0.5, 0.45, 1]]));
  { const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false }); for (const o of fire) { o.material = m; o.castShadow = o.receiveShadow = false; c.w.g.add(o); } c.w.anim.push((t) => m.color.setScalar(0.85 + 0.12 * sin(t * 2.1) + 0.08 * sin(t * 5.3))); c.w.g.addEventListener('removed', () => m.dispose()); }

  /* ---------- the brackets and their chains ---------- */
  const crane = (x, y, z, yaw, k) => { put('hallSpindleCrane', x, z, yaw, k, y); return [x + cos(yaw) * 3.1 * k, y - 0.9 * k, z - sin(yaw) * 3.1 * k]; }, drop = (p, y, r = 0.09) => c.slack(p, [p[0], y, p[2]], 0, r);
  const A = crane(-16.2, 4.0, 2.4, 0.05, 0.56), B = crane(-8.25, 0.35, 0.2, -2.97, 0.58), C = crane(4.0, 5.6, 15, 1.25, 0.7), D = crane(20, 4.2, -5.9, 1.37, 0.86);
  put('lampChandelier', A[0], A[2], 0.3, 0.49, 2.3); c.slack(A, [A[0], 2.27, A[2]], 0, 0.06); c.slack(A, [-16.1, 2.6, 2.4], 0.5, 0.05); drop(B, -5.6, 0.075); c.slack(B, [-7.9, -1.6, -0.2], 1.1, 0.06); drop(C, 1.2, 0.09); c.slack(C, [4.6, 2.6, 14.6], 0.9, 0.08); drop(D, 0.9, 0.09); c.slack(D, [20.1, 1.6, -5.9], 0.8, 0.08);
  c.slack([A[0] + 0.7, 1.75, A[2] - 0.3], [-9.2, -1.8, 0.4], 0.6, 0.08); c.slack(at.far(0, 962, 16), at.far(350, 1000, 13.4), 0.3, 0.08); c.slack(at.far(365, 995, 13.4), [-5.6, -0.8, -13.5], 2.2, 0.08); c.slack([C[0], C[1] + 0.6, C[2]], [9, 7.2, 14.6], 0.3, 0.08);
  for (const [x, z] of [[-10.4, -27], [-12.4, -30]]) c.slack([x, 0.6, z], [x, -7, z], 0, 0.1); c.corona(-13.75, -24.75, 6.6, 0.4, 1.4);
  // broken masonry close by, at the left
  for (const [u0, v0, u1, v1, Z, q] of [[-60, 980, 48, 1100, 9.6, 0.1], [-60, 1040, 92, 1165, 9.2, 0.05], [-60, 1160, 60, 1262, 9, 0], [50, 1150, 118, 1220, 9.1, 0.1], [-60, 1195, 140, 1340, 8.6, 0.08], [-60, 1330, 100, 1500, 8.4, 0], [70, 1290, 232, 1390, 8.5, 0.12], [90, 1380, 250, 1520, 8.2, 0], [205, 1318, 300, 1400, 8.8, 0.2], [230, 1365, 335, 1500, 8.4, 0.15]]) { const p = at.far((u0 + u1) / 2, (v0 + v1) / 2, Z), m = Z / at.f; block(p[0], p[1], p[2], (u1 - u0) * m * 0.95, (v1 - v0) * m, 0.9, R(1.5, 2.0), -PI / 4 + q, 0.9, 4); }

  /* ---------- the south end ---------- */
  put('hallSpindlePier', 4.95, 15.75, -PI / 4, 0.98); for (const [x, z] of [[4.4, 15.2], [5.5, 16.3]]) solid(x, z, 0.95); wall([5.9, 16.4], [5.9, 26.5], 7.4, 1); block(6.9, 8.6, 21.4, 1.6, 2.4, 10, 0.9); put('hallSconce', 5.4, 17.3, -PI / 2, 0.9, 3.4);
  { const x = 4.25, z = 18.2; block(x, 0.55, z, 1.3, 1.1, 4.2, 0.95, 0, 0.9, 3); block(x, 1.14, z, 1.6, 0.16, 4.5, 1.2); for (const q of [-1.7, -0.6, 0.6, 1.7]) solid(x, z + q, 0.85); hang('b', x - 0.72, z - 1.1, -PI / 2, 0.95, 1.22); hang('c', x - 0.72, z + 0.9, -PI / 2, 0.9, 1.22); for (let i = 0; i < 9; i++) candle(x + R(-0.45, 0.45), z - 1.9 + i * 0.45, 1.22, R(0.16, 0.5), R(0.06, 0.1)); }
  put('hallRack', -3.4, 26.4, PI - 0.5, 1.1); solid(-3.4, 26.4, 1.1); put('hallSpool', 2.6, 25.8, 0.9, 1.2); solid(2.6, 25.8, 1.5); put('hallBarrel', -4.4, 20.2, 0, 1); solid(-4.4, 20.2, 0.6); c.crowd(-4.2, 22.6, 3, 0.8);

  /* ---------- iron ---------- */
  for (const [x, z, y, h, turn] of [[4.56, -4.99 + 0.7, 0, 3.0, 0], [3.28, 13.71, 0, 2.73, 0.5], [-3.05, -25.4, UP, 3.6, 0.2], [4.35, -34.6, UP, 3.6, 0.1], [36.2, 0.97, UP, 3.2, 0.4], [50, 4.4, DAIS, 3.2, 0], [50, -6.9, DAIS, 3.2, 0.4]]) { put('lampCandelabra', x, z, turn, h / 2.95, y); solid(x, z, 0.4); }

  painted_wax(c, { at, candle, hang, pool, glow });
  rooms(c, { block, candle, hang, pool, glow, wall, rail });

  /* ---------- far off ---------- */
  // the tower of candles, and the arch that leans on it
  { const Z = 78, foot = at.far(1487, 452, Z), top = at.far(1492, 62, Z), k = (top[1] - foot[1]) / 41; put('hallSpindleTower', foot[0], foot[2], -PI / 4 + 0.35, k, foot[1]); c.tower68 = [foot, k];
    for (const [v, w, n] of [[238, 78, 9], [322, 92, 8], [362, 100, 5], [448, 40, 4], [1, 0, 0]]) for (let i = 0; i < n; i++) { const p = at.far(1487 + ((i + 0.5) / n - 0.5) * w + R(-3, 3), v, Z - 6 * k); far_flame(c, p, 0.34); }
    for (const [u, v, h] of [[1435, 462, 40], [1450, 466, 70], [1468, 468, 100], [1482, 466, 60], [1500, 466, 80], [1520, 464, 45]]) { const p = at.far(u, v, Z - 7.5 * k); hang('b', p[0], p[2], -PI / 4, h * Z / at.f, p[1]); }
    const m = Z / at.f, yaw = -PI / 4 + 0.05, o = at.far(1520, 460, Z), Y = (v) => (460 - v) * m; ext([[0, Y(460)], [0, Y(330)], [20, Y(302)], [44, Y(285)], [82, Y(278)], [98, Y(286)], [100, Y(296)], [118, Y(300)], [108, Y(322)], [104, Y(345)], [102, Y(460)], [82, Y(460)], [82, Y(372)], [76, Y(350)], [66, Y(334)], [54, Y(328)], [42, Y(338)], [32, Y(358)], [28, Y(380)], [28, Y(460)]].map(([u, y]) => [u * m, y]), [], o[0], o[2], yaw, 2.4, 0.75, o[1]);
    const t = at.far(1346, 600, 74), tt = at.far(1345, 366, 74); put('hallTurret', t[0], t[2], 0.4, (tt[1] - t[1]) / 20, t[1]); kit.add(new T.SphereGeometry(1.35, 14, 8), [0x3a3a40, 0x5a5a60], { p: [t[0], t[1] + (tt[1] - t[1]) * 0.86, t[2]] });
    const s = at.far(1398, 470, 76), ss = at.far(1398, 326, 76); put('hallSpire', s[0], s[2], 0, (ss[1] - s[1]) / 20, s[1]); }
  { const Z = 150, f = at.far(1192, 420, Z), t = at.far(1188, 200, Z); put('hallKeep', f[0], f[2], 0.3, (t[1] - f[1]) / 42, f[1]); }
  { const p = at.far(228, 900, 46), b = (q, k, s) => boulder(c, ...q, k, s); b(p, 1.35, 3); b(at.far(168, 842, 44), 0.25, 1); b(at.far(290, 918, 44), 0.22, 2); b(at.far(268, 1125, 40), 0.3, 4); }
  heaven(c, at, views);
  for (const [u, v, w, h, a, seed, Z, k] of [[1250, 440, 900, 200, 1.1, 1.3, 140, 1.5], [640, 380, 700, 160, 0.7, 4.1, 130, 1], [1760, 460, 700, 220, 0.8, 7.7, 120, 1.2], [2480, 420, 500, 260, 0.8, 2.2, 120, 1.1], [1300, 640, 700, 260, 0.9, 5.5, 62, 1.1], [300, 960, 700, 520, 0.9, 9.1, 60, 1.25], [620, 1260, 760, 420, 0.95, 3.4, 40, 1.05], [2150, 800, 700, 360, 0.8, 6.3, 60, 1.05], [1640, 560, 420, 240, 0.7, 8.2, 58, 1.0], [1420, 1430, 260, 200, 0.7, 1.9, 34, 1]]) cloud(c, at, u, v, w, h, a, seed, Z, k);

  mesh(); if (c.lit) { const m = new T.MeshBasicMaterial({ vertexColors: true }), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose()); }
}
const far_flame = (c, [x, y, z], s) => { c.w.wicks ??= []; c.w.wicks.push([x, y, z, s]); c.w.halos.push([x, y, z, s * 3.2, 0xffa850]); };
// an opening with a pointed head, as a hole in an outline: its middle, half its width, foot, springing, how pointed
const arch = (x, r, y0, spring, lean) => { const d = r * lean, S = r + d, top = Math.acos(d / S), P = [[x - r, y0]]; for (let i = 0; i <= 12; i++) { const t = i / 12, s = t < 0.5 ? -1 : 1, a = (s < 0 ? t : 1 - t) * 2 * top; P.push([x + s * (cos(a) * S - d), spring + sin(a) * S]); } P.push([x + r, y0]); return P; };

/* ---------- the candles, one by one, as they are painted ---------- */
function painted_wax(c, { at, candle, hang, pool, glow }) {
  // [column, row of the wick, row of the foot, how wide in pixels] on a level y
  const row = (y, L) => { for (const [u, v0, v1, w = 11] of L) { const [x, z] = at.floor(u, v1, y), h = max(0.1, at.height(x, z, v0) - y - 0.08); candle(x, z, y, h, (w * at.metre(x, z, y)) / 2); } };
  row(0, [[935, 616, 634, 9], [950, 613, 636, 10], [972, 620, 638, 9], [990, 620, 640, 10], [1010, 620, 640, 9], [1178, 686, 708], [1190, 692, 712], [1207, 698, 718], [1225, 700, 722], [1240, 698, 724], [1253, 706, 724], [1350, 712, 746, 13], [1365, 714, 746, 13], [1380, 698, 742, 14],
    [1555, 806, 832, 13], [1570, 797, 832, 14], [1622, 825, 866, 15], [1640, 853, 874, 11], [1666, 858, 880, 11], [1689, 850, 892, 15], [1713, 876, 902, 12], [1737, 878, 910, 14], [2107, 1004, 1036, 14], [2137, 990, 1050, 20], [2148, 1031, 1068, 15], [2178, 1031, 1068, 15], [2267, 1078, 1118, 16], [2309, 1081, 1150, 27], [2337, 1129, 1170, 17], [2375, 1112, 1174, 24], [2392, 1150, 1194, 20],
    [977, 828, 870, 14], [990, 843, 886, 14], [2016, 1375, 1406, 22], [2056, 1362, 1430, 22], [2072, 1403, 1435, 20], [2111, 1360, 1444, 32], [2161, 1410, 1445, 26]]);
  row(1.18, [[858, 890, 925, 15], [886, 910, 938, 13], [905, 906, 932, 13], [918, 902, 930, 12], [933, 883, 916, 14], [926, 943, 976, 12], [942, 958, 982, 12], [1081, 960, 1000, 17], [1258, 958, 1002, 19], [1287, 973, 1012, 19], [1311, 1003, 1032, 15], [1333, 1013, 1043, 15], [1859, 1294, 1335, 20], [1884, 1314, 1347, 16], [1925, 1294, 1373, 26], [1954, 1331, 1387, 20], [1987, 1354, 1410, 23],
    [856, 836, 862, 13], [881, 770, 797, 11], [896, 785, 804, 10], [918, 794, 811, 10], [1482, 618, 637, 9], [1495, 605, 635, 10], [1505, 617, 637, 9], [1605, 571, 591, 9], [1734, 789, 819, 13], [1760, 674, 694, 9], [1770, 666, 692, 10], [1782, 663, 690, 11], [1835, 639, 657, 9], [1848, 637, 656, 10], [1868, 624, 650, 11], [655, 653, 690, 11], [668, 664, 693, 10], [681, 669, 696, 9], [1040, 590, 607, 9]]);
  row(UP, [[575, 560, 582, 9], [588, 556, 584, 9], [603, 563, 584, 9], [815, 518, 536, 9], [826, 503, 531, 10], [836, 513, 534, 9], [750, 508, 522, 7], [762, 506, 522, 8], [115, 618, 642, 12], [130, 616, 642, 12], [147, 620, 641, 10], [162, 610, 638, 12], [182, 608, 632, 11], [268, 586, 612, 11], [290, 598, 616, 10], [308, 596, 616, 11], [326, 568, 612, 13], [341, 580, 609, 11], [356, 584, 606, 9], [431, 566, 602, 13], [446, 581, 606, 11], [470, 568, 602, 13], [482, 580, 602, 11], [498, 561, 603, 13],
    [920, 490, 516, 9], [934, 496, 516, 9], [948, 488, 513, 9], [965, 486, 510, 9], [983, 484, 506, 9], [1022, 474, 491, 8], [1035, 467, 490, 8], [1048, 477, 491, 8], [1130, 454, 471, 8], [1145, 451, 471, 8], [1156, 458, 471, 8], [615, 458, 476, 8], [628, 460, 476, 8], [641, 432, 472, 10], [652, 456, 471, 8],
    [1768, 503, 521, 9], [1778, 499, 522, 9], [1791, 503, 523, 9], [1809, 445, 470, 9], [1824, 454, 473, 9], [1845, 451, 477, 9], [1856, 460, 479, 9], [2099, 476, 501, 9], [2109, 480, 507, 9], [2119, 494, 512, 9], [2129, 504, 520, 9], [2146, 498, 520, 9], [2160, 495, 520, 9], [2172, 502, 521, 9], [2187, 498, 520, 9], [1948, 424, 446, 8], [1934, 430, 447, 8]]);
  row(UP + 1.18, [[842, 460, 486, 10], [870, 457, 479, 9], [510, 496, 523, 10], [523, 508, 526, 9], [1684, 445, 467, 9], [1699, 440, 453, 8], [1716, 430, 447, 8], [1727, 460, 480, 8], [1751, 457, 479, 8], [1740, 462, 480, 8], [1995, 490, 510, 9], [2232, 483, 504, 9], [2247, 488, 506, 9], [2262, 470, 492, 9]]);
  row(0.9, [[893, 573, 599, 10], [907, 578, 601, 9], [622, 622, 642, 9]]);
  // on the cornices, the pedestals, the altar
  row(9.98, [[108, 253, 279, 11], [133, 248, 278, 12], [155, 233, 275, 13], [183, 257, 277, 11], [201, 260, 278, 10], [220, 248, 277, 12]]); row(10.4, [[957, 230, 252, 9], [973, 226, 252, 10], [990, 233, 252, 9], [1003, 239, 253, 8], [1012, 240, 254, 8]]);
  row(4.2, [[1793, 387, 411, 10], [1808, 390, 413, 10], [1820, 378, 413, 11], [1840, 398, 419, 9], [1860, 402, 421, 9], [1868, 404, 421, 9], [1878, 402, 421, 9], [1891, 398, 421, 10], [1902, 400, 420, 9], [1914, 406, 420, 8], [1927, 398, 419, 9], [1938, 402, 418, 8], [2140, 428, 454, 11], [2152, 440, 456, 9], [2166, 434, 457, 9], [2180, 436, 459, 9], [2195, 438, 460, 9], [2206, 436, 461, 9], [2238, 432, 461, 10], [2252, 436, 461, 9], [2264, 438, 460, 9], [2288, 420, 455, 10], [2298, 432, 455, 10], [2310, 428, 454, 9], [2320, 430, 454, 8]]);
  row(DAIS + 1.42, [[2018, 368, 398, 5], [2032, 362, 396, 5], [2084, 368, 400, 5], [2094, 372, 402, 5]]); candle(43.8, -2.4, DAIS + 3.18, 0.22, 0.05);
  row(DAIS, [[2372, 396, 420, 10], [2405, 430, 447, 10], [2418, 432, 447, 9]]); { const L = [[1752, 188], [1782, 172], [2505, 130]]; for (const [u, v] of L) { const p = at.onX(u, v + 14, 39.3); candle(p[0], p[2], p[1], 0.4, 0.14); } }
  // wax that hangs: [how, column, row of the edge, its height, how long, which way it faces]
  for (const [kind, u, v, y, long, yaw] of [['a', 175, 652, 1.9, 3.6, 0], ['b', 140, 650, 1.9, 1.9, 0], ['a', 330, 625, 1.9, 3.1, 0], ['b', 300, 624, 1.9, 1.6, 0], ['a', 495, 612, 1.9, 3.0, 0], ['b', 460, 614, 1.9, 1.5, 0], ['b', 170, 284, 9.95, 2.5, 0], ['d', 200, 284, 9.95, 2.2, 0], ['b', 982, 258, 10.0, 1.7, 0], ['b', 985, 520, 1.9, 1.6, 0], ['b', 1037, 503, 1.9, 1.9, 0], ['b', 1146, 482, 1.9, 2.1, 0],
    ['a', 655, 730, 0.9, 3.2, -PI / 2], ['b', 640, 700, 1.0, 2.0, -PI / 2], ['b', 850, 946, 1.1, 1.8, -PI / 2], ['b', 905, 990, 0.9, 1.6, -1.2], ['b', 1108, 1080, -0.05, 1.9, -0.35], ['e', 1080, 1004, 1.15, 0.5, -0.35], ['a', 1300, 1105, 0.4, 3.6, -PI / 2], ['b', 1255, 1068, 0.4, 2.2, -PI / 2], ['b', 1335, 1130, 0.3, 1.8, -PI / 2], ['b', 930, 1040, -0.05, 1.3, -PI / 2], ['e', 1885, 1345, 1.15, 0.9, -PI / 2], ['e', 1955, 1390, 1.15, 0.9, -PI / 2], ['b', 1830, 1420, 0, 1, -PI / 2],
    ['b', 1495, 638, 1.15, 1.3, -0.2], ['e', 1605, 592, 1.15, 0.8, -0.2], ['e', 1734, 822, 1.15, 0.7, -PI / 2], ['a', 1870, 690, 0.4, 2.9, 0], ['b', 1840, 700, 0.4, 1.8, 0], ['b', 1785, 740, 0, 1.6, 0], ['a', 2130, 574, 1.8, 3.6, -0.4], ['b', 2100, 574, 1.8, 2.0, -0.6], ['b', 2170, 572, 1.8, 2.2, 0], ['a', 2240, 540, 1.8, 2.7, 0], ['b', 1665, 480, 2.0, 2.4, -0.8],
    ['b', 1840, 422, 4.15, 1.1, -PI / 2], ['b', 1885, 423, 4.15, 1.4, -PI / 2], ['e', 1925, 422, 4.15, 1.0, -PI / 2], ['b', 2165, 460, 4.15, 1.4, -PI / 2], ['b', 2205, 463, 4.15, 1.0, -PI / 2], ['a', 2305, 458, 4.15, 2.4, 0]]) { const [x, z] = at.floor(u, v, y); hang(kind, x, z, yaw, long, y); }
  for (const [u, v, long] of [[560, 830, 4.6], [610, 800, 5.6], [645, 860, 3.6]]) { const p = at.onX(u, v, -5.3); hang('a', p[0], p[2], -PI / 2, long, p[1]); } // down the side of the walk
  // on the tower, at the top of the picture
  for (const [u, v, long] of [[470, -10, 1.9], [500, -12, 1.2], [760, -6, 1.7], [735, -8, 0.9]]) { const p = at.onZ(u, v, -24.55); hang('b', p[0], p[2], 0, long, p[1]); }
  runoff(c, at, 0, [-8.5, -7, 26, 26], RUNS); runoff(c, at, UP, [25, -13, 14, 21], HIGH);
  // the warm light on the piers behind them
  for (const [x, y, z, s] of [[-6, 3.4, -22.6, 1.2], [-3.4, 4.4, -24, 1.2], [4, 3.4, -23.4, 1.2], [5.2, 4.6, -31, 1.2], [3.6, 5, -27, 1], [2.6, 3.6, -44, 1.2], [3, 5.6, -46, 0.9], [36.6, 5.4, -8, 0.7], [36.6, 5.4, 4.5, 0.7], [47, 13, -1, 1.6], [43, 14.4, -1, 1], [51, 12, -4, 1.2], [44, 6, -5, 1], [50, 6, -5.4, 1.2], [53, 5, -4, 1.2], [60.6, 7.4, -4, 2.2], [59.8, 5.6, -4, 1.4], [3.4, 1.6, 15.4, 0.3], [30, 3, -8, 0.7], [30, 3, 4, 0.7]]) glow(x, y, z, s);
}

/* ---------- the other rooms ---------- */
function rooms(c, { block, candle, hang, pool, glow, rail }) {
  const { put, solid, R } = c;
  // the spinners' yard: the frame that once wound the thread for all four spools, kept out of sight of the painter behind the gate
  put('hallWinch', -2.4, -43.6, 1.27, 0.86, UP); for (const [x, z] of [[-3.6, -47.4], [-1.2, -39.8], [-3, -45], [-2.4, -43.4], [-1.8, -41.6]]) solid(x, z, 1.3);
   put('hallDip', 5.6, -37.4, -1.2, 1.1, UP); solid(5.6, -37.4, 1); put('hallBarrel', 7.2, -36.6, 0, 1, UP); solid(7.2, -36.6, 0.6); put('hallTub', -8.6, -44, 0.3, 0.8, UP); solid(-8.6, -44, 1.1);
  for (const [x, z, n] of [[-6.2, -47.6, 3], [0.8, -48.8, 3], [-9.6, -41.4, 2]]) c.crowd(x, z, n, 0.9, UP);
  // the terrace
  for (const [x, z, n] of [[35, -10.6, 3], [34.6, 5.6, 3], [29.4, 5.2, 2]]) c.crowd(x, z, n, 0.8, UP);
  // under the canopy: a spindle as tall as two people, with the last of the thread on it
  put('hallLotus', 50.6, -1.25, 0, 0.95, DAIS); solid(50.6, -1.25, 1.6); for (const [x, z, n] of [[53, -6, 3], [53, 3.6, 3], [43, 4.2, 2], [42.6, -6.6, 2]]) c.crowd(x, z, n, 0.85, DAIS);
  c.corona(47.8, -1.25, DAIS + 9.4, 1.0, 5); glow(48, 9, -1.25, 1.6);
  for (const z of [-9, 6.4]) { rail([41.6, z], [48, z], DAIS); rail([48, z], [54.6, z], DAIS); put('hallColumn', 48, z, 0, 0.86, DAIS); solid(48, z, 1); }
  void block; void candle; void hang; void pool; void R;
}

/* ---------- plain stone made here ---------- */
// Blocks and cut-out walls in the stone of the floor, which takes the light of the candles. tone: how pale
function mason(c, at) {
  let pos, nor, uv, col, ix; const sets = [0, 1].map(() => ({ pos: [], nor: [], uv: [], col: [], ix: [] })), use = (i) => ({ pos, nor, uv, col, ix } = sets[i]), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
  const put = (g, x, y, z, tone, yaw, pitch = 0, riser = 1, tile = 8) => {
    const P = g.attributes.position, N = g.attributes.normal, n0 = pos.length / 3, a = c.R(1), b = c.R(1); M.compose(v.set(x, y + c.base, z).clone(), Q.setFromEuler(E.set(pitch, yaw, 0, 'YXZ')), one);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = [N.getX(i), N.getY(i), N.getZ(i)], [s, t] = abs(n[1]) > 0.5 ? [v.x, v.z] : abs(n[0]) > 0.5 ? [v.z, v.y] : [v.x, v.y]; uv.push(s / tile + a, t / tile + b); v.applyMatrix4(M); pos.push(v.x, v.y, v.z); v.set(...n).applyQuaternion(Q); nor.push(v.x, v.y, v.z); const q = abs(n[1]) > 0.5 ? tone : tone * riser; col.push(q, q * 0.97, q * 0.92); }
    if (g.index) for (const i of g.index.array) ix.push(n0 + i); else for (let i = 0; i < P.count; i++) ix.push(n0 + i); g.dispose();
  };
  use(0);
  const own = {
    block: (x, y, z, w, h, d, tone = 1, yaw = 0, riser = 1, tile = 8) => put(box(w, h, d), x, y, z, tone, yaw, 0, riser, tile), slope: (x, y, z, w, h, d, a, tone = 1, yaw = 0) => put(box(w, h, d), x, y, z, tone, yaw, -a, 0.8),
    // an outline [[along, up], ...] with holes in it, `deep` thick, standing on (x, y, z)
    ext(V, holes, x, z, yaw, deep, tone = 1, y = 0) { use(1); const s = new T.Shape(V.map((p) => new T.Vector2(...p))); for (const h of holes) s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p)))); put(new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false }), x, y, z, tone, yaw, 0, 1, 7); use(0); },
    // the same from its outline in the painting, upright at a distance Z ahead of the painter, `deep` towards them
    pane(Z, V, holes, deep, tone = 1) { const [x, , z] = at.far(1288, 700, Z), on = ([u, v]) => { const p = at.far(u, v, Z); return [((p[0] - x) + (p[2] - z)) * Math.SQRT1_2, p[1]]; }; own.ext(V.map(on), holes.map((h) => h.map(on)), x, z, -PI / 4, deep, tone * 1.6); },
    curl(u, v, Z, r) { const [x, y, z] = at.far(u, v, Z), q = r * at.metre(x, z, y); for (const [k, l, t] of [[1, 0.9, 0.8], [0.72, 1.0, 1.1], [0.4, 1.12, 0.8]]) put(cyl(q * k, q * k, l, 16).rotateX(PI / 2), x, y, z, t, -PI / 4); },
    mesh() { for (const [i, make] of [[0, plain], [1, ashlar]]) { use(i); if (!ix.length) continue; const g = new T.BufferGeometry(), k = make(); for (const [n, A] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(n, new T.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, k); m.receiveShadow = m.castShadow = true; m.name = 'masonry'; c.w.g.add(m); c.w.g.addEventListener('removed', () => { k.map.dispose(); k.normalMap?.dispose(); k.dispose(); }); } },
  };
  return own;
}
// Four ribs that cross over a square, and the cells between them
function vault(c, x0, x1, z0, z1, y, h) {
  const nx = 16, nz = 12, pos = [], nor = [], uv = [], ix = [], X0 = (x0 + x1) / 2, Z0 = (z0 + z1) / 2, H = (x, z) => { const a = (x - X0) / ((x1 - x0) / 2), b = (z - Z0) / ((z1 - z0) / 2); return y + h * max(sqrt(max(0, 1 - a * a)), sqrt(max(0, 1 - b * b))); };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, e = 0.05; pos.push(x, H(x, z), z); const n = new T.Vector3((H(x + e, z) - H(x - e, z)) / 2 / e, -1, (H(x, z + e) - H(x, z - e)) / 2 / e).normalize(); nor.push(n.x, n.y, n.z); uv.push(i / 4, j / 12); if (i && j) { const q = i * (nz + 1) + j, p = q - nz - 1; ix.push(p - 1, q, p, p - 1, q - 1, q); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); c.kit.add(g, [0x3a332b, 0x554a3d], { tex: ['ashlar', 1], two: true });
  for (const s of SIDES) { const P = Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = x0 + (x1 - x0) * t, z = s > 0 ? z0 + (z1 - z0) * t : z1 - (z1 - z0) * t; return new T.Vector3(x, H(x, z) - 0.12, z); }); c.kit.add(new T.TubeGeometry(new T.CatmullRomCurve3(P), 24, 0.24, 6), [0x6a5c4c, 0x8a7a66], { tex: ['vein', 2] }); }
}
// One candle of the size it is painted, burning. All of them are one mesh
const WAX = [0x74421f, 0xf2b878];
const candles = (c) => (x, z, y, h, r, on = true) => {
  const { R, w } = c, a = R(TAU), t = (r *= 0.95) * R(0.88, 0.98), k2 = (c.lit ??= new Kit()); k2.add(cyl(t, r * 1.04, h, 9), WAX, { p: [x, y + h / 2, z], r: [R(-0.03, 0.03), a, R(-0.03, 0.03)] }); k2.add(cyl(r * 1.15, r * 1.7, h * 0.12, 8), [0x6b5136, 0x9a7c54], { p: [x, y + h * 0.05, z], r: [0, a, 0] });
  for (let i = 0; i < 2; i++) { const b = a + i * 2.6 + R(0.8), l = h * R(0.25, 0.7); k2.add(cyl(r * 0.16, r * 0.24, l, 5), [0x9c7448, 0xf2cc96], { p: [x + sin(b) * r * 0.98, y + h - l / 2, z + cos(b) * r * 0.98] }); }
  if (!on) return; const k = min(1.5, 0.55 + r * 3.2); (w.wicks ??= []).push([x, y + h + 0.06, z, 0.21 * k]); w.halos.push([x, y + h + 0.2, z, 0.95 * k, 0xffb05a]);
};

/* ---------- the stone ---------- */
const smudge = (k, Q, S, n) => { for (let i = 0; i < n; i++) { const r = Q(30, 170), x = Q(S), y = Q(S), d = Q() < 0.6, a = d ? Q(0.05, 0.17) : Q(0.04, 0.12); for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { if (x + u + r < 0 || x + u - r > S || y + v + r < 0 || y + v - r > S) continue; const g = k.createRadialGradient(x + u, y + v, 0, x + u, y + v, r); g.addColorStop(0, `rgba(${d ? '24,19,16' : '200,184,160'},${a})`); g.addColorStop(1, `rgba(${d ? '24,19,16' : '200,184,160'},0)`); k.fillStyle = g; k.fillRect(x + u - r, y + v - r, 2 * r, 2 * r); } } },
  grit = (k, Q, S, n) => { for (let i = 0; i < n; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,16,13,${Q(0.06, 0.28)})` : `rgba(214,200,176,${Q(0.03, 0.13)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); } };
// worked stone without a joint in it, eight metres a sheet
function plain() {
  const S = 1024, k = paint(S), Q = rng(8841); k.fillStyle = '#7c7268'; k.fillRect(0, 0, S, S); smudge(k, Q, S, 90);
  for (let i = 0; i < 26; i++) { let x = Q(60, S - 60), y = Q(60, S - 60); k.lineWidth = Q(1, 2); k.strokeStyle = 'rgba(24,18,14,.5)'; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) k.lineTo((x = clamp((x + Q(-26, 26)) / S) * S), (y = clamp((y + Q(4, 22)) / S) * S)); k.stroke(); }
  grit(k, Q, S, 50000); const m = lit(stone(k, 1.4), 'hall flags'); m.roughness = 0.8; m.vertexColors = true; return m;
}
// courses of cut stone, seven metres a sheet
function ashlar() {
  const S = 1024, k = paint(S), Q = rng(4417), n = 10, h = S / n; k.fillStyle = '#2c2723'; k.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) { const at = []; let x = 0; while (x < S) { let w = h * Q(1.1, 2.3); if (S - x - w < h * 0.9) w = S - x; at.push([x, w]); x += w; } const off = Q(S); for (const [x0, w] of at) { const t = Q(0.82, 1.08), e = Q(-4, 4); k.fillStyle = `rgb(${(122 * t + e) | 0},${(113 * t + e) | 0},${(103 * t + e * 0.8) | 0})`; for (const u of [-S, 0, S]) { const X = ((x0 + off) % S) + u + Q(1.5, 3); k.beginPath(); k.roundRect(X, j * h + 2, w - 4.5, h - 4, 5); k.fill(); k.lineWidth = 2; k.strokeStyle = 'rgba(206,190,164,.14)'; k.stroke(); } } }
  smudge(k, Q, S, 80); grit(k, Q, S, 50000); const m = lit(stone(k, 1.8), 'hall flags'); m.roughness = 0.82; m.vertexColors = true; return m;
}
// The great seal: a kerb of long stones, a round of flags, a band of letters nobody reads now, and a worn boss
function runes(c) {
  const S = 1024, k = paint(S), Q = rng(606), M = 1.03; k.translate(S / 2, S / 2); k.scale(S / 2 / M, S / 2 / M); k.fillStyle = '#231d19'; k.beginPath(); k.arc(0, 0, 1.0, 0, TAU); k.fill();
  const course = (a, b, n, lo, hi) => { const o = Q(TAU); for (let i = 0; i < n; i++) { const t0 = o + ((i + Q(-0.12, 0.12)) / n) * TAU + 0.004 / b, t1 = o + ((i + 0.98) / n) * TAU, v = Q(lo, hi) * 112; k.fillStyle = `rgb(${v | 0},${(v * 0.92) | 0},${(v * 0.83) | 0})`; k.beginPath(); k.arc(0, 0, b - 0.005, t0, t1); k.arc(0, 0, a + 0.005, t1, t0, true); k.closePath(); k.fill(); } }, line = (r, w, col) => { k.lineWidth = w; k.strokeStyle = col; k.beginPath(); k.arc(0, 0, r, 0, TAU); k.stroke(); };
  course(0.86, 1.0, 22, 0.88, 1.04); course(0.54, 0.86, 13, 0.8, 1.0); course(0.33, 0.54, 1, 0.88, 0.88); course(0, 0.33, 1, 0.98, 0.98);
  for (const r of [0.86, 0.54, 0.505, 0.365, 0.33]) { line(r, 0.013, 'rgba(18,13,10,.85)'); line(r - 0.012, 0.008, 'rgba(206,188,158,.3)'); }
  for (let i = 0; i < 46; i++) { k.save(); k.rotate((i / 46) * TAU); k.translate(0, -0.435); k.lineWidth = 0.011; k.strokeStyle = 'rgba(20,14,11,.85)'; k.beginPath(); for (let j = 0; j < 3; j++) { const x = Q(-0.022, 0.022), y = Q(-0.045, 0.045); k.moveTo(x, -0.045 * Q()); k.lineTo(Q(-0.022, 0.022), y); k.lineTo(x, 0.045 * Q()); } k.stroke(); k.restore(); }
  k.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60; i++) { const a = Q(TAU), d = sqrt(Q()), r = Q(0.05, 0.3), x = cos(a) * d, y = sin(a) * d, g = k.createRadialGradient(x, y, 0, x, y, r), q = Q() < 0.6 ? '22,16,12' : '200,176,140'; g.addColorStop(0, `rgba(${q},${Q(0.06, 0.22)})`); g.addColorStop(1, `rgba(${q},0)`); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 30000; i++) { const a = Q(TAU), d = sqrt(Q()); k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(210,190,160,${Q(0.03, 0.12)})`; k.fillRect(cos(a) * d, sin(a) * d, Q(0.001, 0.005), Q(0.001, 0.005)); }
  const m = lit(stone(k, 1.8, true), 'hall rings'); m.color.setRGB(2.1, 1.95, 1.75); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
  return (x, z, r, y = 0) => { const o = new T.Mesh(new T.PlaneGeometry(2 * r * M, 2 * r * M).rotateX(-PI / 2), m); o.position.set(x, y + 0.022, z); o.rotation.y = c.R(TAU); o.receiveShadow = true; o.renderOrder = -1; c.w.g.add(o); };
}
// What lies below the walks is painted cold and dark: the same models, their stone tinted
function tinted(c) {
  // and the mist takes them, the deeper and the further off the more
  const made = new Map(), dye = (m, rgb, mist) => { const id = m.uuid + rgb + mist; if (!made.has(id)) { const q = m.clone(); q.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); if (!mist) return;
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vVeil;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q;
      #endif
      vVeil = (modelMatrix * q).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vVeil;\nvoid main() {').replace('#include <opaque_fragment>', `#include <opaque_fragment>
      { float deep = smoothstep(-1.5, -19., vVeil.y), off = dot(vVeil.xz, vec2(.7071, -.7071)); deep = max(deep * .8, smoothstep(34., 78., off) * .62); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(.026, .036, .056), vec3(.05, .066, .098), smoothstep(-4., -24., vVeil.y)), deep); }`); };
    const key = m.customProgramCacheKey(); q.customProgramCacheKey = () => key + (mist ? 'veil' : ''); q.color.multiply(new T.Color(...rgb)); made.set(id, q); } return made.get(id); };
  const DYES = [[/^hall(Edge|SpindleUnder)/, [0.7, 0.72, 0.76], 1], [/^hallSpindle(Gate|Arcade|Shrine)/, [0.96, 0.98, 1.04], 0], [/^hall(SpindleTower|Turret|Spire|Keep)/, [0.7, 0.76, 0.86], 1], [/^hall(Rail|Post)/, [0.7, 0.68, 0.66], 0], [/^hallSpindlePier/, [0.86, 0.72, 0.6], 0], [new RegExp(`^(${Object.values(DRIP).map((d) => d[0]).join('|')})`), [0.66, 0.68, 0.8], 0], [/^masonry/, [1, 1, 1], 1]];
  c.w.g.addEventListener('childadded', ({ child }) => { const t = DYES.find(([n]) => n.test(child.name)) ?? (child.isMesh && !child.name && child.material.isMeshStandardMaterial ? [0, [1, 1, 1], 1] : null); if (t) child.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) o.material = dye(o.material, t[1], t[2]); }); });
  c.w.g.addEventListener('removed', () => { for (const m of made.values()) m.dispose(); });
}

/* ---------- rope and wax ---------- */
// A laid rope through these points. With burns it is only what glows in it: [where, how far to either side, how hot]
let hemp;
function twine(points, r, burns) {
  hemp ??= Object.assign(new T.MeshStandardMaterial({ color: 0xa0866e, roughness: 0.9, vertexColors: true }), { userData: { keep: true } });
  const C = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), false, 'centripetal'), L = C.getLength(), m = Math.ceil(L * 14), n = 8, pos = [], col = [], ix = [], p = new T.Vector3(), t = new T.Vector3(), up = new T.Vector3(0.01, 1, 0.02).normalize(), side = new T.Vector3(), top = new T.Vector3();
  for (let i = 0; i <= m; i++) { C.getPointAt(i / m, p); C.getTangentAt(i / m, t); side.crossVectors(t, abs(t.y) > 0.9 ? X : up).normalize(); top.crossVectors(side, t); const s = (i / m) * L, heat = burns ? burns.reduce((a, [w, d, k]) => max(a, k * clamp(1 - abs(i / m - w) / d) ** 0.8), 0) : 1; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, f = abs(sin(1.5 * a - s * 14)), q = r * (0.78 + 0.28 * f ** 0.6), h = 0.3 + 0.95 * f ** 1.2; pos.push(p.x + (side.x * cos(a) + top.x * sin(a)) * q, p.y + (side.y * cos(a) + top.y * sin(a)) * q, p.z + (side.z * cos(a) + top.z * sin(a)) * q); if (burns) col.push(heat * (0.5 + 0.9 * f), heat * heat * (0.05 + 0.18 * f), heat * heat * 0.03); else col.push(h, h * 0.93, h * 0.84); if (i < m) { const j = (k + 1) % n, A = i * n; ix.push(A + k, A + n + j, A + j, A + k, A + n + k, A + n + j); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new T.Mesh(g, hemp); o.castShadow = o.receiveShadow = true; o.name = 'rope'; return o;
}
// Wax that has run over the floor and gone cold, traced from the painting: outlines in its pixels
const crop = (u0, v0, k, ...P) => P.map(([x, y]) => [u0 + x / k, v0 + y / k]);
const RUNS = [
  crop(860, 680, 2, [205, 310], [270, 325], [420, 320], [400, 345], [330, 370], [350, 400], [430, 405], [490, 425], [440, 440], [470, 455], [390, 425], [300, 430], [250, 460], [280, 485], [215, 500], [240, 535], [180, 520], [120, 540], [60, 500], [130, 460], [200, 430], [215, 360]),
  crop(860, 680, 2, [590, 65], [640, 80], [720, 110], [790, 140], [860, 150], [890, 165], [800, 160], [770, 150], [700, 180], [660, 160], [740, 145], [690, 110], [640, 95]),
  crop(860, 680, 2, [850, 160], [900, 140], [960, 130], [1060, 90], [1160, 65], [1130, 85], [1095, 95], [1180, 130], [1110, 145], [1130, 165], [1060, 165], [1010, 200], [975, 210], [985, 180], [930, 170], [890, 175]),
  crop(1440, 740, 2, [30, 185], [60, 165], [130, 165], [100, 135], [180, 150], [160, 122], [240, 130], [290, 200], [330, 225], [300, 235], [220, 235], [130, 205], [180, 195], [90, 190]), crop(1440, 740, 2, [185, 105], [215, 95], [240, 108], [235, 125], [205, 110]),
  crop(1440, 740, 2, [270, 240], [340, 255], [420, 265], [520, 300], [620, 320], [700, 350], [720, 375], [640, 365], [560, 365], [500, 385], [520, 420], [490, 415], [465, 380], [400, 365], [395, 345], [450, 345], [450, 300], [400, 290], [340, 285]),
  crop(1980, 960, 1.6, [100, 100], [170, 95], [260, 150], [330, 180], [420, 200], [500, 230], [560, 290], [640, 340], [700, 380], [760, 400], [810, 420], [795, 455], [740, 430], [690, 425], [745, 495], [700, 490], [625, 465], [660, 440], [600, 420], [560, 390], [510, 385], [525, 350], [450, 350], [430, 378], [375, 335], [420, 330], [370, 300], [300, 285], [240, 300], [200, 265], [140, 250], [230, 248], [320, 240], [280, 200], [230, 190], [215, 165], [150, 125]),
  crop(1980, 960, 1.6, [60, 540], [110, 535], [160, 565], [205, 600], [270, 575], [280, 600], [235, 615], [240, 650], [300, 690], [370, 700], [290, 648], [350, 650], [430, 690], [500, 710], [560, 745], [590, 745], [540, 770], [470, 750], [480, 782], [300, 800], [150, 800], [0, 700], [0, 600], [100, 610], [120, 590]),
  crop(1240, 560, 1.15, [100, 520], [150, 525], [210, 530], [230, 515], [210, 500], [250, 500], [255, 520], [230, 545], [180, 550], [170, 560], [190, 575], [165, 580], [140, 560], [100, 550]),
  [[925, 636], [1010, 630], [1060, 643], [1030, 655], [960, 652]], [[1470, 672], [1500, 666], [1530, 678], [1550, 691], [1515, 688], [1495, 698], [1490, 684]], [[1590, 630], [1640, 626], [1652, 634], [1620, 642], [1600, 638]]];
const HIGH = [crop(1500, 0, 1.3, [345, 615], [430, 600], [560, 600], [590, 612], [520, 628], [450, 632], [400, 640], [370, 632]), crop(1500, 0, 1.3, [325, 690], [360, 668], [400, 680], [380, 692], [350, 705]), crop(1500, 0, 1.3, [740, 640], [800, 630], [850, 655], [920, 660], [900, 672], [800, 668], [760, 672])];
function runoff(c, at, y, [X0, Z0, W, D], list) {
  const S = 2048, k = paint(S), Q = rng(515), px = ([u, v]) => { const [x, z] = at.floor(u, v, y); return [((x - X0) / W) * S, ((z - Z0) / D) * S]; }, all = list.map((L) => L.map(px)), m1 = S / W;
  for (const P of [...all]) for (let i = 0; i < 3; i++) { const [x, y0] = P[(Q() * P.length) | 0], r = Q(0.03, 0.09) * m1, X1 = x + Q(-0.4, 0.4) * m1, Y1 = y0 + Q(-0.4, 0.4) * m1; all.push(Array.from({ length: 7 }, (_, j) => [X1 + cos((j / 7) * TAU) * r * Q(0.6, 1.3), Y1 + sin((j / 7) * TAU) * r * Q(0.6, 1.3)])); }
  const blob = (P) => { k.beginPath(); P.forEach(([x, z], i) => { const [u, v] = P[(i + 1) % P.length]; if (!i) k.moveTo((x + P.at(-1)[0]) / 2, (z + P.at(-1)[1]) / 2); k.quadraticCurveTo(x, z, (x + u) / 2, (z + v) / 2); }); k.closePath(); };
  k.filter = 'blur(5px)'; for (const P of all) { blob(P); k.fillStyle = 'rgba(20,15,11,.5)'; k.lineWidth = 10; k.strokeStyle = 'rgba(20,15,11,.3)'; k.stroke(); k.fill(); } k.filter = 'blur(1.5px)'; for (const P of all) { blob(P); k.fillStyle = 'rgba(176,164,142,.86)'; k.fill(); } k.filter = 'none'; k.globalCompositeOperation = 'source-atop';
  for (const P of all) for (let i = 0; i < 5 + 3 * P.length; i++) { const [x, z] = P[(Q() * P.length) | 0], [u, v] = P[(Q() * P.length) | 0], t = Q(0, 0.5), X = x + (u - x) * t, Z = z + (v - z) * t, r = Q(6, 34), g = k.createRadialGradient(X, Z, 0, X, Z, r), q = Q() < 0.5 ? '232,222,198' : '96,82,64'; g.addColorStop(0, `rgba(${q},.42)`); g.addColorStop(1, `rgba(${q},0)`); k.fillStyle = g; k.fillRect(X - r, Z - r, 2 * r, 2 * r); }
  for (const P of all) if (P.length > 9) for (let i = 0; i < P.length * 2; i++) { const j = (Q() * P.length) | 0, [x, z] = P[j], [u, v] = P[(j + 2) % P.length]; k.lineWidth = Q(1.5, 5); k.strokeStyle = Q() < 0.55 ? `rgba(240,232,212,${Q(0.15, 0.4)})` : `rgba(80,66,50,${Q(0.12, 0.34)})`; k.beginPath(); k.moveTo(x + Q(-9, 9), z + Q(-9, 9)); k.quadraticCurveTo((x + u) / 2 + Q(-20, 20), (z + v) / 2 + Q(-20, 20), u + Q(-9, 9), v + Q(-9, 9)); k.stroke(); }
  const m = lit(stone(k, 1.6, true), 'hall rings'); m.roughness = 0.42; m.color.setRGB(0.78, 0.82, 0.94); m.polygonOffset = true; m.polygonOffsetFactor = -2; const o = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-PI / 2), m); o.position.set(X0 + W / 2, y + 0.034, Z0 + D / 2); o.receiveShadow = true; o.name = 'runoff'; c.w.g.add(o); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
}

/* ---------- the air ---------- */
// what a picture hung in the sky needs to face the painter: its middle at a pixel, a distance ahead
const hung = (at, o, u, v, Z) => { o.position.set(...at.far(u, v, Z)); o.quaternion.setFromAxisAngle(new T.Vector3(0, 1, 0), -at.yaw).multiply(new T.Quaternion().setFromAxisAngle(X, -at.tilt)); return o; };
function boulder(c, x, y, z, k, seed) {
  const g = new T.IcosahedronGeometry(1, 2), P = g.attributes.position, n = (a, b, d) => { const q = sin(a * 12.9 + b * 78.2 + d * 37.7 + seed * 9.1) * 43758.5; return q - Math.floor(q); };
  for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), d = P.getZ(i), f = 0.72 + 0.5 * n(round(a * 9), round(b * 9), round(d * 9)); let Y = b * f; Y = Y > 0.3 ? 0.3 + (Y - 0.3) * 0.12 : Y * 1.25; const t = 1 - 0.55 * clamp(-Y); P.setXYZ(i, a * f * t + (Y < 0 ? Y * 0.12 : 0), Y, d * f * t); }
  c.kit.add(g, [0x33383f, 0x6d727a], { p: [x, y, z], r: [0, seed * 7, seed * 0.25], s: k * 1.05, flat: true });
}
// A bank of cloud at a painted place
function cloud(c, at, u, v, w, h, much, seed, off = 170, light = 1) {
  const p = hung(at, new T.Mesh(), u, v, off), k = at.metre(p.position.x, p.position.z, p.position.y), m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, a: { value: much }, s: { value: seed }, wh: { value: new T.Vector2(w / 900, h / 900) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform float a; uniform float s; uniform sampler2D N; uniform vec2 wh; void main(){ vec2 q=u*wh+s;
      float x=texture2D(N,q*.7+vec2(t*.0012,0.)).r, y=texture2D(N,q*1.9+x*.25+vec2(t*.002,0.)).r, z=texture2D(N,q*4.6+y*.2).r, n=x*.5+y*.33+z*.17;
      vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.25,1.,e.x))*(1.-smoothstep(.2,1.,e.y)), d=smoothstep(.36,.62,n+.16*edge-.04+max(0.,a-1.)*.3)*edge;
      gl_FragColor=vec4(mix(vec3(.10,.125,.16),vec3(.22,.26,.31),smoothstep(.4,.75,y*.6+z*.4+u.y*.2))*${light.toFixed(2)},min(1.,d*a));
      #include <colorspace_fragment>
    }` });
  p.geometry = new T.PlaneGeometry(w * k, h * k); p.material = m; p.renderOrder = 7.1; p.name = 'mist'; c.w.g.add(p); c.w.g.addEventListener('removed', () => m.dispose());
}
// The banks of cloud and the clear sky between them, as they are painted: 48 by 27 soft patches, with a grain of moving cloud in them
const SKY = 'U26PSWKLTGaRWHmhBAYOMDhPTFVxXGaDZW6LaXGPanOSZ3GSX2mNUVt9PUZjJCo/BgoUYomeU2eCXXONY3aMYXWMZHyWa36dY3mQaIKbZ4KdbYihd5Ksf5mxeZCpfZmw29/8iq3DZ7v+hMT4lsr1os7zq9HxsNLws9LutNHrss/orcnio8HalLfR7f7+8P7+WYCXTWaMUG6NaoCiFx06QUxuV2KCZG6LanOPbHSQbXaUbHaYZnCYV2KIQ01sKC9GBgkTY3KUXmqNYniMcIKWZniVan6abnydaH+XcYijeJOycIqkfJuxgJStjKK9scfnkrTMk6bCf8X+kMj2nczzps/yrdLxstPwtdTvt9PsttHpsczkp8PckrHK/v7+/v7+eYeraISeW3SNk5uoeJX+aHmsa3mdcX2ac3yXcHSPcnyYeICfdIC1ZHGeT1t/Mz1aDRIlZXyVaX+TlqCpfo6geImmd4qmdo+lhqC3e4uogZu2f5q0o7zjj6vHkqjGlK3LiqbHnLLImcPmn8rups7xrdLxstTxttbxudbwu9fvvNbtvNTqt87nor7k/v7+/v7+jaC6nLbSlbHPx83hc4eVeYupfo2rgpCqg4yjbWV8c4edjY6ajZ/+doe8YHCZSVh+LjpoobLEnau+eo2nfZKqjp+4hpuwhpq5iZ29kKzMjKDBjLPWhsv+l6fAl7PYnbfMrb/cq8LbqsrmrM/tsNLwtNXxuNfyvNnyv9rywdvxxdzxy97x1uTy2uXz8vb6+Pr8hZOwi5esn5mppq7DkZ+0jZ24kKC7mKnAqb7O1P7+oZypj5amh6W4hZu7dIirY3icVnCXU4Cmlq7ciqK5lJ23ip62jaa9lrPQmLHNlKzMmbjYnsjnouL+oKy+m7jUjam+r8TauM/judPqudXuutfwvNnyv9rzwdzzxN3zx9/0y+H11eb3/v7+/v7++fr8+fv8jJewkZism5+xoKm9navBmavHnK7KpLbOtcfY0uTs/v7+iIue5fj+obfOiJ26epGxdI6weZi6j6zPmLvYpuX+n6G0/v7+s8r0rMHjpbvZutn3r9LurdPtrcXdrsbgs8nhy9vqzuHvx97wxNzxw9zyw93zxd70x9/0yeH1yuL2yuL3wt36nLz+/v7++/z9+vv9j5u1kZWlm6Cwo6y/qbjNn7Xao7bXqbvVtMTYwM7dxs7apau8faXDlKzGkKXAiqC8iJ+9jKXEl7DPornYrLng1v7+/v7+tcb+0e/+xN7+x+P+uNXvttLst8/pvNHvx9n+/v7+6/7+0+f3zOH1yuD0yuD1y+H1zeP2z+T20Ob30On5zO77uf7+/v7++/z9+vz9kaPJioKCnaGtqLHAx9Tblrr+p7zhq7zYsL/VtcLVt8DRr7bGsrTBobDEmqzElanElarFmK7Kn7XRq77Zwc7l/v7+8f7+ERUhIy9Eg5evqb/Xs8vkutHqv9TtxNjzzOD+pbD+y9r7z+D4z+H3z+L2z+P20eT20+b31ej42Or42+764/P7/v7+/v7++/z9+vz90O3+s7zKqLDCmKG6Tl2M/v7+t8Paq7nTrLrRr7zRsLvOrrjKrLbHprTIobHInrDJnbHKn7POpLjSqr3XscPdr8TgbJrRGCExGyQ2fo6iprnOssffwdPpx9nvytr0ytr5wtD6y9r50N/40uL30+T31OX31uf32On42+v43u354vH66fX79Pn89/v9+Pv9+Pv9t83vydHlucLWwMjZ/v7+TVJ6jZm3n63IprTNqrjPrLnOrLnMq7jLqLfLpbbMpLXMo7bOpLfQp7rTqbzVqbzWorfTi6TDeYOSn8LcscPUwc/grsTg0N3u0+Dy0t/10N33zdv40N740+H41eP41+b42Of42+n43ev54O354/D65/L77PX78fj89Pr89vr99vr9ssXitsTessDYtMDXt8LXi5e3k6HAnKzIo7PMqLfOqrnPrLrOq7rOqrrOqbrOqLrPqLrQqbvSqbvTqbzVqLvVpbnUpbvXyOb+/v7+5+/z/v7+dp3S/v7+5Oz32uX21uL31OD31eH41uP42eb42uf43er43+v54u755PD65/L66vT77vb88fj88/n89Pr89fr9qr3aqrzXprjVpLbVobPSlafJl6nJna/Mo7TOp7jQqrrQrLzQrb3Rrb3Rrb3RrL3SrL7TrL7UrL7Vq73VqbvUpbXQnanGh4GjeJe+7/7+vtf+ZIKu/v7+5u333ef22eT22OP32OT32ub43Oj43ur44ez54+755vD66fL66/T77vb78Pf88vj88/n89Pr89Pr9o7fToLXRmrDQlq7UlKzVkqnRl63QnrLQo7bRqLrSq73Srr7Sr8DTsMDTsMHUsMHVsMHVsMHWr8HWrsDWrL3VqbrTorPPma3Mk8Lkuc7xt83tq7/c1N/u2uTy2uT02uT12uX22+b33ej33+r44uz45e755/D66vL67fT77/b78ff88/n88/n88/r88/r99Pr9n7TPmK/Li6XFhabVh6jdhqTWla/Wn7bVprrUqr3UrsDUsMLUssPVs8TVtMXWtMXXtcXYtMXYtMXZssPYscLYrsDXq77XqL7Zqsbitszpu87qvs/nzdrt1ODw2OPz2uT02+b13ef24On34uv45e756PD67PP67/X78ff89Pj89vr99vr99Pr99Pr98/r98/r9obbOmK/Hdo+lbJzffajzbZLWl7TbpLzZqr/XrsHWscPWs8XWtcfXt8jYuMnYucnZucnaucnbuMnbuMjbtsfbtcbcs8Xcs8fftcrju8/nwNLpxdXqzdrt09/w1+Ly2uX03Ob13+n24ev35e346PD57PL68PX78/f89vn8+fv9/v7++vz99fv99Pv98/v98/v9q8DVssfcyd72ncv+0v7+yP3+t9XnsMfdr8TYscXXtMfXt8nYucvZu8zavc3bvc7cvs7dvs3dvs3evczevMzfu8vfu8zgu83ivc/lwNLoxdXqydjrz9zu09/w1+Py2uXz3uf14On25Oz35+746/H58PX69fj8+Pr8+vz9/v7+/v7+/v7+9Pz98vv98vv98vv9r8PVvM/f5fn+/v7+/v7+/v7+zdzot8jbssTXtcjXuMvYu87ZvtDawNHcwdLdw9Pfw9Lfw9Lgw9LhwtHhwdHiwdHiwdHjwtLlw9Pnxtbpydjrzdvt0d7u1eHw2OPx3Obz3uj04ur25e336fD47fP58/f7/v7+/v7+/v7+/v7+/v7+3v7+7Pz98Pz98fv98fv9prjKqLvOqsLbPVNoaX6b/v7+ytPgq7nPrL7RuMrXvc/YwNPZw9bcxdfex9jgyNjhydjjyNfjyNbkx9bkx9XlxtXlx9Xmx9bnydfpytnqzdvs0N3t0+Dv1uLw2uTy3Obz4On04uv15u736fD47fP58vb69/r8+vz9/v7++v399vz97Pz97vz97/v98Pv98Pv8nKu7k6KzdYOUFBklb3qKtLvGsbzMgoywmbDHxNPdwdXYxdrZydzdy93hzd3jz93lz93mz9znztvnzdrnzNnnzNnozNnozNrpzdrqz9zs0N3t09/u1eHv2OPx2+Xy3ujz4On04+z25u736fD47fP58PX69Pj79vr89/v89vv89Pv88Pv97/v88Pv88Pv88Pv8m6e1lKCuhI+cb3eDjZahsbrDx9Tb4/7+dKW9/v7+wNbRyeTW0OXf0eTk1OPo1ePp1uLq1eHq1ODq0t7q0t7q0N3q0N3q0N3r0d7s0t7t1ODu1eHv2OPw2uTx3Oby3ujz4er15Oz15+736fD47PP57/X58ff68/j79Pn89Pr88vr88fr88Pr88Pr88Pr88Pr8oKu3naezmKGslp6opa22vMPL1dzh/v7+/v7+/v7+eqKXzvnP3fHl1+nq2+nt3unu3eju3Obu2uTt2OPs1uHs1eDs1ODs1ODt1ODt1eHu1uHu2OPw2eTw2+by3efy4On04uv05O325u726fD46/L47vT58Pb68ff78vj78vn78vn88fr88Pr88Pr88Pr88Pr8qbK8qLG7qLC6q7O7tbzExMrR1drf6uzu/v7+6/vsw/nD/v7+/v7+0efy5fD06vH15+7z4+vx4Ojw3ebv2+Xu2ePu2OPu1+Lu1+Lu1+Lv2ePw2eTw2+Xx3Oby3+jz4On04+v15O315+/36fD36/L47fT57vX68Pb68ff78fj78fn78fn78Pn88Pr88Pr88Pr8srrDs7vDtbzEusDIwcfOys/V0tfb2d3g4+bn8Pf09P7+/v7+9P7+jcTs/v7+/v7+8PX46e/05Ozy4enx3ufw3Obw2+Xv2uTv2uTv2uTw2uXw2+bx3Obx3ujy3+nz4er04+z15e325+/26fD36vL47PP57fX57/b67/f68Pj78Pj78Pn78Pn78Pn88Pn88Pn8u8LKvcPLwMbNxcvRzNHW0dXaz9TZxcrQxcbK/v7+/v7+/v7+/v7+/v7+/v7+/v7+9ff57vL26O/05Ozz4eny3+jx3efw3Obw3Obw2+Xw3Obx3Obx3ufy3+jy4Onz4uv04+z15e325+/26PD36vL47PP47fT57vX67/b67/f68Pj78Pj78Pn78Pn78Pn78Pn8wsjPxMrRyc7Uz9TZ2Nzg3+Lm1NneprK9b2p08/7+ap+x/v7+/v7+/v7+/v7+/v7+9vj68PT46/D15+304+vy4eny3+jx3ufx3efx3efx3efx3ufy3ujy4Onz4erz4uv05Oz15e725+/26PD36vL46/P47PT57vX67vb67/f67/f78Pj78Pj78Pn78Pn78Pn7yM3Tys/Vz9TZ2Nzg5ejq/v7+/v7+kLvSU2Nu/v7+/v7+/v7+/v7+/v7+/v7+/v7+9/n78fX47fH26O715ezz4ury4Ony3+jx3ufx3ufx3ufy3ujy3+jy4Onz4er04uv05Oz15e725+/26PD36vL46/P47PT57fX57vb67/f67/f78Pj78Pj78Pn78Pn78Pn7ys/VzdLX0tfc29/j5+rs9vf4/v7+qsz+6fP+/v7+/v7+/v7+/v7+/v7+/v7+/v7++Pn78vX57fL36e/15u304+vz4eny4Ojy3+jx3ujx3ujy3+jy3+ny4Onz4er04+v05O315e725+/26PD36vL46/P47PT57fX57vb67/f67/f78Pj78Pj78Pj78Pn78Pn7';
function heaven(c, at, views) {
  const W = 48, H = 27, raw = Uint8Array.from(atob(SKY), (q) => q.charCodeAt(0)), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H), off = 190, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex }, on: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform float on; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=(u*1.4-.2)*vec2(1.8,1.); vec2 w=vec2(t*.0009,0.);
      float a=texture2D(N,q*.8+w).r, b=texture2D(N,q*2.1+a*.3+w*2.).r, d=texture2D(N,q*5.3+b*.25).r, n=a*.45+b*.35+d*.2;
      vec3 s=texture2D(S,u*1.4-.2+(vec2(b,a)-.5)*.03).rgb*.5; float l=dot(s,vec3(.3,.5,.2)), lo=smoothstep(.12,.26,l);
      s=pow(s,vec3(2.2))*(1.+(n-.5)*mix(.35,1.1,lo)); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.72,1.,e.x))*(1.-smoothstep(.72,1.,e.y));
      gl_FragColor=vec4(s,edge*on);
      #include <colorspace_fragment>
    }` });
  tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const p = hung(at, new T.Mesh(), 1288, 724.5, off), k = at.metre(p.position.x, p.position.z, p.position.y); p.geometry = new T.PlaneGeometry(2576 * 1.4 * k, 1449 * 1.4 * k); p.material = m; p.renderOrder = 6.4; p.name = 'heaven'; c.w.g.add(p);
  // the stars, as many as are painted, and the river of them over the shrine
  const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 640; i++) { const river = i > 420, t = Q(-0.1, 1.1), u = river ? 1560 + t * 260 + (Q() + Q() + Q() - 1.5) * 90 : Q(2576), v = river ? 220 - t * 230 + (Q() + Q() - 1) * 60 : 430 * Q() ** 1.3, b = (Q() ** 5 * (river ? 0.4 : 1.1) + 0.11) * clamp((river ? 330 : 470) / 200 - v / 200); if (b < 0.05) continue; pos.push(...at.far(u, v, off - 3)); const r = river && Q() < 0.4; col.push(b * (r ? 1.25 : 1), b * (r ? 0.8 : 1), b * 1.06); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sm = new T.PointsMaterial({ size: 0.36, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), P = new T.Points(g, sm); P.renderOrder = 6.5; c.w.g.add(P);
  views.push((on) => { m.uniforms.on.value = on; sm.opacity = on; p.visible = P.visible = on > 0; }); c.w.g.addEventListener('removed', () => { g.dispose(); sm.dispose(); m.dispose(); tex.dispose(); });
}
