// The Spindle: four walks that cross over the cloud, burning thread drawn across the stones from great spools, a gate-tower at the head of
// one flight of steps and an open shrine at the head of the other. Everything stands where the painting shows it (stages/06), in metres.
import { SIDES } from '../hall_mason.js';
import { T, TAU, box, cyl, rng } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { Kit } from '../props.js';
import { TILE, lit, paving } from '../hall_floor.js';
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
  const { R, put, solid, kit } = c, { block, slope, ext, pane, curl, bulk, only, rim, rough, mesh } = mason(c, at), candle = candles(c);
  const facing = (a, b) => atan2(-(b[1] - a[1]), b[0] - a[0]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], far = (a, b) => hypot(b[0] - a[0], b[1] - a[1]);
  // Light on the stone from what is only felt: it goes into the field of candlelight and has no flame
  const extra = [], glow = (x, y, z, s) => extra.push([x, y, z, s]); let near = (F) => F; Object.defineProperty(c.w, 'near', { configurable: true, get: () => (F) => [...near(F), ...extra], set: (f) => { near = f; } });

  /* ---------- pieces ---------- */
  // models side by side from a to b, looking to the right of the way
  const line = (kind, a, b, y, size, k = 1, turn = 0) => { const L = far(a, b), n = max(1, round(L / size / k)), yaw = facing(a, b) + turn; for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put(kind, x, z, yaw, k, y, L / n / size); } };
  const wall = (a, b, y, k = 1, deep = 1) => { for (let i = 0; i < deep; i++) line('hallEdge', a, b, y - i * 7.5 * k, 2, k); };
  // what a walk is made of behind its facing: dark, down into the cloud
  const core = (x0, x1, z0, z1, y1, y0 = -34, tone = 0.95) => bulk((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, tone);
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
  core(-6.6, 4.6, -2.6, 2.0, -0.4); core(-3.9, 4.6, -21, -3, -0.5); core(-4.2, 4.2, 2, 5.4, -0.4); core(-4.2, 4.2, 5, 14.6, -0.4, -1.1); core(-4.2, 4.2, 13.2, 15.4, -0.4); core(-3.9, 8.4, 15.4, 27, -0.2); core(5, 25.6, -4.2, 1.7, -0.5); core(28, 37.4, -7, 5.6, UP - 0.4); core(33, 44, -11.4, -2, UP - 0.4); core(38, 58, -9.6, 7, DAIS - 0.3, UP - 1.4); core(-5.2, 8.4, -36, -23, UP - 0.4); core(-4, 7.6, -49, -35, UP - 0.4); core(-10.6, 7.6, -49, -24.6, UP - 0.4, 0.9);
  put('hallSpindleUnder', -4.98, -9.75, -PI / 2, 0.66, 0); wall([-5.05, -23], [-5.05, -12.5], 0, 1.3, 2); wall([-5.05, -7], [-5.05, -3.4], 0, 1.3, 2); wall([-4.9, -12.6], [-4.9, -6.9], -6.5, 1.3, 2);
  // the sides of the steps
  ext([[-24.3, -34], [-12.4, -34], [-12.4, -0.35], [-18.3, -0.35], [-24.3, UP - 0.45]], [], -5.12, 0, -PI / 2, 0.35, 0.85); ext([[20.4, -34], [26.6, -34], [26.6, UP - 0.45], [21.1, -0.35], [20.4, -0.35]], [], 0, 2.95, 0, 0.9, 0.85);
  wall([-7.75, -2.9], [-7.7, 2.3], 0, 1.05, 4); wall([-7.65, 2.3], [-5.1, 3.2], 0, 1.05, 4);
  for (const [x, z] of [[-7.86, 2.42], [-7.92, -2.8], [-5.16, 3.36]]) bulk(x, -17.9, z, 0.7, 34, 0.7, 1);
  { const a = [-7.65, 2.3], b = [-5.1, 3.2], yaw = -facing(b, a) - PI, t = atan2(-(b[1] - a[1]), b[0] - a[0]), [x, z] = [mix(a, b, 0.24)[0] - 0.12, mix(a, b, 0.24)[1] + 0.34], y = at.onZ(925, 1412, z)[1], h = at.onZ(925, 1205, z)[1] - y; void yaw; ext([[-0.85, -0.2], [0.85, -0.2], [0.85, h - 0.7], [0.45, h - 0.1], [0, h + 0.35], [-0.45, h - 0.1], [-0.85, h - 0.7]], [arch(0, 0.55, 0, h - 0.95, 0.5)], x, z, t, 0.34, 1.15, y); ext([[-0.6, 0], [0.6, 0], [0.6, h - 0.2], [-0.6, h - 0.2]], [], x, z, t, 0.1, 0.12, y); }
  put('hallSpindleUnder', -4.62, 9.2, -PI / 2, 1.36, 0); put('hallSpindleUnder', 4.4, 9.2, PI / 2, 1.36, 0); wall([-5.05, 14.9], [-5.1, 26.5], 0, 1.3, 2);
  wall([5.4, 3.05], [13, 3.0], 0, 1.3, 2); put('hallSpindleUnder', 17.3, 2.65, 0, 1.0, 0); wall([21.5, 2.9], [26.4, 2.9], 0.1, 1.3, 2); wall([13, 2.7], [21.5, 2.7], -9.6, 1.3);
  wall([26.2, 2.8], [26.2, 4.7], UP, 1.2, 3); wall([26.2, 4.6], [28.7, 7.2], UP, 1.2, 3); wall([28.6, 7.2], [39, 7.2], UP, 1.2, 3); wall([39, 7.2], [58, 7.2], DAIS, 1.2, 2); wall([32.8, -12.2], [26.4, -7], UP, 1.2, 2);
  // under the arcade beside the gate: one wide arch with the cloud behind it
  put('hallSpindleUnder', -11.65, -24.0, 0, 1.06, 1.66); block(-14, UP - 0.16, -24, 13, 0.3, 1.4, 1.15); wall([-24.5, -23.9], [-16.2, -23.9], 1.66, 1.2, 2); wall([-16.2, -24], [-15.1, -24], -8.9, 1.2, 2); kit.add(box(7, 0.3, 11), [0x1a1816, 0x2a2622], { p: [-12, 1.2, -30], tex: ['ashlar', 2] });
  wall([-8.2, -24], [-8.2, -21.9], UP, 1.1, 1); wall([-8.2, -21.9], [-5.2, -21.9], UP, 1.1, 1); core(-7.3, -5, -24, -22.8, UP - 0.5); wall([-8.4, -24], [-8.4, -21.7], -4.4, 1.2, 3); wall([-8.4, -21.7], [-5.2, -21.7], -4.4, 1.2, 3);
  wall([5.9, -25.3], [11, -25.3], UP, 1.1, 2); put('hallSpindleUnder', 15.3, -25.4, 0, 1.0, 1.6); block(14, UP - 0.16, -25.5, 16.2, 0.3, 1.2, 1); core(6.4, 10.6, -36, -26.3, UP - 0.4);

  /* ---------- the gate ---------- */
  c.base = UP; for (const [z, yaw] of [[-26.65, 0], [-29.7, PI]]) { put('hallSpindleGate', 0.2, z, yaw, 1, 0); for (const s of SIDES) for (const q of [-1.7, 0, 1.7]) solid(0.2 + s * 6.3, z + q, 2.1); } c.base = 0;
  for (const s of SIDES) {  ext([[-1.05, 0], [1.05, 0], [1.05, 8.6], [-1.05, 8.6]], [arch(0, 0.52, 0.3, 3.9, 0.7)], 0.2 + s * 4.5, -28.2, (-s * PI) / 2, 0.3, 1, UP); ext([[-0.7, 0.2], [0.7, 0.2], [0.7, 5.2], [-0.7, 5.2]], [], 0.2 + s * 4.6, -28.2, (-s * PI) / 2, 0.05, 0.16, UP); block(0.2 + s * 4.5, UP + 0.25, -28.2, 0.7, 0.5, 2.1, 1); } // a narrow door on either hand
  core(-6, 6.4, -29.0, -27.3, 22.6, 17.2, 0.8);
  c.corona(-0.3, -26.1, 11.6, 0.94, 5.6); c.slack([-2.4, 16.6, -26.1], [-2.4, 12.4, -26.1], 0, 0.1);
  { const k = [[-2.4, 12.4], [-2.3, 12.1], [-2.12, 11.95], [-1.95, 12.08], [-1.97, 12.3]]; for (let i = 1; i < k.length; i++) c.iron.add(cyl(0.05, 0.05, far(k[i - 1], k[i]) + 0.05, 6), [0x3a2c22, 0x5a4838], { p: [(k[i][0] + k[i - 1][0]) / 2, (k[i][1] + k[i - 1][1]) / 2, -26.1], r: [0, 0, atan2(k[i][1] - k[i - 1][1], k[i][0] - k[i - 1][0]) - PI / 2] }); }
  // its arcades
  for (const [a, b] of [[-12, -8.2], [-15.8, -12], [-19.6, -15.8], [-23.4, -19.6]]) put('hallSpindleArcade', (a + b) / 2, -24.75, 0, 1, UP);
  put('hallSpindleArcade', 9.9, -27, 0, 1.06, UP); put('hallSpindleArcade', 13.95, -27, 0, 1.06, UP); for (const [x, y, w, h, q] of [[16.4, 9.2, 1.3, 1.5, 0], [17, 8.4, 0.9, 1.1, 0.1], [17.4, 7.6, 0.6, 0.7, 0.2]]) rough(x, y, -27, w * 1.15, h * 1.15, 1.2, 1.1, q);
  for (const [a, b] of [[8, 12], [12, 16]]) put('hallSpindleArcade', (a + b) / 2, -34.6, 0, 1.05, UP);
  // the scroll that leans against the tower on either side
  pane(35.3, [[292, 150], [310, 146], [321, 158], [313, 172], [309, 190], [302, 214], [288, 238], [264, 258], [226, 270], [226, 281], [350, 281], [347, 215], [326, 140]], [], 0.8, 1.05); curl(300, 160, 35, 12); curl(322, 262, 34.9, 13); pane(49.5, [[884, 158], [894, 176], [904, 200], [922, 222], [946, 236], [946, 262], [884, 262]], [], 0.8, 1); curl(893, 168, 49, 8);
  // the broken wall behind it, with a door that has been walled up
  { const a = [3.6, -49.4], b = [5.6, -42], y = UP; ext([[0, 0], [7.6, 0], [7.6, 2.6], [7.0, 2.7], [6.9, 4.4], [6.0, 4.6], [5.9, 6.2], [5.0, 6.4], [4.9, 7.6], [3.7, 7.9], [3.6, 9.0], [1.6, 9.4], [0, 10.4]], [arch(2.6, 1.5, 0, 4.2, 0.6)], ...((p) => [p[0], p[1]])(a), facing(a, b), 1.2, 0.95, y); ext([[1, 0], [4.3, 0], [4.3, 6.8], [1, 6.8]], [], a[0] + 0.3, a[1], facing(a, b), 0.4, 0.55, y); for (const t of [0.05, 0.3, 0.55, 0.8, 0.98]) solid(...mix(a, b, t), 0.9); }

  /* ---------- the shrine ---------- */
  c.base = DAIS; put('hallSpindleShrine', 39.3, -1.25, -PI / 2, 1); put('hallSpindleShrine', 56, -2.4, -PI / 2, 1);
  for (const x of [39.3, 56.4]) for (const s of SIDES) { for (const q of [4.6, 6.2, 7.8]) solid(x, -1.25 + s * q, 1.5); if (x < 50) put('hallSoulSaint', x - 1.75, -1.25 + s * 6.12, -PI / 2, 0.92, 1.12); }
  c.base = 0; bulk(47.9, DAIS + 15.3, -1.25, 14.6, 0.9, 10.9, 0.9); vault(c, 40.6, 55.2, -6.6, 4.1, DAIS + 10.9, 3.6);
  // two pedestals of wax before it
  for (const [z0, z1] of [[-10.4, -4.9], [1.8, 7.7]]) { const z = (z0 + z1) / 2, L = z1 - z0; block(38.1, 3.0, z, 1.7, 2.1, L, 1, 0, 0.9, 3); const lift = z < 0 ? 0.4 : 0; block(38.1, 4.1, z, 1.7, 0.6, L, 1, 0, 0.9, 3); block(38.05, 4.08 + lift, z, 2.1, 0.24, L + 0.3, 1.2); block(38.05, 2.1, z, 2.0, 0.3, L + 0.2, 1.1); for (let q = z0 + 0.6; q < z1; q += 1) solid(38, q, 1.05); }
  // the altar, and what stands on it under its cloth of wax
  put('hallAltar', 43.8, -2.4, -PI / 2, 0.88, DAIS); for (const q of [-0.9, 0, 0.9]) solid(43.8, -2.4 + q, 0.9); { const L = [[0.62, 0], [0.5, 0.25], [0.36, 0.7], [0.28, 1.1], [0.3, 1.3], [0.16, 1.45], [0.17, 1.62], [0.1, 1.75], [0, 1.78]].map(([x, y]) => new T.Vector2(x, y)), g = new T.LatheGeometry(L, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = atan2(P.getX(i), P.getZ(i)), k = 1 + 0.12 * sin(a * 7 + P.getY(i) * 2) * clamp(1.2 - P.getY(i)); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); (c.lit ??= new Kit()).add(g, [0x8c7a60, 0xc4b494], { p: [43.8, DAIS + 1.42, -2.4] }); }
  // the niche at the far end, and the masonry it stands in
  only(() => { pane(76, [[2070, 445], [2072, 208], [2084, 206], [2097, 196], [2103, 180], [2110, 143], [2117, 180], [2124, 172], [2142, 118], [2168, 70], [2260, 60], [2260, 445]], [[[2119, 345], [2118, 290], [2126, 262], [2146, 244], [2160, 256], [2166, 290], [2166, 345]]], 1.4, 0.9); pane(75, [[2074, 445], [2074, 346], [2070, 346], [2070, 338], [2200, 338], [2200, 445]], [], 1.6, 1.1); });
  { const [x, y, z] = at.far(2142, 295, 77.2), k = at.metre(x, z, y), G = new Kit(); G.add(box(64 * k, 118 * k, 0.1), [0x7a4e20, 0x3a2410], { p: [x, y, z], r: [0, -PI / 4, 0] }); for (const [v, r, l] of [[318, 13, 46], [286, 9, 26], [270, 6, 12]]) { const p = at.far(2143, v, 76.4); G.add(new T.SphereGeometry(1, 12, 8), [0xa87434, 0xe0ac60], { p, s: [r * k, (l / 2) * k, r * k] }); }
    const m = new T.MeshBasicMaterial({ vertexColors: true }), o = new T.Mesh(G.build(), m); o.name = 'gilt'; c.w.g.add(o); views.push((on) => { o.visible = on > 0; }); c.w.g.addEventListener('removed', () => m.dispose()); const H = at.far(2146, 280, 71); c.w.halos.push([...H, 9, 0xb8742c], [...at.far(2146, 300, 73), 4.6, 0xffa84a]); }

  /* ---------- the bare arches north and south of it ---------- */
  const cr = (...P) => crop(1290, 0, 2.182, ...P), box4 = (x0, y0, x1, y1) => cr([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
  { const a1 = [[905, 960], [905, 700], [912, 640], [930, 588], [958, 548], [982, 578], [994, 625], [992, 960]], a2 = [[1072, 960], [1078, 625], [1088, 565], [1106, 520], [1135, 487], [1158, 530], [1172, 600], [1168, 960]];
    pane(61.5, cr([797, 548], [1230, 332], [1230, 960], ...[...a2].reverse(), ...[...a1].reverse(), [830, 960], [830, 700], [822, 655], [806, 625], [797, 600]), [], 0.95, 1.05); rim(60.7, cr(...a1.slice(1, 7)), -7, 0.35, 1.35); rim(60.7, cr(...a2.slice(1, 7)), -7, 0.35, 1.35);
    pane(60.4, cr([793, 536], [1230, 318], [1230, 340], [793, 558]), [], 0.6, 1.4); for (const [a, b, y] of [[822, 922, 700], [982, 1090, 622]]) { pane(60.4, box4(a, y - 6, b, y + 8), [], 0.4, 1.4); pane(60.5, box4(a + 6, y + 8, b - 6, y + 16), [], 0.3, 1.1); }
    pane(60.6, box4(796, 852, 920, 870), [], 0.9, 1.3); pane(60.9, box4(806, 870, 912, 1500), [], 1.2, 1); pane(61.4, box4(980, 940, 1075, 1500), [], 0.9, 1); pane(61.4, box4(1168, 940, 1230, 1500), [], 0.9, 1); }
  { const a = [[552, 990], [556, 900], [570, 812], [598, 762], [632, 725], [654, 760], [662, 805], [656, 1010]]; pane(70, cr([500, 690], [690, 612], [716, 632], [735, 640], [742, 662], [766, 668], [758, 720], [750, 800], [730, 1010], ...[...a].reverse(), [500, 990]), [], 1.1, 0.95); rim(69, cr(...a.slice(1, 7)), -8, 0.35, 1.25); pane(68.8, cr([500, 680], [694, 598], [704, 618], [500, 702]), [], 0.7, 1.3); pane(68.9, box4(650, 798, 752, 818), [], 0.5, 1.3); pane(69.2, box4(655, 1000, 732, 1500), [], 1, 0.9); pane(69.6, box4(470, 985, 556, 1500), [], 1, 0.8); }
  only(() => {
    const op = (u, hw, v, sp, foot) => [[u - hw, foot], [u - hw, sp], [u - hw * 0.86, sp - (sp - v) * 0.5], [u - hw * 0.5, sp - (sp - v) * 0.84], [u, v], [u + hw * 0.5, sp - (sp - v) * 0.84], [u + hw * 0.86, sp - (sp - v) * 0.5], [u + hw, sp], [u + hw, foot]], A = op(2440, 35, 188, 240, 456), B = op(2556, 35, 190, 242, 456);
    pane(44.8, [[2362, 142], [2640, 132], [2640, 456], ...[...B].reverse(), ...[...A].reverse(), [2362, 456]], [], 0.9, 1); for (const P of [A, B]) rim(44, P.slice(1, 8), -7, 0.3, 1.3); for (const [u0, u1, v] of [[2470, 2526, 244], [2356, 2410, 244]]) pane(43.7, [[u0, v - 5], [u1, v - 5], [u1, v + 6], [u0, v + 6]], [], 0.3, 1.3); pane(43.6, [[2356, 134], [2640, 124], [2640, 144], [2356, 154]], [], 0.5, 1.3);
    pane(42.6, [[2255, 452], [2640, 462], [2640, 900], [2436, 900], [2434, 640], [2424, 596], [2396, 566], [2362, 592], [2346, 640], [2338, 900], [2262, 900]], [], 2.2, 0.8); rim(40.1, [[2344, 700], [2346, 640], [2362, 592], [2396, 566], [2424, 596], [2434, 640], [2436, 700]], -12, 0.4, 1.15); pane(39.6, [[2255, 448], [2640, 458], [2640, 474], [2255, 466]], [], 3, 1.15);
  });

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
  put('lampChandelier', A[0], A[2], 0.3, 0.5, 2.0); c.slack(A, [A[0], 1.97, A[2]], 0, 0.06); c.slack(A, [-16.1, 2.6, 2.4], 0.5, 0.05); drop(B, -5.6, 0.075); c.slack(B, [-7.9, -1.6, -0.2], 1.1, 0.06); drop(C, 1.2, 0.09); c.slack(C, [4.75, 3.4, 15.2], 1.0, 0.08); for (const [p, y, r] of [[C, 1.2, 0.2], [D, 0.9, 0.24]]) c.iron.add(new T.TorusGeometry(r, r * 0.22, 6, 14, 4.4), [0x3a2c22, 0x6a5846], { p: [p[0], y - r, p[2]], r: [0, -PI / 4, 2.4] }); drop(D, 0.9, 0.09); c.slack(D, [20.1, 1.6, -5.9], 0.8, 0.08);
  c.slack([A[0] + 0.7, 1.4, A[2] - 0.3], [-8.0, -1.2, 0.0], 1.7, 0.08); c.slack(at.far(0, 962, 16), at.far(350, 1000, 13.4), 0.3, 0.08); c.slack(at.far(365, 995, 13.4), [-5.6, -0.8, -13.5], 2.2, 0.08); c.slack([C[0], C[1] + 0.6, C[2]], [5.6, 7.6, 15.2], 0.3, 0.08);
  for (const [x, z] of [[-9.6, -27]]) c.slack([x, 0.6, z], [x, -7, z], 0, 0.1); c.corona(-13.75, -24.75, 6.6, 0.4, 1.4);
  // broken masonry close by, at the left
  only(() => { for (const [u0, v0, u1, v1, Z, q] of [[-60, 980, 48, 1100, 9.6, 0.1], [-60, 1040, 92, 1165, 9.2, 0.05], [-60, 1160, 60, 1262, 9, 0], [50, 1150, 118, 1220, 9.1, 0.1], [-60, 1195, 140, 1340, 8.6, 0.08], [-60, 1330, 100, 1500, 8.4, 0], [70, 1290, 232, 1390, 8.5, 0.12], [90, 1380, 250, 1520, 8.2, 0], [205, 1318, 300, 1400, 8.8, 0.2], [230, 1365, 335, 1500, 8.4, 0.15]]) { const p = at.far((u0 + u1) / 2, (v0 + v1) / 2, Z), m = Z / at.f; rough(p[0], p[1], p[2], (u1 - u0) * m * 1.04, (v1 - v0) * m * 1.06, 1.0, R(1.7, 2.2), -PI / 4 + q); } });

  /* ---------- the south end ---------- */
  put('hallSpindlePier', 5.05, 15.85, -PI / 4, 0.96); for (const [x, z] of [[4.4, 15.2], [5.5, 16.3]]) solid(x, z, 0.95); wall([6.3, 17.2], [6.3, 26.5], 7.4, 1); bulk(7.3, 8.6, 21.9, 1.6, 2.4, 9.4, 1.1); { const p = at.far(2444, 940, 17); put('hallSconce', p[0], p[2], -PI / 4, 0.9, p[1]); }
  { const x = 4.25, z = 18.2; block(x, 0.55, z, 1.3, 1.1, 4.2, 0.95, 0, 0.9, 3); block(x, 1.14, z, 1.6, 0.16, 4.5, 1.2); for (const q of [-1.7, -0.6, 0.6, 1.7]) solid(x, z + q, 0.85); hang('b', x - 0.72, z - 1.1, -PI / 2, 0.95, 1.22); hang('c', x - 0.72, z + 0.9, -PI / 2, 0.9, 1.22); for (let i = 0; i < 9; i++) candle(x + R(-0.45, 0.45), z - 1.9 + i * 0.45, 1.22, R(0.16, 0.5), R(0.06, 0.1)); }
  for (const z of [19.2, 21.8, 24.4]) { ext([[-1.1, 0], [1.1, 0], [1.1, 4.8], [0, 6.2], [-1.1, 4.8]], [arch(0, 0.72, 0.5, 3.6, 0.5)], 5.95, z, -PI / 2, 0.3, 1.2, 0); ext([[-0.8, 0.3], [0.8, 0.3], [0.8, 5], [-0.8, 5]], [], 6.0, z, -PI / 2, 0.06, 0.4, 0); put('hallSoulSaint', 5.3, z, -PI / 2, 0.72, 0.5); solid(5.3, z, 0.6); }
  put('hallRack', -3.4, 26.4, PI - 0.5, 1.1); solid(-3.4, 26.4, 1.1); put('hallSpindleSpool', 2.6, 25.8, 0.9, 0.8); solid(2.6, 25.8, 1.5); put('hallBarrel', -4.4, 20.2, 0, 1); solid(-4.4, 20.2, 0.6); c.crowd(-4.2, 22.6, 3, 0.8);

  /* ---------- iron ---------- */
  for (const [x, z, y, h, turn] of [[4.56, -4.99 + 0.7, 0, 3.0, 0], [3.28, 13.71, 0, 2.73, 0.5], [-3.05, -25.4, UP, 3.6, 0.2], [4.35, -34.6, UP, 3.6, 0.1], [36.2, 0.97, UP, 3.2, 0.4], [50, 4.4, DAIS, 3.2, 0], [50, -6.9, DAIS, 3.2, 0.4]]) { put('lampCandelabra', x, z, turn, h / 2.95, y); solid(x, z, 0.4); }

  painted_wax(c, { at, candle, hang, pool, glow });
  rooms(c, { block, candle, hang, pool, glow, wall, rail });

  /* ---------- far off ---------- */
  // the tower of candles, and the arch that leans on it
  { const Z = 78, foot = at.far(1494, 452, Z), top = at.far(1496, 53, Z), k = (top[1] - foot[1]) / 42, X = Math.SQRT1_2, on = (x, y, d = 0) => [foot[0] + (x - d) * k * X, foot[1] + y * k, foot[2] + (x + d) * k * X]; put('hallSpindleTower', foot[0], foot[2], -PI / 4, k, foot[1]);
    for (const [x, y, w, h] of [[0, 4, 9.6, 7.4], [0, 17, 7.6, 8], [-14.9, 1.6, 3, 5]]) { const p = on(x, y); (c.lit ??= new Kit()).add(cyl(w / 2 * k, w / 2 * k, h * k, 8), [0x6a3a16, 0x22140a], { p }); }
    for (const [x, y] of cr([352, 512], [362, 516], [392, 518], [415, 520], [443, 520], [465, 518], [492, 518], [520, 512], [320, 702], [334, 700], [428, 704], [442, 704], [456, 704], [360, 782], [398, 784], [437, 790], [326, 970], [343, 974], [367, 974], [270, 958], [548, 660], [556, 655], [598, 636])) far_flame(c, at.far(x, y, Z - 6 * k), 0.17);
    for (const [u, v, h] of [[1422, 456, 46], [1440, 458, 92], [1462, 460, 66], [1500, 466, 74], [1524, 466, 40]]) { const p = at.far(u, v, Z - 8.3 * k); hang('b', p[0], p[2], -PI / 4, h * Z / at.f, p[1]); } }
  { const Z = 150, f = at.far(1192, 420, Z), t = at.far(1188, 200, Z); put('hallKeep', f[0], f[2], 0.3, (t[1] - f[1]) / 42, f[1]); }
  { const p = at.far(228, 900, 46), b = (q, k, s) => boulder(c, ...q, k, s); b(p, 1.35, 3); b(at.far(168, 842, 44), 0.25, 1); b(at.far(290, 918, 44), 0.22, 2); b(at.far(268, 1125, 40), 0.3, 4); }
  heaven(c, at, views);
  for (const [u, v, w, h, a, seed, Z, k] of [[1250, 440, 900, 200, 1.1, 1.3, 140, 1.5], [640, 380, 700, 160, 0.7, 4.1, 130, 1], [1760, 460, 700, 220, 0.8, 7.7, 120, 1.2], [2480, 420, 500, 260, 0.8, 2.2, 120, 1.1], [1300, 640, 700, 260, 0.9, 5.5, 62, 1.1], [300, 960, 700, 520, 0.9, 9.1, 60, 1.25], [620, 1260, 760, 420, 0.95, 3.4, 40, 1.05], [2150, 800, 700, 360, 0.8, 6.3, 60, 1.05], [1640, 560, 420, 240, 0.7, 8.2, 58, 1.0], [1420, 1430, 260, 200, 0.7, 1.9, 34, 1], [1480, 620, 520, 200, 1.7, 6.6, 66, 0.9], [1330, 560, 240, 180, 1.5, 2.6, 68, 0.9], [1700, 560, 360, 220, 1.5, 4.6, 55, 0.85], [1190, 380, 300, 130, 1.6, 8.6, 140, 0.9], [1010, 190, 120, 130, 0.6, 3.3, 40, 0.9], [170, 180, 130, 160, 0.6, 5.7, 34, 0.9], [1330, 590, 90, 160, 0.8, 7.1, 34, 1]]) cloud(c, at, u, v, w, h, a * 0.5, seed, Z, k * 0.8);

  mesh(views); if (c.lit) { const m = new T.MeshBasicMaterial({ vertexColors: true }), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose()); }
}
const far_flame = (c, [x, y, z], s) => { c.w.wicks ??= []; c.w.wicks.push([x, y, z, s]); c.w.halos.push([x, y, z, s * 3.6, 0xffa850]); };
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
  row(UP + 1.18, [[842, 460, 486, 10], [870, 457, 479, 9], [510, 496, 523, 10], [523, 508, 526, 9], [1684, 445, 467, 9], [1699, 440, 453, 8], [1716, 430, 447, 8], [1727, 460, 480, 8], [1751, 457, 479, 8], [1740, 462, 480, 8], [2232, 483, 504, 9], [2247, 488, 506, 9], [2262, 470, 492, 9]]);
  candle(26.2, 2.9, UP + 1.24, 0.5, 0.1); row(0.9, [[893, 573, 599, 10], [907, 578, 601, 9], [622, 622, 642, 9]]);
  // on the cornices, the pedestals, the altar
  row(9.98, [[108, 253, 279, 11], [133, 248, 278, 12], [155, 233, 275, 13], [183, 257, 277, 11], [201, 260, 278, 10], [220, 248, 277, 12]]); for (const [u, v0, w] of [[957, 230, 9], [973, 226, 10], [990, 233, 9], [1003, 239, 8], [1012, 240, 8]]) { const p = at.onZ(u, 256, -25.1), k = at.metre(p[0], p[2], p[1]); candle(p[0], p[2], p[1], (256 - v0) * k - 0.08, (w * k) / 2); }
  for (const [u, v0, v1, w] of [[1793, 387, 411, 10], [1808, 390, 413, 10], [1820, 378, 413, 11], [1840, 398, 419, 9], [1860, 402, 421, 9], [1868, 404, 421, 9], [1878, 402, 421, 9], [1891, 398, 421, 10], [1902, 400, 420, 9], [1914, 406, 420, 8], [1927, 398, 419, 9], [1938, 402, 418, 8], [1772, 384, 408, 9], [1782, 396, 410, 8], [1829, 392, 414, 9], [1850, 396, 415, 9]]) { const p = at.onX(u, v1, 37.5), k = at.metre(p[0], p[2], p[1]); candle(p[0], p[2], p[1], (v1 - v0) * k - 0.06, (w * k) / 2); }
  row(4.2, [[2140, 428, 454, 11], [2152, 440, 456, 9], [2166, 434, 457, 9], [2180, 436, 459, 9], [2195, 438, 460, 9], [2206, 436, 461, 9], [2238, 432, 461, 10], [2252, 436, 461, 9], [2264, 438, 460, 9], [2288, 420, 455, 10], [2298, 432, 455, 10], [2310, 428, 454, 9], [2320, 430, 454, 8]]);
  row(DAIS + 1.42, [[2018, 368, 398, 5], [2032, 362, 396, 5], [2084, 368, 400, 5], [2094, 372, 402, 5]]); candle(43.8, -2.4, DAIS + 3.18, 0.22, 0.05);
  row(DAIS, [[2372, 396, 420, 10], [2405, 430, 447, 10], [2418, 432, 447, 9]]); { const L = [[1752, 188], [1782, 172], [2505, 130]]; for (const [u, v] of L) { const p = at.onX(u, v + 14, 39.3); candle(p[0], p[2], p[1], 0.4, 0.14); } }
  // wax that hangs: [how, column, row of the edge, its height, how long, which way it faces]
  for (const [kind, u, v, y, long, yaw] of [['a', 175, 652, 1.9, 3.6, 0], ['b', 140, 650, 1.9, 1.9, 0], ['a', 330, 625, 1.9, 3.1, 0], ['b', 300, 624, 1.9, 1.6, 0], ['a', 495, 612, 1.9, 3.0, 0], ['b', 460, 614, 1.9, 1.5, 0], ['b', 170, 284, 9.95, 2.5, 0], ['d', 200, 284, 9.95, 2.2, 0], ['b', 985, 520, 1.9, 1.6, 0], ['b', 1037, 503, 1.9, 1.9, 0], ['b', 1146, 482, 1.9, 2.1, 0],
    ['a', 655, 730, 0.9, 3.2, -PI / 2], ['b', 640, 700, 1.0, 2.0, -PI / 2], ['b', 850, 946, 1.1, 1.8, -PI / 2], ['b', 905, 990, 0.9, 1.6, -1.2], ['b', 1108, 1080, -0.05, 1.9, -0.35], ['e', 1080, 1004, 1.15, 0.5, -0.35], ['a', 1300, 1105, 0.4, 3.6, -PI / 2], ['b', 1255, 1068, 0.4, 2.2, -PI / 2], ['b', 1335, 1130, 0.3, 1.8, -PI / 2], ['b', 930, 1040, -0.05, 1.3, -PI / 2], ['e', 1885, 1345, 1.15, 0.9, -PI / 2], ['e', 1955, 1390, 1.15, 0.9, -PI / 2], ['b', 1830, 1420, 0, 1, -PI / 2],
    ['b', 1495, 638, 1.15, 1.3, -0.2], ['e', 1605, 592, 1.15, 0.8, -0.2], ['e', 1734, 822, 1.15, 0.7, -PI / 2], ['a', 1870, 690, 0.4, 2.9, 0], ['b', 1840, 700, 0.4, 1.8, 0], ['b', 1785, 740, 0, 1.6, 0], ['a', 2130, 574, 1.8, 3.6, -0.4], ['b', 2100, 574, 1.8, 2.0, -0.6], ['b', 2170, 572, 1.8, 2.2, 0], ['a', 2240, 540, 1.8, 2.7, 0], ['b', 1665, 480, 2.0, 2.4, -0.8],
     ['b', 2165, 460, 4.15, 1.4, -PI / 2], ['b', 2205, 463, 4.15, 1.0, -PI / 2], ['a', 2305, 458, 4.15, 2.4, 0]]) { const o = v > 440 && v < 1200 ? 0.28 : 0.1, [x, z] = at.floor(u, v, y + o); hang(kind, x, z, yaw, long * 1.15, y + o); }
  drift(c, at, -5.56, [480, 780, 700, 1220]); trickles(c);
  for (const [kind, u, v, long] of [['b', 1840, 420, 1.2], ['b', 1888, 421, 1.6], ['b', 1925, 421, 1.3], ['b', 1795, 418, 0.9]]) { const p = at.onX(u, v, 36.95); hang(kind, p[0], p[2], -PI / 2, long, p[1]); }
  // on the tower, at the top of the picture, and on the arcade beside it
  { const p = at.onZ(985, 257, -24.4); hang('b', p[0], p[2], 0, 2, p[1]); }
  for (const [u, v, long] of [[470, -10, 1.9], [500, -12, 1.2], [760, -6, 1.7], [735, -8, 0.9]]) { const p = at.onZ(u, v, -24.55); hang('b', p[0], p[2], 0, long, p[1]); }
  runoff(c, at, 0, [-8.5, -7, 26, 26], RUNS); runoff(c, at, UP, [25, -13, 14, 21], HIGH);
  // the warm light on the piers behind them
  for (const [x, y, z, s] of [[-6, 3.6, -22.4, 1.9], [-3.4, 4.6, -23.6, 1.9], [4, 3.6, -23.2, 1.9], [6.4, 4.2, -23.4, 1.6], [-3.2, 7.4, -23.4, 1], [3.4, 5, -27, 1.6], [2.6, 3.6, -44, 1.2], [3, 5.6, -46, 0.9], [36.2, 5.6, -9, 2], [36.2, 5.6, -6.4, 2], [36.2, 7.4, -7.6, 0.8], [36.2, 5.6, 3, 2], [36.2, 5.6, 5.6, 2], [36.2, 7.4, 4.4, 0.8], [38.4, 6.4, -4.4, 1.8], [38.4, 6.4, 1.6, 1.8], [38, 9.6, -4.6, 1.2], [38, 9.6, 1.8, 1.2], [54, 7, -6, 1.8], [54.4, 9.5, -6, 1.3], [35, 2.6, -8, 0.8], [35, 2.6, 4, 0.8], [34, 2.6, -2, 0.7], [47, 13, -1, 1.6], [43, 14.4, -1, 1], [51, 12, -4, 1.2], [44, 6, -5, 1], [50, 6, -5.4, 1.2], [53, 5, -4, 1.2], [60.6, 7.4, -4, 2.2], [59.8, 5.6, -4, 1.4], [3.4, 1.6, 15.4, 0.4], [4, 5, -26, 1.2], [4, 7.5, -27.5, 0.9], [-4, 7, -23.6, 0.8], [5.4, 6.6, -23.4, 0.8], [0.5, 2.6, -26, 0.8], [30, 3, -8, 0.7], [30, 3, 4, 0.7]]) glow(x, y, z, s);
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
  put('hallLotus', 50.4, 2.7, 0, 0.8, DAIS); solid(50.4, 2.7, 1.4); for (const [x, z, n] of [[53, -6, 3], [53, 3.6, 3], [43, 4.2, 2], [42.6, -6.6, 2]]) c.crowd(x, z, n, 0.85, DAIS);
  glow(48, 9, -1.25, 1.6); glow(-0.6, 3.6, -42, 1.6); glow(-2, 5, -46, 1.4); glow(2.4, 1.8, 24.6, 1.2);
  for (const z of [-9, 6.4]) { rail([41.6, z], [48, z], DAIS); rail([48, z], [54.6, z], DAIS); if (z < 0) { put('hallColumn', 48, z, 0, 0.86, DAIS); solid(48, z, 1); } }
  void block; void candle; void hang; void pool; void R;
}

/* ---------- plain stone made here ---------- */
// Blocks and cut-out walls in the stone of the floor, which takes the light of the candles. tone: how pale
function mason(c, at) {
  let hue = [1, 0.97, 0.92], pos, nor, uv, col, ix; let off = 0; const sets = [0, 1, 2, 3].map(() => ({ pos: [], nor: [], uv: [], col: [], ix: [] })), use = (i) => ({ pos, nor, uv, col, ix } = sets[i + off]), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
  const put = (g, x, y, z, tone, yaw, pitch = 0, riser = 1, tile = 8) => {
    const P = g.attributes.position, N = g.attributes.normal, n0 = pos.length / 3, a = c.R(1), b = c.R(1); M.compose(v.set(x, y + c.base, z).clone(), Q.setFromEuler(E.set(pitch, yaw, 0, 'YXZ')), one);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = [N.getX(i), N.getY(i), N.getZ(i)], [s, t] = abs(n[1]) > 0.5 ? [v.x, v.z] : abs(n[0]) > 0.5 ? [v.z, v.y] : [v.x, v.y]; uv.push(s / tile + a, t / tile + b); v.applyMatrix4(M); pos.push(v.x, v.y, v.z); v.set(...n).applyQuaternion(Q); nor.push(v.x, v.y, v.z); const q = abs(n[1]) > 0.5 ? tone : tone * riser; col.push(q * hue[0], q * hue[1], q * hue[2]); }
    if (g.index) for (const i of g.index.array) ix.push(n0 + i); else for (let i = 0; i < P.count; i++) ix.push(n0 + i); g.dispose();
  };
  use(0);
  const own = {
    block: (x, y, z, w, h, d, tone = 1, yaw = 0, riser = 1, tile = 8) => put(box(w, h, d), x, y, z, tone, yaw, 0, riser, tile), slope: (x, y, z, w, h, d, a, tone = 1, yaw = 0) => put(box(w, h, d), x, y, z, tone, yaw, -a, 0.8),
    // an outline [[along, up], ...] with holes in it, `deep` thick, standing on (x, y, z)
    ext(V, holes, x, z, yaw, deep, tone = 1, y = 0) { use(1); const s = new T.Shape(V.map((p) => new T.Vector2(...p))); for (const h of holes) s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p)))); put(new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false }), x, y, z, tone, yaw, 0, 1, 7); use(0); },
    // the same from its outline in the painting, upright at a distance Z ahead of the painter, `deep` towards them
    pane(Z, V, holes, deep, tone = 1) { const [x, , z] = at.far(1288, 700, Z), on = ([u, v]) => { const p = at.far(u, v, Z); return [((p[0] - x) + (p[2] - z)) * Math.SQRT1_2, p[1]]; }; hue = [0.7, 0.8, 0.95]; own.ext(V.map(on), holes.map((h) => h.map(on)), x, z, -PI / 4, deep, tone * 1.6); hue = [1, 0.97, 0.92]; },
    only(fn) { off = 2; use(0); fn(); off = 0; use(0); }, // what only the painter sees: gone when somebody walks here
    rim(Z, L, w, deep, tone = 1.2) { const N = L.map((p, i) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + ((b[1] - a[1]) / l) * w, p[1] - ((b[0] - a[0]) / l) * w]; }); own.pane(Z, [...L, ...N.reverse()], [], deep, tone); },
    rough(x, y, z, w, h, d, tone, yaw) { const g = new T.BoxGeometry(w, h, d, 4, 4, 3), P = g.attributes.position, sd = c.R(99), n = (a, b, e) => { const k = sin(a * 12.99 + b * 78.23 + e * 37.72 + sd) * 43758.5; return k - Math.floor(k) - 0.5; }; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), a = X / w * 2, b = Y / h * 2, e = Z / d * 2, l = max(abs(a), abs(b)) > 0.99 ? 1 - 0.09 * max(0, abs(a) + abs(b) + abs(e) - 1.5) : 1, r = 0.05 * min(w, h); P.setXYZ(i, X * l + n(X, Y, Z) * r * 1.6, Y * l + n(Y, Z, X) * r * 1.6, Z * l + n(Z, X, Y) * r * 1.6); } g.computeVertexNormals(); put(g, x, y, z, tone, yaw, 0, 1, 5); },
    bulk(x, y, z, w, h, d, tone) { use(1); put(box(w, h, d), x, y - c.base, z, tone, 0, 0, 1, 7); use(0); },
    curl(u, v, Z, r) { const [x, y, z] = at.far(u, v, Z), q = r * at.metre(x, z, y); for (const [k, l, t] of [[1, 0.9, 0.8], [0.72, 1.0, 1.1], [0.4, 1.12, 0.8]]) put(cyl(q * k, q * k, l, 16).rotateX(PI / 2), x, y, z, t, -PI / 4); },
    mesh(views) { for (const [i, make] of [[0, plain], [1, ashlar], [2, plain], [3, ashlar]]) { use(i); if (!ix.length) continue; const g = new T.BufferGeometry(), k = make(); for (const [n, A] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(n, new T.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, k); m.receiveShadow = m.castShadow = true; m.name = 'masonry'; c.w.g.add(m); if (i > 1) views.push((on) => { m.visible = on > 0; }); c.w.g.addEventListener('removed', () => { k.map.dispose(); k.normalMap?.dispose(); k.dispose(); }); } },
  };
  return own;
}
// Four ribs that cross over a square, and the cells between them
function vault(c, x0, x1, z0, z1, y, h) {
  const nx = 16, nz = 12, pos = [], nor = [], uv = [], ix = [], X0 = (x0 + x1) / 2, Z0 = (z0 + z1) / 2, H = (x, z) => { const a = (x - X0) / ((x1 - x0) / 2), b = (z - Z0) / ((z1 - z0) / 2); return y + h * max(sqrt(max(0, 1 - a * a)), sqrt(max(0, 1 - b * b))); };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, e = 0.05; pos.push(x, H(x, z), z); const n = new T.Vector3((H(x + e, z) - H(x - e, z)) / 2 / e, -1, (H(x, z + e) - H(x, z - e)) / 2 / e).normalize(); nor.push(n.x, n.y, n.z); uv.push(i / 4, j / 12); if (i && j) { const q = i * (nz + 1) + j, p = q - nz - 1; ix.push(p - 1, q, p, p - 1, q - 1, q); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); c.kit.add(g, [0x5e5648, 0x948874], { tex: ['ashlar', 1], two: true });
  for (const s of SIDES) { const P = Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = x0 + (x1 - x0) * t, z = s > 0 ? z0 + (z1 - z0) * t : z1 - (z1 - z0) * t; return new T.Vector3(x, H(x, z) - 0.12, z); }); c.kit.add(new T.TubeGeometry(new T.CatmullRomCurve3(P), 24, 0.24, 6), [0x6e6454, 0xa09480], { tex: ['vein', 2] }); }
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
// The floor as it is painted: courses of worn flags close in tone, thin joints, a crack here and there
function flagstones(c) {
  const S = 2048, M = S / TILE, k = paint(S), Q = rng(2206), rows = []; k.fillStyle = '#5e544a'; k.fillRect(0, 0, S, S); for (let y = 0; y < S; ) { let h = M * Q(0.8, 1.3); if (S - y - h < M * 0.7) h = S - y; rows.push([y, h]); y += h; }
  const wob = (x, y) => (sin((x / S) * TAU * 3 + y * 0.02) + sin((x / S) * TAU * 8 + y * 0.05) * 0.6) * 0.035 * M * (y > 1 && y < S - 1 ? 1 : 0), line = (P, close) => { k.beginPath(); P.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); if (close) k.closePath(); };
  for (const [y, h] of rows) { const cuts = []; let x = 0; while (x < S) { let w = M * Q(0.75, 1.5); if (S - x - w < M * 0.7) w = S - x; cuts.push([x, w, Q(-0.07, 0.07) * M]); x += w; } const shift = Q(S);
    cuts.forEach(([x0, w, lean], i) => { const l2 = cuts[(i + 1) % cuts.length][2], t = Q(0.86, 1.1), hue = Q(-5, 6), seed = (Q() * 1e6) | 0; for (const u of [-S, 0]) { const X = x0 + shift + u, D = rng(seed); if (X > S || X + w < 0) continue; const j = 1.5, P = []; const side = (a, b, n) => { for (let e = 0; e < n; e++) { const f = e / n; P.push([a[0] + (b[0] - a[0]) * f + D(-1.6, 1.6), a[1] + (b[1] - a[1]) * f + D(-1.6, 1.6)]); } }, A = [X + lean + j, y + wob(X, y) + j], B = [X + w + l2 - j, y + wob(X + w, y) + j], C = [X + w - l2 - j, y + h + wob(X + w, y + h) - j], E = [X - lean + j, y + h + wob(X, y + h) - j]; side(A, B, 6); side(B, C, 5); side(C, E, 6); side(E, A, 5);
      line(P, 1); k.fillStyle = `rgb(${(156 * t + hue) | 0},${(143 * t + hue * 0.8) | 0},${(126 * t) | 0})`; k.fill(); k.save(); k.clip(); k.lineWidth = 7; k.strokeStyle = 'rgba(28,21,17,.17)'; k.stroke(); k.lineWidth = 3.4; k.strokeStyle = `rgba(206,188,160,${D(0.08, 0.2)})`; k.stroke();
      if (D() < 0.4) { let a = P[(D() * 22) | 0], b = P[(D() * 22) | 0]; const L = [a]; for (let e = 1; e < 7; e++) L.push([a[0] + ((b[0] - a[0]) * e) / 7 + D(-7, 7), a[1] + ((b[1] - a[1]) * e) / 7 + D(-7, 7)]); L.push(b); line(L); k.lineWidth = D(1.4, 2.8); k.strokeStyle = 'rgba(24,18,14,.75)'; k.stroke(); k.translate(1.5, 1.5); k.lineWidth = 1; k.strokeStyle = 'rgba(210,192,164,.2)'; k.stroke(); k.translate(-1.5, -1.5); }
      if (D() < 0.5) { const [a, b] = P[(D() * 22) | 0]; k.beginPath(); for (let e = 0; e < 7; e++) k.lineTo(a + cos((e / 7) * TAU) * D(4, 15), b + sin((e / 7) * TAU) * D(4, 15)); k.closePath(); k.fillStyle = 'rgba(34,27,22,.7)'; k.fill(); }
      k.restore(); } }); }
  smudge(k, Q, S, 170); grit(k, Q, S, 120000); const m = lit(stone(k, 1.25), 'hall flags'); m.roughness = 0.72; c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); }); return m;
}
// worked stone without a joint in it, eight metres a sheet
function plain() {
  const S = 1024, k = paint(S), Q = rng(8841); k.fillStyle = '#77736e'; k.fillRect(0, 0, S, S); smudge(k, Q, S, 90);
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
  const m = lit(stone(k, 1.8, true), 'hall rings'); m.color.setRGB(2.15, 1.98, 1.74); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
  return (x, z, r, y = 0) => { const o = new T.Mesh(new T.PlaneGeometry(2 * r * M, 2 * r * M).rotateX(-PI / 2), m); o.position.set(x, y + 0.022, z); o.rotation.y = c.R(TAU); o.receiveShadow = true; o.renderOrder = -1; c.w.g.add(o); };
}
// What lies below the walks is painted cold and dark: the same models, their stone tinted
function tinted(c) {
  let flags;
  // and the mist takes them, the deeper and the further off the more
  const made = new Map(), dye = (m, rgb, mist) => { const id = m.uuid + rgb + mist; if (!made.has(id)) { const q = m.clone(); q.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); if (!mist) return;
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vVeil;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q;
      #endif
      vVeil = (modelMatrix * q).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vVeil;\nvoid main() {').replace('#include <opaque_fragment>', `#include <opaque_fragment>
      { float deep = smoothstep(-1., -24., vVeil.y), off = dot(vVeil.xz, vec2(.7071, -.7071)); deep = max(max(deep * .97, smoothstep(34., 78., off) * .66), smoothstep(85., 130., off) * .9); float sunk = smoothstep(38., 52., off) * smoothstep(2., -6.5, vVeil.y); deep = max(deep, sunk); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(.026, .036, .056), vec3(.07, .094, .135), max(sunk, smoothstep(-4., -24., vVeil.y))), deep); }`); };
    const key = m.customProgramCacheKey(); q.customProgramCacheKey = () => key + (mist ? 'veil' : ''); q.color.multiply(new T.Color(...rgb)); made.set(id, q); } return made.get(id); };
  const DYES = [[/^hall(Edge|SpindleUnder)/, [0.6, 0.66, 0.74], 1], [/^hallSpindle(Gate|Arcade|Shrine)/, [0.72, 0.85, 1.06], 0], [/^hall(SpindleTower|Turret|Spire|Keep)/, [0.62, 0.74, 0.94], 1], [/^hall(Rail|Post)/, [0.7, 0.68, 0.66], 0], [/^hallSpindlePier/, [0.6, 0.62, 0.64], 0], [new RegExp(`^(${Object.values(DRIP).map((d) => d[0]).join('|')})`), [0.56, 0.6, 0.74], 0], [/^hallAltar/, [0.8, 0.7, 0.6], 0], [/^masonry/, [1, 1, 1], 1]];
  c.w.g.addEventListener('childadded', ({ child }) => { child.traverse((o) => { if (o.isMesh && o.material === paving()) o.material = flags ??= flagstones(c); }); const t = DYES.find(([n]) => n.test(child.name)) ?? (child.isMesh && !child.name && child.material.isMeshStandardMaterial ? [0, [1, 1, 1], 1] : null); if (t) child.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) o.material = dye(o.material, t[1], t[2]); }); });
  c.w.g.addEventListener('removed', () => { for (const m of made.values()) m.dispose(); });
}

/* ---------- rope and wax ---------- */
// A laid rope through these points. With burns it is only what glows in it: [where, how far to either side, how hot]
let hemp;
function twine(points, r, burns) {
  hemp ??= Object.assign(new T.MeshStandardMaterial({ color: 0x86705c, roughness: 0.9, vertexColors: true }), { userData: { keep: true } });
  const C = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), false, 'centripetal'), L = C.getLength(), m = Math.ceil(L * 14), n = 8, pos = [], col = [], ix = [], p = new T.Vector3(), t = new T.Vector3(), up = new T.Vector3(0.01, 1, 0.02).normalize(), side = new T.Vector3(), top = new T.Vector3();
  for (let i = 0; i <= m; i++) { C.getPointAt(i / m, p); C.getTangentAt(i / m, t); side.crossVectors(t, abs(t.y) > 0.9 ? X : up).normalize(); top.crossVectors(side, t); const s = (i / m) * L, heat = burns ? burns.reduce((a, [w, d, k]) => max(a, k * clamp(1 - abs(i / m - w) / d) ** 0.8), 0) : 1; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, f = abs(sin(1.5 * a - s * 14)), q = r * (0.78 + 0.28 * f ** 0.6), h = 0.3 + 0.95 * f ** 1.2; pos.push(p.x + (side.x * cos(a) + top.x * sin(a)) * q, p.y + (side.y * cos(a) + top.y * sin(a)) * q, p.z + (side.z * cos(a) + top.z * sin(a)) * q); if (burns) col.push(heat * (0.12 + 0.42 * f), heat * heat * (0.01 + 0.07 * f), heat * heat * 0.012); else col.push(h, h * 0.93, h * 0.84); if (i < m) { const j = (k + 1) % n, A = i * n; ix.push(A + k, A + n + j, A + j, A + k, A + n + k, A + n + j); } } }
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
// Old wax over the bare wall under the walk, half worn away: a sheet on the plane x, its outlines in pixels from (0, 500)
function drift(c, at, x, [u0, v0, u1, v1]) {
  const S = 1024, k = paint(S), Q = rng(77), P = [[590, 335], [625, 330], [640, 380], [645, 450], [655, 520], [640, 560], [640, 690], [630, 600], [615, 560], [600, 600], [590, 560], [575, 545], [540, 560], [520, 590], [500, 570], [485, 560], [500, 535], [540, 520], [545, 480], [555, 530], [590, 520], [605, 470], [600, 400]].map(([a, b]) => [((a - u0) / (u1 - u0)) * S, ((b + 500 - v0) / (v1 - v0)) * S]);
  k.clearRect(0, 0, S, S); const shape = () => { k.beginPath(); P.forEach(([a, b], i) => { const [e, f] = P[(i + 1) % P.length]; if (!i) k.moveTo(a, b); k.quadraticCurveTo(a, b, (a + e) / 2, (b + f) / 2); }); k.closePath(); }; k.filter = 'blur(10px)'; shape(); k.fillStyle = 'rgba(130,130,122,.5)'; k.fill(); k.filter = 'none'; k.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 260; i++) { const [a, b] = P[(Q() * P.length) | 0], w = Q(-60, 60); k.lineWidth = Q(1, 6); k.strokeStyle = Q() < 0.55 ? `rgba(206,202,186,${Q(0.1, 0.4)})` : `rgba(40,40,42,${Q(0.15, 0.5)})`; k.beginPath(); k.moveTo(a + w, b - 60); k.quadraticCurveTo(a + w + Q(-30, 30), b + 40, a + w + Q(-40, 40), b + Q(80, 220)); k.stroke(); }
  const m = lit(stone(k, 1.2, true), 'hall rings'); m.roughness = 0.5; m.side = T.DoubleSide; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => at.onX(u, v, x)), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setAttribute('normal', new T.Float32BufferAttribute([-1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0], 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
  const o = new T.Mesh(g, m); o.name = 'runoff'; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
}
// Wax that has come down the steps, tread by tread
function trickles(c) {
  const k = new Kit(), Q = rng(303), ball = new T.SphereGeometry(1, 10, 6), pat = (x, y, z, a, b, d) => k.add(ball.clone(), [0x6a665f, 0x9c978b], { p: [x, y, z], s: [a, b, d] });
  const down = (x, z, d, y0, y1, run, n, lanes) => { const h = (y1 - y0) / n, t = run / n; for (let i = 0; i < n; i++) for (const [off, wide, from, to, sway] of lanes) { if (i / n < from || i / n > to) continue; const o = off + sin(i * 0.9 + off) * sway, w = wide * Q(0.5, 1.1), s = (i + 0.5) * t; const X = x + d[0] * s + d[1] * o, Z = z + d[1] * s - d[0] * o, Y = y0 + h * (i + 1); pat(X, Y, Z, d[0] ? t * 0.55 : w, 0.035, d[0] ? w : t * 0.55); for (let j = 0; j < 3; j++) { const e = o + Q(-0.8, 0.8) * w, l = Q(0.35, 0.95) * h; pat(x + d[0] * i * t + d[1] * e, Y - l / 2, z + d[1] * i * t - d[0] * e, d[0] ? 0.05 : Q(0.05, 0.14), l / 2 + 0.03, d[0] ? Q(0.05, 0.14) : 0.05); } } };
  down(0.55, -17.85, [0, -1], 0, UP, 6.35, 10, [[-3.9, 0.55, 0.45, 1, 0.3], [-4.4, 0.35, 0.1, 0.5, 0.1], [3.9, 0.4, 0, 0.35, 0.2], [4.1, 0.4, 0.7, 1, 0.2]]); down(20.9, -0.95, [1, 0], 0, UP, 5.3, 10, [[3.2, 0.5, 0, 1, 0.25], [2.6, 0.3, 0.5, 1, 0.2]]);
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }), o = new T.Mesh(k.build(), m); o.name = 'trickles'; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose());
}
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
  c.kit.add(g, [0x4a4e54, 0xb0b4ba], { p: [x, y, z], r: [0, seed * 7, seed * 0.25], s: k * 1.05, flat: true, tex: ['worn', 1] });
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
const SKY = 'WmuKT2OHUGaMVm6JO12SXHeeaoGicYWic4WhdIWfc4SdcIKba36ZYneWVW2PQl6EKklwT2l6VGmCXnCIYHWLYHOKYXeSZHmUZXmQZ4GWa4OeaoSXeZKpf5ixepGpe5Ws1tvyi7DKd7b+hrv2kL/wmMLtncXrocbqo8fopMfmo8bjoMPgm7/bk7vUkrHQjrHLWXqMVGSGWm6NXGiBcYqob4amcoemdYikdoeidYWedISdc4Obb4GaZ3uZWnKVSGOLLkx5VWJ/X2yKYXeNb4OUZnqVaX6Wb32caYGXc4mgd5Ovc42ke5uwgpatiqG8rMDcl7nVjaG8eLn+ib3zk8DvmsPsn8Xro8fqpcjopcjnpMflosXhncDclbfRkrTTmLrZeYmkZ32RSWZ/fIqUhpi2fJGue46qeoyneYmjd4WddoWceYebdoaccIOfZX2fVXGbOFeJWWuDaX+Wmp+ogZCjc4igdYqkd5ClgZqvf42qhaC4g523o8HokKnEkqjDkqnFjafJmK/DkLnjlL7pmsLrn8Xro8fqpcnqp8npqMroqMnnpsjlpMXjnsDftNX8qsvtjaO7n7fUj7LSwcXXf5SqgpawgZSvgZKsf42ld4CWdIWbho2Zfo2dfo+od42vboy4aJPRhpWqkJyqdIadf5KqhpuuhpmxhZa1i5+/kKvIk6rPkazOia7dlajEmLTVobzUtMnpo77anb7hnsHlocTopMfpp8nqqcvqq8zqrMzprc3prM3qrM3rrc7vstL1sdHxhZOzj5uwpZywp7PHkaO6ip64iJy2iZqzipivjZirm6SvnaCupaCslJ61ip28g57GgKTVga7mnb3tjaO7i5qykabBkqW6lLLRmK/JlKvKornSo7rWprvXmrLGnLXOk7HKpL7apb/cpMLgpcTkp8fnqcrorMzprs3qsM/qsdDrstDrstHts9Pxttn+ttb2ttXzj5uzlJ6wnaO1nqq/lKfAjqTAjaO/j6K8k6O6mKS4oaq7rbHDt7XMoqzEmarHlazOlLHXl7jgosDipcDXqcPWoLXS4f7+s835qr/erMPiudDrs8jir8TcqL/Vpr3UorvUpb3Yp8HcqcTgq8fkrcrmr8zosc/qs9DrtdLrttPst9TtuNXuudfwweL4u9jyu9jxk6C2l56onqe1nq3BlavGi6jLkKnJlarFmqvDn6zBpK7Apau6n6q6prLHpLTNorfTo7vZp8LgsMzku9rp0/7+/v7+/v7+ttn+0N/+xeH+0eP7wdTrus3jtMjdr8XaqsHYprvYq8Pcrsfhscvks83ntdDpt9LquNTrutXsvNftvdjtvdftuNHol7DQutLpwdrvk6fHlpOGpa61p7jImLHNeKfckrDTm7LOoLPLpbTJq7bJsrrLwsbYtL7Tr73Urb/Yr8Tcs8rhutLmxt/s2vD2/v7+/v7+e6rjgKvUrMrowdfuxdfsw9Xov9Hjuc3gssfbpr/TsMfdtMzit8/ludHoutPqvNXrvtftwNnuwtvuxNzvyN/w0eXy8P7+0+f0zePyy+X+usfSuMbSwdTe5f7+rszlpL/apbvUqLrRq7vQsL3QtcDSusTXuMTXtsTZtsbct8rfu8/jwdXnyd7r0+fw3PD10v7+eaXZdp3NqcPgxNfrz97t0N7szNrpxdblv9Hiuc7fus/ivNHlvdPnv9XpwNfrwtntw9vuxdzvx97wyuHxzuTy1Oj03e/31+r11Oj0uM/v0NzzwNHiv9PhxNvotc7hrcXbrMHXrsDVscHVtMLVuMTXu8fZu8jbu8ncvMvfvs7hwdLkxdfnydvqzd/rzN/pvdPclJuhj6i+vNDh2OTv4urz4uvz2uTv0d/rytroxtfmxNbnxNfoxNjqxdrrxtvtx93uyN7vyuDwzOLxzuTy0eb01en12ez22Ov21+r1uM3nvdDmus3guM3euM7fs8rdscbascXZs8XYtcXYucfZvMnavsrcv8zewM7fwtDhw9LjxdXlyNjnytrpzNvqydrpwdTottX30f7+4vL2/v7+/v7+/v7+6O/13Obw1OHtz97rzNzry9zryt3sy97ty9/uzODwzeLxzuPy0OXz0uf01On11+v22ez22ez22ez2tMnftMjessfasMbZsMbYsMbYscbZs8fat8jbusncvcvdwM3ews/fxNDhxdLix9PkyNXlytfnzNnozdrpztrpzdfpytDmx7zcwM3q/v7+/v7+/v7+/v7+7fL34uvz2+bw1uPu0+Hu0eHu0OHu0OHv0OLw0eTx0uXy0uf00+j11er11+v22ez32+332+733O73r8TarcPXqb/Tp7/Sqb/Sq8HTsMTXtcjbusvdvs7fwtDgxdHhx9PiydTkytbly9fmzdjnztroz9vp0dzq0dvq0trq0tfp1dXp3eLx/v7++fr89/n79Pf67PL35e303+ny2+fx2OXw1uTw1eTw1eXx1eby1efz1uj01ur11+v21+332e742+743e/43u/43u/4rMLWp77SnrbJmbbJobjKo7nMr8PWuMrcv8/gxNLix9TkytblzNfmztnnz9rn0Nvo0dzp0t3q097r1d7s1t7s197s2d7t3ODu5Ofy7/L48vT58fT57/P46/H25u714uvz3+ny3Ojy2+fy2ufy2ejz2unz2ur02uv12+332u/42PD63PH53/H54PH54fH54fH5rsTYp73RjaO2f6vBoLLAkam9sMTYvc7hxdTkytfmztnn0Nvo0tzp093p1N7q1d7r1t/r1+Ds1+Dt2eHt2uHu2+Lu3eLv4OXx5enz6+727fH37vL37PH36vD25+715O304uv04Orz3urz3ur03er03uv13uz23+734PD43vL60vT+4PT74/P65PP65PL55PL5t8zgutDkx9/0p73Uxd7+xNj8wtXtyNjrztvr0t7r1d/s1+Ds2OHs2eHs2eLt2uLt2uLt2+Pu2+Pu3OPv3eTv3+Xw4Obx4+jy5urz6e316+/27PD26/D26e/26O/15u715O314uz04uz04ez14e314e324u/35PD45/P57ff7/v7+7vj86vb76PX65/T65/T6vNHlw9jr2+3+4P7+l516xd/+zN711OHy2eTx3OXw3ebw3ubw3ubv3+bv3+bv3+bv3+bv3+bw3+bw4Obw4efx4ufx4+jy5erz5+v06e316u/26+/26vD26e/26O/25+725u715e715O715O725O725e/35vD36PL46/T68vj7/v7+8/n87vf76/b76vX66fX6us/lu9HlutHkpMnphZmbxd3+1OT44+z35u325u315uz05uzz5evz5Ory5Ory4+ny4+ny4+nx4+ny4+ny5Ony5Ony5erz5uv06Oz06e716u/26u/26vD26vD26e/26O/25+/25+/25u/25u/25vD35/H36PL46vP57fX68ff79Pn88fj77/f77fb77Pb76/X6t8zjtMriqcDchKHNobbMxNXq3uj1/v7+9ff68vX57/P47vL37PD26u/16e706O305+zz5+zz5uvz5uvz5uvz5+z05+z06O306e316u716u/26u/26vD26vD26vD26fD26fD26PD26PD36PD36PH36fL46vP47PT57fX67/b68ff78Pf77/f77vb77fb77fb7uMzjtcrhsMXfqb/bt8jdzNrq5Ov0/v7+/v7+/v7++Pn79ff68/X58PP37vL37PD26+/16u716e716e306e306e306e716e716u716u/26+/26/D26/D26/D26vD36vD36vH36fH36fH36fH36vL46vL46/P57PT57vX67/b68Pf68Pf77/f77vf77vb77vb7u87jus3jucziuszixNPl09/s5u30/v7+/v7+/v7+/v7+/v7++fr79ff68vX58PP47vL37fH27PD26+/26+/16+/16+/16+/26+/26/D26/D26/D26/D36/H36/H36/H36/H36/H36/L36/L46/L47PP47PT57fT57vX67/b67/b67/f67/f77/f77/f77/b7vtDlv9HlwNHlw9Pmy9np1uHu5Ov08/b5/v7+/f39/v7+/v7+/v7++vv89vj69Pb58fT48PP37vL37fH27fD27PD27PD27PD27PD27PD27PH37PH37PH37PH37PH37PH37PL36/L47PL47PL47PP47PP57fT57vX57vX67/b67/b67/b67/f67/f77/f77/f7wtPmwtPmxNXnyNfoztzr1+Lu4erz7fL39/n7/Pz9/v7+/v7+/v7+/v7++vv89/j79Pb58vX48PP47/L37vL37vH37fH37fH37fH37fH37PH37PH37PH37PH37PL37PL37PL47PL47PP47PP47fP47fT57vT57vX57vX67/b67/b67/b68Pb68Pf77/f77/f7xNXnxdbnx9foytnpz93r1eHu3ejx6O/29/n7/v7+/v7+/v7+/v7+/v7+/v7++fr89vj69Pb58vX48PP47/P47/L37vL37vH37fH37fH37fH37fH37fL37fL37fL37fL47fL47fP47fP47fP47fT57vT57vX57vX57/X67/b67/b68Pb68Pf68Pf78Pf78Pf7xtbox9foyNjpy9rqztzr0uDt1+Tv4Orz/v7+/v7+/v7+/v7+/v7+/v7+/v7++vv89/n79ff68/X58vT48PP47/P47/L37vL37vL37vL37fL37fL37fL37fL37fL47fL47fP47fP47fP47fT57vT57vT57vX57/X57/X67/b67/b68Pb68Pf68Pf68Pf78Pf7x9foyNjpydnpy9rqzNzrzd3rzN3rxNnp/v7+/v7+/v7+/v7+/v7+/v7+/v7++/v8+Pn79vf69Pb58vX58fT48PP47/P47/L37vL37vL37vL37vL37fL37fL47fL47fP47fP47fP47vP47vT57vT57vT57/X57/X67/b67/b68Pb68Pb68Pf68Pf68Pf78Pf7yNjpyNjpydnpytrqy9vqy9vqydrpw9Xnytvs/v7+/v7+/v7+/v7+/v7+/v7++/v8+Pn79vj69Pb58/X58fT48PP47/P47/L47vL37vL37vL37vL37vL47vL47fL47fP47vP47vP47vP47vT57vT57vT57/X57/X67/b67/b68Pb68Pb68Pf68Pf68Pf78Pf7';
function heaven(c, at, views) {
  const W = 48, H = 27, raw = Uint8Array.from(atob(SKY), (q) => q.charCodeAt(0)), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H), off = 190, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex }, on: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform float on; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=(u*1.4-.2)*vec2(1.8,1.); vec2 w=vec2(t*.0009,0.);
      float a=texture2D(N,q*.8+w).r, b=texture2D(N,q*2.1+a*.3+w*2.).r, d=texture2D(N,q*5.3+b*.25).r, n=a*.45+b*.35+d*.2;
      vec3 s=texture2D(S,u*1.4-.2+(vec2(b,a)-.5)*.03).rgb*.5; float l=dot(s,vec3(.3,.5,.2)), lo=smoothstep(.12,.26,l);
      s=pow(s,vec3(2.2))*(1.+(n-.5)*mix(.3,.95,lo)); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.72,1.,e.x))*(1.-smoothstep(.72,1.,e.y));
      gl_FragColor=vec4(s,edge*on);
      #include <colorspace_fragment>
    }` });
  tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const p = hung(at, new T.Mesh(), 1288, 724.5, off), k = at.metre(p.position.x, p.position.z, p.position.y); p.geometry = new T.PlaneGeometry(2576 * 1.4 * k, 1449 * 1.4 * k); p.material = m; p.renderOrder = 6.4; p.name = 'heaven'; c.w.g.add(p);
  // the stars, as many as are painted, and the river of them over the shrine
  const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 640; i++) { const river = i > 420, t = Q(-0.1, 1.1), u = river ? 1560 + t * 260 + (Q() + Q() + Q() - 1.5) * 90 : Q(2576), v = river ? 220 - t * 230 + (Q() + Q() - 1) * 60 : 430 * Q() ** 1.3, b = (Q() ** 5 * (river ? 0.4 : 1.1) + 0.11) * clamp((river ? 330 : 470) / 200 - v / 200); if (b < 0.05) continue; pos.push(...at.far(u, v, off - 3)); const r = river && Q() < 0.4; col.push(b * (r ? 1.25 : 1), b * (r ? 0.8 : 1), b * 1.06); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sm = new T.PointsMaterial({ size: 0.36, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), P = new T.Points(g, sm); P.renderOrder = 6.5; c.w.g.add(P);
  views.push((on) => { m.uniforms.on.value = on; sm.opacity = on; p.visible = P.visible = on > 0; }); c.w.g.addEventListener('removed', () => { g.dispose(); sm.dispose(); m.dispose(); tex.dispose(); });
}
